# Thinkora — AI Study Assistant for Nigerian University Students

Thinkora is a full-stack AI-powered study assistant that helps Nigerian university students understand their course notes, practice with intelligent quizzes, and track their learning progress over time.

---

## Live Demo

- **Frontend:** https://study-assistant-mvp.vercel.app
- **Backend API:** `https://your-render-backend-url.onrender.com` *(not public)*

---

## Features

### Core
- Paste any note or topic → get a deep, Nigerian-contextualized AI explanation
- AI-generated practice questions (MCQ) that test understanding, not memorization
- Quiz submission with instant scoring and answer feedback
- Study Library — view and revisit all past explanations

### Personalization
- Profile setup: university, department, city, academic level, study goal, exam focus
- Language/cultural style: English, Pidgin, Hausa, Yoruba, or Igbo references
- AI uses profile context to tailor every explanation
- Topic stats tracking — weak and strong topic detection

### Progress & Retention
- Daily study streak tracking
- Progress dashboard: notes studied, average quiz score, topic breakdown
- Weak topic alerts on home screen — nudges you to revisit what you struggle with

### Account
- JWT authentication with token refresh and blacklisting
- Profile picture upload via Cloudinary
- Change password via Settings screen
- System/Light/Dark theme with device preference detection

### Admin
- Secure admin bootstrap endpoint (no shell access required on Render)
- Custom admin analytics dashboard: total users, active today/weekly, new signups, top topics, quiz stats
- Staff-only access, visible only to promoted accounts

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, lucide-react |
| Backend | Django 6, Django REST Framework |
| Auth | JWT (SimpleJWT) with token blacklisting |
| AI | Groq API (`llama-3.1-8b-instant`) |
| Database | PostgreSQL (Supabase) |
| Media | Cloudinary (unsigned upload) |
| Hosting | Vercel (frontend), Render (backend) |

---

## Local Development

### Prerequisites
- Python 3.12+
- Node.js 18+
- Termux (Android) or any Linux terminal

### Backend

```
cd backend
pip install -r requirements.txt --break-system-packages
```

Create `backend/.env`:
```
SECRET_KEY=your-secret-key
DEBUG=True
GROQ_API_KEY=your-groq-key
DATABASE_URL=your-supabase-or-sqlite-url
ADMIN_BOOTSTRAP_KEY=your-bootstrap-key
```

```
python manage.py migrate
python manage.py runserver
```

### Frontend

```
cd frontend
npm install
```

Create `frontend/.env.local`:
```
VITE_API_URL=http://127.0.0.1:8000/api
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

```
npm run dev
```

---

## Environment Variables

### Render (Backend)
| Variable | Description |
|---|---|
| `SECRET_KEY` | Django secret key |
| `DEBUG` | Set to `False` |
| `DATABASE_URL` | Supabase PostgreSQL pooler URL |
| `GROQ_API_KEY` | Groq API key |
| `ALLOWED_HOSTS` | `.onrender.com` |
| `CORS_ALLOWED_ORIGINS` | Your Vercel frontend URL |
| `ADMIN_BOOTSTRAP_KEY` | Secret key to promote first admin |

### Vercel (Frontend)
| Variable | Description |
|---|---|
| `VITE_API_URL` | Render backend URL + `/api` |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Unsigned upload preset name |

---

## Promote Admin Account

After deployment, run once to make your account an admin:

```
curl -X POST https://your-render-backend-url.onrender.com/api/admin/bootstrap/ \
  -H "X-Admin-Key: YOUR_BOOTSTRAP_KEY" \
  -H "Content-Type: application/json" \
  -d '{"username":"your_username"}'
```

Then log in → Profile → Admin Analytics.

---

## Project Structure

```
study-assistant-mvp/
├── backend/
│   ├── api/
│   │   ├── models.py          # UserProfile, StudyNote
│   │   ├── views.py           # Auth, profile, study endpoints
│   │   ├── admin_views.py     # Bootstrap + analytics endpoints
│   │   ├── ai_engine.py       # Groq integration
│   │   ├── serializers.py
│   │   └── urls.py
│   ├── core/
│   │   └── settings.py
│   ├── requirements.txt
│   └── build.sh               # Render build script
└── frontend/
    └── src/
        ├── components/
        │   ├── screens/       # One file per screen
        │   ├── Avatar.jsx
        │   ├── BottomNav.jsx
        │   ├── Layout.jsx
        │   ├── Loader.jsx
        │   └── Navbar.jsx
        ├── App.jsx
        ├── ThemeContext.jsx
        ├── theme.js
        ├── api.js
        └── constants.js
```

---

## Versions

| Version | Description |
|---|---|
| v1.0 | Initial deploy: auth, AI explain/quiz, profile, streak, dashboard |
| v1.1 | Dark mode theme system (System/Light/Dark), dropdown contrast, logo fix |
| v1.2 | Custom admin analytics panel with secure bootstrap |
| v1.3 | Username/email display, Settings + Change Password, Cloudinary avatar upload |

---

## Author

Muhammad — Computer Science, Gombe State University  
Built with Django, React, and Groq AI
