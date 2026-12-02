from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "app" / "data"
DB_PATH = Path(os.getenv("TRACEX_DB_PATH", str(DATA_DIR / "tracex.db")))
SEED_PATH = DATA_DIR / "seed_cases.json"

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
APP_VERSION = "4.8.2"
API_PREFIX = "/api"
