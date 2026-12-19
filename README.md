# ARRMORA — Single-Vendor E-Commerce Platform

Complete MERN stack e-commerce platform with an organic luxury storefront and a full-featured `/admin` management console.

## Structure
- `frontend/` — React 18, Vite, Tailwind CSS, Redux Toolkit, Framer Motion, Recharts
- `backend/` — Node.js, Express, MongoDB/Mongoose (18 collections including `auditlogs`), JWT, Bcrypt, Zod, Razorpay, Cloudinary, Nodemailer
- `ecosystem.config.cjs` — PM2 production process configuration
- `deploy/nginx.conf` — Nginx SSL reverse proxy template

## Local Development
1. Copy `.env.example` to `backend/.env` and configure `MONGODB_URI`, JWT secrets, and SMTP.
2. Seed development data:
   ```bash
   cd backend
   npm run seed
   ```
   (Creates dev admin `admin@arrmora.com` / `Admin@1234`, 4 categories, 16 unique products, and coupon `ARRMORA10`.)
3. Start backend & run tests:
   ```bash
   cd backend
   npm test
   npm run dev
   ```
4. Start frontend:
   ```bash
   cd frontend
   npm run dev
   ```

## Production Deployment
1. Build frontend: `cd frontend && npm run build`
2. Set `NODE_ENV=production`, `MONGODB_URI` (Atlas), `FRONTEND_URL`, Razorpay, and Cloudinary keys in `backend/.env`.
3. Start API with PM2: `pm2 start ecosystem.config.cjs --env production`
4. Configure Nginx using `deploy/nginx.conf` and issue SSL via Certbot.
