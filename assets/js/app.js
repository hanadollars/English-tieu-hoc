/* English Fun Land – Logic ứng dụng */
/* ================== TIỆN ÍCH ================== */
const main=document.getElementById('main');
function load(k,d){try{const v=localStorage.getItem('efl_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function save(k,v){try{localStorage.setItem('efl_'+k,JSON.stringify(v))}catch(e){}}
const state={stars:load('stars',0),name:load('name',''),slow:load('slow',false)};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const ea=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const fillN=s=>String(s).replace(/\{N\}/g,state.name||'Friend');
const pool=tid=>tid==='all'?ALL:TOPICS.find(t=>t.id===tid).words;
const topicColor=tid=>tid==='all'?'#8338ec':TOPICS.find(t=>t.id===tid).c[1];
const lettersOnly=w=>/^[a-z]+$/i.test(w.en);
const isEmo=x=>/\p{Extended_Pictographic}/u.test(x);
const E=e=>isEmo(e)?e:`<span class="etxt">${ea(e)}</span>`;
const reEsc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const hl=(sent,word)=>ea(fillN(sent)).replace(new RegExp('\\b('+reEsc(word)+')\\b','i'),'<mark>$1</mark>');
const hasWord=(sent,word)=>new RegExp('\\b'+reEsc(word)+'\\b','i').test(sent);

let runId=0,timers=[];
function later(fn,ms){const id=setTimeout(fn,ms);timers.push(id);return id}
function every(fn,ms){const id=setInterval(fn,ms);timers.push(id);return id}

/* ---- Âm thanh ---- */
let actx=null;
function tone(f,d,type='sine',t0=0,vol=.18){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();const t=actx.currentTime+t0;const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfx={good(){tone(660,.14,'triangle');tone(990,.25,'triangle',.11)},bad(){tone(220,.22,'sawtooth',0,.08);tone(170,.25,'sawtooth',.12,.08)},
win(){[523,659,784,1046,1318].forEach((f,i)=>tone(f,.3,'triangle',i*.12))},pop(){tone(900,.07,'square',0,.05)},flip(){tone(520,.06,'sine',0,.09)}};

/* ---- Đọc (Text to Speech) ---- */
let voices=[];
function loadVoices(){try{voices=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang)||/^en$/i.test(v.lang))}catch(e){}}
if('speechSynthesis' in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}
function pickVoice(){if(!voices.length)return null;const pref=[/Google US English/i,/Samantha/i,/Aria/i,/Jenny/i,/Zira/i,/en-US/i,/en-GB/i];
 for(const p of pref){const v=voices.find(v=>p.test(v.name)||p.test(v.lang));if(v)return v}return voices[0]}
function speak(text,o={}){
 text=fillN(text);const done=o.onend||null;let fired=false;const fin=()=>{if(fired)return;fired=true;done&&done()};
 if(!('speechSynthesis' in window)){if(done)later(fin,400);return}
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';const v=pickVoice();if(v)u.voice=v;
 const rate=(o.rate||.9)*(state.slow?.65:1);u.rate=rate;u.pitch=o.pitch||1.1;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u);
 if(done)later(fin,text.length*95/rate+2500)}catch(e){if(done)later(fin,400)}
}
document.addEventListener('click',e=>{const s=e.target.closest('[data-say]');if(s){e.stopPropagation();speak(s.dataset.say,{pitch:s.dataset.pitch?+s.dataset.pitch:undefined})}});

/* ---- Nhận giọng nói ---- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null;
function stopRec(){try{rec&&rec.abort()}catch(e){}rec=null}
const NUMW={'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine','10':'ten','11':'eleven','12':'twelve','13':'thirteen','14':'fourteen','15':'fifteen','16':'sixteen','17':'seventeen','18':'eighteen','19':'nineteen','20':'twenty','30':'thirty','40':'forty','50':'fifty','60':'sixty','70':'seventy','80':'eighty','90':'ninety','100':'one hundred'};
function norm(s){return String(s).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean).map(w=>NUMW[w]||w).join(' ')}
function lev(a,b){const m=a.length,n=b.length;let prev=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur}return prev[n]}
function sim(a,b){a=norm(a);b=norm(b);if(!a||!b)return 0;if(a===b)return 1;return 1-lev(a,b)/Math.max(a.length,b.length)}
function selfCheck(el,target,onDone,why){
 el.innerHTML=`<div class="srbox">📢 Bé hãy đọc to: <b>${ea(fillN(target))}</b><br><small>${why||'Trình duyệt này chưa hỗ trợ chấm giọng nói (hãy mở bằng Google Chrome để được chấm điểm nhé).'}</small><br><button class="btn green" data-self>✅ Bé đã đọc xong</button></div>`;
 el.querySelector('[data-self]').onclick=function(){this.disabled=true;addStars(1,this);sfx.good();onDone&&onDone(2)};
}
function doListen(target,el,onDone,opt={}){
 target=fillN(target);
 if(!SR){selfCheck(el,target,onDone);return}
 stopRec();try{speechSynthesis.cancel()}catch(e){}
 el.innerHTML=`<div class="srbox listening">👂 Đang nghe bé nói... <span class="wave"><i></i><i></i><i></i><i></i><i></i></span></div>`;
 const my=runId;const r=new SR();rec=r;r.lang='en-US';r.interimResults=false;r.maxAlternatives=5;let got=false;
 const retryBtn=()=>opt.noRetry?'':`<button class="btn white" data-retry>🔁 Thử lại</button>`;
 const bindRetry=()=>{const b=el.querySelector('[data-retry]');if(b)b.onclick=()=>doListen(target,el,onDone,opt)};
 r.onresult=e=>{if(my!==runId)return;got=true;const alts=[...e.results[0]].map(a=>a.transcript);let best=0,bt=alts[0]||'';
  alts.forEach(a=>{const s=sim(a,target);if(s>best){best=s;bt=a}});
  const st=best>=.85?3:best>=.6?2:best>=.35?1:0;
  const msg=["Chưa đúng lắm, cố lên nào! 💪","Khá lắm! Thử lại cho hay hơn nhé 👍","Giỏi quá! 🎉","Xuất sắc! Phát âm chuẩn luôn! 🏆"][st];
  el.innerHTML=`<div class="srbox">Bé nói: "<i>${ea(bt)}</i>"<div class="stars">${'⭐'.repeat(st)||'🌧️'}</div><b>${msg}</b><br>${retryBtn()}</div>`;
  bindRetry();if(st>0){addStars(st,el);sfx.good()}else sfx.bad();if(st>=3)confetti(12);onDone&&onDone(st)};
 r.onerror=e=>{if(my!==runId)return;got=true;
  if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture'){selfCheck(el,target,onDone,'Micro chưa được cho phép. Bố mẹ hãy cho phép dùng micro, hoặc bé tự đọc rồi bấm nút nhé.');return}
  el.innerHTML=`<div class="srbox">🙉 Chưa nghe rõ, bé nói to hơn nhé!<br><button class="btn white" data-retry>🔁 Thử lại</button>${opt.noRetry?'<button class="btn green" data-skip>⏭️ Tiếp</button>':''}</div>`;
  const b=el.querySelector('[data-retry]');b.onclick=()=>doListen(target,el,onDone,opt);const s=el.querySelector('[data-skip]');if(s)s.onclick=()=>onDone&&onDone(0)};
 r.onend=()=>{if(my!==runId)return;if(!got){el.innerHTML=`<div class="srbox">🙉 Chưa nghe thấy gì. Bấm 🎤 và nói nhé!<br><button class="btn white" data-retry>🔁 Thử lại</button>${opt.noRetry?'<button class="btn green" data-skip>⏭️ Tiếp</button>':''}</div>`;
  el.querySelector('[data-retry]').onclick=()=>doListen(target,el,onDone,opt);const s=el.querySelector('[data-skip]');if(s)s.onclick=()=>onDone&&onDone(0)}};
 try{r.start()}catch(err){selfCheck(el,target,onDone)}
}

/* ---- Sao, huy hiệu, hiệu ứng ---- */
function updStars(){document.getElementById('starN').textContent=state.stars}
function addStars(n,fromEl){if(!n)return;const before=state.stars;state.stars+=n;save('stars',state.stars);
 const pill=document.getElementById('starPill');
 if(fromEl&&fromEl.getBoundingClientRect){const a=fromEl.getBoundingClientRect(),b=pill.getBoundingClientRect();const s=document.createElement('div');s.className='flyStar';s.textContent='⭐';
  s.style.left=(a.left+a.width/2-20)+'px';s.style.top=(a.top+a.height/2-20)+'px';s.style.setProperty('--dx',(b.left-a.left-a.width/2+20)+'px');s.style.setProperty('--dy',(b.top-a.top-a.height/2+10)+'px');document.body.appendChild(s);setTimeout(()=>s.remove(),950)}
 setTimeout(()=>{updStars();pill.classList.remove('bump');void pill.offsetWidth;pill.classList.add('bump')},700);
 const nb=BADGES.find(b=>before<b[0]&&state.stars>=b[0]);if(nb)setTimeout(()=>{toast(`${nb[1]} Bé nhận huy hiệu mới:<br><b>${nb[2]}</b>!`);confetti(40);sfx.win()},900);
}
function toast(html,ms=2600){const t=document.createElement('div');t.className='toast';t.innerHTML=html;document.body.appendChild(t);setTimeout(()=>t.remove(),ms)}
function confetti(n=30){const em=['🎉','⭐','🎈','✨','🌟','💖','🍭','🎊'];for(let i=0;i<n;i++){const c=document.createElement('div');c.className='confetti';c.textContent=pick(em);
 c.style.left=Math.random()*100+'vw';c.style.animationDuration=(1.8+Math.random()*1.8)+'s';c.style.animationDelay=(Math.random()*.6)+'s';c.style.fontSize=(20+Math.random()*24)+'px';document.body.appendChild(c);setTimeout(()=>c.remove(),4200)}}

/* ---- Điều hướng ---- */
const stack=[];
function stopAll(){runId++;timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers=[];stopRec();try{speechSynthesis.cancel()}catch(e){}hideTurn()}
function go(fn,...args){stack.push([fn,args]);stopAll();fn(...args);window.scrollTo(0,0)}
function back(){if(stack.length>1){stack.pop();const[fn,args]=stack[stack.length-1];stopAll();fn(...args);window.scrollTo(0,0)}}
function goHome(){stack.length=0;go(home)}
function setTitle(t){document.getElementById('title').textContent=t;const show=stack.length>1;document.getElementById('backBtn').style.visibility=show?'visible':'hidden';document.getElementById('homeBtn').style.display=stack.length>2?'':'none'}
document.getElementById('backBtn').onclick=()=>{sfx.pop();back()};
document.getElementById('homeBtn').onclick=()=>{sfx.pop();goHome()};
const slowBtn=document.getElementById('slowBtn');
function updSlow(){slowBtn.textContent=state.slow?'🐢':'🐇'}
slowBtn.onclick=()=>{state.slow=!state.slow;save('slow',state.slow);updSlow();toast(state.slow?'🐢 Đọc chậm':'🐇 Đọc bình thường',1200);speak('Hello!')};

function tiles(items){return`<div class="grid">${items.map((it,k)=>`<button class="tile ${it.wide?'wide':''}" data-k="${k}" style="--c1:${it.c[0]};--c2:${it.c[1]}">${it.b?`<span class="badge">${it.b}</span>`:''}<span class="ti">${it.i}</span><span><span class="tt" style="display:block">${it.t}</span>${it.d?`<span class="td" style="display:block">${it.d}</span>`:''}</span></button>`).join('')}</div>`}
function bindTiles(items,root=main){root.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{sfx.pop();const it=items[+b.dataset.k];go(it.f,...(it.a||[]))})}
function menu(title,items,intro=''){setTitle(title);main.innerHTML=intro+tiles(items);bindTiles(items)}

function topicPicker(title,fn,opt={}){
 setTitle(title);
 const items=[];if(opt.all!==false)items.push({i:'🌈',t:'Tất cả',d:ALL.length+' từ',c:['#ff9a9e','#a18cd1'],f:fn,a:['all']});
 TOPICS.forEach(t=>items.push({i:t.i,t:t.vi,d:t.words.length+' từ',c:t.c,f:fn,a:[t.id],b:t.nw?'Mới':''}));
 main.innerHTML=`<p class="hint">🎯 Bé chọn chủ đề nhé!</p>`+tiles(items);bindTiles(items);
}

function progHTML(i,total,score){return`<div class="progress"><div style="width:${i/total*100}%"></div></div><div class="qcount">Câu ${i+1}/${total} · ⭐ ${score}</div>`}

