# BYOVDOps — Autonomous AI-Agent Pipeline for BYOVD Analysis & PoC Generation

Windows 커널 드라이버 연구를 소개하는 한국어 정적 웹사이트입니다. 블랙·네오그린 디자인과 가벼운 스크롤 모션을 유지하면서, 요청한 순서로 구성했습니다.

헤더·푸터의 브랜드는 **BYOVD**에 초록색 **Ops**를 붙인 BYOVDOps이며, 헤더 로고는 중앙 이미지와 같은 네오그린 4칸 윈도우 모양입니다. 첫 화면 제목은 한 줄의 **BYOVDOps**(Ops는 강조색)이고, 그 아래 영문 부제 **Autonomous AI-Agent Pipeline for BYOVD Analysis & PoC Generation**을 둡니다. 푸터에도 같은 부제를 씁니다. 중앙 이미지의 애니메이션은 그대로 유지합니다.

1. 프로젝트 제목 (배너: BYOVDOps와 영문 부제)
2. Intro — 리드 문단, BYOVD 관점에서 따져야 할 두 가지(1. 2. 목록), BYOVDOps 소개(강조 상자). 읽는 동안 제목이 옆에 고정됩니다.
3. Pipeline Overview — Classify → Analyze → Verify → PoC를 한 컴포넌트로
4. Achievements — CVE·KVE·0-day 건수와 수상 내역
5. Our Team — 김태우·심준호·안유정·황연우

Pipeline Overview는 스크롤로 넘어가는 하나의 컴포넌트입니다. 이 영역에 들어오면 컴포넌트가 화면에 고정되고, 스크롤할 때마다 Classify → Analyze → Verify → PoC가 차례로 바뀝니다. hover를 쓰지 않으므로 휴대폰에서도 같게 동작하고, 오른쪽(휴대폰에서는 위쪽)의 단계 번호를 누르면 그 단계 위치로 이동합니다. 단계마다 설명은 한 줄이고, 나머지는 팀의 실제 화면 캡처로 보여 줍니다. 캡처는 자르지 않습니다. 단계 안에서도 스크롤에 따라 캡처가 한 장씩 맨 앞으로 나오고, 앞에 온 캡처는 무대에 맞춰 통째로, 원본 이하 배율(1440×900 화면 기준 약 0.75~1배)로 선명하게 보입니다. 나머지는 뒤에 비스듬히 겹쳐 있습니다. 데스크톱에서는 캡처를 담는 무대 박스와 박스 없는 단계 목록이 가운데로 모여 있고, 캡처를 누르면 원본 크기로 열립니다(휴대폰에서도 확대해 읽을 수 있음).

- **Classify**: 분석 개요 화면 → 드라이버 목록이 오른쪽 아래에서 커지며 들어와 그 자리에 원본 크기로 놓이고, 개요 화면은 뒤로 물러납니다.
- **Analyze**: memory-analyst 서브에이전트가 나오는 작업 기록 → 버그체크 확인 기록(앞으로 넘어옴).
- **Verify**: 구조도(impl.c 개념증명코드 + byovd-core PoC 모듈 → VM 빌드·실행·확인 → verifier) → windows-poc-verifier 기록이 오른쪽 아래에서 커지며 들어와 그 자리에 원본 크기로 놓이고, 구조도는 뒤로 물러납니다.
- **PoC**: 벤더 보고서 위로, 취약점 동작도가 더 작게 오른쪽 아래에서 미끄러져 들어와 겹칩니다.

Achievements는 CVE 7건 · KVE 6건 · 0-DAY 120+건을 한 줄에 놓고, 숫자 옆에 작게 "건"을 숫자 밑줄에 맞춰 붙입니다. 그 아래 Awards는 화면 왼쪽에서 번지는 형광초록 빛이 위아래로 검정 배경에 녹아드는 바탕(경계선 없음) 위에 카드 네 장을 둡니다. 카드는 오른쪽 위·왼쪽 아래 모서리를 45도로 깎고 나머지 두 모서리는 둥글게 한 반투명 유리 카드이며, 몇 초마다 반사광이 왼쪽에서 오른쪽으로 지나갑니다. 금액(KRW 300,000 형식)을 강조색으로 크게, 그 아래 대회 이름과 상훈을 밝은 글씨로 적습니다. Bug Bounty(총 $2,700)만 영어로, 국내 대회는 한국어로 적습니다.

