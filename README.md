# 몽글 브롤 — 블래스터 아레나 v0.3

**실행:** https://ssw3200-ops.github.io/mongle-brawl/

v0.3: 아동용 난이도 완화. 일반도 공격 버튼을 탭하면 자동 조준하며, 드래그 조준 유지. 쉬움은 봇 필살기 비활성 및 회복 강화.

v0.2: 오리지널 로봇·스페이스 사수 캐릭터, 3종 에너지 총기, 산탄·관통탄·플라즈마 폭발, 조준점·발사 섬광·반동·피해 수치, 미래형 아레나. 2.5D 스프라이트 렌더링이며 완전한 3D 모델 또는 8방향 스프라이트 애니메이션은 아닙니다.

세아이랩의 독립 오리지널 2D 탑다운 아레나 게임을 위한 **2단계 핵심 기능 프로토타입**.
오리지널 캐릭터 이미지와 2.5D 전투 렌더링을 적용한 개발 버전입니다.

## 1. 바로 실행하기 (PC)

1. ZIP을 압축 해제합니다.
2. Node.js 24 이상(LTS 권장)을 설치합니다.
3. 터미널(PowerShell, CMD 등)에서 mongle-brawl 폴더로 이동합니다.
4. 아래 명령이면 제공된 컴파일 결과를 로컬 서버로 실행합니다.

```bash
npm start
```

5. Chrome/Edge에서 http://localhost:8080/ 을 엽니다.
6. 캐릭터와 일반/쉬움 모드를 선택하고 아레나 입장 버튼을 누릅니다.
7. PC: WASD/방향키로 이동, Space 공격, E 필살기. 마우스로 공격 버튼을 드래그하면 방향 조준.
8. 모바일: 왼쪽 조이스틱으로 이동 + 오른쪽 공격/필살기 버튼. 편하면 가로 회전하세요.

**index.html을 더블클릭해 file://로 열지 마세요.** JavaScript ES modules와 저장소 정책 때문에 HTTP(S) 서버에서 실행하는 구조입니다.

코드를 수정하려면 `src/*.ts` 또는 `public/style.css`를 고치고 아래 명령을 실행하세요.

```bash
npm run build
npm test
npm start
```

현재 빌드는 인터넷을 사용하지 않도록 Phaser 3.90.0 엔진을 포함하고 Node 24의 타입 제거 기능으로 TypeScript를 JavaScript로 변환합니다. Node의 실험적 API를 사용하며 전체 TypeScript 타입 검사는 하지 않습니다. 장기 개발에서는 Vite와 정식 TypeScript 컴파일러(tsc --noEmit)로 이전하는 것이 좋습니다. Vite 프로젝트에서의 배포 base 값은 './' 또는 '/mongle-brawl/'로 설정하고 dist를 GitHub Actions Pages 배포 대상으로 지정합니다.

## 2. 폴더 구조

```
mongle-brawl/
├── src/
│   ├── config.ts       # 캐릭터 체력/공격/맵 상수
│   ├── input.ts        # 이동/공격/필살기 독립 포인터와 키보드
│   ├── combat.ts       # 전투, 봇, 조준, 체력/충돌, 필살기, 승패
│   ├── audio.ts        # 사용자 제스처에서 AudioContext 초기화
│   ├── save.ts         # 별, 해금, localStorage
│   └── main.ts         # Phaser 렌더러, HUD, 메뉴 연결
├── public/
│   ├── index.html
│   ├── style.css
│   └── vendor/         # Phaser 원본 배포본과 MIT 라이선스
├── scripts/
│   ├── build.mjs       # src + public → docs/
│   └── serve.mjs       # docs/ 로컬 서버
├── docs/               # 빌드된 배포 파일; 이미 포함됨
├── tests/              # Node 단위 테스트 + 선택적 Chromium 통합 테스트
├── package.json
└── README.md
```

## 3. 모바일 입력 로직

입력마다 별도 소유권을 가지는 것이 핵심입니다.

- 이동: ids.move
- 일반 공격: ids.attack
- 필살기: ids.super

