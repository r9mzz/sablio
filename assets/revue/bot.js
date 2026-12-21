/* Comprendre une phrase libre dans les 8 langues, sans serveur, et choisir la réponse.
   Chaque mot-clé doit commencer un mot de la phrase ; « $ » : il doit aussi le finir.
   BOT.repond(phrase, ctx) rend { t: clé du texte, sc: scène, act: action, ex: exemple en rôle de commerce } */
window.BOT=(D=>{
const norme=s=>' '+s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655]/g,'').replace(/ß/g,'ss').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}:]+/gu,' ').trim().split(' ').map(w=>w.replace(/^(وال|بال|ال|لل)(?=..)/,'')).join(' ')+' ';

/* questions posées à Maison Sablio */
const SUJETS={
price:'prix,tarif,combien,cout$,coute,couts$,cher$,chere$,budget,devis,payer,abonnement,mensuel,price,pricing,cost$,costs$,how much,expensive,quote,fee$,fees$,subscription,monthly,precio,cuesta,cuanto,presupuesto,caro$,mensual,preis,kostet,kosten$,teuer,angebot,monatlich,prezz,costa$,costi$,costo$,quanto,preventivo,preco,custa,orcamento,prijs,kost$,duur$,offerte,سعر,اسعار,تكلف,ثمن,بكم',
time:'combien de temps,delai,duree,quand,rapide,semaine,how long,how fast,when can,deadline,weeks,cuanto tiempo,cuanto tarda,tarda$,plazo,wie lange,wie schnell,dauert,dauer$,quanto tempo,quanto ci vuole,tempi$,prazo,demora,hoelang,hoe lang,hoe snel,duurt,كم يستغرق,يستغرق,مده',
mock:'maquette,gratuit,mockup,mock up,for free,free$,free design,maqueta,gratis,entwurf,kostenlos,bozza,bozze,gratuita,maquete,ontwerp,نموذج,نماذج,مجان',
expo:'voir les maquettes,voir des maquettes,voir des sites,voir vos sites,vos sites,vos maquettes,montre,exemple,realisations,vos travaux,portfolio,see the mockups,your mockups,show me,example,your work,ver las maquetas,vuestras webs,ensename,muestrame,ejemplo,trabajos$,entwurfe ansehen,ihre entwurfe,zeig,beispiel,arbeiten$,vedi le bozze,fammi vedere,mostrami,esempi,lavori$,ver as maquetes,mostre me,mostra me,exemplo,trabalhos$,bekijk de ontwerpen,laat zien,voorbeeld,jullie werk,ارني,امثله,مثال,اعمالكم,شاهد نماذج',
own:'a moi$,m appartient,appartient,proprietaire du,propriete,domaine,resilier,si j arrete,si je pars,own the$,own it$,own my,mine$,belong,domain,cancel,if i stop,if i leave,es mia$,propiedad,dominio,cancelar,gehort,eigentum,kundigen,e mio$,proprieta,appartiene,disdire,e meu$,pertence,van mij,eigendom,opzeggen,domein,ملك,نطاق,الغاء',
err:'ne sait pas,sait pas,erreur,se trompe,trompe,invente,mensonge,fiable,confiance,doesn t know,not know,mistake,wrong,make up,makes up,hallucinat,trust,reliable,no sabe,equivoc,inventa,confianza,nicht weiss,fehler,falsch,erfindet,vertrauen,non sa$,sbagli,fiducia,nao sabe,nao sab,nao souber,erro$,engana,confianca,niet weet,fout$,fouten,verzint,vertrouw,خطا,لا يعرف,لم يعرف,يخترع,ثقه',
cal:'planning,agenda,calendrier,rendez vous,rdv,reservation,reserver,reserve$,creneau,calendar,booking,appointment,book$,schedule,slot$,slots$,cita$,citas$,reserva,calendario,termin,kalender,buchen,buchung,buche,appuntament,prenot,marcacao,marcacoes,marcar,marca$,afspraak,afspraken,reserveren,reserveer,boeken,boek$,موعد,مواعيد,حجز,احجز,تقويم',
ig:'instagram,insta$,dm$,dms$,whatsapp,facebook,messenger,messages,واتساب,انستغرام,انستقرام',
exist:'deja un site,mon site,site actuel,refaire,wordpress,wix,shopify,squarespace,already have,my site,my website,current site,current website,existing,redesign,ya tengo,web actual,mi web,rehacer,habe schon,meine website,bereits eine,bestehende,ho gia,sito attuale,il mio sito,rifare,ja tenho,site atual,o meu site,heb al,mijn site,huidige,لدي موقع,موقعي',
langs:'langue,etranger,traduc,traduire,anglais,espagnol,language,spanish,english,french,german,arabic,translate,foreign,idioma,extranjero,ingles,sprache,sprachen,ubersetz,auslander,lingua,lingue,stranier,traduz,linguas,estrangeir,taal$,talen$,vertaal,engels,لغه,لغات,ترجم',
content:'photo,foto,fotos,image$,images$,logo,texte$,textes$,contenu,text$,texts$,copywriting,content$,imagen,texto,bild,bilder,inhalt,immagin,testo$,testi$,imagem,imagens,conteudo,afbeelding,tekst,صور,شعار,نصوص',
seo:'seo$,referencement,google,premiere page,bien classe,me trouver,ranking,rank$,search engine,posicionamiento,suchmaschine,gefunden werden,posizionament,motori di ricerca,posicionamento,zoekmachine,vindbaar,gevonden worden,جوجل,غوغل,محركات',
autres:'reseaux sociaux,community,publicite,pub$,pubs$,affiche,flyer,carte de visite,cartes de visite,video,montage,une application,une appli,marketing,identite visuelle,social media,ads$,advert,poster$,business card,an app$,redes sociales,publicidad,anuncio,tarjetas de visita,aplicacion,soziale medien,werbung,visitenkart,eine app,pubblicita,biglietti da visita,applicazione,redes sociais,publicidade,cartoes de visita,aplicacao,sociale media,reclame$,visitekaart,applicatie,اعلان,تطبيق,شبكات',
data:'donnee,rgpd,confidential,vie privee,securite,data$,privacy,gdpr,secure,datos,privacidad,seguridad,daten$,datenschutz,sicher$,dsgvo,dati$,sicurezza,dados,seguranca,gegevens,veilig,بيانات,خصوصيه,امان',
contact:'contact,joindre,vous ecrire,telephone,appeler,mail$,email,parler a,reach you,call you,talk to,speak to,phone,hire$,interested,contacto,llamar,interesa,hablar con,kontakt,anrufen,interessiert,sprechen,contatt,chiamar,interessa,parlare con,contato,telefone,ligar$,falar com,bellen,geinteresseerd,praten met,je veux un site,je voudrais un site,interesse,i want a website,i need a website,quiero una web,ich mochte eine website,voglio un sito,vorrei un sito,quero um site,ik wil een website,ik wil een site,تواصل,اتصال,هاتف,اريد موقع',
refs:'reference$,references$,clients deja,deja fait,avis$,temoignage,vrais clients,vrai client,real client,real customer,review,case stud,your clients,referencias,clientes reales,opinion,referenz,echte kunden,bewertung,clienti veri,recension,clientes reais,avaliac,echte klanten,زبائن حقيقي,اراء',
isai:'robot,robo$,humain,une ia$,ia$,chatgpt,gpt$,intelligence artificielle,vraie personne,human,real person,are you ai,are you an ai,is this ai,a bot$,bot$,chatbot,artificial,humano,persona real,inteligencia,mensch$,ki$,kunstliche,umano,persona vera,intelligenza,pessoa real,echt mens,mens$,kunstmatige,انسان,روبوت,ذكاء',
where:'ou etes vous,vous etes ou$,etes vous ou$,ou est,quelle ville,en france,vous deplacer,vous deplacez,a distance,where are you,where is,located,country,remote,based$,donde estais,donde estan,pais$,wo seid,wo sind,wo sitzen,aus der ferne,dove siete,dove si trova,onde fica,onde estao,waar zit,waar zijn,op afstand,اين انتم,اين$,عن بعد',
not:'ne fait pas,fait pas,agent nicht,agente nao,agent niet,limite,interdit,doesn t do,not do,can t do,limits,no hace,nicht macht,grenzen,non fa$,nao faz,niet doet,لا يفعل,حدود',
role:'que fais,tu fais quoi,vous faites quoi,que faites vous,c est quoi,a quoi ca sert,sert a,comment ca marche,comment ca fonctionne,agent$,ton role,qui es tu,tu es qui,qui etes vous,vous etes qui,what do you do,who are you,how does it work,how does this work,what is this,what is it,what can you do,que haces,quien eres,como funciona,was machst,was machen sie,wer bist,wer sind sie,wie funktioniert,was ist das,cosa fai,chi sei,come funziona,o que faz,quem es,quem e voce,wat doe,wat kan je,wie ben je,hoe werkt,wat is dit,ماذا تفعل,من انت,كيف يعمل,ما هذا,وكيل',
cava:'ca va,cv$,sa va$,comment vas,comment allez,tu vas bien,quoi de neuf,how are you,how r u,how is it going,how s it going,what s up,whats up,wassup,que tal,como estas,como va$,wie geht,wie gehts,alles gut,come stai,come va$,tutto bene,tudo bem,como esta$,como vai,hoe gaat,alles goed,كيف حالك,كيف حال,كيفك',
bye:'au revoir,a bientot,a plus$,bonne journee,bonne soiree,bye$,goodbye,see you,adios,hasta luego,hasta pronto,tschuss,auf wiedersehen,bis bald,arrivederci,a presto$,tchau,adeus,ate logo,tot ziens,doei$,وداعا,مع سلامه,الي لقاء',
blague:'blague,fais moi rire,joke,something funny,chiste,witz$,barzelletta,piada,grapje,mop$,نكته',
bravo:'trop bien,j adore,super$,genial,style$,magnifique,tres beau,c est beau,joli$,bravo,nice$,cool$,awesome,amazing,love it,beautiful,great$,me encanta,bonito,toll$,wunderschon,bellissimo,bello$,lindo$,adorei,prachtig,mooi$,رائع,جميل',
thanks:'merci,thank,thx,gracias,danke,grazie,obrigad,bedankt,dank je,شكرا',
hi:'bonjour,salut,coucou,bonsoir,hello,hi$,hey$,hola,buenas,hallo,guten,moin$,ciao,buongiorno,buonasera,ola$,bom dia,boa tarde,boa noite,hoi$,goedendag,j ai une question,i have a question,tengo una pregunta,ich habe eine frage,ho una domanda,tenho uma pergunta,ik heb een vraag,مرحبا,سلام,اهلا,سوال'};

