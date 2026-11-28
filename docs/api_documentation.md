# REST API Documentation

Base URL: `http://localhost:5000/api`

All protected endpoints require an `Authorization: Bearer <JWT_ACCESS_TOKEN>` header.

---

## 1. Authentication Endpoints (`/api/auth`)

### `POST /api/auth/register`
Creates a new candidate or administrator account.
- **Request Body**:
  ```json
  {
    "full_name": "Alex Morgan",
    "email": "alex@example.com",
    "password": "securepassword",
    "role": "job_seeker"
  }
  ```
- **Response** `(201 Created)`:
  ```json
  {
    "success": true,
    "message": "Registration successful.",
    "data": {
      "user": { "id": 1, "full_name": "Alex Morgan", "email": "alex@example.com", "role": "job_seeker" },
      "access_token": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
  ```

### `POST /api/auth/login`
Authenticates user and returns JWT token.
- **Request Body**:
  ```json
  {
    "email": "candidate@smartjobs.com",
    "password": "user123"
  }
  ```
- **Response** `(200 OK)`:
  ```json
  {
    "success": true,
    "data": {
      "user": { "id": 2, "full_name": "Alex Morgan", "role": "job_seeker" },
      "access_token": "eyJhbGci..."
    }
  }
  ```

### `GET /api/auth/me` *(Protected)*
Returns currently authenticated user and profile state.

---

## 2. Profile Endpoints (`/api/profile`) *(Protected)*

### `GET /api/profile`
Fetches user's full profile, skills inventory, and completion score.

### `PUT /api/profile`
Updates profile information, degree, experience, location, and technical skills.

### `POST /api/profile/skills`
Adds a single technical or soft skill to the profile inventory.
- **Request Body**:
  ```json
  {
    "skill_name": "Kubernetes",
    "skill_type": "technical"
  }
  ```

### `DELETE /api/profile/skills/<string:skill_name>`
Deletes a skill from profile.

---

## 3. Resume Analyzer Endpoints (`/api/resume`) *(Protected)*

### `POST /api/resume/upload`
Uploads and parses a PDF resume using PyMuPDF and NLP regex extractors.
- **Request Form-Data**: `file: resume.pdf`
- **Response** `(200 OK)`:
  ```json
  {
    "success": true,
    "data": {
      "filename": "resume_2_a4b1c2_resume.pdf",
      "parsed": {
        "skills": ["python", "sql", "machine learning", "docker"],
        "degree": "Bachelor of Science",
        "university": "Stanford University",
        "experience_years": 3.0,
        "certifications": "AWS Certified"
      }
    }
  }
  ```

### `POST /api/resume/apply-to-profile`
Applies verified or edited resume insights directly into the user's persistent profile.

---

## 4. Jobs & Recommendations Endpoints (`/api/jobs`, `/api/recommendations`)

### `GET /api/jobs`
Returns paginated job postings with category, location, and search filters.
- **Query Params**: `page`, `limit`, `category`, `location`, `search`

### `GET /api/recommendations` *(Protected)*
Runs Scikit-learn TF-IDF Vectorizer and Cosine Similarity on user profile.
- **Response** `(200 OK)`:
  ```json
  {
    "success": true,
    "data": {
      "recommendations": [
        {
          "job_id": 1,
          "title": "Senior Machine Learning Engineer",
          "company": "NeuralCraft AI",
          "match_percentage": 82.4,
          "matched_skills": ["python", "machine learning", "sql", "docker"],
          "missing_skills": ["kubernetes", "mlflow", "pytorch"]
        }
      ]
    }
  }
  ```

---

## 5. Skill Gap & Roadmap Endpoints (`/api/skill-gap`, `/api/learning`, `/api/career`)

### `POST /api/skill-gap/analyze` *(Protected)*
Compares candidate skills against target job requirements.
- **Request Body**: `{"job_id": 1}`

### `GET /api/learning/roadmap` *(Protected)*
Returns structured learning roadmap with verified links for missing skills.

### `GET /api/career/recommendations` *(Protected)*
Returns recommended career paths based on user's current skillset.

### `POST /api/jobs/compare` *(Protected)*
Side-by-side comparison between two jobs (`job_id_1` and `job_id_2`).

---

## 6. Admin Endpoints (`/api/admin`) *(Protected - Admin Only)*

### `GET /api/admin/dashboard`
Returns high-level statistics, jobs distribution chart data, and skill demand metrics.

### `GET /api/admin/ml-metrics`
Returns real Precision@K, Recall@K, NDCG@K, and skill extraction benchmarks.

### `POST /api/admin/dataset/import`
Ingests a Kaggle CSV dataset and triggers real-time model retraining.
