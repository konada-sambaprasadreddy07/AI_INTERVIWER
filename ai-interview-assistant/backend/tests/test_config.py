import pytest

from app.core.config import _unquote_env_value


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ('"C:\\path with spaces\\service-account.json"', "C:\\path with spaces\\service-account.json"),
        ("'quoted value'", "quoted value"),
        ("plain value", "plain value"),
    ],
)
def test_unquote_env_value(value, expected):
    assert _unquote_env_value(value) == expected