/* ---- Động cơ câu đố chung ---- */
function runQuiz(cfg){
 const total=cfg.total||10;let i=0,score=0;const my=runId;
 const next=()=>{if(my!==runId)return;if(i>=total)return showResult(score,total,()=>{stopAll();runQuiz(cfg)});
  const it=cfg.gen(i);let first=true;
  main.innerHTML=`${progHTML(i,total,score)}<div class="prompt">${it.top}</div><div class="opts cols${it.cols||2}">${it.options.map((o,k)=>`<button class="opt ${it.oc||''}" data-k="${k}">${o.label}</button>`).join('')}</div>`;
  if(it.say)later(()=>speak(it.say),350);
  main.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=it.options[+b.dataset.k];
   if(o.ok){b.classList.add('ok');sfx.good();if(first){score++;addStars(1,b)}main.querySelectorAll('.opt').forEach(x=>x.disabled=true);
    if(it.sayAfter)later(()=>speak(it.sayAfter),250);later(()=>{i++;next()},it.sayAfter?1700:1100)}
   else{first=false;b.classList.add('bad');b.disabled=true;sfx.bad()}});
 };next();
}
function series(total,renderItem,replay){
 let i=0,score=0;const my=runId;
 const step=()=>{if(my!==runId)return;if(i>=total)return showResult(score,total,replay);renderItem(i,total,score,ok=>{if(my!==runId)return;if(ok)score++;i++;step()})};step();
}
function showResult(score,total,replay){
 const pct=score/total;const st=pct>=.9?3:pct>=.6?2:pct>0?1:0;
 const msg=[["Không sao đâu!","Mình cùng thử lại nhé 💪"],["Cố gắng tốt!","Luyện thêm chút nữa là giỏi ngay 👍"],["Giỏi lắm!","Bé làm rất tốt 🎉"],["Xuất sắc!","Bé là siêu sao tiếng Anh 🏆"]][st];
 main.innerHTML=`<div class="result"><div class="mascot" style="font-size:90px">${['🐣','🐥','🦉','🦄'][st]}</div><div class="rs">${'⭐'.repeat(st)}${'☆'.repeat(3-st)}</div><h2>${msg[0]}</h2><p>${msg[1]}<br>Đúng <b>${score}/${total}</b> câu</p>
 <div class="row"><button class="btn pink big" id="rAgain">🔁 Chơi lại</button><button class="btn purple big" id="rBack">⬅️ Quay lại</button></div></div>`;
 if(st>=2){sfx.win();confetti(st===3?60:30)}
 if(st===3)addStars(3,main.querySelector('.rs'));
 speak(st>=2?pick(["Great job!","Excellent!","Well done!","Awesome!"]):"Good try!");
 document.getElementById('rAgain').onclick=()=>{sfx.pop();replay()};document.getElementById('rBack').onclick=()=>{sfx.pop();back()};
}
function wordOpts(target,src,n=4){
 const opts=[target];for(const w of shuffle(src).concat(shuffle(ALL))){if(opts.length>=n)break;if(!opts.some(o=>o.en===w.en||o.e===w.e||o.vi===w.vi))opts.push(w)}return shuffle(opts);
}
function deck(list,n){let d=shuffle(list);while(d.length<n)d=d.concat(shuffle(list));return d.slice(0,n)}

/* ================== MÀN HÌNH ================== */
function home(){
 setTitle('English Fun Land 🌈');
 const greet=pick(["Hôm nay mình học gì nào?","Sẵn sàng chưa? Let's go!","Mỗi ngày một chút, giỏi lên từng ngày!","Học vui – chơi vui – nhớ lâu!"]);
 const items=[
  {i:'💬',t:'Giao tiếp theo tình huống',d:'Nhà hàng · Khách sạn · Sân bay · Lớp học...',c:['#ff8a80','#ff3d7f'],f:convHome,wide:true,b:'HOT'},
  {i:'📝',t:'Bài kiểm tra',d:Object.keys(TESTS).length+' đề thi thử · chấm điểm 10',c:['#5be7a9','#0ea5b7'],f:testHome,wide:true,b:'MỚI'},
  {i:'📚',t:'Học từ vựng',d:ALL.length+' từ · '+TOPICS.length+' chủ đề',c:P[1],f:secVocab},
  {i:'🎧',t:'Luyện nghe',d:'Nghe & chọn',c:P[4],f:secListen},
  {i:'🎤',t:'Nói theo',d:'Phát âm chuẩn',c:P[0],f:secSpeak},
  {i:'📖',t:'Luyện đọc',d:'Từ · Câu · Truyện',c:P[3],f:secRead},
  {i:'✏️',t:'Luyện viết',d:'Tập viết · Ghép chữ',c:P[5],f:secWrite},
  {i:'🎮',t:'Trò chơi',d:'Vừa chơi vừa học',c:P[2],f:secGames},
  {i:'🏆',t:'Thành tích',d:'Sao & huy hiệu',c:P[8],f:achievements},
 ];
 main.innerHTML=`<div class="hero"><div class="mascot" id="masc">🦉</div><div><h1>Hello, ${ea(state.name)}! 👋 <button class="mini" id="editName" title="Đổi tên">✏️</button></h1><p>${greet}</p><p>⭐ Bé đang có <b>${state.stars}</b> ngôi sao</p></div></div>`+tiles(items);
 bindTiles(items);
 document.getElementById('editName').onclick=()=>{sfx.pop();go(welcome,true)};
 document.getElementById('masc').onclick=()=>{const s=pick(["Hello "+state.name+"! Let's learn English!","You are so smart!","I love learning with you!","Hoot hoot! Let's play!"]);speak(s,{pitch:1.4})};
}

/* ---- Từ vựng ---- */
function secVocab(){menu('📚 Học từ vựng',[
 {i:'🃏',t:'Thẻ học từ',d:'Hình · nghe · câu ví dụ',c:P[1],f:()=>topicPicker('🃏 Thẻ học từ',flash,{all:false})},
 {i:'🔢',t:'Số đếm',d:'0 → 100',c:P[4],f:lessonNumbers,b:'Mới'},
 {i:'📅',t:'Thứ trong tuần',d:'Monday → Sunday',c:P[3],f:lessonDays,b:'Mới'},
 {i:'🗓️',t:'Tháng trong năm',d:'January → December',c:P[8],f:lessonMonths,b:'Mới'},
 {i:'🙋',t:'Đại từ nhân xưng',d:'I · you · we · they · he · she · it',c:P[5],f:lessonPronouns,b:'Mới'},
 {i:'⏱️',t:'Trạng từ tần suất',d:'always · usually · never...',c:P[6],f:lessonFreq,b:'Mới'},
 {i:'🔤',t:'Bảng chữ cái',d:'A B C vui nhộn',c:P[0],f:alphabet},
 {i:'🖼️',t:'Bảng từ theo chủ đề',d:'Chạm để nghe',c:P[4],f:()=>topicPicker('🖼️ Bảng từ',wordGrid,{all:false})},
 {i:'🎵',t:'Nghe liên tục',d:'Tự động đọc cả chủ đề',c:P[3],f:()=>topicPicker('🎵 Nghe liên tục',autoPlay,{all:false})},
])}
function flash(tid){
 const T=TOPICS.find(t=>t.id===tid);setTitle(T.i+' '+T.vi);let k=0,showVi=true;const list=T.words;
 const render=()=>{const w=list[k];stopRec();
  main.innerHTML=`<div class="counter">${k+1} / ${list.length}</div><div class="flash" id="fc" style="--c:${T.c[1]}"><div class="femoji">${E(w.e)}</div><div class="fword">${ea(w.en)}</div><div class="fvi" style="visibility:${showVi?'visible':'hidden'}">${w.vi}</div><div class="fex" data-say="${ea(w.ex)}">💬 <b>${hl(w.ex,w.en)}</b> 🔊<div class="fexvi" style="visibility:${showVi?'visible':'hidden'}">${ea(w.exvi)}</div></div></div>
  <div class="row"><button class="btn round orange" id="pv">◀</button><button class="btn round" data-say="${ea(w.en)}">🔊</button><button class="btn round green" id="sl">🐢</button><button class="btn round pink" id="mc">🎤</button><button class="btn round orange" id="nx">▶</button></div>
  <div class="row"><button class="btn white" id="tv">🇻🇳 ${showVi?'Ẩn':'Hiện'} nghĩa</button><button class="btn pink" id="mce">🎤 Nói câu ví dụ</button><button class="btn purple" id="qz">📝 Làm bài tập chủ đề này</button></div><div id="sr"></div>`;
  const my=runId;later(()=>speak(w.en,{onend:()=>later(()=>{if(my===runId)speak(w.ex)},500)}),250);
  document.getElementById('fc').onclick=e=>{if(!e.target.closest('.fex'))speak(w.en)};
  document.getElementById('pv').onclick=()=>{k=(k-1+list.length)%list.length;sfx.flip();render()};
  document.getElementById('nx').onclick=()=>{k=(k+1)%list.length;sfx.flip();if(k===0){confetti(20);addStars(2,document.getElementById('nx'));toast('🎉 Bé đã học hết chủ đề!')}render()};
  document.getElementById('sl').onclick=()=>speak(w.en,{rate:.5});
  document.getElementById('mc').onclick=()=>doListen(w.en,document.getElementById('sr'));document.getElementById('mce').onclick=()=>doListen(w.ex,document.getElementById('sr'));
  document.getElementById('tv').onclick=()=>{showVi=!showVi;render()};
  document.getElementById('qz').onclick=()=>go(listenPick,tid);
 };render();
}
function wordGrid(tid){const T=TOPICS.find(t=>t.id===tid);setTitle(T.i+' '+T.vi);
 main.innerHTML=`<p class="hint">👆 Chạm vào hình để nghe nhé!</p><div class="wordgrid">${T.words.map(w=>`<button class="wcell" data-say="${ea(w.en)}. ${ea(w.ex)}"><div class="e">${E(w.e)}</div><div class="w">${ea(w.en)}</div><div class="v">${w.vi}</div><div class="x">${hl(w.ex,w.en)}</div></button>`).join('')}</div>`}
function autoPlay(tid){const T=TOPICS.find(t=>t.id===tid);setTitle('🎵 '+T.vi);let k=0;const my=runId;
 const step=()=>{if(my!==runId)return;if(k>=T.words.length){main.querySelector('#ap').innerHTML+=`<p class="hint">🎉 Hết rồi! <button class="btn pink" id="again">🔁 Nghe lại</button></p>`;document.getElementById('again').onclick=()=>{stopAll();autoPlay(tid)};return}
  const w=T.words[k];main.querySelector('#ap').innerHTML=`<div class="counter">${k+1}/${T.words.length}</div><div class="flash" style="--c:${T.c[1]}"><div class="femoji">${E(w.e)}</div><div class="fword">${ea(w.en)}</div><div class="fvi">${w.vi}</div><div class="fex">💬 <b>${hl(w.ex,w.en)}</b><div class="fexvi">${ea(w.exvi)}</div></div></div>`;
  speak(w.en,{onend:()=>later(()=>{if(my!==runId)return;speak(w.en,{onend:()=>later(()=>{if(my!==runId)return;speak(w.ex,{onend:()=>later(()=>{k++;step()},1000)})},600)})},700)})};
 main.innerHTML=`<p class="hint">🎧 Bé nghe và đọc theo nhé (mỗi từ đọc 2 lần + câu ví dụ)</p><div id="ap"></div>`;later(step,300)}
function alphabet(){setTitle('🔤 Bảng chữ cái');
 main.innerHTML=`<p class="hint">👆 Chạm vào chữ cái để nghe: "A is for apple"</p><div class="abc">${ABC.map((a,k)=>`<button style="background:linear-gradient(145deg,${P[k%P.length][0]},${P[k%P.length][1]})" data-say="${a[0]}. ${a[0]} is for ${ea(a[2])}."><div class="L">${a[0]}${a[0].toLowerCase()}</div><div class="E">${a[1]}</div><div class="W">${a[2]}</div></button>`).join('')}</div>
 <div class="row"><button class="btn pink big" id="abcSong">🎶 Đọc cả bảng chữ cái</button><button class="btn purple big" id="abcTr">✍️ Tập viết chữ</button></div>`;
 document.getElementById('abcSong').onclick=()=>speak(ABC.map(a=>a[0]).join(', ')+'. Now I know my A B C!',{rate:.75});
 document.getElementById('abcTr').onclick=()=>go(trace);
}

/* ---- Nghe ---- */
function secListen(){menu('🎧 Luyện nghe',[
 {i:'🖼️',t:'Nghe – chọn hình',d:'Nghe từ, chọn hình đúng',c:P[4],f:()=>topicPicker('🖼️ Nghe – chọn hình',listenPick)},
 {i:'🔠',t:'Nghe – chọn chữ',d:'Nghe từ, chọn chữ đúng',c:P[8],f:()=>topicPicker('🔠 Nghe – chọn chữ',listenWord)},
 {i:'💭',t:'Nghe câu – hiểu nghĩa',d:'Nghe câu, chọn nghĩa',c:P[5],f:listenSent},
 {i:'🎈',t:'Bắn bong bóng',d:'Trò chơi luyện nghe',c:P[0],f:()=>topicPicker('🎈 Bắn bong bóng',bubbleGame)},
 {i:'📝',t:'Nghe & viết chính tả',d:'Nghe rồi gõ từ',c:P[3],f:()=>topicPicker('📝 Chính tả',dictation)},
])}
function listenPick(tid){setTitle('🖼️ Nghe – chọn hình');const src=pool(tid);const d=deck(src,10);
 runQuiz({total:10,gen:i=>{const w=d[i];return{top:`<button class="bigspeak" data-say="${ea(w.en)}">🔊</button><div class="pq">Nghe và chọn hình đúng nhé!</div>`,say:w.en,oc:'emo',options:wordOpts(w,src).map(o=>({label:E(o.e),ok:o.en===w.en})),sayAfter:w.en}}})}
function listenWord(tid){setTitle('🔠 Nghe – chọn chữ');const src=pool(tid);const d=deck(src,10);
 runQuiz({total:10,gen:i=>{const w=d[i];return{top:`<button class="bigspeak" data-say="${ea(w.en)}">🔊</button><div class="pq">Bé nghe thấy từ nào?</div>`,say:w.en,options:wordOpts(w,src).map(o=>({label:ea(o.en),ok:o.en===w.en})),sayAfter:w.en}}})}
function listenSent(){setTitle('💭 Nghe câu – hiểu nghĩa');const d=deck(SENT,10);
 runQuiz({total:10,gen:i=>{const s=d[i];const others=shuffle(SENT.filter(x=>x!==s)).slice(0,2);
  return{top:`<button class="bigspeak" data-say="${ea(s[0])}">🔊</button><div class="pq">Câu này nghĩa là gì?</div>`,say:s[0],cols:1,oc:'txt',options:shuffle([{label:fillN(s[1]),ok:true},...others.map(o=>({label:fillN(o[1]),ok:false}))]),sayAfter:s[0]}}})}

