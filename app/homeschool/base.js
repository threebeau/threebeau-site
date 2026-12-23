/* heaps Homeschool: icons, helpers and the demo family (?demo=1). Made up, never saved. */
const IC={
printer:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
basket:'<path d="M4 10h16l-1.5 9a2 2 0 0 1-2 1.7H7.5a2 2 0 0 1-2-1.7z"/><path d="M8 10l3-6M16 10l-3-6"/>',
music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
math:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 8h4M9 6v4M14 8h4M7.5 14.5l3 3M10.5 14.5l-3 3M14 15h4M14 17.5h4"/>',
spell:'<path d="M3.5 18l4.5-12 4.5 12M5.3 14h5.4"/><path d="M15 11.5c.6-1 1.5-1.5 2.6-1.5 1.5 0 2.4 1 2.4 2.5V18M20 14.5c-2.6 0-5 .5-5 2.1 0 1.2 1.1 1.7 2.3 1.5 1.5-.2 2.7-1.3 2.7-2.8"/>',
ela:'<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/>',
gym:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
sew:'<path d="M19 5L8 16"/><path d="M17 3.5l3.5 3.5"/><path d="M8 16c-2 1.6-4.5 1.3-4.5-.6S6.4 12.8 8.6 14s3.4 4.5 6.9 4.5"/>',
type:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7.5 14h9"/>',
states:'<path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5z"/><path d="M9 4v13M15 6.5v13"/>',
lunch:'<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7.5c0-1 1-1.5 1-2.5M12 7.5c0-1 1-1.5 1-2.5M16 7.5c0-1 1-1.5 1-2.5"/>',
dogwalk:'<circle cx="6.5" cy="9.5" r="1.8"/><circle cx="10.5" cy="5.8" r="1.8"/><circle cx="15.2" cy="6" r="1.8"/><circle cx="18.6" cy="10" r="1.8"/><path d="M8 17.2c0-3 2.4-5.7 4.6-5.7s4.4 2.6 4.4 5c0 1.8-1.6 2.6-3.4 2.2-1.5-.3-2.2.2-3.6.5-1.2.2-2-.6-2-2z"/>',
theme:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
out:'<path d="M12 3l6 8h-3l4 6H5l4-6H6z"/><path d="M12 17v4"/>',
'k-read':'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
'k-write':'<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>',
'k-math':'<rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/><rect x="8" y="3" width="8" height="8" rx="1.5"/>',
'k-music':'<ellipse cx="12" cy="8.5" rx="8" ry="3"/><path d="M4 8.5v7.5c0 1.7 3.6 3 8 3s8-1.3 8-3V8.5M8.5 3l3 5M15.5 3l-3 5"/>',
'k-theme':'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
't-idea':'<circle cx="7" cy="7" r="3.5"/><rect x="13" y="3.5" width="7" height="7" rx="1.5"/><path d="M3.5 20l3.5-6 3.5 6z"/><path d="M14 14h6v6h-6z"/>',
star:'<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.8z"/>',
trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
bus:'<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M8 20v-3M16 20v-3"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/>',
palm:'<path d="M12 21v-9M12 12c-3-3-7-2-8 0M12 12c3-3 7-2 8 0M12 12c-1-4 1-7 4-8M12 12c1-4-1-7-4-8"/>',
snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
medal:'<circle cx="12" cy="15" r="5"/><path d="M8.5 3l3.5 7 3.5-7"/>',
cake:'<path d="M4 21V13a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M2.5 21h19M4 15.5c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M12 11V7"/><path d="M12 4.5c-.8.8-.8 1.7 0 2.5.8-.8.8-1.7 0-2.5z"/>'
};
IC['t-move']='<circle cx="14" cy="4.5" r="2"/><path d="M9 21l2.5-5.5 3 2.5v4.5M6.5 11l4-3 3.5 1.5 3 3.5M10.5 8l-1 6"/>';
IC['t-help']='<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>';
IC['t-sense']='<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.3-2.5L4 13a1.5 1.5 0 0 1 2.6-1.5L8 13"/>';
IC['calendar']='<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>';
IC['book']='<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>';
IC.book='<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>';
IC.science='<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>';
IC.hist='<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/>';
IC.lego='<rect x="3" y="9" width="18" height="11" rx="2"/><rect x="6" y="5" width="4" height="4" rx="1"/><rect x="14" y="5" width="4" height="4" rx="1"/>';
IC.sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
IC.cal='<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>';
IC.grow='<path d="M12 20v-8M12 12c0-4 3-7 8-7 0 4-3 7-8 7zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>';
IC.users='<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>';
IC.photo='<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>';
IC.key='<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>';


