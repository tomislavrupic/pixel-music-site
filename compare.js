'use strict';
const {tracks,sections,vocal}=JSON.parse(document.getElementById('recordings').textContent);
const decks=Array.from(document.querySelectorAll('.deck'));
const stanzas=Array.from(document.querySelectorAll('.stanza'));
const colors=[['#3be5b6','#46c9ee'],['#6fcfff','#839dff'],['#9695ff','#c896ff']];
const ui=id=>document.getElementById(id);
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const hasCues=sections.some((_,k)=>tracks.filter(t=>t.cues[k]!==null).length>1);
const notes=[
 vocal?'Keep time switches takes at the same elapsed second.':'Switch between the two takes at the same elapsed time. Each recording has its own tempo.',
 'Match section follows your position within the verse or chorus. Unmarked sections use elapsed time.'
];
let ctx,loading=false,active=0,playing=false,offset=0,started=0,channel,ticker,match=vocal&&hasCues,lastKey='';
function current(){return playing?offset+Math.max(0,ctx.currentTime-started):offset}
function sectionAt(i,t){let k=-1;tracks[i].cues.forEach((v,n)=>{if(v!==null&&v<=t)k=n});return k}
function positionFor(i,t){
 const a=tracks[active],b=tracks[i];
 let value=t;
 if(i!==active&&match){
  const k=sectionAt(active,t);
  const from=k<0?0:a.cues[k],to=k<0?0:b.cues[k];
  if(to!==null){
   let n=k+1;
   while(n<sections.length&&(a.cues[n]===null||b.cues[n]===null))n++;
   const endA=a.cues[n]??a.duration,endB=b.cues[n]??b.duration;
   if(endA>from&&endB>to)value=to+(t-from)*(endB-to)/(endA-from)
  }
 }
 return Math.max(0,Math.min(i===active?b.duration:b.duration-.08,value))
}
function plot(deck,i,pos){
 const c=deck.querySelector('canvas'),dpr=Math.min(window.devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight;
 const cx=c.getContext('2d');
 if(!w||!h)return;
 if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
 cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,w,h);
 const n=Math.floor(w/3),signal=tracks[i].wave,step=signal.length/n,at=pos/tracks[i].duration*w;
 const g=cx.createLinearGradient(0,0,w,0);
 g.addColorStop(0,colors[i][0]);g.addColorStop(1,colors[i][1]);
 for(let j=0;j<n;j++){
  const x=w*j/n;
  let v=0;
  for(let k=Math.floor(j*step);k<Math.floor((j+1)*step);k++)v=Math.max(v,signal[k]);
  const b=Math.max(2,v*(h-5));
  cx.globalAlpha=x<at?1:(i===active ? .67 : .35);cx.fillStyle=g;
  cx.fillRect(x,(h-b)/2,Math.max(1,w/n-1),b)
 }
 cx.globalAlpha=1;
 for(const t of tracks[i].cues)if(t!==null){cx.fillStyle=colors[i][1];cx.fillRect(t/tracks[i].duration*w,0,1.3,4)}
 cx.fillStyle=i===active?'#fff':'#bdcfdb';cx.fillRect(Math.min(w-2,at),0,1.8,h)
}
function updateJumps(){
 const a=tracks[active],has=hasCues&&a.cues.some(v=>v!==null);
 const times=has?a.cues:[0,1,2,3,4,5].map(i=>Math.floor(i*a.duration/6));
 const moments=document.querySelector('.moments');
 moments.replaceChildren();
 times.forEach((v,k)=>{
   const button=document.createElement('button');
   const label=has?sections[k]:['Start','','','Middle','',''][k];
   button.dataset.index=k;button.disabled=v===null;
   button.innerHTML=label?'<span>'+(v===null?'—':clock(v))+'</span>'+label:clock(v);
   if(v!==null)button.onclick=()=>seek(v);
   else button.title='No reliable cue for this take';
   moments.append(button)
 });
 lastKey=''
}
function paint(){
 const t=Math.min(tracks[active].duration,current()),k=sectionAt(active,t);
 decks.forEach((deck,i)=>{
   const p=positionFor(i,t),bar=deck.querySelector('input');
   bar.value=p;bar.setAttribute('aria-valuetext',clock(p));plot(deck,i,p)
 });
 const key=[active,Math.floor(t),k].join('/');
 if(lastKey===key)return;
 lastKey=key;
 ui('clock').innerHTML=clock(t)+' <span>/ '+clock(Math.round(tracks[active].duration))+'</span>';
 stanzas.forEach((el,n)=>el.classList.toggle('current',n===k));
 document.querySelectorAll('.moments button').forEach((el,n)=>el.setAttribute('aria-current',String(n===k)))
}
function label(){
 ui('state').textContent=loading?'Loading…':'ABC'[active]+' · '+tracks[active].name;
 document.documentElement.style.setProperty('--chosen',getComputedStyle(decks[active]).getPropertyValue('--active'));
 decks.forEach((d,i)=>{d.classList.toggle('on',i===active);d.querySelector('button').setAttribute('aria-pressed',String(i===active))});
 ui('icon').setAttribute('d',playing?'M4 2h4v16H4zm8 0h4v16h-4z':'M4 1L19 10L4 19Z');
 ui('toggle').setAttribute('aria-label',loading?'Cancel loading':playing?'Pause':'Play');
 ui('bySection').disabled=!hasCues;
 ui('bySection').setAttribute('aria-pressed',String(match));
 ui('byTime').setAttribute('aria-pressed',String(!match));
 ui('hint').textContent=notes[Number(match)]
}
function stopNodes(){
 cancelAnimationFrame(ticker);
 if(channel){
  const [s,g]=channel,t=ctx.currentTime;
  g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.006);
  s.onended=()=>{s.disconnect();g.disconnect()};s.stop(t+.035)
 }
 channel=null;playing=false
}
function tick(){
 if(!playing)return;
 if(current()>=tracks[active].duration){stopNodes();offset=0;label();paint();return}
 paint();ticker=requestAnimationFrame(tick)
}
function launch(){
 stopNodes();
 if(offset>=tracks[active].duration-.01)offset=0;
 started=ctx.currentTime;
 const src=ctx.createBufferSource(), gain=ctx.createGain();
 src.buffer=buffers[active];src.connect(gain);gain.connect(ctx.destination);
 gain.gain.value=0;gain.gain.setTargetAtTime(1,started,.006);
 src.start(started,Math.min(offset,src.buffer.duration));
 channel=[src,gain];playing=true;label();tick()
}
// The page loads only waveform data. Playback requests audio for this song alone.
const buffers = [], pending = new Map();
let action = 0;
async function loadTrack(i){
 if(buffers[i])return buffers[i];
 if(!pending.has(i)){
  const request = fetch(tracks[i].url).then(r=>{
    if(!r.ok)throw Error('Missing audio');
    return r.arrayBuffer();
  }).then(data=>ctx.decodeAudioData(data))
    .then(decoded=>{buffers[i]=decoded;return decoded})
    .finally(()=>pending.delete(i));
  pending.set(i,request);
 }
 return pending.get(i)
}
async function resume(){
 const id=++action;
 try{
  ui('problem').hidden=true;
  loading=true;label();
  ctx ||= new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state!=='running')await ctx.resume();
  if(id!==action)return;
  if(!buffers[active])await loadTrack(active);
  if(id!==action)return;
  loading=false;
  launch();
  // Prepare alternatives only once playback starts. Retry failed loads on selection.
  tracks.forEach((_,n)=>{if(n!==active)loadTrack(n).catch(()=>{})});
 }catch(err){
  if(id!==action)return;
  loading=false;stopNodes();label();ui('problem').hidden=false
 }
}
function toggle(){
 if(playing){offset=current();stopNodes();label();paint();return}
 if(loading){action++;loading=false;label();return}
 resume()
}
function seek(t,i=active){
 const changed=i!==active;
 active=i;
 offset=Math.max(0,Math.min(tracks[i].duration-.05,t));
 if(changed)updateJumps();
 if(playing || loading){
  stopNodes();paint();resume()
 }else{label();paint()}
}
function select(i){if(i!==active)seek(positionFor(i,current()),i)}
decks.forEach((d,i)=>{
 d.querySelector('button').onclick=()=>select(i);
 const input=d.querySelector('input');
 input.max=tracks[i].duration;
 input.oninput=()=>seek(+input.value,i)
});
ui('toggle').onclick=toggle;ui('start').onclick=()=>seek(0);
ui('bySection').onclick=()=>{match=vocal&&hasCues;label();paint()};
ui('byTime').onclick=()=>{match=false;label();paint()};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key.toLowerCase();
 if(key.length===1 && 'abc'.slice(0,tracks.length).includes(key))select('abc'.indexOf(key));
 else if(key===' '&&!['SUMMARY','A'].includes(e.target.tagName)){e.preventDefault();if(!e.repeat)toggle()}
 else if(key==='arrowleft'||key==='arrowright'){e.preventDefault();seek(current()+(key==='arrowleft'?-5:5))}
});
window.addEventListener('resize',paint);updateJumps();label();paint()
window.addEventListener('pagehide',()=>{
 action++;loading=false;
 if(playing)offset=current();
 stopNodes();label();paint()
});