/* ---- Nói ---- */
function secSpeak(){menu('🎤 Nói theo',[
 {i:'🗣️',t:'Nói từ',d:'Nhìn hình, nói theo',c:P[0],f:()=>topicPicker('🗣️ Nói từ',speakWords)},
 {i:'💬',t:'Nói câu',d:'Câu ngắn thông dụng',c:P[1],f:speakSents},
 {i:'🎭',t:'Đóng vai hội thoại',d:'Nhà hàng, sân bay...',c:P[5],f:convHome},
],`<p class="hint">🎤 Bấm nút micro rồi nói to, rõ ràng nhé! ${SR?'':'<br><small>(Mở bằng Google Chrome để được chấm điểm phát âm)</small>'}</p>`)}
function speakRound(items,title,replay){setTitle(title);
 series(items.length,(i,total,score,done)=>{const it=items[i];let best=0;
  main.innerHTML=`${progHTML(i,total,score)}<div class="prompt">${it.e?`<div class="pe">${E(it.e)}</div>`:''}<div class="${it.e?'pw':'ps'}">${ea(fillN(it.en))}</div><div class="pv">${ea(fillN(it.vi))}</div>
  <div class="row"><button class="btn" data-say="${ea(it.en)}">🔊 Nghe mẫu</button><button class="btn green" id="slw">🐢 Nghe chậm</button></div></div>
  <div class="row"><button class="micbtn" id="mic">🎤</button></div><div class="hint" style="margin:0">Bấm 🎤 rồi nói theo nhé!</div><div id="sr"></div>
  <div class="row"><button class="btn orange big" id="nxt">Tiếp theo ▶</button></div>`;
  later(()=>speak(it.en),300);
  document.getElementById('slw').onclick=()=>speak(it.en,{rate:.5});
  document.getElementById('mic').onclick=()=>doListen(it.en,document.getElementById('sr'),s=>{best=Math.max(best,s)});
  document.getElementById('nxt').onclick=()=>{sfx.pop();stopRec();done(best>=2)};
 },replay)}
function speakWords(tid){const d=deck(pool(tid),8);speakRound(d,'🗣️ Nói từ',()=>{stopAll();speakWords(tid)})}
function speakSents(){const d=deck(SENT,8).map(s=>({en:s[0],vi:s[1]}));speakRound(d,'💬 Nói câu',()=>{stopAll();speakSents()})}

/* ---- Đọc ---- */
function secRead(){menu('📖 Luyện đọc',[
 {i:'📚',t:'Truyện ngắn',d:STORIES.length+' truyện + câu hỏi',c:P[1],f:storyList,b:'Mới'},
 {i:'🔍',t:'Đọc từ – chọn hình',d:'Đọc chữ, tìm hình',c:P[3],f:()=>topicPicker('🔍 Đọc từ – chọn hình',readPick)},
 {i:'🇻🇳',t:'Đọc từ – chọn nghĩa',d:'Anh → Việt',c:P[7],f:()=>topicPicker('🇻🇳 Đọc – chọn nghĩa',readMeaning)},
 {i:'🇬🇧',t:'Tìm từ tiếng Anh',d:'Việt → Anh',c:P[4],f:()=>topicPicker('🇬🇧 Tìm từ tiếng Anh',viToEn)},
 {i:'📃',t:'Đọc câu – hiểu nghĩa',d:'Câu ngắn',c:P[5],f:readSent},
])}
function readPick(tid){setTitle('🔍 Đọc từ – chọn hình');const src=pool(tid);const d=deck(src,10);
 runQuiz({total:10,gen:i=>{const w=d[i];return{top:`<div class="pw">${ea(w.en)}</div><div class="pq">Bé đọc và chọn hình đúng nhé! <button class="mini" data-say="${ea(w.en)}">🔊</button></div>`,oc:'emo',options:wordOpts(w,src).map(o=>({label:E(o.e),ok:o.en===w.en})),sayAfter:w.en}}})}
function readMeaning(tid){setTitle('🇻🇳 Đọc – chọn nghĩa');const src=pool(tid);const d=deck(src,10);
 runQuiz({total:10,gen:i=>{const w=d[i];return{top:`<div class="pw">${ea(w.en)}</div><div class="pq">Từ này nghĩa là gì? <button class="mini" data-say="${ea(w.en)}">🔊</button></div>`,options:wordOpts(w,src).map(o=>({label:o.vi,ok:o.en===w.en})),sayAfter:w.en}}})}
function viToEn(tid){setTitle('🇬🇧 Tìm từ tiếng Anh');const src=pool(tid);const d=deck(src,10);
 runQuiz({total:10,gen:i=>{const w=d[i];return{top:`<div class="pe">${E(w.e)}</div><div class="ps">${w.vi}</div><div class="pq">Tiếng Anh là gì nhỉ?</div>`,options:wordOpts(w,src).map(o=>({label:ea(o.en),ok:o.en===w.en})),sayAfter:w.en}}})}
function readSent(){setTitle('📃 Đọc câu – hiểu nghĩa');const d=deck(SENT,10);
 runQuiz({total:10,gen:i=>{const s=d[i];const others=shuffle(SENT.filter(x=>x!==s)).slice(0,2);
  return{top:`<div class="ps">${ea(fillN(s[0]))}</div><div class="pq">Câu này nghĩa là gì? <button class="mini" data-say="${ea(s[0])}">🔊</button></div>`,cols:1,oc:'txt',options:shuffle([{label:fillN(s[1]),ok:true},...others.map(o=>({label:fillN(o[1]),ok:false}))]),sayAfter:s[0]}}})}
function storyList(){menu('📚 Truyện ngắn',STORIES.map((s,k)=>({i:s.e,t:s.t,d:s.en.length+' câu',c:P[k%P.length],f:story,a:[k]})),`<p class="hint">📖 Chọn một câu chuyện để đọc nhé!</p>`)}
function story(k){const S=STORIES[k];setTitle(S.e+' '+S.t);
 main.innerHTML=`<div class="story" id="st"><div class="se">${S.e}</div><h2>${S.t}</h2><div>${S.en.map((s,j)=>`<span class="sent" id="s${j}" data-say="${ea(s)}">${ea(s)}</span> `).join('')}</div><div class="svi">🇻🇳 ${S.vi}</div></div>
 <div class="row"><button class="btn pink" id="rdAll">▶️ Nghe cả truyện</button><button class="btn white" id="tvi">🇻🇳 Dịch</button><button class="btn green" id="rdMe">🎤 Bé đọc thử</button></div>
 <div id="sr"></div><button class="btn purple big wide" id="ask">📝 Trả lời câu hỏi</button>`;
 document.getElementById('tvi').onclick=()=>document.getElementById('st').classList.toggle('showvi');
 document.getElementById('rdAll').onclick=()=>{const my=++runId;let j=0;const step=()=>{if(my!==runId)return;main.querySelectorAll('.sent').forEach(x=>x.classList.remove('active'));if(j>=S.en.length)return;
  document.getElementById('s'+j).classList.add('active');speak(S.en[j],{onend:()=>later(()=>{j++;step()},300)})};step()};
 document.getElementById('rdMe').onclick=()=>doListen(S.en.slice(0,2).join(' '),document.getElementById('sr'));
 document.getElementById('ask').onclick=()=>go(storyQuiz,k);
}
function storyQuiz(k){const S=STORIES[k];setTitle('📝 '+S.t);
 runQuiz({total:S.q.length,gen:i=>{const q=S.q[i];return{top:`<div class="pe" style="font-size:60px">${S.e}</div><div class="ps">${ea(q[0])} <button class="mini" data-say="${ea(q[0])}">🔊</button></div><div class="pv">${q[1]}</div>`,say:q[0],cols:1,oc:'txt',options:shuffle(q[2].map((o,j)=>({label:ea(o),ok:j===0}))),sayAfter:q[2][0]}}})}

/* ---- Viết ---- */
function secWrite(){menu('✏️ Luyện viết',[
 {i:'✍️',t:'Tập viết chữ cái',d:'Tô theo chữ mẫu',c:P[5],f:trace},
 {i:'🧩',t:'Ghép chữ thành từ',d:'Sắp xếp chữ cái',c:P[1],f:()=>topicPicker('🧩 Ghép chữ',scramble)},
 {i:'❓',t:'Điền chữ còn thiếu',d:'Tìm chữ cái bị mất',c:P[3],f:()=>topicPicker('❓ Điền chữ thiếu',missing)},
 {i:'⌨️',t:'Gõ từ theo hình',d:'Nhìn hình, gõ từ',c:P[4],f:()=>topicPicker('⌨️ Gõ từ',typeWord)},
 {i:'🔗',t:'Xếp câu',d:'Sắp xếp từ thành câu',c:P[0],f:buildSent},
 {i:'📝',t:'Nghe & viết chính tả',d:'Nghe rồi gõ',c:P[8],f:()=>topicPicker('📝 Chính tả',dictation)},
])}
function trace(){setTitle('✍️ Tập viết chữ cái');let k=0,color='#ff3d7f';const COLS=['#ff3d7f','#2f7bff','#14b87a','#ff7b00','#7b3fe4'];
 const render=()=>{const a=ABC[k];
  main.innerHTML=`<div class="prompt" style="padding:10px"><span class="pw">${a[0]} ${a[0].toLowerCase()}</span> <button class="mini" data-say="${a[0]}. ${a[0]} is for ${ea(a[2])}.">🔊</button><div class="pv">${a[1]} ${a[2]}</div></div>
  <canvas class="trace" id="cv"></canvas><div class="pens">${COLS.map(c=>`<div class="pen ${c===color?'sel':''}" data-c="${c}" style="background:${c}"></div>`).join('')}</div>
  <div class="row"><button class="btn round orange" id="pv">◀</button><button class="btn white" id="clr">🧽 Xóa</button><button class="btn green big" id="ok">✅ Xong</button><button class="btn round orange" id="nx">▶</button></div>`;
  const cv=document.getElementById('cv');const W=Math.min(main.clientWidth-28,520),H=Math.round(W*.62);const dpr=window.devicePixelRatio||1;
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  const guide=()=>{ctx.clearRect(0,0,W,H);ctx.strokeStyle='#d9ecff';ctx.lineWidth=2;[.2,.45,.75,.92].forEach((y,j)=>{ctx.setLineDash(j===1?[8,8]:[]);ctx.beginPath();ctx.moveTo(10,H*y);ctx.lineTo(W-10,H*y);ctx.stroke()});ctx.setLineDash([]);
   ctx.font=`800 ${Math.round(H*.72)}px "Baloo 2", "Comic Sans MS", sans-serif`;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#ece6ff';ctx.fillText(a[0]+' '+a[0].toLowerCase(),W/2,H*.75);
   ctx.setLineDash([6,6]);ctx.strokeStyle='#b9a6ff';ctx.lineWidth=2;ctx.strokeText(a[0]+' '+a[0].toLowerCase(),W/2,H*.75);ctx.setLineDash([])};
  guide();let drawing=false,last=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{drawing=true;last=pos(e);cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drawing)return;const p=pos(e);ctx.strokeStyle=color;ctx.lineWidth=Math.max(10,W/30);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(...p);ctx.stroke();last=p};
  cv.onpointerup=cv.onpointercancel=()=>{drawing=false};
  main.querySelectorAll('.pen').forEach(p=>p.onclick=()=>{color=p.dataset.c;main.querySelectorAll('.pen').forEach(x=>x.classList.toggle('sel',x===p))});
  document.getElementById('clr').onclick=guide;
  document.getElementById('pv').onclick=()=>{k=(k-1+26)%26;render()};
  document.getElementById('nx').onclick=()=>{k=(k+1)%26;render()};
  document.getElementById('ok').onclick=function(){sfx.good();addStars(1,this);confetti(14);speak(pick(CHEERS.slice(5)));later(()=>{k=(k+1)%26;render()},1300)};
  later(()=>speak(a[0]),300);
 };render()}
function scramble(tid){setTitle('🧩 Ghép chữ');const src=pool(tid).filter(w=>lettersOnly(w)&&w.en.length<=10);const d=deck(src.length?src:ALL.filter(lettersOnly),8);
 series(8,(i,total,score,done)=>{const w=d[i];const word=w.en.toLowerCase();let letters;do{letters=shuffle(word.split(''))}while(letters.join('')===word&&word.length>1);
  let filled=[];let first=true;
  const draw=()=>{main.innerHTML=`${progHTML(i,total,score)}<div class="prompt"><div class="pe">${E(w.e)}</div><div class="pv">${w.vi} <button class="mini" data-say="${ea(w.en)}">🔊</button></div>
   <div class="slots">${word.split('').map((_,j)=>`<div class="slot ${filled[j]!==undefined?'filled':''}" data-j="${j}">${filled[j]!==undefined?letters[filled[j]]:''}</div>`).join('')}</div></div>
   <div class="tiles">${letters.map((c,j)=>`<button class="ltile ${filled.includes(j)?'used':''}" data-j="${j}" style="background:linear-gradient(145deg,${P[j%P.length][0]},${P[j%P.length][1]})">${c}</button>`).join('')}</div><div class="feedback" id="fb"></div>
   <div class="row"><button class="btn white" id="hint">💡 Gợi ý</button></div>`;
   main.querySelectorAll('.ltile').forEach(b=>b.onclick=()=>{sfx.flip();filled.push(+b.dataset.j);check()});
   main.querySelectorAll('.slot.filled').forEach(s=>s.onclick=()=>{filled.splice(+s.dataset.j);draw()});
   document.getElementById('hint').onclick=()=>{first=false;filled=[];const need=word[0];const j=letters.findIndex(c=>c===need);filled.push(j);draw();speak(w.en)};
  };
  const check=()=>{draw();if(filled.length===word.length){const ans=filled.map(j=>letters[j]).join('');const fb=document.getElementById('fb');
   if(ans===word){fb.className='feedback good';fb.textContent='🎉 '+pick(CHEERS)+' – '+w.en;sfx.good();if(first)addStars(2,fb);speak(w.en);main.querySelectorAll('.ltile,.slot').forEach(x=>x.onclick=null);later(()=>done(first),1600)}
   else{fb.className='feedback bad';fb.textContent='Ôi, chưa đúng! Thử lại nhé 🙈';sfx.bad();first=false;later(()=>{filled=[];draw()},1100)}}};
  draw();later(()=>speak(w.en),300);
 },()=>{stopAll();scramble(tid)})}
