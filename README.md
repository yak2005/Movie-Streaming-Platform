# 🎬 NovaStream - Microservices Movie Streaming Application

A full-stack movie streaming platform built with **Node.js**, **Express**, **MongoDB**, **React (Vite)**, and **Docker Compose** using a **microservices architecture**.

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend (5173)                │
└───────────────────────┬─────────────────────────────────┘
                        │
             ┌──────────▼──────────┐
             │  API Gateway (8080) │
             └──────────┬──────────┘
        ┌───────┬───────┼────────┬───────────┐
        ▼       ▼       ▼        ▼           ▼
  [Users]  [Movies] [Stream] [Recommend]  (future)
   :3001    :3002    :3003    :3004
     │        │        │        │
  MongoDB  MongoDB  MongoDB  MongoDB
  :27017   :27018   :27019   :27020
```

---

## 🚀 Quick Start

### Prerequisites
- Docker Desktop installed and running
- Git

### Run the Application
```bash
git clone <your-repo>
cd movieapp
docker-compose up --build
```

Access the app:
- **Frontend**: http://localhost:5173
- **API Gateway**: http://localhost:8080
- **User Service**: http://localhost:3001
- **Movie Service**: http://localhost:3002
- **Streaming Service**: http://localhost:3003
- **Recommendation Service**: http://localhost:3004

---

## 📁 Project Structure

```
movieapp/
├── frontend/                    # React + Vite SPA
│   ├── src/
│   │   ├── components/          # Navbar, Footer, MovieCard
│   │   ├── pages/               # Home, Login, Register, AddMovie, MovieDetails
│   │   ├── context/             # AuthContext
│   │   └── utils/               # Axios API instance
│   └── Dockerfile
│
├── api-gateway/                 # Express proxy (port 8080)
│   └── index.js
│
├── user-service/                # Auth, JWT (port 3001)
│   ├── config/, models/, controller/, routes/, middleware/
│   └── index.js
│
├── movie-service/               # Movie CRUD (port 3002)
│   ├── config/, models/, controller/, routes/, middleware/
│   └── index.js
│
├── streaming-service/           # Stream + watch history (port 3003)
│   ├── config/, models/, controller/, routes/
│   └── index.js
│
├── recommendation-service/      # Genre-based recommendations (port 3004)
│   ├── config/, controller/, routes/
│   └── index.js
│
├── docker-compose.yml
└── README.md
```

---

## 🔑 API Endpoints

All requests go through **`http://localhost:8080`**

### User Service
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/users/register` | Register user | No |
| POST | `/api/users/login` | Login user | No |
| GET | `/api/users/profile` | Get user profile | JWT |

### Movie Service
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/movies/movies` | Get all movies | No |
| GET | `/api/movies/movies/:id` | Get single movie | No |
| POST | `/api/movies/movies` | Add movie | Admin |
| PUT | `/api/movies/movies/:id` | Update movie | Admin |
| DELETE | `/api/movies/movies/:id` | Delete movie | Admin |

### Streaming Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stream/stream/:movieId?userId=` | Get stream URL |
| GET | `/api/stream/stream/history/:userId` | Watch history |

### Recommendation Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recommendations/recommend/:userId` | Get recommendations |

---

## 👤 User Roles

- **User**: Browse movies, watch movies, get recommendations
- **Admin**: All user features + Add/Update/Delete movies

To create an admin account, select **Admin** during registration.

---

## 🧪 Test API Manually

### Register a user
```bash
curl -X POST http://localhost:8080/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"pass123","role":"admin"}'
```

### Login
```bash
curl -X POST http://localhost:8080/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"pass123"}'
```

### Add a movie (with admin token)
```bash
curl -X POST http://localhost:8080/api/movies/movies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "title":"Interstellar",
    "genre":"Sci-Fi",
    "description":"A team of explorers travel through a wormhole in space.",
    "videoUrl":"https://www.w3schools.com/html/mov_bbb.mp4",
    "thumbnail":"https://via.placeholder.com/400x225?text=Interstellar",
    "rating":8.6,
    "year":2014
  }'
```

---

## 🛑 Stop the Application

```bash
docker-compose down
```

To also remove volumes (MongoDB data):
```bash
docker-compose down -v
```

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6, Axios |
| API Gateway | Node.js, Express, http-proxy-middleware |
| Auth | JWT, bcryptjs |
| Database | MongoDB, Mongoose |
| Containerization | Docker, Docker Compose |
| Services | Node.js 18, Express 4 |

---

## 📝 Environment Variables

Each service has its own `.env` file. Defaults are pre-configured for Docker networking.

| Variable | Description |
|----------|-------------|
| `JWT_SECRET` | Secret key for signing tokens |
| `MONGO_URI` | MongoDB connection string |
| `PORT` | Service port |
| `*_SERVICE_URL` | URL of dependent services |

---

# Movie-Streaming-Platform
