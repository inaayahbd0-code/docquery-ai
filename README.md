# DocQuery AI
**Live demo:** https://docquery-ai-blond.vercel.app

An intelligent, retrieval-driven document intelligence platform that transforms unstructured PDFs into contextual, searchable knowledge.

![Login](screenshots/Screenshot%20%28905%29.png)
![Dashboard](screenshots/Screenshot%20%28902%29.png)
![Chat](screenshots/Screenshot%20%28904%29.png)

> Demo project. Document text is sent to Google's Gemini API, do not upload sensitive files.

## Features
- Sign up and log in with JWT authentication and bcrypt password hashing
- Per-user access checks on documents and chat history
- PDF upload with type, size (10 MB) and readable-text checks
- AI summary and question answering using retrieval-augmented generation (RAG)
- Chat history, filename search and document deletion

## Tech stack
| Layer | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Axios |
| Backend | FastAPI, SQLAlchemy (async) |
| Database | SQLite locally, configurable through `DATABASE_URL` |
| AI | Gemini for text and embeddings, LangChain text splitter |

## How it works
```mermaid
flowchart LR
    U[User] --> R[React app]
    R --> A[FastAPI]
    A --> P[Extract PDF text]
    P --> G[Gemini summary and embeddings]
    G --> D[(Database)]
    A --> Q[Find the closest chunks]
    D --> Q
    Q --> L[Gemini answer]
    L --> R
```

## Run locally
You need Python (tested with 3.13), Node.js 20.19+ or 22.12+, and a Gemini API key.

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        
pip install -r requirements.txt
```

Create `backend/.env`:
```
GOOGLE_API_KEY=your_key
SECRET_KEY=a_long_random_string
```

```bash
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend/REACT/AISecure_UIDesign
npm ci
npm run dev
```
Open http://localhost:5173.

## Settings
| Variable | Used by | Default |
|---|---|---|
| `GOOGLE_API_KEY` | Backend | required |
| `SECRET_KEY` | Backend | required |
| `DATABASE_URL` | Backend | local SQLite file |
| `FRONTEND_ORIGINS` | Backend | `http://localhost:5173` |
| `GEMINI_MODEL` | Backend | `gemini-flash-lite-latest` |
| `VITE_API_BASE_URL` | Frontend | `http://127.0.0.1:8000` |

## Tests
```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest tests
```
The tests use a temporary database and fake AI calls.

## Limitations
- Scanned (image-only) PDFs are not supported
- Uploads are processed during the request, so large files take longer
