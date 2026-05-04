# 🏛️ AuctionVault — Full-Stack Online Auction System

A production-ready real-time auction platform built with React, Node.js, MongoDB, and Socket.IO.

---

## 📐 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (React)                      │
│  Redux Toolkit · Framer Motion · Three.js · Socket.IO   │
│                  Deployed on Vercel                      │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP/REST + WebSocket
┌────────────────────────▼────────────────────────────────┐
│                  BACKEND (Node/Express)                  │
│     JWT Auth · Socket.IO · Multer · REST API            │
│                  Deployed on Render                      │
└────────────────────────┬────────────────────────────────┘
                         │ Mongoose ODM
┌────────────────────────▼────────────────────────────────┐
│                 DATABASE (MongoDB Atlas)                 │
│          Collections: users, auctions, bids             │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js v18+
- npm v9+
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd auction-system

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

**Backend** — create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/auction_db?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Frontend** — create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=AuctionVault
```

### 3. Seed Sample Data (Optional)

Run the seed script to create demo users and auctions:
```bash
cd backend
node seed.js
```

This creates:
- **Demo user**: `test@auction.com` / `password123`
- **Admin user**: `admin@auction.com` / `admin123`
- 10 sample auctions across different categories

### 4. Start Development Servers

```bash
# From the repository root
npm run dev

# Or start them separately
cd backend
npm run dev

cd ../frontend
npm run dev
```

Open `http://localhost:5173` 🎉

---

## ☁️ Deployment Guide

### Step 1: MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) → Create free account
2. Create a new **Cluster** (M0 free tier is fine)
3. Under **Database Access**: Add a database user with password
4. Under **Network Access**: Add IP `0.0.0.0/0` (allow all) for Render
5. Click **Connect** → **Connect your application**
6. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/auction_db?retryWrites=true&w=majority
   ```
7. Replace `<username>` and `<password>` with your credentials

### Step 2: Deploy Backend to Render

1. Push your code to GitHub
2. Go to [Render](https://render.com) → New → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `auctionvault-api`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. Add Environment Variables:
   ```
   PORT=10000
   MONGODB_URI=<your-atlas-uri>
   JWT_SECRET=<your-32-char-secret>
   JWT_EXPIRE=7d
   CLOUDINARY_CLOUD_NAME=<your-cloud-name>
   CLOUDINARY_API_KEY=<your-api-key>
   CLOUDINARY_API_SECRET=<your-api-secret>
   CLIENT_URL=https://your-app.vercel.app
   NODE_ENV=production
   ```
6. Click **Create Web Service**
7. Copy your Render URL: `https://auctionvault-api.onrender.com`

### Step 3: Deploy Frontend to Vercel

