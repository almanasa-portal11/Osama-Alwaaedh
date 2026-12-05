const $=s=>document.querySelector(s),a=$('#a'),tabs=$('#tabs');
const CATS={quran:'قرآن',anasheed:'أناشيد',poems:'قصائد'};
let tracks=[],view=[],queue=[],i=-1,an,data,ctx,sl=0,timer;

Object.entries(CATS).forEach(([k,v])=>{const b=document.createElement('button');b.textContent=v;b.dataset.k=k;b.onclick=()=>setCat(k);tabs.append(b)});
fetch('tracks.json').then(r=>r.json()).then(d=>{tracks=d;setCat('quran')});

function setCat(k){document.body.dataset.cat=k;view=tracks.filter(t=>t.cat===k);tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));list()}
function list(){const ul=$('#list');ul.innerHTML='';
  if(!view.length){ul.innerHTML='<li class="empty">لا توجد مقاطع هنا بعد. أضفها في ملف tracks.json</li>';return}
  view.forEach((t,n)=>{const li=document.createElement('li'),b=document.createElement('button');
    b.innerHTML='<b></b><small></small>';b.children[0].textContent=t.title;b.children[1].textContent=t.note||'';
    b.onclick=()=>play(n);if(queue[i]===t)li.className='cur';li.append(b);ul.append(li)})}

function audio(){if(an)return;try{ctx=new(window.AudioContext||webkitAudioContext)();const s=ctx.createMediaElementSource(a);an=ctx.createAnalyser();an.fftSize=256;s.connect(an);an.connect(ctx.destination);data=new Uint8Array(an.frequencyBinCount)}catch(e){an=null}}
function play(n){queue=view;i=n;const t=queue[n];audio();ctx&&ctx.resume();
  a.src=t.src;a.play().catch(()=>{});
  $('#title').textContent=t.title;$('#sub').textContent=t.note||'بصوت أسامة الواعظ';$('#lyric').textContent='';list();
  if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:'أسامة الواعظ'});
    navigator.mediaSession.setActionHandler('nexttrack',next);navigator.mediaSession.setActionHandler('previoustrack',prev)}}
function next(){queue.length&&play((i+1)%queue.length)}
function prev(){queue.length&&play((i-1+queue.length)%queue.length)}

$('#pp').onclick=()=>{if(i<0){view.length&&play(0);return}a.paused?a.play():a.pause()};
$('#nx').onclick=next;$('#pv').onclick=prev;
$('#sl').onclick=()=>{sl=(sl+1)%4;clearTimeout(timer);$('#sl').textContent=['مؤقت','١٥ د','٣٠ د','٦٠ د'][sl];
  if(sl)timer=setTimeout(()=>{a.pause();sl=0;$('#sl').textContent='مؤقت'},[0,15,30,60][sl]*6e4)};
a.onplay=()=>document.body.classList.add('on');a.onpause=()=>document.body.classList.remove('on');
a.onended=next;a.onerror=()=>{$('#sub').textContent='تعذر تشغيل الملف، تأكد من مساره في tracks.json'};

const f=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
a.onloadedmetadata=()=>$('#dur').textContent=f(a.duration);
a.ontimeupdate=()=>{$('#cur').textContent=f(a.currentTime);$('#seek').value=a.duration?a.currentTime/a.duration*1000:0;
  const L=queue[i]&&queue[i].lyrics;if(L){let l='';for(const p of L)if(a.currentTime>=p.t)l=p.l;if($('#lyric').textContent!==l)$('#lyric').textContent=l}};
$('#seek').oninput=e=>{if(a.duration)a.currentTime=e.target.value/1000*a.duration};

/* الحلقة الصوتية: تتحرك مع الصوت، وتحرّك الخلفية معها */
const cv=$('#ring'),x=cv.getContext('2d'),N=96;let lvl=0;
function draw(t){requestAnimationFrame(draw);
  const W=cv.width,R=W*.31,v=new Array(N);
  const live=an&&!a.paused;if(live)an.getByteFrequencyData(data);
  for(let k=0;k<N;k++){const m=k<N/2?k:N-k;
    v[k]=live?data[Math.floor(m/(N/2)*data.length*.6)]/255:.05+.04*Math.sin(t/900+m*.4)}
  const avg=v.reduce((s,n)=>s+n,0)/N;lvl+=(avg-lvl)*.15;
  document.body.style.setProperty('--lvl',lvl.toFixed(3));
  const cs=getComputedStyle(document.body),g=x.createLinearGradient(0,0,W,W);
  g.addColorStop(0,cs.getPropertyValue('--c2'));g.addColorStop(1,cs.getPropertyValue('--c3'));
  x.clearRect(0,0,W,W);x.strokeStyle=g;x.lineWidth=6;x.lineCap='round';
  for(let k=0;k<N;k++){const ang=k/N*Math.PI*2-Math.PI/2,len=10+v[k]*W*.17,c=Math.cos(ang),s=Math.sin(ang);
    x.beginPath();x.moveTo(W/2+c*R,W/2+s*R);x.lineTo(W/2+c*(R+len),W/2+s*(R+len));x.stroke()}}
requestAnimationFrame(draw);

if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
