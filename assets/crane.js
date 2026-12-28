/* Home hero: a mountain of paperwork that turns into something that runs itself.
   The pile comes apart, its pages fall into line, light up and get their seal, merge into one sheet,
   and that sheet folds into a paper crane that flies its own laps over the water.
   The crane is one sheet with real fold points: its corners become the head (the corner with the seal), the tail and two wings.
   The character 亮 on the seal is drawn from Ma Shan Zheng (SIL Open Font License 1.1). */
import * as T from 'three';

// What the scene is doing right now, for sound.js: progress, direction, length in seconds. The music sets rate, to keep the picture on the beat.
export const show={ready:false,m:0,dir:0,sec:0,rate:1,on:null};

const canvas=document.getElementById('scene'),hero=canvas.parentElement,go=document.getElementById('fold');
const TAU=Math.PI*2,{sin,cos,random:rnd,floor,abs,sqrt,pow,min,max,hypot,exp}=Math;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=min(screen.width,screen.height)<700,LIANG='M420 338Q446 342 486 341Q525 340 534 335Q545 328 556 323Q572 314 578 306Q583 299 581 287Q577 272 572 267Q562 254 557 176Q552 126 566 90Q579 54 606 39Q648 16 705 14Q762 13 785 34Q799 47 810 100Q813 116 820 116Q838 116 840 18L841 -45L829 -61Q816 -78 811 -78Q806 -78 806 -81Q806 -87 790 -93Q775 -99 753 -102Q700 -110 644 -100Q588 -89 561 -65Q552 -57 550 -57Q547 -57 530 -32Q514 -8 502 14Q483 48 478 69Q474 90 476 136Q480 229 489 286Q490 297 488 299Q487 301 475 303Q457 305 428 302Q400 298 392 291Q384 287 384 286Q384 284 389 279Q397 274 410 252Q423 231 423 224Q423 216 412 188Q402 160 402 153Q402 146 394 122Q387 98 383 90Q379 84 367 57Q355 32 324 -1Q293 -34 261 -55L213 -89Q182 -110 177 -93Q174 -88 184 -76Q193 -65 226 -33Q278 20 288 32Q297 44 299 46Q305 52 324 100Q336 136 340 153Q343 170 343 209Q343 262 348 264Q354 267 354 275Q355 283 352 289Q344 301 366 316Q387 332 420 338ZM357 603Q388 614 442 616Q496 619 500 622Q504 626 510 624Q517 621 541 615Q567 609 573 602Q579 596 579 576Q581 553 575 548Q569 544 555 526Q545 514 543 508Q541 501 542 487Q543 447 522 439Q514 437 489 441Q459 448 420 440Q380 432 375 419Q372 410 425 416Q432 417 438 418Q457 421 522 422Q588 423 627 420Q696 416 751 405Q770 400 776 400Q783 400 790 405Q798 410 802 410Q805 409 814 403Q826 394 846 384Q875 371 882 358Q889 345 881 322Q872 296 852 289Q831 282 804 297Q790 304 770 308Q751 311 748 305Q746 302 734 302Q723 302 722 299Q721 297 706 286Q691 275 679 269Q675 265 675 268Q675 272 691 290Q719 321 719 342Q719 355 689 359Q672 363 658 368Q615 385 508 381Q451 379 446 376Q442 373 417 372Q304 365 248 331Q232 322 227 316Q222 309 217 288Q207 250 214 216Q218 203 217 198Q216 193 205 178Q191 160 180 154Q168 147 153 150Q136 152 128 167Q120 182 118 221L115 263L130 282Q146 299 156 319Q165 337 180 354Q194 370 199 368Q205 366 251 382Q297 398 318 402Q340 406 343 409Q346 412 338 456Q330 500 322 524Q315 548 319 570L325 592ZM475 540 477 576H447Q412 578 386 571Q360 564 356 552Q354 546 361 515L369 484L389 488Q410 493 440 497Q471 501 472 502Q474 504 475 540ZM375 807Q384 814 422 813Q447 812 455 810Q463 807 473 799Q484 789 490 766Q496 744 491 732Q487 721 487 718Q487 715 572 715Q633 716 646 715Q659 714 664 708Q671 699 673 686Q675 672 670 663Q663 650 656 648Q649 646 635 653Q616 661 602 665Q576 674 478 668Q381 662 360 651Q352 647 333 642Q316 638 305 632Q294 625 294 620Q294 615 289 614Q284 613 276 616Q267 618 260 622Q240 634 250 640Q254 642 254 650Q254 673 361 692L402 700L400 714Q398 728 394 732Q390 735 390 744Q390 753 379 776L366 800Z';
const N=small?70000:130000;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},gauss=()=>(rnd()+rnd()+rnd()-1.5)/1.5;
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

/* ---------- the paper: one sheet, 45 fold points, 56 triangles.
   Corners 0 head (bottom right, where the seal is), 1 wing (top right), 2 tail (top left), 3 wing (bottom left).
   Layout of a fold state: 0 centre, 1-4 edge midpoints, then per corner 10: three rungs and the tip along the
   diagonal, then three rungs along each of the two edges that meet there ---------- */
const W=3.2,HH=4.3,RUNG=[.17,.42,.80];
const CUV=[[W/2,-HH/2],[W/2,HH/2],[-W/2,HH/2],[-W/2,-HH/2]],MUV=[[W/2,0],[0,HH/2],[-W/2,0],[0,-HH/2]];
const at=(c,k)=>5+c*10+k;
const linear=(O,M,C)=>{const v=[O,...M];for(let c=0;c<4;c++){const run=(from)=>RUNG.map(s=>mix3(from,C[c],s));v.push(...run(O),C[c],...run(M[c]),...run(M[(c+3)%4]))}return v};
const z3=a=>[a[0],a[1],0],UV=linear([0,0,0],MUV.map(z3),CUV.map(z3));
const TRI=[];for(let c=0;c<4;c++)for(const[m,e]of[[1+c,4],[1+(c+3)%4,7]]){let p=0,q=m;for(let k=0;k<3;k++){const p2=at(c,k),q2=at(c,e+k);TRI.push([p,p2,q],[p2,q2,q]);p=p2;q=q2}TRI.push([p,at(c,3),q])}
const NT=TRI.length;
// flat on the ground, head corner along +x
const LD=hypot(W/2,HH/2),dx=W/2/LD,dy=-HH/2/LD,flat=([x,y])=>[x*dx+y*dy,0,-(x*-dy+y*dx)];
const K0=UV.map(flat);
const K1=linear([0,1.55,0],[[.8,.35,-.8],[-.8,.35,-.8],[-.8,.35,.8],[.8,.35,.8]],[[.42,-1.25,0],[0,-1.25,-.42],[-.42,-1.25,0],[0,-1.25,.42]]);
const wing=s=>[[0,.36,.30*s],[-.02,.50,1.15*s],[-.16,.62,2.3*s],[-.5,.62,3.5*s]],lead=s=>[[.56,.05,.20*s],[.74,.30,1.05*s],[.42,.54,2.25*s]],rear=s=>[[-.60,.05,.20*s],[-.80,.28,1*s],[-.76,.50,2.2*s]];
const neck=z=>[[.46,-.16,.11*z],[1.24,.30,.07*z],[2.12,1.80,.035*z]],tail=z=>[[-.46,-.16,.11*z],[-1.22,.26,.06*z],[-2.02,1.20,.03*z]];
const K2=[[0,.70,0],[.06,-.50,-.02],[-.06,-.50,-.02],[-.06,-.50,.02],[.06,-.50,.02],
 [.40,.36,0],[1.02,.66,0],[1.98,2.00,0],[2.70,1.66,0],...neck(-1),...neck(1),
 ...wing(-1),...rear(-1),...lead(-1),
 [-.40,.36,0],[-1.05,.60,0],[-1.95,1.36,0],[-2.85,2.15,0],...tail(1),...tail(-1),
 ...wing(1),...lead(1),...rear(1)];

/* ---------- sheet coordinates to triangle ---------- */
const inv=TRI.map(([a,b,c])=>{const A=UV[a],B=UV[b],C=UV[c],d=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);return[A[0],A[1],(C[1]-A[1])/d,-(C[0]-A[0])/d,-(B[1]-A[1])/d,(B[0]-A[0])/d]});
const locate=(x,y)=>{let best=-9,r;for(let i=0;i<NT;i++){const v=inv[i],p=x-v[0],q=y-v[1],b=p*v[2]+q*v[3],c=p*v[4]+q*v[5],m=min(b,c,1-b-c);if(m>best){best=m;r=[i,b,c];if(m>=0)break}}return r};
const strip=(c,side,s,q)=>{const M=MUV[side?(c+3)%4:c],C=CUV[c];return[lerp(lerp(0,M[0],q),C[0],s),lerp(lerp(0,M[1],q),C[1],s)]};

