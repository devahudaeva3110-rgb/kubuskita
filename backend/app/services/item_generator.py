"""Templat soal berparameter (docs/kisi-kisi-materi.md, docs/contoh-materi.md).

Setiap templat menghasilkan soal + kunci tiap langkah + pola miskonsepsi + petunjuk + pembahasan.
Kunci jawaban hanya disimpan di server; klien menerima versi publik (lihat public_view di router).
"""
from __future__ import annotations

import random
from dataclasses import asdict, dataclass, field
from typing import Any, Callable

from .numbers import approx_equal
from .numbers import format_id as f


# ---------------------------------------------------------------- struktur data
@dataclass
class Step:
    key: str
    label: str
    kind: str  # "number" | "choice" | "mark"
    unit: str | None = None
    options: list[str] | None = None

    def to_dict(self) -> dict:
        return {k: v for k, v in asdict(self).items() if v is not None}


@dataclass
class Built:
    stem_parts: list[dict]
    question_parts: list[dict]
    steps: list[Step]
    expected: dict[str, Any]
    wrong: dict[str, list[tuple[Any, str]]] = field(default_factory=dict)
    hints: list[str] = field(default_factory=list)
    solution: list[str] = field(default_factory=list)
    scene: str | None = None
    scene_props: dict = field(default_factory=dict)
    mark_targets: dict[str, str] = field(default_factory=dict)
    params: dict = field(default_factory=dict)

    def __post_init__(self) -> None:
        # Buang pola salah yang kebetulan sama dengan kunci (mis. s = 6: 6 × s × s = s³).
        for key, patterns in self.wrong.items():
            exp = self.expected.get(key)
            if isinstance(exp, (int, float)):
                self.wrong[key] = [(v, c) for v, c in patterns if not approx_equal(float(v), float(exp))]

    def to_spec(self) -> dict:
        return {
            "stem_parts": self.stem_parts,
            "question_parts": self.question_parts,
            "steps": [s.to_dict() for s in self.steps],
            "expected": self.expected,
            "wrong": {k: [list(p) for p in v] for k, v in self.wrong.items()},
            "hints": self.hints,
            "solution": self.solution,
            "scene": self.scene,
            "scene_props": self.scene_props,
            "mark_targets": self.mark_targets,
            "params": self.params,
        }


@dataclass(frozen=True)
class Template:
    id: str
    module: str
    level: str
    context: str
    process: tuple[str, ...]  # proses literasi: merumuskan / menerapkan / menafsirkan
    build: Callable[[random.Random], Built]


class Text:
    """Penyusun teks soal; token yang bisa ditandai (Tandai Info, T-06) diberi indeks."""

    def __init__(self, counter: list[int] | None = None) -> None:
        self.parts: list[dict] = []
        self.targets: dict[str, str] = {}
        self._counter = counter if counter is not None else [0]

    def t(self, text: str) -> "Text":
        self.parts.append({"text": text})
        return self

    def m(self, text: str, label: str) -> "Text":
        i = self._counter[0]
        self._counter[0] += 1
        self.parts.append({"text": text, "i": i})
        self.targets[str(i)] = label
        return self


def stem_and_question() -> tuple[Text, Text]:
    counter = [0]
    return Text(counter), Text(counter)


def plain(text: str) -> list[dict]:
    return [{"text": text}]


# ---------------------------------------------------------------- pola salah
def vol_wrongs(s: float) -> list[tuple[float, str]]:
    v = s**3
    wrong = [(3 * s, "MC-S3"), (s * s, "MC-S2"), (6 * s * s, "MC-LP")]
    if s != int(s):
        wrong += [(v * 10, "MC-DEC"), (v / 10, "MC-DEC"), (v * 100, "MC-DEC"), (v / 100, "MC-DEC")]
    return wrong


def convert_wrongs(base: float, factor_up: bool) -> list[tuple[float, str]]:
    """base = nilai sebelum dikonversi. factor_up True bila jawaban benar = base × 1.000."""
    if factor_up:
        wrong = [(base * 10, "MC-UNIT10"), (base * 100, "MC-UNIT10"), (base / 1000, "MC-UNIT10")]
    else:
        wrong = [(base / 10, "MC-UNIT10"), (base / 100, "MC-UNIT10"), (base * 1000, "MC-UNIT10")]
    return wrong + [(base, "MC-INC")]


