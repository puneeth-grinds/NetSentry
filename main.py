import yaml
from urllib.parse import urlparse
import argparse
from scanner.storage import initialize_database
import logging

def build_parser():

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
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s - %(levelname)s - %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
        handlers=[
            logging.FileHandler("netsentry.log"),
            logging.StreamHandler()
        ]
    )


def main():
    args = build_parser().parse_args()
    config = load_config(args.config)
    setup_logging()

    if args.subnet is not None:
        config["subnet"] = args.subnet

    if args.interval is not None:
        config["interval"] = args.interval

    if args.ports is not None:
        config["ports"] = args.ports

    initialize_database(get_db_path(config["database"]))

    logging.info("scan started")
    # ... the scan work goes here (next step: the scan_runs row) ...
    logging.info("scan finished")


if __name__ == "__main__":
    main()
