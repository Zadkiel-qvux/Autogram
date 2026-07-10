from __future__ import annotations
import subprocess

import config

JS_PROJECT_DIR = config.ROOT_DIR / "js"
JS_ENTRY_FILE = JS_PROJECT_DIR / "index.js"


def run_save_script(link: str, desc: str) -> tuple[bool, str]:
    """
    Run the Node.js Notion script with the given link.

    Returns:
        (success, message)
    """
    try:
        result = subprocess.run(
            ["node", str(JS_ENTRY_FILE), "single", link, desc],
            cwd=JS_PROJECT_DIR,
            capture_output=True,
            text=True,
            timeout=60,
        )

        stdout = result.stdout.strip()
        stderr = result.stderr.strip()

        if result.returncode == 0:
            return True, stdout or "Saved successfully"

        return False, stderr or stdout or "Node.js script failed without output"

    except subprocess.TimeoutExpired:
        return False, "Node.js script timed out after 60 seconds"

    except FileNotFoundError:
        return False, "Node.js was not found. Make sure Node.js is installed and available in PATH."

    except Exception as exc:
        return False, f"Failed to run Node.js script: {exc}"
    

# Fixed input testing
if __name__ == '__main__':
    test_url = "youtube.com"
    test_message = run_save_script(test_url)
    print(test_message)