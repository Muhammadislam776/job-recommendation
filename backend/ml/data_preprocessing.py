import re
import string
import pandas as pd
import numpy as np

# Canonical Skill Aliases and Mapping
SKILL_ALIASES = {
    'js': 'javascript',
    'ts': 'typescript',
    'py': 'python',
    'react.js': 'react',
    'reactjs': 'react',
    'node.js': 'node.js',
    'nodejs': 'node.js',
    'vue.js': 'vue',
    'vuejs': 'vue',
    'angular.js': 'angular',
    'angularjs': 'angular',
    'k8s': 'kubernetes',
    'tf': 'tensorflow',
    'ml': 'machine learning',
    'dl': 'deep learning',
    'nlp': 'natural language processing',
    'cv': 'computer vision',
    'postgres': 'postgresql',
    'postgres sql': 'postgresql',
    'ms sql': 'sql server',
    'gcp': 'google cloud platform',
    'amazon web services': 'aws',
    'qa': 'quality assurance',
    'ui/ux': 'ui/ux design',
    'ui ux': 'ui/ux design',
    'frontend': 'frontend development',
    'backend': 'backend development',
    'fullstack': 'full stack',
    'full-stack': 'full stack'
}

# Standard Comprehensive Technical & Soft Skill Dictionary for NLP matching
KNOWN_SKILLS = [
    # Programming Languages
    'python', 'javascript', 'typescript', 'java', 'c++', 'c#', 'c', 'go', 'golang', 'rust', 
    'ruby', 'php', 'swift', 'kotlin', 'scala', 'r', 'dart', 'bash', 'shell', 'html', 'html5', 'css', 'css3', 'sql',
    
    # Frameworks & Libraries
    'react', 'react native', 'angular', 'vue', 'next.js', 'vue.js', 'express', 'express.js', 
    'node.js', 'django', 'flask', 'fastapi', 'spring boot', 'spring', 'asp.net', 'laravel', 
    'ruby on rails', 'flutter', 'tailwind css', 'bootstrap', 'redux', 'graphql', 'rest api',
    
    # Machine Learning & AI
    'machine learning', 'deep learning', 'artificial intelligence', 'nlp', 'natural language processing',
    'computer vision', 'pytorch', 'tensorflow', 'scikit-learn', 'keras', 'pandas', 'numpy', 'scipy',
    'transformers', 'huggingface', 'llms', 'rag', 'opencv', 'mlflow', 'generative ai', 'xgboost', 'lightgbm',
    
    # Databases & Big Data
    'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'sqlite', 'oracle', 'cassandra',
    'apache spark', 'apache kafka', 'airflow', 'snowflake', 'hadoop', 'hive', 'etl', 'sql server',
    
    # Cloud, DevOps & Tools
    'aws', 'azure', 'gcp', 'google cloud platform', 'docker', 'kubernetes', 'terraform', 'ansible',
    'ci/cd', 'jenkins', 'git', 'github actions', 'linux', 'unix', 'prometheus', 'grafana',
    
    # Testing & Security
    'selenium', 'cypress', 'pytest', 'junit', 'postman', 'unit testing', 'qa automation',
    'cybersecurity', 'network security', 'penetration testing', 'wireshark', 'siem', 'owasp', 'cryptography',
    
    # Design & Soft Skills
    'ui/ux design', 'figma', 'wireframing', 'prototyping', 'user research', 'agile', 'scrum',
    'communication', 'problem solving', 'leadership', 'teamwork', 'critical thinking', 'project management'
]

def clean_text(text: str) -> str:
    """Normalize text: lowercase, remove URLs, special characters, and extra spaces."""
    if not isinstance(text, str):
        return ""
    text = text.lower()
    text = re.sub(r'https?://\S+|www\.\S+', ' ', text)
    text = re.sub(r'<.*?>', ' ', text)
    # Replace slashes and hyphens with spaces to preserve word boundaries
    text = re.sub(r'[/\\-]', ' ', text)
    # Remove punctuation except alphanumeric and spaces
    text = text.translate(str.maketrans('', '', string.punctuation))
    # Normalize whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def normalize_skill(skill_name: str) -> str:
    """Normalize skill name: lowercase, strip, resolve aliases."""
    if not skill_name:
        return ""
    cleaned = skill_name.lower().strip()
    return SKILL_ALIASES.get(cleaned, cleaned)

def extract_skills_from_text(text: str) -> list:
    """
    NLP Skill Extractor: matches known technical and soft skills
    from free-form text using token and n-gram boundary matching.
    """
    if not text:
        return []
    
    text_clean = f" {clean_text(text)} "
    extracted = set()

    for skill in KNOWN_SKILLS:
        skill_clean = clean_text(skill)
        # Match using word boundaries
        pattern = r'(?<!\w)' + re.escape(skill_clean) + r'(?!\w)'
        if re.search(pattern, text_clean):
            # Record normalized canonical name
            extracted.add(normalize_skill(skill))

    return sorted(list(extracted))

