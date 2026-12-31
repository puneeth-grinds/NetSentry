# NetSentry Console (frontend)

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

It runs on **demo data**. All API access goes through `src/api/client.js`.

## API contract

| Function | Suggested endpoint | Returns or accepts |
|---|---|---|
| `getSnapshot()` | `GET /api/snapshot` | `{ devices, scans, changes }` |
| `startScan(options)` | `POST /api/scan` | `{ mode: "once" \| "interval", intervalSeconds }` |
| `stopScan()` | `DELETE /api/scan` | nothing |
| `subscribeStatus(fn)` | `GET /api/status` (poll or server-sent events) | calls `fn(status)`, returns an unsubscribe function |

```js
device = { id, ip, mac, hostname, manufacturer, type, status: "up" | "down",
           firstSeen, lastSeen,
           ports: [{ port, protocol, service, banner, riskLevel, riskReason }] }
scan   = { id, subnet, startedAt, finishedAt, deviceCount, openPorts }   // newest first
change = { id, scanId, time, type, details }                             // newest first
status = { state: "idle" | "scanning" | "waiting", mode, intervalSeconds,
           nextScanAt, subnet, progress /* 0..1 */, log: [{ time, text }] }
```

Times are ISO 8601 strings, except `nextScanAt`, which is milliseconds since 1970.

`type` is one of `router`, `camera`, `phone`, `laptop`, `printer`, `tv`, `server`, `unknown`.
The scanner does not produce `manufacturer` or `type` yet (PLAN.md, Phase 2). Until it does, send `"Unknown"` and `"unknown"`.

## Safety

- Scan only networks you own or have permission to scan.
- Bind the API to `127.0.0.1`, require a login, and do not run the web process as root.
- Banners and hostnames come from untrusted devices. React escapes them; never insert them as HTML.

## Built with

[Phosphor Icons](https://phosphoricons.com) and [Recharts](https://recharts.org) (both MIT), and the STIX Two Text and Geist Mono fonts (OFL), all bundled locally.

The intro animation is from [React Bits](https://reactbits.dev), in `src/components/reactbits/`.
It is licensed MIT with the Commons Clause: free to use in this project, but the component may not be sold.
