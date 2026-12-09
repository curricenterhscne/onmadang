# CLAUDE.md — 온마당 본체 개발 컨텍스트

> 이 파일은 Claude Code가 세션 시작 시 자동으로 읽는 프로젝트 지침입니다.
> 레포 루트(`onmadang/`)에 두세요.
> 최종 검증 2026-08-13 (폴더 실측 대조)

## 프로젝트 개요

충청남도교육청 고교학점제 종합지원 포털 **「온마당」** 본체 (`onmadang.or.kr`).
기존에 개발된 자산들을 새 메뉴 구조로 묶는 **통합 포털**이며, 자산을 새로 만들지 않고 **링크/임베드로 연동**한다.

- **개발 주체**: 담당 장학사 (직접 개발, Claude Code 활용)
- **협업**: 중등교육팀 (콘텐츠·검수)
- **런칭/배포**: 외부 인프라 용역 (정규 서버·도메인·SSL)
- **목표**: **2026년 7월 31일 — 기능적 완성** (죽은 링크 0, 전 메뉴 도달·동작, 콘텐츠 채움)

---

## ★ 진행 전략 — 기능 우선, 디자인 후행

**2026-07 전략 수정.** 이전의 "이미지 슬롯을 미리 비워두고 디자인과 병렬 진행"은 폐기한다.

```
[1단계] 전체 사이트를 기능적으로 완성한다  ✅ 완료
             ↓  완성된 화면을 업체에 넘김
[2단계] 디자인 업체가 완성된 사이트의 "껍데기"를 교체한다  ← 지금 여기 (진행 중)
```

- 업체는 빈 슬롯이 아니라 **동작하는 실제 화면**을 보고 디자인한다. 넘길 산출물은 슬롯ID 목록이 아니라 **완성된 사이트 URL + 화면 목록**이다.
- 따라서 코딩 시 **리스킨 가능성**이 최우선 품질 기준이다:
  - 색·서체·간격·모서리·그림자는 **전부 토큰으로**. raw 값을 인라인에 박지 않는다.
  - 같은 역할의 요소는 같은 클래스를 쓴다. 한 번 정의한 컴포넌트를 페이지마다 새로 만들지 않는다.
  - 레이아웃 구조와 시각 스타일을 섞지 않는다. 나중에 스타일만 걷어낼 수 있어야 한다.

> 디자인 결과물이 오면 **DS v2.0**으로 토큰화해 온마당에 먼저 적용하고, 형제 앱은 이후 브리지 레이어로 재스킨한다.

### 2단계 진행 현황 (2026-10-21~, 2026-11-16 갱신)

작업 자료·진행 현황은 **`docs/design-renewal/`**, 날짜별 경위는 `WORKLOG.md`. 작업은 `main`에서 한다.

- `design-renewal-preview` 브랜치와 워크트리(`../onmadang-preview`)는 **옛 작업 자리**다. `main`보다 뒤처져 있으니 거기서 작업하지 말 것.
- 온라인 공동교육과정 신청 사이트(형제 레포 `enrollment_cne`)도 같은 색·서체를 쓴다. 온마당 토큰 값을 바꾸면 그쪽 `src/index.css`의 `--om-*`도 맞춘다.

---

## 기술 원칙 (반드시 지킬 것)

1. **빌드 도구 없는 순수 정적 사이트** — HTML/CSS/JS만. 프레임워크·번들러 도입 금지(요청 전까지).
2. **커스텀 도메인 + GitHub Pages 배포** (`onmadang.or.kr`, CNAME 존재).
   - 내부 링크는 **반드시 상대경로** (`./about/`, `../safety/`). 절대경로(`/about/`) 금지.
   - **CSS 변수 안의 `url()`은 그 변수를 쓰는 CSS 파일 기준으로 풀린다.** `common.css`가 쓰는 `--ic`·`--hero-icon`·`--hero-img`를 페이지에서 정할 때는 `../img/…`(assets/css 기준)로 쓴다(2026-11-18 수강신청 입구 아이콘 깨짐).
   - **예외: 루트 `404.html`만 절대경로**를 쓴다. GitHub Pages가 없는 주소(`/a/b/c`)에서 이 파일을 그 주소 그대로 보여 주므로 상대경로가 깨진다.
   - `sitemap.xml`·`robots.txt`(2026-11-18)에는 도메인이 박혀 있다. 도메인을 바꾸면 함께 고친다. sitemap에는 공개 메뉴에서 닿는 25쪽만 넣었다 — 새 공개 페이지를 만들면 추가한다.
   - 형제 레포로 가는 링크는 **풀 URL** 사용.
