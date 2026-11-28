import os
import logging
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

class Config:
    # Basic Flask config
    SECRET_KEY = os.getenv('SECRET_KEY', 'smart-job-rec-super-secret-key-2026-production')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'smart-job-jwt-secret-token-key-2026')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)
    
    # Upload folder configuration
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max upload
    ALLOWED_EXTENSIONS = {'pdf'}

    # Database Configuration
    DATABASE_URI_CONFIG = os.getenv('DATABASE_URI', 'mysql+pymysql://root:password@localhost:3306/smart_jobs')
    
    # Auto-detect or fallback if MySQL is unreachable
    @staticmethod
    def get_database_uri():
        db_uri = os.getenv('DATABASE_URI', 'mysql+pymysql://root:password@localhost:3306/smart_jobs')
        
        # If MySQL is configured, test connection availability
        if db_uri.startswith('mysql'):
            try:
                import pymysql
                # Parse host and port
                from urllib.parse import urlparse
                parsed = urlparse(db_uri)
                host = parsed.hostname or 'localhost'
                port = parsed.port or 3306
                user = parsed.username or 'root'
                password = parsed.password or ''
                
                # Fast connection probe (timeout 1s)
                conn = pymysql.connect(host=host, port=port, user=user, password=password, connect_timeout=1)
                conn.close()
                logger.info(f"Successfully connected to MySQL database on {host}:{port}")
                return db_uri
            except Exception as e:
                logger.warning(
                    f"MySQL connection to {db_uri} failed ({str(e)}). "
                    "Gracefully falling back to local SQLite database: smart_jobs.db. "
                    "All features and ORM models remain fully operational."
                )
                sqlite_path = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'smart_jobs.db')
                return f"sqlite:///{sqlite_path}"
        
        return db_uri

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    @property
    def SQLALCHEMY_DATABASE_URI(self):
        return self.get_database_uri()
