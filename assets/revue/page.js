(()=>{
/* Adresse de l'IA (Cloudflare Worker, dossier worker/). Vide : l'agent répond avec bot.js et textes.js. */
const IA=window.SABLIO_AGENT_URL||'',IG='https://ig.me/m/maisonsablio';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],corps=document.body,calme=matchMedia('(prefers-reduced-motion: reduce)').matches,souris=matchMedia('(hover: hover)').matches;
const h=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),mod=(a,n)=>(a%n+n)%n,borne=(v,a,b)=>Math.min(b,Math.max(a,v)),mel=(a,b,k)=>a+(b-a)*k,cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const D=window.TEXTES,B=window.BOT,F=window.FOND,{moment,HEURES}=B;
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
const ressort=(x,r=150,a=23)=>({x,v:0,c:x,r,a}),POS=ressort(0,210,28),GAL=ressort(0),CACHE=ressort(0,240,31),PETIT=ressort(0),PLACE=ressort(1),OUVRE=ressort(0,190,20),ENTRE=ressort(0,70,15),TOUS=[POS,GAL,CACHE,PETIT,PLACE,OUVRE,ENTRE];
let anime=0,avant=0;
function lance(){if(calme){TOUS.forEach(s=>{s.x=s.c;s.v=0});place();return}if(!anime){avant=performance.now();anime=requestAnimationFrame(boucle)}}
function boucle(n){let dt=Math.min(.05,(n-avant)/1000),vif=!!geste;avant=n;while(dt>0){const p=Math.min(dt,.008);dt-=p;for(const s of TOUS){if(s===POS&&geste?.glisse)continue;s.v+=((s.c-s.x)*s.r-s.v*s.a)*p;s.x+=s.v*p}}
 for(const s of TOUS)if(Math.abs(s.c-s.x)>.0006||Math.abs(s.v)>.006)vif=true;else{s.x=s.c;s.v=0}
 place();anime=vif?requestAnimationFrame(boucle):0}

/* ---------- la mise en page : un sablier entier, du haut de l'écran jusqu'à l'agent ---------- */
const POL='500 20px "Host Grotesk"',police=()=>{try{return document.fonts.check(POL,t('h')+t('h2'))}catch(x){return true}};
let e='accueil',parle=false,quoi='',W=0,H=0,G={},tel=false,titre='',tH=0,lT=0,lV=0;
const page=$('#page'),met=(k,v)=>corps.style.setProperty('--'+k,typeof v==='number'?v.toFixed(1)+'px':v),large=i=>tel?.8:M[i][4]||1.8;
function mesure(){W=innerWidth;H=corps.clientHeight;tel=W<700;const haut=tel?60:76,mb=tel?12:borne(H*.027,18,32),ras=H<520,dock=ras?64:124;if(voulu==='mot')agent.dataset.d=corps.dataset.d=ras?'champ':'mot';
 /* le titre ne se remesure que si l'écran, la langue ou la police ont changé */
 const cle=[W,H,L,police()].join();if(cle!==titre){titre=cle;const larg=()=>Math.max(...$$('#h1 span').map(x=>x.offsetWidth)),ft=tel?Math.min(W*.0795,34):borne(Math.min(W*.07,H*.061),30,64),dispo=tel?W-84:W-120;met('ft',ft);const lg=larg();if(lg>dispo)met('ft',ft*dispo/lg);tH=$('#tete').offsetHeight;lT=larg();lV=$('#voir').offsetWidth}
 /* ampoule du haut : le titre, la phrase, le bouton. Le col reste libre. Ampoule du bas : les maquettes. L'agent porte le socle */
 const hb=tel?44:48,gb=tel?16:borne(H*.021,14,24),yD=H-mb-dock,yC=H-mb-64,sH=tel?haut+2:borne(H*.04,20,50),sB=yD-(tel?4:8),bloc=tH+gb+hb,col=Math.max((sH+sB)/2,sH+bloc+(tel?44:40)),pu=(col-sH)/1.232,yT=sH+.08*pu+(col-sH-.08*pu-bloc)*.4,bT=yT+tH,yv=bT+gb,gr=borne((lT+(tel?48:borne(W*.07,64,140)))/(1.364*pu),1,1.9);
 const k=tel?.08:.2,yF=col+borne((sB-col)*.17,16,80);let hf=ras?0:Math.min(tel?W*.54:340,W<1000&&!tel?W*.36:1e4,(sB-(sB-col)*.06-yF)/(1+k));if(hf<84)hf=0;
 /* ordinateur, la galerie : une maquette en grand, les voisines au bord, puis une ligne : son nom à gauche, la demande à droite */
 const loin=borne(H*.046,24,54),place=yD-loin-68-haut,hg=tel?Math.max(84,hf):Math.max(90,Math.min(place,(W-Math.min(250,W*.16))/1.8)),yg=haut+(place-hg)*.42+hg/2,yl=yg+hg/2+20;
 /* la conversation : sur téléphone elle laisse voir le titre ; clavier ouvert, elle prend la place */
 let ha=parle?(tel&&H<560||!tel&&H<520?H-haut-mb-6:tel?H-bT-mb-40:borne(H*.58,300,560)):dock;if(parle)ha=Math.max(230,Math.min(ha,[...fil.children].reduce((a,x)=>a+x.offsetHeight+14,176)));
 const chat=H-mb-ha,hp=Math.max(80,chat-haut-6-borne(H*.028,20,34));
 G={haut,hf,yf:yF+hf/2,yv,hb,dx:hf*(tel?.29:.52),dy:hf*(tel?.05:.055),nf:W<1000?1:2,hg,yg,ecart:tel?14:26,bT,yT,yl,chat,yD,yC,col,pu,gr,sH};
 met('yt',yT);met('yv',yv);met('yl',yl);met('lg',ligneL());met('mb',mb);met('ha',agent.dataset.d==='champ'?64:ha);if(e==='panneau')centre();
 PLACE.c=tel?1:Math.min(1,hp/hg);if(PETIT.x<.02)PLACE.x=PLACE.c;if(PLACE.x!==PLACE.c)lance();
 $('#tete').style.visibility=parle&&e==='accueil'&&chat<bT+4?'hidden':'';
 C.forEach((c,i)=>{const l=large(i)*hg;pose(c,'width',l+'px');pose(c,'height',hg+'px');pose(c,'marginLeft',-l/2+'px')});if(tel){met('rem',44-mb-dock);remplit();jauge()}corps.classList.toggle('serre',tel&&108+li.mh>H-mb-180);cadreFond()}
