(()=>{
/* Adresse de l'IA (Cloudflare Worker, dossier worker/). Vide : l'agent répond avec les réponses écrites de textes.js. */
const IA=window.SABLIO_AGENT_URL||'';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion: reduce)').matches,survolable=matchMedia('(hover:hover)').matches;
const h=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const D=window.TEXTES,B=window.BOT,{norme,moment,HEURES}=B,LOGO='<svg aria-hidden="true" viewBox="0 0 28 36"><path d="M0 0h28L14.800 18 28 36H0l13.200-18z"/></svg>';
/* langue : ?lang=, puis le choix gardé, puis celle du navigateur, sinon l'anglais */
let L='en';{const c=[new URLSearchParams(location.search).get('lang')];try{c.push(localStorage.getItem('ms-lang'))}catch(e){}c.push(...(navigator.languages||[navigator.language]).map(x=>(x||'').slice(0,2).toLowerCase()));L=c.find(x=>x&&Object.hasOwn(D,x))||'en'}
const t=(k,...a)=>D[L][k].replace(/\{(\d)\}/g,(m,i)=>a[i]),dire=d=>new Intl.DateTimeFormat(L,{weekday:'long',hour:'numeric',minute:'2-digit'}).format(d);

/* les maquettes : fichier, nom, métier, situation. Commerces imaginaires. 8 immersives, 8 colorées, 8 simples. */
const S=[['p-casa-teca','Casa Teca','hotel','room'],['p-greenhouse-cafe','Greenhouse Café','cafe','table'],['n-osteria-bruna','Osteria Bruna','resto','table'],['p-night-garden','Night Garden','fleur','order'],['p-garage-atlas','Garage Atlas','garage','quote'],['p-brick-blade','Brick & Blade','barbier','slot'],['p-riad-lune','Riad Lune','hotel','room'],['p-old-wheel','Old Wheel','fromage','order'],
['s-crumb-co','Crumb & Co','boul','order'],['s-bloom-corner','Bloom Corner','fleur','order'],['s-flowfix','FlowFix','plomb','quote'],['s-nonna-pizza','Nonna Pizza','pizza','order'],['s-nail-room','Nail Room','ongles','slot'],['s-sami-cuts','Sami Cuts','barbier','slot'],['s-prime-cuts','Prime Cuts','boucher','order'],['s-rosa-salon','Rosa Salon','coiffeur','slot'],
['p-hand-flour','Hand & Flour','boul','order'],['p-lacquer','Lacquer','ongles','slot'],['p-petal-studio','Petal Studio','fleur','order'],['p-slow-pour','Slow Pour','cafe','table'],['p-maison-claire','Maison Claire','hotel','room'],['p-the-cave','The Cave','fromage','order'],['p-plan-light','Plan & Light','archi','quote'],['p-atelier-blanc','Atelier Blanc','archi','quote']];
const PAR=8,SORT=[0,9,16,3,10,1];

/* sons : une seule famille, douce et courte. Un « toc » feutré pour les boutons, une lame de bois pour les réponses. */
let ac,sortie,br;
function prepare(){sortie=ac.createBiquadFilter();sortie.type='lowpass';sortie.frequency.value=2200;sortie.connect(ac.destination);br=ac.createBuffer(1,ac.sampleRate*.03,ac.sampleRate);const b=br.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*(1-i/b.length)}
function ton(de,a,q,d,v){const t=ac.currentTime+q,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(de,t);o.frequency.exponentialRampToValueAtTime(a,t+d*.5);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sortie);o.start(t);o.stop(t+d+.02)}
function toc(v=1,f=1){const k=f*(.97+Math.random()*.06);ton(230*k,120*k,0,.06,.05*v);const s=ac.createBufferSource(),g=ac.createGain();s.buffer=br;g.gain.value=.012*v;s.connect(g).connect(sortie);s.start()}
const lame=(f,q,v=.022)=>{ton(f,f,q,.3,v);ton(f*4,f*4,q,.05,v*.15)};
const SON={ouvre:()=>{toc(1,.9);lame(392,.06,.014);lame(587,.13,.014)},ferme:()=>toc(.9,.8),zoom:()=>toc(1,1.1),envoi:()=>toc(.9,1.35),arrivee:()=>lame(523,0),clic:()=>toc(.7),menu:()=>toc(.8,1.1),menuf:()=>toc(.7,.85),pas:i=>toc(.45,1+i*.1),reserve:()=>{lame(523,0);lame(784,.09)}};
function son(n,x){if(document.hidden||navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;try{if(!ac){ac=new AudioContext();prepare()}ac.state==='running'?SON[n](x):ac.resume().then(()=>SON[n](x))}catch(e){}}

const mots=(s,p=30,b=0)=>s.replace(/Maison Sablio/g,'Maison\u00a0Sablio').split(' ').map((m,i)=>`<span class="m" style="animation-delay:${b+i*p}ms">${h(m)} </span>`).join('');

/* ---------- l'agent ---------- */
let e=0,v=0,jeu=0,agi=false,joue=false,rate=0,rateF=0,dernier='',vue='plan',survol=false,T=[];
const fil=$('#fil'),agent=$('#agent');let Ta=0,tour=0,echanges=[];
const bas=()=>fil.scrollTop=fil.scrollHeight,long=()=>{if(!agent.classList.contains('long')){fil.querySelectorAll('.nav').forEach(x=>x.remove());fil.querySelectorAll('.dit:not(.pense) p').forEach(p=>p.textContent=p.textContent);agent.classList.add('long');poignee();bas()}},court=()=>{agent.classList.remove('long');poignee()};
/* la discussion reste gardée tant que l'onglet est ouvert : réduite ou agrandie avec la poignée */
function poignee(){$('#plier span').textContent=t(agent.classList.contains('long')?'reduire':'voirD')}
function garde(){agent.classList.toggle('hist',!!fil.querySelector('.vous'));try{sessionStorage.setItem('ms-fil',JSON.stringify([...fil.children].filter(x=>!x.matches('.nav,.pense')).map(x=>[x.matches('.vous')?1:0,(x.querySelector('p')||x).textContent])))}catch(x){}}
function bulle(){const d=document.createElement('div');d.className='dit';d.innerHTML=`<span class="av">${LOGO}</span><div><small>${h(t('lab'))}</small><p dir="auto"></p></div>`;fil.append(d);while(fil.children.length>40)fil.firstChild.remove();return d}
function vous(q){const u=document.createElement('div');u.className='vous';u.dir='auto';u.textContent=q;fil.append(u);garde()}
function choix(p){const c=$('#chips');c.innerHTML='';(p||base()).forEach(([x,f,fort],i,l)=>{const b=document.createElement(typeof f==='string'?'a':'button');b.textContent=x;if(fort&&l.findIndex(y=>y[2])===i)b.className='fort';if(typeof f==='string'){b.href=f;b.target='_blank';b.rel='noopener'}else b.onclick=()=>{court();f()};c.append(b)});c.scrollLeft=0}
function ecrit(d,s,puces){d.classList.remove('pense');d.querySelector('p').innerHTML=mots(s);choix(puces);bas();garde()}
function pense(d){d.classList.add('pense');d.querySelector('p').innerHTML='<span class="pts"><i></i><i></i><i></i></span>';$('#chips').innerHTML='';bas()}
function oublie(){tour++;clearTimeout(Ta);fil.querySelectorAll('.pense').forEach(x=>x.remove())}
function dit(s,puces,attente=0){oublie();const nav=!agent.classList.contains('long');if(nav)fil.querySelectorAll('.nav').forEach(x=>x.remove());const d=bulle();if(nav)d.classList.add('nav');if(attente&&!calme){pense(d);Ta=setTimeout(()=>{son('arrivee');ecrit(d,s,puces)},attente)}else ecrit(d,s,puces)}
function scenette(q,r,p){oublie();long();son('envoi');vous(q);dit(r,p,900)}
const IG=()=>[t('cInsta'),'https://ig.me/m/maisonsablio',1],OUVRE=()=>[t('cOpen'),()=>ouvrir(),1],PLAN=()=>[t('cPlan'),()=>volet('plan')],SUIV=()=>[t('cNext'),()=>voir(v+1)];
const ROLE=()=>[t('cRole'),()=>scenette(t('cRole'),t('role'),[PLAN(),PRIX(),IG()])],PRIX=()=>[t('cPrice'),()=>scenette(t('cPrice'),t('price'),[IG(),ROLE()])];
const base=()=>e===0?[OUVRE(),PLAN(),PRIX(),ROLE()]:[...(e===3&&vue==='plan'?[]:[PLAN()]),PRIX(),ROLE(),IG()];
const accueil=()=>dit(t('hello'));
/* joue : l'agent tient le rôle de celui du commerce affiché. Faux quand on est arrivé là en parlant de son propre métier. */
const demo=()=>{joue=true;const ty=S[v][3];scenette(t('q_'+ty),t('a_'+ty),[['👍',()=>scenette('👍',t('shopYes'),[PLAN(),SUIV()])],SUIV(),PLAN()])};

/* réponse écrite : rend [texte, propositions] et agit sur la page */
function reponse(brut){const q=norme(brut),sujet=B.sujet(q),metier=B.metier(q),c=B.creneau(q),site=/ (site|sites|website|web|webseite|sito|sablio|maquet\S*|mockup\S*|agent\S*|موقع|سابليو) /.test(q);
 if(c&&c.k>=0)return reserve(c.j,c.k);
 if(e===2&&joue&&!site&&!['time','own','err','data','exist','langs','refs','not','role','content','mock','where','ig'].includes(sujet)&&!(metier&&metier!==S[v][2])){const ty=S[v][3];if(['thanks','isai','contact','cava','bye','blague','bravo'].includes(sujet))return[t(sujet)];
  if(sujet==='price')return[t('a_quote'),[SUIV(),PRIX()]];const com=norme(t('q_'+ty)).split(' ').filter(w=>w.length>3&&q.includes(' '+w+' ')).length;if(com>1||sujet==='cal'||c)return[t('a_'+ty),[SUIV(),PLAN()]];
  if(B.oui(q)||brut==='👍')return[t('shopYes'),[PLAN(),SUIV()]];return[t('shopNo'),[SUIV(),IG()]]}
 if(c&&(c.k>=0||sujet==='cal'||e===3))return reserve(c.j,c.k);
 if(sujet==='cal'){if(!(e===3&&vue==='plan'))volet('plan',1);return[t('cal')]}
 const i=metier?S.findIndex(s=>s[2]===metier):-1;
 if(metier&&(!sujet||['hi','role','mock','exist','refs'].includes(sujet))){voir(i,1);return[t('trade',t(metier),S[i][1]),[[t('q_'+S[i][3]),demo,1],SUIV()]]}
 if(['cava','bravo','bye','blague'].includes(sujet)){const r=t(dernier===sujet?'hi':sujet);dernier=dernier===sujet?'':sujet;return[r,sujet==='blague'?[PLAN(),ROLE()]:null]}
 if(!sujet&&B.oui(q)&&q.length<16){if(e!==1)ouvrir(1);return[t('opened')]}
 /* pas compris : jamais deux fois la même phrase de suite */
 if(!sujet){const l=q.trim(),court=l.length<5||!/[aeiouy\u0600-\u06ff]/.test(l),n=court?rateF++:rate++;return[t(court?['flou','flou2'][n%2]:['unknown2','unknown3','unknown'][n%3]),n%3===2?[IG(),ROLE(),PRIX()]:[ROLE(),PRIX(),e===0?OUVRE():PLAN()]]}
 const p={price:[IG(),ROLE()],mock:e?[IG(),PRIX()]:[OUVRE(),IG()],contact:[IG()],refs:[IG()],isai:[IG(),ROLE()],thanks:null,hi:null}[sujet];
 if(metier)return[t(sujet),[[t('cSee'),()=>voir(i),1],[t('cInsta'),'https://ig.me/m/maisonsablio']]];
 return[t(sujet),p===undefined?[IG(),PRIX(),PLAN()]:p]}
/* phrase libre du visiteur : l'IA si elle est branchée, sinon les réponses écrites */
async function demande(brut){const q=brut.trim();if(!q)return;oublie();const n=tour,debut=Date.now();long();son('envoi');vous(q);const d=bulle();pense(d);
 const nq=norme(q),c=B.creneau(nq),m=B.metier(nq),agit=!IA||c&&(c.k>=0||e===3)||e!==2&&(m&&q.length<60&&!['price','time','own','data','err'].includes(B.sujet(nq)));let vraie='';
 if(!agit)try{const s=e===2&&joue?S[v]:null,k=new AbortController(),mi=setTimeout(()=>k.abort(),14000),x=await fetch(IA,{method:'POST',headers:{'Content-Type':'application/json'},signal:k.signal,body:JSON.stringify({question:q,lang:L,history:echanges.slice(-6),shop:s?{name:s[1],trade:D.en[s[2]]}:null})});clearTimeout(mi);if(x.ok)vraie=(await x.json()).answer||''}catch(x){}
 await new Promise(f=>setTimeout(f,calme?0:Math.max(0,650+Math.min(500,q.length*8)-(Date.now()-debut))));if(n!==tour)return;
 agi=false;const r=vraie?[vraie]:reponse(q);echanges.push({role:'user',content:q},{role:'assistant',content:r[0]});son('arrivee');fil.append(d);ecrit(d,r[0],r[1]);if(agi&&(sc.clientWidth<700||sc.clientHeight<470))court()}
$('#saisie').onsubmit=x=>{x.preventDefault();const c=$('#champ'),q=c.value;c.value='';$('#saisie').classList.remove('pret');demande(q)};$('#champ').oninput=x=>$('#saisie').classList.toggle('pret',!!x.target.value.trim());

/* ---------- le dossier et les maquettes ---------- */
const sc=$('#scene');$('#cartes').innerHTML=S.map((s,i)=>`<button class="c off" style="--i:${i%6}"><img ${SORT.includes(i)?'':'loading="lazy" '}src="img/m/${s[0]}.webp" alt=""></button>`).join('');const C=$$('.c');
const plus=(f,x)=>calme?f():T.push(setTimeout(f,x)),px=n=>n.toFixed(1)+'px',pose=(c,o)=>{for(const n in o)c.style.setProperty('--'+n,o[n])};
function place(phase){const W=sc.clientWidth,H=sc.clientHeight,tel=W<700,Lg=Math.min(980,W-(tel?24:64),(H-78)*16/9),n=tel?2:4,r=PAR/n,g=tel?14:16,ras=tel||H<470,dos=e?.28:H<500?.72:tel?.78:H>580&&W>1100?1.4:1.15,fy=e?H/2-42:Math.min(H/2-105*dos,tel?66:104),haut=tel?60:66,pied=ras?4:78,lg=Math.min(330,(W-(tel?40:28)-g*(n-1))/n,((H-haut-pied)/r-g)*16/9),hg=lg*9/16,z=sc.style;
 sc.classList.toggle('ras',ras);z.setProperty('--l',px(Lg));z.setProperty('--cy',px(Lg*9/32-16));z.setProperty('--fy',px(e===2?H/2+90:fy));z.setProperty('--fs',dos);z.setProperty('--o',e?'-38deg':survol?'-24deg':'0deg');
 C.forEach((c,i)=>{const k=SORT.indexOf(i),dk=k<0?2:k,m=dk-2.5,sd=196*dos/Lg,ici=Math.floor(i/PAR)===jeu;
  if(phase==='leve'||e===0){c.classList.toggle('off',k<0);if(phase==='leve')return pose(c,{x:px(m*20),y:px(fy-190*dos),r:m*3+'deg',s:sd,z:2+dk,t:dk*.02+'s'});return pose(c,{x:px((m*(survol?30:12)+14)*dos),y:px(fy-(survol?104:46)*dos+Math.abs(m)*(survol?9:4)),r:m*(survol?6.5:2.8)+'deg',s:sd,z:2+dk,t:'0s'})}
  if(e===2&&i===v){c.classList.remove('off');return pose(c,{x:'0px',y:px(-30),r:'0deg',s:1,z:45,t:'0s'})}
  c.classList.toggle('off',!ici);if(!ici)return pose(c,{x:'0px',y:px(H/2-60),r:'0deg',s:.06,z:2,t:'0s'});
  const q=i%PAR,col=q%n,li=Math.floor(q/n);pose(c,{x:px((col-(n-1)/2)*(lg+g)),y:px((li-(r-1)/2)*(hg+g)+(haut-pied)/2),r:'0deg',s:lg/Lg,z:20+q,t:(phase==='etale'?q*.04:0)+'s'})})}
function etat(n){e=n;sc.dataset.e=n;T.forEach(clearTimeout);T=[];C.forEach((c,i)=>{c.tabIndex=n===1&&Math.floor(i/PAR)===jeu?0:-1;c.classList.toggle('vu',n===2&&i===v);pose(c,{rx:'0deg',ry:'0deg'})});const p=$('#prise');p.tabIndex=n>1?-1:0;p.setAttribute('aria-expanded',n===1);p.setAttribute('aria-label',n?t('fermer'):t('cOpen'))}
function ouvrir(muet){stop();agi=true;survol=false;son('ouvre');jeu=0;etat(1);place('leve');plus(()=>place('etale'),280);onglets($('#styles'),jeu);if(!muet){court();dit(t('opened'))}}
function ranger(){son('ferme');survol=false;etat(0);place('leve');plus(()=>place(),360);court();accueil()}
function style(k){jeu=k;son('clic');etat(1);place('etale');onglets($('#styles'),k)}
function voir(i,muet){stop();agi=true;joue=!muet;v=(i+S.length)%S.length;jeu=Math.floor(v/PAR);son('zoom');etat(2);place();onglets($('#styles'),jeu);const s=S[v],im=C[v].firstElementChild,gd='img/maquettes/'+s[0]+'.webp';im.loading='eager';if(!im.src.endsWith(gd)){const g=new Image();g.src=gd;g.decode().then(()=>im.src=gd).catch(()=>{})}$('#nom').innerHTML=h(s[1])+` <span>${h(t('concept'))}, ${h(t(s[2]))}</span>`;if(!muet){court();dit(t('shop',s[1]),[[t('q_'+s[3]),demo,1],SUIV()])}}
function retour(){son('ferme');const i=v;etat(1);place();C[i].focus({preventScroll:true});court();dit(t('back'))}
const prise=$('#prise');prise.onclick=()=>e?ranger():ouvrir();prise.onmouseenter=()=>{if(!e&&survolable){survol=true;place()}};prise.onmouseleave=()=>{if(!e&&survol){survol=false;place()}};
C.forEach((c,i)=>{c.onclick=()=>{if(e===1)voir(i)};if(survolable&&!calme){c.onpointermove=x=>{if(e!==1&&e!==2)return;const b=c.getBoundingClientRect(),a=e===1?9:3;pose(c,{ry:((x.clientX-b.left)/b.width-.5)*a+'deg',rx:-((x.clientY-b.top)/b.height-.5)*a+'deg'})};c.onpointerleave=()=>pose(c,{rx:'0deg',ry:'0deg'})}});
$('#av').onclick=()=>voir(v-1);$('#ap').onclick=()=>voir(v+1);$('#x').onclick=retour;$('#xd').onclick=ranger;
/* glisser du doigt pour changer de maquette ou de style */
let x0=null;sc.addEventListener('touchstart',x=>x0=x.touches[0].clientX,{passive:true});sc.addEventListener('touchend',x=>{if(x0!==null){const d=x.changedTouches[0].clientX-x0,p=d<0?1:-1;if(Math.abs(d)>50){if(e===2)voir(v+p);else if(e===1&&jeu+p>=0&&jeu+p<3)style(jeu+p)}}x0=null});
$('#plier').onclick=()=>{son('clic');agent.classList.contains('long')?court():long()};$('#champ').addEventListener('focus',()=>agent.classList.contains('hist')&&long());
$('.logo').onclick=x=>{if(x.ctrlKey||x.metaKey||x.shiftKey)return;x.preventDefault();if(e)fermeVolet();else court()};

/* onglets avec un fond qui glisse */
function onglets(o,k){const b=[...o.querySelectorAll('button')],g=o.querySelector('.g2');if(!b[k]||!g)return;b.forEach((x,i)=>x.setAttribute('aria-pressed',i===k));g.style.width=b[k].offsetWidth+'px';g.style.transform=`translateX(${b[k].offsetLeft}px)`}
const faitOnglets=(o,noms,f)=>{o.innerHTML='<i class="g2"></i>'+noms.map(n=>`<button>${h(n)}</button>`).join('');o.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>f(i))};

