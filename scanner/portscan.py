"""TCP connect port scanning (no root needed)."""

import errno
import socket
from concurrent.futures import ThreadPoolExecutor


def check_port(ip, port, timeout=1.0, attempts=2):
    """Return True if the port accepts a TCP connection within `timeout` seconds.

    A refused connection means the port is closed for sure, so stop at once.
    Anything else (usually a timeout) may be a busy device dropping the
    connection, so try again; this avoids false port_closed changes.
    """
    for _ in range(attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(timeout)
            result = s.connect_ex((ip, port))

        if result == 0:
            return True
        if result == errno.ECONNREFUSED:
            return False

    return False


def scan_host_ports(ip, ports):
    """Check all `ports` on one host in parallel and return the open ones, in input order."""
    open_ports = []

    with ThreadPoolExecutor(max_workers=50) as executor:
        futures = [executor.submit(check_port, ip, port) for port in ports]

        for port, future in zip(ports, futures):
            if future.result():
                open_ports.append(port)

    return open_ports


if __name__ == "__main__":
    print(scan_host_ports("127.0.0.1", [22, 80, 8000, 6379]))
