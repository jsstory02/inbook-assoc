# 인문고전독서지도사협회 홈페이지 — 시안

정적 사이트 한 벌. 서버 없이 `index.html`을 열면 바로 동작합니다(로컬 서버 권장).

```
index.html           페이지 본문(홈)
greeting.html        대표 인사말 페이지(/greeting)
styles.css           디자인 (웜 크림 화이트·진한 차콜 그레이·앰버 허니·라이트 그레이 지도)
fonts.css / fonts/   고운바탕(Gowun Batang), 고운돋움(Gowun Dodum) — 자체 호스팅(285개 서브셋)
map-data.js          대한민국 시·도 SVG 경로 데이터
app.js               지도 클릭 → 지역 선생님 프로필 전환
favicon.svg          협회 씰
assets/books/*.jpg                자격증 과정(리딩존 20기) 도서 17권의 알라딘 공개 표지 이미지(cover500 → 500px 폭 JPEG)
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

홈(`/`)은 **협회 소개 → (대표 인사말) → 선생님 찾기 → 자격증 과정 → 회원 등급 → 고여세 → 나눔** 순서입니다(2026-12-16 사용자 요청으로 순서 변경).

1. **히어로** — 협회 소개, 비전 문구, `정회원 선생님 찾기` / `자격증 과정 보기`
2. **협회 소개** — 설립 취지 문단 + 4가지 가치, 서명 줄 옆 `대표 인사말 읽기` 링크
3. **전국 정회원 선생님 찾기** — 클릭 가능한 시·도 지도(17개 시도 → 10개 권역) + 오른쪽 프로필 패널(모바일은 아래). 지역 칩·키보드(←→, Enter)로도 이동.
4. **자격증 과정** — 리딩존 인문고전독서지도사 6개월 과정(2020년 7월 시작·20기): 단계별 도서·공동탐구토론(심화 16권) / 동서양 세계관(세계사·논어·그리스로마신화·성경 + 성교육 2주) / 수료 후 연구모임·고여세 테이블리더·협회 회원 자격. **2026-12-22 추가**: 6개월 과정 월별 커리큘럼(기본과정 1개월 + 심화과정 5개월, ZOOM·정원 6명·매주), 20기 모집 공지의 심화 과정 도서 목록(새싹·나무·열매 각 4권 + 동서양 세계관 도서), 리딩존 블로그 링크
5. **회원 등급** — **회원 자격**(인문고전독서지도사 자격증 보유), 준회원/정회원 연회비·권리. ~~‘꼭 기억해 주세요’ 메모 상자~~ → 2026-12-22 삭제
6. **프로그램** — 〈고전으로 여는 세상〉(고여세) 하나 + 고여세 모둠 수업에서 쓰는 **인문고전 북클럽 웹앱(고여세 테이블리더 한정)**. `북클럽 웹앱 열기` 버튼은 2026-12-22 삭제하고 첫 화면 미리보기 이미지로 교체
7. **나눔** — 1년 기준 지원 규모, 2025 · 2026년 결연후원 내역(3명·10만 원·360만 원, 매년 동일), 2025 · 2026년 후원금 현황(수입/지출), 익명 감사 편지 2장. 2026-12-22에 ‘회비는 운영비를 빼고, 전액 나눔으로 갑니다’ 머리글·인용 카드·3항목 상자를 삭제하고 아래 장학회 이야기부터 바로 시작
8. **함께하기 CTA** + **푸터**(대표·문의·사업자 정보 자리)

### 대표 인사말 페이지 (`/greeting`)

상단 메뉴와 협회 소개에서 들어가는 별도 페이지. 대표 프로필 자리(사진 자리·이름·역할·운영/모임) + 인사말 본문 카드(5문단 + 서명)로 되어 있고, DB 없이 정적 HTML(`greeting.html`)만 씁니다. **인사말 본문은 협회 취지를 바탕으로 쓴 초안**이며, 확정 문구를 `greeting.html`의 `.greet-letter__body` 안 문단으로 바꾸면 그대로 반영됩니다. 프로필 사진은 `.greet-photo` 자리에 넣으면 됩니다.

소재지는 2026-12-16 사용자 요청으로 동·호수 없이 `전남 나주시 우정로 101`까지만 적습니다(푸터).

## 자료 출처

| 내용 | 출처 | 상태 |
| --- | --- | --- |
| 회원 등급·연회비·권리 | `work/협회-회원등급/회원등급.html` | 원문 그대로 반영(월 회비 문구는 제외) |
| 고여세 소개(단계·격주·ZOOM·90분·3~5명 모둠) | `https://goyeose.my.canva.site` | 공개 페이지 문구 기준 |
| 고여세·북클럽 링크 | `linktr.ee/goyeose`, `inbookclub.vercel.app` | 실제 링크 |
| 지도 경계 | 통계청 행정경계 2013 (southkorea-maps, KOSTAT) | 단순화 후 SVG로 변환 |
| 이지영 선생님 프로필 | 사용자 확인 정보 | 실제 |
| 단체명·대표자·고유번호·소재지·고유사업 | 사업자등록증명원(고유번호증) 원본, 2026-12-13 사용자 전달 | 실제. 푸터에 반영 |
| 나눔 수치(1년 기준 학습 390만·도서 240만·온라인 회비 180만, 2025 수입 390만·지출 360만, 결연 3명) | 고여세 2026 후원내역보고 카드뉴스 2~4장 | **내용만 본문에 반영(2026-12-14)**. 카드 이미지는 게시하지 않음. 원본은 `downloads/goyeose-sponsor/` |
| 2025·2026년 후원 동일 | 사용자 지시(2026-12-14, "장학회 후원금은 25년, 26년 동일해") | 실제. 연도 표기를 `2025 · 2026`으로 통일하고 ‘같은 후원’ 박스는 삭제 |
| 자격증 과정(2020년 7월 시작·20기·총 6개월·기본과정 1개월+심화과정 5개월 월별 커리큘럼·ZOOM·정원 6명·심화 16권·성교육 2주·수료 후 오픈채팅·카페 연구모임·고여세 테이블리더) | 리딩존 블로그 <https://blog.naver.com/sumkimi> 20기 모집 글(2026-02-03) 본문과 도서 목록 이미지 | 실제 과정·도서 안내 반영(2026-12-14 / 2026-12-22 도서·월별 과정 추가). 새싹=행복한 왕자·꽃들에게 희망을·파브르 식물 이야기·호두까기 인형 / 나무=헬렌 켈러·톰 소여의 모험·열하일기·탈무드 / 열매=한국 단편소설 40·쉽게 읽는 백범일지·지킬 박사와 하이드·셰익스피어 4대 비극 / 동서양 세계관=명심보감·논어·교양 있는 우리 아이를 위한 세계 역사 이야기 1(고대편)·이윤기의 그리스 로마 신화 1·두란노 이야기 성경 |
| 인문고전 북클럽 웹앱 미리보기 이미지 | `https://inbookclub.vercel.app` 첫 화면(로그아웃 상태, 390px 모바일 캡처, 2026-12-22) | 실제 화면. 학생·선생님 개인정보 없음 |
| 회원 자격(인문고전독서지도사 자격증 보유) | 사용자 지시(2026-12-14) | 실제 |
| 나머지 선생님 프로필 15개 | — | **삭제됨(2026-12-13)**. 지금은 DB(`assoc_members`)에 등록·승인된 정회원만 표시 |

