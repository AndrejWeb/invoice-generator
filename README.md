# 🧾 Invoice Generator

A full-featured invoice management application for freelancers and small businesses. Create professional invoices, track payments, manage clients, download PDF invoices, and view revenue analytics - all from a modern dark-themed dashboard.

## 🛠️ Technologies

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)
![PDFKit](https://img.shields.io/badge/PDFKit-FF6B6B?style=for-the-badge&logo=adobe&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

---
![](screenshots/01.png)
![](screenshots/02.png)
![](screenshots/03.png)
![](screenshots/04.png)
![](screenshots/05.png)
---

## ✨ Features

- **Dashboard** - Revenue overview, outstanding/overdue amounts, monthly revenue chart, recent invoices
- **Invoice Management** - Create, edit, delete invoices with dynamic line items, tax, and discounts
- **Invoice Statuses** - Draft → Sent → Paid / Overdue / Cancelled workflow
- **PDF Generation** - Download professional PDF invoices (PDFKit)
- **Payment Tracking** - Record partial/full payments with method and reference
- **Client Management** - Full CRUD for clients with address, tax ID, and notes
- **Settings** - Company info, logo, currency, invoice prefix configuration
- **Dark Theme** - Modern dark UI built with Tailwind CSS
- **JWT Authentication** - Secure login/register with token-based auth
- **Responsive Design** - Works on desktop, tablet, and mobile

## 📋 Prerequisites

- **Docker** and **Docker Compose** installed on your machine
- **Node.js 20+** (only needed for local development without Docker)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd invoice-generator
```

### 2. Start with Docker

```bash
cp .env.example .env
# Edit .env and set strong values for:
# - MONGO_ROOT_PASSWORD
# - JWT_SECRET (random 32+ character string)
# - ALLOW_REGISTRATION (true/false)
docker compose up -d --build
```

This starts 3 services:

| Service    | URL                      | Description               |
| ---------- | ------------------------ | ------------------------- |
| Frontend   | http://localhost:3009     | React SPA (Nginx)         |
| Backend    | http://localhost:8018/api | Express REST API           |
| MongoDB    | internal only             | Database (not exposed)    |

### 3. Wait for Setup

The backend automatically seeds demo data on first run:
- 2 demo users
- 10 clients
- 30 invoices with various statuses
- Payment records

### 4. Open the App

Navigate to **http://localhost:3009** and log in with demo credentials.

## 🔑 Demo Accounts

| Email                | Password      | Role  |
| -------------------- | ------------- | ----- |
| admin@example.com    | password123   | Admin |
| user@example.com     | password123   | User  |

## 🏗️ Architecture

```
invoice-generator/
├── backend/                    # Express 5 + TypeScript API
│   ├── src/
│   │   ├── config/             # Environment configuration
│   │   ├── controllers/        # Request handlers
│   │   ├── middleware/         # Auth, validation, error handling
│   │   ├── models/            # Mongoose schemas (User, Client, Invoice, Payment)
│   │   ├── routes/            # API route definitions
│   │   ├── seeds/             # Database seeder
│   │   ├── services/          # Business logic layer
│   │   └── index.ts           # App entry point
│   └── Dockerfile             # Multi-stage Node.js build
├── frontend/                   # React 18 + Vite SPA
│   ├── src/
│   │   ├── api/               # Axios client with interceptors
│   │   ├── components/        # Reusable UI components
│   │   │   ├── dashboard/     # StatCard, RevenueChart, RecentInvoices
│   │   │   ├── invoice/       # InvoicePreview, LineItems, StatusBadge
│   │   │   ├── layout/        # AuthLayout, Sidebar
│   │   │   └── ui/            # Button, Input, Modal, Pagination, etc.
│   │   ├── hooks/             # React Query hooks (useInvoices, useClients, etc.)
│   │   ├── pages/             # Page components
│   │   │   ├── clients/       # Client CRUD pages
│   │   │   └── invoices/      # Invoice CRUD + detail pages
│   │   ├── router/            # React Router configuration
│   │   └── types/             # TypeScript interfaces
│   ├── nginx.conf             # Nginx config with API proxy
│   └── Dockerfile             # Multi-stage build (Vite → Nginx)
├── docker-compose.yml         # 3-service orchestration
├── LICENSE                    # MIT + Attribution
└── README.md
```

## 📡 API Endpoints

### Authentication
| Method | Endpoint              | Description           |
| ------ | --------------------- | --------------------- |
| POST   | `/api/auth/register`  | Register new user     |
| POST   | `/api/auth/login`     | Login                 |
| GET    | `/api/auth/me`        | Get current user      |
| PUT    | `/api/auth/profile`   | Update profile        |
| PUT    | `/api/auth/password`  | Change password       |

### Clients
| Method | Endpoint             | Description           |
| ------ | -------------------- | --------------------- |
| GET    | `/api/clients`       | List clients (paginated) |
| GET    | `/api/clients/:id`   | Get client details    |
| POST   | `/api/clients`       | Create client         |
| PUT    | `/api/clients/:id`   | Update client         |
| DELETE | `/api/clients/:id`   | Delete client         |

### Invoices
| Method | Endpoint                     | Description               |
| ------ | ---------------------------- | ------------------------- |
| GET    | `/api/invoices`              | List invoices (paginated) |
| GET    | `/api/invoices/:id`          | Get invoice details       |
| POST   | `/api/invoices`              | Create invoice            |
| PUT    | `/api/invoices/:id`          | Update invoice            |
| DELETE | `/api/invoices/:id`          | Delete invoice            |
| PUT    | `/api/invoices/:id/status`   | Change invoice status     |
| GET    | `/api/invoices/:id/pdf`      | Download PDF              |
| GET    | `/api/invoices/:id/payments` | List payments             |
| POST   | `/api/invoices/:id/payments` | Record payment            |

### Dashboard
| Method | Endpoint               | Description              |
| ------ | ---------------------- | ------------------------ |
| GET    | `/api/dashboard/stats` | Dashboard statistics     |

## 🛑 Stopping the Application

```bash
docker compose down
```

To also remove the database volume:

```bash
docker compose down -v
```

## 🔒 Security

This application includes the following security measures:

- **Environment-based secrets** - JWT secret, MongoDB credentials, and all sensitive config loaded from `.env` (not committed to source)
- **Helmet** - Adds security headers (CSP, HSTS, X-Content-Type-Options, X-Frame-Options)
- **Rate limiting** - 15 requests/15min on auth endpoints, 100 requests/15min globally
- **Input validation** - All create and update endpoints validated with express-validator
- **Query safety** - Sort field whitelisting, regex escaping in search, pagination capped at 100 results
- **CORS** - Strict origin-based CORS policy (only frontend URL allowed)
- **Registration control** - Public registration can be disabled via `ALLOW_REGISTRATION=false`
- **Password policy** - Minimum 8 characters, must include uppercase letter and number
- **Password change** - Users can change their password via `PUT /api/auth/password`
- **Error sanitization** - Mongoose validation errors and duplicate key details not leaked to clients
- **MongoDB not exposed** - Database port is internal-only, not mapped to host
- **Nginx security headers** - Frontend adds CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
- **PDF filename sanitization** - Invoice numbers sanitized in Content-Disposition headers

## 📝 License

MIT License with Attribution Clause

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

1. The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

2. **Attribution Clause for Commercial Use**: If this software, or any derivative work based on it, is used for commercial purposes, the following conditions must be met:
   - A visible link to [https://aaweb.tech](https://aaweb.tech) must be included in the product, website, or application (e.g., in the footer, about page, or credits section).
   - The link must be accompanied by the text: **"Built upon an original idea and codebase from [aaweb.tech](https://aaweb.tech)"** or similar attribution that clearly credits the original source.
   - This attribution is greatly appreciated and helps support the continued development of open-source projects.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
