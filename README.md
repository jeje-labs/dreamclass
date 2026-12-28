# Dreamclass · 몽몽이와 해몽이

주황 후드를 쓴 멘티 **몽몽이**와 둥근 안경을 쓴 대학생 멘토 **해몽이**를 Three.js로 만들었다.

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

</details>

## 3D 뷰어

Node.js 24와 npm을 사용한다. 저장소 루트에서 실행한다.

```sh
npm ci
npm run animate
npm run viewer
```

생성된 `3D.html`을 WebGL 2 지원 브라우저에서 연다. 드래그로 회전하고 휠로 확대한다. 대기, 말하기, 인사, 제자리 걷기, 주고받기 동작을 선택할 수 있다. 자세 조절에서 캐릭터를 고른 뒤 슬라이더를 움직이면 현재 자세에서 멈춘다. 손바닥 방향과 손가락, 시선, 고개를 각각 조절할 수 있다.

## 출력 명령

| 명령 | 결과 | 필요한 환경 |
| --- | --- | --- |
| `npm run animate` | 두 캐릭터의 개별 및 합본 애니메이션 GLB | Node.js |
| `npm run preview -- Wave` | 손을 흔드는 8초 무음 영상 | animate 실행 후 Chrome과 FFmpeg |
| `uv run --script src/preview.py` | Blender 동작 파일 | animate 실행 후 uv |
| `npm run models` | 정지 자세 GLB | Node.js |
| `npm run stills` | 투명 PNG와 Blender 스튜디오 파일 | models 실행 후 uv |
| `npm run sheets` | 각도별 시트와 영혼 PNG | stills 실행 후 Node.js |

영상 출력 시 `Wave` 대신 `Idle`, `Talk`, `Walk`, `Demo`를 지정할 수 있다. 말하기는 미리 설정한 리듬으로 입 모양을 바꾼다.

## 코드 구성

- `src/characters.mjs`에서 얼굴, 옷, 팔과 다리를 조립한다.
- `src/rig.mjs`에서 목과 관절의 회전축, 소매와 손가락 변형을 지정한다.
- `src/motion.mjs`에서 시선, 고개, 손짓의 순서와 속도를 조절한다.
- `src/controls.mjs`에서 뷰어 조작과 동작 전환을 관리한다.
