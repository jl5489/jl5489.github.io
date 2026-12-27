/* Home hero: an approval form, stamped with a red seal, folds itself into a paper crane.
   One sheet with real fold points. Its four corners become the head (the corner with the seal), the tail and two wings.
   The writing lifts off as dust, falls into order around the paper and lands as the pleats of the wings.
   The character 亮 on the seal is drawn from Ma Shan Zheng (SIL Open Font License 1.1). */
import * as T from 'three';

const canvas=document.getElementById('scene'),hero=canvas.parentElement,go=document.getElementById('fold');
const TAU=Math.PI*2,{sin,cos,random:rnd,floor,abs,sqrt,pow,min,max,hypot,exp}=Math;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,small=min(screen.width,screen.height)<700,LIANG='M420 338Q446 342 486 341Q525 340 534 335Q545 328 556 323Q572 314 578 306Q583 299 581 287Q577 272 572 267Q562 254 557 176Q552 126 566 90Q579 54 606 39Q648 16 705 14Q762 13 785 34Q799 47 810 100Q813 116 820 116Q838 116 840 18L841 -45L829 -61Q816 -78 811 -78Q806 -78 806 -81Q806 -87 790 -93Q775 -99 753 -102Q700 -110 644 -100Q588 -89 561 -65Q552 -57 550 -57Q547 -57 530 -32Q514 -8 502 14Q483 48 478 69Q474 90 476 136Q480 229 489 286Q490 297 488 299Q487 301 475 303Q457 305 428 302Q400 298 392 291Q384 287 384 286Q384 284 389 279Q397 274 410 252Q423 231 423 224Q423 216 412 188Q402 160 402 153Q402 146 394 122Q387 98 383 90Q379 84 367 57Q355 32 324 -1Q293 -34 261 -55L213 -89Q182 -110 177 -93Q174 -88 184 -76Q193 -65 226 -33Q278 20 288 32Q297 44 299 46Q305 52 324 100Q336 136 340 153Q343 170 343 209Q343 262 348 264Q354 267 354 275Q355 283 352 289Q344 301 366 316Q387 332 420 338ZM357 603Q388 614 442 616Q496 619 500 622Q504 626 510 624Q517 621 541 615Q567 609 573 602Q579 596 579 576Q581 553 575 548Q569 544 555 526Q545 514 543 508Q541 501 542 487Q543 447 522 439Q514 437 489 441Q459 448 420 440Q380 432 375 419Q372 410 425 416Q432 417 438 418Q457 421 522 422Q588 423 627 420Q696 416 751 405Q770 400 776 400Q783 400 790 405Q798 410 802 410Q805 409 814 403Q826 394 846 384Q875 371 882 358Q889 345 881 322Q872 296 852 289Q831 282 804 297Q790 304 770 308Q751 311 748 305Q746 302 734 302Q723 302 722 299Q721 297 706 286Q691 275 679 269Q675 265 675 268Q675 272 691 290Q719 321 719 342Q719 355 689 359Q672 363 658 368Q615 385 508 381Q451 379 446 376Q442 373 417 372Q304 365 248 331Q232 322 227 316Q222 309 217 288Q207 250 214 216Q218 203 217 198Q216 193 205 178Q191 160 180 154Q168 147 153 150Q136 152 128 167Q120 182 118 221L115 263L130 282Q146 299 156 319Q165 337 180 354Q194 370 199 368Q205 366 251 382Q297 398 318 402Q340 406 343 409Q346 412 338 456Q330 500 322 524Q315 548 319 570L325 592ZM475 540 477 576H447Q412 578 386 571Q360 564 356 552Q354 546 361 515L369 484L389 488Q410 493 440 497Q471 501 472 502Q474 504 475 540ZM375 807Q384 814 422 813Q447 812 455 810Q463 807 473 799Q484 789 490 766Q496 744 491 732Q487 721 487 718Q487 715 572 715Q633 716 646 715Q659 714 664 708Q671 699 673 686Q675 672 670 663Q663 650 656 648Q649 646 635 653Q616 661 602 665Q576 674 478 668Q381 662 360 651Q352 647 333 642Q316 638 305 632Q294 625 294 620Q294 615 289 614Q284 613 276 616Q267 618 260 622Q240 634 250 640Q254 642 254 650Q254 673 361 692L402 700L400 714Q398 728 394 732Q390 735 390 744Q390 753 379 776L366 800Z';
const N=small?70000:130000;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},gauss=()=>(rnd()+rnd()+rnd()-1.5)/1.5;
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

/* ---------- the paper: one sheet, 33 fold points, 40 triangles.
   Corners 0 head (bottom right, where the seal is), 1 wing (top right), 2 tail (top left), 3 wing (bottom left).
   Layout of a fold state: 0 centre, 1-4 edge midpoints, then per corner 7: P1 P2 tip, side a E1 E2, side b E1 E2 ---------- */
