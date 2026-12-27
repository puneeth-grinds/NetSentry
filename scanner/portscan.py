import socket
from concurrent.futures import ThreadPoolExecutor

def check_port(ip, port, timeout=1.0):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(timeout)
        return s.connect_ex((ip, port)) == 0

def scan_host_ports(ip, ports):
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
    print(check_port("192.168.1.1", 80))
    print(check_port("192.168.1.1", 23))
    print(check_port("127.0.0.1", 8000))
    