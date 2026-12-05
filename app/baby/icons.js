// heaps Baby: swaps emoji for the custom brand icons wherever they appear on screen.
(function () {
  var MAP = {
    '✨': 'sparkle', '\u{1F33C}': 'flower', '\u{1F4F8}': 'camera', '\u{1F4F7}': 'camera', '\u{1F4C5}': 'calendar', '\u{1F5D3}': 'calendar', '\u{1F34B}': 'lemon',
    '\u{1FA7A}': 'stetho', '\u{1F6D2}': 'cart', '\u{1F49B}': 'heart', '♥': 'heart', '❤': 'heart', '\u{1F963}': 'bowl', '\u{1F37C}': 'bottle', '\u{1F9F7}': 'diaper',
    '\u{1F319}': 'moon', '⏱': 'stopwatch', '⏰': 'stopwatch', '\u{1F463}': 'feet', '\u{1F45C}': 'bag', '\u{1F381}': 'gift', '\u{1F3C5}': 'rosette',
    '\u{1FA87}': 'rattle', '\u{1F476}': 'onesie', '\u{1F3E0}': 'house'
  };
  var base = (document.currentScript && document.currentScript.src || '').replace(/icons\.js.*$/, '') + 'icons/';
  var keys = Object.keys(MAP).sort(function (a, b) { return b.length - a.length; });
  var RE = new RegExp('(' + keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')️?', 'gu');
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, TITLE: 1 };
  var st = document.createElement('style');
  st.textContent = 'img.hi{width:1.25em;height:1.25em;vertical-align:-.28em;display:inline-block;object-fit:contain}';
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