const W=3.2,HH=4.3,S1=.42,S2=.80;
const CUV=[[W/2,-HH/2],[W/2,HH/2],[-W/2,HH/2],[-W/2,-HH/2]],MUV=[[W/2,0],[0,HH/2],[-W/2,0],[0,-HH/2]];
const at=(c,k)=>5+c*7+k;
const linear=(O,M,C)=>{const v=[O,...M];for(let c=0;c<4;c++){const a=M[c],b=M[(c+3)%4];v.push(mix3(O,C[c],S1),mix3(O,C[c],S2),C[c],mix3(a,C[c],S1),mix3(a,C[c],S2),mix3(b,C[c],S1),mix3(b,C[c],S2))}return v};
const z3=a=>[a[0],a[1],0],UV=linear([0,0,0],MUV.map(z3),CUV.map(z3));
const TRI=[];for(let c=0;c<4;c++)for(const[m,e1,e2]of[[1+c,at(c,3),at(c,4)],[1+(c+3)%4,at(c,5),at(c,6)]]){const p1=at(c,0),p2=at(c,1),t=at(c,2);TRI.push([0,p1,m],[p1,e1,m],[p1,p2,e1],[p2,e2,e1],[p2,t,e2])}
// flat on the ground, head corner along +x
const LD=hypot(W/2,HH/2),dx=W/2/LD,dy=-HH/2/LD,flat=([x,y])=>[x*dx+y*dy,0,-(x*-dy+y*dx)];
const K0=UV.map(flat);
const K1=linear([0,1.55,0],[[.8,.35,-.8],[-.8,.35,-.8],[-.8,.35,.8],[.8,.35,.8]],[[.42,-1.25,0],[0,-1.25,-.42],[-.42,-1.25,0],[0,-1.25,.42]]);
const wing=s=>[[.02,.60,1.05*s],[-.16,.66,2.25*s],[-.55,.62,3.45*s]];
const K2=[[0,.66,0],[.34,-.52,-.13],[-.34,-.52,-.13],[-.34,-.52,.13],[.34,-.52,.13],
 [.92,.52,0],[1.98,2.02,0],[2.74,1.66,0],[1.16,.12,-.07],[2.14,1.82,-.035],[1.16,.12,.07],[2.14,1.82,.035],
 ...wing(-1),[-.70,.28,-.98],[-.62,.52,-2.2],[.66,.30,-.98],[.30,.56,-2.2],
 [-.95,.50,0],[-1.95,1.40,0],[-2.95,2.25,0],[-1.10,.08,.06],[-2.02,1.24,.03],[-1.10,.08,-.06],[-2.02,1.24,-.03],
 ...wing(1),[.66,.30,.98],[.30,.56,2.2],[-.70,.28,.98],[-.62,.52,2.2]];

/* ---------- sheet coordinates to triangle ---------- */
const inv=TRI.map(([a,b,c])=>{const A=UV[a],B=UV[b],C=UV[c],d=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);return[A[0],A[1],(C[1]-A[1])/d,-(C[0]-A[0])/d,-(B[1]-A[1])/d,(B[0]-A[0])/d]});
const locate=(x,y)=>{let best=-9,r;for(let i=0;i<40;i++){const v=inv[i],p=x-v[0],q=y-v[1],b=p*v[2]+q*v[3],c=p*v[4]+q*v[5],m=min(b,c,1-b-c);if(m>best){best=m;r=[i,b,c];if(m>=0)break}}return r};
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
const write=(p,g=1,s=.8)=>add(p,pleat(),PALE,g,inkCol(),.62,s,rnd()*.35+.65*clamp((HH/2-p[1])/HH));

