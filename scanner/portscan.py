import nmap
f
def scan_devices_for_ports(ip, ports):
    nm = nmap.PortScanner()
    
    nm.scan(hosts=ip, arguments=ports)
    
    for host in nm.all_hosts():
        print(f"\nDevice: {host} ({nm[host].hostname()})")
        print(f"State: {nm[host].state()}")