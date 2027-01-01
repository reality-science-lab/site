// 描画。同じ点の群れが、霧 → 顔 → 内側の地形 → 語る本人 → みんなの壁 と形を変えていく。LP/gfx.js と同じ点・同じ色
//   g 集まり具合 ／ z 顔への寄り ／ e 潜り具合 ／ d 進んだ距離 ／ fo 断片の見え方 ／ fi 断片のコマ ／ w 壁 ／ hit 衝撃
const GFX=(()=>{
const c=document.getElementById('c');let gl,W,H,back,pts,n,film=null;
const COMMON=`#version 300 es
precision highp float;
uniform vec2 R,M,FP;uniform float T,G,Z,E,DD,FO,FI,WL,HIT,I,ASP,Q,ME,CY;uniform float K[${G.length+1}];uniform sampler2D A,F;
#define CELL vec2(${GRID[0]}.,${GRID[1]}.)
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 face(float i,vec2 u){u=clamp(u,.004,.996);return texture(A,vec2(mod(i,CELL.x)+u.x,floor(i/CELL.x)+1.-u.y)/CELL).ra;}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
`;
const BACK=COMMON+`out vec4 o;void main(){vec2 u=gl_FragCoord.xy/R;float ln=floor(gl_FragCoord.y/3.);
 float b=step(.996-.1*HIT,h1(floor(u.y*60.)+floor(T*14.)*3.));o=vec4(vec3(.019,.022,.026)+.03*b*h2(vec2(floor(u.x*120.),ln+floor(T*20.))),1);}`;
const PV=COMMON+`out vec4 C;
struct P{vec3 p;float a,l,k,z;};
vec3 curl(vec3 p){return vec3(sin(p.y*2.1+T*.9)+cos(p.z*1.7-T*.6),sin(p.z*2.3+T*.7)+cos(p.x*1.9+T*.8),sin(p.x*2.-T*.5)+cos(p.y*2.2+T))*.5;}
P mixp(P a,P b,float t){return P(mix(a.p,b.p,t),mix(a.a,b.a,t),mix(a.l,b.l,t),mix(a.k,b.k,t),mix(a.z,b.z,t));}
// 霧と顔
P head(vec2 u,float r,float r2,vec3 v){vec2 f=face(I,u);vec2 d=(u-vec2(.5,.62))*vec2(3.,2.2);
 vec3 q0=vec3((u-.5)*2.,(sqrt(max(0.,1.-dot(d,d)))*.24+(f.x-.5)*.05)*f.y);
 float gg=smoothstep(r*.45,r*.45+.55,G);
 vec3 fog=vec3(v.x*1.15*ASP,v.y*.95,v.z*1.2)*(.5+r)*(.4+.65*r2)+q0*vec3(.35,.5,.5),q=mix(fog,q0*(.6+min(Z,1.)*.12),gg);
 float row=floor(u.y*46.);q.x+=(h1(row+floor(T*24.))-.5)*HIT*1.1*step(.55,h1(row*3.1+floor(T*18.)));q+=v*HIT*.4*step(.4,r);
 q+=v*step(.93,r2)*.12*gg;
 float a=(M.x*.3+sin(T*.5)*.16)*gg;q.xz=rot(a)*q.xz;q.yz=rot(-M.y*.15*gg)*q.yz;q.y+=CY*gg;q.z+=min(Z,1.)*.2*gg;
 float dz=max(0.,Z-1.);q.xy-=vec2(-.12,CY+.14)*smoothstep(0.,.7,dz)*gg;q.z+=dz*2.5*gg;q.xy+=normalize(q.xy+1e-3)*dz*dz*r2*.25;   // Z が1を越えると、目の間へ突っこむ
 return P(q,mix(step(.42,r2),f.y,gg),mix(.34+.5*r,(pow(f.x,1.4)*1.55+.05)*mix(mix(.35,1.,smoothstep(-.2,-.04,q.y)),1.,smoothstep(1.,1.2,Z)),gg*f.y),step(.985-.1*HIT,r2),1.05+(1.-gg)*r*.7);}
// 内側：上下に広がる地形。前へ進むと流れていく
P land(vec2 u,float r,float r2,float r3){float L=9.,di=L-mod(r*L+DD,L),wz=di+DD,up=step(.62,r3);
 vec2 w=vec2((r2*2.-1.)*3.4,wz);float h=fbm(w*vec2(1.2,.9)+up*31.);vec2 b=floor(w*vec2(3.,3.));float bx=step(.9,h2(b+up*7.));h=mix(h,floor(h*6.)/6.+.18,bx);
 float y=mix(-1.25+h*1.15,1.3-h*1.1,up);float dust=step(.93,h2(u*71.3+5.));
 if(dust>.5)y=(h2(u*13.7)*2.-1.)*1.3;
 float side=abs(w.x)/3.4;y*=1.-.25*side;
 return P(vec3(w.x,y,2.6-di),1.,(.2+pow(h,2.)*4.2)*smoothstep(L,L*.5,di)*smoothstep(.1,.7,di)*(dust>.5?.5:1.),bx*step(.6,h2(u*5.3)),1.25);}
// 断片：語っている本人の映像を、点で組む
P talk(vec2 u,float r,float r2,vec3 v){float cx=mod(FI,12.),cy=floor(FI/12.);vec2 uv=clamp(u,.01,.99);
 float f=texture(F,vec2((cx+uv.x)/12.,(cy+1.-uv.y)/10.)).r;float on=smoothstep(.06,.1,f)*step(.075,u.y+step(.13,u.x));f=max(0.,(f-.12)/.88);
 vec3 q=vec3((u.x-.41)*1.36,(u.y-.5)*1.36+.17,(f-.5)*.16)+vec3(FP,0.);float row=floor(u.y*52.);
 q.x+=step(.94,h1(row+floor(T*6.)*7.))*(h1(row*3.+floor(T*12.))-.5)*.16;q+=v*step(.95,r2)*.14;q.xz=rot(-.12+sin(T*.6)*.1)*q.xz;
 return P(q,on,(pow(f,1.35)*1.45+.04)*mix(.3,1.,smoothstep(-.24,-.08,q.y)),step(.988,r2),1.);}
// 壁：潜った人だけが明るい。ほかはまだ暗い
P wall(vec2 u,float r,float r2){vec2 tc=vec2(8.,9.),hf=vec2(ASP<.8?ASP*.92:.62,.67);float cyy=.24;
 vec2 g=u*tc,ce=floor(g),uv=fract(g);float c=(tc.y-1.-ce.y)*tc.x+ce.x,i=c+${G.findIndex(g=>g.q)}.;float on=step(c,${G.filter(g=>g.q).length}.-.5);i=min(i,${G.length-1}.);
 vec2 f=face(i,vec2(.14,.26)+uv*vec2(.72,.72));float k=K[int(i)],me=step(abs(i-ME),.4);
 vec2 cc=((ce+.5)/tc*2.-1.)*hf,p=cc+(uv-.5)*2./tc*hf*mix(.93,1.02+.35*me,k);
 float bl=.5+.5*sin(T*(.7+h1(i))+i*2.);
 return P(vec3(p.x,p.y+cyy,me*.12+k*.03),f.y*on,pow(f.x,1.35)*mix(.34+.16*bl,1.7,k)+.03,step(.992,r2)*k,1.);}
void main(){float id=float(gl_VertexID);vec2 u=(vec2(mod(id,Q),floor(id/Q))+.5)/Q;float r=h2(u*91.7),r2=h2(u*37.1+3.),r3=h2(u*53.9+7.);
 vec3 v=curl(vec3((u-.5)*2.8,r*.6));P o=head(u,r,r2,v);
 if(E>.001){float x=clamp((E-r*.34)/.66,0.,1.);x=x*x*(3.-2.*x);P b=land(u,r,r2,r3);vec2 rd=normalize(o.p.xy-vec2(0.,CY)+1e-3);
  if(FO>.001){float t=smoothstep(r3*.4,r3*.4+.6,FO)*step(r2,.93);P s=talk(u,r,r2,v);b=mixp(b,s,t);b.p.z+=t*(1.-t)*2.;b.p+=v*t*(1.-t)*.8;}
  o=mixp(o,b,x);float bp=x*(1.-x);o.p.xy+=rd*bp*1.1*(.3+r2);o.p.z+=bp*6.*r*r;o.k=max(o.k,step(.95,r2)*bp*4.);}
 if(WL>.001){float t=smoothstep(r*.45,r*.45+.55,WL);o=mixp(o,wall(u,r,r2),t);o.p+=v*t*(1.-t)*1.4;}
 float z=2.6-o.p.z;vec2 q=o.p.xy*2.6/max(z,.05);float vis=o.a*smoothstep(.12,.5,z);
 gl_Position=vec4(q/vec2(ASP,1.),0,1);if(z<.12||vis<.04)gl_Position=vec4(9.);
 gl_PointSize=clamp(R.y/Q*o.z*(2.6/max(z,.2))*.82,1.,R.y*.014);
 float l=o.l*vis,kk=clamp(o.k,0.,1.);C=vec4(mix(vec3(l*.94,l*.97,l),vec3(.92,.13,.08)*max(l,.6*vis),kk),1.);}`;
const PF=`#version 300 es
precision mediump float;in vec4 C;out vec4 o;void main(){o=C;}`;
const QV=`#version 300 es
void main(){gl_Position=vec4(vec2(float(gl_VertexID%2),float(gl_VertexID/2))*4.-1.,0,1);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.linkProgram(p);const m={};p.at=k=>k in m?m[k]:m[k]=gl.getUniformLocation(p,k);p.ok=gl.getProgramParameter(p,gl.LINK_STATUS);return p}
function tex(unit,im){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());if(im)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
function size(){const r=Math.min(devicePixelRatio,1.5),w=innerWidth*r|0,h=innerHeight*r|0;if(w!==c.width)c.width=w;if(h!==c.height)c.height=h;W=w;H=h;n=window.REC?400:innerWidth<700?270:340}
function setup(im,fm){back=prog(QV,BACK);pts=prog(PV,PF);tex(0,im);tex(1,fm);gl.bindVertexArray(gl.createVertexArray());return back.ok&&pts.ok}
return{size,start(im,fm){gl=c.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:!!window.REC,powerPreference:'high-performance'});if(!gl)return false;size();
  c.addEventListener('webglcontextlost',e=>e.preventDefault());c.addEventListener('webglcontextrestored',()=>setup(im,fm));return setup(im,fm)},
draw(s){const asp=W/H;gl.viewport(0,0,W,H);for(const p of[back,pts]){gl.useProgram(p);const f=(k,...v)=>gl['uniform'+v.length+'f'](p.at(k),...v);f('R',W,H);f('T',s.t);f('HIT',s.hit);
  if(p===back){gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,3);continue}
  gl.uniform1i(p.at('A'),0);gl.uniform1i(p.at('F'),1);f('M',s.x,s.y);f('FP',...s.fp);f('G',s.g);f('Z',s.z);f('E',s.e);f('DD',s.d);f('FO',s.fo);f('FI',s.fi);f('WL',s.w);f('I',s.i);f('ME',s.me);f('CY',s.cy);f('ASP',asp);f('Q',n);gl.uniform1fv(p.at('K'),s.lit);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);gl.drawArrays(gl.POINTS,0,n*n)}}}})();
