# Blog Platform with Comments

A full-stack blog platform where users can register, log in, create/edit/delete posts, and comment on blog posts. Features a premium dark-mode UI with glassmorphism effects.

## Tech Stack

| Layer      | Technology                 |
|------------|---------------------------|
| Frontend   | React 18 (Vite)           |
| Backend    | Node.js + Express         |
| Database   | SQLite (sql.js)           |
| Auth       | JWT (HTTP-only cookies)   |
| Styling    | Vanilla CSS               |

## Features

- **Authentication**: Register, login, logout with JWT in HTTP-only cookies
- **Blog Posts**: Create, read, update, delete with pagination
- **Comments**: Add, edit, delete comments on any blog post
- **Authorization**: Only post/comment owners can edit or delete
- **Responsive**: Mobile-first design with glassmorphism UI

## Project Structure

```
Blog Platform with Comments/
├── server/                 # Express backend
│   ├── config/db.js        # SQLite database setup
│   ├── middleware/auth.js   # JWT auth middleware
│   ├── routes/
│   │   ├── auth.js         # Register, login, logout, me
│   │   ├── posts.js        # CRUD for blog posts
│   │   └── comments.js     # CRUD for comments
│   ├── .env                # Environment variables
│   ├── .env.example        # Sample env file
│   ├── index.js            # Server entry point
│   └── package.json
│
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── api/            # Axios API helpers
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth context (React Context)
│   │   ├── pages/          # Route pages
│   │   ├── App.jsx         # Root component with routing
│   │   ├── App.css         # Component styles
│   │   └── index.css       # Design system
│   ├── index.html
│   └── vite.config.js      # Vite config with API proxy
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Setup

1. **Clone the repository** and navigate to the project folder.

2. **Setup the backend:**

   ```bash
   cd server
   cp .env.example .env    # Create env file (edit JWT_SECRET for production)
   npm install
   ```

3. **Setup the frontend:**

   ```bash
   cd client
   npm install
   ```

### Running the Application

You need **two terminals** — one for the backend and one for the frontend.

**Terminal 1 — Backend (port 5000):**

```bash
cd server
npm run dev
```

**Terminal 2 — Frontend (port 5173):**

```bash
cd client
npm run dev
```

Then open **http://localhost:5173** in your browser.

### Environment Variables

The `.env` file in `/server` contains:

```env
PORT=5000
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> ⚠️ **Important:** Change `JWT_SECRET` to a strong random string in production.

## API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint    | Auth | Description              |
|--------|------------|------|--------------------------|
| POST   | /register  | No   | Create new account       |
| POST   | /login     | No   | Login (sets JWT cookie)  |
| POST   | /logout    | No   | Logout (clears cookie)   |
| GET    | /me        | Yes  | Get current user profile |

### Posts (`/api/posts`)

| Method | Endpoint | Auth | Description                    |
|--------|---------|------|--------------------------------|
| GET    | /       | No   | List posts (paginated)         |
| GET    | /:id    | No   | Get single post                |
| POST   | /       | Yes  | Create new post                |
| PUT    | /:id    | Yes  | Update own post                |
| DELETE | /:id    | Yes  | Delete own post                |

### Comments (`/api/posts/:postId/comments`)

| Method | Endpoint | Auth | Description                    |
|--------|---------|------|--------------------------------|
| GET    | /       | No   | List comments for a post       |
| POST   | /       | Yes  | Add comment to a post          |
| PUT    | /:id    | Yes  | Update own comment             |
| DELETE | /:id    | Yes  | Delete own comment             |

## License

MIT
