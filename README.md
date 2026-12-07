# 🎓 EduVision AI

### Your AI-Powered Personalized Learning Platform

EduVision AI is an intelligent learning platform that transforms PDF study materials into structured lessons, AI-generated video lectures, and interactive learning experiences.

Powered by **Google Gemini, Retrieval-Augmented Generation (RAG), Fish Audio, and Remotion**, EduVision AI helps students understand complex academic topics through personalized explanations and visual learning.

---

## ✨ Key Features

### 📄 1. Intelligent PDF Processing
- Upload academic PDF documents.
- Extract document text and analyze its structure.
- Identify chapters, topics, and learning content.
- Convert study materials into structured lessons.
- Support for further improvements in scanned and complex PDF processing.

### 🧠 2. AI-Powered Lesson Generation
- Generate topic-specific lessons using Google Gemini.
- Create beginner-friendly explanations of complex concepts.
- Generate structured teacher scripts.
- Produce internal storyboards for visual lesson generation.
- Keep explanations grounded in the uploaded study material.

### 🔍 3. Retrieval-Augmented Generation (RAG)
EduVision AI implements a RAG pipeline to make document-based question answering more relevant and reliable.

**How it works:**
1. Extract text from uploaded PDFs.
2. Split document content into smaller chunks.
3. Generate vector embeddings using Gemini.
4. Store embeddings in MongoDB Atlas.
5. Retrieve relevant chunks using vector search.
6. Generate contextual answers using Gemini.

Students can ask questions about their uploaded study materials and receive answers based on relevant document content.

### 🎬 4. AI Video Lecture Generation
Transform structured lessons into narrated educational videos.

- Gemini generates lesson scripts and storyboards.
- Fish Audio generates natural-sounding narration.
- Remotion renders animated educational visuals from storyboard scenes.
- FFmpeg combines video and narration into the final MP4.

**Architecture principle:** Gemini handles educational understanding and content generation, while Remotion focuses on rendering the storyboard into video.

### 💬 5. Interactive AI Learning
- Ask questions about uploaded study materials.
- Receive contextual AI-generated explanations.
- Explore difficult concepts through conversational learning.

### 🎨 6. Modern Learning Dashboard
- Cinematic dark-themed interface.
- Electric-lime visual accents.
- Organized project and lesson workspace.
- Dedicated video learning experience.
- Responsive user interface.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | MongoDB Atlas |
| AI & LLM | Google Gemini |
| Embeddings | Gemini Embedding |
| Retrieval | MongoDB Atlas Vector Search |
| PDF Processing | PyMuPDF |
| AI Voice | Fish Audio |
| Video Rendering | Remotion, React, TypeScript |
| Video Processing | FFmpeg |
| Package Management | npm, pip |

---

## 🏗️ System Architecture

```text
                  STUDENT
                     |
                     v
             React + Vite Frontend
                     |
                     v
               FastAPI Backend
                     |
          +----------+-----------+
          |          |           |
          v          v           v
       PDF       Google       MongoDB
    Processing   Gemini        Atlas
          |          |           |
          |          |       Vector Search
          |          |           |
          +----------+-----------+
                     |
              Structured Lessons
                     |
                 Storyboard
                     |
              +------+------+
              |             |
              v             v
          Fish Audio     Remotion
          Narration      Renderer
              |             |
              +------+------+
                     |
                    FFmpeg
                     |
                     v
              Final MP4 Video
                     |
                     v
              Student Learning
```

---

## 📁 Project Structure

```text
EduVision-AI/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health.py
│   │   │   └── projects.py
│   │   │
│   │   ├── core/
│   │   │   └── config.py
│   │   │
│   │   ├── db/
│   │   │   └── mongo.py
│   │   │
│   │   ├── services/
│   │   │   ├── gemini_service.py
│   │   │   ├── pdf_service.py
│   │   │   ├── embedding_service.py
│   │   │   ├── rag_service.py
│   │   │   ├── fish_audio_service.py
│   │   │   └── video_service.py
│   │   │
│   │   └── main.py
│   │
│   └── tests/
│
├── frontend/
│   └── src/
│       ├── App.jsx
│       ├── services/
│       │   └── api.js
│       └── styles.css
│
├── remotion-renderer/
│   └── src/
│       ├── Composition.tsx
│       ├── StoryboardComposition.tsx
│       ├── Root.tsx
│       └── index.ts
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

Install the following before running the project:

- Python 3.11+
- Node.js 22+
- npm
- MongoDB Atlas account
- Google Gemini API key
- Fish Audio API credentials
- FFmpeg

### 1. Clone the Repository

```bash
git clone https://github.com/AyanangshuGoswami/EduVision-AI.git

