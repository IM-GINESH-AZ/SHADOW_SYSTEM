# SHADOW SYSTEM — Hunter Portal

Static, mobile-responsive website frontend for the SHADOW SYSTEM Instagram group bot.

## GitHub Pages deployment

1. Open the repository: https://github.com/IM-GINESH-AZ/SHADOW_SYSTEM
2. Upload `index.html`, `assets/` and this `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then Save.
6. Wait for GitHub Pages to publish the site.

Expected URL:
`https://im-ginesh-az.github.io/SHADOW_SYSTEM/`

## Important: frontend only

GitHub Pages serves static files. It does not run Python, Flask, SQLite or the Instagram bot. The interface is currently a frontend preview. Buttons call placeholder API routes and will show an offline message until a secure backend is deployed and implements those routes.

Do not put Instagram passwords, session files, database files, API secrets or private tokens in this repository. A public repository is visible to everyone.

## Planned API contract

The frontend currently expects these routes:

- `GET /api/me`
- `POST /api/battles/challenge` with `{ "username": "hunter" }`
- `POST /api/shop/buy` with `{ "item_id": "aura_potion" }`
- `POST /api/economy/daily`
- `GET /api/guilds`

Before enabling player actions, the backend must implement authentication, authorization, input validation, rate limits, CORS restricted to the published Pages origin, and safe database transactions. Never trust a user ID supplied by browser JavaScript; derive the player identity from a verified login/session.

## Current status

- Responsive public website UI: included
- Static GitHub Pages hosting: supported
- Live bot/database connection: not yet configured
- Secure hunter login: not yet implemented
