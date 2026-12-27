// 사이트 본문, 파이프라인 단계 이미지, 성과, 팀원을 이 파일에서 수정하세요.
// 공개 데이터입니다. 미공개 취약점 세부정보나 공개가 허용되지 않은 정보는 넣지 마세요.
// 파이프라인 설명은 BYOVDOps(저장소: BYOVD-Killer) 문서 기준이며, 사이트 제작 중 실험을 실행하지 않았습니다.
export const siteData = {
  name: "BYOVDOps",
  year: "2026",
  title: "BYOVDOps · Autonomous AI-Agent Pipeline for BYOVD Analysis & PoC Generation",
  description:
    "드라이버 패키지를 입력받아 분류 → 분석 → 검증 → PoC를 자동화한 BYOVD 취약점 연구 파이프라인 BYOVDOps를 소개합니다.",
  hero: {
    title: "BYOVD",
    accent: "Ops",
    subtitle: "Autonomous AI-Agent Pipeline for BYOVD Analysis & PoC Generation",
  },
  intro: {
    paragraphs: [
      "Windows 드라이버에서 취약점을 찾았더라도, 그 드라이버를 BYOVD(Bring Your Own Vulnerable Driver)에 활용할 수 있는지는 별도의 문제입니다. 같은 드라이버라도 대상 환경에 적용된 서명 요건과 차단 정책에 따라 로드 여부가 달라지고, 로드된 이후에도 유저 모드와 통신하기 위한 전제 조건이 있는 경우가 흔하기 때문입니다.",
      "제조사와의 CVD(Coordinated Vulnerability Disclosure) 과정에서는 대상 제품이 정상적으로 설치된 환경을 가정합니다. 이는 일반 사용자 권한의 공격자가 이미 설치된 드라이버의 취약점을 악용하여 권한 상승(EoP)이나 정보 탈취를 노리는 시나리오를 예방하기 위함입니다. 반면 BYOVD는 권한 확보 이후에 악용됩니다. 관리자(high IL) 권한을 탈취한 공격자가 정상적으로 서명되어 있지만 취약한 드라이버를 직접 로드하고, 커널 권한으로 보안 프로세스를 종료하거나, 커널 메모리를 조작합니다.",
    ],
    criteriaLead: "따라서 BYOVD 관점의 취약점 연구는 두 가지를 따져야 합니다.",
    criteria: [
      "취약 드라이버가 대상 환경에 의존하지 않고 로드되는지, 또는 공격자가 그런 환경을 만들 수 있는지",
      "그 취약점으로 실제 어디까지 악용할 수 있는지",
    ],
    closing: "BYOVDOps는 이 논리를 바탕으로 드라이버 패키지의 분류 → 분석 → 검증 → PoC 과정을 자동화한 파이프라인입니다.",
  },
  // 스크롤하면 단계가 차례로 바뀌고, 단계마다 좌측에 visual 하나를 보여 줍니다.
  // stack: 카드를 겹쳐 둔 묶음. 단계 안에서도 스크롤에 따라 한 장씩 맨 앞으로 나오며, 앞에 온
  //        카드는 자르지 않고 무대에 맞춰 최대한 크게(원본 이하) 보입니다. 순서는 보여 줄 순서입니다.
  //        이미지 카드: src, alt, size(원본 픽셀). 누르면 원본 크기로 열립니다.
  //        enter: "corner"면 오른쪽 아래에서 커지며 들어와 그 자리(원본 크기)에 놓입니다. 앞 카드는 뒤로 밀립니다.
  //        corner: 숫자(%)를 주면 앞 카드를 밀어내지 않고, 그 폭으로 오른쪽 아래에서 겹쳐 등장합니다.
  //        구조도 카드: diagram.columns(열마다 title과 nodes), alt.
  tool: {
    flow: [
      {
        id: "classify",
        title: "Classify",
        caption: "패키지 내부 드라이버와 의존 파일들을 식별하고, 자체 분류 엔진을 통해 후속 작업에 따라 분류합니다.",
        visual: {
          type: "stack",
          items: [
            {
              src: "./assets/pipeline/classify-overview.png",
              alt: "분석 개요 화면: 정적 처리 승인 상태와 구성 요소 식별, 정적 추출, 문맥 매핑, 분류, 라우팅 단계 완료",
              size: [661, 532],
            },
            {
              src: "./assets/pipeline/classify-drivers.png",
              alt: "패키지에서 찾은 드라이버 목록과 Suspicious·Exploitable 분류 결과",
              size: [587, 497],
              enter: "corner",
            },
          ],
        },
      },
      {
        id: "analyze",
        title: "Analyze",
        caption: "분류마다 다른 분석 전략을 채택하며, 각 작업 단위는 특화된 서브에이전트로 수행합니다.",
        visual: {
          type: "stack",
          items: [
            {
              src: "./assets/pipeline/analyze-memory-analyst.png",
              alt: "Suspicious 작업에서 memory-analyst 서브에이전트가 메모리·로직 결함을 탐색한 기록",
              size: [687, 465],
            },
            {
              src: "./assets/pipeline/analyze-bugcheck.png",
              alt: "표준 사용자 권한으로 버그체크 0xEF(CRITICAL_PROCESS_DIED)를 확인하고 증거와 영향 평가를 남긴 기록",
              size: [667, 455],
            },
          ],
        },
      },
      {
        id: "verify",
        title: "Verify",
        caption: "PoC 모듈 위에 드라이버별 코드만 얹어, 가상 환경에서 실제 영향을 확인합니다.",
        visual: {
          type: "stack",
          items: [
            {
              alt: "검증 구조도: 드라이버별 개념증명코드(impl.c)와 PoC 모듈(byovd-core)을 VM에서 빌드·실행·확인하고 verifier가 독립 재확인",
              diagram: {
                columns: [
                  {
                    title: "CODE",
                    nodes: [
                      { text: "impl.c", sub: "개념증명코드", tone: "accent", mono: true },
                      {
                        text: "byovd-core",
                        sub: "PoC 모듈",
                        mono: true,
                        chips: ["물리 메모리", "커널 메모리", "토큰 권한", "프로세스 종료"],
                      },
                    ],
                  },
                  {
                    title: "VM",
                    nodes: [
                      { text: "빌드 → 실행 → 확인", sub: "영향 확인까지 반복", loop: true },
                    ],
                  },
                  {
                    title: "ATTEST",
                    nodes: [
                      { text: "verifier", sub: "독립 재확인", tone: "accent", mono: true },
                    ],
                  },
                ],
              },
            },
            {
              src: "./assets/pipeline/verify-verifier.png",
              alt: "windows-poc-verifier 서브에이전트가 PoC를 독립 검증한 기록",
              size: [632, 236],
              enter: "corner",
            },
          ],
        },
      },
      {
        id: "poc",
        title: "PoC",
        caption: "단독으로 빌드되는 PoC 코드와 보고서를 작성합니다.",
        visual: {
          type: "stack",
          items: [
            {
              src: "./assets/pipeline/poc-report.png",
              alt: "분석 에이전트가 벤더 제보용으로 작성한 보고서의 개요: 공급업체, 드라이버, 취약점 유형, 공격 경로, 영향",
              size: [1226, 917],
            },
            {
              src: "./assets/pipeline/poc-sequence.png",
              alt: "보고서에 포함된 취약점 동작도와 영향 설명",
              size: [1017, 681],
              corner: 76,
            },
          ],
        },
      },
    ],
  },
  achievements: {
    // logo가 있으면 공식 로고 파일을, 없으면 mark 글자를 표시합니다. 숫자 옆에 unit을 작게 붙입니다.
    // CVE 로고는 cve.org 배포 파일을 수정 없이 사용합니다(® 유지, 모양·색 변경 금지).
    // KISA 로고는 KISA CI 원본 파일을 색 변경 없이 쓰고, 어두운 배경에서 보이도록 밝은 판(plate) 위에 둡니다.
    stats: [
      { id: "cve", mark: "CVE", logo: "./assets/logos/cve.svg", count: "7", unit: "건" },
      {
        id: "kve",
        mark: "KVE",
        label: "KISA KVE",
        logo: "./assets/logos/kisa.png",
        plate: true,
        count: "6",
        unit: "건",
      },
      { id: "zero-day", mark: "0-DAY", count: "120+", unit: "건" },
    ],
    // 카드마다 금액(amount)을 크게, 대회 이름(title)과 상훈(prize, 생략 가능)을 그 아래에 둡니다.
    awards: [
      { title: "Bug Bounty", prize: "Total rewards", amount: "$2,700" },
      {
        title: "마포 청년 창업 아이디어 경진대회",
        prize: "장려상 · 마포구청장상",
        amount: "KRW 300,000",
      },
      {
        title: "SW 창업 아이디어 공모전",
        prize: "장려상 · 한양대학교 총장상",
        amount: "KRW 500,000",
      },
      { title: "고려대학교 창업동아리 선정", amount: "KRW 500,000" },
    ],
  },
  team: [
    {
      name: "김태우",
      role: "PM",
      email: "dlaha171@gmail.com",
      bio: "",
      link: "",
    },
    {
      name: "심준호",
      role: "Member",
      email: "lucas0712@naver.com",
      bio: "",
      link: "",
    },
    {
      name: "안유정",
      role: "Member",
      email: "yujeong_0720@naver.com",
      bio: "",
      link: "",
    },
    {
      name: "황연우",
      role: "Member",
      email: "yeonwoo040323@gmail.com",
      bio: "",
      link: "",
    },
  ],
};
