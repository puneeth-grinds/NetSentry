<p align="center">
  <img alt="NetSentry: network change detector" src="docs/hero.svg" width="100%">
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/python-3.9%2B-3776AB?logo=python&logoColor=white">
  <img alt="SQLite" src="https://img.shields.io/badge/storage-SQLite-003B57?logo=sqlite&logoColor=white">
  <img alt="Grafana" src="https://img.shields.io/badge/dashboard-Grafana-F46800?logo=grafana&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-50%20passing-brightgreen">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#grafana">Grafana</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#risk-levels">Risk levels</a> ·
  <a href="#more">More</a>
</p>

<p align="center">
  <img alt="15 service signatures, 4 change types, 5 risk levels, 50 tests passing" src="docs/stats.svg" width="100%">
</p>

<p align="center">
  <img alt="Use it only on networks you own. NetSentry sends ARP requests and opens TCP connections to every device it finds. Only scan networks you own or have explicit written permission to scan. Scanning other people's networks can be illegal. You are responsible for how you use this tool." src="docs/warning.svg" width="100%">
</p>

<a name="what-it-does"></a>
<p align="center">
  <img alt="What it does" src="docs/h-what.svg" width="100%">
</p>

<p align="center">
  <img alt="Eight features: discover devices, scan ports, identify services, rate the risk, track changes, run on a schedule, see it in Grafana, stay local" src="docs/features.svg" width="100%">
</p>

<a name="how-it-works"></a>
<p align="center">
  <img alt="How it works" src="docs/h-how.svg" width="100%">
</p>

<p align="center">
  <img alt="Pipeline: discover, probe, identify, rate and compare. Results are saved to SQLite and read by Grafana." src="docs/pipeline.svg" width="100%">
</p>

Each scan is compared with the previous finished scan of the same subnet, and every difference is saved as one of four changes:

```
new_host      192.168.1.12          a device joined
host_gone     192.168.1.8           a device disappeared
port_opened   192.168.1.4:8080      something started listening
port_closed   192.168.1.2:80        something stopped listening
```

The code for each step: [`discovery.py`](scanner/discovery.py), [`portscan.py`](scanner/portscan.py), [`fingerprint.py`](scanner/fingerprint.py), [`risk_rules.py`](scanner/risk_rules.py), [`diff.py`](scanner/diff.py).

<a name="quick-start"></a>
<p align="center">
  <img alt="Quick start" src="docs/h-start.svg" width="100%">
</p>

```bash
git clone https://github.com/puneeth-grinds/NetSentry.git
cd NetSentry

python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

sudo .venv/bin/python main.py --once      # one scan, then exit
sudo .venv/bin/python main.py             # keep scanning every `interval` seconds
```

Developed and tested on macOS; Linux should work too. Windows needs [Npcap](https://npcap.com) and is untested.
Use `sudo .venv/bin/python` (not plain `python`) so `sudo` uses your virtual environment.

The second scan prints what changed:

```
change detected: new_host 192.168.1.12
change detected: port_opened 192.168.1.4:8080
2 change(s) since run 1
```

Flags: `--once`, `--interval 60`, `--subnet 10.0.0.0/24`, `--ports 22 80 443`, `--config other.yaml`. `--once` and `--interval` can't be combined. Press **Ctrl+C** to stop the loop.

<a name="configuration"></a>
<p align="center">
  <img alt="Configuration" src="docs/h-config.svg" width="100%">
</p>

[`config.yaml`](config.yaml) holds the defaults. A command-line flag beats the file, and the file beats the built-in default.

```yaml
subnet: auto                          # "auto" detects your network, or use 192.168.1.0/24
ports: [21, 22, 23, 25, 80, 443, 445, 3306, 3389, 6379]
interval: 360                         # seconds between scans when looping
database: sqlite:///netsentry.db      # sqlite:////full/path.db (four slashes) is absolute
```

> **Keep the database out of cloud-synced folders** (OneDrive, Dropbox, iCloud). Syncing can lock the file mid-scan and cause `disk I/O error`. Use an absolute path elsewhere, like `sqlite:////Users/you/netsentry.db`.

<a name="grafana"></a>
<p align="center">
  <img alt="Grafana" src="docs/h-grafana.svg" width="100%">
</p>

The data source and dashboard are provisioned from files, so there is nothing to click through. You need [Podman](https://podman.io) or Docker.

```bash
cp .env.example .env
# edit .env: choose a password and set NETSENTRY_DB to the full path of your database

podman compose up -d        # or: docker compose up -d
```

Open **http://localhost:3000**, sign in as `admin`, and open the **NetSentry** dashboard. It shows hosts up, critical and high-risk ports, the last scan time, every open port with its risk, trends over time, and recent changes.

Grafana listens on 127.0.0.1 only and opens the database read-only. Panels use finished scans only, so an interrupted scan never shows up half-complete.

<a name="risk-levels"></a>
<p align="center">
  <img alt="Risk levels" src="docs/h-risk.svg" width="100%">
</p>

<p align="center">
  <img alt="Risk levels by port: 23, 21 and 445 critical; 25, 3306, 3389 and 6379 high; 80, 443 and 22 medium; everything else info" src="docs/risk.svg" width="100%">
</p>

The rules are a plain dictionary in [`scanner/risk_rules.py`](scanner/risk_rules.py), so adding your own takes one line.

<a name="more"></a>
<p align="center">
  <img alt="More" src="docs/h-more.svg" width="100%">
</p>

<details>
<summary><b>Tests</b></summary>

<br>

```bash
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest
```

50 tests cover diffing, risk rules, fingerprinting, port scanning, storage and config. They use local sockets and a temporary database, so they need no `sudo` and don't touch your network.

</details>

<details>
<summary><b>Database schema</b></summary>

<br>

| Table | Columns |
|---|---|
| `scan_runs` | `id`, `started_at`, `finished_at`, `subnet` |
| `hosts` | `id`, `scan_run_id`, `ip`, `mac`, `hostname`, `status` |
| `ports` | `id`, `host_id`, `port`, `protocol`, `state`, `service`, `banner`, `risk_level`, `risk_reason` |
| `changes` | `id`, `scan_run_id`, `change_type`, `details` |

Timestamps are UTC, ISO 8601. The SQL is plain, so moving to Postgres later is straightforward.

</details>

<details>
<summary><b>Troubleshooting</b></summary>

<br>

| Problem | Fix |
|---|---|
| `ARP discovery needs root` | Run with `sudo .venv/bin/python main.py` |
| `disk I/O error` while saving | The database is in a synced folder. Move it, see Configuration. |
| Grafana says "data source not found" | Check `NETSENTRY_DB` in `.env` points at your real database, then `podman compose up -d` |
| `podman compose` can't connect | Run `podman machine start` |
| Plugin download fails with `x509: certificate signed by unknown authority` | A corporate proxy is intercepting HTTPS. Ask IT for the certificate, or try another network. |

</details>

<details>
<summary><b>Limitations</b></summary>

<br>

- **ARP is lossy.** A sleeping phone can miss a sweep and show up as `host_gone`, then `new_host` on the next scan.
- **HTTPS ports get no banner.** Port 443 expects TLS, so the service shows as `unknown`.
- **A heuristic, not a vulnerability scanner.** Risk comes from the port and banner. It doesn't check versions against CVE databases.
- IPv4 and TCP only, on the local subnet.

</details>

<p align="center"><sub><a href="LICENSE">MIT License</a> · 2026 puneeth-grinds</sub></p>
