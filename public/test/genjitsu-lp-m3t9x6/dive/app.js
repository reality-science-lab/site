// 1つの場面 show(s) を、動画では時刻表（film）が、WEBではタップ（loop）が動かす。だから動画とWEBは同じ体験になる
const $=q=>document.querySelector(q),SITE='https://reality-science.com',FIRST=G.findIndex(g=>g.q),ALL=G.map((g,i)=>g.q?i:-1).filter(i=>i>=0);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// 本人の映像と声がある回だけの、断片の台本（at は声の頭からの秒）。ほかの回はショート・Clips・章の題名から自動で作る
const TALK={76:{ans:[[0,'私にとっての現実とは','s'],[2.1,'学び続けること、'],[4.0,'一緒に育つこと、'],[5.2,'そのモラトリアム']],
 f:[{film:[0,39],dur:3.9,say:[[0,'貴族の遊びを'],[1.1,'見せられる'],[2.72,'平民の気持ち']],cap:'若手から見ると',id:'k9L02cj_I1k'},
    {film:[39,39],pos:[0,.15],dur:3.9,say:[[0,'手書きもできて'],[1.3,'AIも使いこなせて']],cap:'会社が欲しい新卒のスキル',id:'_GKDcJCXhnE'},
    {film:[78,37],pos:[0,.1],dur:3.74,say:[[0,'本当に'],[.75,'未来を変えた'],[1.5,'瞬間']],cap:'AI作品への抵抗が55%から23%に',id:'_GKDcJCXhnE'}]}};
const parts=g=>TALK[g.id]?.f||[...g.sh.map(x=>({cap:'ショートで見る',txt:x.t,url:'https://www.youtube.com/shorts/'+x.id})),...g.cl.map(x=>({cap:'Clipsで聴く',txt:x.t,url:'https://www.youtube.com/watch?v='+x.id})),
 ...[.15,.45,.75].map(k=>g.ch.length*k|0).filter((k,i,a)=>g.ch[k]&&a.indexOf(k)===i).map(k=>({cap:'レポートで読む',txt:g.ch[k],url:SITE+g.url+'#'+encodeURIComponent(g.cid[k])}))].slice(0,3);
let KEEP;try{KEEP=new Set(JSON.parse(localStorage.getItem('genjitsu')||'[]'))}catch{KEEP=new Set()}
const s={t:20,i:FIRST,g:0,z:0,e:0,d:0,fo:0,fi:0,fp:[0,0],w:0,hit:0,x:0,y:0,cy:.2,me:-1,lit:new Float32Array(G.length+1)};
let F=[],cur=-1;
const RT=27;$('#rail').innerHTML=Array.from({length:RT+1},(_,i)=>`<i style="top:${i/RT*100}%"></i>`).join('');const tick=[...$('#rail').children];
$('#wall').innerHTML=ALL.map(i=>`<button data-i="${i}" aria-label="vol.${G[i].v} ${G[i].g}"></button>`).join('');
const op=(e,v,tf)=>{e.style.opacity=v.toFixed(3);e.style.visibility=v<.01?'hidden':'visible';if(tf!=null)e.style.transform=tf};
function person(i){s.i=i;const g=G[i],T=TALK[g.id];F=parts(g);cur=-1;$('#who b').textContent='vol.'+g.v;$('#who span').textContent=g.g;
 const a=$('#ans');a.style.fontSize='';a.classList.toggle('fix',!!T);if(T)a.innerHTML=T.ans.map(x=>`<span class="${x[2]||''}">${x[1]}</span>`).join('');
 else{a.innerHTML='<span class="s">現実とは</span><span></span>';a.lastChild.textContent=[...new Intl.Segmenter('ja',{granularity:'word'}).segment(g.q)].map(x=>x.segment).join('\u2060').replaceAll('\u2060','');
  // 長い答えは、案内文にかからない高さに収まるまで縮める
  const room=$('#s').clientHeight*610/1920;for(let z=108;z>=40;z-=4){a.style.fontSize=`calc(${z}*var(--u))`;if(a.scrollHeight<=room)break}}
 tick.forEach((e,k)=>e.classList.toggle('l',F.some((_,n)=>Math.round((n+.6)/F.length*RT)===k)))}
function setFrag(k){if(k===cur)return;cur=k;const f=F[k],e=$('#frag');if(!f)return;e.classList.toggle('solo',!f.film);
 e.querySelector('.say').innerHTML=(f.say||[[0,'']]).map(x=>`<span>${x[1]}</span>`).join('');if(f.txt){const p=e.querySelector('.say span');p.textContent=f.txt;p.style.fontSize=f.txt.length>20?'.76em':''}
 e.querySelector('.cap').textContent=f.cap;const o=$('#open');o.href=f.url||'https://www.youtube.com/shorts/'+f.id;o.textContent=f.url?f.cap:'ショート動画を見る'}
