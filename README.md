# Smart Job Recommendation & Skill Gap Analyzer

A full-stack, Machine Learning-based web application designed to help job seekers discover suitable career opportunities based on their technical skills, education, experience, and uploaded PDF resumes.

Built using **Scikit-learn (TF-IDF & Cosine Similarity)**, **Flask REST APIs**, **MySQL / SQLAlchemy**, and **React (Vite + Tailwind CSS)**.

---

## 🌟 Key Features

1. **User Authentication & RBAC**:
   - JWT-based authentication with secure password hashing (`werkzeug.security`).
   - Role-Based Access Control supporting **Job Seeker** and **Administrator** roles.
2. **AI Resume NLP Parser**:
   - Extracts technical skills, education, degree, university, certifications, and years of experience directly from uploaded PDF resumes using **PyMuPDF (`fitz`)** and NLP regex matching.
   - Interactive preview allowing candidates to edit and save details to their profile.
3. **Machine Learning Recommendation Engine**:
   - Content-Based Filtering using Scikit-learn's `TfidfVectorizer` (unigrams and bigrams).
   - High-dimensional cosine similarity ranking between candidate profile vectors and job corpus.
   - Generates realistic, normalized match scores (0–100%).
4. **Interactive Skill Gap Analyzer**:
   - Compares candidate skills with target job requirements.
   - Evaluates: $\text{Skill Match } \% = \left(\frac{\text{Matched Required Skills}}{\text{Total Required Skills}}\right) \times 100$.
   - Visual breakdown of matched vs. missing skills with interactive progress bars.
5. **Personalized Learning Roadmap**:
   - Dynamically prescribes study topics and verified free learning resource links (official documentation, freeCodeCamp, MDN, Kaggle) for identified missing skills.
6. **Career Path Recommendation**:
   - Evaluates cumulative candidate skillset foundation to recommend achievable career roles (e.g. Data Scientist, Machine Learning Engineer, Full Stack Developer, DevOps Engineer).
7. **Side-by-Side Job Comparison**:
   - Matrix comparison between two jobs (requirements, match scores, overlapping skills).
8. **Administrator Control Plane**:
   - Admin telemetry dashboard with Recharts visualizations.
   - Complete CRUD management for job postings and user accounts.
   - Kaggle CSV dataset ingestion with automatic model retraining.
   - Live academic evaluation metrics (Precision@5, Recall@5, NDCG@5, Skill Extraction F1-Score).

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts, React Hot Toast
- **Backend**: Python 3.13, Flask 3.1, Flask-JWT-Extended, Flask-CORS, SQLAlchemy ORM, PyMySQL
- **Machine Learning & NLP**: Scikit-learn, Pandas, NumPy, Joblib, PyMuPDF (fitz), pdfplumber
- **Database**: MySQL 8.0 with automatic failover to local SQLite (`smart_jobs.db`)

---

## 📁 Project Directory Structure

```text
smart-job-recommendation/
├── backend/
│   ├── app/
│   │   ├── models/          # SQLAlchemy Database Models (User, Job, SkillGap, etc.)
│   │   ├── routes/          # REST API Blueprints (Auth, Profile, Jobs, Recs, Admin)
│   │   ├── services/        # Resume Parser & Authentication Services
│   │   └── utils/
│   ├── ml/
│   │   ├── data_preprocessing.py   # Dataset cleaning, text normalization & skill extraction
│   │   ├── train_model.py          # TF-IDF model training & benchmark evaluation
│   │   ├── recommendation_engine.py# Content-Based Cosine Similarity recommendation engine
│   │   ├── skill_gap_analyzer.py   # Skill gap analysis & curated learning roadmap
│   │   └── saved_models/           # Serialized job_rec_model.pkl
│   ├── uploads/             # Uploaded PDF resumes
│   ├── config.py            # Flask configuration & intelligent database failover
│   ├── requirements.txt     # Python dependencies
│   ├── run.py               # Backend entry point
│   ├── schema.sql           # MySQL database DDL schema
│   └── seed_data.py         # Seed script with test candidates & jobs
├── dataset/
│   ├── jobs.csv             # Cleaned job postings dataset
│   └── import_csv.py        # Kaggle dataset importer script
├── docs/
│   ├── project_overview.md  # Architectural overview & viva questions
│   ├── ml_explanation.md    # Mathematical formulas & ML benchmark metrics
│   └── api_documentation.md # Complete REST API reference
├── frontend/
│   ├── src/
│   │   ├── components/      # UI components
│   │   ├── context/         # AuthContext state management
│   │   ├── layouts/         # DashboardLayout & AdminLayout
│   │   ├── pages/           # 19 User and Admin view pages
│   │   ├── services/        # Axios API client
│   │   └── App.jsx          # Route hierarchy
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── tests/
│   └── test_all_modules.py  # Automated unit and integration test suite
├── .env.example
├── .env
└── README.md
```

