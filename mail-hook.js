/* Shrinks big photos before upload so the Client Hub stays small. Logos (PNG, SVG), PDFs and other files pass through untouched. */
window.tbShrink=window.tbShrink||function(f){
  var photo=/^image\/(jpe?g|webp|heic|heif)$/i.test(f.type||'')||/\.(jpe?g|heic|heif|webp)$/i.test(f.name||'');
  if(!photo||f.size<700000)return Promise.resolve(f);
  return new Promise(function(res){
    var url=URL.createObjectURL(f),img=new Image();
    img.onload=function(){try{var M=2000,s=Math.min(1,M/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
      c.toBlob(function(b){if(!b||b.size>=f.size)return res(f);res(new File([b],(f.name||'photo').replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'}))},'image/jpeg',0.82)}catch(e){res(f)}};
    img.onerror=function(){URL.revokeObjectURL(url);res(f)};img.src=url})};

/* Every site form goes to our own server (saved in the database, emailed to us, and the customer gets their email).
   No hosting company is involved, so forms work on any host. A website order also gets its Client Hub back. */
(function(){
var U='https://uzqcjoblmkstgtkicatk.supabase.co/functions/v1/heaps-mail',HUB='https://uzqcjoblmkstgtkicatk.supabase.co/functions/v1/tb-hub',of=window.fetch,hubKey=null,intakeKey=null;
window.fetch=function(u,o){try{if((u==='/'||u===location.pathname)&&o&&String(o.method).toUpperCase()==='POST'){var body=o.body instanceof FormData?new URLSearchParams(o.body).toString():String(o.body||''),p=new URLSearchParams(body),f=p.get('form-name');if(f){
  if(p.get('bot-field'))return Promise.resolve(new Response('',{status:200}));var d={};p.forEach(function(v,k){if(k!=='form-name')d[k]=v.slice(0,4000)});
  var req=of(U,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({form:f,data:d})}).then(function(r){return r.json().then(function(j){return{ok:r.ok&&j.saved!==false,j:j}})}).catch(function(){return{ok:false,j:{}}});
  if(f==='website-order')hubKey=req.then(function(x){return x.j&&x.j.hub||null});if(f==='heaps-intake')intakeKey=req.then(function(x){return x.j&&x.j.ik||null});
  return req.then(function(x){return new Response('',{status:x.ok?200:500})})}}}catch(e){}return of.apply(this,arguments)};
function call(b){return of(HUB,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'error');return j})})}
// Upload the files chosen in the order form into the new Client Hub, one at a time.
window.tbSendFiles=function(list){var files=(list||[]).map(function(x){return x&&x.f}).filter(function(f){return f instanceof Blob});
  if(!files.length)return;setTimeout(function(){if(!hubKey)return;hubKey.then(function(k){if(!k)return;
    return files.reduce(function(pr,f){return pr.then(function(){return window.tbShrink(f).then(function(x){f=x;if(f.size>52428800)return;return call({k:k,op:'upload',name:f.name,size:f.size,mime:f.type}).then(function(u){return of(u.url,{method:'PUT',headers:{'Content-Type':f.type||'application/octet-stream'},body:f}).then(function(r){if(r.ok)return call({k:k,op:'uploaded',path:u.path,name:f.name,size:f.size,mime:f.type})})})}).catch(function(){})})},Promise.resolve())})},50)};
// heaps intake: send recipe photos after the form. They're only kept until we've written the recipes.
window.tbSendIntakePhotos=function(files,onDone){files=(files||[]).filter(function(f){return f instanceof Blob});
  if(!files.length||!intakeKey){onDone&&onDone(0);return}var n=0;
  intakeKey.then(function(ik){if(!ik){onDone&&onDone(0);return}
    return files.reduce(function(pr,f){return pr.then(function(){return window.tbShrink(f).then(function(x){f=x;return call({ik:ik,op:'intake_upload',name:f.name||'photo.jpg',size:f.size,mime:f.type||'image/jpeg'}).then(function(u){return of(u.url,{method:'PUT',headers:{'Content-Type':f.type||'image/jpeg'},body:f}).then(function(r){if(r.ok)return call({ik:ik,op:'intake_uploaded',path:u.path}).then(function(){n++})})})}).catch(function(){})})},Promise.resolve()).then(function(){onDone&&onDone(n)})})};
})();