const GOLD=[1,.52,.17],PALE=[1,.76,.48],COOL=[.55,.70,1],RED=[1.5,.055,.025];
const buf={A:4,B:4,c0:4,c1:4,rn:4,uk:4},arr={};for(const k in buf)arr[k]=new Float32Array(N*4);let n=0;
// a,b: sheet positions before / after. g0,g1: brightness as form / as crane. d: -1 stays on the paper, 0..1 flies, with that delay
function add(a,b,col0,g0,col1,g1,s,d,kind=0){if(n>=N)return;const i=n*4;arr.A.set(kind?a:[...locate(...a),0],i);arr.B.set(kind?[0,0,0,0]:b===a?arr.A.subarray(i,i+4):[...locate(...b),0],i);
  arr.c0.set([col0[0]*g0,col0[1]*g0,col0[2]*g0,s],i);arr.c1.set([col1[0]*g1,col1[1]*g1,col1[2]*g1,s],i);arr.rn.set([rnd(),rnd(),rnd(),rnd()],i);arr.uk.set([kind?0:a[0],kind?0:a[1],kind,d],i);n++}
const some=(share,fn)=>{const m=floor(N*share);for(let j=0;j<m;j++)fn(j/m,j)};
const seg=(a,b,t,w=.005)=>[lerp(a[0],b[0],t)+gauss()*w,lerp(a[1],b[1],t)+gauss()*w];
// where a written stroke ends up: pleats that run along wings, neck and tail
const pleat=()=>{const w=rnd(),c=w<.84?(rnd()<.5?1:3):w<.92?0:2,side=rnd()<.5?0:1;let s,q;
  if(rnd()<.74){const L=c%2?11:5;q=(floor(rnd()*L)+.5)/L+gauss()*.006;s=1-sqrt(1-rnd()*.985)}else{const L=c%2?17:12;s=(floor(rnd()*L)+.5)/L+gauss()*.003;q=rnd()}
  return strip(c,side,clamp(s,.01,.99),clamp(q,.01,.99))};
const inkCol=()=>mix3(PALE,GOLD,rnd()*.8);
const write=(p,g=1,s=.8)=>add(p,pleat(),PALE,g,inkCol(),.52,s,rnd()*.35+.65*clamp((HH/2-p[1])/HH));

/* the form itself: heading, reference, fields, table, approval steps, signature */
const strokes=[];const line=(x0,y0,x1,y1,g=1,w=.005)=>strokes.push([hypot(x1-x0,y1-y0)*(.5+g*.5)*(w>.01?2.4:1),()=>write(seg([x0,y0],[x1,y1],rnd(),w),g)]);
const words=(x0,x1,y,g,w=.017)=>{let x=x0;while(x<x1-.05){const l=min(.09+rnd()*.26,x1-x);line(x,y,x+l,y,g,w);x+=l+.055}};
words(-1.28,.1,1.80,1.25,.034);words(.72,1.28,1.84,.55,.012);words(.92,1.28,1.74,.4,.012);line(-1.28,1.60,1.28,1.60,.7);
for(let r=0;r<3;r++)for(const x of[-1.28,.06]){const y=1.40-r*.31;words(x,x+.34+rnd()*.2,y,.45,.011);words(x,x+.7+rnd()*.42,y-.115,.95,.018)}
{const top=.44,bot=-.62,xs=[-1.28,-.98,.36,.80,1.28];for(let r=0;r<=5;r++)line(-1.28,lerp(top,bot,r/5),1.28,lerp(top,bot,r/5),r<2?.75:.4);for(const x of xs)line(x,top,x,bot,.36);
 for(let r=0;r<5;r++){const y=lerp(top,bot,(r+.5)/5);words(-1.2,-1.06,y,.7,.012);words(-.9,-.9+.55+rnd()*.6,y,r?.8:1.1,.015);words(.44,.68,y,.7,.013);words(.9,1.18,y,.8,.013)}}
{const y=-.92;for(let k=0;k<4;k++){const x=-1.14+k*.42;strokes.push([.42,()=>{const a=rnd()*TAU;write([x+cos(a)*.088,y+sin(a)*.088],1)}]);{line(x-.04,y-.005,x-.01,y-.036,1.1,.006);line(x-.01,y-.036,x+.045,y+.036,1.1,.006);if(k<3)line(x+.11,y,x+.31,y,.8)}}}
words(-1.28,-.86,-1.34,.45,.011);line(-1.28,-1.72,.12,-1.72,.6);
strokes.push([1.7,()=>{const t=rnd(),x=-1.16+t*1.05;write([x+.05*sin(t*31),-1.56+.13*sin(t*23)*(1-t*.65)+.05*sin(t*51)+gauss()*.004],1.3)}]);
const total=strokes.reduce((a,s)=>a+s[0],0);for(const[w,fn]of strokes){const m=floor(N*.36*w/total);for(let j=0;j<m;j++)fn()}

const rim=[];for(let c=0;c<4;c++)rim.push([CUV[c],CUV[(c+1)%4]]);
some(.11,(t,j)=>{const p=seg(...rim[j%4],rnd(),.004);p[0]=clamp(p[0],-W/2,W/2);p[1]=clamp(p[1],-HH/2,HH/2);add(p,p,PALE,1.15,PALE,1.0,.9,-1)});
const folds=[];for(let c=0;c<4;c++){folds.push([[0,0],CUV[c],3],[[0,0],MUV[c],1]);for(const s of RUNG)for(const side of[0,1])folds.push([strip(c,side,s,0),strip(c,side,s,1),s<.3?.14:s<.7?.5:.35])}
const fw=folds.reduce((a,f)=>a+f[2],0);for(const[a,b,w]of folds)for(let j=0,m=floor(N*.13*w/fw);j<m;j++){const p=seg(a,b,rnd(),.004);add(p,p,GOLD,.05,PALE,.72,.8,-1)}
some(.13,()=>{const p=[(rnd()-.5)*W,(rnd()-.5)*HH];add(p,p,mix3(GOLD,COOL,rnd()*.35),.16,GOLD,.30,.7,-1)});
// the seal: a red square cut with 亮, which gathers into the crown
{const k=140,cv=document.createElement('canvas');cv.width=cv.height=k;const g=cv.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.beginPath();g.roundRect(3,3,k-6,k-6,13);g.fill();g.globalCompositeOperation='destination-out';const s=.108;g.translate(k/2-500*s,k/2+354*s);g.scale(s,-s);g.fill(new Path2D(LIANG));
 const d=g.getImageData(0,0,k,k).data,on=[];for(let i=0;i<k*k;i++)if(d[i*4+3]>128)on.push(i);
 some(.075,()=>{const i=on[floor(rnd()*on.length)],p=[.86+((i%k+rnd())/k-.5)*.80,-1.50+(.5-(floor(i/k)+rnd())/k)*.80];add(p,strip(0,rnd()<.5?0:1,.715+pow(rnd(),.7)*.115,pow(rnd(),1.4)*.62),RED,1.2,RED,1.5,1,.55+rnd()*.45)})}
some(.09,()=>add([rnd(),floor(rnd()*3),rnd(),rnd()],0,GOLD,0,mix3(GOLD,PALE,rnd()),.85,.8,-1,2));
const AIR=N-n;while(n<N)add([(rnd()-.5)*22,rnd()*rnd()*8,(rnd()-.5)*16,0],0,GOLD,.55,GOLD,.55,.9,-1,1);
{const own=N-AIR,to=new Uint32Array(N);for(let i=0;i<own;i++)to[i]=AIR+i;for(let i=0;i<AIR;i++)to[own+i]=i;for(let i=own-1;i>0;i--){const j=floor(rnd()*(i+1)),x=to[i];to[i]=to[j];to[j]=x}
 for(const k in arr){const a=arr[k],b=new Float32Array(N*4);for(let i=0;i<N;i++){const o=i*4,q=to[i]*4;b[q]=a[o];b[q+1]=a[o+1];b[q+2]=a[o+2];b[q+3]=a[o+3]}arr[k]=b}}
// Noise from a small lookup: each texel holds the four corners of its cell, so one read replaces four hashes.
const NOI=(()=>{const K=256,fr=x=>x-floor(x),h=new Float32Array(K*K),d=new Uint8Array(K*K*4);for(let y=0;y<K;y++)for(let x=0;x<K;x++){let a=fr(x*.1031),b=fr(y*.1030);const q=a*(b+33.33)+b*(a+33.33);a+=q;b+=q;h[y*K+x]=fr((a+b)*a)}
 for(let y=0;y<K;y++)for(let x=0;x<K;x++)for(let c=0;c<4;c++)d[(y*K+x)*4+c]=h[((y+(c>>1))%K)*K+(x+(c&1))%K]*255;const t=new T.DataTexture(d,K,K);t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t})();
