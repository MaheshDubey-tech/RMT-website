# Rainbow Media Tech — 3D Interactive Website & Real-Time Lead Backend

Full-stack Next.js (App Router, TypeScript, Tailwind CSS) + Three.js interactive 3D showcase with real-time customer telemetry, email notification backend, and protected Live Customer Desk (`/admin`).

## Contact Details Configured
- **Email:** `rainbowmt.vasai@gmail.com`
- **Phone / WhatsApp:** `+91 86689 98536` (`8668998536`)

## Key Features & Security Hardening
- **Self-hosted Three.js & Fonts**: Eliminates external CDN script supply-chain risks and uses `next/font/google` self-hosted typography (`Montserrat`, `DM Mono`).
- **Strict Security Headers** (`next.config.ts`): `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`, and disabled `X-Powered-By`.
- **Safe React Rendering**: Replaced legacy `innerHTML` HTML injection patterns with typed JSX components.
- **API & Form Hardening**: Zod schema validation, CRLF header-injection sanitization, HTML entity escaping in emails, per-IP sliding-window rate limiting, Same-Origin checks, and honeypot bot protection.
- **Real-Time Customer Intelligence**: Tracks active visitors (`POST /api/track`), services explored, time on site, device/OS/browser, referrer/UTM, and Vercel geolocation headers (`x-vercel-ip-*`).
- **Protected Live Customer Desk (`/admin`)**: Signed HMAC-SHA256 HTTP-only session cookie authentication, live SSE + polling updates, lead status pipeline, internal notes, CSV export (formula-injection safe), and test email verification.

## Environment Variables (Vercel)
Configure these in Vercel Project Settings → Environment Variables (or copy `.env.example` to `.env.local` for local development):
- `ADMIN_PASSWORD` — Password for `/admin` Live Customer Desk
- `SESSION_SECRET` — Random 32+ char secret for signing admin session cookies
- `RESEND_API_KEY` — Private Resend API key for enquiry notifications (keep it server-side; never add it to a `NEXT_PUBLIC_` variable)
- `RESEND_FROM` — Sender identity. Use a domain verified in Resend for production delivery.
- `BUSINESS_EMAIL` — Destination for new enquiry notifications (defaults to `rainbowmt.vasai@gmail.com`)
- `SMTP_PASS` — Optional Gmail 16-character App Password if using SMTP instead of Resend
- `KV_REST_API_URL` & `KV_REST_API_TOKEN` — (Optional) Upstash / Vercel KV for persistent multi-instance storage across serverless cold starts
