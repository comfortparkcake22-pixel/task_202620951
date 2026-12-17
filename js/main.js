// =========================================================
// 펜테크 리뉴얼 시안 - 동작 스크립트
// =========================================================
{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const BASE = 'https://pentech.kr';

  // ---------- 1. 메가 메뉴·헤더 → js/common.js 로 옮김 (서브페이지와 같이 쓰려고) ----------

  // ---------- 2. 히어로 슬라이더 (자동 넘김 + 멈춤 버튼) ----------
  // 메인에만 있음
  if ($('#track')) {
    const track = $('#track');
    const total = track.children.length;
    let idx = 0;
    let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = null;

    // 점 표시 + 뒤쪽 흐린 배경을 지금 슬라이드 사진으로 바꿈
    const dots = $$('#dots button:not(.pause)');
    const heroBg = $('#heroBg');
    const go = (n) => {
      idx = (n + total) % total;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d, i) => d.setAttribute('aria-current', i === idx));
      heroBg.style.setProperty('--bg', track.children[idx].style.getPropertyValue('--img'));
    };
    dots.forEach((d, i) => d.addEventListener('click', () => { go(i); start(); }));
    go(0);

    const start = () => { stop(); if (playing) timer = setInterval(() => go(idx + 1), 5000); };
    const stop = () => clearInterval(timer);

    $('#prev').addEventListener('click', () => { go(idx - 1); start(); });
    $('#next').addEventListener('click', () => { go(idx + 1); start(); });
    $('#pause').addEventListener('click', (e) => {
      playing = !playing;
      e.currentTarget.textContent = playing ? '❚❚' : '▶';
      e.currentTarget.setAttribute('aria-label', playing ? '자동 넘김 멈춤' : '자동 넘김 시작');
      playing ? start() : stop();
    });
    start();
  }

  // ---------- 3. 기술공법: 카드 하나 = 부위 · 이름 · 한 줄 설명 · 핵심 하나 (출처: pentech.kr 기술공법 페이지) ----------
  // 메인 · 기술공법 페이지
  if ($('#techList')) {
    // key: [핵심 이름, 핵심 값]  → 이름(내구성)은 위에 작게, 값(10년 이상)은 카드에서 가장 크게. 값은 모두 같은 크기로 보이도록 짧게
    const techs = [
      { n: '에어레카', part: '신기술', isNew: true, url: 'aireka', d: '드론·AI로 외벽 균열을 찾아냅니다', key: ['외벽 균열 분석', '드론 + AI'] },
      { n: '루프가드', part: '지붕', url: 'roofguard', d: '옥상·지붕 방수 공법', key: ['내구성', '10년 이상'] },
      { n: '월터가드', part: '외벽', url: 'wallterguard', d: '외벽 방수 페인트', key: ['재도장 주기', '8~10년'] },
      { n: '펜터가드', part: '바닥', url: 'penterguard', d: '지하주차장 바닥 포장', key: ['차량 통행까지', '약 1일'] },
      { n: '로드가드', part: '바닥', url: 'roadguard', d: '미끄럼 방지 포장', key: ['젖은 노면 미끄럼', '기준 충족'] },
      { n: '폴리우레아', part: '지붕·바닥', url: 'polyurea', eco: true, d: '뿌리는 방수재', key: ['굳는 시간', '20~30초'] },
    ];
    $('#techList').innerHTML = techs.map((x) => `
      <a class="tc card${x.isNew ? ' new' : ''}" href="${x.url ? `${x.url}.html` : 'aireka.html'}">
        <span class="part">${x.part}</span>
        <h3>${x.n}${x.eco ? '<span class="eco">친환경</span>' : ''}</h3>
        <p class="d">${x.d}</p>
        <p class="key"><span>${x.key[0]}</span><b>${x.key[1]}</b></p>
        <span class="more-link">자세히 보기</span>
      </a>`).join('');
  }

  // ---------- 4. 시공사례 영상: 부위별로 정리 ----------
  // 메인 · 시공사례 페이지
  if ($('#videos')) {
    // 기존 사이트 시공사례 갤러리의 영상 37편 전부 (지붕 14 · 외벽 15 · 바닥 8)
    // 제목은 해시태그를 빼고 짧게 정리, 영상마다 [유튜브 id, 종류, 제목]
    const videos = {
      roof: [
        ['A-2iZnkZ9Fo', '슬라브(옥상) · 제품 소개', '고질적인 누수, 루프가드를 해야 하는 이유'],
        ['wSZ9GYbHfoA', '슬라브(옥상) · 준공검사', '슬라브 지붕 방수공법, 직접 비교해 보세요'],
        ['lQAzrXGMaAk', '슬라브(옥상) · 셀프 시공', '태백 일반주택 옥상, 누구나 할 수 있는 루프가드 셀프 시공'],
        ['36cPU5Ue2kc', '파라펫', '탑층 세대 누수 원인, 여기를 제대로 잡아야 합니다'],
        ['ISUK2pOaM4U', '파라펫 · 시공 방법', '펜테크 파라펫 시공 방법'],
        ['MaaetyKECRM', '파라펫 · 시공 영상', '펜테크 파라펫 시공 영상'],
        ['dzRLmCX-Hfs', '아스팔트 슁글', '관리비를 아끼는 아파트 슁글 방수'],
        ['IXmismGm7_Q', '아스팔트 슁글 · 준공', '부산 가야반도 보라빌아파트 슁글 준공 (시공사·감리 인터뷰, 드론 영상)'],
        ['7xTBTR9cNz8', '아스팔트 슁글 · 전후 비교', '부산 용호동 LG메트로시티 아파트 Before VS After'],
        ['L6ZxXGyxnkU', '금속기와 · 전후 점검', '잠실 아파트 금속기와의 심각한 누수, 시공 전후 점검'],
        ['D3QtLHcFpRU', '금속기와 · 시공 과정', '누수 해결의 핵심은 함침, 금속기와 박공지붕 시공 과정'],
        ['MAEPgp0Gw-Y', '금속기와 · 옥상남TV', '옥상남 루프가드 김진수 79편'],
        ['byK9A3CIBiQ', '샌드위치 패널', '샌드위치 패널 지붕 누수, 루프가드로 완벽 방수 (시공 전·후)'],
        ['B-rcjBJYnp0', '칼라강판', '칼라강판 지붕에도 딱 맞는 루프가드 방수공법'],
      ],
      wall: [
        ['frrHIi2P1YI', 'ALC블록 · 아파트', 'ALC블록 낙하 위험! 만수동 금호아파트 보수'],
        ['VmghBW3ZedI', 'ALC블록 · 시공 방법', '아파트 ALC블록 외벽 보수 방법'],
        ['RK4e4IPsM9w', 'ALC블록 · 옥상남TV', 'ALC 벽체 누수, 해결 방법이 있습니다'],
        ['Q53Yk9m1zrI', '드라이비트', '미국이라고 다 좋을까? 드라이비트의 문제점'],
        ['p4hQ7C6Scuk', '드라이비트 · 시공 사례', '골치 아픈 드라이비트 외벽, 완벽 방수 공사'],
        ['Pkct9eI18U4', '노후 주택', '지은 지 60년 넘은 주택, 루프가드로 보수가 될까?'],
        ['yrR0ezoFB0Q', '타일 외벽', '작업 공간이 안 나오는 타일 외벽, 그래서 루프가드'],
        ['rB2B1vz7nBY', '타일 외벽 · 시공 사례', '타일 방수 깔끔하게 처리하는 방법 (부천 대우테크노파크)'],
        ['QBQfyFJxImQ', '적벽돌 · 교회', '현명한 목사님의 선택, 적벽돌 방수'],
        ['9_TeIpvfIEc', '적벽돌', '적벽돌에 발수제를 뿌리면 안 되는 이유'],
        ['oAe9cH9k5Vg', '적벽돌 · 재도장', '적벽돌 방수 도장, 누수와 도장을 동시에 해결'],
        ['ntsHWE8hDDk', '비교 시험', '일반 수성페인트 vs 루프가드 방수페인트 내오염도 비교'],
        ['V4QDc69Y6RM', '제품 소개 · 월터가드', '프리미엄 방수페인트 월터가드'],
        ['TZEl1Kzfe8k', '수출', '돈보다 약속이 중요했습니다, 루프가드·월터가드 수출'],
        ['ACqCK0UZCUY', '아파트 재도장', '1급 수성페인트를 포기한 이유, 용인 김량장동 금호어울림 재도장'],
      ],
      floor: [
        ['Vy4Rze32DPk', '지하주차장 · 펜터가드', '바닥 공사를 함부로 해서 생긴 일'],
        ['lHHShmBjngA', '지하주차장 · 제품 소개', '도대체 무엇에 쓰는 물건인고? 펜터가드 소개'],
        ['4mUDoZ0Jqx4', '상가 · 창고 바닥', '냄새·먼지 없는 바닥 공사, 펜터가드'],
        ['5wDimuh709A', '미끄럼 방지 · 로드가드', '미끄럼방지 포장재(MMA)'],
        ['FCAdFuHo1nE', '도막형 바닥재', '나라장터 종합쇼핑몰 도막형 바닥재 스텐실 시공'],
        ['sOnqqD5pO6A', '폴리우레아 · 지하주차장', '에폭시와 다른 폴리우레아 지하주차장 보수'],
        ['wRLu0gqleZE', '폴리우레아 · 옥상', '폴리우레아 옥상방수 시리즈 1편 (인천환경공단)'],
        ['m5jXJ_SRzWg', '폴리우레아 · 관급 공사', '아스팔트 시트를 방수라고 하면 안 되는 이유 (남동부수도사업소)'],
      ],
    };
    const tabs = $$('.tabs button');
      tabs.forEach((b) => { if (videos[b.dataset.cat]) b.querySelector('b').insertAdjacentHTML('beforeend', ` <small>${videos[b.dataset.cat].length}편</small>`); });
    // 부위 안에서 다시 세부 종류(태그의 ' · ' 앞부분)별로 칩을 만들어 골라 보게 함
    const vbox = $('#videos');
    const chipRow = document.createElement('div');
    chipRow.className = 'vchips';
    chipRow.setAttribute('role', 'group');
    chipRow.setAttribute('aria-label', '세부 종류');
    vbox.parentNode.insertBefore(chipRow, vbox);
    let curCat = 'roof';
    const card = ([id, tag, title]) => {
      const [kind, ...rest] = tag.split(' · ');
      return `
        <a class="video vcard" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">
          <div class="thumb"><img src="assets/youtube/${id}_hq.jpg" alt="" loading="lazy"></div>
          <div class="vc-body">
            <p class="vc-meta"><span class="vc-kind">${kind}</span>${rest.length ? `<span class="vc-sub">${rest.join(' · ')}</span>` : ''}</p>
            <p class="vc-title">${title}</p>
          </div>
        </a>`;
    };
    const showKind = (kind) => {
      chipRow.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === kind));
      const list = videos[curCat].filter((v) => kind === '' || v[1].split(' · ')[0] === kind);
      vbox.innerHTML = list.map(card).join('');
    };
    const showVideos = (cat) => {
      curCat = cat;
      tabs.forEach((b) => b.setAttribute('aria-selected', b.dataset.cat === cat));
      const kinds = [];
      videos[cat].forEach((v) => { const k = v[1].split(' · ')[0]; if (!kinds.includes(k)) kinds.push(k); });
      const n = (k) => videos[cat].filter((v) => v[1].split(' · ')[0] === k).length;
      chipRow.innerHTML = `<button type="button" data-kind="">전체 <small>${videos[cat].length}</small></button>` +
        kinds.map((k) => `<button type="button" data-kind="${k}">${k} <small>${n(k)}</small></button>`).join('');
      chipRow.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => showKind(b.dataset.kind)));
      showKind('');
    };
    tabs.forEach((b) => b.addEventListener('click', () => showVideos(b.dataset.cat)));
    const startCat = new URLSearchParams(location.search).get('cat');
    showVideos(videos[startCat] ? startCat : 'roof');

    // 히어로 아래 "지붕/외벽/바닥" 바로가기를 누르면 해당 탭이 열린 상태로 이동
    document.addEventListener('pickcat', (e) => showVideos(e.detail));
    $$('.quick [data-cat]').forEach((a) => a.addEventListener('click', () => showVideos(a.dataset.cat)));
  }

  // ---------- 4-1. 실물 특허증·인증서 (출처: pentech.kr 특허 및 인증 페이지, 같은 탭 구성) ----------
  // 회사소개 페이지
  if ($('#papers')) {
    // [종류, 파일, 문서 이름]
    const papers = [
      ['patent', '1793588970_bwjw1j_0.png', '건축물 외관 검사 시스템'],
      ['patent', '1772094512_CDMFTR_0.webp', '노출식 차열방수 복합공법'],
      ['patent', '1772094547_tXDus9_0.webp', '노출식 차열방수 복합공법 (해외)'],
      ['patent', '1772094651_ArRixH_0.webp', '건물 외벽 보수보강 및 방수공법'],
      ['patent', '1772094671_laFhOo_0.webp', '탄성복합방수공법'],
      ['patent', '1772094683_eE2LJX_0.webp', '내마모·차열 미끄럼방지 포장재'],
      ['patent', '1772094638_QdW59Z_0.webp', '차열 폴리우레아 도막방수재'],
      ['patent', '1772094696_UJxneN_0.webp', '융복합형 차열방수페인트'],
      ['patent', '1772094613_5CVVWE_0.webp', '바닥재 시공방법'],
      ['patent', '1772094707_DLgAPn_0.webp', '콘크리트 바닥용 친환경 도료'],
      ['patent', '1772094626_AXf8Ak_0.webp', '옥상면 반사차열공법'],
      ['patent', '1772094597_ZWOdgH_0.webp', '외벽 시트보수공법'],
      ['patent', '1772094578_B68GBS_0.webp', '무기질 복합 방수공법'],
      ['patent', '1772094562_9rVkQ6_0.webp', '습기유도로 옥상 방수층 보수공법'],
      ['eco', '1772094760_4Z5A9q_0.webp', '환경표지 인증서 (폴리우레아)'],
      ['eco', '1772094747_lsIMli_0.webp', '환경표지 인증서 (루프가드 프리미엄)'],
      ['eco', '1772094733_vmFUb0_0.webp', '환경표지 인증서 (도막형바닥재)'],
      ['mark', '1772094258_Jo2aXg_0.webp', '상표등록증 (로드가드)'],
      ['mark', '1772094245_0wHQWp_0.webp', '상표등록증 (펜터가드 · 제19류)'],
      ['mark', '1772094224_uVyJUD_0.webp', '상표등록증 (펜터가드 · 제02류)'],
      ['mark', '1793589194_EYoc7L_0.png', 'Mr. ROOF 베트남 상표권'],
    ];
    const KIND = { patent: '특허증', eco: '환경표지', mark: '상표등록증' };
    const FIRST = 8; // 처음엔 8장(2줄)만, 나머지는 "더 보기"
    const paperSrc = (f) => `assets/pentech/upload/certification/${f}`;
    let paperKind = 'all';
    let paperAll = false;
    const renderPapers = () => {
      const list = papers.map((p, i) => [...p, i]).filter(([k]) => paperKind === 'all' || k === paperKind);
      const shown = paperAll ? list : list.slice(0, FIRST);
      $('#papers').innerHTML = shown.map(([k, f, t, i]) => `
        <li><button type="button" data-i="${i}">
          <span class="ph"><img src="${paperSrc(f)}" alt="${t}" loading="lazy"></span>
          <span class="cap"><small>${KIND[k]}</small><b>${t}</b></span>
        </button></li>`).join('');
      $('#papersMore').hidden = list.length <= FIRST || paperAll;
      $$('.ptabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === paperKind));
    };
    // 탭 옆 개수 표시
    $$('.ptabs button').forEach((b) => {
      const k = b.dataset.k;
      b.querySelector('span').textContent = k === 'all' ? papers.length : papers.filter((p) => p[0] === k).length;
      b.addEventListener('click', () => { paperKind = k; paperAll = false; renderPapers(); });
    });
    $('#papersMore').addEventListener('click', () => { paperAll = true; renderPapers(); });
    renderPapers();

    // 누르면 크게 보기 (<dialog>: Esc 키·바깥 클릭으로 닫힘)
    const viewer = $('#viewer');
    $('#papers').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const [k, f, t] = papers[btn.dataset.i];
      viewer.querySelector('img').src = paperSrc(f);
      viewer.querySelector('img').alt = t;
      viewer.querySelector('p').textContent = `${KIND[k]} · ${t}`;
      viewer.showModal();
    });
    viewer.querySelector('.viewer-x').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
  }

  // ---------- 5. 검증된 기록: 연혁 핵심 6개 (출처: pentech.kr 연혁 페이지) ----------
  // 회사소개 페이지
  if ($('#timeline')) {
    const history = [
      ['2007', '(주)펜테크 설립'],
      ['2012', '첫 특허 취득<br>노출식 차열방수복합공법'],
      ['2016', 'LH 우수 신기술 선정'],
      ['2020', '연구개발전담부서 인정<br>유튜브 옥상남TV 개설'],
      ['2023', '폴리우레아 KC인증<br>환경표지 인증 취득'],
      ['2025', '에어레카 런칭<br>AI 외벽 균열 진단'],
      ['2026', '에어레카 3.0 출범<br>대한민국 AI 산업 대상 수상', true],
    ];
    $('#timeline').innerHTML = history.map(([y, t, now]) =>
      `<li${now ? ' class="now"' : ''}><b>${y}</b><span>${t}</span></li>`).join('');
  }

  // ---------- 6. 신뢰 숫자: 화면에 보이면 0부터 올라가는 효과 ----------
  // 숫자는 HTML에 이미 최종값으로 적혀 있어서, JS가 꺼져 있어도 제대로 보인다
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    const countUp = (el) => {
      const to = +el.dataset.to;
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min((t - t0) / 1200, 1);
        el.textContent = Math.round(to * (1 - (1 - p) ** 3));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const numObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { countUp(en.target); numObserver.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    $$('.nums b[data-to]').forEach((el) => numObserver.observe(el));
  }

  // ---------- 7. 문의 폼 검사 (시안이라 실제 전송은 하지 않음) ----------
  // 고객지원(문의) 페이지
  if ($('#form')) {
    const form = $('#form');
    const msg = $('#formMsg');

    // 문의 종류: '협약사 가입'이면 시공 부위 질문을 숨기고 안내 문구를 바꿈
    const isPartner = () => form.querySelector('input[name=type]:checked').value === '협약사 가입';
    const setType = () => {
      $('#partField').hidden = isPartner();
      $('#f-msg').placeholder = isPartner()
        ? '예) 경기 남부 지역 방수 시공 업체입니다. 협약 조건이 궁금합니다.'
        : '예) 아파트 옥상 누수가 있어요. 견적 받고 싶습니다.';
    };
    $$('input[name=type]').forEach((r) => r.addEventListener('change', setType));
    // 협약사 모집 버튼을 누르면 '협약사 가입'이 선택된 채로 폼으로 이동
    $$('[data-type]').forEach((a) => a.addEventListener('click', () => {
      form.querySelector(`input[name=type][value="${a.dataset.type}"]`).checked = true;
      setType();
    }));

    if (new URLSearchParams(location.search).get('type') === 'partner') {
      form.querySelector('input[name=type][value="협약사 가입"]').checked = true;
    }
    setType();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let bad = null;
      ['#f-name', '#f-tel', '#f-msg'].forEach((s) => {
        const el = $(s);
        const empty = !el.value.trim();
        el.setAttribute('aria-invalid', empty);
        if (empty && !bad) bad = el;
      });
      const part = form.querySelector('input[name=part]:checked');
      const agree = $('#f-agree').checked;

      if (!part && !isPartner()) { msg.className = 'msg err'; msg.textContent = '시공 부위를 선택해주세요.'; return; }
      if (bad) { msg.className = 'msg err'; msg.textContent = '필수 항목(*)을 입력해주세요.'; bad.focus(); return; }
      if (!agree) { msg.className = 'msg err'; msg.textContent = '개인정보 수집에 동의해주세요.'; return; }

      msg.className = 'msg ok';
      msg.textContent = `${isPartner() ? '협약사 가입' : part.value + ' 시공'} 문의가 접수되었습니다. 빠르게 연락드리겠습니다. (시안: 실제 전송되지 않음)`;
      form.reset();
      setType();
    });
  }
}
