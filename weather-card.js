const card = $('#card');
let cardFile, revision = 0;

function chooseFormat(image) {
 $('#imagePanel').hidden = !image;
 $('#textPanel').hidden = image;
 $('#imageMode').setAttribute('aria-pressed',String(image));
 $('#textMode').setAttribute('aria-pressed',String(!image));
 shareStatus.textContent = '';
}
$('#imageMode').onclick = () => chooseFormat(true);
$('#textMode').onclick = () => chooseFormat(false);

// Render inline icons so the canvas can be exported even from a local file.
function svgImage(markup) {
 const img = new Image();
 img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  markup.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
 );
 return img.decode().then(()=>img).catch(()=>null);
}
async function prepareCard(info, includeWeek) {
 const id = ++revision;
 cardFile = null;
 $('#saveCard').disabled = true;
 $('#shareCard').hidden = $('#openWhatsApp').hidden = true;
 $('#imageHint').textContent = 'Preparing image…';
 const icons = await Promise.all([svgImage($('.brand svg').outerHTML),
  ...info.days.map(day=>svgImage(weather(day.code))), svgImage(weather(info.code,info.daylight))]);
 if(id !== revision)return;
 drawCard(info,includeWeek,icons);
 card.toBlob(blob=>{
  if(id !== revision)return;
  if(!blob){
   $('#imageHint').textContent = 'Image export unavailable. Use the Text tab to share.';
   return;
  }
  cardFile = new File([blob],'AniCast-weather.png',{type:'image/png'});
  $('#saveCard').disabled = false;
  let supported = false;
  try { supported = navigator.share && navigator.canShare?.({files:[cardFile]}); } catch {}
  $('#shareCard').hidden = !supported;
  $('#openWhatsApp').hidden = !!supported;
  $('#imageHint').textContent = supported
   ? 'Tap Share image, then choose WhatsApp. If it isn’t listed, save the PNG and attach it in WhatsApp.'
   : 'Save the PNG, then attach it as a photo in WhatsApp or WhatsApp Web.';
 },'image/png');
}

function drawCard(info,weekly,icons) {
 card.height = weekly ? 1350 : 1080;
 const ctx = card.getContext('2d');
 const ink = '#173f36', green = '#24644e';
 function write(value,x,y,size,weight=600,color=ink,width=960,align='left'){
  ctx.fillStyle=color;
  ctx.textAlign=align;
  ctx.font=weight+' '+size+'px "Segoe UI",sans-serif';
  ctx.fillText(value,x,y,width);
 }
 const sky=ctx.createLinearGradient(0,500,1080,0);
 sky.addColorStop(0,'#fff1d5');
 sky.addColorStop(.48,'#fff5df');
 sky.addColorStop(1,'#b6e1d4');
 ctx.fillStyle=sky;
 ctx.fillRect(0,0,1080,card.height);
 if(icons[0])ctx.drawImage(icons[0],52,42,98,98);
 write('AniCast',162,111,68,750);
 write('Your Sky, My Forecast.',1020,105,39,'italic',green,500,'right');
 write(info.city,60,244,69,650);
 write(info.date,62,305,39,450);
 write(info.current,52,501,180,600,ink,525);
 write(info.condition,64,575,52,600,ink,550);
 write('High '+info.days[0].high+'   /   Low '+info.days[0].low,64,641,40,500);
 if(icons[8]){
  const currentIcon = icons[8];
  ctx.drawImage(currentIcon,642,334,335,335);
 }
 function hill(color,path){
  ctx.fillStyle=color;
  ctx.fill(new Path2D(path));
 }
 hill('#9abe92','M0 782 Q340 730 610 659 T1080 599 V825 H0Z');
 hill('#629e77','M0 719 Q208 645 545 729 T1080 645 V825 H0Z');
 hill('#347b59','M0 781 Q335 834 725 692 T1080 653 V825 H0Z');
 hill(green,'M0 740 Q233 681 522 759 T1080 695 V830 H0Z');
 for(const [x,y,s] of [[875,718,1],[917,712,.7],[990,700,1.25]]){
  ctx.fillStyle=ink;
  ctx.beginPath();ctx.ellipse(x,y,17*s,75*s,0,0,2*Math.PI);ctx.fill();
 }
 ctx.fillStyle=ink;
 ctx.fillRect(0,784,1080,card.height-784);
 ['Feels like','Humidity','Wind','Max UV'].forEach((label,i)=>{
  const x=150+i*260;
  write(label,x,858,34,450,'#b5ddca',230,'center');
  write([info.feels,info.humidity,info.wind,info.uv][i],x,928,45,600,'white',232,'center');
 });
 if(weekly){
  ctx.fillStyle='#ffffff25';ctx.fillRect(60,975,960,2);
  info.days.forEach((day,i)=>{
   const x=105+i*145;
   write(day.day,x,1043,36,500,'white',130,'center');
   if(icons[i+1])ctx.drawImage(icons[i+1],x-45,1061,90,90);
   write(day.high,x,1200,42,650,'white',130,'center');
   write(day.low,x,1250,36,450,'#b5ddca',130,'center');
  });
 }
 write(info.updated,60,card.height-42,29,400,'#cce5d8',465);
 write('Weather by Open-Meteo',1020,card.height-42,29,400,'#cce5d8',450,'right');
}

$('#saveCard').onclick = () => {
 if(!cardFile)return;
 const link=document.createElement('a');
 link.href=URL.createObjectURL(cardFile);
 link.download=cardFile.name;
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),60000);
};
$('#shareCard').onclick = async () => {
 if(!cardFile)return;
 try {
  await navigator.share({files:[cardFile]});
  shareBox.close();
 } catch(error) {
  if(error.name !== 'AbortError'){
   $('#imageHint').textContent='Save the PNG and attach it as a photo in WhatsApp.';
   $('#openWhatsApp').hidden=false;
  }
 }
};

