"""Five-second sound layers aligned to picture, plus individual edit points."""
from camp_audio import np, TAU, breeze, place, play, room, save, silence, timeline


def air(length, low, high):
    time = timeline(length)
    return breeze(length, low, high) * np.sin(time * np.pi / length) ** 2.7


def cloth_tap(pitch):
    time = timeline(0.28)
    attack = 1 - np.exp(-time * 850)
    thud = np.sin(TAU * pitch * time) * np.exp(-time * 47)
    fleece = breeze(0.28, 210, 1020) * np.exp(-time * 42)
    fibres = breeze(0.28, 960, 4800) * np.exp(-time * 68)
    return attack * (0.53 * thud + 0.39 * fleece + 0.12 * fibres)


def waking():
    taps = silence(0.89)
    for at, pitch in [(0, 188), (0.4, 167)]:
        place(taps, cloth_tap(pitch), at, 0.8 if at else 0.67)
        place(taps, air(0.13, 410, 2450), at, 0.056)
    save(room(taps, 0.035), "sfx/shoulder-taps", 0.33)
    track = silence(5)
    for start in (0.01, 1.52):
        place(track, air(1.07, 280, 1070), start, 0.014, -0.3)
    place(track, air(1.22, 150, 780), 0.23, 0.022, 0.26)
    place(track, taps, 2.4, 1, -0.14)
    place(track, air(0.26, 550, 2280), 2.88, 0.031, -0.31)
    play(track, 3.11, 74, 0.034, "glass", 1.8, -0.24)
    save(room(track, 0.059), "sync/day2-sleep", 0.175)


def whisper():
    track = silence(5)
    place(track, air(1.11, 160, 930), 0.09, 0.07, 0.52)
    place(track, air(1.05, 230, 1350), 0.38, 0.05, -0.2)
    # Two soft, unvoiced cues leave the interview intelligible.
    for start, formant in [(1.38, 2460), (2.81, 1820)]:
        for offset, gain, length in [(0, 0.042, 0.38), (0.26, 0.03, 0.24), (0.54, 0.038, 0.5)]:
            place(track, air(length, 770, formant), start + offset, gain, -0.55)
    place(track, air(0.62, 240, 920), 2.41, 0.031, -0.15)
    place(track, air(0.55, 180, 990), 4.31, 0.035, 0.12)
    save(room(track, 0.064), "sync/day2-whisper", 0.048)
    save(track[:, ::-1].copy(), "sync/day2-whisper-right", 0.048)


def glow():
    swell = silence(1.9)
    place(swell, air(1.45, 110, 940), 0, 0.083, 0.12)
    play(swell, 0.05, 62, 0.11, "warmth", 1.8, -0.16)
    save(room(swell), "sfx/float-in", 0.17)
    light = silence(2.62)
    for start, pitch, level, pan in [(0, 81, 0.21, -0.35), (0.27, 86, 0.13, 0.36),
                                     (0.81, 78, 0.09, 0.11)]:
        play(light, start, pitch, level, "glass", 1.7, pan)
    save(room(light, 0.23), "sfx/starlight", 0.144)
    track = silence(5)
    place(track, swell, 0.03, 0.33, -0.22)
    place(track, light, 0.93, 0.56, 0.11)
    place(track, air(1.4, 180, 1170), 3.39, 0.006)
    save(track, "sync/group-bye", 0.15)
    save(track, "sync/day4-spirit", 0.15)


def group():
    track = silence(5)
    for index, start in enumerate([0.14, 1.66, 3.18]):
        pan = 0.48 * (index - 1)
        place(track, air(0.52, 230, 1210), start, 0.039, pan)
        place(track, air(0.34, 370, 1690), start + 0.56, 0.02, pan)
    save(track, "sync/group-talk", 0.025)
    dance = silence(5)
    for beat in range(8):
        place(dance, air(0.46, 170, 990), 0.02 + beat * 0.625, 0.044, (-1)**beat * 0.32)
    save(dance, "sync/group-dance", 0.022)


if __name__ == "__main__":
    waking()
    whisper()
    glow()
    group()
