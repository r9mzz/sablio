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

/* ---------- la mise en page : le sablier, le titre, l'éventail et l'agent tiennent sur un même axe ---------- */
let e='accueil',parle=false,quoi='',W=0,H=0,G={},tel=false,titre='',tH=0,lT=0;
const met=(k,v)=>corps.style.setProperty('--'+k,typeof v==='number'?v.toFixed(1)+'px':v),large=i=>tel?.8:M[i][4]||1.8;
function mesure(){const st=corps.style;W=innerWidth;H=corps.clientHeight;tel=W<700;const haut=tel?60:76,mb=tel?12:borne(H*.027,18,32),ras=H<520,dock=ras?64:124;if(voulu==='mot')agent.dataset.d=corps.dataset.d=ras?'champ':'mot';
 /* le titre ne se remesure que si l'écran, la langue ou la police ont changé */
 const cle=[W,H,L,document.fonts?.status].join();if(cle!==titre){titre=cle;const larg=()=>Math.max(...$$('#h1 span').map(x=>x.offsetWidth)),ft=tel?Math.min(W*.088,37):borne(Math.min(W*.07,H*.067),30,64),dispo=tel?W-36:W-120;met('ft',ft);const lg=larg();if(lg>dispo)met('ft',ft*dispo/lg);tH=$('#tete').offsetHeight;lT=larg()}
 /* l'accueil, de haut en bas : le titre, le bouton dans le col du sablier, l'éventail, l'agent. L'espace libre se partage entre eux */
 const hb=48,yD=H-mb-dock,yC=H-mb-64,y0=haut+(tel?12:8),k=tel?.05:.2,reste=yD-y0-tH-hb;let hf=ras?0:Math.min(tel?W*.66:340,W<1000&&!tel?W*.36:1e4,H*(tel?.32:.27),(reste-H*.13)/(1+k));if(hf<90)hf=0;
 const air=reste-hf*(1+k),yT=y0+air*.14,bT=yT+tH,yv=bT+air*.34,yf=yv+hb+air*.24+hf/2;
 /* la galerie : une maquette en grand, les voisines au bord, puis une ligne : son nom à gauche, la demande à droite */
 const ligne=tel?92:48,sous=tel?4:20,loin=tel?20:borne(H*.046,24,54),place=yD-loin-ligne-sous-haut,hg=Math.max(90,Math.min(place,(W-(tel?60:Math.min(250,W*.16)))/(tel?.8:1.8))),yg=haut+(tel?2:0)+(place-hg)*.42+hg/2,yl=yg+hg/2+sous,lc=tel?Math.max(260,Math.min(H-bT-(H>640?44:H),470)):borne(H*.58,300,560);
 /* la conversation : sur téléphone elle laisse voir le titre ; clavier ouvert, elle prend la place */
 let ha=parle?(tel&&H<560||!tel&&H<520?H-haut-mb-6:tel?H-bT-mb-46:lc):dock;if(parle)ha=Math.max(230,Math.min(ha,[...fil.children].reduce((a,x)=>a+x.offsetHeight+14,176)));
 const chat=H-mb-ha,hp=Math.max(80,chat-haut-6-(tel?16:borne(H*.028,20,34)));
 G={haut,hf,yf,yv,dx:hf*(tel?.29:.52),dy:hf*(tel?.05:.055),nf:W<1000?1:2,hg,yg,ecart:tel?14:26,bT,yT,lT,yl,chat,yD,yC};
 met('yt',yT);met('yv',yv);met('yl',yl);met('lg',ligneL());met('mb',mb);met('ha',agent.dataset.d==='champ'?64:ha);if(e==='panneau')centre();
 PLACE.c=Math.min(1,hp/hg);if(PETIT.x<.02)PLACE.x=PLACE.c;if(PLACE.x!==PLACE.c)lance();
 $('#tete').style.visibility=parle&&chat<bT+4?'hidden':'';
 C.forEach((c,i)=>{const l=large(i)*hg;pose(c,'width',l+'px');pose(c,'height',hg+'px');pose(c,'marginLeft',-l/2+'px')});cadreFond()}