### 드라이브 조사 결과
- `인문고전독서지도사협회`, `정관`, `자격증`, `회원등급`, `독서지도사` 검색 결과 **정관·자격증 과정 문서는 없음**.
- 관련 자료는 `고여세 회의록`(협회 업무 분담 언급), `고전으로 여는 세상_통합관리`, `고여세_교사/학생_현황` 시트.
- `고여세_교사/학생_현황`의 `시즌8_테이블리더` 탭에 선생님 29명 명단(연락처·일부 지역)이 있음 → **개인정보이므로 홈페이지에 게시하지 않음**. 프로필 등록은 본인 동의 후 진행.

## 실제 데이터로 채워야 할 곳

1. 협회 설립 취지·정관 (현재 소개 문단은 시안용 문장)
2. 자격증 과정 과정비·개설 일정 (**교육 내용·기간·수료 후 연계는 리딩존 블로그 기준으로 반영 완료**) ... 이 항목은 완료, 과정비·모집 일정은 리딩존 블로그에서 안내
3. 지역별 정회원 프로필: 이름, 지역, 활동 분야, 소개, 모임/인스타/블로그 링크
4. 회원 등급 운영 기준 3가지(자격 부여 기준 / 미활동 정회원 유지 기준 / 회비 미납 처리) — ‘꼭 기억해 주세요’ 상자는 2026-12-22 사용자 요청으로 삭제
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
- 마이그레이션 파일: `migration-assoc-members.sql` (2026-12-13 Management API로 1회 실행).
- 확인 스크립트: `check/rpc_test.py`(RPC 단위 점검), `check/ui_test.py`(Playwright 화면 점검 — 이 환경에서는 chromium 라이브러리가 없어 실행 불가).

