// "Server" mode mandiri: meniru endpoint FastAPI (docs/api.md) sepenuhnya di browser.
// Dipakai bila VITE_API_BASE_URL kosong atau backend tidak bisa dihubungi saat login.
import { ApiError } from '../api/errors.js';
import { DIAGNOSTIC, LITERACY_TEST, MODULES, MODULE_IDS, SKILLS, TEST_KINDS } from './catalog.js';
import { REGISTRY, makeRng, pickTemplate } from './itemGenerator.js';
import * as mc from './misconceptions.js';
import { approxEqual, parseNumber } from './numbers.js';
import { SET_PLANS, moduleStatuses, outcomeOf, updateFading } from './pathing.js';
import { displayAnswer, evaluateStep } from './scoring.js';
import { clone, getDb, newId, nowIso, saveDb } from './store.js';

const MAX_TRIES = 3;
const CODE_PATTERN = /^[0-9][A-Z]-[A-Z0-9]{4,6}$/;
const TOKEN_PREFIX = 'local:';

export function normalizeCode(raw) {
  const s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return s.length < 3 ? s : `${s.slice(0, 2)}-${s.slice(2)}`;
}

function studentPublic(s) {
  return { id: s.id, alias: s.alias, class_name: s.class_name, diagnostic_done: !!s.diagnostic_done, mode: 'lokal' };
}

/* ---------------------------------------------------------------- auth */
function login(body) {
  const code = normalizeCode(body?.code);
  if (!CODE_PATTERN.test(code)) {
    throw new ApiError(401, 'INVALID_CODE', 'Format kode belum benar. Contoh: 8A-TEST atau 8A-M4KP.');
  }
  const db = getDb();
  const id = `lokal-${code}`;
  if (!db.students[id]) {
    db.students[id] = { id, code, alias: 'Siswa', class_name: code.slice(0, 2), diagnostic_done: false, created_at: nowIso() };
  }
  db.students[id].last_seen_at = nowIso();
  saveDb();
  return { token: `${TOKEN_PREFIX}${id}`, expires_at: null, student: studentPublic(db.students[id]) };
}

function currentStudent(token) {
  const db = getDb();
  const id = token && token.startsWith(TOKEN_PREFIX) ? token.slice(TOKEN_PREFIX.length) : null;
  const student = id && db.students[id];
  if (!student) throw new ApiError(401, 'TOKEN_EXPIRED', 'Silakan masuk lagi dengan kodemu.');
  return student;
}

/* ---------------------------------------------------------------- diagnostik */
function submitDiagnostic(student, body) {
  const given = Object.fromEntries((body?.answers || []).map((a) => [a.id, parseNumber(a.answer)]));
  const skills = Object.fromEntries(SKILLS.map((k) => [k, true]));
  for (const item of DIAGNOSTIC) {
    const v = given[item.id];
    if (v === null || v === undefined || !approxEqual(v, item.answer)) skills[item.skill] = false;
  }
  const db = getDb();
  db.diagnostic[student.id] = { skills, created_at: nowIso() };
  student.diagnostic_done = true;
  saveDb();
  return { skills, warmups: Object.keys(skills).filter((k) => !skills[k]), start_module: 'M1' };
}

/* ---------------------------------------------------------------- progres */
function progressRow(student, moduleId) {
  const db = getDb();
  const key = `${student.id}:${moduleId}`;
  return (
    db.progress[key] || { student_id: student.id, module_id: moduleId, fading_level: 1, good_streak: 0, bad_streak: 0, sets_done: 0, done: false, accuracy: null }
  );
}

function progressMap(student) {
  const db = getDb();
  const out = {};
  for (const row of Object.values(db.progress)) if (row.student_id === student.id) out[row.module_id] = row;
  return out;
}

function listModules(student) {
  const progress = progressMap(student);
  const statuses = moduleStatuses(MODULE_IDS, new Set(Object.keys(progress).filter((m) => progress[m].done)));
  return {
    modules: MODULES.map((m, i) => ({ ...m, order: i + 1, status: statuses[m.id], sets_done: progress[m.id]?.sets_done || 0 })),
  };
}

function getProgress(student) {
  const db = getDb();
  const progress = progressMap(student);
  const recent = db.attempts.filter((a) => a.student_id === student.id).slice(-30).map((a) => a.misconception).filter(Boolean);
  const tests = (kind) => !!db.tests[`${student.id}:${kind}`];
  return {
    modules: Object.fromEntries(Object.entries(progress).map(([m, r]) => [m, { done: !!r.done, accuracy: r.accuracy, sets_done: r.sets_done || 0 }])),
    fading_level: Object.fromEntries(Object.entries(progress).map(([m, r]) => [m, r.fading_level || 1])),
    misconceptions_recent: [...new Set(recent)].sort(),
    tests: { pretest: tests('pretest'), posttest: tests('posttest') },
    diagnostic_done: !!student.diagnostic_done,
  };
}