3. **캐릭터 사용 가능** — 꾸꾸클럽 캐릭터(팬꾸미·토꾸미·꾸미)의 **저작재산권이 확보되어 사용 제한이 해제되었다.**
   - 출처: `cne-design-system/assets/characters/*.svg` (CDN 참조)
   - 인라인 클로버 SVG placeholder는 여전히 유효하다. 캐릭터가 어울리지 않는 자리(작은 아이콘, 판정 결과 등)에는 계속 클로버를 쓴다.
   - 캐릭터는 **장식**이다. 정보 전달에 필수적이지 않으므로 `alt`는 캐릭터 이름 또는 `aria-hidden` 처리.
4. **디자인 토큰 우선** — raw 색값 직접 사용 금지. **아래 「디자인 토큰」 절의 실제 이름을 쓸 것.**
5. **웹 접근성(KWCAG)** — svg `aria-label`, 이미지 `alt`, landmark, 키보드 포커스, 색대비 준수.
   - 상태·판정은 **색만으로 구분하지 않는다.** 텍스트를 항상 병기한다.
5-1. **문체 — 건조하고 정중하게 사실만.** 홍보·설득 톤을 쓰지 않는다. 느낌표·구호·감탄 표현을 쓰지 않고, 혜택을 단정하는 대신 조건을 함께 적는다.
   (예: ❌ "고교 학점과 대학 학점을 동시에!" → ✅ "이수한 학생에게 고등학교 학점을 인정하며, 해당 대학에 진학하는 경우 그 대학의 학칙에 따라 대학 학점을 추가로 인정합니다.")
5-2. **문장 끝맺음 통일** (2026-11 외부 피드백으로 정함)
   - 본문 문장은 **「~합니다.」** 로 끝낸다. 안내·권유도 「~해 보세요.」가 아니라 **「~해 보십시오.」**
   - 표·목록·카드 안의 짧은 항목은 **명사형으로 끝내고 마침표를 찍지 않는다.** 한 칸에 두 문장이 필요하면 둘 다 「~합니다.」로 쓴다.
   - 예외: 학생의 말로 쓴 제목·질문(「뭘 골라야 할지 모르겠어요」, FAQ 질문), 버튼·입력 안내 같은 UI 문구, 원본을 이식한 문서(`dual_credit/curriculum.html`의 참고문헌 등)
6. **회원가입·서버 저장 0** — 학생 개인정보를 서버로 보내지 않는다. Supabase(`yhrgvnttjlitukrxdfdo`)는 **수강신청(`apply/`)과 알림·소통 마당 게시판(`board/`, 표 `board_*`, 2026-11-18~)만** 쓴다. 다른 기능에서 접근 금지. 게시판에는 학생 개인정보를 두지 않는다.
7. **2022 개정 교육과정 단일 기준** — 2015 개정 데이터·분기를 새로 만들지 않는다.
8. **★ 추정하지 말고 실측할 것** — 토큰 이름, 데이터 구조, 내보내기 스키마는 **문서가 아니라 실제 파일을 열어 확인한다.** 이 문서의 기술도 시간이 지나면 어긋날 수 있다. (2026-07 시점에 실제로 토큰 이름과 데이터 신뢰도가 문서와 달랐던 전례가 있다.)

---

## 디자인 토큰 ⚠️ 실측 기준

**레포에 토큰 체계가 두 개 공존한다. 페이지가 어느 쪽에 속하는지 먼저 확인할 것.**

### ① 본체 페이지 — `assets/css/common.css`

`design/index.html`, `design/check/`, `safety/`, `board/`, `dual_credit/`, 신규 페이지 전부.