/* sur grand écran, le panneau se pose un peu au-dessus du milieu ; il garde la place de déplier une réponse */
let yPan=0;function centre(){const p=$('#panneau'),y=G.haut+8,seul=corps.dataset.d==='champ',bas=(seul?G.yC:G.yD)-(tel?14:28);if(tel)yPan=0;else if(seul){p.style.maxHeight='none';yPan=Math.max(0,bas-y-p.offsetHeight)*.36;p.style.maxHeight=''}met('yp',y+yPan);met('hp',bas-y-yPan)}
/* la ligne sous la maquette suit sa largeur */
const ligneL=()=>Math.min(W-40,Math.max(720,large(actif())*G.hg));
/* le sablier garde la même place partout ; il s'efface seulement derrière une grande maquette ou un panneau */
function cadreFond(){const ent=[[tel?14:26,14,tel?142:164,tel?54:64],[W-(tel?112:134),14,W-(tel?14:26),tel?54:64]].map(([a,b,c,d])=>L==='ar'?[W-c,b,W-a,d]:[a,b,c,d]),bl=lT/2+(tel?7:16),bv=lV/2+(tel?5:12),ici=tel||e==='accueil';
 F.cadre({ox:W/2,oy:G.col,hh:(G.col-G.sH)*1.275/1.232,gr:G.gr,hm:borne((G.col-G.yv-G.hb*.55)/G.pu,.1,.6),en:ici?.96:e==='galerie'?.1:.3,al:ici&&!tel?.006:0,ve:tel?0:.5,z:tel?12:24,
  zones:ici?[[W/2-bl,G.yT+2,W/2+bl,G.bT],...(parle?[]:[[W/2-bv,G.yv-2,W/2+bv,G.yv+G.hb+2]]),...ent]:e==='galerie'?[[W/2-ligneL()/2-16,G.yl-6,W/2+ligneL()/2+16,G.yl+54],...ent]:ent})}

/* ---------- les maquettes ---------- */
$('#cartes').innerHTML='<div class="c"></div>'.repeat(M.length);const C=$$('.c'),vues={};
/* petite image dans l'éventail, grande dans la galerie ; sur téléphone, la version téléphone */
function charge(i,grand){const d=tel?'t':grand?'l':'s',v=vues[i];if(v===d||v==='l'&&d==='s')return;vues[i]=d;const g=new Image;g.alt='';g.draggable=false;g.src=`img/v/${d}/${M[i][0]}.webp`;
 return g.decode().then(()=>{if(vues[i]!==d)return;const c=C[i];c.append(g);setTimeout(()=>{while(c.firstElementChild!==g)c.firstElementChild.remove()},500)}).catch(()=>setTimeout(()=>{if(vues[i]===d)vues[i]=v},4000))}