/* questions qu'un client poserait au commerce : l'agent joue son rôle */
const SCENES={
table:'une table,table pour,place ce soir,place pour ce soir,a table,table for,any room,room tonight,space tonight,una mesa,mesa para,sitio esta,sitio para,ein tisch,einen tisch,tisch fur,abend platz,platz heute,un tavolo,tavolo per,posto stasera,uma mesa,lugar esta noite,lugar hoje,een tafel,tafel voor,vanavond plek,plek vanavond,طاوله,مكان هذا',
ouvert:'ouvert,ouvrez,ouvre$,fermez,ferme$,fermes$,horaire,open$,opening,close$,closed,closing,hours$,abris$,abren$,abierto,abre$,cerrais,cerrado,cierra,horario,geoffnet,offnungszeit,offen$,geschlossen,apert,apre$,chiude,chiusi,chiuso,orari$,orario,abert,abrem,fecham,fechado,openingstijd,gesloten,تفتح,مفتوح,دوام,تغلق',
livr:'livrez,livrer,livraison,livre$,a domicile,deliver,envio,envios,a domicilio,reparto,liefern,lieferung,lieferst,consegn,entrega,bezorg,توصل,توصيل',
stock:'il vous reste,vous reste,il reste,reste t il,croissant,baguette,en stock,any left,left$,in stock,still have,os queda,os quedan,quedan$,queda$,gibt es noch,haben sie noch,vorratig,avete ancora,ancora dei,cornetti,ainda ha,ainda tem,zijn er nog,hebben jullie nog,op voorraad,بقي,متوفر,تبقي',
passer:'je peux passer,je passe,on peut passer,passer a,passer vers,passer ce,passer demain,je peux venir,come by,can i come,drop by,pop in,puedo pasar,paso a,puedo ir,vorbeikommen,kann ich um,kann ich kommen,posso passare,passo alle,posso venire,posso passar,posso ir,langskomen,kan ik komen,kan ik om,يمكنني مرور,مرور',
coupe:'coupe$,coupes$,brushing,coloration,balayage,barbe$,haircut,hair cut,a cut$,trim$,beard,un corte,corte$,cortar,barba$,haarschnitt,haare schneiden,bart$,taglio,tagliare,knippen,baard,قص,لحيه',
demain:'une place,de la place,des places,dispo,un creneau,place demain,libre demain,anything free,any slot,a slot,free tomorrow,available,availability,hueco,algo libre,etwas frei,termin frei,morgen frei,noch frei,ist morgen,posto$,libero domani,vaga$,vagas$,horario livre,plek$,vrij$,iets vrij,morgen plek,موعد غدا,متاح,مكان$',
bouquet:'bouquet,des fleurs,flowers,roses$,ramo$,unas flores,flores para,blumen fur,blumenstrauss,strauss$,dei fiori,fiori per,mazzo di,queria flores,boeket,bloemen voor,باقه,ورد$',
chien:'chien,dog$,dogs$,perro,hund$,hunde$,cane$,cani$,cao$,caes$,cachorro,hond$,honden,كلب',
mariage:'mariage,noces,wedding,boda,hochzeit,matrimoni,nozze,casamento,bruiloft,trouwerij,زفاف,عرس,اعراس',
voiture:'voiture,moteur$,un bruit,bruit$,freins,frein$,vidange,pneu,my car,car makes,engine$,brakes,brake$,oil change,tyre,noise$,coche$,frenos,ruido,neumatico,mein auto,bremsen,gerausch,reifen,olwechsel,mia auto,macchina$,freni$,rumore,meu carro,carro$,travoes,barulho,mijn auto,remmen$,geluid,banden$,سيار,محرك,فرامل',
carte:'prenez la carte,prenez les cartes,par carte,en carte$,carte bleue,carte bancaire,sans contact,cb$,take card,take cards,accept card,by card,credit card,contactless,tarjeta$,con tarjeta,mit karte,kartenzahlung,ec karte,con la carta,carta di credito,bancomat,cartao,multibanco,met pin,pinnen,pinpas,creditcard,بطاق',
boat:'sortie en mer,un bateau,le bateau,skipper,boat trip,boat$,en barco,barco$,bootstour,das boot,barca$,in barca,de barco,boottocht,de boot,قارب,رحله بحريه',
board:'quelle planche,une planche,which board,que tabla,una tabla,welches board,che tavola,que prancha,welk board,اي لوح,لوح$',
surf:'cours de surf,cours debutant,cours pour debut,lecon de surf,surf lesson,beginner lesson,clase de surf,clase para principiantes,surfkurs,anfangerkurs,lezione di surf,lezione per principianti,aula de surf,aula para principiantes,surfles,beginnersles,درس مبتدئين,درس للمبتدئ',
garden:'terrasse,une haie,tondre,mon jardin,small terrace,hedge$,my garden,terraza,mi jardin,terrassen,hecke$,mein garten,terrazza,terrazze,siepe,terraco,meu jardim,terras$,heg$,mijn tuin,شرفه,شرفات,حديقتي',
class:'reste une place,place samedi,place dimanche,any place left,queda plaza,samstag noch platz,sonntag noch platz,posto sabato,posto domenica,vaga no sabado,vaga no domingo,zaterdag nog plek,zondag nog plek,au cours,place au cours,a l atelier,saturday s class,the class$,workshop$,clase del,la clase,im kurs,kurs am,al corso,corso di,na aula,aula de,in de les,درس سبت,في درس',
date:'14 juin,14 june,june 14,14 de junio,14 juni,14 giugno,14 de junho,14 يونيو,libre le,libres le,free on,libres el,frei am,liberi il,livres a,vrij op',
gift:'cadeau,gift,regalo$,geschenk,presente$,هديه',
leak:'fuite,leak,fuga$,undicht,perdita$,vazamento,lekt$,lekkage,un lek$,تسرب,تسريب,deboucher,chauffe eau',
room:'une chambre,chambre pour,a room for,room for two,una habitacion,habitacion para,ein zimmer,zimmer fur,una camera,camera per,um quarto,quarto para,een kamer,kamer voor,غرفه',
order:'commander pour,peux commander,peut commander,order for,bestellen$,يمكنني طلب,commander un,commander une,commander des,passer commande,passer une commande,a emporter,une commande,place an order,an order,pick up,pickup,takeaway,take away,recoger,para llevar,un pedido,encargar,abholen,bestellung,zum mitnehmen,ritirare,da asporto,ordinare,levantar,encomenda,para levar,afhalen,bestelling,استلام,طلبيه'};
/* scènes de réservation : dans une maquette, elles deviennent celle du commerce affiché */
const RESERVE=['table','demain','passer','room','slot','six','date','class','boat','surf'];

