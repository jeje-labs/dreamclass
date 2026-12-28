"""Original cues and Foley for the winter camp. Requires numpy and FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np

RATE = 48000
OUTPUT = Path("camp-audio")
RANDOM = np.random.default_rng(127)
TAU = 2 * np.pi


def timeline(length):
    return np.arange(round(length * RATE), dtype=np.float64) / RATE


def silence(length):
    return np.zeros((round(length * RATE), 2), dtype=np.float32)


def place(track, sound, start, gain, pan=0):
    index = round(start * RATE)
    count = min(len(track) - index, len(sound))
    if count <= 0:
        return
    mix = sound[:count, None] if sound.ndim == 1 else sound[:count]
    track[index:index + count] += mix * gain * np.sqrt([1 - pan, 1 + pan])


def breeze(length, low, high):
    time = timeline(length)
    spectrum = np.fft.rfft(RANDOM.normal(size=len(time)))
    hz = np.fft.rfftfreq(len(time), 1 / RATE)
    band = np.exp(-(hz / high) ** 2) - np.exp(-(hz / low) ** 2)
    signal = np.fft.irfft(spectrum * band, n=len(time))
    return signal / signal.std()


def note(pitch, length, voice):
    time = timeline(length)
    hz = 440 * 2 ** ((pitch - 69) / 12)
    phase = TAU * hz * time
    if voice == "warmth":
        vibrato = 0.12 * np.sin(23 * time + pitch)
        wave = sum(np.sin(phase * ratio + vibrato + seed)
                   for ratio, seed in [(0.997, 0), (1, 1), (1.0032, 2)])
        wave += 0.34 * np.sin(phase * 2.001)
        return wave * np.sin(np.pi * time / length) ** 1.4 / 2.6
    if voice == "bass":
        wave = np.sin(phase) + 0.23 * np.sin(2 * phase) + 0.07 * np.sin(3 * phase)
        return wave * (1 - np.exp(-time * 32)) * np.exp(-time * 1.55)
    ratios = [1, 2.001, 3.004, 4.012, 5.029, 7.04]
    levels = [1, 0.44, 0.19, 0.11, 0.052, 0.019]
    if voice == "glass":
        ratios, levels = [1, 2.006, 2.712, 4.22], [1, 0.2, 0.085, 0.023]
    wave = np.zeros_like(time)
    for ratio, level in zip(ratios, levels):
        partial = phase * ratio
        decay = 0.88 + ratio * 0.56 + hz / 1250
        wave += level * np.exp(-time * decay) * (np.sin(partial) + 0.45 * np.sin(partial * 1.0016))
    if voice == "felt":
        wave += 0.049 * breeze(length, 180, 1650) * np.exp(-60 * time)
    return wave * (1 - np.exp(-time * (110 if voice == "felt" else 65)))


def play(track, start, pitch, level, voice="felt", length=2.6, pan=0):
    sound = note(pitch, length, voice)
    sound[-2400:] *= np.linspace(1, 0, 2400)
    place(track, sound, start, level, pan)


def room(track, wet=0.17):
    time = timeline(1.8)
    mono = track.mean(axis=1)
    size = 1 << (len(mono) + len(time)).bit_length()
    spectrum = np.fft.rfft(mono, size)
    for channel in range(2):
        impulse = breeze(1.8, 110, 5500) * np.exp(-time * 4.5)
        impulse[:1400] = 0
        impulse /= np.linalg.norm(impulse)
        tail = np.fft.irfft(spectrum * np.fft.rfft(impulse, size), size)
        track[:, channel] += wet * tail[:len(track)]
    return track


def save(track, name, peak=0.48, fade=0.12):
    path = OUTPUT / (name + ".wav")
    path.parent.mkdir(parents=True, exist_ok=True)
    tail = int(RATE * fade)
    track[-tail:] *= np.linspace(1, 0, tail)[:, None]
    track *= peak / max(np.max(np.abs(track)), 0.0001)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE),
                    "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(path)],
                   input=track.astype("<f4").tobytes(), check=True)
    print(path, flush=True)


# The low note is reserved for the bass. The other voices move by small intervals.
VOICINGS = {
    "D": (38, 57, 62, 64, 66), "Bm": (35, 54, 57, 62, 66),
    "G": (43, 54, 59, 62, 69), "A": (40, 55, 57, 61, 64),
    "Em": (40, 55, 59, 62, 66), "F#m": (42, 57, 61, 64, 69),
    "D/F#": (42, 57, 62, 64, 66), "Asus": (45, 55, 59, 62, 64),
}
# Original four-bar phrases. Positions are in quarter notes.
PHRASES = [
    [(1.52, 69), (2.46, 73), (3.1, 74), (5.54, 71), (8.5, 69), (10.1, 66), (13.6, 64)],
    [(0.5, 66), (2.05, 69), (4.6, 71), (6.52, 69), (9.04, 64), (10.55, 66), (12.52, 62)],
    [(0.52, 71), (2, 69), (3.5, 66), (5.6, 64), (8.53, 69), (9.5, 73), (10.58, 71), (12, 69)],
    [(0, 69), (1.52, 66), (4.51, 64), (6.5, 69), (8, 71), (9.46, 73), (12, 74)],
]
SCORES = [
    ("day1-arrival", 72, "D Bm G A D/F# Em G Asus G A Bm D", [0, 1, 3]),
    ("day2-listening", 80, "G D/F# Em Asus Bm F#m G A G Em Asus D", [2, 0, 1]),
    ("day3-dreaming", 96, "Bm G D A G D/F# Em A Bm G D Asus G A Bm D", [0, 2, 1, 3]),
    ("day4-farewell", 64, "G D/F# Em Asus D Bm G A G Em Asus D", [2, 0, 3]),
]


def rhythm(track, start, beat):
    time = timeline(0.45)
    kick = np.sin(TAU * (54 * time + 2.8 * (1 - np.exp(-29 * time))))
    for offset in [0, 2, 2.75]:
        place(track, kick * np.exp(-12 * time), start + beat * offset, 0.22 if offset != 2.75 else 0.09)
    for offset in [1, 3]:
        brush = breeze(0.45, 530, 4300) * np.exp(-21 * time) * (1 - np.exp(-160 * time))
        place(track, brush, start + offset * beat + 0.012, 0.085, 0.17)
    for offset in [0.5, 1.5, 2.5, 3.5]:
        hiss = breeze(0.45, 3700, 7400) * np.exp(-41 * time) * (1 - np.exp(-100 * time))
        place(track, hiss, start + beat * offset, 0.034, -0.35)


def arrange(day, score):
    name, bpm, chords, phrases = score
    progression = chords.split()
    beat = 60 / bpm
    track = silence(len(progression) * 4 * beat)
    for bar, chord in enumerate(progression):
        start = bar * 4 * beat
        bass, *keys = VOICINGS[chord]
        play(track, start, bass, 0.32, "bass")
        for index, pitch in enumerate(keys):
            delay = [0, 0.046, 0.09, 0.15][index]
            if day == 2:
                delay = [0, 0.51, 1.5, 2.52][index] * beat
            play(track, start + delay, pitch, 0.22 - 0.018 * index, pan=(index - 1.5) * 0.21)
            if index < 3 and day != 2:
                play(track, start, pitch, 0.11, "warmth", beat * 5.1, 0.42 - 0.42 * index)
        if bar == len(progression) - 1:
            continue
        if day in (1, 3):
            play(track, start + beat * 2.51, keys[1], 0.15, pan=-0.25)
        if day == 3:
            rhythm(track, start, beat)
            play(track, start + beat * 1.53, keys[2], 0.13, pan=0.34)
            play(track, start + beat * 2, bass + 12, 0.19, "bass")
    for section, phrase in enumerate(phrases):
        for position, pitch in PHRASES[phrase]:
            if day == 2 and position % 4 > 1.9:
                continue
            when = (16 * section + position) * beat
            play(track, when, pitch, 0.19 if day == 2 else 0.29, pan=0.08)
            if day == 4 and position < 4:
                play(track, when + 0.024, pitch + 12, 0.055, "glass", pan=-0.31)
    room(track, 0.12 if day == 3 else 0.21)
    save(track, "bgm/" + name, 0.42, 1.45)
    wav = OUTPUT / "bgm" / (name + ".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-c:a", "libmp3lame",
                    "-b:a", "192k", wav.with_suffix(".mp3")], check=True)


if __name__ == "__main__":
    for day, score in enumerate(SCORES, 1):
        arrange(day, score)