def shuffled(rng: random.Random, options: list[str], correct: int) -> tuple[list[str], int, list[int]]:
    """Acak opsi; kembalikan opsi baru, indeks benar baru, dan peta indeks lama → baru."""
    order = list(range(len(options)))
    rng.shuffle(order)
    new_options = [options[i] for i in order]
    old_to_new = [order.index(i) for i in range(len(options))]
    return new_options, old_to_new[correct], old_to_new


REGISTRY: dict[str, Template] = {}


def template(id: str, module: str, level: str, context: str, process: tuple[str, ...]):
    def deco(fn: Callable[[random.Random], Built]) -> Callable[[random.Random], Built]:
        REGISTRY[id] = Template(id, module, level, context, process, fn)
        return fn

    return deco


# ================================================================ M1 Mengenal Kubus
@template("M1-T01", "M1", "mudah", "kubus", ("merumuskan",))
def m1_rusuk(rng: random.Random) -> Built:
    return Built(
        stem_parts=plain("Perhatikan kubus di atas. Putar untuk melihat semua sisinya."),
        question_parts=plain("Berapa banyak rusuk sebuah kubus?"),
        steps=[Step("jawab", "Banyak rusuk", "choice", options=["6", "8", "12"])],
        expected={"jawab": 2},
        hints=[
            "Rusuk adalah garis tempat dua sisi bertemu.",
            "Hitung rusuk di sisi atas, sisi bawah, lalu rusuk yang tegak.",
            "Atas 4, bawah 4, tegak 4. Jumlahkan.",
        ],
        solution=["Sisi atas punya 4 rusuk.", "Sisi bawah punya 4 rusuk.", "Ada 4 rusuk tegak.", "4 + 4 + 4 = 12 rusuk."],
        scene="cube_explorer",
        scene_props={"highlight": "all"},
    )


@template("M1-T02", "M1", "mudah", "kubus", ("merumuskan",))
def m1_sisi(rng: random.Random) -> Built:
    return Built(
        stem_parts=plain("Sisi kubus berbentuk persegi."),
        question_parts=plain("Berapa banyak sisi sebuah kubus?"),
        steps=[Step("jawab", "Banyak sisi", "choice", options=["4", "6", "8"])],
        expected={"jawab": 1},
        hints=[
            "Sisi adalah bidang datar yang menutup kubus.",
            "Hitung: atas, bawah, depan, belakang, kiri, kanan.",
            "Ada 1 atas + 1 bawah + 4 sisi tegak.",
        ],
        solution=["Atas dan bawah: 2 sisi.", "Depan, belakang, kiri, kanan: 4 sisi.", "2 + 4 = 6 sisi."],
        scene="cube_explorer",
        scene_props={"highlight": "faces"},
    )


@template("M1-T03", "M1", "mudah", "kubus", ("merumuskan",))
def m1_titik(rng: random.Random) -> Built:
    return Built(
        stem_parts=plain("Titik sudut adalah titik tempat rusuk-rusuk bertemu."),
        question_parts=plain("Berapa banyak titik sudut sebuah kubus?"),
        steps=[Step("jawab", "Banyak titik sudut", "choice", options=["6", "8", "12"])],
        expected={"jawab": 1},
        hints=[
            "Lihat titik-titik di ujung rusuk.",
            "Hitung titik di sisi atas, lalu di sisi bawah.",
            "Atas 4 titik, bawah 4 titik.",
        ],
        solution=["Sisi atas punya 4 titik sudut.", "Sisi bawah punya 4 titik sudut.", "4 + 4 = 8 titik sudut."],
        scene="cube_explorer",
        scene_props={"highlight": "vertices"},
    )


@template("M1-T04", "M1", "mudah", "dadu", ("merumuskan",))
def m1_rusuk_sama(rng: random.Random) -> Built:
    s = rng.randint(2, 9)
    return Built(
        stem_parts=plain(f"Sebuah dadu berbentuk kubus. Panjang satu rusuknya {s} cm."),
        question_parts=plain("Berapa panjang rusuk yang lain?"),
        steps=[Step("s", "Panjang rusuk lain", "number", unit="cm")],
        expected={"s": s},
        hints=["Ingat sifat kubus tentang panjang rusuknya.", "Semua rusuk kubus sama panjang.", f"Rusuk yang lain juga … cm, sama dengan {s} cm."],
        solution=["Semua rusuk kubus sama panjang.", f"Jadi rusuk yang lain juga {s} cm."],
        scene="cube_explorer",
        scene_props={"highlight": "one", "s": s, "unit": "cm"},
        params={"s": s},
    )