토큰 이름과 값은 `common.css`의 `:root`를 열어 확인한다(2026-11-18 업체 최종 가이드 반영값). 쓰임 규칙:
- 단추는 `--radius-btn`, 입력 칸은 `--radius-input`, 배지·태그·메뉴는 `--radius-pill`. 카드 제목은 PC 최대 20px.
- `--error`는 글자색으로도 쓸 수 있다. `--brand-ink`는 밝은 바탕 위 이동 경로 글자다.
- `--brand-d`·`--accent-d`는 업체 가이드에 값이 없어 담당자가 확정한 값이다(대비 검증 완료). 임의로 바꾸지 말 것.

> **`--color-*` 토큰은 본체에 존재하지 않는다.** 이전 문서에 그렇게 적혀 있었으나 실제와 다르다. 본체 페이지에서 `var(--color-brand)`를 쓰면 아무것도 적용되지 않는다.

### ② `design/majors/` · `design/selector/` — CDN 디자인 시스템

`cne-design-system`의 `tokens/design-tokens.css` + `components/components.css`를 CDN으로 참조하며, 여기서만 **`--color-*`와 `.kk-*` 컴포넌트**를 쓴다. 두 폴더는 공통 헤더/푸터를 쓰지 않는다.

- 서체: **Pretendard** (`@v1.3.9` 버전 핀 고정됨). 2026-11-18부터 사이트 전체가 **`variable/pretendardvariable-dynamic-subset.min.css`**를 쓴다 — 전체 파일(`pretendardvariable.min.css`, 2MB)로 되돌리지 말 것
- 배지 규칙: ★권장=그린 / ◆핵심=진블루 / 온라인=스카이
- DS CDN은 커밋 `d095eef`(**v2.1**, 업체 가이드 수정본 반영, 2026-11-18, 전체 해시)로 고정이다. 바뀐 값은 `cne-design-system/CHANGELOG.md`. DS를 갱신하면 `majors/index.html`·`selector/index.html`·`selector/guide.html`의 해시 8곳을 함께 바꾼다.

---

## 공통 헤더·푸터

```html
<div id="om-header" data-active="design"></div>
...
<div id="om-footer"></div>
<script src="../../assets/js/common.js"></script>
```

- `common.js`가 placeholder를 **`outerHTML`로 교체**한다. 실행 후 `#om-header`는 사라지는 것이 정상이다.
- base 경로는 자기 `<script src>`에서 자동 계산하므로 경로를 정확히 쓸 것.
- GNB·모바일 메뉴·상단 안내 배너·클로버 SVG defs가 함께 주입된다.
- **상단 안내 배너는 현재 비어 있다** (2026-08-20에 「리디자인 작업 중」 문구 삭제). `common.js`의 `var banner = ''`에 문구를 채우면 다시 뜬다. `.renewal-banner` 스타일은 `common.css`에 남아 있다.
  다시 쓸 때는 `common.js`를 안 쓰는 **`apply/app.html`의 인라인 배너도 함께** 넣어야 한다 (총 2곳. `design/selector/guide.html`은 2026-11-17부터 `common.js`를 쓴다).
- `data-active` 값: `home` `about` `design` `safety` `board` `enroll`(수강신청 입구 — GNB 메뉴가 아니라 헤더 오른쪽 「수강신청」 단추가 켜진다)

### ⚠️ `common.css`는 요소 선택자에도 스타일을 건다

외부에서 만든 문서를 이 사이트로 이식할 때 **클래스 충돌만 보면 안 된다.**

| 선택자 | 효과 | 이식 시 조치 |
|---|---|---|
| `header{position:sticky;top:0;z-index:100}` | 문서 안의 `<header>`가 화면 상단에 고정되어 **GNB를 침범한다** | `<div>`로 바꾼다 |
| `.wrap{max-width:var(--maxw)}` | 원본이 `.wrap`을 쓰면 폭이 깨진다 | 원본 CSS를 자체 래퍼 클래스 아래로 스코프 |
| `*{margin:0;padding:0}` · `a{color:inherit}` | 원본의 기본 여백·링크색이 사라진다 | 필요한 값을 스코프 안에서 다시 지정 |