/* ---------- le volet ---------- */
let P=[],plein={},ongl=0;const apres=(f,x)=>P.push(setTimeout(f,calme?0:x));function stop(){P.forEach(clearTimeout);P=[]}
const depart=()=>({'0-1':['Sofia',0],'0-3':['Marco',2],'1-0':['Lina',1],'1-2':['Noah',3],'2-1':['Adam',0],'2-4':['Sofia',3],'3-0':['Karim',2],'3-2':['Lina',1],'4-1':['Marco',0],'4-3':['Zoé',3]});
function volet(n,muet){stop();agi=true;vue=n;etat(3);place();son('zoom');const vh=$('#vh'),vc=$('#vc');vc.scrollTop=0;
 if(n==='plan'){plein=depart();vh.className='ong';faitOnglets(vh,[t('t1'),t('t2'),t('t3'),t('t4')],i=>{son('clic');court();outil(i)});outil(0);if(!muet){court();dit(t('cal'))}return}
 vh.className='';vh.innerHTML=`<h2>${h(t(n==='faq'?'mFaq':'mAbout'))}</h2>`;
 if(n==='faq'){vc.innerHTML=['price','time','own','err','data','not'].map(k=>`<section class="q"><button aria-expanded="false">${h(t('f_'+k))}<svg class="f" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 4v12M4 10h12"/></svg></button><div><p>${h(t(k))}</p></div></section>`).join('');const b=vc.querySelectorAll('button');b.forEach(x=>x.onclick=()=>{const o=x.getAttribute('aria-expanded')==='true';b.forEach(y=>y.setAttribute('aria-expanded',false));x.setAttribute('aria-expanded',!o);son(o?'menuf':'menu')})}
 else vc.innerHTML=`<p class="ap">${h(t('about'))}</p><div class="tr">${t('steps').split(';').map((x,i)=>{const[a,b]=x.split('|');return`<div style="background:${['#d9e8ff','#ffe9c2','#d8f1de'][i]}"><b>${h(a)}</b><span>${h(b)}</span></div>`}).join('')}</div>`;
 if(!muet){court();dit(t('hi'))}}