# ================================================================ M2 Makna Volume
@template("M2-T01", "M2", "mudah", "kubus_satuan", ("merumuskan", "menerapkan"))
def m2_tumpukan(rng: random.Random) -> Built:
    s = rng.randint(2, 5)
    return Built(
        stem_parts=plain(f"Kubus besar disusun dari kubus satuan berrusuk 1 cm. Rusuk kubus besar {s} cm."),
        question_parts=plain("Berapa banyak kubus satuan yang menyusunnya?"),
        steps=[
            Step("baris", "Kubus dalam 1 baris", "number", unit="kubus"),
            Step("lapisan", "Kubus dalam 1 lapisan", "number", unit="kubus"),
            Step("total", "Kubus seluruhnya", "number", unit="kubus"),
        ],
        expected={"baris": s, "lapisan": s * s, "total": s**3},
        wrong={"lapisan": [(2 * s, "MC-S2")], "total": [(3 * s, "MC-S3"), (s * s, "MC-S2")]},
        hints=[
            "Mulai dari satu baris, lalu satu lapisan, lalu semua lapisan.",
            f"Satu lapisan = {s} baris × {s} kubus. Ada {s} lapisan.",
            f"{s} × {s} = {s * s}. Lalu {s * s} × {s} = …",
        ],
        solution=[
            f"1 baris = {s} kubus.",
            f"1 lapisan = {s} × {s} = {s * s} kubus.",
            f"{s} lapisan = {s * s} × {s} = {s**3} kubus.",
            f"Volume kubus besar = {s**3} cm³.",
        ],
        scene="unit_cube_stack",
        scene_props={"s": s, "stage": 3},
        params={"s": s},
    )


@template("M2-T02", "M2", "mudah", "kubus_satuan", ("menafsirkan",))
def m2_pilih(rng: random.Random) -> Built:
    s = rng.randint(3, 5)
    base = [f"{s} × 3 = {3 * s} cm³", f"{s} × {s} = {s * s} cm³", f"{s} × {s} × {s} = {s**3} cm³"]
    options, correct, idx = shuffled(rng, base, 2)
    return Built(
        stem_parts=plain(f"Sebuah kubus memiliki rusuk {s} cm."),
        question_parts=plain("Manakah cara menghitung volume yang benar?"),
        steps=[Step("jawab", "Cara yang benar", "choice", options=options)],
        expected={"jawab": correct},
        wrong={"jawab": [(idx[0], "MC-S3"), (idx[1], "MC-S2")]},
        hints=[
            "Volume mengisi panjang, lebar, dan tinggi.",
            "Satu lapisan = s × s. Berapa lapisannya?",
            f"Ada {s} lapisan, jadi kalikan lagi dengan {s}.",
        ],
        solution=[f"Satu lapisan = {s} × {s} = {s * s}.", f"Ada {s} lapisan: {s * s} × {s} = {s**3}.", f"Volume = {s**3} cm³."],
        scene="compare_s3",
        scene_props={"s": s},
        params={"s": s},
    )


# ================================================================ M3 Rumus V = s³
CONTEXTS_M3 = [
    ("kubus", "Sebuah kubus"),
    ("dadu", "Sebuah dadu besar"),
    ("kotak_kado", "Sebuah kotak kado berbentuk kubus"),
    ("rubik", "Sebuah mainan rubik"),
]


def _volume_item(rng: random.Random, s: float, with_unit_choice: bool) -> Built:
    ctx_key, ctx = rng.choice(CONTEXTS_M3)
    v = s**3
    steps = [Step("s", "Diketahui: rusuk (s)", "number", unit="cm"), Step("V", "Volume", "number", unit="cm³")]
    expected: dict[str, Any] = {"s": s, "V": v}
    if with_unit_choice:
        steps.append(Step("satuan", "Satuan volume", "choice", options=["cm", "cm²", "cm³"]))
        expected["satuan"] = 2
    return Built(
        stem_parts=plain(f"{ctx} memiliki panjang rusuk {f(s)} cm."),
        question_parts=plain("Berapa volumenya?"),
        steps=steps,
        expected=expected,
        wrong={"V": vol_wrongs(s), "satuan": [(0, "MC-S3"), (1, "MC-S2")]},
        hints=[
            "Berapa kali kamu harus mengalikan rusuknya?",
            f"Hitung dulu {f(s)} × {f(s)}. Lalu kalikan hasilnya dengan {f(s)}.",
            f"{f(s)} × {f(s)} = {f(s * s)}. Sekarang {f(s * s)} × {f(s)} = …",
        ],
        solution=[
            f"Diketahui s = {f(s)} cm.",
            "Rumus: V = s × s × s.",
            f"{f(s)} × {f(s)} = {f(s * s)}, lalu {f(s * s)} × {f(s)} = {f(v)}.",
            f"V = {f(v)} cm³ (cm × cm × cm = cm³).",
        ],
        scene="cube_explorer",
        scene_props={"highlight": "one", "s": s, "unit": "cm"},
        params={"s": s, "context": ctx_key},
    )