/* the form itself: heading, reference, fields, table, approval steps, signature */
const strokes=[];const line=(x0,y0,x1,y1,g=1,w=.005)=>strokes.push([hypot(x1-x0,y1-y0)*(.5+g*.5)*(w>.01?2.4:1),()=>write(seg([x0,y0],[x1,y1],rnd(),w),g)]);
const words=(x0,x1,y,g,w=.017)=>{let x=x0;while(x<x1-.05){const l=min(.09+rnd()*.26,x1-x);line(x,y,x+l,y,g,w);x+=l+.055}};
words(-1.28,.1,1.80,1.25,.034);words(.72,1.28,1.84,.55,.012);words(.92,1.28,1.74,.4,.012);line(-1.28,1.60,1.28,1.60,.7);
for(let r=0;r<3;r++)for(const x of[-1.28,.06]){const y=1.40-r*.31;words(x,x+.34+rnd()*.2,y,.45,.011);words(x,x+.7+rnd()*.42,y-.115,.95,.018)}
{const top=.44,bot=-.62,xs=[-1.28,-.98,.36,.80,1.28];for(let r=0;r<=5;r++)line(-1.28,lerp(top,bot,r/5),1.28,lerp(top,bot,r/5),r<2?.75:.4);for(const x of xs)line(x,top,x,bot,.36);
 for(let r=0;r<5;r++){const y=lerp(top,bot,(r+.5)/5);words(-1.2,-1.06,y,.7,.012);words(-.9,-.9+.55+rnd()*.6,y,r?.8:1.1,.015);words(.44,.68,y,.7,.013);words(.9,1.18,y,.8,.013)}}
{const y=-.92;for(let k=0;k<4;k++){const x=-1.14+k*.42;strokes.push([.42,()=>{const a=rnd()*TAU;write([x+cos(a)*.088,y+sin(a)*.088],1)}]);if(k<3){line(x-.04,y-.005,x-.01,y-.036,1.1,.006);line(x-.01,y-.036,x+.045,y+.036,1.1,.006);line(x+.11,y,x+.31,y,.8)}}}
words(-1.28,-.86,-1.34,.45,.011);line(-1.28,-1.72,.12,-1.72,.6);
strokes.push([1.7,()=>{const t=rnd(),x=-1.16+t*1.05;write([x+.05*sin(t*31),-1.56+.13*sin(t*23)*(1-t*.65)+.05*sin(t*51)+gauss()*.004],1.3)}]);
const total=strokes.reduce((a,s)=>a+s[0],0);for(const[w,fn]of strokes){const m=floor(N*.36*w/total);for(let j=0;j<m;j++)fn()}

const rim=[];for(let c=0;c<4;c++)rim.push([CUV[c],CUV[(c+1)%4]]);
some(.11,(t,j)=>{const p=seg(...rim[j%4],rnd(),.004);p[0]=clamp(p[0],-W/2,W/2);p[1]=clamp(p[1],-HH/2,HH/2);add(p,p,PALE,1.15,PALE,1.35,.95,-1)});
const folds=[];for(let c=0;c<4;c++){folds.push([[0,0],CUV[c],3],[[0,0],MUV[c],1]);for(const s of[S1,S2])for(const side of[0,1])folds.push([strip(c,side,s,0),strip(c,side,s,1),s===S1?.7:.35])}
const fw=folds.reduce((a,f)=>a+f[2],0);for(const[a,b,w]of folds)for(let j=0,m=floor(N*.13*w/fw);j<m;j++){const p=seg(a,b,rnd(),.004);add(p,p,GOLD,.05,PALE,1.15,.85,-1)}
some(.13,()=>{const p=[(rnd()-.5)*W,(rnd()-.5)*HH];add(p,p,mix3(GOLD,COOL,rnd()*.35),.16,GOLD,.30,.7,-1)});
// the seal: a red square cut with 亮, which gathers into the crown
{const k=140,cv=document.createElement('canvas');cv.width=cv.height=k;const g=cv.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.beginPath();g.roundRect(3,3,k-6,k-6,13);g.fill();g.globalCompositeOperation='destination-out';const s=.108;g.translate(k/2-500*s,k/2+354*s);g.scale(s,-s);g.fill(new Path2D(LIANG));
 const d=g.getImageData(0,0,k,k).data,on=[];for(let i=0;i<k*k;i++)if(d[i*4+3]>128)on.push(i);
 some(.075,()=>{const i=on[floor(rnd()*on.length)],p=[.86+((i%k+rnd())/k-.5)*.80,-1.50+(.5-(floor(i/k)+rnd())/k)*.80];add(p,strip(0,rnd()<.5?0:1,.715+pow(rnd(),.7)*.115,pow(rnd(),1.4)*.62),RED,1.2,RED,1.5,1,.55+rnd()*.45)})}