class JobDataPreprocessor:
    def __init__(self, csv_path: str = None):
        self.csv_path = csv_path
        self.df = None

    def load_and_clean_data(self, csv_path: str = None) -> pd.DataFrame:
        """
        Load dataset, drop duplicates, handle missing values,
        clean text, normalize skills, and build unified feature text.
        Supports both legacy column names and the new real dataset column names.
        """
        path = csv_path or self.csv_path
        if not path:
            raise ValueError("No CSV file path provided for data loading.")

        df = pd.read_csv(path)

        # ── Column remapping for real dataset ─────────────────────────────────
        # Real CSV columns: job_id, job_title, role_family, company, city,
        # province, job_type, experience_required_years, education_required,
        # salary_min_pkr, salary_max_pkr, required_skills, preferred_skills,
        # posted_date, deadline, description
        col_map = {
            'job_title':                 'title',
            'role_family':               'category',
            'city':                      '_city',
            'province':                  '_province',
            'job_type':                  'employment_type',
            'experience_required_years': '_exp_years',
            'salary_min_pkr':            '_sal_min',
            'salary_max_pkr':            '_sal_max',
        }
        df.rename(columns={k: v for k, v in col_map.items() if k in df.columns}, inplace=True)

        # Build location from city + province if separate
        if '_city' in df.columns and 'location' not in df.columns:
            df['location'] = df['_city'].fillna('') + ', ' + df['_province'].fillna('')
            df['location'] = df['location'].str.strip(', ')
        # Build salary string from min/max PKR
        if '_sal_min' in df.columns and 'salary' not in df.columns:
            df['salary'] = df.apply(
                lambda r: f"PKR {int(r['_sal_min']):,} – {int(r['_sal_max']):,}"
                if pd.notna(r['_sal_min']) and r['_sal_min'] != 0 else 'Competitive', axis=1
            )
        # Build experience string from numeric years
        if '_exp_years' in df.columns and 'experience' not in df.columns:
            def _fmt_exp(v):
                try:
                    v = float(v)
                    return 'Fresher' if v == 0 else f"{int(v)}+ years"
                except Exception:
                    return str(v) if v else 'Not specified'
            df['experience'] = df['_exp_years'].apply(_fmt_exp)
        # Merge preferred_skills into required_skills if present
        if 'preferred_skills' in df.columns and 'required_skills' in df.columns:
            df['required_skills'] = df.apply(
                lambda r: (str(r['required_skills']) + ';' + str(r['preferred_skills']))
                          .strip(';').replace('nan;', '').replace(';nan', ''),
                axis=1
            )
        # ── End remapping ──────────────────────────────────────────────────────

        # 1. Drop duplicates
        initial_count = len(df)
        df = df.drop_duplicates(subset=['title', 'company'], keep='first').copy()
        
        # 2. Fill missing values
        df['title'] = df['title'].fillna('Untitled Position')
        df['company'] = df['company'].fillna('Confidential Company')
        df['description'] = df['description'].fillna('')
        df['required_skills'] = df['required_skills'].fillna('')
        df['category'] = df['category'].fillna('General')
        df['location'] = df['location'].fillna('Remote')
        df['experience'] = df['experience'].fillna('Not specified')
        df['employment_type'] = df['employment_type'].fillna('Full-time')
        df['salary'] = df['salary'].fillna('Competitive')

        # 3. Standardize required skills column into clean normalized list
        def parse_skills(val):
            if isinstance(val, str):
                raw_list = [s.strip() for s in val.split(',') if s.strip()]
            elif isinstance(val, (list, tuple)):
                raw_list = val
            else:
                raw_list = []
            
            normalized = []
            for s in raw_list:
                norm = normalize_skill(s)
                if norm and norm not in normalized:
                    normalized.append(norm)
            return normalized

        df['parsed_skills'] = df['required_skills'].apply(parse_skills)

        # If required_skills is sparse, extract additional skills from job description
        def augment_skills(row):
            existing = set(row['parsed_skills'])
            from_desc = extract_skills_from_text(row['description'])
            combined = existing.union(set(from_desc))
            return sorted(list(combined))

        df['parsed_skills'] = df.apply(augment_skills, axis=1)

        # 4. Generate unified text representation for Content-Based Vectorization
        # Combines Title, Category, Required Skills (weighted by repetition), and Description
        def create_feature_text(row):
            title_clean = clean_text(row['title'])
            category_clean = clean_text(row['category'])
            skills_clean = " ".join([clean_text(s) for s in row['parsed_skills']])
            desc_clean = clean_text(row['description'])
            
            # Skills and Title receive higher weight by duplicating them in the feature string
            feature_text = f"{title_clean} {title_clean} {category_clean} {skills_clean} {skills_clean} {desc_clean}"
            return feature_text

        df['feature_text'] = df.apply(create_feature_text, axis=1)
        self.df = df
        return df
