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


def major_fair():
    coat = silence(5)
    place(coat, air(0.81, 360, 1930), 1.96, 0.022)
    play(coat, 2.31, 78, 0.13, "glass", 1.9, -0.1)
    play(coat, 2.63, 81, 0.074, "glass", 1.68, 0.17)
    place(coat, air(0.56, 250, 1150), 3.21, 0.008)
    save(room(coat, 0.15), "sync/day2-pharmacy-haemong", 0.108)

    shoulder = silence(5)
    place(shoulder, air(0.96, 180, 1250), 0.08, 0.015, 0.15)
    play(shoulder, 0.26, 81, 0.094, "glass", 1.98)
    place(shoulder, cloth_tap(145), 1.36, 0.112)
    place(shoulder, air(0.68, 410, 1540), 1.94, 0.006)
    save(room(shoulder, 0.1), "sync/day2-pharmacy-mongmong", 0.087)


def flight():
    for role, direction in [('mongmong', 1), ('haemong', -1), ('together', 0)]:
        track = silence(5)
        place(track, air(2.18, 140, 830), 0.06, 0.048, -0.48 * direction)
        place(track, air(1.71, 360, 1920), 0.63, 0.018, -0.23 * direction)
        place(track, air(1.69, 190, 1260), 2.65, 0.042, 0.36 * direction)
        place(track, air(1.42, 670, 2570), 3.16, 0.012, 0.64 * direction)
        save(room(track, 0.12), 'sync/flight-' + role, 0.053, 0.25)


def luggage():
    track = silence(5)
    for step in range(6):
        start = step * 60 / 72
        place(track, cloth_tap(157 + 11 * (step % 2)), start, 0.11, 0.32)
        place(track, cloth_tap(114 + 8 * (step % 2)), start + 0.108, 0.09, -0.32)
        place(track, air(0.32, 170, 1130), start + 0.15, 0.019)
        for offset in [0.055, 0.099]:
            place(track, cloth_tap(223), start + offset, 0.049)
            place(track, air(0.04, 540, 2380), start + offset, 0.013)
    save(room(track, 0.047), 'sync/day1-luggage', 0.071)


def circle_dance():
    track = silence(5)
    for step in range(6):
        start = step * 60 / 72
        pan = -0.32 * np.cos(step * TAU / 6)
        place(track, air(0.55, 250, 1450), start + 0.06, 0.013, pan)
        place(track, cloth_tap(133 + step % 2 * 17), start + 0.78, 0.062, -pan)
    save(room(track, 0.064), "sync/day1-team", 0.047, 0.04)


def spoon_touch(frequency):
    time = timeline(0.37)
    ring = sum(level * np.sin(TAU * time * frequency * ratio) * np.exp(-decay * time)
               for ratio, level, decay in [(1, 0.62, 22), (1.67, 0.26, 31), (2.54, 0.12, 54)])
    impact = breeze(0.37, 650, 3700) * np.exp(-104 * time)
    return (ring + 0.19 * impact) * (1 - np.exp(-850 * time))


def meals():
    for name, dinner in [('lunch', False), ('dinner', True)]:
        track = silence(5)
        for side in [-1, 1]:
            delay = (0.48 if side < 0 else 0) if dinner else (0.44 if side > 0 else 0)
            bite = delay + (2.06 if dinner else 1.53)
            pan = side * 0.38
            tone = 1070 if dinner else 1280
            place(track, air(0.26, 580, 2580), delay + 0.21, 0.011, pan)
            place(track, spoon_touch(tone + 93 * side), delay + 0.37, 0.18, pan)
            if dinner:
                place(track, air(0.64, 410, 1840), delay + 1.12, 0.016, pan)
            place(track, spoon_touch(tone - 73 * side), bite + 1.11, 0.116, pan)
        save(room(track, 0.055), 'sync/day1-' + name, 0.056)


if __name__ == "__main__":
    waking()
    whisper()
    glow()
    group()
    major_fair()
    circle_dance()
    meals()
    luggage()
    flight()