function fermeVolet(){stop();son('ferme');etat(0);place();court();accueil()}$('#xv').onclick=fermeVolet;
const entete=k=>`<p class="note"><span>${h(t(k))}</span><i>${h(t('ex'))}</i></p>`;
function outil(k){stop();ongl=k;const vc=$('#vc');onglets($('#vh'),k);$('#vh').children[k+1].scrollIntoView({block:'nearest',inline:'nearest'});
 if(k===0){const j=new Intl.DateTimeFormat(L,{weekday:'short'}),hr=new Intl.DateTimeFormat(L,{hour:'numeric'});
  vc.innerHTML=entete('d1')+`<div class="sem"><span></span>${[0,1,2,3,4].map(i=>`<span>${h(j.format(moment(i,0)))}</span>`).join('')}${HEURES.map((x,a)=>`<span>${h(hr.format(moment(0,a)).replace(' Uhr',' h'))}</span>`+[0,1,2,3,4].map(i=>`<button data-c="${i}-${a}"></button>`).join('')).join('')}</div><ol class="pas">${t('st').split('|').map(x=>`<li>${h(x)}</li>`).join('')}</ol>`;
  vc.querySelectorAll('.sem button').forEach(b=>{const[i,a]=b.dataset.c.split('-').map(Number);habille(b);b.onclick=()=>{if(b.classList.contains('plein'))return;court();const r=reserve(i,a);dit(r[0],r[1],1500)}});
  if(!plein['3-3'])apres(()=>remplir(3,3,'Emma'),1300)}
 else if(k===1)vc.innerHTML=entete('d2')+t('rows').split(';').map((x,i)=>{const[a,b,c]=x.split('|');apres(()=>son('pas',i),500+i*420);return`<div class="lig" style="animation-delay:${.5+i*.42}s"><b>${h(a)}</b><span>${h(b)}</span><em class="k${[2,0,1][i]}">${h(c)}</em></div>`}).join('');
 else if(k===2){vc.innerHTML=entete('d3')+'<div class="bulles"></div>';const z=vc.lastElementChild,b=(x,c,m)=>apres(()=>{z.insertAdjacentHTML('beforeend',`<p class="bu ${c}">${h(x)}</p>`);son(c?'arrivee':'envoi')},m);b(t('remind'),'',600);b(t('remindOk'),'moi',2100)}
 else{vc.innerHTML=entete('d4')+t('sum').split(';').map(x=>{const[a,b]=x.split('|');return`<div class="soir"><span>${h(a)}</span><b data-n="${b}">0</b></div>`}).join('');vc.querySelectorAll('[data-n]').forEach((b,i)=>{const n=+b.dataset.n;for(let x=1;x<=n;x++)apres(()=>{b.textContent=x},600+i*350+900*(1-Math.pow(1-x/n,.5)))})}}
