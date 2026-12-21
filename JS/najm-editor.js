/* محرر الأكاديمية: تلوين الكود و Tab والمسافة التلقائية. يتحط بعد سكربت الصفحة. */
(() => {
  const ed = document.getElementById('code');
  if(!ed || document.getElementById('hl')) return;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'CSS/najm-colors.css'; document.head.appendChild(css);
  const look = getComputedStyle(ed);
  const ink = look.color, bg = look.backgroundColor, margin = look.margin;
  const same = {};
  for(const k of ['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','tabSize','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth']) same[k] = look[k];
  const style = document.createElement('style');
  style.textContent = ':where(.tk-kw){color:#c792ea}:where(.tk-str){color:#c3e88d}:where(.tk-num){color:#f78c6c}:where(.tk-fn){color:#82aaff}:where(.tk-cm){color:#7f8c98}#hl span{font-family:inherit!important;font-size:inherit!important;line-height:inherit!important;letter-spacing:inherit;padding:0;margin:0;background:none}';
  document.head.appendChild(style);
  const wrap = document.createElement('div'); wrap.className = 'hl-wrap';
  const layer = document.createElement('pre'); layer.id = 'hl'; layer.setAttribute('aria-hidden','true');
  ed.before(wrap); wrap.append(layer, ed); ed.wrap = 'off';
  Object.assign(wrap.style, {position:'relative', direction:'ltr', margin, background:bg});
  const shared = {...same, boxSizing:'border-box', whiteSpace:'pre', textAlign:'left', direction:'ltr', borderStyle:'solid', borderColor:'transparent', margin:'0'};
  Object.assign(layer.style, shared, {position:'absolute', top:'0', left:'0', overflow:'hidden', color:ink, pointerEvents:'none', borderRadius:'0', background:'none'});
  const force = (el, k, v) => el.style.setProperty(k, v, 'important');
  Object.assign(ed.style, shared, {position:'relative', display:'block', width:'100%'});
  force(ed, 'background', 'transparent'); force(ed, 'color', 'transparent'); force(ed, '-webkit-text-fill-color', 'transparent'); force(ed, 'caret-color', ink);
  const fit = () => { layer.style.width = ed.offsetWidth + 'px'; layer.style.height = ed.offsetHeight + 'px'; };
  new ResizeObserver(fit).observe(ed);

  const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
  const FN = new Set('print len int float str bool type round abs pow range input isinstance list dict set tuple sum min max sorted enumerate zip'.split(' '));
  const RE = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|\'\'\'[\s\S]*?(?:\'\'\'|$)|[fFrRbBuU]{0,2}"(?:\\.|[^"\\\n])*(?:"|(?=\n)|$)|[fFrRbBuU]{0,2}'(?:\\.|[^'\\\n])*(?:'|(?=\n)|$))|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|\.\d+\b)|([A-Za-z_][A-Za-z0-9_]*)/g;
  const paint = () => {
    const src = ed.value;
    let out = '', last = 0;
    for(const m of src.matchAll(RE)){
      const t = m[0];
      out += esc(src.slice(last, m.index));
      last = m.index + t.length;
      const c = m[1]?'cm' : m[2]?'str' : m[3]?'num' : KW.has(t)?'kw' : FN.has(t)||/^\s*\(/.test(src.slice(last))?'fn' : 'var';
      out += `<span class="tk-${c}">${esc(t)}</span>`;
    }
    layer.innerHTML = out + esc(src.slice(last)) + '\n';
    layer.scrollTop = ed.scrollTop; layer.scrollLeft = ed.scrollLeft;
  };
  /* يعيد التلوين لما الصفحة تغير الكود بنفسها */
  const proto = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
  Object.defineProperty(ed, 'value', {get(){ return proto.get.call(this); }, set(v){ proto.set.call(this, v); paint(); }});
  ed.addEventListener('input', paint);
  ed.addEventListener('scroll', paint);
  ed.addEventListener('keydown', e => {
    if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
    let add = null;
    if(e.key === 'Tab') add = '    ';
    if(e.key === 'Enter'){
      const line = ed.value.slice(0, ed.selectionStart).split('\n').pop();
      add = '\n' + line.match(/^ */)[0] + (/:\s*$/.test(line) ? '    ' : '');
    }
    if(add === null) return;
    e.preventDefault();
    ed.setRangeText(add, ed.selectionStart, ed.selectionEnd, 'end');
    ed.dispatchEvent(new Event('input'));
  });
  paint();
})();
