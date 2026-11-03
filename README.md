# HackMate — Hackathon Teammate Matching & Skill-Gap Analysis Platform

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-green.svg)](https://reactjs.org/)
[![Design Language](https://img.shields.io/badge/Design-OnePlus%20OxygenOS-red.svg)](https://oneplus.com)
[![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen.svg)]()

> **HackMate** is a full-stack MERN web platform designed to solve college hackathon team formation. Through intelligent **Skill-Gap Analysis** and a **Complementary-Skill Matching Engine**, HackMate analyzes a team's current technical coverage against competition requirements and recruits candidates who fill the exact missing gaps.

---

## 🌟 OxygenOS Design Language
HackMate is built from scratch with custom CSS adhering to the calm, smooth, and premium **OnePlus OxygenOS** design system:
- **Large Rounded Geometry**: 24–32px card radiuses, pill buttons (`border-radius: 9999px`), rounded inputs (16–20px), and smooth chips.
- **Color Palette**: Neutral off-white (`#F6F7F9`) and deep charcoal (`#0E0F12`) canvas with **OnePlus Red (`#F5010C`)** used purposefully for primary actions, active states, and score accents.
- **Pastel Tints**: Matched skills in soft mint green (`#E7F8EE`), missing skills in soft red (`#FEECEB`).
- **Smooth Motion & Micro-Interactions**: Spring-like hover/press scale on cards, animated SVG `ProgressRing` counting up from 0%, skeleton loaders, and floating toast notifications.
- **Glassmorphism**: Backdrop blur (`backdrop-filter: blur(18px)`) on top navbar, floating bottom navigation, and dialog modals.
- **Responsive Adaptive Layout**: Fixed desktop sidebar drawer, mobile floating bottom navigation bar, and desktop modals morphing into bottom sheets on mobile.
- **Theme Switcher**: Smooth instant toggle between OxygenOS Light and Dark modes.

---

## 🗂️ Project Structure

```text
hackmate/
├── frontend/                     # React + Vite (Custom CSS, no Bootstrap or Tailwind)
│   ├── src/
│   │   ├── components/           # Navbar, Sidebar, BottomNav, Card, Button, Chip,
│   │   │                         # Modal, Toast, ProgressRing, SkillBadge,
│   │   │                         # ComparisonChart, SkeletonLoader, EmptyState
│   │   ├── pages/                # 8 Complete Functional Pages
│   │   │   ├── LandingPage.jsx           # Hero, stats, 4-step workflow, demo quick-login
│   │   │   ├── AuthProfilePage.jsx       # Auth & multi-step profile editor
│   │   │   ├── DashboardPage.jsx         # Summary, teams, invites, quick metrics
│   │   │   ├── CompetitionDetailsPage.jsx# Events, countdown timer, registered squads
│   │   │   ├── TeamManagementPage.jsx    # Roster management, member search & add
│   │   │   ├── SkillGapPage.jsx          # Interactive gap analyzer with visual bars
│   │   │   ├── RecommendationsPage.jsx   # Ranked match cards with 4-factor breakdown
│   │   │   └── AdminDashboardPage.jsx    # Metrics, charts, CRUD & invitation logs
│   │   ├── context/              # AuthContext, ThemeContext, ToastContext
│   │   ├── services/             # Axios API client with JWT interceptor
│   │   ├── styles/               # global.css, theme.css, animations.css
│   │   ├── App.jsx, main.jsx
│   │   └── index.html
│   ├── vercel.json               # SPA client routing for Vercel
│   ├── .env.example
│   └── package.json
├── backend/                      # Node.js + Express + Mongoose
│   ├── config/                   # db.js (MongoDB connection with fallback port)
│   ├── models/                   # User, Competition, Team, Invitation
│   ├── controllers/              # authController, userController, competitionController,
│   │                             # teamController, invitationController, adminController
│   ├── routes/                   # authRoutes, userRoutes, competitionRoutes,
│   │                             # teamRoutes, invitationRoutes, adminRoutes
│   ├── middleware/               # auth.js (JWT), adminOnly.js, errorHandler.js
│   ├── utils/
│   │   ├── skillGap.js           # Alias dictionary & canonical skill gap calculator
│   │   └── matchingEngine.js     # 4-factor weighted complementary scoring engine
│   ├── seed/                     # seed.js (50 realistic records)
│   ├── tests/                    # matchingAndGap.test.js, demoFlow.js
│   ├── server.js                 # Express server with CORS & routes
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## ⚡ Core Algorithmic Logic

### 1. Skill-Gap Analysis (`backend/utils/skillGap.js`)
Normalizes skill strings against canonical aliases (e.g. `ML` → `Machine Learning`, `nodejs` → `Node.js`, `mongo` → `MongoDB`, `reactjs` → `React`).
- **Covered Skills**: $\text{RequiredSkills} \cap \bigcup (\text{TeamMembers' Skills})$
- **Missing Skills**: $\text{RequiredSkills} \setminus \bigcup (\text{TeamMembers' Skills})$
- **Coverage %**: $\text{round}\left(\frac{|\text{CoveredSkills}|}{|\text{RequiredSkills}|} \times 100\right)$

### 2. Complementary Matching Engine (`backend/utils/matchingEngine.js`)
Ranks candidate students based on how well they complement the team's deficiencies:
$$\text{Score} = 0.50 \times \text{MissingSkillCoverage} + 0.25 \times \text{CompetitionRelevance} + 0.15 \times \text{InterestCompatibility} + 0.10 \times \text{Availability}$$

- **MissingSkillCoverage (50%)**: Proportion of team's missing skills the candidate possesses.
- **CompetitionSkillRelevance (25%)**: Proportion of total competition skills the candidate has.
- **InterestCompatibility (15%)**: Jaccard similarity between candidate interests and competition domains.
- **Availability (10%)**: Weighted score based on schedule flexibility and weekly hours.
- **Exclusions**: Automatically excludes current team members and students with pending invitations.
- **Explanation**: Generates human-readable rationales (e.g., *"Fills 2 of 2 missing skills (Python, Machine Learning), shares interest in AI, available weekends (~25 hrs/wk)."*).

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js >= 18.x
- MongoDB (running locally or MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env

# Install dependencies
npm install

# Seed sample database (50 records: 30 students, 1 admin, 6 hackathons, 8 teams, 5 invitations)
npm run seed

# Run unit tests
npm test

# Start backend server
npm start
# -> Backend starts on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd ../frontend
cp .env.example .env

# Install dependencies
npm install

# Start Vite dev server
npm run dev
# -> Frontend starts on http://localhost:5173
```

---

## 🔑 Demo Credentials

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Demo Leader** | `aarav@hackmate.dev` | `Student@123` | Leader of team **NeuralCoders** (has React, Node.js, MongoDB; **missing Python & Machine Learning**) |
| **Demo Candidate** | `rohan@hackmate.dev` | `Student@123` | ML & Python expert at IIIT Hyderabad (**ideal candidate to fill gaps**) |
| **Admin** | `admin@hackmate.dev` | `Admin@123` | Platform Administrator with full CRUD & analytics oversight |

> *Tip: The Landing Page features a **Quick Demo Sign-In** bar allowing 1-click authentication into any of these accounts!*

---

## 🎬 Complete Demo Flow Walkthrough

1. **Sign In as Team Leader**:
   - Log in with `aarav@hackmate.dev` / `Student@123`.
2. **Inspect Dashboard**:
   - View active team **NeuralCoders** registered for **Smart India AI Hackathon 2026**.
3. **Execute Skill-Gap Analysis**:
   - Navigate to `/skill-gap` or click "Skill-Gap" on the team card.
   - The animated ring displays **60% coverage**.
   - **Covered Skills**: React, Node.js, MongoDB.
   - **Missing Skills**: **Python, Machine Learning**.
4. **Discover Ideal Teammates**:
   - Click the red **"Find Teammates with Missing Skills →"** button.
   - The Matching Engine recommends **Rohan Mehta** as the top candidate with a **80%+ match**.
   - Notice the green badge: *"✓ Fills 2 of 2 missing skills (Python, Machine Learning)"*.
5. **Dispatch Invitation**:
   - Click **"Send Invitation ✉️"** to Rohan Mehta.
   - Notification toast confirms: *"Invitation sent to Rohan Mehta!"*.
6. **Accept Invitation as Candidate**:
   - Log out, then log in as `rohan@hackmate.dev` / `Student@123`.
   - Notification bell flashes with pending badge count.
   - Under Team Invitations, click **"Accept & Join Team"**.
7. **Verify Real-Time Resolution**:
   - Navigate back to `/skill-gap?teamId=...` for NeuralCoders.
   - Team Coverage jumps to **100%**!
   - Missing skills count drops to **0**!

---

## ☁️ Production Deployment

### Backend on Render
1. Create a **Web Service** pointing to the `backend/` directory.
2. Build Command: `npm install`
3. Start Command: `node server.js`
4. Set Environment Variables:
   - `PORT`: `5000` (or leave default for Render)
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Random 64-character secret
   - `CLIENT_URL`: Your Vercel frontend URL (e.g., `https://hackmate.vercel.app`)
   - `NODE_ENV`: `production`

### Frontend on Vercel
1. Create a **New Project** pointing to the `frontend/` directory.
2. Framework Preset: **Vite**
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Set Environment Variable:
   - `VITE_API_BASE_URL`: Your Render backend URL (e.g. `https://hackmate-api.onrender.com/api`)
6. Routing is automatically handled by the included [`vercel.json`](file:///home/shiva/.gemini/antigravity/scratch/hackmate/frontend/vercel.json).

---

## 🛡️ License
MIT License. Built for collegiate innovation.
