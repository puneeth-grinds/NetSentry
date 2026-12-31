<h1 align="center">🛡️ NetSentry</h1>

<p align="center">
  <b>Find every device on your network, see which ports are open, flag the risky ones,<br>
  and get told what changed since the last scan.</b>
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/python-3.9%2B-3776AB?logo=python&logoColor=white">
  <img alt="SQLite" src="https://img.shields.io/badge/storage-SQLite-003B57?logo=sqlite&logoColor=white">
  <img alt="Grafana" src="https://img.shields.io/badge/dashboard-Grafana-F46800?logo=grafana&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-50%20passing-brightgreen">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
</p>

<p align="center">
  <a href="#-quick-start">Quick start</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-grafana-dashboard">Dashboard</a> ·
  <a href="#%EF%B8%8F-configuration">Configuration</a> ·
  <a href="#-risk-levels">Risk levels</a> ·
  <a href="#-troubleshooting">Troubleshooting</a>
</p>

<table align="center">
  <tr>
    <td align="center"><b>15</b><br><sub>service signatures</sub></td>
    <td align="center"><b>4</b><br><sub>change types tracked</sub></td>
    <td align="center"><b>5</b><br><sub>risk levels</sub></td>
    <td align="center"><b>50</b><br><sub>tests passing</sub></td>
  </tr>
</table>

<p align="center">
  <img alt="NetSentry Grafana dashboard" src="docs/dashboard.png" width="900">
</p>

---

> ### “Another port scanner? Let us guess — it runs nmap and prints a list.”
> **Not quite.** A scanner tells you what is open *right now*. NetSentry remembers every scan,
> so it can tell you what **changed**: the new device, the port that opened overnight, the
> machine that vanished. That is the part that actually matters.

> ## ⚠️ Use it only on networks you own
> NetSentry sends ARP requests and opens TCP connections to every device it finds.
> **Only scan networks you own or have explicit written permission to scan.**
> Scanning other people's networks can be illegal and can get you into trouble with
> your employer, your school or your ISP. You are responsible for how you use this tool.

## ✨ What it does

| | |
|---|---|
| 🔎 **Discovers devices** | ARP sweep of your subnet (auto-detected), with MAC addresses and hostnames |
| 🔌 **Scans ports** | Fast multi-threaded TCP connect scan of the ports you choose |
| 🏷️ **Identifies services** | Reads banners and matches 15 signatures (SSH, HTTP, FTP, Redis, MySQL and more) |
| 🚦 **Rates the risk** | Every open port gets a level (`critical` to `info`) and a plain-English reason |
| 🔁 **Tracks changes** | New device? Device gone? Port opened or closed? It's recorded every scan |
| ⏱️ **Runs on a schedule** | Scan once, or loop every N seconds |
| 📊 **Shows it in Grafana** | A ready-made dashboard that loads by itself |

## 🧭 How it works

```mermaid
flowchart LR
    A["🛰️ ARP sweep"] --> B["🔌 TCP port scan"]
    B --> C["🏷️ Banner grab and fingerprint"]
    C --> D["🚦 Risk rating"]
    D --> E[("💾 SQLite")]
    E --> F["🔁 Diff against the last scan"]
    F --> E
    E --> G["📊 Grafana dashboard"]
```

Every scan runs the same five steps:

| Step | What happens | Where |
|---|---|---|
| **1. Discover** 🛰️ | Broadcasts ARP requests across the subnet, twice, so a device that misses one round is still caught. Collects IP, MAC and hostname. | [`discovery.py`](scanner/discovery.py) |
| **2. Probe** 🔌 | Opens a TCP connection to each configured port on each device, 50 at a time. A timeout is retried, so a slow reply isn't mistaken for a closed port. | [`portscan.py`](scanner/portscan.py) |
| **3. Identify** 🏷️ | Reads the banner the service sends, or sends a small probe to HTTP and Redis ports, then matches it against known signatures. | [`fingerprint.py`](scanner/fingerprint.py) |
| **4. Rate** 🚦 | Looks up the port's risk level, and raises it if the banner shows something worse (for example Redis answering with no password). | [`risk_rules.py`](scanner/risk_rules.py) |
| **5. Compare** 🔁 | Checks this scan against the previous finished one for the same subnet and records every difference. | [`diff.py`](scanner/diff.py) |