function missing(tid){setTitle('❓ Điền chữ thiếu');const src=pool(tid).filter(w=>lettersOnly(w)&&w.en.length>=3);const d=deck(src.length?src:ALL.filter(w=>lettersOnly(w)&&w.en.length>=3),10);
 runQuiz({total:10,gen:i=>{const w=d[i];const word=w.en.toLowerCase();const pos=Math.floor(Math.random()*word.length);const c=word[pos];
  const shown=word.split('').map((ch,j)=>j===pos?'<span style="color:#ff7b00">_</span>':ch).join('');
  const abc='abcdefghijklmnopqrstuvwxyz'.split('').filter(x=>x!==c&&!word.includes(x));const opts=shuffle([c,...shuffle(abc).slice(0,3)]);
  return{top:`<div class="pe">${E(w.e)}</div><div class="pw" style="letter-spacing:6px">${shown}</div><div class="pq">Chữ nào còn thiếu? <button class="mini" data-say="${ea(w.en)}">🔊</button></div>`,options:opts.map(o=>({label:o,ok:o===c})),sayAfter:w.en}}})}
function typeWord(tid,isDict){setTitle(isDict?'📝 Chính tả':'⌨️ Gõ từ');const src=pool(tid).filter(w=>w.en.length<=12);const d=deck(src,8);
 series(8,(i,total,score,done)=>{const w=d[i];let first=true,hints=0;
  main.innerHTML=`${progHTML(i,total,score)}<div class="prompt">${isDict?`<button class="bigspeak" data-say="${ea(w.en)}">🔊</button><div class="pq">Nghe và gõ lại từ nhé!</div>`:`<div class="pe">${E(w.e)}</div><div class="pv">${w.vi} <button class="mini" data-say="${ea(w.en)}">🔊</button></div><div class="pq">Gõ từ tiếng Anh nhé!</div>`}
  <input class="typein" id="ti" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${'_ '.repeat(w.en.length).trim()}"><div class="feedback" id="fb"></div>
  <div class="row"><button class="btn white" id="hint">💡 Gợi ý</button><button class="btn green big" id="chk">✅ Kiểm tra</button></div></div>`;
  const ti=document.getElementById('ti'),fb=document.getElementById('fb');later(()=>{ti.focus();speak(w.en)},300);
  const chk=()=>{const v=ti.value.trim().toLowerCase();if(!v)return;
   if(v===w.en.toLowerCase()){fb.className='feedback good';fb.textContent='🎉 '+pick(CHEERS);sfx.good();if(first)addStars(2,fb);speak(w.en);ti.disabled=true;document.getElementById('chk').disabled=true;later(()=>done(first),1500)}
   else{first=false;fb.className='feedback bad';fb.textContent='Chưa đúng rồi, thử lại nhé! 🙈';sfx.bad();ti.select()}};
  document.getElementById('chk').onclick=chk;ti.onkeydown=e=>{if(e.key==='Enter')chk()};
  document.getElementById('hint').onclick=()=>{first=false;hints=Math.min(hints+1,w.en.length);ti.value=w.en.slice(0,hints);ti.focus();fb.className='feedback';fb.textContent='💡 '+w.en.slice(0,hints)+'...'};
 },()=>{stopAll();typeWord(tid,isDict)})}
function dictation(tid){typeWord(tid,true)}
function buildSent(){setTitle('🔗 Xếp câu');const d=deck(SENT.filter(s=>s[0].split(' ').length>=3),8);
 series(8,(i,total,score,done)=>{const s=fillN(d[i][0]);const words=s.split(' ');let order;do{order=shuffle(words.map((_,j)=>j))}while(order.every((v,j)=>v===j));
  let chosen=[];let first=true;
  const draw=()=>{main.innerHTML=`${progHTML(i,total,score)}<div class="prompt"><div class="pv">🇻🇳 ${ea(fillN(d[i][1]))}</div><div class="pq">Sắp xếp các từ thành câu đúng! <button class="mini" data-say="${ea(s)}">🔊</button></div>
   <div class="slots" style="min-height:64px">${chosen.map((j,x)=>`<button class="ltile wtile" data-x="${x}" style="background:linear-gradient(145deg,#b48cff,#7b3fe4)">${ea(words[j])}</button>`).join('')||'<span style="color:#c9b6ff;font-size:20px">👇 Chạm vào các từ bên dưới</span>'}</div></div>
   <div class="tiles">${order.map(j=>`<button class="ltile wtile ${chosen.includes(j)?'used':''}" data-j="${j}" style="background:linear-gradient(145deg,${P[j%P.length][0]},${P[j%P.length][1]})">${ea(words[j])}</button>`).join('')}</div><div class="feedback" id="fb"></div>`;
   main.querySelectorAll('.tiles .ltile').forEach(b=>b.onclick=()=>{sfx.flip();chosen.push(+b.dataset.j);check()});
   main.querySelectorAll('.slots .ltile').forEach(b=>b.onclick=()=>{chosen.splice(+b.dataset.x,1);draw()});
  };
  const check=()=>{draw();if(chosen.length===words.length){const ans=chosen.map(j=>words[j]).join(' ');const fb=document.getElementById('fb');
   if(ans===s){fb.className='feedback good';fb.textContent='🎉 '+pick(CHEERS);sfx.good();if(first)addStars(2,fb);speak(s);main.querySelectorAll('.ltile').forEach(x=>x.onclick=null);later(()=>done(first),2000)}
   else{first=false;fb.className='feedback bad';fb.textContent='Chưa đúng thứ tự, thử lại nhé! 🙈';sfx.bad();later(()=>{chosen=[];draw()},1200)}}};
  draw();
 },()=>{stopAll();buildSent()})}

/* ---- Trò chơi ---- */
function secGames(){menu('🎮 Trò chơi',[
 {i:'🃏',t:'Lật thẻ trí nhớ',d:'Tìm cặp hình – chữ',c:P[5],f:()=>topicPicker('🃏 Lật thẻ',memory)},
 {i:'🎈',t:'Bắn bong bóng',d:'Nghe và bắn đúng',c:P[4],f:()=>topicPicker('🎈 Bắn bong bóng',bubbleGame)},
 {i:'⚡',t:'Nhanh tay đúng sai',d:'45 giây thử thách',c:P[1],f:()=>topicPicker('⚡ Nhanh tay',speedGame)},
 {i:'🎈',t:'Cứu bóng bay',d:'Đoán từ bí mật',c:P[0],f:()=>topicPicker('🎈 Cứu bóng bay',hangman)},
])}
function memory(tid){setTitle('🃏 Lật thẻ trí nhớ');const src=pool(tid);const ws=[];for(const w of shuffle(src)){if(ws.length>=6)break;if(!ws.some(x=>x.en===w.en))ws.push(w)}
 const cards=shuffle(ws.flatMap((w,k)=>[{k,type:'e',label:w.e,w},{k,type:'w',label:w.en,w}]));let open=[],lock=false,moves=0,found=0;
 main.innerHTML=`<p class="hint">Lật 2 thẻ: tìm <b>hình</b> và <b>chữ</b> giống nhau! · Lượt: <b id="mv">0</b></p><div class="memgrid">${cards.map((c,j)=>`<div class="mcard" data-j="${j}"><div class="in"><div class="f">❓</div><div class="b ${c.type==='w'?'txt':''}">${c.type==='e'?E(c.label):ea(c.label)}</div></div></div>`).join('')}</div>`;
 main.querySelectorAll('.mcard').forEach(el=>el.onclick=()=>{if(lock||el.classList.contains('open')||el.classList.contains('done'))return;const c=cards[+el.dataset.j];
  el.classList.add('open');sfx.flip();if(c.type==='w')speak(c.w.en);open.push([el,c]);
  if(open.length===2){moves++;document.getElementById('mv').textContent=moves;const[[e1,c1],[e2,c2]]=open;
   if(c1.k===c2.k&&c1.type!==c2.type){lock=true;later(()=>{e1.classList.add('done');e2.classList.add('done');sfx.good();speak(c1.w.en);open=[];lock=false;found++;addStars(1,e2);
     if(found===ws.length)later(()=>{sfx.win();confetti(50);const bonus=moves<=10?5:moves<=14?3:1;addStars(bonus,document.getElementById('mv'));
      main.insertAdjacentHTML('afterbegin',`<div class="result" style="margin-bottom:14px"><h2>🎉 Hoàn thành sau ${moves} lượt!</h2><p>Thưởng thêm ${bonus} ⭐</p><button class="btn pink big" id="mAgain">🔁 Chơi lại</button></div>`);
      document.getElementById('mAgain').onclick=()=>{stopAll();memory(tid)};window.scrollTo(0,0)},700)},500)}
   else{lock=true;later(()=>{e1.classList.remove('open');e2.classList.remove('open');open=[];lock=false},1000)}}})}