@template("M3-T01", "M3", "mudah", "benda_kubus", ("menerapkan",))
def m3_mudah(rng: random.Random) -> Built:
    return _volume_item(rng, rng.randint(2, 10), with_unit_choice=True)


@template("M3-T02", "M3", "sedang", "benda_kubus", ("menerapkan",))
def m3_sedang(rng: random.Random) -> Built:
    return _volume_item(rng, rng.choice([11, 12, 13, 14, 15, 1.5, 2.5, 3.5, 1.2, 2.4]), with_unit_choice=False)


# ================================================================ M4 Mencari Rusuk
@template("M4-T01", "M4", "sedang", "kubus", ("menerapkan",))
def m4_rusuk(rng: random.Random) -> Built:
    s = rng.randint(2, 10)
    v = s**3
    ctx = rng.choice(["Volume sebuah kubus", "Volume sebuah dadu besar", "Volume sebuah kotak berbentuk kubus"])
    return Built(
        stem_parts=plain(f"{ctx} {f(v)} cm³."),
        question_parts=plain("Berapa panjang rusuknya?"),
        steps=[Step("s", "Panjang rusuk", "number", unit="cm")],
        expected={"s": s},
        wrong={"s": [(v / 3, "MC-ROOT"), (v / 2, "MC-ROOT")]},
        hints=[
            f"Cari bilangan yang jika dikali tiga kali hasilnya {f(v)}.",
            "Coba tabel: 1³ = 1, 2³ = 8, 3³ = 27, 4³ = 64, 5³ = 125, …",
            f"Coba {s - 1} × {s - 1} × {s - 1} dan {s + 1} × {s + 1} × {s + 1}. Mana yang terlalu kecil atau besar?",
        ],
        solution=[f"Cari s sehingga s × s × s = {f(v)}.", f"{s} × {s} × {s} = {f(v)}.", f"Jadi rusuknya {s} cm (∛{f(v)} = {s})."],
        scene="cube_explorer",
        scene_props={"highlight": "one", "s": s, "unit": "cm", "hideValue": True},
        params={"s": s},
    )


# ================================================================ M5 Konversi Satuan
@template("M5-T01", "M5", "sedang", "konversi", ("menerapkan",))
def m5_m3_liter(rng: random.Random) -> Built:
    x = rng.choice([1.728, 2.5, 0.8, 3.375, 1.2, 2])
    ans = x * 1000
    return Built(
        stem_parts=plain(f"Volume air dalam sebuah tandon {f(x)} m³."),
        question_parts=plain("Berapa liter air itu?"),
        steps=[Step("L", "Volume dalam liter", "number", unit="liter")],
        expected={"L": ans},
        wrong={"L": convert_wrongs(x, factor_up=True)},
        hints=[
            "m³ ke dm³: turun satu anak tangga. Ingat 1 dm³ = 1 liter.",
            "Turun satu anak tangga berarti dikali 1.000.",
            f"{f(x)} × 1.000 = …",
        ],
        solution=[f"m³ → dm³: × 1.000.", f"{f(x)} m³ = {f(ans)} dm³.", f"1 dm³ = 1 liter, jadi {f(ans)} liter."],
        scene="conversion_ladder",
        scene_props={"from": "m³", "to": "dm³"},
        params={"x": x},
    )


