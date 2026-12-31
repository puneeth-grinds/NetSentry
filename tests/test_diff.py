from scanner.diff import diff_scans


def types(changes):
    """Turn the change dicts into (change_type, details) pairs for easy comparing."""
    return [(c["change_type"], c["details"]) for c in changes]


def test_no_changes():
    hosts = {"192.168.1.1"}
    ports = {("192.168.1.1", 80)}
    assert diff_scans(hosts, hosts, ports, ports) == []


def test_new_host():
    changes = diff_scans({"192.168.1.1"}, {"192.168.1.1", "192.168.1.2"}, set(), set())
    assert types(changes) == [("new_host", "192.168.1.2")]


def test_host_gone():
    changes = diff_scans({"192.168.1.1", "192.168.1.2"}, {"192.168.1.1"}, set(), set())
    assert types(changes) == [("host_gone", "192.168.1.2")]


def test_port_opened():
    hosts = {"192.168.1.1"}
    changes = diff_scans(hosts, hosts, set(), {("192.168.1.1", 80)})
    assert types(changes) == [("port_opened", "192.168.1.1:80")]


def test_port_closed():
    hosts = {"192.168.1.1"}
    changes = diff_scans(hosts, hosts, {("192.168.1.1", 80)}, set())
    assert types(changes) == [("port_closed", "192.168.1.1:80")]


def test_ports_of_new_host_are_not_reported_as_opened():
    # the new host is already reported as new_host
    changes = diff_scans(set(), {"192.168.1.9"}, set(), {("192.168.1.9", 22)})
    assert types(changes) == [("new_host", "192.168.1.9")]


def test_ports_of_missing_host_are_not_reported_as_closed():
    # a host we did not see says nothing about its ports
    changes = diff_scans({"192.168.1.9"}, set(), {("192.168.1.9", 22)}, set())
    assert types(changes) == [("host_gone", "192.168.1.9")]


def test_all_four_changes_together():
    old_hosts = {"192.168.1.1", "192.168.1.2", "192.168.1.9"}
    new_hosts = {"192.168.1.1", "192.168.1.2", "192.168.1.12"}
    old_ports = {("192.168.1.1", 443), ("192.168.1.2", 80)}
    new_ports = {("192.168.1.1", 443), ("192.168.1.2", 8080), ("192.168.1.12", 22)}

    changes = diff_scans(old_hosts, new_hosts, old_ports, new_ports)

    assert types(changes) == [
        ("new_host", "192.168.1.12"),
        ("host_gone", "192.168.1.9"),
        ("port_opened", "192.168.1.2:8080"),
        ("port_closed", "192.168.1.2:80"),
    ]