function bubbleGame(tid){setTitle('🎈 Bắn bong bóng');const src=pool(tid);const d=deck(src,10);const BC=['#ff9cc4','#9bd0ff','#a7f3c4','#ffe08a','#d3b8ff','#ffb38a'];
 series(10,(i,total,score,done)=>{const w=d[i];const opts=wordOpts(w,src,5);let first=true;
  main.innerHTML=`${progHTML(i,total,score)}<div class="row"><button class="btn pink big" data-say="${ea(w.en)}">🔊 Nghe lại</button></div><div class="bubarea" id="ba"></div>`;
  const ba=document.getElementById('ba');const aw=ba.clientWidth;
  opts.forEach((o,j)=>{const b=document.createElement('div');b.className='bubble';b.innerHTML=E(o.e);
   const slot=(aw-100)/(opts.length-1||1);b.style.left=Math.max(4,Math.min(aw-100,j*slot+(Math.random()*20-10)))+'px';b.style.top=(150+Math.random()*170)+'px';
   b.style.setProperty('--bc',BC[j%BC.length]);b.style.setProperty('--d',(1.6+Math.random()*1.6)+'s');b.style.animationDelay=(-Math.random()*2)+'s';
   b.onclick=()=>{if(o.en===w.en){b.classList.add('popped');sfx.pop();sfx.good();if(first)addStars(1,b);ba.querySelectorAll('.bubble').forEach(x=>x.onclick=null);speak(w.en);later(()=>done(first),1100)}
    else{first=false;b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');sfx.bad();later(()=>b.classList.remove('wrong'),450)}};ba.appendChild(b)});
  later(()=>speak(w.en),350);
 },()=>{stopAll();bubbleGame(tid)})}
function speedGame(tid){setTitle('⚡ Nhanh tay đúng sai');const src=pool(tid);
 main.innerHTML=`<div class="result"><div style="font-size:80px">⚡</div><h2>Thử thách 45 giây!</h2><p>Hình và chữ có khớp nhau không?<br>Đúng bấm ✅ – Sai bấm ❌</p><button class="btn pink big" id="go">🚀 Bắt đầu</button></div>`;
 document.getElementById('go').onclick=()=>{let t=45,score=0,streak=0,cur=null;
  main.innerHTML=`<div class="timer">⏱️ <span id="tm">45</span>s · Điểm: <span id="sc">0</span> <span id="stk"></span></div><div class="tfcard" id="card"></div>
  <div class="row"><button class="btn green tfbtn" id="yes">✅</button><button class="btn pink tfbtn" id="no">❌</button></div>`;
  const nextCard=()=>{const w=pick(src);const match=Math.random()<.5;let show=w;if(!match){show=wordOpts(w,src,2).find(o=>o.en!==w.en)}cur={match};
   const c=document.getElementById('card');c.innerHTML=`<div style="font-size:100px">${E(show.e)}</div><div class="fword" style="color:#3a86ff">${ea(w.en)}</div>`;c.style.animation='none';void c.offsetWidth;c.style.animation='popin .25s'};
  const ans=v=>{if(!cur)return;if(v===cur.match){score++;streak++;sfx.good()}else{streak=0;sfx.bad()}
   document.getElementById('sc').textContent=score;document.getElementById('stk').textContent=streak>=3?'🔥x'+streak:'';nextCard()};
  document.getElementById('yes').onclick=()=>ans(true);document.getElementById('no').onclick=()=>ans(false);nextCard();
  const iv=every(()=>{t--;const tm=document.getElementById('tm');if(tm)tm.textContent=t;if(t<=0){clearInterval(iv);const st=Math.floor(score/3);
   main.innerHTML=`<div class="result"><div style="font-size:80px">🏁</div><h2>Hết giờ!</h2><p>Bé đúng <b>${score}</b> câu<br>Nhận được ${st} ⭐</p><div class="row"><button class="btn pink big" id="again">🔁 Chơi lại</button><button class="btn purple big" id="bk">⬅️ Quay lại</button></div></div>`;
   addStars(st,main.querySelector('h2'));sfx.win();if(score>=10)confetti(40);document.getElementById('again').onclick=()=>{stopAll();speedGame(tid)};document.getElementById('bk').onclick=back}},1000)}}
function hangman(tid){setTitle('🎈 Cứu bóng bay');const src=pool(tid).filter(w=>/^[a-z ]+$/i.test(w.en));const d=deck(src.length?src:ALL.filter(lettersOnly),6);
 series(6,(i,total,score,done)=>{const w=d[i];const word=w.en.toLowerCase();const guessed=new Set();let lives=6,over=false;
  const draw=()=>{const won=word.split('').every(c=>c===' '||guessed.has(c));
   main.innerHTML=`${progHTML(i,total,score)}<div class="prompt"><div class="balloons">${Array.from({length:6},(_,j)=>`<span class="${j>=lives?'gone':''}" style="animation-delay:${j*.3}s">🎈</span>`).join('')}</div>
   <div class="pe" style="font-size:70px">${E(w.e)}</div><div class="pv">Gợi ý: ${w.vi}</div><div class="hword">${word.split('').map(c=>c===' '?'<span class="sp"></span>':`<span>${guessed.has(c)||over?c:''}</span>`).join('')}</div><div class="feedback" id="fb"></div></div>
   <div class="kbd">${'abcdefghijklmnopqrstuvwxyz'.split('').map(c=>`<button class="key ${guessed.has(c)?(word.includes(c)?'hit':'miss'):''}" data-c="${c}" ${guessed.has(c)||over||won?'disabled':''}>${c}</button>`).join('')}</div>`;
   main.querySelectorAll('.key:not([disabled])').forEach(b=>b.onclick=()=>{const c=b.dataset.c;guessed.add(c);if(word.includes(c))sfx.good();else{lives--;sfx.pop();sfx.bad()}
    const nowWon=word.split('').every(ch=>ch===' '||guessed.has(ch));if(lives<=0)over=true;draw();const fb=document.getElementById('fb');
    if(nowWon){fb.className='feedback good';fb.textContent='🎉 Bé đã cứu được bóng bay!';addStars(lives>=4?3:2,fb);speak(w.en);confetti(15);later(()=>done(true),1800)}
    else if(over){fb.className='feedback bad';fb.textContent='Ôi! Từ đúng là: '+w.en;speak(w.en);later(()=>done(false),2200)}})};
  draw();
 },()=>{stopAll();hangman(tid)})}

/* ---- Giao tiếp ---- */
function convHome(){setTitle('💬 Giao tiếp theo tình huống');
 const items=CONV.map((c,k)=>({i:c.i,t:c.vi,d:c.en,c:c.c,f:convSit,a:[k]}));
 items.push({i:'🎲',t:'Ôn tập ngẫu nhiên',d:'Trộn tất cả tình huống',c:['#ff9a9e','#a18cd1'],f:convQuiz,a:[-1]});
 main.innerHTML=`<p class="hint">🌍 Chọn nơi bé muốn đến để luyện nói tiếng Anh nhé!</p>`+tiles(items);bindTiles(items)}
function convSit(sid){const S=CONV[sid];setTitle(S.i+' '+S.vi);
 main.innerHTML=`<div class="convhead" style="--c1:${S.c[0]};--c2:${S.c[1]}"><div class="ci">${S.i}</div><h2>${S.en}</h2><p>${S.vi}</p></div>
 <div class="dlist">${S.d.map((D,k)=>`<div class="dcard"><h3>🎬 Bài ${k+1}: ${D.t}</h3><div class="prev">${ea(fillN(D.l[0][1]))} ...</div><button class="btn pink" data-d="${k}">▶️ Vào học (${D.l.length} câu)</button></div>`).join('')}
 <div class="dcard"><h3>📝 Bài tập tình huống</h3><div class="prev">Chọn câu đáp lại phù hợp</div><button class="btn purple" id="cq">Làm bài tập</button></div></div>`;
 main.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>go(convDialog,sid,+b.dataset.d));document.getElementById('cq').onclick=()=>go(convQuiz,sid)}
function hideTurn(){const t=document.getElementById('turnBox');if(t){t.classList.add('hidden');t.innerHTML=''}}
function convDialog(sid,di){const S=CONV[sid],D=S.d[di];setTitle(S.i+' '+D.t);
 const L=D.l.map(l=>[fillN(l[0]),fillN(l[1]),fillN(l[2]),l[0]]);const sp=[...new Set(L.map(l=>l[0]))];const pitch=n=>[1.3,.85,1.05][sp.indexOf(n)%3];
 main.innerHTML=`<div class="convhead" style="--c1:${S.c[0]};--c2:${S.c[1]};padding:10px"><h2>${S.i} ${D.t}</h2><p>${S.en}</p></div>
 <div class="ctrlbar"><button class="btn pink" id="bL">▶️ Nghe cả bài</button><button class="btn green" id="bS">🗣️ Nói theo từng câu</button><button class="btn white" id="bV">🇻🇳 Nghĩa</button><button class="btn orange" id="bX">⏹️ Dừng</button>
 <div class="lbl">🎭 Đóng vai – bé chọn làm:</div>${sp.map((s,k)=>`<button class="btn purple" data-r="${k}">${AV[L.find(l=>l[0]===s)[3]]||'🙂'} ${ea(s)}</button>`).join('')}</div>
 <div class="chat showvi" id="chat">${L.map((l,k)=>`<div class="bub ${sp.indexOf(l[0])%2?'right':'left'}" id="b${k}"><div class="who">${AV[l[3]]||'🙂'} ${ea(l[0])}</div><div class="en">${ea(l[1])}</div><div class="vi">${ea(l[2])}</div>
 <div class="bact"><button class="mini" data-say="${ea(l[1])}" data-pitch="${pitch(l[0])}">🔊</button><button class="mini" data-m="${k}">🎤</button></div><div class="res" id="r${k}"></div></div>`).join('')}</div>
 <button class="btn purple big wide" id="bQ">📝 Làm bài tập tình huống</button>`;
 const chat=document.getElementById('chat');
 document.getElementById('bV').onclick=()=>chat.classList.toggle('showvi');
 document.getElementById('bX').onclick=()=>{runId++;stopRec();try{speechSynthesis.cancel()}catch(e){}hideTurn();chat.querySelectorAll('.bub').forEach(b=>b.classList.remove('active'))};
 document.getElementById('bQ').onclick=()=>go(convQuiz,sid);
 main.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const k=+b.dataset.m;doListen(L[k][1],document.getElementById('r'+k))});
 const play=(mode,role)=>{const my=++runId;stopRec();hideTurn();let k=0;
  const nextLine=()=>{if(my!==runId)return;chat.querySelectorAll('.bub').forEach(b=>b.classList.remove('active'));
   if(k>=L.length){hideTurn();if(mode!=='listen'){addStars(3,document.getElementById('bQ'));confetti(30);sfx.win();toast('🎉 Bé hoàn thành bài hội thoại!<br>+3 ⭐')}return}
   const l=L[k];const el=document.getElementById('b'+k);el.classList.add('active');el.scrollIntoView({behavior:'smooth',block:'center'});
   const userTurn=()=>{const tb=document.getElementById('turnBox');tb.classList.remove('hidden');
    tb.innerHTML=`<div class="tl">🌟 Đến lượt ${ea(state.name)} nói!</div><div class="tx">${ea(l[1])}</div><div style="color:#7a6a99">${ea(l[2])}</div>
    <div class="row" style="margin:6px 0"><button class="micbtn" id="tMic" style="width:70px;height:70px;font-size:32px">🎤</button><button class="btn" id="tHear">🔊 Nghe mẫu</button><button class="btn white" id="tSkip">⏭️ Bỏ qua</button></div><div id="tRes"></div>`;
    const cont=()=>{if(my!==runId)return;hideTurn();k++;later(nextLine,300)};
    document.getElementById('tHear').onclick=()=>speak(l[1],{pitch:pitch(l[0])});
    document.getElementById('tSkip').onclick=()=>{stopRec();cont()};
    document.getElementById('tMic').onclick=()=>doListen(l[1],document.getElementById('tRes'),st=>{document.getElementById('r'+k).innerHTML=`<div class="srbox">${'⭐'.repeat(st)||'💪'}</div>`;later(cont,1500)},{noRetry:true});
   };
   if(mode==='role'&&l[0]===role)userTurn();
   else speak(l[1],{pitch:pitch(l[0]),onend:()=>{if(my!==runId)return;if(mode==='shadow')userTurn();else{k++;later(nextLine,450)}}});
  };nextLine()};
 document.getElementById('bL').onclick=()=>play('listen');
 document.getElementById('bS').onclick=()=>play('shadow');
 main.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const r=sp[+b.dataset.r];toast(`🎭 Bé đóng vai <b>${ea(r)}</b>!<br>Nghe bạn nói rồi đến lượt bé nhé`,2000);later(()=>play('role',r),1200)});
}
function convQuiz(sid){const sits=sid<0?CONV:[CONV[sid]];setTitle(sid<0?'🎲 Ôn tập giao tiếp':'📝 '+CONV[sid].vi);
 const pairs=[];sits.forEach(S=>S.d.forEach(D=>D.l.forEach((l,k)=>{if(k>0&&l[1].length>6)pairs.push([D.l[k-1],l,S])})));
 const qs=shuffle(pairs).slice(0,sid<0?10:8);
 runQuiz({total:qs.length,gen:i=>{const[p,a,S]=qs[i];const others=shuffle(CONV.filter(c=>c!==S).flatMap(c=>c.d.flatMap(D=>D.l)).filter(l=>l[1].length>12&&l[1]!==a[1])).slice(0,2);
  return{top:`<div class="pe" style="font-size:54px">${S.i} ${AV[p[0]]||'🙂'}</div><div class="pv">${ea(fillN(p[0]))} nói:</div><div class="ps">"${ea(fillN(p[1]))}" <button class="mini" data-say="${ea(p[1])}">🔊</button></div><div class="pv">(${ea(fillN(p[2]))})</div><div class="pq">Bé đáp lại thế nào cho đúng?</div>`,
   say:p[1],cols:1,oc:'txt',options:shuffle([{label:ea(fillN(a[1])),ok:true},...others.map(o=>({label:ea(fillN(o[1])),ok:false}))]),sayAfter:a[1]}}})}

/* ---- Bài học đặc biệt: số, thứ, tháng, đại từ, tần suất ---- */
const DAYS=TOPICS.find(t=>t.id==='days').words.slice(0,7);
const MONTHS=TOPICS.find(t=>t.id==='months').words;
const NUMS=TOPICS.find(t=>t.id==='numbers').words;
const FREQW=TOPICS.find(t=>t.id==='freq').words.slice(0,7);
const numW=n=>NUMS.find(w=>w.e===String(n));
const PRONS=[["I","am","my","Mình / tôi"],["You","are","your","Bạn / các bạn"],["We","are","our","Chúng mình"],["They","are","their","Họ / các bạn ấy"],["He","is","his","Cậu ấy (con trai)"],["She","is","her","Cô ấy (con gái)"],["It","is","its","Nó (con vật, đồ vật)"]];
function practice(types,src,title){setTitle(title);runQuiz({total:10,gen:()=>{let q=null;for(let t=0;t<5&&!q;t++)q=QG[pick(types)](pool(src));return q||QG.meaning(pool(src))}})}
function lessonBtns(btns){return`<div class="row">${btns.map((b,k)=>`<button class="btn ${b[2]||'pink'} big" data-lb="${k}">${b[0]}</button>`).join('')}</div>`}
function bindLB(btns){main.querySelectorAll('[data-lb]').forEach(b=>b.onclick=()=>{sfx.pop();const x=btns[+b.dataset.lb];go(...x[1])})}
function lessonNumbers(){setTitle('🔢 Số đếm');
 const btns=[['🃏 Thẻ học',[flash,'numbers'],'orange'],['🍎 Đếm đồ vật',[practice,['count'],'numbers','🍎 Đếm đồ vật']],['➕ Toán vui',[practice,['math'],'numbers','➕ Toán vui'],'green'],['📝 Luyện tập',[practice,['numListen','numWord','count','math','fillEx'],'numbers','📝 Luyện tập số'],'purple']];
 main.innerHTML=`<div class="lessonbox"><h3>🔢 Số đếm tiếng Anh</h3><p>👆 Chạm vào số để nghe đọc nhé!</p>
 <div class="numgrid">${NUMS.map((w,k)=>`<button data-say="${ea(w.en)}" style="background:linear-gradient(145deg,${P[k%P.length][0]},${P[k%P.length][1]})"><b>${w.e}</b><span>${w.en}</span></button>`).join('')}</div>
 <div class="tip">💡 <b>Mẹo nhớ:</b> số 13 → 19 có đuôi <mark>-teen</mark> (thirteen, fourteen...). Số tròn chục 20, 30, 40... có đuôi <mark>-ty</mark> (twenty, thirty, forty...).<br>👉 Số 21 = twenty-one, 35 = thirty-five, 99 = ninety-nine.
 <div class="row"><button class="btn white" data-say="thirteen, thirty. fourteen, forty. fifteen, fifty.">🔊 Nghe: 13 – 30, 14 – 40, 15 – 50</button><button class="btn white" data-say="one, two, three, four, five, six, seven, eight, nine, ten">🔊 Đếm 1 → 10</button><button class="btn white" data-say="ten, twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety, one hundred">🔊 Đếm 10 → 100</button></div></div></div>`+lessonBtns(btns);bindLB(btns)}
function lessonDays(){setTitle('📅 Thứ trong tuần');const today=(new Date().getDay()+6)%7;
 const btns=[['🃏 Thẻ học',[flash,'days'],'orange'],['📝 Luyện tập',[practice,['day','listenPic','viEn','fillEx'],'days','📝 Luyện tập thứ'],'purple'],['🗓️ Học tháng',[lessonMonths],'green']];
 main.innerHTML=`<div class="lessonbox"><h3>📅 7 ngày trong tuần</h3><p>Hôm nay là <b>${DAYS[today].vi}</b> – <span class="big">Today is ${DAYS[today].en}!</span> <button class="mini" data-say="Today is ${DAYS[today].en}.">🔊</button></p>
 <div class="daylist">${DAYS.map((w,k)=>`<button data-say="${ea(w.en)}" class="${k===today?'today':''}" style="background:linear-gradient(145deg,${P[k%P.length][0]},${P[k%P.length][1]})"><b>${w.e}</b><span>${w.en}</span><small>${w.vi}${k===today?' 📍':''}</small></button>`).join('')}</div>
 <div class="tip">💡 Tên các thứ trong tiếng Anh luôn <b>viết hoa chữ cái đầu</b>: Monday, Tuesday...<br>👉 Dùng <mark>on</mark> trước thứ: <i>on Monday</i>, <i>on Sunday</i>.<br>❓ Hỏi: <i>What day is it today?</i> – Đáp: <i>It's ${DAYS[today].en}.</i>
 <div class="row"><button class="btn white" data-say="${DAYS.map(d=>d.en).join(', ')}">🔊 Đọc cả tuần</button><button class="btn white" data-say="What day is it today? It's ${DAYS[today].en}.">🔊 Hỏi – đáp</button></div></div></div>`+lessonBtns(btns);bindLB(btns)}