/* n'écrit que ce qui change : c'est ce qui garde l'animation fluide sur un petit téléphone */
const pose=(c,k,v)=>{const d=c._d||(c._d={});if(d[k]!==v)c.style[k]=d[k]=v};
const actif=()=>ordre[mod(Math.round(POS.c),ordre.length)];
function place(){if(!G.hg)return;const n=ordre.length,p=POS.x,k=GAL.x,o=OUVRE.x,z=PETIT.x,en=ENTRE.x,b=Math.floor(p),l=j=>large(ordre[mod(j,n)])*G.hg,pas=j=>(l(j)+l(j+1))*.475+G.ecart,cam=(p-b)*pas(b),sf=G.hf/G.hg,vus=new Set;
 const nb=k>.01?3:G.nf+1;
 for(let j=b-nb;j<=b+nb+1;j++){const m=j-p,a=Math.abs(m),i=ordre[mod(j,n)];if(vus.has(i))continue;
  let x=-cam;for(let q=b;q<j;q++)x+=pas(q);for(let q=j;q<b;q++)x-=pas(q);
  const av=Math.max(0,1-a),s1=sf*(1-a*.075),x1=m*G.dx*(1+.14*o)*en,y1=G.yf+Math.pow(a,1.5)*G.dy-7*o*av+(1-en)*G.hf*.7,r1=m*(tel?6:5.500)*(1+.12*o)*en,o1=borne((G.nf+.75-a)*2.5,0,1)*borne(en*5,0,1);
  const pl=mel(1,PLACE.x,z),s2=(1-.1*Math.min(1,a))*pl,x2=x*pl,y2=mel(G.yg,G.haut+6+PLACE.x*G.hg/2,z),o2=borne(2.6-a,0,1);
  const op=mel(o1,o2,borne(k,0,1))*(1-borne(CACHE.x*1.4,0,1));if(op<=.004)continue;vus.add(i);
  const c=C[i],s=mel(s1,s2,k)*(1-.04*CACHE.x),g=borne(a,0,1),ray=mel((tel?20:18)/sf,tel?26:28,borne(k,0,1));
  pose(c,'visibility','visible');pose(c,'opacity',op.toFixed(2));pose(c,'zIndex',100-Math.round(a*10));pose(c,'borderRadius',Math.round(ray)+'px');pose(c,'filter',g>.04?`grayscale(${g.toFixed(1)})`:'none');pose(c,'pointerEvents',CACHE.c||k>.5&&a>1.6?'none':'auto');
  pose(c,'transform',`translate(${mel(x1,x2,k).toFixed(2)}px,${(mel(y1,y2,k)-G.hg/2+CACHE.x*46).toFixed(2)}px) rotate(${(r1*(1-k)).toFixed(2)}deg) scale(${s.toFixed(4)})`);
  charge(i,!tel&&(k>.02||GAL.c)&&a<1.6)}
 C.forEach((c,i)=>{if(!vus.has(i))pose(c,'visibility','hidden')})}

/* glisser, toucher */
let geste=null;const zone=$('#cartes'),pasDoigt=()=>mel(G.dx*2.4,large(actif())*G.hg+G.ecart,GAL.x);
zone.addEventListener('pointerdown',x=>{const c=x.target.closest('.c');if(!c||x.button)return;geste={id:x.pointerId,x:x.clientX,y:x.clientY,p:POS.x,d:Math.round(POS.c),c:C.indexOf(c),v:0,tx:x.clientX,tt:performance.now(),glisse:false};c.setPointerCapture(x.pointerId)});
zone.addEventListener('pointermove',x=>{if(!geste){return}const dx=x.clientX-geste.x;if(!geste.glisse){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(x.clientY-geste.y))return;geste.glisse=true;POS.v=0}
 const now=performance.now(),dt=Math.max(1,now-geste.tt),u=pasDoigt();geste.v=mel(geste.v,(x.clientX-geste.tx)/dt,.4);geste.tx=x.clientX;geste.tt=now;POS.x=geste.p-dx/u;lance()});
const lache=x=>{if(!geste)return;const g=geste;geste=null;if(x.type==='pointercancel'&&!g.glisse)return;if(g.glisse){const u=pasDoigt(),vise=POS.x-g.v*130/u;POS.v=-g.v*1000/u;va(borne(Math.round(vise),g.d-2,g.d+2));return}
 if(e==='accueil')return ouvrir(ordre.indexOf(g.c));const m=mod(ordre.indexOf(g.c)-POS.c+ordre.length/2,ordre.length)-ordre.length/2;if(m)va(POS.c+m);else va(POS.c+(x.clientX>W/2?1:-1))};
zone.addEventListener('pointerup',lache);zone.addEventListener('pointercancel',lache);
if(souris){zone.addEventListener('pointerover',x=>{if(e==='accueil'&&x.target.closest('.c')){OUVRE.c=1;lance()}});zone.addEventListener('pointerout',x=>{if(!x.relatedTarget?.closest?.('.c')){OUVRE.c=0;lance()}});
 zone.addEventListener('pointermove',x=>{if(e==='galerie'&&!geste)zone.style.cursor=''},{passive:true})}

/* change de maquette */
function va(p){if(tel&&e==='galerie')return verse(borne(p,0,ordre.length-1));if(p!==POS.c)son('glisse');POS.c=p;lance();if(e==='galerie'){legende();annonce()}}
const metierDe=i=>`${t(M[i][2])}${L==='ar'?'،':','} ${t('concept')}`;
function legende(){const i=actif();met('lg',ligneL());$('#nom').innerHTML=`<b>${h(M[i][1])}</b> <span>${h(metierDe(i))}</span>`;$('#nom').dir=document.documentElement.dir}
/* l'agent parle au nom du commerce affiché, puis se fait petit. Sur téléphone il ne se présente qu'une fois */
let Tm=0,vuGal=false;function annonce(texte){const m=M[actif()],court=tel&&vuGal&&!texte;vuGal=true;mot(texte||t('gal',m[1]));suggere(sc(m[3])[0]);clearTimeout(Tm);forme(court?'champ':'mot');if(!court)Tm=setTimeout(()=>{if(e==='galerie'&&!parle)forme('champ')},(texte?7000:4200)*(corps.classList.contains('serre')?.62:1))}

