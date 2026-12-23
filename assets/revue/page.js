(()=>{
/* Adresse de l'IA (Cloudflare Worker, dossier worker/). Vide : l'agent répond avec bot.js et textes.js. */
const IA=window.SABLIO_AGENT_URL||'',IG='https://ig.me/m/maisonsablio';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],corps=document.body,calme=matchMedia('(prefers-reduced-motion: reduce)').matches,souris=matchMedia('(hover: hover)').matches,
 /* un téléphone, debout ou couché : la même règle que dans la page */
 QT=matchMedia('(max-width:699px),(hover:none) and (orientation:landscape) and (max-device-width:519px),(hover:none) and (orientation:landscape) and (max-device-height:519px)');
const h=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),mod=(a,n)=>(a%n+n)%n,borne=(v,a,b)=>Math.min(b,Math.max(a,v)),mel=(a,b,k)=>a+(b-a)*k,cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const D=window.TEXTES,B=window.BOT,{moment,HEURES}=B;
/* langue : ?lang=, puis le choix gardé, puis celle du navigateur, sinon l'anglais */
let L;{const c=[new URLSearchParams(location.search).get('lang')];try{c.push(localStorage.getItem('ms-lang'))}catch(e){}c.push(...(navigator.languages||[navigator.language]).map(x=>(x||'').slice(0,2).toLowerCase()));L=c.find(x=>x&&Object.hasOwn(D,x))||'en'}
const t=(k,...a)=>D[L][k].replace(/\{(\d)\}/g,(m,i)=>a[i]),sc=k=>D[L].sc[k],dire=d=>new Intl.DateTimeFormat(L,{weekday:'long',hour:'numeric',minute:'2-digit'}).format(d);

/* les maquettes : fichier, nom, métier, scène jouée par l'agent, largeur / hauteur. Commerces imaginaires.
   Les trois dernières ne servent que si le visiteur parle de ce métier. */
const M=[['alto','Alto','bateau','boat',1.6],['derive','Dérive','planche','board',1.6],['houle','Houle','surf','surf',1.6],['garage-atlas','Garage Atlas','garage','voiture'],['greenhouse-cafe','Greenhouse Café','cafe','six'],['casa-teca','Casa Teca','hotel','room'],['brasa','Brasa','pizza','table'],['atelier-ondes','Atelier Ondes','ceram','class'],['hand-flour','Hand & Flour','boul','stock'],['lalla-nour','Lalla Nour','mariage','date'],['levain','Levain','boul','order'],['maison-boucle','Maison Boucle','coiffeur','slot'],['maison-fauve','Maison Fauve','parfum','gift'],['slow-pour','Slow Pour','cafe','chien'],['sel','Sel','resto','table'],['plan-light','Plan & Light','archi','quote'],['pink-hour','Pink Hour','ongles','slot'],['studio-arno','Studio Arno','archi','quote'],['the-counter','The Counter','cafe','table'],['saveurs-fes','Saveurs de Fès','traiteur','mariage'],['sami-cuts','Sami Cuts','barbier','coupe'],['nonna-pizza','Nonna Pizza','pizza','order'],['oree','Orée','jardin','garden',1.6],['pivoine','Pivoine','fleur','bouquet',1.6],
['the-cave','The Cave','fromage','order'],['flowfix','FlowFix','plomb','leak'],['prime-cuts','Prime Cuts','boucher','order']];
const BASE=M.slice(0,-3).map((m,i)=>i);let ordre=[...BASE];

