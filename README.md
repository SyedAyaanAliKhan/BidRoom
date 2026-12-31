# BidRoom

> A full-stack, real-time multiplayer auction platform where users compete against another participant through live bidding.

**Live Demo:** [https://bid-room.vercel.app](https://bid-room.vercel.app)

**Backend API:** [https://bidroom-cf08.onrender.com](https://bidroom-cf08.onrender.com)

**API Documentation:** [Swagger UI](https://bidroom-cf08.onrender.com/docs)

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-ORM-red)
![JWT](https://img.shields.io/badge/Authentication-JWT-black?logo=jsonwebtokens&logoColor=white)
![WebSockets](https://img.shields.io/badge/Real--Time-WebSockets-6A5ACD)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)

---

## About

BidRoom started as a project to put my backend development knowledge into practice and gradually evolved into a real-time auction system.

Users can browse items, enter auction rooms and compete against another participant. Each auction has a countdown, live bid updates and automatic winner assignment.

A significant part of this project involved learning concepts I hadn't implemented before, particularly WebSockets, asynchronous communication and database concurrency.

## Features

- **User Authentication:** Registration and login using JWT authentication and bcrypt password hashing.
- **Item Listings:** Browse auction items, view descriptions and starting prices.
- **Auction Rooms:** Two participants can join the same auction room.
- **Real-Time Communication:** WebSockets maintain persistent connections between participants and the backend.
- **Live Bidding:** Bid updates are broadcast to connected participants.
- **Auction Countdown:** A 60-second bidding window synchronized using the backend expiry timestamp.
- **Automatic Winner Selection:** The highest bidder receives ownership when the auction expires.
- **Repeat Auctions:** Finished auction rooms can be reused for another round.
- **Concurrency Control:** PostgreSQL row-level locking helps prevent conflicting simultaneous bid operations.
- **Connection Management:** A dedicated ConnectionManager handles WebSocket connections and disconnects.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, CSS |
| HTTP Client | Axios |
| Backend | FastAPI |
| Database | PostgreSQL (Neon) |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT, OAuth2, Passlib (bcrypt) |
| Real-time Communication | WebSockets |
| Background Processing | Python asyncio |
| ASGI Server | Uvicorn |
| Version Control | Git and GitHub |

## System Architecture

```text
              Next.js Frontend
                     |
          -----------------------
          |                     |
      HTTP / Axios          WebSocket
          |                     |
          v                     v
               FastAPI Backend
                     |
          -----------------------
          |                     |
      REST API             ConnectionManager
          |                     |
          |                Connected Clients
          |                     |
          |                Bid Broadcasting
          |
          v
                PostgreSQL
                     |
              Auction / Bid Data
                     |
               Auction Manager
                     |
              Expiry Monitoring
                     |
               Winner Assignment
```

## Database Design

BidRoom uses PostgreSQL with SQLAlchemy models to manage four main entities:

| Table | Purpose |
|---|---|
| `users` | Registered users and authentication details |
| `item` | Auction items and their current owners |
| `auction` | Auction status, starting price, current bid and highest bidder |
| `bids` | Bidding history associated with auctions |

### Auction Lifecycle

```text
       WAITING
          |
          | Second participant joins
          v
        ACTIVE
          |
          | Timer expires
          v
       FINISHED
          |
          | New round begins
          v
       WAITING
```

When a new round starts, the current bid and highest bidder are reset while the previous winner retains ownership of the item.

## Real-Time Communication with WebSockets

One of the biggest learning experiences in BidRoom was moving beyond ordinary request-response communication.

With HTTP, the client sends a request and the server returns a response. WebSockets establish a persistent connection that allows both sides to exchange messages.

This is particularly useful for auctions because both participants need to receive bid updates without constantly refreshing or polling the backend.

### ConnectionManager

BidRoom uses a dedicated `ConnectionManager` to:

- Accept incoming WebSocket connections.
- Associate clients with their auction rooms.
- Manage participants by auction ID.
- Broadcast bid updates.
- Remove disconnected clients.

### Auction Management

An asynchronous background task monitors auction expiry.

When an auction expires:

1. The auction is identified as expired.
2. The highest bidder is determined.
3. Ownership of the item is assigned to the winner.
4. The auction status changes to `finished`.
5. The updated result is broadcast to connected participants.

## Concurrency Control

Real-time bidding introduces an important database challenge: what happens when two users attempt to submit bids at nearly the same time?

Without proper concurrency control, simultaneous operations could read the same auction state and produce inconsistent results.

BidRoom implements **concurrency control using PostgreSQL row-level locking** to coordinate access to auction records during bidding operations.

This allows competing transactions to serialize their updates to the same auction row rather than blindly overwriting each other's changes.

## Authentication

BidRoom uses JWT authentication to protect user-specific operations.

1. Registration: User credentials are submitted and passwords are hashed using bcrypt.
2. Login: Credentials are validated through the OAuth2 password flow.
3. Token Generation: The backend generates a JWT access token.
4. Authorization: The frontend sends the token with protected HTTP requests.
5. Verification: The backend validates the token and retrieves the corresponding user.

Protected requests use:

```http
Authorization: Bearer <access_token>
```

## Deployment

BidRoom is deployed using three services:

| Component | Platform |
|---|---|
| Next.js Frontend | Vercel |
| FastAPI Backend | Render |
| PostgreSQL Database | Neon |

### Production URLs

- Frontend: https://bid-room.vercel.app
- Backend: https://bidroom-cf08.onrender.com
- API Documentation: https://bidroom-cf08.onrender.com/docs

Environment variables are configured separately for the frontend and backend.

**Frontend:**
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_WS_URL`

**Backend:**
- `DATABASE_URL`
- `SECRET_KEY`
- `ALGORITHM`
- `ACCESS_TOKEN_EXPIRE_MINUTES`

Sensitive environment variables are configured through the respective deployment dashboards and are not committed to GitHub.

## Getting Started Locally

### Prerequisites

- Python 3.11+
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/SyedAyaanAliKhan/BidRoom.git
cd BidRoom
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

**macOS/Linux:**
```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure backend environment variables

Create a `.env` file inside the `backend` directory.

```env
DATABASE_URL=your_postgresql_connection_string
SECRET_KEY=your_long_random_secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

Generate a secure secret key rather than using the example value.

Never commit `.env` files or expose database credentials and secret keys.

### 4. Start the backend

Run from inside the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

Swagger UI: http://127.0.0.1:8000/docs

### 5. Frontend setup

Open a second terminal:

```bash
cd bidroom-frontend
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_WS_URL=ws://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:3000.

## Roadmap

- [x] JWT authentication and protected endpoints
- [x] Item listing and auction room functionality
- [x] WebSocket connection management
- [x] Real-time bid broadcasting
- [x] Auction countdown and expiry monitoring
- [x] Automatic winner assignment
- [x] Repeat auction rounds
- [x] PostgreSQL concurrency control
- [x] Production deployment
- [x] Production database integration
- [x] Product images and catalogue
- [ ] Automated backend and frontend tests
- [ ] Improve WebSocket scalability across multiple backend instances
- [ ] Docker and Docker Compose setup
- [ ] Auction history and more detailed user profiles

## Contributing

Suggestions, issues and pull requests are welcome. Feel free to open an issue to discuss improvements.

## License

A license has not yet been added.

## Author

**Syed Ayaan Ali Khan**

GitHub: [@SyedAyaanAliKhan](https://github.com/SyedAyaanAliKhan)

---

If you find BidRoom interesting, consider giving the repository a star!