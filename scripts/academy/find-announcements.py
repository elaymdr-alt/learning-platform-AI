"""
Finds where the spoken line "درس شماره N" is said in a recording, with local Whisper (faster-whisper; no network after
the model is downloaded once). Used by import-batch.mts to cut one recording into lessons.

  find-announcements.py <recording.wav> <window-start>,<window-end> [<window-start>,<window-end> ...]

Prints one JSON object: {"announcements": [{"start": s, "end": s, "text": "..."}], "seconds": s}
`start` is where "درس" begins and `end` where the number ends (seconds in the recording). Only the given windows
are transcribed, which keeps the work to a fraction of the recording.
"""
import json
import os
import re
import sys
import time

from faster_whisper import WhisperModel

MODEL = os.environ.get("LPA_WHISPER_MODEL", "small")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "tools", "whisper-models")

# Whisper (small) often mishears "درس شماره دو" as "درست شما رای دو": the first word starts with "در", the second with "شم" (or "شو", "شا").
NUMBERS = ("یک", "دو", "سه", "چهار", "پنج", "شش", "شیش", "هفت", "هشت", "نه", "ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده", "بیست")


def is_number(token: str) -> bool:
    cleaned = token.strip(" .،,‌")
    return cleaned.isdigit() or cleaned.startswith(NUMBERS) or any(c in "۰۱۲۳۴۵۶۷۸۹" for c in cleaned)


sys.stdout.reconfigure(encoding="utf-8")


def main() -> None:
    path = sys.argv[1]
    windows = [tuple(float(x) for x in w.split(",")) for w in sys.argv[2:]]
    started = time.time()
    model = WhisperModel(MODEL, device="cpu", compute_type="int8", download_root=os.path.normpath(ROOT))
    clips = [value for window in windows for value in window]
    segments, _ = model.transcribe(
        path,
        language="fa",
        word_timestamps=True,
        clip_timestamps=clips,
        condition_on_previous_text=False,
        beam_size=1,
        vad_filter=False,
    )
    words = []
    for segment in segments:
        for word in segment.words or []:
            words.append({"w": word.word.strip(), "start": word.start, "end": word.end})
    found = []
    for i in range(len(words) - 1):
        first, second = words[i]["w"].strip(" .،‌"), words[i + 1]["w"].strip(" .،‌")
        if not (first.startswith("در") and second.startswith(("شم", "شو", "شا", "شه"))):
            continue
        number = words[i + 2] if i + 2 < len(words) and is_number(words[i + 2]["w"]) else None
        end = number["end"] if number is not None else words[i + 1]["end"] + 0.4
        found.append({"start": words[i]["start"], "end": end, "text": " ".join(w["w"] for w in words[i : i + (3 if number else 2)])})
    json.dump({"debug_words": ([f"{w['start']:.1f}:{w['w']}" for w in words] if os.environ.get("LPA_DEBUG") else None), "announcements": found, "seconds": round(time.time() - started, 1), "words": len(words)}, sys.stdout, ensure_ascii=False)


main()
