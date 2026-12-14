/* 인문고전독서지도사협회 — 지도 · 정회원 명부 · 프로필 관리 */
(function () {
  'use strict';

  var MAP = window.ASSOC_MAP;

  /* 인문고전 북클럽과 같은 Supabase 프로젝트 (공개 anon key) */
  var SB = {
    url: 'https://lijwolhwjbbsokodzrzm.supabase.co',
    anon: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxpandvbGh3amJic29rb2R6cnptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NzUxNDAsImV4cCI6MjExMjI1MTE0MH0.LASjXZL6b9E_iy83wkVlIyx5_wgoiLg_pdjRTwJDDhc'
  };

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

  var REGION_BY_ID = {};
  REGIONS.forEach(function (r) { REGION_BY_ID[r.id] = r; });

  /* ---------------- state ---------------- */
  var members = [];                     // 승인된 정회원 (지도에 표시)
  var state = { loaded: false, error: false, session: null, pending: 0 };
  var LS_KEY = 'assoc.session.v1';

  var mapWrap, panel, hoverEl, chipsEl;

  /* ---------------- utils ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function escA(s) { return esc(s); }

  function splitList(s) {
    return String(s || '').split(/[,;\n]+/).map(function (t) { return t.trim(); })
      .filter(function (t) { return t; });
  }

  function linkLabel(url) {
    var u;
    try { u = new URL(url); } catch (e) { return '링크'; }
    var host = u.hostname.replace(/^www\./, '');
    var path = u.pathname.replace(/\/+$/, '');
    if (host === 'instagram.com' && path) return '인스타그램 @' + path.replace(/^\//, '');
    if (host === 'blog.naver.com') return '네이버 블로그';
    if (/blog/.test(host)) return '블로그';
    if (host.indexOf('inbookclub') === 0) return '인문고전 북클럽';
    if (host.indexOf('goyeose') === 0) return '고여세';
    if (host === 'linktr.ee' && path) return 'linktr.ee' + path;
    if (host === 'youtube.com' || host === 'youtu.be') return '유튜브';
    return host;
  }

  function parseLinks(s) {
    return String(s || '').split(/[\s,]+/)
      .filter(function (u) { return /^https?:\/\/[^\s]+$/i.test(u); })
      .map(function (u) { return { href: u, label: linkLabel(u) }; });
  }

  function memberOf(row) {
    return {
      id: row.id,
      name: row.name || '',
      region: row.region_code || '',
      where: row.city || '',
      role: row.role_title || '',
      bio: row.intro || '',
      programs: splitList(row.programs),
      links: parseLinks(row.link_url),
      status: row.status,
      isAdmin: !!row.is_admin
    };
  }

  function profilesOf(regionId) {
    return members.filter(function (p) { return p.region === regionId; });
  }
  function countOf(regionId) { return profilesOf(regionId).length; }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
  }

  /* ---------------- Supabase RPC ---------------- */
  function rpc(name, body) {
    return fetch(SB.url + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SB.anon,
        'Authorization': 'Bearer ' + SB.anon
      },
      body: JSON.stringify(body || {})
    }).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = null; }
        if (!res.ok) {
          var msg = (data && (data.message || data.hint)) || ('HTTP ' + res.status);
          var err = new Error(msg);
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  /* ---------------- map ---------------- */
  function buildMap() {
    if (!mapWrap) return;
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
    mapWrap.innerHTML = svg.join('');
  }

  var current = 'all';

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

  function buildChips() {
    var chips = ['<button class="chip is-active" data-region="all" aria-pressed="true">전국</button>'];
    REGIONS.forEach(function (r) {
      chips.push('<button class="chip" data-region="' + r.id + '" aria-pressed="false">' +
        esc(r.name) + '<span class="chip-n" data-chip-n="' + r.id + '"></span></button>');
    });
    chipsEl.innerHTML = chips.join('');
    updateChipCounts();
  }

  function updateChipCounts() {
    REGIONS.forEach(function (r) {
      var el = chipsEl.querySelector('[data-chip-n="' + r.id + '"]');
      if (!el) return;
      var n = countOf(r.id);
      el.textContent = n ? String(n) : '';
    });
  }

  /* ---------------- profile card ---------------- */
  function profileCard(p) {
    var html = ['<article class="profile">'];
    html.push('<div class="profile-head"><div class="avatar" aria-hidden="true">' +
      esc(p.name.charAt(0)) + '</div><div>');
    html.push('<div class="profile-name"><b>' + esc(p.name) + '</b></div>');
    var where = [p.where, p.role].filter(function (t) { return t; }).join(' · ');
    if (where) html.push('<div class="profile-where">' + esc(where) + '</div>');
    html.push('</div></div>');
    if (p.programs.length) {
      html.push('<div class="profile-tags">' + p.programs.map(function (t) {
        return '<span>' + esc(t) + '</span>';
      }).join('') + '</div>');
    }
    if (p.bio) html.push('<p class="profile-bio">' + esc(p.bio) + '</p>');
    if (p.links.length) {
      html.push('<div class="profile-links">' + p.links.map(function (l) {
        return '<a href="' + escA(l.href) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
      }).join('') + '</div>');
    }
    html.push('</article>');
    return html.join('');
  }

  /* ---------------- panel ---------------- */
  function loadingBlock() {
    return '<div class="panel-loading"><span class="spin" aria-hidden="true"></span>' +
      '<p>정회원 명부를 불러오는 중입니다…</p></div>';
  }

  function errorBlock() {
    return '<div class="panel-empty"><span class="panel-empty__ico" aria-hidden="true">⚠️</span>' +
      '<b>명부를 불러오지 못했습니다</b>' +
      '<p>잠시 후 다시 시도해 주세요. 지도는 그대로 보실 수 있습니다.</p>' +
      '<button class="btn btn--line btn--sm" data-act="reload">다시 불러오기</button></div>';
  }

  function renderAll() {
    var n = members.length;
    var html = ['<p class="panel-kicker">전국 정회원</p>',
      '<div class="panel-head"><h3 class="panel-title">선생님을 찾아보세요</h3>' +
      '<span class="panel-count">정회원 ' + n + '명</span></div>',
      '<p class="panel-sub">권역별로 정회원 선생님이 활동하고 있습니다.</p>',
      '<div class="panel-rule"></div>',
      '<div class="panel-body">'];

    if (n > 0) {
      html.push('<div class="recent">');
      html.push('<p class="recent-head">지금 등록된 선생님</p>');
      html.push('<ul class="recent-list">');
      members.slice(0, 4).forEach(function (p) {
        var meta = [REGION_BY_ID[p.region] ? REGION_BY_ID[p.region].name : '', p.where]
          .filter(function (t) { return t; }).join(' · ');
        html.push('<li><button class="recent-item" data-region="' + escA(p.region) + '">' +
          '<span class="recent-avatar" aria-hidden="true">' + esc(p.name.charAt(0)) + '</span>' +
          '<span class="recent-txt"><b>' + esc(p.name) + '</b><small>' + esc(meta) + '</small></span>' +
          '<span class="recent-arrow" aria-hidden="true">→</span></button></li>');
      });
      html.push('</ul></div>');
    }

    html.push('<div class="all-regions">');
    REGIONS.forEach(function (r) {
      var c = countOf(r.id);
      html.push('<button class="all-region" data-region="' + r.id + '"><b>' + esc(r.name) + '</b>' +
        '<span class="n' + (c ? '' : ' is-none') + '">' + (c ? c + '명' : '아직 없음') + '</span></button>');
    });
    html.push('</div>');
    html.push('<p class="panel-hint">지도에서 지역을 누르거나 위 목록에서 권역을 고르면, 그 지역 선생님의 프로필이 여기에 표시됩니다.</p>');
    html.push('</div>');
    html.push('<div class="panel-join"><b>정회원으로 함께하기</b>' +
      '<p>인문고전독서지도사 자격증을 보유한 선생님이 가입 신청을 하고 관리자의 승인을 받으면, 이 지도에 프로필이 표시됩니다.</p>' +
      '<button class="panel-join-btn" data-act="signup">정회원 가입 신청 →</button></div>');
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

    if (!list.length) {
      html.push('<div class="panel-empty"><span class="panel-empty__ico" aria-hidden="true">🌱</span>' +
        '<b>아직 등록된 정회원 선생님이 없습니다.</b>' +
        '<p>첫 번째 선생님으로 합류해 보세요!</p>' +
        '<button class="btn btn--amber btn--sm" data-act="signup">정회원 가입 신청</button></div>');
      html.push('</div>');
    } else {
      list.forEach(function (p) { html.push(profileCard(p)); });
      html.push('</div>');
      html.push('<div class="panel-join"><b>' + esc(r.name) + '에서 활동하시나요?</b>' +
        '<p>정회원으로 승인되면 이름 · 지역 · 활동 분야 · 소개 · 링크가 이곳에 게시됩니다.</p>' +
        '<button class="panel-join-btn" data-act="signup">정회원 가입 신청 →</button></div>');
    }
    return html.join('');
  }

  function renderPanel(animate) {
    if (!panel) return;
    var body;
    if (!state.loaded && !state.error) body = loadingBlock();
    else if (state.error) body = errorBlock();
    else body = current === 'all' ? renderAll() : renderRegion(current);
    panel.innerHTML = '<div class="panel-inner' + (animate ? ' is-swapping' : '') + '">' + body + '</div>';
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
    hoverEl.textContent = id === 'all' ? '지역을 눌러 보세요' : REGION_BY_ID[id].full;
  }

  function scrollToPanel() {
    if (!window.matchMedia('(max-width:1020px)').matches) return;
    var top = panel.getBoundingClientRect().top + window.pageYOffset - 84;
    if (panel.getBoundingClientRect().top > window.innerHeight - 80) {
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
  }

  function highlightGroup(region, on) {
    var paths = mapWrap.querySelectorAll('.province');
    for (var i = 0; i < paths.length; i++) {
      if (paths[i].getAttribute('data-region') !== region) continue;
      paths[i].classList.toggle('is-group-hover', on);
    }
  }

  /* ---------------- data ---------------- */
  function loadMembers() {
    state.error = false;
    return rpc('assoc_public_members').then(function (rows) {
      members = (rows || []).map(memberOf);
      state.loaded = true;
      state.error = false;
      updateChipCounts();
      renderPanel(false);
    }).catch(function (err) {
      state.error = true;
      members = [];
      updateChipCounts();
      renderPanel(false);
      if (window.console) console.warn('[assoc] members load failed:', err && err.message);
      throw err;
    });
  }

  /* ---------------- session ---------------- */
  function saveSession() {
    try {
      if (state.session) localStorage.setItem(LS_KEY, JSON.stringify(state.session));
      else localStorage.removeItem(LS_KEY);
    } catch (e) { /* 저장 공간을 못 쓰면 이번 방문만 유지 */ }
  }
  function readSession() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function applySession(session) {
    state.session = session;
    saveSession();
    renderBar();
  }

  function restoreSession() {
    var saved = readSession();
    if (!saved || !saved.token) return;
    state.session = saved;
    rpc('assoc_me', { p_token: saved.token }).then(function (res) {
      if (res && res.ok) {
        applySession({ token: saved.token, member: res.member });
        if (res.member.is_admin) loadPendingCount();
      } else {
        applySession(null);
      }
    }).catch(function () {
      renderBar();   // 서버에 닿지 못하면 저장된 표시만 유지
    });
  }

  function loadPendingCount() {
    if (!state.session || !state.session.token) return Promise.resolve();
    return rpc('assoc_admin_list', { p_token: state.session.token }).then(function (res) {
      if (res && res.ok) {
        state.pending = (res.members || []).filter(function (m) { return m.status === 'pending'; }).length;
        renderBar();
      }
    }).catch(function () { /* 조용히 지나감 */ });
  }

  /* ---------------- member bar ---------------- */
  function renderBar() {
    var who = document.getElementById('memberWho');
    var btns = document.getElementById('memberBtns');
    if (!who || !btns) return;
    var s = state.session;
    if (s && s.member) {
      var m = s.member;
      var note = m.status === 'pending'
        ? '<span class="bar-note">관리자 승인을 기다리는 중입니다.</span>'
        : (m.status === 'rejected' ? '<span class="bar-note">가입이 반려된 상태입니다.</span>' : '');
      who.innerHTML = '<b>' + esc(m.name) + '</b> 선생님으로 로그인했습니다. ' + note;
      var html = '<button class="btn btn--amber btn--sm" data-act="profile">내 프로필 수정</button>';
      if (m.is_admin) {
        html += '<button class="btn btn--line btn--sm" data-act="admin">가입 승인 관리' +
          (state.pending ? '<span class="btn-badge">' + state.pending + '</span>' : '') + '</button>';
      }
      html += '<button class="link-quiet" data-act="logout">로그아웃</button>';
      btns.innerHTML = html;
    } else {
      who.innerHTML = '<b>정회원</b> 선생님이라면 로그인해 내 프로필을 직접 관리할 수 있습니다.';
      btns.innerHTML =
        '<button class="btn btn--line btn--sm" data-act="login">정회원 로그인 · 내 프로필</button>' +
        '<button class="btn btn--amber btn--sm" data-act="signup">정회원 가입 신청</button>';
    }
  }

  /* ---------------- modal ---------------- */
  var modal, modalBody, lastFocus;

  function openModal(html) {
    lastFocus = document.activeElement;
    modalBody.innerHTML = html;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.documentElement.classList.add('modal-open');
    var focusable = modalBody.querySelector('input, textarea, select, button');
    if (focusable) focusable.focus({ preventScroll: true });
  }

  function closeModal() {
    modal.hidden = true;
    modal.classList.remove('is-open');
    document.documentElement.classList.remove('modal-open');
    modalBody.innerHTML = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function toast(msg) {
    var el = document.getElementById('assocToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      el.classList.remove('is-on');
      setTimeout(function () { el.hidden = true; }, 260);
    }, 3600);
  }

  var ERRORS = {
    name_short: '이름을 두 글자 이상 적어 주세요.',
    name_taken: '같은 이름으로 이미 등록된 회원이 있습니다. 이름 뒤에 지역을 붙여 주세요(예: 김민지(광주)).',
    region: '권역을 골라 주세요.',
    pin_short: '접속 코드는 네 자리 이상으로 정해 주세요.',
    bad_pin: '이름이나 접속 코드가 맞지 않습니다.',
    not_found: '등록된 이름이 없습니다. 가입 신청을 먼저 해 주세요.',
    rejected: '가입 신청이 반려된 상태입니다. 협회로 문의해 주세요.',
    no_session: '로그인이 풀렸습니다. 다시 로그인해 주세요.',
    not_admin: '관리자만 볼 수 있습니다.',
    bad_status: '알 수 없는 상태입니다.',
    self: '본인 계정은 반려할 수 없습니다.'
  };
  function errorText(res) {
    return ERRORS[res && res.error] || '처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
  }

  function regionOptions(selected) {
    return REGIONS.map(function (r) {
      return '<option value="' + r.id + '"' + (r.id === selected ? ' selected' : '') + '>' +
        esc(r.name) + '</option>';
    }).join('');
  }

  function viewLogin(prefillName) {
    openModal(
      '<p class="modal-kicker">Member</p>' +
      '<h3 class="modal-title">정회원 로그인</h3>' +
      '<p class="modal-lead">가입 신청 때 정한 이름과 접속 코드로 로그인하면, 지도에 보이는 내 프로필을 직접 고칠 수 있습니다.</p>' +
      '<form id="f-login" class="mform" novalidate>' +
      '<label class="field"><span>이름</span>' +
      '<input type="text" name="name" value="' + escA(prefillName || '') + '" autocomplete="username" placeholder="예: 이지영"></label>' +
      '<label class="field"><span>접속 코드</span>' +
      '<input type="password" name="pin" inputmode="numeric" autocomplete="current-password" placeholder="숫자 네 자리 이상"></label>' +
      '<p class="form-error" data-err role="alert"></p>' +
      '<div class="form-actions"><button class="btn btn--amber" type="submit">로그인</button>' +
      '<button class="btn btn--line" type="button" data-act="signup">가입 신청</button></div>' +
      '</form>' +
      '<p class="modal-foot">아직 가입 전이라면 <button class="link-inline" type="button" data-act="signup">정회원 가입 신청</button>부터 해 주세요. 관리자 승인 뒤에 로그인할 수 있습니다.</p>'
    );
    focusName();
  }

  function focusName() {
    var el = modalBody.querySelector('input[name="name"]');
    if (el) el.focus({ preventScroll: true });
  }

  function viewSignup() {
    openModal(
      '<p class="modal-kicker">Join us</p>' +
      '<h3 class="modal-title">정회원 가입 신청</h3>' +
      '<p class="modal-lead">신청서를 보내면 관리자가 확인한 뒤 승인합니다. <b>승인되면 지도에 프로필이 표시됩니다.</b></p>' +
      '<p class="modal-eligibility">정회원은 <b>인문고전독서지도사 자격증을 보유한 분</b>을 대상으로 합니다. ' +
      '자격증 과정은 리딩존의 인문고전독서지도사 과정(총 6개월)입니다.</p>' +
      '<form id="f-signup" class="mform" novalidate>' +
      '<div class="field-row">' +
      '<label class="field"><span>이름 <i>필수</i></span><input type="text" name="name" autocomplete="name" placeholder="예: 김민지"></label>' +
      '<label class="field"><span>권역 <i>필수</i></span><select name="region">' +
      regionOptions('') + '</select></label>' +
      '</div>' +
      '<label class="field"><span>세부 지역</span><input type="text" name="city" placeholder="예: 광주 북구"></label>' +
      '<label class="field"><span>소개 제목</span><input type="text" name="role_title" placeholder="예: 정회원 · 테이블리더"></label>' +
      '<label class="field"><span>한 줄 소개</span><textarea name="intro" rows="3" maxlength="300" ' +
      'placeholder="아이들과 어떤 책을 어떻게 읽는지 짧게 적어 주세요."></textarea></label>' +
      '<label class="field"><span>활동 분야</span><input type="text" name="programs" ' +
      'placeholder="쉼표로 구분 · 예: 새싹, 나무, 우리고전"></label>' +
      '<label class="field"><span>링크</span><input type="text" name="link_url" ' +
      'placeholder="인스타그램 · 블로그 · 모임 주소 (여러 개는 줄바꿈)"></label>' +
      '<div class="field-row">' +
      '<label class="field"><span>접속 코드 <i>필수</i></span><input type="password" name="pin" inputmode="numeric" placeholder="네 자리 이상"></label>' +
      '<label class="field"><span>접속 코드 확인 <i>필수</i></span><input type="password" name="pin2" inputmode="numeric" placeholder="한 번 더"></label>' +
      '</div>' +
      '<p class="field-hint">접속 코드는 로그인과 프로필 수정에 쓰입니다. 잊지 않게 적어 두세요.</p>' +
      '<p class="form-error" data-err role="alert"></p>' +
      '<div class="form-actions"><button class="btn btn--amber" type="submit">가입 신청 보내기</button>' +
      '<button class="btn btn--line" type="button" data-act="login">로그인</button></div>' +
      '</form>'
    );
    focusName();
  }

  function viewProfile() {
    var s = state.session;
    if (!s || !s.member) { viewLogin(); return; }
    var m = s.member;
    var banner = '';
    if (m.status === 'pending') {
      banner = '<div class="banner banner--wait"><b>아직 승인 대기 중입니다.</b>' +
        ' 관리자가 승인하면 지도와 명부에 표시됩니다.</div>';
    } else if (m.status === 'rejected') {
      banner = '<div class="banner banner--wait"><b>가입이 반려된 상태입니다.</b>' +
        ' 협회로 문의해 주세요.</div>';
    }
    var adminBanner = (m.is_admin && state.pending)
      ? '<div class="banner banner--admin"><b>가입 신청 ' + state.pending + '건이 대기 중입니다.</b>' +
        ' <button class="link-inline" type="button" data-act="admin">가입 승인 관리</button></div>'
      : '';

    openModal(
      '<p class="modal-kicker">My profile</p>' +
      '<h3 class="modal-title">내 프로필 수정</h3>' +
      '<p class="modal-lead">' + esc(m.name) + ' 선생님의 프로필입니다. 저장하면 지도에 바로 반영됩니다.</p>' +
      banner + adminBanner +
      '<form id="f-profile" class="mform" novalidate>' +
      '<div class="field-row">' +
      '<label class="field"><span>이름 <i>필수</i></span><input type="text" name="name" value="' + escA(m.name) + '"></label>' +
      '<label class="field"><span>권역 <i>필수</i></span><select name="region">' + regionOptions(m.region_code) + '</select></label>' +
      '</div>' +
      '<label class="field"><span>세부 지역</span><input type="text" name="city" value="' + escA(m.city || '') + '" placeholder="예: 전남 나주시"></label>' +
      '<label class="field"><span>소개 제목</span><input type="text" name="role_title" value="' + escA(m.role_title || '') + '" placeholder="예: 정회원 · 테이블리더"></label>' +
      '<label class="field"><span>한 줄 소개</span><textarea name="intro" rows="3" maxlength="300">' + esc(m.intro || '') + '</textarea></label>' +
      '<label class="field"><span>활동 분야</span><input type="text" name="programs" value="' + escA(m.programs || '') + '" placeholder="쉼표로 구분"></label>' +
      '<label class="field"><span>링크</span><textarea name="link_url" rows="2" placeholder="인스타그램 · 블로그 · 모임 주소 (여러 개는 줄바꿈)">' + esc(m.link_url || '') + '</textarea></label>' +
      '<label class="field"><span>접속 코드 변경</span><input type="password" name="pin" inputmode="numeric" placeholder="바꿀 때만 적어 주세요 (네 자리 이상)"></label>' +
      '<p class="form-error" data-err role="alert"></p>' +
      '<div class="form-actions"><button class="btn btn--amber" type="submit">저장하기</button>' +
      '<button class="btn btn--line" type="button" data-act="close">닫기</button></div>' +
      '</form>'
    );
  }

  function statusChip(status) {
    var label = status === 'approved' ? '승인됨' : (status === 'rejected' ? '반려' : '대기');
    return '<span class="st st--' + status + '">' + label + '</span>';
  }

  function adminRow(m) {
    var meta = [REGION_BY_ID[m.region_code] ? REGION_BY_ID[m.region_code].name : m.region_code,
      m.city, m.role_title].filter(function (t) { return t; }).join(' · ');
    var links = parseLinks(m.link_url).map(function (l) {
      return '<a href="' + escA(l.href) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
    }).join('<span class="dot">·</span>');
    var html = '<li class="adm-row">';
    html += '<div class="adm-top"><b>' + esc(m.name) + '</b>' + statusChip(m.status) +
      '<span class="adm-date">' + esc(fmtDate(m.created_at)) + ' 신청</span></div>';
    html += '<p class="adm-meta">' + esc(meta) + '</p>';
    if (m.intro) html += '<p class="adm-intro">' + esc(m.intro) + '</p>';
    if (m.programs) html += '<p class="adm-sub">활동 · ' + esc(m.programs) + '</p>';
    if (links) html += '<p class="adm-links">' + links + '</p>';
    html += '<div class="adm-btns">';
    if (m.status !== 'approved') {
      html += '<button class="btn btn--amber btn--sm" data-decide="' + escA(m.id) + '" data-status="approved">승인</button>';
    }
    if (m.status !== 'rejected') {
      html += '<button class="btn btn--line btn--sm" data-decide="' + escA(m.id) + '" data-status="rejected">반려</button>';
    }
    if (m.status !== 'pending') {
      html += '<button class="btn btn--line btn--sm" data-decide="' + escA(m.id) + '" data-status="pending">대기로</button>';
    }
    html += '</div></li>';
    return html;
  }

  function viewAdmin() {
    var s = state.session;
    if (!s || !s.member || !s.member.is_admin) { viewLogin(); return; }
    openModal('<div class="panel-loading"><span class="spin" aria-hidden="true"></span>' +
      '<p>가입 신청을 불러오는 중입니다…</p></div>');
    rpc('assoc_admin_list', { p_token: s.token }).then(function (res) {
      if (!res || !res.ok) { renderAdminError(errorText(res)); return; }
      var all = res.members || [];
      var pending = all.filter(function (m) { return m.status === 'pending'; });
      var rest = all.filter(function (m) { return m.status !== 'pending'; });
      state.pending = pending.length;
      renderBar();

      var html = '<p class="modal-kicker">Admin</p>' +
        '<h3 class="modal-title">가입 승인 관리</h3>' +
        '<p class="modal-lead">신청 내용을 확인하고 승인하면 그 선생님의 프로필이 지도에 표시됩니다.</p>' +
        '<div class="adm-sec"><p class="adm-sec-head">대기 중인 신청 <span class="adm-num">' + pending.length + '</span></p>';
      if (pending.length) {
        html += '<ul class="adm-list">' + pending.map(adminRow).join('') + '</ul>';
      } else {
        html += '<p class="adm-none">대기 중인 신청이 없습니다.</p>';
      }
      html += '</div>';
      html += '<div class="adm-sec"><p class="adm-sec-head">전체 회원 <span class="adm-num">' + rest.length + '</span></p>';
      if (rest.length) {
        html += '<ul class="adm-list">' + rest.map(adminRow).join('') + '</ul>';
      } else {
        html += '<p class="adm-none">아직 승인된 회원이 없습니다.</p>';
      }
      html += '</div>';
      html += '<div class="form-actions form-actions--end">' +
        '<button class="btn btn--line" type="button" data-act="profile">내 프로필</button>' +
        '<button class="btn btn--line" type="button" data-act="close">닫기</button></div>';
      modalBody.innerHTML = html;
    }).catch(function (err) {
      renderAdminError(err && err.message);
    });
  }

  function renderAdminError(msg) {
    modalBody.innerHTML = '<p class="modal-kicker">Admin</p>' +
      '<h3 class="modal-title">가입 승인 관리</h3>' +
      '<div class="banner banner--wait"><b>목록을 불러오지 못했습니다.</b> ' + esc(msg || '') + '</div>' +
      '<div class="form-actions form-actions--end">' +
      '<button class="btn btn--line" type="button" data-act="admin">다시 시도</button>' +
      '<button class="btn btn--line" type="button" data-act="close">닫기</button></div>';
  }

  /* ---------------- actions ---------------- */
  function doLogin(form) {
    var name = form.name.value.trim();
    var pin = form.pin.value;
    var errEl = form.querySelector('[data-err]');
    if (!name || !pin) { errEl.textContent = '이름과 접속 코드를 모두 적어 주세요.'; return; }
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    errEl.textContent = '';
    rpc('assoc_login', { p_name: name, p_pin: pin }).then(function (res) {
      btn.disabled = false;
      if (!res || !res.ok) { errEl.textContent = errorText(res); return; }
      applySession({ token: res.token, member: res.member });
      toast(res.member.name + ' 선생님, 반갑습니다.');
      loadMembers().catch(function () {});
      (res.member.is_admin ? loadPendingCount() : Promise.resolve()).then(function () {
        viewProfile();
      });
    }).catch(function () {
      btn.disabled = false;
      errEl.textContent = '서버에 닿지 못했습니다. 잠시 후 다시 시도해 주세요.';
    });
  }

  function doSignup(form) {
    var errEl = form.querySelector('[data-err]');
    var name = form.name.value.trim();
    var pin = form.pin.value;
    var pin2 = form.pin2.value;
    if (name.length < 2) { errEl.textContent = '이름을 두 글자 이상 적어 주세요.'; return; }
    if (!form.region.value) { errEl.textContent = '권역을 골라 주세요.'; return; }
    if (pin.length < 4) { errEl.textContent = '접속 코드는 네 자리 이상으로 정해 주세요.'; return; }
    if (pin !== pin2) { errEl.textContent = '접속 코드 두 칸이 서로 다릅니다.'; return; }
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    errEl.textContent = '';
    rpc('assoc_signup', {
      p_name: name,
      p_region_code: form.region.value,
      p_city: form.city.value.trim(),
      p_role_title: form.role_title.value.trim(),
      p_intro: form.intro.value.trim(),
      p_programs: form.programs.value.trim(),
      p_link_url: form.link_url.value.trim(),
      p_pin: pin
    }).then(function (res) {
      btn.disabled = false;
      if (!res || !res.ok) { errEl.textContent = errorText(res); return; }
      openModal('<p class="modal-kicker">Join us</p>' +
        '<h3 class="modal-title">가입 신청을 받았습니다</h3>' +
        '<div class="done-box"><span class="done-ico" aria-hidden="true">✉️</span>' +
        '<p><b>' + esc(name) + '</b> 선생님의 신청이 접수되었습니다.</p>' +
        '<p>관리자가 확인한 뒤 승인하면 지도에 프로필이 표시됩니다. 승인 전에도 신청한 이름과 접속 코드로 로그인해 프로필을 다듬을 수 있습니다.</p></div>' +
        '<div class="form-actions form-actions--end">' +
        '<button class="btn btn--amber" type="button" data-act="login" data-name="' + escA(name) + '">로그인해서 프로필 채우기</button>' +
        '<button class="btn btn--line" type="button" data-act="close">닫기</button></div>');
    }).catch(function () {
      btn.disabled = false;
      errEl.textContent = '서버에 닿지 못했습니다. 잠시 후 다시 시도해 주세요.';
    });
  }

  function doProfileSave(form) {
    var s = state.session;
    if (!s) { viewLogin(); return; }
    var errEl = form.querySelector('[data-err]');
    var name = form.name.value.trim();
    var pin = form.pin.value;
    if (name.length < 2) { errEl.textContent = '이름을 두 글자 이상 적어 주세요.'; return; }
    if (pin && pin.length < 4) { errEl.textContent = '새 접속 코드는 네 자리 이상으로 정해 주세요.'; return; }
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    errEl.textContent = '';
    rpc('assoc_update_profile', {
      p_token: s.token,
      p_name: name,
      p_region_code: form.region.value,
      p_city: form.city.value.trim(),
      p_role_title: form.role_title.value.trim(),
      p_intro: form.intro.value.trim(),
      p_programs: form.programs.value.trim(),
      p_link_url: form.link_url.value.trim(),
      p_pin: pin || null
    }).then(function (res) {
      btn.disabled = false;
      if (!res || !res.ok) {
        if (res && res.error === 'no_session') { applySession(null); viewLogin(); return; }
        errEl.textContent = errorText(res);
        return;
      }
      applySession({ token: s.token, member: res.member });
      var target = res.member.region_code;
      closeModal();
      toast(res.member.status === 'approved'
        ? '저장했습니다. 지도에 반영되었습니다.'
        : '저장했습니다. 관리자 승인 후 지도에 표시됩니다.');
      loadMembers().then(function () {
        if (res.member.status === 'approved' && target && current !== target) select(target, false);
      }).catch(function () {});
      loadPendingCount();
    }).catch(function () {
      btn.disabled = false;
      errEl.textContent = '서버에 닿지 못했습니다. 잠시 후 다시 시도해 주세요.';
    });
  }

  function doDecide(btn) {
    var s = state.session;
    if (!s) { viewLogin(); return; }
    var id = btn.getAttribute('data-decide');
    var status = btn.getAttribute('data-status');
    var row = btn.closest('.adm-row');
    var btns = row ? row.querySelectorAll('button') : [btn];
    Array.prototype.forEach.call(btns, function (b) { b.disabled = true; });
    rpc('assoc_admin_decide', { p_token: s.token, p_member_id: id, p_status: status }).then(function (res) {
      if (!res || !res.ok) {
        Array.prototype.forEach.call(btns, function (b) { b.disabled = false; });
        toast(errorText(res));
        return;
      }
      toast(res.member.name + ' 선생님을 ' +
        (status === 'approved' ? '승인했습니다.' : status === 'rejected' ? '반려했습니다.' : '대기로 돌렸습니다.'));
      loadMembers().catch(function () {});
      viewAdmin();
    }).catch(function () {
      Array.prototype.forEach.call(btns, function (b) { b.disabled = false; });
      toast('서버에 닿지 못했습니다. 잠시 후 다시 시도해 주세요.');
    });
  }

  function doLogout() {
    applySession(null);
    state.pending = 0;
    renderBar();
    toast('로그아웃했습니다.');
  }

  function handleAct(act, el) {
    if (act === 'login') { viewLogin(el && el.getAttribute('data-name')); return; }
    if (act === 'signup') { viewSignup(); return; }
    if (act === 'profile') { viewProfile(); return; }
    if (act === 'admin') { viewAdmin(); return; }
    if (act === 'close') { closeModal(); return; }
    if (act === 'logout') { doLogout(); return; }
    if (act === 'reload') {
      state.loaded = false;
      renderPanel(false);
      loadMembers().catch(function () {});
      return;
    }
  }

  /* ---------------- init ---------------- */
  function init() {
    mapWrap = document.getElementById('mapWrap');
    panel = document.getElementById('panel');
    hoverEl = document.getElementById('mapHover');
    chipsEl = document.getElementById('mapChips');
    modal = document.getElementById('assocModal');
    modalBody = document.getElementById('modalBody');
    if (!mapWrap || !panel) return;

    buildMap();
    buildChips();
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
      path.addEventListener('focus', function () { highlightGroup(region, true); });
      path.addEventListener('blur', function () { highlightGroup(region, false); });
    });

    paint();
    renderPanel(false);
    renderBar();

    /* 패널 안의 버튼 (지역 목록 · 빈 권역 · 가입 신청) */
    panel.addEventListener('click', function (e) {
      var regionBtn = e.target.closest('[data-region]');
      if (regionBtn && panel.contains(regionBtn)) {
        select(regionBtn.getAttribute('data-region'), true);
        return;
      }
      var actBtn = e.target.closest('[data-act]');
      if (actBtn) handleAct(actBtn.getAttribute('data-act'), actBtn);
    });

    /* 정회원 바 */
    var bar = document.getElementById('memberBtns');
    if (bar) {
      bar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-act]');
        if (btn) handleAct(btn.getAttribute('data-act'), btn);
      });
    }

    /* 모달 */
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target.closest('[data-close]')) { closeModal(); return; }
        var actBtn = e.target.closest('[data-act]');
        if (actBtn) { handleAct(actBtn.getAttribute('data-act'), actBtn); return; }
        var decBtn = e.target.closest('[data-decide]');
        if (decBtn) { doDecide(decBtn); }
      });
      document.addEventListener('keydown', function (e) {
        if (modal.hidden) return;
        if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
        if (e.key === 'Tab') {
          var items = modalBody.querySelectorAll('a[href], button:not([disabled]), input, select, textarea');
          if (!items.length) return;
          var first = items[0], last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
      modalBody.addEventListener('submit', function (e) {
        e.preventDefault();
        var form = e.target;
        if (form.id === 'f-login') doLogin(form);
        else if (form.id === 'f-signup') doSignup(form);
        else if (form.id === 'f-profile') doProfileSave(form);
      });
    }

    loadMembers().catch(function () {});
    restoreSession();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