/* sur grand écran, le panneau se pose un peu au-dessus du milieu ; il garde la place de déplier une réponse */
let yPan=0;function centre(){const p=$('#panneau'),y=G.haut+8,seul=corps.dataset.d==='champ',bas=(seul?G.yC:G.yD)-(tel?14:28);if(tel)yPan=0;else if(seul){p.style.maxHeight='none';yPan=Math.max(0,bas-y-p.offsetHeight)*.36;p.style.maxHeight=''}met('yp',y+yPan);met('hp',bas-y-yPan)}
/* la ligne sous la maquette suit sa largeur */
const ligneL=()=>Math.min(W-40,Math.max(680,large(actif())*G.hg));
function cadreFond(){const u=1/1.275,ent=[[tel?14:26,14,tel?142:164,tel?54:64],[W-(tel?112:134),14,W-(tel?14:26),tel?54:64]].map(([a,b,c,d])=>L==='ar'?[W-c,b,W-a,d]:[a,b,c,d]),tp=Math.min(W-28,G.lT+(tel?16:40))/2;
 if(e==='accueil'){const oy=parle?G.bT+Math.max(60,G.chat-G.bT)*(tel?.68:.6):G.yv+24,hh=tel?W*.98:Math.min(H*.98,Math.max(H*.8,(tp+46)*1.275/.6));
  F.cadre({ox:W/2,oy,hh,hm:borne((oy-G.bT-(tel?8:16))/(hh*u),.12,.62),en:.86,al:.02,z:tel?22:40,zones:[tel?[-60,G.yT-2,W+60,G.bT-4]:[W/2-tp+10,G.yT+6,W/2+tp-10,G.bT-2],...ent]})}
 else F.cadre({ox:W/2,oy:e==='galerie'?G.yg:H*.44,hh:tel?W*1.1:H*.92,hm:.5,en:.34,al:.012,z:30,zones:e==='galerie'?[tel?[W/2-150,G.yl+4,W/2+150,G.yl+36]:[W/2-G.hg*.9-12,G.yl-4,W/2+G.hg*.9+12,G.yl+50],...ent]:ent})}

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
function va(p){if(p!==POS.c)son('glisse');POS.c=p;lance();if(e==='galerie'){legende();annonce()}}
function legende(){const m=M[actif()];met('lg',ligneL());$('#nom').innerHTML=`<b>${h(m[1])}</b> <span>${h(t(m[2]))}${L==='ar'?'،':','} ${h(t('concept'))}</span>`;$('#nom').dir=document.documentElement.dir}
/* l'agent parle au nom du commerce affiché, puis se fait petit */
let Tm=0;function annonce(texte){const m=M[actif()];mot(texte||t('gal',m[1]));suggere(sc(m[3])[0]);forme('mot');clearTimeout(Tm);Tm=setTimeout(()=>{if(e==='galerie'&&!parle)forme('champ')},texte?7000:4200)}

