import socket
from concurrent.futures import ThreadPoolExecutor

def check_port(ip, port, timeout=1.0):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(timeout)
        if s.connect_ex((ip, port)) == 0:
            try:
                s.sendall(b"HEAD / HTTP/1.0\r\n\r\n")
                banner = s.recv(1024).decode(errors="ignore").strip().splitlines()[0]
            except Exception:
                banner = "No banner"
            return port, banner
    return None

