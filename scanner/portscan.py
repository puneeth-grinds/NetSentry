import nmap
f
def scan_devices_for_ports(ip, ports):
    nm = nmap.PortScanner()
    
    nm.scan(hosts=ip, arguments=ports)