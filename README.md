# 🎬 Inception Labs — AI-Powered Pre-Production Studio

An AI-powered cinematic pre-production platform that transforms story ideas into complete production-ready packages — screenplays, shot designs, storyboards, sound plans, budgets, and more.

![Landing Page](public/hero-bg.png)

---

## ✨ Features

| Module | Description |
|---|---|
| **Story Studio** | AI-generated screenplays from story prompts with real-time editing, tone adjustments, and version history |
| **Shot Designer** | Interactive canvas-based shot design tool with camera angles, movements, and lens specifications |
| **Storyboard** | AI-generated visual storyboard panels using Gemini image generation with per-panel regeneration |
| **Sound Plan** | Music, foley, and sound mix notes auto-generated from your screenplay |
| **Budget Manager** | Category-based production budget tracker with estimated vs actual costs |
| **Call Sheet** | Crew and cast contact management with role assignments |
| **Contacts** | Project contact directory for team collaboration |

---

## 🛠️ Tech Stack

### Frontend
- **React 19** with Vite 7
- **Zustand** for state management
- **React Router v7** for navigation
- **Lucide React** for icons
- **Tailwind CSS v4** + custom CSS design system

### Backend
- **FastAPI** (Python)
- **MongoDB** with PyMongo
- **Google Gemini API** — LLM for screenplay/shot generation + Imagen for storyboard images
- **JWT Authentication** with access/refresh tokens
- **Pydantic v2** for data validation

---

## 📁 Project Structure

```
Inception-Labs/
├── src/                    # React frontend
│   ├── pages/              # Page components
│   │   ├── Landing.jsx         # Auth landing page
│   │   ├── Projects.jsx        # Project dashboard
│   │   ├── StoryStudio.jsx     # AI screenplay generator
│   │   ├── ShotDesigner.jsx    # Visual shot design canvas
│   │   ├── Storyboard.jsx      # AI image storyboard
│   │   ├── SoundPlan.jsx       # Sound design planner
│   │   ├── Budget.jsx          # Budget management
│   │   ├── CallSheet.jsx       # Call sheet manager
│   │   └── Contacts.jsx        # Contact directory
│   ├── components/         # Reusable UI components
│   ├── store/              # Zustand state stores
│   ├── api.js              # API client
│   └── index.css           # Design system & styles
├── backend/                # FastAPI backend
│   ├── main.py             # App entry point
│   ├── config.py           # Settings & env vars
│   ├── routers/            # API route handlers
│   ├── models/             # Pydantic schemas
│   ├── services/           # Business logic & DB
│   │   ├── llm_service.py      # Gemini AI integration
│   │   └── db_service.py       # MongoDB CRUD
│   ├── middleware/         # Auth middleware
│   └── requirements.txt    # Python dependencies
├── public/                 # Static assets
├── package.json            # Node dependencies
└── vite.config.js          # Vite configuration
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18
- **Python** ≥ 3.10
- **MongoDB** (local or Atlas)
- **Google Gemini API Key**

### 1. Clone the Repository

```bash
git clone https://github.com/ramanjanmanchikatla/Inception-Labs.git
cd Inception-Labs
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file in `/backend`:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net
MONGODB_DB_NAME=inception_labs
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET_KEY=your_jwt_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
REFRESH_TOKEN_EXPIRE_DAYS=7
```

Start the backend:

```bash
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
# From project root
npm install
npm run dev
```

The app will be available at **http://localhost:5173**

---

## 🔑 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/signup` | Create account |
| `POST` | `/auth/login` | Sign in |
| `GET` | `/projects` | List projects |
| `POST` | `/projects` | Create project |
| `PATCH` | `/projects/:id` | Update project |
| `POST` | `/generate` | Generate screenplay + shots |
| `POST` | `/generate/storyboard` | Generate storyboard panels with AI images |
| `POST` | `/generate/storyboard-image` | Regenerate single panel image |
| `POST` | `/generate/edit-script` | AI script editing |
| `GET/POST` | `/budget/:projectId` | Budget CRUD |
| `GET/POST` | `/callsheet/:projectId` | Call sheet CRUD |
| `GET/POST` | `/contacts/:projectId` | Contacts CRUD |
| `GET/POST` | `/shot-design/:projectId` | Shot design CRUD |

---

## 🤖 AI Integration

The platform uses **Google Gemini** for:

- **Screenplay Generation** — `gemini-1.5-flash` generates structured screenplays from story prompts
- **Shot Breakdown** — AI analyzes scenes to suggest camera angles, movements, and shot types
- **Storyboard Images** — `gemini-2.5-flash-image-preview-05-20` generates cinematic visual panels from shot descriptions
- **Script Editing** — AI-powered rewriting with tone adjustments (darker, lighter, more dialogue, etc.)
- **Sound Design** — Auto-generated music cues, foley notes, and mix references

---

## 👥 Team

Built by **Inception Labs** team for GenAI Forge 2025 Hackathon.

---

## 📄 License

This project is for educational and hackathon purposes.