@template("M5-T02", "M5", "sedang", "konversi", ("menerapkan",))
def m5_cm3_liter(rng: random.Random) -> Built:
    y = rng.choice([1500, 2750, 500, 3375, 8000, 1728])
    ans = y / 1000
    return Built(
        stem_parts=plain(f"Sebuah wadah berisi {f(y)} cm³ air."),
        question_parts=plain("Berapa liter air itu?"),
        steps=[Step("L", "Volume dalam liter", "number", unit="liter")],
        expected={"L": ans},
        wrong={"L": convert_wrongs(y, factor_up=False)},
        hints=[
            "cm³ ke dm³: naik satu anak tangga. Ingat 1 dm³ = 1 liter.",
            "Naik satu anak tangga berarti dibagi 1.000.",
            f"{f(y)} : 1.000 = …",
        ],
        solution=["cm³ → dm³: : 1.000.", f"{f(y)} cm³ = {f(ans)} dm³.", f"Jadi {f(ans)} liter."],
        scene="conversion_ladder",
        scene_props={"from": "cm³", "to": "dm³"},
        params={"y": y},
    )


@template("M5-T03", "M5", "sedang", "konversi", ("menerapkan",))
def m5_dm3_cm3(rng: random.Random) -> Built:
    z = rng.choice([2, 3.5, 0.75, 1.25])
    ans = z * 1000
    return Built(
        stem_parts=plain(f"Sebuah botol berisi {f(z)} dm³ minyak."),
        question_parts=plain("Berapa cm³ minyak itu?"),
        steps=[Step("cm3", "Volume dalam cm³", "number", unit="cm³")],
        expected={"cm3": ans},
        wrong={"cm3": convert_wrongs(z, factor_up=True)},
        hints=["dm³ ke cm³: turun satu anak tangga.", "1 dm³ = 10 × 10 × 10 = 1.000 cm³.", f"{f(z)} × 1.000 = …"],
        solution=["dm³ → cm³: × 1.000.", f"{f(z)} × 1.000 = {f(ans)}.", f"Jadi {f(ans)} cm³."],
        scene="conversion_ladder",
        scene_props={"from": "dm³", "to": "cm³"},
        params={"z": z},
    )


@template("M5-T04", "M5", "sedang", "konversi", ("menerapkan",))
def m5_liter_ml(rng: random.Random) -> Built:
    w = rng.choice([1.5, 0.25, 2.4, 0.6])
    ans = w * 1000
    return Built(
        stem_parts=plain(f"Sebuah botol minum berisi {f(w)} liter air."),
        question_parts=plain("Berapa mL air itu?"),
        steps=[Step("mL", "Volume dalam mL", "number", unit="mL")],
        expected={"mL": ans},
        wrong={"mL": convert_wrongs(w, factor_up=True)},
        hints=["1 liter = 1 dm³ dan 1 mL = 1 cm³.", "Jadi 1 liter = 1.000 mL.", f"{f(w)} × 1.000 = …"],
        solution=["1 liter = 1.000 mL.", f"{f(w)} × 1.000 = {f(ans)}.", f"Jadi {f(ans)} mL."],
        scene="conversion_ladder",
        scene_props={"from": "dm³", "to": "cm³"},
        params={"w": w},
    )


# ================================================================ M6 Soal Cerita & Literasi
MARK_STEP = Step("tandai", "Tandai rusuk dan yang ditanya", "mark")


@template("M6-T01", "M6", "sedang", "bak_air", ("merumuskan", "menerapkan", "menafsirkan"))
def m6_bak(rng: random.Random) -> Built:
    s = rng.choice([1, 1.2, 1.5, 0.8])
    v = s**3
    liters = v * 1000
    galon = round(liters / 19)
    stem, q = stem_and_question()
    stem.t("Pak Budi punya bak penampungan air berbentuk kubus. Panjang rusuk bagian dalamnya ").m(f"{f(s)} m", "rusuk").t(". Bak itu akan diisi penuh.")
    q.t("Berapa ").m("liter", "ditanya").t(" air yang dapat ditampung bak itu?")
    sense_options = [f"Sekitar {max(1, round(galon / 10))} galon", f"Sekitar {galon} galon", f"Sekitar {galon * 10} galon"]
    return Built(
        stem_parts=stem.parts,
        question_parts=q.parts,
        steps=[
            MARK_STEP,
            Step("s", "Diketahui: rusuk (s)", "number", unit="m"),
            Step("ditanya", "Ditanya", "choice", options=["Volume dalam m³", "Volume dalam liter", "Luas permukaan"]),
            Step("model", "Model", "choice", options=["V = s × 3", "V = s × s × s", "V = 6 × s × s"]),
            Step("V", "Hitung volume", "number", unit="m³"),
            Step("L", "Ubah ke liter", "number", unit="liter"),
            Step("cek", "Cek masuk akal: 1 galon = 19 liter. Bak ini setara…", "choice", options=sense_options),
        ],
        expected={"s": s, "ditanya": 1, "model": 1, "V": v, "L": liters, "cek": 1},
        wrong={
            "ditanya": [(0, "MC-INC"), (2, "MC-LP")],
            "model": [(0, "MC-S3"), (2, "MC-LP")],
            "V": vol_wrongs(s),
            "L": convert_wrongs(v, factor_up=True),
        },
        hints=[
            "Ikuti langkah di daftar: tandai, tulis yang diketahui, lalu hitung.",
            f"Volume bak = {f(s)} × {f(s)} × {f(s)} dalam m³. Lalu ubah ke liter.",
            f"{f(s)} × {f(s)} × {f(s)} = {f(v)} m³. 1 m³ = 1.000 liter.",
        ],
        solution=[
            f"Diketahui s = {f(s)} m. Ditanya: volume dalam liter.",
            "Model: V = s × s × s.",
            f"V = {f(s)} × {f(s)} × {f(s)} = {f(v)} m³.",
            f"{f(v)} m³ = {f(v)} × 1.000 dm³ = {f(liters)} liter.",
            f"Cek: {f(liters)} : 19 ≈ {galon} galon. Masuk akal untuk bak berrusuk {f(s)} m.",
        ],
        scene="water_tank",
        scene_props={"s": s, "unit": "m", "fill": 1},
        mark_targets=stem.targets | q.targets,
        params={"s": s},
    )


