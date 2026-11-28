import os
from app import create_app

app = create_app()

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', '1') == '1'
    print(f"🚀 Starting Smart Job Recommendation API server on http://127.0.0.1:{port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