// ui：at 声の時刻（答え）、av 答えの濃さ、k 断片の番号、ft 断片の時刻、fz 断片の距離（0遠い 1目の前 2通りすぎた）、p 深さ、ring、ev 壁の言葉、n 数
function show(ui){GFX.draw(s);const g=G[s.i],T=TALK[g.id];
 [...$('#ans').children].forEach((e,k)=>{const t0=T?T.ans[k][0]:k*.35,v=ss(t0,t0+.16,ui.at);op(e,v,`translateX(${((1-v)*-26).toFixed(1)}px)`)});op($('#ans'),ui.av,`scale(${1+(1-ui.av)*.5*(ui.out?1:0)})`);
 op($('#who'),ui.wv??ui.av);
 if(ui.k>=0){setFrag(ui.k);const f=F[ui.k],z=ui.fz,o=ss(.35,.8,z)*(1-ss(1.25,1.7,z));op($('#frag'),o,`scale(${(z<1?.35+.65*z:1+(z-1)*(z-1)*2.6).toFixed(4)})`);$('#frag').classList.toggle('on',o>.8&&!REC);
  [...$('#frag .say').children].forEach((e,n)=>{const t0=f.say?.[n][0]??0;op(e,ss(t0,t0+.14,ui.ft))})}else{op($('#frag'),0);$('#frag').classList.remove('on')}
 op($('#rail'),ui.rv);const at=Math.round(ui.p*RT);tick.forEach((e,k)=>e.classList.toggle('at',k===at));
 op($('#ring'),ui.ring>0?1:0,`scale(${1.25-.25*cl(ui.ring*3)})`);$('#ring').style.setProperty('--o',1-cl(ui.ring));op($('#end'),ui.ev)}
function lit(set){s.lit.fill(0);for(const i of set)s.lit[i]=1}

/* ---------- 動画：時刻から場面を決める（同じ時刻なら、いつも同じ絵） ---------- */
const V={dive:7.35,f:[8.55,12.45,16.4],rise:20.2,wall:20.45,ask:22.75,T:26.09};
function film(t){const a=ss(-.55,.75,t),k=V.f.findLastIndex(x=>t>=x-.45),f=k>=0?F[k]:null,ft=f?t-V.f[k]:0,e=ss(V.dive+.55,V.dive+1.3,t),dv=cl((t-V.dive)/1.05),r=ss(V.rise,V.rise+1.1,t),tt=t>V.T-1.4?t-V.T:t;   // 壁が見えているあいだに時計を巻き戻し、最後のコマを最初のコマにつなぐ
 s.t=12+tt;s.x=Math.sin(tt*.5)*.5;s.y=.1;s.cy=.2;
 s.g=.12+.88*(tt<0?ss(-.55,.75,tt):a);s.z=ss(0,V.dive,t)*.6+ss(V.dive-.85,V.dive+.1,t)*.4+dv*dv*1.25;s.e=e;if(t>V.wall+1)s.e=0,s.z=0;
 // 進む距離：断片の前では遅く、あいだは速い
 s.d=0;for(let x=V.dive;x<t;x+=.02){const n=V.f.findIndex((b,i)=>x>=b&&x<b+F[i].dur-.25);s.d+=(x>V.rise?-9*ss(V.rise,V.rise+.3,x):n>=0?.45:4.2)*.02}s.d+=40;
 s.fo=f?ss(-.4,.3,ft)*(1-ss(f.dur-.18,f.dur+.32,ft)):0;s.fi=f?f.film[0]+Math.min(f.film[1]-1,Math.max(0,ft*10|0)):0;
 s.fp=f?.pos||[0,0];
 s.w=r*(1-ss(V.T-1.35,V.T-.1,t));s.me=s.i;lit([s.i]);
 s.hit=[0,V.dive+.15,V.f[1]-.3,V.f[2]-.3,V.rise,V.T].reduce((h,x)=>Math.max(h,t>=x?Math.exp(-(t-x)*6)*(x===0||x===V.dive+.15?.9:.35):x===V.T?Math.exp((t-x)*7)*.9:0),0);
 show({at:t+.02,av:1-ss(V.dive+.1,V.dive+.45,t),out:1,wv:t<V.rise?1:1-ss(V.rise,V.rise+.2,t),k:f&&ft<f.dur+.4?k:-1,ft,fz:f?(ft<0?.4+ (ft+.45)/.45*.55:ft<f.dur-.2?.95+ft/f.dur*.05:1+(ft-f.dur+.2)*1.8):0,
  p:t<V.rise?cl((t-V.dive)/(V.f[2]+3.6-V.dive))*.92:.92*(1-r),rv:ss(V.dive,V.dive+.4,t)*(1-ss(V.rise+.7,V.rise+1,t)),ring:t>V.dive-.85&&t<V.dive+.12?(t-V.dive+.85)/.85:0,ev:ss(V.wall+.75,V.wall+.95,t)*(1-ss(V.T-1.1,V.T-.8,t))})}