const METIERS={
bateau:'location de bateau,loueur de bateau,boat hire,boat rental,charter,alquiler de barco,bootsverleih,noleggio barche,aluguer de barco,aluguel de barco,bootverhuur,تاجير قوارب,تاجير قارب',
planche:'shaper,planches de surf,planche de surf,surfboard,surf shop,surfshop,tablas de surf,tavole da surf,pranchas de surf,surfplank,الواح ركوب',
surf:'ecole de surf,moniteur de surf,surf school,escuela de surf,surfschule,scuola di surf,escola de surf,surfschool,مدرسه ركوب',
jardin:'paysagiste,jardinier,espaces verts,landscap,garden design,gardener,paisajis,jardiner,gartenbau,gartner,landschaftsgart,giardinier,paesaggist,paisagis,jardineir,hovenier,tuinman,tuinontwerp,بستان,تنسيق حدائق',
ceram:'ceramis,ceramique,ceramica,potier,potiere,poterie,pottery,potter$,ceramic,keramik,topfer,vasaio,olaria,keramiek,pottenbak,خزف,فخار',
mariage:'negafa,robe de mariee,robes de mariee,tenue de mariage,tenues de mariage,bridal,wedding dress,vestidos de novia,trajes de boda,brautmode,hochzeitsmode,abiti da sposa,vestidos de noiva,trouwjurk,trouwkleding,فساتين,ازياء اعراس',
parfum:'parfum,perfume,profumer,fragrance,عطور,عطر',
traiteur:'traiteur,caterer,catering,cateraar,partyservice,تموين',
hotel:'hotel,riad$,chambre d hote,chambres d hote,gite$,gites$,guest house,guesthouse,bed and breakfast,pension$,pensione$,hostal,فندق',
cafe:'cafe$,cafes$,coffee,salon de the,tea room,cafeteria,caffe$,caffetteria,koffie,مقهي',
resto:'restaurant,resto$,ristorante,trattoria,osteria,bistro,brasserie,مطعم',
fleur:'fleurist,florist,florister,blumenladen,blumengeschaft,fiorist,fioraio,floricultur,bloemist,bloemenwinkel,زهور',
garage:'garage,garagiste,mecanicien,carrosserie,mechanic,auto repair,car repair,taller$,taller mecanico,werkstatt,autowerkstatt,kfz,officina,meccanico,oficina$,mecanico,autogarage,ورشه سيارات,ميكانيك,كراج',
barbier:'barbier,barber,barbeir,barbearia,حلاق',
fromage:'fromag,cheese,queser,kaserei,kaseladen,formagg,caseificio,queij,kaas$,kaaswinkel,جبن,اجبان',
boul:'boulang,patiss,bakery,baker$,bakers$,pastry shop,panader,pasteler,backer,konditor,pasticc,panificio,padaria,pastelaria,bakker,مخبز,حلويات',
plomb:'plombi,chauffagiste,plumb,fontaner,klempner,installateur,idraulic,canaliz,encanad,loodgiet,سباك',
pizza:'pizz,بيتزا',
ongles:'ongle,onglerie,prothesiste,nail,unas$,manicur,nagel,unghie,unhas,اظافر',
boucher:'boucher,butcher,carnicer,metzger,fleischer,macell,talho,acougue,slager,جزار,ملحمه',
coiffeur:'coiffeu,coiffure,salon de beaute,hairdress,hair salon,peluquer,friseur,parrucch,cabeleir,kapper,kapsalon,صالون,كوافير',
archi:'architect,archi$,decorat,interior design,arquitect,innenarchit,architett,arredament,arquitet,interieurarch,interieurontwerp,مهندس,ديكور'};