각 DOM 컨트롤의 pointerdown에서 해당 pointerId만 저장하고 setPointerCapture를 호출합니다.
pointermove·pointerup·pointercancel·lostpointercapture에서 pointerId가 같은 경우에만 해당 상태를 갱신합니다.
손가락을 다른 버튼 영역으로 밀어도 최초 버튼이 계속 이벤트를 받습니다.
이동은 벡터 길이를 제한해 대각선 이동이 더 빠르지 않게 하고, 작은 중앙 움직임은 데드존 처리합니다.
기본 공격은 누르고 있는 동안 공격 간격에 맞춰 연속 발사되며, 매우 짧은 터치도 다음 프레임까지 보관합니다.
필살기는 충전된 상태에서 누른 순간만 발동. 게이지가 부족한 상태의 버튼 탭은 소모하지 않으며 자동 예약하지 않습니다.
pointercancel, 페이지 숨김, blur, 일시정지 시 좌표와 소유권을 초기화합니다.

메인 루프에서는 input.sample()을 한 번 호출해 이동·공격·필살기 상태를 같은 프레임에 전달합니다. 서로 다른 포인터의 동시 입력을 하나의 isTouching 변수나 isPrimary 조건으로 제한하지 않습니다.

### 화면 정책

- viewport-fit=cover, 100dvh와 100vh 대체값, env(safe-area-inset-*)를 사용.
- 실제 게임 영역과 컨트롤에 touch-action:none, overscroll-behavior:none, 터치 콜아웃 제한.
- 가로 화면 우선이지만 세로도 실행 가능. iOS 주소창 숨김·시스템 뒤로가기 제스처를 일반 웹 사이트에서 완전히 강제 차단할 수는 없음.
- 확대를 페이지 전체에서 강제로 금지하지 않고 게임 컨트롤의 제스처만 우선 처리.
- 브라우저 회전/스와이프 및 백그라운드 복귀는 반드시 실기기에서 확인.

## 4. 전투 규칙

일반 모드: 공격 버튼 탭 시 사거리 내 가까운 적 자동 조준(적이 없으면 이동 방향). 오른쪽 공격 버튼을 바깥으로 드래그하면 직접 방향 조준.
쉬움 모드: 사거리 내 가장 가까운 살아 있는 적으로 자동 조준(적이 없으면 현재 방향으로 발사). 벽에 가려진 적은 자동 조준에서 제외되며 탄환은 벽과 충돌합니다. 플레이어 최대/초기 체력만 2배. 봇 이동 속도와 공격 빈도·공격력·조준 정확도를 낮췄습니다.

플레이어는 아래쪽 가운데, 봇 셋은 위쪽 발판에서 시작합니다. 봇 체력은 표의 값에 일반 2.4배, 쉬움 1.6배이고 공격력은 일반 20%, 쉬움 15%입니다. 다른 봇이 살아 있는 동안 플레이어를 노리는 봇은 한 명뿐입니다. 수치는 `src/config.ts`의 DIFFICULTY와 SPAWNS에서 바꿉니다.

기본 공격의 명중에 따라 공격자 필살기 게이지를 20%/25% 충전. 빗나간 공격, 벽 충돌, 필살기 명중은 충전하지 않습니다. 한 발이 적 여러 명을 맞히면 각 명중이 충전됩니다. 100%가 되면 필살기 한 번 사용 후 0%. 정상적인 기본 공격 간격 제한은 입력 누락이 아닙니다.

| 캐릭터 | 체력 | 일반 공격 | 사거리 | 공격 간격 | 명중 충전 | 필살기 |
|---|---:|---:|---:|---:|---:|---|
| 브릭 | 6000 | 900 (3×300) | 365 | 0.58초 | 20% | 관통 과충전 샷 2200 |
| 볼트 | 3200 | 1100 | 610 | 0.7초 | 25% | 사거리820 관통 레이저 2800 |
| 노바 | 4200 | 700 | 470 | 0.72초 | 20% | 반경160 플라즈마 폭발 1800 |

4명 개인전, 최대 120초. 플레이어 탈락 시 결과 즉시 표시. 시간 초과 시 체력 비율 순위(동률 시 공격력 기준이며 동률은 공동순위처럼 처리). 플레이어는 일반 3초간 피격 없을 때 초당 10%, 쉬움 1.8초 후 초당 16% 회복. 봇은 5초 후 초당 3.5% 회복. 단순 장애물 회피 AI로 시작했습니다. 덤불 은신, 복잡한 길찾기, 스프라이트 애니메이션, 고급 그래픽, 랭킹은 후속 단계.

## 5. 저장 및 보상

