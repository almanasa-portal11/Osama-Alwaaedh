const $=s=>document.querySelector(s),a=$('#a'),full=$('#full'),B=document.body;
const CATS={quran:'قرآن',poems:'قصائد',anasheed:'أناشيد'},SP=[1,1.25,1.5,.75];
const ls={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let tracks=[],tab='all',q='',queue=[],i=-1,favs=ls.get('fav',[]),shuf=false,rep=0,sp=1,sl=0,timer,an,data,ctx,rs=0,saved=0;
const cur=()=>queue[i];
const mk=(tag,txt,fn)=>{const e=document.createElement(tag);e.textContent=txt;e.onclick=fn;return e};
const view=()=>tracks.filter(t=>(tab==='all'||(tab==='fav'?favs.includes(t.src):t.cat===tab))&&(!q||(t.title+' '+(t.note||'')).includes(q)));

/* المقدمة */
let seen=false;try{seen=sessionStorage.getItem('s')}catch(e){}
if(seen||matchMedia('(prefers-reduced-motion:reduce)').matches)$('#intro').classList.add('gone');
else{try{sessionStorage.setItem('s',1)}catch(e){}setTimeout(()=>$('#intro').classList.add('gone'),1900)}

/* القائمة والتبويبات: القسم الفارغ لا يظهر أبداً */
fetch('tracks.json').then(r=>r.json()).then(d=>{tracks=d.filter(t=>t.src);B.dataset.cat=(tracks[0]||{}).cat||'poems';tabsInit();show();restore()});
function tabsInit(){
  if(tab==='fav'&&!favs.length)tab='all';
  const cs=[...new Set(tracks.map(t=>t.cat))].filter(c=>CATS[c]),T=[['all','الكل'],...cs.map(c=>[c,CATS[c]])];
  if(favs.length)T.push(['fav','المفضلة']);
  const n=$('#tabs');n.innerHTML='';
  T.forEach(([k,v])=>{const b=mk('button',v,()=>{tab=k;if(CATS[k])B.dataset.cat=k;tabsInit();show()});b.setAttribute('aria-selected',k===tab);n.append(b)})}
function show(){
  const ul=$('#list');ul.innerHTML='';
  view().forEach((t,n)=>{
    const li=document.createElement('li');li.style.setProperty('--d',Math.min(n,12)*45+'ms');
    li.innerHTML='<button class="it"><span class="eq"><s></s><s></s><s></s></span><span class="tx"><b></b><small></small></span></button><button class="hb" aria-label="المفضلة"></button>';
    li.querySelector('b').textContent=t.title;li.querySelector('small').textContent=t.note||CATS[t.cat]||'';
    const h=li.querySelector('.hb');h.textContent=favs.includes(t.src)?'♥':'♡';h.onclick=()=>fav(t);
    li.querySelector('.it').onclick=()=>{play(t,view());open(true)};
    if(cur()===t)li.classList.add('cur');ul.append(li)})}
$('#q').oninput=e=>{q=e.target.value.trim();show()};

/* التشغيل */
function audio(){if(an)return;try{ctx=new(window.AudioContext||webkitAudioContext)();const s=ctx.createMediaElementSource(a);an=ctx.createAnalyser();an.fftSize=256;s.connect(an);an.connect(ctx.destination);data=new Uint8Array(an.frequencyBinCount)}catch(e){an=null}}
function ui(){
  const t=cur();if(!t)return;
  $('#title').textContent=t.title;$('#sub').textContent=t.note||'بصوت أسامة الواعظ';$('#cat').textContent=CATS[t.cat]||'';$('#lyric').textContent='';
  $('#mt').textContent=t.title;$('#ms').textContent=t.note||CATS[t.cat]||'';$('#mini').classList.add('show');
  const f=favs.includes(t.src);$('#fv').textContent=f?'♥ في المفضلة':'♡ أضف للمفضلة';$('#fv').setAttribute('aria-pressed',f);
  if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:'أسامة الواعظ'});
  show()}
function load(t,list,at){if(list)queue=list.slice();i=queue.indexOf(t);if(CATS[t.cat])B.dataset.cat=t.cat;rs=at||0;a.src=t.src;a.playbackRate=sp;ui()}
function play(t,list){load(t,list);audio();ctx&&ctx.resume();a.play().catch(()=>{})}
function pp(){if(i<0)return;if(a.paused){audio();ctx&&ctx.resume();a.play().catch(()=>{})}else a.pause()}
function next(auto){
  if(!queue.length)return;
  if(auto&&rep===2){a.currentTime=0;a.play();return}
  let n=shuf?Math.floor(Math.random()*queue.length):i+1;
  if(n>=queue.length){if(rep===1||!auto)n=0;else return}
  play(queue[n])}
function prev(){if(!queue.length)return;if(a.currentTime>3){a.currentTime=0;return}play(queue[(i-1+queue.length)%queue.length])}
function restore(){const l=ls.get('last',null),t=l&&tracks.find(x=>x.src===l.src);if(t)load(t,tracks,l.t)}
function fav(t){t=t||cur();if(!t)return;const n=favs.indexOf(t.src);n<0?favs.push(t.src):favs.splice(n,1);ls.set('fav',favs);tabsInit();ui()}