function habille(b){const p=plein[b.dataset.c],d=moment(...b.dataset.c.split('-').map(Number));b.className=p?'plein '+(p[1]===9?'neuf':'k'+p[1]):'';b.textContent=p?p[0]:'+';b.setAttribute('aria-label',p?dire(d)+', '+p[0]:dire(d));b.setAttribute('aria-disabled',!!p)}
function remplir(i,a,nom){stop();agi=true;const cle=i+'-'+a,b=$(`#vc [data-c="${cle}"]`),l=$$('#vc .pas li');plein[cle]=[nom,9];if(!b)return;l.forEach(x=>x.className='');b.classList.add('cherche');l.forEach((x,k)=>{apres(()=>x.className='en',k*420);apres(()=>{x.className='fait';if(k===2){$$('#vc .sem button').forEach(habille);son('reserve')}else son('pas',k)},k*420+360)})}
/* réserve dans l'agenda d'exemple ; si c'est pris, propose le créneau libre le plus proche */
function reserve(i,a){if(!(e===3&&vue==='plan'))volet('plan',1);else if(ongl!==0)outil(0);
 const libre=Array.from({length:25},(x,n)=>[n%5,Math.floor(n/5)]).filter(([x,y])=>!plein[x+'-'+y]);if(!libre.length)return[t('cal')];
 if(a<0)a=(libre.find(p=>p[0]===i)||[i,0])[1];
 if(plein[i+'-'+a]){const p=libre.sort((x,y)=>(x[0]!==i)-(y[0]!==i)||Math.abs(x[0]-i)-Math.abs(y[0]-i)||Math.abs(x[1]-a)-Math.abs(y[1]-a))[0];return[t('taken',cap(dire(moment(i,a))),cap(dire(moment(...p)))),[[cap(dire(moment(...p))),()=>{const r=reserve(...p);dit(r[0],r[1],1500)},1],IG()]]}
 remplir(i,a,'Emma');return[t('booked',dire(moment(i,a))),[IG(),PRIX()]]}

