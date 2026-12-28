"""Create one sound-enabled preview per scene, a review reel and a documented WAV pack."""
import csv
import json
from pathlib import Path
from typing import NamedTuple
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

from camp_audio import OUTPUT, RATE, np
from camp_cues import ASSETS, CC0, LICENSE, SAMPLES, SOURCE

LISTEN = OUTPUT / "listen"
CREDITS = OUTPUT / "음원출처.csv"
DESCRIPTION = OUTPUT / "유튜브-설명란.txt"
CODE = "https://github.com/jeje-labs/dreamclass/blob/main/src/"
MIX = OUTPUT / "mix"
GUIDE = OUTPUT / "음원-사용법.txt"
PLAN = {
    "solo": (1, 0), "day1": (1, 5), "day2": (2, 0), "day3": (3, 5), "day4": (4, 32),
    "flight-mongmong": (1, 20), "flight-haemong": (1, 25), "flight-together": (4, 35),
    "day3-stutter": (2, 20), "group-talk": (2, 25), "group-dance": (3, 10),
    "group-bye": (4, 40),
}


class Scene(NamedTuple):
    key: str
    title: str
    sound: str
    score: str
    track: str
    offset: int


def scenes():
    script = """
        import { spiritDays } from './src/spirit-scenes.mjs';
        import { scores, sceneNote } from './src/scene-notes.mjs';
        const days = spiritDays.map(({id, scenes}) => [id, scenes.map(([key, title]) =>
            [key, title, sceneNote(key).sound])]);
        console.log(JSON.stringify({days, scores}));
    """
    info = json.loads(check_output(["node", "--input-type=module", "-e", script]))
    for day, entries in info["days"]:
        for index, (key, title, sound) in enumerate(entries):
            day_number, start = PLAN.get(key, PLAN.get(day, (None, 0)))
            offset = start if key in PLAN else start + index * 5
            score, track, *_ = info["scores"][day_number - 1]
            yield Scene(key, title, sound, score, track, offset)


def read_audio(path, offset=0):
    data = check_output(["ffmpeg", "-v", "error", "-ss", str(offset), "-i", path, "-t", "5",
                         "-ac", "2", "-ar", str(RATE), "-f", "f32le", "-"])
    return np.frombuffer(data, dtype="<f4").reshape(5 * RATE, 2)


def balance(wave, target, ceiling):
    rms = np.sqrt(np.mean(wave ** 2))
    gain = min(10 ** (target / 20) / rms, ceiling / np.max(np.abs(wave)))
    return wave * gain


def mix(key, score, offset):
    music = read_audio(OUTPUT / "bgm" / (score + ".wav"), offset)
    effect = read_audio(OUTPUT / "sync" / (key + ".wav"))
    bed = balance(music, -23 if score == "day3-dreaming" else -26, 0.47)
    bed[:4800] *= np.linspace(0, 1, 4800)[:, None]
    bed[-21600:] *= np.linspace(1, 0, 21600)[:, None]
    return bed + balance(effect, -30, 0.33)


def encode(key, wave):
    run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2",
         "-i", "-", "-c:a", "pcm_s24le", MIX / (key + ".wav")],
        input=wave.astype("<f4").tobytes(), check=True)
    run(["ffmpeg", "-v", "error", "-y", "-i", OUTPUT / "notes" / (key + ".mp4"),
         "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-",
         "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac",
         "-b:a", "192k", "-movflags", "+faststart", LISTEN / (key + ".mp4")],
        input=wave.astype("<f4").tobytes(), check=True)


def credits(scene, number):
    key, title, sound, score, track, offset = scene
    files = SAMPLES.get(key, [])
    sources = " | ".join(SOURCE + "/Audio/" + name + ".ogg" for name in files)
    origin = "드림클래스 프로젝트 자체 합성"
    if files:
        origin += " + Kenney Vleugels · RPG Audio (CC0 1.0)"
    floating = key.startswith(("mongmong-", "haemong-"))
    script = "camp_cues.py" if files or floating else "camp_foley.py"
    return [number, title, f"{5*(number-1)}초", track, "bgm/" + score + ".wav", offset,
            CODE + "camp_audio.py", sound, "sync/" + key + ".wav", origin, CODE + script,
            sources, LICENSE if files else "", CC0 if files else "", "mix/" + key + ".wav"]


