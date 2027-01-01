// 描画。ページを通して、同じ点の群れが形を変えていく。見た目は次の値だけで決まり、どれも連続して動く
//   s 話の進み（場面の番号）。場面ごとの形は SEQ：0地平 1一人の顔 2みんなの壁 3同じ顔が2つ（どちらが本物か） 5顔のない人（あなた） 4インデックス
//   インデックスの中：g 集まり具合 ／ e 潜り具合 ／ w 全員を並べる ／ mx 前の人→今の人 ／ hit 衝撃
const GFX=(()=>{
const SEQ=[0,0,1,2,3,5,4];const c=document.getElementById('c');let gl,W,H,back,pts,n;
const COMMON=`#version 300 es
precision highp float;
uniform vec2 R,M,CT,TC;uniform vec4 WR;uniform float T,G,E,HIT,MX,I,PI,ASP,Q,KA,KB,S,WL,HV,NX;uniform float K[${G.length+1}];uniform sampler2D A;
#define HOST ${G.length}.
#define CELL vec2(${GRID[0]}.,${GRID[1]}.)
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 face(float i,vec2 u){u=clamp(u,.004,.996);return texture(A,vec2(mod(i,CELL.x)+u.x,floor(i/CELL.x)+1.-u.y)/CELL).ra;}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
`;
// 奥の面：ごくうすい走査の乱れだけがある黒
const BACK=COMMON+`out vec4 o;void main(){vec2 u=gl_FragCoord.xy/R;float ln=floor(gl_FragCoord.y/3.);
 float b=step(.996-.1*HIT,h1(floor(u.y*60.)+floor(T*14.)*3.));o=vec4(vec3(.019,.022,.026)+.03*b*h2(vec2(floor(u.x*120.),ln+floor(T*20.))),1);}`;
const PV=COMMON+`out vec4 C;
struct P{vec3 p;float a,l,k,z,c;};// 位置、見え方、明るさ、朱の乱れ、大きさ、次回のゲストの色
vec3 curl(vec3 p){return vec3(sin(p.y*2.1+T*.9)+cos(p.z*1.7-T*.6),sin(p.z*2.3+T*.7)+cos(p.x*1.9+T*.8),sin(p.x*2.-T*.5)+cos(p.y*2.2+T))*.5;}
P mixp(P a,P b,float t){return P(mix(a.p,b.p,t),mix(a.a,b.a,t),mix(a.l,b.l,t),mix(a.k,b.k,t),mix(a.z,b.z,t),mix(a.c,b.c,t));}
float nxt(float i){return step(abs(NX-i),.4);}
vec3 relief(vec2 f,vec2 u){vec2 d=(u-vec2(.5,.62))*vec2(3.,2.2);return vec3((u-.5)*2.,(sqrt(max(0.,1.-dot(d,d)))*.17+(f.x-.5)*.035)*f.y);}
// 0 地平：誰のものでもない、ただそこにある世界。ところどころ、四角く欠ける
P plain(vec2 u,float r,float r2){float d=.75+u.y*u.y*9.;vec2 w=vec2((u.x*2.-1.)*ASP*d/2.6*1.15,d);
 vec2 m=w*vec2(1.1,.9)+vec2(T*.07,T*.22);float h=fbm(m);vec2 b=floor(m*vec2(5.,7.));float bx=step(.93,h2(b+floor(T*.6)));
 h=mix(h,floor(h*6.)/6.+.12,bx);float y=-1.02+h*.95*smoothstep(.6,2.4,d);
 float md=length(vec2(w.x*2.6/d,y*2.6/d)-M*vec2(ASP,1.));y+=smoothstep(.5,0.,md)*.22*d*.4;
 return P(vec3(w.x,y,2.6-d),1.,(.12+pow(h,2.6)*3.8)*smoothstep(10.,2.5,d)*smoothstep(.9,3.2,d)*mix(1.,.3,smoothstep(.62,.8,w.x*2.6/d/ASP))*(ASP<.8?smoothstep(-.52,-.2,y*2.6/d):1.),bx*step(.55,r2),.8,0.);}
// 1 一人の顔：世界は、その人の内側に組み立てられる
P one(vec2 u,float r,float r2,vec3 v){vec2 f=face(HOST,u);vec3 q=relief(f,u);bool t=ASP<.8;
 float row=floor(u.y*60.),j=step(.93,h1(row+floor(T*5.)*7.))*(h1(row*3.+floor(T*12.))-.5);q.x+=j*.35;
 float dr=step(.9,r)*(.5+.5*sin(T*.7+r2*6.));q+=v*dr*.5;
 float a=M.x*.3;q.xz=rot(a)*q.xz;q.yz=rot(-M.y*.15)*q.yz;q*=t?.62:min(1.,ASP/1.6);q.xy+=t?vec2(0.,.36):vec2(ASP*.42,-.04);
 return P(q,f.y,pow(f.x,1.5)*1.5+.05,step(.985,r2),1.,0.);}
// 2 みんなの壁：同じ場にいても、見ている現実は一人ずつ違う（rc＝壁の範囲、ix＝インデックスで使うとき）
P wall(vec2 u,float r,float r2,vec4 rc,float ix){
 // 点の間隔が縦横でそろうように、点を並べ直す
 float id=float(gl_VertexID),qc=floor(Q*sqrt(rc.z/rc.w)),qr=floor(Q*Q/qc);u=(vec2(mod(id,qc),mod(floor(id/qc),qr))+.5)/vec2(qc,qr);
 vec2 g=u*TC,ce=floor(g),uv=fract(g);float i=(TC.y-1.-ce.y)*TC.x+ce.x;
 float on=step(id,qc*qr-.5)*step(i,HOST+.5-ix);i=clamp(i,0.,HOST);
 vec2 f=face(i,vec2(.13,.24)+uv*vec2(.74,.76));float ph=h1(i*3.7);
 vec2 mc=(M*vec2(ASP,1.)-rc.xy)/rc.zw*.5+.5;float ov=ix>.5?step(abs(HV-i),.4):smoothstep(1.7,.2,length((mc*TC-ce-.5)*vec2(1.,1.)));
 float blink=smoothstep(.55,1.,sin(T*(.35+ph*.5)+ph*40.));
 float sh=step(.965,h1(i+floor(T*3.)*5.))*(h1(floor(uv.y*9.)+floor(T*14.))-.5)*(1.-ix);
 vec3 q=vec3(rc.xy+((ce+vec2(clamp(uv.x+sh*.5,0.,1.),uv.y)*.96+.02)/TC*2.-1.)*rc.zw,ov*.12);
 float l=pow(f.x,1.35)*1.7+.05,kk=K[int(i)];
 float nx=nxt(i)*ix;l*=ix>.5?max(mix(.72,1.35,ov),nx*1.25)*mix(.14,1.,kk):max(.34+.55*blink,nx*.95)+.7*ov;
 return P(q,f.y*on,l,step(.95,r2)*ov,1.,nx);}
// 3 同じ顔が2つ：どちらが本物か見分けがつかない。走査線が通ると、片方がつくりものだったと分かる。次はもう片方がそうなる
P twin(vec2 u,float r,float r2,float r3,vec3 v){float co=floor(u.x*Q),sd=mod(co,2.);u.x=(floor(co*.5)+.5)/(Q*.5);float tt=T*.3,c=fract(tt),fk=step(abs(mod(floor(tt),2.)-sd),.1);
 vec2 f=face(HOST,u);vec3 q=relief(f,u);
 float ln=1.15-smoothstep(.18,.5,c)*2.3,bk=1.15-smoothstep(.68,.94,c)*2.3,on=fk*step(ln,q.y)*step(q.y,bk),ed=fk*smoothstep(.05,0.,min(abs(q.y-ln),abs(q.y-bk)))*step(.02,c)*step(c,.96);
 // つくりもの：面が四角い目に割れ、格子だけの中身が見える
 vec2 g=q.xy*11.,ce=floor(g),fr=abs(fract(g)-.5);float e=step(.36,max(fr.x,fr.y)),hz=h2(ce+3.);
 q.z=mix(q.z,floor(q.z*9.)/9.+(hz-.5)*.34,on);q.xy+=on*(hz-.5)*.07;q.x+=ed*(h1(floor(u.y*70.)+floor(T*16.))-.5)*.25;q+=v*.02;
 float a=(sd*2.-1.)*.3+M.x*.25;q.xz=rot(a)*q.xz;bool t=ASP<.8;float z=t?.4:.5*min(1.,ASP/1.6);q*=z;q.x+=(sd*2.-1.)*(t?.235:z*.64);q.xy+=t?vec2(0.,.36):vec2(-ASP*.5,-.02);
 float l=pow(f.x,1.5)*1.6+.06;return P(q,f.y*mix(1.,mix(.12,1.,e),on),mix(l,(.3+f.x)*mix(.3,1.1,e),on)+ed*.8,max(on*step(.86,hz)*e,ed*step(.4,r2)),.66,0.);}
// 4 インデックス：霧 → 顔 → ほどけて、中を漂う雲。居場所のあいだを滑らかに移るだけで、消えたり戻ったりしない
P index(vec2 u,float r,float r2,float r3,vec3 v){vec2 fa=face(PI,u),fb=face(I,u);float w=clamp(MX*1.6-r*.6,0.,1.);vec2 f=mix(fa,fb,smoothstep(0.,1.,w));
 vec3 q0=relief(f,u);float gg=smoothstep(r*.45,r*.45+.55,G),md=length(q0.xy-(M*vec2(ASP,1.)-CT)),near=smoothstep(.62,.1,md)*.8*(1.-E),od=max(gg,near);
 vec3 fog=q0*.5+vec3(v.x*.95*ASP,v.y*.82,v.z*1.2)*(.4+r)*(.35+.65*r2),q=mix(fog,q0,od);
 float row=floor(u.y*46.);q.x+=(h1(row+floor(T*24.))-.5)*HIT*1.3*step(.55,h1(row*3.1+floor(T*18.)));q+=v*HIT*.55*step(.35,r);
 q.xz=rot(M.x*.3*od)*q.xz;q.yz=rot(-M.y*.18*od)*q.yz;
 float tall=od*step(ASP,.8);q*=mix(1.,.62,tall);q.xy=q.xy*.97+CT-vec2(0.,mix(.03,.27,tall));
 float low=smoothstep(.55,1.,-(q.y-CT.y));
 float x=clamp((E-r*.34)/.66,0.,1.);x=x*x*(3.-2.*x);
 float glim=pow(max(0.,sin(T*.55)),8.)*.6*x,io=max(glim,smoothstep(.8,.12,md)*.8)*(.35+.65*r3);
 vec3 cv=q0*.55+vec3(v.x*1.25*ASP,v.y*.95,v.z*1.5)*(.4+r)*(.4+.6*r2);
 cv=mix(cv,vec3((r2*2.-1.)*ASP*1.5,(r3*2.-1.)*1.4,1.4-3.*h2(u*11.3))+v*.25,step(.7,h2(u*71.3+5.)));
 vec3 inn=mix(cv,q0,io);inn.xy+=CT;vec2 rd=normalize(q.xy-CT+1e-3);float bp=x*(1.-x);q=mix(q,inn,x);q.xy+=rd*bp*.9*(.3+r2);q.z+=bp*5.*r*r;
 float a=mix(max(f.y*od,(1.-od)*step(.45,r2)),max(f.y*io,(1.-io)*step(.38,r2)),x);
 float l=mix(mix(.35+.5*r,pow(f.x,1.5)*1.5+.05,od*f.y),mix(.4+.5*r,pow(f.x,1.5)*1.5+.05,io*f.y),x)*mix(1.,ASP<.8?.2:.46,x)*(1.-low*.8*(1.-x))*(ASP<.8?mix(.5,1.,max(od,x)):1.);
 return P(q,a,l,step(.985-.12*HIT-.24*bp,r2),1.05+(1.-od)*r*.6,mix(nxt(PI),nxt(I),smoothstep(0.,1.,w))*od*f.y*(1.-x));}
// 5 顔のない人：まだ定義されていない、あなたの現実。輪郭だけがあり、中では世界が組まれかけては消える
P you(vec2 u,float r,float r2,vec3 v){vec2 f=face(HOST,u);bool t=ASP<.8;float d=.012,ed=0.;for(int i=0;i<6;i++){float a=float(i)*1.0472;ed=max(ed,f.y-face(HOST,u+vec2(cos(a),sin(a))*d).y);}
 ed=smoothstep(.15,.7,ed);vec3 q=vec3((u-.5)*2.,0.);float n=fbm(u*7.+vec2(T*.12,-T*.3)),b=step(.8,h2(floor(u*vec2(26.,30.))+floor(T*2.)));
 float dr=step(.8,r2)*(.5+.5*sin(T*.8+r*6.));q+=v*(dr*.35*ed+.03);q.xz=rot(M.x*.25)*q.xz;q*=t?.7:1.12*min(1.,ASP/1.5);q.xy+=t?vec2(0.,.3):vec2(0.,-.06);
 return P(q,max(f.y*step(.35,r),ed),mix(.05+.2*smoothstep(.45,.75,n)+.14*b,1.15,ed),step(.96,r2)*ed+b*step(.9,r)*.7,mix(.8,1.05,ed),0.);}
P shape(int k,vec2 u,float r,float r2,float r3,vec3 v){if(k==0)return plain(u,r,r2);if(k==1)return one(u,r,r2,v);if(k==2)return wall(u,r,r2,vec4(0.,0.,ASP,1.),0.);if(k==3)return twin(u,r,r2,r3,v);if(k==5)return you(u,r,r2,v);return index(u,r,r2,r3,v);}
void main(){float id=float(gl_VertexID);vec2 u=(vec2(mod(id,Q),floor(id/Q))+.5)/Q;float r=h2(u*91.7),r2=h2(u*37.1+3.),r3=h2(u*53.9+7.);
 vec3 v=curl(vec3((u-.5)*2.8,r*.6));P o=shape(int(KA),u,r,r2,r3,v);
 float s=S;if(s>.001){float t=smoothstep(r*.45,r*.45+.55,s);P b=shape(int(KB),u,r,r2,r3,v);o=mixp(o,b,t);
  float m=t*(1.-t)*4.;o.p+=v*m*.5;o.p.x+=(h1(floor(u.y*46.)+floor(T*20.))-.5)*m*.3*step(.8,h1(floor(u.y*46.)*3.1+floor(T*9.)));o.k=max(o.k,step(.97,r2)*m);}
 if(WL>.001){float t=smoothstep(r*.45,r*.45+.55,WL);o=mixp(o,wall(u,r,r2,WR,1.),t);o.p+=v*t*(1.-t)*1.4;}
 float z=2.6-o.p.z;vec2 q=o.p.xy*2.6/max(z,.05);float vis=o.a*smoothstep(.12,.5,z);
 gl_Position=vec4(q/vec2(ASP,1.),0,1);if(z<.12||vis<.04)gl_Position=vec4(9.);
 gl_PointSize=clamp(R.y/Q*o.z*(2.6/max(z,.2))*.82*max(1.,ASP*.62),1.,R.y*.018);
 float L=o.l*vis,kk=clamp(o.k,0.,1.);C=vec4(mix(vec3(L*.94,L*.97,L),vec3(.92,.13,.08)*max(L,.6*vis),kk),1.);
 if(o.c>.01){float t=min(L*1.15,1.3);C.rgb=mix(C.rgb,vec3(min(1.,t*1.5+.05*vis),t*t*.46,t*t*.34),clamp(o.c,0.,1.));}}`;
const PF=`#version 300 es
precision mediump float;in vec4 C;out vec4 o;void main(){o=C;}`;
const QV=`#version 300 es
void main(){gl_Position=vec4(vec2(float(gl_VertexID%2),float(gl_VertexID/2))*4.-1.,0,1);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const m={};p.at=k=>k in m?m[k]:m[k]=gl.getUniformLocation(p,k);p.ok=gl.getProgramParameter(p,gl.LINK_STATUS);return p}
function size(){const r=Math.min(devicePixelRatio,1.5),w=innerWidth*r|0,h=innerHeight*r|0;if(w!==c.width)c.width=w;if(h!==c.height)c.height=h;W=w;H=h;n=innerWidth<700?190:300}
function setup(im){back=prog(QV,BACK);pts=prog(PV,PF);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindVertexArray(gl.createVertexArray());return back.ok&&pts.ok}
return{size,start(im){gl=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return false;size();if(!setup(im))return false;c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',()=>setup(im));return true},
draw(s){const asp=W/H;
 gl.viewport(0,0,W,H);for(const p of[back,pts]){gl.useProgram(p);const f=(k,...v)=>gl['uniform'+v.length+'f'](p.at(k),...v);f('R',W,H);f('T',s.t);f('HIT',s.hit);if(p===back){gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,3);continue}
  f('M',s.x,s.y);f('CT',s.cx*asp,0);f('G',s.g);f('E',s.e);f('MX',s.mx);f('I',s.i);f('PI',s.p);f('ASP',asp);f('Q',n);const i=Math.min(s.s|0,SEQ.length-2);f('KA',SEQ[i]);f('KB',SEQ[i+1]);f('S',s.s-i);f('WL',s.w);f('HV',s.hv);f('NX',s.nx);f('TC',...s.tc);f('WR',s.wr[0]*asp,s.wr[1],s.wr[2]*asp,s.wr[3]);gl.uniform1fv(p.at('K'),s.mask);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.drawArrays(gl.POINTS,0,n*n)}}}})();
