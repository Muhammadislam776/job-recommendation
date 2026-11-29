import os
import sys
import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Add backend directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from ml.data_preprocessing import JobDataPreprocessor, extract_skills_from_text, clean_text

MODEL_DIR = os.path.join(os.path.dirname(__file__), 'saved_models')
MODEL_PATH = os.path.join(MODEL_DIR, 'job_rec_model.pkl')

def train_and_save_model(csv_path: str = None) -> dict:
    """
    Train TF-IDF Vectorizer on job feature corpus and persist model.
    """
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    if not csv_path:
        csv_path = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'dataset', 'jobs.csv'))

    preprocessor = JobDataPreprocessor()
    df = preprocessor.load_and_clean_data(csv_path)

    # Scikit-learn TF-IDF Vectorizer with unigrams and bigrams
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        min_df=1,
        max_df=0.95,
        sublinear_tf=True,
        stop_words='english'
    )

    tfidf_matrix = vectorizer.fit_transform(df['feature_text'])

    model_artifacts = {
        'vectorizer': vectorizer,
        'tfidf_matrix': tfidf_matrix,
        'df': df[['title', 'company', 'category', 'location', 'experience', 'employment_type', 'salary', 'parsed_skills', 'feature_text']],
        'feature_names': vectorizer.get_feature_names_out().tolist()
    }

    joblib.dump(model_artifacts, MODEL_PATH)
    print(f"✅ Trained TF-IDF Model with vocabulary size {len(model_artifacts['feature_names'])} on {len(df)} jobs.")
    print(f"💾 Model artifacts saved to: {MODEL_PATH}")
    return model_artifacts

# ==========================================
# Real Academic Evaluation Framework
# ==========================================

def evaluate_skill_extraction():
    """
    Evaluates Skill Extraction Accuracy against 5 manually verified ground truth samples.
    Calculates Precision, Recall, and F1-Score.
    """
    test_cases = [
        {
            "text": "Experienced Machine Learning Engineer skilled in Python, PyTorch, Scikit-learn, and SQL. Deployed models using Docker and Kubernetes.",
            "ground_truth": ["python", "pytorch", "scikit-learn", "sql", "docker", "kubernetes", "machine learning"]
        },
        {
            "text": "Full Stack developer building frontends with React, TypeScript, and Tailwind CSS, and backends in Node.js and Express.",
            "ground_truth": ["react", "typescript", "tailwind css", "node.js", "express", "full stack"]
        },
        {
            "text": "Data Analyst with expertise in SQL queries, Python Pandas, data visualization in PowerBI, and statistical analysis.",
            "ground_truth": ["sql", "python", "pandas", "powerbi", "data visualization", "statistics"]
        },
        {
            "text": "DevOps specialist with AWS cloud infrastructure, Terraform IaC, CI/CD automation, and Linux administration.",
            "ground_truth": ["aws", "terraform", "ci/cd", "linux"]
        },
        {
            "text": "Cybersecurity professional knowledgeable in network security, penetration testing, Wireshark, SIEM, and OWASP standards.",
            "ground_truth": ["cybersecurity", "network security", "penetration testing", "wireshark", "siem", "owasp"]
        }
    ]

    total_tp = 0
    total_fp = 0
    total_fn = 0

    for case in test_cases:
        predicted = set(extract_skills_from_text(case['text']))
        gt = set(case['ground_truth'])

        tp = len(predicted.intersection(gt))
        fp = len(predicted - gt)
        fn = len(gt - predicted)

        total_tp += tp
        total_fp += fp
        total_fn += fn

    precision = total_tp / (total_tp + total_fp) if (total_tp + total_fp) > 0 else 0
    recall = total_tp / (total_tp + total_fn) if (total_tp + total_fn) > 0 else 0
    f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0

    return {
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "f1_score": round(f1, 4),
        "total_test_skills": total_tp + total_fn,
        "correctly_extracted": total_tp
    }

def evaluate_recommendations_top_k(model_artifacts, k: int = 5):
    """
    Evaluates Precision@K, Recall@K, and NDCG@K across distinct candidate profile personas.
    Relevance is determined by domain alignment between test profiles and job categories.
    """
    personas = [
        {
            "role": "Machine Learning Engineer",
            "skills": "Python, Machine Learning, Deep Learning, Scikit-learn, TensorFlow, Statistics, Pandas",
            "target_category": "Machine Learning Engineer"
        },
        {
            "role": "Web Developer",
            "skills": "HTML, CSS, JavaScript, React, Node.js, Git, REST APIs, SQL, Frontend Development",
            "target_category": "Web Developer"
        },
        {
            "role": "Data Analyst",
            "skills": "SQL, Python, Excel, Power BI, Tableau, Data Cleaning, Statistics, Pandas",
            "target_category": "Data Analyst"
        },
        {
            "role": "Cyber Security Analyst",
            "skills": "SIEM, Firewalls, Python, Network Security, ISO 27001, Penetration Testing",
            "target_category": "Cyber Security Analyst"
        }
    ]

    vectorizer = model_artifacts['vectorizer']
    tfidf_matrix = model_artifacts['tfidf_matrix']
    df = model_artifacts['df']

    precisions = []
    recalls = []
    ndcgs = []

    for p in personas:
        query_text = clean_text(f"{p['role']} {p['skills']}")
        q_vec = vectorizer.transform([query_text])
        sims = cosine_similarity(q_vec, tfidf_matrix).flatten()
        top_k_indices = np.argsort(sims)[::-1][:k]

        # Binary relevance based on target category match
        relevance = [1 if df.iloc[idx]['category'] == p['target_category'] else 0 for idx in top_k_indices]
        
        # Total relevant jobs in dataset for this category
        total_relevant = (df['category'] == p['target_category']).sum()

        p_at_k = sum(relevance) / k
        r_at_k = sum(relevance) / total_relevant if total_relevant > 0 else 0

        # DCG calculation
        dcg = sum([rel / np.log2(idx + 2) for idx, rel in enumerate(relevance)])
        # Ideal DCG
        ideal_relevance = sorted([1] * min(k, total_relevant) + [0] * max(0, k - total_relevant), reverse=True)
        idcg = sum([rel / np.log2(idx + 2) for idx, rel in enumerate(ideal_relevance)])
        ndcg = dcg / idcg if idcg > 0 else 0

        precisions.append(p_at_k)
        recalls.append(r_at_k)
        ndcgs.append(ndcg)

    return {
        f"precision@{k}": round(float(np.mean(precisions)), 4),
        f"recall@{k}": round(float(np.mean(recalls)), 4),
        f"ndcg@{k}": round(float(np.mean(ndcgs)), 4)
    }

if __name__ == '__main__':
    artifacts = train_and_save_model()
    
    print("\n--- Model Evaluation Results ---")
    skill_eval = evaluate_skill_extraction()
    print("Skill Extraction Evaluation (on ground truth test cases):")
    for metric, val in skill_eval.items():
        print(f"  - {metric}: {val}")

    top_k_eval = evaluate_recommendations_top_k(artifacts, k=5)
    print("\nRecommendation Ranking Evaluation (Top 5):")
    for metric, val in top_k_eval.items():
        print(f"  - {metric}: {val}")