(2026-08-20 `dual_credit/curriculum.html` 이식 때 `header`와 `.wrap` 둘 다 실제로 깨졌다.)

### 공통 헤더가 제공하는 전역 유틸

`common.js`는 헤더/푸터만 주입하는 것이 아니다. 아래 전역을 함께 제공한다.

| 전역 | 위치 | 역할 |
|---|---|---|
| `#clv` SVG symbol | `common.js` | 인라인 클로버. `<use href="#clv"/>`로 사용 |

---

## 메뉴 구조 (GNB 순서 고정)

순서를 바꾸지 말 것. **안내가 항상 첫 번째.**

| # | 대메뉴 | 폴더 | 하위 | 상태 |
|---|---|---|---|---|
| 1 | **고교학점제** | `about/` | 고교학점제란? / 학생 주도성과 고교학점제 / 꾸꾸클럽 | ✅ 완료 |
| 2 | **진로·학업 설계** | `design/` | 아래 참조 | ✅ 3관문 재편 완료 |
| 3 | **4대 안전망** | `safety/` | 학교 교육과정 / 충남온라인학교 / 공동교육과정 / 학교 밖 교육 | ✅ 완료 |
| 4 | **알림·소통 마당** | `board/` | 공지사항 / 자료실 | ✅ Supabase 게시판(2026-11-18). 담당자는 `board/admin/`에서 쓴다 |

> GNB 표기는 `common.js` 기준 **「고교학점제」**다(「고교학점제 안내」가 아니다).

### 「진로·학업 설계」 = 질문 3관문 구조 (2026-07 재편)

옛 5단계 선형 구조는 폐기했다(수업용 워크북을 웹으로 옮겼다가 실패). **완주를 전제하는 구조를 다시 만들지 말 것.** 허브는 위계 없는 카드 3장이다. 하위 모듈·설계 원칙(점수·등급 없음, A4 결과지 등)은 **`design/CLAUDE.md`**에 있다.

---

## 자산 연동

자세한 명세는 `ASSETS.md` 참조.

| 자산 | 위치 | 연동 방식 |
|---|---|---|
| ① 대학 학과·권장 과목 | `design/majors/` (폴더 통합) | 내부 상대경로 |
| ② 과목 선택 실습 | `design/selector/` (폴더 통합) | 내부 상대경로 |
| ③ 공동교육과정 수강신청 | 온라인: 외부 사이트 `enrollment-cne.vercel.app`(형제 레포 `enrollment_cne`) · 지역연계: `apply/app.html?program=joint_regional` — 둘 다 `enroll/` 입구에서 연결 | 외부 링크 / 내부 상대경로 |
| ④ 고교-대학 연계 과목 교육과정 | `dual_credit/curriculum.html` (원본 문서 이식) | 내부 상대경로 |
| ⓪ 디자인 시스템 | CDN (`curricenterhscne/cne-design-system`) | CDN 참조 |

> **마감 안내 페이지가 두 개다. 용도가 다르니 섞지 말 것.**
> `safety/enrollment-closed.html` = **공동교육과정** 수강신청 안내 (자산③)
> `apply/index.html` = **고교-대학 연계 학점 인정(학교 밖 교육)** 수강신청 마감 안내

**①↔② 브리지**: 학과 모달 → `?want=&core=&majorId=` → selector 자동선택 → 토스트.
이 로직은 ①②가 이미 보유. 브리지 URL은 상대경로(`../selector/`).

---

## 앱·모듈 레지스트리

이 레포에는 여러 독립적인 앱/모듈이 공존한다.
**`CLAUDE.md`가 있는 폴더는 반드시 그 문서를 먼저 읽을 것.** 없는 폴더는 코드를 직접 확인한다.

