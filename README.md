<div align="center">
  <img src="https://res.cloudinary.com/dys8am55x/image/upload/v1768131222/logo_rk0anr.png" alt="Thinkora" width="220" />
  <h1>Thinkora — AI Study Assistant</h1>
  <p>Understand better. Practice smarter. Track your progress.</p>
  <p><strong>Built for Nigerian students</strong></p>
  <p><a href="https://study-assistant-mvp.vercel.app/">Live demo</a> · <a href="#screenshots">Screenshots</a> · <a href="#local-development">Getting started</a></p>
</div>

## Overview

Thinkora is a full-stack educational web application that transforms study notes and topics into AI-generated explanations and interactive practice questions. It combines personalized learning, assessment and study history in a mobile-first interface designed for Nigerian students.

Version 2 introduces a custom authentication model, modular React architecture, server-side quiz assessment and improved learning analytics. The screenshots below were captured from the local v2 application; the live deployment may still run an earlier version.

## Screenshots

### Getting started

| Landing | Login | Registration |
|:---:|:---:|:---:|
| <img src="screenshots/landing.jpg" width="230" alt="Landing page" /> | <img src="screenshots/login.jpg" width="230" alt="Login" /> | <img src="screenshots/register.jpg" width="230" alt="Registration" /> |

### Learning workflow

| Home | Study input | AI explanation |
|:---:|:---:|:---:|
| <img src="screenshots/home.jpg" width="230" alt="Home" /> | <img src="screenshots/study.jpg" width="230" alt="Study input" /> | <img src="screenshots/explanation.jpg" width="230" alt="AI explanation" /> |

| Practice questions | Quiz review | Study library |
|:---:|:---:|:---:|
| <img src="screenshots/quiz.jpg" width="230" alt="Practice questions" /> | <img src="screenshots/quiz-review.jpg" width="230" alt="Quiz review" /> | <img src="screenshots/library.jpg" width="230" alt="Study library" /> |

### Progress and account management

| Progress dashboard | Topic performance | Study streak |
|:---:|:---:|:---:|
| <img src="screenshots/progress.jpg" width="230" alt="Progress dashboard" /> | <img src="screenshots/topic-performance.jpg" width="230" alt="Topic performance" /> | <img src="screenshots/study-streak.jpg" width="230" alt="Study streak" /> |

| Profile | Settings | Admin analytics |
|:---:|:---:|:---:|
| <img src="screenshots/profile.jpg" width="230" alt="Profile and appearance" /> | <img src="screenshots/settings.jpg" width="230" alt="Account settings" /> | <img src="screenshots/admin.jpg" width="230" alt="Admin analytics" /> |

Additional captures: [academic preferences](screenshots/preferences.jpg), [password change](screenshots/password.jpg), [quiz submission](screenshots/quiz-submit.jpg), [completed explanation](screenshots/explanation-review.jpg), [AI service error handling](screenshots/ai-error.jpg).

## Features

- **AI learning:** explanations tailored to academic context, Markdown rendering, up to 10,000 characters per note, and generated multiple-choice questions.
- **Assessment:** server-side scoring, saved quiz results, answer review and completion tracking.
- **Study library:** search, revisit and delete saved studies or clear history.
- **Progress:** daily streaks, study counts, quiz accuracy, topic frequency and performance-based revision recommendations.
- **Personalization:** academic level, institution, department, study goals, exam focus and language preferences.
- **Accounts:** username or email login, optional phone registration, profile pictures, personal information and password changes. Phone login requires a verified number; verification workflows are pending.
- **Interface:** system, light and dark themes, mobile navigation, accessible form controls and loading/error states.
- **Administration:** restricted analytics for users, activity, signups, study notes and quiz scores.
- **SEO:** page metadata, Open Graph, canonical URL, robots.txt, sitemap and JSON-LD.

AI-generated educational content may contain errors; verify important facts against course materials.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, Axios, Lucide React, React Markdown |
| Backend | Django 6, Django REST Framework |
| Authentication | Simple JWT, custom user model |
| AI | Groq API, configurable model (default `openai/gpt-oss-20b`) |
| Database | SQLite locally; PostgreSQL / Supabase for production |
| Media | Cloudinary |
| Hosting | Vercel frontend, Render backend (existing deployment setup) |

## Architecture

```mermaid
flowchart LR
    A[React interface] --> B[Contexts and hooks]
    B --> C[Axios API client]
    C --> D[Django REST API]
    D --> E[(SQLite or PostgreSQL)]
    D --> F[Groq AI]
    A --> G[Cloudinary avatar uploads]
```

The backend owns authentication, authorization, study persistence and quiz scoring. React contexts manage authentication and themes, while custom hooks organize study, profile, history and administration operations.

## Project structure

