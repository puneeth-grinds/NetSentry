<p align="center">
  <img alt="NetSentry: network change detector" src="docs/hero.svg" width="100%">
</p>

<p align="center">
  <img alt="Python" src="https://img.shields.io/badge/python-3.9%2B-4da3ff?logo=python&logoColor=white&labelColor=0a0e17">
  <img alt="SQLite" src="https://img.shields.io/badge/storage-SQLite-4da3ff?logo=sqlite&logoColor=white&labelColor=0a0e17">
  <img alt="Grafana" src="https://img.shields.io/badge/dashboard-Grafana-4da3ff?logo=grafana&logoColor=white&labelColor=0a0e17">
  <img alt="Tests" src="https://img.shields.io/badge/tests-50%20passing-4da3ff?labelColor=0a0e17">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-4da3ff?labelColor=0a0e17">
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

<p align="center">
  <img alt="What step 5 records: new_host, host_gone, port_opened and port_closed" src="docs/changes.svg" width="100%">
</p>

The code for each step: [`discovery.py`](scanner/discovery.py), [`portscan.py`](scanner/portscan.py), [`fingerprint.py`](scanner/fingerprint.py), [`risk_rules.py`](scanner/risk_rules.py), [`diff.py`](scanner/diff.py).

<a name="quick-start"></a>
<p align="center">
  <img alt="Quick start" src="docs/h-start.svg" width="100%">
</p>

<p align="center">
  <img alt="Install commands: git clone, create a venv, pip install, then run with sudo" src="docs/code-install.svg" width="100%">
</p>

<details>
<summary>Copy as text</summary>

```bash
git clone https://github.com/puneeth-grinds/NetSentry.git
cd NetSentry

python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

sudo .venv/bin/python main.py --once      # one scan, then exit
sudo .venv/bin/python main.py             # keep scanning every `interval` seconds
```

</details>


<p align="center">
  <img alt="Quick start notes: platform, sudo, flags and rules" src="docs/notes-start.svg" width="100%">
</p>

The second scan prints what changed:

<p align="center">
  <img alt="Second scan output: two changes detected" src="docs/code-output.svg" width="100%">
</p>


<a name="configuration"></a>
<p align="center">
  <img alt="Configuration" src="docs/h-config.svg" width="100%">
</p>

<p align="center">
  <img alt="config.yaml with subnet, ports, interval and database" src="docs/code-config.svg" width="100%">
</p>

<details>
<summary>Copy as text</summary>

```yaml
# config.yaml
subnet: auto
ports: [21, 22, 23, 25, 80, 443, 445, 3306, 3389, 6379]
interval: 360
database: sqlite:///netsentry.db
```

</details>


<p align="center">
  <img alt="Configuration keys: subnet, ports, interval and database" src="docs/config-keys.svg" width="100%">
</p>

<p align="center">
  <img alt="Keep the database out of synced folders. OneDrive, Dropbox and iCloud can lock the file while a scan is writing, which causes disk I/O error. Use an absolute path elsewhere, like sqlite:////Users/you/netsentry.db." src="docs/sync-warning.svg" width="100%">
</p>

<a name="grafana"></a>
<p align="center">
  <img alt="Grafana" src="docs/h-grafana.svg" width="100%">
</p>

You need [Podman](https://podman.io) or Docker. The data source and dashboard load from files, so there is nothing to click through.

<p align="center">
  <img alt="Grafana setup commands" src="docs/code-grafana.svg" width="100%">
</p>

<details>
<summary>Copy as text</summary>

```bash
cp .env.example .env
# edit .env: choose a password and set NETSENTRY_DB to the full path of your database

podman compose up -d        # or: docker compose up -d
```

</details>


<p align="center">
  <img alt="Grafana: panels, access, network, database and scans" src="docs/grafana-facts.svg" width="100%">
</p>

<a name="risk-levels"></a>
<p align="center">
  <img alt="Risk levels" src="docs/h-risk.svg" width="100%">
</p>

<p align="center">
  <img alt="Risk levels by port: 23, 21 and 445 critical; 25, 3306, 3389 and 6379 high; 80, 443 and 22 medium; everything else info" src="docs/risk.svg" width="100%">
</p>

Add your own rules with one line in [`scanner/risk_rules.py`](scanner/risk_rules.py).

<a name="more"></a>
<p align="center">
  <img alt="More" src="docs/h-more.svg" width="100%">
</p>

<details>
<summary><b>Tests</b></summary>

<br>

<p align="center">
  <img alt="Test commands" src="docs/code-tests.svg" width="100%">
</p>

<details>
<summary>Copy as text</summary>

```bash
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/python -m pytest
```

</details>


50 tests use local sockets and a temporary database, so they need no `sudo` and don't touch your network.

</details>

<details>
<summary><b>Database schema</b></summary>

<br>

<p align="center">
  <img alt="Database schema: scan_runs, hosts, ports and changes" src="docs/schema.svg" width="100%">
</p>

</details>

<details>
<summary><b>Troubleshooting</b></summary>

<br>

<p align="center">
  <img alt="Troubleshooting: common problems and fixes" src="docs/troubleshooting.svg" width="100%">
</p>

</details>

<details>
<summary><b>Limitations</b></summary>

<br>

<p align="center">
  <img alt="Limitations: lossy ARP, no TLS banners, heuristic only, IPv4 and TCP only" src="docs/limits.svg" width="100%">
</p>

</details>

<p align="center"><sub><a href="LICENSE">MIT License</a> · 2026 puneeth-grinds</sub></p>
