"""Create muted, small preview clips from the local 5-second transparent masters."""
from pathlib import Path
from subprocess import run

OUTPUT = Path("camp-audio/notes")
SIZE = "512x436"


def encode(source):
    target = OUTPUT / f"{source.stem}.mp4"
    composition = (
        "[1:v]format=rgba,scale=512:436:force_original_aspect_ratio=decrease:"
        "force_divisible_by=2:flags=lanczos[scene];"
        "[0:v][scene]overlay=(W-w)/2:(H-h)/2:shortest=1:format=rgb,format=yuv420p[preview]"
    )
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi",
         "-i", f"color=0x192741:s={SIZE}:r=30:d=5", "-i", source,
         "-filter_complex", composition, "-map", "[preview]", "-an",
         "-c:v", "libx264", "-preset", "medium", "-crf", "19",
         "-movflags", "+faststart", "-frames:v", "150", target], check=True)
    print(target, flush=True)


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True, parents=True)
    for movie in sorted(Path("spirit-video").glob("*.mov")):
        if not movie.stem.endswith("-clean"):
            encode(movie)
