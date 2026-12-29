import ipaddress
import os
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


def is_root() -> bool:
    """True if running with root privileges (needed to send raw ARP packets)."""
    return hasattr(os, "geteuid") and os.geteuid() == 0


def arp_scan(
    subnet: str, iface: str = None, timeout: int = 3, retry: int = 2, passes: int = 2
) -> list[dict]:
    """Find devices responding to ARP requests on an authorized local subnet.

    The sweep runs `passes` times and the answers are merged (one entry per IP),
    because a sleeping device can miss one sweep and look like a host_gone change.
    """
    arp_request = ARP(pdst=subnet)
    broadcast = Ether(dst="ff:ff:ff:ff:ff:ff")
    packet = broadcast / arp_request

    devices = []
    seen_ips = set()
    for _pass in range(passes):
        # retry: unanswered requests are re-sent, so one dropped packet doesn't hide a device
        answered, _ = srp(
            packet, timeout=timeout, retry=retry, iface=iface, verbose=False
        )

        for _, received in answered:
            if received.psrc not in seen_ips:
                seen_ips.add(received.psrc)
                devices.append({"ip": received.psrc, "mac": received.hwsrc})

    devices.sort(key=lambda device: ipaddress.ip_address(device["ip"]))
    return devices


def get_hostname(ip_address: str) -> str:
    """Look up a hostname using reverse DNS."""
    try:
        hostname, _, _ = socket.gethostbyaddr(ip_address)
        return hostname
    except (socket.herror, socket.gaierror, socket.timeout):
        return None


def add_hostname(devices):
    """Add a 'hostname' key (reverse DNS name, or None) to each device and return the list."""
    for device in devices:
        device["hostname"] = get_hostname(device["ip"])
    return devices


if __name__ == "__main__":
    subnet = detect_subnet()
    devices = add_hostname(arp_scan(subnet))

    print("Subnet/IP range:", subnet)
    for device in devices:
        print(
            f'IP: {device["ip"]} | MAC: {device["mac"]} | Hostname: {device["hostname"]}'
        )
