# Client Center - Project Status & Session Export

**Last Updated:** November 30, 2026  
**Project Location:** `/opt/dev/VibeCoding/system/client-center/`  
**Home Symlink:** `~/dev` → `/opt/dev/`

---

## 🎯 Current Status

### ✅ Completed

1. **Database Infrastructure**
   - PostgreSQL running on port 5445
   - Container: `client-center-postgres`
   - Database: `client_center`
   - User: `blackmist`
   - Password: stored in `.env` (redacted)
   - Data volume: `/mnt/ssd-state/CLIENT_CENTER/postgres-data`
   - Schema file: `/mnt/ssd-state/CLIENT_CENTER/schema.sql`

2. **Prisma Setup**
   - Prisma ORM v8 installed
   - Schema defined in `src/prisma/contract.prisma`
   - Contract files generated: `contract.json`, `contract.d.ts`
   - Database synced with schema
   - Connection tested and working

3. **Design Gallery**
   - 30 design showcase pages created
   - Located at `/opt/dev/VibeCoding/system/design-gallery/`
   - Interactive gallery with search and filters
   - All designs have element showcase pages

4. **Next.js Dashboard**
   - Project scaffolded with TypeScript, Tailwind, App Router
   - Database connection layer created
   - API routes structure in place
   - Main page component created

### ✅ Resolved in This Session (Nov 30, 2026)

- Import paths fixed: `@/prisma/db` → `@/src/prisma/db` in `app/api/clients/route.ts` and `app/page.tsx`
- Prisma 8 RC API corrected: `.insert()` → `.create()` in `app/api/clients/route.ts`
- Cache Components build failure fixed: `app/page.tsx` now calls `await connection()` before the DB query and wraps the dashboard in `<Suspense>`
- `npm run build` passes; `GET/POST /api/clients` and `/` all return 200/201
- Database verified against contract: `npx prisma db verify` reports "Database marker and schema match contract"
- Working Add Client modal (`app/_components/AddClientButton.tsx`) and client detail page (`app/clients/[id]/page.tsx`)
- POST `/api/clients` now validates input and returns 400 on bad data
- Browser flow verified end-to-end: open modal → create client → dashboard refresh → view detail, no console errors
- Management section added: `/management`, template builder/editor with 4 module toggles
- `project_templates` table + `clients.template_id` FK added to contract and DB
- "Start project" copies the reusable template dir (excludes `.git`), creates a client, seeds only enabled modules
- Template directory lives at `/opt/dev/VibeCoding/system/template/` (singular) with Next.js frontend + FastAPI stubs
- Managed apps control plane added: `managed_apps` table, `/management/apps` hub and per-app control page
- Beluchis registered as managed app #1; client-center reads its checks/messages over HTTP with `BELUCHIS_DEV_TOKEN`
- Per-app cadence is editable from client-center and pushed to Beluchis via its dev API

---

## 📊 Database Schema

### Tables

1. **clients** - Client and project information
   - id, name, project_name, project_path
   - description, website_url
   - contact_email, contact_phone
   - status (active/inactive)
   - created_at, updated_at

2. **requests** - Feature requests and tasks
   - id, client_id (FK)
   - title, description
   - priority (low/medium/high/urgent)
   - status (pending/in-progress/completed/cancelled)
   - created_at, updated_at

3. **work_logs** - Track work performed
   - id, client_id (FK), request_id (FK, nullable)
   - description, work_type
   - model_used, hours_spent
   - completed_at, created_at

4. **health_checks** - Monitoring data
   - id, client_id (FK)
   - check_type, status
   - response_time_ms, details
   - checked_at

5. **communications** - Message logs
   - id, client_id (FK)
   - direction, message_type
   - subject, content
   - sent_at

---

## 🐳 Docker Commands

```bash
# Start PostgreSQL
docker start client-center-postgres

# Stop PostgreSQL
docker stop client-center-postgres

# View logs
docker logs client-center-postgres

# Access database
docker exec -it client-center-postgres psql -U blackmist -d client_center

# Check container status
docker ps | grep client-center-postgres
```

---

## 🚀 Development Commands

```bash
# Navigate to project
cd /opt/dev/VibeCoding/system/client-center

# Install dependencies (if needed)
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Run Prisma commands
npx prisma contract emit    # Regenerate contract files
npx prisma db update        # Sync database with schema
npx prisma studio          # Open database GUI
```

---

## 📁 Project Structure

