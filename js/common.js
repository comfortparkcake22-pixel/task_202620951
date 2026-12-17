// =========================================================
// 펜테크 리뉴얼 시안 - 모든 페이지 공통 (헤더 · 메가 메뉴)
// 메인(index.html)과 서브페이지(faq.html, download.html ...)가 함께 씀
// =========================================================
{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // ---------- 메가 메뉴 ----------
  // PC: 위쪽 메뉴에 마우스를 올리거나 Tab으로 들어가면 펼침, 해당 칸을 강조
  // 모바일: ☰ 버튼으로 펼침/닫음
  const hd = $('#hd');
  const burger = $('#burger');
  const gnbLinks = $$('#gnb a');
  const cols = $$('.mega .col');

  const setMega = (open, i = -1) => {
    hd.classList.toggle('mega-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    cols.forEach((c, n) => c.classList.toggle('on', open && n === i));
    gnbLinks.forEach((a, n) => a.classList.toggle('on', open && n === i));
  };

  gnbLinks.forEach((a, i) => {
    a.addEventListener('mouseenter', () => setMega(true, i));
    a.addEventListener('focus', () => setMega(true, i));
  });
  cols.forEach((c, i) => c.addEventListener('mouseenter', () => setMega(true, i)));
  hd.addEventListener('mouseleave', () => { if (!burger.offsetParent) setMega(false); });

  hd.addEventListener('focusout', (e) => { if (!hd.contains(e.relatedTarget)) setMega(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMega(false); });
  burger.addEventListener('click', () => setMega(!hd.classList.contains('mega-open')));

  // 메뉴 안 링크를 누르면 닫고, 시공사례 링크면 메인에 "이 탭 열어줘" 신호를 보냄
  $('#mega').addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    setMega(false);
    if (a.dataset.cat) document.dispatchEvent(new CustomEvent('pickcat', { detail: a.dataset.cat }));
  });

  // ---------- 헤더: 맨 위에서는 투명 / 아래로 내리면 숨김 / 위로 올리면 흰 배경으로 다시 나타남 ----------
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    hd.classList.toggle('solid', y > 10);
    // 메뉴가 열려 있을 때는 숨기지 않음
    if (!hd.classList.contains('mega-open') && Math.abs(y - lastY) > 4) {
      hd.classList.toggle('hide', y > lastY && y > hd.offsetHeight);
    }
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* 시공 사례 가로 스크롤: ← → 버튼으로 한 화면씩 넘기기, 끝에 닿으면 버튼 흐리게 */
document.querySelectorAll('.hscroll').forEach(function (box) {
  var sec = box.closest('section');
  var btns = sec ? sec.querySelectorAll('.hs-btn') : [];
  // 화살표를 사진 줄 양옆으로: 사진 줄을 감싸는 틀(.hs-wrap)을 만들고 버튼을 그 안으로 옮김
  var wrap = document.createElement('div');
  wrap.className = 'hs-wrap';
  box.parentNode.insertBefore(wrap, box);
  wrap.appendChild(box);
  btns.forEach(function (b) { wrap.appendChild(b); });
  function update() {
    // 화살표 높이 = 사진(캡션 제외) 세로 가운데
    var im = box.querySelector('img');
    if (im && im.offsetHeight) wrap.style.setProperty('--hs-mid', im.offsetHeight / 2 + 'px');
    var max = box.scrollWidth - box.clientWidth - 2;
    btns.forEach(function (b) {
      var d = +b.dataset.dir;
      b.disabled = d < 0 ? box.scrollLeft <= 2 : box.scrollLeft >= max;
    });
    if (sec) sec.classList.toggle('hs-none', max <= 0);
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      box.scrollBy({ left: +b.dataset.dir * box.clientWidth * 0.9, behavior: 'smooth' });
    });
  });
  box.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
});

// ---------- 메인 에어레카 3단계 흐름: 화면에 들어오면 한 번만 재생 ----------
// JS가 돌 때만 .js를 붙여 처음엔 숨겨 두고(→ CSS), 절반쯤 보이면 .on을 붙여 01→02→03 차례로 나타나게 한다
(() => {
  const flow = document.getElementById('airFlow');
  if (!flow) return;
  document.documentElement.classList.add('js');
  if (!('IntersectionObserver' in window)) { flow.classList.add('on'); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        flow.classList.add('on');
        io.disconnect();
      }
    });
  }, { threshold: 0.4 });
  io.observe(flow);
})();

