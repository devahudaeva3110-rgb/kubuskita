import pytest

from app.services.numbers import approx_equal, format_id, parse_number


@pytest.mark.parametrize(
    "raw, expected",
    [
        ("125", 125), ("15,625", 15.625), ("1.728", 1728), ("1728", 1728), ("1.234.567", 1234567),
        ("93,75", 93.75), ("3/4", 0.75), (" 1 728 ", 1728), ("0,5", 0.5), ("-2", -2), ("1.728,5", 1728.5),
    ],
)
def test_parse_valid(raw, expected):
    assert approx_equal(parse_number(raw), expected)


@pytest.mark.parametrize("raw", ["", "abc", "1.5", "1,2,3", "3/0", None, "12.34"])
def test_parse_invalid(raw):
    assert parse_number(raw) is None


@pytest.mark.parametrize(
    "x, text",
    [(3375, "3.375"), (15.625, "15,625"), (1728, "1.728"), (93.75, "93,75"), (0.8, "0,8"), (125000, "125.000"), (1.0, "1"), (1234567.5, "1.234.567,5")],
)
def test_format_id(x, text):
    assert format_id(x) == text