| 폴더 문서 | 상태 |
|---|---|
| `apply/CLAUDE.md` | ✅ (admin/ 내용 포함 — admin 전용 문서는 두지 않음) |
| `board/CLAUDE.md` | ✅ |
| `design/CLAUDE.md` | ✅ |
| `design/majors/CLAUDE.md` · `design/selector/CLAUDE.md` | ✅ (수정 금지 경계·데이터 명세) |
| `dual_credit/CLAUDE.md` | ✅ (`support/` 포함) |
| `about/` · `safety/` · `resources/` · `dream_up/` | ❌ 없음 — 정적 콘텐츠 페이지라 별도 문서를 두지 않는다 |

### 학생·교사용 본체 (GNB에서 도달 가능)

| 폴더 | 성격 | 공통 헤더/푸터 | 핵심 파일 | 비고 |
|---|---|---|---|---|
| `about/` | 고교학점제 안내 | ✅ 사용 | `index.html` `what-is.html` `student-agency.html` `kkukku-club.html` | ✅ 구축 완료. `kkukku-club.html`은 2026-10-21 신설(캐릭터 소개, 콘텐츠는 업체 중간보고 PDF 원문) |
| `apply/` | 수강신청 | 파일별로 다름 ⚠️ | **`app.html`**(앱, ❌독립) · `index.html`(마감 안내, ✅사용) · `_embed_data.js` | **앱은 `app.html`이다** — `apply/CLAUDE.md` 필독 |
| `apply/admin/` | 수강신청 관리자 대시보드 | ❌ 독립 | `index.html` | Edge Functions API |
| `board/` | 알림·소통 마당 | ✅ 사용 (`admin/` 제외) | `index.html`(첫 화면) `notices.html` `notice.html` `resources.html` `resource-view.html` `admin/` | Supabase `board_posts` + Edge Function `board-admin`. `board/CLAUDE.md` 필독 |
| `dual_credit/` | 고교-대학 연계 안내 + 신청 개폐 | ✅ 사용 | `index.html`(제도 안내), `curriculum.html`(과목 교육과정) | 신청 링크는 `enroll.js`가 제어. `courses.html`은 **링크 비노출** |
| `design/` | 진로·학업 설계 허브 | ✅ 사용 | `index.html` | ✅ 3관문 재편 완료 |
| `design/check/` | 내 선택 점검 | ✅ 사용 | `index.html` | 판정 7종 · A4 인쇄 |
| `design/compass/` | 진로 나침반 | ✅ 사용 | `index.html` | ✅ 구현 완료 |
| `design/outside/` | 미개설 과목 대안 | ✅ 사용 | `index.html` | ✅ 구현 완료 (GNB 미노출, 허브 본문 링크) |
| `design/majors/` | 대학 학과 안내 (자산①) | ✅ 사용 + CDN DS | `index.html`, `app.js` | 기존 로직 유지 |
| `design/selector/` | 과목 선택 실습 (자산②) | ✅ 사용 + CDN DS | `index.html`, `guide.html` | 기존 로직 유지 |
| `policy/` | 개인정보처리방침·이메일무단수집거부 | ✅ 사용 | `privacy.html` `email.html` `policy.css` | 푸터에서 연결. 수집 항목이 바뀌면 `privacy.html`도 수정 |
| `safety/` | 4대 안전망 페이지들 | ✅ 사용 | HTML 6개 (`index` + 4대 안전망 4개 + `enrollment-closed`) | 정적 콘텐츠. 기획 메모 `.md` 1개 동거 |
| `enroll/` | **수강신청 입구**(2026-11-11) — 헤더 「수강신청」 단추(과목 선택 실습 왼쪽, 보라)로 들어온다 | ✅ 사용 | `index.html`(프로그램 4개 칸) · `closed.html?p=online\|regional\|dual\|dreamup`(공통 「기간 아님」) | 칸은 DB 신청 기간을 `assets/js/enroll-status.js`로 읽어 앱 또는 「기간 아님」으로 바뀐다. 온라인은 별도 사이트(`enrollment_cne`), 지역연계는 늘 앱으로 연결. **모든 수강신청 진입점은 이 입구로 모은다.** 상세는 `apply/CLAUDE.md` |

### ⚠️ 링크되지 않는 부속 페이지 (직접 URL 배포용)

