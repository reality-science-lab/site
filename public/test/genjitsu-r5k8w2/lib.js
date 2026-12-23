// 5案の共通部分：選ぶ・長押しで潜る・戻る・シェーダの準備
const $=q=>document.querySelector(q),N=G.length,B=document.body;
const S={i:0,p:0,focus:0,dive:0,f:0,d:0,hit:0,hold:0,m:1,x:0,y:0,px:0,py:0,vx:0,vy:0,down:0,rx:0,ry:0,t:0,dir:1};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pic=i=>`background-image:url(${ATLAS});background-position:${i%4/3*100}% ${(i/4|0)/2*100}%`;
B.insertAdjacentHTML('beforeend',`<canvas id="c"></canvas>
<header id="top"><a href="index.html" aria-label="5案の一覧へ"><img src="${LOGO}" alt=""></a><b>現実科学レクチャーシリーズ</b><nav>${'ABCDE'.split('').map(k=>`<a href="${k}.html"${k==CFG.k?' aria-current="page"':''} aria-label="案${k}">${k}</a>`).join('')}</nav></header>
<h1 id="title">現実とは</h1><p id="hint">${CFG.hint}</p><div id="name"></div><div id="quote" aria-live="polite"></div>
<button id="go"><span>潜る</span><small>長押し</small></button>
<div id="sel">${G.map((g,i)=>`<button data-i="${i}" aria-label="Vol.${g.v} ${g.g}">${CFG.item(g,i)}</button>`).join('')}</div>
<section id="in"></section><button id="up">浮かぶ</button>`);
function fit(el,w,h,max){let a=14,b=max;el.style.fontSize=a+'px';while(b-a>1){const m=(a+b)/2;el.style.fontSize=m+'px';el.scrollWidth<=w+1&&el.scrollHeight<=h+1?a=m:b=m}el.style.fontSize=Math.floor(a)+'px'}
const parts=q=>q.length<9?q:[...new Intl.Segmenter('ja',{granularity:'word'}).segment(q)].map(s=>s.segment).join('\u200b');
function layout(){const g=G[S.i],q=$('#quote'),r=CFG.box(innerWidth,innerHeight);q.innerHTML='<span></span>';q.firstChild.textContent=parts(g.q);q.style.wordBreak='keep-all';for(const k of['left','top','right','bottom'])q.style[k]=r[k]!=null?r[k]+'px':'auto';q.style.width=r.w+'px';q.style.height=r.h+'px';fit(q,r.w,r.h,r.max)}
function select(i,dir){i=(i+N)%N;S.dir=dir||Math.sign(i-S.i)||1;if(i!=S.i||!S.focus){S.p=S.i;S.i=i;S.m=0;S.hit=1}S.focus=1;B.classList.add('focus');const g=G[i];
 $('#name').innerHTML='<i></i><b></b>';$('#name i').textContent='vol.'+g.v;$('#name b').textContent=g.g;
 document.querySelectorAll('#sel button').forEach((b,k)=>b.toggleAttribute('aria-current',k==i));layout();
 B.classList.remove('hit');void B.offsetWidth;B.classList.add('hit');CFG.onselect?.(i)}
function dive(){if(S.dive||!S.focus)return;S.dive=1;S.hold=0;S.dt=performance.now();const g=G[S.i];
 $('#in').innerHTML=`<div><p class="m"></p><h2></h2></div><figure><img alt=""><p><a href="#">レポートを読む</a><a href="#">動画を見る</a></p></figure><div id="ch"></div>`;
 $('#in .m').textContent=`vol.${g.v}　${g.g}　${g.d}`;$('#in h2').textContent=parts(g.q);$('#in h2').style.cssText='word-break:keep-all;font-size:'+Math.max(24,Math.min(innerWidth*.115,innerWidth*(innerWidth<700?.9:.5)/Math.min(g.q.length,8),innerWidth*.62/Math.sqrt(g.q.length*2)))+'px';$('#in img').src=BANNERS[S.i];
 $('#ch').innerHTML=g.ch.map((_,k)=>`<a href="#" style="--n:${k}"></a>`).join('')+'<a class="n" href="#" style="--n:14">ショート動画（これから）</a><a class="n" href="#" style="--n:15">Podcast（これから）</a>';
 g.ch.forEach((t,k)=>$('#ch').children[k].textContent=t);
 setTimeout(()=>S.dive&&B.classList.add('dive'),still?0:CFG.cut||620)}
