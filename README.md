# JANSETU — Smart Civic Network

JANSETU is a MERN-based civic issue reporting and resolution platform. Citizens can report local problems, attach evidence photos and track the full response timeline. Civic staff work through role-based dashboards and a department/field-worker assignment workflow.

## Main features

### Citizen workspace
- Citizen registration, login and protected dashboard.
- Submit complaints with category, priority, district, public-area address and up to four evidence photos.
- View submitted complaints and their status.
- Track the public complaint history/timeline.
- View before/after resolution evidence after staff submit it.
- Community and public complaint discovery pages.
- Volunteer application, administrator review and application status.
- In-app notifications for complaint and volunteer updates.

### Staff and administration
- Separate protected staff workspace for volunteers, field workers, department officers, district admins, state admins and super admins.
- Staff complaint lists are scoped by role, district, state, department or active assignment.
- Super Admin can create department officers, field workers, district admins and state admins.
- Staff accounts are assigned to the correct state/district/department when created.
- Department routing is automatic: the complaint category is matched against active departments configured for the complaint's state.
- Department officers and district admins can assign an eligible field worker from the complaint's district and department.
- Field workers can start/resume work and submit a completion description with mandatory before/after photos.
- Officers can approve the resolution or request rework.
- Complaint history and notifications record key workflow events.

## Complaint resolution workflow

1. **Citizen submits a report** — selects a category and district, describes the issue, sets suggested priority and optionally uploads up to four photos.
2. **Submitted** — JANSETU stores the report and adds the first timeline event.
3. **Under review** — an authorized department officer or administrator reviews the report.
4. **Verified / rejected / needs information** — the reviewer verifies the issue, rejects it with a reason, or asks for more information.
5. **Automatic department routing** — when verified, the reviewer moves the complaint to `assigned`. JANSETU finds an active department in the complaint's state that handles the selected category and creates the department assignment.
6. **Field-worker assignment** — the department officer or district admin selects an active field worker who belongs to the same district and department.
7. **Work in progress** — the assigned field worker starts work from their staff dashboard.
8. **Resolution evidence** — the field worker submits a work description and mandatory before/after photos. The complaint moves to `resolution_submitted`.
9. **Officer review** — an authorized reviewer approves the evidence (moves to `resolved`) or requests rework (moves to `rework_requested`).
10. **Rework if needed** — the field worker resumes work and submits a new evidence record.
11. **Citizen tracking** — the citizen can view status, timeline, notifications and resolution evidence. An authorized reviewer may close or reopen the complaint according to the workflow.

## Project structure

```text
JANSETU/
├── client/                 # React + Vite frontend
├── server/                 # Express + MongoDB backend
├── docs/
└── README.md
```

## Setup

### 1. Requirements
- Node.js 20+ (Node.js 22 LTS recommended)
- npm
- MongoDB Atlas or local MongoDB
- Cloudinary account (needed for complaint and resolution image uploads)

### 2. Configure the backend

Open a terminal:

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and fill in your own values:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
SEED_ADMIN_EMAIL=admin@jansetu.in
SEED_ADMIN_PASSWORD=use_a_unique_password_of_at_least_12_characters
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Do not upload or share the real `.env` file. It is intentionally excluded from the project archive.

### 3. Seed Odisha locations and departments

Run these commands from the `server` folder, in this order:

```bash
npm run seed:odisha
npm run seed:departments
```

The first command creates/updates Odisha and its 30 districts. The second creates/updates the category-mapped departments for Odisha. If you deploy another state, create that state's districts and departments with the same model structure before accepting complaints for it.

### 4. Start the backend

From `server`:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Health check: `http://localhost:5000/api/v1/health`.

### 5. Configure and start the frontend

Open a second terminal:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env` if you need a different API URL. Default local API URL is already `http://localhost:5000/api/v1`.

Start the frontend:

```bash
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

### 6. First-time account setup

- The development backend can seed a Super Admin account if one does not already exist. Default development credentials are `admin@jansetu.in` / `Admin@12345`; set your own `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `server/.env` before first startup if you want different credentials.
- If your MongoDB database already contains the Super Admin account, the seeder does not reset its password.
- Sign in through `/admin/login`.
- Use **Create Staff Account** to create district admins, state admins, department officers and field workers. Select the correct operational scope.
- Citizens register through `/register`.

## Role access overview

| Role | Main responsibility |
|---|---|
| Citizen | Submit and track own complaints; view community reports and resolution evidence |
| Volunteer | Submit and track a volunteer application; approved volunteer task allocation can be extended by administrators |
| Field Worker | Work on assigned complaints and submit before/after resolution evidence |
| Department Officer | Review department complaints, verify and route, assign field workers, review resolutions |
| District Admin | Oversee complaints and volunteer applications within the assigned district |
| State Admin | Oversee complaints and volunteer applications within the assigned state |
| Super Admin | Global administration and staff account creation |

## Important configuration notes

- Departments are matched by state and the complaint category. Ensure each state has an active department configured for every category it should accept.
- The Odisha seed setup creates seven category groups, including a General Civic Services department for `Other civic issues`.
- Cloudinary credentials are required for evidence uploads. Complaints without photos can still be submitted if Cloudinary is not configured, but resolution submission always requires both photos.
- Staff access is enforced by backend middleware; hiding a page in the frontend is not considered authorization.
- Production authentication cookies use `SameSite=None` and `Secure` so a separately hosted frontend and API can send credentialed requests. Configure `CLIENT_URL` to the exact frontend origin.
- `node_modules`, build output and real `.env` files are intentionally excluded. Run `npm install` in both `client` and `server` after extracting the archive.

## Useful commands

Backend:
```bash
npm run dev
npm start
npm run seed:odisha
npm run seed:departments
```

Frontend:
```bash
npm run dev
npm run build
npm run lint
```