/* ===== 기술 페이지 '시공 공정' → 단계 플레이어
   원래 목록(ol.steps)은 그대로 두고, JS가 있을 때만 큰 사진 무대를 앞에 만들어 붙임.
   - 오른쪽 목록에서 지금 단계가 강조되고, 아래 막대가 다 차면 다음 단계로 자동 이동
   - 단계를 누르면 그 단계로 이동, 마우스를 올려두면 잠깐 멈춤
   - 화면에 보일 때만 돌아감 ===== */
(function () {
  document.querySelectorAll('ol.steps').forEach(function (ol) {
    var items = Array.prototype.slice.call(ol.children);
    if (items.length < 2) return;
    var wrap = document.createElement('div');
    wrap.className = 'stp';
    var stage = document.createElement('div');
    stage.className = 'stp-stage';
    var cap = document.createElement('p');
    cap.className = 'stp-cap';
    ol.parentNode.insertBefore(wrap, ol);
    wrap.appendChild(stage);
    wrap.appendChild(ol);
    ol.classList.add('stp-list');

    items.forEach(function (li, i) {
      var im = li.querySelector('img');
      if (im) { var big = im.cloneNode(); big.removeAttribute('loading'); stage.appendChild(big); }
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      var bar = document.createElement('i');
      bar.className = 'stp-bar';
      li.appendChild(bar);
      bar.addEventListener('animationend', function () { go((i + 1) % items.length); });
      li.addEventListener('click', function () { go(i); });
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } });
    });
    stage.appendChild(cap);
    var bigs = stage.querySelectorAll('img');

    function go(n) {
      items.forEach(function (li, i) { li.classList.toggle('is-on', i === n); li.classList.toggle('is-done', i < n); li.setAttribute('aria-current', i === n ? 'step' : 'false'); });
      bigs.forEach(function (im, i) { im.classList.toggle('is-on', i === n); });
      var s = items[n].querySelector('small'), b = items[n].querySelector('b');
      cap.innerHTML = '<span>' + (s ? s.textContent : '') + '</span>' + (b ? b.innerHTML : '') + '<em>' + (n + 1) + ' / ' + items.length + '</em>';
    }
    go(0);

    new IntersectionObserver(function (en) {
      en.forEach(function (x) { wrap.classList.toggle('run', x.isIntersecting); });
    }, { threshold: 0.35 }).observe(wrap);
  });
})();

/* 루프가드 '차열 시험' 온도 막대: 화면에 들어오면 한 번 차오름 */
(function () {
  var th = document.getElementById('thermo');
  if (!th) return;
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { th.classList.add('on'); io.disconnect(); }
  }, { threshold: 0.4 });
  io.observe(th);
})();

/* ===== 에어레카 페이지: 돋보기 외벽 탐색 (픽토그램 인터랙션) =====
   - 파란 건물 픽토그램 위를 돋보기가 마우스를 따라 움직임
   - 돋보기 안: 흰 바탕에 건물이 1.7배 확대돼 보이고, 균열이 심각도 색으로 드러남
   - 돋보기에 걸린 균열은 '찾은 균열'로 건물에 표시가 남고 개수가 올라감
   - 마우스가 없으면 돋보기가 8자 모양으로 혼자 천천히 훑음 */
