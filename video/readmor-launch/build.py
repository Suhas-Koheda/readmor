#!/usr/bin/env python3
"""Render the ReadMor launch film using Cinetic's motion timing primitive."""
from __future__ import annotations

import math
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

# Cinetic is an upstream, separately licensed project. Point CINETIC_ROOT at
# its checkout; motion.sweep supplies the authored staggered arrival curves.
cinetic_root = Path(os.environ.get("CINETIC_ROOT", "/tmp/cinetic"))
sys.path.insert(0, str(cinetic_root / "skills/cinetic-studio/scripts"))
from motion import sweep  # noqa: E402

ROOT = Path(__file__).resolve().parent
W, H, FPS = 1280, 720, 30
DURATION = float(os.environ.get("FILM_SECONDS", "32.2"))
FRAMES = round(DURATION * FPS)
OUT = ROOT / "readmor-launch-x.mp4"

BG = (253, 252, 249)
PAPER = (255, 255, 255)
INK = (38, 38, 38)
MUTED = (112, 112, 112)
LINE = (229, 229, 229)
ORANGE = (255, 94, 31)
ORANGE_DARK = (214, 60, 1)
WARM = (255, 249, 242)
BLUE = (10, 149, 255)
GREEN = (0, 189, 125)

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SCRIPT_FONTS = {k: ROOT / "fonts" / f"{k}.ttf" for k in (
    "devanagari", "bengali", "tamil", "telugu", "kannada", "malayalam",
    "gujarati", "gurmukhi", "oriya"
)}


def font(size, bold=False, script=None):
    if script:
        return ImageFont.truetype(str(SCRIPT_FONTS[script]), size)
    return ImageFont.truetype(FONT_B if bold else FONT, size)