const HASH=`uniform sampler2D noi;float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 c=texelFetch(noi,ivec2(i)&255,0);vec2 m=mix(c.xz,c.yw,f.x);return mix(m.x,m.y,f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(.8,.6,-.6,.8)*p*2.07;a*=.5;}return s;}`;
/* ---------- dust and paper share one pose ---------- */
const TR=26,VT=new Float32Array((NT*3+TR*3)*4),vtex=new T.DataTexture(VT,NT*3+TR*3,1,T.RGBAFormat,T.FloatType);
const U={t:{value:0},V:{value:vtex},G:{value:new T.Matrix4},m:{value:0},live:{value:0},wave:{value:1},burst:{value:0},intro:{value:0},flip:{value:1},px:{value:1},gain:{value:1},veil:{value:1},age:{value:0},cut:{value:new T.Vector3(0,-30,0)},eye:{value:new T.Vector3}};
const POSE=`uniform highp sampler2D V;uniform float t,wave;vec3 at(int i){return texelFetch(V,ivec2(i,0),0).xyz;}uniform mat4 G;
vec3 tri(vec4 A,vec2 uv,out vec3 n){int i=int(A.x+.5)*3;vec3 a=at(i),b=at(i+1),c=at(i+2);n=cross(b-a,c-a);n/=max(length(n),1e-5);
 float h=sin(uv.x*1.3+t*1.15)*.085+sin(uv.y*1.05-t*.85+uv.x*.7)*.12+sin(uv.y*2.3+uv.x*1.9+t*1.6)*.025;vec2 g=vec2(cos(uv.x*1.3+t*1.15)*.11,cos(uv.y*1.05-t*.85+uv.x*.7)*.126);n=normalize(n+vec3(g.x+g.y*.3,0.,g.y)*wave*sign(n.y+1e-4)*.9);
 vec3 p=a*(1.-A.y-A.z)+b*A.y+c*A.z;p.y+=h*wave;return p;}`;
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));for(const k in buf)g.setAttribute(k,new T.BufferAttribute(arr[k],4));
const dustMat=new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
vertexShader:`attribute vec4 A,B,c0,c1,rn,uk;uniform float m,live,burst,intro,flip,px,gain,veil,age;uniform vec3 cut,eye;varying vec3 col;${POSE}
void main(){vec3 q,n=vec3(0.,1.,0.);float g=1.,fly=0.,k=live;
 if(uk.z>1.5){float a=fract(A.x+t*.09),s=a*24.*.12;int o=168+int(A.y+.5)*26;float f=s<age?s/max(age,.001):1.+(s-age)/.12;int i=int(f);
  q=mix(at(o+i),at(o+min(i+1,25)),fract(f));q+=(rn.yzw-.5)*(.03+a*.9)+vec3(0.,sin(a*11.+rn.y*6.+t)*.05*a,0.);g=(1.-a)*(1.-a)*smoothstep(0.,.03,a)*(.35+rn.w)*live;k=1.;}
 else if(uk.z>.5){q=A.xyz+vec3(sin(t*.21+rn.x*40.),sin(t*.27+rn.y*40.),cos(t*.23+rn.z*40.))*.35;q.xz-=vec2(0.);g=.4+rn.w;}
 else{vec3 na,nb;vec3 a=tri(A,uk.xy,na);q=a;n=na;
  if(uk.w>=0.){vec3 b=tri(B,uk.xy,nb);k=clamp((m-.015-uk.w*.16)/(.60+rn.x*.10),0.,1.);float h=smoothstep(.30,.86,k);n=normalize(mix(na,nb,h)+1e-4);
   // loose at first, then drawn into seven even bands around the paper, then down into the pleats
   float band=(floor(rn.y*7.)+.5)/7.,ord=smoothstep(.22,.55,k);float y=mix(rn.y,band+(rn.w-.5)*.035,ord);
   float an=rn.x*6.2832+t*.55+k*k*7.5+y*2.4;float R=mix(1.2+rn.z*2.6,1.75+1.05*sin(y*3.14159)+(rn.z-.5)*.12,ord);
   vec3 o=vec3(cos(an)*R,(y-.5)*3.6+.2+sin(an*2.+t)*.12,sin(an)*R);
   fly=smoothstep(0.,.26,k)*(1.-smoothstep(.72,1.,k));q=mix(mix(a,b,h),o,fly);k=h;}
  q=(G*vec4(q,1.)).xyz;n=normalize(mat3(G)*n);vec3 v=normalize(eye*vec3(1.,flip,1.)-q);float f=abs(dot(n,v));float shade=.50+.55*f+1.0*pow(1.-f,3.);g=mix(shade,c0.g<c0.r*.1?.16:.5,fly);if(c0.g>c0.r*.1)g*=mix(1.,uk.w<0.?.012:.0,smoothstep(.5,.8,m)*(1.-fly));}
 float ip=clamp(intro*1.6-rn.y*.6,0.,1.),ie=1.-pow(1.-ip,3.);float r=1.-ie;vec3 dir=normalize(fract(rn.zxy*vec3(7.13,5.71,9.37))-.5);
 if(uk.z<.5){vec3 c=G[3].xyz;vec3 l=q-c;float an=r*r*2.6;l.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*l.xz;q=c+l*(1.+r*.5)+dir*r*(.6+3.2*rn.x);g*=ie;}
 vec3 dv=q-cut;float dd=length(dv);q+=dv/max(dd,.05)*.34*smoothstep(1.0,0.,dd)*rn.y;
 q.y=max(q.y,.015);q.y*=flip;vec4 mv=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_Position.z-=.0006*gl_Position.w;
 vec4 c=mix(c0,c1,k);float tw=.72+.55*pow(.5+.5*sin(t*(1.+rn.y*2.5)+rn.x*60.),3.);float big=step(.988,rn.w);
 float sz=c.a*(.9+big*1.8+.25*fly)*px*.027*(.7+.6*rn.z)/-mv.z,ps=max(sz,1.5);gl_PointSize=ps;
 col=c.rgb*g*tw*(1.+big*1.6+burst*1.6)*gain*veil*min(1.,sz*sz/2.25)*.34;}`,
fragmentShader:`varying vec3 col;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;gl_FragColor=vec4(col*exp(-d*3.2)*(1.-d),1.);}`});
const dust=new T.Points(g,dustMat);dust.frustumCulled=false;const SD=new T.Scene();SD.add(dust);
// the paper surface: a faint lit skin that also hides what is behind it
const pg=new T.BufferGeometry(),D=7,pa=[],pu=[];for(let i=0;i<NT;i++){const[a,b,c]=TRI[i].map(j=>UV[j]);const put=(x,y)=>{pa.push(i,x/D,y/D,0);const q=x/D,r=y/D;pu.push(a[0]*(1-q-r)+b[0]*q+c[0]*r,a[1]*(1-q-r)+b[1]*q+c[1]*r)};
 for(let y=0;y<D;y++)for(let x=0;x<D-y;x++){put(x,y);put(x+1,y);put(x,y+1);if(x+y<D-1){put(x+1,y);put(x+1,y+1);put(x,y+1)}}}
