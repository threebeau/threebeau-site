// heaps Kitchen: swaps emoji for the custom brand icons wherever they appear on screen.
(function () {
  var MAP = {
    '🖨': 'printer', '🥣': 'bowl', '🧁': 'cupcake',
    '✨': 'sparkle', '\u{1F4F7}': 'camera', '\u{1F5D3}': 'calendar', '\u{1F4C5}': 'calendar', '\u{1F319}': 'moon',
    '\u{1F6D2}': 'cart', '\u{1FAD9}': 'jar', '\u{1F37D}': 'plate', '\u{1F914}': 'bubble', '❄': 'snowflake',
    '♥': 'heart', '❤': 'heart', '\u{1F96B}': 'pantry', '\u{1F4D6}': 'book', '\u{1F35E}': 'loaf', '☀': 'sun',
    '\u{1F501}': 'repeat', '\u{1F4B2}': 'coins', '\u{1F37F}': 'popcorn', '\u{1F368}': 'sundae', '\u{1F366}': 'sundae',
    '\u{1F56F}': 'candles', '\u{1F3D5}': 'tent', '⛺': 'tent', '\u{1F3C8}': 'football', '\u{1F382}': 'cake',
    '⏱': 'clock', '⏰': 'clock', '\u{1F9FE}': 'receipt', '\u{1F517}': 'link', '✏': 'pencil',
    '\u{1F3B2}': 'dice', '⚙': 'gear', '\u{1F372}': 'slowcooker'
  };
  var base = (document.currentScript && document.currentScript.src || '').replace(/icons\.js.*$/, '') + 'icons/';
  var keys = Object.keys(MAP).sort(function (a, b) { return b.length - a.length; });
  var RE = new RegExp('(' + keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')️?', 'gu');
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, TITLE: 1 };
  var st = document.createElement('style');
  st.textContent = 'img.hi{width:1.6em;height:1.6em;vertical-align:-.45em;margin:-.12em 0;display:inline-block;object-fit:contain}';
  document.head.appendChild(st);
  function fix(t) {
    var p = t.parentNode; if (!p || SKIP[p.nodeName] || p.isContentEditable) return;
    var v = t.nodeValue; RE.lastIndex = 0; if (!RE.test(v)) return; RE.lastIndex = 0;
    var f = document.createDocumentFragment(), last = 0, m;
    while ((m = RE.exec(v))) {
      if (m.index > last) f.appendChild(document.createTextNode(v.slice(last, m.index)));
      var img = document.createElement('img'); img.className = 'hi'; img.alt = ''; img.src = base + MAP[m[1]] + '.webp'; img.decoding = 'async';
      f.appendChild(img); last = RE.lastIndex;
    }
    if (last < v.length) f.appendChild(document.createTextNode(v.slice(last)));
    p.replaceChild(f, t);
  }
  function walk(n) {
    if (n.nodeType === 3) return fix(n);
    if (n.nodeType !== 1 || SKIP[n.nodeName]) return;
    var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), a = [], x;
    while ((x = w.nextNode())) a.push(x);
    a.forEach(fix);
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(walk); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