cd EduVision-AI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory.

Configure your environment variables:

```env
APP_NAME=EduVision AI API
ENVIRONMENT=development

FRONTEND_ORIGINS=http://localhost:5173

MONGODB_URI=your_mongodb_atlas_connection_string
MONGODB_DATABASE=eduvision

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model

EMBEDDING_MODEL=gemini-embedding-001
EMBEDDING_DIMENSIONS=768
RAG_TOP_K=5

UPLOAD_DIR=uploads
MAX_UPLOAD_MB=20
```

Also configure your Fish Audio credentials using the variable names expected by `fish_audio_service.py`.

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend API:

`http://localhost:8000`

API documentation:

`http://localhost:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend:

`http://localhost:5173`

### 4. Remotion Renderer Setup

Open another terminal:

```bash
cd remotion-renderer
```

Install dependencies:

```bash
npm install
```

The backend invokes the Remotion renderer during video generation. You do not need to keep Remotion Studio running for normal backend-driven rendering.

To preview compositions during development:

```bash
npm run dev
```

---

## 🔎 MongoDB Atlas Vector Search

The RAG implementation uses MongoDB Atlas Vector Search.

Create a vector search index on the `document_chunks` collection with the following configuration:

- **Index name:** `embedding_vector_index`
- **Vector field:** `embedding`
- **Dimensions:** `768`
- **Similarity:** `cosine`
- **Filter field:** `project_id`

Ensure the index is ready before testing document-based question answering.

---

## 🚀 Application Workflow

1. Upload a PDF document.
2. EduVision AI extracts and analyzes its content.
3. Gemini identifies learning topics and generates lessons.
4. The RAG pipeline creates embeddings and indexes document chunks.
5. Students explore lessons and ask document-related questions.
6. Gemini generates structured video storyboards.
7. Fish Audio generates narration.
8. Remotion renders animated visuals.
9. FFmpeg combines the visuals and narration into an MP4 lecture.

---

## 🗺️ Development Roadmap

- [x] React and FastAPI application foundation
- [x] MongoDB Atlas integration
- [x] Gemini-powered lesson generation
- [x] PDF text extraction
- [x] RAG pipeline implementation
- [x] Gemini embeddings
- [x] MongoDB Atlas Vector Search integration
- [x] Document-based AI question answering
- [x] Fish Audio narration integration
- [x] Remotion storyboard-based video rendering
- [x] Frontend video playback
- [x] Cinematic Future dashboard redesign
- [ ] Advanced scanned PDF and OCR processing
- [ ] More sophisticated educational video animations
- [ ] Chapter-based quizzes and assessments
- [ ] AI answer evaluation and weak-topic detection
- [ ] Personalized study recommendations
- [ ] Authentication and user-specific learning history
- [ ] Background processing, retries, caching, and monitoring

---

## 🔐 Security

- Keep API keys and database credentials in environment variables.
- Never commit `.env` files.
- Do not expose private API credentials in frontend code.
- Keep generated videos and uploaded documents out of version control.
- Restrict production database access appropriately.

---

## 🎯 Project Vision

EduVision AI aims to make self-learning more interactive, accessible, and personalized.

Instead of simply reading lengthy study materials, students can turn their documents into structured lessons, watch AI-generated video lectures, and ask questions to understand concepts more deeply.

**The goal is to bring document understanding, AI tutoring, retrieval-based learning, and automated educational video generation together in one platform.**

---

## 👨‍💻 Author

**Ayanangshu Goswami**

GitHub: [@AyanangshuGoswami](https://github.com/AyanangshuGoswami)

Project: [EduVision AI](https://github.com/AyanangshuGoswami/EduVision-AI)

---

⭐ If you find this project interesting, consider giving the repository a star!

**EduVision AI — Learn Smarter. Understand Deeper.**