/* ---------- téléphone : la page défile, les maquettes se suivent. C'est le défilement du téléphone, rien n'est simulé ---------- */
let liste='',iv=-1,cible=null,yAvant=0,Ts=0,Ta=0,li={pad:0,pm:1,mh:0};const figs=()=>$('#liste').children;
function remplit(){const c=[L,W,ordre].join();if(c===liste)return;liste=c;iv=-1;
 $('#liste').innerHTML=ordre.map((i,n)=>`<figure class="m"><button data-n="${n}" aria-label="${h(M[i][1]+', '+t(M[i][2]))}"><img alt="" decoding="async" draggable="false"></button><figcaption><b>${h(M[i][1])}</b> <span>${h(metierDe(i))}</span></figcaption></figure>`).join('')+`<div class="bout"><p class="grand">${h(t('p'))}</p>${ACTION()}<p class="liens">${[['cote','mPlan'],['faq','mFaq'],['about','mAbout']].map(([k,x])=>`<button data-p="${k}">${h(t(x))}</button>`).join('')}<a href="mentions-legales.html">${h(t('mLegal'))}</a><a href="confidentialite.html">${h(t('mPriv'))}</a></p></div>`;
}
function jauge(){const f=figs(),hh=$('#hero').offsetHeight-$('#liste').offsetTop;li={pad:f[0].offsetTop-hh,pm:f[1].offsetTop-f[0].offsetTop,mh:f[0].firstElementChild.offsetHeight,fin:f[ordre.length].offsetTop-hh};if(e==='galerie'&&iv<0)colore(mod(Math.round(POS.c),ordre.length))}
/* une image se charge un peu avant d'arriver à l'écran */
const voit=n=>{const x=n>=0&&n<ordre.length&&figs()[n]?.querySelector('img');if(x&&!x.src){const f=M[ordre[n]][0]+'.webp';x.sizes='calc(100vw - 32px)';x.srcset=`img/v/t/${f} 760w,img/v/g/${f} 1080w`;x.src='img/v/t/'+f}};
function colore(n){figs()[iv]?.classList.remove('vue');iv=n;figs()[n].classList.add('vue');for(let j=n-1;j<n+4;j++)voit(j)}
/* la maquette qu'on regarde est la seule en couleur, et l'agent répond pour elle */
function suis(){const y=page.scrollTop,n=borne(Math.round((y-H*.6-li.pad-li.mh/2)/li.pm),0,ordre.length-1);corps.classList.toggle('fin',y>li.fin+90);if(n===iv)return;colore(n);POS.c=POS.x=n;POS.v=0;legende();clearTimeout(Ta);Ta=setTimeout(()=>{if(e==='galerie'&&!parle)annonce()},200)}
/* va à une maquette, ou tout en haut avec -1 */
function verse(n,doux=true){const y=n<0?0:H+li.pad+n*li.pm-72;if(n>=0)colore(n);clearTimeout(Ts);Ts=setTimeout(repos,700);cible=Math.abs(page.scrollTop-y)<3?null:y;page.scrollTo({top:y,behavior:doux&&!calme?'smooth':'auto'})}
/* ouvrir un panneau ou la discussion pendant un défilement : on arrive tout de suite */
const arrive=()=>{if(tel&&cible!==null){const y=cible;cible=null;page.scrollTo({top:y,behavior:'auto'})}};
const dodo=()=>F.dort(tel&&(page.scrollTop>H||e==='panneau')),repos=()=>{cible=null;dodo();if(tel&&e==='galerie'&&!parle)suis()};
page.addEventListener('scroll',()=>{if(!tel)return;const y=page.scrollTop,descend=y>yAvant;yAvant=y;corps.classList.toggle('defile',y>6);F.dort(true);clearTimeout(Ts);Ts=setTimeout(repos,160);
 if(cible!==null){if(Math.abs(y-cible)>=3)return;cible=null}if(parle||e==='panneau')return;
 if(e==='accueil'&&descend&&y>H*.5){etat('galerie');iv=-1}else if(e==='galerie'&&!descend&&y<H*.4){etat('accueil');bonjour();tape();if(pile){pile=false;if(!enRoute){enRoute=true;history.back()}}}
 if(e==='galerie')suis()},{passive:true});
for(const n of['touchstart','wheel'])page.addEventListener(n,()=>cible=null,{passive:true});
$('#liste').onclick=x=>{const b=x.target.closest('button');if(!b)return;if(b.dataset.p)return panneau(b.dataset.p);const n=+b.dataset.n;if(n!==iv){colore(n);POS.c=POS.x=n;legende()}mot(t('gal',M[actif()][1]));son('clic');discute()};

