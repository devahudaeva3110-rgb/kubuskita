import random
from datetime import datetime, timedelta, timezone

import jwt
import pytest

from app.services import auth, misconceptions, pathing, scoring
from app.services.item_generator import REGISTRY, build, pick_template, vol_wrongs
from app.services.numbers import approx_equal


# ------------------------------------------------------------ miskonsepsi & penilaian
@pytest.mark.parametrize(
    "s, answer, correct, code",
    [
        (5, "125", True, None),
        (5, "15", False, "MC-S3"),
        (5, "25", False, "MC-S2"),
        (5, "150", False, "MC-LP"),
        (2.5, "15,625", True, None),
        (2.5, "156,25", False, "MC-DEC"),
        (2.5, "7,5", False, "MC-S3"),
        (12, "1.728", True, None),
        (5, "99", False, None),
    ],
)
def test_volume_step(s, answer, correct, code):
    res = scoring.evaluate_number(s**3, vol_wrongs(s), answer)
    assert res.valid and res.correct is correct and res.misconception == code


def test_conversion_misconceptions():
    from app.services.item_generator import convert_wrongs

    wrong = convert_wrongs(1.728, factor_up=True)
    assert scoring.evaluate_number(1728, wrong, "17,28").misconception == "MC-UNIT10"
    assert scoring.evaluate_number(1728, wrong, "1,728").misconception == "MC-INC"
    assert scoring.evaluate_number(1728, wrong, "1.728").correct


def test_invalid_number():
    assert scoring.evaluate_number(125, [], "1.5").valid is False


def test_choice():
    step = {"kind": "choice", "options": ["a", "b", "c"]}
    assert scoring.evaluate_step(step, 2, [], "2", None, {}).correct
    assert scoring.evaluate_step(step, 2, [[0, "MC-S3"]], "0", None, {}).misconception == "MC-S3"
    assert scoring.evaluate_step(step, 2, [], "7", None, {}).valid is False


def test_marks():
    targets = {"0": "rusuk", "1": "penting", "2": "tidak perlu", "3": "ditanya"}
    ok = [{"i": 0, "label": "rusuk"}, {"i": 3, "label": "ditanya"}]
    assert scoring.evaluate_marks(targets, ok).correct
    assert scoring.evaluate_marks(targets, [{"i": 3, "label": "ditanya"}]).misconception == "MC-RUSUK"
    assert scoring.evaluate_marks(targets, ok + [{"i": 2, "label": "rusuk"}]).misconception == "MC-RUSUK"
    missing_asked = scoring.evaluate_marks(targets, [{"i": 0, "label": "rusuk"}])
    assert not missing_asked.correct and missing_asked.misconception is None


def test_feedback_messages_exist_for_every_code():
    for code in misconceptions.SCENES:
        assert code in misconceptions.MESSAGES
    assert misconceptions.feedback_for(None) == misconceptions.GENERIC


# ------------------------------------------------------------ generator
@pytest.mark.parametrize("template_id", sorted(REGISTRY))
def test_every_template_is_consistent(template_id):
    for seed in range(25):
        built = build(template_id, random.Random(seed))
        spec = built.to_spec()
        keys = [s["key"] for s in spec["steps"]]
        assert len(keys) == len(set(keys))
        assert len(spec["hints"]) == 3 and spec["solution"]
        for step in spec["steps"]:
            if step["kind"] == "mark":
                assert "rusuk" in spec["mark_targets"].values() and "ditanya" in spec["mark_targets"].values()
                continue
            exp = spec["expected"][step["key"]]
            if step["kind"] == "choice":
                assert 0 <= exp < len(step["options"])
            # tidak ada pola salah yang sama dengan kunci
            for value, _ in spec["wrong"].get(step["key"], []):
                if step["kind"] == "number":
                    assert not approx_equal(float(value), float(exp)), (template_id, step["key"], value)
                else:
                    assert value != exp


def test_story_problem_expected_values():
    built = build("M6-T01", random.Random(1))
    s = built.params["s"]
    assert approx_equal(built.expected["L"], s**3 * 1000)


def test_pick_template_prefers_unused():
    rng = random.Random(0)
    used = {"M1-T01", "M1-T02", "M1-T03"}
    assert pick_template("M1", "mudah", used, rng).id == "M1-T04"


def test_text_length_rule():
    """Teks soal ≤ 40 kata (aturan cognitive load, pedoman-konten B8)."""
    for tid in REGISTRY:
        built = build(tid, random.Random(3))
        words = " ".join(p["text"] for p in built.stem_parts + built.question_parts).split()
        assert len(words) <= 40, (tid, len(words))


# ------------------------------------------------------------ pathing
def test_fading_up_and_down():
    level, good, bad = 1, 0, 0
    level, good, bad = pathing.update_fading(level, good, bad, pathing.GOOD)
    level, good, bad = pathing.update_fading(level, good, bad, pathing.GOOD)
    assert level == 2 and good == 0
    level, good, bad = pathing.update_fading(level, good, bad, pathing.BAD)
    level, good, bad = pathing.update_fading(level, good, bad, pathing.BAD)
    assert level == 1
    assert pathing.update_fading(3, 1, 0, pathing.GOOD)[0] == 3
    assert pathing.update_fading(1, 0, 1, pathing.BAD)[0] == 1


def test_outcome():
    assert pathing.outcome_of(0, 0) == pathing.GOOD
    assert pathing.outcome_of(2, 0) == pathing.BAD
    assert pathing.outcome_of(0, 3) == pathing.BAD
    assert pathing.outcome_of(1, 1) == pathing.NEUTRAL


def test_set_sizes_between_3_and_5():
    for plan in pathing.SET_PLANS.values():
        assert 3 <= len(plan) <= 5


def test_module_statuses():
    st = pathing.module_statuses(["M1", "M2", "M3"], {"M1"})
    assert st == {"M1": "done", "M2": "recommended", "M3": "available"}


# ------------------------------------------------------------ auth
def test_normalize_and_hash():
    assert auth.normalize_code(" 8a m4kp ") == "8A-M4KP"
    assert auth.normalize_code("8a-m4kp") == "8A-M4KP"
    assert auth.hash_code("8a-m4kp", "p") == auth.hash_code("8AM4KP", "p")
    assert auth.hash_code("8A-M4KP", "p") != auth.hash_code("8A-M4KP", "q")


def test_generate_code_format():
    code = auth.generate_code("8A")
    assert code.startswith("8A-") and len(code) == 7
    assert all(ch in auth.ALPHABET for ch in code[3:])


def test_token_roundtrip_and_expiry():
    token, _ = auth.create_token("s1", "c1", "secret", 30)
    assert auth.decode_token(token, "secret")["sub"] == "s1"
    old, _ = auth.create_token("s1", "c1", "secret", 1, now=datetime.now(timezone.utc) - timedelta(days=3))
    with pytest.raises(jwt.ExpiredSignatureError):
        auth.decode_token(old, "secret")
