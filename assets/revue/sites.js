/* Les maquettes téléphone : de vraies pages dessinées pour un écran de 390 px, le sujet de la photo toujours entier, le texte fin.
   SITES.page(cle) donne le HTML (vu en plein écran), SITES.polices() charge leurs polices.
   Les images des téléphones (img/v/t) sont des captures de ces mêmes pages. Commerces imaginaires. */
window.SITES=(()=>{
const HG="'Host Grotesk'",SE=x=>`<em>${x}</em>`,ph=(s='')=>`<div class="ph"${s?` style="${s}"`:''}></div>`,
 bo=(x,c='',f=1)=>`<span class="bo ${c}">${x}${f?'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>':''}</span>`,
 tx=(t,p,b,c='')=>`<div class="tx ${c}"><p class="ti">${t}</p><p class="de">${p}</p><div class="ac">${b}</div></div>`,li=x=>`<span class="li">${x}</span>`;
/* g : gabarit · l : logo · ls : écriture du logo · c : fond · e : encre · h : le contenu */
const S={
alto:{g:'bas',l:'ALTO',ls:`font:400 18px ${HG};letter-spacing:.16em`,c:'#02222c',f:HG,h:ph()+tx('La côte se découvre depuis la mer.','Location de bateaux avec skipper au départ de Cannes.',bo('Découvrir la flotte'))},
derive:{g:'haut',l:'Dérive',ls:`font:italic 800 23px ${HG};letter-spacing:-.05em`,c:'#a3b8bd',e:'#0b0b0b',f:HG,h:tx('Des planches nées à Biarritz.','Façonnées à la main, une à une.',bo('Voir les planches'))+ph()},
houle:{g:'haut',l:'houle.',ls:`font:400 21px ${HG};letter-spacing:-.03em`,c:'#053d48',f:HG,h:tx('Votre première '+SE('vague.'),'Cours de surf à Biarritz, du débutant au confirmé.',bo('Réserver un cours','',0),'mil')+ph()},
'garage-atlas':{g:'bas',l:'Garage Atlas',c:'#0c0b0a',h:ph()+tx('Trust needs servicing too.','All-makes mechanics in East London. A clear quote before every job.',bo('Get a quote')+li('Find us'))},
'greenhouse-cafe':{g:'arche',l:'Greenhouse Café',c:'#1c2a1f',h:ph()+tx('Breakfast in the '+SE('garden.'),'A café among the plants, open from early morning.',bo('Book a table'),'mil')},
'casa-teca':{g:'bas',l:'Casa Teca',c:'#1a0c05',h:ph()+tx('Wake up '+SE('slowly.'),'A small hotel with warm wooden rooms and a quiet garden.','<div class="dates"><span><small>Arrival</small>Friday</span><span><small>Departure</small>Sunday</span>'+bo('Check')+'</div>')},
brasa:{g:'bas',l:'Brasa',c:'#0b0402',h:ph()+tx('Wood-fired, since day one.','Neapolitan pizza baked in a wood oven in ninety seconds.',bo('Order','',0)+li('See the menu'),'mil')},
'atelier-ondes':{g:'plan',l:'Atelier Ondes',c:'#ece3d7',e:'#2a1a11',h:ph()+tx('Von Hand gemacht, für lange gemacht.','Steinzeug-Keramik, gedreht in Hamburg.',bo('Kurs buchen','carre',0)+li('Stücke ansehen'))},
'hand-flour':{g:'carte',l:'Hand &amp; Flour',h:ph()+tx('Made by '+SE('hand,')+' every day.','A small bakery where everything is shaped by hand.',bo('Book a class')+li('Visit the bakery'))},
'lalla-nour':{g:'bas',l:'Lalla Nour',c:'#0a0a08',h:ph()+tx('Le jour où tout le monde vous regarde.','Négafa à Lyon. Tenues, bijoux et cortège pour votre mariage.',bo('Réserver un essayage'))},
levain:{g:'bas',l:'Levain',c:'#15171b',h:ph()+tx('Good bread '+SE('takes')+' time.','Stone-milled flour, wild yeast and a long night of rest.',bo('Reserve a loaf')+li('Our flours'))},
'maison-boucle':{g:'bas verre',l:'Maison Boucle',c:'#17110e',h:ph()+tx('Curls that '+SE('stay')+' yours.','Curly and wavy hair specialists. We cut dry, curl by curl.',bo('Book a consultation'))},
'maison-fauve':{g:'haut',l:'Maison Fauve',c:'#2a1512',h:tx('A scent that feels like you.','Three questions, and we pick the bottles for you to try in store.',bo('Find mine'),'mil')+ph()},
'slow-pour':{g:'carte dessous',l:'Slow Pour',h:tx('Coffee, '+SE('slowly')+' made.','Single-origin beans, roasted in small batches.',bo('Order ahead')+li('Our beans'))+ph()},
sel:{g:'bas verre',l:'sel',c:'#1d0a02',h:ph()+tx('Una mesa, toda una noche.','Cocina de temporada y bodega corta en el centro de Madrid.',bo('Reservar mesa'))},
'plan-light':{g:'ligne',l:'Plan &amp; Light',c:'#f6f5f2',e:'#141414',h:tx('Space, light, '+SE('nothing')+' more.','Renovations and extensions with clean lines and natural light.',bo('Book a first meeting'))+ph()},
'pink-hour':{g:'carte',l:'Pink Hour',c:'#f8f3f1',h:ph()+tx('A small '+SE('luxury,')+' every week.','A quiet nail studio. One hour, just for you.',bo('Book your hour')+'<span class="tons"><i style="background:#e8478f"></i><i style="background:#f3b9c6"></i><i style="background:#b3202e"></i></span>')},
'studio-arno':{g:'haut',l:'Studio Arno',c:'#d3cfca',e:'#1b1a18',h:tx('Homes that '+SE('breathe.'),'Interior architecture for apartments and family houses.',bo('Talk about your project'))+ph()},
'the-counter':{g:'bas verre',l:'The Counter',c:'#14150f',h:ph()+tx('Your table is '+SE('ready.'),'Brunch, good coffee and long afternoons.','<span class="heures"><b>12:30</b><b class="oui">1:00</b><b>1:30</b></span>'+bo('Book a table'))},
'saveurs-fes':{g:'net pied',l:'Saveurs de Fès',co:'#1b7f4f',h:tx('Le repas dont vos invités <b>parleront encore.</b>','Pastilla, tajines, couscous et pâtisseries pour vos mariages et vos fêtes.',bo('Demander un devis')+bo('Voir les menus','vide',0),'mil')+ph()},
'sami-cuts':{g:'net',l:'Sami Cuts',co:'#141414',h:tx('Sharp cut, no waiting.','Fades, scissor cuts and beard trims.',bo('Book a slot')+bo('See services','vide',0))+'<div class="jour"><p><b>Tuesday</b><span>Tue → Sat</span></p>'+[['9 am','Cut','b'],['10 am','Cut + beard','v'],['11 am','Beard','o'],['2 pm','Kids','m'],['3 pm','Cut','n','booked by the agent'],['4 pm','Cut + beard','v'],['5 pm','','l']].map(([a,b,c,d])=>`<div><span>${a}</span><span class="${c}">${b}${d?`<small>${d}</small>`:''}</span></div>`).join('')+'</div>'},
'nonna-pizza':{g:'net',l:'Nonna Pizza',co:'#e0461e',h:tx('Your pizza, <b>ready when you arrive.</b>','Order by message, choose a time, pick it up hot.',bo('Order now')+bo('See the menu','vide',0))+'<div class="ph"><div class="nt">2 margheritas, 1 diavola<span>ready at 7:40 pm, pickup</span></div></div>'},
oree:{g:'bas',l:'ORÉE',ls:`font:300 19px ${HG};letter-spacing:.12em`,c:'#12110a',f:HG,fin:1,h:ph()+tx('Un jardin qui vit au fil des saisons.','Conception et aménagement de jardins en Provence.',bo('Parler de mon projet'))},
pivoine:{g:'haut',l:'pivoine',ls:`font:300 20px ${HG};letter-spacing:-.02em`,c:'#3f7bad',f:HG,fin:1,h:tx('Des fleurs fraîches, au fil des saisons.','Artisan fleuriste à Lyon.',bo('Choisir un bouquet','',0),'mil')+ph()},
'the-cave':{g:'carte',l:'The Cave',h:ph()+tx('Down in the '+SE('cellar.'),'Whole wheels resting on wooden shelves.',bo('Join the club')+li('Our cheeses'))},
flowfix:{g:'net',l:'FlowFix',co:'#1f5fd6',h:tx('A leak? <b>We’re on it.</b>','Leaks, boilers and blocked drains. Send a photo, get a time slot back.',bo('Send a photo')+bo('Call','vide',0))+ph()},
'prime-cuts':{g:'net',l:'Prime Cuts',co:'#a3262a',h:tx('Your order, <b>cut and ready.</b>','Tell us what you are cooking, we prepare the cuts.',bo('Order for pickup')+bo('The counter','vide',0))+ph()}};
const CSS=`
.site{--p:56%;position:absolute;left:0;top:0;width:390px;height:var(--hs,844px);transform:scale(var(--ks,1));transform-origin:0 0;overflow:hidden;background:var(--c,#f6f4f0);color:var(--e,#fff);font:400 15px/1.45 Inter,system-ui,sans-serif;letter-spacing:-.005em;text-transform:none;text-align:left;direction:ltr;-webkit-font-smoothing:antialiased}
.site em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;font-size:1.09em;letter-spacing:-.015em}
.site .na{position:absolute;z-index:3;left:24px;right:20px;top:var(--sh,54px);height:44px;display:flex;align-items:center;gap:8px}.site .lo{font-size:17px;font-weight:600;letter-spacing:-.025em}.site .na small{display:var(--co1,none);margin-top:2px;font:400 12px/1 Inter,sans-serif;opacity:.7}
.site .me{display:var(--me,grid);gap:6px;margin-left:auto;width:24px;padding:4px 0}.site .me:before,.site .me:after{content:"";height:1.6px;border-radius:2px;background:currentColor}
.site .ph{position:absolute;overflow:hidden}.site .ph img{display:block;width:100%;height:100%;object-fit:cover}
.site .ti{font-weight:500;font-size:34px;line-height:1.07;letter-spacing:-.045em;text-wrap:balance}.site .de{margin:12px 0 20px;max-width:300px;opacity:.78;text-wrap:pretty}
.site .ac{display:flex;align-items:center;flex-wrap:wrap;gap:12px 20px}.site .bo{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 20px;border-radius:99px;background:#fff;color:#111;font-size:14.5px;font-weight:500;letter-spacing:-.01em;white-space:nowrap}.site .bo svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.site .li{font-size:14.5px;font-weight:500}
.site .mil{text-align:center}.site .mil .de{margin-inline:auto}.site .mil .ac{justify-content:center}
.site .tx{position:absolute;z-index:2;left:24px;right:24px}
/* photo en haut, le texte dessous, sur la teinte de la photo */
.site.bas .ph{inset:0 0 auto;height:calc(100% - 300px);-webkit-mask:linear-gradient(#000 74%,#0000);mask:linear-gradient(#000 74%,#0000)}.site.bas .tx{bottom:38px}.site.bas:before{content:"";position:absolute;z-index:1;inset:0 0 auto;height:130px;background:linear-gradient(#0006,#0000)}
/* le texte en haut, la photo dessous */
.site.haut .tx{top:calc(var(--sh,54px) + 66px)}.site.haut .ph{inset:auto 0 0;height:calc(100% - 300px);-webkit-mask:linear-gradient(#0000,#000 26%);mask:linear-gradient(#0000,#000 26%)}
.site.derive .ph{height:calc(100% - 316px);-webkit-mask:linear-gradient(#0000,#000 30px);mask:linear-gradient(#0000,#000 30px)}.site:is(.derive,.studio-arno) .bo{background:#0f0f0e;color:#fff}
.site.houle .ph{height:calc(100% - 250px)}.site.houle .ti{font-size:42px;font-weight:400;line-height:1}.site.houle em{display:block;font-size:1.16em}
.site.pivoine .ph{height:calc(100% - 230px)}.site.studio-arno .ph{height:calc(100% - 270px)}.site.maison-fauve .ph{height:calc(100% - 330px);-webkit-mask:linear-gradient(#0000,#000 12%);mask:linear-gradient(#0000,#000 12%)}
.site.fin .ti{font-weight:300}
/* le menu dans une capsule de verre, comme sur la version ordinateur */
.site.verre .na{left:16px;right:16px;padding:0 14px 0 16px;border-radius:99px;background:#1a120c5c;box-shadow:inset 0 0 0 1px #ffffff24;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
/* photo dans une arche */
.site.arche .ph{left:44px;right:44px;top:calc(var(--sh,54px) + 60px);bottom:308px;border-radius:151px 151px 20px 20px}.site.arche .tx{bottom:44px}.site.arche .bo{background:#efe9da}
/* photo pleine largeur, bords droits */
.site.plan .ph{inset:calc(var(--sh,54px) + 54px) 0 262px}.site.plan .tx{bottom:42px}.site .carre{border-radius:3px;background:#2a1a11;color:#fff}.site.plan .li{border-bottom:1px solid;line-height:1.5}
.site.ligne .tx{top:calc(var(--sh,54px) + 74px)}.site.ligne .ti{font-size:38px}.site.ligne .ph{inset:auto 0 0;height:calc(100% - 372px)}
/* pages claires : la photo en carte */
.site:is(.carte,.net,.ligne){color:#141414}.site:is(.carte,.net){display:flex;flex-direction:column;gap:28px;padding:calc(var(--sh,54px) + 56px) 14px 40px}.site:is(.carte,.net) .tx{position:static;padding:0 10px}.site:is(.carte,.net) .ph{position:relative;flex:1;min-height:0;border-radius:26px}.site:is(.carte,.ligne) .bo{background:#141414;color:#fff}.site.carte .ti{font-size:36px}.site.dessous{padding-bottom:14px;padding-top:calc(var(--sh,54px) + 70px)}.site.dessous .ph{border-radius:26px 26px 40px 40px}
/* commerces de quartier : une couleur vive, une écriture grasse */
.site.net{--c:#fff;padding-bottom:14px;padding-top:calc(var(--sh,54px) + 68px);font-family:"Plus Jakarta Sans",system-ui,sans-serif}.site.net .lo{display:flex;align-items:center;gap:9px;font-weight:800;letter-spacing:-.035em}.site.net .lo i{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:var(--co);color:#fff;font-style:normal;font-size:14px}.site.net .ti{font-weight:800;font-size:33px;letter-spacing:-.045em;word-spacing:.05em}.site.net .ti b{font-weight:800;color:var(--co)}.site.net .de{font-weight:500;opacity:.66}.site.net .bo{border-radius:13px;background:var(--co);color:#fff;font-weight:700;font-size:14px;letter-spacing:-.02em}.site.net .ac{gap:8px}.site.net .vide{background:none;color:#141414;box-shadow:inset 0 0 0 1px #00000024}.site.net .ph{border-radius:26px 26px 40px 40px}.site.net.mil .ac{justify-content:center}
.site.pied{padding-inline:0;padding-bottom:0}.site.pied .tx{padding:0 24px}.site.pied .ph{border-radius:0}
.site .nt{position:absolute;left:14px;top:14px;padding:10px 14px;border-radius:15px;background:#fff;font-size:13px;font-weight:700;line-height:1.35;box-shadow:0 10px 26px #0003}.site .nt span{display:block;font-size:11.5px;font-weight:500;color:#777}
/* les petits morceaux d'un vrai site : dates, heures, teintes, agenda */
.site .dates{display:flex;align-items:center;width:100%;padding:6px;border-radius:20px;background:#ffffff1f;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}.site .dates>span:not(.bo){flex:1;padding:0 12px;font-size:14.5px;font-weight:500;line-height:1.3}.site .dates small{display:block;font-size:11.5px;font-weight:400;opacity:.66}.site .dates .bo{height:48px;border-radius:15px}
.site .heures{display:flex;gap:6px;width:100%}.site .heures b{flex:none;padding:8px 15px;border-radius:99px;font-size:13.5px;font-weight:500;box-shadow:inset 0 0 0 1px #ffffff40}.site .heures .oui{background:#ffffff26;box-shadow:inset 0 0 0 1px #fff}
.site.casa-teca .tx{margin-bottom:var(--ag,0px)}
.site .tons{display:flex;gap:7px}.site .tons i{width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 1px #0000000f}
.site .jour{flex:1;min-height:0;display:flex;flex-direction:column;gap:7px;padding:16px 14px 18px;border-radius:26px 26px 40px 40px;background:#f6f5f3;font-size:13px;font-weight:700}.site .jour p{display:flex;justify-content:space-between;padding:0 4px 4px;font-size:15px}.site .jour p span{font-size:12.5px;font-weight:500;color:#8b8781}.site .jour>div{flex:1;min-height:0;display:flex;gap:8px;align-items:stretch}.site .jour>div>span{display:flex;align-items:center}.site .jour>div>span:first-child{width:44px;font-size:12px;font-weight:500;color:#8b8781}.site .jour>div>span:last-child{flex:1;gap:8px;padding:0 14px;border-radius:12px}.site .jour small{margin-left:auto;font-size:11.5px;font-weight:500;opacity:.72}
.site .jour .b{background:#dcebff;color:#1446a0}.site .jour .v{background:#e0f3e4;color:#1f6b33}.site .jour .o{background:#f6e6d5;color:#7a4415}.site .jour .m{background:#efe4fa;color:#6a2f99}.site .jour .n{background:#141414;color:#fff}.site .jour .l{box-shadow:inset 0 0 0 1.5px #0000000d}`;
let pret=false;const style=()=>{if(pret)return;pret=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)};
let pol=false;const polices=()=>{style();if(pol)return;pol=true;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Instrument+Serif:ital@1&family=Plus+Jakarta+Sans:wght@500;700;800&family=Host+Grotesk:ital,wght@0,300;0,400;0,500;1,800&display=swap';document.head.append(l)};
const page=(k,note='')=>{style();const m=S[k];if(!m)return'';const net=/net/.test(m.g);
 return`<div class="site ${m.g} ${k}${m.fin?' fin':''}" style="${m.c?`--c:${m.c};`:''}${m.e?`--e:${m.e};`:''}${m.co?`--co:${m.co};`:''}"><div class="na"${m.e?` style="color:${m.e}"`:''}><span class="lo" style="${m.ls||''}">${net?`<i>${m.l[0]}</i>`:''}${m.l}</span><small>${note}</small><i class="me"></i></div>${m.h.replace(/<div class="ph"([^>]*)>/,`<div class="ph"$1><img src="img/v/h/${k}.webp?v=2" alt="" decoding="sync" draggable="false">`).replace('class="ti"',m.f?`class="ti" style="font-family:${m.f};font-weight:${m.fin?300:400}"`:'class="ti"')}</div>`};
/* clair : la page a un fond clair en haut, la croix y est foncée */
return{page,polices,style,cles:Object.keys(S),clair:k=>!!S[k]&&(/carte|net|ligne/.test(S[k].g)||!!S[k].e),a:k=>!!S[k]}})();
