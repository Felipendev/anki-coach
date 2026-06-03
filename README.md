# Anki Coach

## Pré-requisitos

- Node.js 20+
- Docker + Docker Compose

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # edite as URLs dos webhooks
npm run docker:up
npm run dev:all
```

Abra **http://localhost:5173/inicio**

## Scripts

| Comando | O que faz |
|---------|-----------|
| `npm run dev:all` | Frontend + API |
| `npm run dev` | Só frontend (`:5173`) |
| `npm run dev:api` | Só API (`:3001`) |
| `npm run docker:up` | Postgres no Docker |
| `npm run docker:down` | Para o Postgres |
| `npm run build` | Build do frontend |

## Variáveis (`.env.local`)

```env
VITE_N8N_WEBHOOK_INSTANTANEO_URL=https://...
VITE_N8N_WEBHOOK_ITERATIVO_URL=https://...
VITE_API_URL=http://localhost:3001
DATABASE_URL=postgresql://anki:anki@localhost:5433/anki_coach
PORT=3001
```

Reinicie `npm run dev` após alterar variáveis `VITE_*`.

## Rotas

| Rota | Precisa de banco? |
|------|-------------------|
| `/` | Não |
| `/inicio` | Não |
| `/iterativo` | Sim (Docker + API) |

## Postgres (Docker)

| | |
|-|-|
| Host | `localhost:5433` |
| Banco | `anki_coach` |
| User / senha | `anki` / `anki` |

Schema: `docker/init.sql` (aplica na primeira subida).

## Problemas comuns

- **Porta 5433 ocupada** → mude em `docker-compose.yml` e `DATABASE_URL`
- **Iterativo não salva sessão** → `npm run docker:up` + `npm run dev:api`
- **CORS no N8N** → adicione `http://localhost:5173` em Allowed Origins do webhook
