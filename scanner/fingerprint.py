import socket
HTTP_PORTS = PROBES = {80: b"HEAD / HTTP/1.0\r\n\r\n", 8000: ..., 6379: b"PING\r\n"}

def probe_port(ip,port, timeout=2.0):
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(timeout)
            s.connect((ip, port))
            
            try:
                data = s.recv(1024)
            except OSError:
                data = None
            
            if data is None and port in HTTP_PORTS:
                s.sendall(b"HEAD / HTTP/1.0\r\n\r\n")
                
                try:
                    data = s.recv(1024)
                except socket.timeout:
                    data = b""
            
            if not data:
                return None
            
            return data.decode("utf-8", errors="ignore").strip()
    
    except OSError:
        return None