1위 ★10, 2위 ★5, 3위 ★3, 4위 ★1 (패배에도 참여 보상이라는 설계 가정).
브릭 기본 제공, 볼트 ★30, 노바 ★60 (기존 내부 ID 및 저장 유지).
결과 시 1회 지급하며 별 사용으로 해금. localStorage 키: mongle-brawl-save-v1.
광고/로그인/결제/DB/외부 CDN 없음. 브라우저 및 URL 출처(origin)별 저장이라 여러 기기 간 자동 공유하지 않습니다. 브라우저 데이터 삭제/비공개 창/저장 제한에 따라 별이 사라질 수 있습니다. 저장 실패 시 세션 동안만 유지하고 안내합니다. 가족용 로컬 게임이므로 서버 점수 검증을 하지 않습니다.

## 6. 오디오

첫 pointerdown에서 AudioContext를 생성하고 resume() 호출. 브라우저 호환을 위해 pointerup, click 및 keyboard에서도 재개를 시도합니다. 이미 running 상태면 추가 생성하지 않습니다. 재생 전 context 상태를 확인합니다. 공격/명중/필살기/승리 사운드는 가벼운 Web Audio 합성음이며 외부 파일이 없습니다. 자동재생 정책/무음 모드/기기 볼륨에 따라 실제 소리는 제한될 수 있습니다.

## 7. GitHub Pages 배포하기

Public 저장소 mongle-brawl을 생성하고 GitHub Pages에서 배포 중입니다.
ZIP 내용 전체를 저장소 루트에 올리세요. docs/가 준비되어 있으므로 별도의 빌드 서비스가 필요 없습니다.

Git CLI 예시(먼저 비어 있는 저장소를 생성해야 합니다):
```bash
git init
git add .
git commit -m "Add Mongle Brawl battle core"
git branch -M main
git remote add origin https://github.com/ssw3200-ops/mongle-brawl.git
git push -u origin main
```

GitHub > 해당 저장소 > Settings > Pages > Build and deployment > Source: Deploy from a branch > main > /docs > Save.
운영 접속 주소:
https://ssw3200-ops.github.io/mongle-brawl/

GitHub Free의 공개 저장소 기준으로 정적 호스팅을 사용할 수 있습니다. 코드 및 게임 데이터가 공개되므로 개인/비밀정보를 넣지 마세요.
향후 Vite/Actions 방식으로 전환 가능.

## 8. 확인 및 테스트

이번 구현 환경에서 Node 테스트 15개 성공, 배포 JS 구문 검사 성공. 실제 Chromium 바이너리가 없어 브라우저 통합 시험은 시작 시 실패했으며, Android/iOS 실기기 테스트는 아직 수행하지 않았습니다.
브라우저 통합 테스트는 로컬 npm start 후 Python playwright와 실제 Chromium이 있는 환경에서 다음으로 재시도:
```bash
python tests/browser_test.py
```
Chromium 경로가 다른 환경은 CHROMIUM 환경변수로 실행 파일을 지정하세요. 테스트는 localhost의 ?test=1 전용 상태 조회 API를 사용합니다.

실기기 검증표:
- [ ] Android Chrome 가로/세로, iOS Safari 가로/세로, 태블릿
- [ ] 이동 + 공격, 이동 + 필살기, 세 손가락 동시 입력; 하나의 손가락만 놓기
- [ ] 게임에 3개 포인터 ID가 각각 인식되고 다른 버튼의 입력 유지
- [ ] 시스템 스와이프/앱 전환/화면 회전 이후 입력 고착 없음
- [ ] 공격 버튼을 짧게 누르거나 길게 눌러도 쿨다운 정상
- [ ] 일반 모드 드래그 조준, 쉬움 모드 가장 가까운 적 선택, 사거리 밖 공격 방지
- [ ] 필살기 100% 도달 전 발동 불가, 사용 후 0%, 명중 시 다시 충전
- [ ] 첫 터치 후 공격음, 무음 버튼, 앱 복귀 후 음향
- [ ] 320px 소형 화면, 노치 및 하단 안전 영역에서 버튼 접근 가능
- [ ] 승리/패배 별 지급 1회, 새로고침 후 저장, 해금, 비공개 창 저장 실패
- [ ] 일반 폰 60FPS 목표, 저사양 30FPS 이상 목표(실측 필요)
- [ ] GitHub Pages 경로에서 정적 파일 누락/외부 연결 없음

참고 공식 문서:
- MDN setPointerCapture: https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture
- MDN AudioContext.resume: https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/resume
- GitHub Pages publishing source: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