/* ---------------------------------------------------------------- soal */
function setInstances(setId) {
  return Object.values(getDb().instances)
    .filter((i) => i.set_id === setId)
    .sort((a, b) => a.position - b.position);
}

function publicView(inst, itemSet, fading) {
  const { spec } = inst;
  const tmpl = REGISTRY[inst.template_id];
  const steps = spec.steps;
  const current = inst.current_step;
  return clone({
    instance_id: inst.id,
    set_id: itemSet.id,
    module_id: inst.module_id,
    position: inst.position + 1,
    set_size: itemSet.size,
    template_id: inst.template_id,
    level: inst.level,
    context: tmpl.context,
    literacy_process: tmpl.process,
    stem_parts: spec.stem_parts,
    question_parts: spec.question_parts,
    steps,
    current_step: current < steps.length ? steps[current].key : null,
    done_steps: steps.slice(0, current).map((s) => ({ key: s.key, display: inst.answers[s.key] || '' })),
    scene: spec.scene,
    scene_props: spec.scene_props,
    guide: fading === 1 ? spec.hints[0] : null,
    hint_mode: fading >= 3 ? 'after_wrong' : 'open',
    hints_used: inst.hints_used,
    max_hint_level: spec.hints.length,
    status: inst.status,
  });
}

function nextItem(student, moduleId) {
  if (!SET_PLANS[moduleId]) throw new ApiError(404, 'NOT_FOUND', 'Modul tidak ditemukan.');
  const db = getDb();
  let itemSet = Object.values(db.sets)
    .filter((s) => s.student_id === student.id && s.module_id === moduleId && s.kind === 'latihan' && !s.finished_at)
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .pop();
  if (!itemSet) {
    const plan = [...SET_PLANS[moduleId]];
    itemSet = { id: newId(), student_id: student.id, module_id: moduleId, kind: 'latihan', size: plan.length, plan, finished_at: null, created_at: nowIso() };
    db.sets[itemSet.id] = itemSet;
  }
  const instances = setInstances(itemSet.id);
  const fading = progressRow(student, moduleId).fading_level;
  const open = instances.find((i) => i.status === 'open');
  if (open) return publicView(open, itemSet, fading);
  if (instances.length >= itemSet.size) {
    itemSet.finished_at = itemSet.finished_at || nowIso();
    saveDb();
    return { set_done: true, set_id: itemSet.id };
  }
  const rng = makeRng();
  const tmpl = pickTemplate(moduleId, itemSet.plan[instances.length], new Set(instances.map((i) => i.template_id)), rng);
  const inst = {
    id: newId(),
    set_id: itemSet.id,
    student_id: student.id,
    module_id: moduleId,
    template_id: tmpl.id,
    level: tmpl.level,
    position: instances.length,
    spec: clone(tmpl.build(rng)),
    current_step: 0,
    answers: {},
    step_tries: {},
    wrong_count: 0,
    hints_used: 0,
    max_hint: 0,
    revealed_count: 0,
    status: 'open',
    created_at: nowIso(),
  };
  db.instances[inst.id] = inst;
  saveDb();
  return publicView(inst, itemSet, fading);
}

function ownedInstance(student, id) {
  const inst = getDb().instances[id];
  if (!inst || inst.student_id !== student.id) throw new ApiError(404, 'NOT_FOUND', 'Soal tidak ditemukan.');
  return inst;
}

function finishInstance(student, inst) {
  const db = getDb();
  const progress = progressRow(student, inst.module_id);
  const [level, good, bad] = updateFading(progress.fading_level, progress.good_streak, progress.bad_streak, outcomeOf(inst.wrong_count, inst.max_hint));
  Object.assign(progress, { fading_level: level, good_streak: good, bad_streak: bad });
  const itemSet = db.sets[inst.set_id];
  const instances = setInstances(inst.set_id);
  const setDone = instances.length >= itemSet.size && instances.every((i) => i.status !== 'open');
  if (setDone) {
    const clean = instances.filter((i) => i.wrong_count === 0 && i.max_hint === 0).length;
    Object.assign(itemSet, { finished_at: nowIso(), clean_count: clean });
    Object.assign(progress, { sets_done: (progress.sets_done || 0) + 1, done: true, accuracy: Math.round((clean / itemSet.size) * 1000) / 1000 });
  }
  db.progress[`${student.id}:${inst.module_id}`] = { ...progress, updated_at: nowIso() };
  return setDone;
}

