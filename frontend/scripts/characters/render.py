"""Draws the character pictures with Chrome's graphics and saves them as WebP.

    python frontend/scripts/characters/render.py                      every picture
    python frontend/scripts/characters/render.py auto --frames warm-0 only some
"""

import argparse
import io
import shutil
import subprocess
import tempfile
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
PICTURES = HERE.parents[1] / "public" / "characters"
CHROME = next(
    path
    for path in (
        shutil.which("chrome"),
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    )
    if path and Path(path).exists()
)


class Desk(SimpleHTTPRequestHandler):
    """Serves the renderer to Chrome and takes the finished pictures back."""

    finished = threading.Event()
    error = ""
    out = PICTURES
    width = 480

    def log_message(self, *_):
        pass

    def do_POST(self):
        body = self.rfile.read(int(self.headers["Content-Length"]))
        if self.path == "/log":
            text = body.decode()
            if text.startswith("time"):
                print(text, flush=True)
            else:
                Desk.error = "" if text == "done" else text
                Desk.finished.set()
            self.answer()
            return
        _, _, person, frame = self.path.split("/")
        picture = Image.open(io.BytesIO(body)).convert("RGBA")
        picture = picture.resize((self.width, self.width), Image.Resampling.LANCZOS)
        folder = self.out / person
        folder.mkdir(parents=True, exist_ok=True)
        picture.save(folder / f"{frame}.webp", quality=82, method=6)
        print(person, frame, flush=True)
        self.answer()

    def answer(self):
        self.send_response(204)
        self.end_headers()


def main():
    options = argparse.ArgumentParser()
    options.add_argument("people", nargs="*")
    options.add_argument("--frames")
    options.add_argument("--size", type=int, default=640)
    options.add_argument("--samples", type=int, default=2)
    options.add_argument("--width", type=int, default=480)
    options.add_argument("--out", type=Path, default=PICTURES)
    chosen = options.parse_args()
    Desk.out, Desk.width = chosen.out, chosen.width

    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Desk, directory=HERE))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    query = f"size={chosen.size}&samples={chosen.samples}"
    if chosen.people:
        query += "&people=" + ",".join(chosen.people)
    if chosen.frames:
        query += "&frames=" + chosen.frames
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        started = time.time()
        browser = subprocess.Popen(
            [
                CHROME,
                "--headless=new",
                "--no-first-run",
                "--enable-gpu",
                "--use-angle=gl",
                "--disable-gpu-watchdog",
                f"--user-data-dir={profile}",
                f"http://127.0.0.1:{server.server_port}/render.html?{query}",
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        try:
            while not Desk.finished.wait(1):
                if browser.poll() is not None:
                    raise SystemExit("Chrome closed before finishing")
        finally:
            browser.terminate()
            browser.wait()
        print(f"{time.time() - started:.0f} seconds")
    if Desk.error:
        raise SystemExit(Desk.error)


if __name__ == "__main__":
    main()
