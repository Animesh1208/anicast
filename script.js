const $ = s => document.querySelector(s);
const paths = {
 share:'M9 11l7-4M9 13l7 4M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 locate:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 refresh:'M20 10A8 8 0 1 0 19 16M20 4v6h-6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
 prev:'M14 6l-6 6 6 6',next:'M10 6l6 6-6 6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 feels:'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0ZM12 9v9m6-12h3m-3 4h2',
 drop:'M12 2Q5 11 5 15a7 7 0 0 0 14 0q0-4-7-13Z',
 wind:'M2 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML=icon(el.dataset.icon));

function description(c,day=true){
 if(c===0)return day?'Sunny':'Clear';
 if(c===1)return day?'Mostly sunny':'Mostly clear';
 if(c===2)return 'Partly cloudy';
 if(c===3)return 'Overcast';
 if(c<=48)return 'Foggy';
 if(c<=57)return 'Drizzle';
 if(c<=67)return 'Rain';
 if(c<=77||c===85||c===86)return 'Snow';
 return c<=82?'Showers':'Thunderstorms';
}
function weather(c,day=true){
 const light=day?'<circle cx="24" cy="23" r="13" fill="#ffbc34"/><path d="'+paths.sun+'" transform="translate(1 0) scale(1.92)" fill="none" stroke="#ffb52c" stroke-width="1.8" stroke-linecap="round"/>':'<path fill="#8496d0" d="M30 4a19 19 0 1 0 14 28Q16 33 30 4"/>';
 const cloud='<path fill="#adc6d6" d="M10 37a9 9 0 0 1-1-18 14 14 0 0 1 27-1 10 10 0 0 1 1 19Z"/><path fill="#d1e2eb" d="M7 33q-7-9 5-12 9-22 22 0 9 1 10 9Q31 25 7 33"/>';
 const precip=c<51?'':c>=95?'<path fill="#ffb127" d="M23 28h9l-7 8h6L17 48l4-9h-5Z"/>':description(c)==='Snow'?'<g fill="#6198bc"><circle cx="14" cy="42" r="3"/><circle cx="24" cy="45" r="3"/><circle cx="34" cy="42" r="3"/></g>':'<path stroke="#529bce" stroke-width="3" stroke-linecap="round" d="M14 39l-2 5m12-5-2 5m12-5-2 5"/>';
 return `<svg class="weather" viewBox="0 0 48 48" role="img" aria-label="${description(c,day)}"><title>${description(c,day)}</title>${c===0?light:c<3?'<g transform="scale(.76)">'+light+'</g><g transform="translate(6 10) scale(.88)">'+cloud+'</g>':cloud+precip}</svg>`;
}

let place={name:'Jamshedpur, Jharkhand',latitude:22.80278,longitude:86.18545},data,fahrenheit=false,start=0,version=0;
const temp=n=>Math.round(fahrenheit?n*1.8+32:n)+'°';
const local=(t,options)=>new Date(t*1000).toLocaleString('en-US',{timeZone:data.timezone,...options});
function render(){
 if(!data)return;
 const {current:c,daily:d,hourly:h}=data;
 $('#city').textContent=place.name;
 $('#share').disabled=false;
 $('#date').textContent=local(c.time,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
 $('#temp').textContent=temp(c.temperature_2m);
 $('#condition').textContent=description(c.weather_code,c.is_day);
 $('#range').textContent='H '+temp(d.temperature_2m_max[0])+'  ·  L '+temp(d.temperature_2m_min[0]);
 $('#updated').textContent='Updated '+local(c.time,{hour:'numeric',minute:'2-digit',timeZoneName:'short'});
 const count=innerWidth<560?5:innerWidth<980&&innerWidth>790?6:8;
 start=Math.min(start,24-count);
 $('#prev').disabled=start===0;
 $('#next').disabled=start+count>=24;
 const first=h.time.findIndex(t=>t>c.time)-1;
 $('#hours').innerHTML=Array.from({length:count},(_,j)=>{
  const n=start+j,i=first+n;
  return `<div class="hour">${n?local(h.time[i],{hour:'numeric'}):'Now'}${weather(n?h.weather_code[i]:c.weather_code,n?h.is_day[i]:c.is_day)}<b>${temp(n?h.temperature_2m[i]:c.temperature_2m)}</b><small title="Chance of precipitation">${icon('drop')}${h.precipitation_probability[i]??'–'}%</small></div>`;
 }).join('');
 const min=Math.min(...d.temperature_2m_min),span=Math.max(1,Math.max(...d.temperature_2m_max)-min);
 $('#days').innerHTML=d.time.map((t,i)=>{
  const lo=d.temperature_2m_min[i],hi=d.temperature_2m_max[i];
  return `<div class="day"><span>${i?local(t+43200,{weekday:'short'}):'Today'}</span>${weather(d.weather_code[i])}<span class="low">${temp(lo)}</span><div class="track"><div style="margin-left:${100*(lo-min)/span}%;width:${100*(hi-lo)/span}%"></div></div><span>${temp(hi)}</span></div>`;
 }).join('');
 $('#metrics').innerHTML=[['feels','Feels like',temp(c.apparent_temperature)],['drop','Humidity',c.relative_humidity_2m+'%'],['wind','Wind speed',Math.round(c.wind_speed_10m*(fahrenheit?.621371:1))+(fahrenheit?' mph':' km/h')],['sun','Max UV index',d.uv_index_max[0]??'–']].map(([id,label,value])=>`<div class="metric"><i>${icon(id)}</i>${label}<b>${value}</b></div>`).join('');
}
const message=text=>$('#status').textContent=text;
async function get(url){
 const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error();
 return response.json();
}
async function load(target=place,quiet=false){
 const id=++version;
 if(!quiet)message(data?'Updating weather…':'');
 try{
  const params=new URLSearchParams({latitude:target.latitude,longitude:target.longitude,current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',hourly:'temperature_2m,weather_code,is_day,precipitation_probability',daily:'temperature_2m_max,temperature_2m_min,weather_code,uv_index_max',timezone:'auto',timeformat:'unixtime'});
  const result=await get('https://api.open-meteo.com/v1/forecast?'+params);
  if(id!==version)return;
  place=target;data=result;start=0;render();message('');
 }catch{
  if(id!==version)return;
  if(!data)$('#condition').textContent='Weather unavailable';
  message('Couldn’t get live weather. Check your connection and try again.'+(data?' Showing the previous forecast.':''));
 }
}
$('#refresh').onclick=()=>load();
$('#prev').onclick=()=>{start=Math.max(0,start-4);render()};
$('#next').onclick=()=>{start+=4;render()};
document.querySelectorAll('.units button').forEach((button,i,buttons)=>button.onclick=()=>{
 fahrenheit=!!i;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 render();
});
const input=$('input'),results=$('#results');
let timer,searchId=0;
function closeSearch(){clearTimeout(timer);searchId++;results.hidden=true}
function select(location){closeSearch();input.value='';load(location)}
async function search(submit){
 closeSearch();
 const q=input.value.trim(),id=searchId;
 if(q.length<2){if(submit)message('Enter at least two letters.');return}
 try{
  const response=await get('https://geocoding-api.open-meteo.com/v1/search?count=6&name='+encodeURIComponent(q));
  if(id!==searchId)return;
  const cities=response.results||[];
  if(submit&&cities.length)return select(cities[0]);
  results.replaceChildren();
  if(!cities.length)results.textContent='No cities found. Try another name.';
  for(const city of cities){
   const b=document.createElement('button');
   b.type='button';
   b.textContent=[...new Set([city.name,city.admin1,city.country].filter(Boolean))].join(', ');
   b.onclick=()=>select({...city,name:[city.name,city.country_code].filter(Boolean).join(', ')});
   results.append(b);
  }
  results.hidden=false;
 }catch{if(id===searchId)message('City search is unavailable. Please try again.')}
}
input.oninput=()=>{closeSearch();timer=setTimeout(()=>search(false),350)};
$('form').onsubmit=e=>{e.preventDefault();search(true)};
document.addEventListener('click',e=>{if(!e.target.closest('form'))closeSearch()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSearch()});
$('#locate').onclick=()=>{
 if(!navigator.geolocation)return message('Location requires HTTPS or localhost. You can also search by city.');
 const id=++version;
 message('Finding your location…');
 navigator.geolocation.getCurrentPosition(({coords})=>{
  if(id===version)select({name:'My location',latitude:coords.latitude.toFixed(2),longitude:coords.longitude.toFixed(2)});
 },error=>{
  if(id!==version)return;
  message(error.code===1?'Location access was denied. Allow it in browser settings or search by city.':'Couldn’t find your location. Try again or search by city.');
  if(!data){const reason=document.getElementById("status").textContent;load(place,true).then(()=>{if(version===id+1&&data)message(reason)})}
 },{timeout:12000,maximumAge:300000});
};
window.addEventListener('resize',render);
setInterval(()=>load(place,true),900000);
load();




const shareBox = $('#shareBox');
const preview = $('#preview');
const shareStatus = $('#shareStatus');

$('#share').onclick = () => {
 const {current:c, daily:d} = data;
 const unit = fahrenheit ? 'F' : 'C';
 const wind = $('.metric:nth-child(3) b').textContent;
 const cardData = {
  city:place.name, date:$('#date').textContent, updated:$('#updated').textContent,
  code:c.weather_code, daylight:c.is_day, current:temp(c.temperature_2m)+unit, condition:description(c.weather_code,c.is_day),
  feels:temp(c.apparent_temperature)+unit, humidity:c.relative_humidity_2m+'%',
  wind, uv:d.uv_index_max[0]??'–',
  days:d.time.map((t,i)=>({
   day:local(t+43200,{weekday:'short'}), high:temp(d.temperature_2m_max[i]),
   low:temp(d.temperature_2m_min[i]), code:d.weather_code[i]
  }))
 };
 const summary = [
  'AniCast · ' + place.name,
  $('#date').textContent + ' · ' + $('#updated').textContent,
  '',
  temp(c.temperature_2m) + unit + ' · ' + description(c.weather_code,c.is_day),
  'High ' + temp(d.temperature_2m_max[0]) + ' / Low ' + temp(d.temperature_2m_min[0]),
  'Feels like ' + temp(c.apparent_temperature) + unit + ' · Humidity ' + c.relative_humidity_2m + '%',
  'Wind ' + wind + ' · Max UV ' + (d.uv_index_max[0] ?? '–')
 ].join('\n');
 const week = d.time.map((t,i) => {
  const day = local(t+43200,{weekday:'short'});
  return day + '  ' + temp(d.temperature_2m_max[i]) + ' / ' + temp(d.temperature_2m_min[i]) + '  ' + description(d.weather_code[i]);
 }).join('\n');
 const updatePreview = () => {
  shareStatus.textContent = '';
  preview.value = summary + ($('#includeWeek').checked ? '\n\n7-day forecast (high / low)\n' + week : '') + '\n\nWeather data by Open-Meteo';
  preview.scrollTop = 0;
  prepareCard(cardData,$('#includeWeek').checked);
 };
 $('#includeWeek').onchange = updatePreview;
 $('#sendWeather').hidden = !navigator.share;
 updatePreview();
 shareBox.showModal();
};
$('#closeShare').onclick = () => shareBox.close();
$('#copyWeather').onclick = async () => {
 try {
  await navigator.clipboard.writeText(preview.value);
  shareStatus.textContent = 'Weather copied.';
 } catch {
  preview.focus();
  preview.select();
  shareStatus.textContent = 'Use your device’s Copy command to copy the selected text.';
 }
};
$('#sendWeather').onclick = async () => {
 try {
  await navigator.share({title:'AniCast weather',text:preview.value});
  shareBox.close();
 } catch (error) {
  if(error.name !== 'AbortError') shareStatus.textContent = 'Sharing unavailable. Try Copy text.';
 }
};

