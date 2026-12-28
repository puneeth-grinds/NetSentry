def diff_scans(old_hosts, new_hosts, old_ports, new_ports):
    changes = []
    
    for ip in sorted(new_hosts - old_hosts):
        changes.append({"change_type": "new_host", "details": ip})
        
    for ip in sorted(new_ports - old_ports):
        changes.append({"change_type": "new_port", "details": ip})
    
    common_hosts = old_hosts & new_hosts
    
    