pg.setAttribute('position',new T.BufferAttribute(new Float32Array(pa.length/4*3),3));pg.setAttribute('A',new T.BufferAttribute(new Float32Array(pa),4));pg.setAttribute('uv2d',new T.BufferAttribute(new Float32Array(pu),2));
// Every triangle of the fold is cut like a stone: three facets that lean away from its edges. Each facet picks up its own piece of
// the lights around it, the folds stay as sharp ridges with a shadow beside them, and pleats run out to the tips.
const paper=new T.Mesh(pg,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,depthTest:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
vertexShader:`attribute vec4 A;attribute vec2 uv2d;uniform float flip;varying vec3 nn,wp;varying vec4 bc;varying vec2 sh;${POSE}void main(){vec3 n;vec3 q=(G*vec4(tri(A,uv2d,n),1.)).xyz;nn=mat3(G)*n;q.y=max(q.y,.01);wp=q;bc=A;sh=uv2d;q.y*=flip;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
fragmentShader:`uniform vec3 eye;uniform float intro,burst,m;varying vec3 nn,wp;varying vec4 bc;varying vec2 sh;${POSE}
float hs(float x){return fract(sin(x*91.17)*4375.85);}
float box(vec3 r,vec3 d,float a,float b){return smoothstep(a,b,dot(r,normalize(d)));}
vec3 room(vec3 r){vec3 c=mix(vec3(.30,.145,.045),vec3(.20,.36,.44),smoothstep(-.4,.5,r.y));
 c+=vec3(1.7,.95,.38)*box(r,vec3(-.6,.62,.5),.80,.88);c+=vec3(.50,.92,1.12)*box(r,vec3(.85,.25,.45),.82,.90);c+=vec3(1.1,1.35,1.4)*box(r,vec3(.1,.95,-.25),.90,.95);
 c+=vec3(.85,.50,.18)*box(r,vec3(-.2,-.75,.6),.78,.92)*.7;c+=vec3(.30,.52,.60)*box(r,vec3(-.9,-.1,-.3),.8,.9);return c;}
float crease(float d,float w){float a=fwidth(d);return 1.-smoothstep(w,w+a*1.3,abs(d));}
void main(){vec3 n=normalize(nn),v=normalize(eye-wp);float sd=dot(n,v)<0.?-1.:1.;n*=sd;float cut=smoothstep(.30,.86,m);
 vec3 L=normalize(vec3(-.45,.75,.55));float k0=max(dot(n,L),0.),f0=pow(1.-max(dot(n,v),0.),2.5);
 vec3 soft=vec3(.200,.108,.048)*(.10+k0*k0*1.25)+vec3(.022,.032,.062)*(.45+.55*max(-n.y,0.))+vec3(.12,.056,.020)*f0;
 int id=int(bc.x+.5);mat3 g3=mat3(G);vec3 a=g3*at(id*3),b=g3*at(id*3+1),c=g3*at(id*3+2);vec3 e0=c-b,e1=a-c,e2=b-a;float ar=length(cross(e2,-e1));
 vec3 d=vec3(1.-bc.y-bc.z,bc.y,bc.z)*ar/max(vec3(length(e0),length(e1),length(e2)),1e-4);
 float lo=min(d.x,min(d.y,d.z));vec3 e=lo==d.x?e0:lo==d.y?e1:e2;float fc=lo==d.x?0.:lo==d.y?1.:2.,h=hs(float(id)+fc*.37+1.);
 vec3 inw=normalize(cross(n*sd,e)+1e-5);
 // pleats that run from the middle of the sheet out to the tips: one fold up, one fold down
 vec2 q=sh/vec2(1.6,2.15),qa=abs(q);float w=min(qa.x,qa.y)/max(max(qa.x,qa.y),.001)*3.,pf=fract(w),aw=fwidth(w);vec3 px=dFdx(wp),py=dFdy(wp),r1=cross(py,n),r2=cross(n,px);
 vec3 gr=(dFdx(w)*r1+dFdy(w)*r2)*sign(dot(px,r1));gr/=max(length(gr),1e-9);float on=smoothstep(.55,.2,aw)*smoothstep(.10,.22,max(qa.x,qa.y));
 vec3 N=normalize(n-inw*(.10+.16*h)+gr*(pf<.5?-1.:1.)*.34*on);
 float hi=d.x+d.y+d.z-lo-max(d.x,max(d.y,d.z)),ridge=hi-lo;
 // light: paper body, then the stone on top of it
 float k=max(dot(N,L),0.);vec3 V=v,R=reflect(-V,N);float fr=.10+.90*pow(1.-max(dot(N,V),0.),4.);
 // two-colour paper: one face light blue, the other gold. Reflections only change how bright a facet is, never its colour
 bool blue=sd<0.;vec3 lowC=blue?vec3(.075,.190,.255):vec3(.185,.075,.012),midC=blue?vec3(.21,.50,.66):vec3(.66,.325,.062),topC=blue?vec3(.62,.96,1.10):vec3(1.25,.90,.42);
 vec3 T0=refract(-V,N,.62);T0=reflect(T0,normalize(-N+.55*(vec3(hs(h*7.),hs(h*13.),hs(h*29.))-.5)));
 vec3 fire=vec3(room(normalize(T0+N*.05)).r,room(T0).g,room(normalize(T0-N*.05)).b);
 const vec3 Y=vec3(.3,.5,.2);float g=(.04+.96*k*k*k)*.40+dot(room(R),Y)*(.26+fr*.6)+dot(fire*fire,Y)*.10+(h-.5)*.16;
 vec3 st=mix(mix(lowC,midC,smoothstep(.06,.40,g)),topC,smoothstep(.40,.95,g)*.9);vec3 R2=reflect(-V,normalize(N+.10*(vec3(hs(h*3.),hs(h*5.),hs(h*11.))-.5)));st+=topC*(box(R2,vec3(-.45,.75,.55),.965,.99)+box(R2,vec3(.7,.5,.6),.97,.992));
 // folds: bright ridge, shadow just inside it, fine lines where the facets meet
 float rid=crease(lo,.0045),sha=exp(-lo*lo*1400.)*(1.-rid),fine=crease(ridge,.002)*smoothstep(.02,.06,lo),up=(1.-smoothstep(0.,aw*1.3,abs(pf-.5)))*on,dn=(1.-smoothstep(0.,aw*1.5,min(pf,1.-pf)))*on;
 st*=1.-.50*sha;st*=1.-.58*dn;st+=topC*(up*.30*(.2+.8*k)+rid*.55*(.25+.9*k)+fine*.06);
 vec3 col=mix(soft,st,cut);col*=mix(.38,1.,smoothstep(.1,.45,m))*(1.+burst*.8);float al=smoothstep(.45,1.,intro);gl_FragColor=vec4(col*al,mix(.80,1.,smoothstep(.4,.8,m))*al);}`}));
paper.frustumCulled=false;const SP=new T.Scene();SP.add(paper);
const NRP=6,rip=Array.from({length:NRP},()=>new T.Vector4(0,0,-99,0));let ri=0;const ripple=(x,z,t,a)=>{rip[ri++%NRP].set(x,z,t,a)};
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const SF=new T.Scene(),quad=new T.Mesh(tri),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;SF.add(quad);
const FS=(f,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`varying vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:'varying vec2 uv0;'+f});
const C=()=>({value:new T.Vector3}),WU={t:U.t,run:{value:new T.Vector2},inv:{value:new T.Matrix4},cw:{value:new T.Matrix4},eye:U.eye,noi:{value:NOI},refl:{value:null},sea2:{value:null},full:{value:0},rip:{value:rip},top:C(),mid:C(),hor:C(),glow:C(),lamp:C(),sea:C(),city:C()};
const world=FS(`uniform float t;uniform vec2 run;uniform mat4 inv,cw;uniform vec3 eye,top,mid,hor,glow,lamp,sea,city;uniform sampler2D refl,sea2;uniform float full;uniform vec4 rip[${NRP}];${HASH}
vec3 sky(vec3 d,float blur){float e=max(d.y,0.),az=atan(d.x,-d.z);vec3 c=mix(hor,mid,smoothstep(0.,.17,e));c=mix(c,top,smoothstep(.1,.62,e));
 float s=exp(-az*az*2.2);c+=glow*(exp(-e*15.)*.75+exp(-e*5.)*.3)*(.22+s);
 vec2 q=vec2(az*2.4+t*.004,1.15/(e+.11));float cl=smoothstep(.47,.86,fb(q*vec2(1.3,1.)))*smoothstep(.015,.16,e)*smoothstep(.75,.2,e);c=mix(c,mix(mid*.75,glow*.95+hor*.3,exp(-e*7.)*(.35+s)),cl*.62);
 if(blur<.5){vec2 g=vec2(az*70.,d.y*70.),i=floor(g);float r=h1(i);vec2 o=fract(g)-.5-(vec2(h1(i+3.),h1(i+7.))-.5)*.7;c+=vec3(1.,.9,.8)*step(.955,r)*exp(-dot(o,o)*160.)*smoothstep(.12,.5,e)*(.5+.5*sin(t*1.5+r*900.));}
 float en=.25+.75*smoothstep(.75,.0,abs(az+.42))+.55*smoothstep(.3,0.,abs(az-.72));
 for(int L=0;L<2;L++){float fL=float(L);float w=mix(44.,78.,fL),x=az*w+fL*7.;float id=floor(x),r=h1(vec2(id,3.+fL));float h=(.0035+.026*r*r*r*en+.006*en)*mix(1.,.72,fL);float gap=step(.06,fract(x))*step(.16,h1(vec2(id,9.)));h=mix(.004,h,gap);
  float in1=smoothstep(h+.0012+blur*.004,h-.0004-blur*.004,e);vec3 b=mix(city,hor+glow*.4,.34-.14*fL);c=mix(c,b,in1*.94);
  vec2 g=vec2(x*mix(6.,4.,fL),e*mix(420.,520.,fL)),gi=floor(g);vec2 gf=abs(fract(g)-.5);float on=step(.80,h1(gi+fL*31.))*step(e,h*.96)*smoothstep(.45,.22,gf.x)*smoothstep(.45,.2,gf.y);c+=lamp*on*(.5+.9*h1(gi+5.))*(1.-blur*.6);}
 float bd=abs(e-.0045);c+=lamp*exp(-bd*bd*5e5)*step(.80,h1(vec2(floor(az*230.),1.)))*.8;return c;}
float wave(vec2 p,float f){vec2 a=p*vec2(.55,1.25);float h=fb(a*.55+vec2(t*.10,t*.16))*1.1+vn(a*2.3-vec2(t*.35,-t*.22))*.26*f+vn(a*6.1+vec2(-t*.5,t*.7))*.085*f*f;return h;}
void main(){vec4 v=inv*vec4(uv0*2.-1.,1.,1.);vec3 d=normalize((cw*vec4(v.xyz/v.w,0.)).xyz);vec3 c;
 if(full>.5&&d.y<-.0005)c=texture2D(sea2,uv0).rgb;else if(d.y>=-.0005)c=full<.5&&d.y>.02?hor:sky(d,0.);else{float D=eye.y/-d.y;vec2 p=eye.xz+d.xz*D;float f=1./(1.+D*.035);vec2 pr=p+run;float e=.045+D*.004;float h=wave(pr,f);
  vec2 n=vec2(h-wave(pr+vec2(e,0.),f),h-wave(pr+vec2(0.,e),f))/e*.115*(.35+f);float ringL=0.;
  for(int i=0;i<${NRP};i++){vec4 r=rip[i];float a=t-r.z;if(a>0.&&a<5.){vec2 q=p-r.xy;float l=length(q),R=a*1.5,x=(l-R);float g=exp(-x*x*9.)*r.w*exp(-a*.95)*smoothstep(0.,.25,l);float s=sin(x*13.)*g;n+=q/max(l,.01)*s*.5;ringL+=abs(s)*.10;}}
  vec3 N=normalize(vec3(n.x,1.,n.y)),r=reflect(d,N);r.y=abs(r.y)+.001;float fr=.05+.95*pow(1.-max(dot(-d,N),0.),4.);
  vec3 s=sky(normalize(r),1.);c=mix(sea,s,clamp(fr*1.05,0.,1.));
  vec2 o=vec2(n.x*.55,n.y*.9)*(.22+.5*f);vec3 rf=vec3(0.);float j=h1(gl_FragCoord.xy);for(int i=0;i<5;i++){float k=(float(i)+j)/5.-.5;rf+=texture2D(refl,clamp(uv0+o+vec2(o.x*k*1.2,k*.035),0.001,.999)).rgb;}
  c+=rf/5.*(.35+.65*fr)*1.25;c+=(glow+lamp*.3)*ringL*(.3+fr);if(D>70.)c=mix(c,sky(normalize(vec3(d.x,.002,d.z)),1.),smoothstep(70.,420.,D)*.75);}
 gl_FragColor=vec4(c,1.);}`,WU);
