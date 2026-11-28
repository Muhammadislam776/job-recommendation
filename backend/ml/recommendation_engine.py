import os
import sys
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from ml.data_preprocessing import clean_text, normalize_skill, extract_skills_from_text
from ml.train_model import MODEL_PATH, train_and_save_model

class JobRecommendationEngine:
    def __init__(self):
        self.artifacts = self._load_or_train_model()
        self.vectorizer = self.artifacts['vectorizer']
        self.tfidf_matrix = self.artifacts['tfidf_matrix']
        self.df = self.artifacts['df']

    def _load_or_train_model(self):
        if os.path.exists(MODEL_PATH):
            try:
                return joblib.load(MODEL_PATH)
            except Exception as e:
                print(f"⚠️ Error loading saved model ({e}), retraining fresh model...")
        return train_and_save_model()

    def reload_model(self):
        """Reload artifacts if new dataset has been imported."""
        self.artifacts = self._load_or_train_model()
        self.vectorizer = self.artifacts['vectorizer']
        self.tfidf_matrix = self.artifacts['tfidf_matrix']
        self.df = self.artifacts['df']

    def build_user_feature_text(self, profile_data: dict) -> str:
        """
        Synthesize user profile data into weighted textual features for TF-IDF vectorization.
        """
        # User skills
        raw_skills = profile_data.get('technical_skills', [])
        if isinstance(raw_skills, str):
            raw_skills = [s.strip() for s in raw_skills.split(',') if s.strip()]
        user_skills = [normalize_skill(s) for s in raw_skills if s]

        # Additional extracted skills from resume or experience if available
        experience_text = profile_data.get('experience', '')
        extracted_from_exp = extract_skills_from_text(experience_text)
        all_skills = list(set(user_skills + extracted_from_exp))
        skills_str = " ".join([clean_text(s) for s in all_skills])

        # Education, degree, preferred category/role
        degree = clean_text(profile_data.get('degree', ''))
        education = clean_text(profile_data.get('education', ''))
        category = clean_text(profile_data.get('preferred_category', ''))
        projects = clean_text(profile_data.get('projects', ''))
        certifications = clean_text(profile_data.get('certifications', ''))

        # Weighted composition: Skills and Preferred Category repeated to amplify relevance
        feature_text = f"{category} {category} {skills_str} {skills_str} {skills_str} {degree} {education} {projects} {certifications} {clean_text(experience_text)}"
        return feature_text.strip()

    def recommend_jobs_for_profile(
        self,
        profile_data: dict,
        category: str = None,
        location: str = None,
        search_query: str = None,
        top_n: int = 20
    ) -> list:
        """
        Computes cosine similarity between user profile and all jobs in the corpus.
        Combines TF-IDF vector cosine similarity (60%) and direct skill overlap (40%)
        to produce a balanced, realistic, explainable match score percentage.
        """
        if self.df.empty:
            return []

        user_feature_text = self.build_user_feature_text(profile_data)
        if not user_feature_text:
            # Fallback if profile is completely empty
            user_feature_text = "software engineering python developer"

        # 1. Transform user profile into TF-IDF vector
        user_vector = self.vectorizer.transform([user_feature_text])

        # 2. Compute Cosine Similarities against job corpus
        cosine_sims = cosine_similarity(user_vector, self.tfidf_matrix).flatten()

        # User's known normalized skills
        raw_skills = profile_data.get('technical_skills', [])
        if isinstance(raw_skills, str):
            raw_skills = [s.strip() for s in raw_skills.split(',') if s.strip()]
        user_skills_set = {normalize_skill(s) for s in raw_skills if s}

        results = []
        for idx, sim in enumerate(cosine_sims):
            row = self.df.iloc[idx]

            # Filters
            if category and category.lower() != 'all':
                if category.lower() not in row['category'].lower():
                    continue

            if location and location.lower() != 'all':
                if location.lower() not in row['location'].lower():
                    continue

            if search_query:
                sq = search_query.lower()
                title_match = sq in row['title'].lower()
                company_match = sq in row['company'].lower()
                desc_match = sq in row['feature_text'].lower()
                if not (title_match or company_match or desc_match):
                    continue

            # Skill overlap calculation
            job_skills = [normalize_skill(s) for s in row['parsed_skills']]
            job_skills_set = set(job_skills)

            matched_skills = sorted(list(user_skills_set.intersection(job_skills_set)))
            missing_skills = sorted(list(job_skills_set - user_skills_set))

            total_job_skills = len(job_skills_set)
            skill_match_ratio = (len(matched_skills) / total_job_skills) if total_job_skills > 0 else 0.0

            # Cosine similarity is in [0, 1]
            raw_cosine = float(sim)

            # Balanced Hybrid Match Score (Normalized to 0 - 100 percentage)
            # 60% TF-IDF vector similarity + 40% exact skill match ratio
            # Adds a minimum floor of 5% and ceiling of 99.5%
            composite_score = (0.60 * raw_cosine + 0.40 * skill_match_ratio) * 100
            final_percentage = min(99.5, max(5.0, round(composite_score, 1)))

            results.append({
                'job_index': idx,
                'title': row['title'],
                'company': row['company'],
                'category': row['category'],
                'location': row['location'],
                'experience': row['experience'],
                'employment_type': row['employment_type'],
                'salary': row['salary'],
                'required_skills': job_skills,
                'matched_skills': matched_skills,
                'missing_skills': missing_skills,
                'match_percentage': final_percentage,
                'vector_similarity': round(raw_cosine * 100, 1),
                'skill_match_ratio': round(skill_match_ratio * 100, 1),
                'description': row.get('description', '')
            })

        # Rank from highest match score to lowest
        results.sort(key=lambda x: x['match_percentage'], reverse=True)
        return results[:top_n]
