# Project Overview: Smart Job Recommendation & Skill Gap Analyzer

## 1. Executive Summary
The **Smart Job Recommendation & Skill Gap Analyzer** is an end-to-end Machine Learning web application designed to empower job seekers by algorithmically aligning their professional capabilities with real-world job market demand. 

Rather than relying on naive keyword matching or superficial filtering, this system leverages **Natural Language Processing (NLP)**, **TF-IDF Vector Space Modeling**, and **Cosine Similarity Metric** to score the content similarity between user qualifications and job descriptions. Furthermore, the application computes explicit **Skill Gaps** and generates tailored **Learning Roadmaps** equipped with verified, free learning resources.

---

## 2. Key Modules & Functional Architecture

```mermaid
flowchart TD
    subgraph Client Layer [Frontend - React.js + Vite + Tailwind CSS]
        UI[User / Admin Web UI]
        Dash[Interactive Analytics & Recharts]
        Upload[PDF Resume Upload & Preview]
    end

    subgraph Service Layer [Backend - Flask RESTful APIs]
        Auth[JWT Authentication & RBAC]
        JobService[Job Postings Manager]
        RecAPI[Recommendation Controller]
        GapAPI[Skill Gap Analyzer Service]
        RoadmapAPI[Curated Learning Roadmap]
    end

    subgraph ML Engine [Scikit-learn + NLP]
        Preprocessor[Text Normalization & Tokenizer]
        ResumeNLP[PyMuPDF NLP Parser]
        TFIDF[TF-IDF Vectorizer Matrix]
        CosineSim[Cosine Similarity Engine]
        Benchmarking[Precision@K / Recall@K / NDCG]
    end

    subgraph Storage [Database Layer]
        MySQL[(MySQL / MariaDB)]
        SQLite[(SQLite Failover Storage)]
        Artifacts[Serialized Model & Uploaded Resumes]
    end

    UI --> Auth
    UI --> Upload
    Upload --> ResumeNLP
    ResumeNLP --> Preprocessor
    Preprocessor --> TFIDF
    TFIDF --> CosineSim
    CosineSim --> RecAPI
    RecAPI --> Dash
    JobService --> MySQL
    JobService -.-> SQLite
    GapAPI --> RoadmapAPI
```

### Module Breakdown
1. **Authentication & Authorization**:
   - Secure password hashing using PBKDF2/SHA256 via Werkzeug.
   - Stateless JWT tokens (Flask-JWT-Extended) with Role-Based Access Control (`job_seeker` vs `admin`).
2. **Resume Analyzer & Parser**:
   - PDF document extraction utilizing PyMuPDF (`fitz`) and `pdfplumber`.
   - NLP pattern matching for technical competencies, degrees, universities, and experience duration.
   - Interactive client-side preview with direct synchronization to the user's persistent profile.
3. **Machine Learning Recommendation Engine**:
   - Text normalization, alias resolution, and n-gram feature generation.
   - TF-IDF vectorization across job titles, categories, required skills, and descriptions.
   - Cosine similarity ranking outputting normalized match percentages (0–100%).
4. **Skill Gap Analyzer**:
   - Compares candidate's verified skills against job requirements.
   - Evaluates: $\text{Skill Match } \% = \left(\frac{\text{Matched Required Skills}}{\text{Total Required Skills}}\right) \times 100$.
5. **Learning Roadmap Generator**:
   - Maps missing technical skills to official documentation, freeCodeCamp, MDN, and Kaggle tutorials.
6. **Career Path Recommendation**:
   - Evaluates cumulative skillset foundation to suggest achievable career trajectories.
7. **Job Comparison Matrix**:
   - Side-by-side evaluation of requirements, match scores, and missing skills.
8. **Admin Control Plane**:
   - Ingestion of Kaggle CSV job datasets, dynamic TF-IDF model re-training, and user management.

---

## 3. Technology Stack Summary

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts, React Hot Toast |
| **Backend** | Python 3.13, Flask 3.1, Flask-JWT-Extended, Flask-CORS, SQLAlchemy ORM, PyMySQL |
| **Machine Learning** | Scikit-learn (TF-IDF Vectorizer, Cosine Similarity), Pandas, NumPy, Joblib |
| **Resume Processing**| PyMuPDF (fitz), pdfplumber, Regular Expressions NLP |
| **Database** | MySQL (with automatic local SQLite failover for instant zero-dependency execution) |

---

## 4. Academic Viva Preparation Q&A

### Q1: What machine learning technique powers this recommendation system?
**Answer**: The system uses a **Content-Based Filtering** recommendation model powered by **TF-IDF (Term Frequency-Inverse Document Frequency) Vectorization** and **Cosine Similarity**. Job postings and candidate profiles are converted into continuous numerical feature vectors in high-dimensional vector space. The cosine of the angle between the candidate vector and each job vector measures their semantic and technical alignment.

### Q2: Why is TF-IDF preferred over simple keyword matching?
**Answer**: Keyword matching only searches for exact character occurrences, ignoring word importance. TF-IDF balances how frequently a term appears in a document ($TF$) with how rare it is across the entire corpus ($IDF$). This down-weights generic common words ("experience", "work", "responsible") and assigns high weights to specialized technical terms ("PyTorch", "Kubernetes", "PostgreSQL").

### Q3: What does the match score percentage actually represent?
**Answer**: The percentage represents **geometric vector similarity** and skill requirement alignment in vector space, bounded between 0% and 100%. It is not a statistical guarantee of hiring, but an objective measurement of profile-to-job feature convergence.

### Q4: How does the system handle database connectivity if MySQL is down?
**Answer**: The application includes an intelligent database abstraction layer in `backend/config.py`. When configured with a MySQL URI, it performs a 1-second non-blocking TCP socket check. If the local MySQL service is offline, it logs an informative alert and transparently initializes an equivalent local SQLite database (`smart_jobs.db`), maintaining 100% schema and ORM parity without crashing.
