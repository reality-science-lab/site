// 黒い液体の塊が、ときどき立方体（ロゴの形）に固まり、また溶ける
const tc=document.createElement('canvas');tc.width=2048;tc.height=1152;let tt;
// 言葉を大きく組む：語の切れ目で折り、左右いっぱいにそろえる
function lines(q,n){const s=[...new Intl.Segmenter('ja',{granularity:'word'}).segment(q)].map(s=>s.segment),o=[''],m=q.length/n;for(const w of s){const l=o[o.length-1];if(l&&o.length<n&&l.length+w.length*.5>m&&!/^[、。」のをにはがとでも]/.test(w))o.push(w);else o[o.length-1]+=w}return o}
function TXT(){const X=tc.getContext('2d'),P=innerWidth<700,A=innerWidth/innerHeight;tc.height=Math.min(4096,2048/A|0);const w=2048,h=tc.height;X.clearRect(0,0,w,h);X.fillStyle='#fff';X.textBaseline='top';X.fontKerning='normal';
 const t=S.focus?G[S.i].q:'現実とは',n=S.focus?(t.length<5?1:P?Math.ceil(t.length/9):Math.min(5,Math.ceil(t.length/6))):1,ls=lines(t,n),mw=w*(P?.8:S.focus&&n>1?.54:.86),mh=h*(P?.36:.66)/ls.length;let s=700;const f=()=>X.font=`900 ${s}px "Noto Sans JP"`;f();
 const W1=Math.max(...ls.map(l=>X.measureText(l).width));s=Math.min(mh/1.08,s*mw/W1,h*.46);f();ls.forEach((l,i)=>X.fillText(l,w*(P?.03:.018),(S.focus?h*(P?.1:.13):(h-s)/2)+i*s*1.08));tt?.up()}