def credit_text():
    return (
        "배경음악 · 드림클래스 겨울캠프 프로젝트 자체 제작 (AI 보조 작곡 및 코드 합성)\n"
        "첫 만남 / 귀 기울이는 시간 / 드리밍나이트 / 마지막 인사\n"
        "효과음 · 드림클래스 겨울캠프 프로젝트 자체 합성 및 편집\n"
        "일부 생활 효과음 · Kenney Vleugels (Kenney.nl), RPG Audio, CC0 1.0\n"
        "https://kenney.nl/assets/rpg-audio\n" + CC0 + "\n"
    )


def archive(rows):
    DESCRIPTION.write_text(credit_text(), encoding="utf-8")
    GUIDE.write_text("""드림클래스 겨울캠프 · 유튜브 편집용 음원

sound-preview.mp4에서 26개 장면을 5초씩 순서대로 확인하세요.
미리 듣기와 같은 소리를 사용하려면 mix 폴더의 WAV를 같은 이름의 MOV 첫 프레임에 맞춰 주세요.
음악을 길게 이어 쓰려면 bgm 원곡과 sync 효과음을 각각 배치하세요. mix와 동시에 쓰면 소리가 겹칩니다.
-clean으로 끝나는 MOV는 같은 장면의 기본 WAV와 맞습니다.
sfx에는 별빛, 떠오르는 소리, 어깨 두드리는 소리만 따로 담았습니다. 공통 효과음도 프로젝트 코드로 합성했습니다.

음원출처.csv에는 장면별 음악 구간, 효과음 제작 코드, 사용한 외부 원본 파일과 라이선스가 있습니다.
Kenney Vleugels의 RPG Audio 효과음은 CC0 1.0으로 상업적 사용과 편집이 가능하며 표시는 선택입니다.
유튜브-설명란.txt는 예시입니다. 최종 편집에 사용한 곡과 효과음만 남겨 주세요.
촬영 현장의 음악은 별도로 권리를 확인하고 게시 전 YouTube Studio 저작권 검토를 확인해 주세요.
https://support.google.com/youtube/answer/57407?hl=ko
https://support.google.com/youtube/answer/14328491?hl=ko
""", encoding="utf-8")
    with CREDITS.open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.writer(stream)
        writer.writerow(["번호", "장면", "모아보기 시작", "프로젝트 배경음악", "음악 파일", "음악 시작(초)",
                         "작곡·합성 코드", "효과음 설명", "효과음 파일", "효과음 출처", "효과음 코드",
                         "외부 원본 파일", "동봉 라이선스 원문", "이용 조건", "음악과 효과음 합본"])
        writer.writerows(rows)
    with ZipFile(OUTPUT / "dreamclass-youtube.zip", "w", ZIP_DEFLATED, compresslevel=3) as bundle:
        for file in [CREDITS, DESCRIPTION, GUIDE, ASSETS / "License.txt", OUTPUT / "sound-preview.mp4"]:
            bundle.write(file, file.relative_to(OUTPUT))
        for folder in ["bgm", "sync", "sfx", "mix"]:
            for file in sorted((OUTPUT / folder).glob("*.wav")):
                bundle.write(file, file.relative_to(OUTPUT))


def soundtrack():
    LISTEN.mkdir(exist_ok=True)
    MIX.mkdir(exist_ok=True)
    rows, videos, sources = [], [], {}
    with TemporaryDirectory() as tmp:
        audio = Path(tmp) / "mix.f32"
        with audio.open("wb") as stream:
            for number, scene in enumerate(scenes(), 1):
                key, _, _, score, track, offset = scene
                wave = mix(key, score, offset)
                sources[key] = {"track": track, "offset": offset,
                                "samples": [name + ".ogg" for name in SAMPLES.get(key, [])]}
                encode(key, wave)
                stream.write(wave.astype("<f4").tobytes())
                videos.append((OUTPUT / "notes" / (key + ".mp4")).resolve())
                rows.append(credits(scene, number))
        playlist = Path(tmp) / "videos.txt"
        playlist.write_text("".join(f"file '{file}'\n" for file in videos))
        run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", playlist,
             "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", audio, "-c:v", "copy",
             "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
             OUTPUT / "sound-preview.mp4"], check=True)
    (OUTPUT / "preview-sources.json").write_text(json.dumps(sources, ensure_ascii=False, indent=2))
    archive(rows)


if __name__ == "__main__":
    soundtrack()