function processAttempt(student, body) {
  const inst = ownedInstance(student, body?.instance_id);
  if (inst.status !== 'open') throw new ApiError(409, 'INSTANCE_CLOSED', 'Soal ini sudah selesai. Lanjut ke soal berikutnya.');
  const { spec } = inst;
  const steps = spec.steps;
  const step = steps[inst.current_step];
  if (body.step !== step.key) throw new ApiError(400, 'STEP_ORDER', 'Kerjakan langkah sesuai urutan, ya.');
  const key = step.key;
  const marks = body.marks || null;
  const result = evaluateStep(step, spec.expected[key], spec.wrong[key] || [], body.answer ?? '', marks, spec.mark_targets);
  if (!result.valid) {
    throw new ApiError(400, 'VALIDATION_ERROR', step.kind === 'number' ? 'Tulis angka saja. Pakai koma untuk desimal, contoh 1,5.' : 'Pilih salah satu jawaban.');
  }
  const tries = (inst.step_tries[key] || 0) + 1;
  inst.step_tries[key] = tries;
  getDb().attempts.push({
    instance_id: inst.id,
    student_id: student.id,
    module_id: inst.module_id,
    template_id: inst.template_id,
    step: key,
    answer_raw: body.answer ?? '',
    correct: result.correct,
    misconception: result.misconception,
    try_no: tries,
    hints_used: inst.hints_used,
    time_ms: body.time_ms ?? null,
    marks,
    client_ts: body.client_ts ?? null,
    created_at: nowIso(),
  });

  const expectedDisplay = displayAnswer(step, spec.expected[key]);
  let feedback;
  let advance;
  let revealed = null;
  if (result.correct) {
    feedback = step.kind === 'mark' ? 'Tepat!' : `Tepat! ${expectedDisplay}.`;
    advance = true;
  } else {
    inst.wrong_count += 1;
    feedback = step.kind === 'mark' && !result.misconception ? 'Belum lengkap. Tandai juga kata yang ditanyakan.' : mc.feedbackFor(result.misconception);
    advance = tries >= MAX_TRIES;
    if (advance) {
      revealed = expectedDisplay;
      inst.revealed_count += 1;
      feedback += ` Jawaban yang benar: ${expectedDisplay}.`;
    }
  }

  let instanceDone = false;
  let setDone = false;
  if (advance) {
    inst.answers[key] = expectedDisplay;
    inst.current_step += 1;
    if (inst.current_step >= steps.length) {
      inst.status = 'done';
      instanceDone = true;
    }
  }
  if (instanceDone) setDone = finishInstance(student, inst);
  saveDb();

  const scene = mc.SCENES[result.misconception || ''];
  return {
    correct: result.correct,
    misconception: result.misconception,
    feedback,
    show_scene: scene ? { scene, props: scene === spec.scene ? clone(spec.scene_props) : {} } : null,
    can_retry: !result.correct && !advance,
    revealed,
    display: advance ? expectedDisplay : null,
    next_step: instanceDone ? null : steps[inst.current_step].key,
    instance_done: instanceDone,
    set_done: setDone,
    set_id: inst.set_id,
  };
}

function getHint(student, id, level) {
  const inst = ownedInstance(student, id);
  const { hints } = inst.spec;
  if (!(level >= 1 && level <= Math.min(hints.length, inst.hints_used + 1))) throw new ApiError(400, 'VALIDATION_ERROR', 'Buka petunjuk secara berurutan.');
  if (inst.status === 'open' && level > inst.hints_used) {
    getDb().hints.push({ instance_id: inst.id, student_id: student.id, level, created_at: nowIso() });
    inst.hints_used = level;
    inst.max_hint = Math.max(inst.max_hint, level);
    saveDb();
  }
  return { level, text: hints[level - 1], max_level: hints.length };
}

function getSolution(student, id) {
  const inst = ownedInstance(student, id);
  if (inst.status === 'open') throw new ApiError(409, 'INSTANCE_OPEN', 'Selesaikan dulu soalnya, ya.');
  const wrongSteps = inst.spec.steps.map((s) => s.key).filter((k) => (inst.step_tries[k] || 1) > 1);
  return clone({ steps: inst.spec.solution, wrong_steps: wrongSteps, answers: inst.answers });
}

/* ---------------------------------------------------------------- set */
function ownedSet(student, id) {
  const s = getDb().sets[id];
  if (!s || s.student_id !== student.id) throw new ApiError(404, 'NOT_FOUND', 'Set latihan tidak ditemukan.');
  return s;
}

function postEffort(student, id, body) {
  const s = ownedSet(student, id);
  const rating = Number(body?.rating);
  if (!(Number.isInteger(rating) && rating >= 1 && rating <= 9)) throw new ApiError(400, 'VALIDATION_ERROR', 'Pilih angka 1 sampai 9.');
  getDb().effort[id] = { set_id: id, student_id: student.id, module_id: s.module_id, rating, created_at: nowIso() };
  saveDb();
  return { ok: true };
}

