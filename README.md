# smart-home

One Docker Compose stack for a smart home:

| Service | What it does |
|---|---|
| `homeassistant` | Home Assistant (config in `./homeassistant`) |
| `app` | Web dashboard (React + Express) that controls AC, TV and lights through the HA API |
| `cloudflared` | Cloudflare Tunnel for the dashboard |
| `cloudflared-ha` | Cloudflare Tunnel for Home Assistant |
| `mosquitto` | MQTT broker |
| `zigbee2mqtt` | Zigbee bridge (IR blaster, wall switches) |
| `autoheal` | Restarts containers labelled `autoheal=true` when unhealthy |

## Setup

```bash
cp .env.example .env   # fill in your values
docker compose up -d
```

All personal values (tokens, location, entity IDs, domains) live in `.env`.
Home Assistant reads them in YAML with `!env_var` (see `homeassistant/zones.yaml`,
`automations.yaml`, `scripts.yaml`, `configuration.yaml`). Only the variables listed
under the `homeassistant` service in `docker-compose.yml` are passed into its container.

Note: editing an automation or script from the Home Assistant UI rewrites the YAML
with the resolved values, so check `git diff` before committing.

## Deploy dashboard changes

```bash
docker compose build app && docker compose up -d app
```

## Not in git

`.env`, HA runtime data (`.storage/`, databases, logs, `secrets.yaml`, certificates).
