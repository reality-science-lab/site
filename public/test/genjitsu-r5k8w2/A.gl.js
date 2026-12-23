// 点の雲：乱れているあいだは誰でもなく、観測した瞬間に一人の顔へ収束する
start(()=>{const n=innerWidth<700?190:300;const p=prog(NOISE+`uniform float Q;out vec4 C;
vec3 curl(vec3 p){return vec3(sin(p.y*2.1+T*.9)+cos(p.z*1.7-T*.6),sin(p.z*2.3+T*.7)+cos(p.x*1.9+T*.8),sin(p.x*2.0-T*.5)+cos(p.y*2.2+T))*.5;}
void main(){float id=float(gl_VertexID);vec2 u=vec2(mod(id,Q),floor(id/Q))/Q+.5/Q;float r=h2(u*91.7),r2=h2(u*37.1+3.);
 vec2 a=face(PI,u),b=face(I,u);float w=smoothstep(0.,1.,clamp(MX*1.5-r*.5,0.,1.));vec2 f=mix(a,b,step(.5,w));
 vec3 q=vec3((u-.5)*2.,(sqrt(max(0.,1.-dot((u-vec2(.5,.62))*vec2(3.,2.2),(u-vec2(.5,.62))*vec2(3.,2.2))))*.17+(f.x-.5)*.035)*f.y);
 float glim=pow(max(0.,sin(T*1.15)),6.)*.72;float md=length((q.xy-(M*vec2(ASP,1.)-vec2(-.34*ASP*F,0.)))*vec2(1.,1.));
 float inn=step(.985,D);float order=max(F*(1.-inn),max(glim,smoothstep(.75,.15,md)*.85));order*=1.-exp(-7.*MX)*0.+0.;
 float ch=(1.-order)+HIT*.75*step(.35,r)+HOLD*HOLD*.3;
 float row=floor(u.y*46.);float sl=(h1(row+floor(T*24.))-.5);
 vec3 v=curl(q*1.4+r*.6);vec3 away=vec3(v.x*1.5*ASP*.7,v.y*.75,v.z*1.2)*(.4+r);
 q=mix(q,q*.5+away,clamp(ch,0.,1.)*(.35+.65*r2));
 q.x+=sl*(HIT*1.3+HOLD*.35)*step(.55,h1(row*3.1+floor(T*18.)));
 float tick=step(.985,h1(floor(T*9.)+row*7.));q.x+=tick*.12*F*sl;
 float ay=M.x*.3*F+(1.-F)*T*.12*0.;q.xz=mat2(cos(ay),-sin(ay),sin(ay),cos(ay))*q.xz;float ax=-M.y*.2*F;q.yz=mat2(cos(ax),-sin(ax),sin(ax),cos(ax))*q.yz;
 q.xy*=.97;q.y-=.03;q.x-=mix(.12,ASP>1.?.36*ASP:0.,F);
 float dz=pow(D,3.)*3.1*(1.-inn);vec3 e=q;float z=2.6-e.z-dz-HOLD*.35;vec2 s=e.xy*2.6/max(z,.02);
 if(D>0.)s+=vec2(.36*ASP*F*D*2.6/max(z,.05),0.);
 float vis=max(f.y,(1.-order)*step(.62,r2));
 gl_Position=vec4(s/vec2(ASP,1.),0,1);if(z<.03||vis<.1)gl_Position=vec4(9.);
 float L=mix(.35+.5*r,pow(f.x,1.5)*1.5+.05,min(order,f.y));
 gl_PointSize=clamp(R.y/Q*(1.05+(1.-order)*r*.6)*(2.6/max(z,.12))*.82,1.,R.y*.03);
 float red=step(.985-.12*HIT-.1*HOLD,r2);C=vec4(mix(vec3(L*.94,L*.97,L),vec3(.95,.12,.07)*max(L,.75),red),1.);
 C.rgb*=(1.-smoothstep(.55,1.,-q.y)*.8)*(1.-.72*inn);}`,
`in vec4 C;out vec4 o;void main(){o=C;}`);
const g=prog(QUAD,NOISE+`out vec4 o;void main(){vec2 u=gl_FragCoord.xy/R;float y=floor(gl_FragCoord.y/3.);float b=step(.996-.1*HIT,h1(floor(u.y*60.)+floor(T*14.)*3.));o=vec4(vec3(.019,.022,.026)+.03*b*h2(vec2(floor(u.x*120.),y+floor(T*20.))),1);}`);
const v=gl.createVertexArray();return()=>{gl.bindVertexArray(v);gl.disable(gl.BLEND);std(g);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);std(p);p.u('Q',n);p.u('F',S.f);const k=S.d>.98?.0:1;if(k||1)gl.drawArrays(gl.POINTS,0,n*n)}});
