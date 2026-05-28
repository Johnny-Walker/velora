# Velora

Premium baby tracking app — luxury Mère UI + Capacitor iOS.

## Structure

```
velora/
  src/              ← React/Vite frontend (Mère UI)
  api/              ← Express/Prisma backend
  capacitor.config.ts
  package.json
```

## Frontend (runs at localhost:3000)

```bash
npm install
npm run dev
```

## API (Railway deployment)

```bash
cd api
npm install
# Set DATABASE_URL and JWT_SECRET in Railway variables
# Railway auto-runs: npx prisma db push && node server.js
```

## iOS Build (Ionic Appflow)

1. `npm run build`  → builds to `dist/`
2. Connect repo to Ionic Appflow
3. Build → iOS → Download IPA

## GitHub

Push this whole repo as `velora` — one repo, one name.

```bash
git init
git add .
git commit -m "Velora — initial"
git remote add origin https://github.com/Johnny-Walker/velora.git
git push -u origin main
```
