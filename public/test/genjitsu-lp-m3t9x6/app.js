// ページは2つの部分：上が「現実科学とは」（スクロールで進む）、いちばん下がインデックス（触って選ぶ）
// インデックスの状態は4つ：field（霧）／wall（全員が並ぶ）／focus（一人が見えている）／inside（中）
const $=q=>document.querySelector(q),B=document.body,D=document.documentElement,N=G.length,C=$('#c'),SITE='https://reality-science.com';
const END=document.querySelectorAll('#about section').length;   // 場面の数。最後の次がインデックス
const IDLE=20;                       // 何秒触らないと霧に戻るか
const HOLD=.22;                      // 長押しで進む潜り具合。ここを越えると、そのまま中へ
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// レポートがまだの回：これから開く回のうち、いちばん近いものが next（朱色。押すとレクチャーページへ）、終わった回が soon（Coming Soon）。日時で自動で切り替わる
const NEXT=G.reduce((a,g,i)=>g.when&&Date.parse(g.end)>Date.now()&&(a<0||g.end<G[a].end)?i:a,-1);G.forEach((g,i)=>g.st=!g.when?'':i===NEXT?'next':Date.parse(g.end)>Date.now()?'up':'soon');
const s={m:'field',from:'field',s:0,i:Math.max(NEXT,0),p:Math.max(NEXT,0),nx:NEXT,g:0,e:0,ev:0,w:0,hv:-1,mx:1,hit:0,x:0,y:0,cx:0,t:20,tc:[12,6],wr:[0,0,1,1],mask:new Float32Array(N+1).fill(1)};
let px=innerWidth/2,py=innerHeight/2,hold=0,idle=0,found=null,ix=false,ready=false;
$('#logo img').src=LOGO;D.style.setProperty('--ats',`${GRID[0]*100}% ${GRID[1]*100}%`);const at=i=>`${i%GRID[0]/(GRID[0]-1)*100}% ${(i/GRID[0]|0)/(GRID[1]-1)*100}%`;
const tile=(g,i,x)=>i===NEXT?`<a class="next" data-i="${i}" href="${SITE+g.url}" target="_blank" rel="noopener" aria-label="次回 Vol.${g.v} ${g.g} ${g.when} レクチャーページへ">${x}</a>`:`<button data-i="${i}" aria-label="Vol.${g.v} ${g.g}${g.st==='soon'?' Coming Soon':''}">${x}</button>`;
$('#sel').innerHTML=G.map((g,i)=>tile(g,i,`<span style="background-position:${at(i)}"></span>${i===NEXT?'<em>NEXT</em>':''}`)).join('');
$('#wall').innerHTML=G.map((g,i)=>tile(g,i,`<i style="background-position:${at(i)}"></i><span>${i===NEXT?'<em>NEXT</em>':''}${g.g}${g.st==='soon'?'<em>Coming Soon</em>':''}</span>`)).join('');
const btn=[...$('#sel').children],cell=[...$('#wall').children],secs=[...document.querySelectorAll('#about section')];
// 出たばかりの要素は、表示が済んでからでないと選べない
const focusOn=(f,n=12)=>setTimeout(()=>{const e=f();e.focus({preventScroll:true});if(document.activeElement!==e&&n)focusOn(f,n-1)},40);
const small=()=>innerWidth<700;
const parts=q=>q.length<9?q:[...new Intl.Segmenter('ja',{granularity:'word'}).segment(q)].map(x=>x.segment).join('\u200b').replace(/\u200b(?=[、。，．！？!?…‥ー〜」』）)])|(?<=[「『（(])\u200b/g,'');
function mode(m){s.m=m;B.dataset.m=m;idle=0;s.hv=-1;const on=m==='focus'||m==='inside';btn.forEach((b,k)=>b.toggleAttribute('aria-current',on&&k===s.i));$('#in').inert=m!=='inside';$('#about').inert=$('#index').inert=m==='inside';$('#sel').inert=m==='wall';D.classList.toggle('lock',m==='inside');$('#all').textContent=m==='wall'?'霧に戻す':'全員を並べる';
  if(on&&small()){const b=btn[s.i];$('#sel').scrollTo({left:b.offsetLeft-innerWidth/2+38,behavior:still?'auto':'smooth'})}}