/* sons : une seule famille, douce et courte */
let ac,sortie,br;
function prepare(){sortie=ac.createBiquadFilter();sortie.type='lowpass';sortie.frequency.value=2200;sortie.connect(ac.destination);br=ac.createBuffer(1,ac.sampleRate*.03,ac.sampleRate);const b=br.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*(1-i/b.length)}
function ton(de,a,q,d,v){const x=ac.currentTime+q,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(de,x);o.frequency.exponentialRampToValueAtTime(a,x+d*.5);g.gain.setValueAtTime(.0001,x);g.gain.exponentialRampToValueAtTime(v,x+.004);g.gain.exponentialRampToValueAtTime(.0001,x+d);o.connect(g).connect(sortie);o.start(x);o.stop(x+d+.02)}
function toc(v=1,f=1){const k=f*(.97+Math.random()*.06);ton(230*k,120*k,0,.06,.05*v);const s=ac.createBufferSource(),g=ac.createGain();s.buffer=br;g.gain.value=.012*v;s.connect(g).connect(sortie);s.start()}
const lame=(f,q,v=.022)=>{ton(f,f,q,.3,v);ton(f*4,f*4,q,.05,v*.15)};
const SON={ouvre:()=>{toc(1,.9);lame(392,.06,.014);lame(587,.13,.014)},ferme:()=>toc(.9,.8),glisse:()=>toc(.6,1.15),envoi:()=>toc(.9,1.35),arrivee:()=>lame(523,0),clic:()=>toc(.7),menu:()=>toc(.8,1.1),menuf:()=>toc(.7,.85),reserve:()=>{lame(523,0);lame(784,.09)}};
/* le moteur de son se crée quand la page est au repos : au premier toucher, il ferait sauter l'animation */
const amorce=()=>{if(!ac)try{ac=new AudioContext();prepare()}catch(e){}};
function son(n){if(document.hidden||navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;amorce();try{ac.state==='running'?SON[n]():ac.resume().then(()=>SON[n]())}catch(e){}}

/* ---------- ressorts : tout ce qui bouge peut être repris en cours de route ---------- */
const ressort=(x,r=150,a=23,p=.0006)=>({x,v:0,c:x,r,a,p}),POS=ressort(0,210,28),GAL=ressort(0),CACHE=ressort(0,240,31),PETIT=ressort(0),PLACE=ressort(1),OUVRE=ressort(0,190,20),ENTRE=ressort(0,70,15),PLEIN=ressort(0,150,24.5),ORDI=ressort(0,110,21),
 /* le sablier dans le bloc de l'agent : où il est posé, et sa taille */
 SX=ressort(0,170,26,.04),SY=ressort(0,170,26,.04),SH=ressort(0,170,26,.04),TOUS=[POS,GAL,CACHE,PETIT,PLACE,OUVRE,ENTRE,PLEIN,ORDI,SX,SY,SH];
let anime=0,avant=0;
function lance(){if(calme){TOUS.forEach(s=>{s.x=s.c;s.v=0});place();return}if(!anime){avant=performance.now();anime=requestAnimationFrame(boucle)}}
function boucle(n){let dt=Math.min(.05,(n-avant)/1000),vif=!!geste;avant=n;while(dt>0){const p=Math.min(dt,.008);dt-=p;for(const s of TOUS){if(geste&&(geste.axe==='x'&&s===POS||geste.axe==='y'&&s===geste.R))continue;s.v+=((s.c-s.x)*s.r-s.v*s.a)*p;s.x+=s.v*p}}
 for(const s of TOUS)if(Math.abs(s.c-s.x)>s.p||Math.abs(s.v)>s.p*10)vif=true;else{s.x=s.c;s.v=0}
 place();anime=vif?requestAnimationFrame(boucle):0}

/* ---------- la mise en page : le titre, les maquettes, l'agent. Tout tient sur un écran ---------- */
const POL='500 20px "Host Grotesk"',police=()=>{try{return document.fonts.check(POL,t('h')+t('h2'))}catch(x){return true}};
/* un téléphone : un écran de 390 × 844 dans un cadre de 11. RT : largeur / hauteur */
const RT=412/866,ECRAN=390/866,CADRE=11/866;
let e='accueil',parle=false,quoi='',W=0,H=0,WS=0,HS=0,HL=0,HA=0,G={},tel=false,droit=false,choix=false,grand=false,titre='',tH=0;const DOCK={champ:64,outils:64,rond:60,mot:190};
const page=$('#page'),met=(k,v)=>corps.style.setProperty('--'+k,typeof v==='number'?v.toFixed(1)+'px':v),large=i=>tel?RT:M[i][4]||1.8;
function mesure(){W=innerWidth;H=corps.clientHeight;tel=QT.matches;
 /* quand le clavier du téléphone s'ouvre, seule la conversation suit : les maquettes gardent leur place et leur taille.
    Même largeur et bien moins de hauteur sur un écran tactile : c'est le clavier, pas un téléphone qu'on tourne */
 if(W!==WS||H>HS||!parle&&(souris||H>HS*.75)){WS=W;HS=H}
 HL=tel?HS:H;const haut=tel?60:76,mb=tel?12:borne(H*.027,18,32),ras=HL<520;
 const d0=droit;droit=tel&&W>HS*1.15;if(d0!==droit){corps.classList.toggle('droit',droit);if(droit&&grand)zoom(false);format()}
 /* l'accueil laisse la place d'une question et de sa réponse ; ailleurs, l'agent se range */
 const parole=Math.round(tel?borne(HL*.17,W<350?120:110,122):borne(H*.131,100,118))+72,dA=ras?64:parole,dG=ras||tel&&e!=='panneau'?64:tel?W<350?146:132:124;DOCK.mot=e==='accueil'?parole:dG===64?124:dG;const forme=habit();
 /* le titre ne se remesure que si l'écran, la langue ou la police ont changé */
 const cle=[W,H,L,police()].join();if(cle!==titre){titre=cle;const larg=()=>Math.max(...$$('#h1 span').map(x=>x.offsetWidth)),ft=tel?Math.min(W*.0795,34):borne(Math.min(W*.07,H*.061),30,70),dispo=tel?W-56:W-120;met('ft',ft);const lg=larg();if(lg>dispo)met('ft',ft*dispo/lg);tH=$('#tete').offsetHeight}
 /* accueil : le titre, le bouton, puis les maquettes. Sur téléphone, elles sortent de derrière l'agent */
 const hb=tel?44:48,gb=tel?borne(HL*.021,12,18):borne(H*.021,14,24),bloc=tH+gb+hb,yA=HL-mb-dA,yD=HL-mb-dG,yC=HL-mb-64,libre=yA-haut-bloc;let hf=0,wf=0,a0=libre*.4,a1=0;
 if(tel){const x0=borne(libre*.035,4,22),x1=borne(libre*.08,14,34),vu=libre-x0-x1;if(!ras&&vu>64){a0=x0;a1=x1;wf=borne(vu*.8,W*.4,W*.54);hf=wf/RT}}
 else{const x=ras?0:Math.min(340,W<1000?W*.36:1e4,H*.285,libre-78);if(x>84){hf=x;wf=hf*1.6;a0=(libre-hf)*.17;a1=(libre-hf)*.38}}
 const yT=haut+a0,bT=yT+tH,yv=bT+gb,yF=yv+hb+a1;
 /* galerie : une maquette en grand, les voisines au bord. Ordinateur : une ligne dessous. Téléphone : son nom au-dessus */
 const loin=borne(H*.046,24,54),place=yD-loin-68-haut;let hg,yg,yl;
 if(tel){const z=yD-14-60;hg=Math.max(84,Math.min(z,(W-2*borne(W*.12,30,60))/RT));yg=60+z/2;yl=8}else{hg=Math.max(90,Math.min(place,(W-Math.min(250,W*.16))/1.8));yg=haut+(place-hg)*.42+hg/2;yl=yg+hg/2+20}
 /* la conversation : sur téléphone elle laisse voir le titre ; clavier ouvert, elle prend la place */
 let ha=DOCK[forme]||64;if(parle){ha=tel&&H<560||!tel&&H<520?H-haut-mb-6:tel?e==='galerie'?H*.58:H-bT-mb-40:borne(H*.58,300,560);ha=Math.max(230,Math.min(ha,[...fil.children].reduce((a,x)=>a+x.offsetHeight+10,186)))}HA=ha;
 const chat=H-mb-ha,hp=Math.max(80,chat-haut-6-borne(H*.028,20,34));
 G={haut,hf,wf,yf:yF+hf/2,dx:tel?wf*.8:hf*.52,dy:tel?wf*.16:hf*.055,nf:W<1000?1:2,hg,yg,ecart:tel?16:26,bT,yT,yl,chat,yD,yC};
 met('yt',yT);met('yv',yv);met('yl',yl);met('lg',ligneL());met('mb',mb);met('ha',ha);if(e==='panneau')centre();
 PLACE.c=tel?1:Math.min(1,hp/hg);if(PETIT.x<.02)PLACE.x=PLACE.c;if(PLACE.x!==PLACE.c)lance();
 $('#tete').style.visibility=parle&&e==='accueil'&&chat<bT+4?'hidden':'';
 C.forEach((c,i)=>{const l=large(i)*hg;pose(c,'width',l+'px');pose(c,'height',hg+'px');pose(c,'marginLeft',-l/2+'px')});
 if(tel){met('bz',hg*CADRE);met('ri',hg*54/866);const k=W/390,s=scene.style;s.height=HS+'px';s.setProperty('--ks',k.toFixed(4));s.setProperty('--hs',(HS/k).toFixed(1)+'px')}
 sablier(parole)}
/* le sablier : grand pendant la conversation de l'accueil, petit quand l'agent se range */
let cote=0,vh=-1;function sablier(parole=DOCK.mot){const d=agent.dataset.d,plus=tel?4:14,hm=Math.min(parole+plus,W*(W<350?.44:.5)),hs=d==='mot'?Math.min((e==='accueil'?parole:DOCK.mot)+plus,hm):d==='long'?42:d==='rond'?44:48,x=d==='mot'?hs*.2225+(tel?12:18):d==='rond'?30:32;
 met('col',d==='mot'?x*2-(tel?4:2):d==='long'?0:60);SX.c=x;SY.c=d==='mot'?11:d==='long'?HA-52:8;SH.c=hs;if(!SH.x)for(const s of[SX,SY,SH])s.x=s.c;
 const c=Math.ceil(hm*(tel?1.04:.88));if(c!==cote){cote=c;verre.style.width=c+'px';verre.style.height=Math.ceil(hm)+26+'px';vh=-1}
 if(SX.x!==SX.c||SY.x!==SY.c||SH.x!==SH.c||vh<0)lance()}
/* pendant qu'il se retourne sur un téléphone, il s'écarte du bord : on le voit toujours en entier */
function decale(){if(!tel||!S.E.pe)return 0;const s=Math.abs(Math.sin(S.E.an)),c=Math.abs(Math.cos(S.E.an));return(L==='ar'?-1:1)*Math.max(0,SH.x/2*(1-.34*Math.pow(s,1.6))*(s+c*.445)-9-SX.x)}
function poseSablier(){pose(verre,'transform',`translate(${((L==='ar'?-1:1)*(SX.x-cote/2)).toFixed(1)}px,${(12-SY.x).toFixed(1)}px)`);if(Math.abs(SH.x-vh)>.15){const neuf=vh<0;vh=SH.x;neuf?S.taille():S.dessine()}}
/* sur grand écran, le panneau se pose un peu au-dessus du milieu ; il garde la place de déplier une réponse */
let yPan=0;function centre(){const p=$('#panneau'),y=G.haut+8,seul=corps.dataset.d==='champ',bas=(seul?G.yC:G.yD)-(tel?14:28);if(tel)yPan=0;else if(seul){p.style.maxHeight='none';yPan=Math.max(0,bas-y-p.offsetHeight)*.36;p.style.maxHeight=''}met('yp',y+yPan);met('hp',bas-y-yPan)}
/* la ligne sous la maquette suit sa largeur */
const ligneL=()=>Math.min(W-40,Math.max(720,large(actif())*G.hg));

/* ---------- les maquettes ---------- */
$('#cartes').innerHTML='<div class="c"></div>'.repeat(M.length);const C=$$('.c'),vues={};
/* petite image dans l'éventail, grande dans la galerie ; sur téléphone, la version téléphone */
function charge(i,grande){const d=tel?'t':grande?'l':'s',v=vues[i];if(v===d||v==='l'&&d==='s')return;vues[i]=d;const g=new Image;g.alt='';g.draggable=false;g.src=`img/v/${d}/${M[i][0]}.webp${d==='t'?'?v=2':''}`;
 return g.decode().then(()=>{if(vues[i]!==d)return;const c=C[i];c.append(g);setTimeout(()=>{while(c.firstElementChild!==g)c.firstElementChild.remove()},500)}).catch(()=>setTimeout(()=>{if(vues[i]===d)vues[i]=v},4000))}
/* n'écrit que ce qui change : c'est ce qui garde l'animation fluide sur un petit téléphone */
const pose=(c,k,v)=>{const d=c._d||(c._d={});if(d[k]!==v)c.style[k]=d[k]=v};
const actif=()=>ordre[mod(Math.round(POS.c),ordre.length)];
function place(){if(!G.hg)return;poseSablier();if(tel&&PLEIN.c&&PLEIN.x>.999&&(geste||POS.x!==POS.c))return enGrand();const n=ordre.length,p=POS.x,k=GAL.x,o=OUVRE.x,z=PETIT.x,en=ENTRE.x,zo=tel?borne(PLEIN.x,0,1):0,b=Math.floor(p),l=j=>large(ordre[mod(j,n)])*G.hg,pas=j=>(l(j)+l(j+1))*.475+G.ecart,cam=(p-b)*pas(b),sf=G.hf/G.hg,vus=new Set;
 const nb=k>.01?3:G.nf+1,part=(1-borne(CACHE.x*1.4,0,1))*(tel?1-borne(ORDI.x*2.2,0,1):1);
 for(let j=b-nb;j<=b+nb+1;j++){const m=j-p,a=Math.abs(m),i=ordre[mod(j,n)];if(vus.has(i))continue;
  let x=-cam;for(let q=b;q<j;q++)x+=pas(q);for(let q=j;q<b;q++)x-=pas(q);
  const av=Math.max(0,1-a),bat=tel?Math.sin(Math.PI*borne(m,-1,1)):0,s1=sf*(1-a*(tel?.1:.075)),x1=(m*G.dx*(1+.14*o)+bat*G.wf*.3)*en,y1=G.yf+Math.pow(a,1.5)*G.dy-7*o*av+(1-en)*(tel?H*.36:G.hf*.7),r1=(m*(tel?5:5.500)*(1+.12*o)+bat*4)*en,o1=borne((G.nf+.75-a)*2.5,0,1)*borne(en*5,0,1);
  const pl=mel(1,PLACE.x,z),s2=(1-.1*Math.min(1,a))*pl,x2=x*pl,y2=mel(G.yg,G.haut+6+PLACE.x*G.hg/2,z),o2=borne(2.6-a,0,1);
  const op=mel(o1,o2,borne(k,0,1))*part;if(op<=.004)continue;vus.add(i);
  const c=C[i],g=borne(a,0,1),ray=tel?G.hg*.075:mel(18/sf,28,borne(k,0,1));let s=mel(s1,s2,k)*(1-.04*CACHE.x),X=mel(x1,x2,k),Y=mel(y1,y2,k)+CACHE.x*46;
  /* téléphone : on s'approche, jusqu'à ce que son écran devienne le vôtre */
  if(zo){const S=mel(1,W/(G.hg*ECRAN),zo);if(a<.5){s*=S;Y=mel(G.yg-G.hg*(.5-CADRE),0,zo)+G.hg*(.5-CADRE)*S}else X*=1+.5*zo}
  /* la vraie page porte son propre cadre : l'image dessous n'est plus dessinée */
  pose(c,'visibility',vue&&zo>.002&&a<.5?'hidden':'visible');pose(c,'opacity',op.toFixed(2));pose(c,'zIndex',100-Math.round(a*10));pose(c,'borderRadius',Math.round(ray)+'px');pose(c,'filter',g>.04?`grayscale(${g.toFixed(1)})`:'none');pose(c,'pointerEvents',CACHE.c||k>.5&&a>1.6?'none':'auto');
  pose(c,'transform',`translate(${X.toFixed(2)}px,${(Y-G.hg/2).toFixed(2)}px) rotate(${(r1*(1-k)).toFixed(2)}deg) scale(${s.toFixed(4)})`);
  charge(i,!tel&&(k>.02||GAL.c)&&a<1.6)}
 C.forEach((c,i)=>{if(!vus.has(i))pose(c,'visibility','hidden')});if(tel)enGrand()}

/* glisser, toucher. Au doigt, on peut partir de n'importe où : la carte suit pixel pour pixel, et un petit coup suffit pour la tourner */
let geste=null,mort=0;const zone=$('#cartes'),pasDoigt=()=>tel&&grand?W+10:tel&&ORDI.c?couche(actif()).pas:tel&&GAL.c?RT*G.hg*.95+G.ecart:tel?G.dx+Math.PI*G.wf*.3||W:mel(G.dx*2.4,large(actif())*G.hg+G.ecart,GAL.x);
page.addEventListener('pointerdown',x=>{if(x.button||geste||quel||e==='panneau'||parle&&(e==='accueil'||x.target.closest('.agent'))||vv&&vv.scale>1.02)return;const c=x.target.closest('.c'),doigt=tel||x.pointerType==='touch';if(!c&&!doigt||x.target.closest('.fl,#ferme'))return;
 geste={id:x.pointerId,x:x.clientX,y:x.clientY,x0:x.clientX,tx:x.clientX,ty:x.clientY,tt:performance.now(),p:POS.x,q:0,d:POS.c,i:c?C.indexOf(c):-1,el:x.target,v:0,w:0,axe:'',R:null,doigt};if(c&&!doigt)c.setPointerCapture(x.pointerId)});
/* l'éventail du téléphone avance sur une courbe : on cherche la position où la carte tenue est juste sous le doigt */
const sousDoigt=(p,D)=>{const u=pasDoigt(),c=Math.round(p),f=m=>m*G.dx+Math.sin(Math.PI*m)*G.wf*.3,t=f(c-p)+D,a=Math.abs(t),L=f(.7);let m=0;if(a<L){let x=0,y=.7;for(let i=0;i<14;i++){m=(x+y)/2;if(f(m)<a)x=m;else y=m}}else m=a<u?.7+.3*(a-L)/(u-L):a/u;return c-Math.sign(t)*m};
page.addEventListener('pointermove',x=>{const g=geste;if(!g||x.pointerId!==g.id)return;const X=x.clientX,Y=x.clientY,now=performance.now();
 if(!g.axe){const dx=Math.abs(X-g.x),dy=Math.abs(Y-g.y);if(Math.max(dx,dy)<7)return;if(dx>dy*(g.doigt?.8:1))g.axe='x';else if(tel){g.axe='y';
   /* de bas en haut : on ouvre, puis on agrandit. De haut en bas : l'inverse */
   g.R=grand||e==='galerie'&&Y<g.y&&!ORDI.c?PLEIN:GAL;if(g.R===PLEIN&&!grand){SITES.polices();site(actif())}}else return;
  /* on part de là où est la carte à cet instant, même en mouvement ; le doigt ne perd que ses 7 premiers pixels */
  Object.assign(g,{x:g.x+Math.sign(X-g.x)*7,y:g.y+Math.sign(Y-g.y)*7,p:POS.x,q:g.R?g.R.x:0});if(g.R)g.R.v=0;else POS.v=0}
 const dt=Math.max(1,now-g.tt),u=pasDoigt(),av=X-g.tx;g.v=mel(g.v,av/dt,.4);g.w=mel(g.w,(Y-g.ty)/dt,.4);g.tx=X;g.ty=Y;g.tt=now;
 if(g.axe==='x'){POS.x=tel&&e==='accueil'&&!ORDI.c&&G.dx?sousDoigt(g.p,X-g.x):g.p-(X-g.x)/u;if(g.doigt&&e==='accueil'&&!calme)S.tire(borne((X-g.x)/u,-1,1)*.55)}else g.R.x=borne(g.q-(Y-g.y)/(HS*.6),0,1);lance()});
const lache=x=>{const g=geste;if(!g||x.pointerId!==g.id)return;geste=null;const fige=x.type==='pointercancel'||performance.now()-g.tt>90,v=fige?0:g.v,w=fige?0:g.w;
 if(g.axe==='x'){mort=performance.now();const u=pasDoigt(),dx=g.tx-g.x0,net=Math.abs(dx)/u;POS.v=-v*1000/u;if(!g.doigt)return va(borne(Math.round(POS.x-v*130/u),Math.round(g.d)-2,Math.round(g.d)+2));
  /* un coup sec dans le sens du geste, ou un cinquième de carte : on tourne. Un coup en arrière, ou un doigt revenu à son départ : rien ne change */
  const coup=Math.abs(v)>.2,n=Math.abs(dx)<12||coup&&v*dx<0?0:coup||net>.18?Math.min(tel&&e==='galerie'?1:3,Math.max(1,Math.round(net+Math.abs(v)*180/u))):0;return va(g.d-Math.sign(dx)*n)}
 if(g.axe==='y'){mort=performance.now();const R=g.R;R.v=-w*1000/(HS*.6);if(e==='accueil')w<-.25||R.x>.22?ouvrir(mod(POS.c,ordre.length)):lance();else if(R===PLEIN)zoom(grand?!(w>.3||R.x<.8):w<-.25||R.x>.22);else w>.3||R.x<.8?retour():lance();return}
 if(x.type==='pointercancel'||g.el.closest('.agent'))return;const n=ordre.length,ecart=g.i<0?0:mod(ordre.indexOf(g.i)-POS.c+n/2,n)-n/2;
 if(tel&&e==='galerie'){if(parle)reduit();else if(grand&&g.el.closest('.bo'))demande(sc(M[actif()][3])[0]);else if(g.x0>W*.82||ORDI.c&&g.x0>W*.66||ecart>0)va(POS.c+1);else if(g.x0<W*.18||ORDI.c&&g.x0<W*.34||ecart<0)va(POS.c-1);else if(!grand&&!ORDI.c&&g.i>=0)zoom(true);return}
 if(g.i<0)return;if(e==='accueil')return tel&&ecart?va(POS.c+ecart):ouvrir(ordre.indexOf(g.i));va(POS.c+(ecart||(x.clientX>W/2?1:-1)))};
page.addEventListener('pointerup',lache);page.addEventListener('pointercancel',lache);
addEventListener('click',x=>{if(performance.now()-mort<300){x.stopPropagation();x.preventDefault()}},true);
if(souris){zone.addEventListener('pointerover',x=>{if(e==='accueil'&&x.target.closest('.c')){OUVRE.c=1;lance()}});zone.addEventListener('pointerout',x=>{if(!x.relatedTarget?.closest?.('.c')){OUVRE.c=0;lance()}});
 zone.addEventListener('pointermove',x=>{if(e==='galerie'&&!geste)zone.style.cursor=''},{passive:true})}

/* change de maquette */
function va(p){const d=p-POS.c;if(d)son('glisse');POS.c=p;lance();if(e==='galerie'){legende();if(d)annonce()}else if(d){qr=0;raconte(-Math.sign(d))}else S.lache()}
const metierDe=i=>`${t(M[i][2])}${L==='ar'?'،':','} ${t('concept')}`;
function legende(){const i=actif();met('lg',ligneL());$('#nom').innerHTML=`<b>${h(M[i][1])}</b> <span>${h(metierDe(i))}</span>`;$('#nom').dir=document.documentElement.dir;corps.classList.toggle('clair',SITES.clair(M[i][0]))}
/* l'agent parle au nom du commerce affiché, puis se fait petit. Sur téléphone, il attend à côté des boutons */
let Tm=0,vuGal=false;function annonce(texte){const m=M[actif()];clearTimeout(Tm);if(parle){if(!texte){bulle(t('gal',m[1]));boutique=actif();puces(debut())}return}
 if(tel){forme(grand?'rond':'outils');if(!grand){clearTimeout(Tv);Tv=setTimeout(()=>{if(e==='galerie'&&!grand&&!geste&&!ORDI.c){SITES.polices();site(actif())}},450)}}else{mot(texte||t('gal',m[1]));forme('mot');Tm=setTimeout(()=>{if(e==='galerie'&&!parle)forme('champ')},texte?7000:4200)}
 /* la première fois, la maquette glisse un peu et revient : il y en a une autre à côté */
 if(tel&&!vuGal&&!calme)setTimeout(()=>{if(e==='galerie'&&!geste&&!grand&&POS.x===POS.c){POS.v=2.6;lance()}},1100);vuGal=true}

/* ---------- téléphone : la maquette en plein écran. C'est une vraie page (sites.js), à la taille de l'écran ---------- */
const scene=$('#scene'),piste=$('#piste'),pages={},ecrans={};let vue=false;
const site=i=>{if(!pages[i]){const d=document.createElement('div');d.className='s';d.style.visibility='hidden';d.innerHTML=SITES.page(M[i][0],h(t('concept')));piste.append(d);pages[i]=d;const p=d.querySelector('.ph img');(p?p.decode():Promise.resolve()).catch(()=>{}).then(()=>{d._ok=true;if(PLEIN.x)lance()})}return pages[i]};
const ecran=i=>{if(!ecrans[i]){const g=new Image;g.className='o';g.alt='';g.decoding='async';g.draggable=false;g.style.visibility='hidden';g.src=`img/v/l/${M[i][0]}.webp`;scene.append(g);ecrans[i]=g}return ecrans[i]};
/* le format ordinateur : l'image se couche pour remplir l'écran, on tourne le téléphone pour la regarder. Si la page tourne avec lui, l'image reste droite et prend tout l'écran */
function couche(i){const r=M[i][4]||1.8,haut=60,bas=HS-94,l=droit?Math.min(W-112,(HS-20)*r):Math.min(bas-haut,(W-44)*r);return{l,h:l/r,y:droit?HS/2:(haut+bas)/2,pas:droit?(W+l)/2+8:l/r+16}}
/* pendant qu'on s'approche, la page passe des mesures du cadre à celles de l'écran */
function taille(d,k){if(k===null){if(d._m){d._m=0;for(const v of['--sh','--hs','--me','--co1','--ag'])d.style.removeProperty(v)}return}d._m=1;const s=d.style;s.setProperty('--sh',mel(54,8,k).toFixed(1)+'px');s.setProperty('--hs',mel(844,HS*390/W,k).toFixed(1)+'px');s.setProperty('--ag',(54*k).toFixed(1)+'px');s.setProperty('--me',k<.45?'grid':'none');s.setProperty('--co1',k<.45?'none':'inline')}
/* les pages voisines se préparent une par une, quand rien ne bouge */
let Tv=0;function voisines(v){clearTimeout(Tv);const i=v.find(i=>!pages[i]);if(i!==undefined)Tv=setTimeout(()=>{if(grand&&!geste&&POS.x===POS.c){site(i);enGrand()}},80)}
function enGrand(){const k=borne(PLEIN.x,0,1),o=borne(ORDI.x,0,1),n=ordre.length,p=POS.x,b=Math.round(p),A=new Set,O=new Set,calmeIci=!geste&&POS.x===POS.c;
 if(k<=.002)vue=false;else{const wi=G.hg*ECRAN,s=mel(1,W/wi,k)*wi/W,fait=k>.999,ks=W/390;
  /* la vraie page remplace l'image dès le départ : elles sont identiques. Elle prend ensuite, peu à peu, les mesures de l'écran */
  pose(piste,'transform',fait?'none':`translate(${((W-W*s)/2).toFixed(2)}px,${mel(G.yg-G.hg*(.5-CADRE),0,k).toFixed(2)}px) scale(${s.toFixed(4)})`);pose(piste,'height',fait?'100%':mel(844*ks,HS,k).toFixed(1)+'px');pose(piste,'borderRadius',fait?'0':(54*ks*(1-k*k*k)).toFixed(0)+'px');piste.style.setProperty('--pi',fait?0:borne(1-k*2.2,0,1).toFixed(2));
  for(const j of fait?[b,b-1,b+1]:[b]){const i=ordre[mod(j,n)],m=j-p;if(j!==b&&!pages[i]&&calmeIci||A.has(i))continue;A.add(i);const d=site(i);if(j===b&&(d._ok||fait&&!calmeIci))vue=true;taille(d,fait?null:k);pose(d,'display','block');pose(d,'transform',`translateX(${(m*(W+10)).toFixed(1)}px)`)}
  pose(piste,'opacity',vue?'1':'0');if(fait&&calmeIci)voisines([0,1,-1,2,-2].map(d=>ordre[mod(b+d,n)]))}
 if(o>.005)for(const j of[b,b-1,b+1]){const i=ordre[mod(j,n)],m=j-p,seul=j===b;if(O.has(i))continue;O.add(i);const g=ecran(i),q=couche(i);pose(g,'display','block');pose(g,'width',q.l.toFixed(1)+'px');pose(g,'height',q.h.toFixed(1)+'px');pose(g,'opacity',(seul?borne(o*3,0,1):borne(o*4-3,0,1)).toFixed(2));
   pose(g,'transform',`translate(${(W/2-q.l/2+m*q.pas).toFixed(1)}px,${(q.y-q.h/2).toFixed(1)}px) rotate(${(droit?0:90*o).toFixed(2)}deg) scale(${(droit?1:mel(Math.min(1,(W-24)/q.l),1,o)).toFixed(4)})`)}
 /* au repos, on range les plus loin : le téléphone ne garde que cinq pages */
 if(calmeIci&&(k>.999||o>.999)){const v=[0,1,-1,2,-2].map(d=>ordre[mod(b+d,n)]);for(const l of[pages,ecrans])for(const i in l)pose(l[i],'display',v.includes(+i)?'block':'none')}
 pose(scene,'visibility',k>.002||o>.005?'visible':'hidden');pose(piste,'visibility',k>.002?'visible':'hidden');
 for(const i in pages)pose(pages[i],'visibility',A.has(+i)?'visible':'hidden');for(const i in ecrans)pose(ecrans[i],'visibility',O.has(+i)?'visible':'hidden')}
/* seulement dans la galerie : l'accueil garde son titre, même téléphone couché */
function format(o=choix){choix=o;const v=(o||droit)&&e==='galerie';ORDI.c=v?1:0;corps.classList.toggle('ordi',v);$('#fTel').setAttribute('aria-pressed',!v);$('#fOrdi').setAttribute('aria-pressed',v);if(droit&&v)ORDI.x=1;lance()}
/* toucher le téléphone l'agrandit ; la croix, ou un doigt vers le bas, le repose */
function zoom(x){if(x&&(!tel||ORDI.c||e!=='galerie'))return;if(grand!==x){grand=x;son(x?'ouvre':'ferme');corps.classList.toggle('plein',x);if(x){SITES.polices();site(actif())}if(!parle)forme(x?'rond':'outils')}PLEIN.c=x?1:0;lance()}
$('#fTel').onclick=()=>{if(choix){son('glisse');format(false)}};$('#fOrdi').onclick=()=>{if(!choix){son('glisse');format(true)}};$('#ferme').onclick=()=>grand&&!parle?zoom(false):retour();

/* ---------- les états ---------- */
/* une seule entrée d'historique : le bouton retour du téléphone ferme ce qui est ouvert, sans quitter le site */
/* tant qu'un retour est en route, on n'ajoute rien : on remet l'entrée quand il est arrivé, si quelque chose s'est rouvert entre-temps */
let pile=false,enRoute=false;const pousse=()=>history.pushState({s:1},''),empile=()=>{if(!pile){pile=true;enRoute||pousse()}},retour=()=>{if(pile){pile=false;if(!enRoute){enRoute=true;history.back()}}accueil()};
addEventListener('popstate',()=>{if(enRoute){enRoute=false;if(pile)pousse();return}if(grand&&!parle){zoom(false);pousse();return}pile=false;if(e!=='accueil'||parle)accueil()});
const montre=(x,b)=>{x.classList.toggle('cache',!b);x.inert=!b};
function etat(n){e=n;corps.dataset.e=n;if(n!=='accueil')corps.classList.remove('entre');clearTimeout(Tr);if(n!=='galerie')grand=false;corps.classList.toggle('plein',grand);OUVRE.c=0;GAL.c=n==='galerie'?1:0;PLEIN.c=grand?1:0;CACHE.c=n==='panneau'?1:0;PETIT.c=parle&&n==='galerie'&&!tel?1:0;format(n==='galerie'&&choix);
 montre($('#voir'),!parle&&n==='accueil');montre($('#legende'),n==='galerie'&&!parle);montre($('#panneau'),n==='panneau'&&!parle);$('#hero').inert=n==='panneau';
 if(n!=='galerie'||parle)clearTimeout(Tm);forme(parle?'long':n==='panneau'?'champ':tel&&n==='galerie'?grand?'rond':'outils':'mot');mesure();lance()}
/* la forme de l'agent : mot (la conversation), champ (une ligne), outils (téléphone, sous la maquette), rond (sur la page en grand), long (on lui parle) */
let voulu='mot';const habit=()=>{const d=HL<520&&voulu!=='long'?tel&&e==='galerie'?'rond':'champ':voulu;if(agent.dataset.d!==d)agent.dataset.d=corps.dataset.d=d;return d};
function forme(d){voulu=d;d=habit();if(!parle&&G.hg){HA=DOCK[d]||64;met('ha',HA);sablier()}}
function accueil(){if(e!=='accueil')son('ferme');parle=false;jeu=false;const v=actif();if(ordre.length!==BASE.length)ordre=[...BASE];POS.c=mod(v<BASE.length?BASE.indexOf(v):0,ordre.length);POS.x=POS.c;POS.v=0;etat('accueil');bonjour();repart(2600)}
function ouvrir(p,texte){empile();parle=false;son('ouvre');if(p!==undefined&&p>=0){const n=ordre.length,d=mod(p-POS.c+n/2,n)-n/2;if(Math.abs(d)>3)POS.x+=d;POS.c+=d}etat('galerie');legende();annonce(texte);if(!tel)[-1,1].forEach(d=>charge(ordre[mod(POS.c+d,ordre.length)],true))}
/* un métier : on va droit à la bonne maquette */
function metier(k,texte){const i=M.findIndex(m=>m[2]===k);ordre=[...BASE];if(i>=BASE.length)ordre.unshift(i);POS.c=POS.x=ordre.indexOf(i);POS.v=0;ouvrir(undefined,texte)}
$('#voir').onclick=()=>ouvrir(mod(POS.c,ordre.length));$('#av').onclick=()=>va(POS.c-1);$('#ap').onclick=()=>va(POS.c+1);$('#quitte').onclick=()=>retour();
$('.logo').onclick=x=>{if(x.ctrlKey||x.metaKey||x.shiftKey)return;x.preventDefault();retour()};
/* ordinateur : la molette ouvre les maquettes, puis passe de l'une à l'autre */
let roue=0,rT=0,rP=0;addEventListener('wheel',x=>{if(tel||parle||quel||e==='panneau'||x.ctrlKey||x.target.closest('.agent'))return;const n=performance.now();if(n-rT>220)roue=0;rT=n;if(n<rP)return;roue+=(Math.abs(x.deltaX)>Math.abs(x.deltaY)?x.deltaX:x.deltaY)*(x.deltaMode?32:1);if(Math.abs(roue)<60)return;const d=Math.sign(roue);roue=0;rP=n+190;if(e==='galerie')va(POS.c+d);else if(d>0){rP=n+700;ouvrir(mod(POS.c,ordre.length))}},{passive:true});

/* ---------- l'agent ---------- */
const agent=$('#agent'),fil=$('#fil'),champ=$('#champ'),conv=$('#mot'),verre=$('#verre'),CLE='ms-fil2';let tour=0,jeu=false,dernier='',echanges=[];
/* sans WebGL, le logo remplace le sablier : rien d'autre ne change */
const S=window.SABLIER?.monte(verre,{haut:()=>SH.x,x:()=>cote/2+decale(),pied:12,duree:5.2})||(verre.classList.add('plat'),{E:{},taille(){this.dessine()},dessine(){/* sans WebGL : le logo, à la même place et à la même taille */const h=SH.x*.62;verre.style.backgroundSize='auto '+h.toFixed(1)+'px';verre.style.backgroundPosition='50% calc(100% - '+(12+SH.x*.19).toFixed(1)+'px)'},retourne(){},tire(){},lache(){},dort(){},coule(){}});
if(calme&&S.E.pe){S.E.v=.6;S.E.t=2;S.dort(true)}
const mots=(s,p=22)=>s.replace(/Maison Sablio/g,'Maison\u00a0Sablio').split(' ').map((m,i)=>`<i style="animation-delay:${i*p}ms">${h(m)} </i>`).join('');
const bas=()=>{if(parle)mesure();fil.scrollTop=1e6};

/* la petite conversation : à droite la question d'un client, à gauche la réponse de l'agent. On sait qui parle au premier regard */
let Ts=[];const plus=(f,ms)=>Ts.push(setTimeout(f,ms)),arrete=()=>{Ts.forEach(clearTimeout);Ts=[];conv.classList.remove('part')};
function pair(q,r,exemple){$('#motq').textContent=q;$('#motp').textContent=r;conv.classList.toggle('seul',!q);conv.classList.toggle('nomme',!!exemple);
 /* une réponse longue passe en un peu plus petit */
 conv.classList.remove('serre');const x=$('#motq').parentNode,y=$('#motr'),trop=()=>(q?x.offsetHeight+6+(conv.classList.contains('nomme')?19:0):0)+y.offsetHeight>conv.clientHeight+1;conv.classList.remove('coupe');if(trop())conv.classList.add('serre');if(trop())conv.classList.remove('nomme');
 /* un très long message du visiteur, rappelé sur l'accueil : on en montre le début */
 if(trop()){conv.classList.add('coupe');const li=parseFloat(getComputedStyle(y).lineHeight);conv.style.setProperty('--nl',Math.max(1,Math.floor((conv.clientHeight+1-16-(q?x.offsetHeight+6:0))/li)))}}
/* ce qui était écrit s'efface, puis la suite arrive */
function suite(f){arrete();if(calme||!conv.dataset.s||conv.dataset.s==='vide')return f();conv.classList.add('part');plus(()=>{conv.classList.remove('part');f()},220)}
function mot(s){if(s===dernier&&conv.dataset.s==='dit')return;dernier=s;suite(()=>{conv.dataset.s='vide';pair('',s);conv.offsetWidth;conv.dataset.s='dit'})}
const bonjour=()=>{const v=[...fil.querySelectorAll('.vous')].pop(),r=[...fil.querySelectorAll('.dit:not(.pense) p')].pop();if(!v||!r)return mot(t('hello'));arrete();dernier='';pair(v.textContent,r.textContent.trim());conv.dataset.s='dit'};
/* une question arrive : le sablier se retourne, le sable coule pendant que l'agent prépare, la réponse s'ouvre */
function echange(q,r,d,s){dernier='';suite(()=>{conv.dataset.s='vide';pair(q,r,true);if(calme){conv.dataset.s='dit';return}conv.offsetWidth;conv.dataset.s='question';tourne(d,s);plus(()=>conv.dataset.s='pense',780);plus(()=>conv.dataset.s='dit',1900)})}

function garde(){try{sessionStorage.setItem(CLE,JSON.stringify([...fil.children].filter(x=>!x.matches('.pense')).slice(-40).map(x=>x.matches('.vous')?[1,x.textContent]:[0,x.querySelector('p').textContent.trim(),x.querySelector('small')?.textContent||''])))}catch(x){}}
function vous(q){const u=document.createElement('div');u.className='vous';u.dir='auto';u.textContent=q;fil.append(u);bas()}
function bulle(s,note,direct){const d=document.createElement('div');d.className='dit';d.innerHTML=`<p dir="auto">${s?direct?h(s):mots(s):''}</p>${note?`<small>${h(note)}</small>`:''}`;fil.append(d);while(fil.children.length>40)fil.firstElementChild.remove();bas();return d}
/* propositions : [texte, action ou lien, principale] */
function puces(l){$('#chips').innerHTML='';l.filter(Boolean).slice(0,4).forEach(([x,f,fort],i)=>{const b=document.createElement(typeof f==='string'?'a':'button');b.textContent=x;b.style.setProperty('--n',i);if(fort)b.className='fort';if(typeof f==='string'){b.href=f;b.target='_blank';b.rel='noopener'}else b.onclick=f;$('#chips').append(b)});$('#chips').scrollLeft=0}
const dis=q=>[q,()=>demande(q)],PSC=k=>dis(sc(k)[0]),PIG=f=>[t('cInsta'),IG,f],PVOIR=f=>[t('voir'),()=>ouvrir(mod(POS.c,ordre.length),t('g0')),f],PCOTE=(f,vous)=>[t('cPlan'),()=>panneau('cote',vous),f],PPRIX=()=>dis(t('qsite'));
const debut=()=>e==='galerie'?[PSC(M[actif()][3]),PPRIX(),PIG()]:[PSC('table'),PSC('livr'),PPRIX(),PVOIR()];
/* scènes dont la réponse se termine par une question fermée : on propose « oui » */
const OUINON='table ouvert coupe demain chien board class date room six slot'.split(' ');
let nsc=0;const suivante=k=>{const l=['livr','ouvert','demain','stock','chien','table'].filter(x=>x!==k);return PSC(l[nsc++%l.length])};
let boutique=-1;function discute(){if(parle)return;empile();parle=true;menuOuvre(null);const b=e==='galerie'?actif():-1;if(b>=0&&(b!==boutique||!fil.children.length))bulle(t('gal',M[b][1]));else if(!fil.children.length)bulle(t('hello'));boutique=b;etat(e);puces(debut());requestAnimationFrame(bas);setTimeout(bas,560)}
function reduit(){if(e==='accueil')return retour();parle=false;etat(e);if(e==='galerie')annonce();else mot(t('mPlan'))}
$('#reduire').onclick=()=>{son('clic');champ.blur();reduit()};conv.onclick=()=>{son('clic');const v=fil.querySelector('.vous');discute();if(!v&&souris)champ.focus()};champ.addEventListener('focus',discute);

/* la réponse écrite : le texte, les propositions, puis ce que la page doit faire */
function reponse(q){const m=e==='galerie'?M[actif()]:null,r=B.repond(q,{lang:L,jeu,shop:m&&[m[2],m[3]]});jeu=!!r.ex;
 if(r.sc){const vu=[...fil.querySelectorAll('small')].some(x=>x.textContent===t('ex1'));return{s:sc(r.sc)[1],note:t(vu?'ex2':'ex1'),p:[OUINON.includes(r.sc)&&dis(t('oui')),suivante(r.sc),PCOTE()]}}
 if(r.act==='reserve')return reserve(r.j,r.k);
 if(r.act==='plan')return{s:t('cal'),f:()=>panneau('cote'),p:[PCOTE(1),PIG()]};
 if(r.act==='galerie')return{s:t('g0'),f:()=>ouvrir(mod(POS.c,ordre.length),t('g0')),p:[PVOIR(1)]};
 if(r.act==='montre'){const x=M.find(y=>y[2]===r.met),s=t('trade',x[1],t(r.met));return{s,f:()=>metier(r.met,s),p:[]}}
 if(r.t==='suite')return{s:t('suite'),p:[PCOTE(1,true),PVOIR(),PPRIX()]};
 const p={price:[PIG(1),dis(t('f_time')),PVOIR()],hi:[PSC('table'),PPRIX(),PVOIR()],thanks:[PVOIR(),PIG()],bye:[PIG()],blague:[PCOTE(1),PVOIR()],bravo:[PVOIR(1),PIG()],cava:[PVOIR(),PSC('table')],role:[PCOTE(1),PSC('table'),PPRIX()],mock:[PIG(1),PVOIR()],ig:[PSC('livr'),PIG()],unknown:[PIG(1),PPRIX()],unknown2:[PPRIX(),PVOIR(),PCOTE()],unknown3:[PVOIR(),PPRIX()],flou:[PSC('table'),PPRIX()],flou2:[PSC('table'),PPRIX()],client:[suivante(),PCOTE()],shopNo:[m&&PSC(m[3]),PIG()]}[r.t];
 return{s:t(r.t),p:p||[PIG(1),PPRIX(),PVOIR()]}}
/* phrase libre du visiteur : l'IA si elle est branchée, sinon les réponses écrites */
const attends=ms=>new Promise(f=>setTimeout(f,calme?0:ms));
async function demande(brut){const q=brut.trim();if(!q)return;const n=++tour,t0=Date.now();fil.querySelectorAll('.pense').forEach(x=>x.remove());discute();son('envoi');vous(q);puces([]);tourne();
 const d=bulle('');d.classList.add('pense');d.firstElementChild.innerHTML='<span class="pts"><u></u><u></u><u></u></span>';bas();
 let vraie='';if(IA&&!B.creneau(B.norme(q)))try{const m=e==='galerie'?M[actif()]:null,k=new AbortController,mi=setTimeout(()=>k.abort(),14000),x=await fetch(IA,{method:'POST',headers:{'Content-Type':'application/json'},signal:k.signal,body:JSON.stringify({question:q,lang:L,history:echanges.slice(-6),shop:m?{name:m[1],trade:D.en[m[2]]}:null})});clearTimeout(mi);if(x.ok)vraie=(await x.json()).answer||''}catch(x){}
 await attends(700+Math.min(500,q.length*8)-(Date.now()-t0));if(n!==tour)return;
 const r=vraie?{s:vraie,p:debut()}:reponse(q);echanges.push({role:'user',content:q},{role:'assistant',content:r.s});son('arrivee');d.remove();bulle(r.s,r.note);puces(r.p);garde();
 if(r.f){await attends(1500);if(n===tour&&parle)r.f()}}
$('#saisie').onsubmit=x=>{x.preventDefault();const q=champ.value.trim();champ.value='';if(!q)return champ.focus();if(tel)champ.blur();demande(q)};

/* ---------- l'accueil montre le travail de l'agent : un client demande, le sablier se retourne, l'agent répond avant le dernier grain ---------- */
/* le logo tourne avec le sablier : c'est le même. d : le sens, celui du doigt */
let Tr=0,qr=0,tours=0;function tourne(d=1,s=5.2){S.retourne(d,s);if(!calme){tours+=d;corps.style.setProperty('--tour',tours)}}
/* la première question est celle de la maquette de devant. La démonstration s'arrête dès que le visiteur a parlé, ou après dix questions */
const demo=()=>e==='accueil'&&!parle&&!fil.querySelector('.vous');
function raconte(d=1){clearTimeout(Tr);if(e!=='accueil'||parle)return;if(!demo())return tourne(d);
 if(document.hidden||quel||geste){Tr=setTimeout(raconte,900);return}if(qr>9)return bonjour();
 const suivant=()=>[M[actif()][3],'sable','ouvert','passer','hello','carte'][qr%6];let k=suivant();qr++;if(k==='coupe')k='slot';
 /* après la première question, l'agent explique le sablier ; plus tard, il redit bonjour */
 if(k==='sable'||k==='hello'){dernier='';mot(t(k));Tr=setTimeout(raconte,5600);return}
 /* le sable coule jusqu'à la question suivante, même pendant que l'agent parle de lui */
 echange(...sc(k),d,/^(sable|hello)$/.test(suivant())?11.8:6.3);Tr=setTimeout(raconte,7400)}
/* relance la démonstration après un temps de lecture */
function repart(ms){clearTimeout(Tr);if(!demo())return;qr=0;if(calme)return echange(...sc(M[actif()][3]==='coupe'?'slot':M[actif()][3]));Tr=setTimeout(raconte,ms)}
/* toucher le sablier : la question suivante sur l'accueil, la conversation ailleurs */
$('#glob').onclick=()=>{son('clic');if(parle)return tourne();if(e==='accueil'&&agent.dataset.d==='mot'){if(!demo()||calme)return discute();if(qr>9)qr=0;return raconte()}discute()};

/* ---------- le panneau ---------- */
const CROIX='<svg class="tr" aria-hidden="true" viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg>',ACTION=()=>`<a class="pilule" href="${IG}" target="_blank" rel="noopener"><span>${h(t('mienne'))}</span><i><svg class="tr" aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg></i></a>`;
let P=[];const apres=(f,x)=>P.push(setTimeout(f,calme?0:x)),depart=()=>({'0-1':'Sofia','0-3':'Marco','1-0':'Lina','1-2':'Noah','2-1':'Adam','2-4':'Sofia','3-0':'Karim','3-2':'Lina','4-1':'Marco','4-3':'Zoé'});let plein=depart();
function panneau(n,prendre){empile();P.forEach(clearTimeout);P=[];parle=false;quoi=n;son('ouvre');const p=$('#panneau');p.scrollTop=0;p.classList.toggle('etroit',n!=='cote');p.setAttribute('aria-label',t({cote:'mPlan',faq:'mFaq',about:'mAbout'}[n]));
 if(n==='cote'){const j=new Intl.DateTimeFormat(L,{weekday:'short'}),hr=new Intl.DateTimeFormat(L,{hour:'numeric'});
  p.innerHTML=`<h2>${h(t('mPlan'))}</h2><div class="deux"><div><h3>${h(t('v1'))}</h3><p class="note">${h(t('v1n'))}</p><div class="sem"><span></span>${[0,1,2,3,4].map(i=>`<span>${h(j.format(moment(i,0)))}</span>`).join('')}${HEURES.map((x,a)=>`<span>${h(hr.format(moment(0,a)).replace(' Uhr',' h'))}</span>`+[0,1,2,3,4].map(i=>`<button data-c="${i}-${a}"></button>`).join('')).join('')}</div></div><div><h3>${h(t('v2'))}</h3>${t('rows').split(';').map(x=>{const[a,b,c]=x.split('|');return`<div class="lig"><b>${h(a)}</b><span>${h(b)}</span><em>${h(c)}</em></div>`}).join('')}<h3 style="margin-top:26px">${h(t('v3'))}</h3><p class="soir">${h(t('sum'))}</p><p class="note" style="margin-top:12px">${h(t('ex'))}</p></div></div>`;
  $$('.sem button').forEach(b=>{habille(b);b.onclick=()=>{if(b.classList.contains('plein')||b.classList.contains('neuf'))return;const[i,a]=b.dataset.c.split('-').map(Number);prends(i,a);dernier='';mot(t('booked',dire(moment(i,a))));forme('mot');mesure()}});
  if(prendre){const c=libres().find(([,a])=>a>=2)||libres()[0];if(c)apres(()=>prends(...c),900)}}
 else if(n==='faq'){p.innerHTML=`<h2>${h(t('mFaq'))}</h2>`+['price','time','own','err','seo','data','not'].map(k=>`<section class="q"><button aria-expanded="false">${h(t('f_'+k))}<svg class="tr" aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8h10"/><path d="M8 3v10"/></svg></button><div><p>${h(t(k))}</p></div></section>`).join('');
  const b=$$('.q button');b.forEach(x=>x.onclick=()=>{const o=x.getAttribute('aria-expanded')==='true';b.forEach(y=>y.setAttribute('aria-expanded',false));x.setAttribute('aria-expanded',!o);son(o?'menuf':'menu')})}
 else p.innerHTML=`<h2>${h(t('mAbout'))}</h2><p class="grand">${h(t('about'))}</p><p class="grand">${h(t('about2'))}</p><p class="liens"><a href="https://www.instagram.com/maisonsablio/" target="_blank" rel="noopener">Instagram</a><a href="mentions-legales.html">${h(t('mLegal'))}</a><a href="confidentialite.html">${h(t('mPriv'))}</a></p>`;
 p.insertAdjacentHTML('afterbegin',`<button class="fl fermer" aria-label="${h(t('fermer'))}">${CROIX}</button>`);$('.fermer').onclick=()=>retour();
 p.insertAdjacentHTML('beforeend',`<div class="agir"><span class="note">${h(t('p'))}</span>${ACTION()}</div>`);
 etat('panneau');p.focus({preventScroll:true})}
const libres=()=>Array.from({length:25},(x,n)=>[n%5,Math.floor(n/5)]).filter(([x,y])=>!plein[x+'-'+y]);
function habille(b){const p=plein[b.dataset.c],d=moment(...b.dataset.c.split('-').map(Number));b.className=p===1?'neuf':p?'plein':'';b.textContent=p===1?t('moi'):p||'';b.setAttribute('aria-label',p?dire(d)+', '+(p===1?t('moi'):p):dire(d));b.setAttribute('aria-disabled',!!p)}
function prends(i,a){plein[i+'-'+a]=1;const b=$(`.sem [data-c="${i}-${a}"]`);if(b)habille(b);son('reserve');tourne()}
/* « jeudi à 16 h » : réserve dans l'agenda d'exemple ; si c'est pris, propose le créneau libre le plus proche */
function reserve(i,a){const l=libres();if(!l.length)plein=depart();if(a<0)a=(libres().find(p=>p[0]===i)||[i,0])[1];const va=(x,y)=>()=>{panneau('cote');apres(()=>prends(x,y),700)},ok=(x,y)=>({s:t('booked',dire(moment(x,y))),note:t('ex2'),f:va(x,y),p:[PCOTE(1)]});
 if(!plein[i+'-'+a])return ok(i,a);const p=libres().sort((x,y)=>(x[0]!==i)-(y[0]!==i)||Math.abs(x[0]-i)-Math.abs(y[0]-i)||Math.abs(x[1]-a)-Math.abs(y[1]-a))[0],q=cap(dire(moment(...p)));
 return{s:t('taken',cap(dire(moment(i,a))),q),note:t('ex2'),p:[[q,()=>{const n=++tour,r=ok(...p);son('envoi');vous(q);puces([]);tourne();bulle(r.s,r.note);garde();attends(1300).then(()=>{if(n===tour&&parle)r.f()})},1],PIG()]}}

/* ---------- le menu ---------- */
const menu=$('#menu'),mb=$('#mb'),lb=$('#lb');let quel=null;
function menuOuvre(b){if(!b&&!quel)return;if(b){const lg=b===lb,it=lg?Object.keys(D).map(k=>[`<span lang="${k}">${h(D[k]._nom)}</span>${k===L?'<span>✓</span>':''}`,()=>langue(k)]):[['mProj',()=>ouvrir(mod(POS.c,ordre.length))],['mPlan',()=>panneau('cote')],['mFaq',()=>panneau('faq')],['mAbout',()=>panneau('about')]].map(([k,f])=>[h(t(k)),f]);
  menu.innerHTML=`<ul>${it.map((x,i)=>`<li style="--n:${i}"><button>${x[0]}</button></li>`).join('')}</ul>${lg?'':ACTION()}`;menu.classList.toggle('lg',lg);menu.querySelectorAll('button').forEach((x,i)=>x.onclick=()=>{son('clic');menuOuvre(null);it[i][1]()})}
 menu.classList.toggle('ok',!!b);$('#voile').hidden=!b;quel=b;mb.setAttribute('aria-expanded',b===mb);lb.setAttribute('aria-expanded',b===lb);son(b?'menu':'menuf')}
mb.onclick=()=>menuOuvre(quel===mb?null:mb);lb.onclick=()=>menuOuvre(quel===lb?null:lb);/* toucher à côté : la conversation se replie, le panneau se ferme */
document.addEventListener('pointerdown',x=>{if(quel||x.button||x.target.closest('.panneau,.agent,.barre,.menu,#voile,#ferme'))return;if(!parle)e==='panneau'&&retour();else if(e!=='galerie'){son('clic');champ.blur();reduit()}});$('#voile').onclick=()=>menuOuvre(null);
addEventListener('keydown',x=>{if(x.key==='Escape'){if(quel){const b=quel;menuOuvre(null);b.focus()}else if(parle)reduit();else if(grand)zoom(false);else if(e!=='accueil')retour()}else if(e==='galerie'&&!parle&&document.activeElement!==champ&&/^Arrow(Left|Right)$/.test(x.key))va(POS.c+(x.key==='ArrowRight'?1:-1))});


/* ---------- textes de la page ---------- */
function textes(){const d=document.documentElement;d.lang=L;d.dir=L==='ar'?'rtl':'ltr';$('meta[name=description]').content=t('desc');let n=0;const l=s=>s.split(' ').map(m=>`<i style="--n:${n++}">${h(m)} </i>`).join('').replace(/ <\/i>$/,'</i>');$('#h1').innerHTML=`<span>${l(t('h'))}</span> <span>${l(t('h2'))}</span>`;
 $$('[data-t]').forEach(x=>x.textContent=t(x.dataset.t));$$('[data-l]').forEach(x=>x.setAttribute('aria-label',t(x.dataset.l)));champ.setAttribute('aria-label',t('ph'));champ.placeholder=t('ph');$('#lb span').textContent=L;lb.setAttribute('aria-label',t('mLang')+', '+D[L]._nom);Object.values(pages).forEach(d=>d.querySelector('small').textContent=t('concept'))}
function langue(k){L=k;try{localStorage.setItem('ms-lang',k)}catch(x){}const u=new URL(location);u.searchParams.delete('lang');history.replaceState(history.state,'',u);textes();dernier='';jeu=false;if(e==='panneau')return panneau(quoi);if(parle){etat(e);puces(debut());return}etat(e);if(e==='galerie'){legende();annonce()}else{bonjour();repart(2600)}}

/* clavier du téléphone : la page suit la hauteur vraiment visible */
const vv=window.visualViewport;function fenetre(){if(vv&&vv.scale>1.02)return;document.documentElement.style.setProperty('--hv',(vv?vv.height:innerHeight)+'px');corps.style.top=(vv?vv.offsetTop:0)+'px';const t0=tel;mesure();
 /* l'écran passe du téléphone à l'ordinateur, ou l'inverse (téléphone tourné) : la même maquette, tout de suite */
 if(t0!==tel){etat(e);for(const s of[GAL,PLEIN,ORDI,PETIT]){s.x=s.c;s.v=0}if(e==='galerie'&&!parle){legende();annonce()}}lance();if(parle)bas()}
addEventListener('resize',fenetre);vv?.addEventListener('resize',fenetre);vv?.addEventListener('scroll',()=>{if(vv.scale<=1.02)corps.style.top=vv.offsetTop+'px'});

try{JSON.parse(sessionStorage.getItem(CLE)||'[]').forEach(([m,x,n])=>{m?vous(x):bulle(x,n,true);echanges.push({role:m?'user':'assistant',content:x})})}catch(x){}
textes();fenetre();etat('accueil');
/* l'entrée : la police et la première maquette d'abord, pour que rien ne bouge ni ne clignote ; 900 ms au plus */
const prete=document.fonts?Promise.all([document.fonts.load(POL,t('h')+t('h2')),document.fonts.load(POL.replace('500','400'))]).catch(()=>{}):Promise.resolve(),une=charge(0);[1,-1,2,-2].forEach(d=>charge(ordre[mod(d,ordre.length)]));
Promise.race([Promise.all([prete,une]),new Promise(f=>setTimeout(f,900))]).then(()=>{mesure();corps.classList.add('pret','entre');ENTRE.c=1;lance();if(!parle&&e==='accueil')bonjour();if(calme)repart(0);else{S.coule(6);repart(3400)}});prete.then(()=>{mesure();lance()});
addEventListener('load',()=>{setTimeout(()=>(window.requestIdleCallback||setTimeout)(amorce),2400);setTimeout(()=>{[0,1,-1,2,-2].forEach(d=>charge(ordre[mod(d,ordre.length)],!tel&&d===0));const pre=[1,2,-1,-2,3].map(d=>ordre[mod(d,ordre.length)]);pre.forEach(i=>{const g=new Image;g.src=`img/v/${tel?'t':'l'}/${M[i][0]}.webp${tel?'?v=2':''}`});
 /* téléphone : la page de la première maquette est prête avant qu'on la touche */
 if(tel)SITES.polices()},1600)});
})();