"""TCP connect port scanning (no root needed)."""

import socket
from concurrent.futures import ThreadPoolExecutor


def check_port(ip, port, timeout=1.0):
    """Return True if the port accepts a TCP connection within `timeout` seconds."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(timeout)
        return s.connect_ex((ip, port)) == 0


def scan_host_ports(ip, ports):
    """Check all `ports` on one host in parallel and return the open ones, in input order."""
    open_ports = []

    with ThreadPoolExecutor(max_workers=50) as executor:
        futures = [
            executor.submit(check_port, ip, port)
            for port in ports
        ]

        for port, future in zip(ports, futures):
            if future.result():
                open_ports.append(port)

    return open_ports


if __name__ == "__main__":
    print(scan_host_ports("127.0.0.1", [22, 80, 8000, 6379]))