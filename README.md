# Autogram

Autogram is a private, locally hosted Telegram automation bot that connects Telegram, Notion, and `yt-dlp`.

It allows the owner to:

- save links to a Notion database directly from Telegram;
- download online media as MP3 audio or MP4 video;
- store downloaded files on the local computer;
- restrict all commands to one authorized Telegram user.

The application runs entirely on your own computer. The Telegram bot remains online only while the Python process is running and the computer has an internet connection.

## Features

### Save links to Notion

Send a link to the bot with the `/note` command:

```text
/note https://example.com
```

You may also include a description:

```text
/note https://example.com Useful reference
```

Autogram validates the URL and creates a new page in the configured Notion database.

### Download media

Download a video as MP4:

```text
/save video https://example.com/video
```

Download audio as MP3:

```text
/save audio https://example.com/video
```

Downloaded files are stored in:

```text
downloads/
├── mp3/
└── mp4/
```

### Owner-only access

The bot checks the Telegram user ID of every command sender. Only the user configured through `OWNER_USER_ID` can use the bot.

## Available commands

| Command | Description |
|---|---|
| `/check` | Check whether the bot is online |
| `/help` | Display the available commands |
| `/note <link> [description]` | Save a link to Notion |
| `/save audio <link>` | Download media as MP3 |
| `/save video <link>` | Download media as MP4 |

## How it works

```text
Telegram
   |
   v
python/bot.py
   |
   +---- /note ----> python/runner.py
   |                     |
   |                     v
   |                js/index.js
   |                     |
   |                     v
   |                 Notion API
   |
   +---- /save ----> python/downloader.py
                         |
                         v
                       yt-dlp
                         |
                         v
                 Local downloads folder
```

## Project structure

```text
Autogram/
├── autorun/
│   └── autorun.bat       # Starts the bot on Windows
├── data/
│   └── links.txt         # Optional batch-input file
├── js/
│   ├── config-test.js
│   ├── config.js         # Node.js environment configuration
│   ├── helpers.js        # URL, file, and Notion helpers
│   └── index.js          # Notion CLI entry point
├── python/
│   ├── bot.py            # Telegram bot entry point
│   ├── config.py         # Python environment configuration
│   ├── downloader.py     # MP3 and MP4 downloads
│   └── runner.py         # Runs the Node.js Notion script
├── example.env
├── package.json
├── package-lock.json
└── requirements.txt
```

## Requirements

