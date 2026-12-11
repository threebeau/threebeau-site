// heaps Trips: swaps emoji for the custom brand icons wherever they appear on screen.
(function () {
  var MAP = {
    '🎨': 'pencil',
    '✂': 'scissors', '❌': 'xmark', '👂': 'ear', '📮': 'mailbox', '🔍': 'search', '🔒': 'lock', '🔠': 'abc', '🥚': 'egg', '👀': 'eyes',
    '⚙': 'gear', '✎': 'pencil', '🍎': 'apple', '🎲': 'dice', '💡': 'bulb', '📝': 'notepad', '🥤': 'cup', '🥨': 'pretzel', '🧁': 'cupcake',
    '🌲': 'pine', '🏝': 'beach', '⛺': 'tent', '🏕': 'tent', '🏡': 'house', '🛫': 'plane', '🚐': 'van', '🎄': 'tree_xmas', '☃': 'snowflake', '🎢': 'ferris', '🗺': 'pin', '🌞': 'sun', '🎂': 'cake', '🎁': 'gift', '🔥': 'fire', '🛖': 'cabin', '🌊': 'beach', '🏄': 'beach', '⛷': 'snowflake', '🏂': 'snowflake', '🎣': 'fish', '🐟': 'fish',
    '❤': 'heart', '😂': 'laugh', '🥰': 'love', '😎': 'cool', '🌺': 'hibiscus', '🐢': 'turtle', '🌈': 'rainbow', '🍦': 'icecream', '🌬': 'wind',
    '\u{1F32E}': 'taco', '\u{1F3A1}': 'ferris', '\u{1F321}': 'thermo', '\u{1F389}': 'party', '☀': 'sun', '☁': 'cloud', '\u{1F32B}': 'fog', '❄': 'snow', '\u{1F328}': 'snowcloud', '⛈': 'storm', '\u{1F4A7}': 'drop', '\u{1F333}': 'tree', '\u{1F5A8}': 'printer', '⭐': 'star',
    '✨': 'sparkle', '✈': 'plane', '\u{1F5D3}': 'calendar', '\u{1F4C5}': 'calendar', '\u{1F9F3}': 'suitcase', '✅': 'checklist', '\u{1F4CB}': 'checklist',
    '\u{1F4CD}': 'pin', '\u{1F4CC}': 'pin', '\u{1F697}': 'car', '\u{1F699}': 'car', '\u{1F39F}': 'ticket', '\u{1F3AB}': 'ticket', '\u{1F3E8}': 'hotel',
    '\u{1F3D6}': 'beach', '\u{1F334}': 'beach', '\u{1F37D}': 'plate', '☕': 'coffee', '\u{1F6CD}': 'bag', '\u{1F6D2}': 'bag', '\u{1F97E}': 'boot',
    '☔': 'rain', '\u{1F327}': 'rain', '⛅': 'partsun', '\u{1F326}': 'partsun', '\u{1F4F7}': 'camera', '\u{1F4F8}': 'camera', '\u{1F3E0}': 'house',
    '⏰': 'alarm', '⏱': 'alarm', '\u{1FAAA}': 'passport', '\u{1F6C2}': 'passport'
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
