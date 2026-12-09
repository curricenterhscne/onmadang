# CLAUDE.md — 과목 선택 실습 (design/selector/)

> **통합 자산 ②.** 원본 레포 `curricenterhscne/course_selector_cne`.
> **공통 헤더/푸터 사용** (`common.js` + `common.css`). CDN 디자인 시스템(`--color-*`, `.kk-*`)도 함께 쓴다.
> 최종 검증 2026-07-24 (실측)

## ⚠️ 수정 금지 경계

**핵심 로직(데이터 로드, 학점 집계, 브리지 파라미터 처리, 내보내기/가져오기)을 재구현하거나 수정하지 않는다.**
데이터 파일을 **읽는 것**은 허용된다. 실제로 `design/check/`가 같은 편성표를 읽어 판정한다.

## 구조

```
selector/
├─ index.html    단일 파일 앱 (약 88KB, 스타일·로직 인라인)
├─ guide.html    사용 안내
└─ data/
   ├─ schools.json                 학교 목록
   ├─ courseDB.json                834과목 마스터 DB
   ├─ curriculum_2025_index.json   {학교코드: {updated, size}}
   ├─ curriculum_2026_index.json
   ├─ curriculum_2025/{code}.json  93개
   └─ curriculum_2026/{code}.json  94개     ← 합계 187개
```

## 편성표 JSON 구조 (실측)

```
{
  groups: [{
    division,      // "지정" | "선택 1" | "선택 2" …
    selectCount,   // "X" | "학기별 택 2" …
    semesters,     // [bool ×6]
    groupCredit, isSoonjeung, isElectiveDiff, splitCredits, isCollapsed,
    subjects: [{
      name,        // 과목명
      group,       // 교과(군)  ⚠️ '한국사' 교과군 없음 — '사회'에 포함
      type,        // 공통 | 일반 | 진로 | 융합
      area,        // 보통 | 전문교과 | 과학계열 | 체육계열 | 예술계열 | 외국어⋅국제 계열
      basic, range,
      semCredits,  // [학점 문자열 ×6]  (1-1,1-2,2-1,2-2,3-1,3-2)
      opCredit,    // 선택군 학점 (10,282개 중 6,964개 보유 — 우선 사용)
      achievement, // "5단계" | "3단계" | "P"
      rank,        // "5등급" | "-"   ← 석차등급 산출 여부
      course, remarks
    }]
  }],
  changche: { "0": [시수 ×6], "1": […], "2": […] }
}
```

- 편성표 URL: `data/curriculum_${year}/${encodeURIComponent(code)}.json` (`index.html:1034`)
- 학과가 있는 학교는 `schools.json`의 `departments_{year}[].code` 사용 (예: `N100002532(영어과)`)
- 파일명에 괄호·한글이 들어가므로 **`encodeURIComponent` 필수**
- ⚠️ **형제 레포 `enrollment_cne`가 이 편성표를 읽는다**(2026-12-09~). 온라인 공동교육과정 신청 과목이 소속교 편성표에 있는지 표시하는 데 쓴다. `enrollment_cne/scripts/build_school_curriculum.py`가 `curriculum_*/`에서 학교별 과목명만 뽑아 `public/school_curriculum.json`을 만든다. **편성표 파일을 바꾸면 그 스크립트를 다시 돌리고 enrollment_cne도 배포한다.** 파일 구조(`groups[].subjects[].name`·`semCredits`, 선택군의 `selectCount`·`semesters`)를 바꿀 때도 스크립트를 함께 고친다.

## 저장 방식

**localStorage 미사용.** 메모리 상태 + 파일 내보내기/가져오기. 드래그앤드롭 import 지원.

```json
{ "schema":"cne_course_selector/v1", "exportedAt":"…+09:00",
  "year":"2026", "schoolCode":"…", "schoolName":"…", "department":null,
  "selections":["g0-s0-sem0", …], "preset":null,
  "summary":{ "totalCredits":…, "changcheCredits":…, "groupBreakdown":{…} } }
```