---

## 🚀 Quick Setup & Execution Guide

### 1. Prerequisites
- **Python**: 3.10+ installed
- **Node.js**: v18+ and `npm` installed
- **MySQL**: (Optional) MySQL 8.0 server. If not installed or offline, the application will automatically run seamlessly using local SQLite without crashing.

---

### 2. Backend Setup
1. Open a terminal and navigate to the project root:
   ```bash
   cd "f:\MMIT Project"
   ```
2. Install Python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Initialize the database and seed initial test accounts & ML recommendations:
   ```bash
   python backend/seed_data.py
   ```
4. Start the Flask backend server:
   ```bash
   python backend/run.py
   ```
   *The backend will be running at: `http://127.0.0.1:5000`*

---

### 3. Frontend Setup
1. In a new terminal, navigate to the frontend directory:
   ```bash
   cd "f:\MMIT Project\frontend"
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend web app will open at: `http://localhost:5173`*

---

## 🔑 Test Credentials

Use these pre-configured credentials to test all features:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Candidate / Job Seeker** | `candidate@smartjobs.com` | `user123` | Upload Resume, View Recommendations, Analyze Skill Gaps, Roadmap |
| **System Administrator** | `admin@smartjobs.com` | `admin123` | Manage Users, CRUD Job Postings, Ingest Datasets, ML Metrics |

*New candidates can also register directly on the Register page.*

---

## 🧪 Running Automated Tests

Run the complete test suite verifying database models, authentication, recommendation scoring, NLP extraction, and API routes:

```bash
python tests/test_all_modules.py
```

Expected output:
```text
Ran 7 tests in 2.3s -> OK
```

---

## 📊 Academic Evaluation Benchmarks

| Metric | Result | Benchmark Description |
| :--- | :--- | :--- |
| **Corpus Size** | 25 Jobs | Multi-domain postings across AI, Data Science, Web, Cloud |
| **TF-IDF Vocabulary** | 1,335 tokens | Unigram and bigram feature representations |
| **Skill Extraction F1** | **90.91%** | Evaluated on manually verified test resume texts |
| **Recommendation Precision@5** | **60.0%** | Density of target domain roles in Top 5 recommendations |
| **Recommendation Recall@5** | **95.0%** | Coverage of all relevant domain roles within Top 5 |
| **NDCG@5 Ranking Quality** | **0.9413** | Normalized Discounted Cumulative Gain |

---

## 🎓 Viva Preparation Questions

1. **How does TF-IDF Cosine Similarity work for job recommendations?**
   - The user profile (skills, degree, experience) is converted into a weighted document and transformed into a numerical vector using a trained TF-IDF vectorizer. The cosine angle between this vector and each job vector in the corpus is computed, producing an objective content similarity score.
2. **How is the Skill Gap calculated?**
   - $\text{Skill Match } \% = \left(\frac{\text{Matched Required Skills}}{\text{Total Required Skills}}\right) \times 100$. Unmatched required skills are flagged as missing competencies and fed into the automated learning roadmap generator.
3. **What happens if a custom Kaggle dataset is imported?**
   - The admin can upload any CSV dataset via the Admin Console. The system cleans the records, standardizes skill names, inserts jobs into the database, and automatically triggers Scikit-learn to retrain and serialize a new TF-IDF vectorizer.