$('#pp').onclick=$('#mp').onclick=pp;$('#nx').onclick=()=>next();$('#pv').onclick=prev;$('#fv').onclick=()=>fav();
$('#sh').onclick=e=>{shuf=!shuf;e.currentTarget.setAttribute('aria-pressed',shuf)};
$('#rp').onclick=e=>{rep=(rep+1)%3;e.currentTarget.textContent=['تكرار','تكرار الكل','تكرار واحد'][rep];e.currentTarget.setAttribute('aria-pressed',rep>0)};
$('#sd').onclick=e=>{sp=SP[(SP.indexOf(sp)+1)%4];a.playbackRate=sp;e.currentTarget.textContent=sp+'×'};
$('#sl').onclick=e=>{sl=(sl+1)%4;clearTimeout(timer);e.currentTarget.textContent=['مؤقت','١٥ د','٣٠ د','٦٠ د'][sl];
  if(sl)timer=setTimeout(()=>{a.pause();sl=0;$('#sl').textContent='مؤقت'},[0,15,30,60][sl]*6e4)};
$('#shr').onclick=e=>{const b=e.currentTarget,t=cur();
  if(navigator.share)navigator.share({title:t?t.title:'الواعظ',text:'بصوت أسامة الواعظ',url:location.href}).catch(()=>{});
  else if(navigator.clipboard){navigator.clipboard.writeText(location.href);b.textContent='تم نسخ الرابط';setTimeout(()=>b.textContent='مشاركة',1800)}};

const open=v=>{full.classList.toggle('open',v);full.setAttribute('aria-hidden',!v)};
$('#open').onclick=()=>open(true);$('#close').onclick=()=>open(false);
let ty=0;full.ontouchstart=e=>{ty=e.touches[0].clientY};
full.ontouchend=e=>{if(e.changedTouches[0].clientY-ty>110&&full.scrollTop<=0)open(false)};
addEventListener('keydown',e=>{
  if(e.key==='Escape')open(false);
  if(e.code==='Space'&&!/INPUT|BUTTON/.test(document.activeElement.tagName)&&i>=0){e.preventDefault();pp()}});

a.onplay=()=>B.classList.add('on');a.onpause=()=>B.classList.remove('on');
a.onended=()=>next(true);a.onerror=()=>{$('#sub').textContent='تعذر تشغيل الملف'};
const f=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
a.onloadedmetadata=()=>{$('#dur').textContent=f(a.duration);if(rs){a.currentTime=rs;rs=0}};
a.ontimeupdate=()=>{
  const p=a.duration?a.currentTime/a.duration:0,t=cur();
  $('#cur').textContent=f(a.currentTime);$('#seek').value=p*1000;$('#mb').style.width=p*100+'%';
  if(t&&t.lyrics){let l='';for(const x of t.lyrics)if(a.currentTime>=x.t)l=x.l;if($('#lyric').textContent!==l)$('#lyric').textContent=l}
  if(t&&Date.now()-saved>4000){saved=Date.now();ls.set('last',{src:t.src,t:a.currentTime})}};
$('#seek').oninput=e=>{if(a.duration)a.currentTime=e.target.value/1000*a.duration};
if('mediaSession'in navigator)[['play',pp],['pause',pp],['nexttrack',()=>next()],['previoustrack',prev]].forEach(([k,h])=>{try{navigator.mediaSession.setActionHandler(k,h)}catch(e){}});

/* الحلقة: أعمدة تتحرك مع الصوت، هالة تنبض مع الجهير، وجسيمات تنجرف للخارج */
const cv=$('#ring'),x=cv.getContext('2d'),N=96,W=720,C=W/2,R=W*.27,v=new Float32Array(N),
P=Array.from({length:44},()=>({a:Math.random()*6.283,r:Math.random(),s:.3+Math.random()*.7}));
let lvl=0,bass=0;
function draw(t){
  requestAnimationFrame(draw);
  const live=an&&!a.paused;if(live)an.getByteFrequencyData(data);
  let s=0,b=0;
  for(let k=0;k<N;k++){const m=k<N/2?k:N-k;v[k]=live?data[Math.floor(m/(N/2)*data.length*.6)]/255:.05+.04*Math.sin(t/900+m*.4);s+=v[k]}
  if(live)for(let k=0;k<6;k++)b+=data[k]/255;
  lvl+=(s/N-lvl)*.15;bass+=(b/6-bass)*.25;
  B.style.setProperty('--lvl',lvl.toFixed(3));
  if(!full.classList.contains('open'))return;
  const cs=getComputedStyle(B),c2=cs.getPropertyValue('--c2'),c3=cs.getPropertyValue('--c3');
  x.clearRect(0,0,W,W);
  x.globalAlpha=.16+bass*.3;x.fillStyle=c2;x.beginPath();x.arc(C,C,R*(.93+bass*.14),0,6.283);x.fill();
  x.globalAlpha=.4;x.strokeStyle=c2;x.lineWidth=2;x.setLineDash([2,16]);x.lineDashOffset=-t/50;x.beginPath();x.arc(C,C,R*1.72,0,6.283);x.stroke();x.setLineDash([]);
  const g=x.createLinearGradient(0,0,W,W);g.addColorStop(0,c2);g.addColorStop(1,c3);
  x.globalAlpha=1;x.strokeStyle=g;x.lineWidth=7;x.lineCap='round';x.shadowColor=c2;x.shadowBlur=18;
  for(let k=0;k<N;k++){const an_=k/N*6.283-1.5708,len=10+v[k]*W*.17,c=Math.cos(an_),sn=Math.sin(an_);
    x.beginPath();x.moveTo(C+c*R,C+sn*R);x.lineTo(C+c*(R+len),C+sn*(R+len));x.stroke()}
  x.shadowBlur=0;x.fillStyle=c3;
  for(const p of P){p.r+=.002+bass*.02*p.s;if(p.r>1)p.r=0;p.a+=.0007*p.s;const d=R*1.12+p.r*W*.17;
    x.globalAlpha=(1-p.r)*.8;x.beginPath();x.arc(C+Math.cos(p.a)*d,C+Math.sin(p.a)*d,1.5+p.s*2.5,0,6.283);x.fill()}
  x.globalAlpha=1}
requestAnimationFrame(draw);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
