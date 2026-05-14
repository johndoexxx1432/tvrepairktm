# Production routing notes

The frontend uses React BrowserRouter, so every non-file frontend route must serve `index.html` on direct visits and refreshes. API routes must never be rewritten to the app shell.

## Netlify

`frontend/public/_redirects` keeps `/api/*`, `/uploads/*`, and static asset paths before the SPA fallback:

```text
/api/*     /api/:splat     200
/uploads/* /uploads/:splat 200
/*         /index.html     200
```

If the API is on another origin, configure the frontend `VITE_API_BASE_URL` to point there instead of relying on Netlify rewrites.

## Vercel

`frontend/vercel.json` rewrites BrowserRouter routes to `/index.html` while excluding `/api`, `/assets`, `/icons`, `/og`, `/uploads`, and SEO/PWA files.

## Express backend hosting

The backend serves `frontend/dist` in production and has a final HTML fallback only for `GET` requests that accept HTML. `/api/*` and `/uploads/*` are registered before that fallback, so API routes and uploaded assets are not rewritten.

## Nginx

```nginx
location /api/ { proxy_pass http://127.0.0.1:3000/api/; }
location /uploads/ { proxy_pass http://127.0.0.1:3000/uploads/; }
location /assets/ { try_files $uri =404; }
location /icons/ { try_files $uri =404; }
location /og/ { try_files $uri =404; }
location / { try_files $uri $uri/ /index.html; }
```

## Apache

```apache
RewriteEngine On
RewriteCond %{REQUEST_URI} !^/api/
RewriteCond %{REQUEST_URI} !^/uploads/
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]
```
