/* ============================================================
   온마당 공통 헤더·푸터 렌더러 — common.js
   사용법: <div id="om-header" data-active="safety"></div>
          <div id="om-footer"></div>
          <script src="../assets/js/common.js"></script>
   ============================================================ */
(function () {
  'use strict';

  /* ── base path 자동 계산 ── */
  var scripts = document.querySelectorAll('script[src*="common.js"]');
  var src = scripts[scripts.length - 1].getAttribute('src');
  var base = src.replace('assets/js/common.js', '');

  /* ── 링크 맵 ── */
  var L = {
    home:     base + 'index.html',
    about:    base + 'about/',
    design:   base + 'design/',
    safety:   base + 'safety/',
    board:    base + 'board/',
    majors:   base + 'design/majors/',
    selector: base + 'design/selector/',
    apply:    base + 'apply/',
    enroll:   base + 'enroll/'
  };

  /* ── active 메뉴 ── */
  var headerEl = document.getElementById('om-header');
  if (!headerEl) return;
  var active = headerEl.getAttribute('data-active') || '';
  if (active) document.documentElement.setAttribute('data-section', active); /* 서브 머리 영역의 사진·아이콘 선택용 */

  /* 머리글 단추 아이콘 — 업체 menu_icon01(과목 선택 실습)·02(수강신청), 11-18 */
  var IC_SEL = '<img class="head-ic" src="' + base + 'assets/img/common/menu-selector.svg" width="22" height="15" alt="">';
  var IC_ENR = '<img class="head-ic" src="' + base + 'assets/img/common/menu-enroll.svg" width="22" height="15" alt="">';
  /* 편성표 확인 — 임시 아이콘(2026-12-09). 업체 아이콘을 받으면 파일만 바꾼다 */
  var IC_CUR = '<img class="head-ic" src="' + base + 'assets/img/common/menu-curriculum.svg" width="22" height="15" alt="">';
  var CUR_HREF = base + 'safety/schoolcurriculum.html#s-table';

  /* ── 클로버 SVG 심볼 (defs) ── */
  var svgDefs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
    + '<symbol id="clv" viewBox="0 0 100 100">'
    + '<circle cx="50" cy="32" r="17" fill="#7BCE7C"/>'
    + '<circle cx="32" cy="50" r="17" fill="#7BCE7C"/>'
    + '<circle cx="68" cy="50" r="17" fill="#7BCE7C"/>'
    + '<circle cx="50" cy="68" r="17" fill="#5fb260"/>'
    + '<circle cx="50" cy="50" r="8.5" fill="#4F6EBE"/>'
    + '<path d="M50 66 Q53 82 59 90" stroke="#5fb260" stroke-width="5" fill="none" stroke-linecap="round"/>'
    + '</symbol></defs></svg>';

  /* ── 상단 안내 배너 ──
     띄울 문구가 있을 때만 banner를 '<div class="renewal-banner" role="note">…</div>' 형태로 채운다.
     빈 문자열이면 배너가 렌더링되지 않는다. (.renewal-banner 스타일은 common.css에 남겨 두었다.)
     ⚠️ 다시 쓸 때는 apply/app.html의 인라인 배너도 함께 볼 것. */
  var banner = '';

  /* ── 서브메뉴 데이터 ── */
  var subMenus = {
    about: [
      { label: '고교학점제란?',          href: L.about + 'what-is.html' },
      { label: '학생 주도성과 고교학점제', href: L.about + 'student-agency.html' },
      { label: '꾸꾸클럽',               href: L.about + 'kkukku-club.html' }
    ],
    design: [
      { label: '진로 나침반',    href: L.design + 'compass/'  },
      { label: '학과·과목 탐색', href: L.majors               },
      { label: '과목 선택 실습', href: L.selector             },
      { label: '내 선택 점검',   href: L.design + 'check/'    }
    ],
    safety: [
      { label: '학교 교육과정',   href: base + 'safety/schoolcurriculum.html' },
      { label: '충남온라인학교',   href: base + 'safety/onlineschool.html' },
      { label: '공동교육과정',     href: base + 'safety/jointcurricula.html' },
      { label: '학교 밖 교육',     href: base + 'safety/off-campus_courses.html' }
    ],
    board: [
      { label: '공지사항', href: base + 'board/notices.html' },
      { label: '자료실',   href: base + 'board/resources.html' }
    ]
  };

  function ddHtml(items) {
    var h = '<div class="gnb-dd">';
    for (var i = 0; i < items.length; i++) {
      h += '<a href="' + items[i].href + '">' + items[i].label + '</a>';
    }
    return h + '</div>';
  }

  /* ── GNB 메뉴 항목 (데스크톱) ── */
  function gnbItems() {
    return ''
      + '<div class="gnb-item"><a href="' + L.about + '" class="gnb-top' + (active === 'about' ? ' active' : '') + '">고교학점제</a>' + ddHtml(subMenus.about) + '</div>'
      + '<div class="gnb-item"><a href="' + L.design + '" class="gnb-top' + (active === 'design' ? ' active' : '') + '">진로\u00B7학업 설계</a>' + ddHtml(subMenus.design) + '</div>'
      + '<div class="gnb-item"><a href="' + L.safety + '" class="gnb-top' + (active === 'safety' ? ' active' : '') + '">4대 안전망</a>' + ddHtml(subMenus.safety) + '</div>'
      + '<div class="gnb-item"><a href="' + L.board  + '" class="gnb-top' + (active === 'board'  ? ' active' : '') + '">알림\u00B7소통 마당</a>' + ddHtml(subMenus.board) + '</div>';
  }

  /* ── 모바일 메뉴 항목 ── */
  function mobileMenuItems() {
    var menus = [
      { key: 'about',  label: '고교학점제',     href: L.about,   subs: subMenus.about },
      { key: 'design', label: '진로\u00B7학업 설계', href: L.design, subs: subMenus.design },
      { key: 'safety', label: '4대 안전망',     href: L.safety,  subs: subMenus.safety },
      { key: 'board',  label: '알림\u00B7소통 마당', href: L.board,  subs: subMenus.board }
    ];
    var h = '';
    for (var i = 0; i < menus.length; i++) {
      var m = menus[i];
      if (!m.href) {
        h += '<span class="disabled">' + m.label + '</span>';
        continue;
      }
      var act = m.key === active ? ' active' : '';
      h += '<button class="mob-toggle' + act + '" data-menu="' + m.key + '">' + m.label + '</button>';
      h += '<div class="mob-sub" data-menu="' + m.key + '">';
      for (var j = 0; j < m.subs.length; j++) {
        h += '<a href="' + m.subs[j].href + '">' + m.subs[j].label + '</a>';
      }
      h += '</div>';
    }
    return h;
  }

  /* ── 헤더 HTML ── */
  var header = '<header>'
    + '<div class="nav">'
    + '<a href="' + L.home + '" class="brand">'
    +   '<img class="brand-logo" src="' + base + 'assets/img/common/logo.svg" width="38" height="38" alt="">'
    +   '<span class="brand-txt"><b>온마당</b><span>충남 고교학점제 종합지원</span></span>'
    + '</a>'
    + '<nav class="nav-links" aria-label="주 메뉴">' + gnbItems() + '</nav>'
    + '<div class="head-tools">'
    +   '<a href="' + L.enroll + '" class="head-link is-enroll"' + (active === 'enroll' ? ' aria-current="page"' : '') + '>' + IC_ENR + '<span>수강신청</span></a>'
    +   '<a href="' + L.selector + '" class="head-link"' + (/design\/selector\//.test(location.pathname) ? ' aria-current="page"' : '') + '>' + IC_SEL + '<span>과목 선택 실습</span></a>'
    +   '<a href="' + CUR_HREF + '" class="head-link"' + (/safety\/schoolcurriculum\.html/.test(location.pathname) ? ' aria-current="page"' : '') + '>' + IC_CUR + '<span>편성표 확인</span></a>'
    + '</div>'
    + '<button class="hamburger" aria-label="메뉴 열기">\u2630</button>'
    + '</div></header>';

  /* ── 모바일 메뉴 HTML ── */
  var mobileMenu = '<div class="mobile-menu" id="mobileMenu" aria-hidden="true">'
    + '<div class="mobile-menu-panel">'
    + '<button class="mobile-menu-close" aria-label="메뉴 닫기">\u2715</button>'
    + '<nav class="mobile-menu-nav" aria-label="모바일 메뉴">' + mobileMenuItems() + '</nav>'
    + '<div class="mobile-menu-divider"></div>'
    + '<div class="mobile-menu-shortcuts">'
    +   '<a href="' + L.enroll + '">' + IC_ENR + ' 수강신청</a>'
    +   '<a href="' + L.selector + '">' + IC_SEL + ' 과목 선택 실습</a>'
    +   '<a href="' + CUR_HREF + '">' + IC_CUR + ' 편성표 확인</a>'
    + '</div>'
    + '</div></div>';

  /* ── 렌더링 ── */
  headerEl.insertAdjacentHTML('beforebegin', svgDefs);
  headerEl.outerHTML = banner + header + mobileMenu;

  /* ── 푸터 ── */
  var footerEl = document.getElementById('om-footer');
  if (footerEl) {
    /* 시안 레이아웃. 이용약관은 회원가입이 없어 두지 않는다 */
    var relatedSites = [
      { label: '충청남도교육청',       href: 'https://www.cne.go.kr' },
      { label: '충남온라인학교',       href: 'http://www.cnonlineschool.cnehs.kr' },
      { label: '고교학점제 지원센터',  href: 'https://www.hscredit.kr' },
      { label: '커리어넷',             href: 'https://www.career.go.kr' },
      { label: '국가교육과정정보센터', href: 'https://ncic.re.kr' },
      { label: '대입정보포털 어디가',  href: 'https://www.adiga.kr' }
    ];
    var relatedHtml = '';
    for (var r = 0; r < relatedSites.length; r++) {
      relatedHtml += '<li><a href="' + relatedSites[r].href + '" target="_blank" rel="noopener">' + relatedSites[r].label + '<span class="ft-sr"> (새 창)</span></a></li>';
    }
    var ftCol = function (title, items) {
      var h = '<div class="ft-col"><b>' + title + '</b>';
      for (var i = 0; i < items.length; i++) {
        h += '<a href="' + items[i].href + '">' + items[i].label + '</a>';
      }
      return h + '</div>';
    };
    footerEl.outerHTML = '<footer><div class="ft-inner"><div class="ft-top">'
      + '<div class="ft-org"><a class="ft-name" href="' + L.home + '">온마당</a>'
      + '<p>충남 고교학점제 종합지원 포털</p>'
      + '<address><b>충청남도교육청</b>담당부서 : 중등교육과 고등학교 교육과정지원센터<br>문의전화 : <span class="nw">041-640-7224, 7221, 7211</span><br>주소 : (32255) 충청남도 홍성군 홍북읍 선화로 22</address></div>'
      + '<nav class="ft-sitemap" aria-label="사이트맵">'
      + ftCol('고교학점제', subMenus.about)
      + ftCol('진로\u00B7학업 설계', subMenus.design.concat([{ label: '학교에 없는 과목 듣는 법', href: L.design + 'outside/' }]))
      + ftCol('4대 안전망', subMenus.safety)
      + ftCol('알림\u00B7소통 마당', subMenus.board)
      + '</nav></div>'
      + '<div class="ft-bottom"><div class="ft-legal">'
      + '<a href="' + base + 'policy/privacy.html"><b>개인정보처리방침</b></a>'
      + '<a href="' + base + 'policy/email.html">이메일무단수집거부</a>'
      + '<span>Copyright \u00A9 Chungcheongnam-do Office of Education. All rights reserved.</span></div>'
      + '<details class="ft-related"><summary>관련 사이트</summary><ul>' + relatedHtml + '</ul></details></div>'
      + '</div></footer>';
  }

  /* ── 모바일 메뉴 JS ── */
  var menu = document.getElementById('mobileMenu');
  var openBtn = document.querySelector('.hamburger');
  var closeBtn = menu.querySelector('.mobile-menu-close');

  function openMenu() {
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  menu.addEventListener('click', function (e) { if (e.target === menu) closeMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu();
  });

  /* ── 모바일 아코디언 ── */
  var toggles = menu.querySelectorAll('.mob-toggle');
  for (var i = 0; i < toggles.length; i++) {
    toggles[i].addEventListener('click', (function (btn) {
      return function () {
        var key = btn.getAttribute('data-menu');
        var sub = menu.querySelector('.mob-sub[data-menu="' + key + '"]');
        var wasOpen = btn.classList.contains('open');
        // 모두 닫기
        for (var j = 0; j < toggles.length; j++) {
          toggles[j].classList.remove('open');
          var s = menu.querySelector('.mob-sub[data-menu="' + toggles[j].getAttribute('data-menu') + '"]');
          if (s) s.classList.remove('open');
        }
        // 토글
        if (!wasOpen) {
          btn.classList.add('open');
          if (sub) sub.classList.add('open');
        }
      };
    })(toggles[i]));
  }
})();

/* ── 비교표(.cmp-table) 휴대폰 카드용 칸 이름 ──
   휴대폰(680px 이하)에서는 비교표를 유형별 카드로 쌓는다(시안 sub03_03·04 mobile, common.css).
   줄 머리(대상·운영시기 …)가 칸마다 보이도록 각 칸에 data-label로 옮겨 둔다. */
(function () {
  var rows = document.querySelectorAll('.cmp-table tbody tr');
  for (var i = 0; i < rows.length; i++) {
    var head = rows[i].querySelector('th[scope="row"]');
    if (!head) continue;
    var label = head.textContent.replace(/\s+/g, ' ').trim();
    var cells = rows[i].querySelectorAll('td');
    for (var j = 0; j < cells.length; j++) cells[j].setAttribute('data-label', label);
  }
})();