## 2026-12-29 개편 — 프로필 항목·필터·수업 문의·도서 표지·추가 요청

### DB (`migration-2026-12-29-assoc-profile-inquiry.sql`, Management API로 1회 적용 완료)
- `assoc_members`에 객관식 프로필 컬럼 추가(기존 행과 `role_title`·`programs` 값은 보존):
  - `levels text[]` 수업 대상 `elem`(초등) · `mid`(중등) · `high`(고등)
  - `modes text[]` 수업 방식 `online`(온라인) · `offline`(오프라인)
  - `roles text[]` 역할·자격 `leader`(테이블리더) · `study`(연구모임 참여)
  - `cohort int` 리딩존 수료 기수(1~99, 미입력 null) · `recruit text` 모집 상태 `''` | `open`(수업 모집 중) | `closed`(마감) | `wait`(대기 문의)
- `assoc_public_members`·`assoc_signup`·`assoc_update_profile`·`_assoc_member_json`을 새 컬럼 포함 시그니처로 교체(한 줄 소개 `intro` 60자 제한). `assoc_update_profile`은 `role_title`·`programs`를 건드리지 않아 예전 값이 남고, 카드는 새 항목이 비어 있을 때만 예전 값(소개 제목·활동 분야)을 그대로 보여 줍니다. `assoc_signup`은 둘 다 빈 값입니다.
- `assoc_inquiries` 테이블(RLS 켜짐, anon/authenticated 직접 SELECT·INSERT 권한 없음) + RPC:
  - `assoc_inquiry_submit(member_id, parent_name, contact, level, mode, body)` — 승인된 정회원 대상만, 전화번호(숫자 7~15자리) 또는 이메일 형식 검증, 내용 5~500자
  - `assoc_inquiries_mine(token)` — 본인에게 온 문의만(관리자는 전체 + `member_name`)
  - `assoc_inquiry_mark(token, id, status)` — `new` ↔ `done`, 본인 또는 관리자만
- 로컬 검증: `check/2026-12-29/test_migration_local.py`(PGlite), `check/2026-12-29/local_ui_test.py`(Playwright + RPC 모의 응답), 라이브 적용·검증 기록 `check/2026-12-29/live-apply-result.json`.

### 수업 문의 학생 이름(선택) · 연락처(필수) — 2026-12-29 저녁 요청
- 사용자 요청: "수업 문의 남길때 학부모 이름 말고 학생 이름으로 하자" + "이름 없이 문의하고 싶을 수도 있으니 연락처만 필수로 남기자".
- 수업 문의 모달: `학부모 성함 필수` → **`학생 이름 선택`**(placeholder `예: 박서우`, maxlength 40), `회신받을 연락처 필수`·`문의 내용 필수` 유지. 안내문은 `학생 이름은 비워 두셔도 되고, 회신받을 연락처는 꼭 적어 주세요. 남기신 연락처는 해당 선생님과 협회 관리자만 확인합니다.` 이름을 한 글자만 적으면 `학생 이름은 두 글자 이상 적어 주세요. 이름 없이 보내려면 비워 두세요.` 오류.
- **DB 변경 없음**: 실제 DB 함수 `assoc_inquiry_submit`이 `p_parent_name`을 2~40자로 검증해 빈 이름은 `parent_name` 오류를 돌려주므로, 프런트에서 이름이 비면 `'미기재'`(3자)를 `p_parent_name`으로 보내 저장한다(컬럼명·RPC 인자·DB 함수는 그대로).
- 받은 수업 문의 카드: 이름이 있으면 **`박서우` + 작은 `학생` 표기**, 저장값이 `'미기재'`(또는 빈 값)면 **`(이름 미기재)`**로 표시. 목록 머리 안내문에 `이름을 적지 않은 문의는 (이름 미기재)로 표시됩니다.` 추가.
- 로컬 검증: `check/2026-12-29/inquiry_name_ui.py`(Playwright, RPC 모의 함수에 DB와 같은 이름 2~40자 검증 적용) — 결과 `check/2026-12-29/inquiry-name-result.json`, 캡처 `check/2026-12-29/inquiry-shots/`, 확인용 이미지 `downloads/협회-수업문의-학생이름-변경.png`.

