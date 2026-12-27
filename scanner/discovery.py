import ipaddress
import socket

import psutil
from scapy.all import ARP, Ether, srp


def get_local_ip():
    """IP address of the interface used to reach the network (sends no packets)."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]


def detect_subnet():
    """Return the local subnet as a string, e.g. '192.168.1.0/24'."""
    try:
        local_ip = get_local_ip()
    except OSError as error:
        raise RuntimeError(
            f"Could not detect the local network (is it connected?): {error}"
        )

    for addrs in psutil.net_if_addrs().values():
        for addr in addrs:
            if addr.family == socket.AF_INET and addr.address == local_ip:
                return str(
                    ipaddress.IPv4Interface(f"{local_ip}/{addr.netmask}").network
                )

    raise RuntimeError(f"No network interface found with IP {local_ip}")

def arp_scan(subnet: str, iface: str = None) -> list[dict]:
    # Create an ARP request packet for the IP range/subnet
    arp_request = ARP(pdst=subnet)
    
    broadcast = Ether(dst="ff:ff:ff:ff:ff:ff")
    packet = broadcast / arp_request
    
    # send the packet for layer 2 and record the response
    answered, _ = srp(packet, timeout=2, iface=iface, verbose=False)
    
    devices = []
    for sent, recieved in answered:
        devices.append({"ip": recieved.psrc, "mac": recieved.hwsrc})
    devices.sort(key=lambda d: ipaddress.ip_address(d["ip"]))
    return devices
    
def get_device_info(ip_address):
    try:
        hostname, _, _ = socket.gethostbyaddr(ip_address)
    except socket.heerror:
        hostname = "unknown (No Reverse DNS Record)"
    except socket.gaierror:
        hostname = "Invalid IP address format"
    except socket.timeout:
        hostname = "Lookup timeout" 
    return hostname

if __name__ == "__main__":
    subnet = detect_subnet()
    arp = arp_scan(subnet)
    device_name = get_device_info(arp)
    print("subnet/ip range:", subnet)
    print("devices on the network:", arp)
    print("host names:", device_name)
