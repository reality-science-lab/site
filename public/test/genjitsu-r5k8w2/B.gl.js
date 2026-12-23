// 墨流し（有機）を、割れたガラスのような多角形（幾何）が切り分ける。バナーの2つの模様を1枚に
start(()=>{const g=prog(QUAD,NOISE+`uniform vec3 K[14];out vec4 o;
vec3 vor(vec2 p){vec2 n=floor(p),f=fract(p),id=vec2(0);float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 q=vec2(h2(n+g),h2(n+g+17.3));vec2 r=g+.5+.42*sin(T*.35+6.28*q)-f;float d=dot(r,r);if(d<a){b=a;a=d;id=n+g;}else if(d<b)b=d;}return vec3(id,sqrt(b)-sqrt(a));}
float ink(vec2 p,float seed){p+=seed;vec2 q=vec2(fbm(p*.9+T*.05),fbm(p*.9+5.2-T*.04));vec2 r=vec2(fbm(p+3.2*q+vec2(1.7,9.2)+T*.09),fbm(p+3.2*q+vec2(8.3,2.8)-T*.07));float v=fbm(p+3.4*r)+.35*length(q);return v;}
void main(){vec2 u=gl_FragCoord.xy/R,p=(u*2.-1.)*vec2(ASP,1.);vec2 p0=p;
 float zoom=exp(-D*D*5.2);vec2 c=vec2(.5*ASP*F*step(1.,ASP),-.24*F*step(ASP,1.));vec2 zc=c+vec2(.07,.27*F);p=(p-zc)*zoom+zc;
 for(int i=0;i<14;i++){vec2 d=p-K[i].xy;float s=K[i].z;float l=dot(d,d);p-=normalize(d+1e-4)*s*exp(-l*9.)*.55;p+=vec2(-d.y,d.x)*s*exp(-l*5.)*2.6;}
 vec3 v=vor(p*mix(1.15,1.5,F)+vec2(I*3.7,0.));float k=h2(v.xy+I*.31),k2=h2(v.xy+9.+I);
 float shard=step(.42,k);
 vec2 off=(vec2(k,k2)-.5)*(1.4+HIT*2.5)*shard;
 float an=(k2-.5)*2.4*shard;vec2 w=mat2(cos(an),-sin(an),sin(an),cos(an))*p+off;
 // 断層：横に走るずれと、画素への崩れ
 float row=floor((p.y+2.)*mix(9.,26.,HIT));float sl=(h1(row+floor(T*20.))-.5)*HIT*1.6*step(.4,h1(row*5.+floor(T*20.)));w.x+=sl;
 float pxz=step(.8,k)*1.;float gs=mix(400.,26.,pxz);w=mix(w,(floor(w*gs)+.5)/gs,pxz);
 float s=ink(w*1.05,I*2.3);float bands=s*13.+T*.12;float aw=fwidth(s)*13.;float b=abs(fract(bands)-.5)*2.;float th=mix(.28,.72,smoothstep(.2,.9,fbm(w*.8+3.)));
 float L=smoothstep(th-aw*1.6-.02,th+aw*1.6+.02,b);
 if(pxz>.5)L=step(h2(floor(p*70.)),L*.9+.04);
 if(k>.62&&k<.72){float hh=abs(fract((p0.x+p0.y)*46.)-.5)*2.;L=step(.5,hh)*.9+.05;}
 vec3 col=mix(vec3(.035,.035,.04),vec3(.955,.955,.95),L);
 float e=smoothstep(.012,.03,v.z);col=mix(vec3(.03),col,e);
 float near=F*step(length(p-c),1.05);if(k>.95&&near<.5)col=vec3(.843,.149,.11);
 // 人物：割れ目の奥にいる
 vec2 fp=(p0-zc)*zoom+zc-c;float fs=.5/.98;vec2 fu=vec2(fp.x,fp.y-.03)*fs*mix(1.25,1.,step(1.,ASP))+.5;fu.y=fu.y;
 float g1=(h1(floor((fp.y+2.)*22.)+floor(T*20.))-.5)*HIT*.5;fu.x+=g1;
 fu+=(vec2(k,k2)-.5)*.10*shard*(.35+HIT*3.);
 vec2 f=face(I,fu);float rv=step(h2(v.xy+3.),MX*1.25);
 float tone=pow(f.x,.85)*1.25;vec2 dp=mat2(.7,-.7,.7,.7)*gl_FragCoord.xy/(R.y/810.)*.24;float dot_=length(fract(dp)-.5);float ht=smoothstep(.12,-.12,dot_-sqrt(tone)*.62);
 float ph=mix(tone,ht,step(.6,k));
 float a=f.y*F*rv*(1.-smoothstep(.3,.62,D));
 float pan=F*rv*step(length(fp*vec2(1.,.92)),1.12)*(1.-D);col=mix(col,mix(col,vec3(.955),.78),pan*1.);
 col=mix(col,vec3(ph)*vec3(.98),a);
 col=mix(col,vec3(.03),(1.-smoothstep(.0,.02,v.z))*F*a*.8);
 col=mix(col,vec3(.025),smoothstep(.45,.9,D));if(D>.98)col=mix(vec3(.03),vec3(.13),(1.-L)*.55);
 o=vec4(col,1);}`);const K=new Float32Array(42);let n=0,lx=0,ly=0;
return(_,dt)=>{for(let i=0;i<14;i++)K[i*3+2]*=Math.exp(-1.5*dt);const x=S.x*W/H,y=S.y,d=Math.hypot(x-lx,y-ly);if(d>.045){K.set([x,y,Math.min(.62,d*2.4)*(S.down?1.5:1)],n%14*3);n++;lx=x;ly=y}std(g);g.u('K',K,3);gl.drawArrays(gl.TRIANGLES,0,3)}});