/* ---------- les états ---------- */
/* une seule entrée d'historique : le bouton retour du téléphone ferme ce qui est ouvert, sans quitter le site */
/* tant qu'un retour est en route, on n'ajoute rien : on remet l'entrée quand il est arrivé, si quelque chose s'est rouvert entre-temps */
let pile=false,enRoute=false;const pousse=()=>history.pushState({s:1},''),empile=()=>{if(!pile){pile=true;enRoute||pousse()}},retour=()=>{if(pile){pile=false;if(!enRoute){enRoute=true;history.back()}}accueil()};
addEventListener('popstate',()=>{if(enRoute){enRoute=false;if(pile)pousse();return}pile=false;if(e!=='accueil'||parle)accueil()});
const montre=(x,b)=>{x.classList.toggle('cache',!b);x.inert=!b};
function etat(n){e=n;corps.dataset.e=n;if(n!=='accueil')corps.classList.remove('entre');OUVRE.c=0;GAL.c=n==='galerie'&&!tel?1:0;CACHE.c=n==='panneau'&&!tel||parle&&n==='accueil'?1:0;PETIT.c=parle&&n==='galerie'&&!tel?1:0;
 montre($('#voir'),!parle&&(tel||n==='accueil'));montre($('#legende'),n==='galerie'&&!parle);montre($('#panneau'),n==='panneau'&&!parle);$('#hero').inert=$('#liste').inert=n==='panneau';
 if(n!=='galerie'||parle)clearTimeout(Tm);forme(parle?'long':n==='panneau'?'champ':'mot');mesure();lance();dodo()}
/* le navigateur peut décaler la page quand le clavier s'ouvre : on la remet à sa place */
const remet=()=>{if(tel&&Math.abs(page.scrollTop-yGarde)>1){cible=yGarde;page.scrollTop=yGarde}};
let voulu='mot';function forme(d){voulu=d;if(d==='mot'&&H<520)d='champ';agent.dataset.d=d;corps.dataset.d=d;met('ha',d==='champ'?64:d==='mot'?124:parseFloat(corps.style.getPropertyValue('--ha')))}
function accueil(){const plusBas=tel&&page.scrollTop>H*.45,ouvert=e==='panneau'||parle;if(e!=='accueil')son('ferme');parle=false;jeu=false;
 /* téléphone : fermer un panneau ou la discussion ramène là où on était dans la page */
 if(plusBas&&ouvert){const p=e!=='panneau';etat('galerie');if(p)remet();annonce();return}if(tel&&!ouvert&&(page.scrollTop>2||cible!==null))verse(-1);
 const v=actif();if(ordre.length!==BASE.length)ordre=[...BASE];POS.c=mod(v<BASE.length?BASE.indexOf(v):0,ordre.length);POS.x=POS.c;POS.v=0;etat('accueil');bonjour();tape()}
function ouvrir(p,texte){empile();parle=false;son('ouvre');if(tel){const n=mod(p>=0?p:POS.c,ordre.length);POS.c=POS.x=n;POS.v=0;etat('galerie');verse(n);legende();annonce(texte);return}
 if(p!==undefined&&p>=0){const n=ordre.length,d=mod(p-POS.c+n/2,n)-n/2;if(Math.abs(d)>3)POS.x+=d;POS.c+=d}etat('galerie');legende();annonce(texte);[-1,1].forEach(d=>charge(ordre[mod(POS.c+d,ordre.length)],true))}
/* un métier : on va droit à la bonne maquette */
function metier(k,texte){const i=M.findIndex(m=>m[2]===k);ordre=[...BASE];if(i>=BASE.length)ordre.unshift(i);POS.c=POS.x=ordre.indexOf(i);POS.v=0;ouvrir(undefined,texte)}
$('#voir').onclick=()=>ouvrir(mod(POS.c,ordre.length));$('#av').onclick=()=>va(POS.c-1);$('#ap').onclick=()=>va(POS.c+1);$('#quitte').onclick=()=>retour();
$('.logo').onclick=x=>{if(x.ctrlKey||x.metaKey||x.shiftKey)return;x.preventDefault();retour()};
/* ordinateur : la molette ouvre les maquettes, puis passe de l'une à l'autre */
let roue=0,rT=0,rP=0;addEventListener('wheel',x=>{if(tel||parle||quel||e==='panneau'||x.ctrlKey||x.target.closest('.agent'))return;const n=performance.now();if(n-rT>220)roue=0;rT=n;if(n<rP)return;roue+=(Math.abs(x.deltaX)>Math.abs(x.deltaY)?x.deltaX:x.deltaY)*(x.deltaMode?32:1);if(Math.abs(roue)<60)return;const d=Math.sign(roue);roue=0;rP=n+190;if(e==='galerie')va(POS.c+d);else if(d>0){rP=n+700;ouvrir(mod(POS.c,ordre.length))}},{passive:true});