**GNB·본문 어디에서도 링크되지 않는다.** 담당자가 URL을 직접 배포하는 문서형 페이지들이다.
사이트를 훑어서는 발견되지 않으므로, **"죽은 링크 0" 점검이나 일괄 수정 작업에서 빠뜨리기 쉽다.**
지워도 내부 죽은 링크는 생기지 않지만 **외부에 배포된 URL이 깨진다.** 임의로 정리하지 말 것.

| 경로 | 규모 | 성격 | 공통 헤더 |
|---|---|---|---|
| `dream_up/index.html` | 약 517줄 | 2026-2학기 꿈키움 학교 밖 교육 **강좌 안내** | ❌ |
| `dream_up/check/index.html` | 약 65줄 | 이수 결과 **조회 종료 안내**. 2026-11-05에 조회 페이지를 내리고 공지로 교체 (가린 이름과 강좌·이수 결과 1,081건이 페이지 소스에 평문으로 있었다) | ✅ |
| `dream_up/attendance/index.html` | 약 64줄 | 출석부 **열람 종료 안내**. 2026-09-03에 뷰어를 내리고 공지로 교체 | ✅ |
| `dual_credit/support/` | 약 401줄 + PDF | 수업 운영 안내 협의회 | ❌ |
| `dual_credit/inform/dual_credit_2026_2_start.html` | 약 698줄 | 2026-2학기 고교-대학 연계 과목 **수업 시작 안내** (수강 확정 학생 대상). `readme.md` 동거 | ❌ |
| `resources/teacher/online_class/` | 약 793줄 + PDF 19개 | 온라인 공동교육과정 교수·학습 도움 자료집 | ❌ |
| `dual_credit/courses.html` | 약 520줄 | 학기별 개설 강좌 카탈로그. **2026-08-20에 링크를 걷어냈다** (`dual_credit/CLAUDE.md` 참조) | ✅ |
| `2015/index.html` | 22줄 | `onmadang.or.kr` 리다이렉트 (구 URL 호환) | ❌ |
| `apply/admin-test/index.html` | 약 15줄 | **옛 테스트 사본 주소의 이동 페이지** — 2026-11-11 `enrollment-multiprogram` 병합으로 정식 `apply/admin/`에 통합. 지역청에 배포된 주소 보호용으로 `../admin/`으로 넘긴다(noindex). 지우지 말 것 | ❌ |
| `apply/app-test.html` | 약 15줄 | **옛 테스트 사본 주소의 이동 페이지** — 정식 `apply/app.html`로 넘기며 `?program=`·`&region=` 조건을 그대로 붙인다(noindex). 지우지 말 것 | ❌ |

> 학생 동선에 있는 **「학교 밖 교육」은 `safety/off-campus_courses.html`**이다. 파일 하나이며, 같은 이름의 폴더는 이제 없다.

#### 2026-09-03에 삭제한 것 — 되살리지 말 것

담당자 판단으로 아래를 지웠다. **외부에 배포된 URL이 있다면 깨진다**(내부 죽은 링크는 없었다 — 삭제 전 인바운드 링크 0건 확인).

| 삭제한 경로 | 사유 |
|---|---|
| `off-campus_courses/` 전체 (3개 문서) | 내용이 `dream_up/`으로 이전됨. 원본은 담당자가 별도 백업 보유 |
| `dream_up/attendance/pages/` (JPG 159장) | 열람 기간 종료. **학생 명단이 담긴 스캔본이라 무인증 공개 상태였다** → 재게시 시 접근 통제 필요 |
| `pilot001.html` | 홈 구 시안. 정식 홈은 `index.html` |

### 접속 통계 — GoatCounter

`https://onmadang.goatcounter.com/count` 스니펫을 페이지마다 **인라인으로** 넣는다 (`common.js`가 주입하지 않는다).

```html
<script data-goatcounter="https://onmadang.goatcounter.com/count"
        async src="//gc.zgo.at/count.js"></script>
```

