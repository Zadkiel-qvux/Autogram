import subprocess
import sys
from config import ROOT_DIR, MP3_DOWNLOADS_DIR, MP4_DOWNLOADS_DIR

def download_video_mp4(url: str) -> tuple[bool, str, str]:
    MP4_DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)

    output_template = MP4_DOWNLOADS_DIR / "%(title)s [%(id)s].%(ext)s"

    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "yt_dlp",
            "-o",
            str(output_template),
            "--print",
            "after_move:filepath",
            "--no-warnings",
            url,
        ],
        cwd=ROOT_DIR,
        capture_output=True,
        text=True,
        timeout=300,
    )

    if result.returncode == 0:
        saved_file_path = result.stdout.strip().splitlines()[-1]
        return True, result.stdout, saved_file_path

    return False, result.stderr, ""


def download_audio_mp3(url: str) -> tuple[bool, str, str]:
    MP3_DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)

    output_template = MP3_DOWNLOADS_DIR / "%(title)s [%(id)s].%(ext)s"

    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "yt_dlp",
            "-x",
            "--audio-format",
            "mp3",
            "--audio-quality",
            "0",
            "-o",
            str(output_template),
            "--print",
            "after_move:filepath",
            "--no-warnings",
            url,
        ],
        cwd=ROOT_DIR,
        capture_output=True,
        text=True,
        timeout=300,
    )

    if result.returncode == 0:
        saved_file_path = result.stdout.strip().splitlines()[-1]
        return True, result.stdout, saved_file_path

    return False, result.stderr, ""

## TEST
if __name__ == "__main__":

    url_test = "https://youtu.be/dQw4w9WgXcQ"

    success, message, path = download_audio_mp3(url_test)

    if success:
        print(f"[OK] MP3 downloaded successfully. Path to file: {path}")
    else:
        print(f"[ERROR] Failed to download MP3. Message: {message}")

    success, message, path = download_video_mp4(url_test)

    if success:
        print(f"[OK] MP4 downloaded successfully. Path to file: {path}")
    else:
        print(f"[ERROR] Failed to download MP4. Message: {message}")