@template("M6-T02", "M6", "sedang", "es_batu", ("merumuskan", "menerapkan"))
def m6_es(rng: random.Random) -> Built:
    s = rng.randint(2, 5)
    stem, q = stem_and_question()
    stem.t("Bu Rina membuat es batu berbentuk kubus. Rusuk setiap es batu ").m(f"{s} cm", "rusuk").t(". Ia membuat ").m("20", "tidak perlu").t(" es batu untuk arisan.")
    q.t("Berapa ").m("cm³", "ditanya").t(" air untuk membuat satu es batu?")
    return Built(
        stem_parts=stem.parts,
        question_parts=q.parts,
        steps=[MARK_STEP, Step("s", "Diketahui: rusuk (s)", "number", unit="cm"), Step("V", "Volume satu es batu", "number", unit="cm³")],
        expected={"s": s, "V": s**3},
        wrong={"s": [(20, "MC-RUSUK")], "V": vol_wrongs(s) + [(20 * s**3, "MC-RUSUK")]},
        hints=[
            "Yang ditanya hanya untuk SATU es batu.",
            f"Volume satu es batu = {s} × {s} × {s}.",
            f"{s} × {s} = {s * s}. Lalu {s * s} × {s} = …",
        ],
        solution=[f"Diketahui s = {s} cm. Banyak es batu tidak diperlukan.", f"V = {s} × {s} × {s} = {s**3} cm³."],
        scene="cube_explorer",
        scene_props={"highlight": "one", "s": s, "unit": "cm"},
        mark_targets=stem.targets | q.targets,
        params={"s": s},
    )


ISI_BUNGKUS = [
    ("bak mandi", "Sebuah bak mandi berbentuk kubus dengan rusuk {s} cm akan diisi air hingga penuh.", "isi", [50, 60, 70, 80], "Berapa cm³ air yang diperlukan?"),
    ("akuarium", "Sebuah akuarium berbentuk kubus dengan rusuk {s} cm akan diisi pasir hingga penuh.", "isi", [30, 40], "Berapa cm³ pasir yang diperlukan?"),
    ("kotak kado", "Sebuah kotak kado berbentuk kubus dengan rusuk {s} cm akan dibungkus kertas kado seluruhnya.", "bungkus", [10, 15, 20], "Berapa cm² kertas yang diperlukan paling sedikit?"),
    ("dadu", "Sebuah dadu besar berbentuk kubus dengan rusuk {s} cm akan dicat seluruh permukaannya.", "bungkus", [8, 12], "Berapa cm² permukaan yang dicat?"),
]