const icon=(k,c)=>`<svg class="${c||'ico'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||IC.star}</svg>`;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m){HUI.toast(m)}
const THEMES=[['Horses, Bison and the First Americans',9,'#a0522d'],['Pyramids and the Nile',3,'#d1a21a'],['Sea Traders and Secret Alphabets',4,'#7a3fb5'],['Rivers and the First Cities',2,'#2f8f6b'],['Greeks: Temples and Stars',6,'#2a6fd6'],['Roman Roads and Arches',7,'#c0392b'],['Silk, Paper and Rice',5,'#3d8f3a'],['Domes and Starlight',8,'#1d8a99'],['Fossils and First People',1,'#c9832b'],['Samurai, Inventions and the Silk Road',10,'#d6457a']];
const DAY={
 planner:{ava:[['math','9:00','Math · Saxon 5/4, Lesson 42','Pages 211 to 214. Do the practice set, then the odds.','Your book'],['ela','9:45','Reading · Charlotte\'s Web, chapter 6','Read aloud to Mom, then one sentence about Wilbur.','Your book'],['spell','10:30','Spelling · All About Spelling 3, Step 12','Tiles first, then 10 words on the whiteboard.','Your book'],['hist','1:00','History · Story of the World 1, chapter 8','Pages 61 to 66, then the map activity from the activity book.','Your book'],['science','1:45','Science · Weather unit, day 3','Your notes: make the rain gauge from a jar.','Your plan'],['music','2:30','Piano · 15 minutes','Scales, then the new song.','Every day']],
  leo:[['k-read','9:00','Phonics · Explode the Code 1','Pages 40 and 41.','Your book'],['k-math','9:30','Math · Math-U-See Primer, lesson 9','Blocks first, then the worksheet.','Your book'],['book','11:00','Read-aloud with Ava','The book of the week.','Your plan'],['lego','1:30','Lego challenge','Build a bridge that holds a toy car.','Your plan']]},
 lvl:{ava:[['basket','9:00','Morning basket','Poem, horse breed of the day, and today\'s art print.','Built for Ava'],['math','9:30','Math · Saxon 5/4, Lesson 42','Pages 211 to 214. Your book, kept in the plan.','Your book'],['ela','10:30','Writing · A rider\'s field journal','Write a journal entry as a Plains rider in 1750. Use 3 sensory words.','Built for Ava'],['spell','11:15','Spelling · prairie, bison, travois, migrate, herd','Theme words, plus this week\'s rule.','Built for Ava'],['theme','1:00','Theme · Build a travois and test it','Tie two sticks and a cloth, load it with blocks and measure how far it drags.','Built for Ava',['The Girl Who Loved Wild Horses','Read before the build. Look at how the horses carry things.']],['science','2:00','Science · Why horses changed the Plains','A cause-and-effect chart, then a map of where horses spread.','Built for Ava']],
  leo:[['k-read','9:00','Phonics · Explode the Code 1','Pages 40 and 41. Your book, kept in the plan.','Your book'],['k-math','9:30','Math · Count by 5s with horseshoes','Paper horseshoes on the floor: hop and count by 5s to 50.','Built for Leo'],['k-theme','1:00','Theme · Draw a horse with shapes','Circle body, rectangle legs, triangle ears. Then count the legs on 3 horses.','Built for Leo',['Horse (a picture book from the library list)','Point to the mane, hooves and tail.']],['lego','1:30','Lego challenge · Build a corral','Can it hold 4 Lego horses?','Built for Leo']]}};