const PRO=/ (sites?|websites?|web|webs|webseiten?|sito|siti|sablio|maquet\S*|mockups?|entwurf\S*|bozz[ae]|ontwerpen?|agente?s?|agenten|موقع|مواقع|سابليو|نموذج|نماذج|وكيل) /;
const OUI=/ (oui|ouais|ok|okay|d accord|parfait|volontiers|yes|yep|yeah|sure|please|perfect|si|claro|vale|ja|gerne|bitte|certo|sim|graag|goed|نعم|اجل|تمام|حسنا) |👍/;
/* « j'ai un restaurant », « je suis coiffeur » : le visiteur parle de son métier */
const DECL=/ (j ai un|j ai une|je suis|je tiens|on a un|on a une|nous avons|nous sommes|mon|ma|notre|i have|i am|i m|i run|i own|we have|we are|we run|my|our|tengo|tenemos|soy|somos|mi|nuestro|nuestra|ich habe|ich bin|wir haben|wir sind|mein|meine|unser|unsere|ho un|ho una|sono|gestisco|abbiamo|siamo|mio|mia|nostro|nostra|tenho|temos|sou|meu|minha|nosso|nossa|ik heb|ik ben|wij hebben|we hebben|wij zijn|mijn|onze|عندي|لدي|انا|متجري|محلي) /;
const DECL2=/ (j ai un|j ai une|je suis|je tiens|nous sommes|mon metier|mon commerce|ma boutique|mon entreprise|i have a|i have an|i am a|i am an|i m a|i m an|i run|i own|my business|my shop|we are a|tengo un|tengo una|soy|mi negocio|mi tienda|ich habe ein|ich habe eine|ich bin|mein geschaft|mein laden|ho un|ho una|sono un|sono una|il mio negozio|la mia attivita|tenho um|tenho uma|sou|o meu negocio|a minha loja|ik heb een|ik ben|mijn zaak|mijn winkel|عندي|انا|متجري|محلي) /;
const CLIENT=/ (vous avez|vous faites|vous proposez|vous vendez|vous pouvez|vous prenez|est ce que|avez vous|faites vous|pouvez vous|je voudrais|je veux|j aimerais|je cherche|je peux|on peut|il y a|do you|can you|could you|can i|can we|have you|is there|are there|i want|i d like|i would like|i need|teneis|tienen|haceis|hacen|podeis|puedo|podemos|quiero|quisiera|me gustaria|hay|haben sie|machen sie|konnen sie|kann ich|ich mochte|ich suche|gibt es|avete|fate|potete|posso|possiamo|vorrei|cerco|tem|fazem|podem|queria|gostava|hebben jullie|doen jullie|kunnen jullie|kan ik|ik wil|ik zoek|is er|zijn er|هل|اريد|ابحث) /;

