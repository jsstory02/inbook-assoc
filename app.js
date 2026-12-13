/* 인문고전독서지도사협회 — 지도 · 프로필 인터랙션 */
(function () {
  'use strict';

  var MAP = window.ASSOC_MAP;

  var REGIONS = [
    { id: 'seoul',     name: '서울',        full: '서울특별시' },
    { id: 'gyeonggi',  name: '경기·인천',   full: '경기도 · 인천광역시' },
    { id: 'gangwon',   name: '강원',        full: '강원특별자치도' },
    { id: 'chungbuk',  name: '충북',        full: '충청북도' },
    { id: 'chungnam',  name: '충남·대전·세종', full: '충청남도 · 대전광역시 · 세종특별자치시' },
    { id: 'jeonbuk',   name: '전북',        full: '전북특별자치도' },
    { id: 'jeonnam',   name: '전남·광주',   full: '전라남도 · 광주광역시' },
    { id: 'gyeongbuk', name: '경북·대구',   full: '경상북도 · 대구광역시' },
    { id: 'gyeongnam', name: '경남·부산·울산', full: '경상남도 · 부산광역시 · 울산광역시' },
    { id: 'jeju',      name: '제주',        full: '제주특별자치도' }
  ];

  var PROVINCE_LABEL_OVERRIDE = {
    '11': { x: 236, y: 96,  anchor: 'middle', leader: [236, 102, 236, 118] },  // 서울
    '23': { x: 172, y: 118, anchor: 'end',    leader: [176, 122, 198, 136] },  // 인천
    '29': { x: 236, y: 214, anchor: 'end',    leader: [240, 218, 254, 244] },  // 세종
    '25': { x: 306, y: 292, anchor: 'start',  leader: [302, 288, 282, 280] },  // 대전
    '24': { x: 190, y: 438, anchor: 'end',    leader: [194, 434, 212, 426] },  // 광주
    '22': { x: 424, y: 318, anchor: 'start',  leader: [420, 322, 402, 330] },  // 대구
    '21': { x: 476, y: 434, anchor: 'start',  leader: [472, 430, 452, 420] },  // 부산
    '26': { x: 488, y: 360, anchor: 'start',  leader: [484, 362, 468, 368] }   // 울산
  };

  var PROFILES = [
    {
      id: 'jiyeong', region: 'jeonnam', name: '이지영', where: '전남 나주',
      role: '중·고등 인문고전 · 대방 / 온라인 반',
      tags: ['중·고등', '대방·온라인 반', '고여세 운영'],
      bio: '아이들이 스스로 질문을 만들고, 그 질문으로 책을 다시 읽는 수업을 합니다. 대방과 온라인 반에서 아이들의 질문과 글쓰기를 함께 봅니다.',
      real: true,
      badge: '협회 운영',
      links: [
        { label: '인문고전 북클럽', href: 'https://inbookclub.vercel.app' },
        { label: '인스타그램 @js.story', href: 'https://instagram.com/js.story' }
      ]
    },
    {
      id: 'gwangju', region: 'jeonnam', name: '김○○', where: '광주 북구',
      role: '초등 4~6학년 · 새싹·나무 단계',
      tags: ['초등', '새싹', '나무'],
      bio: '동네 작은도서관에서 고전 모둠을 운영합니다. 책을 다 읽지 못해도 자기 문장 하나를 남기는 것을 목표로 합니다.'
    },
    {
      id: 'mapo', region: 'seoul', name: '박○○', where: '서울 마포',
      role: '초등 3~5학년 · 새싹 단계',
      tags: ['초등', '새싹'],
      bio: '아이들이 질문을 적는 공책을 함께 만듭니다. 질문이 쌓이면 같은 책이 달라진다고 믿습니다.'
    },
    {
      id: 'nowon', region: 'seoul', name: '정○○', where: '서울 노원',
      role: '중등 · 열매 단계',
      tags: ['중등', '열매', '논어'],
      bio: '중학생 모둠에서 논어를 함께 읽습니다. 토론이 조용해지는 순간을 수업 기록에 남깁니다.'
    },
    {
      id: 'suwon', region: 'gyeonggi', name: '이○○', where: '경기 수원',
      role: '초등 4~6학년 · 나무 단계',
      tags: ['초등', '나무'],
      bio: '학부모와 함께 읽는 느린 모둠을 꾸립니다. 집에서 이어지는 질문을 수업으로 가져옵니다.'
    },
    {
      id: 'incheon', region: 'gyeonggi', name: '최○○', where: '인천 연수',
      role: '초등 2~4학년 · 새싹 단계',
      tags: ['초등', '새싹', '그림책'],
      bio: '그림책에서 고전으로 넘어가는 다리를 놓는 수업을 합니다.'
    },
    {
      id: 'chuncheon', region: 'gangwon', name: '한○○', where: '강원 춘천',
      role: '초등 5~중1 · 나무 단계',
      tags: ['초등', '중등', '나무'],
      bio: '작은 학교의 방과후 독서 시간에 고전 읽기를 넣어 운영합니다.'
    },
    {
      id: 'cheongju', region: 'chungbuk', name: '오○○', where: '충북 청주',
      role: '초등 4~중2 · 나무·열매',
      tags: ['초등', '중등'],
      bio: '질문 카드를 만들어 아이들이 서로에게 묻는 모둠을 진행합니다.'
    },
    {
      id: 'daejeon', region: 'chungnam', name: '윤○○', where: '대전 서구',
      role: '초등 3~6학년 · 나무 단계',
      tags: ['초등', '나무'],
      bio: '지역 도서관 독서동아리와 협회 모둠을 함께 운영합니다.'
    },
    {
      id: 'sejong', region: 'chungnam', name: '장○○', where: '세종',
      role: '초등 2~4학년 · 새싹 단계',
      tags: ['초등', '새싹', '가족 독서'],
      bio: '가족 독서 모임을 겸해 운영하며, 부모가 아이의 질문을 받아 주는 연습을 함께 합니다.'
    },
    {
      id: 'jeonju', region: 'jeonbuk', name: '임○○', where: '전북 전주',
      role: '중등 · 열매 단계',
      tags: ['중등', '열매', '한문 고전'],
      bio: '한문 고전을 우리말로 옮겨 읽으며, 번역이 달라지는 자리를 아이들과 살핍니다.'
    },
    {
      id: 'daegu', region: 'gyeongbuk', name: '서○○', where: '대구 수성',
      role: '초등 5~중1 · 한국사 단계',
      tags: ['초등', '한국사'],
      bio: '역사 동화로 시작해 세계사까지 이어지는 1년 과정을 운영합니다.'
    },
    {
      id: 'andong', region: 'gyeongbuk', name: '권○○', where: '경북 안동',
      role: '중등 · 우리고전',
      tags: ['중등', '우리고전', '글쓰기'],
      bio: '고전 읽기와 글쓰기를 함께 봅니다. 아이들의 문집을 매 학기 한 권씩 만듭니다.'
    },
    {
      id: 'busan', region: 'gyeongnam', name: '남○○', where: '부산 해운대',
      role: '초등 4~6학년 · 새싹·나무',
      tags: ['초등', '새싹', '나무'],
      bio: '여름·겨울 방학에 집중 모둠을 열어 한 권을 온전히 읽습니다.'
    },
    {
      id: 'gimhae', region: 'gyeongnam', name: '황○○', where: '경남 김해',
      role: '초등 2~5학년 · 새싹 단계',
      tags: ['초등', '새싹'],
      bio: '새싹 단계를 오래 운영해 왔습니다. 처음 만나는 고전을 두려워하지 않게 합니다.'
    },
    {
      id: 'jeju', region: 'jeju', name: '고○○', where: '제주 제주시',
      role: '초등 3~6학년 · 나무 단계',
      tags: ['초등', '나무'],
      bio: '계절마다 책 한 권을 천천히 읽고, 마지막 주에 아이들 글로 마무리합니다.'
    }
  ];

  var REGION_BY_ID = {};
  REGIONS.forEach(function (r) { REGION_BY_ID[r.id] = r; });

  function profilesOf(regionId) {
    return PROFILES.filter(function (p) { return p.region === regionId; });
  }
  function countOf(regionId) { return profilesOf(regionId).length; }
  var TOTAL = PROFILES.length;

  /* ---------------- map ---------------- */
  function buildMap() {
    var wrap = document.getElementById('mapWrap');
    if (!wrap) return;
    var vb = MAP.view.join(' ');
    var svg = ['<svg viewBox="' + vb + '" role="group" aria-label="전국 시·도 지도">'];
    svg.push('<g class="provinces">');
    MAP.provinces.forEach(function (p) {
      svg.push('<path class="province" data-code="' + p.code + '" data-region="' + p.region +
        '" d="' + p.paths.join(' ') + '" tabindex="0" role="button" aria-label="' +
        p.name + ' 정회원 보기"></path>');
    });
    svg.push('</g><g class="leaders">');
    MAP.provinces.forEach(function (p) {
      var o = PROVINCE_LABEL_OVERRIDE[p.code];
      if (o && o.leader) {
        svg.push('<line class="p-leader" data-region="' + p.region + '" x1="' + o.leader[0] +
          '" y1="' + o.leader[1] + '" x2="' + o.leader[2] + '" y2="' + o.leader[3] + '"></line>');
      }
    });
    svg.push('</g><g class="labels">');
    MAP.provinces.forEach(function (p) {
      var o = PROVINCE_LABEL_OVERRIDE[p.code];
      var x = o ? o.x : p.anchor[0];
      var y = o ? o.y : p.anchor[1];
      var anchor = o ? o.anchor : 'middle';
      var cls = 'p-label' + (o ? ' is-major is-outside' : '');
      svg.push('<text class="' + cls + '" data-label-region="' + p.region + '" x="' + x + '" y="' + y +
        '" text-anchor="' + anchor + '">' + p.short + '</text>');
    });
    svg.push('</g></svg>');
    wrap.innerHTML = svg.join('');
  }

  /* ---------------- region selection ---------------- */
  var current = 'all';
  var mapWrap, panel, hoverEl, chipsEl;

  function provincesOf(regionId) {
    return MAP.provinces.filter(function (p) { return p.region === regionId; });
  }

  function paint() {
    var paths = mapWrap.querySelectorAll('.province');
    for (var i = 0; i < paths.length; i++) {
      var isOn = current !== 'all' && paths[i].getAttribute('data-region') === current;
      paths[i].classList.toggle('is-active', isOn);
      paths[i].setAttribute('aria-pressed', isOn ? 'true' : 'false');
    }
    var labels = mapWrap.querySelectorAll('.p-label');
    for (var j = 0; j < labels.length; j++) {
      labels[j].classList.toggle('is-active',
        current !== 'all' && labels[j].getAttribute('data-label-region') === current);
    }
    var leaders = mapWrap.querySelectorAll('.p-leader');
    for (var k = 0; k < leaders.length; k++) {
      leaders[k].classList.toggle('is-active',
        current !== 'all' && leaders[k].getAttribute('data-region') === current);
    }
    var chips = chipsEl.querySelectorAll('.chip');
    for (var m = 0; m < chips.length; m++) {
      var on = chips[m].getAttribute('data-region') === current;
      chips[m].classList.toggle('is-active', on);
      chips[m].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function profileCard(p) {
    var html = ['<article class="profile' + (p.real ? ' profile--real' : '') + '">'];
    html.push('<div class="profile-head"><div class="avatar" aria-hidden="true">' +
      esc(p.name.charAt(0)) + '</div><div>');
    html.push('<div class="profile-name"><b>' + esc(p.name) + '</b>' +
      (p.real ? '<span class="tag-real">' + esc(p.badge) + '</span>' : '<span class="tag-sample">예시</span>') +
      '</div>');
    html.push('<div class="profile-where">' + esc(p.where) + ' · ' + esc(p.role) + '</div>');
    html.push('</div></div>');
    if (p.tags && p.tags.length) {
      html.push('<div class="profile-tags">' + p.tags.map(function (t) {
        return '<span>' + esc(t) + '</span>';
      }).join('') + '</div>');
    }
    html.push('<p class="profile-bio">' + esc(p.bio) + '</p>');
    if (p.links && p.links.length) {
      html.push('<div class="profile-links">' + p.links.map(function (l) {
        return '<a href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
      }).join('') + '</div>');
    } else {
      html.push('<div class="profile-links"><span class="soon">모임 · 인스타그램 · 블로그 링크 (등록 예정)</span></div>');
    }
    html.push('</article>');
    return html.join('');
  }

  function renderAll() {
    var html = ['<p class="panel-kicker">전국 정회원</p>',
      '<div class="panel-head"><h3 class="panel-title">선생님을 찾아보세요</h3>' +
      '<span class="panel-count">정회원 ' + TOTAL + '명</span></div>',
      '<p class="panel-sub">권역별로 정회원 선생님이 활동하고 있습니다.</p>',
      '<div class="panel-rule"></div>',
      '<div class="panel-body"><div class="all-regions">'];
    REGIONS.forEach(function (r) {
      var n = countOf(r.id);
      html.push('<button class="all-region" data-region="' + r.id + '"><b>' + esc(r.name) + '</b>' +
        '<span class="n">' + (n ? n + '명' : '준비 중') + '</span></button>');
    });
    html.push('</ul></div>');
    html.push('<p class="panel-hint">지도에서 지역을 누르거나 위 목록에서 권역을 고르면, 그 지역 선생님의 프로필이 여기에 표시됩니다.</p>');
    html.push('<ol class="guide"><li><span>1</span>지도에서 지역을 클릭합니다.</li>' +
      '<li><span>2</span>그 지역 정회원 선생님의 프로필을 확인합니다.</li>' +
      '<li><span>3</span>모임 · 인스타그램 · 블로그 링크로 직접 연락합니다.</li></ol></div>');
    html.push('<div class="panel-join"><b>정회원으로 함께하기</b>' +
      '<p>자격증 과정을 수료한 선생님이 정회원으로 등록하면 이 지도에 표시됩니다.</p>' +
      '<a href="#membership">회원 등급 안내 →</a></div>');
    return html.join('');
  }

  function renderRegion(id) {
    var r = REGION_BY_ID[id];
    var list = profilesOf(id);
    var html = ['<p class="panel-kicker">Region</p>',
      '<div class="panel-head"><h3 class="panel-title">' + esc(r.name) + '</h3>' +
      '<span class="panel-count">정회원 ' + list.length + '명</span></div>',
      '<p class="panel-sub">' + esc(r.full) + '</p>',
      '<div class="panel-rule"></div>',
      '<div class="panel-body' + (list.length > 1 ? ' is-pair' : '') + '">'];
    list.forEach(function (p) { html.push(profileCard(p)); });
    html.push('</div>');
    html.push('<div class="panel-join"><b>' + esc(r.name) + '에서 활동하시나요?</b>' +
      '<p>정회원으로 등록하시면 이름 · 지역 · 활동 분야 · 소개 · 링크가 이곳에 게시됩니다.</p>' +
      '<a href="#membership">정회원 프로필 등록 안내 →</a></div>');
    return html.join('');
  }

  function renderPanel(animate) {
    var body = current === 'all' ? renderAll() : renderRegion(current);
    panel.innerHTML = '<div class="panel-inner' + (animate ? ' is-swapping' : '') + '">' + body + '</div>';
    var dots = panel.querySelectorAll('.all-region');
    for (var i = 0; i < dots.length; i++) {
      dots[i].addEventListener('click', function (e) {
        select(e.currentTarget.getAttribute('data-region'), true);
      });
    }
  }

  function select(id, scroll) {
    if (current === id) {
      if (scroll) scrollToPanel();
      return;
    }
    current = id;
    paint();
    renderPanel(true);
    if (scroll) scrollToPanel();
    if (id === 'all') {
      hoverEl.textContent = '지역을 눌러 보세요';
    } else {
      hoverEl.textContent = REGION_BY_ID[id].full;
    }
  }

  function scrollToPanel() {
    if (!window.matchMedia('(max-width:1020px)').matches) return;
    var top = panel.getBoundingClientRect().top + window.pageYOffset - 84;
    if (panel.getBoundingClientRect().top > window.innerHeight - 80) {
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  /* ---------------- init ---------------- */
  function init() {
    mapWrap = document.getElementById('mapWrap');
    panel = document.getElementById('panel');
    hoverEl = document.getElementById('mapHover');
    chipsEl = document.getElementById('mapChips');
    if (!mapWrap || !panel) return;

    buildMap();

    // chips
    var chips = ['<button class="chip is-active" data-region="all" aria-pressed="true">전국</button>'];
    REGIONS.forEach(function (r) {
      chips.push('<button class="chip" data-region="' + r.id + '" aria-pressed="false">' +
        esc(r.name) + '<span class="chip-n">' + countOf(r.id) + '</span></button>');
    });
    chipsEl.innerHTML = chips.join('');
    chipsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.chip');
      if (!btn) return;
      select(btn.getAttribute('data-region'), true);
    });
    chipsEl.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var btns = Array.prototype.slice.call(chipsEl.querySelectorAll('.chip'));
      var i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var next = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
      next.focus();
    });

    // provinces
    var paths = mapWrap.querySelectorAll('.province');
    Array.prototype.forEach.call(paths, function (path) {
      var region = path.getAttribute('data-region');
      var p = MAP.provinces.filter(function (x) { return x.code === path.getAttribute('data-code'); })[0];

      path.addEventListener('click', function () { select(region, true); });
      path.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(region, true); }
      });
      path.addEventListener('mouseenter', function () {
        hoverEl.textContent = p.name + ' · 정회원 ' + countOf(region) + '명';
        highlightGroup(region, true);
      });
      path.addEventListener('mouseleave', function () {
        hoverEl.textContent = current === 'all' ? '지역을 눌러 보세요' : REGION_BY_ID[current].full;
        highlightGroup(region, false);
      });
      path.addEventListener('focus', function () {
        highlightGroup(region, true);
      });
      path.addEventListener('blur', function () {
        highlightGroup(region, false);
      });
    });

    paint();
    renderPanel(false);
  }

  function highlightGroup(region, on) {
    var paths = mapWrap.querySelectorAll('.province');
    for (var i = 0; i < paths.length; i++) {
      if (paths[i].getAttribute('data-region') !== region) continue;
      paths[i].classList.toggle('is-group-hover', on);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
