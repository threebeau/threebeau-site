// heaps: shared emoji -> drawn icon map for every app (runs after each app's own icons.js).
(function () {
  var MAP = {
    '⚙': 'gear',
    '☄': 'star',
    '♡': 'heart',
    '❤': 'heart',
    '💛': 'gift',
    '💚': 'heart',
    '💙': 'heart',
    '😍': 'love',
    '💌': 'love',
    '❓': 'think',
    '🤔': 'think',
    '⭐': 'star',
    '🌟': 'star',
    '★': 'star',
    '☆': 'star',
    '🌈': 'rainbow',
    '🌎': 'compass',
    '🌍': 'compass',
    '🌹': 'flower',
    '🌼': 'flower',
    '🌸': 'flower',
    '🌿': 'pine',
    '🌲': 'pine',
    '🏆': 'rosette',
    '👀': 'eyes',
    '🔎': 'search',
    '🔍': 'search',
    '🔥': 'fire',
    '🙂': 'laugh',
    '😂': 'laugh',
    '🙏': 'hand',
    '🧮': 'clipboard',
    '🧺': 'basket',
    '🫙': 'jar',
    '⚠': 'bell',
    '🔔': 'bell',
    '🏧': 'money',
    '💳': 'money',
    '💵': 'money',
    '📖': 'book',
    '📝': 'notepad',
    '📋': 'clipboard',
    '🌾': 'bread',
    '🎨': 'scissors',
    '🩺': 'stetho',
    '🛡': 'umbrella',
    '🛍': 'bag',
    '🛒': 'cart',
    '🎁': 'gift',
    '🔒': 'lock',
    '📄': 'page',
    '🪙': 'coins',
    '🐾': 'feet'
  };
  var base = (document.currentScript && document.currentScript.src || '').replace(/hicons\.js.*$/, '') + '../../shared/icons/';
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