@template("M6-T06", "M6", "sedang", "isi_atau_bungkus", ("merumuskan", "menerapkan"))
def m6_isi_bungkus(rng: random.Random) -> Built:
    name, text, kind, sizes, question = rng.choice(ISI_BUNGKUS)
    s = rng.choice(sizes)
    is_fill = kind == "isi"
    v, lp = s**3, 6 * s * s
    ans = v if is_fill else lp
    return Built(
        stem_parts=plain(text.format(s=s)),
        question_parts=plain(question),
        steps=[
            Step("jenis", "Ini soal tentang…", "choice", options=["Volume (mengisi ruang)", "Luas permukaan (membungkus sisi)"]),
            Step("rumus", "Rumus", "choice", options=["s × s × s", "6 × s × s"]),
            Step("hitung", "Hitung", "number", unit="cm³" if is_fill else "cm²"),
        ],
        expected={"jenis": 0 if is_fill else 1, "rumus": 0 if is_fill else 1, "hitung": ans},
        wrong={
            "jenis": [(1, "MC-LP")] if is_fill else [(0, "MC-VL")],
            "rumus": [(1, "MC-LP")] if is_fill else [(0, "MC-VL")],
            "hitung": ([(lp, "MC-LP"), (3 * s, "MC-S3"), (s * s, "MC-S2")] if is_fill else [(v, "MC-VL")]),
        },
        hints=[
            "Cari kata kuncinya: \"diisi\" atau \"dibungkus/dicat\"?",
            "Mengisi ruang = volume. Menutup semua sisi = luas permukaan.",
            f"Volume: {s} × {s} × {s}. Luas permukaan: 6 × {s} × {s}.",
        ],
        solution=[
            f"Kata kunci: {'diisi hingga penuh → mengisi ruang' if is_fill else 'dibungkus/dicat seluruhnya → menutup 6 sisi'}.",
            f"Jadi ini soal {'volume: V = s × s × s' if is_fill else 'luas permukaan: L = 6 × s × s'}.",
            f"{'V' if is_fill else 'L'} = {f(ans)} {'cm³' if is_fill else 'cm²'}.",
        ],
        scene="fill_or_wrap",
        scene_props={"mode": "fill" if is_fill else "wrap"},
        params={"s": s, "context": name},
    )


@template("M6-T03", "M6", "sulit", "akuarium", ("merumuskan", "menerapkan", "menafsirkan"))
def m6_akuarium(rng: random.Random) -> Built:
    s = rng.choice([40, 50, 60])
    frac_text, frac = rng.choice([("½", 0.5), ("¾", 0.75)])
    full = s**3
    water = full * frac
    liters = water / 1000
    stem, q = stem_and_question()
    stem.t("Akuarium berbentuk kubus memiliki rusuk ").m(f"{s} cm", "rusuk").t(". Akuarium diisi air ").m(f"{frac_text} bagian", "penting").t(". Harga ikan hiasnya ").m("Rp15.000", "tidak perlu").t(".")
    q.t("Berapa ").m("liter", "ditanya").t(" air di dalam akuarium?")
    return Built(
        stem_parts=stem.parts,
        question_parts=q.parts,
        steps=[
            MARK_STEP,
            Step("s", "Diketahui: rusuk (s)", "number", unit="cm"),
            Step("Vpenuh", "Volume akuarium penuh", "number", unit="cm³"),
            Step("Vair", f"Volume air ({frac_text} bagian)", "number", unit="cm³"),
            Step("L", "Ubah ke liter", "number", unit="liter"),
        ],
        expected={"s": s, "Vpenuh": full, "Vair": water, "L": liters},
        wrong={
            "Vpenuh": vol_wrongs(s),
            "Vair": [(full, "MC-FRAC")],
            "L": convert_wrongs(water, factor_up=False) + [(full / 1000, "MC-FRAC")],
        },
        hints=[
            "Harga ikan tidak diperlukan. Air hanya mengisi sebagian akuarium.",
            f"Hitung volume penuh, lalu kalikan dengan {frac_text}. Terakhir ubah cm³ ke liter.",
            f"{s} × {s} × {s} = {f(full)} cm³. {f(full)} × {frac_text} = …",
        ],
        solution=[
            f"Diketahui s = {s} cm, terisi {frac_text} bagian. Harga ikan tidak diperlukan.",
            f"Volume penuh = {s} × {s} × {s} = {f(full)} cm³.",
            f"Volume air = {f(full)} × {frac_text} = {f(water)} cm³.",
            f"{f(water)} cm³ : 1.000 = {f(liters)} liter.",
        ],
        scene="water_tank",
        scene_props={"s": s, "unit": "cm", "fill": frac},
        mark_targets=stem.targets | q.targets,
        params={"s": s, "frac": frac},
    )