/* ---------- WEB：タップで進める ---------- */
// 画面のどこでも、1回のタップ（クリック）で次の場面へ。霧(0) → 顔(1) → 断片(2…) → 壁(L+2) → 次のゲストの顔(L+3)。あいだの絵は、位置 P がそのまま動かす
let m='fog',P=0,L=0,at=0,ft=0,stop=-1,tm=0,nx=0,prev=0,mark=true,px=innerWidth/2,py=innerHeight/2,snd={},ctx,node,on=false,av=0,rv=0,ev=0;
let B=0;   // いまの場面。P がここへ寄っていく
const TAP=matchMedia('(pointer:coarse)').matches?'タップ':'クリック';
const hint=t=>{if($('#hint').textContent!==t)$('#hint').textContent=t};
function layout(){L=F.length}
function jump(k){B=P=k}
// 動いている途中の2回目は受けない（続けて触れて、場面を飛ばさないように）
function step(d){if(Math.abs(B-P)<.3)B=cl(B+d,0,L+3)}
addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY});
addEventListener('click',e=>{if(!REC&&!e.target.closest('a,button'))step(1)});
addEventListener('keydown',e=>{const on=e.target.closest?.('button,a')&&(e.key===' '||e.key==='Enter'),d={ArrowDown:1,ArrowRight:1,PageDown:1,' ':1,Enter:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(d&&!on&&!e.repeat){e.preventDefault();step(d)}});
// 音：ボタンに触れたら、いまの場面の途中から鳴らす
const hush=()=>{try{node?.stop()}catch{}node=null},play=(k,o=0)=>{hush();if(!on||!snd[k]||!TALK[G[s.i].id]||o>=snd[k].duration)return;node=ctx.createBufferSource();node.buffer=snd[k];node.connect(ctx.destination);node.start(0,o)};
async function sound(){on=!on;$('#snd').textContent=on?'音を消す':'音を出す';$('#snd').setAttribute('aria-pressed',on);if(!on)return hush();
 if(!ctx){ctx=new(window.AudioContext||webkitAudioContext)();for(const k of['ans','f1','f2','f3'])snd[k]=await ctx.decodeAudioData(await(await fetch(MEDIA[k])).arrayBuffer())}ctx.resume();if(m==='face')play('ans',at);else if(m==='in'&&stop>=0)play('f'+(stop+1),ft)}
function pick(){const R=ALL.filter(i=>!KEEP.has(i)&&i!==s.i),A=R.length?R:ALL.filter(i=>i!==s.i);return A[Math.random()*A.length|0]}
function go(x){if(x===m)return;const from=m;m=x;document.body.dataset.m=x;hush();$('#wall').style.display=x==='wall'?'grid':'none';stop=-1;
 if(x==='face'){at=0;s.hit=from==='in'?.4:1;play('ans');history.replaceState(null,'','#vol-'+G[s.i].id)}
 if(x==='in')s.hit=.9;if(x==='wall')wall()}
function wall(){s.hit=.4;s.me=s.i;prev=s.i;if(mark){KEEP.add(s.i);try{localStorage.setItem('genjitsu',JSON.stringify([...KEEP]))}catch{}}lit(KEEP);nx=pick();const g=G[s.i];
 $('#end .t').textContent='ほかのゲストの現実へ';$('#end nav').innerHTML='<button>次のゲスト</button>'+(mark?`<a target="_blank" rel="noopener" href="${SITE+g.url}">レポート</a>${g.vid[0]?`<a target="_blank" rel="noopener" href="${g.vid[0]}">本編の動画</a>`:''}`:'')+'<a href="../#index">入口へもどる</a>';
 $('#end nav button').onclick=()=>step(1);mark=true}
$('#wall').onclick=e=>{const b=e.target.closest('button');if(b){person(+b.dataset.i);layout();jump(1)}};
$('#map').onclick=()=>{mark=KEEP.has(s.i);jump(L+2)};$('#snd').onclick=sound;$('#prev').onclick=()=>step(-1);
function loop(l){requestAnimationFrame(function R(n){const dt=Math.min(.05,(n-l)/1e3);l=n;const k=r=>1-Math.exp(-r*dt),y=B,P0=P;P+=(y-P)*(still?1:k(4.6));if(Math.abs(y-P)<.001)P=y;if(!still)s.t+=dt;s.hit*=Math.exp(-6*dt);
 s.x+=(px/innerWidth*2-1-s.x)*k(8);s.y+=(1-py/innerHeight*2-s.y)*k(8);
 // 壁の先は次のゲスト。着いたら、見た目はそのままで先頭の「顔」へ巻き戻す
 if(P>L+2.5&&s.i!==nx&&m==='wall')person(nx);
 go(P<.5?'fog':P<1.5?'face':P<L+1.5?'in':P<L+2.5?'wall':'face');if(m==='wall'&&s.i!==prev)person(prev);
 if(B===L+3&&P>L+2.985){layout();jump(1)}
 at+=dt;if(m==='fog'&&y<.01){if((tm+=dt)>3.2){tm=0;if(!location.hash&&KEEP.size){person(ALL[Math.random()*ALL.length|0]);layout()}}}
 const N=F.length,p=P-1.5,hold=m==='face'&&P<1.5?cl((P-1)/.5):0;let q=-1,fz=0,c=0;
 if(m==='in'){q=cl(Math.floor(p),0,N-1);c=p-q;fz=c<.5?c*1.9:c<.62?.95+(c-.5)*.4:1+(c-.62)*2.7;
  if(Math.abs(c-.5)>.4)stop=-1;else if(Math.abs(c-.5)<.2&&stop!==q&&s.e>.6){stop=q;ft=0;play('f'+(q+1))}if(stop===q)ft+=dt}
 s.d+=(m==='in'&&P<L+3?(P-P0)*7:0)+(m==='in'?.25*dt:0);
 hint(m==='fog'?TAP+'してはじめる':m==='face'&&at>1&&hold<.1||m==='in'&&stop===q&&ft>.9?TAP+'で次へ':'');
 const f=F[q],fo=f?.film&&stop===q&&Math.abs(c-.5)<.18?1:0;s.fo+=(fo-s.fo)*k(6);if(f?.film)s.fp=f.pos||[0,0],s.fi=f.film[0]+Math.min(f.film[1]-1,ft*10|0);
 const gt=m==='fog'?.1+.1*Math.sin(s.t*.8)+.8*ss(.03,.5,P):m==='wall'?0:1;
 s.g+=(gt-s.g)*k(m==='fog'?4:4.5);s.z+=((m==='face'?.1+Math.min(.4,at*.05)+hold*.7:m==='in'?2.3:0)-s.z)*k(m==='in'?4.5:4);
 s.e+=((m==='in'?1:0)-s.e)*k(m==='in'?(s.z>1.35?5:.6):4);s.w+=((m==='wall'?1:0)-s.w)*k(4);if(s.w<.002)s.w=0;if(s.e<.002)s.e=0;
 av+=((m==='face'?1:0)-av)*k(9);rv+=((m==='in'?1:0)-rv)*k(8);ev+=((m==='wall'?1:0)-ev)*k(8);$('#snd').hidden=!TALK[G[s.i].id]||m==='wall';$('#map').hidden=m==='wall';
 show({at,av,out:m==='in',wv:Math.max(av,rv),k:s.e>.5?q:-1,ft:stop===q?ft:f?.film?-1:9,fz,p:cl(p/N),rv,ring:hold>.03?hold:0,ev});$('#open').classList.toggle('on',m==='in'&&stop===q&&ft>.9&&Math.abs(c-.5)<.1);$('#prev').hidden=m!=='face'&&m!=='in';$('#end nav').style.visibility=m==='wall'?'visible':'hidden';
 requestAnimationFrame(R)})}
const load=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
const h=/^#vol-([\d-]+)$/.exec(location.hash),h76=h?G.findIndex(g=>g.id===h[1]||String(g.v)===h[1]):-1;
Promise.all([load(ATLAS),load(window.MEDIA?.film),document.fonts.load('900 40px "Zen Old Mincho"','現実とは貴族学び'),document.fonts.load('900 40px "Noto Sans JP"','現実'),document.fonts.load('700 40px Barlow','76')]).then(([a,f])=>{GFX.start(a,f);addEventListener('resize',GFX.size);
 if(REC){person(G.findIndex(g=>g.id==='76'));$('#end .t').textContent='ほかのゲストの現実はWEBから';$('#end .b').textContent='現実科学レクチャーシリーズ';window.film=film;film(0);window.ready=true;return}
 person(h76>=0?h76:KEEP.size?ALL[Math.random()*ALL.length|0]:G.findIndex(g=>TALK[g.id])); // 初めての人は、声のある回から
 layout();document.body.dataset.m='fog';loop(performance.now());window.dbg={s,get m(){return m},get p(){return P},get L(){return L},get on(){return on}}});