(function () {
  var fig = document.getElementById('arScan');
  if (!fig) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = fig.querySelector('svg');
  var $id = function (i) { return document.getElementById(i); };
  var ZOOM = 1.7, BLUE = '#2b4fe0';
  var COLORS = ['#35c46a', '#f2c230', '#ff8a2a', '#e0457b'];
  var NAMES = ['미세 <0.3mm', '중간 0.3~1mm', '대 1~5mm', '특대 ≥5mm'];
  function el(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }

  // 건물 그리기 (solid: 바깥 파란 픽토그램 / outline: 돋보기 속 확대 화면)
  function building(g, outline) {
    var f = outline ? { fill: '#eef2ff', stroke: BLUE, 'stroke-width': 2 } : { fill: BLUE };
    el('rect', Object.assign({ x: 36, y: 176, width: 82, height: 168, rx: 4 }, outline ? { fill: '#f5f7ff', stroke: BLUE, 'stroke-width': 2 } : { fill: '#1f3cb0' }), g);
    el('rect', Object.assign({ x: 118, y: 36, width: 270, height: 308, rx: 6 }, f), g);
    el('rect', Object.assign({ x: 110, y: 28, width: 286, height: 14, rx: 4 }, outline ? { fill: '#dfe6ff', stroke: BLUE, 'stroke-width': 2 } : { fill: '#1f3cb0' }), g);
    for (var r = 0; r < 6; r++) for (var c = 0; c < 4; c++) {
      el('rect', Object.assign({ x: 140 + c * 62, y: 62 + r * 44, width: 38, height: 26, rx: 4 },
        outline ? { fill: '#fff', stroke: BLUE, 'stroke-width': 1.6 } : { fill: 'rgba(255,255,255,.22)' }), g);
    }
    for (var i = 0; i < 3; i++) el('rect', Object.assign({ x: 52, y: 196 + i * 44, width: 50, height: 24, rx: 4 }, outline ? { fill: '#fff', stroke: BLUE, 'stroke-width': 1.4 } : { fill: 'rgba(255,255,255,.18)' }), g);
    el('rect', Object.assign({ x: 238, y: 302, width: 30, height: 42, rx: 3 }, outline ? { fill: '#fff', stroke: BLUE, 'stroke-width': 1.6 } : { fill: 'rgba(255,255,255,.3)' }), g);
    el('line', { x1: 10, y1: 345, x2: 470, y2: 345, stroke: outline ? BLUE : 'rgba(255,255,255,.35)', 'stroke-width': 2 }, g);
  }
  // 균열 (점 목록, 심각도 0~3) — 실사 사진(월터가드 시공 사례, 2560×1440)의 흰 외벽 위치에 맞춤
  var cracks = [
    { s: 1, p: [[26, 190], [32, 200], [28, 212], [35, 224], [31, 238]] },
    { s: 0, p: [[96, 250], [104, 255], [110, 251], [117, 258]] },
    { s: 2, p: [[222, 250], [228, 262], [222, 274], [230, 288], [226, 300]] },
    { s: 0, p: [[258, 40], [266, 46], [274, 42], [282, 49]] },
    { s: 3, p: [[338, 210], [332, 224], [340, 236], [334, 250], [342, 264], [337, 280]] },
    { s: 1, p: [[290, 168], [298, 172], [306, 168], [314, 175]] },
    { s: 2, p: [[100, 300], [106, 312], [101, 322], [109, 334]] },
    { s: 0, p: [[336, 300], [344, 306], [350, 302], [357, 309]] },
    { s: 1, p: [[130, 84], [136, 94], [132, 104], [138, 114]] }
  ];
  cracks.forEach(function (k) {
    k.d = 'M' + k.p.map(function (q) { return q.join(' '); }).join(' L');
    var sx = 0, sy = 0; k.p.forEach(function (q) { sx += q[0]; sy += q[1]; });
    k.cx = sx / k.p.length; k.cy = sy / k.p.length; k.found = false;
  });

  // 건물: 실사 사진 (바깥은 살짝 어둡게, 촬영 프레임 안은 원래 밝기로 1.7배 확대)
  var PHOTO = 'assets/pentech/images/technology/list_02/example_05.webp';
  function photo(g) { el('image', { href: PHOTO, width: 480, height: 360, preserveAspectRatio: 'xMidYMid slice' }, g); }
  photo($id('arBase'));
  el('rect', { width: 480, height: 360, fill: 'rgba(12,18,60,.38)' }, $id('arBase'));
  var mag = $id('arMag');
  photo(mag);
  cracks.forEach(function (k) {
    el('path', { d: k.d, fill: 'none', stroke: COLORS[k.s], 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, mag);
    k.mark = el('path', { d: k.d, fill: 'none', stroke: COLORS[k.s], 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0, 'class': 'ar-mark' }, $id('arFound'));
  });
  $id('arTotal').textContent = cracks.length;

  // 촬영 프레임(가로 FW × 세로 FH)과 드론(프레임 위 DY만큼)
  var FW = 124, FH = 96, DY = 66;
  var clipR = $id('arClipR'), bg = $id('arLensBg'), frameR = $id('arFrameR'), corners = $id('arCorners'), rec = $id('arRec');
  var drone = $id('arDrone'), beam = $id('arBeam');
  var tag = $id('arTag'), tagRect = tag.querySelector('rect'), tagDot = tag.querySelector('circle'), tagTxt = tag.querySelector('text');
  var count = 0, cur = null;

  function place(x, y) {
    x = Math.max(FW / 2 + 4, Math.min(480 - FW / 2 - 4, x));
    y = Math.max(DY + 22, Math.min(360 - FH / 2 - 2, y));
    var L = x - FW / 2, T = y - FH / 2;
    [clipR, bg, frameR].forEach(function (r) { r.setAttribute('x', L); r.setAttribute('y', T); });
    // 카메라 뷰파인더 모서리 표시
    var c = 16, R2 = L + FW, B = T + FH, i = 8;
    corners.setAttribute('d',
      'M' + (L + i) + ' ' + (T + i + c) + 'V' + (T + i) + 'H' + (L + i + c) +
      'M' + (R2 - i - c) + ' ' + (T + i) + 'H' + (R2 - i) + 'V' + (T + i + c) +
      'M' + (R2 - i) + ' ' + (B - i - c) + 'V' + (B - i) + 'H' + (R2 - i - c) +
      'M' + (L + i + c) + ' ' + (B - i) + 'H' + (L + i) + 'V' + (B - i - c));
    rec.setAttribute('cx', L + 18); rec.setAttribute('cy', T + 18);
    drone.setAttribute('transform', 'translate(' + x + ' ' + (T - DY + 14) + ')');
    var cy = T - DY + 28;
    beam.setAttribute('points', (x - 4) + ',' + cy + ' ' + (x + 4) + ',' + cy + ' ' + R2 + ',' + T + ' ' + L + ',' + T);
    mag.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + ZOOM + ') translate(' + (-x) + ' ' + (-y) + ')');
    // 프레임에 실제로 찍히는 범위(가로 FW/ZOOM × 세로 FH/ZOOM) 안에 점이 들어온 균열 중 가장 가까운 것
    var hw = FW / 2 / ZOOM - 4, hh = FH / 2 / ZOOM - 4, best = null, bd = 1e9;
    cracks.forEach(function (k) {
      k.p.forEach(function (q) {
        var dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y);
        if (dx < hw && dy < hh && dx + dy < bd) { bd = dx + dy; best = k; }
      });
    });
    if (best && !best.found) { best.found = true; best.mark.setAttribute('opacity', 1); count++; $id('arCount').textContent = count; fig.classList.toggle('done', count === cracks.length); }
    if (best !== cur) {
      cur = best;
      if (best) {
        tagTxt.textContent = '균열 감지 · ' + NAMES[best.s];
        tagDot.setAttribute('fill', COLORS[best.s]);
        tagRect.setAttribute('width', tagTxt.getComputedTextLength() + 38);
      }
      tag.setAttribute('opacity', best ? 1 : 0);
    }
    if (best) {
      var w = +tagRect.getAttribute('width');
      var tx = R2 + 10 + w > 476 ? L - w - 10 : R2 + 10;
      tag.setAttribute('transform', 'translate(' + tx + ' ' + (B - 30) + ')');
    }
  }

  // 마우스 위치 → SVG 좌표
  var userAt = 0;
  svg.addEventListener('pointermove', function (e) {
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var q = pt.matrixTransform(svg.getScreenCTM().inverse());
    userAt = performance.now(); fig.classList.add('user');
    place(q.x, q.y);
  });
  svg.addEventListener('pointerleave', function () { userAt = performance.now() - 1500; fig.classList.remove('user'); });

  // 혼자 훑기 (마우스가 1.5초 이상 없을 때, 화면에 보일 때만)
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var visible = false, t0 = performance.now();
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(fig);
  function loop(now) {
    if (visible && now - userAt > 1500) {
      var t = (now - t0) / 1000;
      place(253 + 125 * Math.sin(t * 0.45), 205 + 95 * Math.sin(t * 0.9 + 0.6));
    }
    requestAnimationFrame(loop);
  }
  if (reduce) place(262, 130); else requestAnimationFrame(loop);
})();