window.HSDemo = function (H) {
  const P = (n, r) => H.put(n, r), iso = HUI.iso, T = HUI.today(), add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; }, mon = add(T, -((T.getDay() + 6) % 7)), D5 = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  H.setting('fam.info', { name: 'The Parker School' });
  [['a', 'Ava', 9], ['b', 'Leo', 6], ['c', 'June', 14]].forEach(([i, n, a]) => P('fam.people', { id: 'p' + i, name: n, bday: (T.getFullYear() - a) + '-02-10' }));
  H.setting('h.setup', { state: 'WA', needDays: 180, needHours: 1000, days: D5 });
  const weeks = Array.from({ length: 36 }, (_, i) => iso(add(mon, (i - 14) * 7)));
  P('h.plan', { id: 'meta', weeks, days: D5, kids: [{ id: 'ava', pid: 'pa', name: 'Ava', c: '#8FB3E8', grade: 4 }, { id: 'leo', pid: 'pb', name: 'Leo', c: '#EE7458', grade: 1 }, { id: 'june', pid: 'pc', name: 'June', c: '#7BC6A4', grade: 9 }] });
  THEMES.forEach((t, i) => P('h.plan', { id: 't' + t[1], num: t[1], name: t[0], big: ['What do people need to build a life in a new place?', 'How do ideas travel?', 'What makes something last?'][i % 3], final: ['Museum night at home', 'Build it and test it', 'Teach the family'][i % 3], trip: [['Local history museum', 'Ask about hands-on days'], ['Science center', 'Go on a weekday morning'], ['Horse ranch', 'Call ahead']][i % 3], sessions: [{ w: 1, d: 'Tue', title: 'Meet the theme', make: 'Map', supplies: 'Colored pencils', reading: 'Library picture book' }, { w: 2, d: 'Wed', title: 'Build and test', make: 'Model', supplies: '2 long sticks, a dish towel' }, { w: 3, d: 'Thu', title: 'Final project', make: 'Display' }] }));
  const order = [1, 2, 3, 9, 4, 5, 6, 7, 8, 10], item = r => ({ k: r[0], t: r[1], l: r[2], d: r[3] });
  weeks.forEach((_, i) => { const th = order[Math.min(9, Math.floor(i / 3.6))], days = {}; D5.forEach((d, j) => { days[d] = { k: { ava: DAY.lvl.ava.filter((x, z) => j < 4 || z < 4).filter(x => x[0] !== 'math').map(item), leo: DAY.lvl.leo.filter((x, z) => (z + j) % 4).map(item) } }; }); P('h.plan', { id: 'w' + (i + 1), info: { theme: th, tw: i % 4 + 1, joke: { [D5[i % 5]]: ['Why did the pony need a drink?', 'It was a little hoarse.'] } }, days }); });
  [['ava', 'Math', 'math', 'Saxon 5/4', 'Lesson', 1, 120, '09:00', 40], ['leo', 'Phonics', 'ela', 'Explode the Code 1', 'Page', 1, 180, '09:00', 20, 2], ['june', 'Algebra 1', 'math', 'Saxon Algebra 1', 'Lesson', 1, 120, '09:00', 60, 1, '1.0'], ['june', 'Biology with lab', 'science', 'Miller & Levine', 'Page', 1, 760, '10:15', 60, 5, '1.0'], ['june', 'English 9', 'ela', 'To Kill a Mockingbird', 'Chapter', 1, 31, '11:30', 45, 1, '1.0'], ['june', 'World history', 'hist', '', 'Chapter', 1, 40, '13:00', 45, 1, '1.0']].forEach((x, i) => P('h.subj', { id: 'sb' + i, who: x[0], name: x[1], ic: x[2], book: x[3], unit: x[4], from: x[5], to: x[6], time: x[7], min: x[8], per: x[9] || 1, credit: x[10] || '', days: i === 4 ? ['Mon', 'Wed'] : D5, sort: i }));
  const c = {}; for (let n = 1; n <= 15; n++) D5.forEach((d, j) => { if (n === 15 && add(mon, j) >= T) return; if ((n * 5 + j) % 17 === 3) return; H.list('h.subj').forEach(x => { if (!x.days.includes(d)) return; c[x.id] = c[x.id] || 0; const u = x.from + c[x.id] * x.per; if (u > x.to) return; c[x.id]++; P('h.done', { id: n + d + '_' + x.who + '_s-' + x.id, v: true, u, m: x.min }); }); ['ava', 'leo'].forEach(w => H.get('h.plan', 'w' + n).days[d].k[w].forEach(it => P('h.done', { id: n + d + '_' + w + '_' + it.k, v: true }))); });
  [['leo', 'Why do horses sleep standing up?', 'They can lock their knees! They still lie down for deep sleep.'], ['ava', 'How did people make paint before stores?'], ['leo', 'Where does the wind come from?'], ['ava', 'Do fish get thirsty?']].forEach(q => P('h.wonder', { who: q[0], q: q[1], ans: q[2] || '' }));
  P('h.life', { date: iso(add(T, -3)), what: 'Doubled a bread recipe', subj: 'Math', min: 45, who: ['ava', 'leo'] });
  [['s', 'Air-dry clay'], ['s', '2 long sticks and a dish towel'], ['b', 'The Girl Who Loved Wild Horses'], ['p', 'Trade route map']].forEach(x => P('h.sup', { k: x[0], t: x[1] }));
  [['Travois build', 'Project', 'ava'], ['Bison painting', 'Art', 'ava'], ['Cell model lab', 'Lab report', 'june'], ['Letter book', 'Writing', 'leo']].forEach((x, i) => P('h.port', { title: x[0], kind: x[1], who: x[2], theme: 1, date: iso(add(T, -i * 6 - 2)), photos: [] }));
};
