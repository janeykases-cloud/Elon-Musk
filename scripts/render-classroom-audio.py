"""Generate the fixed Mandarin male-voice clips included in the classroom web build."""

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import torch
from kokoro import KPipeline
from opencc import OpenCC


def main():
    lines = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    destination = Path(sys.argv[2])
    destination.mkdir(parents=True, exist_ok=True)

    torch.set_num_threads(4)
    pipeline = KPipeline(lang_code="z", repo_id="hexgrad/Kokoro-82M", device="cpu")
    converter = OpenCC("t2s")
    pause = np.zeros(3000, dtype=np.float32)

    for clip_id, text in lines:
        path = destination / f"{clip_id}.mp3"
        if path.is_file() and path.stat().st_size > 1024:
            continue
        sentences = re.split(r"(?<=[。！？；])|\n+", converter.convert(text))
        audio = []
        for sentence in sentences:
            if not sentence.strip():
                continue
            for _, _, samples in pipeline(sentence.strip(), voice="zm_yunjian", speed=1.0):
                audio.extend((samples.numpy(), pause))
        if not audio:
            raise ValueError(f"No speech produced for {clip_id}")

        pending = path.with_suffix(".tmp")
        subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
             "-f", "f32le", "-ar", "24000", "-ac", "1", "-i", "pipe:0",
             "-b:a", "48k", "-f", "mp3", str(pending)],
            input=np.concatenate(audio).astype("<f4").tobytes(),
            check=True,
        )
        pending.replace(path)
        print(f"Rendered {path.name}", flush=True)


if __name__ == "__main__":
    main()
