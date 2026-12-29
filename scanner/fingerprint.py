"""Banner grabbing and service identification for open ports."""

import socket

HTTP_PROBE = b"HEAD / HTTP/1.0\r\n\r\n"
# Servers that stay quiet until spoken to: port -> bytes to send.
PROBES = {80: HTTP_PROBE, 8000: HTTP_PROBE, 8080: HTTP_PROBE, 6379: b"PING\r\n"}

# (text to look for in the lowercased banner, service name).
# First match wins, so specific names come before generic ones.
SERVICE_MARKERS = [
    ("openssh", "ssh"),
    ("dropbear", "ssh"),
    ("vsftpd", "ftp"),
    ("proftpd", "ftp"),
    ("nginx", "http"),
    ("apache", "http"),
    ("microsoft-iis", "http"),
    ("lighttpd", "http"),
    ("redis", "redis"),
    ("mysql", "mysql"),
    ("postgresql", "postgres"),
    ("ssh-", "ssh"),
    ("http/", "http"),
    ("smtp", "smtp"),
    ("+pong", "redis"),
]


def probe_port(ip, port, timeout=2.0):
    """Connect to an open port and return its banner text, or None if it says nothing.

    Reads first (SSH, FTP and SMTP greet on connect). If nothing arrives and the
    port is in PROBES, sends that probe and reads the reply.
    """
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(timeout)
            s.connect((ip, port))

            try:
                data = s.recv(1024)
            except OSError:
                data = None

            if data is None and port in PROBES:
                s.sendall(PROBES[port])

                try:
                    data = s.recv(1024)
                except socket.timeout:
                    data = b""

            if not data:
                return None

            return data.decode("utf-8", errors="ignore").strip()

    except OSError:
        return None


def identify_service(banner):
    """Return a service name (e.g. 'ssh', 'http', 'redis') for a banner, or None if unknown."""
    if not banner:
        return None

    banner = banner.lower()

    for text, services in SERVICE_MARKERS:
        if text in banner:
            return services

    return None


if __name__ == "__main__":
    print(identify_service("SSH-2.0-OpenSSH_8.9"))  # ssh
    print(identify_service("+PONG"))  # redis
    print(identify_service("HTTP/1.0 200 OK\r\nServer: nginx"))  # http
    print(identify_service(None))  # None
