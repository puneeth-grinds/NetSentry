import socket

from scanner.portscan import check_port, scan_host_ports


def open_port():
    """Start a listening socket on a free local port. Returns (socket, port)."""
    server = socket.socket()
    server.bind(("127.0.0.1", 0))
    server.listen()
    return server, server.getsockname()[1]


def closed_port():
    """Find a local port that nothing is listening on."""
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    return port


def test_check_port_open():
    server, port = open_port()
    try:
        assert check_port("127.0.0.1", port) is True
    finally:
        server.close()


def test_check_port_closed():
    assert check_port("127.0.0.1", closed_port()) is False


def test_scan_host_ports_returns_only_open_ports_in_order():
    server1, port1 = open_port()
    server2, port2 = open_port()
    shut = closed_port()
    try:
        # input order: open, closed, open -> output keeps that order, without the closed one
        assert scan_host_ports("127.0.0.1", [port1, shut, port2]) == [port1, port2]
    finally:
        server1.close()
        server2.close()


def test_scan_host_ports_nothing_open():
    assert scan_host_ports("127.0.0.1", [closed_port()]) == []