some(.09,()=>add([rnd(),floor(rnd()*3),rnd(),rnd()],0,GOLD,0,mix3(GOLD,PALE,rnd()),.85,.8,-1,2));
while(n<N)add([(rnd()-.5)*22,rnd()*rnd()*8,(rnd()-.5)*16,0],0,GOLD,.55,GOLD,.55,.9,-1,1);
const HASH=`float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(.8,.6,-.6,.8)*p*2.07;a*=.5;}return s;}`;
/* ---------- dust and paper share one pose ---------- */
const V=Array.from({length:120},()=>new T.Vector3);
const U={t:{value:0},V:{value:V},G:{value:new T.Matrix4},m:{value:0},live:{value:0},wave:{value:1},burst:{value:0},intro:{value:0},flip:{value:1},px:{value:1},gain:{value:1},veil:{value:1},fp:{value:0},src:{value:[0,1,2].map(()=>new T.Vector3)},cut:{value:new T.Vector3(0,-30,0)},eye:{value:new T.Vector3}};
const POSE=`uniform vec3 V[120];uniform float t,wave;uniform mat4 G;
vec3 tri(vec4 A,vec2 uv,out vec3 n){int i=int(A.x+.5)*3;vec3 a=V[i],b=V[i+1],c=V[i+2];n=cross(b-a,c-a);n/=max(length(n),1e-5);
 float h=sin(uv.x*1.3+t*1.15)*.085+sin(uv.y*1.05-t*.85+uv.x*.7)*.12+sin(uv.y*2.3+uv.x*1.9+t*1.6)*.025;vec2 g=vec2(cos(uv.x*1.3+t*1.15)*.11,cos(uv.y*1.05-t*.85+uv.x*.7)*.126);n=normalize(n+vec3(g.x+g.y*.3,0.,g.y)*wave*sign(n.y+1e-4)*.9);
 vec3 p=a*(1.-A.y-A.z)+b*A.y+c*A.z;p.y+=h*wave;return p;}`;
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));for(const k in buf)g.setAttribute(k,new T.BufferAttribute(arr[k],4));
const dustMat=new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
vertexShader:`attribute vec4 A,B,c0,c1,rn,uk;uniform float m,live,burst,intro,flip,px,gain,veil,fp;uniform vec3 src[3],cut,eye;varying vec3 col;${POSE}
void main(){vec3 q,n=vec3(0.,1.,0.);float g=1.,fly=0.,k=live;
 if(uk.z>1.5){float a=fract(A.x+t*.085),e=smoothstep(0.,.14,a);int L=int(A.y+.5);vec3 s=src[L];float tip=L<2?1.:0.;
  q=s;q.x-=a*11.;q.y=mix(s.y,mix(s.y,.75,.6*tip)+sin(fp-a*10.)*mix(.18,.85,tip)*(1.-a*.7),e);q+=(rn.yzw-.5)*vec3(.3,.9,.9)*a*1.6+vec3(0.,sin(a*13.+rn.y*6.+t)*.10*a,s.z*a*.25);
  g=(1.-a)*(1.-a)*smoothstep(0.,.03,a)*(.35+rn.w);k=1.;g*=live;q=(G*vec4(q,1.)).xyz;}
 else if(uk.z>.5){q=A.xyz+vec3(sin(t*.21+rn.x*40.),sin(t*.27+rn.y*40.),cos(t*.23+rn.z*40.))*.35;q.xz-=vec2(0.);g=.4+rn.w;}
 else{vec3 na,nb;vec3 a=tri(A,uk.xy,na);q=a;n=na;
  if(uk.w>=0.){vec3 b=tri(B,uk.xy,nb);k=clamp((m-.015-uk.w*.16)/(.60+rn.x*.10),0.,1.);float h=smoothstep(.30,.86,k);n=normalize(mix(na,nb,h)+1e-4);
   // loose at first, then drawn into seven even bands around the paper, then down into the pleats
   float band=(floor(rn.y*7.)+.5)/7.,ord=smoothstep(.22,.55,k);float y=mix(rn.y,band+(rn.w-.5)*.035,ord);
   float an=rn.x*6.2832+t*.55+k*k*7.5+y*2.4;float R=mix(1.2+rn.z*2.6,1.75+1.05*sin(y*3.14159)+(rn.z-.5)*.12,ord);
   vec3 o=vec3(cos(an)*R,(y-.5)*3.6+.2+sin(an*2.+t)*.12,sin(an)*R);
   fly=smoothstep(0.,.26,k)*(1.-smoothstep(.72,1.,k));q=mix(mix(a,b,h),o,fly);k=h;}
  q=(G*vec4(q,1.)).xyz;n=normalize(mat3(G)*n);vec3 v=normalize(eye*vec3(1.,flip,1.)-q);float f=abs(dot(n,v));float shade=.50+.55*f+1.0*pow(1.-f,3.);g=mix(shade,c0.g<c0.r*.1?.16:.5,fly);}
 float ip=clamp(intro*1.6-rn.y*.6,0.,1.),ie=1.-pow(1.-ip,3.);float r=1.-ie;vec3 dir=normalize(fract(rn.zxy*vec3(7.13,5.71,9.37))-.5);
 if(uk.z<.5){vec3 c=G[3].xyz;vec3 l=q-c;float an=r*r*2.6;l.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*l.xz;q=c+l*(1.+r*.9)+dir*r*(1.5+7.*rn.x);}g*=mix(.15,1.,ie);
 vec3 dv=q-cut;float dd=length(dv);q+=dv/max(dd,.05)*.34*smoothstep(1.0,0.,dd)*rn.y;
 q.y=max(q.y,.015);q.y*=flip;vec4 mv=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_Position.z-=.0006*gl_Position.w;
 vec4 c=mix(c0,c1,k);float tw=.72+.55*pow(.5+.5*sin(t*(1.+rn.y*2.5)+rn.x*60.),3.);float big=step(.988,rn.w);
 float sz=c.a*(.9+big*1.8+.25*fly)*px*.027*(.7+.6*rn.z)/-mv.z,ps=max(sz,1.5);gl_PointSize=ps;
 col=c.rgb*g*tw*(1.+big*1.6+burst*1.6)*gain*veil*min(1.,sz*sz/2.25)*.34;}`,