/* ---------- l'agent ---------- */
const agent=$('#agent'),fil=$('#fil'),champ=$('#champ'),CLE='ms-fil2';let tour=0,jeu=false,dernier='',sug='',echanges=[];
const mots=(s,p=22)=>s.replace(/Maison Sablio/g,'Maison\u00a0Sablio').split(' ').map((m,i)=>`<i style="animation-delay:${i*p}ms">${h(m)} </i>`).join('');
const bas=()=>{if(parle)mesure();fil.scrollTop=1e6};
function mot(s){if(s===dernier&&$('#motp').textContent)return;dernier=s;$('#motp').innerHTML=mots(s)}
const bonjour=()=>{const x=fil.querySelectorAll('.dit p');mot(x.length?x[x.length-1].textContent.trim():t('hello'))};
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
let boutique=-1,yGarde=0;function discute(){if(parle)return;arrive();yGarde=page.scrollTop;empile();parle=true;menuOuvre(null);const b=e==='galerie'?actif():-1;if(!fil.children.length)bulle(dernier);else if(b>=0&&b!==boutique)bulle(t('gal',M[b][1]));boutique=b;etat(e);tape();puces(debut());requestAnimationFrame(bas);setTimeout(bas,560)}
function reduit(){if(e==='accueil')return retour();parle=false;etat(e);remet();if(e==='galerie')annonce();else{mot(t('mPlan'));tape()}}
$('#reduire').onclick=()=>{son('clic');champ.blur();reduit()};$('#mot').onclick=()=>{son('clic');fil.querySelector('.vous')?discute():(discute(),souris&&champ.focus())};champ.addEventListener('focus',discute);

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
async function demande(brut){const q=brut.trim();if(!q)return;const n=++tour,t0=Date.now();fil.querySelectorAll('.pense').forEach(x=>x.remove());discute();son('envoi');vous(q);puces([]);F.ecrit(q);F.retourne();
 const d=bulle('');d.classList.add('pense');d.firstElementChild.innerHTML='<span class="pts"><u></u><u></u><u></u></span>';agent.classList.add('pense');bas();
 let vraie='';if(IA&&!B.creneau(B.norme(q)))try{const m=e==='galerie'?M[actif()]:null,k=new AbortController,mi=setTimeout(()=>k.abort(),14000),x=await fetch(IA,{method:'POST',headers:{'Content-Type':'application/json'},signal:k.signal,body:JSON.stringify({question:q,lang:L,history:echanges.slice(-6),shop:m?{name:m[1],trade:D.en[m[2]]}:null})});clearTimeout(mi);if(x.ok)vraie=(await x.json()).answer||''}catch(x){}
 await attends(700+Math.min(500,q.length*8)-(Date.now()-t0));if(n!==tour)return;
 const r=vraie?{s:vraie,p:debut()}:reponse(q);echanges.push({role:'user',content:q},{role:'assistant',content:r.s});son('arrivee');agent.classList.remove('pense');d.remove();bulle(r.s,r.note);dernier='';mot(r.s);puces(r.p);garde();
 if(r.f){await attends(1500);if(n===tour&&parle)r.f()}}
$('#saisie').onsubmit=x=>{x.preventDefault();const q=champ.value.trim()||sug;champ.value='';if(!q)return champ.focus();if(tel)champ.blur();demande(q)};

/* le champ propose des questions de client : la flèche envoie celle qui est écrite */
let Tp=0,qi=0;const PROP=['table','livr','','ouvert','stock','demain'];
function suggere(q){clearTimeout(Tp);sug=q;if(calme){champ.placeholder=q;return}let n=0;const pas=()=>{champ.placeholder=q.slice(0,++n);if(n<q.length)Tp=setTimeout(pas,24)};pas()}
function tape(){clearTimeout(Tp);if(parle){sug='';champ.placeholder=t('ph');return}if(e==='galerie')return;const q=PROP[qi%PROP.length]?sc(PROP[qi%PROP.length])[0]:t('qsite');sug=q;if(calme){champ.placeholder=q;return}let n=0,s=1;
 const pas=()=>{if(document.hidden||champ.value)return Tp=setTimeout(pas,900);n+=s;champ.placeholder=q.slice(0,n)||'\u200b';if(s>0&&n>=q.length){s=-1;return Tp=setTimeout(pas,2600)}if(s<0&&n<=0){qi++;return tape()}Tp=setTimeout(pas,s>0?46+Math.random()*44:16)};pas()}

