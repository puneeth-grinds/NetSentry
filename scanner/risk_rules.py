"""Risk rating for open ports."""

# port -> (risk level, reason). Levels: critical, high, medium, low, info (always lowercase).
RISK_RULES = {
    21: ("critical", "FTP transfers credentials and files in plain text"),
    22: ("medium", "SSH is secure if configured properly, but targeted by brute-force"),
    23: ("critical", "Telnet sends passwords in plain text"),
    25: ("high", "SMTP can be abused as an open relay for spam or phishing"),
    80: ("medium", "HTTP transmits web traffic and session cookies in plain text"),
    443: ("medium", "HTTPS encrypts traffic, but may still host vulnerable web apps"),
    445: ("critical", "SMB is a primary target for ransomware and lateral movement"),
    3306: ("high", "MySQL/MariaDB exposed to brute-force and SQL injection"),
    3389: ("high", "RDP is heavily targeted for brute-force and credential stuffing"),
    6379: (
        "high",
        "Redis is a database that should not be exposed; often runs with no password",
    ),
}


def assess_risk(port, service, banner):
    """Return (risk_level, risk_reason) for one open port.

    Starts from the port's baseline in RISK_RULES (unknown ports are 'info'),
    and raises it to critical if the banner shows Redis answering without a password.
    """
    level, reason = RISK_RULES.get(port, ("info", "no known risk"))

    if banner and "+pong" in banner.lower():
        service_name = service or "Redis"
        return "critical", f"{service_name} Redis accepts commands without a password"

    return level, reason


if __name__ == "__main__":

    print(assess_risk(23, None, None))  # critical
    print(assess_risk(6379, "redis", "+PONG"))  # critical, no password
    print(assess_risk(6379, "redis", "-NOAUTH"))  # high
    print(assess_risk(9999, None, None))  # info
