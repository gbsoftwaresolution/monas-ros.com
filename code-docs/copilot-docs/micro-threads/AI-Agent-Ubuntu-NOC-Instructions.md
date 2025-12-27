
# AI Agent Instructions — Ubuntu System Monitor (Dark NOC Dashboard)

## Objective
Build a production-ready Ubuntu monitoring system with:
- Node.js metrics API
- Angular 20 Dark NOC Wall dashboard
- CPU, Memory, Disk, Network, Temperature monitoring
- RTL Arabic-first UI with English toggle

---

## Mandatory Constraints
- Package manager: pnpm only
- Frontend: Angular 20.2.0 + Bootstrap + SCSS
- Backend: Node.js + Express + systeminformation
- Default language: ar-QA (RTL), fallback en
- Secure-by-default API (bind + optional token)

---

## Monorepo Structure
```
ubuntu-monitor/
  pnpm-workspace.yaml
  apps/
    api/
    dashboard/
```

---

## Backend API (apps/api)

### Endpoint
GET /metrics

### Response Schema
(see conversation for full JSON shape — must match exactly)

### Metrics Sources
- CPU: systeminformation.currentLoad()
- Memory: systeminformation.mem()
- Disk: systeminformation.fsSize()
- Temperature: systeminformation.cpuTemperature() (requires lm-sensors)
- Network: systeminformation.networkStats() (delta per second)
- Processes: systeminformation.processes() (top by CPU/MEM)

### Alert Rules
- CPU >=80 warn, >=95 crit
- MEM >=85 warn, >=95 crit
- DISK >=85 warn, >=95 crit
- TEMP >=80 warm, >=90 hot

---

## Frontend Dashboard (apps/dashboard)

### UI Style
Dark NOC Wall:
- Large KPI cards
- Temperature dial
- Sparklines
- Alerts panel
- Processes table

### Behavior
- Poll /metrics every 2 seconds
- Show DOWN state if API unreachable
- RTL/LTR toggle

---

## Ubuntu Setup
```bash
sudo apt update
sudo apt install -y lm-sensors
sudo sensors-detect --auto
```

---

## Acceptance Criteria
- /metrics returns live data
- Dashboard updates live
- Arabic RTL works by default
- Temperature visible when supported

---

## Optional Extensions
- WebSocket live streaming
- systemd service
- Docker deployment
