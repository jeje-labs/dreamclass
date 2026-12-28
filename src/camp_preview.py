"""Build the local review reel from the actual ProRes alpha clips and 48 kHz tracks."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess

AUDIO = Path("camp-audio")
SCENES = [
    ("mongmong-sparkles", "day1-arrival", 0),
    ("day1-team", "day1-arrival", 5),
    ("day1-lunch", "day1-arrival", 10),
    ("day1-dinner", "day1-arrival", 15),
    ("day2-sleep", "day2-listening", 0),
    ("day2-whisper", "day2-listening", 5),
    ("day2-whisper-right", "day2-listening", 10),
    ("day2-pharmacy-haemong", "day2-listening", 15),
    ("day2-pharmacy-mongmong", "day2-listening", 20),
    ("group-talk", "day2-listening", 25),
    ("group-dance", "day3-dreaming", 10),
    ("group-bye", "day4-farewell", 40),
]


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def review_clip(stage, scene, score, offset):
    cue = AUDIO / "sync" / (scene + ".wav")
    if scene == "mongmong-sparkles":
        cue = AUDIO / "sfx/starlight.wav"
    transition = "" if scene == "day1-team" else (
        "fade=t=in:d=0.15:color=0x192741,fade=t=out:st=4.83:d=0.17:color=0x192741,"
    )
    picture = (
        "[1:v]format=rgba,scale=-2:720:flags=lanczos[actors];"
        "[0:v][actors]overlay=(W-w)/2:0:format=rgb:shortest=1,"
        f"{transition}format=yuv420p[picture];"
    )
    sound = (
        "[2:a]atrim=duration=5,asetpts=PTS-STARTPTS,volume=0.79,"
        "afade=t=in:d=0.08,afade=t=out:st=4.52:d=0.48[bed];"
        "[bed][3:a]amix=inputs=2:duration=first:normalize=0[mix]"
    )
    ffmpeg("-f", "lavfi", "-i", "color=0x192741:s=1280x720:r=30:d=5",
           "-i", f"spirit-video/{scene}.mov", "-ss", str(offset),
           "-i", AUDIO / "bgm" / (score + ".wav"), "-i", cue,
           "-filter_complex", picture + sound, "-map", "[picture]", "-map", "[mix]",
           "-c:v", "libx264", "-preset", "fast", "-crf", "17",
           "-c:a", "pcm_s24le", "-t", "5", stage / (scene + ".mov"))


def excerpt(preview, scene, filename, duration=10):
    index = next(i for i, (name, *_) in enumerate(SCENES) if name == scene)
    ffmpeg("-ss", str(5 * index), "-i", preview, "-t", str(duration), "-vf", "crop=720:720",
           "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "aac",
           "-b:a", "256k", "-movflags", "+faststart", AUDIO / filename)


def reel():
    with TemporaryDirectory(prefix="dreamclass-reel-") as directory:
        stage = Path(directory)
        for scene in SCENES:
            review_clip(stage, *scene)
        playlist = stage / "reel.txt"
        playlist.write_text("".join(f"file '{name}.mov'\n" for name, *_ in SCENES))
        preview = AUDIO / "preview.mp4"
        ffmpeg("-f", "concat", "-i", playlist, "-c:v", "copy", "-c:a", "aac",
               "-b:a", "256k", "-movflags", "+faststart", preview)
        excerpt(preview, "day1-team", "team-preview.mp4", duration=5)
        excerpt(preview, "day1-lunch", "meals-preview.mp4")
        excerpt(preview, "day2-whisper", "whisper-preview.mp4")
        excerpt(preview, "day2-pharmacy-haemong", "pharmacy-preview.mp4")


if __name__ == "__main__":
    reel()
