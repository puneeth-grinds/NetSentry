import socket

def probe_port(ip,port, timeout=2.0):
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(timeout)
            s.connect((ip, port))
            
            try:
                data = s.recv(1024)
            except:
                data = None