function lessonMonths(){setTitle('🗓️ Tháng trong năm');const m=new Date().getMonth();
 const btns=[['🃏 Thẻ học',[flash,'months'],'orange'],['📝 Luyện tập',[practice,['month','listenPic','viEn','fillEx'],'months','📝 Luyện tập tháng'],'purple']];
 main.innerHTML=`<div class="lessonbox"><h3>🗓️ 12 tháng trong năm</h3><p>Tháng này là <b>${MONTHS[m].vi}</b> – <b>${MONTHS[m].en}</b> <button class="mini" data-say="It is ${MONTHS[m].en}.">🔊</button></p>
 <div class="daylist">${MONTHS.map((w,k)=>`<button data-say="${ea(w.en)}" class="${k===m?'today':''}" style="background:linear-gradient(145deg,${P[k%P.length][0]},${P[k%P.length][1]})"><b>${w.e}</b><span>${w.en}</span></button>`).join('')}</div>
 <div class="tip">💡 Tên tháng cũng <b>viết hoa</b>. Dùng <mark>in</mark> trước tháng: <i>in May</i>, <i>in December</i>.<br>❓ <i>When is your birthday?</i> – <i>It's in January.</i>
 <div class="row"><button class="btn white" data-say="${MONTHS.map(d=>d.en).join(', ')}">🔊 Đọc 12 tháng</button></div></div></div>`+lessonBtns(btns);bindLB(btns)}
function lessonPronouns(){setTitle('🙋 Đại từ nhân xưng');const pw=TOPICS.find(t=>t.id==='pronouns').words;
 const btns=[['🃏 Thẻ học',[flash,'pronouns'],'orange'],['📝 Luyện tập',[practice,['pron','be','fillEx'],'pronouns','📝 Luyện đại từ'],'purple']];
 main.innerHTML=`<div class="lessonbox"><h3>🙋 I – You – We – They – He – She – It</h3><p>Đại từ nhân xưng dùng để <b>thay cho tên người, con vật, đồ vật</b>. 👆 Chạm để nghe!</p>
 <table class="ptable"><tr><th></th><th>Đại từ</th><th>+ to be</th><th>Của ...</th><th>Nghĩa</th></tr>${PRONS.map((p,k)=>`<tr data-say="${p[0]} ${p[1]} happy. ${p[2]} book."><td style="font-size:30px">${pw[k].e}</td><td><b>${p[0]}</b></td><td>${p[0]} <mark>${p[1]}</mark></td><td>${p[2]}</td><td>${p[3]}</td></tr>`).join('')}</table>
 <div class="tip">💡 <b>Nhớ nhanh:</b><br>• <mark>I</mark> đi với <b>am</b> → <i>I am happy.</i><br>• <mark>You, We, They</mark> đi với <b>are</b> → <i>They are friends.</i><br>• <mark>He, She, It</mark> đi với <b>is</b> → <i>She is my sister.</i><br>👉 Chữ <b>I</b> luôn viết hoa dù đứng ở đâu trong câu.<br>👉 Tom → <b>He</b> · Lan → <b>She</b> · con mèo → <b>It</b> · Tom và Lan → <b>They</b> · Lan và mình → <b>We</b>
 <div class="row"><button class="btn white" data-say="I am. You are. We are. They are. He is. She is. It is.">🔊 Đọc bảng to be</button></div></div></div>`+lessonBtns(btns);bindLB(btns)}
function lessonFreq(){setTitle('⏱️ Trạng từ tần suất');const fw=TOPICS.find(t=>t.id==='freq').words;
 const btns=[['🃏 Thẻ học',[flash,'freq'],'orange'],['📝 Luyện tập',[practice,['freq','fillEx','viEn','meaning'],'freq','📝 Luyện tần suất'],'purple']];
 const cols=['#22c55e','#84cc16','#eab308','#f97316','#ef4444','#e11d48','#7f1d1d'];
 main.innerHTML=`<div class="lessonbox"><h3>⏱️ Bao lâu làm một lần?</h3><p>Trạng từ tần suất cho biết <b>mình làm việc gì thường xuyên đến đâu</b>. 👆 Chạm để nghe câu ví dụ.</p>
 ${FREQW.map((w,k)=>`<div class="fbar" data-say="${ea(w.en)}. ${ea(w.ex)}"><div class="fl"><b>${w.en}</b><small>${w.vi}</small></div><div class="ft"><div style="width:${Math.max(4,parseInt(w.e))}%;background:${cols[k]}">${w.e}</div></div></div><div class="fexs">💬 ${hl(w.ex,w.en)}</div>`).join('')}
 <div class="tip">💡 <b>Vị trí trong câu:</b><br>• Đứng <mark>TRƯỚC</mark> động từ thường: <i>I <b>always</b> eat breakfast.</i><br>• Đứng <mark>SAU</mark> động từ to be (am/is/are): <i>She is <b>never</b> late.</i><br>❓ Hỏi: <i>How often do you swim?</i> (Bạn bơi bao lâu một lần?)<br>✅ Đáp: <i>I swim once a week.</i> · <i>every day</i> · <i>twice a week</i>
 <div class="row"><button class="btn white" data-say="always, usually, often, sometimes, rarely, seldom, never">🔊 Đọc từ 100% → 0%</button><button class="btn white" data-say="How often do you swim? I swim once a week.">🔊 Hỏi – đáp</button></div></div></div>`+lessonBtns(btns);bindLB(btns)}

/* ---- Bộ tạo câu hỏi (dùng cho luyện tập & đề kiểm tra) ---- */
const TAG={listen:'🎧 Nghe',read:'📖 Đọc',vocab:'📚 Từ vựng',spell:'✏️ Chính tả',gram:'🧠 Ngữ pháp',num:'🔢 Số đếm',time:'📅 Thời gian',conv:'💬 Giao tiếp',story:'📚 Đọc hiểu'};
const NOUNT=['animals','fruits','school','food','clothes','transport','house','nature','jobs','body'];
const NO_A=new Set(['scissors','shoes','socks','pants','gloves','glasses','noodles','rice','milk','water','juice','bread','candy','grass','hair','fire','chicken','TV','pizza','ice cream']);
const PRON_Q=[["___ am eight years old.","I","Mình tám tuổi."],["Lan is my sister. ___ is nine.","She","Lan là chị mình. Chị ấy chín tuổi."],["Tom is my friend. ___ likes football.","He","Tom là bạn mình. Cậu ấy thích bóng đá."],["Look at the cat! ___ is so cute.","It","Nhìn con mèo kìa! Nó dễ thương quá."],["Nam and Hoa are at the zoo. ___ see a lion.","They","Nam và Hoa ở sở thú. Các bạn ấy thấy sư tử."],["My brother and I like pizza. ___ eat it on Sunday.","We","Anh trai và mình thích pizza. Chúng mình ăn vào Chủ nhật."],["Hello Mai! ___ are my best friend.","You","Chào Mai! Bạn là bạn thân nhất của mình."],["My dad is a doctor. ___ works in a hospital.","He","Bố mình là bác sĩ. Bố làm ở bệnh viện."],["Grandma is old but ___ is very strong.","she","Bà đã già nhưng bà rất khỏe."],["I have a new bike. ___ is red.","It","Mình có xe đạp mới. Nó màu đỏ."],["The children are in the playground. ___ are playing.","They","Bọn trẻ ở sân chơi. Chúng đang chơi."],["Mom and I go shopping. ___ buy some apples.","We","Mẹ và mình đi mua sắm. Chúng mình mua táo."],["My teacher is Miss Hoa. ___ is very kind.","She","Cô giáo mình là cô Hoa. Cô rất hiền."],["___ am happy today.","I","Hôm nay mình vui."],["The dog is hungry. ___ wants some food.","It","Con chó đói. Nó muốn ăn."],["Peter is from England. ___ speaks English.","He","Peter đến từ Anh. Cậu ấy nói tiếng Anh."]];
const PRON_R=[["Tom","He"],["Lan","She"],["Tom and Lan","They"],["My mother","She"],["My father","He"],["The dog","It"],["My book","It"],["You and I","We"],["The birds","They"],["My grandfather","He"],["Mai and I","We"],["The table","It"]];
const BE_S=[["I","am"],["You","are"],["We","are"],["They","are"],["He","is"],["She","is"],["It","is"],["My mother","is"],["Tom and Lan","are"],["The cats","are"],["My dog","is"],["Lan","is"],["My friends","are"],["The baby","is"]];
const BE_C=["happy","at home","in the park","very kind","hungry","tired","at school","in the garden"];
const POS_S=[["I","play","football"],["She","eats","rice"],["We","go","to school"],["They","watch","TV"],["He","reads","books"],["My mom","cooks","dinner"],["Tom","drinks","milk"]];
const COUNT_E=['🍎','⭐','🐶','🎈','🚗','🌸','🐟','🍌','⚽','🦆','🧁','🐱'];
const optT=(c,wr)=>shuffle([{label:ea(c),ok:true},...wr.map(x=>({label:ea(x),ok:false}))]);
const spk=t=>`<button class="mini" data-say="${ea(t)}">🔊</button>`;
const others=(arr,x,n)=>shuffle(arr.filter(v=>v!==x)).slice(0,n);
function misspell(w){const s=new Set(),V='aeiou';let tries=0;while(s.size<3&&tries<80){tries++;const a=w.split('');const r=Math.random();
 if(r<.35){const i=Math.floor(Math.random()*(a.length-1));if(a[i]===a[i+1])continue;[a[i],a[i+1]]=[a[i+1],a[i]]}
 else if(r<.7){const idx=a.map((c,i)=>V.includes(c)?i:-1).filter(i=>i>=0);if(!idx.length)continue;const i=pick(idx);a[i]=pick(V.split('').filter(v=>v!==a[i]))}
 else if(r<.85){const i=Math.floor(Math.random()*a.length);a.splice(i,0,a[i])}
 else{if(a.length<5)continue;a.splice(1+Math.floor(Math.random()*(a.length-2)),1)}
 const x=a.join('');if(x!==w)s.add(x)}return[...s]}
