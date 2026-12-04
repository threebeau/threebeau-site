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