function person(i){if(i===s.i)return;s.p=s.i;s.i=i;s.mx=0}
function fit(){const q=$('#quote'),h=q.clientHeight,w=innerWidth*(small()?.5:.36);let a=16,b=Math.min(innerHeight*.2,190);while(b-a>1){const m=(a+b)/2;q.style.fontSize=m+'px';q.scrollWidth<=w&&q.scrollHeight<=h+1?a=m:b=m}q.style.fontSize=(a|0)+'px'}
// 画面の寸法に合わせて、壁のマス目と、押せる場所をそろえる
let tops=[];function layout(){GFX.size();const sm=innerWidth<innerHeight*.8;const cw=sm?6:Math.max(12,Math.ceil((N+1)/6));s.tc=[cw,Math.ceil((N+1)/cw)];const W=innerWidth,H=innerHeight,l=small()?8:28,t=small()?64:84,r=small()?24:42,b=small()?84:100,w=$('#wall').style;
  w.left=l+'px';w.top=t+'px';w.width=W-l-r+'px';w.height=H-t-b+'px';w.gridTemplate=`repeat(${s.tc[1]},1fr)/repeat(${s.tc[0]},1fr)`;
  s.wr=[(l+(W-l-r)/2)/W*2-1,1-(t+(H-t-b)/2)/H*2,(W-l-r)/W,(H-t-b)/H];cell.forEach((c,i)=>c.classList.toggle('r',i%s.tc[0]>=s.tc[0]*.66));
  tops=secs.map(x=>[x.offsetTop,x.offsetHeight]);if(s.m==='focus')fit()}
// スクロールの位置を、話の進み（0〜END）に直す。言葉が止まっているあいだは形も止まり、入れ替わるあいだに変わる
function story(){if(s.m==='inside')return END;const y=scrollY,h=innerHeight;let a=0;tops.forEach(([t,l])=>a+=Math.min(1,Math.max(0,(y-(t+l-h))/h)));return y>=D.scrollHeight-h-2?END:a}
// 一人に集まる
function gather(i){i=(i+N)%N;const kb=$('#wall').contains(document.activeElement);if(s.m!=='focus')s.from=s.m==='wall'?'wall':'field';person(i);s.hit=1;const g=G[i];$('#who i').textContent='vol.'+g.v;$('#who b').textContent=g.g;
  const h=found?.find(x=>x.i===i)?.hits.find(x=>x.kind!=='quote');$('#hit').textContent=h?(h.at!=null?clock(h.at)+'　':'')+h.text:'';
  $('#quote').style.width='max-content';$('#quote').innerHTML='';$('#quote').append(...(g.st?[{soon:'Coming',next:'Next',up:'Upcoming'}[g.st],document.createElement('br'),g.st==='soon'?'Soon':'Lecture']:[parts(g.q)]));B.dataset.st=g.st;
  $('#note').innerHTML=g.st==='soon'?'レポートは準備中です':g.st?`<span>${g.when}</span><span>YouTube Liveで無料配信</span>`:'';$('#go').hidden=!!g.st;$('#to').hidden=!g.st;if(g.st){$('#to').href=g.st==='soon'?g.vid[0]:SITE+g.url;$('#to').textContent=g.st==='soon'?'アーカイブ動画を見る':'レクチャーページへ'}fit();mode('focus');B.classList.remove('hit');void B.offsetWidth;B.classList.add('hit');if(kb)focusOn(()=>g.st?$('#to'):$('#go'))}
