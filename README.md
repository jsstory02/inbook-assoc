# 인문고전독서지도사협회 홈페이지 — 시안

정적 사이트 한 벌. 서버 없이 `index.html`을 열면 바로 동작합니다(로컬 서버 권장).

```
index.html           페이지 본문
styles.css           디자인 (웜 크림 화이트·진한 차콜 그레이·앰버 허니·라이트 그레이 지도)
fonts.css / fonts/   고운바탕(Gowun Batang), 고운돋움(Gowun Dodum) — 자체 호스팅(285개 서브셋)
map-data.js          대한민국 시·도 SVG 경로 데이터
app.js               지도 클릭 → 지역 선생님 프로필 전환
gallery.js           나눔 — 후원내역보고 카드뉴스 슬라이드·라이트박스
assets/              나눔 카드뉴스 이미지(goyeose-sponsor-1~5.png, 1080×1080)
favicon.svg          협회 씰
preview-*.png        확인용 화면 캡처(데스크톱 1280 / 모바일 390)
```

## 색

| 역할 | 값 |
| --- | --- |
| 바탕 (웜 크림 화이트) | `#FAF9F5` |
| 카드·섹션 교차용 화이트 | `#FFFFFF` · `#FCFAF6` |
| 히어로 | 웜 크림 `#F7F3E9` |
| 회원 등급·CTA 띠 | 웜 스톤 `#F4F0E6` |
| 글씨 (제목·본문) | `#212529` · `#2D3136` · `#59616B` · 보조 `#6C757D` |
| 포인트 (맑은 앰버 허니) | `#E89838` · 진한 글씨 `#A8621A` · 틴트 `#FFF6EB` |
| 지도 | 면 `#E9ECF0` · 경계 `#CFD4DC` · 호버 `#DCE1E8` · 선택 지역 `#1B3B2B` |

글씨에서는 딥그린기를 모두 빼고 **진한 차콜 그레이**로 통일했습니다. 숲초록(`#1B3B2B`)은 어두운 면 두 곳(푸터·지도에서 선택된 지역)에만 남겨 브랜드 연결을 유지합니다.

**주 버튼은 앰버 바탕 + 진한 차콜 글씨(`#231A10`)**입니다. 흰 글씨로 하면 대비가 2.3:1로 떨어져 읽기 어려워, 허니 버튼 위에는 잉크색 글씨를 올렸습니다.

배경은 **모두 단색**입니다(그라데이션·글로우 없음). 띠는 히어로 웜 크림 → 크림 → 화이트 → 웜 스톤 → 화이트 → 크림 → CTA 웜 스톤 → 푸터 숲초록 순으로만 번갈아 깝니다.

지도는 초록 틴트를 걷어내고 **라이트 그레이 인포그래픽 톤**으로 바꿨습니다. 선택한 권역만 숲초록으로 채워 대비를 크게 두고, 그 위 지역 이름은 흰 글씨(얇은 숲초록 외곽선)로 읽히게 했습니다.

## 구성

1. **히어로** — 협회 소개, 비전 문구, `정회원 선생님 찾기` / `자격증 과정 보기`
2. **전국 정회원 선생님 찾기** — 클릭 가능한 시·도 지도(17개 시도 → 10개 권역) + 오른쪽 프로필 패널(모바일은 아래). 지역 칩·키보드(←→, Enter)로도 이동.
3. **협회 소개 & 회원 등급** — 설립 취지 문단 + 4가지 가치, 준회원/정회원 연회비·권리
4. **자격증 과정** — 2급(기본) / 1급(심화) + 4단계 진행
5. **연계 프로그램** — 고전으로 여는 세상(고여세), 인문고전 북클럽 웹앱
6. **함께하기 CTA** + **푸터**(대표·문의·사업자 정보 자리)

## 자료 출처

| 내용 | 출처 | 상태 |
| --- | --- | --- |
| 회원 등급·연회비·권리 | `work/협회-회원등급/회원등급.html` | 원문 그대로 반영(월 회비 문구는 제외) |
| 고여세 소개(단계·격주·ZOOM·90분·3~5명 모둠) | `https://goyeose.my.canva.site` | 공개 페이지 문구 기준 |
| 고여세·북클럽 링크 | `linktr.ee/goyeose`, `inbookclub.vercel.app` | 실제 링크 |
| 지도 경계 | 통계청 행정경계 2013 (southkorea-maps, KOSTAT) | 단순화 후 SVG로 변환 |
| 이지영 선생님 프로필 | 사용자 확인 정보 | 실제 |
| 단체명·대표자·고유번호·소재지·고유사업 | 사업자등록증명원(고유번호증) 원본, 2026-12-13 사용자 전달 | 실제. 푸터에 반영 |
| 나머지 선생님 프로필 15개 | — | **삭제됨(2026-12-13)**. 지금은 DB(`assoc_members`)에 등록·승인된 정회원만 표시 |

