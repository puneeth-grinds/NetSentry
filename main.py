"""NetSentry: scan a network you own, record hosts and open ports, flag risks, track changes."""

import yaml
import argparse
import ipaddress
import sys
import logging
import time
from urllib.parse import urlparse
from scanner.storage import (
    initialize_database,
    connect,
    create_scan_run,
    finish_scan_run,
    save_host,
    save_port,
    get_previous_run_id,
    get_host_ips,
    get_open_ports,
    save_changes,
)
from scanner.discovery import detect_subnet
from scanner.discovery import arp_scan, add_hostname, is_root
from scanner.portscan import scan_host_ports
from scanner.fingerprint import probe_port, identify_service
from scanner.risk_rules import assess_risk
from scanner.diff import diff_scans


def build_parser():
    """Build the command-line parser. Flags override config.yaml; --interval and --once are mutually exclusive."""
    parser = argparse.ArgumentParser(
        description="only scan networks you own or have permission to scan"
    )
    parser.add_argument("--config", default="config.yaml", help="Path to yaml config")
    parser.add_argument("--subnet", default=None, help="subnet overwrite")
    parser.add_argument("--ports", type=int, nargs="+", help="Server port")
    group = parser.add_mutually_exclusive_group(required=False)
    group.add_argument("--interval", type=int, default=None, help="scan time")
    group.add_argument("--once", action="store_true", help="run scan once and exit")
    return parser


def load_config(filename):
    """Read the YAML config and check the required keys and port numbers.

    Raises ValueError with a readable message if the file or a value is bad.
    """
    try:
        with open(filename) as file:
            config = yaml.safe_load(file)

    except FileNotFoundError:
        raise ValueError(f"Can't find config file: {filename}")
    except yaml.YAMLError as error:
        raise ValueError(f"Config has invalid YAML: {error}")

    for key in ("database", "ports", "subnet"):
        if key not in config:
            raise ValueError(f"Missing config key: {key}")

    for port in config["ports"]:
        if not isinstance(port, int) or not 1 <= port <= 65535:
            raise ValueError(f"Invalid Port: {port}")

    return config


def get_db_path(url):
    """Turn 'sqlite:///file.db' into 'file.db' (or '/abs/file.db' for four slashes)."""
    parsed = urlparse(url)
    if parsed.scheme != "sqlite":
        raise ValueError(f"Unsupported database type: {parsed.scheme!r}")
    # urlparse keeps one leading '/' that belongs to the URL syntax, not the path.
    return parsed.path.removeprefix("/")


def setup_logging():
    """Log to the console and to netsentry.log."""
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s - %(levelname)s - %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
        handlers=[logging.FileHandler("netsentry.log"), logging.StreamHandler()],
    )


def main():
    """Set things up once, then scan once (--once) or repeat every `interval` seconds.

    Precedence for every setting: command-line flag > config.yaml > default.
    """
    args = build_parser().parse_args()
    config = load_config(args.config)
    setup_logging()

    if not is_root():
        sys.exit(
            "Error: ARP discovery needs root. Run with sudo, "
            "e.g. sudo .venv/bin/python main.py"
        )

    if args.subnet is not None:
        config["subnet"] = args.subnet

    if args.interval is not None:
        config["interval"] = args.interval

    interval = config.get("interval", 300)

    if type(interval) is not int or interval <= 0:
        sys.exit("Error: interval must be a positive number of seconds")
    config["interval"] = interval

    if args.ports is not None:
        config["ports"] = args.ports

    # Subnet: flag > config > auto-detect. "auto" is resolved to a real subnet here.
    try:
        if str(config["subnet"]).lower() == "auto":
            config["subnet"] = detect_subnet()
        else:
            config["subnet"] = str(ipaddress.ip_network(config["subnet"], strict=False))
    except (RuntimeError, ValueError) as error:
        sys.exit(f"Error: {error}")

    db_path = get_db_path(config["database"])
    initialize_database(db_path)

    if args.once:
        run_scan(config, db_path)
        return
    try:
        while True:
            try:
                run_scan(config, db_path)
            except Exception:
                logging.exception("scan failed, retrying in %d s", interval)
            
            logging.info("next scan in %d s", interval)
            time.sleep(interval)
    except KeyboardInterrupt:
        logging.info("scan stopped by user")
        

def run_scan(config, db_path):
    """Run one full scan and store it.

    Discover hosts, scan ports, fingerprint services, rate risk, then diff
    against the previous run. Opens its own DB connection. If anything raises,
    finished_at stays NULL, so later diffs skip this run.
    """
    connection = connect(db_path)
    try:
        run_id = create_scan_run(connection, config["subnet"])
        logging.info("scan started (run %d, subnet %s)", run_id, config["subnet"])

        devices = add_hostname(arp_scan(config["subnet"]))
        logging.info("found %d host(s)", len(devices))
        for device in devices:
            host_id = save_host(connection, run_id, device)
            open_ports = scan_host_ports(device["ip"], config["ports"])
            for port in open_ports:
                banner = probe_port(device["ip"], port)
                service = identify_service(banner)
                risk_level, risk_reason = assess_risk(port, service, banner)
                save_port(
                    connection, host_id, port, service, banner, risk_level, risk_reason
                )
            logging.info(
                "%s: %d open port(s) %s", device["ip"], len(open_ports), open_ports
            )
        connection.commit()

        previous_id = get_previous_run_id(connection, run_id, config["subnet"])
        if previous_id is None:
            logging.info("first scan of this subnet; nothing to compare")
        else:
            changes = diff_scans(
                get_host_ips(connection, previous_id),  # old hosts
                get_host_ips(connection, run_id),  # current hosts
                get_open_ports(connection, previous_id),  # old ports
                get_open_ports(connection, run_id),  # current ports
            )
            for change in changes:
                save_changes(
                    connection, run_id, change["change_type"], change["details"]
                )
                logging.info(
                    "change detected: %s %s", change["change_type"], change["details"]
                )
            logging.info("%d change(s) since run %d", len(changes), previous_id)
            connection.commit()

        finish_scan_run(
            connection, run_id
        )  # skipped if the work above raises: finished_at stays NULL
        logging.info("scan finished (run %d)", run_id)
    finally:
        connection.close()


if __name__ == "__main__":
    main()
