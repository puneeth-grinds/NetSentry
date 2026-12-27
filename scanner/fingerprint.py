import socket

def probe_port(ip,port, timeout=2.0):
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(timeout)
        
            result = s.connect_ex((ip, port))
            
            if result == 0:
                print(f"[+] Port {port} is OPEN")
                
                probe = b"HEAD / HTTP/1.0\r\n\r\n"
                s.sendall(probe)
                
                banner = s.recv(1024).decode('utf-8', errors='ignore').strip()
            
            else:
                print(f"[-] Port {port} is CLOSED or FILTERED")
    
    except socket.timeout:
        print(f"[!] Port {port} timed out (likely filtered by a firewall)")
    except socket.error as e:
        print(f"[!] Error probing port {port}: {e}")