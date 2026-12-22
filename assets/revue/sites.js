/* Les maquettes en plein écran sur téléphone : de vraies pages, pas des images. Le texte reste net et la page s'adapte à l'écran.
   Dessinées pour 390 px de large, puis mises à l'échelle. SITES.page(cle) donne le HTML, SITES.polices() charge leurs polices.
   Commerces imaginaires, sauf mention contraire. */
window.SITES=(()=>{
const F='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',HG='"Host Grotesk"';
/* l : logo · t : titre · p : phrase · b : bouton · x : place de la photo · v : voile sur la photo · g : teinte autour de la photo
   genre : plein (photo entière), bas (photo en haut, texte sur la teinte), haut (texte en haut), carte (photo en carte), net (carte, écriture grasse) */
const S={
alto:{g:'bas',l:'ALTO',ls:'font:400 18px '+HG+';letter-spacing:.16em',c:'#01161e',f:HG,t:'La côte se découvre depuis la mer.',p:'Location de bateaux avec skipper au départ de Cannes.',b:'Découvrir la flotte'},
derive:{g:'haut',sombre:1,l:'Dérive',ls:'font:italic 800 23px '+HG+';letter-spacing:-.05em',c:'#a2b7bc',f:HG,x:'62% 0',t:'Des planches nées à Biarritz.',p:'Façonnées à la main, une à une.',b:'Voir les planches'},
houle:{g:'haut',l:'houle.',ls:'font:400 20px '+HG+';letter-spacing:-.03em',c:'#053d48',f:HG,mil:1,t:'Votre première <em>vague.</em>',p:'Cours de surf à Biarritz, du débutant au confirmé.',b:'Réserver un cours'},
oree:{g:'bas',l:'ORÉE',ls:'font:300 18px '+HG+';letter-spacing:.12em',c:'#0d0b05',f:HG,t:'Un jardin qui vit au fil des saisons.',p:'Conception et aménagement de jardins en Provence.',b:'Parler de mon projet'},
pivoine:{g:'haut',l:'pivoine',ls:'font:300 19px '+HG+';letter-spacing:-.02em',c:'#407cae',f:HG,mil:1,fin:1,t:'Des fleurs fraîches, au fil des saisons.',p:'Artisan fleuriste à Lyon.',b:'Choisir un bouquet'},
'garage-atlas':{g:'plein',l:'Garage Atlas',mil:1,t:'Trust needs servicing too.',p:'All-makes mechanics in East London. A clear quote before every job.',b:'Get a quote'},
'greenhouse-cafe':{g:'plein',l:'Greenhouse Café',t:'Breakfast in the <em>garden.</em>',p:'A café among the plants, open from early morning.',b:'Book a table'},
'casa-teca':{g:'plein',l:'Casa Teca',t:'Wake up <em>slowly.</em>',p:'A small hotel with warm wooden rooms and a quiet garden.',b:'Check availability'},
brasa:{g:'plein',l:'Brasa',mil:1,x:'50% 60%',t:'Wood-fired, since day one.',p:'Neapolitan pizza baked in a wood oven in ninety seconds.',b:'Order'},
'atelier-ondes':{g:'plein',l:'Atelier Ondes',t:'Von Hand gemacht, für lange gemacht.',p:'Steinzeug-Keramik, gedreht in Hamburg. Samstagskurse in kleinen Gruppen.',b:'Kurs buchen'},
'hand-flour':{g:'carte',l:'Hand &amp; Flour',t:'Made by <em>hand,</em> every day.',p:'A small bakery where everything is shaped by hand.',b:'Book a class'},
'lalla-nour':{g:'plein',l:'Lalla Nour',t:'Le jour où tout le monde vous regarde.',p:'Négafa à Lyon. Tenues, bijoux et cortège pour votre mariage.',b:'Réserver un essayage'},
levain:{g:'plein',l:'Levain',t:'Good bread <em>takes</em> time.',p:'Stone-milled flour, wild yeast and a long night of rest.',b:'Reserve a loaf'},
'maison-boucle':{g:'plein',l:'Maison Boucle',t:'Curls that <em>stay</em> yours.',p:'Curly and wavy hair specialists. We cut dry, curl by curl.',b:'Book a consultation'},
'maison-fauve':{g:'plein',l:'Maison Fauve',mil:1,t:'A scent that feels like you.',p:'Three questions, and we pick the bottles for you to try in store.',b:'Find mine'},
'slow-pour':{g:'carte',l:'Slow Pour',t:'Coffee, <em>slowly</em> made.',p:'Single-origin beans, roasted in small batches.',b:'Order ahead'},
sel:{g:'plein',l:'sel',c:'#140600',t:'Una mesa, toda una noche.',p:'Cocina de temporada y bodega corta en el centro de Madrid.',b:'Reservar mesa'},
'plan-light':{g:'carte',l:'Plan &amp; Light',t:'Space, light, <em>nothing</em> more.',p:'Renovations and extensions with clean lines and natural light.',b:'Book a first meeting'},
'pink-hour':{g:'carte',l:'Pink Hour',t:'A small <em>luxury,</em> every week.',p:'A quiet nail studio. One hour, just for you.',b:'Book your hour'},
'studio-arno':{g:'plein',l:'Studio Arno',t:'Homes that <em>breathe.</em>',p:'Interior architecture for apartments and family houses.',b:'Talk about your project'},
'the-counter':{g:'plein',l:'The Counter',t:'Your table is <em>ready.</em>',p:'Brunch, good coffee and long afternoons.',b:'Book a table'},
'saveurs-fes':{g:'net',l:'Saveurs de Fès',co:'#1b7f4f',t:'Le repas dont vos invités <b>parleront encore.</b>',p:'Pastilla, tajines, couscous et pâtisseries pour vos mariages et fêtes.',b:'Demander un devis'},
'sami-cuts':{g:'net',l:'Sami Cuts',co:'#141414',cal:1,t:'Sharp cut, no waiting.',p:'Fades, scissor cuts and beard trims. The agent fills the diary, you just show up.',b:'Book a slot'},
'nonna-pizza':{g:'net',l:'Nonna Pizza',co:'#e0461e',t:'Your pizza, <b>ready when you arrive.</b>',p:'Order by message, choose a time, pick it up hot.',b:'Order now',nt:['2 margheritas, 1 diavola','ready at 7:40 pm · pickup']},
'the-cave':{g:'carte',l:'The Cave',t:'Down in the <em>cellar.</em>',p:'Hundreds of wheels resting on wooden shelves.',b:'Join the club'},
flowfix:{g:'net',l:'FlowFix',co:'#1f5fd6',t:'A leak? <b>We’re on it.</b>',p:'Leaks, boilers and blocked drains. Send a photo, get a time slot back.',b:'Send a photo'},
'prime-cuts':{g:'net',l:'Prime Cuts',co:'#a3262a',t:'Your order, <b>cut and ready.</b>',p:'Tell us what you are cooking, we prepare the cuts.',b:'Order for pickup'}};
const CSS=`
.site{position:absolute;left:0;top:0;width:390px;height:var(--hs);transform:scale(var(--ks));transform-origin:0 0;overflow:hidden;background:var(--c,#f5f3ef);color:#fff;font:400 16px/1.45 Inter,system-ui,sans-serif;letter-spacing:0;text-transform:none;text-align:left;direction:ltr}
.site em{font-family:"Instrument Serif",serif;font-style:italic;font-weight:400;letter-spacing:-.01em}
.site .ph{position:absolute;inset:0;overflow:hidden}.site .ph img{display:block;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .35s}.site .ph img.la{opacity:1}.site .vo{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.82),rgba(0,0,0,.42) 44%,rgba(0,0,0,0) 72%),linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,0) 18%)}
.site .na{position:absolute;z-index:3;left:24px;right:24px;top:10px;height:44px;display:flex;align-items:center;gap:9px}.site .lo{font-size:18px;font-weight:600;letter-spacing:-.02em}.site .na small{margin-top:1px;font:400 12px/1 Inter,sans-serif;letter-spacing:0;opacity:.72}
.site .tx{position:absolute;z-index:2;left:24px;right:24px;bottom:calc(var(--z) + 30px)}.site .ti{font-weight:450;font-size:46px;line-height:1.01;letter-spacing:-.045em;text-wrap:balance}.site .de{margin:14px 0 22px;max-width:320px;opacity:.9;text-wrap:pretty}
.site .bo{display:inline-flex;align-items:center;gap:9px;height:48px;padding:0 22px;border-radius:99px;background:#fff;color:#111;font-size:15px;font-weight:500;letter-spacing:-.01em;text-transform:none;transition:transform .3s cubic-bezier(.22,1,.36,1)}.site .bo:active{transform:scale(.95)}.site .bo svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.site .mil{text-align:center}.site .mil .de{margin-inline:auto}
.site.bas .ph{bottom:auto;height:488px}.site.bas .vo{background:linear-gradient(to top,var(--c) calc(100% - 488px),transparent calc(100% - 250px)),linear-gradient(rgba(0,0,0,.34),rgba(0,0,0,0) 14%)}
.site.haut .ph{top:auto;height:488px;-webkit-mask:linear-gradient(#0000,#000 34%);mask:linear-gradient(#0000,#000 34%)}.site.haut .vo{display:none}.site.haut .tx{top:92px;bottom:auto}.site.fin .ti{font-weight:300;font-size:40px;line-height:1.06}
.site.sombre{color:#0b0b0b}.site.sombre .bo{background:#0b0b0b;color:#fff}
.site.derive .ph{height:auto;inset:276px 0 0;-webkit-mask:linear-gradient(#0000,#000 34px);mask:linear-gradient(#0000,#000 34px)}
.site.carte,.site.net{color:#141414;display:flex;flex-direction:column;padding:78px 14px calc(var(--z) + 14px)}:is(.site.carte,.site.net) .tx{position:static;padding:0 10px 24px}.site.carte .ti{font-size:52px;line-height:.98}:is(.site.carte,.site.net) .de{color:#5c5852;opacity:1}.site.carte .bo{background:#141414;color:#fff}
:is(.site.carte,.site.net) .ph{position:relative;inset:auto;flex:1;min-height:0;border-radius:24px}
.site.net{background:#fbfaf8;font-family:"Plus Jakarta Sans",system-ui,sans-serif}.site.net .lo{display:flex;align-items:center;gap:9px;font-weight:800;letter-spacing:-.03em}.site.net .lo i{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--co);color:#fff;font-style:normal;font-size:15px}.site.net .ti{font-weight:800;font-size:44px;letter-spacing:-.055em}.site.net .ti b{font-weight:800;color:var(--co)}.site.net .de{font-weight:500}.site.net .bo{border-radius:14px;background:var(--co);color:#fff;font-weight:700}
.site .nt{position:absolute;left:14px;bottom:14px;padding:11px 15px;border-radius:15px;background:#fff;font-size:14px;font-weight:700;line-height:1.35;box-shadow:0 10px 26px #0003}.site .nt span{display:block;font-size:12px;font-weight:500;color:#777}
.site .cal{flex:1;min-height:0;padding:14px;border-radius:24px;background:#fff;box-shadow:0 0 0 1px #0d0d0c0d;display:grid;grid-template-columns:38px repeat(3,1fr);grid-template-rows:26px;grid-auto-rows:minmax(0,1fr);gap:6px;font-size:12px;font-weight:700}.site .cal>*{display:flex;align-items:center;min-width:0;padding:0 10px;border-radius:10px}.site .cal .h{padding:0;color:#999;font-size:11px}.site .cal .d{justify-content:center;color:#888}.site .cal .j{background:#141414;color:#fff}
.cal .x1{background:#dcebff;color:#1446a0}.cal .x2{background:#f3e3d3;color:#7a4415}.cal .x3{background:#e3f4e6;color:#1f6b33}.cal .x4{background:#f1e6fa;color:#6a2f99}.cal .x5{background:#141414;color:#fff}.cal .x0{border:1.5px dashed #dcd8d1}`;
let pret=false;const style=()=>{if(pret)return;pret=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)};
let pol=false;const polices=()=>{style();if(pol)return;pol=true;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;450;500;600&family=Instrument+Serif:ital@1&family=Plus+Jakarta+Sans:wght@500;700;800&family=Host+Grotesk:ital,wght@0,300;0,400;1,800&display=swap';document.head.append(l)};
const AG=[['h',''],['d j','Tue'],['d','Wed'],['d','Thu'],['h','9 am'],['x1','Cut'],['x2','Beard'],['x3','Cut + beard'],['h','11 am'],['x3','Cut + beard'],['x0',''],['x1','Cut'],['h','2 pm'],['x4','Kids'],['x1','Cut'],['x0',''],['h','3 pm'],['x5','Cut'],['x3','Cut + beard'],['x2','Beard'],['h','5 pm'],['x1','Cut'],['x0',''],['x4','Kids']];
const page=(k,note='')=>{style();const m=S[k];if(!m)return'';const ph=`<div class="ph"><img src="img/v/h/${k}.webp" alt="" decoding="async" draggable="false" onload="this.className='la'"${m.x?` style="object-position:${m.x}"`:''}>${m.nt?`<div class="nt">${m.nt[0]}<span>${m.nt[1]}</span></div>`:''}</div>`,cal=()=>`<div class="cal">${AG.map(([c,x])=>`<span class="${c}">${x}</span>`).join('')}</div>`,carte=m.g==='carte'||m.g==='net';
 const tx=`<div class="tx${m.mil?' mil':''}"><p class="ti"${m.f?` style="font-family:${m.f.replace(/"/g,"'")};font-weight:400"`:''}>${m.t}</p><p class="de">${m.p}</p><button class="bo" tabindex="-1" type="button">${m.b}${F}</button></div>`;
 return`<div class="site ${m.g} ${k}${m.sombre?' sombre':''}${m.fin?' fin':''}" style="${m.c?'--c:'+m.c+';':''}${m.co?'--co:'+m.co:''}"><div class="na"><span class="lo" style="${(m.ls||'').replace(/"/g,"'")}">${m.g==='net'?`<i>${m.l[0]}</i>`:''}${m.l}</span><small>${note}</small></div>${carte?tx+(m.cal?cal():ph):ph+'<div class="vo"></div>'+tx}</div>`};
return{page,polices,style,clair:k=>!!S[k]&&(S[k].g==='carte'||S[k].g==='net'||!!S[k].sombre),a:k=>!!S[k]}})();