// 来たところ（霧か、全員の並び）へ戻る
function scatter(to=s.from){if(s.m!=='focus')return;const kb=$('#act').contains(document.activeElement);hold=0;mode(to);next=2.6;if(kb)focusOn(()=>(to==='wall'?cell:btn)[s.i])}
function line(){if(s.m==='wall')mode('field');else if(s.m==='field'){mode('wall');s.hit=.5}}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const talkUrl=(g,t)=>g.vid[0]+(g.vid[0].includes('?')?'&':'?')+'t='+Math.floor(t);
function step(d){if(s.m==='inside')return;const L=found?.length?found.map(x=>x.i):G.map((_,i)=>i),k=L.indexOf(s.i);gather(L[(s.m==='focus'?k+d+L.length:Math.max(k,0))%L.length])}
// 答えが長い回は、下の段（章・動画）の高さが残るまで文字を縮める。動画の札は、残った高さに合わせる
function room(){const h=$('#say h2'),c=$('#ch'),need=innerHeight*(small()?.26:.34);let z=parseFloat(h.style.fontSize);while(c.clientHeight<need&&z>20&&(small()||h.getBoundingClientRect().bottom>$('figure p').getBoundingClientRect().bottom)){z=Math.max(20,z*.95);h.style.fontSize=z+'px'}c.style.setProperty('--h',c.clientHeight+'px');dialOn()}
function dive(){if(s.m!=='focus'||G[s.i].st)return;hold=0;const g=G[s.i],hs=found?.find(x=>x.i===s.i)?.hits||[],sm=small(),l=g.q.length;
  $('#say p').textContent=`vol.${g.v}　${g.g}　${g.d}`;$('#say h2').textContent=parts(g.q);$('#say h2').style.fontSize=Math.max(sm?20:24,Math.min(innerWidth*.12,innerHeight*(sm?.09:.24),innerWidth*(sm?.86:.5)/Math.min(l+.4,8),innerWidth*.62/Math.sqrt(l*2)))+'px';
  $('figure img').src='banner/'+g.b;$('figure img').alt=`Vol.${g.v} ${g.g}の告知バナー`;$('#rep').href=SITE+g.url;$('#mov').hidden=!g.vid.length;if(g.vid[0])$('#mov').href=g.vid[0];
  const card=(t,u,on)=>{const a=document.createElement('a');a.textContent=t;if(u){a.href=u;a.target='_blank';a.rel='noopener'}a.className=on?'on':'';return a};
  // 動画の札。サムネイルはYouTubeから読む（大きい絵が無いと幅120の灰色の仮画像が返るので、標準の絵に替える）
  const film=(x,k,on)=>{const a=card('',k==='sh'?'https://www.youtube.com/shorts/'+x.id:'https://www.youtube.com/watch?v='+x.id,on),i=new Image(),b=document.createElement('b');i.alt='';i.loading='lazy';const alt=()=>{i.onerror=i.onload=null;i.src=`https://i.ytimg.com/vi/${x.id}/hqdefault.jpg`};i.onerror=alt;i.onload=()=>i.naturalWidth<=120&&alt();i.src=`https://i.ytimg.com/vi/${x.id}/${x.f||'hq720.jpg'}`;b.textContent=x.t;a.append(i,b);return a};
  const list=[...hs.filter(h=>h.kind==='talk').map(h=>card(clock(h.at||0)+'　'+h.text,h.url||(g.vid[0]&&talkUrl(g,h.at||0)),1)),...g.ch.map((t,k)=>card(t,SITE+g.url+'#'+encodeURIComponent(g.cid[k]),hs.some(h=>h.k===k)))];
  // 下の段で切り替えるもの。Podcastなどが増えたら、ここに1行足す（中身のない段は出さない）
  const vh=k=>hs.filter(h=>h.kind===k).map(h=>h.k),sets=[['レポートの章','ch',list],['Clips','cl',g.cl.map((x,k)=>film(x,'cl',vh('cl').includes(k)))],['ショート','sh',g.sh.map((x,k)=>film(x,'sh',vh('sh').includes(k)))]].filter(x=>x[2].length);
  const show=k=>{const[,c,l]=sets[k];$('#ch').className=c;$('#ch').replaceChildren(...l);l.forEach((a,n)=>a.style.setProperty('--n',n));$('#ch').scrollLeft=0;dialOn();[...$('#tab').children].forEach((b,n)=>b.setAttribute('aria-pressed',n===k))};
  $('#tab').replaceChildren(...sets.map(([t,,l],k)=>{const b=document.createElement('button');b.innerHTML=`${t}<i>${l.length}</i>`;b.onclick=()=>show(k);return b}));$('#tab').hidden=sets.length<2;
  show(hs.some(h=>h.kind==='chapter'||h.kind==='talk')?0:Math.max(0,sets.findIndex(x=>vh(x[1]).length)));room();mode('inside')}
