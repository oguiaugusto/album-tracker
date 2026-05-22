# Album Tracker

Album Tracker is a fullstack web application for tracking, rating, and reviewing albums. Users can build their personal music library, discover new releases through the Deezer API, rate tracks individually, mark albums as favourites, and access synced lyrics for songs.

The project was built from scratch as both a personal tool for keeping track of music exploration and a way to deepen my experience with fullstack application architecture, authentication, API integration, and deployment.

🔗 Website: https://albumtracker.guiafsantos.dev/

<p align="center">
  <img src="./assets/preview.gif" width="1000" />
</p>

## Features

- User authentication and account management
- Album search powered by the Deezer API
- Album and track rating system
- Written reviews and favourites support
- Lyrics fetching through Genius scraping
- Personal library with sorting and filtering
- User profile with listening statistics
- Responsive mobile-first interface
- Password reset flow via email

## Screenshots

### Desktop

#### Home Page

Browse and search for albums through the Deezer API.

<p align="center">
  <img src="./assets/desktop-home-page.png" width="1000">
</p>

---

#### Album Page

View album details, rate tracks, write reviews, and access lyrics.

<p align="center">
  <img src="./assets/desktop-album-page.png" width="1000">
</p>

---

#### Library Page

Manage saved albums with sorting and filtering support.

<p align="center">
  <img src="./assets/desktop-library-page.png" width="1000">
</p>

---

#### Profile Page

Track listening activity and view personal statistics.

<p align="center">
  <img src="./assets/desktop-profile-page.png" width="1000">
</p>

---

### Mobile

Responsive mobile-first interface across the application.

<p align="center">
  <img src="./assets/mobile-album-page.jpg" width="280">
  <img src="./assets/mobile-library-page.jpg" width="280">
</p>

## Tech Stack

### Frontend

- React + Vite
- TypeScript
- TailwindCSS
- React Router

### Backend

- Node.js + Express
- Prisma ORM
- PostgreSQL
- JWT authentication with JOSE

### Integrations & Services

- Deezer API
- Genius lyrics scraping with Browserless + Cheerio
- Resend for password reset emails
- Node-cron for periodic cleanup jobs

## Running Locally

### Prerequisites

- Node.js
- pnpm
- Docker (recommended)

### Clone the repository

```bash
git clone git@github.com:oguiaugusto/album-tracker.git
```

### Environment variables

Create `.env` files in both the frontend and backend directories by copying the provided `.env.example` files.

#### Backend

| Variable | Description |
|---|---|
| NODE_ENV | Application environment (`development` or `production`) |
| DATABASE_URL | PostgreSQL connection string |
| ORIGIN | Frontend application URL |
| JWT_SECRET | JWT signing secret |
| RESEND_API_KEY | Resend API key |
| GENIUS_ACCESS_TOKEN | Genius API access token |

Some features, such as password reset emails and lyrics fetching, require additional API keys to work properly.

#### Frontend

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API URL (must end with `/api`) |

### Database setup

Start a PostgreSQL container:

```bash
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres
```

Docker is the recommended way to run PostgreSQL locally, but any PostgreSQL instance should work.

### Backend setup

Inside the `backend` directory:

1. Install dependencies

```bash
pnpm install
```

2. Run database migrations

```bash
pnpm db:migrate-dev
```

3. Generate the Prisma Client

```bash
pnpm db:generate
```

4. Start the backend server

```bash
pnpm dev
```

### Frontend setup

Inside the `frontend` directory:

1. Install dependencies

```bash
pnpm install
```

2. Start the development server

```bash
pnpm dev
```

---

By default, the frontend runs on `http://localhost:5173` and the backend on `http://localhost:3001`.
