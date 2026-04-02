# Event Invite and Registration Demo

A modular full-stack demo for event invite, public access, and participant registration flows.

## Stack

- Frontend: React, React Router, Axios, React Hook Form, Yup, Bootstrap
- Backend: Node.js, Express, Mongoose, ioredis, express-validator, Multer
- Data: MongoDB for events and participants, Redis for public-event caching and short-lived join eligibility

## What This Demo Covers

- Admin event creation with conditional speaker and host fields
- Two access modes:
  - `direct_join`
  - `registration_required`
- Mock host-name API for `ADMIN` and `MENTOR`
- Selectable start time and duration
- Dynamic public access link generation after event creation
- Dynamic registration link and QR code generation for registration-required events
- Public event page for direct join events
- Public registration page for registration-required events
- Duplicate participant protection by event + normalized email/mobile
- Admin participant list and CSV export
- Integration-friendly backend structure for a later merge into an existing Node + React + MongoDB + Redis app

## Project Structure

```text
client/
  src/
    components/
    hooks/
    pages/
    services/
    styles/
    utils/
server/
  src/
    config/
    middlewares/
    modules/
      events/
      participants/
      publicRegistration/
      meta/
    routes/
    utils/
```

## Business Modes

### Direct Join

- A public access page is generated for the event
- No participant registration record is created
- No QR code is generated
- Join Meeting opens the external meeting link directly

### Registration Required

- A registration page is generated for the event
- A QR code is generated for the registration page
- The QR code never points directly to the external meeting link
- Participant must register first
- Repeat access with the same stored participant context shows `Already Registered`

## Key Routes

### Frontend

- Admin list: `http://localhost:3000/admin/events`
- Create event: `http://localhost:3000/admin/create-event`
- Event summary: `http://localhost:3000/admin/events/:id`
- Participants: `http://localhost:3000/admin/events/:id/participants`
- Direct join public page: `http://localhost:3000/event/:slug`
- Registration public page: `http://localhost:3000/register/:slug`

### Backend API

- `POST /api/events`
- `GET /api/events`
- `GET /api/events/:id`
- `GET /api/events/:id/participants`
- `GET /api/events/:id/participants/export`
- `GET /api/public/events/:slug`
- `POST /api/public/events/:slug/register`
- `GET /api/public/events/:slug/registration-status`
- `GET /api/public/events/:slug/join`
- `GET /api/meta/hosts?role=ADMIN`

## Local Setup

### Prerequisites

- Node.js 18+
- MongoDB
- Redis

### 1. Install dependencies

From the repository root:

```bash
npm run install-all
```

### 2. Configure backend

Copy the backend example file:

```bash
cd server
cp .env.example .env
```

Default values:

- `MONGO_URI=mongodb://localhost:27017/eventdemo`
- `REDIS_URL=redis://localhost:6379`
- `PORT=5000`
- `FRONTEND_URL=http://localhost:3000`
- `DEFAULT_MEETING_LINK=https://meet.google.com/pkn-zptw-yjt?authuser=4`

### 3. Configure frontend

Copy the frontend example file:

```bash
cd client
cp .env.example .env
```

Default value:

- `REACT_APP_API_URL=http://localhost:5000/api`

### 4. Start the demo

From the repository root:

```bash
npm run dev
```

Or use:

```bash
npm start
```

This starts:

- frontend: `http://localhost:3000`
- backend: `http://localhost:5000`

## Notes

- Uploaded event images are stored in `server/uploads/`
- Redis is optional for startup, but recommended for the full intended behavior
- MongoDB is required for event and participant persistence
- The frontend stores participant context in local storage to support the repeat-access demo flow
- The backend remains split by domain so auth, real host lookup, and production routing can be added later with minimal churn
