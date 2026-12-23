/* Le sablier : du verre, deux socles noirs, du sable noir. Un seul rectangle WebGL.
   Le sable garde son volume : on peut retourner le sablier à tout moment, il coule toujours vers le bas.
   SABLIER.monte(canvas) puis : retourne(sens, durée), tire(angle), lache(), dort(oui), etat(). */
window.SABLIER=(()=>{
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
/* repère : le sablier fait 2 de haut, son axe est y. La caméra regarde de face, un peu d'en haut */
const FS=`precision highp float;
uniform vec2 r;uniform float ech,an,t,fl,bas,som,sol;uniform vec2 pos;uniform vec4 s;uniform vec2 up;
const float Y=.905,RM=.425,EP=.028;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h1(float p){return fract(sin(p*127.1)*43758.5453);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
/* le profil du verre : col fin, ampoule pleine, épaule qui rentre dans le socle */
float R(float y){float a=min(abs(y)/Y,1.),k=min(a/.70,1.),q=max(0.,a-.70)/.40;return(.052+(RM-.052)*pow(sin(1.5708*k),1.40))*sqrt(max(0.,1.-q*q));}
/* hauteur de la surface du sable : une pente au repos, un creux quand il coule */
float surf(vec3 p,vec3 u,float hh,float c){float ro=length(p.xz);return dot(p,u)-hh-c*(sqrt(ro*ro+.0009)-.2);}
vec4 peint(vec2 fc){
 vec2 q=(fc-pos)/ech;float px=.7/ech;if(abs(q.x)>1.12||abs(q.y)>1.12)return vec4(0.);
 const float e=.105;float ce=cos(e),se=sin(e);
 vec3 o=vec3(q.x,q.y*ce,-q.y*se),d=vec3(0.,-se,-ce);
 float c=cos(an),n=sin(an);mat2 M=mat2(c,-n,n,c);o.xy=M*o.xy;d.xy=M*d.xy;
 vec3 u=vec3(up,0.);
 /* point du rayon le plus proche de l'axe */
 float dd=dot(d.xz,d.xz),ts=-dot(o.xz,d.xz)/dd;vec3 m=o+ts*d;float ro=length(m.xz)*sign(m.x),y=m.y;
 float al=0.;vec3 col=vec3(0.);
 /* lumière dans le repère de l'objet : elle ne tourne pas avec lui */
 vec3 L=normalize(vec3(-.55,.62,.56));L.xy=M*L.xy;vec3 H=vec3(-1.,0.,0.);H.xy=M*H.xy;float cote=H.x>0.?1.:-1.;
 /* ---- le verre et ce qu'il contient ---- */
 float Rx=R(y),b=ro/max(Rx,.001),ab=abs(b);
 if(abs(y)<Y+.03&&ab<1.+px*2./max(Rx,.02)){
  float dehors=smoothstep(1.+px*1.1/max(Rx,.02),1.-px*.2/max(Rx,.02),ab);
  float Ri=max(Rx-EP,.0),bi=Ri/max(Rx,.001);
  /* l'entrée et la sortie du rayon dans l'ampoule */
  float ch=0.;float te=ts,tx=ts;for(int i=0;i<3;i++){float ye=o.y+te*d.y,yx=o.y+tx*d.y;float a1=max(R(ye)-EP,0.),a2=max(R(yx)-EP,0.);te=ts-sqrt(max(0.,a1*a1-ro*ro)/dd);tx=ts+sqrt(max(0.,a2*a2-ro*ro)/dd);}
  bool dedans=abs(ro)<Ri;
  vec3 sab=vec3(0.);float sa=0.;
  if(dedans){
   vec3 pe=o+te*d,pq=o+tx*d;float cotev=pe.y>0.?1.:-1.;
   float hh=cotev>0.?s.x:s.y,cc=cotev>0.?s.z:s.w;
   float f0=surf(pe,u,hh,cc);
   vec3 p=pe;float paroi=0.;bool touche=false;
   if(f0<0.){touche=true;paroi=1.;}
   else{float a=te,b2=tx;vec3 pl=pe;for(int i=1;i<=10;i++){float tt=mix(te,tx,float(i)/10.);vec3 pp=o+tt*d;float hc=pp.y>0.?s.x:s.y,ck=pp.y>0.?s.z:s.w;if(surf(pp,u,hc,ck)<0.){b2=tt;touche=true;break;}a=tt;}
    if(touche){for(int i=0;i<5;i++){float tt=.5*(a+b2);vec3 pp=o+tt*d;float hc=pp.y>0.?s.x:s.y,ck=pp.y>0.?s.z:s.w;if(surf(pp,u,hc,ck)<0.)b2=tt;else a=tt;}p=o+b2*d;}}
   if(touche){
    /* le grain : il glisse avec le sable */
    float h=p.y>0.?1.:-1.;vec2 gp;vec3 N;
    if(paroi>.5){float an2=atan(p.x,p.z);float gx=an2*max(Ri,.05);N=normalize(vec3(p.x,-(R(p.y+.01)-R(p.y-.01))*50.*length(p.xz)*.0,p.z));gp=vec2(gx,p.y+(p.y*u.y>0.?bas*(.35+.10/max(Ri,.09)):0.));}
    else{N=normalize(u+vec3(p.x,0.,p.z)*(-(p.y>0.?s.z:s.w))/max(length(p.xz),.05));gp=p.xz;}
    float g1=h1(floor(gp*ech*.62)),g2=h1(floor(gp*ech*.31)+7.),g3=br(gp*16.);
    float dif=max(0.,dot(N,L)),lat=.5+.5*dot(normalize(vec3(p.x,0.,p.z)+1e-4),vec3(-cote*0.+H.x,H.y,.4));
    float lum=paroi>.5?.020+.085*pow(dif,1.6)+.018*lat:.075+.17*dif;
    lum*=.62+.55*g1+.26*g2;lum+=step(.985,g1)*(paroi>.5?.11:.17)*(.3+dif);
    lum*=.86+.28*g3;
    /* plus sombre au contact du verre et au fond */
    lum*=mix(1.,.62,smoothstep(.72,1.,abs(ro)/max(Ri,.001)));
    sab=vec3(lum);sa=1.;}
   /* le filet : dense au centre, des grains au bord */
   float cu=dot(u,vec3(0.,1.,0.));
   if(fl>.01&&abs(cu)>.9){float yy=y*sign(cu);float larg=(.0215+.003*smoothstep(0.,-.6,yy))*(.7+.3*fl);
    if(yy<.05&&yy>som-.02){float cel=h1(vec2(floor(m.x*110.),floor(yy*13.+t*34.))),cel2=h1(vec2(floor(m.x*170.)+9.,floor(yy*62.+t*140.)));float dens=smoothstep(larg*1.12,larg*.72,abs(m.x)+(cel-.5)*larg*.34)*fl;dens=max(dens,step(.80,cel2)*smoothstep(larg*1.55,larg*1.05,abs(m.x))*.30*fl*smoothstep(-.02,-.3,yy));
     float ds=smoothstep(som-.02,som+.01,yy);dens*=ds;sab=mix(sab,vec3(.030+.05*cel),dens*(1.-sa*step(yy,som)));sa=max(sa,dens);}
    /* les grains qui rebondissent au sommet du tas */
    float reb=0.;for(int i=0;i<9;i++){float fi=float(i),k0=h1(fi*3.7+.3),tp=fract(t*(1.5+k0*.9)+k0*7.),kk=floor(t*(1.5+k0*.9)+k0*7.);float vx=(h1(kk*1.31+fi)-.5)*.42,vy=.16+.26*h1(kk*2.17+fi*5.);vec2 pg=vec2(vx*tp,som+.012+vy*tp-.62*tp*tp);float yg=pg.y;vec2 dg=vec2(m.x,yy)-pg;reb=max(reb,smoothstep(px*1.05,px*.35,length(dg))*step(som-.09,yg)*(1.-tp*.5));}
    sab=mix(sab,vec3(.05),reb*fl*(1.-sa));sa=max(sa,reb*fl);}
  }
  /* ---- l'optique du verre : bord sombre, liseré clair, bord intérieur ---- */
  float pas=px/max(Rx,.02);
  float ext=smoothstep(.80,1.,ab),fil=smoothstep(1.-pas*2.6,1.-pas*.6,ab);
  float inte=(1.-smoothstep(0.,pas*1.7,abs(ab-bi)));
  float ombre=ext*ext*.34+fil*.52+inte*.20*step(.02,Ri);
  /* le col : verre plein, plus dense */
  float colv=smoothstep(.16,.0,abs(y));ombre+=colv*.10*(1.-ab*ab);
  /* reflets : une grande boîte à lumière à gauche, une fine à droite. Ils suivent la courbe de l'ampoule */
  float bs=b*cote,haut=abs(y)/Y,env=smoothstep(.17,.42,haut)*smoothstep(.99,.80,haut);
  float R1=smoothstep(.70,.64,bs)*smoothstep(.40,.47,bs)*env,R2=smoothstep(.875,.855,-bs)*smoothstep(.79,.81,-bs)*env*.55;
  float R3=smoothstep(.36,.30,bs)*smoothstep(.20,.26,bs)*env*.10;
  float refl=R1*.50+R2*.5+R3;
  /* petit reflet du haut de l'ampoule */
  vec3 cv=sab*sa;float av=sa;
  /* le verre par-dessus le sable */
  float vo=ombre*(1.-.55*sa);cv=cv*(1.-vo);av=av+(1.-av)*vo;
  cv+=vec3(refl*(.20+.62*sa));av=max(av,av+(1.-av)*refl*.30*(1.-sa));
  /* fond de l'ampoule : une légère teinte, pour que le vide se voie */
  float vide=(1.-sa)*.030*(1.-ab*.4);cv*=1.-vide;av+=(1.-av)*vide;
  col=cv*dehors;al=av*dehors;
 }
 /* ---- les socles : aluminium noir, une arête qui prend la lumière ---- */
 for(int i=0;i<2;i++){float sg=i==0?1.:-1.;const float RC=.465,E1=.046;float yc=sg*(Y+E1);
  float A=dd,B2=dot(o.xz,d.xz),C=dot(o.xz,o.xz)-RC*RC,D=B2*B2-A*C;
  if(D>-.02){float tc=(-B2-sqrt(max(D,0.)))/A;vec3 pc=o+tc*d;float dy=abs(pc.y-yc)-E1;float bx=abs(ro)/RC;
   float cv2=smoothstep(px,-px*.2,dy)*smoothstep(1.+px*2.2,1.-px*.4,bx);
   /* la face qu'on voit : dessus ou dessous */
   float fa=0.;float ty=(yc+(d.y<0.?1.:-1.)*E1-o.y)/(abs(d.y)<1e-4?1e-4:d.y);vec3 pf=o+ty*d;if(abs(d.y)>.004)fa=smoothstep(RC+px,RC-px*.4,length(pf.xz));
   float bs2=ro/RC*cote,lu=.030+.16*smoothstep(.30,.62,bs2)*smoothstep(.92,.66,bs2)+.05*smoothstep(-.55,-.8,bs2)*smoothstep(-.96,-.86,bs2);
   float ar=smoothstep(px*2.1,px*.5,abs(dy+px*.9))*.20*(.35+.65*smoothstep(-.9,.7,bs2));
   vec3 cc=vec3(lu+ar);
   if(cv2>.001&&(al<.999||true)){float devant=1.;col=mix(col,cc,cv2*devant);al=mix(al,1.,cv2*devant);}
   if(fa>.001){float dn=dot(vec3(0.,sg,0.),L)*.5+.5;vec3 cf=vec3(.045+.06*dn+.05*smoothstep(.2,.9,length(pf.xz)/RC)*smoothstep(-.3,1.,pf.x*cote/RC));
    /* la face du dessus est devant ; celle du bas passe derrière le verre */
    bool avant=(d.y<0.)==(sg>0.);float w=fa*(1.-cv2);if(avant){col=mix(col,cf,w);al=mix(al,1.,w);}else{float w2=w*(1.-al);col=col+cf*w2;al=al+w2;}}}}
 return vec4(col,al);}
void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 d=i==0?vec2(-.125,-.375):i==1?vec2(.375,-.125):i==2?vec2(.125,.375):vec2(-.375,.125);c+=peint(gl_FragCoord.xy+d);}c*=.25;
 /* l'ombre posée sous le socle */
 vec2 o=(gl_FragCoord.xy-vec2(pos.x,sol))/ech;float om=exp(-(o.x*o.x/.125+o.y*o.y/.0040))*.42*smoothstep(.90,1.,abs(cos(an)));c.a+=(1.-c.a)*om;gl_FragColor=c;}`;
const borne=(v,a,b)=>Math.min(b,Math.max(a,v)),mel=(a,b,k)=>a+(b-a)*k,TOUR=Math.PI*2;
/* le même profil, pour connaître le volume : des points tirés dans l'ampoule du haut */
const Y=.905,RI=y=>{const a=Math.min(Math.abs(y)/Y,1),k=Math.min(a/.7,1),q=Math.max(0,a-.7)/.4;return Math.max(0,(.052+.373*Math.pow(Math.sin(1.5708*k),1.4))*Math.sqrt(Math.max(0,1-q*q))-.028)};
const PTS=[];{let g=1;const al=()=>(g=(g*16807)%2147483647)/2147483647;while(PTS.length<900){const x=al()*.8-.4,z=al()*.8-.4,y=al()*Y;if(Math.hypot(x,z)<RI(y))PTS.push([x,y,z])}}
const TOTAL=.60,tri=new Float32Array(PTS.length);
/* hauteur de la surface pour un volume donné, une ampoule (sg), une direction du haut et une pente */
function hauteur(v,sg,ux,uy,c){for(let i=0;i<PTS.length;i++){const p=PTS[i],x=p[0],y=p[1]*sg,ro=Math.sqrt(x*x+p[2]*p[2]+.0009);tri[i]=x*ux+y*uy-c*(ro-.2)}tri.sort();const f=borne(v,0,1)*(PTS.length-1),k=Math.floor(f);return v<=.0005?-9:mel(tri[k],tri[Math.min(k+1,PTS.length-1)],f-k)}
function monte(can,op={}){
 const gl=can.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:!!op.garde});if(!gl)return null;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))return null;gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);const U={};['r','ech','an','t','fl','pos','sol','bas','som','s','up'].forEach(k=>U[k]=gl.getUniformLocation(P,k));
 /* an : angle ; ca : cible ; v : part du sable dans l'ampoule + ; in : la surface du sable traîne un peu derrière la pesanteur */
 const E={an:0,va:0,ca:0,v:.98,duree:op.duree||5.2,fl:0,in:0,vi:0,pe:[.32,-.42],bas:0,t:0,raide:op.raide||62,amor:op.amor||12.6};let w=0,hh=0,dpr=1,anime=0,avant=0,dort=false,tenu=false;
 function taille(){const b=can.getBoundingClientRect?can:can;dpr=Math.min(op.dpr||3,window.devicePixelRatio||1);const W=Math.round(can.clientWidth*dpr),H=Math.round(can.clientHeight*dpr);if(W&&H&&(W!==can.width||H!==can.height)){can.width=W;can.height=H}w=can.width;hh=can.height}
 function dessine(){if(!w)taille();if(!w)return;const c=Math.cos(E.an),s=Math.sin(E.an),ha=c>=0?1:-1,up=[Math.sin(E.an+E.in)*1,Math.cos(E.an+E.in)];const u=[up[0],up[1]];
  const vh=E.v,vb=TOTAL-0>0?1-E.v:0,cp=E.pe[0],cm=E.pe[1],h1=hauteur(vh*TOTAL,1,u[0],u[1],cp),h2=hauteur(vb*TOTAL,-1,u[0],u[1],cm);
  /* sommet du tas sous le filet */
  const som=ha>0?h2+cm*(.03-.2):h1+cp*(.03-.2);
  gl.viewport(0,0,w,hh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.r,w,hh);const ht=(op.haut?op.haut():can.clientHeight*.92)*dpr,pied=(op.pied??8)*dpr,rec=1-.34*Math.pow(Math.abs(s),1.6);gl.uniform1f(U.ech,ht/2.09*rec);gl.uniform2f(U.pos,(op.x?op.x():can.clientWidth/2)*dpr,pied+ht/2);gl.uniform1f(U.sol,pied+ht*.012);gl.uniform1f(U.an,E.an);gl.uniform1f(U.t,E.t%200);gl.uniform1f(U.fl,E.fl);gl.uniform1f(U.bas,E.bas);gl.uniform1f(U.som,som);gl.uniform4f(U.s,h1,h2,cp,cm);gl.uniform2f(U.up,u[0],u[1]);gl.drawArrays(gl.TRIANGLES,0,3)}
 function pas(dt){E.t+=dt;
  if(!tenu){E.va+=((E.ca-E.an)*E.raide-E.va*E.amor)*dt;E.an+=E.va*dt}
  /* la surface suit la pesanteur avec un temps de retard, comme du vrai sable */
  E.vi+=((-E.in)*90-E.vi*15-E.va*7.5)*dt;E.in=borne(E.in+E.vi*dt,-.55,.55);
  const c=Math.cos(E.an),droit=borne((Math.abs(c)-.93)/.05,0,1),ha=c>=0,reste=ha?E.v:1-E.v,debit=droit*(reste>.0005?1:0);E.fl+=(debit-E.fl)*Math.min(1,dt*9);
  if(reste>0){const q=dt/E.duree*E.fl;E.v=ha?Math.max(0,E.v-q):Math.min(1,E.v+q);E.bas+=q*.9}
  /* pentes : creux dans l'ampoule qui se vide, tas dans celle qui se remplit, presque plat pendant qu'on retourne */
  const calme=borne((Math.abs(c)-.6)/.38,0,1),pe=[(ha?.36:-.42)*calme,(ha?-.42:.36)*calme],k=Math.min(1,dt*(calme>.9?5:14));E.pe[0]+=(pe[0]-E.pe[0])*k;E.pe[1]+=(pe[1]-E.pe[1])*k}
 function boucle(n){let dt=Math.min(.05,(n-avant)/1000);avant=n;while(dt>0){const p=Math.min(dt,.008);dt-=p;pas(p)}dessine();const c=Math.cos(E.an),vide=(c>=0?E.v:1-E.v)<.0005;const vif=tenu||Math.abs(E.ca-E.an)>.0008||Math.abs(E.va)>.004||!vide||E.fl>.01||Math.abs(E.in)>.002;anime=vif&&!dort?requestAnimationFrame(boucle):0}
 const lance=()=>{if(!anime&&!dort){avant=performance.now();anime=requestAnimationFrame(boucle)}};
 return{E,dessine,pas,taille(){taille();dessine()},
  /* sens : 1 ou -1. duree : secondes avant le dernier grain, une fois retourné */
  retourne(sens=1,duree){/* s'il reste beaucoup de sable en haut, un tour complet : il y a toujours de quoi couler */
   const r=Math.cos(E.ca)>=0?E.v:1-E.v,n=r>.45?2:1;E.ca=(Math.round(E.ca/Math.PI)+(sens<0?-n:n))*Math.PI;if(duree)E.duree=duree/Math.max(.25,n>1?r:1-r);tenu=false;lance()},
  tire(a){tenu=true;E.va=0;E.an=E.ca+a;lance()},lache(){tenu=false;lance()},
  coule(d){if(d)E.duree=d;lance()},reste:()=>Math.cos(E.an)>=0?E.v:1-E.v,
  dort(x){dort=x;if(!x)lance()}}}
return{monte}})();