- CVE는 cve.org에서 배포하는 공식 로고 파일을 수정 없이 씁니다(® 유지, 모양·색 변경 금지 — [CVE Logo Usage Guidelines](https://www.cve.org/Resources/Media/LogoGuidelines/CVE-Logo-Usage-Guidelines.pdf)).
- KVE 자리에는 [KISA CI](https://www.kisa.or.kr/604) 원본 파일(이니셜 영문 가로형)을 씁니다. CI 매뉴얼은 원본 데이터를 확대·축소해 쓰도록 하므로 색을 바꾸지 않고, 어두운 배경에서 남색 글자가 보이도록 밝은 판 위에 올렸습니다.

## 현재 내용과 공개 범위

- 파이프라인 설명은 프로젝트 저장소(BYOVD-Killer)의 README와 DrvTriage 분류 정책 문서를 요약한 것입니다. 사이트 제작 과정에서 분석 도구나 VM 실험을 실행하지 않았습니다.
- 분류는 다음 작업을 정하는 단서이며 취약점 판정이 아닙니다. Suspicious는 안전 판정이 아닙니다(다이어그램에 "≠ 안전"으로 표시).
- 팀원별 이름 아래에 역할과 이메일을 표시합니다. 김태우는 PM, 나머지는 Member입니다. 이메일을 선택하면 메일 작성 앱으로 연결되며, 개인 소개·개인 페이지 링크는 비워 두었습니다.
- 사이트에는 GitHub 바로가기를 두지 않습니다. 프로젝트 저장소는 비공개이며 권한·공개 설정은 변경하지 않았습니다.

## 실행

Node.js 20 이상에서 별도 패키지 설치 없이 실행합니다.

    npm run dev

http://localhost:5173 에서 확인합니다. 파일을 수정한 뒤 새로고침하세요. 기본 서버는 로컬 컴퓨터에서만 접근 가능합니다.

포트가 사용 중이라면 다른 포트를 지정합니다.

    npm run dev -- --port 5174

## 글자와 정보 수정

대부분의 본문은 **data.js**에서 수정합니다.

| 항목                     | 내용                                     |
| ------------------------ | ---------------------------------------- |
| name, title, description | 브랜드, 브라우저 제목, 검색 설명         |
| hero                     | 첫 화면 제목(Driver·Lance)·영문 부제     |
| intro                    | Intro 문단·두 가지 기준·마무리 문장      |
| tool.flow                | 네 단계의 이름·한 줄 설명·이미지(구조도) |
| achievements             | CVE·KVE·0-day 건수와 수상 내역           |
| team                     | 팀원의 이름·역할·이메일·소개·링크        |

팀원 정보의 형태:

    {
      name: "김태우",
      role: "PM",  // 실제 담당 역할
      email: "dlaha171@gmail.com",  // 공개용 이메일, 역할 아래에 표시
      bio: "",   // 짧은 소개, 생략 가능
      link: ""   // HTTP(S) 개인 링크, 생략 가능
    }

단계 화면은 **tool.flow[].visual**에서 수정합니다. 두 가지 형태가 있습니다.

- `stack`: 카드를 겹친 묶음(모든 단계가 사용). 배열 순서대로 스크롤에 따라 한 장씩 앞으로 나오며, 카드마다 스크롤 구간이 하나씩 배정되므로 장수가 많은 단계는 그만큼 길게 머뭅니다.
  - 이미지 카드: `src`, `alt`, `size`(원본 픽셀). `enter: "corner"`를 주면 오른쪽 아래에서 커지며 들어와 그 자리에 원본 크기로 놓이고(앞 카드는 뒤로 밀림), `corner: 56`처럼 폭(%)을 주면 앞 카드를 밀어내지 않고 그 폭으로 오른쪽 아래에서 겹쳐 들어옵니다(무대 높이와 원본 크기를 넘지 않게 줄어듦).
  - 구조도 카드: `diagram: { columns }`와 `alt`. 열마다 `title`과 `nodes`를 둡니다.

새 캡처는 `assets/pipeline/`에 넣고 `src`를 `./assets/pipeline/파일명.png`로 적으면 개발 서버와 빌드가 자동으로 포함합니다. 노드는 `text`(필수)와 `sub`, `tone`("accent" 강조, "muted" 점선), `mono`, `chips`, `loop`을 씁니다. tool.flow의 id(classify, analyze, verify, poc)는 단계 버튼과 화면을 잇는 데 쓰이므로 제목만 바꿀 때는 그대로 두세요.

성과는 **achievements.stats**(`mark`, `count`, `unit`, 선택 `logo`·`plate`·`label`)와 **achievements.awards**(`amount`, `title`, `prize`)에서 수정합니다. 금액이 `KRW 500,000`처럼 통화 코드로 시작하면 코드는 작게 표시됩니다. 건수 끝의 `+`는 강조색으로 표시되고, `unit`(건)은 숫자 옆에 작게 붙습니다.

섹션 제목과 메뉴는 **index.html**, 색상·간격·글자 크기는 **styles.css**에서 수정합니다.

이 사이트에는 관리자 화면, 개인정보 수집 폼, 백엔드가 없습니다. data.js는 브라우저에 전달되므로 미공개 취약점 세부정보나 비밀 정보를 넣지 마세요. 빈 식별자나 펼침 영역은 접근 제어 수단이 아닙니다.

## 동작과 접근성

- HTML/CSS로 구성한 네오그린 Windows 비주얼: 네 패널의 조립 등장, 부유, 포인터 방향에 따른 3D 기울기와 반사광
- 스크롤에 따른 Windows 패널의 분리·회전·크기 변화와 제목의 레이어별 이동
- 섹션 제목의 마스크 등장, 팀원 카드·성과 칸의 순차 등장
- 팀원 카드의 hover 상승·포인터 하이라이트와 링크 반응
- 파이프라인: 스크롤하는 동안 컴포넌트가 고정되고, 스크롤 위치에 따라 단계와 그 안의 캡처가 차례로 바뀌며 단계 사이 선이 채워집니다. 단계 버튼(클릭·탭·Enter, 화살표 키·Home/End)은 해당 단계 위치로 스크롤합니다. 현재 단계는 `aria-current="step"`로 표시합니다.
- 휴대폰에서는 단계가 위쪽 가로줄로 바뀌고, 캡처는 화면 폭에 맞춰 통째로 보이며 눌러서 원본 크기로 읽을 수 있습니다. 세로가 짧은 화면에서는 간격을 줄여 고정된 컴포넌트가 화면 안에 들어오게 합니다.
- 단계 캡처는 흐림 없이 얇은 빛 테두리와 위쪽 하이라이트, 옅은 반사광만 얹어 유리 느낌을 냅니다. 맨 앞 캡처는 변형 없이 원본 이하 크기로 그려 선명하고, 뒤쪽 캡처는 살짝 작고 옅게 비스듬히 놓입니다. 캡처를 누르면 원본 크기 보기 창이 열리고 Esc·닫기·바깥 클릭으로 닫힙니다.
- Awards 카드의 반사광은 몇 초마다 한 번 지나가며, 모션을 끄거나 운영체제에서 모션 줄이기를 켜면 멈춥니다.
- 메뉴의 현재 섹션 표시
- 첫 화면과 하단의 모션 끄기/켜기, 선택 저장 및 운영체제 모션 줄이기 우선 적용

외부 애니메이션 라이브러리를 쓰지 않습니다. 스크롤·포인터·크기 변경 때만 JavaScript 프레임을 예약합니다. Windows의 부유 효과와 파이프라인의 빛·파동만 CSS로 반복하며 해당 영역이 보이지 않거나 탭이 숨겨지면 일시 정지합니다. 모션을 끄면 부유·호버 이동·스크롤 변형을 중단하고, 단계 전환은 애니메이션 없이 바뀝니다. 스크롤에 따른 단계 전환 자체는 기능이므로 그대로 작동합니다. 터치 기기에서는 포인터 기울기를 적용하지 않습니다. 스크롤을 가로채지 않습니다.

Windows 로고의 원래 패널 모양과 애니메이션은 유지합니다. 첫 화면의 컨테이너 경계에서는 자르지 않고, 좁은 데스크톱·태블릿 폭에서는 위치만 안쪽으로 옮겨 회전·분리 시에도 여유를 확보했습니다. 첫 화면 제목은 줄바꿈 없이 한 줄로 표시하고, 화면 폭에 맞춰 글자 크기를 줄입니다. 첫 화면은 헤더 아래로 충분히 내려 Windows 로고 윗부분이 헤더에 가리지 않게 했습니다.

JavaScript를 사용하지 않으면 제목과 Intro는 남고, 다이어그램·성과·팀원 목록 대신 안내가 표시됩니다. 글꼴은 Google Fonts를 이용하고, 연결되지 않으면 시스템 글꼴로 표시합니다.

## 확인과 빌드

    npm test
    npm run build
    npm run preview

npm test는 페이지 순서, 스크롤 방식 파이프라인 구성, 단계 설명과 이미지 파일(크기 포함), 성과·수상 데이터, CVE·KISA 로고 원본 유지, 예전 구조가 남지 않았는지를 검사합니다. 드라이버를 실행하거나 취약점을 검증하는 테스트가 아닙니다.

빌드는 dist/에 정적 파일을 생성합니다. 미리보기 주소는 http://localhost:4173 입니다. 소스를 바꾼 뒤에는 다시 빌드하세요.

## GitHub Pages 배포

배포 저장소는 [bob-dev-byovd/bmuk](https://github.com/bob-dev-byovd/bmuk)이며, 사이트 주소는 https://bob-dev-byovd.github.io/bmuk/ 입니다.

GitHub Pages가 **main에 push할 때마다** 저장소 루트의 정적 파일을 공개 배포합니다. 루트의 `index.html`이 시작 페이지이며, `.nojekyll`로 별도의 Jekyll 변환 없이 HTML·CSS·JavaScript를 그대로 제공합니다. 서버나 패키지 설치는 필요하지 않습니다.

배포 설정은 저장소 **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main / (root)**입니다. 다른 저장소로 옮길 때도 이 설정이 필요합니다. [GitHub 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

수정 후 업로드하는 예시:

    npm test
    npm run build
    git add data.js index.html styles.css app.js
    git commit -m "Update site content"
    git push origin main

변경한 파일만 골라 추가하세요. `dist/`, `node_modules/`, `.env` 파일은 저장소에 올리지 않습니다. 별도 토큰이나 비밀키를 소스에 넣을 필요가 없습니다. 배포 상태는 저장소의 **Actions → pages build and deployment** 또는 **Settings → Pages**에서 확인합니다.

테스트는 자동 배포의 필수 통과 조건이 아니므로 push 전에 `npm test`로 확인하세요. `npm run build`는 로컬 미리보기와 Framer 파일 생성용이며, GitHub Pages는 `dist/`가 아닌 루트 파일을 사용합니다. 루트의 소스·문서·테스트도 공개 대상이므로 비공개 파일을 커밋하지 마세요.

이 사이트와 저장소는 공개됩니다. 팀원 이메일과 성과도 포함되므로 새 내용을 추가하기 전에 공개 범위를 확인하세요.

## Framer에서 사용하기

Framer 계정이나 프로젝트가 연결되어 있지 않아 Framer 캔버스에 직접 저장하거나 게시하지 않았습니다. 빌드 시 다음 파일을 함께 만듭니다.

- **dist/framer-embed.html**: CSS, JavaScript, Windows 비주얼을 포함한 단일 HTML 페이지.
- **dist/framer-snippet.html**: 위 페이지를 iframe으로 감싼 Embed용 HTML.

Framer의 Embed에 snippet 파일 내용을 넣거나 호스팅한 페이지의 URL을 연결할 수 있습니다. iframe 안에서 페이지가 스크롤되므로 Embed를 화면 너비·높이에 맞추세요. Windows 비주얼은 HTML/CSS로 그리고, 로고와 파이프라인 이미지는 빌드할 때 페이지 안에 넣으므로 별도 이미지 다운로드가 없습니다. [Framer 공식 안내](https://www.framer.com/help/articles/how-to-add-an-iframe-or-embed-script/)를 참고하세요.

이 방식은 Framer 디자인 레이어나 CMS로 자동 변환되지 않습니다. 소스를 수정하고 다시 빌드해 교체해야 합니다. 로컬 HTML 동작과 실제 Framer 프로젝트 내 동작은 별개이므로 게시 전에 Framer에서 다시 확인하세요.

## 파일 구성

    index.html          페이지 구조·섹션 제목·고정 해설
    styles.css          디자인·반응형·모션
    app.js              데이터 표시·접근성·스크롤 효과
    data.js             소개·파이프라인 다이어그램·성과·팀원
    assets/logos/       성과 영역 로고(CVE·KISA 공식 파일)
    assets/pipeline/    파이프라인 단계 이미지(팀 화면 캡처)
    assets/             기존 메인 비주얼과 출처
    scripts/serve.mjs   로컬 정적 서버
    scripts/build.mjs   빌드·Framer용 HTML 생성
    tests/              데이터와 구성 회귀 검사
    .nojekyll           GitHub Pages에서 원본 정적 파일 사용
    dist/               자동 생성 빌드 결과

초기 디자인 참고: [우리 오늘부터 0-day?](https://today-0day.framer.website/). 참고 사이트의 이름·이미지·연구 실적은 사용하지 않았습니다. 현재 Windows 비주얼은 네 패널을 코드로 구성한 스타일화된 표현이며, Microsoft의 후원이나 제휴를 나타내지 않습니다. 기존 매듭 이미지는 사용하지 않고 원본만 보관합니다. [비주얼 정보](assets/README.md).
