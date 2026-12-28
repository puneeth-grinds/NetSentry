
RISK_RULES = {
    21: ("critical", "FTP transfers credentials and files in plain text"),
    22: ("medium", "SSH is secure if configured properly, but targeted by brute-force"),
    23: ("critical", "Telnet sends passwords in plain text"),
    25: ("high", "SMTP can be abused as an open relay for spam or phishing"),
    80: ("high", "HTTP transmits web traffic and session cookies in plain text"),
    443: ("medium", "HTTPS encrypts traffic, but may still host vulnerable web apps"),
    445: ("critical", "SMB is a primary target for ransomware and lateral movement"),
    3306: ("critical", "MySQL/MariaDB exposed to brute-force and SQL injection"),
    3389: ("critical", "RDP is heavily targeted for brute-force and credential stuffing"),
    6379: ("critical", "Redis lacks authentication by default and allows RCE"),
}