```
/opt/dev/VibeCoding/system/client-center/
├── app/
│   ├── api/
│   │   └── clients/
│   │       └── route.ts          # API endpoints
│   ├── _components/               # AddClientButton, TemplateForm, StartProjectForm
│   ├── api/templates/             # Template list/create + [id] + start endpoints
│   ├── clients/[id]/page.tsx      # Client detail (module-aware)
│   ├── management/                # Hub, new-template, template editor
│   ├── lib/template-config.ts     # Manifest reader / toggle normalizer
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Dashboard page
│   └── globals.css                # Global styles
├── src/
│   └── prisma/
│       ├── contract.prisma        # Schema definition
│       ├── contract.json          # Generated contract
│       ├── contract.d.ts          # Generated types
│       └── db.ts                  # Database client
├── prisma.config.ts               # Prisma configuration
├── .env                           # Environment variables
├── package.json                   # Dependencies
├── next.config.ts                 # Next.js config
├── tailwind.config.ts             # Tailwind config
└── tsconfig.json                  # TypeScript config
```

---

## 🔧 Quick Start

1. **Start PostgreSQL:**
   ```bash
   docker start client-center-postgres
   ```

2. **Verify database is signed** (only needed on a fresh DB):
   ```bash
   npx prisma db verify    # or: npx prisma db init
   ```

3. **Start dev server:**
   ```bash
   cd /opt/dev/VibeCoding/system/client-center
   npm run dev
   ```

4. **Open browser:**
   - http://localhost:3000

---

## 🎨 Design Gallery

The design gallery is fully functional at:
- Location: `/opt/dev/VibeCoding/system/design-gallery/`
- Open `index.html` in browser
- 30 design systems with full showcase pages

---

## 📋 Next Steps

### Immediate (Completed Nov 30, 2026)

1. ✅ `npm run build` passes (partial prerender for `/`, dynamic `/api/clients`)
2. ✅ GET /api/clients returns 200, POST /api/clients returns 201
3. ✅ Dashboard renders at http://localhost:3000 with a test client ("Acme Corp")
4. ✅ `npx prisma db verify` confirms schema matches contract
5. Optional: add more sample client data

### Short Term

1. **Client Management UI**
   - Create client form modal
   - Client detail page
   - Edit/delete functionality

2. **Request Management**
   - Request creation form
   - Request list with filters
   - Status updates

3. **Work Logging**
   - Work log entry form
   - Link to requests
   - Track time and models used

### Medium Term

1. **Health Monitoring**
   - Automated health check service
   - Uptime monitoring
   - Database health checks
   - Error log collection
   - Dashboard visualization

2. **Communication Tracking**
   - Email integration
   - Meeting notes
   - Message history

3. **Authentication**
   - User login system
   - Role-based access (Developer, Human_Center)
   - Session management

---

## 🔑 Environment Variables

```env
DATABASE_URL="postgresql://<user>:<password>@localhost:5445/client_center"  # see .env
```

---

## 📝 Important Notes

- **Database is on SSD** (`/mnt/ssd-state/CLIENT_CENTER/`) for better performance
- **Project moved to SSD** (`/opt/dev/`) - much faster than hybrid drive
- **Prisma v8 RC** uses new API syntax: `.orm.public.Model.all()` / `.create()` (not `.insert()`)
- **Cache Components enabled** — DB reads in Server Components need `await connection()` + `<Suspense>`
- **Test data**: four clients and two templates inserted Nov 30, 2026 (Gamma Systems and Delta Ltd created from templates)
- **Docker auto-restart enabled** - PostgreSQL will survive reboots

---

## 🆘 Troubleshooting

### Prisma Import Errors
Imports must use `@/src/prisma/db` (the client lives in `src/prisma/db.ts`; there is no root `prisma/` dir).

### Cache Components / `crypto.randomUUID()` build error
Prisma's runtime generates an activity ID during queries. Under `cacheComponents: true`, a Server Component that queries the DB at build time will fail prerender. Fix: call `await connection()` before the query and wrap the component in `<Suspense>` (see `app/page.tsx`).

### Database Connection Issues
1. Check container is running: `docker ps | grep client-center-postgres`
2. Verify DATABASE_URL in `.env`
3. Test connection: `npx prisma db verify` (or `docker exec client-center-postgres psql -U <user> -d client_center -c '\dt'`)

### Slow Performance
- Project is now on SSD at `/opt/dev/`
- Database is on SSD at `/mnt/ssd-state/`
- Should be much faster than before

---

## 📞 Session Handoff

This project is ready for a new OpenCode session. Start the new session with:

```bash
cd /opt/dev/VibeCoding/system/client-center
opencode
```

The new session should:
1. Start the dev server (`npm run dev`)
2. Continue with client management UI development (forms, detail pages, edit/delete)
3. Add input validation to POST /api/clients before exposing it publicly

**Note:** A dev server may already be running on port 3000 from the previous session. Check with `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/api/clients` before starting another.

---

**End of Session Export**
