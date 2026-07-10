import os
from pathlib import Path  
import asyncio
from telegram import Update
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    ContextTypes,
)

import config
from runner import run_save_script
from downloader import download_video_mp4, download_audio_mp3

# -----------------------------   ACCESS GUARD   ------------------------------

def _is_authorized(update: Update) -> bool:
    """
    Single-user gate. Only the owner Telegram user can use the bot.
    """
    user = update.effective_user

    if user is None or config.OWNER_USER_ID is None:
        return False

    return user.id == config.OWNER_USER_ID


# -----------------------------   COMMAND HANDLERS   ------------------------------

# Function that handles /check command
async def check(update: Update, context: ContextTypes.DEFAULT_TYPE):
    if not _is_authorized(update):
        return
    
    await update.message.reply_text('Hi Vincent! Autogram is online. How can I help?')

# Function that handles /help command
async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not _is_authorized(update):
        return
    
    await update.message.reply_text(
        f"/check to see if I am online\n\n"
        f"/note + <link> + <text> to save a single link to your Notion database.\n"
        f"Addtionally, you can add a description after the link. Default will be 'none'\n"
        f"For example: /note https://example.com random note\n\n"
        f"/save + <media format> + <link> to download a video locally to your device\n\n"
        f":> Shall we get to work?"
    )

async def note_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not _is_authorized(update):
        return

    if not context.args:
        await update.message.reply_text(
            "Please provide a link.\n" \
            "Example:\n/note https://example.com"
        )
        return

    link = context.args[0]
    desc = " ".join(context.args[1:])

    await update.message.reply_text("Link received~ Checking...")

    success, message = await asyncio.to_thread(run_save_script, link, desc)

    if success:
        await update.message.reply_text(f"Saved successfully.\n{message}")
    else:
        await update.message.reply_text(f"Failed to save link.\n{message}")

async def save_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not _is_authorized(update):
        return

    if not context.args or len(context.args) != 2:
        await update.message.reply_text(
            "[ERROR] Please provide media format and link.\n"
            "------------------------------\n"
            "Example:\n"
            "To download audio (.mp3):\n /save audio https://example.com \n"
            "To download video (.mp4):\n /save video https://example.com \n"
        )
        return
    
    media_format = context.args[0].lower().strip()
    if media_format not in ["audio", "video"]:
        await update.message.reply_text(
            "[ERROR] Invalid format. Please provide either 'audio' or 'video'.\n"
            "------------------------------\n"
            "Example:\n"
            "To download audio (.mp3):\n /save audio https://example.com \n"
            "To download video (.mp4):\n /save video https://example.com \n"
        )
        return
    
    link = context.args[1].strip()
    await update.message.reply_text("Link received~ Starting the download...")

    if media_format == "audio":
        success, message, path = await asyncio.to_thread(download_audio_mp3, link)
    elif media_format == "video":
        success, message, path = await asyncio.to_thread(download_video_mp4, link)

    if success:
        await update.message.reply_text(
            f"[SUCCESS] Media downloaded successfully.\n"
            f"------------------------------\n"
            f"File is located at: {path}")
    else:
        await update.message.reply_text(
            f"[FAIL] Failed to download link.\n"
            f"------------------------------\n"
            f"{message[:3500]}")


# -----------------------------   MAIN   ------------------------------

if __name__ == '__main__':
    # Use your bot token here
    application = ApplicationBuilder().token(config.TELEGRAM_BOT_TOKEN).build()

    application.add_handler(CommandHandler("check", check))
    application.add_handler(CommandHandler("help", help_command))
    application.add_handler(CommandHandler("note", note_command))
    application.add_handler(CommandHandler("save", save_command))

    # Run the bot until you send a signal to stop
    application.run_polling()