fragmentShader:`varying vec3 col;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;gl_FragColor=vec4(col*exp(-d*3.2)*(1.-d),1.);}`});
const dust=new T.Points(g,dustMat);dust.frustumCulled=false;const SD=new T.Scene();SD.add(dust);
// the paper surface: a faint lit skin that also hides what is behind it
const pg=new T.BufferGeometry(),D=7,pa=[],pu=[];for(let i=0;i<40;i++){const[a,b,c]=TRI[i].map(j=>UV[j]);const put=(x,y)=>{pa.push(i,x/D,y/D,0);const q=x/D,r=y/D;pu.push(a[0]*(1-q-r)+b[0]*q+c[0]*r,a[1]*(1-q-r)+b[1]*q+c[1]*r)};
 for(let y=0;y<D;y++)for(let x=0;x<D-y;x++){put(x,y);put(x+1,y);put(x,y+1);if(x+y<D-1){put(x+1,y);put(x+1,y+1);put(x,y+1)}}}
pg.setAttribute('position',new T.BufferAttribute(new Float32Array(pa.length/4*3),3));pg.setAttribute('A',new T.BufferAttribute(new Float32Array(pa),4));pg.setAttribute('uv2d',new T.BufferAttribute(new Float32Array(pu),2));
const paper=new T.Mesh(pg,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,transparent:true,depthTest:true,depthWrite:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
vertexShader:`attribute vec4 A;attribute vec2 uv2d;uniform float flip;varying vec3 nn,wp;${POSE}void main(){vec3 n;vec3 q=(G*vec4(tri(A,uv2d,n),1.)).xyz;nn=mat3(G)*n;q.y=max(q.y,.01);wp=q;q.y*=flip;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
fragmentShader:`uniform vec3 eye;uniform float intro,burst,m;varying vec3 nn,wp;void main(){vec3 n=normalize(nn),v=normalize(eye-wp);if(dot(n,v)<0.)n=-n;float k=max(dot(n,normalize(vec3(-.45,.75,.55))),0.),b=max(-n.y,0.),f=pow(1.-max(dot(n,v),0.),2.5);
 vec3 c=vec3(.115,.058,.024)*(.16+k*k*1.15)+vec3(.030,.040,.070)*(.35+.65*b)+vec3(.16,.075,.026)*f;c*=mix(.38,1.,smoothstep(.1,.45,m))*(1.+burst*1.5);float a=smoothstep(.55,1.,intro);gl_FragColor=vec4(c*a,.80*a);}`}));
paper.frustumCulled=false;const SP=new T.Scene();SP.add(paper);
const NRP=10,rip=Array.from({length:NRP},()=>new T.Vector4(0,0,-99,0));let ri=0;const ripple=(x,z,t,a)=>{rip[ri++%NRP].set(x,z,t,a)};
const tri=new T.BufferGeometry();tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const SF=new T.Scene(),quad=new T.Mesh(tri),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;SF.add(quad);
const FS=(f,u)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`varying vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:'varying vec2 uv0;'+f});
const C=()=>({value:new T.Vector3}),WU={t:U.t,run:{value:new T.Vector2},inv:{value:new T.Matrix4},cw:{value:new T.Matrix4},eye:U.eye,refl:{value:null},rip:{value:rip},top:C(),mid:C(),hor:C(),glow:C(),lamp:C(),sea:C(),city:C()};
const world=FS(`uniform float t;uniform vec2 run;uniform mat4 inv,cw;uniform vec3 eye,top,mid,hor,glow,lamp,sea,city;uniform sampler2D refl;uniform vec4 rip[${NRP}];${HASH}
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
 if(d.y>=-.0005)c=sky(d,0.);else{float D=eye.y/-d.y;vec2 p=eye.xz+d.xz*D;float f=1./(1.+D*.035);vec2 pr=p+run;float e=.045+D*.004;float h=wave(pr,f);
  vec2 n=vec2(h-wave(pr+vec2(e,0.),f),h-wave(pr+vec2(0.,e),f))/e*.115*(.35+f);float ringL=0.;
  for(int i=0;i<${NRP};i++){vec4 r=rip[i];float a=t-r.z;if(a>0.&&a<5.){vec2 q=p-r.xy;float l=length(q),R=a*1.5,x=(l-R);float g=exp(-x*x*9.)*r.w*exp(-a*.95)*smoothstep(0.,.25,l);float s=sin(x*13.)*g;n+=q/max(l,.01)*s*.5;ringL+=abs(s)*.10;}}
  vec3 N=normalize(vec3(n.x,1.,n.y)),r=reflect(d,N);r.y=abs(r.y)+.001;float fr=.05+.95*pow(1.-max(dot(-d,N),0.),4.);
  vec3 s=sky(normalize(r),1.);c=mix(sea,s,clamp(fr*1.05,0.,1.));
  vec2 o=vec2(n.x*.55,n.y*.9)*(.22+.5*f);vec3 rf=vec3(0.);float j=h1(gl_FragCoord.xy);for(int i=0;i<5;i++){float k=(float(i)+j)/5.-.5;rf+=texture2D(refl,clamp(uv0+o+vec2(o.x*k*1.2,k*.035),0.001,.999)).rgb;}
  c+=rf/5.*(.35+.65*fr)*1.25;c+=(glow+lamp*.3)*ringL*(.3+fr);c=mix(c,sky(normalize(vec3(d.x,.002,d.z)),1.),smoothstep(70.,420.,D)*.75);}
 gl_FragColor=vec4(c,1.);}`,WU);
