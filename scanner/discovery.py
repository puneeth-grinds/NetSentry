
import ipaddress, socket

with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
    s.connect(("8.8.8.8"), 80)
    local_ip = s.getsockname()[0]
print(ipaddress.ip_network(f"{local_ip}/24", strict=False))