@template("M6-T04", "M6", "sulit", "kardus", ("merumuskan", "menerapkan"))
def m6_kardus(rng: random.Random) -> Built:
    big, small = rng.choice([(60, 10), (40, 10), (30, 5), (60, 20)])
    n = big // small
    stem, q = stem_and_question()
    stem.t("Kardus berbentuk kubus memiliki rusuk ").m(f"{big} cm", "rusuk").t(". Kardus diisi sabun berbentuk kubus dengan rusuk ").m(f"{small} cm", "rusuk").t(". Harga satu sabun ").m("Rp4.000", "tidak perlu").t(".")
    q.t("Berapa ").m("banyak sabun", "ditanya").t(" yang muat di dalam kardus?")
    return Built(
        stem_parts=stem.parts,
        question_parts=q.parts,
        steps=[
            MARK_STEP,
            Step("baris", "Sabun dalam 1 baris", "number", unit="sabun"),
            Step("total", "Sabun seluruhnya", "number", unit="sabun"),
        ],
        expected={"baris": n, "total": n**3},
        wrong={"baris": [(big * small, "MC-RUSUK")], "total": [(3 * n, "MC-S3"), (n * n, "MC-S2"), (n, "MC-INC")]},
        hints=[
            "Bayangkan sabun disusun baris demi baris, lapis demi lapis.",
            f"Satu baris: {big} : {small}. Lalu hitung seperti kubus satuan.",
            f"Satu baris {n} sabun. Seluruhnya {n} × {n} × {n}.",
        ],
        solution=[
            f"Satu baris = {big} : {small} = {n} sabun.",
            f"Satu lapisan = {n} × {n} = {n * n} sabun.",
            f"Ada {n} lapisan: {n * n} × {n} = {n**3} sabun.",
        ],
        scene="unit_cube_stack",
        scene_props={"s": n, "stage": 3},
        mark_targets=stem.targets | q.targets,
        params={"big": big, "small": small},
    )


@template("M6-T05", "M6", "sulit", "perbandingan", ("menafsirkan",))
def m6_skala(rng: random.Random) -> Built:
    s = rng.randint(2, 4)
    v1, v2 = s**3, (2 * s) ** 3
    return Built(
        stem_parts=plain(f"Dina punya kubus berrusuk {s} cm. Ia membuat kubus baru dengan rusuk 2 kali lebih panjang. Dina berkata: \"Volumenya juga menjadi 2 kali.\""),
        question_parts=plain("Benarkah kata Dina?"),
        steps=[
            Step("V1", "Volume kubus awal", "number", unit="cm³"),
            Step("V2", f"Volume kubus baru (rusuk {2 * s} cm)", "number", unit="cm³"),
            Step("kali", "Volume baru menjadi…", "choice", options=["2 kali", "4 kali", "8 kali"]),
            Step("benar", "Kata Dina…", "choice", options=["Benar", "Tidak benar"]),
        ],
        expected={"V1": v1, "V2": v2, "kali": 2, "benar": 1},
        wrong={"V1": vol_wrongs(s), "V2": [(2 * v1, "MC-SCALE")] + vol_wrongs(2 * s), "kali": [(0, "MC-SCALE"), (1, "MC-SCALE")], "benar": [(0, "MC-SCALE")]},
        hints=[
            "Hitung kedua volume dulu, lalu bandingkan.",
            f"Rusuk baru = 2 × {s} = {2 * s} cm.",
            f"{v2} : {v1} = …",
        ],
        solution=[
            f"Volume awal = {s} × {s} × {s} = {v1} cm³.",
            f"Volume baru = {2 * s} × {2 * s} × {2 * s} = {v2} cm³.",
            f"{v2} : {v1} = 8. Volume menjadi 8 kali, bukan 2 kali.",
            "Jadi kata Dina tidak benar.",
        ],
        scene="edge_scaling",
        scene_props={"factor": 2},
        params={"s": s},
    )


# ---------------------------------------------------------------- API generator
def templates_for(module_id: str, level: str | None = None) -> list[Template]:
    return [t for t in REGISTRY.values() if t.module == module_id and (level is None or t.level == level)]


def pick_template(module_id: str, level: str, used: set[str], rng: random.Random) -> Template:
    candidates = templates_for(module_id, level) or templates_for(module_id)
    fresh = [t for t in candidates if t.id not in used]
    return rng.choice(fresh or candidates)


def build(template_id: str, rng: random.Random | None = None) -> Built:
    return REGISTRY[template_id].build(rng or random.Random())