Install the following software before setting up Autogram:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 18 or later
- [Python](https://www.python.org/) 3.10 or later
- [FFmpeg](https://ffmpeg.org/) available in your system `PATH`
- a Telegram account
- a Notion account

FFmpeg is required when `yt-dlp` converts downloaded media to MP3.

The included startup script is designed for Windows. The application code itself may also run on macOS or Linux, but the startup commands will be different.

## Installation

### 1. Clone the repository

Open PowerShell or Command Prompt:

```powershell
git clone https://github.com/Zadkiel-qvux/Autogram.git
cd Autogram
```

### 2. Install Node.js dependencies

From the project root:

```powershell
npm install
```

This installs the Notion client, Axios, Cheerio, and dotenv packages defined in `package.json`.

### 3. Create a Python virtual environment

```powershell
py -m venv .venv
```

Activate it:

```powershell
.venv\Scripts\activate
```

Install the Python dependencies:

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Install FFmpeg

One option on Windows is Winget:

```powershell
winget install Gyan.FFmpeg
```

Close and reopen the terminal after installation, then verify:

```powershell
ffmpeg -version
```

The command must work before MP3 downloads can be converted successfully.

## Telegram configuration

### 1. Create a bot

1. Open Telegram.
2. Start a conversation with `@BotFather`.
3. Run `/newbot`.
4. Follow the prompts to choose a name and username.
5. Copy the bot token provided by BotFather.

Keep this token private.

### 2. Find your Telegram user ID

You need your numeric Telegram user ID, not your username.

You can obtain it from a Telegram user-ID bot such as `@userinfobot`, or by temporarily logging `update.effective_user.id` in the application.

This value is used by Autogram to prevent other Telegram users from executing commands.

## Notion configuration

### 1. Create an internal integration

1. Open the Notion integrations page.
2. Create a new internal integration.
3. Select the workspace that contains your target database.
4. Copy the integration secret.

Keep the integration secret private.

### 2. Create or prepare the database

The current code expects the Notion data source to contain these properties with the exact names and types:

| Property | Notion type | Purpose |
|---|---|---|
| `Name` | Title | Stores the optional description |
| `File / Link` | Files & media | Stores the submitted URL as an external file |

Property names are case-sensitive. Rename the database properties or update `js/helpers.js` if your schema differs.

### 3. Connect the integration to the database

Open the database in Notion and add the integration through the database connection or sharing menu. Creating an integration alone does not give it access to the database.

### 4. Get the database or data-source ID

Open the database as a full page and copy its URL.

Depending on the current Notion API and database configuration, Autogram uses the configured value as a `data_source_id` when creating pages. Enter the ID associated with the target data source in `NOTION_DATABASE_ID`.

## Environment variables

Create `.env` from the provided template.

In Command Prompt:

```cmd
copy example.env .env
```

In PowerShell:

```powershell
Copy-Item example.env .env
```

Edit `.env`:

```dotenv
# ------------------ TELEGRAM -------------------
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
OWNER_USER_ID=your_numeric_telegram_user_id

# ------------------ NOTION API -----------------
NOTION_TOKEN=your_notion_integration_secret
NOTION_DATABASE_ID=your_notion_data_source_id

# ------------------ LLM TOKEN ------------------
OPENAI_API_KEY=

# ------------------ FILE PATH ------------------
LINKS_FILE_PATH=data/links.txt
LOGS_DIR=logs
DOWNLOADS_DIR=downloads
```

### Variable reference

| Variable | Required | Description |
|---|---:|---|
| `TELEGRAM_BOT_TOKEN` | Yes | Token created by BotFather |
| `OWNER_USER_ID` | Yes | Numeric ID of the authorized Telegram user |
| `NOTION_TOKEN` | Yes | Notion internal integration secret |
| `NOTION_DATABASE_ID` | Yes | ID of the target Notion data source |
| `OPENAI_API_KEY` | No | Present in the template but not currently used |
| `LINKS_FILE_PATH` | No | Batch-input file; defaults to `data/links.txt` |
| `LOGS_DIR` | No | Log directory setting; not currently used by the bot |
| `DOWNLOADS_DIR` | No | Download root; defaults to `downloads` |

Never commit `.env`. It is already excluded by `.gitignore`.

## Running Autogram

### Run the Telegram bot

From the project root:

```powershell
.venv\Scripts\python.exe python\bot.py
```

A successful start keeps the terminal process active. Open your bot in Telegram and run:

```text
/check
```

Stop the bot with `Ctrl+C`.

### Run with the included batch file

Double-click:

```text
autorun\autorun.bat
```

Or run it from the terminal:

```powershell
autorun\autorun.bat
```

The batch file changes to the project root and starts `python/bot.py` with the local virtual environment.

## Running the Notion module directly

The Node.js component can be used without Telegram.

Save one link:

```powershell
node js/index.js single "https://example.com" "Example description"
```

Process links from a text file:

```powershell
node js/index.js batch "data/links.txt"
```

The batch file should contain one URL per line:

```text
https://example.com
https://github.com
https://notion.so
```

Blank lines and lines beginning with `#` are ignored.

## Start automatically on Windows

Autogram includes `autorun/autorun.bat`, which can be launched through Windows Task Scheduler.

1. Open **Task Scheduler**.
2. Select **Create Task**.
3. On the **General** tab, enter a name such as `Autogram Telegram Bot`.
4. Enable **Run whether user is logged on or not** if appropriate.
5. On the **Triggers** tab, create an **At log on** or **At startup** trigger.
6. On the **Actions** tab, select **Start a program**.
7. Set **Program/script** to the full path of:

```text
C:\path\to\Autogram\autorun\autorun.bat
```

8. Set **Start in** to:

```text
C:\path\to\Autogram
```

9. Save the task and test it with **Run**.

The computer must remain powered on and connected to the internet for the bot to stay available.

## Troubleshooting

### `Missing required environment variable`

Confirm that:

- the file is named exactly `.env`;
- it is located in the project root;
- all required values are present;
- values are not surrounded by unnecessary quotation marks.

### `Node.js was not found`

Verify:

```powershell
node --version
```

Reinstall Node.js or add it to the Windows `PATH`.

### Notion returns an authorization or object-not-found error

Confirm that:

- `NOTION_TOKEN` is correct;
- the integration has access to the target database;
- `NOTION_DATABASE_ID` identifies the correct data source;
- the database contains `Name` and `File / Link` with the expected types.

### MP3 conversion fails

Verify:

```powershell
ffmpeg -version
```

FFmpeg must be installed and available in `PATH`.

### The bot does not reply

Check that:

- the terminal running `python/bot.py` is still open;
- `TELEGRAM_BOT_TOKEN` is valid;
- `OWNER_USER_ID` matches your numeric Telegram user ID;
- your computer has internet access;
- no second process is polling the same Telegram bot token.

Unauthorized users receive no response by design.

### A download fails

Some websites block automated downloads or require authentication. Run the same URL directly with `yt-dlp` to inspect the detailed error:

```powershell
.venv\Scripts\python.exe -m yt_dlp "https://example.com/video"
```

## Security notes

- Do not publish `.env`.
- Do not expose your Telegram bot token or Notion integration secret.
- Keep `OWNER_USER_ID` configured so the bot remains private.
- Download only content you are authorized to access and store.
- Review downloaded files before opening them.

## Current limitations

- The application must run on an active computer.
- Only one Telegram owner is supported.
- Download success depends on the source website and `yt-dlp` support.
- No cloud deployment configuration is included.
- `OPENAI_API_KEY` is defined in the environment template but is not currently used.
- The supplied Windows startup script does not write logs to a file.

## License

The project currently declares the ISC license in `package.json`. Add a standalone `LICENSE` file if you intend to distribute the project publicly.

## Author

Developed by [Zadkiel-qvux](https://github.com/Zadkiel-qvux).
