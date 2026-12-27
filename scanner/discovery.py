import ipaddress
import socket

import psutil
from scapy.all import ARP, Ether, srp


def get_local_ip():
    """Get the local IPv4 address used to reach an external network."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]


def detect_subnet():
    """Return the local subnet, for example '192.168.1.0/24'."""
    try:
        local_ip = get_local_ip()
    except OSError as error:
        raise RuntimeError(
            f"Could not detect the local network (is it connected?): {error}"
        ) from error

    for addresses in psutil.net_if_addrs().values():
        for address in addresses:
            if (
                address.family == socket.AF_INET
                and address.address == local_ip
                and address.netmask
            ):
                network = ipaddress.IPv4Interface(
                    f"{local_ip}/{address.netmask}"
                ).network
                return str(network)

    raise RuntimeError(f"No network interface found with IP {local_ip}")


def arp_scan(subnet: str, iface: str = None) -> list[dict]:
    """Find devices responding to ARP requests on an authorized local subnet."""
    arp_request = ARP(pdst=subnet)
    broadcast = Ether(dst="ff:ff:ff:ff:ff:ff")
    packet = broadcast / arp_request

    answered, _ = srp(packet, timeout=2, iface=iface, verbose=False)

    devices = []
    for _, received in answered:
        devices.append({"ip": received.psrc, "mac": received.hwsrc})

    devices.sort(key=lambda device: ipaddress.ip_address(device["ip"]))
    return devices


def get_device_info(ip_address: str) -> str:
    """Look up a hostname using reverse DNS."""
    try:
        hostname, _, _ = socket.gethostbyaddr(ip_address)
        return hostname
    except socket.herror:
        return "unknown (no reverse DNS record)"
    except socket.gaierror:
        return "hostname lookup failed"
    except socket.timeout:
        return "lookup timed out"


if __name__ == "__main__":
    subnet = detect_subnet()
    devices = arp_scan(subnet)

    print("Subnet/IP range:", subnet)

    if not devices:
        print("No devices responded to ARP requests.")
    else:
        for device in devices:
            device["hostname"] = get_device_info(device["ip"])
            print(
                f'IP: {device["ip"]} | '
                f'MAC: {device["mac"]} | '
                f'Hostname: {device["hostname"]}'
            )