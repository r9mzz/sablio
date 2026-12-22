/* Le fond : un sablier écrit avec les messages des clients.
   Passe 1 (2 x 2 points par lettre) : le sablier 3D, les ondes, la trace du doigt. Passe 2 : les lettres.
   API : FOND.cadre({ox,oy,hh,gr,hm,en,al,z,zones}), .langue(l, lettres), .ecrit(texte), .retourne(sens, secondes), .tire(k, dx), .lache(), .onde(x,y), .dort(oui) */
window.FOND=(()=>{
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches,cv=document.getElementById('fond'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});
const API={cadre(){},langue(){},ecrit(){},retourne(){},tire(){},lache(){},onde(){},dort(){}};if(!gl)return API;

/* ce que les clients écrivent, dans la langue du visiteur : c'est le sable */
const PH={
fr:['une table pour deux ce soir ?','vous êtes ouverts dimanche ?','vous livrez à domicile ?','il vous reste des croissants ?','je peux passer à 18 h ?','c’est combien pour une coupe ?','vous avez une place demain ?','je voudrais un bouquet pour samedi','on peut venir avec le chien ?','vous faites les mariages ?','ma voiture fait un drôle de bruit','vous prenez la carte ?'],
en:['a table for two tonight?','are you open on sunday?','do you deliver?','any croissants left?','can i come by at 6?','how much is a haircut?','anything free tomorrow?','i’d like flowers for saturday','can we bring the dog?','do you do weddings?','my car makes a strange noise','do you take cards?'],
es:['¿una mesa para dos esta noche?','¿abrís el domingo?','¿hacéis envíos?','¿os quedan cruasanes?','¿puedo pasar a las seis?','¿cuánto cuesta un corte?','¿tenéis hueco mañana?','quiero un ramo para el sábado','¿podemos ir con el perro?','¿hacéis bodas?','mi coche hace un ruido raro','¿puedo pagar con tarjeta?'],
de:['ein tisch für zwei heute abend?','haben sie sonntags geöffnet?','liefern sie auch?','gibt es noch croissants?','kann ich um 18 uhr kommen?','was kostet ein haarschnitt?','ist morgen etwas frei?','ich möchte blumen für samstag','darf der hund mit?','machen sie auch hochzeiten?','mein auto macht komische geräusche','kann ich mit karte zahlen?'],
it:['un tavolo per due stasera?','siete aperti la domenica?','consegnate a domicilio?','avete ancora dei cornetti?','posso passare alle sei?','quanto costa un taglio?','c’è posto domani?','vorrei dei fiori per sabato','possiamo portare il cane?','fate anche matrimoni?','la mia auto fa un rumore strano','posso pagare con la carta?'],
pt:['uma mesa para dois hoje à noite?','estão abertos ao domingo?','fazem entregas?','ainda há croissants?','posso passar às seis?','quanto custa um corte?','há vaga amanhã?','queria flores para sábado','podemos levar o cão?','fazem casamentos?','o meu carro faz um barulho estranho','posso pagar com cartão?'],
nl:['een tafel voor twee vanavond?','zijn jullie zondag open?','bezorgen jullie ook?','zijn er nog croissants?','kan ik om zes uur langskomen?','wat kost knippen?','is er morgen plek?','ik wil bloemen voor zaterdag','mag de hond mee?','doen jullie ook bruiloften?','mijn auto maakt een raar geluid','kan ik met pin betalen?']};
PH.ar=[...PH.en,...PH.fr];

const TW=256,TH=64,NT=10,NW=4;
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const F1=`precision highp float;
uniform vec2 R,CT,OXY;uniform float HH,GR,VENT,T,YAW,PITCH,FLIP,SENS,EV,DOUX,FI;uniform vec4 SA;uniform vec3 TR[${NT}];uniform vec4 OD[${NW}],Z[4];
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hs(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float sel;
vec3 obj(vec3 p){p.xz*=rot(-YAW);p.yz*=rot(-PITCH);p.xy*=rot(-FLIP);return p;}
/* deux ampoules bien rondes, un col fin */
float prof(float y){float s=clamp(abs(y)/1.15,0.,1.);return GR*(.055+.627*pow(sin(3.14159*s*.86),.66));}
float verre(vec3 q){return max((length(q.xz)-prof(q.y))*.5,abs(q.y)-1.15);}
float cadre(vec3 q){vec2 c=vec2(length(q.xz)-.68*GR,abs(abs(q.y)-1.2)-.022);return min(max(c.x,c.y),0.)+length(max(c,0.))-.01;}
/* SA : bas et haut du tas du haut, hauteur du tas du bas (de y0 à y1) */
vec2 sable(vec3 q){vec3 s=q;s.y*=SENS;float g=verre(s)+.03,r=length(s.xz);
 float haut=max(max(g,s.y-(SA.x-.1*exp(-r*7.))),.015-s.y);
 float bas=max(max(g,s.y-(SA.z+.14*SA.w*(1.-smoothstep(0.,.6*GR,r)))),SA.y-s.y);
 float fil=SA.x>.03&&SA.w>.5?max(r-FI,abs(s.y-(SA.z+.05)*.5)-(.05-SA.z)*.5):9.;
 float d=min(min(bas,haut),fil);return vec2(d,d==fil?4.:d==haut?3.:2.);}
float carte(vec3 p){vec3 q=obj(p);float c=cadre(q);vec2 s=sable(q);sel=c<s.x?1.:s.y;return min(c,s.x);}
float coque(vec3 p){return abs(verre(obj(p)))-.008;}
vec3 nrm(vec3 p){vec2 e=vec2(.003,0);return normalize(vec3(carte(p+e.xyy)-carte(p-e.xyy),carte(p+e.yxy)-carte(p-e.yxy),carte(p+e.yyx)-carte(p-e.yyx)));}
vec3 nrmv(vec3 p){vec2 e=vec2(.003,0);return normalize(vec3(coque(p+e.xyy)-coque(p-e.xyy),coque(p+e.yxy)-coque(p-e.yxy),coque(p+e.yyx)-coque(p-e.yyx)));}
void main(){vec2 c=gl_FragCoord.xy/R*CT;                 /* place de la case, en px css, y vers le haut */
 vec2 u=(c-OXY)/HH*1.275;float l=0.,m=0.,D=4.;
 if(abs(u.x)<1.25&&abs(u.y)<1.7){vec3 ro=vec3(u,D),rd=vec3(0,0,-1);float t=D-1.8,d;
  for(int i=0;i<64;i++){d=carte(ro+rd*t);if(d<.002||t>D+1.8)break;t+=d;}m=sel;
  float tv=D-1.8;for(int i=0;i<48;i++){float dv=coque(ro+rd*tv);if(dv<.002||tv>D+1.8)break;tv+=dv;}
  vec3 L=normalize(vec3(.8,.4,.35));
  if(t<D+1.8){vec3 p=ro+rd*t,n=nrm(p);float di=max(dot(n,L),0.),am=max(dot(n,vec3(0,0,1)),0.);
   l=m<1.5?.34+.36*di:m>3.5?.8:.36+.5*di+.12*am;}else m=0.;
  if(tv<D+1.8&&tv<t){vec3 p=ro+rd*tv,n=nrmv(p);float fr=pow(1.-abs(dot(n,-rd)),1.7),sp=pow(max(dot(reflect(rd,n),normalize(vec3(-.5,.6,.6))),0.),36.);l+=fr*.8+sp*.5;}}
 /* les mots du mur n'apparaissent qu'au passage d'un souffle, du doigt ou d'une onde */
 float n=br((c+vec2(26.)*T)/210.)*.6+br((c-vec2(18.)*T)/90.)*.4;float f=smoothstep(.62,.9,n)*(.1*VENT+.14*EV);
 for(int i=0;i<${NT};i++){vec3 q=TR[i];if(q.z<1.){float d=length(c-q.xy);f+=exp(-d*d/520.)*(1.-q.z)*.6;}}
 for(int i=0;i<${NW};i++){vec4 o=OD[i];if(o.z>=0.&&o.z<4.){vec2 v=c-o.xy;float a=atan(v.y,v.x),d=length(v);
  float r=(250.+70.*o.w)*(1.-exp(-o.z*2.3));r*=1.+.1*sin(3.*a+o.w*6.)+.05*sin(5.*a-o.z*2.);f+=smoothstep(r,r-4.,d)*smoothstep(r-52.,r,d)*exp(-o.z*1.2)*.75;}}
 /* zones calmes : les lettres s'écartent du titre et des cartes */
 float cal=1.;for(int i=0;i<4;i++){vec4 z=Z[i];vec2 q=max(max(z.xy-c,c-z.zw),0.);cal*=smoothstep(0.,DOUX,length(q));}
 gl_FragColor=vec4(m/4.,cal,clamp(f*cal,0.,1.),clamp(l*cal,0.,1.));}`;
const F2=`precision highp float;
uniform vec2 P,C,TX;uniform float T,N,AL,EN,GL,CO;uniform sampler2D G,S,X;
float h(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
float let(vec2 cel,float li,vec2 loc,float gr){float k=floor(texture2D(X,(mod(vec2(cel.x,li),TX)+.5)/TX).a*255.+.5);
 float v=1.-loc.y;return mix(texture2D(G,vec2((k+loc.x)/N,v*.5)).a,texture2D(G,vec2((k+loc.x)/N,.5+v*.5)).a,gr);}
void main(){vec2 cel=floor(gl_FragCoord.xy/P),loc=fract(gl_FragCoord.xy/P);vec4 s=texture2D(S,(cel+.5)/C);
 float m=floor(texture2D(S,(cel+.25)/C).r*4.+.5),li=C.y-1.-cel.y,gr=smoothstep(.36,.6,s.a),a;
 /* le sable du haut descend : une lettre s'efface, la suivante arrive, jamais les deux ensemble. Le filet tombe */
 if(m>3.5)a=let(cel,li-floor(T*15.),loc,1.);
 else if(m>2.5){float q=CO+h(vec2(cel.x,3.))*.14,e=smoothstep(.84,1.,fract(q))*2.-1.;a=let(cel,li-floor(q)-step(0.,e),loc,gr)*abs(e);}
 /* les mots du verre tournent autour de lui, chaque ligne à son allure */
 else if(m<1.5){float x=gl_FragCoord.x-floor(GL*(.7+.6*h(vec2(li,9.))));a=let(vec2(floor(x/P.x),cel.y),li,vec2(fract(x/P.x),loc.y),gr);}
 else a=let(cel,li,loc,gr);
 float enc=a*(smoothstep(.03,.66,s.a)*EN+smoothstep(.02,.7,s.b)*.5+AL*s.g);
 gl_FragColor=vec4(mix(vec3(.957,.957,.949),vec3(.05,.05,.047),min(enc,1.)),1.);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
const prog=(f,noms)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={};noms.split(',').forEach(n=>u[n]=gl.getUniformLocation(p,n));return{p,u}};
let A,B,tG,tS,tX,fb,d=1,pw=7,ph=14,cols=1,rows=1,W=1,H=1,ps=2;
const tex=f=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));return t};
function monte(){A=prog(F1,'R,CT,OXY,HH,GR,VENT,T,YAW,PITCH,FLIP,SENS,EV,DOUX,FI,SA,TR,OD,Z');B=prog(F2,'P,C,TX,T,N,AL,EN,GL,CO,G,S,X');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 tG=tex(gl.NEAREST);tS=tex(gl.LINEAR);tX=tex(gl.NEAREST);fb=gl.createFramebuffer()}

/* le texte : chaque ligne enchaîne des messages, décalée pour que rien ne s'aligne */
let gly=[],ix={},grille=new Uint8Array(TW*TH),lang='fr',perso='',plus='';
const alea=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(421),net=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
const pose=(r,s)=>{for(let i=0;i<TW;i++)grille[r*TW+i]=ix[s[i]]??ix[' ']},envoie=()=>{gl.bindTexture(gl.TEXTURE_2D,tX);gl.texImage2D(gl.TEXTURE_2D,0,gl.ALPHA,TW,TH,0,gl.ALPHA,gl.UNSIGNED_BYTE,grille)};
function ligne(l){let s='',o=Math.floor(alea()*36);while(s.length<TW+40)s+=l[Math.floor(alea()*l.length)]+'  ';return s.slice(o,o+TW)}
function texte(){const l=PH[lang];gly=[...new Set([' ',...l.join('')+plus+net(perso)])].slice(0,120);ix=Object.fromEntries(gly.map((c,i)=>[c,i]));for(let r=0;r<TH;r++)pose(r,ligne(l));envoie()}
function atlas(){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=pw*gly.length;c.height=ph*2;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
 [400,700].forEach((g,j)=>{x.font=`${g} ${Math.round(ph*.8)}px "JetBrains Mono",ui-monospace,monospace`;gly.forEach((k,i)=>{x.save();x.beginPath();x.rect(i*pw,j*ph,pw,ph);x.clip();x.fillText(k,i*pw+pw/2,ph*(.53+j));x.restore()})});
 gl.bindTexture(gl.TEXTURE_2D,tG);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)}
function taille(){W=innerWidth;H=cv.clientHeight||innerHeight;d=Math.min(2,devicePixelRatio||1);cv.width=W*d|0;cv.height=H*d|0;const f=W<700?8:W>1700?12:10;pw=Math.round(f*.61*d);ph=Math.round(f*1.2*d);cols=Math.ceil(cv.width/pw);rows=Math.ceil(cv.height/ph);
 gl.bindTexture(gl.TEXTURE_2D,tS);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,cols*ps,rows*ps,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tS,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);atlas();if(pret)image(calme?0:performance.now());else{gl.clearColor(.957,.957,.949,1);gl.clear(gl.COLOR_BUFFER_BIT)}}

/* le mouvement */
const etat={ox:0,oy:0,hh:300,gr:1,ve:1,hm:.4,en:.8,al:.02,z:40,yaw:0,pitch:0},cible={...etat};let premier=true,pret=false,zones=[];
let trace=[],ondes=[],eveil=0,derMv=0,sx=-1e4,sy=-1e4,mx=0,my=0,tour=0,sens=1,vis=true,dort=false,der=0,t0=performance.now()-4000;
/* rot : la rotation en demi-tours (place, vitesse, but, départ, secondes d'écoulement ensuite)
   main : l'inclinaison donnée par le doigt. coule : 0, l'ampoule du haut est pleine ; 1, elle est vide. pas : la descente des lettres, plus vite quand le sable coule vite
   glisse : les mots qui tournent autour du verre. vide : depuis quand tout est coulé */
const rot={x:0,v:0,c:0,t:0,x0:0,s:20},mel=(a,b,k)=>a+(b-a)*k,lisse=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},sa=[.4,-1.15,-1,1];
let main=null,coule=.2,duree=20,pas=0,vide=0,glisse=0,elan=0,derI=0;
/* le sable coule, puis le sablier se retourne : le sable du bas glisse vers le col et redevient le sable du haut.
   La rotation est un ressort : le doigt peut la prendre en route, et elle finit son demi-tour dans le même élan */
function sablier(now,dt){const hm=etat.hm,plein=-1.05+hm*.62;
 if(calme){sa[0]=mel(.03,hm,.6);sa[1]=-1.15;sa[2]=mel(-1.05,plein,.4);sa[3]=1;return tour*Math.PI}
 const but=main??rot.c*mel(rot.x0,1,lisse(0,460,now-rot.t)),r=main===null?46:240,a=main===null?12.6:30;
 for(let q=dt;q>0;q-=.008){const p=Math.min(q,.008);rot.v+=((but-rot.x)*r-rot.v*a)*p;rot.x+=rot.v*p}
 if(rot.c&&main===null&&Math.abs(rot.x)>.97){tour+=rot.c;rot.x-=rot.c;rot.c=0;sens=-sens;coule=0;duree=rot.s}
 const k=Math.min(1,Math.abs(rot.x)),h0=mel(0,hm+.02,1-coule),b0=mel(-1.07,plein,Math.sqrt(coule));
 if(k<.06){sa[0]=h0;sa[1]=-1.15;sa[2]=b0;sa[3]=coule<1?1:0;coule=Math.min(1,coule+dt/duree);pas+=dt*Math.min(4,14/duree);
  /* tout est coulé : il se retourne, ou il attend un peu si la page doit le faire */
  if(coule<1)vide=now;else if(main===null&&!rot.c&&now-vide>(duree<12?9000:0))API.retourne()}
 else{const c=lisse(.42,1,k);sa[0]=h0*(1-lisse(.1,.5,k));sa[1]=mel(-1.15,-hm,c);sa[2]=mel(b0,-.02,c);sa[3]=0}
 return(tour+rot.x)*Math.PI}
const bT=new Float32Array(NT*3),bO=new Float32Array(NW*4),bZ=new Float32Array(16);
function image(now){const T=calme?5.2:(now-t0)/1000,dt=Math.min(.1,Math.max(0,now-derI)/1000);derI=now;glisse+=dt*9+elan*dt;elan*=Math.exp(-dt*3.2);cible.yaw=mx*.45;cible.pitch=my*.14;
 for(const k in etat)etat[k]+=(cible[k]-etat[k])*(calme||premier?1:.1);premier=false;eveil+=((now-derMv<900?1:0)-eveil)*.06;
 const Y=v=>H-v;for(let i=0;i<NT;i++){const p=trace[i];bT.set(p?[p.x,Y(p.y),Math.min(1,(now-p.t)/600)]:[-1e4,-1e4,1],i*3)}
 for(let i=0;i<NW;i++){const o=ondes[i];bO.set(o?[o.x,Y(o.y),now>=o.t?(now-o.t)/1000:-1,o.s]:[0,0,-1,0],i*4)}
 for(let i=0;i<4;i++){const z=zones[i];bZ.set(z?[z[0],Y(z[3]),z[2],Y(z[1])]:[-1e5,-1e5,-1e5,-1e5],i*4)}
 const flip=sablier(now,dt),u=A.u,v=B.u;
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,cols*ps,rows*ps);gl.useProgram(A.p);gl.uniform2f(u.R,cols*ps,rows*ps);gl.uniform2f(u.CT,cols*pw/d,rows*ph/d);gl.uniform2f(u.OXY,etat.ox,Y(etat.oy));gl.uniform1f(u.HH,etat.hh);gl.uniform1f(u.GR,etat.gr);gl.uniform1f(u.VENT,etat.ve);gl.uniform1f(u.DOUX,etat.z);
 gl.uniform1f(u.T,T);gl.uniform1f(u.YAW,etat.yaw+T*.15);gl.uniform1f(u.PITCH,etat.pitch+.03);gl.uniform1f(u.FLIP,flip);gl.uniform1f(u.SENS,sens);gl.uniform4fv(u.SA,sa);gl.uniform1f(u.EV,calme?0:eveil);gl.uniform1f(u.FI,duree<12?.042:.028);
 gl.uniform3fv(u.TR,bT);gl.uniform4fv(u.OD,bO);gl.uniform4fv(u.Z,bZ);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(B.p);[tG,tS,tX].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.activeTexture(gl.TEXTURE0);
 gl.uniform1i(v.G,0);gl.uniform1i(v.S,1);gl.uniform1i(v.X,2);gl.uniform2f(v.P,pw,ph);gl.uniform2f(v.C,cols,rows);gl.uniform2f(v.TX,TW,TH);gl.uniform1f(v.T,T);gl.uniform1f(v.N,gly.length);gl.uniform1f(v.AL,etat.al);gl.uniform1f(v.EN,etat.en);gl.uniform1f(v.GL,calme?0:glisse*d);gl.uniform1f(v.CO,pas);gl.drawArrays(gl.TRIANGLES,0,3)}
function boucle(now){requestAnimationFrame(boucle);if(!vis||dort||!pret||now-der<30)return;der=now;image(now)}
const tout=()=>{monte();texte();taille()};tout();addEventListener('resize',taille);
if(document.fonts)Promise.all([400,700].map(g=>document.fonts.load(g+' 12px "JetBrains Mono"'))).then(()=>{atlas();if(calme&&pret)image(0)}).catch(()=>{});
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',tout);
document.addEventListener('visibilitychange',()=>vis=!document.hidden);
if(!calme){requestAnimationFrame(boucle);
 addEventListener('pointermove',e=>{mx=e.clientX/W*2-1;my=1-e.clientY/H*2;const now=performance.now();derMv=now;if(Math.hypot(e.clientX-sx,e.clientY-sy)>8){sx=e.clientX;sy=e.clientY;trace.unshift({x:sx,y:sy,t:now});trace.length=Math.min(trace.length,NT)}},{passive:true})}
API.onde=(x,y)=>{if(calme)return;const now=performance.now(),s=Math.random();ondes.unshift({x,y,t:now,s},{x,y,t:now+300,s:s+.5});ondes.length=Math.min(ondes.length,NW)};
/* un demi-tour : d = 1, le bas part à droite ; s : en combien de secondes le sable coulera ensuite */
API.retourne=(d=1,s=20)=>{if(calme||rot.c)return;main=null;rot.c=d<0?-1:1;rot.t=performance.now();rot.x0=Math.max(0,rot.x*rot.c);rot.s=s};
/* le doigt tient le sablier : k, de combien il l'incline (-1 à 1) ; dx : de combien les mots tournent, en px */
API.tire=(k,dx,v=0)=>{if(calme)return;glisse+=dx;elan=v*1000;if(!rot.c)main=Math.max(-1,Math.min(1,k))*.24};
API.lache=()=>{main=null};
API.cadre=o=>{const{zones:z,...r}=o;Object.assign(cible,r);if(z)zones=z;if(!pret)pret=premier=true;if(calme)requestAnimationFrame(()=>image(0))};
API.langue=(l,p='')=>{lang=PH[l]?l:'en';plus=net(p);texte();atlas();if(calme&&pret)image(0)};
API.dort=b=>{dort=b};
/* le message du visiteur entre dans le sable, ligne après ligne, de bas en haut */
let tE=0;API.ecrit=s=>{s=net(s).slice(0,120);if(!s)return;if([...s].some(c=>!(c in ix))){perso=s;texte();atlas()}clearInterval(tE);let r=TH-1;const lg=(s+'  ').repeat(Math.ceil((TW+60)/(s.length+2)));
 const pas=()=>{for(let n=0;n<4&&r>=0;n++,r--)if(r%2)pose(r,lg.slice(r*7%40));envoie();if(r<0)clearInterval(tE)};if(calme){while(r>=0)pas();image(0)}else tE=setInterval(pas,45)};
return API})();
