# NetSentry v2: Build Plan

NetSentry is a free, open-source security tool for home and small-office networks. It should find every device, work out what each one is, check it against known vulnerabilities, show how an attacker could move between devices, and say how to fix it.

**This is an existing, working project. Extend it. Do not rebuild or rewrite it.**

## How to work with me

- Read the current code before proposing anything.
- One phase at a time, one ticket at a time. Stop for my review after each.
- Show me the code and explain it briefly before changing files.
- Do not restyle or rewrite code that already works.
- Keep tests passing and add tests for new behaviour.

## What already exists

| Area | File | What it does |
|---|---|---|
| Entry point | `main.py` | Flags (`--config`, `--subnet`, `--ports`, `--interval`, `--once`), `config.yaml`, scan loop, logging |
| Discovery | `scanner/discovery.py` | Subnet auto-detect, ARP sweep (two passes), reverse DNS hostname |
| Port scan | `scanner/portscan.py` | Threaded TCP connect scan, retries on timeout |
| Fingerprint | `scanner/fingerprint.py` | Banner grab, HTTP and Redis probes, 15 service signatures |
| Risk rules | `scanner/risk_rules.py` | Risk level and reason per open port |
| Change tracking | `scanner/diff.py` | `new_host`, `host_gone`, `port_opened`, `port_closed` |
| Storage | `scanner/storage.py` | SQLite: `scan_runs`, `hosts`, `ports`, `changes` |
| Dashboard | none | Grafana was removed; the new web UI replaces it |
| Tests | `tests/` | 50 pytest tests, no root and no mocks |

`scanner/models.py` is empty. Developed on macOS with Python 3.12.

### Known gaps

- Devices are compared by IP, so a new DHCP address looks like a new device.
- One missed scan is enough to report `host_gone`.
- Only 10 ports are scanned by default.
- Port 443 gets no banner because it needs TLS.

## Guardrails (every phase)

- **Scan and identify only.** Never log in to, exploit or attack any device. No password guessing.
- **Only scan networks the user owns or has written permission to scan.** Say so in the README, the CLI help and the app.
- Vulnerability matches are labelled `confirmed`, `likely` or `possible`. Never `confirmed` without a verified version.
- **Code decides severity. AI only explains.** AI never ranks, decides or acts.
- AI is optional, defaults to a local model (Ollama), and everything works without it.
- Vulnerability data is downloaded and matched locally, so no device details leave the network.
- The web app never runs as root.

## Stack

Python 3, scapy, SQLite, FastAPI, React, Ollama (optional).

## Data model

Keep the four existing tables. Change tracking and history are core features.

- **New `devices`:** `id, mac, ip, manufacturer, type, type_confidence, hostname, first_seen, last_seen, missed_scans, status, known`
- **`hosts`:** stays as the per-scan observation, gains `device_id`
- **`ports`:** unchanged
- **`changes`:** gains `device_id`
- **New `findings`** (Phase 3): `id, device_id, port_id, scan_run_id, cve, source, cvss, epss, kev, confidence, rank, explanation`
- **New `edges`** (Phase 4): `id, src_device_id, dst_device_id, via_port, basis` where `basis` is `observed` or `assumed`

Existing databases must be migrated (`ALTER TABLE`), not recreated. `CREATE TABLE IF NOT EXISTS` will not add new columns.

## Phase 1: Web UI (cyber analyst console)

1. FastAPI reading the existing database, bound to `127.0.0.1`, with a login.
2. React UI, dark security-analyst console: hosts, open ports, risk levels, changes, scan history.
3. Scan controls in the UI: scan once, or repeat every N seconds, plus stop. The web app writes a request and a root scanner process carries it out.
4. Live scan status.

**Done when:** everything can be seen and started from the UI, with no web process running as root.

## Phase 2: Know every device

1. Track devices by MAC and compare scans by device, not IP.
2. Report a device gone only after 3 missed scans in a row.
3. Manufacturer from the MAC, using a locally downloaded IEEE OUI list. Flag randomised MACs.
4. Friendly names from mDNS, NetBIOS and UPnP queries.
5. Scan about 100 common ports and read TLS certificates.
6. Device type (router, camera, phone, laptop, printer, TV, server, unknown), decided by rules that record their evidence, shown in the UI.

**Done when:** a week of scans gives no false changes, and each device type has been checked against the real device.

## Phase 3: Find weaknesses

1. Sync NVD, CISA KEV and EPSS into local tables.
2. Match manufacturer, model and version to CVEs, with a confidence label.
3. Rank in this order: confidence, KEV, EPSS, CVSS, exposure, device importance.
4. Hide `possible` matches by default.
5. Mark exposure `unknown` unless the router's UPnP port mappings or the user says it is internet-facing.

**Done when:** every finding shows its evidence, and a manual check finds no wrong `confirmed` label.

## Phase 4: Attack map, explain and fix

1. Attack map in the UI. From one machine we cannot see whether device A can reach device B, so draw those links as **assumed**.
2. Attack paths computed and ranked by code.
3. Plain-English explanations, clearly labelled as AI-generated.
4. Fix steps, ordered by how many attack paths each removes, and a shareable report.

## Phase 5: Watch and alert

1. `network.yaml`: the devices and ports that are allowed, with `init` and `check` commands.
2. Alerts to Discord, Slack or ntfy.
3. Passive listening to ARP, DHCP and mDNS between scans.
4. Decoy services that no real user should touch, with an alert when something does.

## Release standard

- One-command install. Docker for the web app (to be added); the scanner runs natively on macOS, and with host networking on Linux, because a container in a macOS VM cannot ARP the real network.
- Tests run in GitHub Actions.
- A short demo GIF, tagged releases, `CONTRIBUTING.md`.

## Start here

Phase 1, ticket 1 only: the read-only API over the existing database. Propose the change and wait for my approval.
