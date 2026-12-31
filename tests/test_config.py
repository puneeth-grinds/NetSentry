import pytest

from main import get_db_path, load_config


def write_config(tmp_path, text):
    path = tmp_path / "config.yaml"
    path.write_text(text)
    return str(path)


VALID = """
subnet: auto
ports: [22, 80, 443]
interval: 360
database: sqlite:///netsentry.db
"""


def test_valid_config_loads(tmp_path):
    config = load_config(write_config(tmp_path, VALID))
    assert config["ports"] == [22, 80, 443]
    assert config["subnet"] == "auto"


def test_missing_file(tmp_path):
    with pytest.raises(ValueError, match="Can't find config file"):
        load_config(str(tmp_path / "nope.yaml"))


def test_invalid_yaml(tmp_path):
    with pytest.raises(ValueError, match="invalid YAML"):
        load_config(write_config(tmp_path, "ports: [22, 80\n"))


@pytest.mark.parametrize("key", ["database", "ports", "subnet"])
def test_missing_required_key(tmp_path, key):
    lines = [line for line in VALID.strip().splitlines() if not line.startswith(key)]
    with pytest.raises(ValueError, match=f"Missing config key: {key}"):
        load_config(write_config(tmp_path, "\n".join(lines)))


@pytest.mark.parametrize("bad_port", ["0", "70000", "'80'", "-5"])
def test_invalid_port(tmp_path, bad_port):
    text = VALID.replace("[22, 80, 443]", f"[22, {bad_port}]")
    with pytest.raises(ValueError, match="Invalid Port"):
        load_config(write_config(tmp_path, text))


def test_db_path_relative():
    assert get_db_path("sqlite:///netsentry.db") == "netsentry.db"


def test_db_path_absolute():
    assert get_db_path("sqlite:////Users/me/netsentry.db") == "/Users/me/netsentry.db"


def test_db_path_unsupported_database():
    with pytest.raises(ValueError, match="Unsupported database type"):
        get_db_path("postgresql://localhost/netsentry")
