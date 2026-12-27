import nmap
f
def scan_devices_for_ports(ip, ports):
    nm = nmap.PortScanner()
    
    nm.scan(hosts=ip, arguments=ports)
    
    for host in nm.all_hosts():
        print(f"\nDevice: {host} ({nm[host].hostname()})")
        print(f"State: {nm[host].state()}")

        for proto in nm[host].all_protocols():
            ports = sorted(nm[host][proto].keys())
            for port in ports:
                service = nm[host][proto][port]
                print(f"  Port {port}/{proto}: {service['state']} "
                      f"({service['name']} {service['version']})")