def ease(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def pop(t, start, duration=0.55):
    return float(sweep(t, [start], [duration], attack=.34)[0])


def text(draw, xy, value, size, color=INK, bold=False, anchor=None, script=None):
    draw.text(xy, value, fill=color, font=font(size, bold, script), anchor=anchor)


def rounded(draw, box, radius=18, fill=PAPER, outline=LINE, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def pill(draw, x, y, label, fill, ink, size=18, padx=14, height=38):
    f = font(size, True)
    tw = draw.textbbox((0, 0), label, font=f)[2]
    w = tw + padx * 2
    draw.rounded_rectangle((x, y, x + w, y + height), radius=height // 2, fill=fill)
    draw.text((x + padx, y + (height - size) // 2 - 2), label, fill=ink, font=f)
    return w


def card(draw, box, radius=22, fill=PAPER, outline=LINE):
    x0, y0, x1, y1 = box
    draw.rounded_rectangle((x0 + 2, y0 + 6, x1 + 2, y1 + 6), radius=radius,
                           fill=(239, 237, 234))
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=2)


def brand(draw, t):
    # Compact persistent mark, with an orange reading tab that changes position.
    draw.rounded_rectangle((58, 38, 79, 59), radius=6, fill=ORANGE)
    draw.rectangle((64, 44, 73, 46), fill=PAPER)
    draw.rectangle((64, 49, 71, 51), fill=PAPER)
    text(draw, (90, 38), "ReadMor", 20, INK, True)
    text(draw, (1220, 43), "SARVAM AI · READ MORE BOOKS", 12, MUTED, True, "ra")
    # Fine orange progress line reinforces the passage through the film.
    draw.rounded_rectangle((0, 714, int(W * t / DURATION), 720), radius=3, fill=ORANGE)


def caption(draw, line, y=112):
    # One calm, centered read position across the shots.
    draw.rounded_rectangle((W // 2 - 300, y - 20, W // 2 + 300, y + 42), radius=26,
                           fill=(253, 252, 249))
    text(draw, (W // 2, y), line, 27, INK, True, "ma")


def scene_open(draw, t):
    caption(draw, "A word pulls you away.")
    # Editorial book page, then the word is pulled into ReadMor's search field.
    p = pop(t, 0.0)
    x = 340 - int(34 * (1 - p))
    card(draw, (x, 222, x + 600, 596), radius=5, fill=PAPER)
    text(draw, (x + 48, 258), "THE QUIET HOUR", 13, MUTED, True)
    text(draw, (x + 48, 312), "The rain softened the road.", 24, (91, 87, 83))
    text(draw, (x + 48, 357), "We waited beneath the old", 24, (91, 87, 83))
    text(draw, (x + 48, 402), "awning, listening to the", 24, (91, 87, 83))
    text(draw, (x + 48, 447), "evening settle around us.", 24, (91, 87, 83))
    # The unfamiliar word emerges as a movable orange tab.
    if t < 3.25:
        q = pop(t, 1.05, .55)
        bx = x + 291 + int(24 * (1 - q))
        by = 477 - int(42 * ease(max(0, (t - 2.4) / .65)))
        draw.rounded_rectangle((bx, by, bx + 146, by + 48), radius=12, fill=(255, 233, 224))
        text(draw, (bx + 73, by + 24), "languish", 20, ORANGE_DARK, True, "mm")
        if t > 2.55:
            z = ease((t - 2.55) / .65)
            sx, sy = bx + 73, by + 24
            ex, ey = 420, 560
            cx, cy = sx + (ex - sx) * z, sy + (ey - sy) * z
            rr = int(25 * (1 - z))
            if rr > 0:
                draw.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=ORANGE)


def result_card(draw, t, compact=False):
    # Search / dictionary card reused as the central visual anchor.
    y = 205 + (1 - pop(t, 3.1)) * 26
    card(draw, (266, int(y), 1014, int(y) + (compact and 360 or 394)), radius=26)
    rounded(draw, (298, int(y) + 28, 982, int(y) + 90), 18, (249, 247, 246), LINE)
    draw.ellipse((318, int(y) + 49, 338, int(y) + 69), outline=MUTED, width=2)
    draw.line((334, int(y) + 65, 343, int(y) + 74), fill=MUTED, width=2)
    text(draw, (358, int(y) + 43), "languish", 23, INK, True)
    text(draw, (958, int(y) + 45), "↗", 20, ORANGE, True, "ra")
    text(draw, (302, int(y) + 117), "VERB", 12, ORANGE_DARK, True)
    text(draw, (302, int(y) + 145), "to remain in an unpleasant condition", 23, INK, True)
    draw.line((302, int(y) + 193, 978, int(y) + 193), fill=LINE, width=2)
    text(draw, (302, int(y) + 216), "PRONUNCIATION", 11, MUTED, True)
    text(draw, (302, int(y) + 237), "LAN-gwish", 18, INK)
    text(draw, (580, int(y) + 216), "EXAMPLE", 11, MUTED, True)
    text(draw, (580, int(y) + 237), "The plants languished in the heat.", 16, INK)
    pill(draw, 302, int(y) + 288, "105B · meaning", (231, 245, 255), BLUE, 13, 12, 31)
    pill(draw, 482, int(y) + 288, "Mayura · language", (231, 245, 255), BLUE, 13, 12, 31)
    pill(draw, 690, int(y) + 288, "Bulbul · listen", (229, 250, 243), (0, 133, 88), 13, 12, 31)


LANGS = [
    ("English", "A word, understood", "en", None),
    ("Hindi", "शब्द का अर्थ", "hi", "devanagari"),
    ("Bengali", "শব্দের অর্থ", "bn", "bengali"),
    ("Tamil", "சொல்லின் பொருள்", "ta", "tamil"),
    ("Telugu", "పదం యొక్క అర్థం", "te", "telugu"),
    ("Kannada", "ಪದದ ಅರ್ಥ", "kn", "kannada"),
    ("Malayalam", "വാക്കിന്റെ അർത്ഥം", "ml", "malayalam"),
    ("Marathi", "शब्दाचा अर्थ", "mr", "devanagari"),
    ("Gujarati", "શબ્દનો અર્થ", "gu", "gujarati"),
    ("Punjabi", "ਸ਼ਬਦ ਦਾ ਅਰਥ", "pa", "gurmukhi"),
    ("Odia", "ଶବ୍ଦର ଅର୍ଥ", "od", "oriya"),
]


def languages(draw, t):
    caption(draw, "One word. Eleven languages.", y=122)
    text(draw, (W // 2, 168), "English + 10 Indian languages", 16, MUTED, False, "ma")
    # All eleven language names are visible together for a clear hold.
    x0, y0, cw, ch, gx, gy = 125, 220, 318, 76, 22, 16
    arrivals = np.array([5.25 + i * .085 for i in range(len(LANGS))])
    progress = sweep(t, arrivals, np.full(len(LANGS), .52), attack=.28)
    for i, (name, sample, code, script) in enumerate(LANGS):
        col, row = i % 3, i // 3
        x, targety = x0 + col * (cw + gx), y0 + row * (ch + gy)
        q = float(progress[i])
        if q <= 0:
            continue
        yy = int(targety + (1 - q) * 24)
        c = ORANGE if code == "en" else (255, 241, 233) if code == "mr" else (249, 247, 246)
        card(draw, (x, yy, x + cw, yy + ch), radius=15, fill=c,
             outline=ORANGE if code == "en" else LINE)
        text(draw, (x + 17, yy + 14), name, 18, PAPER if code == "en" else INK, True)
        text(draw, (x + cw - 16, yy + 16), sample, 16,
             (255, 241, 233) if code == "en" else MUTED, False, "ra", script)
    # A single held, unambiguous grid rather than a carousel.
    if t > 7.05:
        pill(draw, 970, 632, "ALL AT ONCE", (255, 233, 224), ORANGE_DARK, 12, 13, 30)


def switch_scene(draw, t):
    caption(draw, "Change language. Keep your place.")
    card(draw, (268, 210, 1012, 590), radius=25)
    text(draw, (307, 246), "ONE LOOKUP · RELATED LANGUAGES", 12, MUTED, True)
    # One dropdown contains the choices and changes in place.
    rounded(draw, (306, 285, 584, 344), 16, (249, 247, 246), LINE)
    current = "Hindi" if t < 12.7 else "Marathi"
    text(draw, (330, 302), current, 18, INK, True)
    text(draw, (552, 301), "⌄", 20, ORANGE, True, "ma")
    if 11.95 < t < 13.0:
        rounded(draw, (306, 354, 584, 440), 14, PAPER, LINE, 2)
        text(draw, (327, 367), "Hindi", 16, MUTED)
        rounded(draw, (318, 397, 570, 436), 10, (255, 233, 224))
        text(draw, (327, 407), "Marathi  ✓", 16, ORANGE_DARK, True)
    text(draw, (630, 302), "languish", 26, INK, True)
    draw.line((630, 352, 958, 352), fill=LINE, width=2)
    text(draw, (630, 379), "Hindi", 13, MUTED, True)
    text(draw, (630, 402), "मुरझाना", 23, INK, True, script="devanagari")
    text(draw, (810, 379), "Marathi", 13, MUTED, True)
    text(draw, (810, 402), "निस्तेज होणे", 21, INK, True, script="devanagari")
    pill(draw, 306, 510, "Same word", (231, 245, 255), BLUE, 13, 12, 32)
    pill(draw, 444, 510, "One selector", (255, 233, 224), ORANGE_DARK, 13, 12, 32)


def page_scene(draw, t):
    caption(draw, "Photo. Select a line. Ask.")
    # Page comes in, orange selection traces the actual target, then lifts out.
    p = pop(t, 14.05)
    left = 184 - int((1 - p) * 70)
    card(draw, (left, 218, left + 430, 590), radius=7)
    text(draw, (left + 32, 247), "A PAGE FROM YOUR BOOK", 11, MUTED, True)
    text(draw, (left + 32, 289), "At first, the word", 17, (91, 87, 83))
    text(draw, (left + 32, 321), "seemed to belong to", 17, (91, 87, 83))
    text(draw, (left + 32, 353), "another time. Then", 17, (91, 87, 83))
    text(draw, (left + 32, 385), "the old meaning came", 17, (91, 87, 83))
    text(draw, (left + 32, 417), "back into focus.", 17, (91, 87, 83))
    for j in range(5):
        draw.line((left + 32, 472 + j * 13, left + 340 - j * 14, 472 + j * 13), fill=(224, 221, 216), width=2)
    sel = ease((t - 15.25) / .62)
    if sel > 0:
        draw.rounded_rectangle((left + 25, 377, left + 379, 414), radius=7,
                               fill=(255, 233, 224), outline=ORANGE, width=3)
        pill(draw, left + 270, 352, "SELECTED LINE", (255, 233, 224), ORANGE_DARK, 10, 9, 24)
    if t > 17.0:
        card(draw, (718, 266, 1087, 511), radius=22, fill=WARM, outline=(233, 209, 187))
        pill(draw, 746, 290, "READMOR EXPLAINS", (255, 233, 224), ORANGE_DARK, 11, 11, 27)
        text(draw, (746, 339), "What does this", 18, INK, True)
        text(draw, (746, 365), "sentence mean?", 18, INK, True)
        draw.rounded_rectangle((746, 415, 1058, 474), radius=14, fill=ORANGE)
        text(draw, (902, 443), "Ask about this line  →", 15, PAPER, True, "mm")
    # OCR proof marker kept connected to the photo instead of floating away.
    pill(draw, 190, 615, "DOCUMENT AI · TEXT RECOGNITION", (231, 245, 255), BLUE, 12, 13, 31)


def agent_scene(draw, t):
    caption(draw, "Read it. Ask. Listen.")
    card(draw, (212, 203, 1068, 594), radius=26)
    pill(draw, 251, 235, "READING AGENT", (229, 250, 243), (0, 133, 88), 12, 12, 32)
    text(draw, (251, 291), "The line means the memory", 23, INK, True)
    text(draw, (251, 326), "has returned, suddenly clear.", 23, INK, True)
    text(draw, (251, 379), "Want to look at another meaning?", 16, MUTED)
    # Follow-up prompt enters and links to the answer; a waveform responds to speech.
    q = pop(t, 20.05)
    rounded(draw, (251, 429 + int((1-q)*20), 687, 482 + int((1-q)*20)), 16,
            (249, 247, 246), LINE)
    text(draw, (274, 447 + int((1-q)*20)), "Could it mean a memory?", 16, INK)
    draw.rounded_rectangle((251, 513, 687, 557), radius=22, fill=(255, 233, 224))
    text(draw, (469, 535), "TRY ANOTHER MEANING", 12, ORANGE_DARK, True, "mm")
    # Animated voice bars have a clear speech-led, varied amplitude.
    x0, y0 = 800, 423
    bar_count = 19
    for i in range(bar_count):
        amp = (math.sin(t * 8.2 + i * .72) * .5 + .5)
        height = 12 + int(amp * (38 if (t % 2.8) < 1.95 else 13))
        xx = x0 + i * 11
        draw.rounded_rectangle((xx, y0 - height // 2, xx + 5, y0 + height // 2), radius=3,
                               fill=ORANGE if i % 3 else (255, 158, 125))
    text(draw, (800, 472), "LISTEN IN AN INDIAN VOICE", 12, MUTED, True)
    pill(draw, 800, 510, "Bulbul text-to-speech", (229, 250, 243), (0, 133, 88), 13, 13, 34)
    pill(draw, 800, 558, "Private conversation", (249, 247, 246), MUTED, 12, 13, 31)


def save_scene(draw, t):
    caption(draw, "Save it. Share what you learned.")
    # Three linked outcomes grow from a single saved word.
    cards = [
        (140, 252, 432, 540, "MY BOOKS", "The Quiet Hour", ["languish", "solace", "wistful"]),
        (493, 252, 786, 540, "SHARED GLOSSARY", "Book club · 18 words", ["languish", "tenacious", "lucid"]),
        (848, 252, 1140, 540, "FLASHCARDS", "Ready to practise", ["11 languages", "Examples", "Export ↗"]),
    ]
    for i, (x0, y0, x1, y1, eyebrow, title, lines) in enumerate(cards):
        q = pop(t, 26.05 + i * .16)
        dx = int((1 - q) * (55 if i == 0 else -42 if i == 2 else 0))
        card(draw, (x0 + dx, y0, x1 + dx, y1), radius=21,
             fill=WARM if i == 0 else PAPER)
        text(draw, (x0 + 23 + dx, y0 + 22), eyebrow, 11, ORANGE_DARK if i == 0 else MUTED, True)
        text(draw, (x0 + 23 + dx, y0 + 51), title, 17, INK, True)
        for j, line in enumerate(lines):
            yy = y0 + 112 + j * 52
            draw.rounded_rectangle((x0 + 19 + dx, yy, x1 - 19 + dx, yy + 40), radius=11,
                                   fill=(249, 247, 246))
            text(draw, (x0 + 34 + dx, yy + 11), line, 14,
                 ORANGE_DARK if j == 0 else MUTED, j == 0)
    # Orange thread ties saved notes to shared learning.
    draw.line((433, 394, 490, 394), fill=ORANGE, width=4)
    draw.polygon([(490, 394), (478, 387), (478, 401)], fill=ORANGE)
    draw.line((787, 394, 845, 394), fill=ORANGE, width=4)
    draw.polygon([(845, 394), (833, 387), (833, 401)], fill=ORANGE)
    pill(draw, 505, 584, "YOUR WORDS · YOUR READING", (255, 233, 224), ORANGE_DARK, 12, 14, 32)


def end_scene(draw, t):
    # Hold a clean, unmistakable end card.
    q = pop(t, 30.2, .7)
    cx, cy = W // 2, 331
    r = 31 + int(4 * math.sin(t * 2.2))
    draw.rounded_rectangle((cx - r, cy - r, cx + r, cy + r), radius=14, fill=ORANGE)
    draw.rectangle((cx - 13, cy - 14, cx + 14, cy - 9), fill=PAPER)
    draw.rectangle((cx - 13, cy - 3, cx + 10, cy + 2), fill=PAPER)
    draw.rectangle((cx - 13, cy + 8, cx + 5, cy + 13), fill=PAPER)
    text(draw, (cx, 407), "ReadMor", 62, INK, True, "ma")
    text(draw, (cx, 482), "Understand every word. Stay with the story.", 21, MUTED, False, "ma")
    pill(draw, cx - 83, 538, "SARVAM AI HACKATHON", (255, 233, 224), ORANGE_DARK, 12, 15, 34)


def render_frame(t):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    brand(d, t)
    if t < 3.45:
        scene_open(d, t)
    elif t < 7.35:
        caption(d, "Meaning. Pronunciation. Example.")
        result_card(d, t)
    elif t < 10.95:
        languages(d, t)
    elif t < 14.05:
        switch_scene(d, t)
    elif t < 19.45:
        page_scene(d, t)
    elif t < 25.95:
        agent_scene(d, t)
    elif t < 30.1:
        save_scene(d, t)
    else:
        end_scene(d, t)
    return im


def main():
    if not (ROOT / "voice.wav").is_file():
        raise SystemExit("Missing voice.wav; see README.md for narration setup.")
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264",
           "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
           str(OUT)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(FRAMES):
        frame = render_frame(i / FPS)
        proc.stdin.write(frame.tobytes())
        if i % 180 == 0:
            print(f"rendered {i}/{FRAMES} frames", flush=True)
    proc.stdin.close()
    if proc.wait() != 0:
        raise SystemExit("Video encode failed")
    print(f"Rendered {OUT}")


if __name__ == "__main__":
    main()
