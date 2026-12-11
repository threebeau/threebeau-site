// heaps Campfire Crew: swaps emoji for the custom brand icons wherever they appear on screen.
(function () {
  var MAP = {
    '🎨': 'pencil',
    '🔒': 'lock',
    '⚙': 'gear', '🖨': 'printer',
    '🌴': 'beach', '🏖': 'beach', '🏝': 'beach', '🏡': 'house', '🏨': 'hotel', '✈': 'plane', '🛫': 'plane', '🎄': 'tree_xmas', '☃': 'snowflake', '🎢': 'ferris', '🧳': 'suitcase', '🗺': 'pin', '🌞': 'sun', '🎉': 'party', '🎂': 'cake', '🎁': 'gift', '🌊': 'beach', '🏄': 'beach', '⛷': 'snowflake', '🏂': 'snowflake', '🎣': 'fish', '🐟': 'fish', '☕': 'coffee',
    '❤': 'heart', '😂': 'laugh', '🥰': 'love', '😎': 'cool', '🌺': 'hibiscus', '🐢': 'turtle', '🌈': 'rainbow', '🍦': 'icecream', '🐻': 'bear', '🦌': 'deer', '🦉': 'owl', '🌙': 'moon', '⭐': 'star', '🐿': 'squirrel',
    '⛅': 'partsun', '\u{1F321}': 'thermo', '\u{1F4F7}': 'camera', '\u{1F550}': 'clock', '\u{1F69A}': 'truck', '\u{1F6D6}': 'cabin', '☁': 'cloud', '\u{1F32B}': 'fog', '\u{1F326}': 'rainsun', '❄': 'snow', '\u{1F328}': 'snowcloud', '⛈': 'storm', '\u{1F4A7}': 'drop', '\u{1F32E}': 'taco', '\u{1F6CD}': 'bag', '\u{1F4F6}': 'signal', '\u{1F3E0}': 'house', '\u{1F697}': 'car', '\u{1F4B0}': 'money', '\u{1F914}': 'think', '\u{1F3B2}': 'dice',
    '✨': 'sparkle', '⛺': 'tent', '\u{1F3D5}': 'tent', '\u{1F392}': 'backpack', '\u{1F373}': 'pan', '\u{1F525}': 'fire', '\u{1F4CD}': 'pin', '\u{1F4CC}': 'pin',
    '\u{1F332}': 'tree', '\u{1F333}': 'tree', '\u{1F690}': 'van', '\u{1F699}': 'van', '\u{1F3EE}': 'lantern', '\u{1F514}': 'bell', '\u{1F9ED}': 'compass',
    '\u{1F9CA}': 'cooler', '\u{1F97E}': 'boot', '\u{1F327}': 'rain', '☔': 'rain', '☀': 'sun', '\u{1F3A1}': 'wheel', '\u{1F4CB}': 'checklist', '✅': 'checklist',
    '\u{1F376}': 'bottle', '\u{1FAB5}': 'wood', '\u{1F361}': 'smore', '\u{1FA79}': 'firstaid', '\u{1F9F0}': 'firstaid', '⛑': 'lifering', '\u{1F6DF}': 'lifering', '\u{1F4DE}': 'phone', '☎': 'phone', '\u{1F3E5}': 'hospital'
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