const QG={
 listenPic(src){const w=pick(src);return{tag:'listen',q:'Nghe và chọn hình: '+w.en,a:w.en+' ('+w.vi+')',top:`<button class="bigspeak" data-say="${ea(w.en)}">🔊</button><div class="pq">Nghe và chọn hình đúng</div>`,say:w.en,oc:'emo',options:wordOpts(w,src).map(o=>({label:E(o.e),ok:o.en===w.en})),sayAfter:w.en}},
 listenWord(src){const w=pick(src);return{tag:'listen',q:'Nghe và chọn từ: '+w.en,a:w.en,top:`<button class="bigspeak" data-say="${ea(w.en)}">🔊</button><div class="pq">Bé nghe thấy từ nào?</div>`,say:w.en,options:wordOpts(w,src).map(o=>({label:ea(o.en),ok:o.en===w.en})),sayAfter:w.en}},
 readPic(src){const w=pick(src);return{tag:'read',q:'Đọc từ và chọn hình: '+w.en,a:w.en+' ('+w.vi+')',top:`<div class="pw">${ea(w.en)}</div><div class="pq">Chọn hình đúng với từ này</div>`,oc:'emo',options:wordOpts(w,src).map(o=>({label:E(o.e),ok:o.en===w.en})),sayAfter:w.en}},
 meaning(src){const w=pick(src);return{tag:'vocab',q:'"'+w.en+'" nghĩa là gì?',a:w.vi,top:`<div class="pw">${ea(w.en)}</div><div class="pq">Từ này nghĩa là gì? ${spk(w.en)}</div>`,options:wordOpts(w,src).map(o=>({label:ea(o.vi),ok:o.en===w.en})),sayAfter:w.en}},
 viEn(src){const w=pick(src);return{tag:'vocab',q:'"'+w.vi+'" tiếng Anh là gì?',a:w.en,top:`<div class="pe">${E(w.e)}</div><div class="ps">${ea(w.vi)}</div><div class="pq">Tiếng Anh là gì?</div>`,options:wordOpts(w,src).map(o=>({label:ea(o.en),ok:o.en===w.en})),sayAfter:w.en}},
 missing(src){const L=src.filter(w=>lettersOnly(w)&&w.en.length>=3);if(!L.length)return null;const w=pick(L),word=w.en.toLowerCase(),pos=Math.floor(Math.random()*word.length),c=word[pos];
  const abc='abcdefghijklmnopqrstuvwxyz'.split('').filter(x=>!word.includes(x));const shown=word.split('').map((ch,j)=>j===pos?'_':ch).join('');
  return{tag:'spell',q:'Điền chữ còn thiếu: '+shown,a:word,top:`<div class="pe">${E(w.e)}</div><div class="pw" style="letter-spacing:6px">${shown.replace('_','<span style="color:#ff7b00">_</span>')}</div><div class="pq">Chữ nào còn thiếu? ${spk(w.en)}</div>`,options:shuffle([c,...shuffle(abc).slice(0,3)]).map(o=>({label:o,ok:o===c})),sayAfter:w.en}},
 spell(src){const L=src.filter(w=>lettersOnly(w)&&w.en.length>=4);if(!L.length)return null;const w=pick(L),word=w.en.toLowerCase();const ms=misspell(word);if(ms.length<3)return null;
  return{tag:'spell',q:'Chọn từ viết đúng: '+w.vi,a:word,top:`<div class="pe">${E(w.e)}</div><div class="ps">${ea(w.vi)}</div><div class="pq">Từ nào viết ĐÚNG chính tả? ${spk(w.en)}</div>`,options:optT(word,ms),sayAfter:w.en}},
 fillEx(src){const L=src.filter(w=>w.ex&&hasWord(w.ex,w.en));if(!L.length)return null;const w=pick(L);const re=new RegExp('\\b'+reEsc(w.en)+'\\b','i');const s=fillN(w.ex);
  return{tag:'gram',q:'Điền từ: '+s.replace(re,'___'),a:s,top:`<div class="ps">${ea(s).replace(re,'<span class="blank">______</span>')}</div><div class="pv">${ea(w.exvi)}</div><div class="pq">Chọn từ đúng để điền vào chỗ trống</div>`,options:wordOpts(w,src).map(o=>({label:ea(o.en),ok:o.en===w.en})),sayAfter:s}},
 exMean(src){const L=src.filter(w=>w.ex);const w=pick(L);const wr=others(L,w,2).map(x=>x.exvi);
  return{tag:'read',q:'Nghĩa của câu: '+w.ex,a:w.exvi,top:`<div class="ps">${hl(w.ex,w.en)}</div><div class="pq">Câu này nghĩa là gì? ${spk(w.ex)}</div>`,cols:1,oc:'txt',options:optT(w.exvi,wr),sayAfter:w.ex}},
 listenEx(src){const L=src.filter(w=>w.ex);const w=pick(L);const wr=others(L,w,2).map(x=>x.exvi);
  return{tag:'listen',q:'Nghe câu: '+w.ex,a:w.exvi,top:`<button class="bigspeak" data-say="${ea(w.ex)}">🔊</button><div class="pq">Nghe câu và chọn nghĩa đúng</div>`,say:w.ex,cols:1,oc:'txt',options:optT(w.exvi,wr),sayAfter:w.ex}},
 listenSent(){const s=pick(SENT);const wr=others(SENT,s,2).map(x=>fillN(x[1]));
  return{tag:'listen',q:'Nghe câu: '+fillN(s[0]),a:fillN(s[1]),top:`<button class="bigspeak" data-say="${ea(s[0])}">🔊</button><div class="pq">Câu bé nghe được nghĩa là gì?</div>`,say:s[0],cols:1,oc:'txt',options:optT(fillN(s[1]),wr),sayAfter:s[0]}},
 readSent(){const s=pick(SENT);const wr=others(SENT,s,2).map(x=>fillN(x[1]));
  return{tag:'read',q:'Nghĩa của câu: '+fillN(s[0]),a:fillN(s[1]),top:`<div class="ps">${ea(fillN(s[0]))}</div><div class="pq">Câu này nghĩa là gì? ${spk(s[0])}</div>`,cols:1,oc:'txt',options:optT(fillN(s[1]),wr),sayAfter:s[0]}},
 pron(){const set=['I','you','we','they','he','she','it'];
  if(Math.random()<.65){const[s,a,vi]=pick(PRON_Q);const cap=s.startsWith('___');const f=x=>x==='I'?'I':cap?x[0].toUpperCase()+x.slice(1):x.toLowerCase();
   const wr=shuffle(set.filter(x=>x.toLowerCase()!==a.toLowerCase())).slice(0,3).map(f);const full=s.replace('___',f(a));
   return{tag:'gram',q:'Điền đại từ: '+s,a:full,top:`<div class="ps">${ea(s).replace('___','<span class="blank">____</span>')}</div><div class="pv">${ea(vi)}</div><div class="pq">Chọn đại từ đúng</div>`,options:optT(f(a),wr),sayAfter:full}}
  const[n,a]=pick(PRON_R);const wr=shuffle(['He','She','It','They','We'].filter(x=>x!==a)).slice(0,3);
  return{tag:'gram',q:'Thay "'+n+'" bằng đại từ',a:a,top:`<div class="ps">"${ea(n)}" ➜ ❓</div><div class="pq">Dùng đại từ nào để thay thế?</div>`,options:optT(a,wr),sayAfter:n+'. '+a}},
 be(){const[s,a]=pick(BE_S),c=pick(BE_C);const full=`${s} ${a} ${c}.`;
  return{tag:'gram',q:`${s} ___ ${c}.`,a:full,top:`<div class="ps">${ea(s)} <span class="blank">____</span> ${ea(c)}.</div><div class="pq">Chọn am / is / are</div>`,cols:1,options:optT(a,['am','is','are'].filter(x=>x!==a)),sayAfter:full}},
 freq(){const r=Math.random();
  if(r<.35){const w=pick(FREQW);return{tag:'gram',q:'Trạng từ chỉ mức '+w.e,a:w.en,top:`<div class="pw">${E(w.e)}</div><div class="pq">Trạng từ nào chỉ mức tần suất này?</div>`,options:optT(w.en,others(FREQW,w,3).map(x=>x.en)),sayAfter:w.en}}
  if(r<.7){const fq=TOPICS.find(t=>t.id==='freq').words;const w=pick(fq);const re=new RegExp('\\b'+reEsc(w.en)+'\\b','i');
   return{tag:'gram',q:'Điền: '+w.ex.replace(re,'___'),a:w.ex,top:`<div class="ps">${ea(w.ex).replace(re,'<span class="blank">______</span>')}</div><div class="pv">${ea(w.exvi)}</div><div class="pq">Chọn từ đúng</div>`,options:optT(w.en,others(fq,w,3).map(x=>x.en)),sayAfter:w.ex}}
  const adv=pick(['always','never','rarely','usually']);let ok,wr;
  if(Math.random()<.5){const[s,v,o]=pick(POS_S);ok=`${s} ${adv} ${v} ${o}.`;wr=[`${s} ${v} ${adv} ${o}.`,`${s} ${v} ${o} ${adv}.`]}
  else{const[s,b]=pick(BE_S.slice(0,7)),c=pick(BE_C);ok=`${s} ${b} ${adv} ${c}.`;wr=[`${s} ${adv} ${b} ${c}.`,`${s} ${b} ${c} ${adv}.`]}
  return{tag:'gram',q:'Chọn câu đúng vị trí "'+adv+'"',a:ok,top:`<div class="ps">📍 "${adv}"</div><div class="pq">Câu nào đặt trạng từ ĐÚNG vị trí?</div>`,cols:1,oc:'txt',options:optT(ok,wr),sayAfter:ok}},
 day(){const r=Math.floor(Math.random()*4),k=Math.floor(Math.random()*7),d=DAYS[k],nx=DAYS[(k+1)%7],pv=DAYS[(k+6)%7];let ans,top,q;
  if(r===0){ans=nx;q='What day comes after '+d.en+'?';top=`<div class="ps">${q} ${spk(q)}</div><div class="pv">Sau ${d.vi} là thứ mấy?</div>`}
  else if(r===1){ans=pv;q='What day comes before '+d.en+'?';top=`<div class="ps">${q} ${spk(q)}</div><div class="pv">Trước ${d.vi} là thứ mấy?</div>`}
  else if(r===2){ans=d;q=d.vi+' tiếng Anh là gì?';top=`<div class="pe">${E(d.e)}</div><div class="ps">${d.vi}</div><div class="pq">Tiếng Anh là gì?</div>`}
  else{ans=nx;q='Today is '+d.en+'. Tomorrow is ___.';top=`<div class="ps">Today is ${d.en}.<br>Tomorrow is <span class="blank">______</span>.</div><div class="pv">Hôm nay là ${d.vi}. Ngày mai là...?</div>`}
  return{tag:'time',q,a:ans.en,top,options:optT(ans.en,others(DAYS,ans,3).map(x=>x.en)),sayAfter:ans.en}},
 month(){const r=Math.floor(Math.random()*3),k=Math.floor(Math.random()*12),m=MONTHS[k],nx=MONTHS[(k+1)%12];let ans,top,q,say;
  if(r===0){ans=nx;q='What month comes after '+m.en+'?';top=`<div class="ps">${q} ${spk(q)}</div><div class="pv">Sau ${m.vi} là tháng nào?</div>`}
  else if(r===1){ans=m;q=m.vi+' tiếng Anh là gì?';top=`<div class="pe">${E(m.e)}</div><div class="ps">${m.vi}</div><div class="pq">Tiếng Anh là gì?</div>`}
  else{ans=m;q='Nghe tên tháng: '+m.en;say=m.en;top=`<button class="bigspeak" data-say="${ea(m.en)}">🔊</button><div class="pq">Đây là tháng mấy?</div>`;
   return{tag:'listen',q,a:m.vi,top,say,options:optT(m.vi,others(MONTHS,m,3).map(x=>x.vi)),sayAfter:m.en}}
  return{tag:'time',q,a:ans.en,top,options:optT(ans.en,others(MONTHS,ans,3).map(x=>x.en)),sayAfter:ans.en}},
 math(){let a,b,res,sign;if(Math.random()<.6){a=1+Math.floor(Math.random()*10);b=1+Math.floor(Math.random()*Math.min(10,20-a));res=a+b;sign='+'}else{a=5+Math.floor(Math.random()*16);b=1+Math.floor(Math.random()*a);res=a-b;sign='−'}
  const near=shuffle([res-2,res-1,res+1,res+2,res+3].filter(x=>x>=0&&x<=20)).slice(0,3);const say=`${numW(a).en} ${sign==='+'?'plus':'minus'} ${numW(b).en} is ${numW(res).en}`;
  return{tag:'num',q:`${a} ${sign} ${b} = ?`,a:numW(res).en,top:`<div class="pw">${a} ${sign} ${b} = ?</div><div class="pq">Kết quả bằng tiếng Anh là?</div>`,options:optT(numW(res).en,near.map(x=>numW(x).en)),sayAfter:say}},
 numWord(){const w=pick(NUMS);return{tag:'num',q:'Số "'+w.en+'" là số nào?',a:w.e,top:`<div class="pw">${ea(w.en)}</div><div class="pq">Đây là số mấy? ${spk(w.en)}</div>`,oc:'emo',options:optT(w.e,others(NUMS,w,3).map(x=>x.e)),sayAfter:w.en}},
 numListen(){const w=pick(NUMS);return{tag:'listen',q:'Nghe số: '+w.en,a:w.e,top:`<button class="bigspeak" data-say="${ea(w.en)}">🔊</button><div class="pq">Bé nghe thấy số mấy?</div>`,say:w.en,oc:'emo',options:optT(w.e,others(NUMS.filter(x=>Math.abs(+x.e-+w.e)<=40),w,3).map(x=>x.e)),sayAfter:w.en}},
 count(){const n=1+Math.floor(Math.random()*12),e=pick(COUNT_E);const near=shuffle([n-2,n-1,n+1,n+2,n+3].filter(x=>x>=1&&x<=20)).slice(0,3);
  return{tag:'num',q:'Đếm '+n+' '+e,a:numW(n).en,top:`<div class="countbox">${e.repeat(n)}</div><div class="pq">How many? – Có bao nhiêu? ${spk('How many?')}</div>`,options:optT(numW(n).en,near.map(x=>numW(x).en)),sayAfter:numW(n).en}},
 aan(){const L=ALL.filter(w=>NOUNT.includes(w.t)&&!NO_A.has(w.en)&&lettersOnly(w));const w=pick(L);const art=/^[aeiou]/i.test(w.en)?'an':'a';
  return{tag:'gram',q:'___ '+w.en,a:art+' '+w.en,top:`<div class="pe">${E(w.e)}</div><div class="pw"><span class="blank">___</span> ${ea(w.en)}</div><div class="pq">Chọn "a" hay "an"? <small>(an đứng trước từ bắt đầu bằng a, e, i, o, u)</small></div>`,options:optT(art,[art==='a'?'an':'a']),sayAfter:art+' '+w.en}},
 conv(){const S=pick(CONV),D=pick(S.d);const k=1+Math.floor(Math.random()*(D.l.length-1));const p=D.l[k-1],a=D.l[k];if(a[1].length<7)return null;
  const wr=shuffle(CONV.filter(c=>c!==S).flatMap(c=>c.d.flatMap(x=>x.l)).filter(l=>l[1].length>12)).slice(0,2).map(l=>fillN(l[1]));
  return{tag:'conv',q:S.vi+': "'+fillN(p[1])+'"',a:fillN(a[1]),top:`<div class="pe" style="font-size:50px">${S.i} ${AV[p[0]]||'🙂'}</div><div class="pv">${S.vi} · ${ea(fillN(p[0]))} nói:</div><div class="ps">"${ea(fillN(p[1]))}" ${spk(p[1])}</div><div class="pq">Bé đáp lại thế nào?</div>`,say:p[1],cols:1,oc:'txt',options:optT(fillN(a[1]),wr),sayAfter:a[1]}},
 story(){const S=pick(STORIES),q=pick(S.q);
  return{tag:'story',q:S.t+' – '+q[0],a:q[2][0],top:`<div class="storymini"><b>${S.e} ${S.t}</b> ${spk(S.en.join(' '))}<br>${ea(S.en.join(' '))}</div><div class="ps" style="font-size:22px">${ea(q[0])}</div><div class="pv">${ea(q[1])}</div>`,cols:1,oc:'txt',options:shuffle(q[2].map((o,j)=>({label:ea(o),ok:j===0}))),sayAfter:q[2][0]}}
};