- `selections` 키 = `` `g${gi}-s${si}-sem${semIdx}` `` (semIdx 0~5) — `index.html:1386`
- **`g{gi}-s{si}` → `groups[gi].subjects[si]`로 완전 복원 가능**
- import 시 `schema` 문자열을 검사한다. 외부에서 읽을 때도 동일하게 검사할 것

## 학점 집계 규칙 (`_buildSummary`, index.html:1731~1771)

외부에서 재현할 때 반드시 이대로 할 것.

```
창체학점 = Σ(i=0..5) [ Σ(모든 changche 배열[i]) / 16 ]
groups.forEach((group, gi) => {
  if (group.isSoonjeung) return;              // 순증 그룹 제외 (187건 중 9건)
  if (group.division === '지정')               // selections 무관, 전량 집계
      → subj.semCredits[i] 합산
  else                                         // selections 해당분만
      → credit = subj.opCredit || group.groupCredit
})
```

## ⚠️ summary.groupBreakdown 을 그대로 쓰지 말 것

키가 편성표 `subject.group` 값이라 **한국사가 사회에 섞여 있다.** 그대로 쓰면 사회(8학점)·한국사(6학점) 판정이 **동시에** 틀린다.
→ `selections` + 편성표로 직접 재집계하고 `design/data/group-alias.json`으로 매핑한다. `summary`는 교차검증용으로만.

## 학점이 다른 선택군 (`isElectiveDiff`, 2026-11-25 추가)

`semesters`·`groupCredit` 없이 과목별 `semCredits`만 있는 선택군이다. 2026학년도 이후 편성표는 읽을 때 `design/js/jinro-plan.js`의 `normalizeCatalog()`가 일반 선택군 모양으로 맞춘다(selector·check 공용). 2025는 적용하지 않는다(담당자 결정). 편성표 파일은 고치지 않는다.

## ③ check 로 넘기기 — 「결과표 만들기」 (2026-11 추가)

툴바의 `#result-btn` → `../check/?` + `serializeStateToUrl()` (+ `major=<pendingMajorId>`).
`design/check/`가 같은 `p` 형식(`g{gi}s{si}i{sem}`)을 읽어 이수계획표를 만든다. **파라미터 이름 `y` `s` `d` `p`를 바꾸면 check가 깨진다.**

## 엑셀 「요약」 시트 (2026-11 수정)

`exportToXLSX()`의 요약 시트는 `groupBreakdown`을 쓰지 않고 화면 합계(`updateCounter`)와 같은 규칙으로 재집계한다 — 한국사 분리, 기·정·외·한·교 합산 필수(`getGroupedRequired()`), 충족여부 열.

## 자동 선택 규칙 (2026-11 수정)

`applyPreset()`(계열별 추천)과 `loadCurriculum()`의 want/core 자동 선택은 둘 다
**과목명 기준 1회**, **택N 정원 안**, **선수 과목(`PRESET_PREREQ`) 뒤 학기** 규칙을 따른다.
`PRESET_PREREQ`는 `design/data/subject-hierarchy.json`의 수학·과학 edges와 같은 내용이다 — 한쪽을 고치면 다른 쪽도 고칠 것.

## ① majors 와의 브리지

`?want=<과목들>&core=<과목들>&majorId=<학과ID>` → 학교 선택 시 해당 과목 자동 선택 + 토스트.
`majors/app.js:446 buildSelectorUrl()`이 생성한다. **재구현 금지.**

## 하지 말 것

- 핵심 로직 수정·재구현 ❌
- 공통 헤더/푸터(`common.js`) ✅ 적용 완료 (2026-07-30)
- `summary.groupBreakdown` 직접 사용 ❌
- `opCredit` 무시하고 `groupCredit`만 사용 ❌ (선택군 학점이 틀어진다)
- `isSoonjeung` 그룹을 집계에 포함 ❌
