from scanner.risk_rules import RISK_RULES, assess_risk

LEVELS = {"critical", "high", "medium", "low", "info"}


def test_known_port_uses_its_rule():
    level, reason = assess_risk(23, None, None)
    assert level == "critical"
    assert reason == RISK_RULES[23][1]


def test_unknown_port_is_info():
    assert assess_risk(9999, None, None) == ("info", "no known risk")


def test_redis_that_answers_pong_is_critical():
    level, _ = assess_risk(6379, "redis", "+PONG")
    assert level == "critical"


def test_redis_with_password_stays_high():
    level, _ = assess_risk(6379, "redis", "-NOAUTH Authentication required.")
    assert level == "high"


def test_redis_without_banner_stays_high():
    level, _ = assess_risk(6379, None, None)
    assert level == "high"


def test_all_rule_levels_are_valid_lowercase():
    # the Grafana dashboard matches on these exact strings
    for port, (level, reason) in RISK_RULES.items():
        assert level in LEVELS, f"port {port} has bad level {level!r}"
        assert reason, f"port {port} has no reason"
