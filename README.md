# 🔨 BidRoom

> A full-stack, real-time multiplayer auction platform. Users can browse items, join auction rooms, and compete against another participant through live bidding. Built with FastAPI, PostgreSQL, WebSockets and Next.js.

### 🚀 **Live demo: Coming soon**

> Currently preparing the production deployment.

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-ORM-red)
![Pydantic](https://img.shields.io/badge/Pydantic-v2-E92063?logo=pydantic&logoColor=white)
![JWT](https://img.shields.io/badge/Authentication-JWT-black?logo=jsonwebtokens&logoColor=white)
![WebSockets](https://img.shields.io/badge/Real--Time-WebSockets-6A5ACD)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?logo=axios&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?logo=github&logoColor=white)

---

## 📖 About

BidRoom started as a project to put my backend development knowledge into practice and gradually evolved into something much more interesting: a real-time auction system.

The application allows two users to enter an auction room and compete for an item. Unlike a conventional CRUD application, BidRoom needs to maintain a shared auction state, handle simultaneous bidding, manage WebSocket connections and determine the winner automatically when the timer expires.

A significant part of this project was learning concepts I hadn't implemented before.

> 🧑‍💻 **Learning experience:** This was my first time implementing WebSockets. I had previously worked with conventional HTTP requests, but building persistent connections, managing multiple clients and broadcasting events in real time introduced an entirely different way of thinking about backend communication.

Some of the most valuable things I learned while building BidRoom:

| Area | What I implemented | What I learned |
|---|---|---|
| **Backend architecture** | FastAPI routes, SQLAlchemy models and Pydantic schemas | Structuring a backend application |
| **Authentication** | JWT authentication and bcrypt password hashing | OAuth2 password flow and protected endpoints |
| **Database** | PostgreSQL with SQLAlchemy | Relationships, transactions and database constraints |
| **WebSockets** | WebSocket endpoints and a ConnectionManager | Persistent connections, asynchronous communication and broadcasting |
| **Concurrency** | PostgreSQL row-level locking | Handling simultaneous operations and preventing conflicting updates |
| **Auction management** | Background auction monitoring and automatic winner assignment | Managing state transitions and time-dependent operations |
| **Frontend integration** | Next.js, Axios and WebSocket connections | Connecting frontend state to backend events |

## ✨ Features

- 👤 **User Authentication:** Registration and login with JWT authentication and hashed passwords.
- 🏷️ **Item Listings:** Browse available auction items and view their details and starting prices.
- 🚪 **Auction Rooms:** Two participants can join the same auction room.
- 📡 **Real-Time Communication:** WebSocket connections allow the backend to communicate with both participants without repeated polling.
- 💰 **Live Bidding:** Bid updates are broadcast to connected participants so both clients stay synchronized.
- ⏱️ **Auction Countdown:** A 60-second bidding window with a countdown synchronized using the auction's backend expiry timestamp.
- 🏆 **Automatic Winner Selection:** When the auction expires, the highest bidder is assigned ownership of the item.
- 🔄 **Repeat Auctions:** Finished auction rooms can be reused for another round, with the bidding state reset.
- 🔒 **Concurrency Control:** PostgreSQL row-level locking helps prevent conflicting simultaneous bid operations.
- 🧹 **Connection Management:** Handles WebSocket connections and disconnects through a dedicated connection manager.

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, CSS |
| HTTP client | Axios |
| Backend framework | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| Authentication | JWT, OAuth2, Passlib (bcrypt) |
| Real-time communication | WebSockets |
| Background processing | Python asyncio |
| ASGI server | Uvicorn |
| Version control | Git and GitHub |

## 📂 Project Structure

```text
BidRoom/
│
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI entry point and application lifespan
│   │   ├── config.py                # Environment-based settings
│   │   ├── database.py              # Database engine and session management
│   │   ├── models.py                # SQLAlchemy database models
│   │   ├── schemas.py               # Pydantic request and response schemas
│   │   ├── oauth2.py                # JWT creation and verification
│   │   ├── utils.py                 # Password hashing utilities
│   │   ├── connection_manager.py    # WebSocket connection management
│   │   ├── auction_manager.py       # Auction expiry and winner assignment
│   │   │
│   │   └── routers/
│   │       ├── login.py             # Authentication endpoints
│   │       ├── user.py              # User endpoints
│   │       ├── items.py             # Item endpoints
│   │       ├── auctions.py          # Auction and bid history endpoints
│   │       └── websockets.py        # Real-time auction communication
│   │
│   ├── requirements.txt
│   └── .env                         # Local environment variables (not committed)
│
├── bidroom-frontend/
│   ├── app/
│   │   ├── page.tsx                 # Main garage / item listing
│   │   ├── layout.tsx               # Root layout
│   │   ├── globals.css              # Global styling
│   │   ├── login/
│   │   │   └── page.tsx             # Login page
│   │   ├── register/
│   │   │   └── page.tsx             # Registration page
│   │   └── auction/
│   │       └── [auction_id]/
│   │           └── page.tsx         # Dynamic auction room
│   │
│   ├── lib/
│   │   └── axios.ts                 # Shared Axios instance
│   ├── package.json
│   └── .env.local                   # Local frontend environment variables
│
└── .gitignore
```

## 🗄️ Database Design

BidRoom uses PostgreSQL with SQLAlchemy models to manage users, items, auctions and bidding history.

### Main tables

| Table | Purpose |
|---|---|
| `users` | Stores registered user information and authentication details |
| `items` | Stores auction items and their current owners |
| `auctions` | Stores auction state, starting price, current bid and highest bidder |
| `bid_history` | Records bids associated with an auction |

### Auction state

An auction moves through three main states:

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

The auction record can be reused for another round. When a new round starts, its current bid and highest bidder are reset, while the previous winner retains ownership of the item.

## ⚙️ Getting Started (Run Locally)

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
pip install -r requirements.txt
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` directory:

```env
DATABASE_HOSTNAME=localhost
DATABASE_PORT=5432
DATABASE_PASSWORD=your_db_password
DATABASE_NAME=your_database_name
DATABASE_USERNAME=postgres

SECRET_KEY=your_long_random_secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

Alternatively, configure a single `DATABASE_URL` instead of the individual database connection variables.

```env
DATABASE_URL=your_postgresql_connection_string
```

Generate a strong secret key rather than using the example value:

```bash
openssl rand -hex 32
```

> ⚠️ Never commit `.env` files or expose database credentials and secret keys.

### 4. Start the backend

Run this from inside the `backend` directory:

```bash
uvicorn app.main:app --reload
```

The backend will be available at:

- API: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

The application creates database tables through SQLAlchemy metadata when it starts.

### 5. Frontend setup

Open a second terminal:

```bash
cd bidroom-frontend
npm install
```

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open **http://localhost:3000**.

## 🏗️ System Architecture

BidRoom uses HTTP for conventional operations such as registration, login and retrieving item information. WebSockets handle communication inside active auction rooms.

```text
                 Next.js Frontend
                        |
              ---------------------
              |                   |
          HTTP / Axios         WebSocket
              |                   |
              v                   v
                 FastAPI Backend
                        |
              ---------------------
              |                   |
        REST API Routers    ConnectionManager
              |                   |
              |             Connected Clients
              |                   |
              |             Bid Broadcasting
              |
              v
             PostgreSQL
              |
        Auction / Bid Data
              |
              v
        Auction Manager
              |
       Expiry Monitoring
              |
       Winner Assignment
```

## 📡 Understanding the WebSocket Implementation

One of the biggest learning experiences in BidRoom was moving beyond ordinary request-response communication.

With HTTP, the client sends a request and the server returns a response. With WebSockets, a persistent connection allows both sides to exchange messages over the same connection.

This is particularly useful for an auction application because both participants need to receive bid updates without constantly refreshing or polling the backend.

### 1. WebSocket endpoint

The WebSocket router exposes an endpoint associated with an auction ID:

```python
@router.websocket("/{auction_id}")
async def websocket_endpoint(websocket: WebSocket, auction_id: int):
    ...
```

Each connection is associated with a particular auction room.

### 2. ConnectionManager

Instead of managing every WebSocket connection directly inside the endpoint, BidRoom uses a dedicated `ConnectionManager`.

It maintains active connections grouped by auction ID.

Its responsibilities include:

- Accepting incoming WebSocket connections.
- Associating clients with their auction rooms.
- Managing multiple participants in the same room.
- Broadcasting messages to connected participants.
- Removing disconnected clients.

This helped separate connection management from the actual auction logic.

### 3. Broadcasting bid updates

When a participant submits a bid, the backend processes the bid and broadcasts the updated auction information to the connected clients.

Both participants receive the updated state without having to manually refresh the page.

### 4. Auction lifecycle management

BidRoom uses a background asynchronous task to monitor auction expiry.

The `monitor_auctions()` function continuously checks for active auctions whose expiry timestamps have passed.

When an auction expires:

1. The auction is identified as expired.
2. The highest bidder is determined.
3. The item's ownership is assigned to the winner.
4. The auction status is changed to `finished`.
5. The updated result is broadcast to connected participants.

The monitoring task is started and stopped through FastAPI's application lifespan.

## 🔒 Concurrency Control

Real-time bidding introduces an important database challenge: what happens when two users attempt to submit bids at nearly the same time?

Without proper concurrency control, simultaneous operations could read the same auction state and produce inconsistent results.

BidRoom uses **concurrency control using PostgreSQL row-level locking** to coordinate access to auction records during bidding operations.

This allows competing transactions to serialize their updates to the same auction row rather than blindly overwriting each other's changes.

It was an important part of understanding how database concurrency affects real-world applications, especially when multiple users interact with shared data.

## 🔐 Authentication Flow

BidRoom uses JWT authentication to protect user-specific operations.

1. **Registration:** The user submits registration details. The password is hashed with bcrypt before being stored.
2. **Login:** The user submits their credentials through the OAuth2 password flow.
3. **Token generation:** The backend validates the credentials and returns a JWT access token.
4. **Authorization:** The frontend sends the token with protected HTTP requests.
5. **Verification:** The backend decodes the token and retrieves the corresponding user.

Protected requests use:

```http
Authorization: Bearer <access_token>
```

## 🌐 Frontend ↔ Backend Communication

The frontend communicates with FastAPI using two different mechanisms.

### 1. Axios for HTTP requests

A shared Axios instance keeps the backend API base URL in one place.

For example, retrieving available items uses an HTTP request:

```ts
const response = await api.get("/items");
```

For protected endpoints, the frontend includes the JWT access token in the request headers.

### 2. WebSockets for live auctions

When a user enters an auction room, the frontend establishes a WebSocket connection associated with that auction.

The connection allows the backend to send updates to the frontend as auction events occur.

The frontend listens for incoming messages and updates its state accordingly.

This separation keeps conventional data fetching and real-time communication independent.

## 🧠 Design Notes

- **REST vs WebSockets:** HTTP handles ordinary API operations, while WebSockets handle persistent communication during auctions.
- **Connection management:** A dedicated manager keeps track of active clients and their associated auction rooms.
- **Database consistency:** PostgreSQL row-level locking helps coordinate simultaneous bid operations.
- **Background monitoring:** An asynchronous task monitors auction expiry without requiring users to keep sending requests.
- **Auction state management:** Explicit waiting, active and finished states make the auction lifecycle easier to manage.
- **Reusable auction rooms:** Existing auction records can be reset for another round without discarding the previous item's ownership.
- **Backend-driven countdown:** The auction's expiry timestamp provides a shared reference for countdown synchronization across participants.

## 🗺️ Roadmap

- [x] JWT authentication and protected endpoints
- [x] Item listing and auction room functionality
- [x] WebSocket connection management
- [x] Real-time bid broadcasting
- [x] Auction countdown and expiry monitoring
- [x] Automatic winner assignment
- [x] Repeat auction rounds
- [ ] Production deployment and live demo
- [ ] Improve WebSocket scalability across multiple backend instances
- [ ] Add automated backend and frontend tests
- [ ] Add auction history and more detailed user profiles
- [ ] Docker and Docker Compose setup

## 🤝 Contributing

Suggestions, issues and pull requests are welcome. Feel free to open an issue to discuss improvements.

## 📄 License

A license has not yet been added.

## 👤 Author

**Syed Ayaan Ali Khan**

GitHub: [@SyedAyaanAliKhan](https://github.com/SyedAyaanAliKhan)

---

⭐ If you find BidRoom interesting, consider giving the repository a star!