/* ---------- les états ---------- */
/* une seule entrée d'historique : le bouton retour du téléphone ferme ce qui est ouvert, sans quitter le site */
/* tant qu'un retour est en route, on n'ajoute rien : on remet l'entrée quand il est arrivé, si quelque chose s'est rouvert entre-temps */
let pile=false,enRoute=false;const pousse=()=>history.pushState({s:1},''),empile=()=>{if(!pile){pile=true;enRoute||pousse()}},retour=()=>{if(pile){pile=false;if(!enRoute){enRoute=true;history.back()}}accueil()};
addEventListener('popstate',()=>{if(enRoute){enRoute=false;if(pile)pousse();return}pile=false;if(e!=='accueil'||parle)accueil()});
const montre=(x,b)=>{x.classList.toggle('cache',!b);x.inert=!b};
function etat(n){e=n;corps.dataset.e=n;if(n!=='accueil')corps.classList.remove('entre');OUVRE.c=0;GAL.c=n==='galerie'?1:0;CACHE.c=n==='panneau'||parle&&n==='accueil'?1:0;PETIT.c=parle&&n==='galerie'?1:0;
 montre($('#voir'),n==='accueil'&&!parle);montre($('#legende'),n==='galerie'&&!parle);montre($('#panneau'),n==='panneau'&&!parle);
 corps.classList.toggle('croix',n!=='accueil');mb.setAttribute('aria-label',t(n==='accueil'?'menu':'fermer'));
 if(n!=='galerie'||parle)clearTimeout(Tm);forme(parle?'long':n==='panneau'?'champ':'mot');mesure();lance()}
