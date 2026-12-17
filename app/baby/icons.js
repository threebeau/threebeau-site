// heaps Baby: swaps emoji for the custom brand icons wherever they appear on screen.
(function () {
  var MAP = {
    '\u{1F96A}': 'sandwich', '\u{1F36A}': 'cookie', '\u{1F96F}': 'bagel', '\u{1F9C7}': 'waffle', '\u{1F32E}': 'taco', '\u{1F371}': 'bento', '\u{1F957}': 'salad', '\u{1F355}': 'pizza', '\u{1F95F}': 'dumpling', '\u{1F95A}': 'egg', '\u{1F347}': 'grapes', '\u{1FADB}': 'peas', '\u{1FAD8}': 'beans', '\u{1F37F}': 'popcorn', '\u{1F36B}': 'chocolate', '\u{1F36C}': 'candy', '\u{1F36E}': 'pudding', '\u{1F358}': 'ricecake', '\u{1F4AC}': 'chat', '\u{1F5A8}': 'printer',
    '\u{1F34F}': 'apple', '\u{1F368}': 'icecream', '\u2615': 'cup', '\u{1F35A}': 'bowl', '\u{1F35C}': 'pasta', '\u{1F959}': 'burrito', '\u{1FAD3}': 'bread', '\u{1F330}': 'peanut',
    '\u{1FAE7}': 'bubbles', '\u{1F590}': 'hand', '\u{1F9D8}': 'mat', '\u{1F45F}': 'sneaker', '\u{1F4DD}': 'notepad', '\u{1FAD9}': 'jar',
    '\u{1F349}': 'watermelon', '\u{1F35E}': 'bread', '\u{1F351}': 'peach', '\u{1F965}': 'coconut', '\u{1F373}': 'skillet', '\u{1F952}': 'zucchini', '\u{1F346}': 'eggplant', '\u{1F96D}': 'mango', '\u{1F966}': 'cauliflower', '\u{1FAD0}': 'blueberry', '\u{1F34D}': 'pineapple', '\u{1F96C}': 'lettuce', '\u{1F352}': 'cherry', '\u{1F95B}': 'milk', '\u{1F950}': 'croissant', '\u{1F383}': 'pumpkin',
    '\u{1F34E}': 'apple', '\u{1F951}': 'avocado', '\u{1F350}': 'pear', '\u{1F360}': 'sweetpotato', '\u{1F34C}': 'banana', '\u{1F955}': 'carrot', '\u{1F33D}': 'corn', '\u{1F967}': 'pie', '\u{1F357}': 'chicken',
    '⭐': 'star', '⚙': 'gear', '\u{1F60A}': 'f1', '\u{1F642}': 'f2', '\u{1F610}': 'f3', '\u{1F623}': 'f4', '\u{1F922}': 'f5',
    '\u{1F353}': 'strawberry', '\u{1F9F6}': 'yarn', '\u{1F3D5}': 'camp', '⚽': 'soccer', '\u{1F332}': 'pine', '\u{1F9C1}': 'cupcake', '\u{1F3B8}': 'guitar', '\u{1F6CB}': 'couch', '\u{1F52C}': 'microscope', '\u{1F3AC}': 'clapper', '☀': 'sun', '\u{1FADA}': 'ginger', '\u{1F968}': 'pretzel', '\u{1F9C0}': 'cheese', '\u{1F9CA}': 'ice', '\u{1F964}': 'cup', '\u{1F366}': 'icecream', '\u{1FA9F}': 'window', '\u{1F443}': 'nose', '\u{1F6CC}': 'bed', '\u{1F422}': 'turtle', '\u{1F9FA}': 'basket', '\u{1FA91}': 'chair', '\u{1F372}': 'pot', '\u{1F41F}': 'fish', '\u{1F95C}': 'peanut', '\u{1F35D}': 'pasta', '\u{1F336}': 'pepper', '\u{1F32F}': 'burrito', '\u{1F389}': 'party', '\u{1F4CC}': 'pushpin', '\u{1F9EA}': 'testtube', '\u{1F4CB}': 'clipboard', '\u{1F9FE}': 'receipt', '\u{1F4C4}': 'page', '\u{1F393}': 'gradcap', '\u{1F3E5}': 'hospital', '✏': 'pencil',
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
