import socket
import threading

from scanner.fingerprint import SERVICE_MARKERS, identify_service, probe_port


def start_server(greeting=None):
    """Start a tiny local server that sends `greeting` (if any) and closes. Returns its port."""
    server = socket.socket()
    server.bind(("127.0.0.1", 0))
    server.listen()

    def serve():
        connection, _ = server.accept()
        if greeting:
            connection.sendall(greeting)
        connection.close()
        server.close()

    threading.Thread(target=serve, daemon=True).start()
    return server.getsockname()[1]


def free_closed_port():
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    return port


# --- identify_service ---


def test_identify_ssh():
    assert identify_service("SSH-2.0-OpenSSH_8.9") == "ssh"


def test_identify_http():
    assert identify_service("HTTP/1.0 200 OK\r\nServer: nginx") == "http"


def test_identify_redis():
    assert identify_service("+PONG") == "redis"


def test_identify_is_case_insensitive():
    assert identify_service("220 PROFTPD Server ready") == "ftp"


def test_identify_unknown_banner_is_none():
    assert identify_service("something we have never seen") is None


def test_identify_no_banner_is_none():
    assert identify_service(None) is None
    assert identify_service("") is None


def test_has_at_least_ten_signatures():
    assert len(SERVICE_MARKERS) >= 10


# --- probe_port ---


def test_probe_reads_greeting():
    port = start_server(b"SSH-2.0-OpenSSH_8.9\r\n")
    assert probe_port("127.0.0.1", port, timeout=1.0) == "SSH-2.0-OpenSSH_8.9"


def test_probe_silent_server_gives_none():
    port = start_server(greeting=None)
    assert probe_port("127.0.0.1", port, timeout=1.0) is None


def test_probe_closed_port_gives_none():
    assert probe_port("127.0.0.1", free_closed_port(), timeout=1.0) is None