- **2026-11-19부터 공개 페이지 전부에 적용**(38개). 빠진 것은 관리 화면(`apply/admin/`·`board/admin/`·`apply/admin/guide/`), 바로 넘기는 이동 페이지(`2015/`·`apply/app-test.html`·`apply/admin-test/`), 틀 파일 `tools/lookup/template.html`뿐이다.
- `design/selector/`는 고른 과목을 주소(`?y=&s=&p=`)에 적으므로 `window.goatcounter.path`로 **경로만** 보낸다. 다른 쪽은 기본값(경로+쿼리)이다.
- 통계 보는 법은 `apply/admin/guide/province.html` 11절(운영 담당용).
- 새 페이지를 만들면 **직접 넣어야 한다.** 관리자 페이지(`apply/admin/`)에는 넣지 않는다.

### 공유 모듈·selector 데이터

`design/js/`·`design/data/` 공유 모듈과 selector 데이터 규칙(**`summary.groupBreakdown`을 그대로 쓰지 말 것** 등)은 `design/CLAUDE.md`·`design/selector/CLAUDE.md`에 있다. 이 데이터를 다루기 전에 먼저 읽을 것.

### 데이터 동기화 주의

`apply/_embed_data.js`와 `dual_credit/courses.html`은 **동일한 14개 강좌 데이터**를 각각 보유한다 (필드명이 다름).
강좌 정보 수정 시 **반드시 양쪽 동시 수정**. 필드 매핑은 각 폴더의 CLAUDE.md 참조.

---

## 작업 방식

- `prompts/` 폴더의 단계별 프롬프트를 순서대로 사용.
- 각 단계 완료 후 의미 단위로 커밋(메시지는 한국어). **커밋·푸시는 승인 후에만.**
- 작업 기록은 `WORKLOG.md`에 남긴다.
- 콘텐츠 텍스트는 팀이 교체할 수 있도록 플레이스홀더나 명확한 구획으로 작성.
- 새로운 앱/모듈 추가 시 해당 폴더에 `CLAUDE.md`를 작성하고 위 레지스트리에 등록.
- **폴더 문서에 줄 수·개수 같은 변동값을 적을 때는 "약"을 붙이고, 함수명·필드명은 코드를 열어 대조한 뒤 적는다.** 실제로 존재하지 않는 함수명이 문서에 남아 있던 전례가 있다.
- **로컬 확인은 HTTP 서버로.** `fetch`를 쓰는 페이지는 `file://`에서 동작하지 않는다 → `python3 -m http.server 8080`

## 하지 말 것

- ①② 자산의 핵심 로직(데이터 로드, 브리지 파라미터 처리 등) 재구현 ❌ → 기존 코드 유지
- 절대경로 내부 링크 ❌
- 빌드 도구·프레임워크 임의 도입 ❌
- GNB 순서 변경 ❌
- 「링크되지 않는 부속 페이지」를 안 쓰는 파일로 보고 정리 ❌ → 외부 배포 URL이 깨진다
- 수강신청 앱을 고치라는 요청에 `apply/index.html`을 열기 ❌ → 앱은 `apply/app.html`이다
- 본체 페이지에 `var(--color-*)` 사용 ❌ → 존재하지 않는 토큰이다
- 학생 정보를 서버·localStorage에 저장 ❌
- 학생 명단·이수 결과·스캔본을 저장소에 커밋 ❌ → `docs/privacy/README.md`. 저장소는 공개이고 삭제해도 이력에 남는다. 학생 자료를 다루는 페이지는 `docs/privacy/register.json`에 종료일과 함께 등록한다
- 완주를 전제하는 선형 구조 ❌ (실패 전례 있음)
- 비주얼 완성도에 시간 쏟기 ❌ → 껍데기는 디자인 업체가 교체한다
- `oninput`으로 실시간 필터링하는 검색창에 `autocomplete="off"` 누락 ❌ → 브라우저가 과거 입력값을 자동완성 제안하고, 방문자가 선택하면 필터가 의도치 않게 걸린다. `dream_up/index.html`·`dual_credit/courses.html`에서 실제로 발생(2026-09-03). 새 검색창은 `type="search"` + `autocomplete="off"` + `role="searchbox"`로 만들 것 (`apply/app.html`의 `.search-box`가 검증된 패턴)