/* ---------- le menu ---------- */
const menu=$('#menu'),mb=$('#mb');
function remplitMenu(lang){const it=lang?Object.keys(D).map(k=>[`<span lang="${k}">${h(D[k]._nom)}</span>${k===L?'<span class="droite">✓</span>':''}`,()=>langue(k)]):[['mProj',()=>{if(e!==1)ouvrir()}],['mPlan',()=>volet('plan')],['mFaq',()=>volet('faq')],['mAbout',()=>volet('about')]].map(([k,f])=>[$('#icones').content.getElementById('i-'+k).innerHTML+`<span>${h(t(k))}</span>`,f,k]);
 menu.innerHTML=`<ul><i class="gl"></i>${it.map((x,i)=>`<li style="--n:${i}"><button>${x[0]}</button></li>`).join('')}</ul>${lang?'':`<div class="pieds"><a href="mentions-legales.html">${h(t('mLegal'))}</a><a href="confidentialite.html">${h(t('mPriv'))}</a></div>`}`;
 const g=menu.querySelector('.gl');menu.querySelectorAll('li').forEach((l,i)=>{const b=l.firstElementChild,va=()=>{g.style.opacity=1;g.style.transform=`translateY(${l.offsetTop}px)`};l.onmouseenter=va;b.onfocus=va;b.onclick=x=>{x.stopPropagation();son('clic');ouvreMenu(false);it[i][1]()}});menu.querySelector('ul').onmouseleave=()=>g.style.opacity=0}
