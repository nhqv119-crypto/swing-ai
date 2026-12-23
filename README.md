# AI 스윙 모션 분석 · iPhone PWA 배포 패키지 (`스윙AI`)

내 골프 스윙과 프로 스윙을 나란히 비교 분석하는 **브라우저 단독 AI 포즈 툴**을
정적 호스팅(GitHub Pages · Cloudflare Pages · Vercel)에 올려 **아이폰 홈 화면에 앱처럼 설치**해 쓰는 패키지입니다.
서버(Python) 없이 아이폰 Safari 안에서 MediaPipe Pose가 **기기 안에서만** 동작합니다.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 앱 본체 (단일 파일 · iOS PWA 메타태그 · safe-area · 모바일 44px 터치 타깃 반영) |
| `manifest.webmanifest` | PWA 매니페스트 (이름 `AI 스윙 모션 분석`, 짧은 이름 `스윙AI`, standalone) |
| `sw.js` | Service Worker (앱 셸 캐시 · HTML은 네트워크 우선 · 교차 출처/CDN 요청은 통과) |
| `.nojekyll` | GitHub Pages에서 Jekyll 처리 없이 정적 파일을 그대로 서빙 |
| `icon-192.png` · `icon-512.png` | PWA 아이콘 (any) |
| `icon-maskable-192.png` · `icon-maskable-512.png` | Android 어댑티브 아이콘용 (maskable, 안전 영역 확보) |
| `apple-touch-icon.png` | iOS 홈 화면 아이콘 (180×180) |
| `favicon.svg` | 브라우저 탭 파비콘 |

---

## 1) GitHub Pages 로 배포 (무료 · 추천)

### 방법 A — 웹 UI에서 업로드 (가장 빠름, 1분)

1. GitHub에서 새 저장소를 만듭니다: `nhqv119-crypto/swing-ai`, **Public**.
2. 저장소 화면에서 **Add file → Upload files** 를 눌러 이 폴더의 파일을 **전부** 끌어다 놓습니다.
   - `.nojekyll` 처럼 점으로 시작하는 파일은 숨김 파일 보기(macOS: `⌘⇧.`)로 함께 선택하세요.
   - 파일은 저장소 **루트(`/`)** 에 올려야 합니다 (하위 폴더에 넣지 마세요).
3. 아래로 스크롤해 **Commit changes**.
4. 저장소의 **Settings → Pages** 로 이동 → **Build and deployment**
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` (또는 `master`) + `/ (root)` → **Save**
5. 1~2분 뒤 `https://nhqv119-crypto.github.io/swing-ai/` 로 열립니다.

### 방법 B — git CLI

```bash
cd swing-motion-ai-pwa
git init -b main
git add -A
git commit -m "feat: swing-motion-ai PWA (iPhone installable)"
git remote add origin https://github.com/nhqv119-crypto/swing-ai.git
git push -u origin main
```

푸시 후 **Settings → Pages → Deploy from a branch → main / (root) → Save**.
(이미 `swing-motion-ai-pwa.zip` 을 받았다면 압축을 풀어 위 폴더로 쓰면 됩니다.)

### 배포 확인

- `https://nhqv119-crypto.github.io/swing-ai/` 접속 → 화면이 뜨면 성공.
- `https://nhqv119-crypto.github.io/swing-ai/manifest.webmanifest` → JSON이 보여야 정상.
- 상단에 **"로컬 서버: 미연결" 경고가 보이지 않는 것이 정상**입니다.
  정적 호스팅에서는 서버 전용 버튼(서버 정밀 분석 · 서버로 가져오기)이 자동으로 숨겨지고,
  **로컬 영상 업로드 + 유튜브 임베드 참고 보기 + AI 포즈 스캔**이 기본 흐름이 됩니다.

---

## 2) 다른 무료 정적 호스팅 (대안)

### Cloudflare Pages

1. Cloudflare 대시보드 → **Workers & Pages → Create → Pages → Upload assets**.
2. 프로젝트 이름 예: `swing-ai` → 이 폴더의 파일을 드래그 업로드 → **Deploy site**.
3. 주소: `https://swing-ai.pages.dev` (커스텀 도메인도 무료 연결 가능).
   - Git 연동을 쓰면 build command 없음 · output directory `/` 로 설정.

### Vercel

1. Vercel 대시보드 → **Add New → Project** → 저장소 import (또는 파일 드래그 배포).
2. Framework Preset: **Other**, Build Command·Output Directory 비워 둠.
3. 주소: `https://swing-ai.vercel.app`.

> 세 서비스 모두 HTTPS가 자동이라 Service Worker(오프라인 앱 셸)와 "홈 화면에 추가"가 그대로 동작합니다.
> 저장소가 프로젝트 페이지(`/swing-ai/`)로 열려도 되도록 모든 경로는 **상대 경로(`./…`)** 로 작성되어 있습니다.

---

## 3) 아이폰에서 "홈 화면에 추가" 해서 앱처럼 쓰기