// 下の段の横の目盛り。右端の目盛りと同じ作りで、朱がいま見えている範囲。つかむ・押す・矢印キーで動く
const dial=$('#dial'),row=$('#ch'),DN=60;dial.innerHTML=Array.from({length:DN+1},(_,i)=>`<i style="left:${i/DN*100}%;--n:${i}"></i>`).join('');const dt=[...dial.children];
const span=()=>row.scrollWidth-row.clientWidth,rtl=()=>row.classList.contains('ch'),left=()=>rtl()?span()+row.scrollLeft:row.scrollLeft; // 章は右から左へ並ぶ
const slide=(x,b='auto')=>row.scrollTo({left:rtl()?x-span():x,behavior:still?'auto':b});
new ResizeObserver(()=>{row.style.setProperty('--h',row.clientHeight+'px');dialOn()}).observe(row);
function dialAt(){const m=span(),a=left()/row.scrollWidth*DN,b=a+row.clientWidth/row.scrollWidth*DN;dt.forEach((e,i)=>e.className=i>=a-.5&&i<=b+.5?'at':'');row.classList.toggle('ml',m>2&&left()>4);row.classList.toggle('mr',m>2&&left()<m-4);dial.setAttribute('aria-valuenow',m>2?Math.round(left()/m*100):0)}
function dialOn(){const on=span()>2;dial.classList.toggle('on',on);dial.classList.toggle('hint',on);dial.classList.toggle('rev',rtl());dial.tabIndex=on?0:-1;dialAt()}
row.addEventListener('scroll',()=>{if(Math.abs(row.scrollLeft)>4)dial.classList.remove('hint');dialAt()},{passive:true});
const dialTo=e=>{const r=dial.getBoundingClientRect();slide((e.clientX-r.left)/r.width*row.scrollWidth-row.clientWidth/2)};
dial.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();dial.setPointerCapture(e.pointerId);dial.classList.add('drag');dialTo(e)});
dial.addEventListener('pointermove',e=>{if(dial.classList.contains('drag'))dialTo(e)});for(const t of['pointerup','pointercancel'])dial.addEventListener(t,()=>dial.classList.remove('drag'));
addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&s.m==='inside'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();slide(left()+d*row.clientWidth*.6,'smooth')}});
function rise(){if(s.m!=='inside')return;B.classList.remove('open');mode('focus');scrollTo(0,D.scrollHeight);fit();focusOn(()=>$('#go'))}
// 言葉から探す
let seq=0,tm;async function search(){const id=++seq,q=$('#q').value.trim(),r=await Finder.find(q);if(id!==seq)return;found=r;const ok=new Set(r?.map(x=>x.i));
  for(const L of[btn,cell])L.forEach((b,i)=>{b.classList.toggle('off',!!r&&!ok.has(i));b.classList.toggle('near',!!r&&ok.has(i))});for(let i=0;i<N;i++)s.mask[i]=!r||ok.has(i)?1:0;
  $('#n').textContent=r?(r.length?r.length+'件':'見つかりません'):'';if(r?.length&&s.m==='field'){person(r[0].i);next=2.6}return r}
$('#q').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(search,140)});
$('#find').addEventListener('submit',async e=>{e.preventDefault();clearTimeout(tm);const r=await search();if(r?.length){$('#q').blur();gather(r[0].i)}});
// 操作
for(const n of['#sel','#wall'])$(n).addEventListener('click',e=>{const b=e.target.closest('button');if(b)gather(+b.dataset.i)});
$('#go').onclick=dive;$('#scatter').onclick=()=>scatter();$('#up').onclick=rise;$('#all').onclick=line;
// 帯：指した所の近くだけを開く
const dock=x=>{if(small())return;btn.forEach((b,k)=>{const d=x==null?99:(k+.5)-x;b.style.flexGrow=x==null?'':1+5*Math.exp(-d*d/3.2)})};
$('#sel').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=e.target.closest('[data-i]');if(b){const r=b.getBoundingClientRect();dock(+b.dataset.i+(e.clientX-r.left)/r.width)}});$('#sel').addEventListener('pointerleave',()=>dock(null));
for(const[a,z]of[['pointerover','pointerout'],['focusin','focusout']]){$('#wall').addEventListener(a,e=>{const b=e.target.closest('[data-i]');if(b)s.hv=+b.dataset.i});$('#wall').addEventListener(z,()=>s.hv=-1)}
let dn=0,mv=0,down=false,sx=0,sy=0;
C.addEventListener('contextmenu',e=>{if(e.pointerType==='touch'||down)e.preventDefault()});
C.addEventListener('pointerdown',e=>{if(!ix||!e.isPrimary||e.button)return;$('#q').blur();down=true;dn=performance.now();mv=0;px=sx=e.clientX;py=sy=e.clientY;C.setPointerCapture(e.pointerId)});
addEventListener('pointermove',e=>{if(!e.isPrimary)return;if(down)mv+=Math.abs(e.clientX-px)+Math.abs(e.clientY-py);px=e.clientX;py=e.clientY;idle=0});
const end=ok=>{if(!down)return;down=false;hold=0;if(!ok)return;const dx=px-sx;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(py-sy)*1.5&&performance.now()-dn<700)step(dx<0?1:-1);          // 横にはらうと、隣の人へ
  else if(mv<10&&performance.now()-dn<240){if(s.m==='field')gather(s.i);else if(s.m==='focus')scatter()}};