const down=FS(`uniform sampler2D a;uniform vec2 px;void main(){vec3 c=texture2D(a,uv0).rgb*.5;c+=(texture2D(a,uv0+px).rgb+texture2D(a,uv0-px).rgb+texture2D(a,uv0+vec2(px.x,-px.y)).rgb+texture2D(a,uv0+vec2(-px.x,px.y)).rgb)*.125;gl_FragColor=vec4(min(c,vec3(12.)),1.);}`,{a:{value:null},px:{value:new T.Vector2}});
const up=FS(`uniform sampler2D a,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(a,uv0).rgb*.25;c+=(texture2D(a,uv0+vec2(px.x,0.)).rgb+texture2D(a,uv0-vec2(px.x,0.)).rgb+texture2D(a,uv0+vec2(0.,px.y)).rgb+texture2D(a,uv0-vec2(0.,px.y)).rgb)*.125;c+=(texture2D(a,uv0+px).rgb+texture2D(a,uv0-px).rgb+texture2D(a,uv0+vec2(px.x,-px.y)).rgb+texture2D(a,uv0+vec2(-px.x,px.y)).rgb)*.0625;gl_FragColor=vec4(texture2D(b,uv0).rgb+c*k,1.);}`,{a:{value:null},b:{value:null},px:{value:new T.Vector2},k:{value:.8}});
const post=FS(`uniform sampler2D a,b;uniform float t,asp;${HASH}void main(){vec2 p=uv0-.5;vec2 s=p*dot(p,p)*.010;vec3 c=vec3(texture2D(a,uv0+s).r,texture2D(a,uv0).g,texture2D(a,uv0-s).b);c+=texture2D(b,uv0).rgb*.17;
 c*=1.-dot(p,p)*.72;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h1(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},t:U.t,asp:{value:1}});

const NIGHT={top:[.0008,.0013,.0042],mid:[.0030,.0052,.0135],hor:[.0130,.0175,.0310],glow:[.036,.020,.011],lamp:[.62,.34,.13],sea:[.0006,.0012,.0030],city:[.0020,.0028,.0060]};for(const k in NIGHT)WU[k].value.set(...NIGHT[k]);

/* ---------- the fold, as a timeline. m runs 0 (form) to 1 (crane) ---------- */
const q0=new T.Quaternion,q1=new T.Quaternion,qa=new T.Quaternion,E3=new T.Euler,M4=new T.Matrix4;
M4.makeBasis(new T.Vector3(dx,dy,0),new T.Vector3(0,0,1),new T.Vector3(dy,-dx,0));q0.setFromRotationMatrix(M4);
const P=new T.Vector3,ONE=new T.Vector3(1,1,1),cur=K0.map(a=>[...a]);
function flapWing(p,s,w,open,t,y0){const r=max(abs(p[2])-.14,0),a=lerp(-1.28,.20+.36*sin(w-r*.42),open),d=p[1]-y0,bow=open*.03*r*r*sin(w-1.3);p[2]=s*(.14+r*cos(a)-d*sin(a));p[1]=y0+r*sin(a)+d*cos(a)+bow;return p}
let flapT=0;
function pose(m,t,dt){const f1=i=>ss(.25+i*.018,.47+i*.018,m),f2=i=>ss(.47+i*.02,.71+i*.02,m),open=ss(.69,.84,m),live=ss(.78,.97,m);
  flapT+=dt*lerp(2.6,2.15,live);const w=flapT;
  for(let v=0;v<33;v++){const c=v<5?-1:floor((v-5)/7),d=c<0?0:[2.4,0,1.2,.6][c],a=f1(d),b=f2(d);let k2=[...K2[v]];if(c===1||c===3)flapWing(k2,c===1?-1:1,w,open,t,.12);
    if(c===0)k2[1]+=sin(w-1.1)*.05*live*(v-4);if(c===2)k2[1]-=sin(w-.6)*.05*live*(v-18);
    const lift=sin(Math.PI*a)*.22*(c===1||c===3?1:.6)*(1-b);let q=mix3(K0[v],K1[v],a);if(c>=0)q[1]+=lift;cur[v]=mix3(q,k2,b)}
  TRI.forEach((q,i)=>q.forEach((v,j)=>V[i*3+j].set(...cur[v])));
  U.src.value[0].set(...cur[at(1,2)]);U.src.value[1].set(...cur[at(3,2)]);U.src.value[2].set(...cur[at(2,2)]);
  const turn=ss(.05,.33,m),sway=1-turn;E3.set(sin(t*.5)*.05*live+.62*ss(.04,.2,m)*(1-ss(.34,.56,m))+.16*live,lerp(0,-.56+sin(t*.21)*.10,ss(.3,.8,m)),(.05+sin(t*.33)*.05)*live-.03*sin(w)*live,'YXZ');q1.setFromEuler(E3);
  qa.copy(q0);E3.set(sin(t*.43)*.035*sway,(-.34+sin(t*.31)*.10),sin(t*.37)*.02);qa.premultiply(new T.Quaternion().setFromEuler(E3));qa.slerp(q1,turn);
  const dip=sin(Math.PI*ss(.08,.74,m)),y=lerp(3.0,3.1,live)-dip*.55+sin(t*.6)*.08*(1-live)-sin(w-.35)*.13*live;P.set(lerp(0,.05,live),y,0);
  U.G.value.compose(P,qa,ONE);U.m.value=m;U.live.value=live;U.wave.value=1-ss(.10,.32,m);U.fp.value=w-1.45;U.burst.value=exp(-(((m-.775)/.045)**2));return live}

/* ---------- renderer ---------- */
let R;try{R=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})}catch(e){R=null;canvas.remove();go.hidden=true}
if(R){
R.autoClear=false;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;
const cam=new T.PerspectiveCamera(36,1,.5,900),rt=(w,h,depthBuffer=false)=>new T.WebGLRenderTarget(max(2,floor(w)),max(2,floor(h)),{type:T.HalfFloatType,depthBuffer,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
let VW,VH,prNow,wide,pr=min(devicePixelRatio||1,small?1.6:1.75),scene,refl,dn=[],us=[];
const pass=(mat,to)=>{quad.material=mat;R.setRenderTarget(to);R.render(SF,ortho)};
function size(){const cw=hero.clientWidth,ch=hero.clientHeight;if(!cw||!ch||(cw===VW&&ch===VH&&prNow===pr))return;VW=cw;VH=ch;prNow=pr;wide=VW>VH*1.05;R.setPixelRatio(pr);R.setSize(VW,VH,false);for(const r of[scene,refl,...dn,...us])r?.dispose();const w=VW*pr,h=VH*pr;scene=rt(w,h,true);refl=rt(w/2,h/2,true);dn=[];us=[];for(let i=1;i<=6;i++){dn.push(rt(w/2**i,h/2**i));if(i<6)us.push(rt(w/2**i,h/2**i))}cam.aspect=VW/VH}
let m=0,dir=0,intro=0,lastBeat=0,hit=0;const DUR=9.6,t=()=>U.t.value;
const busy=()=>dir!==0;
function label(){go.textContent=(dir?dir<0:m<.5)?'Fold it':'Unfold it';go.setAttribute('aria-disabled',busy())}
function flip(){if(busy())return;if(still){m=m<.5?1:0;label();for(let i=0;i<60;i++)paint(.05,true);paint(0);return}dir=m<.5?1:-1;hit=0;label();ripple(0,0,t(),.7)}
go.onclick=flip;

const ctl={az:0,el:0,taz:0,tel:0},mouse={x:0,y:0,on:false},ptr=new Map;const ndc=e=>{const b=hero.getBoundingClientRect();return[(e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2]};let moved=0;const c=canvas;
c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0});
c.addEventListener('pointermove',e=>{[mouse.x,mouse.y]=ndc(e);mouse.on=e.pointerType==='mouse'&&!ptr.size;const p=ptr.get(e.pointerId);if(!p)return;const x=e.clientX-p[0],y=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=abs(x)+abs(y);
  if(ptr.size===1){ctl.taz-=x*.0045;if(e.pointerType==='mouse')ctl.tel=clamp(ctl.tel+y*.0024,-.08,.5)}if(still)paint(.1)});
for(const k of['pointerup','pointercancel'])c.addEventListener(k,e=>{if(k==='pointerup'&&moved<6)tap(e);ptr.delete(e.pointerId)});
c.addEventListener('pointerleave',()=>mouse.on=false);
const ray=(x,y)=>new T.Vector3(x,y,.5).unproject(cam).sub(cam.position).normalize();
function tap(e){const d=ray(...ndc(e));const k=-P.clone().sub(cam.position).dot(d),near=cam.position.clone().addScaledVector(d,-k);if(near.distanceTo(P)<2.3)return flip();if(d.y<-.01){const h=-cam.position.y/d.y;if(h<60)ripple(cam.position.x+d.x*h,cam.position.z+d.z*h,t(),1.8)}}
const figure=(to,flipY,gain)=>{U.flip.value=flipY;U.gain.value=gain*(small?1.35:1);R.setRenderTarget(to);R.render(SP,cam);U.veil.value=1;dustMat.depthFunc=T.LessEqualDepth;R.render(SD,cam);U.veil.value=.16;dustMat.depthFunc=T.GreaterDepth;R.render(SD,cam)};
function paint(dt,skip){U.t.value+=dt;const now=t(),e=1-exp(-dt*4);intro=still?1:min(1,intro+dt/4.2);U.intro.value=intro;
  if(dir){m=clamp(m+dir*dt/(dir>0?DUR:DUR*.72));if(dir>0&&!hit&&m>.76){hit=1;ripple(0,0,now,2.4)}if(m===0||m===1){dir=0;label()}}
  const live=pose(m,now,dt),beat=floor((flapT-1.2)/TAU);if(beat!==lastBeat){lastBeat=beat;if(live>.6)ripple(0,0,now,.8)}
  const sp=live*2.6;WU.run.value.x+=sp*dt*.85;WU.run.value.y+=sp*dt*.53;
  ctl.az+=(ctl.taz-ctl.az)*e;ctl.el+=(ctl.tel-ctl.el)*e;
  const s=ss(.12,.95,m),mid=sin(Math.PI*ss(.15,.8,m)),az=ctl.az+sin(now*.11)*.07+mid*.34+s*.06,el=.035+ctl.el+.05*s+mid*.07,Dn=lerp(lerp(12.6,13.6,s),10.6,mid*.8)*(wide?1:lerp(1.62,1.85,s)),ty=lerp(2.75,2.9,s);
  cam.position.set(sin(az)*cos(el)*Dn,max(.5,ty+sin(el)*Dn-.9),cos(az)*cos(el)*Dn);cam.lookAt(0,ty,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();const pe=cam.projectionMatrix.elements;pe[8]=wide?-.43:0;pe[9]=wide?-.05:-.03;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();if(skip)return;
  U.eye.value.copy(cam.position);WU.inv.value.copy(cam.projectionMatrixInverse);WU.cw.value.copy(cam.matrixWorld);
  if(mouse.on&&!dir){const d=ray(mouse.x,mouse.y);U.cut.value.lerp(cam.position.clone().addScaledVector(d,-cam.position.clone().sub(P).dot(d)),.2)}else U.cut.value.lerp(new T.Vector3(0,-30,0),.06);
  const px=VH*pr/(2*Math.tan(cam.fov*Math.PI/360));R.setClearColor(0,1);U.px.value=px*.5;R.setRenderTarget(refl);R.clear();figure(refl,-1,1);
  U.px.value=px;WU.refl.value=refl.texture;R.setRenderTarget(scene);R.clear();pass(world,scene);figure(scene,1,1);
  let a=scene;for(const d of dn){down.uniforms.a.value=a.texture;down.uniforms.px.value.set(1/a.width,1/a.height);pass(down,d);a=d}
  for(let i=4;i>=0;i--){up.uniforms.a.value=a.texture;up.uniforms.b.value=dn[i].texture;up.uniforms.px.value.set(1/a.width,1/a.height);pass(up,us[i]);a=us[i]}
  post.uniforms.a.value=scene.texture;post.uniforms.b.value=us[0].texture;pass(post,null)}
size();label();if(still)U.t.value=3;
addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{size();if(still)paint(0)},100)});
// Draw only while the hero is on screen; step the resolution down if the device can't keep up.
let rs,raf=0,seen=false,prev=0,cnt=0,slow=0;
const loop=ms=>{raf=requestAnimationFrame(loop);const raw=ms-prev;prev=ms;paint(clamp(raw/1000,0,.05));if(++cnt>5&&raw>24&&raw<400)slow++;if(cnt===70){if(slow>38&&pr>.7){pr=max(.65,pr*.78);size()}cnt=slow=0}};
const wake=()=>{cancelAnimationFrame(raf);raf=0;if(!seen||document.hidden)return;size();if(still)return paint(0);prev=performance.now();raf=requestAnimationFrame(loop)};
new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake()}).observe(hero);document.addEventListener('visibilitychange',wake);
}