Results go into SQLite as they're found. Grafana only reads that file, so the scanner and the dashboard never get in each other's way.

**Example of what step 5 produces:**

```
new_host      192.168.1.12          a device joined
host_gone     192.168.1.8           a device disappeared
port_opened   192.168.1.4:8080      something started listening
port_closed   192.168.1.2:80        something stopped listening
```

## 🚀 Quick start

**You need:** Python 3.9+, and `sudo` (ARP needs raw network access). Developed and tested on macOS; Linux should work too.
Windows needs [Npcap](https://npcap.com) and is untested.

```bash
git clone https://github.com/puneeth-grinds/NetSentry.git
cd NetSentry

python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

sudo .venv/bin/python main.py --once      # one scan, then exit
```

You'll see a log like this, and everything is saved to a SQLite database:

```
scan started (run 1, subnet 192.168.1.0/24)
found 8 host(s)
192.168.1.4: 2 open port(s) [80, 443]
first scan of this subnet; nothing to compare
scan finished (run 1)
```

Run it again and the **second scan** reports what changed:

```
change detected: new_host 192.168.1.12
change detected: port_opened 192.168.1.4:8080
2 change(s) since run 1
```

> 💡 Use `sudo .venv/bin/python` (not plain `python`) so `sudo` uses your virtual environment.

## 🎛️ Command line

```bash
sudo .venv/bin/python main.py                       # keep scanning, every `interval` seconds from config.yaml
sudo .venv/bin/python main.py --once                # scan once and exit (good for cron)
sudo .venv/bin/python main.py --interval 60        # keep scanning, every 60 seconds
sudo .venv/bin/python main.py --subnet 10.0.0.0/24  # scan a specific subnet
sudo .venv/bin/python main.py --ports 22 80 443    # scan only these ports
sudo .venv/bin/python main.py --config other.yaml  # use another config file
```

`--once` and `--interval` can't be combined. Press **Ctrl+C** to stop the loop.

## ⚙️ Configuration

Settings live in [`config.yaml`](config.yaml). A command-line flag always wins over the file, and the file wins over the built-in default.

```yaml
subnet: auto                          # "auto" detects your network, or use 192.168.1.0/24
ports: [21, 22, 23, 25, 80, 443, 445, 3306, 3389, 6379]
interval: 360                         # seconds between scans when looping
database: sqlite:///netsentry.db      # created in the folder you run from
```

| Key | Meaning |
|---|---|
| `subnet` | `auto`, or a CIDR such as `192.168.1.0/24` |
| `ports` | TCP ports to check, each between 1 and 65535 |
| `interval` | Seconds between scans (a positive whole number) |
| `database` | `sqlite:///file.db` is relative to where you run it. `sqlite:////full/path/file.db` (four slashes) is an absolute path. |

> ⚠️ **Don't keep the database in a cloud-synced folder** (OneDrive, Dropbox, iCloud). Syncing can lock the file while a scan is writing and you'll get `disk I/O error`. Use an absolute path outside it, like `sqlite:////Users/you/netsentry.db`.

## 📊 Grafana dashboard

The dashboard and its data source are provisioned from files, so there is nothing to click through.
You need [Podman](https://podman.io) or Docker.

```bash
cp .env.example .env
# edit .env: choose a password and set NETSENTRY_DB to the full path of your database file

podman compose up -d        # or: docker compose up -d
```

Open **http://localhost:3000**, sign in as `admin` with the password from `.env`, and open the **NetSentry** dashboard.

| Panel | Shows |
|---|---|
| Hosts up | Devices found in the latest scan |
| Critical and high-risk ports | The number you want to be 0 |
| Last scan | When the scanner last finished |
| Open ports | Every open port with its service, risk level and reason |
| Hosts and open ports over time | How the network changes across scans |
| Ports by risk level | Where the risk is concentrated |
| Recent changes | New and missing devices, opened and closed ports |

- Grafana listens on **127.0.0.1 only**, so it isn't reachable from your Wi-Fi.
- It opens the database **read-only**. Only the scanner writes to it.
- Panels use only **finished** scans, so an interrupted scan never shows up half-complete.
- Edits you make in the browser are not saved to the files. To keep them: **Export → Export as code → Classic**, and paste the result into `grafana/dashboards/netsentry.json`.

## 🚦 Risk levels

| Port | Service | Level | Why |
|---|---|---|---|
| 23 | Telnet | 🔴 critical | Sends passwords in plain text |
| 21 | FTP | 🔴 critical | Sends credentials and files in plain text |
| 445 | SMB | 🔴 critical | A primary target for ransomware and lateral movement |
| 25 | SMTP | 🟠 high | Can be abused as an open relay |
| 3306 | MySQL | 🟠 high | A database exposed to the network |
| 3389 | RDP | 🟠 high | Constant brute-force target |
| 6379 | Redis | 🟠 high | Often runs with no password. **Raised to 🔴 critical** if it answers a `PING` without one |
| 80 | HTTP | 🟡 medium | Traffic isn't encrypted |
| 443 | HTTPS | 🟡 medium | Encrypted, but the web app may still be vulnerable |
| 22 | SSH | 🟡 medium | Secure when configured well, but brute-forced often |
| anything else | | 🔵 info | No known risk |

The rules are a simple dictionary in [`scanner/risk_rules.py`](scanner/risk_rules.py), so adding your own takes one line.

## 🗄️ What gets stored

Four tables in SQLite. The layout is plain SQL, so moving to Postgres later is straightforward.

<details>
<summary>Show the schema</summary>

| Table | Columns |
|---|---|
| `scan_runs` | `id`, `started_at`, `finished_at`, `subnet` |
| `hosts` | `id`, `scan_run_id`, `ip`, `mac`, `hostname`, `status` |
| `ports` | `id`, `host_id`, `port`, `protocol`, `state`, `service`, `banner`, `risk_level`, `risk_reason` |
| `changes` | `id`, `scan_run_id`, `change_type`, `details` |

`change_type` is one of `new_host`, `host_gone`, `port_opened`, `port_closed`.
Timestamps are UTC, in ISO 8601 form.

</details>

## 🧪 Tests

```bash
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest
```

50 tests cover the diff logic, risk rules, fingerprinting, port scanning, storage and config checks. They use local sockets and a temporary database, so they don't touch your network or need `sudo`.

## 🗂️ Project layout

```
NetSentry/
├── main.py                 # command line, config, scan loop
├── config.yaml             # defaults you can edit
├── scanner/
│   ├── discovery.py        # subnet detection and ARP sweep
│   ├── portscan.py         # threaded TCP connect scan
│   ├── fingerprint.py      # banner grabbing and service signatures
│   ├── risk_rules.py       # risk levels and reasons
│   ├── diff.py             # what changed between two scans
│   └── storage.py          # SQLite schema and queries
├── grafana/                # provisioned data source and dashboard
├── docker-compose.yaml     # Grafana (works with Podman too)
└── tests/
```

## 🩺 Troubleshooting

| Problem | Fix |
|---|---|
| `ARP discovery needs root` | Run with `sudo .venv/bin/python main.py` |
| `disk I/O error` while saving | The database is in a synced folder. Move it, see the Configuration note. |
| Grafana panels say "data source not found" | Check that `NETSENTRY_DB` in `.env` points at your real database file, then `podman compose up -d` |
| `podman compose` can't connect | Start the VM with `podman machine start` |
| Grafana can't download its plugin (`x509: certificate signed by unknown authority`) | A corporate proxy is intercepting HTTPS. Ask IT for the proxy certificate, or try another network. |

## ⚠️ Good to know

- **ARP is lossy.** A phone or smart device that is asleep can miss a sweep and show up as `host_gone`, then `new_host` on the next scan.
- **HTTPS ports get no banner.** Port 443 expects TLS, so the service shows as `unknown`.
- **It's a heuristic, not a vulnerability scanner.** Risk levels come from the port and the banner. NetSentry doesn't check versions against CVE databases.
- IPv4 and TCP only, on the local subnet.

## 📄 License

[MIT](LICENSE) © 2026 puneeth-grinds
