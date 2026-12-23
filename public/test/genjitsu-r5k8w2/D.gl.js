// 12人の言葉が12段の活字になる。触れた段だけが開き、ほかはバーコードまでつぶれる
const RH=170,TW=4096,cv=document.createElement('canvas');cv.width=TW;cv.height=RH*12;const X=cv.getContext('2d'),wd=[];
function ink(){X.clearRect(0,0,TW,cv.height);X.textBaseline='middle';X.fillStyle='#fff';G.forEach((g,i)=>{let s=150;const f=()=>X.font=`900 ${s}px ${i%2?'"Noto Sans JP"':'"Noto Serif JP"'}`;f();while(X.measureText(g.q).width>TW-20){s-=2;f()}const w=X.measureText(g.q).width;wd[i]=w;X.fillText(g.q,0,RH*(i+.5)+3)})}
const qc=document.createElement('canvas');qc.width=2048;qc.height=1024;let qt;
function lines(q,n){const s=[...new Intl.Segmenter('ja',{granularity:'word'}).segment(q)].map(s=>s.segment),o=[''],m=q.length/n;for(const w of s){const l=o[o.length-1];if(l&&o.length<n&&l.length+w.length*.5>m&&!/^[、。」のをにはがとでも]/.test(w))o.push(w);else o[o.length-1]+=w}return o}
function BIG(){const x=qc.getContext('2d'),q=G[S.i].q,P=innerWidth<700,n=Math.min(P?6:4,Math.ceil(q.length/(P?4:9))),ls=lines(q,n),h=1024/ls.length;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,2048,1024);x.fillStyle='#fff';x.textBaseline='alphabetic';x.font=`900 400px ${S.i%2?'"Noto Sans JP"':'"Noto Serif JP"'}`;ls.forEach((l,i)=>{const m=x.measureText(l),w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,H=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;const sx=Math.min(2030/w,(h*.94/H)*2.2),sy=h*.94/H;x.setTransform(sx,0,0,sy,9+m.actualBoundingBoxLeft*sx,h*i+h*.03+m.actualBoundingBoxAscent*sy);x.fillText(l,0,0)});qt?.up()}
const hs=new Float32Array(12).fill(1/12),top_=66,bot=78;
function ROWAT(y){const v=(y-top_)/(innerHeight-top_-bot);let a=0;for(let i=0;i<12;i++){a+=hs[i];if(v<a)return i}return 11}
start(()=>{ink();BIG();qt=tex(qc);const tx=tex(cv);document.fonts.load('900 100px "Noto Serif JP"',G.map(g=>g.q).join('')).then(()=>document.fonts.load('900 100px "Noto Sans JP"',G.map(g=>g.q).join(''))).then(()=>{ink();tx.up();BIG()});
const g=prog(QUAD,NOISE+`uniform float HS[12],WD[12],V,TP,BT,PXR;uniform sampler2D X,Y;uniform vec2 ZC;out vec4 o;
void main(){vec2 fc=gl_FragCoord.xy;vec2 u=vec2(fc.x/R.x,1.-fc.y/R.y);
 float z=exp(-pow(D,2.)*5.6);u=(u-ZC)*z+ZC*mix(1.,1.,D);
 float y0=TP/R.y,y1=1.-BT/R.y;float v=(u.y-y0)/(y1-y0);vec3 RED=vec3(.91,.188,.11),K=vec3(.043,.039,.039);
 if((v<0.||v>1.)){o=vec4(mix(RED,K,smoothstep(.6,.95,D)),1);return;}
 float a=0.;int r=11;float ly=0.;for(int i=0;i<12;i++){if(v<a+HS[i]){r=i;ly=(v-a)/HS[i];break;}a+=HS[i];}
 float fr=float(r),op=smoothstep(.1,.6,HS[r]);float dir=mod(fr,2.)*2.-1.;
 float wpx=WD[r]/4096.;
 float hpx=HS[r]*(y1-y0)*R.y;
 // 通常：流れる帯／開いた段：1回だけ画面幅いっぱい
 float rep=u.x*R.x/(R.y*.0+PXR*WD[r]*.62+PXR*60.)+T*(.035+.03*h1(fr))*dir+V*dir*.9;
 float x1=fract(rep)*(1.+60./(WD[r]*.62));
 float x2=(u.x-.02)/.96;
 float slot=step(.5,op);float x=mix(x1,x2,slot);
 // なぞった所で文字が縦に裂け、横に伸びる
 float mx=M.x*.5+.5;float nr=exp(-pow((u.x-mx)*5.,2.));
 float sb=floor(ly*mix(3.,18.,op));float ho=(h1(sb+fr*13.+floor(T*22.))-.5);
 x+=ho*(HIT*.55*op+HOLD*.12*op)*step(.35,h1(sb*3.+floor(T*22.)));
 x+=ho*.03*step(.965,h1(fr+floor(T*7.)));
 float band=floor(u.x*90.);if(op>.3&&nr>.55&&h1(band+floor(T*10.))>.86)x=(floor(x*70.))/70.;
 float ty=clamp(ly+sin(u.x*7.+T*2.2+fr)*.02*op,0.,1.);ty=mix(.5,ty,1.);ty=(ty-.5)*mix(.9,.94,op)+.5;
 float c=(x<0.||x>1.)?0.:(op>.5?texture(Y,vec2(x,ty)).a:texture(X,vec2(x*wpx,(fr+ty)/12.)).a);c=smoothstep(.35,.65,c);
 bool blk=mod(fr,3.)==1.;vec3 bgc=blk?K:RED,fg=blk?RED:K;
 float sq=smoothstep(.03,.012,HS[r]);  // つぶれた段はバーコードに
 if(sq>.5){float bc=step(.5,h1(floor(u.x*(180.+fr*37.))+fr*91.));c=bc;}
 if(op>.5){bgc=RED;fg=K;}
 vec3 col=mix(bgc,fg,c);
 // 開いた段の奥に本人（網点）
 if(op>.5){float W_=(y1-y0)*HS[r]*R.y;vec2 fu=vec2((u.x-.5)*R.x/W_+.5,1.-ly);fu.x+=ho*HIT*.6;vec2 f=face(I,fu);vec2 dp=mat2(.8,-.6,.6,.8)*fc/(PXR*6.);float ht=smoothstep(.1,-.1,length(fract(dp)-.5)-sqrt(pow(f.x,1.2))*.68);
  vec3 pc=mix(vec3(.60,.075,.035),vec3(.98,.95,.93),ht);float rv=step(h1(floor(ly*40.)),MX*1.3);col=mix(col,mix(pc,K,c*1.),f.y*rv);col=mix(col,K,c);}
 col=mix(col,K,smoothstep(.72,1.,D));o=vec4(col,1);}`);
let v=0;return(_,dt)=>{const hov=ROWAT(S.py||0),want=[];let s=0;for(let i=0;i<12;i++){let w=S.focus?(i==S.i?1:.0125):(1+3.2*Math.exp(-Math.pow((i-hov)/.8,2)));if(S.focus&&i==S.i)w=1-.0125*11;want.push(w);s+=w}const e=1-Math.exp(-(S.focus?15:13)*dt);let t=0;for(let i=0;i<12;i++){hs[i]+=(want[i]/s-hs[i])*e;t+=hs[i]}for(let i=0;i<12;i++)hs[i]/=t;
 v+=S.vx*2+(S.px/innerWidth*2-1-S.x)*-.05;std(g);const r=H/innerHeight;g.u('TP',top_*r);g.u('BT',bot*r);g.u('PXR',r);g.u('V',v);g.u('HS',hs,1);g.u('WD',new Float32Array(wd),1);
 g.u('ZC',.5,.5);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx);gl.uniform1i(gl.getUniformLocation(g,'X'),1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,qt);gl.uniform1i(gl.getUniformLocation(g,'Y'),2);gl.drawArrays(gl.TRIANGLES,0,3)}});
