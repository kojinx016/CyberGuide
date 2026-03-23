# Server (Express + Mongoose)

Quick start:

1. cd server
2. npm install
3. copy `.env.example` to `.env` and set `MONGODB_URI`
4. npm run dev

API endpoints:
- GET /api/health
- GET /api/incidents
- POST /api/incidents  { title, description }

Seeding the database:

1. Ensure `server/.env` contains `MONGODB_URI`.
2. From the `server` folder run:

   ```sh
   npm run seed
   ```

This will read `cyber_incidents.json` from the project root (if present) and insert 100 incidents into the `incidents` collection (it clears existing incidents first).
