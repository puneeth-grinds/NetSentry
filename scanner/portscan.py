import socket
from concurrent.futures import ThreadPoolExecutor

def check_port(ip, port, timeout=1.0):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(timeout)
        return s.connect_ex((ip, port)) == 0

if __name__ == "__main__":
    print(check_port("192.168.1.1", 80))
    print(check_port("192.168.1.1", 23))
    print(check_port("127.0.0.1", 8000))