// 穴の重力が光を曲げる。環の片側は煙（有機）、もう片側は信号（デジタル）
start(()=>{const g=prog(QUAD,NOISE+`uniform float SPN;out vec4 o;
vec3 sky(vec3 d){vec2 q=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)));vec2 g=q*vec2(46.,46.);float s=h2(floor(g));vec2 f=fract(g)-.5;float st=smoothstep(.09,.0,length(f-(vec2(h2(floor(g)+3.),h2(floor(g)+8.))-.5)*.7))*step(.93,s);
 vec2 l=abs(fract(q*vec2(5.73,5.73)*1.)-.5);float gr=smoothstep(.488,.497,max(l.x,l.y));return vec3(st*.9+gr*.10);}
void main(){vec2 u=gl_FragCoord.xy/R,p=(u*2.-1.)*vec2(ASP,1.);
 float row=floor(u.y*52.);float gl=step(.9-.8*HIT-.25*HOLD,h1(row+floor(T*21.)*1.3));p.x+=gl*(h1(row*3.+floor(T*21.))-.5)*(HIT*.7+HOLD*.12);
 p.x-=.30*ASP*F*(1.-D)*step(1.,ASP);
 float cam=mix(9.2,7.2,F)-pow(D,2.2)*6.1-HOLD*.9;float el=.20+M.y*.10,az=M.x*.22;
 vec3 ro=cam*vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));vec3 f=normalize(-ro),r=normalize(cross(f,vec3(sin(-.16),cos(.16),0))),up=cross(r,f);
 vec3 rd=normalize(p.x*r+p.y*up+1.75*f);vec3 x=ro,v=rd,L=cross(x,v);float h=dot(L,L);vec3 col=vec3(0);float al=1.;bool in_=false;
 for(int i=0;i<110;i++){float r2=dot(x,x),rr=sqrt(r2);if(rr<1.){in_=true;break;}if(rr>14.&&dot(x,v)>0.)break;float dt=.05+.10*max(0.,rr-1.);dt=min(dt,.55);
  vec3 a=-1.5*h*x/(r2*r2*rr);vec3 v2=v+a*dt,x2=x+v2*dt;
  if(x.y*x2.y<0.){vec3 c=mix(x,x2,x.y/(x.y-x2.y));float R_=length(c.xz);if(R_>1.9&&R_<5.6){float an=atan(c.z,c.x);float w=an+SPN*2.6/pow(R_,1.5)*2.2;
    float smoke=fbm(vec2(cos(w),sin(w))*R_*1.5+vec2(R_*3.,0.));smoke=pow(smoke*1.55,3.);
    float rg=floor(R_*15.);float seg=floor((an+SPN*(.25+.5*h1(rg)))*(9.+floor(h1(rg*3.)*40.)));float dg=step(.52,h1(seg+rg*31.))*step(.25,fract(R_*15.));dg*=.35+.9*h1(seg*1.7+rg);
    float side=smoothstep(-.35,.35,sin(an+SPN*.18)+HIT*2.*sin(T*40.));float den=mix(smoke,dg,side);
    float dop=pow(1.+.55*dot(normalize(vec3(-c.z,0.,c.x)),-normalize(v)),3.);float fall=smoothstep(1.9,2.15,R_)*pow(2.2/R_,1.9)*smoothstep(5.6,4.2,R_);
    vec3 tint=mix(vec3(.93,.96,1.05),vec3(1.05,.17,.08),step(.93,h1(rg*7.+I))*side);
    float e=den*fall*dop*(1.+HIT*1.2+HOLD*2.);col+=al*tint*e*1.5;al*=1.-clamp(den*fall*.75,0.,.9);}}
  x=x2;v=v2;}
 if(!in_)col+=al*sky(normalize(v));
 col=col/(1.+col*.42);col=mix(col,vec3(.008),smoothstep(.72,1.,D)*(1.-.0));
 if(D>.98){col=vec3(.008)+.05*sky(normalize(vec3(p,1.2)+vec3(0,0,sin(T*.1)*.1)))*5.;}
 o=vec4(col,1);}`);
const bs=[...document.querySelectorAll('#sel button')];let sp=0,ang=0;return(_,dt)=>{sp+=dt*(1+S.hit*7+S.hold*9+S.d*10);std(g);g.u('SPN',sp);gl.drawArrays(gl.TRIANGLES,0,3);
 const w=innerWidth,h=innerHeight,m=w<700,target=-S.i*Math.PI*2/12;if(S.focus){let d=(target-ang)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;ang+=d*(1-Math.exp(-10*dt))}else ang+=dt*.22+S.vx*2.4;
 const cx=w*(.5+(m?0:.15*S.f)),cy=h*(.5+.02*S.f),rx=(m?.62:.43-.06*S.f)*w,ry=h*.27;bs.forEach((b,i)=>{const a=ang+i*Math.PI*2/12+S.x*.1,z=Math.cos(a),x=cx+Math.sin(a)*rx,y=cy+z*ry-(Math.sin(a)*w*.045);const on=S.focus&&i==S.i;const s=(.42+.5*(z+1)/2)*(1+S.hold*.0)*(on?1+S.f*(m?.35:1.0):1)*(1+S.hold*(on?.12:-.2));
  const sx=Math.max(.12,on?1:.35+.65*Math.abs(z)),gx=S.hit>.15?(Math.random()-.5)*S.hit*90:0;const bw=b.offsetWidth,bh=b.offsetHeight;const pull=S.d*S.d;const X=x+(cx-x)*pull,Y=(on?y+(h*(m?.62:.6)-y)*S.f:y)+(cy-y)*pull;
  b.style.transform=`translate(${X-bw/2+gx}px,${Y-bh/2}px) scale(${s*sx*(1-pull)},${s*(1-pull)})`;b.style.zIndex=Math.round(z*50+60)+(on?60:0);b.style.opacity=on?1:Math.max(.12,(.32+.5*(z+1)/2)*(1-.35*S.f))})}});