### 화면
- 정회원 가입·프로필 수정 폼: `수업 대상`·`수업 방식`·`역할 · 자격`·`리딩존 수료 기수`·`모집 상태`(객관식 칩) 추가, `한 줄 소개` 60자 카운터, `소개 제목`·`활동 분야` 입력 삭제.
- 프로필 카드: 모집 상태 배지·역할/자격 배지·수업 대상/방식 칩 + `수업 문의 남기기` 버튼.
- 정회원 지도: `수업 방식` 필터 `전체` · `온라인 가능` · `오프라인`(권역 선택과 함께 적용, 권역 인원 수·빈 상태 안내 연동).
- 수업 문의 모달(학부모, 로그인 불필요) + 로그인 후 `받은 수업 문의`(미확인 배지, 답변 완료 표시). — **2026-12-29 저녁 수정**: 아래 ‘수업 문의 학생 이름’ 항목 참고
- 자격증 과정: `자격증 과정 신청하기` 앰버 버튼(`https://blog.naver.com/sumkimi`), 도서 목록 17권에 표지 카드.
- 준회원·정회원 카드 높이·하단 가입 대상/자격 요건 줄맞춤(`align-items:stretch`, `.tier-foot` 최소 높이).
- 회비 나눔 안내는 `나눔`(장학회) 섹션에만 남기고 소개 배지·회원 등급 아래 문구·CTA 문구·대표 인사말 한 문단을 삭제. 인문고전 북클럽 웹앱 설명 카드·미리보기 이미지·푸터 링크 삭제(고여세 프로그램 카드는 유지).

## 2026-12-30 — 받은 수업 문의 삭제

사용자 요청: "받은 수업 문의는 삭제 가능하게 해줘. 운영자는 어디서 이걸 확인해?"

- **운영자(관리자) 확인 위치**: 홈페이지에서 관리자 계정(이지영, `is_admin=true`)으로 로그인 → 상단 **`받은 수업 문의`** 버튼(미확인 숫자 배지). 관리자에게는 **전체 회원(선생님)에게 온 문의가 `대상 선생님 ○○` 이름과 함께** 보이고, 일반 선생님은 자기에게 온 문의만 보입니다.
- DB: `migration-2026-12-30-assoc-inquiry-delete.sql` — `assoc_inquiry_delete(p_token text, p_id uuid)` (`security definer`, `search_path = public`, `anon`/`authenticated` 실행 권한). 토큰이 없으면 `no_session`, 본인 문의(`member_id = me.id`) 또는 관리자(`me.is_admin`)만 삭제, 아니면 `not_found`(행 유지). `assoc_inquiries` RLS·직접 접근 권한 회수는 그대로.
- 화면: 받은 수업 문의 카드 하단 오른쪽에 조용한 **`삭제`** 버튼(`.inq-del`) 추가 — `답변 완료로 표시`/`새 문의로 되돌리기` 옆. 클릭 시 확인창 `이 수업 문의를 삭제할까요? 삭제한 문의는 복구할 수 없습니다.` → 취소하면 그대로, 확인하면 `assoc_inquiry_delete` 호출 → 목록·`미확인 N건`·상단 버튼 배지 즉시 갱신, 토스트 `수업 문의를 삭제했습니다.` 이미 지워진 문의면 `문의를 찾을 수 없습니다. 이미 삭제되었을 수 있습니다.` 안내 후 목록 갱신. 안내문에 `삭제한 문의는 복구할 수 없습니다.` 추가.
- 로컬 검증: `check/2026-12-30/test_delete_local.py`(PGlite, ALL LOCAL SQL CHECKS PASSED — 본인 삭제 OK, 관리자 타인 문의 삭제 OK, 일반 교사 타인 문의 삭제 `not_found`·행 유지, 비로그인 `no_session`, anon 직접 DELETE 거부), `check/2026-12-30/delete_ui_test.py`(Playwright — 데스크톱 일반 교사·관리자·모바일 390, ALL PASS). 결과 `check/2026-12-30/local-sql-result.json`·`delete-ui-result.json`, 캡처 `check/2026-12-30/shots/`, 확인용 이미지 `downloads/협회-받은문의-삭제버튼.png`(`compose_image.py`로 합성).
- 라이브 적용·검증: `check/2026-12-30/apply_delete_live.py`(일회용 `SUPABASE_ACCESS_TOKEN`, 임시 회원·임시 문의 2건만 만들어 RPC 확인 후 정리·이지영님 token/updated_at 원복, `live-apply-result.json` — LIVE APPLY + RPC CHECKS PASSED), `check/2026-12-30/live_delete_verify.py`(`live-delete-result.json` — LIVE ALL PASS).