const prep=o=>Object.entries(o).map(([k,v])=>[k,v.split(',').map(w=>[norme(w.replace('$','')).trimEnd()+(w.endsWith('$')?' ':''),w.split(' ').length])]),IS=prep(SUJETS),IC=prep(SCENES),IM=prep(METIERS);
/* le thème dont les mots sont les plus longs et les plus nombreux gagne ; les politesses passent en dernier */
const cherche=(l,q)=>{let b=null,s=0;for(const[k,v]of l){let n=0;for(const[w,c]of v)if(q.includes(w))n+=1+c*2+(w.length>8?.5:0);if(n&&['hi','thanks','bravo'].includes(k))n=1;if(n&&['cava','bye'].includes(k))n=1.5;if(n&&k==='role')n=2.9;if(n>s){s=n;b=k}}return b};

const lundi=(()=>{const d=new Date();d.setDate(d.getDate()+((8-d.getDay())%7||7));d.setHours(0,0,0,0);return d})(),HEURES=[9,11,14,16,18],moment=(j,k)=>{const d=new Date(lundi);d.setDate(d.getDate()+j);d.setHours(HEURES[k]);return d};
const JOURS=[0,1,2,3,4].map(j=>Object.keys(D).map(l=>norme(new Intl.DateTimeFormat(l,{weekday:'long'}).format(moment(j,0))).trimEnd().replace(/ feira$/,'')));
/* « une table pour 4 jeudi à 16 h » -> jour 3, heure 3 ; k = -1 quand l'heure manque */
const VERS=['a','at','vers','around','las','sobre','um','gegen','alle','verso','as','pelas','om','rond','ساعه'];
function creneau(q){const j=JOURS.findIndex(n=>n.some(x=>q.includes(x)));if(j<0)return null;let k=-1,b=-1;
 for(const m of q.matchAll(/ (\d{1,2})(:\d\d|h\d*)? ?(am|pm|h|uhr|uur|heures?|horas?|ore)?(?= )/g)){if(+m[1]>23)continue;const n=(m[2]||m[3]?2:0)+(VERS.includes(q.slice(0,m.index).split(' ').pop())?1:0);if(n<=b)continue;b=n;
  let x=+m[1];if(m[3]==='pm'&&x<12||m[3]!=='am'&&x<8)x+=12;k=HEURES.reduce((r,y,i)=>Math.abs(y-x)<Math.abs(HEURES[r]-x)?i:r,0)}
 return{j,k}}