1. 아이폰의 **Safari**로 배포 주소를 엽니다 (Chrome/인앱 브라우저는 홈 화면 추가가 제한될 수 있음).
2. 하단 가운데 **공유 버튼(⬆️)** → **홈 화면에 추가** → 이름 `스윙AI` 확인 → **추가**.
3. 홈 화면의 **스윙AI** 아이콘으로 열면 상태바·주소창 없는 **전체 화면(standalone)** 앱처럼 뜹니다.
   - 상단 노치 / 하단 홈 인디케이터를 피해 레이아웃이 자동으로 안쪽 여백(safe-area)을 잡습니다.
4. 앱 안에서도 미설치 상태(일반 Safari 탭)라면 상단에 **"홈 화면에 추가" 안내 한 줄**이 뜹니다 (닫으면 다시 안 뜸).

### 사용 순서 (아이폰)

1. **내 스윙 영상** 카드 → [영상 선택] → 사진 보관함 / 파일에서 3~6초 클립 선택.
2. **프로 스윙 영상** 카드 → [영상 선택]으로 로컬 영상 선택, 또는 유튜브 URL + **[임베드로 참고 보기]** (시청용).
3. **[AI 포즈 스캔]** → ① 페이즈 [✦ 자동 추정] → ② 지표 비교 → ③ 교정 가이드 → ④ 스트립 PNG + 프롬프트 복사.

---

## 4) 팁 · 주의사항

- **서버 불필요**: 정적 호스팅용 `index.html`은 서버가 없는 게 정상으로 간주해 경고 배지를 숨깁니다.
  로컬 PC에서 `python3 server.py`로 띄울 때는 주소가 `http://localhost:8765/` 면 자동으로 서버 모드로 동작하고,
  다른 포트/호스트에서 서버 체크를 강제하려면 주소 끝에 `?server=1` 을 붙이세요.
- **MediaPipe는 기기 안에서 동작**: 영상은 업로드되지 않습니다. 다만 **첫 실행(또는 모델 품질 변경) 시**
  `cdn.jsdelivr.net`(tasks-vision)과 `storage.googleapis.com`(포즈 모델)에서 모델을 내려받으므로 **인터넷 연결이 필요**합니다.
  이후에는 브라우저 캐시로 빨라집니다. Service Worker는 앱 셸만 캐시하고 이 외부 CDN/유튜브 요청은 건드리지 않습니다.
- **아이폰 촬영**: 슬로모 **120fps(또는 60fps)**, 삼각대, 렌즈 허리~가슴 높이, 전신 프레임, 줌 금지.
  **한 번의 스윙만 담은 3~6초 클립**을 권장합니다 (자동 페이즈 추정 정확도↑, 처리 속도↑).
- **코덱**: MP4(H.264)·MOV 권장. 아이폰 HEVC(HEVC .mov)도 Safari에서는 대체로 재생되지만, 문제가 있으면
  사진 앱 → 공유 → **호환성 우선**으로 내보내거나 MP4(H.264)로 변환하세요.
- **데이터·배터리**: 무거운 Heavy 모델은 배터리를 많이 씁니다. 실시간 미리보기가 느리면 **AI 모델 품질 → Full / Lite** 로 낮추세요 (모바일에서는 가볍게 쓰는 쪽이 안정적입니다).
- **화면이 이상하거나 업데이트가 안 될 때**: 앱을 완전히 종료 후 다시 열거나, Safari 설정 → 고급 → 웹사이트 데이터에서 해당 도메인을 지우면 새 버전을 받습니다.
  `sw.js`의 `CACHE_VERSION`을 올리면 구 캐시가 자동 정리됩니다.
- **프라이버시**: 영상은 기기 밖으로 나가지 않습니다 (외부 통신은 MediaPipe CDN 모델 다운로드, 사용자가 직접 누르는 유튜브 임베드뿐).
- **저작권**: 프로 스윙 유튜브 영상은 개인 분석·학습 목적으로만 사용하고 재배포하지 마세요.
- **정확도 한계**: 2D 단일 카메라 포즈 추정이라 클럽·공 궤적은 추적하지 않으며, 각도·이동량에는 ±수° 오차가 있을 수 있습니다.

---

## 5) 원본(데스크톱 풀 버전)과의 차이

| 항목 | 원본 `swing-motion-ai/` | 이 PWA 패키지 |
|---|---|---|
| 실행 방식 | 로컬 `server.py` (유튜브 다운로드 · YOLO11 서버 분석) | 정적 호스팅 단독 모드 (브라우저 MediaPipe) |
| 상단 배지 | `로컬 서버: 연결/미연결` 표시 | 정적 호스트에선 배지·서버 버튼 숨김 |
| iOS 대응 | 기본 | PWA 메타태그 · manifest · Service Worker · 아이콘 · safe-area · 44px 터치 타깃 · 홈 화면 안내 |
| 데이터 흐름 | 동일 (영상은 기기 안에서만 처리) | 동일 |
