# Early Warning Frontend

A Vite + React frontend for the Early Warning monitoring console. The interface provides a role-based experience for:

- **Operator**: ingest student attendance and grade trend data
- **Supervisor**: review risk cases and log intervention decisions

The app is styled with Tailwind utility classes in the component markup and uses `axios` to communicate with the backend API.

## Features

- Login screen with role selection for Operator or Supervisor
- Operator intake workspace for submitting student records
- Supervisor risk matrix for reviewing active cases
- Dashboard shell with simulated role switching for presentation/demo flows
- API integration with backend endpoints for intake, cases, and interventions

## Tech Stack

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [axios](https://axios-http.com/)
- [lucide-react](https://lucide.dev/)
- [Recharts](https://recharts.org/) for charting support

## Prerequisites

- Node.js 18+ recommended
- npm 9+ recommended

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run lint checks:

```bash
npm run lint
```

## Backend API Notes

This frontend currently expects the backend to be available at `http://127.0.0.1:8000` with these endpoints:

- `POST /api/intake/upload/`
- `GET /api/cases/`
- `POST /api/interventions/`

If your backend runs on a different host or port, update the Axios URLs in:

- `src/pages/OperatorHub.jsx`
- `src/pages/SupervisorHub.jsx`

## Project Structure

```text
src/
  App.jsx
  main.jsx
  context/
	AuthContext.jsx
  pages/
	Login.jsx
	OperatorHub.jsx
	SupervisorHub.jsx
```

## Notes

- The current frontend includes simulated role switching for demo purposes.
- Keep local environment files out of version control; use `.env.example` if you need to document required variables.
