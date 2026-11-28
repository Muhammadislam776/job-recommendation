from .data_preprocessing import normalize_skill, SKILL_ALIASES

# Curated High-Quality Free Learning Resources (Official documentation, freeCodeCamp, MDN, Kaggle, etc.)
LEARNING_RESOURCES = {
    'python': {
        'description': 'High-level, interpreted programming language known for readable syntax and vast ML/Web ecosystem.',
        'priority': 'High',
        'topics': ['Data Structures & Collections', 'OOP & Functional Programming', 'Decorators & Generators', 'Virtual Environments', 'Unit Testing with pytest'],
        'resources': [
            {'title': 'Python Official Tutorial & Docs', 'url': 'https://docs.python.org/3/tutorial/', 'type': 'Documentation'},
            {'title': 'freeCodeCamp Scientific Computing with Python', 'url': 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', 'type': 'Course'},
            {'title': 'Real Python Tutorials', 'url': 'https://realpython.com/', 'type': 'Interactive Guide'}
        ]
    },
    'machine learning': {
        'description': 'Algorithms that allow computers to learn patterns from historical data without explicit programming.',
        'priority': 'High',
        'topics': ['Supervised & Unsupervised Learning', 'Overfitting & Cross-Validation', 'Evaluation Metrics (Precision/Recall/ROC)', 'Ensemble Methods (Random Forest, XGBoost)'],
        'resources': [
            {'title': 'Scikit-Learn Machine Learning Tutorials', 'url': 'https://scikit-learn.org/stable/tutorial/index.html', 'type': 'Documentation'},
            {'title': 'Kaggle Intro to Machine Learning', 'url': 'https://www.kaggle.com/learn/intro-to-machine-learning', 'type': 'Interactive Course'},
            {'title': 'Google Machine Learning Crash Course', 'url': 'https://developers.google.com/machine-learning/crash-course', 'type': 'Course'}
        ]
    },
    'deep learning': {
        'description': 'Subfield of ML utilizing multi-layered artificial neural networks for complex representation learning.',
        'priority': 'High',
        'topics': ['Feedforward Neural Networks & Backpropagation', 'Activation Functions & Optimizers', 'Convolutional Networks (CNNs)', 'Recurrent Networks & Transformers'],
        'resources': [
            {'title': 'PyTorch Deep Learning with PyTorch', 'url': 'https://pytorch.org/tutorials/beginner/deep_learning_60min_blitz.html', 'type': 'Documentation'},
            {'title': 'Kaggle Intro to Deep Learning', 'url': 'https://www.kaggle.com/learn/intro-to-deep-learning', 'type': 'Interactive Course'}
        ]
    },
    'pytorch': {
        'description': 'Leading open-source tensor computation and deep neural network research framework developed by Meta AI.',
        'priority': 'High',
        'topics': ['Tensors & Autograd', 'torch.nn Modules & Custom Layers', 'DataLoader & Datasets', 'GPU Acceleration with CUDA', 'Model Checkpointing'],
        'resources': [
            {'title': 'PyTorch Official Getting Started', 'url': 'https://pytorch.org/tutorials/', 'type': 'Documentation'},
            {'title': 'freeCodeCamp PyTorch for Deep Learning Bootcamp', 'url': 'https://www.freecodecamp.org/news/pytorch-deep-learning/', 'type': 'Course'}
        ]
    },
    'tensorflow': {
        'description': 'End-to-end open-source machine learning platform developed by Google for high-scale production deployment.',
        'priority': 'Medium',
        'topics': ['Keras Sequential & Functional APIs', 'TensorFlow Data API (tf.data)', 'Callbacks & TensorBoard', 'SavedModel & TensorFlow Serving'],
        'resources': [
            {'title': 'TensorFlow Core Tutorials', 'url': 'https://www.tensorflow.org/tutorials', 'type': 'Documentation'},
            {'title': 'Keras Official Guides', 'url': 'https://keras.io/guides/', 'type': 'Documentation'}
        ]
    },
    'scikit-learn': {
        'description': 'Premier Python library for classical machine learning, statistical modeling, data preprocessing, and model evaluation.',
        'priority': 'High',
        'topics': ['Pipelines & ColumnTransformer', 'Hyperparameter Tuning with GridSearchCV', 'Clustering & Dimensionality Reduction (PCA)', 'Classification & Regression'],
        'resources': [
            {'title': 'Scikit-learn User Guide', 'url': 'https://scikit-learn.org/stable/user_guide.html', 'type': 'Documentation'}
        ]
    },
    'sql': {
        'description': 'Standard language for querying, manipulating, and designing relational databases.',
        'priority': 'High',
        'topics': ['Complex Joins (INNER, LEFT, FULL)', 'Window Functions (ROW_NUMBER, RANK, LAG/LEAD)', 'Subqueries & CTEs', 'Indexing & Query Optimization'],
        'resources': [
            {'title': 'Kaggle Intro to SQL', 'url': 'https://www.kaggle.com/learn/intro-to-sql', 'type': 'Interactive Course'},
            {'title': 'W3Schools SQL Tutorial & Exercises', 'url': 'https://www.w3schools.com/sql/', 'type': 'Tutorial'}
        ]
    },
    'pandas': {
        'description': 'Fast, powerful, and flexible open source data analysis and manipulation tool built on top of Python.',
        'priority': 'High',
        'topics': ['DataFrame & Series Indexing', 'Grouping & Aggregations (groupby)', 'Merging & Pivoting', 'Handling Missing Values & Outliers', 'Time Series Analysis'],
        'resources': [
            {'title': 'Pandas Official 10-Minute Guide', 'url': 'https://pandas.pydata.org/docs/user_guide/10min.html', 'type': 'Documentation'},
            {'title': 'Kaggle Pandas Micro-Course', 'url': 'https://www.kaggle.com/learn/pandas', 'type': 'Interactive Course'}
        ]
    },
    'react': {
        'description': 'Declarative, component-based frontend JavaScript library for building responsive user interfaces.',
        'priority': 'High',
        'topics': ['JSX & Component Props', 'Hooks (useState, useEffect, useMemo, useCallback)', 'State Management & Context API', 'React Router v6', 'Custom Hooks'],
        'resources': [
            {'title': 'React.dev Official Documentation', 'url': 'https://react.dev/learn', 'type': 'Documentation'},
            {'title': 'freeCodeCamp React Course', 'url': 'https://www.freecodecamp.org/news/learn-react-beginners-guide/', 'type': 'Course'}
        ]
    },
    'javascript': {
        'description': 'The foundational programming language powering dynamic web client-side and server-side runtimes.',
        'priority': 'High',
        'topics': ['ES6+ Syntax & Destructuring', 'Asynchronous JS (Promises, async/await)', 'DOM Manipulation & Events', 'Closures & Prototypal Inheritance', 'Event Loop & Call Stack'],
        'resources': [
            {'title': 'MDN Web Docs JavaScript Guide', 'url': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', 'type': 'Documentation'},
            {'title': 'JavaScript.info Complete Tutorial', 'url': 'https://javascript.info/', 'type': 'Interactive Guide'}
        ]
    },
    'typescript': {
        'description': 'Strongly typed programming language that builds on JavaScript, giving better tooling at any scale.',
        'priority': 'High',
        'topics': ['Interfaces & Type Aliases', 'Generics & Utility Types', 'Union & Intersection Types', 'Enums & Type Narrowing', 'TypeScript with React'],
        'resources': [
            {'title': 'TypeScript Official Handbook', 'url': 'https://www.typescriptlang.org/docs/handbook/intro.html', 'type': 'Documentation'}
        ]
    },
    'docker': {
        'description': 'Platform for containerizing applications, packaging code, and all dependencies for portable deployment.',
        'priority': 'High',
        'topics': ['Dockerfile Directives & Best Practices', 'Multi-Stage Builds', 'Docker Compose for Multi-Container Apps', 'Networking & Volumes', 'Docker Hub'],
        'resources': [
            {'title': 'Docker Official Getting Started', 'url': 'https://docs.docker.com/get-started/', 'type': 'Documentation'}
        ]
    },
    'kubernetes': {
        'description': 'Automated container orchestration system for deploying, scaling, and managing containerized applications.',
        'priority': 'Medium',
        'topics': ['Pods, Deployments & ReplicaSets', 'Services & Ingress Controllers', 'ConfigMaps & Secrets', 'Persistent Volumes', 'Helm Charts'],
        'resources': [
            {'title': 'Kubernetes Official Tutorials', 'url': 'https://kubernetes.io/docs/tutorials/', 'type': 'Documentation'}
        ]
    },
    'aws': {
        'description': 'Comprehensive cloud computing platform offering over 200 fully featured services globally.',
        'priority': 'High',
        'topics': ['Compute (EC2, Lambda)', 'Storage (S3, EBS)', 'Networking (VPC, Route 53)', 'Databases (RDS, DynamoDB)', 'IAM & CloudWatch'],
        'resources': [
            {'title': 'AWS Cloud Practitioner Essentials', 'url': 'https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/', 'type': 'Free Official Course'},
            {'title': 'AWS Documentation Center', 'url': 'https://docs.aws.amazon.com/', 'type': 'Documentation'}
        ]
    },
    'git': {
        'description': 'Distributed version control system for tracking changes in source code during software development.',
        'priority': 'High',
        'topics': ['Branching & Merging', 'Resolving Merge Conflicts', 'Interactive Rebase & Stashing', 'Pull Requests & Code Reviews', 'Git Submodules'],
        'resources': [
            {'title': 'Pro Git Book (Free by Scott Chacon)', 'url': 'https://git-scm.com/book/en/v2', 'type': 'Book'},
            {'title': 'GitHub Skills Interactive Courses', 'url': 'https://skills.github.com/', 'type': 'Interactive Guide'}
        ]
    },
    'tailwind css': {
        'description': 'Utility-first CSS framework packed with classes that can be composed directly in markup to build modern designs.',
        'priority': 'Medium',
        'topics': ['Flexbox & Grid Utilities', 'Responsive Breakpoints', 'Hover, Focus & Active States', 'Dark Mode Configuration', 'Custom Colors & Themes'],
        'resources': [
            {'title': 'Tailwind CSS Official Docs', 'url': 'https://tailwindcss.com/docs', 'type': 'Documentation'}
        ]
    },
    'node.js': {
        'description': 'Asynchronous event-driven JavaScript runtime designed to build scalable network applications.',
        'priority': 'High',
        'topics': ['Event Loop & Non-blocking I/O', 'Express.js Framework', 'RESTful API Architecture', 'JWT Authentication Middleware', 'File System & Streams'],
        'resources': [
            {'title': 'Node.js Official Learn Tutorials', 'url': 'https://nodejs.org/en/learn', 'type': 'Documentation'}
        ]
    },
    'nlp': {
        'description': 'Techniques and algorithms for computer comprehension, processing, and generation of human language.',
        'priority': 'High',
        'topics': ['Tokenization & Lemmatization', 'TF-IDF & Word Embeddings (Word2Vec)', 'Transformer Architecture & Self-Attention', 'Hugging Face Transformers', 'Text Classification'],
        'resources': [
            {'title': 'Hugging Face NLP Course', 'url': 'https://huggingface.co/learn/nlp-course', 'type': 'Interactive Course'},
            {'title': 'Kaggle Natural Language Processing', 'url': 'https://www.kaggle.com/learn/natural-language-processing', 'type': 'Interactive Course'}
        ]
    }
}

# Standard Career Roles and Key Foundation Requirements
CAREER_PROFILES = [
    {
        'title': 'Machine Learning Engineer',
        'category': 'Artificial Intelligence',
        'description': 'Builds, fine-tunes, and ships scalable machine learning and deep learning pipelines into production.',
        'core_skills': ['python', 'machine learning', 'deep learning', 'scikit-learn', 'pytorch', 'sql', 'docker'],
        'min_skills_needed': 2
    },
    {
        'title': 'Data Scientist',
        'category': 'Data Science',
        'description': 'Transforms raw enterprise data into statistical insights, predictive models, and strategic decisions.',
        'core_skills': ['python', 'sql', 'pandas', 'numpy', 'scikit-learn', 'statistics', 'machine learning', 'data visualization'],
        'min_skills_needed': 2
    },
    {
        'title': 'Full Stack Developer',
        'category': 'Web Development',
        'description': 'Engineers both interactive client-side user interfaces and scalable server-side REST APIs/databases.',
        'core_skills': ['react', 'node.js', 'javascript', 'typescript', 'sql', 'html', 'css', 'rest api', 'git'],
        'min_skills_needed': 2
    },
    {
        'title': 'Frontend Engineer',
        'category': 'Frontend Development',
        'description': 'Crafts high-performance, accessible, visually stunning web applications with modern JS/TS frameworks.',
        'core_skills': ['react', 'javascript', 'typescript', 'tailwind css', 'html', 'css', 'vite', 'ui/ux design', 'git'],
        'min_skills_needed': 2
    },
    {
        'title': 'Backend Developer',
        'category': 'Backend Development',
        'description': 'Designs secure, scalable backend architectures, microservices, databases, and authentication systems.',
        'core_skills': ['python', 'flask', 'django', 'fastapi', 'sql', 'postgresql', 'docker', 'rest api', 'git'],
        'min_skills_needed': 2
    },
    {
        'title': 'DevOps & Cloud Engineer',
        'category': 'DevOps & Cloud',
        'description': 'Automates continuous delivery, container orchestration, and multi-region cloud infrastructure.',
        'core_skills': ['aws', 'docker', 'kubernetes', 'terraform', 'ci/cd', 'linux', 'git', 'python'],
        'min_skills_needed': 2
    },
    {
        'title': 'Data Analyst',
        'category': 'Data Science',
        'description': 'Extracts actionable business insights using SQL queries, spreadsheet models, and interactive BI dashboards.',
        'core_skills': ['sql', 'excel', 'powerbi', 'python', 'pandas', 'statistics', 'data visualization'],
        'min_skills_needed': 2
    },
    {
        'title': 'Cybersecurity Analyst',
        'category': 'Cybersecurity',
        'description': 'Protects digital networks, conducts vulnerability assessments, and defends systems against security threats.',
        'core_skills': ['cybersecurity', 'network security', 'linux', 'python', 'penetration testing', 'wireshark', 'siem'],
        'min_skills_needed': 2
    }
]

class SkillGapAnalyzer:
    @staticmethod
    def analyze_skill_gap(user_skills: list, job_required_skills: list) -> dict:
        """
        Compare user skills against required job skills.
        Calculates exact Skill Match Percentage = (Matched Required / Total Required) * 100
        """
        norm_user_skills = {normalize_skill(s) for s in user_skills if s}
        norm_job_skills = {normalize_skill(s) for s in job_required_skills if s}

        if not norm_job_skills:
            return {
                'matched_skills': sorted(list(norm_user_skills)),
                'missing_skills': [],
                'skill_match_percentage': 100.0,
                'total_required': 0,
                'matched_count': len(norm_user_skills)
            }

        matched = sorted(list(norm_user_skills.intersection(norm_job_skills)))
        missing = sorted(list(norm_job_skills - norm_user_skills))

        match_pct = round((len(matched) / len(norm_job_skills)) * 100, 1)

        return {
            'matched_skills': matched,
            'missing_skills': missing,
            'skill_match_percentage': match_pct,
            'total_required': len(norm_job_skills),
            'matched_count': len(matched)
        }

    @staticmethod
    def generate_learning_roadmap(missing_skills: list) -> list:
        """
        Build an actionable learning roadmap for missing skills with verified free resources.
        """
        roadmap = []
        for skill in missing_skills:
            norm = normalize_skill(skill)
            data = LEARNING_RESOURCES.get(norm)
            if data:
                roadmap.append({
                    'skill_name': skill.title(),
                    'normalized_name': norm,
                    'description': data['description'],
                    'priority': data['priority'],
                    'suggested_topics': data['topics'],
                    'resources': data['resources']
                })
            else:
                # Fallback for specialized skills not yet in curated list
                roadmap.append({
                    'skill_name': skill.title(),
                    'normalized_name': norm,
                    'description': f'Core technical competency in {skill.title()} required for this position.',
                    'priority': 'Medium',
                    'suggested_topics': [
                        f'{skill.title()} Fundamentals & Syntax',
                        f'Industry Best Practices with {skill.title()}',
                        f'Building Practical Projects in {skill.title()}',
                        f'Integration and Testing'
                    ],
                    'resources': [
                        {
                            'title': f'{skill.title()} Official Documentation & Community Guide',
                            'url': f'https://en.wikipedia.org/wiki/{skill.replace(" ", "_")}',
                            'type': 'Reference'
                        },
                        {
                            'title': f'freeCodeCamp Guide on {skill.title()}',
                            'url': 'https://www.freecodecamp.org/news/',
                            'type': 'Tutorial'
                        }
                    ]
                })

        # Sort priority: High -> Medium -> Low
        priority_order = {'High': 0, 'Medium': 1, 'Low': 2}
        roadmap.sort(key=lambda x: priority_order.get(x['priority'], 3))
        return roadmap

    @staticmethod
    def recommend_career_paths(user_skills: list) -> list:
        """
        Evaluate user's existing skillset against standard industry roles
        to recommend achievable career pathways with transparent explanations.
        """
        norm_user = {normalize_skill(s) for s in user_skills if s}
        recommendations = []

        for role in CAREER_PROFILES:
            role_skills = set(role['core_skills'])
            matched = sorted(list(norm_user.intersection(role_skills)))
            missing = sorted(list(role_skills - norm_user))

            match_pct = round((len(matched) / len(role_skills)) * 100, 1)

            # Recommend if candidate possesses at least some foundation skills or has a solid percentage
            if len(matched) >= role['min_skills_needed'] or match_pct >= 25.0:
                explanation = (
                    f"You possess {len(matched)} of {len(role_skills)} key foundation skills "
                    f"({', '.join(s.title() for s in matched[:4])}). "
                    f"Acquiring {', '.join(s.title() for s in missing[:2])} will make you an immediate strong contender for this role."
                )
                recommendations.append({
                    'title': role['title'],
                    'category': role['category'],
                    'description': role['description'],
                    'match_percentage': match_pct,
                    'matched_skills': [s.title() for s in matched],
                    'missing_skills': [s.title() for s in missing],
                    'explanation': explanation
                })

        # Sort highest match percentage first
        recommendations.sort(key=lambda x: x['match_percentage'], reverse=True)
        return recommendations

    @staticmethod
    def compare_two_jobs(job_a: dict, job_b: dict, user_skills: list) -> dict:
        """
        Side-by-side comparative analysis of two selected jobs.
        """
        skills_a = job_a.get('required_skills', [])
        skills_b = job_b.get('required_skills', [])

        analysis_a = SkillGapAnalyzer.analyze_skill_gap(user_skills, skills_a)
        analysis_b = SkillGapAnalyzer.analyze_skill_gap(user_skills, skills_b)

        return {
            'job_a': {
                'id': job_a.get('id'),
                'title': job_a.get('title'),
                'company': job_a.get('company'),
                'location': job_a.get('location'),
                'experience': job_a.get('experience'),
                'employment_type': job_a.get('employment_type'),
                'salary': job_a.get('salary'),
                'required_skills': skills_a,
                'matched_skills': analysis_a['matched_skills'],
                'missing_skills': analysis_a['missing_skills'],
                'match_percentage': analysis_a['skill_match_percentage']
            },
            'job_b': {
                'id': job_b.get('id'),
                'title': job_b.get('title'),
                'company': job_b.get('company'),
                'location': job_b.get('location'),
                'experience': job_b.get('experience'),
                'employment_type': job_b.get('employment_type'),
                'salary': job_b.get('salary'),
                'required_skills': skills_b,
                'matched_skills': analysis_b['matched_skills'],
                'missing_skills': analysis_b['missing_skills'],
                'match_percentage': analysis_b['skill_match_percentage']
            },
            'common_skills': sorted(list(set(analysis_a['matched_skills']).intersection(set(analysis_b['matched_skills']))))
        }
