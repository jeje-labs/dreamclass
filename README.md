# Dreamclass · 몽몽이와 해몽이

**[3D 뷰어와 사진 모음 열기](https://jeje-labs.github.io/dreamclass/)** · [제자리 걷기 바로 보기](https://jeje-labs.github.io/dreamclass/#walk)

주황 후드를 쓴 멘티 **몽몽이**와 둥근 안경을 쓴 대학생 멘토 **해몽이**를 Three.js로 만들었습니다.

<p align="center">
  <a href="docs/examples/studio.png"><img src="docs/examples/studio.png" width="510" alt="노란 가방을 멘 몽몽이와 옆에서 미소 짓는 해몽이의 전신 렌더"></a>
</p>

### 동작 미리보기

| 대기 · 눈 깜빡임 | 대화 · 시선과 손짓 | 인사 · 손 흔들기 |
| :---: | :---: | :---: |
| ![몽몽이가 잠깐 눈을 감는 모습](docs/examples/blink.jpg) | ![해몽이가 손바닥을 펼쳐 설명하고 몽몽이가 올려다보는 모습](docs/examples/talk.jpg) | ![두 캐릭터가 손을 흔드는 모습](docs/examples/wave.jpg) |

<details>
<summary>각도별 캐릭터와 영혼 모습 보기</summary>

![몽몽이와 해몽이의 정면, 사선, 옆면, 뒷모습과 표정](docs/examples/angles.png)

![별빛에 둘러싸여 눈을 감고 떠 있는 두 캐릭터의 영혼](docs/examples/spirits.png)

![1일차부터 4일차까지의 영혼 장면 예시](docs/examples/spirit-days.png)

</details>

## 3D 뷰어

위 링크를 열면 설치 없이 캐릭터를 움직일 수 있습니다. **사진 모음**에서는 전신, 동작, 각도별 모습과 영혼 이미지를 볼 수 있습니다. 사진을 선택하면 크게 보거나 원본을 저장할 수 있습니다.

### 오프라인 HTML 만들기

Node.js 24와 npm을 설치한 뒤 저장소의 최상위 폴더에서 다음 명령을 실행하세요.

```sh
npm ci
npm run viewer
```

WebGL 2를 지원하는 브라우저에서 생성된 `3D.html` 파일을 여세요. 화면을 드래그하면 시점을 돌릴 수 있고, 마우스 휠로 확대하거나 축소할 수 있습니다.

**동작**에서 대기, 말하기, 인사, 제자리 걷기, 주고받기 중 하나를 선택하세요. **자세 조절**에서 캐릭터를 고른 뒤 슬라이더를 움직이면 재생이 멈춥니다. 이때 손바닥 방향, 손가락 움직임, 시선, 고개 각도를 각각 조절할 수 있습니다.

영상도 함께 보려면 `npm run viewer -- ./media`처럼 영상 폴더 경로를 지정하세요. 해당 폴더의 `motion.mp4`, `idle.mp4`, `wave.mp4`, `walk.mp4`, `comparison.mp4` 중 존재하는 파일만 오프라인 HTML에 포함됩니다. 공개 페이지에서는 3D 동작과 사진만 제공합니다.

### 합성용 영혼 영상 만들기

[기본 영혼과 일차별 장면을 미리 보세요.](https://jeje-labs.github.io/dreamclass/#spirits) 기본 영혼은 눈을 감고 두 팔을 펼친 채 천천히 떠다닙니다. 몽몽이와 해몽이의 기본형과 반짝이 버전을 따로 제공합니다.

![몽몽이와 해몽이의 기본 영혼과 반짝이 버전](docs/examples/spirit-motion.png)

영혼 장면은 `npm run spirits`로 렌더링합니다. 기본 영혼 4개, 1~4일차 장면 13개, 단체 장면 3개가 `spirit-video/`에 투명 알파가 포함된 ProRes 4444 `.mov` 파일로 생성됩니다. 기본 영혼과 일차별 영상은 720×720, 단체 영상은 960×540입니다. 모두 30fps로 5초 동안 재생됩니다. 남색 배경은 미리보기에만 표시됩니다. Chrome과 FFmpeg가 필요합니다. 프레임별 투명 PNG는 `.cache/spirit-video/`에 저장되며, 영상 파일과 PNG는 저장소에 올리지 않습니다.

```sh
npm run spirits
```

특정 장면만 만들 때는 장면 ID를 뒤에 붙입니다.

```sh
node src/spirit-render.mjs mongmong-spirit mongmong-sparkles haemong-spirit haemong-sparkles
node src/spirit-render.mjs day2-whisper day3-dreaming day4-spirit
```

첫 인터뷰는 두 캐릭터가 같은 사람의 귀를 향해 몸을 숙이고 차례로 응원합니다. 화면 왼쪽으로 다가가는 장면은 `day2-whisper.mov`, 오른쪽으로 다가가는 장면은 `day2-whisper-right.mov`입니다. 1.8초에 몽몽이의 입이 인터뷰하는 분의 귀 옆에 오도록 영상을 배치해 주세요. 3.7초에 해몽이가 그 자리를 이어받습니다.

### 음악과 효과음

Python 3과 NumPy, FFmpeg가 필요합니다. 영혼 영상 렌더링을 마친 뒤 아래 순서로 실행해 주세요.

```sh
python3 src/camp_audio.py
python3 src/camp_foley.py
python3 src/camp_preview.py
```

- `camp-audio/bgm/`에 일차별 음악 4곡이 편집용 WAV와 감상용 MP3로 저장됩니다.
- `camp-audio/sync/`의 5초짜리 WAV는 같은 이름의 MOV와 시작점을 맞춰 주세요. `day2-sleep`에서는 2.4초와 2.8초에 어깨를 두드립니다. 인터뷰에는 대사 없이 숨소리만 담았습니다.
- `camp-audio/sfx/`에서 어깨 두드리기, 떠오르기, 별빛 효과음을 따로 고를 수 있습니다.
- `camp-audio/preview.mp4`는 소리가 포함된 35초 미리보기입니다. 이후 `npm run viewer`를 실행하면 오프라인 HTML의 **영상** 탭에도 포함됩니다.

## 출력 명령

| 명령 | 결과 | 필요한 환경 |
| --- | --- | --- |
| `npm run animate` | 두 캐릭터의 개별 및 합본 애니메이션 GLB | Node.js |
| `npm run preview -- Wave` | 손을 흔드는 8초 무음 영상 | animate 실행 후 Chrome과 FFmpeg |
| `uv run --script src/preview.py` | Blender 동작 파일 | animate 실행 후 uv |
| `npm run models` | 정지 자세 GLB | Node.js |
| `npm run stills` | 투명 PNG와 Blender 스튜디오 파일 | models 실행 후 uv |
| `npm run sheets` | 각도별 시트와 영혼 PNG | stills 실행 후 Node.js |

영상을 출력할 때는 `Wave` 대신 `Idle`, `Talk`, `Walk`, `Demo`를 지정할 수 있습니다. 말하기 동작에서는 미리 설정한 리듬에 맞춰 입 모양이 바뀝니다.

## 코드 구성

- `src/characters.mjs`에서 얼굴, 옷, 팔과 다리를 조립합니다.
- `src/rig.mjs`에서 목과 관절의 회전축, 소매와 손가락 변형을 지정합니다.
- `src/gait.mjs`에서 캐릭터의 다리 길이와 발이 닿는 위치에 맞춰 무릎과 발목의 각도를 계산합니다.
- `src/motion.mjs`에서 시선, 고개, 손짓의 순서와 속도를 조절합니다.
- `src/controls.mjs`에서 뷰어 조작과 동작 전환을 관리합니다.
- `src/spirit-scenes.mjs`에서 캠프 일차별 영혼 장면과 투명 캐릭터 연출을 관리합니다.
- `src/spirit-render.mjs`에서 촬영 영상에 합성할 투명 알파 영상을 출력합니다.