const down=FS(`uniform sampler2D a;uniform vec2 px;void main(){vec3 c=texture2D(a,uv0).rgb*.5;c+=(texture2D(a,uv0+px).rgb+texture2D(a,uv0-px).rgb+texture2D(a,uv0+vec2(px.x,-px.y)).rgb+texture2D(a,uv0+vec2(-px.x,px.y)).rgb)*.125;gl_FragColor=vec4(min(c,vec3(12.)),1.);}`,{a:{value:null},px:{value:new T.Vector2}});
const up=FS(`uniform sampler2D a,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(a,uv0).rgb*.25;c+=(texture2D(a,uv0+vec2(px.x,0.)).rgb+texture2D(a,uv0-vec2(px.x,0.)).rgb+texture2D(a,uv0+vec2(0.,px.y)).rgb+texture2D(a,uv0-vec2(0.,px.y)).rgb)*.125;c+=(texture2D(a,uv0+px).rgb+texture2D(a,uv0-px).rgb+texture2D(a,uv0+vec2(px.x,-px.y)).rgb+texture2D(a,uv0+vec2(-px.x,px.y)).rgb)*.0625;gl_FragColor=vec4(texture2D(b,uv0).rgb+c*k,1.);}`,{a:{value:null},b:{value:null},px:{value:new T.Vector2},k:{value:.8}});
const post=FS(`uniform sampler2D a,b;uniform float t,asp;${HASH}void main(){vec2 p=uv0-.5;vec2 s=p*dot(p,p)*.010;vec3 c=vec3(texture2D(a,uv0+s).r,texture2D(a,uv0).g,texture2D(a,uv0-s).b);c+=texture2D(b,uv0).rgb*.17;
 c*=1.-dot(p,p)*.72;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h1(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},t:U.t,asp:{value:1}});

const NIGHT={top:[.0008,.0013,.0042],mid:[.0030,.0052,.0135],hor:[.0130,.0175,.0310],glow:[.036,.020,.011],lamp:[.62,.34,.13],sea:[.0006,.0012,.0030],city:[.0020,.0028,.0060]};for(const k in NIGHT)WU[k].value.set(...NIGHT[k]);

/* ---------- the mess: a leaning tower of folders and paper, with loose pages in the air ---------- */
const SHN=small?46:60,BKN=13,PW=1.36,PH=1.83;
const paperTex=(()=>{const w=256,h=344,cv=document.createElement('canvas');cv.width=w*4;cv.height=h*2;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,w*4,h*2);
  // red channel = ink, green = red stamp, blue = sticky note
  const INK='#f00',R=(x,y,a,b)=>g.fillRect(x,y,a,b),scr=(x,y,l,a)=>{g.beginPath();for(let i=0;i<=l;i+=3)g.lineTo(x+i,y+sin(i*.33)*a+sin(i*.13+x)*a*.7);g.stroke()};
  const rows=(x,y,l,k,gap=13)=>{for(let i=0;i<k;i++){let q=x;const e=x+l*(i===k-1?.55:.86+rnd()*.14);while(q<e-6){const s=min(8+rnd()*26,e-q);R(q,y+i*gap,s,4.5);q+=s+5}}};
  for(let i=0;i<8;i++){g.save();g.translate(i%4*w,floor(i/4)*h);g.beginPath();g.rect(0,0,w,h);g.clip();g.fillStyle=g.strokeStyle=INK;g.lineWidth=2;g.font='700 19px Arial,Helvetica,sans-serif';g.textAlign='left';g.fillText(['Purchase order','Leave request','Memo','Monthly report','Notes','Travel claim','New vendor','Checklist'][i],21,38);R(186,24,46,5);R(200,34,32,5);R(22,48,212,1.6);
    if(i===0||i===5){rows(22,62,90,3);rows(140,62,90,3);for(let r=0;r<=8;r++)R(22,118+r*18,212,1.5);for(const x of[22,52,158,196,233])R(x,118,1.5,144);for(let r=0;r<8;r++){R(28,125+r*18,16,4);R(58,125+r*18,40+rnd()*52,4);R(166,125+r*18,22,4);R(203,125+r*18,22,4)}R(158,276,76,9)}
    if(i===1||i===6){for(let r=0;r<6;r++){R(22,64+r*34,44,4);g.strokeRect(22,73+r*34,r%2?212:98,17);if(!(r%2))g.strokeRect(136,73+r*34,98,17);R(30,79+r*34,40+rnd()*40,5)}scr(30,300,90,6)}
    if(i===2){rows(22,64,212,8);rows(22,180,212,6);scr(30,290,100,7)}
    if(i===3){R(22,64,120,5);for(const[k,v]of[40,72,56,96,60,110].entries())R(32+k*34,190-v,20,v);R(22,192,212,2);rows(22,212,212,6)}
    if(i===4){g.lineWidth=3;for(let r=0;r<10;r++)scr(24,72+r*22,120+rnd()*84,5)}
    if(i===7){for(let r=0;r<9;r++){g.strokeRect(22,64+r*25,13,13);R(46,68+r*25,90+rnd()*90,5);if(r%3===0){g.beginPath();g.moveTo(24,70+r*25);g.lineTo(28,75+r*25);g.lineTo(37,62+r*25);g.stroke()}}}
    if(i===0||i===3||i===6){g.save();g.translate(158,300);g.rotate(-.24);g.fillStyle=g.strokeStyle='#0f0';g.lineWidth=5;g.strokeRect(-62,-19,124,38);g.font='800 25px sans-serif';g.textAlign='center';g.fillText(['URGENT','','','PENDING','','','OVERDUE'][i],0,9);g.restore()}
    if(i===2||i===5){g.save();g.translate(192,96);g.rotate(.09);g.fillStyle='#00f';R(-36,-36,72,72);g.strokeStyle='#f0f';g.lineWidth=3;scr(-26,-16,50,3);scr(-26,0,44,3);scr(-26,16,34,3);g.restore()}
    g.restore()}
  const t=new T.CanvasTexture(cv);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;return t})();
const desk=new T.Group();SP.add(desk);const inst=(geo,n,mat)=>{const g=new T.InstancedBufferGeometry();g.index=geo.index;for(const k of['position','normal','uv'])g.setAttribute(k,geo.attributes[k]);const a={};for(const k of['iP','iQ','iS']){a[k]=new T.InstancedBufferAttribute(new Float32Array(n*4),4);a[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,a[k])}g.instanceCount=n;const m=new T.Mesh(g,mat);m.frustumCulled=false;desk.add(m);return a};
const LIT=`uniform vec3 eye;uniform float t,wakeUp;vec3 lamp(vec3 n,vec3 p){float k=max(dot(n,normalize(vec3(-.55,.62,.62))),0.);float up=n.y*.5+.5;return (vec3(1.,.74,.46)*(.05+.95*k*k)*.40+vec3(.30,.42,.80)*(.05+.10*up))*wakeUp;}float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}`;
const QROT=`vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}`;
const DU={t:U.t,eye:U.eye,flip:U.flip,tex:{value:paperTex},wakeUp:{value:0}};
const sheets=inst(new T.PlaneGeometry(1,1,7,9),SHN,new T.ShaderMaterial({uniforms:DU,side:T.DoubleSide,
vertexShader:`attribute vec4 iP,iQ,iS;uniform float t,flip;varying vec2 q0;varying vec3 nn,wp;varying vec3 st;${QROT}
void main(){float b=iS.w,x=position.x,y=position.y,w=y*2.6+iS.x*1.7+t*1.3;vec3 p=vec3(x*${PW},y*${PH},b*(x*x*.95+y*y*.5+x*y*.8+sin(w)*.10));vec3 n=normalize(vec3(-b*(1.9*x+.8*y)/${PW},-b*(y+.8*x+cos(w)*.26)/${PH},1.));
 p=rot(iQ,p*iP.w)+iP.xyz;nn=rot(iQ,n);p.y=max(p.y,.02+.0006*iS.x);wp=p;q0=uv;st=iS.xyz;p.y*=flip;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`uniform sampler2D tex;varying vec2 q0;varying vec3 nn,wp;varying vec3 st;${LIT}
void main(){if(st.z>0.&&hh(floor(q0*vec2(70.,94.))+st.x)<st.z)discard;vec3 n=normalize(nn),v=normalize(eye-wp);bool back=dot(n,v)<0.;if(back)n=-n;float ty=mod(st.x,8.);vec2 u=vec2(back?1.-q0.x:q0.x,q0.y);vec3 k=texture2D(tex,(vec2(mod(ty,4.),1.-floor(ty/4.))+clamp(u,.004,.996))/vec2(4.,2.)).rgb;float bl=back?.10:1.;
 float tone=.80+.20*hh(vec2(st.x,3.));vec3 pap=mix(vec3(.92,.86,.74)*tone,vec3(1.,.72,.10),k.b*bl);pap=mix(pap,vec3(.035,.04,.06),k.r*.86*bl);pap=mix(pap,vec3(.80,.03,.02),k.g*.9*bl);vec3 a=pap*lamp(n,wp);
 // in order: dark glass, lit writing, one red seal. A line of light passes down the page as it changes
 vec2 e=min(q0,1.-q0)*vec2(${PW},${PH});float ed=smoothstep(.030,.006,min(e.x,e.y));vec2 s=abs(u-vec2(.77,.16))*vec2(${PW},${PH});float seal=step(max(s.x,s.y),.155);
 vec3 g=vec3(.050,.028,.013)+vec3(1.,.66,.34)*(k.r*(1.-seal)*.75*bl+ed*1.05)+vec3(1.25,.05,.02)*seal*.8*(back?.5:1.);float ln=1.-st.y*1.25+.12,h=smoothstep(ln-.02,ln+.02,q0.y);if(st.y<=0.)h=0.;if(st.y>=1.)h=1.;
 vec3 c=mix(a,g,h);if(st.y>0.&&st.y<1.)c+=vec3(1.,.62,.26)*exp(-abs(q0.y-ln)*26.)*1.6;gl_FragColor=vec4(c,1.);}`}));