1. Go to [Vercel](https://vercel.com) → New Project
2. Import your GitHub repository
3. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add Environment Variables:
   ```
   VITE_API_URL=https://auctionvault-api.onrender.com/api
   VITE_SOCKET_URL=https://auctionvault-api.onrender.com
   VITE_APP_NAME=AuctionVault
   ```
5. Click **Deploy**

### Step 4: Update Backend CORS

After getting your Vercel URL, update the `CLIENT_URL` env var in Render:
```
CLIENT_URL=https://your-app.vercel.app
```

---

## 🧪 Sample Test Data

After running `node seed.js` in the backend:

| Role  | Email               | Password    |
|-------|---------------------|-------------|
| User  | test@auction.com    | password123 |
| Admin | admin@auction.com   | admin123    |

Sample auctions include:
- 🖥️ MacBook Pro M3 — Electronics
- 💍 Diamond Ring — Jewelry  
- 🎨 Abstract Oil Painting — Art
- 🏺 Ancient Greek Vase — Collectibles
- 🚗 1967 Ford Mustang — Vehicles

---

## 📡 API Reference

### Authentication
| Method | Endpoint             | Description        | Auth |
|--------|----------------------|--------------------|------|
| POST   | /api/auth/register   | Register user      | No   |
| POST   | /api/auth/login      | Login user         | No   |
| GET    | /api/auth/me         | Get current user   | Yes  |
| PUT    | /api/auth/profile    | Update profile     | Yes  |
| PUT    | /api/auth/password   | Change password    | Yes  |

### Auctions
| Method | Endpoint                    | Description          | Auth     |
|--------|-----------------------------|----------------------|----------|
| GET    | /api/auctions               | List auctions        | No       |
| GET    | /api/auctions/:id           | Get auction          | No       |
| POST   | /api/auctions               | Create auction       | Yes      |
| PUT    | /api/auctions/:id           | Update auction       | Yes      |
| DELETE | /api/auctions/:id           | Delete auction       | Yes      |
| GET    | /api/auctions/my/listings   | My auctions          | Yes      |
| GET    | /api/auctions/my/bids       | Auctions I bid on    | Yes      |
| POST   | /api/auctions/:id/watch     | Toggle watch         | Yes      |

### Bids
| Method | Endpoint                        | Description       | Auth |
|--------|---------------------------------|-------------------|------|
| POST   | /api/bids                       | Place bid (REST)  | Yes  |
| GET    | /api/bids/auction/:id           | Auction bids      | No   |
| GET    | /api/bids/my                    | My bid history    | Yes  |

### Users
| Method | Endpoint             | Description      | Auth  |
|--------|----------------------|------------------|-------|
| GET    | /api/users/dashboard | Dashboard data   | Yes   |
| GET    | /api/users/:id       | Public profile   | No    |

---

## 🔌 Socket.IO Events

### Client → Server
| Event        | Payload                                    | Description      |
|--------------|--------------------------------------------|------------------|
| join_auction | auctionId: string                          | Join auction room|
| leave_auction| auctionId: string                          | Leave room       |
| place_bid    | { auctionId, userId, amount, token }       | Place bid        |
| join_user    | userId: string                             | Join user room   |

### Server → Client
| Event         | Payload                                    | Description         |
|---------------|--------------------------------------------|---------------------|
| bid_update    | { auctionId, currentPrice, bid, ... }      | New bid placed      |
| auction_ended | { auctionId, winner, finalPrice }          | Auction ended       |
| bid_error     | { message: string }                        | Bid failed          |
| bid_success   | { message, amount }                        | Bid succeeded       |
| outbid        | { auctionId, auctionTitle, newAmount }     | You were outbid     |
| auction_won   | { auctionId, auctionTitle, finalPrice }    | You won!            |
| new_auction   | { auction }                                | New auction created |

---

## 📂 Project Structure

```
auction-system/
├── backend/
│   ├── config/
│   │   ├── database.js        # MongoDB connection
│   │   ├── cloudinary.js      # Image upload config
│   │   └── socket.js          # Socket.IO handlers + auto-close
│   ├── controllers/
│   │   ├── authController.js  # Register, login, profile
│   │   ├── auctionController.js
│   │   ├── bidController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + authorize
│   │   └── error.js           # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Auction.js
│   │   └── Bid.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── auctions.js
│   │   ├── bids.js
│   │   └── users.js
│   ├── server.js              # Main entry point
│   ├── seed.js                # Sample data seeder
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── AuctionCard.jsx
    │   │   ├── BidPanel.jsx
    │   │   ├── BidHistory.jsx
    │   │   ├── CountdownTimer.jsx
    │   │   ├── ThreeViewer.jsx    # Three.js 3D viewer
    │   │   ├── BackgroundOrbs.jsx
    │   │   ├── LoadingSpinner.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── pages/
    │   │   ├── HomePage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── AuctionsPage.jsx
    │   │   ├── AuctionDetailPage.jsx
    │   │   ├── CreateAuctionPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── ProfilePage.jsx
    │   │   └── NotFoundPage.jsx
    │   ├── redux/
    │   │   ├── store.js
    │   │   └── slices/
    │   │       ├── authSlice.js
    │   │       ├── auctionSlice.js
    │   │       ├── bidSlice.js
    │   │       └── uiSlice.js
    │   ├── services/
    │   │   ├── api.js         # Axios instance + API calls
    │   │   └── socket.js      # Socket.IO client
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## 🔧 Troubleshooting

**Socket not connecting?**
- Ensure `VITE_SOCKET_URL` points to your backend URL (no trailing slash)
- Check CORS: `CLIENT_URL` in backend must match your frontend URL exactly

**MongoDB connection failing?**
- Whitelist `0.0.0.0/0` in Atlas Network Access
- Double-check username/password in connection string (URL-encode special chars)

**Images not loading?**
- If not using Cloudinary, the system falls back to `picsum.photos` placeholders
- Set up Cloudinary keys for full image upload support

**Render cold starts (free tier)?**
- Render free services spin down after 15 mins of inactivity
- First request may take 30-60 seconds — this is expected behavior
- Consider a cron job pinger to keep it warm
