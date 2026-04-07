# 🚀 HackFinder - Find Your Perfect Hackathon

A stunning full-stack hackathon discovery platform built on an award-winning animated website, with:
- **3D Three.js animated hero** with floating particles, torus knots, and glowing rings
- **GitHub skill analysis** - paste your GitHub username to extract skills from your repos
- **Smart team synergy scoring** - teams with diverse skills score higher
- **Hackathon matching** - recommended hackathons based on your skill profile
- **Full backend + SQLite database** - Express.js REST API

## 🖥️ Quick Start

### Start the Backend API
```bash
cd backend
node server.js
```
Backend runs at: `http://localhost:5000`

### Start the Frontend
```bash
# Back in the root directory
npm run dev
```
Frontend runs at: `http://localhost:5173`

## 📱 Pages

| Page | URL | Features |
|------|-----|---------|
| Hero | `/` | 3D animation, video hero, stats, hackathon cards |
| Hackathons | `/hackathons` | Browse & filter hackathons, skill-matched recommendations |
| People | `/people` | Developer profiles, GitHub analysis panel, skill badges |
| Teams | `/teams` | Team synergy scores, join/leave, create teams |
| GitHub Analysis | `/github-analysis` | Full GitHub skill extraction with charts |
| Dashboard | `/dashboard` | Personal skill profile, synergy ring, recommendations |
| Sign Up | `/signup` | Create account with optional GitHub username |
| Login | `/login` | Sign in to your account |

## 🛠️ Tech Stack

### Frontend
- React 18 + Vite
- Three.js + @react-three/fiber (3D background)
- GSAP (animations from the award-winning original)
- Tailwind CSS
- React Router DOM
- Axios + React Hot Toast

### Backend
- Express.js REST API
- SQLite (better-sqlite3) - zero config database
- JWT authentication
- bcryptjs password hashing
- GitHub public API for repo analysis

## 🎯 How Synergy Works

When developers with **different** tech skills join a team, the synergy score increases.
- A team of all JS devs → Low synergy (40%)
- Mixed: JS + Python + Rust + Go → High synergy (85%+)

The algorithm: `synergy = (unique_skills_count × 8 × 0.6) + (team_size × 8)`

## 🔑 Features

1. **Connect GitHub** → we scan your public repos and extract languages, frameworks, and proficiency scores
2. **Browse Hackathons** → filtered by your skills, themes, location, and prize
3. **Join/Create Teams** → real-time synergy recalculation when members join or leave
4. **Get Recommended** → personalized hackathon suggestions based on your GitHub analysis
