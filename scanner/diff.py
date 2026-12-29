def diff_scans(old_hosts, new_hosts, old_ports, new_ports):
    """Compare two scans and return a list of {'change_type', 'details'} dicts.

    hosts are sets of IPs, ports are sets of (ip, port). Port changes are only
    reported for hosts present in both scans. change_type is one of
    new_host, host_gone, port_opened, port_closed.
    """
    changes = []

    for ip in sorted(new_hosts - old_hosts):
        changes.append({"change_type": "new_host", "details": ip})

    for ip in sorted(old_hosts - new_hosts):
        changes.append({"change_type": "host_gone", "details": ip})

    common_hosts = old_hosts & new_hosts

    for ip, port in sorted(new_ports - old_ports):
        if ip in common_hosts:
            changes.append(
                {
                    "change_type": "port_opened",
                    "details": f"{ip}:{port}",
                }
            )

    for ip, port in sorted(old_ports - new_ports):
        if ip in common_hosts:
            changes.append(
                {
                    "change_type": "port_closed",
                    "details": f"{ip}:{port}",
                }
            )

    return changes