/* ---------- le panneau ---------- */
const CROIX='<svg class="tr" aria-hidden="true" viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg>',ACTION=()=>`<a class="pilule" href="${IG}" target="_blank" rel="noopener"><span>${h(t('mienne'))}</span><i><svg class="tr" aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg></i></a>`;
let P=[];const apres=(f,x)=>P.push(setTimeout(f,calme?0:x)),depart=()=>({'0-1':'Sofia','0-3':'Marco','1-0':'Lina','1-2':'Noah','2-1':'Adam','2-4':'Sofia','3-0':'Karim','3-2':'Lina','4-1':'Marco','4-3':'Zoé'});let plein=depart();
function panneau(n,prendre){arrive();empile();P.forEach(clearTimeout);P=[];parle=false;quoi=n;son('ouvre');const p=$('#panneau');p.scrollTop=0;p.classList.toggle('etroit',n!=='cote');p.setAttribute('aria-label',t({cote:'mPlan',faq:'mFaq',about:'mAbout'}[n]));
 if(n==='cote'){const j=new Intl.DateTimeFormat(L,{weekday:'short'}),hr=new Intl.DateTimeFormat(L,{hour:'numeric'});
  p.innerHTML=`<h2>${h(t('mPlan'))}</h2><div class="deux"><div><h3>${h(t('v1'))}</h3><p class="note">${h(t('v1n'))}</p><div class="sem"><span></span>${[0,1,2,3,4].map(i=>`<span>${h(j.format(moment(i,0)))}</span>`).join('')}${HEURES.map((x,a)=>`<span>${h(hr.format(moment(0,a)).replace(' Uhr',' h'))}</span>`+[0,1,2,3,4].map(i=>`<button data-c="${i}-${a}"></button>`).join('')).join('')}</div></div><div><h3>${h(t('v2'))}</h3>${t('rows').split(';').map(x=>{const[a,b,c]=x.split('|');return`<div class="lig"><b>${h(a)}</b><span>${h(b)}</span><em>${h(c)}</em></div>`}).join('')}<h3 style="margin-top:26px">${h(t('v3'))}</h3><p class="soir">${h(t('sum'))}</p><p class="note" style="margin-top:12px">${h(t('ex'))}</p></div></div>`;
  $$('.sem button').forEach(b=>{habille(b);b.onclick=()=>{if(b.classList.contains('plein')||b.classList.contains('neuf'))return;const[i,a]=b.dataset.c.split('-').map(Number);prends(i,a);dernier='';mot(t('booked',dire(moment(i,a))));forme('mot');mesure()}});
  if(prendre){const c=libres().find(([,a])=>a>=2)||libres()[0];if(c)apres(()=>prends(...c),900)}}
 else if(n==='faq'){p.innerHTML=`<h2>${h(t('mFaq'))}</h2>`+['price','time','own','err','seo','data','not'].map(k=>`<section class="q"><button aria-expanded="false">${h(t('f_'+k))}<svg class="tr" aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8h10"/><path d="M8 3v10"/></svg></button><div><p>${h(t(k))}</p></div></section>`).join('');
  const b=$$('.q button');b.forEach(x=>x.onclick=()=>{const o=x.getAttribute('aria-expanded')==='true';b.forEach(y=>y.setAttribute('aria-expanded',false));x.setAttribute('aria-expanded',!o);son(o?'menuf':'menu')})}
 else p.innerHTML=`<h2>${h(t('mAbout'))}</h2><p class="grand">${h(t('about'))}</p><p class="grand">${h(t('about2'))}</p><p class="liens"><a href="https://www.instagram.com/maisonsablio/" target="_blank" rel="noopener">Instagram</a><a href="mentions-legales.html">${h(t('mLegal'))}</a><a href="confidentialite.html">${h(t('mPriv'))}</a></p>`;
 p.insertAdjacentHTML('afterbegin',`<button class="fl fermer" aria-label="${h(t('fermer'))}">${CROIX}</button>`);$('.fermer').onclick=()=>retour();
 p.insertAdjacentHTML('beforeend',`<div class="agir"><span class="note">${h(t('p'))}</span>${ACTION()}</div>`);
 etat('panneau');tape();p.focus({preventScroll:true})}
const libres=()=>Array.from({length:25},(x,n)=>[n%5,Math.floor(n/5)]).filter(([x,y])=>!plein[x+'-'+y]);
function habille(b){const p=plein[b.dataset.c],d=moment(...b.dataset.c.split('-').map(Number));b.className=p===1?'neuf':p?'plein':'';b.textContent=p===1?t('moi'):p||'';b.setAttribute('aria-label',p?dire(d)+', '+(p===1?t('moi'):p):dire(d));b.setAttribute('aria-disabled',!!p)}
function prends(i,a){plein[i+'-'+a]=1;const b=$(`.sem [data-c="${i}-${a}"]`);if(b)habille(b);son('reserve');F.retourne()}
/* « jeudi à 16 h » : réserve dans l'agenda d'exemple ; si c'est pris, propose le créneau libre le plus proche */
function reserve(i,a){const l=libres();if(!l.length)plein=depart();if(a<0)a=(libres().find(p=>p[0]===i)||[i,0])[1];const va=(x,y)=>()=>{panneau('cote');apres(()=>prends(x,y),700)},ok=(x,y)=>({s:t('booked',dire(moment(x,y))),note:t('ex2'),f:va(x,y),p:[PCOTE(1)]});
 if(!plein[i+'-'+a])return ok(i,a);const p=libres().sort((x,y)=>(x[0]!==i)-(y[0]!==i)||Math.abs(x[0]-i)-Math.abs(y[0]-i)||Math.abs(x[1]-a)-Math.abs(y[1]-a))[0],q=cap(dire(moment(...p)));
 return{s:t('taken',cap(dire(moment(i,a))),q),note:t('ex2'),p:[[q,()=>{const n=++tour,r=ok(...p);son('envoi');vous(q);puces([]);bulle(r.s,r.note);mot(r.s);garde();attends(1300).then(()=>{if(n===tour&&parle)r.f()})},1],PIG()]}}

/* ---------- le menu ---------- */
const menu=$('#menu'),mb=$('#mb'),lb=$('#lb');let quel=null;
function menuOuvre(b){if(!b&&!quel)return;if(b){const lg=b===lb,it=lg?Object.keys(D).map(k=>[`<span lang="${k}">${h(D[k]._nom)}</span>${k===L?'<span>✓</span>':''}`,()=>langue(k)]):[['mProj',()=>ouvrir(mod(POS.c,ordre.length))],['mPlan',()=>panneau('cote')],['mFaq',()=>panneau('faq')],['mAbout',()=>panneau('about')]].map(([k,f])=>[h(t(k)),f]);
  menu.innerHTML=`<ul>${it.map((x,i)=>`<li style="--n:${i}"><button>${x[0]}</button></li>`).join('')}</ul>${lg?'':ACTION()}`;menu.classList.toggle('lg',lg);menu.querySelectorAll('button').forEach((x,i)=>x.onclick=()=>{son('clic');menuOuvre(null);it[i][1]()})}
 menu.classList.toggle('ok',!!b);$('#voile').hidden=!b;quel=b;mb.setAttribute('aria-expanded',b===mb);lb.setAttribute('aria-expanded',b===lb);son(b?'menu':'menuf')}