const blocks=inst(new T.BoxGeometry(1,1,1),BKN,new T.ShaderMaterial({uniforms:DU,
vertexShader:`attribute vec4 iP,iQ,iS;uniform float flip;varying vec3 nn,wp,lp,ln;varying vec4 st;${QROT}void main(){lp=position;ln=normal;st=iS;vec3 p=rot(iQ,position*vec3(${PW}*iP.w,iS.y,${PH}*iP.w))+iP.xyz;nn=rot(iQ,normal);wp=p;p.y*=flip;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`uniform sampler2D tex;varying vec3 nn,wp,lp,ln;varying vec4 st;${LIT}void main(){if(st.y<.004)discard;vec3 n=normalize(nn);float y=(lp.y+.5)*st.y;vec3 c;bool side=abs(ln.y)<.5;float kind=st.z;vec3 cover=kind<1.5?vec3(.62,.40,.17):kind<2.5?vec3(.10,.20,.36):vec3(.45,.07,.05);
 if(side){float r=floor(y*62.),u=abs(ln.x)>.5?lp.z:lp.x;float j=hh(vec2(r,st.x));c=vec3(.90,.83,.70)*(.42+.58*j)*(.78+.22*hh(vec2(floor(u*24.+j*9.),r)));n=normalize(n+vec3(0.,(j-.5)*.8,0.));if(kind>.5&&(y<.035||st.y-y<.035))c=cover;if(kind<.5&&abs(u-.12*st.w)<.035)c=vec3(.42,.05,.04);}
 else{vec2 q=lp.xz*vec2(1.,-1.)+.5;float ty=mod(st.x*3.,8.);vec3 k=texture2D(tex,(vec2(mod(ty,4.),1.-floor(ty/4.))+clamp(q,.004,.996))/vec2(4.,2.)).rgb;c=mix(mix(vec3(.90,.84,.72),vec3(.04,.045,.06),k.r*.85),vec3(.8,.03,.02),k.g*.9);if(kind>.5)c=cover;}
 gl_FragColor=vec4(c*lamp(n,wp)*(.55+.45*smoothstep(0.,.5,wp.y)),1.);}`}));
// the tower
const seed=(i,k)=>{const x=sin(i*127.1+k*311.7)*43758.5453;return x-floor(x)};
let towerH=0;const BK=Array.from({length:BKN},(_,i)=>{const h=.15+seed(i,1)*.26,b={y:towerH,h,x:(seed(i,2)-.5)*.42+sin(i*.62)*.17,z:(seed(i,3)-.5)*.36,a:(seed(i,4)-.5)*.95,s:.92+seed(i,5)*.2,kind:[0,1,0,2,0,0,1,3,0,1,0,2,0][i]};towerH+=h+.012;return b});
const SH=Array.from({length:SHN},(_,i)=>{const r=k=>seed(i+50,k),o={i,type:i%8,r:[r(1),r(2),r(3),r(4)],e:new T.Euler((r(5)-.5)*2.2,r(6)*TAU,(r(7)-.5)*2.2)},f=i/SHN;
  if(f<.46){o.where=0;const b=BK[floor((i/(SHN*.46))*BKN)];o.y=b.y+.004;const a=r(8)*TAU,d=.30+r(9)*.42;o.p=[b.x+cos(a)*d*.8,o.y,b.z+sin(a)*d];o.e=new T.Euler(-Math.PI/2+(r(5)-.5)*.10,0,r(6)*TAU);o.bend=-.42-r(4)*.35}
  else if(f<.58){o.where=1;const a=r(8)*TAU,d=1.7+r(9)*1.9;o.p=[cos(a)*d,.03,sin(a)*d+.3];o.e=new T.Euler(-Math.PI/2,0,r(6)*TAU);o.bend=.05;o.y=0}
  else{o.where=2;const a=r(8)*TAU,d=1.35+r(9)*1.5;o.p=[cos(a)*d,1+r(3)*3.3,sin(a)*d];o.bend=.35+r(4)*.5;o.y=o.p[1]}return o});
SH.slice().sort((a,b)=>(b.where===2)-(a.where===2)||b.y-a.y).forEach((o,k)=>o.k=k/(SHN-1));
const qA=new T.Quaternion,qB=new T.Quaternion,eT=new T.Euler,vA=new T.Vector3,vB=new T.Vector3,vC=new T.Vector3;
// m: 0 mess, .1-.4 pages join the line, .36-.56 the line runs into one sheet
function mess(m,t,home,homeQ){const H=towerH*(1-ss(.07,.36,m));
  BK.forEach((b,i)=>{const h=clamp(H-b.y,0,b.h);qA.setFromEuler(eT.set(sin(t*.5+i)*.004,b.a,0));blocks.iP.setXYZW(i,b.x+b.y*.05,b.y+h/2+.01,b.z,b.s);blocks.iQ.setXYZW(i,qA.x,qA.y,qA.z,qA.w);blocks.iS.setXYZW(i,i,h,b.kind,seed(i,8)*2-1)});
  for(const o of SH){const i=o.i,j=ss(.05+o.k*.23,.17+o.k*.23,m),c=ss(.32+o.k*.12,.42+o.k*.12,m),gl=clamp((m-(.13+o.k*.23))/.07),w=t*(.25+o.r[0]*.35);
    vA.set(...o.p);if(o.where===2){vA.x+=sin(w+o.r[1]*9)*.35;vA.y+=sin(w*1.3+o.r[2]*9)*.28;vA.z+=cos(w*.9+o.r[3]*9)*.35;qA.setFromEuler(eT.set(o.e.x+sin(w*1.1)*.5,o.e.y+w*.7,o.e.z+cos(w*.9)*.45))}else{if(o.where===0){vA.x+=o.y*.05}else{vA.x+=sin(w*.5)*.1}qA.setFromEuler(o.e)}
    // the line: two even turns around the middle, every page upright and evenly spaced
    const u=o.k,a=u*TAU*2+m*15+t*.10,lev=(u-.5),R=2.55;vB.set(sin(a)*R,2.95+lev*2.5,cos(a)*R);qB.setFromEuler(eT.set(0,a,0));
    vC.copy(vA).lerp(vB,j);vC.y+=sin(Math.PI*j)*.7;vC.x+=sin(Math.PI*j)*(vA.x>0?.6:-.6);qA.slerp(qB,j);const inC=1-(1-c)*(1-c);vC.lerp(home,c*c*(3-2*c));qA.slerp(homeQ,inC);
    const sc=lerp(lerp(1,.62,j),W/PW,c*c*c);sheets.iP.setXYZW(i,vC.x,vC.y,vC.z,sc);sheets.iQ.setXYZW(i,qA.x,qA.y,qA.z,qA.w);sheets.iS.setXYZW(i,o.type+8*i,gl,ss(.80,1,c),o.bend*(1-j)+.10*j*(1-c))}
  for(const a of[sheets,blocks])for(const k in a)a[k].needsUpdate=true}

/* ---------- the fold, as a timeline. m runs 0 (form) to 1 (crane) ---------- */
const q0=new T.Quaternion,q1=new T.Quaternion,qa=new T.Quaternion,E3=new T.Euler,M4=new T.Matrix4;
M4.makeBasis(new T.Vector3(dx,dy,0),new T.Vector3(0,0,1),new T.Vector3(dy,-dx,0));q0.setFromRotationMatrix(M4);
const P=new T.Vector3,ONE=new T.Vector3(1,1,1),cur=K0.map(a=>[...a]);
function flapWing(p,s,w,open,t,y0){if(abs(p[2])<.21)return p;const r=abs(p[2])-.2,a=lerp(-1.28,.16+.34*sin(w-r*.16),open),d=p[1]-y0,bow=open*.008*r*r*sin(w-1.3);p[2]=s*(.2+r*cos(a)-d*sin(a));p[1]=y0+r*sin(a)+d*cos(a)+bow;return p}
// Timing shared with the music: the lift is at 15.83 s, a beat is .4947 s. The flash as the wings open lands on the lift,
// the wings are at the top of their stroke there, and every stroke after it takes six beats.
const FOLD=.57,FLASH=.775,LIFT=15.83,DUR=LIFT/(FOLD+FLASH*(1-FOLD)),FLAP=TAU/(6*LIFT/32);
const YAW=-.56;let wideView=true;const p2x=p=>abs(p[0]);let flapT=0;
const off=new T.Vector3,hist=[at(1,3),at(3,3),at(2,3)],tip=new T.Vector3;let F=0,age=0,fresh=true,bank=0;
function pose(m,t,dt){const f1=i=>ss(.25+i*.018,.47+i*.018,m),f2=i=>ss(.47+i*.02,.71+i*.02,m),open=ss(.69,.84,m),live=ss(.78,.97,m);
  flapT+=dt*FLAP;const w=flapT;
  for(let v=0;v<45;v++){const c=v<5?-1:floor((v-5)/10),d=c<0?0:[2.4,0,1.2,.6][c],a=f1(d),b=f2(d);let k2=[...K2[v]];if(c===1||c===3)flapWing(k2,c===1?-1:1,w,open,t,.06);
    if(c===0)k2[1]+=sin(w-1.1)*.045*live*max(0,p2x(k2)-.5);if(c===2)k2[1]-=sin(w-.6)*.05*live*max(0,p2x(k2)-.5);
    const lift=sin(Math.PI*a)*.22*(c===1||c===3?1:.6)*(1-b);let q=mix3(K0[v],K1[v],a);if(c>=0)q[1]+=lift;cur[v]=mix3(q,k2,b)}
  TRI.forEach((q,i)=>q.forEach((v,j)=>VT.set(cur[v],(i*3+j)*4)));  const turn=ss(.05,.33,m),sway=1-turn;E3.set(sin(t*.5)*.05*live+.62*ss(.04,.2,m)*(1-ss(.34,.56,m))+.16*live,lerp(0,YAW,ss(.3,.8,m)),(.05+sin(t*.33)*.05)*live-.03*sin(w)*live,'YXZ');q1.setFromEuler(E3);
  qa.copy(q0);E3.set(sin(t*.43)*.035*sway,(-.34+sin(t*.31)*.10),sin(t*.37)*.02);qa.premultiply(new T.Quaternion().setFromEuler(E3));qa.slerp(q1,turn);
  const dip=sin(Math.PI*ss(.08,.74,m)),y=lerp(3.0,3.0,live)-dip*.55+sin(t*.6)*.08*(1-live)-sin(w-.35)*.12*live;
  // F is the crane's own clock. Its lap starts and ends at the middle, heading the way it was folded
  if(m<.7)F=0;F+=dt*live*.34;const fx=wideView?1.9:1.2,fz=wideView?2.4:2.2,c1=cos(F),s1=sin(F),ca=cos(YAW),sa=sin(YAW),lx=s1*fx,lz=-(1-c1)*fz,vx=c1*fx,vz=-s1*fz;
  off.set(lx*ca+lz*sa,sin(F*1.5)*.28+.05*(1-c1),-lx*sa+lz*ca);const hd=Math.atan2(-vz,vx)+YAW;
  E3.set(.30*ss(0,1,F),hd,.07+cos(F*1.5)*.10-.03*sin(w),'YZX');q1.setFromEuler(E3);qa.slerp(q1,ss(.80,1,m));
  P.set(off.x*live,y+off.y*live,off.z*live);U.G.value.compose(P,qa,ONE);
  if(live<.02)fresh=true;age+=dt;const push=age>=.12;if(push)age%=.12;
  for(let k=0;k<3;k++){tip.set(...cur[hist[k]]).applyMatrix4(U.G.value);const o=(NT*3+k*TR)*4;if(fresh)for(let i=0;i<TR;i++)VT.set([tip.x,tip.y,tip.z],o+i*4);else if(push)VT.copyWithin(o+4,o,o+(TR-1)*4);VT.set([tip.x,tip.y,tip.z],o)}if(live>.02)fresh=false;U.age.value=age;vtex.needsUpdate=true;
  U.m.value=m;U.live.value=live;U.wave.value=1-ss(.10,.32,m);U.burst.value=exp(-(((m-FLASH)/.045)**2));return live}

/* ---------- renderer ---------- */
let R;try{R=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})}catch(e){R=null;canvas.remove();go.hidden=true}
if(R){
R.autoClear=false;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;
const Q=new T.Quaternion,E4=new T.Euler,H0=new T.Vector3;const cam=new T.PerspectiveCamera(36,1,.5,900),rt=(w,h,depthBuffer=false)=>new T.WebGLRenderTarget(max(2,floor(w)),max(2,floor(h)),{type:T.HalfFloatType,depthBuffer,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
let VW,VH,prNow,wide,q=1,pr=1,scene,refl,sea,dn=[],us=[];
const pass=(mat,to)=>{quad.material=mat;R.setRenderTarget(to);R.render(SF,ortho)};
function size(){const cw=hero.clientWidth,ch=hero.clientHeight;if(!cw||!ch)return;pr=min(devicePixelRatio||1,1.75,sqrt((small?1.0e6:2.3e6)/(cw*ch)))*q;if(cw===VW&&ch===VH&&prNow===pr)return;VW=cw;VH=ch;prNow=pr;wide=wideView=VW>VH*1.05;R.setPixelRatio(pr);R.setSize(VW,VH,false);for(const r of[scene,refl,sea,...dn,...us])r?.dispose();const w=VW*pr,h=VH*pr;scene=rt(w,h,true);refl=rt(w/2,h/2,true);sea=rt(w*.6,h*.6);dn=[];us=[];for(let i=1;i<=6;i++){dn.push(rt(w/2**i,h/2**i));if(i<6)us.push(rt(w/2**i,h/2**i))}cam.aspect=VW/VH}
let m=0,dir=0,intro=0,lastBeat=0,hit=0;const t=()=>U.t.value;
const busy=()=>dir!==0;
function label(){go.textContent=(dir?dir<0:m<.5)?'Automate it':'Start over';go.setAttribute('aria-disabled',busy())}
function flip(){if(busy())return;if(still){m=m<.5?1:0;label();for(let i=0;i<60;i++)paint(.05,true);paint(0);return}dir=m<.5?1:-1;hit=0;label();ripple(0,0,t(),.7)}
go.onclick=flip;
// The story starts by itself, once, at the visitor's first sign of life on the home page: a move, press, scroll, swipe or key.
// After that only the button plays it again.
const FIRST=['pointermove','pointerdown','wheel','touchmove','scroll','keydown'];let mx=null;
const begin=e=>{if(!seen||!hero.clientHeight)return;
  if(e.type==='scroll'&&scrollY<4||e.type==='pointerdown'&&e.target.closest?.('a')||e.type==='keydown'&&(e.key==='Enter'||e.ctrlKey||e.metaKey||e.altKey))return;
  if(e.type==='pointermove'){mx??=[e.clientX,e.clientY];if(hypot(e.clientX-mx[0],e.clientY-mx[1])<8)return}
  for(const k of FIRST)removeEventListener(k,begin);if(m===0&&!dir)flip()};
if(!still)for(const k of FIRST)addEventListener(k,begin,{passive:true});

const ctl={az:0,el:0,taz:0,tel:0},mouse={x:0,y:0,on:false},ptr=new Map;const ndc=e=>{const b=hero.getBoundingClientRect();return[(e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2]};let moved=0;const c=canvas;
c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0});
c.addEventListener('pointermove',e=>{[mouse.x,mouse.y]=ndc(e);mouse.on=e.pointerType==='mouse'&&!ptr.size;const p=ptr.get(e.pointerId);if(!p)return;const x=e.clientX-p[0],y=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=abs(x)+abs(y);
  if(ptr.size===1){ctl.taz-=x*.0045;if(e.pointerType==='mouse')ctl.tel=clamp(ctl.tel+y*.0024,-.08,.5)}if(still)paint(.1)});
for(const k of['pointerup','pointercancel'])c.addEventListener(k,e=>{if(k==='pointerup'&&moved<6)tap(e);ptr.delete(e.pointerId)});
c.addEventListener('pointerleave',()=>mouse.on=false);
const ray=(x,y)=>new T.Vector3(x,y,.5).unproject(cam).sub(cam.position).normalize();
function tap(e){const d=ray(...ndc(e));if(d.y<-.01){const h=-cam.position.y/d.y;if(h<60)ripple(cam.position.x+d.x*h,cam.position.z+d.z*h,t(),1.8)}}
const figure=(to,flipY,gain)=>{U.flip.value=flipY;U.gain.value=gain*(small?1.35:1);R.setRenderTarget(to);R.render(SP,cam);
  // Dust nobody can see is not drawn: none of the sheet's before it lights up, half (at twice the light) in the reflection, none behind the finished crane.
  const own=N-AIR,lit=U.intro.value>0,half=flipY<0;if(half)U.gain.value*=1.8;g.setDrawRange(0,AIR+(lit?floor(own*(half?.5:1)):0));U.veil.value=1;dustMat.depthFunc=T.LessEqualDepth;R.render(SD,cam);
  if(!half&&lit&&U.live.value<.98){U.veil.value=lerp(.16,0,U.live.value);dustMat.depthFunc=T.GreaterDepth;R.render(SD,cam)}};
function paint(dt,skip){U.t.value+=dt;const now=t(),e=1-exp(-dt*4);intro=still?1:min(1,intro+dt/2.6);DU.wakeUp.value=ss(0,1,intro);
  if(dir){m=clamp(m+dir*dt/(dir>0?DUR/show.rate:DUR*.55));if(dir>0&&!hit&&m>=FOLD+FLASH*(1-FOLD)){hit=1;ripple(0,0,now,2.4)}if(m===0||m===1){dir=0;label()}}
  if(dir>0)flapT=Math.PI/2+.3+(m*DUR-LIFT)*FLAP;
  const f=clamp((m-FOLD)/(1-FOLD)),live=pose(f,now,dt);U.intro.value=ss(.35,.49,m);desk.visible=m<.6;if(desk.visible){Q.setFromEuler(E4.set(sin(now*.43)*.035,-.34+sin(now*.31)*.10,sin(now*.37)*.02));mess(m,now,H0.set(0,3+sin(now*.6)*.08,0),Q)}const beat=floor((flapT-1.2)/TAU);if(beat!==lastBeat){lastBeat=beat;if(live>.6)ripple(P.x,P.z,now,.8)}
  ctl.az+=(ctl.taz-ctl.az)*e;ctl.el+=(ctl.tel-ctl.el)*e;
  const pile=1-ss(.10,.50,m),s=ss(.12,.95,f),mid=sin(Math.PI*ss(.15,.8,f)),az=ctl.az+sin(now*.11)*.07+mid*.34+s*.06-pile*.35,el=.035+ctl.el+.09*s+mid*.05+pile*.13,Dn=lerp(lerp(lerp(13.4,16.2,pile),wide?15.5:13.4,s),10.8,mid*.8)*(wide?1:lerp(lerp(1.52,1.80,pile),2.0,s)),fol=(wide?.6:.85)*live,ty=lerp(lerp(2.75,2.15,pile),2.95,s);
  cam.position.set(sin(az)*cos(el)*Dn,max(.5,ty+sin(el)*Dn-.9),cos(az)*cos(el)*Dn);cam.position.x+=P.x*fol;cam.lookAt(P.x*fol,ty,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();const pe=cam.projectionMatrix.elements;pe[8]=wide?-.43:0;pe[9]=wide?-.05:-.03;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();if(skip)return;
  show.m=m;show.dir=dir;show.on?.()
  U.eye.value.copy(cam.position);WU.inv.value.copy(cam.projectionMatrixInverse);WU.cw.value.copy(cam.matrixWorld);
  if(mouse.on&&!dir){const d=ray(mouse.x,mouse.y);U.cut.value.lerp(cam.position.clone().addScaledVector(d,-cam.position.clone().sub(P).dot(d)),.2)}else U.cut.value.lerp(new T.Vector3(0,-30,0),.06);
  const px=VH*pr/(2*Math.tan(cam.fov*Math.PI/360));R.setClearColor(0,1);U.px.value=px*.5;R.setRenderTarget(refl);R.clear();figure(refl,-1,1);
  U.px.value=px;WU.refl.value=refl.texture;WU.sea2.value=null;WU.full.value=0;pass(world,sea);WU.sea2.value=sea.texture;WU.full.value=1;R.setRenderTarget(scene);R.clear();pass(world,scene);figure(scene,1,1);
  let a=scene;for(const d of dn){down.uniforms.a.value=a.texture;down.uniforms.px.value.set(1/a.width,1/a.height);pass(down,d);a=d}
  for(let i=4;i>=0;i--){up.uniforms.a.value=a.texture;up.uniforms.b.value=dn[i].texture;up.uniforms.px.value.set(1/a.width,1/a.height);pass(up,us[i]);a=us[i]}
  post.uniforms.a.value=scene.texture;post.uniforms.b.value=us[0].texture;pass(post,null)}
size();label();if(still)U.t.value=3;else show.ready=true;show.sec=DUR;
addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{size();if(still)paint(0)},100)});
// Draw only while the hero is on screen. Every 40 frames look at the typical frame: if it misses 60 a second, draw fewer pixels;
// if that does not help (a 30 Hz screen, a busy phone), go back and leave it.
let rs,raf=0,seen=false,prev=0,step=1/60,ft=[],tried=0,settled=false;
const judge=raw=>{if(settled||raw>250)return;ft.push(raw);if(ft.length<48)return;const mid=ft.slice(8).sort((a,b)=>a-b)[20];ft=[];
  if(tried&&mid>tried*.93){q=min(1,q/.78);tried=0;settled=true;size();return}
  if(mid>19&&q>.5){tried=mid;q*=.78;size()}else tried=0};
const loop=ms=>{raf=requestAnimationFrame(loop);const raw=ms-prev;prev=ms;step+=(clamp(raw/1000,0,.08)-step)*.3;paint(step);judge(raw)};
const wake=()=>{cancelAnimationFrame(raf);raf=0;if(!seen||document.hidden)return;size();if(still)return paint(0);prev=performance.now();ft=[];raf=requestAnimationFrame(loop)};
new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake()}).observe(hero);document.addEventListener('visibilitychange',wake);
}
