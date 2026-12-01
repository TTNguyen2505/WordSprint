"""Generate 21:9 thumbnails for the stages in the application seed."""

import base64
import binascii
import io
import json
import os
from pathlib import Path
import sqlite3
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
MODEL = "@cf/black-forest-labs/flux-1-schnell"
SIZE = (1260, 540)
SCENES = {
    "Family": "a welcoming family home with relatives spending time together",
    "Food": "a colorful spread of familiar foods, fruit, and vegetables",
    "Shopping": "a lively market with shops, baskets, and colorful products",
    "Travel": "a journey with luggage, landmarks, and a scenic destination",
    "Technology": "a modern workspace with computers and digital devices",
    "Environment": "a landscape with forests, clean energy, and wildlife",
    "Society": "a diverse community gathering in a vibrant public square",
}


def seeded_stages(root):
    with sqlite3.connect(":memory:") as database:
        database.executescript((root / "backend" / "sql" / "schema.sql").read_text(encoding="utf-8"))
        database.executescript((root / "backend" / "sql" / "seed_app_data.sql").read_text(encoding="utf-8"))
        return database.execute(
            "SELECT s.stage_id, t.topic_name, s.cefr_level "
            "FROM stages s JOIN topics t ON t.topic_id = s.topic_id ORDER BY s.stage_id"
        ).fetchall()


def generate_image(account_id, token, topic, level):
    scene = SCENES.get(topic, f"a scene illustrating the topic {topic!r}")
    prompt = (
        f"A colorful flat illustration for an English vocabulary game: {scene}. "
        f"Theme: {topic}, level: {level}. Bold outlines, simple shapes, "
        "wide panoramic composition, important details centered, no text or lettering."
    )
    url = (
        "https://api.cloudflare.com/client/v4/accounts/"
        f"{quote(account_id, safe='')}/ai/run/{MODEL}"
    )
    request = Request(
        url,
        data=json.dumps({"prompt": prompt}).encode("utf-8"),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=120) as response:
            result = json.load(response)
    except HTTPError as error:
        raise RuntimeError(f"Cloudflare request for {topic} {level} failed: HTTP {error.code}") from error
    if not result.get("success"):
        raise RuntimeError(f"Cloudflare request for {topic} {level} failed: {result.get('errors')}")
    encoded = result.get("result", {}).get("image")
    if not isinstance(encoded, str) or not encoded:
        raise RuntimeError(f"Cloudflare returned no image for {topic} {level}")
    try:
        return base64.b64decode(encoded, validate=True)
    except binascii.Error as error:
        raise RuntimeError(f"Cloudflare returned invalid image data for {topic} {level}") from error


def generate_thumbnails(root, stages, account_id, token, generate=generate_image):
    directory = root / "storage" / "images" / "stage_thumbnails"
    for stage_id, topic, level in stages:
        path = directory / f"stage_{stage_id}.png"
        if path.exists():
            with Image.open(path) as image:
                if image.format != "PNG" or image.width * 9 != image.height * 21:
                    raise ValueError(f"Existing thumbnail is not a 21:9 PNG: {path}")
                image.verify()
            print(f"Skipping existing thumbnail: {path}", flush=True)
            continue
        if not account_id or not token:
            raise ValueError("CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN must be set.")

        print(f"Generating thumbnail for stage {stage_id}: {topic} {level}...", flush=True)
        image_data = generate(account_id, token, topic, level)
        with Image.open(io.BytesIO(image_data)) as image:
            thumbnail = ImageOps.fit(image.convert("RGB"), SIZE, method=Image.Resampling.LANCZOS)
            png = io.BytesIO()
            thumbnail.save(png, format="PNG")
        directory.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as output:
            try:
                output.write(png.getvalue())
            except OSError:
                output.close()
                path.unlink(missing_ok=True)
                raise
        print(f"Saved {path}", flush=True)


def main():
    try:
        stages = seeded_stages(ROOT)
        if not stages:
            raise ValueError("No stages found in the application seed.")
        generate_thumbnails(
            ROOT, stages, os.environ.get("CLOUDFLARE_ACCOUNT_ID"), os.environ.get("CLOUDFLARE_API_TOKEN")
        )
    except (OSError, sqlite3.Error, ValueError, RuntimeError, URLError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())