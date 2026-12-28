# Dreamclass · 몽몽이와 해몽이

Three.js로 몽몽이와 해몽이의 3D 모델과 동작을 생성한다. 영상, 이미지, 모델과 뷰어 완성본은 로컬에서 출력한다.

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
