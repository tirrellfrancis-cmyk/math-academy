'use strict';
const $=id=>document.getElementById(id),main=$('main'),key='academy-v1';
const mod=['','Coordinate plane & lines','Geometry & measurement','Trigonometry','Words into algebra','Polynomials & quadratics','Functions & graphing'];
const desc=['','Plot points, measure slope and write equations.','Find areas, explore solids and measure angles.','Connect triangles, circles and waves.','Turn a sentence into a rule you can solve.','Expand, factor and find roots.','Compare graphs, follow inputs and solve systems.'];
const colors=['','#d5ede6','#ffe8bb','#e5e0fa','#d9e9ff','#f9ded8','#d8f0f4'];
const defaults={size:'100',hold:true,stepmode:false,space:false,contrast:false,focusmode:false};
let state={prefs:{...defaults},positions:{},done:{},saved:{},last:''},stop=()=>{},active=null;
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('privacy').textContent='Storage is unavailable. Your place is kept while this page is open.'}}
function prefs(){
 document.documentElement.style.fontSize=state.prefs.size+'%';
 $('size').value=state.prefs.size;
 for(const p in defaults)if(p!=='size'){$(p).checked=!!state.prefs[p];document.body.classList.toggle(p==='focusmode'?'focus':p,!!state.prefs[p])}
 for(let p of ['stepmode','hold','focusmode'])if($('quick'+p))$('quick'+p).setAttribute('aria-pressed',String(state.prefs[p]));
}
$('options').onclick=()=>$('tools').showModal();
for(let p in defaults)$(p).onchange=()=>{state.prefs[p]=p==='size'?$(p).value:$(p).checked;prefs();save()};
$('reset').onclick=()=>{state.prefs={...defaults};save();prefs()};
$('clear').onclick=()=>{if(confirm('Clear saved lessons, practice results and video positions on this browser?')){stop();state={prefs:state.prefs,positions:{},done:{},saved:{},last:''};save();location.hash='home';route();$('notice').textContent='Progress cleared.'}};
function el(tag,text,cl){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cl)e.className=cl;return e}
function link(label,to,cl=''){const e=el('a',label,cl);e.href='#'+to;return e}
function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function art(i,big=false){
 const ink=big?'#f2ffff':'#173f50',mint=big?'#7df3cd':'#006659',sun=big?'#ffce79':'#9c380d';
 const paths=['','M20 105H213 M54 13V125 M32 100L190 23','M53 47L124 18 185 45 115 76Z M53 47V96L115 124 185 94V45 M115 76V124','M30 110L185 22V110Z M165 110V90H185 M70 110Q70 95 65 90','','M27 66H211 M120 10V125 M48 12Q120 207 192 12','M17 69H221 M120 13V124 M21 105L210 22 M32 20L202 110'];
 const accent=['','M54 89H157V39','M53 47L115 76 185 45','M30 110H185','', 'M48 12Q120 207 192 12','M21 105L210 22'];
 return '<svg aria-hidden="true" viewBox="0 0 240 140" style="background:'+(big?'transparent':colors[i])+'"><defs><pattern id="g'+i+big+'" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" stroke="'+ink+'" opacity=".16" fill="none"/></pattern></defs><rect width="240" height="140" fill="url(#g'+i+big+')"/><g fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.2"><path stroke="'+ink+'" d="'+paths[i]+'"/><path stroke="'+mint+'" d="'+accent[i]+'"/></g>'+(i===4?'<text fill="'+ink+'" x="120" y="84" text-anchor="middle" font-family="Georgia" font-size="44">2x + 5</text>':'')+(i===1?'<g fill="'+sun+'"><circle cx="54" cy="89" r="5"/><circle cx="157" cy="39" r="5"/></g><g fill="'+mint+'" font-size="12" font-weight="bold"><text x="86" y="83">run</text><text x="165" y="65">rise</text></g>':'')+'</svg>'
}
function home(){
 const last=lessons.find(d=>d.code===state.last);
 main.innerHTML='<section class="hero"><div><div class="eyebrow">Mathematics masterclass · 53 lessons</div><h1>Learn maths at your own pace.</h1><p>Watch a worked example, replay one step or try a question on your own.</p><div class="actions" id="begin"></div></div>'+art(1,true)+'</section><section class="section"><div class="line"><h2>Explore by topic</h2><a href="#library">All lessons →</a></div><div id="topics" class="grid"></div></section>';
 $('begin').append(link(last?'Continue · '+last.title:'Start with plotting points →',last?.code||'1.01','btn'),link('Search lessons','library'));
 for(let i=1;i<=6;i++){const a=link('','module-'+i,'module');a.innerHTML=art(i);a.append(el('span','MODULE 0'+i,'eyebrow'),el('strong',mod[i]),el('span',desc[i]),el('span',lessons.filter(x=>+x.code[0]===i).length+' lessons →','tag'));$('topics').append(a)}
}
function library(mode){
 const practice=mode==='practice',m=mode.startsWith('module-')?+mode.slice(-1):0;
 main.innerHTML='<a class="crumb" href="#home">← Home</a><h1>'+(practice?'Practice centre':'Find a lesson')+'</h1><p>'+(practice?'Try one question at a time. Use a hint whenever you need one.':'Choose a topic or search for a skill. Each video takes about nine minutes.')+'</p><div class="search"><label>Search<input type="search" id="query" placeholder="Try slope, area or factoring"></label><label>Topic<select id="category"></select></label><button id="saved" aria-pressed="false">Saved only</button><button id="all">Reset filters</button></div><div id="count" role="status"></div><section id="results" aria-label="Matching lessons" class="grid"></section>';
 mod.forEach((n,i)=>$('category').add(new Option(n||'All topics',i)));$('category').value=m;
 let only=false;
 function filter(){
  const category=+$('category').value,q=$('query').value.toLowerCase().trim().split(/\s+/);
  let found=lessons.filter((d,i)=>{
   const str=[d.title,d.code,mod[d.code[0]],d.goal,...d.segments.map(x=>x[2]),checks[i][0]].join(' ').toLowerCase();
   return (!only||state.saved[d.code])&&(!category||category===+d.code[0])&&q.every(w=>str.includes(w))
  });
  $('count').textContent=found.length?found.length+(found.length===1?' lesson':' lessons'):'No matches. Try a shorter search or reset the filters.';
  $('results').replaceChildren();
  for(let d of found){
   const a=link('',(practice?'try-':'')+d.code,'lesson');
   a.append(el('span',d.code+' · '+mod[d.code[0]]+(state.saved[d.code]?' · Saved':''),'eyebrow'),el('strong',d.title),el('span',d.goal),el('span',(practice?(state.done[d.code]?'Practise again':'Try a question'):(state.positions[d.code]?'Continue at '+clock(state.positions[d.code]):'Watch · '+clock(d.time)))+' →','tag'));$('results').append(a)
  }
 }
 $('query').oninput=filter;$('category').onchange=filter;$('saved').onclick=()=>{only=!only;$('saved').setAttribute('aria-pressed',String(only));filter()};
 $('all').onclick=()=>{$('category').value=0;$('query').value='';only=false;$('saved').setAttribute('aria-pressed','false');filter()};filter()
}
function quiz(i){
 const d=lessons[i],[question,right,b,c,hint,why]=checks[i];
 main.innerHTML='<a href="#practice">← All practice</a><section class="panel quiz"><div class="eyebrow"></div><h1 style="font-size:1.8rem"></h1><p>Choose one answer. Take all the time you need.</p><div id="answers"></div><div class="actions"><button id="hint">Show hint</button><button id="explain">Show worked answer</button></div><p class="feedback" id="feedback" role="status"></p><div class="actions" id="links"></div></section>';
 main.querySelector('.eyebrow').textContent=d.code+' · '+d.title;main.querySelector('h1').textContent=question;
 const choices=[right,b,c];for(let n=0;n<(i*7+2)%3;n++)choices.push(choices.shift());
 for(let a of choices){let button=el('button',a,'answer');button.onclick=()=>{
  if(a===right){$('feedback').textContent='Correct. '+why;state.done[d.code]=true;save()}
  else $('feedback').textContent='Try again. '+hint
 };$('answers').append(button)}
 $('hint').onclick=()=>{$('feedback').textContent=hint};$('explain').onclick=()=>{$('feedback').textContent=right+'. '+why};
 $('links').append(link('Watch this lesson',d.code,'btn'),link(i===52?'All practice':'Next question →',i===52?'practice':'try-'+lessons[i+1].code,'btn primary'))
}
function watch(i){
 const d=lessons[i],s=d.segments;
 main.innerHTML='<a href="#library" class="crumb">← All lessons</a><div class="eyebrow" id="topic"></div><h1 style="font-size:clamp(1.7rem,3vw,2.6rem)"></h1><p id="goal"></p><div class="player"><section aria-label="Lesson player"><video controls playsinline preload="metadata" id="film" aria-label="Captioned lesson"></video><p id="issue" role="status"></p><div class="actions"><button id="prev">Previous step</button><button id="replay">Replay step</button><button id="next" class="primary">Next step →</button></div><div id="step"><div id="phase"></div><div id="math"></div><div id="cue"></div><div id="waiting" role="status"></div></div><div class="actions"><button id="quickstepmode">One step at a time</button><button id="quickhold">Wait before answers</button><button id="quickfocusmode">Focus mode</button></div><div class="actions"><label for="rate">Speed</label><select id="rate"><option value=".5">0.5×</option><option value=".75">0.75×</option><option selected value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select><button id="restart">Start over</button><button id="bookmark"></button></div><a id="file">Open MP4 directly</a></section><aside class="extras panel"><label for="chapters">Jump to a section</label><select id="chapters"></select><h2>Key ideas</h2><div id="vocab"></div><div id="practiceLink"></div></aside></div><details><summary>Transcript & worked steps · Includes answers</summary><p>Choose a line to play it. Use Reading tools to enlarge the text.</p><div id="trans" class="trans"></div></details><div id="bottom" class="actions"></div>';
 $('topic').textContent=d.code+' · '+mod[d.code[0]];main.querySelector('h1').textContent=d.title;$('goal').textContent=d.goal;
 const video=$('film');active=video;video.poster='posters/'+d.code+'.jpg';video.src=d.file;
 const cc=el('track');cc.kind='captions';cc.label='English';cc.srclang='en';cc.src='captions/'+d.code+'.vtt';video.append(cc);
 $('file').href=d.file;video.setAttribute('aria-label',d.title+' with English captions');
 for(const [t,c] of d.chapters)$('chapters').add(new Option(clock(t)+' · '+c,t));
 for(const r of s.filter(x=>x[4]==='Read the model'))$('vocab').append(el('p',r[3]));
 $('practiceLink').append(link('Practise this skill →','try-'+d.code,'btn primary wide'));
 $('bottom').append(link('Practice question','try-'+d.code,'btn'),link(i===52?'Return home':'Next lesson →',i===52?'home':lessons[i+1].code,'btn primary'));
 let pos=-1,pausedAt=-1,lastSave=-1,alive=true;
 function storeTime(){
  if(!alive||!video.readyState)return;
  let t=Math.floor(video.currentTime);state.last=d.code;state.positions[d.code]=t>d.time-2?0:t;save();lastSave=t
 }
 function update(){
  if(!alive)return;
  const t=video.currentTime;let j=s.findLastIndex(x=>x[0]<=t+.005);if(j<0)j=0;
  if(j!==pos){
   pos=j;const r=s[j];$('phase').textContent=(j+1)+' of '+s.length+' · '+r[4];$('math').textContent=r[3];$('cue').textContent=r[2]===r[3]?'':r[2];$('waiting').textContent='';
   $('prev').disabled=!j;$('next').disabled=j===s.length-1;
   $('chapters').selectedIndex=Math.max(0,d.chapters.findLastIndex(x=>x[0]<=t+.005))
  }
  if(!video.paused&&!video.seeking&&j<s.length-1&&pausedAt!==j&&t>=s[j][1]&&
   (state.prefs.stepmode||(state.prefs.hold&&s[j+1][0]-s[j][1]>=8))){
    pausedAt=j;video.pause();$('waiting').textContent='Paused. Choose Next step when you’re ready.'
  }
  if(!video.paused&&Math.abs(t-lastSave)>=4)storeTime()
 }
 function seek(t){
  pausedAt=-1;$('waiting').textContent='';video.currentTime=t;update();video.play().catch(e=>{if(e.name!=='AbortError'&&alive)$('issue').textContent='Press Play or open the MP4 directly.'})
 }
 function mark(){let v=!!state.saved[d.code];$('bookmark').textContent=v?'Saved':'Save lesson';$('bookmark').setAttribute('aria-pressed',String(v))}
 $('bookmark').onclick=()=>{state.saved[d.code]=!state.saved[d.code];save();mark()};mark();
 $('chapters').onchange=e=>seek(+e.target.value);$('rate').onchange=e=>video.playbackRate=+e.target.value;
 $('restart').onclick=()=>seek(0);$('prev').onclick=()=>seek(s[Math.max(0,pos-1)][0]);$('replay').onclick=()=>seek(s[pos][0]);$('next').onclick=()=>{if(s[pos+1])seek(s[pos+1][0])};
 for(let p of ['stepmode','hold','focusmode'])$('quick'+p).onclick=()=>{state.prefs[p]=!state.prefs[p];prefs();save()};
 s.forEach(([t,end,spoken,math,h])=>{let b=el('button'),z=el('span',spoken);if(h.startsWith('Step '))z.append(el('strong',math));b.append(el('b',clock(t)),z);b.onclick=()=>{seek(t);video.focus()};$('trans').append(b)});
 video.onloadedmetadata=()=>{const at=state.positions[d.code];if(at&&at<d.time-2)video.currentTime=at;update()};
 video.onplay=()=>{$('waiting').textContent='';$('issue').textContent='';storeTime()};
 video.onerror=()=>{if(alive)$('issue').textContent='This video could not load. Open the MP4 directly or read the transcript below.'};
 video.ontimeupdate=update;video.onpause=storeTime;video.onseeked=update;
 video.onseeking=()=>{pausedAt=-1};window.addEventListener('pagehide',storeTime);
 stop=()=>{if(!alive)return;if(!video.paused)storeTime();alive=false;window.removeEventListener('pagehide',storeTime);video.pause();video.removeAttribute('src');video.load();active=null};
 update();prefs()
}
function route(){
 stop();stop=()=>{};let mode=location.hash.slice(1)||'home';
 let i=lessons.findIndex(d=>d.code===mode.replace(/^try-/,''));main.replaceChildren();
 if(i>=0){if(mode.startsWith('try-'))quiz(i);else watch(i)}
 else if(/^(practice|library|module-[1-6])$/.test(mode))library(mode);else home();
 document.title=main.querySelector('h1').textContent+' · Mr. Totesau’s Math Academy';window.scrollTo(0,0);main.focus({preventScroll:true})
}
$('options').addEventListener('click',()=>active?.pause());window.addEventListener('hashchange',route);prefs();route()
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()}
