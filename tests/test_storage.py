import pytest

from scanner.storage import (
    connect,
    create_scan_run,
    finish_scan_run,
    get_host_ips,
    get_open_ports,
    get_previous_run_id,
    initialize_database,
    save_changes,
    save_host,
    save_port,
)

SUBNET = "192.168.1.0/24"


@pytest.fixture
def db(tmp_path):
    """A fresh empty database in a temporary folder."""
    path = str(tmp_path / "test.db")
    initialize_database(path)
    connection = connect(path)
    yield connection
    connection.close()


def test_host_and_port_round_trip(db):
    run_id = create_scan_run(db, SUBNET)
    host_id = save_host(db, run_id, {"ip": "192.168.1.4", "mac": "aa:bb", "hostname": None})
    save_port(db, host_id, 80, "http", "HTTP/1.0 200 OK", "medium", "plain text")
    db.commit()

    assert get_host_ips(db, run_id) == {"192.168.1.4"}
    assert get_open_ports(db, run_id) == {("192.168.1.4", 80)}


def test_run_without_hosts_is_empty(db):
    run_id = create_scan_run(db, SUBNET)
    assert get_host_ips(db, run_id) == set()
    assert get_open_ports(db, run_id) == set()


def test_runs_are_kept_separate(db):
    run1 = create_scan_run(db, SUBNET)
    save_host(db, run1, {"ip": "192.168.1.1"})
    run2 = create_scan_run(db, SUBNET)
    save_host(db, run2, {"ip": "192.168.1.2"})
    db.commit()

    assert get_host_ips(db, run1) == {"192.168.1.1"}
    assert get_host_ips(db, run2) == {"192.168.1.2"}


def test_previous_run_none_for_first_scan(db):
    run_id = create_scan_run(db, SUBNET)
    assert get_previous_run_id(db, run_id, SUBNET) is None


def test_previous_run_is_never_the_run_itself(db):
    run1 = create_scan_run(db, SUBNET)
    finish_scan_run(db, run1)

    assert get_previous_run_id(db, run1, SUBNET) is None


def test_previous_run_is_latest_finished_run(db):
    run1 = create_scan_run(db, SUBNET)
    finish_scan_run(db, run1)
    run2 = create_scan_run(db, SUBNET)
    finish_scan_run(db, run2)
    run3 = create_scan_run(db, SUBNET)  # the current scan

    assert get_previous_run_id(db, run3, SUBNET) == run2


def test_previous_run_skips_unfinished_runs(db):
    run1 = create_scan_run(db, SUBNET)
    finish_scan_run(db, run1)
    create_scan_run(db, SUBNET)  # crashed run: never finished
    run3 = create_scan_run(db, SUBNET)

    assert get_previous_run_id(db, run3, SUBNET) == run1


def test_previous_run_ignores_other_subnets(db):
    other = create_scan_run(db, "10.0.0.0/24")
    finish_scan_run(db, other)
    current = create_scan_run(db, SUBNET)

    assert get_previous_run_id(db, current, SUBNET) is None


def test_save_changes(db):
    run_id = create_scan_run(db, SUBNET)
    save_changes(db, run_id, "new_host", "192.168.1.5")
    db.commit()

    rows = db.execute("SELECT scan_run_id, change_type, details FROM changes").fetchall()
    assert rows == [(run_id, "new_host", "192.168.1.5")]
