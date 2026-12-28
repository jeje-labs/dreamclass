# Dreamclass · 몽몽이와 해몽이

**[3D 뷰어](https://jejelabs.com/dreamclass/)** · [사진 모음](https://jejelabs.com/dreamclass/#gallery) · [일차별 장면과 편집 노트](https://jejelabs.com/dreamclass/notes/) · [제자리 걷기](https://jejelabs.com/dreamclass/#walk)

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

영상도 함께 보려면 `npm run viewer -- ./media`처럼 영상 폴더 경로를 지정하세요. 해당 폴더의 `motion.mp4`, `idle.mp4`, `wave.mp4`, `walk.mp4`, `comparison.mp4` 중 존재하는 파일만 오프라인 HTML에 포함됩니다. 공개 페이지에서는 3D 동작, 예시 사진, 장면별 편집 코멘트를 볼 수 있습니다.

### 합성용 영혼 영상 만들기

[기본 영혼과 일차별 장면을 미리 보세요.](https://jeje-labs.github.io/dreamclass/#spirits) 기본 영혼은 눈을 감고 두 팔을 펼친 채 천천히 떠다닙니다. 몽몽이와 해몽이의 기본형과 반짝이 버전을 따로 제공합니다.

![몽몽이와 해몽이의 기본 영혼과 반짝이 버전](docs/examples/spirit-motion.png)

영혼 장면은 `npm run spirits`로 렌더링합니다. 기본 영혼 7개, 1~4일차 장면 16개, 단체 장면 3개가 `spirit-video/`에 투명 알파가 포함된 ProRes 4444 `.mov` 파일로 생성됩니다. 영혼 비행과 입소, 드림팀, 점심·저녁은 1080×1080, 단체 탭 영상은 960×540, 나머지 영상은 720×720입니다. 모두 30fps로 5초 동안 재생됩니다. 남색 배경은 미리보기에만 표시됩니다. Chrome과 FFmpeg가 필요합니다. 프레임별 투명 PNG는 `.cache/spirit-video/`에 저장되며, 영상 파일과 PNG는 저장소에 올리지 않습니다.

```sh
npm run spirits
```

특정 장면만 만들 때는 장면 ID를 뒤에 붙입니다.

```sh
node src/spirit-render.mjs mongmong-spirit mongmong-sparkles haemong-spirit haemong-sparkles
node src/spirit-render.mjs day2-whisper day3-dreaming day4-spirit
```

[영혼이 날아가는 장면](https://jejelabs.com/dreamclass/notes/#flight-mongmong)은 눈을 감고 팔을 펼친 채 가까이 다가왔다가 하늘로 멀어집니다. 몽몽이(`flight-mongmong`)는 오른쪽 위로, 해몽이(`flight-haemong`)는 왼쪽 위로 날아갑니다. 둘이 함께 날아가는 장면(`flight-together`)에서는 서로를 향해 살짝 기울었다가 나란히 떠납니다.

각 장면의 기본 MOV에는 손끝과 발밑에서 이어지는 별빛이 있습니다. `-clean.mov`에는 영혼의 은은한 빛만 남겨 두었습니다. 두 버전 모두 `camp-audio/sync/`에서 장면 ID와 같은 이름의 WAV를 첫 프레임에 맞춰 주세요.

```sh
node src/spirit-render.mjs flight-mongmong flight-haemong flight-together
```

[캠프 입소](https://jejelabs.com/dreamclass/notes/#day1-luggage)에서는 몽몽이가 손잡이를 당기고 해몽이가 뒤에서 캐리어를 받쳐 줍니다. `node src/spirit-render.mjs day1-luggage`로 두 가지 투명 영상을 함께 생성합니다.

- `day1-luggage.mov`에는 발밑에 빛나는 계단이 있습니다.
- `day1-luggage-clean.mov`에는 두 캐릭터와 캐리어만 있습니다. 실제 계단에 합성할 때는 5초 동안 여섯 칸을 오르도록 영상의 위치를 오른쪽 위로 옮겨 주세요.
- 두 버전 모두 `camp-audio/sync/day1-luggage.wav`를 첫 프레임에 맞추면 발걸음과 바퀴 소리가 동작에 맞춰 재생됩니다.

드림팀 만들기(`day1-team.mov`)에서는 몽몽이 다섯과 해몽이 한 명이 손을 잡고 원을 그립니다. 1일차 음악의 여섯 박자에 맞춰 세 번씩 양쪽으로 움직입니다. 투명 영상을 이어 붙이면 같은 동작이 반복됩니다.

식사 장면에는 공용 식탁과 두 의자, 식기가 함께 들어 있습니다. 점심(`day1-lunch.mov`)에는 몽몽이가 먼저 볶음밥을 먹고, 저녁(`day1-dinner.mov`)에는 해몽이가 먼저 수프를 식혀 먹습니다. 두 장면은 각각 같은 이름의 WAV와 시작점을 맞춰 주세요.

첫 인터뷰는 두 캐릭터가 같은 사람의 귀를 향해 몸을 숙이고 차례로 응원합니다. 화면 왼쪽으로 다가가는 장면은 `day2-whisper.mov`, 오른쪽으로 다가가는 장면은 `day2-whisper-right.mov`입니다. 1.8초에 몽몽이의 입이 인터뷰하는 분의 귀 옆에 오도록 영상을 배치해 주세요. 3.7초에 해몽이가 그 자리를 이어받습니다.

전공 박람회는 두 영상을 따로 합성할 수 있습니다.

- `day2-pharmacy-haemong.mov`에는 책상과 의자가 포함됩니다. 해몽이가 설명을 듣다가 2.04~2.72초에 약사 가운을 입습니다.
- `day2-pharmacy-mongmong.mov`에는 몽몽이만 등장합니다. 화면에서 멘토 얼굴 오른쪽에 두고 1.7초에 반바지 밑부분이 어깨선에 닿도록 맞춰 주세요. 어깨가 움직이면 이 지점을 따라 영상 위치를 조절해 주세요.

### 장면별 편집 노트

[기본 영혼](https://jejelabs.com/dreamclass/notes/#solo) · [1일차](https://jejelabs.com/dreamclass/notes/#day1) · [2일차](https://jejelabs.com/dreamclass/notes/#day2) · [3일차](https://jejelabs.com/dreamclass/notes/#day3) · [4일차](https://jejelabs.com/dreamclass/notes/#day4) · [단체](https://jejelabs.com/dreamclass/notes/#group)

공개용 노트는 `node src/editing-guide.mjs --public`으로 생성합니다. 카드가 화면에 보이면 5초씩 무음으로 반복됩니다. **소리 듣기**를 누르면 선택한 장면만 처음부터 한 번 소리가 나고 다시 무음으로 돌아갑니다. **음원 출처**에서 사용한 곡과 구간, 효과음 출처를 확인할 수 있습니다. 카드의 일시정지 버튼을 누르면 다시 재생할 때까지 정지합니다. **3D로 크게 보기**를 선택하면 해당 장면으로 바로 이동합니다.

미리보기는 `python3 src/notes_previews.py`로 생성합니다. 편집용 MOV에서 만든 512×436, 30fps 무음 MP4가 `camp-audio/notes/`에 저장됩니다. 아래의 음원 제작 단계를 마치면 배경음악과 효과음이 들어간 MP4가 `camp-audio/listen/`에 생성됩니다. 공개 페이지는 이 파일을 복사한 JejeLabs 웹 저장소의 `public/dreamclass/notes/listen/`에 있는 미리보기만 재생합니다. 편집용 원본과 개별 음원, 개인 메모는 로컬에 보관합니다.

영혼 장면을 모두 렌더링한 뒤 `node src/editing-guide.mjs`를 실행하면 대표 이미지와 코멘트가 담긴 `편집노트.html`과 편집자가 메모를 남길 수 있는 `장면목록.csv`가 생성됩니다. 노트는 프로젝트 폴더에 두고 열어 주세요. 영상과 음원은 같은 폴더 아래의 `spirit-video/`, `camp-audio/`를 참조합니다.

자막 후보는 캐릭터의 한마디를 제안한 문구입니다. 실사 인터뷰 인용문이나 녹음된 대사가 아닙니다. 코멘트에 적힌 시간은 각 누끼 영상의 시작점을 기준으로 합니다.

### 음악과 효과음

Python 3, NumPy, Node.js, curl, FFmpeg가 필요합니다. 영혼 영상 렌더링을 마친 뒤 아래 순서로 실행해 주세요. 최초 실행 시 Kenney의 생활 효과음 8개와 라이선스를 다운로드합니다.

```sh
python3 src/camp_audio.py
python3 src/camp_foley.py
python3 src/camp_cues.py
python3 src/notes_previews.py
python3 src/camp_soundtrack.py
python3 src/camp_preview.py
node src/editing-guide.mjs
node src/editing-guide.mjs --public
```

- `camp-audio/dreamclass-youtube.zip`에는 26개 장면의 합본과 효과음, 원곡 4개, 공통 효과음 3개, 2분 10초짜리 모아보기와 음원 출처표, 설명란 예시, 원본 라이선스가 들어 있습니다.
- `camp-audio/mix/`의 WAV를 영상 첫 프레임에 맞추면 카드에서 들리는 배경음악과 효과음을 그대로 사용할 수 있습니다. 여러 컷에 걸쳐 한 곡을 사용하려면 합본 대신 `bgm/`과 `sync/`를 따로 편집해 주세요.
- 배경음악은 프로젝트에서 AI의 도움을 받아 작곡하고 코드로 합성했습니다. 6개 장면의 옷깃, 책, 발걸음 효과음은 [Kenney Vleugels의 RPG Audio](https://kenney.nl/assets/rpg-audio)에서 가져왔습니다. [원본 라이선스](https://raw.githubusercontent.com/rowink/CC0-Sounds-Web/d1ec58d4340219a8c0f6b1e3b10a6738ff57478f/public/sounds/kenney_rpgaudio/License.txt)와 [CC0 1.0 안내](https://creativecommons.org/publicdomain/zero/1.0/deed.ko)를 확인할 수 있습니다. 상업적 사용과 편집이 가능하며 출처 표시는 선택입니다.
- 촬영 현장의 다른 음악은 별도로 권리를 확인해 주세요. [YouTube Studio 업로드 검토](https://support.google.com/youtube/answer/57407?hl=ko)와 [AI 사용 공개 안내](https://support.google.com/youtube/answer/14328491?hl=ko)를 참고해 주세요.

- `camp-audio/bgm/`에 일차별 음악 4곡이 편집용 WAV와 감상용 MP3로 저장됩니다.
- `camp-audio/sync/`의 5초짜리 WAV는 같은 이름의 MOV와 시작점을 맞춰 주세요. `day2-sleep`에서는 2.4초와 2.8초에 어깨를 두드립니다. 귓속말 장면에는 대사 없이 숨소리만 담았습니다.
- `camp-audio/sfx/`에서 어깨 두드리기, 떠오르기, 별빛 효과음을 따로 고를 수 있습니다.
- `camp-audio/preview.mp4`는 소리가 포함된 60초 미리보기입니다. `camp-audio/meals-preview.mp4`에는 점심과 저녁이 차례로 나옵니다. `camp-audio/team-preview.mp4`에서는 드림팀의 동작을 볼 수 있습니다. `camp-audio/whisper-preview.mp4`에서는 양방향 귓속말을 5초씩 볼 수 있습니다. `camp-audio/pharmacy-preview.mp4`는 전공 박람회의 두 장면을 5초씩 보여 드립니다. 다섯 영상 모두 `npm run viewer`를 실행하면 오프라인 HTML의 **영상** 탭에 포함됩니다.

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
