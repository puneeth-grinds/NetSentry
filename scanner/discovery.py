
import ipaddress, socket, psutil

def get_subnets():
    for interface, addrs in psutil.net_if_addrs().items():
        for addr in addrs:
            if addr.family == socket.AF_INET and not addr.address.startswith("127."):
                ip  = addr.address
                netmask = addr.netmask
                
                network = ipaddress.IPv4Interface(f"{ip}/{netmask}")

                print(f"Interface: {interface}")
                print(f"  IP Address:  {ip}")
                print(f"  Subnet Mask: {netmask}")
                print(f"  CIDR:        {network.with_prefixlen}")
                print(f"  Network ID:  {network.network}\n")
            
get_subnets()