### 드라이브 조사 결과
- `인문고전독서지도사협회`, `정관`, `자격증`, `회원등급`, `독서지도사` 검색 결과 **정관·자격증 과정 문서는 없음**.
- 관련 자료는 `고여세 회의록`(협회 업무 분담 언급), `고전으로 여는 세상_통합관리`, `고여세_교사/학생_현황` 시트.
- `고여세_교사/학생_현황`의 `시즌8_테이블리더` 탭에 선생님 29명 명단(연락처·일부 지역)이 있음 → **개인정보이므로 홈페이지에 게시하지 않음**. 프로필 등록은 본인 동의 후 진행.

## 실제 데이터로 채워야 할 곳

1. 협회 설립 취지·정관 (현재 소개 문단은 시안용 문장)
2. 자격증 과정: 과정명, 기간, 수료 기준, 과정비, 개설 일정 (`시안(안)` 표시)
3. 지역별 정회원 프로필: 이름, 지역, 활동 분야, 소개, 모임/인스타/블로그 링크
4. 회원 등급 운영 기준 3가지(자격 부여 기준 / 미활동 정회원 유지 기준 / 회비 미납 처리)
5. 푸터: ~~사업자등록번호(고유번호), 주소, 대표자~~ → 반영 완료. 남은 것: **대표 메일·연락처**

## 정회원 명부 (2026-12-13 추가)

지도에 뜨는 선생님 프로필은 Supabase `assoc_members` 테이블에서 옵니다(인문고전 북클럽과 같은 프로젝트 `lijwolhwjbbsokodzrzm`).

| RPC (anon key 호출) | 하는 일 |
| --- | --- |
| `assoc_public_members()` | `approved` 회원만 공개 필드로 반환 (지도·명부) |
| `assoc_signup(...)` | 가입 신청 → `pending` |
| `assoc_login(name, pin)` | 이름 + 접속 코드 확인, 세션 토큰 발급 |
| `assoc_me(token)` | 저장된 세션 확인 |
| `assoc_update_profile(token, ...)` | 본인 프로필 수정 (접속 코드 변경 포함) |
| `assoc_admin_list(token)` / `assoc_admin_decide(token, id, status)` | 관리자 회원 목록 / 승인·반려 |

- 테이블은 RLS를 켜고 `anon` 권한을 회수해 직접 읽을 수 없습니다. 모든 접근은 `security definer` RPC로만 합니다.
- 접속 코드는 pgcrypto `crypt(..., gen_salt('bf'))` 해시로만 저장하고 응답에 포함하지 않습니다.
- 초기 관리자: **이지영 / 362020** (`is_admin = true`).
- 마이그레이션 파일: `migration-assoc-members.sql` (Management API로 1회 실행).
- 확인 스크립트: `check/rpc_test.py`(RPC 단위 점검), `check/ui_test.py`(Playwright 화면 점검 — 이 환경에서는 chromium 라이브러리가 없어 실행 불가).

## 배포

| 항목 | 값 |
| --- | --- |
| 공개 주소 | <https://inbook-assoc.vercel.app> |
| Vercel 프로젝트 | `inbook-assoc` (팀 `reading-club2`) — 기존 `ezinbook`·`bookclub`과 별개 |
| Vercel Authentication | 해제(로그인 없이 공개) |
| GitHub 저장소 | <https://github.com/jsstory02/inbook-assoc> |
| Git 자동 배포 | **연결 안 됨** — Vercel의 GitHub 앱이 이 저장소에 접근 권한이 없어 대시보드에서 저장소를 추가해야 함 |

수동 재배포(토큰은 볼트의 `VERCEL_TOKEN`, 프로젝트 범위·1일 만료):

```bash
vercel deploy --prod --yes --scope reading-club2 --token "$VERCEL_TOKEN"
```

이 작업 환경에는 Node/`vercel` CLI가 없어, 같은 배포를 Vercel REST API로 한다:

```bash
cd work/association-site
VERCEL_TOKEN="$VERCEL_TOKEN" python3 check/deploy.py production   # 미리보기는 production 대신 preview
```

`check/deploy.py`는 `index.html`·`styles.css`·`app.js`·`gallery.js`·`map-data.js`·`fonts.css`·`favicon.svg`·`vercel.json`·`fonts/*`·`assets/*`만 올립니다(README·미리보기 PNG·check 폴더는 배포 제외).

## 확인 방법

```bash
cd work/association-site && python3 -m http.server 8000
# http://localhost:8000
```

배포는 이 폴더를 그대로 정적 호스팅(GitHub Pages / Vercel)에 올리면 됩니다. 아직 배포하지 않았습니다.