const lb=$('#lb');let quel=null;
function ouvreMenu(b){const o=!!b;if(!o&&!quel)return;if(o)remplitMenu(b===lb);menu.classList.toggle('ok',o);menu.classList.toggle('lg',b===lb);quel=b||null;mb.setAttribute('aria-expanded',b===mb);lb.setAttribute('aria-expanded',b===lb);son(o?'menu':'menuf')}
[mb,lb].forEach(b=>b.onclick=x=>{x.stopPropagation();ouvreMenu(quel===b?null:b)});document.addEventListener('click',x=>{if(!menu.contains(x.target))ouvreMenu(false)});
addEventListener('keydown',x=>{if(x.key==='Escape'){if(menu.classList.contains('ok')){const b=quel;ouvreMenu(false);b.focus()}else if(agent.classList.contains('long'))court();else if(e===3)fermeVolet();else if(e===2)retour();else if(e===1)ranger()}else if(e===2&&document.activeElement!==$('#champ')){const s=L==='ar'?-1:1;if(x.key==='ArrowRight')voir(v+s);else if(x.key==='ArrowLeft')voir(v-s)}});

/* ---------- textes de la page ---------- */
let Tt=0;
function titre(){clearInterval(Tt);const l=t('rot').split('|'),t1=$('#h1');let i=0;t1.innerHTML=mots(t('h'),50)+`<span class="m" style="animation-delay:.18s"><span class="tour">${h(l[0])}</span></span><b>${mots(t('h2'),50,260)}</b>`;t1.setAttribute('aria-label',`${t('h')} ${l.join(', ')} ${t('h2')}`);const r=$('.tour');if(!calme)Tt=setInterval(()=>{if(e||document.hidden)return;i=(i+1)%l.length;r.classList.add('part');setTimeout(()=>{r.textContent=l[i];r.style.transition='none';r.style.translate='0 12px';r.offsetWidth;r.style.transition='';r.style.translate='';r.classList.remove('part')},260)},2400)}
function textes(){const d=document.documentElement;d.lang=L;d.dir=L==='ar'?'rtl':'ltr';$('meta[name=description]').content=t('desc');try{localStorage.setItem('sablio-lang',L)}catch(x){}
 $$('[data-t]').forEach(x=>x.textContent=t(x.dataset.t));$$('[data-l]').forEach(x=>x.setAttribute('aria-label',t(x.dataset.l)));$('#nb').textContent=S.length+' '+t('mq');mb.setAttribute('aria-label',t('menu'));$('#lb span').textContent=L.toUpperCase();poignee();lb.setAttribute('aria-label',t('mLang')+', '+D[L]._nom);$('#champ').placeholder=t('ph');$('#champ').setAttribute('aria-label',t('ph'));C.forEach((c,i)=>c.setAttribute('aria-label',S[i][1]+', '+t(S[i][2])));faitOnglets($('#styles'),[t('s1'),t('s2'),t('s3')],style);onglets($('#styles'),jeu);titre()}
function langue(k){L=k;try{localStorage.setItem('ms-lang',k)}catch(x){}const u=new URL(location);u.searchParams.delete('lang');history.replaceState(null,'',u);textes();oublie();court();if(e===3)volet(vue);else if(e===2)voir(v);else{etat(e);e?dit(t('opened')):accueil()}}
try{JSON.parse(sessionStorage.getItem('ms-fil')||'[]').forEach(([m,x])=>{if(m)vous(x);else bulle().querySelector('p').textContent=x;echanges.push({role:m?'user':'assistant',content:x})})}catch(x){}
textes();garde();etat(0);place();const recale=()=>{onglets($('#styles'),jeu);if(e===3&&vue==='plan')onglets($('#vh'),ongl)};new ResizeObserver(()=>{place();recale()}).observe(sc);document.fonts?.ready.then(recale);calme?accueil():setTimeout(()=>{if(!fil.querySelector('.nav')&&!agent.classList.contains('long'))accueil()},800);
})();
