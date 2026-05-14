# TV Repair Kathmandu

Website for TV Repair Kathmandu, including frontend (React, TypeScript, Vite) and backend (Node.js, Express, TypeScript). The production domain is environment-based; set `VITE_SITE_URL`, `VITE_API_BASE_URL`, and backend `FRONTEND_URL` during deployment.

## Setup
1. Clone the repository
2. Install dependencies: `npm install` in `frontend` and `backend`
3. Configure environment variables in `.env` files
4. Build and run: See deployment scripts


## Production environment variables

Frontend (`project/frontend`):

- `VITE_SITE_URL` — canonical public origin used for sitemap, robots, canonical URLs, Open Graph URLs, and prerendered SEO HTML.
- `VITE_API_BASE_URL` — API base URL, for example `https://www.example.com/api` when the backend is served on the same domain.
- `VITE_VAPID_PUBLIC_KEY` — optional browser push public key. Closed-app push notification badge counts require matching backend Web Push/VAPID support.
- `VITE_BUSINESS_PHONE`, `VITE_BUSINESS_EMAIL`, `VITE_BUSINESS_ADDRESS`, `VITE_BUSINESS_POSTAL_CODE`, `VITE_BUSINESS_OPENING_HOURS` — optional SEO/business structured-data overrides.

Backend (`project/backend`):

- `FRONTEND_URL` — comma-separated allowed frontend origins for CORS.
- `DATABASE_URL`, JWT/session secrets, email/SMTP, Cloudinary/upload, and optional Web Push/VAPID variables as required by the backend feature set.

Run `npm run generate:seo` or `npm run build:frontend` with production env values so `sitemap.xml`, `robots.txt`, `seo-routes.json`, and prerendered HTML use the final domain.
