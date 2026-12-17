(function(){
const N=window.Native||null,B=window.DATA||null,SITE='https://ahmed-elsaid-morshedy.github.io/';
const h=(t,a,...c)=>{const e=document.createElement(t);for(const k in(a||{})){if(k==='class')e.className=a[k];else if(k.startsWith('on'))e[k]=a[k];else e.setAttribute(k,a[k])}c.flat().forEach(x=>{if(x!=null&&x!==false)e.append(x)});return e};
const store={get(k,d){try{const v=N?N.readText(k+'.json'):localStorage.getItem('k_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{const s=JSON.stringify(v);N?N.writeText(k+'.json',s):localStorage.setItem('k_'+k,s)}catch(e){}}};
let D=B||{},files=[],dir='',busy={};
const S={seen:store.get('seen',{}),view:'home',q:'',favs:store.get('favs',[]),pos:store.get('pos',{}),speed:store.get('speed',1),cur:null,fs:store.get('fs',16),shuffle:false,repeat:false,theme:store.get('theme','auto'),bkm:store.get('bkm',{}),flt:'all',hist:store.get('hist',[])};
document.body.style.fontSize=S.fs+'px';
const bundled=new Set(((B&&B.audio)||[]).map(a=>a.src));
try{if(N){dir=N.dirUrl();files=JSON.parse(N.files());const m=N.loadMeta();if(m)D=JSON.parse(m)}}catch(e){}
const app=document.getElementById('app');
{const seo=app.querySelector(':scope > main');if(seo)seo.remove()}
const au=new Audio();au.preload='none';
function applyTheme(){const dk=S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',dk);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=dk?'#0d1a12':'#1c6b41';return dk}
applyTheme();
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.theme==='auto'){applyTheme();render(true)}})}catch(e){}
function skyC(){return document.documentElement.classList.contains('dark')?'#2f8f5b':'#1c6b41'}
function fmt(s){s=Math.floor(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function cat(t){const m=/سورة\s+(آل|ال)?\s*([\u0621-\u064A]+)/.exec(t||'');return m?('سورة '+(m[1]==='آل'?'آل ':(m[1]||''))+m[2]).replace(/\s+/g,' ').trim():'أخرى'}
function items(){const a=(D.audio||[]).map(i=>({k:'a',id:i.src,title:i.title,dur:i.duration,cat:i.cat||cat(i.title),src:i.src,added:i.added,mu:i.sec==='mualim'}));const y=(D.items||[]).map(i=>({k:'y',id:i.url,title:i.title,dur:i.duration,cat:cat(i.title),url:i.url,thumb:i.thumb}));return a.concat(y)}
function audioItems(){return items().filter(i=>i.k==='a')}
function ytItems(){return items().filter(i=>i.k==='y')}
function localSrc(i){if(!N)return i.src;return bundled.has(i.src)?i.src:(files.includes(i.src)?dir+i.src:null)}
function isNew(i){if(i.k!=='a')return false;let t=i.added?Date.parse(i.added):(S.seen[i.id]||0);return t&&Date.now()-t<7*864e5}
function norm(s){return (s||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ؤئ]/g,'ء').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toLowerCase()}

/* mosque skyline silhouette */
function minaret(x,H,w){w=w||14;const tip=150-H;return '<rect x="'+(x-w/2)+'" y="'+tip+'" width="'+w+'" height="'+H+'"/>'
 +'<rect x="'+(x-w/2-6)+'" y="'+(tip+H*0.38)+'" width="'+(w+12)+'" height="7" rx="3"/>'
 +'<path d="M'+(x-w/2-2)+' '+tip+' L'+x+' '+(tip-26)+' L'+(x+w/2+2)+' '+tip+' z"/>'
 +'<circle cx="'+x+'" cy="'+(tip-31)+'" r="4"/>'}
function dome(cx,r){return '<path d="M'+(cx-r)+' 150 a'+r+' '+(r*0.9)+' 0 0 1 '+(2*r)+' 0 z"/><rect x="'+(cx-2.5)+'" y="'+(150-r*0.9-14)+'" width="5" height="16"/><circle cx="'+cx+'" cy="'+(150-r*0.9-18)+'" r="4.5"/>'}
function skyline(color){return '<svg class="sky" viewBox="0 0 1000 170" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg"><g fill="'+color+'">'
 +'<rect x="0" y="148" width="1000" height="22"/>'
 +minaret(70,88)+minaret(930,88)+minaret(210,64,11)+minaret(790,64,11)
 +dome(330,34)+dome(670,34)
 +'<rect x="385" y="112" width="230" height="38"/>'
 +dome(500,62)
 +minaret(408,104)+minaret(592,104)
 +'</g></svg>'}

/* ===== audio engine ===== */
const NP=!!(N&&typeof N.mpPlay==='function');
const eng={
 st(){if(NP){try{return JSON.parse(N.mpState())}catch(e){return{}}}return{name:S.cur?S.cur.src||'':'',playing:!au.paused&&!!au.src,pos:(au.currentTime||0)*1000,dur:(au.duration||0)*1000}},
 play(i,start){if(NP){N.mpPlay(i.src,i.title,Math.floor(start*1000));setTimeout(()=>N.mpSpeed(S.speed),600)}else{au.src=localSrc(i);au.playbackRate=S.speed;au.loop=S.repeat;au.onloadedmetadata=()=>{if(start>1&&start<au.duration-3)au.currentTime=start};au.play().catch(()=>{})}},
 toggle(){if(NP)N.mpToggle();else au.paused?au.play():au.pause()},
 seek(ms){if(NP)N.mpSeek(Math.floor(ms));else au.currentTime=ms/1000},
 speed(x){if(NP)N.mpSpeed(x);else au.playbackRate=x}};
function step(d){const L=audioItems().filter(localSrc);if(!L.length||!S.cur)return;let x=L.findIndex(i=>i.id===S.cur.id);if(x<0)return;let n;
 if(S.shuffle){do{n=Math.floor(Math.random()*L.length)}while(L.length>1&&n===x)}else n=(x+d+L.length)%L.length;
 openPlayer(L[n],0)}
au.onended=()=>{if(SL.trackEnd){SL.trackEnd=false;SL.btn&&(SL.btnT.textContent='مؤقت النوم');return}if(S.repeat)return;step(1)};

/* ===== sleep timer ===== */
const SL={min:0,t:null,endAt:0,trackEnd:false,btn:null,btnT:null,sheet:null};
function setSleep(v){clearTimeout(SL.t);clearInterval(SL.t);SL.t=null;au.volume=1;SL.trackEnd=false;SL.min=v;
 if(v==='end'){SL.trackEnd=true;SL.btnT.textContent='نهاية التلاوة'}
 else if(v>0){SL.endAt=Date.now()+v*60000;SL.t=setInterval(()=>{const left=(SL.endAt-Date.now())/1000;if(left<=20&&left>0&&!NP){au.volume=Math.max(.02,left/20)}if(left<=0){clearInterval(SL.t);SL.t=null;au.volume=1;if(eng.st().playing)eng.toggle();SL.min=0;SL.btnT.textContent='مؤقت النوم'}},500);SL.btnT.textContent=v+' د'}
 else SL.btnT.textContent='مؤقت النوم';
 renderSheet()}
function renderSheet(){const sh=SL.sheet;sh.textContent='';sh.append(h('div',{class:'sht'},'مؤقت النوم'));
 [['إيقاف',0],['15 دقيقة',15],['30 دقيقة',30],['45 دقيقة',45],['60 دقيقة',60],['نهاية التلاوة','end']].forEach(([t,v])=>{
  const on=SL.min===v;sh.append(h('button',{class:'sopt'+(on?' on':''),onclick:()=>{setSleep(v);closeOverlays()}},h('span',{},t),on?h('span',{class:'chk'},'✓'):null))})
 if(SL.min>0&&SL.min!=='end'){sh.append(h('button',{class:'sopt',onclick:()=>{SL.endAt+=5*60000;closeOverlays()}},h('span',{},'تمديد ٥ دقائق إضافية')))}
}

/* ===== player screen + mini player ===== */
const P={},M={};
const svgI=(p)=>'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
 function renderBkm(){const r=P.bkmRow;if(!r)return;r.textContent='';if(!S.cur)return;(S.bkm[S.cur.id]||[]).forEach(sec=>{const c=h('button',{class:'schip bkm',onclick:()=>eng.seek(sec*1000)},h('span',{class:'bksvg'}),fmt(sec),h('span',{class:'bx',onclick:e=>{e.stopPropagation();const a=S.bkm[S.cur.id];a.splice(a.indexOf(sec),1);if(!a.length)delete S.bkm[S.cur.id];store.set('bkm',S.bkm);renderBkm()}},'✕'));c.querySelector('.bksvg').innerHTML=svgI('<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>');r.append(c)})}

function buildPScreen(){
 const photo=(B&&B.photo)||D.photo||'7-sheikh.jpg';
 const back=h('button',{class:'ticon','aria-label':'رجوع',onclick:()=>P.el.classList.remove('on')},'→');
 const shr=h('button',{class:'ticon','aria-label':'مشاركة',onclick:()=>shareTxt((S.cur?S.cur.title:'')+'\n\nتطبيق الشيخ أحمد السعيد مرشدي: '+SITE)},'⤴');
 P.title=h('div',{class:'p-title'});
 P.photo=h('img',{class:'photo',src:photo,alt:''});
 P.r=h('input',{type:'range',min:0,max:1000,value:0,'aria-label':'شريط التقدم'});
 P.tm1=h('span',{class:'tm'},'0:00');P.tm2=h('span',{class:'tm'},'0:00');
 let drag=false;P.r.onpointerdown=()=>drag=true;P.r.onpointerup=()=>drag=false;
 P.r.oninput=()=>{const s=eng.st();if(s.dur)eng.seek(P.r.value/1000*s.dur)};
 P.pp=h('button',{class:'big','aria-label':'تشغيل أو إيقاف',onclick:()=>{eng.toggle();vib()}},'▶');
 const sh=h('button',{'aria-label':'عشوائي',onclick:e=>{S.shuffle=!S.shuffle;e.currentTarget.classList.toggle('on',S.shuffle);if(S.shuffle){S.repeat=false;au.loop=false;rp.classList.remove('on')}}});
 sh.innerHTML=svgI('<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>');
 const rp=h('button',{'aria-label':'تكرار',onclick:e=>{S.repeat=!S.repeat;au.loop=S.repeat;e.currentTarget.classList.toggle('on',S.repeat);if(S.repeat){S.shuffle=false;sh.classList.remove('on')}}});
 rp.innerHTML=svgI('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>');
 const pv=h('button',{'aria-label':'السابق',onclick:()=>step(-1)}),nx=h('button',{'aria-label':'التالي',onclick:()=>step(1)});
 pv.innerHTML=svgI('<path d="m5 4 10 8-10 8z" fill="currentColor" stroke="none"/><rect x="17" y="4" width="3" height="16" fill="currentColor" stroke="none"/>');
 nx.innerHTML=svgI('<path d="m19 4-10 8 10 8z" fill="currentColor" stroke="none"/><rect x="4" y="4" width="3" height="16" fill="currentColor" stroke="none"/>');
 const spdRow=h('div',{class:'chipsrow'});
 [0.75,1,1.25,1.5,2].forEach(x=>{const c=h('button',{class:'schip'+(S.speed===x?' on':''),onclick:()=>{S.speed=x;eng.speed(x);store.set('speed',x);[...spdRow.children].forEach(b=>b.classList.remove('on'));c.classList.add('on')}},x+'x');spdRow.append(c)});
 const b15=h('button',{class:'schip',onclick:()=>{const s=eng.st();eng.seek(Math.max(0,s.pos-15000))}},'15 ‹');
 const f15=h('button',{class:'schip',onclick:()=>{const s=eng.st();eng.seek(Math.min(s.dur||1e12,s.pos+15000))}},'› 15');
 SL.btn=h('button',{class:'schip svgchip',onclick:()=>{renderSheet();SL.sheet.classList.add('on');scrim.classList.add('on','z')}});
 SL.btn.innerHTML=svgI('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>')+'<span class="slt"></span>';SL.btnT=SL.btn.querySelector('.slt');SL.btnT.textContent='مؤقت النوم';
 const bkmB=h('button',{class:'schip svgchip',onclick:()=>{if(!S.cur)return;const s=eng.st();const sec=Math.floor(s.pos/1000);if(sec<3)return;const a=S.bkm[S.cur.id]=S.bkm[S.cur.id]||[];if(a.some(b=>Math.abs(b-sec)<10))return;a.push(sec);a.sort((x,y)=>x-y);store.set('bkm',S.bkm);renderBkm();vib()}});
 bkmB.innerHTML=svgI('<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>')+'<span>حفظ الموضع</span>';
 SL.sheet=h('div',{class:'sheet'});
 P.el=h('div',{id:'pscreen'},
  h('header',{id:'topbar'},back,h('div',{class:'t'},'التلاوات'),shr),
  h('div',{class:'p-top dots'},P.photo,h('span',{class:'skywrap'})),
  h('div',{class:'p-bottom'},P.title,
   h('div',{class:'p-seek'},P.tm1,P.r,P.tm2),
   h('div',{class:'p-ctl'},sh,pv,P.pp,nx,rp),
   h('div',{class:'p-extra'},b15,f15,SL.btn,bkmB),
   P.bkmRow=h('div',{class:'bkmrow'}),
   spdRow));
 P.el.querySelector('.skywrap').outerHTML=skyline('#1c6b41');
 /* mini player */
 M.t=h('div',{class:'mt'});M.d=h('div',{class:'md'});
 M.pp=h('button',{class:'pbtn','aria-label':'تشغيل أو إيقاف',onclick:e=>{e.stopPropagation();eng.toggle();vib()}},'▶');
 M.el=h('div',{id:'mini',onclick:()=>P.el.classList.add('on')},h('img',{src:photo,alt:''}),h('div',{class:'grow'},M.t,M.d),M.pp);
 document.body.append(P.el,M.el,SL.sheet);
 setInterval(()=>{const s=eng.st();
  if(!S.cur&&NP&&s.name){const it=items().find(x=>x.src===s.name);if(it)S.cur=it}
  const open=P.el.classList.contains('on');
  M.el.classList.toggle('show',!!S.cur&&!open);
  document.body.classList.toggle('hasmini',!!S.cur&&!open);
  if(!S.cur)return;
  M.t.textContent=S.cur.title;M.d.textContent=s.playing?'يُشغَّل الآن':'متوقف مؤقتاً';M.pp.textContent=s.playing?'⏸':'▶';
  if(s.dur&&!drag)P.r.value=s.pos/s.dur*1000;P.tm1.textContent=fmt(s.pos/1000);P.tm2.textContent=fmt(s.dur/1000);
  P.pp.textContent=s.playing?'⏸':'▶';
  if(SL.min>0&&SL.min!=='end'){const left=Math.ceil((SL.endAt-Date.now())/60000);if(left>0)SL.btnT.textContent=left+' د'}
  if(SL.trackEnd&&s.dur&&s.pos>=s.dur-800&&s.playing){SL.trackEnd=false;SL.min=0;SL.btnT.textContent='مؤقت النوم';eng.toggle()}
  if(s.pos>0){S.pos[S.cur.id]=s.pos/1000;store.set('pos',S.pos)}
  if(!s.playing&&s.dur&&s.pos>=s.dur-500){delete S.pos[S.cur.id];store.set('pos',S.pos)}},500);
}
function vib(){if(navigator.vibrate)try{navigator.vibrate(10)}catch(e){}}
function openPlayer(i,resumePos){
 const s=localSrc(i);if(!s)return;
 if(S.cur&&S.cur.id===i.id){eng.toggle();return}
 S.cur=i;store.set('lastid',i.id);S.hist=[i.id,...S.hist.filter(x=>x!==i.id)].slice(0,6);store.set('hist',S.hist);
 const p=resumePos!=null?resumePos:(S.pos[i.id]||0);
 P.title.textContent=i.title;
 eng.play(i,p>1?p:0);vib();renderBkm();
 P.el.classList.add('on');
 if('mediaSession' in navigator){try{
  navigator.mediaSession.metadata=new MediaMetadata({title:i.title,artist:D.name||'',album:'تلاوات الشيخ',artwork:[{src:new URL(((B&&B.photo)||D.photo||'7-sheikh.jpg'),location.href).href,sizes:'480x480',type:'image/jpeg'}]});
  navigator.mediaSession.setActionHandler('play',()=>eng.toggle());
  navigator.mediaSession.setActionHandler('pause',()=>eng.toggle());
  navigator.mediaSession.setActionHandler('previoustrack',()=>step(-1));
  navigator.mediaSession.setActionHandler('nexttrack',()=>step(1));
 }catch(e){}}
 if(['list','favs'].includes(S.view))render(true);
}
function shareTxt(t){if(N&&typeof N.share==='function')N.share(t);else if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{navigator.clipboard.writeText(t);alert('تم نسخ النص')}catch(e){}}}

/* ===== header / drawer ===== */
let headerTitle,backB,burgerB,drawer,scrim;
function closeOverlays(){drawer.classList.remove('on');SL.sheet&&SL.sheet.classList.remove('on');scrim.classList.remove('on','z')}
function toggleDrawer(on){drawer.classList.toggle('on',on);scrim.classList.toggle('on',on)}
function buildChrome(){
 backB=h('button',{class:'ticon','aria-label':'رجوع',style:'display:none',onclick:()=>go('home')},'→');
 burgerB=h('button',{class:'ticon','aria-label':'القائمة',onclick:()=>toggleDrawer(true)},'☰');
 headerTitle=h('div',{class:'t'},'الشيخ أحمد السعيد مرشدي');
 const th=h('button',{class:'ticon','aria-label':'الوضع الليلي'},applyTheme()?'☀':'☾');
 th.onclick=()=>{S.theme=document.documentElement.classList.contains('dark')?'light':'dark';store.set('theme',S.theme);th.textContent=applyTheme()?'☀':'☾';render(true)};
 const info=h('button',{class:'ticon','aria-label':'عن الشيخ',onclick:()=>go('about')},'ⓘ');
 app.append(h('header',{id:'topbar'},burgerB,headerTitle,backB,th,info));
 const photo=(B&&B.photo)||D.photo;
 const its=[['home','⌂','الرئيسية'],['list','♪','تلاوات بدون إنترنت'],['yt','▶','تلاوات يوتيوب'],['favs','♥','المفضلة'],['about','☰','عن الشيخ'],['contact','☎','تواصل']];
 drawer=h('aside',{id:'drawer'},
  h('div',{class:'dh'},photo?h('img',{src:photo,alt:''}):null,h('div',{},h('div',{class:'n'},D.name||''),h('div',{class:'s'},D.tagline||''))),
  its.map(([v,ic,t])=>h('button',{class:'di',onclick:()=>{toggleDrawer(false);go(v)}},h('span',{class:'ic'},ic),t)),
  h('button',{class:'di',onclick:()=>{toggleDrawer(false);shareTxt('حمّل تطبيق الشيخ أحمد السعيد مرشدي (تلاوات قرآنية تعمل بدون إنترنت):\n'+SITE)}},h('span',{class:'ic'},'⤴'),'شارك التطبيق'));
 scrim=h('div',{id:'scrim',onclick:closeOverlays});
 document.body.append(scrim,drawer);
}
const TITLES={home:'الشيخ أحمد السعيد مرشدي',list:'القرآن الكريم بدون إنترنت',mualim:'المصحف المعلم للشيخ أحمد السعيد مرشدي',yt:'تلاوات يوتيوب',favs:'المفضلة',about:'عن الشيخ',contact:'تواصل'};

/* ===== views ===== */
const view=h('main',{id:'view'});
function menuBtn(v,ic,tt,ts){return h('button',{class:'mbtn',onclick:()=>go(v)},h('span',{class:'tx'},h('div',{class:'tt'},tt),h('div',{class:'ts'},ts)),h('span',{class:'ic'},ic))}
function vHome(){
 const photo=(B&&B.photo)||D.photo;
 const hero=h('div',{class:'home-hero dots'},photo?h('img',{class:'photo',src:photo,alt:''}):null);
 hero.append(h('span',{class:'skywrap'}));hero.querySelector('.skywrap').outerHTML=skyline(skyC());
 const cal=h('div',{class:'callig',style:'top:150px;left:10px;font-size:40px'},'ﷺ');
 view.append(hero,cal,h('div',{class:'menu'},
  menuBtn('list','♪','القرآن الكريم بدون إنترنت','تلاوات الشيخ تعمل دون اتصال'),
  menuBtn('mualim','☾','المصحف المعلم','الفاتحة والإخلاص'),
  menuBtn('yt','▶','تلاوات على يوتيوب','تحتاج اتصالاً بالإنترنت'),
  menuBtn('favs','♥','المفضلة','تلاواتك المفضلة في مكان واحد'),
  menuBtn('about','☰','عن الشيخ','السيرة العلمية والدعوية'),
  menuBtn('contact','☎','تواصل وشارك','اتصال، واتساب، القنوات')));
 if(!S.cur){const lid=store.get('lastid',null),li=lid&&audioItems().find(x=>x.id===lid&&localSrc(x));
  if(li&&S.pos[lid]>5){const it=li,pc=S.pos[lid];let dur=0;const m=/(\d+):(\d+)/.exec(it.dur||'');if(m)dur=(+m[1])*60+(+m[2]);
   view.append(h('button',{class:'resume',onclick:()=>openPlayer(it)},h('span',{class:'ic'},'▶'),h('span',{class:'t2'},'كمل من حيث وقفت: '+it.title+' ('+fmt(pc)+(dur?' من '+fmt(dur):'')+')')))}}
 const rh=S.hist.map(id=>audioItems().find(x=>x.id===id&&localSrc(x))).filter(Boolean).slice(0,3);
 if(rh.length&&!S.cur){const sec=h('div',{class:'page',style:'padding-top:0'},h('h2',{class:'rh-t'},'استمعت مؤخراً'));
  rh.forEach(it=>{const pc=S.pos[it.id]||0;sec.append(h('button',{class:'resume',onclick:()=>openPlayer(it)},h('span',{class:'ic'},'▶'),h('span',{class:'t2'},it.title+(pc>5?' · '+fmt(pc):''))))});
  view.append(sec)}
 if(!N)view.append(h('div',{class:'page'},h('a',{class:'btn',href:SITE+'1-sheikh.apk',download:'Sheikh-Ahmed-El-Said.apk'},'⬇ تحميل تطبيق الأندرويد (مجاني، يعمل بدون إنترنت)'),
  h('div',{class:'note'},'على الآيفون: افتح هذا الموقع في Safari ثم زر المشاركة ثم "إضافة إلى الشاشة الرئيسية".')));
 const dec=h('div',{class:'home-decor'});dec.innerHTML=skyline(skyC()==='#1c6b41'?'#a9c7ad':'#1d5c3a');view.append(dec);
}
function match(i,n){const q=norm(S.q.trim());if(!q)return true;
 const num=parseInt(q,10);
 if(String(num)===q&&n===num)return true;
 return norm(i.title+' '+i.cat).includes(q)}
function rowcard(i,n){
 const fav=S.favs.includes(i.id);
 const fb=h('button',{class:'icbtn','aria-label':'مفضلة',onclick:e=>{const x=S.favs.indexOf(i.id);x<0?S.favs.push(i.id):S.favs.splice(x,1);store.set('favs',S.favs);render(true)}},fav?'♥':'♡');
 const sh=h('button',{class:'icbtn','aria-label':'مشاركة',onclick:()=>shareTxt(i.title+'\n'+(i.k==='y'?i.url:SITE+i.src)+'\n\nتطبيق الشيخ أحمد السعيد مرشدي: '+SITE)},'⤴');
 if(i.k==='y')return h('a',{class:'rowcard',href:i.url,target:'_blank',rel:'noopener',style:'text-decoration:none;color:inherit'},
  h('span',{class:'num'},n),h('div',{class:'rc-tx'},h('div',{class:'rc-t'},i.title),h('div',{class:'rc-m'},'يوتيوب · يحتاج إنترنت · '+(i.dur||''))),sh,fb,h('span',{class:'pbtn'},'▶'));
 const s=localSrc(i),on=S.cur&&S.cur.id===i.id&&eng.st().playing;
 const nw=isNew(i)?h('span',{class:'badge'},'جديد'):null;
 return h('div',{class:'rowcard'},
  h('span',{class:'num'+(S.cur&&S.cur.id===i.id?' on':'')},n),
  h('div',{class:'rc-tx'},h('div',{class:'rc-t'},i.title,nw),h('div',{class:'rc-m'},(i.dur||'')+' · '+(s?'بدون إنترنت':(busy[i.src]?('جاري التحميل'+(busy[i.src]>1?' '+busy[i.src]+'%':'...')):'يُحمَّل عند الاتصال'))+(S.pos[i.id]>5&&s?' · استكمال من '+fmt(S.pos[i.id]):''))),
  sh,fb,
  s?h('button',{class:'pbtn','aria-label':on?'إيقاف':'تشغيل',onclick:()=>openPlayer(i)},on?'⏸':'▶'):h('span',{class:'pbtn',style:'opacity:.45'},'⤓'));
}
function vList(kind){
 const src=kind==='favs'?items().filter(i=>S.favs.includes(i.id)):kind==='yt'?ytItems():kind==='mualim'?audioItems().filter(i=>i.mu):audioItems().filter(i=>!i.mu);
 view.append(h('div',{class:'searchbox'},h('input',{class:'search',type:'search',placeholder:'ابحث عن تلاوة أو سورة...',value:S.q,oninput:e=>{S.q=e.target.value;render(true)}})));
 if(D.updated&&kind==='list')view.append(h('div',{class:'updated'},'آخر تحديث: '+D.updated));
 if(kind==='yt')view.append(h('div',{class:'note'},'تلاوات يوتيوب تحتاج إنترنت ولا تعمل بدون اتصال.'));
 if(kind!=='yt'){const fc=h('div',{class:'fchips'});
  [['all','الكل'],['fav','المفضلة'],['dl','المحمّلة']].forEach(([k,t])=>{fc.append(h('button',{class:'schip'+(S.flt===k?' on':''),onclick:()=>{S.flt=k;render(true)}},t))});
  view.append(fc)}
 const rows=h('div',{class:'rows'});
 let L=src.map((i,x)=>[i,x+1]).filter(([i,n])=>match(i,n));
 if(S.flt==='fav')L=L.filter(([i])=>S.favs.includes(i.id));
 if(S.flt==='dl')L=L.filter(([i])=>localSrc(i));
 if(!L.length)rows.append(h('div',{class:'empty'},h('div',{class:'eic'},kind==='favs'?'♡':'⌕'),h('div',{},kind==='favs'?'لم تضف أي تلاوة للمفضلة بعد. اضغط ♡ بجانب أي تلاوة.':'لا توجد نتائج مطابقة للبحث.')));
 L.forEach(([i,n])=>rows.append(rowcard(i,n)));
 view.append(rows);
}
const FAQ=[['هل يوجد تطبيق رسمي للشيخ أحمد السعيد مرشدي؟','نعم، هذا هو التطبيق والموقع الرسمي للشيخ أحمد السعيد مرشدي.'],['هل التطبيق مجاني؟','نعم، مجاني بالكامل ولا يحتوي على إعلانات.'],['هل يعمل بدون إنترنت؟','نعم، التلاوات داخل التطبيق تعمل بدون إنترنت. أما تلاوات يوتيوب فتحتاج اتصالا.']];
function vAbout(){
 const p=h('div',{class:'page'});
 p.append(h('h2',{},'عن الشيخ'),h('div',{class:'card'},h('div',{class:'t'},D.tagline||''),h('div',{class:'m'},D.bio||'')));
 (D.sections||[]).filter(s=>s.h!=='العنوان').forEach(s=>p.append(h('h2',{},s.h),h('div',{class:'card'},h('ul',{class:'l'},s.li.map(x=>h('li',{},x))))));
 p.append(h('h2',{},'أسئلة شائعة'));FAQ.forEach(q=>p.append(h('div',{class:'card'},h('div',{class:'t'},q[0]),h('div',{class:'m'},q[1]))));
 view.append(p);
}
function vContact(){
 const p=h('div',{class:'page'});
 if(D.phone)p.append(h('a',{class:'btn',href:'tel:'+D.phone},'اتصال: 01008082470'));
 if(D.whatsapp)p.append(h('a',{class:'btn wa',href:'https://wa.me/'+D.whatsapp,target:'_blank'},'واتساب: 01023725586'));
 const ad=(D.sections||[]).find(s=>s.h==='العنوان');if(ad)p.append(h('div',{class:'card'},h('div',{class:'t'},'العنوان'),ad.li.map(x=>h('div',{class:'m'},x))));
 if(D.channel)p.append(h('a',{class:'btn alt',href:D.channel,target:'_blank'},'القناة على يوتيوب'));
 if(D.tiktok)p.append(h('a',{class:'btn alt',href:D.tiktok,target:'_blank'},'تيك توك'));
 if(D.site)p.append(h('a',{class:'btn alt',href:D.site,target:'_blank'},'الموقع الرسمي'));
 if(N&&typeof N.storage==='function'){try{const st=JSON.parse(N.storage());p.append(h('div',{class:'note'},'التلاوات المحفوظة على الهاتف: '+st.count+' ('+(st.bytes/1048576).toFixed(1)+' ميجا) · المساحة الفارغة: '+(st.free/1073741824).toFixed(1)+' جيجا'))}catch(e){}}
 const fb=h('div',{class:'note'},'حجم الخط: ');[['أ-',-2],['أ+',2]].forEach(([t,d])=>fb.append(h('button',{class:'btn alt',style:'width:auto;display:inline-block;margin:0 6px;padding:6px 14px',onclick:()=>{S.fs=Math.max(14,Math.min(26,S.fs+d));store.set('fs',S.fs);document.body.style.fontSize=S.fs+'px'}},t)));p.append(fb);
 p.append(h('button',{class:'btn alt',onclick:()=>shareTxt('حمّل تطبيق الشيخ أحمد السعيد مرشدي (تلاوات وسيرة علمية):\n'+SITE)},'⤴ شارك التطبيق'));
 if(N&&typeof N.mpPlay==='function'){const on=()=>N.readText('notify.txt').trim()!=='0';const nb=h('button',{class:'btn alt'},'');const sync=()=>nb.textContent=on()?'🔔 إشعارات التلاوات الجديدة: مفعّلة (اضغط للإيقاف)':'🔕 إشعارات التلاوات الجديدة: متوقفة (اضغط للتفعيل)';nb.onclick=()=>{N.writeText('notify.txt',on()?'0':'1');sync()};sync();p.append(nb)}
 p.append(h('div',{class:'note'},'التطبيق يعمل بدون إنترنت. التلاوات الجديدة تُحمَّل تلقائياً عند الاتصال، وروابط يوتيوب وتيك توك تحتاج إنترنت.'));
 p.append(h('div',{class:'rights'},'التطبيق الرسمي للشيخ أحمد السعيد مرشدي — جميع الحقوق محفوظة © 2026'));
 view.append(p);
}
function render(keepScroll){
 const y=keepScroll?scrollY:0;
 view.textContent='';
 if(S.view==='home')vHome();else if(S.view==='about')vAbout();else if(S.view==='contact')vContact();else vList(S.view);
 headerTitle.textContent=TITLES[S.view]||TITLES.home;
 backB.style.display=S.view==='home'?'none':'';
 burgerB.style.display=S.view==='home'?'':'none';
 if(!keepScroll)scrollTo(0,0);else scrollTo(0,y);
}
function go(v){S.view=v;render();toggleDrawer(false)}

/* ===== sync / offline downloads ===== */
window.onDlp=(n,p)=>{busy[n]=p;if(['list','favs'].includes(S.view))render(true)};
window.onDl=(n,ok)=>{delete busy[n];if(ok)files.push(n);if(['list','favs'].includes(S.view))render(true);next()};
function pend(){return(D.audio||[]).filter(i=>!bundled.has(i.src)&&!files.includes(i.src)&&!busy[i.src])}
function next(){if(!N||!navigator.onLine)return;const p=pend()[0];if(p){busy[p.src]=1;if(S.view==='list')render(true);N.download(p.src)}}
function markSeen(){let ch=false;(D.audio||[]).forEach(a=>{if(!S.seen[a.src]){S.seen[a.src]=a.added?Date.parse(a.added):Date.now();ch=true}});if(ch)store.set('seen',S.seen)}
function sync(){if(!navigator.onLine)return;fetch(SITE+'recitations.json?t='+Date.now()).then(r=>r.json()).then(d=>{if(!d||!d.items)return;D=d;if(N){try{N.saveMeta(JSON.stringify(d))}catch(e){}}markSeen();render(true);next()}).catch(()=>{})}
addEventListener('online',()=>{render(true);sync()});addEventListener('offline',()=>render(true));

/* ===== boot ===== */
buildChrome();
app.append(view);
buildPScreen();
markSeen();
render();
sync();
window.__ui={go,bkm:(i,secs)=>{const it=audioItems()[i];S.bkm[it.id]=secs;store.set('bkm',S.bkm)},open:i=>openPlayer(audioItems()[i]),drawer:()=>toggleDrawer(true),mini:()=>{P.el.classList.remove('on')},dark:()=>{S.theme='dark';store.set('theme','dark');applyTheme();render(true)},timer:()=>{renderSheet();SL.sheet.classList.add('on');scrim.classList.add('on','z')}};
const sp=document.getElementById('splash');if(sp){setTimeout(()=>{sp.classList.add('gone')},1300);setTimeout(()=>sp.remove(),1900)}
})();