```text
study-assistant/
├── README.md
├── screenshots/
├── backend/
│   ├── api/
│   │   ├── authentication.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── admin_views.py
│   │   ├── ai_engine.py
│   │   ├── urls.py
│   │   ├── tests.py
│   │   └── migrations/
│   ├── core/
│   ├── manage.py
│   ├── requirements.txt
│   └── build.sh
└── frontend/
    ├── public/
    │   ├── robots.txt
    │   └── sitemap.xml
    ├── src/
    │   ├── components/
    │   │   └── screens/
    │   ├── hooks/
    │   │   ├── useAdmin.js
    │   │   ├── useHistory.js
    │   │   ├── useProfile.js
    │   │   └── useStudy.js
    │   ├── AuthContext.jsx
    │   ├── ThemeContext.jsx
    │   ├── App.jsx
    │   ├── api.js
    │   ├── constants.js
    │   ├── theme.js
    │   └── index.css
    ├── package.json
    └── vite.config.js
```

## Local development

Requirements: Python 3.12+, Node.js 20.19+ or 22.12+ (supported LTS recommended), npm, Git and a Groq API key for AI generation.

```bash
git clone https://github.com/majibrin/study-assistant.git
cd study-assistant
cd backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

On Termux with SQLite, if the PostgreSQL driver cannot build, install the remaining requirements instead:

```bash
grep -v '^psycopg2-binary==' requirements.txt | python -m pip install -r /dev/stdin
```

Create `backend/.env` (from the backend directory):

```dotenv
SECRET_KEY=replace-with-a-random-secret
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=openai/gpt-oss-20b
SECURE_SSL_REDIRECT=False
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
cp .env.example .env
```

Configure `frontend/.env`:

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

```bash
npm run dev
```

Open `http://localhost:5173`. Cloudinary configuration is required for avatar uploads, not for basic studying.

## API reference

All paths below are relative to `/api/`. Protected endpoints require `Authorization: Bearer <access_token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/register/` | Create student account |
| POST | `/login/` | Authenticate with identifier and password |
| POST | `/token/refresh/` | Refresh access token |
| POST | `/logout/` | Revoke refresh token |
| POST | `/change-password/` | Change password |
| GET, PATCH | `/account/` | Read/update personal information |
| GET | `/stats/` | Profile and learning statistics |
| PATCH | `/profile/update/` | Update academic preferences/avatar |
| POST | `/explain/` | Generate explanation and quiz |
| POST | `/quiz/submit/` | Submit answers for scoring |
| GET | `/saved/` | List saved studies |
| GET | `/saved/<id>/` | Retrieve a saved study |
| DELETE | `/saved/<id>/delete/` | Delete a saved study |
| DELETE | `/clear/` | Clear study history |
| GET | `/admin/analytics/` | Restricted platform analytics |

## Security and deployment

The application implements JWT refresh rotation and blacklisting, password validation, request throttling, study ownership checks and role-based administration. The previous admin bootstrap endpoint is removed; use Django's `createsuperuser` through an authorized management environment.

For production, configure a strong `SECRET_KEY`, `DEBUG=False`, PostgreSQL `DATABASE_URL`, `GROQ_API_KEY`, exact `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` and HTTPS settings. Configure the Vercel frontend with the production API URL and Cloudinary variables. Never expose backend secrets through `VITE_` variables. Restrict unsigned Cloudinary uploads by format, size and preset configuration.

**Migration warning:** v2 replaces the initial migration history and introduces a custom user model. Do not apply the new migration history directly to an existing v1 production database. Back up data and prepare and test a migration strategy first.

## Testing and quality checks

Backend (from `backend/`):

```bash
python manage.py check
python manage.py test
```

Frontend (from `frontend/`):

```bash
npm audit
npm run lint
npm run build
```

The local v2 screenshots demonstrate the learning workflow and account screens. The frontend audit reported zero known vulnerabilities after dependency updates on 10 December 2026. This is a point-in-time result, not a security guarantee. Full automated test results, production migration and build validation remain to be confirmed.

## Roadmap

- Email and phone verification, password recovery and optional MFA.
- Progressive Web App support.
- Further automated integration and accessibility testing.
- Improved public landing-page indexing and social sharing artwork.
- Production migration and deployment validation.

## Version history

| Version | Highlights |
|---|---|
| 1.0 | Initial AI study, authentication and progress tracking |
| 1.1 | System, light and dark themes |
| 1.2 | Admin analytics |
| 1.3 | Account settings and avatar uploads |
| 2.0 | Custom authentication, modular frontend, improved assessment, analytics and SEO |

## Author

**Muhammad Abdullahi Jibrin** — Computer Science, Gombe State University.

[GitHub — majibrin](https://github.com/majibrin)