let voulu='mot';function forme(d){voulu=d;if(d==='mot'&&H<520)d='champ';agent.dataset.d=d;corps.dataset.d=d;met('ha',d==='champ'?64:d==='mot'?124:parseFloat(corps.style.getPropertyValue('--ha')))}
function accueil(){if(e!=='accueil')son('ferme');parle=false;jeu=false;const v=actif();if(ordre.length!==BASE.length)ordre=[...BASE];POS.c=mod(v<BASE.length?BASE.indexOf(v):0,ordre.length);POS.x=POS.c;POS.v=0;etat('accueil');bonjour();tape()}
function ouvrir(p,texte){empile();parle=false;son('ouvre');if(p!==undefined&&p>=0){const n=ordre.length,d=mod(p-POS.c+n/2,n)-n/2;if(Math.abs(d)>3)POS.x+=d;POS.c+=d}etat('galerie');legende();annonce(texte);[-1,1].forEach(d=>charge(ordre[mod(POS.c+d,ordre.length)],!tel))}
/* un métier : on va droit à la bonne maquette */
function metier(k,texte){const i=M.findIndex(m=>m[2]===k);ordre=[...BASE];if(i>=BASE.length)ordre.unshift(i);POS.c=POS.x=ordre.indexOf(i);POS.v=0;ouvrir(undefined,texte)}
$('#voir').onclick=()=>ouvrir(mod(POS.c,ordre.length));$('#av').onclick=()=>va(POS.c-1);$('#ap').onclick=()=>va(POS.c+1);
$('.logo').onclick=x=>{if(x.ctrlKey||x.metaKey||x.shiftKey)return;x.preventDefault();retour()};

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
function discute(){if(parle)return;empile();parle=true;menuOuvre(null);if(!fil.children.length)bulle(dernier);etat(e);tape();puces(debut());requestAnimationFrame(bas);setTimeout(bas,560)}
function reduit(){if(e==='accueil')return retour();parle=false;etat(e);if(e==='galerie')annonce();else{mot(t('mPlan'));tape()}}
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
const ACTION=()=>`<a class="pilule" href="${IG}" target="_blank" rel="noopener"><span>${h(t('mienne'))}</span><i><svg class="tr" aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg></i></a>`;
let P=[];const apres=(f,x)=>P.push(setTimeout(f,calme?0:x)),depart=()=>({'0-1':'Sofia','0-3':'Marco','1-0':'Lina','1-2':'Noah','2-1':'Adam','2-4':'Sofia','3-0':'Karim','3-2':'Lina','4-1':'Marco','4-3':'Zoé'});let plein=depart();
function panneau(n,prendre){empile();P.forEach(clearTimeout);P=[];parle=false;quoi=n;son('ouvre');const p=$('#panneau');p.scrollTop=0;p.classList.toggle('etroit',n!=='cote');p.setAttribute('aria-label',t({cote:'mPlan',faq:'mFaq',about:'mAbout'}[n]));
 if(n==='cote'){const j=new Intl.DateTimeFormat(L,{weekday:'short'}),hr=new Intl.DateTimeFormat(L,{hour:'numeric'});
  p.innerHTML=`<h2>${h(t('mPlan'))}</h2><div class="deux"><div><h3>${h(t('v1'))}</h3><p class="note">${h(t('v1n'))}</p><div class="sem"><span></span>${[0,1,2,3,4].map(i=>`<span>${h(j.format(moment(i,0)))}</span>`).join('')}${HEURES.map((x,a)=>`<span>${h(hr.format(moment(0,a)).replace(' Uhr',' h'))}</span>`+[0,1,2,3,4].map(i=>`<button data-c="${i}-${a}"></button>`).join('')).join('')}</div></div><div><h3>${h(t('v2'))}</h3>${t('rows').split(';').map(x=>{const[a,b,c]=x.split('|');return`<div class="lig"><b>${h(a)}</b><span>${h(b)}</span><em>${h(c)}</em></div>`}).join('')}<h3 style="margin-top:26px">${h(t('v3'))}</h3><p class="soir">${h(t('sum'))}</p><p class="note" style="margin-top:12px">${h(t('ex'))}</p></div></div>`;
  $$('.sem button').forEach(b=>{habille(b);b.onclick=()=>{if(b.classList.contains('plein')||b.classList.contains('neuf'))return;const[i,a]=b.dataset.c.split('-').map(Number);prends(i,a);dernier='';mot(t('booked',dire(moment(i,a))));forme('mot');mesure()}});
  if(prendre){const c=libres().find(([,a])=>a>=2)||libres()[0];if(c)apres(()=>prends(...c),900)}}
 else if(n==='faq'){p.innerHTML=`<h2>${h(t('mFaq'))}</h2>`+['price','time','own','err','seo','data','not'].map(k=>`<section class="q"><button aria-expanded="false">${h(t('f_'+k))}<svg class="tr" aria-hidden="true" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg></button><div><p>${h(t(k))}</p></div></section>`).join('');
  const b=$$('.q button');b.forEach(x=>x.onclick=()=>{const o=x.getAttribute('aria-expanded')==='true';b.forEach(y=>y.setAttribute('aria-expanded',false));x.setAttribute('aria-expanded',!o);son(o?'menuf':'menu')})}
 else p.innerHTML=`<h2>${h(t('mAbout'))}</h2><p class="grand">${h(t('about'))}</p><p class="grand">${h(t('about2'))}</p><p class="liens"><a href="https://www.instagram.com/maisonsablio/" target="_blank" rel="noopener">Instagram</a><a href="mentions-legales.html">${h(t('mLegal'))}</a><a href="confidentialite.html">${h(t('mPriv'))}</a></p>`;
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
  menu.innerHTML=`<ul>${it.map((x,i)=>`<li style="--n:${i}"><button>${x[0]}</button></li>`).join('')}</ul>${lg?'':`${ACTION()}<p><a href="mentions-legales.html">${h(t('mLegal'))}</a><a href="confidentialite.html">${h(t('mPriv'))}</a></p>`}`;menu.classList.toggle('lg',lg);menu.querySelectorAll('button').forEach((x,i)=>x.onclick=()=>{son('clic');menuOuvre(null);it[i][1]()})}
 menu.classList.toggle('ok',!!b);quel=b;mb.setAttribute('aria-expanded',b===mb);lb.setAttribute('aria-expanded',b===lb);son(b?'menu':'menuf')}
mb.onclick=()=>e!=='accueil'?retour():menuOuvre(quel===mb?null:mb);lb.onclick=()=>menuOuvre(quel===lb?null:lb);document.addEventListener('pointerdown',x=>{if(quel&&!menu.contains(x.target)&&!x.target.closest('.ics'))menuOuvre(null)});
addEventListener('keydown',x=>{if(x.key==='Escape'){if(quel){const b=quel;menuOuvre(null);b.focus()}else if(parle)reduit();else if(e!=='accueil')retour()}else if(e==='galerie'&&!parle&&document.activeElement!==champ&&/^Arrow(Left|Right)$/.test(x.key))va(POS.c+(x.key==='ArrowRight'?1:-1))});

