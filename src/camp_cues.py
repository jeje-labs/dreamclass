"""Complete the ten remaining five-second cues using original sound design and CC0 effects."""
from subprocess import check_output, run

from camp_audio import OUTPUT, RATE, np, place, play, room, save, silence
from camp_foley import air, cloth_tap

REVISION = "d1ec58d4340219a8c0f6b1e3b10a6738ff57478f"
PACK = f"rowink/CC0-Sounds-Web/{REVISION}/public/sounds/kenney_rpgaudio"
SOURCE = "https://raw.githubusercontent.com/" + PACK
LICENSE = SOURCE + "/License.txt"
CC0 = "https://creativecommons.org/publicdomain/zero/1.0/deed.ko"
ASSETS = OUTPUT / "sources" / "Kenney-RPG-Audio"
SAMPLES = {
    "day1-registration": ["cloth1"],
    "day1-welcome": ["cloth2", "cloth3"],
    "day2-study": ["bookPlace1", "bookFlip1"],
    "day3-stutter": ["cloth4", "cloth2"],
    "day3-dreaming": ["footstep00", "footstep01"],
    "day4-change": ["cloth1"],
}


def asset(name):
    path = ASSETS / name
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        run(["curl", "--retry", "3", "-fsSL", SOURCE + "/" + name,
             "-o", path.with_suffix(".part")], check=True)
        path.with_suffix(".part").replace(path)
    return path


def sample(name):
    path = asset("Audio/" + name + ".ogg")
    pcm = check_output(["ffmpeg", "-v", "error", "-i", path, "-af",
                        "highpass=f=85,lowpass=f=7700,silenceremove=start_periods=1:"
                        "start_duration=0.004:start_threshold=-48dB:start_silence=0.01",
                        "-ar", str(RATE), "-ac", "1", "-f", "f32le", "-"])
    signal = np.frombuffer(pcm, dtype="<f4")
    return signal / np.max(np.abs(signal))


def floating():
    for mentor, name in enumerate(["mongmong", "haemong"]):
        track = silence(5)
        place(track, air(2.5, 110, 950), 0.05, 0.02, -0.22)
        place(track, air(2.1, 210, 1250), 2.48, 0.009, 0.26)
        play(track, 0.22, 62 if mentor else 69, 0.057, "warmth", 3.9)
        save(room(track, 0.19), "sync/" + name + "-spirit", 0.073)
        stars = silence(5)
        place(stars, track, 0, 0.58)
        for onset, pitch, pan in [(0.4, 81, -0.3), (1.37, 86, 0.29), (3.15, 78, 0.04)]:
            play(stars, onset, pitch - 12 * mentor, 0.065, "glass", 1.7, pan)
        save(room(stars, 0.18), "sync/" + name + "-sparkles", 0.112)


def interview(track, fabric):
    place(track, fabric, 0.62, 0.046, -0.24)
    for onset in (0.95, 1.76, 2.61):
        place(track, cloth_tap(93), onset, 0.07, -0.24)
        place(track, cloth_tap(76), onset + 0.16, 0.042, -0.24)


def welcome(track, left, right):
    for onset, sound, pan in [(0.71, right, 0.37), (1.23, left, -0.37), (2.71, right, 0.37)]:
        place(track, sound, onset, 0.05, pan)
        place(track, air(0.37, 260, 1480), onset, 0.008, pan)


def study(track, book, page):
    place(track, book, 0.31, 0.054, -0.15)
    place(track, page, 1.23, 0.064, 0.13)
    for onset, length in [(2.61, 0.17), (2.85, 0.29), (3.2, 0.13), (3.49, 0.35)]:
        place(track, air(length, 1250, 4700), onset, 0.007, 0.18)


def conversation(track, left, right):
    for onset, sound, pan in [(0.59, left, -0.34), (2.47, right, 0.34)]:
        place(track, sound, onset, 0.059, pan)
        place(track, air(0.55, 270, 1250), onset + 0.22, 0.012, pan)


def dance(track, left, right):
    for index in range(8):
        onset = index * 60 / 96
        pan = 0.26 if index % 2 else -0.26
        place(track, right if index % 2 else left, onset, 0.092, pan)
        place(track, air(0.32, 180, 1140), onset + 0.16, 0.012, pan)


def change(track, fabric):
    place(track, fabric, 0.73, 0.043, -0.24)
    place(track, air(1.15, 140, 970), 1.18, 0.012, -0.18)
    play(track, 1.9, 74, 0.028, "glass", 2.1, 0.2)


if __name__ == "__main__":
    license_text = asset("License.txt").read_text()
    if "Creative Commons Zero, CC0" not in license_text:
        raise ValueError("Expected Kenney RPG Audio CC0 license")
    floating()
    for scene, arrange in {
        "day1-registration": interview, "day1-welcome": welcome, "day2-study": study,
        "day3-stutter": conversation, "day3-dreaming": dance, "day4-change": change,
    }.items():
        cue = silence(5)
        arrange(cue, *(sample(name) for name in SAMPLES[scene]))
        save(room(cue, 0.055), "sync/" + scene, 0.12 if scene == "day3-dreaming" else 0.067)