function setSummary(student, id) {
  const s = ownedSet(student, id);
  const instances = setInstances(id);
  const ids = new Set(instances.map((i) => i.id));
  const counts = {};
  for (const a of getDb().attempts) if (ids.has(a.instance_id) && a.misconception) counts[a.misconception] = (counts[a.misconception] || 0) + 1;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  return {
    module_id: s.module_id,
    total: instances.length,
    clean: instances.filter((i) => i.wrong_count === 0 && i.max_hint === 0).length,
    with_help: instances.filter((i) => i.wrong_count > 0 || i.max_hint > 0).length,
    top_misconception: top,
    review_tip: top ? mc.REVIEW_TIPS[top] || null : null,
    effort_done: !!getDb().effort[id],
  };
}

/* ---------------------------------------------------------------- tes */
function checkKind(kind) {
  if (!TEST_KINDS.includes(kind)) throw new ApiError(404, 'NOT_FOUND', 'Tes tidak ditemukan.');
}

/* ---------------------------------------------------------------- router */
export async function localRequest(path, { method = 'GET', body } = {}, token = null) {
  const url = new URL(path, 'http://lokal');
  const p = url.pathname;
  const q = url.searchParams;
  let m;

  if (p === '/health') return { status: 'ok', version: '0.1.0', mode: 'lokal' };
  if (p === '/auth/login' && method === 'POST') return login(body);

  const student = currentStudent(token);
  const db = getDb();

  if (p === '/me') return studentPublic(student);
  if (p === '/diagnostic' && method === 'GET') return { items: DIAGNOSTIC.map(({ id, skill, prompt }) => ({ id, skill, prompt, input: 'number' })) };
  if (p === '/diagnostic/submit' && method === 'POST') return submitDiagnostic(student, body);
  if (p === '/modules') return listModules(student);
  if (p === '/progress') return getProgress(student);
  if (p === '/items/next') return nextItem(student, q.get('module'));
  if (p === '/attempts' && method === 'POST') return processAttempt(student, body);
  if (p === '/attempts/batch' && method === 'POST') {
    let accepted = 0;
    const rejected = [];
    (body?.attempts || []).forEach((a, i) => {
      try {
        processAttempt(student, a);
        accepted += 1;
      } catch (e) {
        rejected.push({ index: i, code: e.code });
      }
    });
    return { accepted, rejected };
  }
  if ((m = p.match(/^\/items\/([^/]+)\/hint$/))) return getHint(student, m[1], Number(q.get('level')));
  if ((m = p.match(/^\/items\/([^/]+)\/solution$/))) return getSolution(student, m[1]);
  if ((m = p.match(/^\/sets\/([^/]+)\/effort$/)) && method === 'POST') return postEffort(student, m[1], body);
  if ((m = p.match(/^\/sets\/([^/]+)\/summary$/))) return setSummary(student, m[1]);
  if (p === '/self-explanations' && method === 'POST') {
    db.selfExplanations.push({ student_id: student.id, ...body, created_at: nowIso() });
    saveDb();
    return { ok: true };
  }
  if ((m = p.match(/^\/tests\/([^/]+)$/)) && method === 'GET') {
    checkKind(m[1]);
    return { kind: m[1], done: !!db.tests[`${student.id}:${m[1]}`], items: clone(LITERACY_TEST) };
  }
  if ((m = p.match(/^\/tests\/([^/]+)\/submit$/)) && method === 'POST') {
    checkKind(m[1]);
    const valid = new Set(LITERACY_TEST.map((t) => t.id));
    const answers = Object.fromEntries((body?.answers || []).filter((a) => valid.has(a.id)).map((a) => [a.id, String(a.text || '').slice(0, 2000)]));
    db.tests[`${student.id}:${m[1]}`] = { student_id: student.id, kind: m[1], answers, duration_ms: body?.duration_ms ?? null, created_at: nowIso() };
    saveDb();
    return { ok: true };
  }
  throw new ApiError(404, 'NOT_FOUND', 'Halaman tidak ditemukan.');
}

/**
 * Untuk pengaman Tutor AI (mode mandiri saja): nilai kunci langkah angka yang BELUM
 * dikerjakan, supaya balasan AI yang menyebut jawaban akhir bisa diganti.
 * Tidak pernah dikirim ke layanan AI.
 */
export function localTutorSecrets(token, instanceId) {
  try {
    const student = currentStudent(token);
    const inst = ownedInstance(student, instanceId);
    const { steps, expected } = inst.spec;
    return steps
      .slice(inst.current_step)
      .filter((s) => s.kind === 'number' && typeof expected[s.key] === 'number')
      .map((s) => expected[s.key]);
  } catch {
    return [];
  }
}