function up(){if(S.dive){S.dive=0;S.hit=1;B.classList.remove('dive')}else if(S.focus){S.focus=0;S.hit=1;B.classList.remove('focus');document.querySelectorAll('#sel button').forEach(b=>b.removeAttribute('aria-current'))}}
document.addEventListener('click',e=>{if(e.target.closest('a[href="#"]'))e.preventDefault();const b=e.target.closest('#sel button');if(b)select(+b.dataset.i);if(e.target.closest('#up'))up()});
let key=0;addEventListener('keydown',e=>{const k=e.key;if(k=='ArrowRight'||k=='ArrowDown')!S.dive&&select(S.i+(S.focus?1:0),1);else if(k=='ArrowLeft'||k=='ArrowUp')!S.dive&&select(S.i-(S.focus?1:0),-1);else if(k=='Escape')up();else if((k==' '||k=='Enter')&&S.focus&&!S.dive&&!e.target.closest('#sel,#top')){e.preventDefault();key=1}});
addEventListener('keyup',()=>key=0);
let wl=0;addEventListener('wheel',e=>{if(S.dive){$('#ch').scrollLeft-=e.deltaY;return}const n=performance.now();if(n-wl<130||Math.abs(e.deltaY)<8)return;wl=n;select(S.i+(S.focus?Math.sign(e.deltaY):0),Math.sign(e.deltaY))},{passive:true});
let gh=0,dn=0,mv=0;const C=$('#c');
$('#go').addEventListener('pointerdown',e=>{gh=1});
addEventListener('pointermove',e=>{const x=e.clientX,y=e.clientY;if(S.down){S.vx+=(x-S.px)/innerWidth;S.vy+=(y-S.py)/innerHeight;mv+=Math.abs(x-S.px)+Math.abs(y-S.py)}S.px=x;S.py=y});
C.addEventListener('pointerdown',e=>{S.down=1;mv=0;dn=performance.now();S.px=e.clientX;S.py=e.clientY;if(e.pointerType!='mouse'){S.x=S.px/innerWidth*2-1;S.y=1-S.py/innerHeight*2}C.setPointerCapture(e.pointerId)});
const rel=e=>{if(S.down&&mv<8&&performance.now()-dn<260&&e.type=='pointerup'&&!S.dive){const k=CFG.pick?.(e.clientX,e.clientY);select(k??(S.focus?S.i+1:S.i),1)}else if(S.down&&mv>90&&!S.dive&&CFG.swipe!==false&&Math.abs(S.vx)>.12&&S.focus)select(S.i-Math.sign(S.vx));S.down=gh=0};
addEventListener('pointerup',rel);addEventListener('pointercancel',rel);addEventListener('blur',()=>{S.down=gh=key=0});
addEventListener('resize',()=>{size();S.focus&&layout()});
document.fonts.ready.then(()=>S.focus&&layout());
let gl,W,H,scale=CFG.scale||1;
function size(){const r=Math.min(devicePixelRatio,1.5)*scale;W=C.width=innerWidth*r|0;H=C.height=innerHeight*r|0}size();
function prog(v,f){const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);const c={};p.u=(n,...a)=>{const l=c[n]??=gl.getUniformLocation(p,n);if(l)a[0].length?gl['uniform'+(a[1]||1)+'fv'](l,a[0]):gl['uniform'+a.length+'f'](l,...a)};return p}
const QUAD='void main(){gl_Position=vec4(vec2(float(gl_VertexID%2),float(gl_VertexID/2))*4.-1.,0,1);}';
const NOISE=`uniform vec2 R,M;uniform float T,F,D,HIT,HOLD,MX,I,PI,ASP;uniform sampler2D A;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 cell(float i,vec2 u){u=clamp(u,.004,.996);return vec2((mod(i,4.)+u.x)/4.,(floor(i/4.)+1.-u.y)/3.);}
vec2 face(float i,vec2 u){vec2 t=texture(A,cell(i,u)).ra;return t*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5);}
`;
function tex(src,cb){const t=gl.createTexture();const up=()=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);cb?.()};if(src instanceof HTMLCanvasElement)up();else src.onload=up;t.up=up;return t}
function start(draw){gl=C.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl){$('#hint').textContent='この画面は表示できません（WebGL2 が使えないため）';return}
 const im=new Image();S.atlas=tex(im,()=>{let l=performance.now();const api=draw();
  const q=new URLSearchParams(location.search);if(q.has('i')){select(+q.get('i'));if(q.has('dive'))dive()}
  requestAnimationFrame(function L(n){const dt=Math.min(.05,(n-l)/1e3);l=n;S.t+=still?0:dt;const e=(k)=>1-Math.exp(-k*dt);
   S.f+=(S.focus-S.f)*e(11);S.m+=(1-S.m)*e(9);S.hit*=Math.exp(-5.5*dt);
   if(S.dive)S.d=Math.min(1,(n-S.dt)/((CFG.cut||620)+120));else S.d+=(0-S.d)*e(9);
   const mx=S.px/innerWidth*2-1,my=1-S.py/innerHeight*2;S.x+=(mx-S.x)*e(16);S.y+=(my-S.y)*e(16);
   S.rx+=S.vx*3.2;S.ry+=S.vy*3.2;S.vx*=Math.exp(-(S.down?22:3.5)*dt);S.vy*=Math.exp(-(S.down?22:3.5)*dt);
   const h=S.focus&&!S.dive&&(gh||key||(S.down&&mv<8&&n-dn>220));S.hold=h?Math.min(1,S.hold+dt/.62):Math.max(0,S.hold-dt*4);if(S.hold>=1){gh=key=0;S.down=0;dive()}
   $('#go').style.setProperty('--h',S.hold);
   gl.viewport(0,0,W,H);api(n,dt);requestAnimationFrame(L)})});im.src=ATLAS}
function std(p){gl.useProgram(p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,S.atlas);p.u('R',W,H);p.u('ASP',W/H);p.u('M',S.x,S.y);p.u('T',S.t+20);p.u('F',S.f);p.u('D',S.d);p.u('HIT',S.hit);p.u('HOLD',S.hold);p.u('MX',S.m);p.u('I',S.i);p.u('PI',S.p)}

// 入口ページの中で開いているときは、案の切り替えと「一覧へ」を入口に任せる
if(parent!==window)document.querySelectorAll('#top a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();parent.postMessage({rough:a.getAttribute('href')[0]},'*')}));