let rate=0,rateF=0,dernier='';
/* ctx : shop = [métier, scène] de la maquette ouverte, jeu = une scène est en cours, lang */
function repond(brut,ctx={}){const q=norme(brut),pro=PRO.test(q),c=creneau(q),met=cherche(IM,q),sc=cherche(IC,q),suj=cherche(IS,q),shop=ctx.shop,oui=OUI.test(brut.includes('👍')?'👍':q);
 const scene=k=>({sc:k,ex:true}),poli=['thanks','cava','bye','blague','bravo'];
 if(c&&c.k>=0&&!(sc==='ouvert')&&!pro)return{act:'reserve',j:c.j,k:c.k};
 if(!pro){
  /* le visiteur parle de son propre métier */
  if(met&&(DECL.test(q)||!sc)&&!(shop&&shop[0]===met&&!DECL.test(q))){if(!suj||['hi','role','expo','exist','mock','contact','refs','bravo','thanks','where','cava'].includes(suj))return{t:'trade',act:'montre',met}}
  if(shop){const mots=norme(D[ctx.lang].sc[shop[1]][0]).split(' ').filter(w=>w.length>3),com=mots.filter(w=>q.includes(' '+w+' ')).length;
   if(com>1||suj==='cal'||RESERVE.includes(sc)&&RESERVE.includes(shop[1]))return scene(shop[1]);
   if(suj==='price'&&!sc)return scene('quote')}
  if(sc)return scene(sc);
  if(ctx.jeu&&!met&&(oui||!suj))return{t:'suite',act:'suite'}}
 if(suj==='cal')return c?{act:'reserve',j:c.j,k:-1}:{t:'cal',act:'plan'};
 if(suj==='expo')return{t:'g0',act:'galerie'};
 if(suj==='mock'&&/ (voir|see|ver|ansehen|vedi|vedere|bekijk\S*|شاهد) /.test(q))return{t:'g0',act:'galerie'};
 if(poli.includes(suj)){const t=dernier===suj&&suj!=='thanks'?'hi':suj;dernier=dernier===suj?'':suj;return{t}}
 if(suj&&!(suj==='hi'&&met))return{t:suj,met};
 if(met)return{t:'trade',act:'montre',met};
 if(oui&&q.length<18)return{t:'g0',act:'galerie'};
 if(DECL2.test(q)&&!pro)return{t:'metierX'};
 if(shop&&!pro)return{t:'shopNo'};
 if(CLIENT.test(q)&&!pro&&q.trim().length>10)return{t:'client'};
 /* pas compris : jamais deux fois la même phrase de suite */
 const l=q.trim(),court=l.length<5||!/[aeiouy\u0600-\u06ff]/.test(l),n=court?rateF++:rate++;return{t:court?['flou','flou2'][n%2]:['unknown2','unknown3','unknown'][n%3],perdu:true}}
return{norme,moment,HEURES,creneau,repond}
})(window.TEXTES);