/* chaque clic retourne le sablier et envoie une onde */
document.addEventListener('pointerdown',x=>{if(x.target.closest('input,.fil,.panneau'))return;F.onde(x.clientX,x.clientY);F.retourne()});

/* ---------- textes de la page ---------- */
function textes(){const d=document.documentElement;d.lang=L;d.dir=L==='ar'?'rtl':'ltr';$('meta[name=description]').content=t('desc');let n=0;const l=s=>s.split(' ').map(m=>`<i style="--n:${n++}">${h(m)} </i>`).join('').replace(/ <\/i>$/,'</i>');$('#h1').innerHTML=`<span>${l(t('h'))}</span> <span>${l(t('h2'))}</span>`;
 $$('[data-t]').forEach(x=>x.textContent=t(x.dataset.t));$$('[data-l]').forEach(x=>x.setAttribute('aria-label',t(x.dataset.l)));champ.setAttribute('aria-label',t('ph'));$('#lb span').textContent=L;lb.setAttribute('aria-label',t('mLang')+', '+D[L]._nom);F.langue(L)}
function langue(k){L=k;try{localStorage.setItem('ms-lang',k)}catch(x){}const u=new URL(location);u.searchParams.delete('lang');history.replaceState(history.state,'',u);textes();dernier='';jeu=false;if(e==='panneau')return panneau(quoi);if(parle){etat(e);tape();puces(debut());return}etat(e);if(e==='galerie'){legende();annonce()}else{bonjour();tape()}}

/* clavier du téléphone : la page suit la hauteur vraiment visible */
const vv=window.visualViewport;function fenetre(){if(vv&&vv.scale>1.02)return;document.documentElement.style.setProperty('--hv',(vv?vv.height:innerHeight)+'px');corps.style.top=(vv?vv.offsetTop:0)+'px';mesure();lance();if(parle)bas()}
addEventListener('resize',fenetre);vv?.addEventListener('resize',fenetre);vv?.addEventListener('scroll',()=>{if(vv.scale<=1.02)corps.style.top=vv.offsetTop+'px'});

try{JSON.parse(sessionStorage.getItem(CLE)||'[]').forEach(([m,x,n])=>{m?vous(x):bulle(x,n,true);echanges.push({role:m?'user':'assistant',content:x})})}catch(x){}
textes();fenetre();etat('accueil');
/* l'entrée : la police et la première maquette d'abord, pour que rien ne bouge ni ne clignote ; 900 ms au plus */
const prete=document.fonts?.ready||Promise.resolve(),une=charge(0);[1,-1,2,-2].forEach(d=>charge(ordre[mod(d,ordre.length)]));
Promise.race([Promise.all([prete,une]),new Promise(f=>setTimeout(f,900))]).then(()=>{mesure();corps.classList.add('pret','entre');ENTRE.c=1;lance();if(calme){bonjour();tape();return}setTimeout(()=>{if(!parle&&e==='accueil')bonjour()},450);setTimeout(()=>{if(!parle&&e==='accueil')tape()},1500)});prete.then(()=>{mesure();lance()});
addEventListener('load',()=>{setTimeout(()=>(window.requestIdleCallback||setTimeout)(amorce),2400);setTimeout(()=>{[0,1,-1,2,-2].forEach(d=>charge(ordre[mod(d,ordre.length)],!tel&&d===0));const pre=[1,2,-1,-2,3].map(d=>ordre[mod(d,ordre.length)]);pre.forEach(i=>{const g=new Image;g.src=`img/v/${tel?'t':'l'}/${M[i][0]}.webp`})},900)});
})();