addEventListener('pointerup',e=>e.isPrimary&&end(true));addEventListener('pointercancel',()=>end(false));addEventListener('blur',()=>end(false));document.addEventListener('visibilitychange',()=>end(false));
addEventListener('keydown',e=>{idle=0;if(!ix||e.ctrlKey||e.metaKey||e.altKey)return;if(e.target===$('#q')){if(e.key==='Escape'){$('#q').value='';search();$('#q').blur()}return}
  if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);else if(e.key==='Escape')s.m==='inside'?rise():s.m==='wall'?line():scatter();else if(e.key==='/'){if(s.m==='field'||s.m==='wall'){e.preventDefault();$('#q').focus()}}
  else if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button,a')&&s.m!=='wall'){e.preventDefault();s.m==='field'?gather(s.i):G[s.i].st?$('#to').click():dive()}});
// 縦の回転はページを送る。中にいるときだけ、章を横に送る
addEventListener('wheel',e=>{idle=0;if(s.m==='inside')row.scrollLeft+=rtl()?-e.deltaY:e.deltaY},{passive:true});
for(const a of document.querySelectorAll('a[href^="#"]'))a.addEventListener('click',e=>{e.preventDefault();if(s.m==='inside')rise();$('#index').inert=false;scrollTo({top:a.hash==='#index'?D.scrollHeight:0,behavior:still||a.hash==='#index'?'auto':'smooth'})});
const nav=[...document.querySelectorAll('header nav a')];let cur=-1;
// いまどこを読んでいるか
function place(){const a=story();const on=a>END-.4;if(on!==ix){ix=on;B.classList.toggle('ix',on);nav.forEach((n,k)=>n.toggleAttribute('aria-current',(k===1)===on));if(!on){down=false;if(s.m!=='inside'&&s.m!=='field')mode('field')}}
  const k=Math.round(a);if(k!==cur){if(cur>=0&&!still)s.hit=Math.max(s.hit,.35);cur=k;secs.forEach((x,i)=>x.classList.toggle('now',i===k))}return a}
let rt;// 右端の目盛り。現在地のまわりが伸び、説明のあいだは「先がある」ことを知らせる波が下へ流れる
const T=42,rail=$('#rail'),NAMES=['現実科学','だれにとっても同じだろうか','現実は脳の中に立ち上がる','全員が、違う現実を生きている','その現実は本物だろうか','あなたにとっての現実を定義しよう','現実とは'],name=p=>NAMES[Math.min(END,Math.floor(p/T*END+.25))];
rail.insertAdjacentHTML('beforeend',Array.from({length:T+1},(_,i)=>`<i style="top:${i/T*100}%"></i>`).join(''));const tick=[...rail.querySelectorAll('i')];let ry=null,rn=-1;
function drawRail(){const c=scrollY/Math.max(1,D.scrollHeight-innerHeight)*T,n=Math.min(T,Math.round(c)),wv=!ix&&!still?c+(s.t%2.2)/2.2*15:-99,fade=1-(s.t%2.2)/2.2;
  tick.forEach((e,i)=>{const d=i-c,h=ry==null?99:i-ry;let v=(i%7?.3:.62)+.7*Math.exp(-d*d/5)+.3*Math.exp(-h*h/3);if(i>c+1)v+=.5*fade*Math.exp(-(i-wv)*(i-wv)/2);e.style.transform=`scaleX(${Math.min(1,v).toFixed(3)})`});
  if(n!==rn){rn=n;tick.forEach((e,i)=>e.className=i===n?'at':i<n?'past':'');rail.setAttribute('aria-valuenow',Math.round(n/T*100));rail.setAttribute('aria-valuetext',name(n))}
  const p=ry??c;$('#rail b').style.top=p/T*100+'%';const t=name(p);if($('#rail b').textContent!==t)$('#rail b').textContent=t}
const railAt=e=>{const r=rail.getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))};
rail.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();rail.setPointerCapture(e.pointerId);rail.classList.add('drag');ry=railAt(e)*T;scrollTo(0,railAt(e)*(D.scrollHeight-innerHeight))});
rail.addEventListener('pointermove',e=>{ry=railAt(e)*T;if(rail.classList.contains('drag'))scrollTo(0,railAt(e)*(D.scrollHeight-innerHeight))});
for(const t of['pointerup','pointercancel'])rail.addEventListener(t,()=>{rail.classList.remove('drag');ry=null});rail.addEventListener('pointerleave',()=>{if(!rail.classList.contains('drag'))ry=null});
addEventListener('resize',()=>{if(ix)scrollTo(0,D.scrollHeight);clearTimeout(rt);rt=setTimeout(()=>{layout();if(s.m==='inside')room()},90)});document.fonts.ready.then(layout);
let next=2.6,turn=0;
const im=new Image();im.onload=()=>open(GFX.start(im));im.onerror=()=>open(false);
function open(ok){if(!ok){GFX.draw=()=>{};B.classList.add('flat')}// 3Dが使えない端末でも、言葉と、全員の顔の一覧は見られる
  // 下の帯には、縮めた1枚を使う（大きい元画像を71回描くと、開いた瞬間に止まる）
  const t=document.createElement('canvas');const tw=150*GRID[0],th=150*GRID[1];t.width=tw;t.height=th;const x=t.getContext('2d');x.fillStyle='#050607';x.fillRect(0,0,tw,th);x.filter='contrast(1.2)';if(im.naturalWidth)x.drawImage(im,0,0,tw,th);t.toBlob(b=>D.style.setProperty('--at',`url(${URL.createObjectURL(b)})`),'image/jpeg',.85);
  layout();nav[0].toggleAttribute('aria-current',true);
  const h=/^#(vol-[\d-]+)$/.exec(location.hash),j=h?G.findIndex(g=>'vol-'+g.id===h[1]||'vol-'+g.v===h[1]):-1;if(j>=0||location.hash==='#index'){history.scrollRestoration='manual';scrollTo(0,D.scrollHeight)}
  s.s=place();if(j>=0)gather(j);
  let l=performance.now();requestAnimationFrame(function L(n){const dt=Math.min(.05,(n-l)/1e3);l=n;const k=r=>1-Math.exp(-r*dt),a=place();if(!still)s.t+=dt;
    s.s+=(a-s.s)*(still?1:k(9));if(Math.abs(a-s.s)<.0005)s.s=a;
    // 霧のあいだは、数秒ごとに別の誰かの気配に入れ替わる
    if(ix&&s.m==='field'&&!still&&(next-=dt)<0){next=2.6;const P=found?.length?found.map(x=>x.i):G.map((_,i)=>i);turn++;person(NEXT>=0&&!found&&turn%3===0?NEXT:P[(P.indexOf(s.i)+1+(found?.length?0:Math.random()*20|0))%P.length])}
    if(s.m==='focus'&&!down&&(idle+=dt)>IDLE)scatter('field');
    const breath=s.m==='field'&&!still?Math.pow(Math.max(0,Math.sin((2.6-next)/2.6*Math.PI)),3)*.5:0,to=s.m==='field'?breath:s.m==='wall'?0:1;
    s.g+=(to-s.g)*k(s.m==='field'?3.2:7.5);s.w+=((s.m==='wall'?1:0)-s.w)*k(still?60:5.5);if(s.m!=='wall'&&s.w<.002)s.w=0;s.mx+=(1-s.mx)*k(8);s.hit*=Math.exp(-6*dt);s.cx+=((!small()&&s.m==='focus'?-.36:s.m==='inside'?-.1:!small()?-.12:0)-s.cx)*k(7);
    s.x+=(px/innerWidth*2-1-s.x)*k(14);s.y+=(1-py/innerHeight*2-s.y)*k(14);
    // 潜り具合 e：長押し→突破→中 を、速さ ev を持つ1つの動きでつなぐ
    if(s.m==='inside')s.ev=Math.min(s.ev+3.2*dt,5*(1-s.e)+.03);
    else if(s.m==='focus'&&!G[s.i].st&&down&&mv<14&&n-dn>200&&s.e<HOLD+.01)s.ev=Math.min(s.ev+1.6*dt,.42);
    else s.ev=Math.max(s.ev-(s.e>.3?4.5:2.4)*dt,-4.5*s.e-.02);
    s.e=Math.min(1,Math.max(0,s.e+s.ev*(still?9:1)*dt));if(s.e===0||s.e===1)s.ev=0;
    if(s.m==='focus'&&down&&s.e>=HOLD&&s.ev>0){down=false;dive()}
    if(s.m==='inside'&&s.e>.72&&!B.classList.contains('open')){B.classList.add('open');$('#up').focus({preventScroll:true})}
    B.classList.toggle('deep',s.e>.34);drawRail();GFX.draw(s);requestAnimationFrame(L)})}im.src=ATLAS;mode('field');