start(()=>{TXT();tt=tex(tc);document.fonts.load('900 100px "Noto Sans JP"',G.map(g=>g.q).join('')+'現実とは').then(TXT);addEventListener('resize',TXT);let pf=0;
const g=prog(QUAD,NOISE+`uniform vec2 RT;uniform sampler2D X;uniform float SP;out vec4 o;mat3 rot;
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float solid;
float map(vec3 p){p=rot*p;float sq=1.-HOLD*.3;p.y/=sq;
 float s1=1.7+h1(I+1.)*1.5,s2=1.5+h1(I+2.)*1.7,s3=1.6+h1(I+3.)*1.4;
 float wob=sin(p.x*s1+T*1.7+I)*sin(p.y*s2+T*1.3)*sin(p.z*s3-T*1.5)*.30+sin(p.x*3.1-T*2.1)*sin(p.y*2.7+T*1.9+I)*sin(p.z*3.3+T)*.12*(1.+HIT*2.5+HOLD*2.);
 float blob=length(p)-.98-wob;
 // 立方体の格子：半分だけ固まる（面の向こうとこちらで素材が変わる）
 float cut=smoothstep(-.10,.10,dot(p,normalize(vec3(.8,.45,.35)))-mix(.75,-.35,solid)+.12*sin(T*.9));
 float cs=.42;vec3 id=floor(p/cs+.5),q=p-id*cs;float jit=h2(id.xy+id.z*7.3+I);vec3 wc=id*cs;
 float inside=length(wc)-.98-.12*sin(wc.x*3.+I);float cub=bx(q,vec3(cs*.5*(.93-.35*step(.8,jit))),.012);
 cub=max(cub,-.5);float cu=inside<0.05?cub:max(cub,.0)+.08;
 return mix(blob,cu,cut)*.5;}
vec3 env(vec3 d){float a=atan(d.x,d.z);float v=0.;
 v+=smoothstep(.16,.11,abs(d.y-.55-.1*sin(a*2.)))*1.25;v+=smoothstep(.5,.46,abs(fract(a*.9549+.1)-.5)*2.-.0)*.0;
 v+=smoothstep(.05,.02,abs(d.x-.55))*.9*smoothstep(-.4,.4,d.y+.2);v+=smoothstep(.03,.01,abs(d.x+.72))*.7;
 v+=.16*smoothstep(-.2,1.,d.y);v+=smoothstep(-.35,-.9,d.y)*.32;
 vec3 c=vec3(v)*vec3(.95,.98,1.03);c+=vec3(.9,.13,.06)*smoothstep(.10,.04,abs(d.y+.22+.12*sin(a+1.)))*smoothstep(.0,.6,-d.x)*1.15;return c;}
void main(){vec2 u=gl_FragCoord.xy/R,p=(u*2.-1.)*vec2(ASP,1.);
 solid=clamp(.45+.55*sin(T*.8)+HIT*.7-HOLD,0.,1.);
 // 画面のずれ（グリッチ）
 float row=floor(u.y*34.);float gl=step(.93-.55*HIT-.2*HOLD,h1(row+floor(T*17.)*1.7))*step(.72-HIT,h1(floor(T*6.)));p.x+=gl*(h1(row*3.+floor(T*17.))-.5)*(.12+.8*HIT);
 float a=RT.x,b=RT.y;rot=mat3(1,0,0,0,cos(b),-sin(b),0,sin(b),cos(b))*mat3(cos(a),0,sin(a),0,1,0,-sin(a),0,cos(a));
 float dz=pow(D,2.4)*3.4;vec3 ro=vec3(0,0,3.7-dz),rd=normalize(vec3(p-vec2(.33*ASP*F*(1.-D)*step(1.,ASP),-.13*F*(1.-D)),-1.95));
 vec3 bg=mix(vec3(.60,.615,.635),vec3(.90,.905,.91),smoothstep(-1.1,1.,p.y+.35*sin(p.x*.8)));
 bg*=1.-.33*exp(-pow(length((p-vec2(.16*ASP*F,-1.02))*vec2(.75,3.6)),2.)*1.1);
 vec3 col=bg;float t=max(0.,ro.z-1.75),d=0.;bool hit=false;for(int i=0;i<104;i++){d=map(ro+rd*t);if(d<.0016){hit=true;break;}t+=d;if(t>5.6)break;}if(!hit&&d<.012&&t<5.6)hit=true;
 if(hit){vec3 q=ro+rd*t;vec2 e=vec2(.0025,0);vec3 n=normalize(vec3(map(q+e.xyy)-map(q-e.xyy),map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx)));
  float fr=pow(1.-max(0.,dot(n,-rd)),4.);vec3 r=reflect(rd,n);float ao=clamp(map(q+n*.14)/.075,.15,1.);
  
  // 表面に、その人の顔が映り込む
  vec2 f=face(I,q.xy*.5*vec2(1.)+vec2(.5,.47));vec2 f0=face(PI,q.xy*.5+vec2(.5,.47));f=mix(f0,f,step(h1(row),MX*1.2));
  col=vec3(.012)+env(r)*(.62+.6*fr)*ao*(1.-.72*F*f.y*smoothstep(.2,.7,n.z)*(1.-D));float sc=.5+.5*sin(q.y*190.);col+=pow(f.x,1.7)*f.y*F*max(0.,n.z)*vec3(1.,1.02,1.05)*(.75+.25*sc)*1.25*(1.-D);}
 vec2 tu=gl_FragCoord.xy/R;tu.x+=gl*(h1(row*3.+floor(T*17.))-.5)*(.06+.5*HIT);tu.y=1.-tu.y;float tm=smoothstep(.4,.6,texture(X,(tu-.5)*(1.-D*.5)+.5).a);if(tu.x<0.||tu.x>1.)tm=0.;col=mix(col,hit?vec3(.97):vec3(.03),tm*(1.-smoothstep(.3,.6,D)));
 col=mix(col,vec3(.012),smoothstep(.6,1.,D));
 o=vec4(pow(col,vec3(.92)),1);}`);
return(_,dt)=>{if(pf!=S.focus){pf=S.focus;TXT()}std(g);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tt);gl.uniform1i(gl.getUniformLocation(g,'X'),1);S.rot=(S.rot||0)+dt*(.35+S.hit*S.dir*13);g.u('RT',S.rot*(1-S.f*.0)*.5+S.rx+S.x*.25,S.ry*-1-S.y*.2+.25);gl.drawArrays(gl.TRIANGLES,0,3)}});