## 배포

| 항목 | 값 |
| --- | --- |
| 공개 주소 | <https://inbook-assoc.vercel.app> |
| Vercel 프로젝트 | `inbook-assoc` (팀 `reading-club2`) — 기존 `ezinbook`·`bookclub`과 별개 |
| Vercel Authentication | 해제(로그인 없이 공개) |
| GitHub 저장소 | <https://github.com/jsstory02/inbook-assoc> |
| Git 자동 배포 | **연결 안 됨** — Vercel의 GitHub 앱이 이 저장소에 접근 권한이 없어 대시보드에서 저장소를 추가해야 함 |

수동 재배포(2026-12-16에는 볼트의 기존 `VERCEL_TOKEN`이 만료돼 403이 났고, 사용자가 넣어 준 `VERCEL_DEPLOY_TOKEN`으로 배포했습니다):

```bash
vercel deploy --prod --yes --scope reading-club2 --token "$VERCEL_TOKEN"
```

이 작업 환경에는 Node/`vercel` CLI가 없어, 같은 배포를 Vercel REST API로 한다:

```bash
cd work/association-site
VERCEL_TOKEN="$VERCEL_TOKEN" python3 check/deploy.py production   # 미리보기는 production 대신 preview
```

`check/deploy.py`는 `index.html`·`greeting.html`·`styles.css`·`app.js`·`map-data.js`·`fonts.css`·`favicon.svg`·`vercel.json`·`fonts/*`·`assets/**/*`(도서 표지 포함)만 올립니다(README·미리보기 PNG·check 폴더는 배포 제외).

2026-12-29 배포: `dpl_HR5wY9xLSN7XvNGyoHpC2osg8aXH` (프로덕션, `inbook-assoc.vercel.app`). 이전에 볼트에 있던 `VERCEL_TOKEN`은 만료(403 invalidToken)되어 일회용 `VERCEL_TOKEN_DEPLOY`로 배포한 뒤 두 토큰 모두 볼트에서 삭제했습니다.

2026-12-29 저녁 재배포(수업 문의 학생 이름·선택 변경): `dpl_H2a3LanpcqJYPQenNikt6tGvFfrx` (프로덕션 READY, 별칭 `inbook-assoc.vercel.app`). 일회용 `VERCEL_TOKEN_DEPLOY`로 배포 즉시 `vault delete-secret VERCEL_TOKEN_DEPLOY`로 삭제(볼트 명명 시크릿 0개). 라이브 검증 `check/2026-12-29/live_inquiry_name_verify.py` — `LIVE ALL PASS`(app.js·styles.css 로컬과 SHA-1 일치, 라이브 모달 '학생 이름 선택'·'회신받을 연락처 필수', 빈 이름 제출 시 `p_parent_name='미기재'`, 받은 문의 '박서우 학생'·'(이름 미기재)' 표시, 콘솔 오류 0).

2026-12-30 배포(받은 수업 문의 삭제): DB 마이그레이션을 일회용 `SUPABASE_ACCESS_TOKEN`으로 적용·검증 후 즉시 `vault delete-secret SUPABASE_ACCESS_TOKEN`, 이어 `dpl_BTAWXKjHujgXJBeX8msdQYxRfuqy` (프로덕션 READY, 별칭 `inbook-assoc.vercel.app`) 배포 후 즉시 `vault delete-secret VERCEL_TOKEN_DEPLOY`(볼트 명명 시크릿 0개 확인). 라이브 검증 `check/2026-12-30/live_delete_verify.py` — `LIVE ALL PASS`(app.js·styles.css 로컬과 SHA-1 일치, 라이브 카드 '답변 완료로 표시'+'삭제' 버튼, 확인창 문구, 취소 시 변화 없음·확인 시 목록/배지 갱신, 관리자 전체 문의 삭제, 실제 DB `assoc_inquiry_delete` 잘못된 토큰 → `no_session`, 콘솔 오류 0 · 가로 넘침 0). 실제 DB 문의 1건은 그대로 보존(임시 행만 사용 후 정리).

## 확인 방법

```bash
cd work/association-site && python3 -m http.server 8000
# http://localhost:8000
```

배포는 이 폴더를 그대로 정적 호스팅(GitHub Pages / Vercel)에 올리면 됩니다. 아직 배포하지 않았습니다.