/* ---- Đề kiểm tra ---- */
function hashStr(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function withSeed(seed,fn){const r=Math.random;Math.random=mulberry(seed);try{return fn()}finally{Math.random=r}}
const LV1=['listenPic','readPic','meaning','viEn','listenWord','count','numListen'];
const LV2=LV1.concat(['missing','spell','fillEx','exMean','pron','be','day','math','aan','listenSent','readSent']);
const LV3=LV2.concat(['listenEx','conv','story','freq','month','numWord','conv','story']);
const WORDT=['listenPic','readPic','meaning','viEn','listenWord','missing','spell','fillEx','exMean','listenEx'];
const TEXTRA={numbers:['math','count','numWord','numListen'],days:['day','day'],months:['month','month'],pronouns:['pron','pron','be','be'],freq:['freq','freq','freq']};
const SPEC=[['listen','🎧','Đề Nghe',['listenPic','listenWord','listenEx','listenSent','numListen']],['gram','🧠','Đề Ngữ pháp',['pron','be','aan','freq','fillEx']],['conv','💬','Đề Giao tiếp',['conv']],['read','📖','Đề Đọc hiểu',['story','readSent','exMean','readPic','meaning']],['time','🔢','Đề Số & Thời gian',['day','month','math','count','numWord','numListen']],['spell','✏️','Đề Chính tả',['spell','missing','fillEx']]];
const LEVELS={easy:{n:15,types:LV1,count:30,start:1,name:'Dễ',i:'🌱'},mid:{n:20,types:LV2,count:40,start:31,name:'Vừa',i:'🌟'},hard:{n:25,types:LV3,count:30,start:71,name:'Khó',i:'🔥'}};
const TESTS={};
Object.entries(LEVELS).forEach(([lv,L])=>{for(let k=0;k<L.count;k++){const num=L.start+k;TESTS['g'+num]={id:'g'+num,title:`Đề số ${num} (${L.name})`,short:'Đề '+num,n:L.n,types:L.types,src:'all',next:k<L.count-1||lv!=='hard'?'g'+(num+1):null}}});
TOPICS.forEach(t=>{for(let j=1;j<=3;j++)TESTS[`t_${t.id}_${j}`]={id:`t_${t.id}_${j}`,title:`${t.vi} – Đề ${j}`,short:'Đề '+j,n:15,types:WORDT.concat(TEXTRA[t.id]||[]),src:t.id,next:j<3?`t_${t.id}_${j+1}`:null}});
SPEC.forEach(([id,ic,nm,types])=>{for(let j=1;j<=10;j++)TESTS[`s_${id}_${j}`]={id:`s_${id}_${j}`,title:`${nm} số ${j}`,short:'Đề '+j,n:15,types,src:'all',next:j<10?`s_${id}_${j+1}`:null}});
function genQs(T){const src=pool(T.src||'all');let types=[];while(types.length<T.n)types=types.concat(shuffle(T.types));types=shuffle(types.slice(0,T.n));const seen=new Set(),out=[];
 for(const ty of types){let q=null;for(let t=0;t<8;t++){const c=QG[ty](src);if(c&&!seen.has(c.q)){q=c;break}}if(!q)q=QG.meaning(src);seen.add(q.q);out.push(q)}return out}
const bestOf=id=>{const b=load('tests',{});return b[id]};
const scoreCls=s=>s==null?'':s>=9?'s9':s>=7?'s7':s>=5?'s5':'s0';
function testBtns(ids){return`<div class="tgrid">${ids.map(id=>{const b=bestOf(id);return`<button class="tbtn ${scoreCls(b)}" data-tid="${id}">${TESTS[id].short}<small>${b==null?'Chưa làm':b+' điểm'}</small></button>`}).join('')}</div>`}
function bindTests(){main.querySelectorAll('[data-tid]').forEach(b=>b.onclick=()=>{sfx.pop();go(testIntro,b.dataset.tid)})}
function testHome(){setTitle('📝 Bài kiểm tra');const b=load('tests',{});const done=Object.keys(b).filter(k=>TESTS[k]);const avg=done.length?(done.reduce((s,k)=>s+b[k],0)/done.length).toFixed(1):'–';
 const items=[{i:'🌱',t:'Đề Dễ',d:'30 đề · 15 câu',c:P[3],f:testList,a:['easy']},{i:'🌟',t:'Đề Vừa',d:'40 đề · 20 câu',c:P[1],f:testList,a:['mid']},{i:'🔥',t:'Đề Khó',d:'30 đề · 25 câu',c:P[6],f:testList,a:['hard']},
  {i:'📚',t:'Đề theo chủ đề',d:TOPICS.length*3+' đề',c:P[4],f:testRows,a:['topic']},{i:'🎯',t:'Đề chuyên đề',d:'Nghe · Ngữ pháp · Giao tiếp...',c:P[5],f:testRows,a:['spec']},{i:'🎲',t:'Đề ngẫu nhiên',d:'Mỗi lần một đề mới',c:['#ff9a9e','#a18cd1'],f:randomTest}];
 main.innerHTML=`<div class="hero"><div class="mascot">📝</div><div><h1>Thi thử nào!</h1><p>Có tất cả <b>${Object.keys(TESTS).length}</b> đề kiểm tra</p><p>✅ Đã làm: <b>${done.length}</b> đề · Điểm trung bình: <b>${avg}</b></p></div></div>`+tiles(items);bindTiles(items)}
function testList(lv){const L=LEVELS[lv];setTitle(`${L.i} Đề ${L.name}`);const ids=Array.from({length:L.count},(_,k)=>'g'+(L.start+k));
 main.innerHTML=`<p class="hint">Mỗi đề có <b>${L.n} câu</b> – chấm điểm thang 10. Màu ô cho biết điểm cao nhất bé đạt được.</p>${testBtns(ids)}`;bindTests()}
function testRows(kind){setTitle(kind==='topic'?'📚 Đề theo chủ đề':'🎯 Đề chuyên đề');
 const rows=kind==='topic'?TOPICS.map(t=>[t.i,t.vi,[1,2,3].map(j=>`t_${t.id}_${j}`)]):SPEC.map(s=>[s[1],s[2],Array.from({length:10},(_,j)=>`s_${s[0]}_${j+1}`)]);
 main.innerHTML=rows.map(r=>`<div class="trow"><div class="trh">${r[0]} ${r[1]}</div>${testBtns(r[2])}</div>`).join('');bindTests()}
function randomTest(){const id='r'+Date.now();TESTS[id]={id,title:'Đề ngẫu nhiên',short:'🎲',n:20,types:LV3,src:'all',next:null,rand:true};go(testIntro,id)}
function testIntro(id){const T=TESTS[id];setTitle('📝 '+T.title);const b=bestOf(id);
 main.innerHTML=`<div class="result"><div style="font-size:80px">📝</div><h2>${T.title}</h2><p>Gồm <b>${T.n} câu hỏi</b>: nghe, đọc, từ vựng, ngữ pháp...<br>Mỗi câu chỉ được chọn <b>1 lần</b> thôi nhé!<br>${b!=null?`🏅 Điểm cao nhất: <b>${b}</b>`:'Bé chưa làm đề này.'}</p>
 <p style="font-size:16px">🔊 Bật loa để nghe các câu luyện nghe nhé.</p><button class="btn pink big" id="start">🚀 Bắt đầu làm bài</button></div>`;
 document.getElementById('start').onclick=()=>{sfx.pop();stopAll();runTest(id)}}
function runTest(id){const T=TESTS[id];setTitle('📝 '+T.title);const qs=withSeed(hashStr(T.rand?id+Math.random():id),()=>genQs(T));let i=0,score=0;const wrong=[];const my=runId;
 const next=()=>{if(my!==runId)return;if(i>=qs.length)return testResult(T,score,qs.length,wrong);const q=qs[i];
  main.innerHTML=`${progHTML(i,qs.length,score)}<div class="qtag">${TAG[q.tag]||''}</div><div class="prompt">${q.top}</div><div class="opts cols${q.cols||2}">${q.options.map((o,k)=>`<button class="opt ${q.oc||''}" data-k="${k}">${o.label}</button>`).join('')}</div><div class="row" id="tnx"></div>`;
  if(q.say)later(()=>speak(q.say),350);
  main.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=q.options[+b.dataset.k];main.querySelectorAll('.opt').forEach(x=>x.disabled=true);
   const go2=()=>{i++;next()};
   if(o.ok){b.classList.add('ok');sfx.good();score++;if(q.sayAfter)later(()=>speak(q.sayAfter),200);later(go2,q.sayAfter?1700:1000)}
   else{b.classList.add('bad');sfx.bad();main.querySelectorAll('.opt').forEach((x,k)=>{if(q.options[k].ok)x.classList.add('ok')});wrong.push(q);if(q.sayAfter)later(()=>speak(q.sayAfter),500);
    const nx=document.getElementById('tnx');nx.innerHTML=`<button class="btn orange big">Câu tiếp ▶</button>`;nx.firstChild.onclick=()=>{sfx.pop();go2()}}})};
 next()}
function testResult(T,score,n,wrong){const pt=Math.round(score/n*100)/10;
 if(!T.rand){const b=load('tests',{});if(b[T.id]==null||pt>b[T.id])b[T.id]=pt;save('tests',b)}
 const md=pt>=9?['🥇','Xuất sắc! Bé giỏi quá!']:pt>=7?['🥈','Giỏi lắm! Cố thêm chút nữa nhé!']:pt>=5?['🥉','Khá tốt! Ôn lại các câu sai nhé!']:['💪','Không sao! Luyện thêm rồi làm lại nhé!'];
 main.innerHTML=`<div class="result"><div style="font-size:84px">${md[0]}</div><div class="bigscore">${pt}<small>/10</small></div><h2>${md[1]}</h2><p>Đúng <b>${score}/${n}</b> câu</p>
 <div class="row"><button class="btn pink big" id="again">🔁 Làm lại</button>${T.next?'<button class="btn green big" id="nextT">Đề tiếp ▶</button>':''}<button class="btn purple big" id="bk">⬅️ Danh sách đề</button></div></div>
 ${wrong.length?`<div class="sectionhead">📌 Xem lại ${wrong.length} câu sai</div>${wrong.map(q=>`<div class="rev"><span class="qtag">${TAG[q.tag]||''}</span> ${ea(q.q)}<br>✅ Đáp án: <b>${ea(q.a)}</b> ${q.sayAfter?spk(q.sayAfter):''}</div>`).join('')}`:'<p class="hint">🎉 Bé không sai câu nào!</p>'}`;
 addStars(Math.ceil(score/2),main.querySelector('.bigscore'));if(pt>=7){sfx.win();confetti(pt>=9?60:30)}speak(pt>=7?'Excellent!':'Good try!');
 document.getElementById('again').onclick=()=>{stopAll();runTest(T.id)};document.getElementById('bk').onclick=back;
 const nb=document.getElementById('nextT');if(nb)nb.onclick=()=>{stack.pop();go(testIntro,T.next)}}


/* ---- Thành tích ---- */
function achievements(){setTitle('🏆 Thành tích của bé');const cur=[...BADGES].reverse().find(b=>state.stars>=b[0]);const nxt=BADGES.find(b=>state.stars<b[0]);
 main.innerHTML=`<div class="namebox"><div style="font-size:70px">${cur?cur[1]:'🥚'}</div><h2 style="margin:0;color:#ff3d7f">⭐ ${state.stars} ngôi sao</h2><p style="margin:4px 0;color:#7a6a99">${cur?'Danh hiệu: <b>'+cur[2]+'</b>':'Hãy bắt đầu học để nhận huy hiệu nhé!'}${nxt?`<br>Còn <b>${nxt[0]-state.stars}</b> ⭐ nữa để nhận ${nxt[1]} ${nxt[2]}`:''}</p>
 <div style="margin-top:10px">👧 Tên của bé: <input id="nm" class="typein" style="font-size:24px;max-width:260px;display:inline-block;margin:4px" value="${ea(state.name)}" maxlength="20"> <button class="btn green" id="svn">💾 Lưu</button></div></div>
 <div class="badges">${BADGES.map(b=>`<div class="bdg ${state.stars>=b[0]?'':'lock'}"><div class="bi">${b[1]}</div><b>${b[2]}</b><small>${b[0]} ⭐</small></div>`).join('')}</div>
 <div class="row" style="margin-top:20px"><button class="btn white" id="rst">♻️ Đặt lại số sao</button></div>`;
 document.getElementById('svn').onclick=()=>{const v=document.getElementById('nm').value.trim();if(v){state.name=v;save('name',v);toast('Đã lưu tên: '+ea(v)+' 💖');speak('Hello '+v+'!')}};
 document.getElementById('rst').onclick=()=>{const b=document.getElementById('rst');if(b.dataset.c){state.stars=0;save('stars',0);updStars();achievements()}else{b.dataset.c=1;b.textContent='⚠️ Bấm lần nữa để xác nhận'}};
}

/* ---- Khởi động ---- */
function welcome(edit){setTitle(edit?'✏️ Đổi tên':'👋 Chào mừng bé!');
 main.innerHTML=`<div class="result"><div class="mascot" style="font-size:96px">🦉</div><h2>${edit?'Bé muốn đổi tên à?':'Xin chào! Mình là cú Hoot 🦉'}</h2>
 <p>${edit?'Nhập tên mới của bé nhé:':'Bé tên là gì nhỉ? Nhập tên để Hoot gọi bé nhé!'}</p>
 <input id="wName" class="typein" maxlength="20" placeholder="Tên của bé" autocomplete="off" value="${ea(state.name)}">
 <div class="feedback bad" id="wErr"></div><button class="btn pink big" id="wGo">${edit?'💾 Lưu tên':'🚀 Bắt đầu học thôi!'}</button>
 ${edit?'':'<p style="font-size:15px;margin-top:14px">🔒 Tên chỉ được lưu trên máy này, lần sau bé không cần nhập lại.</p>'}</div>`;
 const inp=document.getElementById('wName');setTimeout(()=>inp.focus(),200);
 const ok=()=>{const v=inp.value.trim().replace(/\s+/g,' ');if(!v){document.getElementById('wErr').textContent='Bé nhập tên vào ô nhé 😊';sfx.bad();return}
  state.name=v;save('name',v);sfx.win();confetti(30);speak('Hello '+v+'! Nice to meet you!',{pitch:1.3});later(goHome,900)};
 document.getElementById('wGo').onclick=ok;inp.onkeydown=e=>{if(e.key==='Enter')ok()}}
updStars();updSlow();if(state.name)go(home);else go(welcome);
document.addEventListener('click',()=>{try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}},{once:true});