mb.onclick=()=>menuOuvre(quel===mb?null:mb);lb.onclick=()=>menuOuvre(quel===lb?null:lb);document.addEventListener('pointerdown',x=>{if(!quel&&e==='panneau'&&!parle&&!x.target.closest('.panneau,.agent,.barre,.menu,#voile'))retour()});$('#voile').onclick=()=>menuOuvre(null);
addEventListener('keydown',x=>{if(x.key==='Escape'){if(quel){const b=quel;menuOuvre(null);b.focus()}else if(parle)reduit();else if(e!=='accueil')retour()}else if(e==='galerie'&&!parle&&document.activeElement!==champ&&/^Arrow(Left|Right)$/.test(x.key))va(POS.c+(x.key==='ArrowRight'?1:-1))});

/* chaque clic retourne le sablier et envoie une onde */
document.addEventListener(souris?'pointerdown':'click',x=>{if(x.target.closest('input,.fil,.panneau,.liste'))return;F.onde(x.clientX,x.clientY+page.scrollTop);if(!x.target.closest('.ics,.menu,#voile'))F.retourne()});

/* ---------- textes de la page ---------- */
function textes(){const d=document.documentElement;d.lang=L;d.dir=L==='ar'?'rtl':'ltr';$('meta[name=description]').content=t('desc');let n=0;const l=s=>s.split(' ').map(m=>`<i style="--n:${n++}">${h(m)} </i>`).join('').replace(/ <\/i>$/,'</i>');$('#h1').innerHTML=`<span>${l(t('h'))}</span> <span>${l(t('h2'))}</span>`;
 $$('[data-t]').forEach(x=>x.textContent=t(x.dataset.t));$$('[data-l]').forEach(x=>x.setAttribute('aria-label',t(x.dataset.l)));champ.setAttribute('aria-label',t('ph'));$('#lb span').textContent=L;lb.setAttribute('aria-label',t('mLang')+', '+D[L]._nom);F.langue(L)}
function langue(k){L=k;try{localStorage.setItem('ms-lang',k)}catch(x){}const u=new URL(location);u.searchParams.delete('lang');history.replaceState(history.state,'',u);textes();dernier='';jeu=false;if(e==='panneau')return panneau(quoi);if(parle){etat(e);tape();puces(debut());return}etat(e);if(e==='galerie'){legende();annonce()}else{bonjour();tape()}}

/* clavier du téléphone : la page suit la hauteur vraiment visible */
const vv=window.visualViewport;function fenetre(){if(vv&&vv.scale>1.02)return;document.documentElement.style.setProperty('--hv',(vv?vv.height:innerHeight)+'px');corps.style.top=(vv?vv.offsetTop:0)+'px';const t0=tel;mesure();
 /* l'écran passe de téléphone à ordinateur, ou l'inverse */
 if(t0!==tel){GAL.c=e==='galerie'&&!tel?1:0;if(tel&&e==='galerie')verse(mod(POS.c,ordre.length),false);else page.scrollTop=0}else if(tel&&e==='galerie'){if(parle)remet();else suis()}lance();if(parle)bas()}
addEventListener('resize',fenetre);vv?.addEventListener('resize',fenetre);vv?.addEventListener('scroll',()=>{if(vv.scale<=1.02)corps.style.top=vv.offsetTop+'px'});

try{JSON.parse(sessionStorage.getItem(CLE)||'[]').forEach(([m,x,n])=>{m?vous(x):bulle(x,n,true);echanges.push({role:m?'user':'assistant',content:x})})}catch(x){}
textes();fenetre();etat('accueil');
/* l'entrée : la police et la première maquette d'abord, pour que rien ne bouge ni ne clignote ; 900 ms au plus */
const prete=document.fonts?Promise.all([document.fonts.load(POL,t('h')+t('h2')),document.fonts.load(POL.replace('500','400'))]).catch(()=>{}):Promise.resolve(),une=charge(0);[1,-1,2,-2].forEach(d=>charge(ordre[mod(d,ordre.length)]));
Promise.race([Promise.all([prete,une]),new Promise(f=>setTimeout(f,900))]).then(()=>{mesure();corps.classList.add('pret','entre');ENTRE.c=1;lance();if(calme){bonjour();tape();return}setTimeout(()=>{if(!parle&&e==='accueil')bonjour()},450);setTimeout(()=>{if(!parle&&e==='accueil')tape()},1500)});prete.then(()=>{mesure();lance()});
addEventListener('load',()=>{setTimeout(()=>(window.requestIdleCallback||setTimeout)(amorce),2400);setTimeout(()=>{[0,1,-1,2,-2].forEach(d=>charge(ordre[mod(d,ordre.length)],!tel&&d===0));if(tel){voit(0);voit(1)}const pre=[1,2,-1,-2,3].map(d=>ordre[mod(d,ordre.length)]);pre.forEach(i=>{const g=new Image;g.src=`img/v/${tel?'t':'l'}/${M[i][0]}.webp`})},900)});
})();
