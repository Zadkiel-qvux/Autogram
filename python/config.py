import os
from pathlib import Path
from dotenv import load_dotenv

# Autogram/
ROOT_DIR = Path(__file__).resolve().parent.parent

ENV_PATH = ROOT_DIR / ".env"
load_dotenv(ENV_PATH)

REQUIRED_ENV_VARS = [
    "TELEGRAM_BOT_TOKEN",
    "OWNER_USER_ID",
]

for key in REQUIRED_ENV_VARS:
    if not os.getenv(key):
        raise RuntimeError(f"[CONFIG ERROR] Missing required environment variable: {key}")

TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
OWNER_USER_ID = int(os.getenv("OWNER_USER_ID")) if os.getenv("OWNER_USER_ID") else None

# ---------------------   LOCAL SAVE DIR   ---------------------------

DOWNLOADS_DIR = ROOT_DIR / os.getenv("DOWNLOADS_DIR", "downloads")

MP3_DOWNLOADS_DIR = DOWNLOADS_DIR / "mp3"
MP4_DOWNLOADS_DIR = DOWNLOADS_DIR / "mp4"

if __name__ == "__main__":
    print("[OK] Config loaded successfully.")
    print("Root directory:", ROOT_DIR)
    print("Owner chat id:", OWNER_USER_ID)
    print("Telegram bot token exists:", bool(TELEGRAM_BOT_TOKEN))
