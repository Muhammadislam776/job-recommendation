import os
import re
import pymupdf as fitz
import pdfplumber
from werkzeug.utils import secure_filename
from ml.data_preprocessing import extract_skills_from_text, normalize_skill

ALLOWED_EXTENSIONS = {'pdf'}

# Standard Education Patterns
DEGREE_PATTERNS = [
    r'\b(?:B\.?Tech|B\.?E\.?|B\.?S\.?c?|Bachelor\s+(?:of\s+)?(?:Science|Engineering|Technology|Arts|Commerce|Business))\b',
    r'\b(?:M\.?Tech|M\.?E\.?|M\.?S\.?c?|Master\s+(?:of\s+)?(?:Science|Engineering|Technology|Business\s+Administration|Arts))\b',
    r'\b(?:Ph\.?D\.?|Doctor\s+of\s+Philosophy)\b',
    r'\b(?:BCA|MCA|BBA|MBA|Associate\s+Degree|Diploma)\b'
]

UNIVERSITY_PATTERNS = [
    r'([A-Z][A-Za-z\s&]+(?:University|Institute|College|Academy|Polytechnic))',
    r'((?:University|Institute|College)\s+(?:of\s+)?[A-Z][A-Za-z\s&]+)'
]

CERTIFICATION_KEYWORDS = [
    'aws certified', 'azure certified', 'google cloud certified', 'gcp certified',
    'certified kubernetes', 'cissp', 'ceh', 'comptia', 'pmp', 'tensorflow developer',
    'scrum master', 'cisco certified', 'ccna', 'ccnp'
]

class ResumeParser:
    @staticmethod
    def allowed_file(filename: str) -> bool:
        return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

    @classmethod
    def extract_text_from_pdf(cls, file_path: str) -> str:
        """
        Extract clean text from PDF using PyMuPDF (fitz) with fallback to pdfplumber.
        """
        text = ""
        # Try PyMuPDF first (fast & reliable)
        try:
            doc = fitz.open(file_path)
            for page in doc:
                text += page.get_text() + "\n"
            doc.close()
        except Exception as e:
            text = ""

        # Fallback to pdfplumber if fitz produced empty text
        if not text.strip():
            try:
                with pdfplumber.open(file_path) as pdf:
                    for page in pdf.pages:
                        extracted = page.extract_text()
                        if extracted:
                            text += extracted + "\n"
            except Exception:
                pass

        return text.strip()

    @classmethod
    def extract_education(cls, text: str) -> dict:
        """
        Extract degree and educational institution from text.
        """
        degree = ""
        university = ""

        # Search for degrees
        for pat in DEGREE_PATTERNS:
            match = re.search(pat, text, re.IGNORECASE)
            if match:
                degree = match.group(0).strip()
                break

        # Search for Universities
        for pat in UNIVERSITY_PATTERNS:
            match = re.search(pat, text)
            if match:
                clean_uni = match.group(0).strip()
                # Exclude common false positives
                if len(clean_uni) > 5 and len(clean_uni) < 80:
                    university = clean_uni
                    break

        return {
            'degree': degree or 'Bachelor of Science / Technology',
            'university': university or 'Accredited University',
            'education_summary': f"{degree} - {university}".strip(" -")
        }

    @classmethod
    def extract_experience(cls, text: str) -> dict:
        """
        Extract approximate years of experience and work history highlights.
        """
        years_patterns = [
            r'(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|work)?',
            r'(?:experience|work history)\s*[:\-]?\s*(\d+)\+?\s*(?:years?|yrs?)'
        ]
        
        years_found = 0
        for pat in years_patterns:
            m = re.search(pat, text, re.IGNORECASE)
            if m:
                try:
                    years_found = float(m.group(1))
                    break
                except ValueError:
                    pass

        # Check for year ranges e.g. 2021 - 2024
        date_ranges = re.findall(r'\b(20\d\d)\s*[-–to]+\s*(20\d\d|present|current)\b', text, re.IGNORECASE)
        calculated_years = 0
        current_year = 2026
        for start, end in date_ranges:
            try:
                start_yr = int(start)
                end_yr = current_year if end.lower() in ['present', 'current'] else int(end)
                diff = max(0, end_yr - start_yr)
                calculated_years = max(calculated_years, diff)
            except ValueError:
                pass

        final_years = max(years_found, calculated_years)
        
        # Extract snippet around experience keywords
        summary = "Demonstrated practical software engineering and project delivery experience."
        exp_match = re.search(r'(?:experience|work history|employment history)([\s\S]{50,400})', text, re.IGNORECASE)
        if exp_match:
            raw_snippet = exp_match.group(1)
            # Clean snippet
            cleaned_snippet = re.sub(r'\s+', ' ', raw_snippet).strip()
            if len(cleaned_snippet) > 30:
                summary = cleaned_snippet[:300] + '...'

        return {
            'years': final_years,
            'summary': summary
        }

    @classmethod
    def extract_certifications(cls, text: str) -> list:
        """
        Extract recognized industry certifications.
        """
        found = []
        lower_text = text.lower()
        for cert in CERTIFICATION_KEYWORDS:
            if cert in lower_text:
                found.append(cert.title())
        return found

    @classmethod
    def parse_resume(cls, file_path: str) -> dict:
        """
        Complete end-to-end parsing of uploaded PDF resume.
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found at {file_path}")

        raw_text = cls.extract_text_from_pdf(file_path)
        if not raw_text:
            raise ValueError("Unable to extract text from PDF. The file may be password protected or a scanned image.")

        # 1. Extract Skills
        skills = extract_skills_from_text(raw_text)

        # 2. Extract Education
        edu_info = cls.extract_education(raw_text)

        # 3. Extract Experience
        exp_info = cls.extract_experience(raw_text)

        # 4. Extract Certifications
        certs = cls.extract_certifications(raw_text)

        # 5. Extract projects or summary snippet
        projects_match = re.search(r'(?:projects|academic projects|key projects)([\s\S]{50,400})', raw_text, re.IGNORECASE)
        projects_text = ""
        if projects_match:
            projects_text = re.sub(r'\s+', ' ', projects_match.group(1)).strip()[:350]

        return {
            'text_length': len(raw_text),
            'skills': skills,
            'degree': edu_info['degree'],
            'university': edu_info['university'],
            'education': edu_info['education_summary'],
            'experience_years': exp_info['years'],
            'experience': exp_info['summary'],
            'certifications': ", ".join(certs) if certs else "None reported",
            'projects': projects_text or "Software development & Machine learning practical applications.",
            'raw_preview': raw_text[:500] + ("..." if len(raw_text) > 500 else "")
        }
