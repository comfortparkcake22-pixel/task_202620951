// =========================================================
// 자주 묻는 질문 페이지: 종류 버튼 + 검색 + 펼침(<details>)
// 데이터는 js/faq-data.js 의 window.FAQ
// =========================================================
{
  const $ = (s) => document.querySelector(s);
  const FAQ = window.FAQ;
  const CATS = ['루프가드', '월터가드', '펜터가드', '로드가드', '방수용어'];
  const NOTE = { 루프가드: '지붕', 월터가드: '외벽', 펜터가드: '주차장 바닥', 로드가드: '미끄럼 방지', 방수용어: '용어 풀이' };
  let cat = 'all';
  let word = '';

  // 글자 안전하게 넣기 (< > & 를 그대로 보이게)
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 검색어를 노란 형광펜으로 표시
  const hi = (s) => {
    const t = esc(s);
    if (!word) return t;
    const w = esc(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return t.replace(new RegExp(w, 'g'), (m) => `<mark>${m}</mark>`);
  };
  // 답변: "- " 로 시작하는 줄은 목록, 나머지는 문단
  const answer = (a) => {
    let html = '';
    let list = [];
    const flush = () => { if (list.length) { html += `<ul>${list.join('')}</ul>`; list = []; } };
    a.split('\n').forEach((line) => {
      if (line.startsWith('- ')) list.push(`<li>${hi(line.slice(2))}</li>`);
      else { flush(); html += `<p>${hi(line)}</p>`; }
    });
    flush();
    return html;
  };

  // 종류 버튼 (개수 함께 표시)
  $('#faqCats').innerHTML = [['all', '전체', FAQ.length], ...CATS.map((c) => [c, `${c} <small>${NOTE[c]}</small>`, FAQ.filter((f) => f.cat === c).length])]
    .map(([k, label, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === 'all'}">${label} <span>${n}</span></button>`).join('');

  const render = () => {
    const list = FAQ.filter((f) => (cat === 'all' || f.cat === cat)
      && (!word || (f.q + f.a + f.tag).includes(word)));
    $('#faqCount').innerHTML = `질문 <b>${list.length}</b>개`;
    $('#faqList').innerHTML = list.length
      ? list.map((f) => `
        <details${word ? ' open' : ''}>
          <summary><span class="qm">Q</span><span class="t">${hi(f.q)}</span><span class="tag">${esc(f.cat)} · ${esc(f.tag)}</span></summary>
          <div class="a"><div>${answer(f.a)}</div></div>
        </details>`).join('')
      : '<p class="faq-empty">찾는 질문이 없습니다. 아래 상담 문의로 직접 물어봐 주세요.</p>';
    document.querySelectorAll('#faqCats button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === cat));
  };

  $('#faqCats').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    cat = b.dataset.k;
    render();
  });
  $('#faqQ').addEventListener('input', (e) => { word = e.target.value.trim(); render(); });
  render();
}
