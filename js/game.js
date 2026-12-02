// Border Paper — moteur du jeu
{
const D = window.BP;
const {C,VALID,FAKE,PURP,DUR,DRS,EMPLOYERS,RANKS,CONTRA,CRIMES,SK,HC,CO,SC,RULES,NEWS,GREET,TALK,TALK_SU,TALK_DIPLO,REP,LEAVE,QUIPS,FACES,FAMILY,ENDINGS} = D;
const $ = id => document.getElementById(id);
const R = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const chance = p => Math.random() < p;
const shuffle = a => { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]} return b; };
const addD = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const fmt = d => String(d.getDate()).padStart(2,"0")+"."+String(d.getMonth()+1).padStart(2,"0")+"."+d.getFullYear();
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shade = (h,k=.78) => { const n=parseInt(h.slice(1),16); const q=v=>Math.min(255,Math.round(v*k)); return "#"+((1<<24)|(q(n>>16&255)<<16)|(q(n>>8&255)<<8)|q(n&255)).toString(16).slice(1); };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FOREIGN = Object.keys(C).filter(k=>k!=="SU");
const CAMPAIGN_DAYS = 12;
const LEN = [0,150,180,200,220,240,250,260,270,280,290,300,300];
const dateOf = d => new Date(1984,2,11+d);
const freshFam = () => FAMILY.map(m=>({id:m.id,n:m.n,hunger:0,cold:0,sick:false,sickDays:0,gone:false}));
const freshF = () => ({aube:0,loyal:0,susp:0,bribes:0,denounced:false,envelope:false});

/* ---------- État ---------- */
const S = {mode:"campaign",day:1,money:30,play:false,paused:false,busy:false,over:false,inspect:false,sel:null,mute:false,
  cur:null,queue:[],wanted:[],t:0,len:180,done:0,ok:0,err:0,bonus:0,tDone:0,tOk:0,tErr:0,gate:0,
  today:dateOf(1),rules:new Set(),prevRules:[],f:freshF(),fam:freshFam()};
const has = k => S.rules.has(k);

/* ---------- Règles actives ---------- */
function campaignRules(d){ return new Set(RULES.filter(r=>r.d<=d&&(!r.until||d<=r.until)).map(r=>r.k)); }
function endlessRules(n){
  const pool = ["city","seals","photo","vax","wanted","purpose","weight","search","work","diplo","idcard","strict"];
  const k = Math.min(pool.length, 2+Math.floor(n/2));
  const set = new Set(["pass","permit",...shuffle(pool).slice(0,k)]);
  if(set.has("search")) set.add("weight");
  return set;
}
const activeRules = () => RULES.filter(r=>has(r.k));
const isNew = k => S.mode==="campaign" ? (RULES.find(r=>r.k===k)||{}).d===S.day : !S.prevRules.includes(k);
const canDetain = () => has("wanted")||has("search");

/* ---------- Pixel art ---------- */
function randFace(sex){const m=sex==="M";return{skin:pick(SK),hc:pick(HC),coat:pick(CO),sc:pick(SC),hair:m?pick([0,0,1,3,5]):pick([2,2,4,5,0]),beard:m&&chance(.22),mus:m&&chance(.28),gl:chance(.22),old:chance(.3),eye:R(0,1)}}
function otherFace(f,sex){let g;do{g=randFace(sex);g.hc=pick(HC.filter(c=>c!==f.hc))}while(g.hair===f.hair&&g.skin===f.skin);return g}
function drawFace(cv,f,bg){const x=cv.getContext("2d");const p=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
p(0,0,32,32,bg);
if(f.cat){p(4,25,24,7,"#3d4a5c");p(8,9,16,15,"#d98a3a");p(8,5,4,5,"#d98a3a");p(20,5,4,5,"#d98a3a");p(9,6,2,2,"#f2b8a0");p(21,6,2,2,"#f2b8a0");p(11,14,3,3,"#5fb04a");p(18,14,3,3,"#5fb04a");p(12,14,1,3,"#111");p(19,14,1,3,"#111");p(15,18,2,1,"#e07a7a");p(14,20,1,1,"#5a2a10");p(17,20,1,1,"#5a2a10");p(3,19,6,1,"#f4f0e6");p(23,19,6,1,"#f4f0e6");p(4,21,5,1,"#f4f0e6");p(23,21,5,1,"#f4f0e6");p(11,10,1,2,"#b86a24");p(15,10,2,2,"#b86a24");p(20,10,1,2,"#b86a24");return}
const sh=shade(f.skin),hc=f.hc;
p(4,25,24,7,f.coat);p(12,25,8,2,shade(f.coat));p(13,21,6,5,sh);
p(9,7,14,15,f.skin);p(8,9,1,11,f.skin);p(23,9,1,11,f.skin);p(10,22,12,1,f.skin);p(7,13,1,4,sh);p(24,13,1,4,sh);
if(f.hair===0){p(9,5,14,4,hc);p(8,7,2,5,hc);p(22,7,2,5,hc)}
else if(f.hair===1){p(8,9,2,4,hc);p(22,9,2,4,hc);p(12,8,3,1,shade(f.skin,1.08))}
else if(f.hair===2){p(8,4,16,5,hc);p(7,7,3,15,hc);p(22,7,3,15,hc);p(9,8,3,2,hc)}
else if(f.hair===3){const fur="#5b4630";p(7,2,18,7,fur);p(6,7,4,10,fur);p(22,7,4,10,fur);p(11,3,10,4,"#7a6044");p(15,4,2,2,"#c8302c")}
else if(f.hair===4){p(7,3,18,7,f.sc);p(6,8,4,13,f.sc);p(22,8,4,13,f.sc);p(11,22,10,3,f.sc);p(9,4,2,1,shade(f.sc));p(19,6,2,1,shade(f.sc));p(13,8,2,1,shade(f.sc))}
else{p(7,3,18,6,hc);p(6,5,3,10,hc);p(23,5,3,10,hc);p(9,2,4,1,hc);p(17,2,5,1,hc)}
p(11,11,3,1,hc);p(18,11,3,1,hc);
p(11,13,3,2,"#f3efe6");p(18,13,3,2,"#f3efe6");p(12+f.eye,13,1,2,"#1a1410");p(19+f.eye,13,1,2,"#1a1410");
p(15,15,2,3,sh);
if(f.old){p(12,9,8,1,sh);p(10,17,1,2,sh);p(21,17,1,2,sh)}
if(f.beard){p(9,18,14,5,hc);p(8,15,1,5,hc);p(23,15,1,5,hc)}
if(f.mus||f.beard)p(12,18,8,1,shade(hc,.9));
p(13,19,6,1,"#7a3a32");
if(f.gl){const g="#222";p(10,12,5,1,g);p(10,15,5,1,g);p(10,12,1,4,g);p(14,12,1,4,g);p(17,12,5,1,g);p(17,15,5,1,g);p(17,12,1,4,g);p(21,12,1,4,g);p(15,13,2,1,g)}}

/* ---------- Incohérences ---------- */
const SIM={o:"a",a:"o",i:"y",y:"i",v:"w",w:"v",k:"c",c:"k",e:"a",s:"z",z:"s",n:"m",m:"n",r:"l",l:"r",u:"o"};
function mutate(s){const idx=[...s].map((c,i)=>SIM[c.toLowerCase()]?i:-1).filter(i=>i>=0);const i=pick(idx);const c=s[i],r=SIM[c.toLowerCase()];return s.slice(0,i)+(c===c.toUpperCase()?r.toUpperCase():r)+s.slice(i+1)}
function mutNum(n){const a=[...n];const idx=a.map((c,i)=>/\d/.test(c)?i:-1).filter(i=>i>=0);const i=pick(idx);let d;do{d=String(R(0,9))}while(d===a[i]);a[i]=d;return a.join("")}
// go() renvoie [clé A, clé B, explication, arrestation requise ?]
const FL=[
{id:"ppExp",r:"pass",ok:e=>true,go:e=>{e.pp.exp=addD(S.today,-R(1,120));return["pp-exp","today","Passeport expiré"]}},
{id:"noPm",r:"permit",ok:e=>!e.flaws.length&&e.pm,go:e=>{e.pm=null;e.wv=null;return["pm-missing","pp-country","Permis d'entrée manquant"]}},
{id:"pmName",r:"permit",ok:e=>e.pm,go:e=>{e.pm.name=mutate(e.pm.name);return["pm-name","pp-name","Nom différent sur le permis"]}},
{id:"pmNum",r:"permit",ok:e=>e.pm,go:e=>{e.pm.num=mutNum(e.pm.num);return["pm-num","pp-num","Numéro de passeport différent sur le permis"]}},
{id:"pmExp",r:"permit",ok:e=>e.pm,go:e=>{e.pm.exp=addD(S.today,-R(1,60));return["pm-exp","today","Permis expiré"]}},
{id:"city",r:"city",ok:e=>true,go:e=>{const o=pick(Object.keys(C).filter(k=>k!==e.cc));e.pp.city=pick(C[o].cities);if(e.id)e.id.city=e.pp.city;return["pp-city","pp-country","Ville de délivrance invalide"]}},
{id:"seal",r:"seals",ok:e=>e.pm,go:e=>{e.pm.seal=pick(FAKE);return["pm-seal","rule-seals","Sceau falsifié"]}},
{id:"photo",r:"photo",ok:e=>true,go:e=>{e.pp.photo=otherFace(e.face,e.sex);return["pp-photo","portrait","La photo ne correspond pas au visage"]}},
{id:"noVx",r:"vax",ok:e=>!e.flaws.length&&e.vx,go:e=>{e.vx=null;return["vx-missing","rule-vax","Certificat de vaccination manquant"]}},
{id:"vxName",r:"vax",ok:e=>e.vx,go:e=>{e.vx.name=mutate(e.vx.name);return["vx-name","pp-name","Nom différent sur le certificat de vaccination"]}},
{id:"vxDate",r:"vax",ok:e=>e.vx,go:e=>{e.vx.date=addD(S.today,-R(1100,1600));return["vx-date","today","Vaccination de plus de 3 ans"]}},
{id:"purpose",r:"purpose",ok:e=>e.pm,go:e=>{e.said=pick(PURP.filter(p=>p!==e.pm.purpose));return["talk-purpose","pm-purpose","Motif annoncé différent du permis"]}},
{id:"weight",r:"weight",ok:e=>e.pm,go:e=>{e.kgR=e.pm.kg+R(6,14);if(has("search")){e.contra=pick(CONTRA);return["scale","pm-weight","Contrebande dissimulée (poids non conforme)",true]}return["scale","pm-weight","Poids non conforme"]}},
{id:"noWv",r:"work",ok:e=>!e.flaws.length&&e.wv,go:e=>{e.wv=null;return["wv-missing","pm-purpose","Visa de travail manquant"]}},
{id:"wvName",r:"work",ok:e=>e.wv,go:e=>{e.wv.name=mutate(e.wv.name);return["wv-name","pp-name","Nom différent sur le visa de travail"]}},
{id:"wvExp",r:"work",ok:e=>e.wv,go:e=>{e.wv.exp=addD(S.today,-R(1,90));return["wv-exp","today","Visa de travail expiré"]}},
{id:"dpCountry",r:"diplo",ok:e=>e.dp,go:e=>{e.dp.cc=pick(FOREIGN.filter(k=>k!==e.cc));return["dp-country","pp-country","Pays accréditant différent du passeport"]}},
{id:"dpName",r:"diplo",ok:e=>e.dp,go:e=>{e.dp.name=mutate(e.dp.name);return["dp-name","pp-name","Nom différent sur le laissez-passer"]}},
{id:"noId",r:"idcard",ok:e=>!e.flaws.length&&e.id,go:e=>{e.id=null;return["id-missing","pp-country","Carte d'identité intérieure manquante"]}},
{id:"idName",r:"idcard",ok:e=>e.id,go:e=>{e.id.name=mutate(e.id.name);return["id-name","pp-name","Nom différent sur la carte d'identité"]}},
{id:"idCity",r:"idcard",ok:e=>e.id,go:e=>{e.id.city=pick(C.SU.cities.filter(c=>c!==e.pp.city));return["id-city","pp-city","Ville différente sur la carte d'identité"]}}
];
function addFlaw(e,id){
  const c=FL.filter(f=>(id?f.id===id:has(f.r))&&f.ok(e)&&!e.flaws.some(x=>x.id===f.id));
  if(!c.length)return;
  const pool=[];c.forEach(f=>{pool.push(f);if(isNew(f.r))pool.push(f,f)});
  const f=pick(pool),r=f.go(e);
  e.flaws.push({id:f.id,keys:[r[0],r[1]],why:r[2],detain:!!r[3]});
}
const flawP = () => S.mode==="campaign" ? Math.min(.65,.36+S.day*.025) : Math.min(.65,.45+S.day*.02);

/* ---------- Voyageurs ---------- */
function verdict(e){e.needSearch=e.flaws.some(f=>f.id==="weight"&&f.detain);e.verdict=e.flaws.some(f=>f.detain)?"detain":e.flaws.length?"refuse":"accept";return e}
function gen(o={}){
  const foreign=o.cc?o.cc!=="SU":(has("soviet")?chance(.3):chance(.6));
  const cc=o.cc||(foreign?pick(FOREIGN):"SU"),co=C[cc];
  const sex=o.sex||(chance(.5)?"M":"F");
  const first=o.first||pick(sex==="M"?co.fm:co.ff);let last=o.last||pick(co.ln);if(sex==="F")last=co.fem(last);
  const name=last.toUpperCase()+", "+first,face=o.face||randFace(sex),num=cc+"-"+R(10000,99999),kg=R(50,104),purpose=o.purpose||pick(PURP);
  const diplo=o.diplo!==undefined?o.diplo:(foreign&&has("diplo")&&chance(.15));
  const e={cc,foreign,sex,name,face,kg,kgR:kg+R(-1,1),said:purpose,diplo,flaws:[],dob:new Date(R(1922,1966),R(0,11),R(1,28)),
    pp:{name,num,city:pick(co.cities),exp:addD(S.today,R(15,1500)),photo:face},pm:null,vx:null,wv:null,dp:null,id:null};
  if(diplo){e.dp={name,cc,rank:pick(RANKS),seal:pick(VALID)};e.said="Mission diplomatique"}
  else if(foreign&&has("permit"))e.pm={name,num,purpose,dur:DUR[purpose],exp:addD(S.today,R(3,180)),seal:pick(VALID),kg};
  if(e.pm&&purpose==="Travail"&&has("work"))e.wv={name,employer:pick(EMPLOYERS),exp:addD(S.today,R(10,365))};
  if(has("vax")&&!diplo)e.vx={name,date:addD(S.today,-R(20,1000)),dr:pick(DRS)};
  if(cc==="SU"&&has("idcard"))e.id={name,city:e.pp.city,num:"ВП-"+R(100000,999999)};
  if(has("soviet")&&foreign)e.flaws.push({id:"foreign1",keys:["pp-country","rule-soviet"],why:"Étranger admis un jour réservé aux citoyens soviétiques"});
  else if(!o.clean&&chance(flawP())){addFlaw(e);if(S.day>=4&&chance(.18))addFlaw(e)}
  if(o.after)o.after(e);
  e.greet=o.greet||pick(GREET);
  e.talk=o.talk||(diplo?pick(TALK_DIPLO):foreign?pick(TALK[e.said]):pick(TALK_SU));
  ["whisper","sysLine","offer","onDecide"].forEach(k=>{if(o[k]!==undefined)e[k]=o[k]});
  if(o.reply)e.flaws.forEach(f=>f.reply=o.reply);
  return verdict(e);
}
function genWanted(i,greet,reply){const w=S.wanted[i];const e=gen({clean:true,sex:w.sex,face:w.face,greet});e.flaws=[{id:"wanted",keys:["portrait","wanted-"+i],why:"Individu recherché : "+w.name,reply,detain:true}];return verdict(e)}

/* ---------- Personnages et choix de la campagne ---------- */
const F = () => S.f;
function campaignSpecials(d){
  const f=F(),L=[];
  if(d===1){
    L.push([1,()=>gen({cc:"FI",sex:"M",first:"Jari",last:"Virtanen",greet:"Terve ! On m'a dit que vous aviez la meilleure vodka du monde. Je viens vérifier. Scientifiquement.",reply:"Mais... c'est pour la science !"})]);
    L.push([4,()=>gen({cc:"SU",sex:"M",clean:true,greet:"Deux ans de garnison à Mourmansk. Je rentre voir ma mère. Elle ne sait pas que j'arrive."})]);
  }
  if(d===2)L.push([2,()=>gen({cc:"SU",sex:"F",first:"Zoïa",last:"Kouznetsov",clean:true,face:FACES.babushka,greet:"Tenez, mon petit, de la confiture de cassis. Pour votre... efficacité.",after:e=>{e.dob=new Date(1914,3,2)}})]);
  if(d===3){
    L.push([2,()=>gen({cc:"PL",sex:"M",first:"Marek",last:"Kartofel",clean:true,diplo:false,greet:"Bonjour ! Tout est parfaitement officiel. Très officiel.",after:e=>{e.pm.seal="КАРТОШКА · МОСКВА";e.flaws.push({id:"seal",keys:["pm-seal","rule-seals"],why:"Sceau falsifié (« pomme de terre »)"})},reply:"Fait main. Avec une pomme de terre. Joli travail, non ?"})]);
    L.push([4,()=>gen({cc:"SU",sex:"M",first:"Pavel",last:"Belov",clean:true,face:FACES.pavel,greet:"Добрый день, camarade.",whisper:"(à voix basse) Une femme viendra plus tard. Elle dira « l'aube se lève ». Laissez-la passer, quoi qu'il arrive. Nous saurons nous en souvenir."})]);
    L.push([7,()=>gen({cc:"CS",sex:"F",first:"Hana",clean:true,diplo:false,after:e=>addFlaw(e,"pmExp"),talk:"L'aube se lève, camarade.",onDecide:a=>{if(a==="accept"){f.aube++;f.susp++}}})]);
  }
  if(d===4){
    L.push([3,()=>gen({cc:"DD",sex:"F",first:"Heike",clean:true,diplo:false,greet:"Guten Tag. La photo date un peu, n'y faites pas attention.",after:e=>{e.pp.photo={cat:true};e.flaws.push({id:"photo",keys:["pp-photo","portrait"],why:"La photo du passeport est celle d'un chat"})},reply:"C'est Mitzi, mon chat. Ma photo était floue. On se ressemble, non ?"})]);
    L.push([6,()=>gen({clean:true,after:e=>addFlaw(e,"ppExp"),offer:15,whisper:"(Il glisse 15 ₽ sous son passeport.) Pour vos enfants, camarade. Personne n'en saura rien."})]);
  }
  if(d===5)L.push([2,()=>gen({cc:"PL",sex:"F",first:"Ewa",clean:true,diplo:false,greet:"Mon mari travaille à Leningrad depuis un an. Je ne l'ai pas revu depuis. S'il vous plaît.",after:e=>{e.vx.date=addD(S.today,-R(1098,1104));e.flaws.push({id:"vxDate",keys:["vx-date","today"],why:"Vaccination de plus de 3 ans (de quelques jours)"})},reply:"Le dispensaire était fermé tout l'hiver... Quelques jours de retard, ça change quoi ?"})]);
  if(d===6){
    const target=gen({cc:"PL",clean:true,diplo:false,onDecide:a=>{if(a==="detain"){f.loyal+=2;f.aube=Math.max(0,f.aube-1);return{ok:true,note:"Le Comité couvre votre décision."}}if(a==="accept")f.susp++}});
    L.push([1,()=>gen({cc:"SU",sex:"M",first:"Kirill",last:"Orlov",clean:true,face:FACES.kirill,greet:"Agent Orlov, du Comité. Pas de questions.",whisper:`Un certain ${target.name} passera aujourd'hui. Ses papiers seront en règle. Arrêtez-le. Le Comité couvrira votre décision.`})]);
    L.push([3,()=>genWanted(0,"Bonjour ! Je suis un honnête marchand de... choses. Des choses légales.","Moi ? Recherché ? Je suis flatté, mais non.")]);
    L.push([6,()=>target]);
    L.push([8,()=>genWanted(2)]);
  }
  if(d===7){
    L.push([2,()=>gen({cc:"FI",sex:"M",first:"Pekka",clean:true,diplo:false,greet:"Rien à déclarer ! À part ma joie d'être ici.",after:e=>{e.kgR=e.pm.kg+R(18,24);e.flaws.push({id:"weight",keys:["scale","pm-weight"],why:"Poids non conforme"})},reply:"Ce sont des muscles. Je fais beaucoup de sport. Surtout du transport de caviar."})]);
    L.push([5,()=>genWanted(1)]);
    L.push([7,()=>gen({cc:"SU",sex:"M",clean:true,face:FACES.grandpa,greet:"Je reviens de Helsinki, voir mon frère. Séparés depuis 1945. On a 78 ans tous les deux. C'était sans doute la dernière fois.",after:e=>{e.dob=new Date(1906,4,9)}})]);
  }
  if(d===8)L.push([3,()=>gen({cc:"DD",sex:"M",first:"Uwe",clean:true,diplo:false,after:e=>addFlaw(e,"weight"),offer:30,whisper:"(Il pose 30 ₽ sur le comptoir.) Pas besoin de fouiller, n'est-ce pas ?"})]);
  if(d===9&&f.aube>=1&&!f.denounced)L.push([4,()=>gen({cc:"MN",clean:true,diplo:false,purpose:"Travail",after:e=>{e.wv=null;e.flaws.push({id:"noWv",keys:["wv-missing","pm-purpose"],why:"Visa de travail manquant"})},talk:"L'aube se lève. Je viens... travailler.",onDecide:a=>{if(a==="accept"){f.aube++;f.susp++}}})]);
  if(d===10){
    if(f.envelope)L.push([2,()=>gen({cc:"FI",diplo:true,clean:true,greet:"Bonjour. Je crois que vous avez quelque chose pour moi.",sysLine:"Vous glissez discrètement l'enveloppe de Pavel entre ses papiers.",onDecide:a=>{if(a==="accept")f.aube++;else f.aube=Math.max(0,f.aube-1)}})]);
    if(f.susp>=3)L.push([5,()=>gen({cc:"SU",sex:"M",first:"Kirill",last:"Orlov",clean:true,face:FACES.kirill,greet:"Agent Orlov. Simple visite.",whisper:"Il y a beaucoup d'irrégularités à votre poste, camarade. Le Comité lit tous les rapports. Tous."})]);
  }
  if(d===11){
    L.push([3,()=>gen({cc:"SU",sex:"M",clean:true,after:e=>addFlaw(e,"noId"),greet:"Ma femme accouche à Leningrad, en ce moment même. Ma carte est restée à la maison. Je vous en supplie."})]);
    if(f.denounced)L.push([6,()=>gen({cc:"SU",sex:"F",last:"Belov",clean:true,greet:"Ils ont emmené mon mari, Pavel. Il y a quatre jours. Vous l'avez vu passer, vous… Vous savez quelque chose ?"})]);
  }
  if(d===12&&f.loyal>=2)L.push([4,()=>gen({cc:"SU",sex:"M",first:"Kirill",last:"Orlov",clean:true,face:FACES.kirill,greet:"Agent Orlov.",whisper:"Le Comité a remarqué votre loyauté, camarade. Nous en reparlerons ce soir."})]);
  return L;
}
// Événements du matin (campagne). Renvoie une config de choix ou null.
function morningEvent(d){
  const f=F();
  if(d===5&&f.aube>=1&&!f.denounced)return{title:"Une enveloppe sous la porte",text:"Ce matin, une enveloppe vous attendait sous la porte. À l'intérieur : 20 ₽ et un mot. « Merci. — Рассвет »",opts:[
    {t:"Garder l'argent",fn:()=>{S.money+=20}},{t:"Brûler l'enveloppe",fn:()=>{}}]};
  if(d===7&&f.aube>=1&&!f.denounced)return{title:"Pavel vous attend",text:"Pavel vous attend devant la guérite, le col relevé. « Dans trois jours, un diplomate finlandais passera. Glissez cette enveloppe dans ses papiers. Personne ne vous soupçonnera. »",opts:[
    {t:"Prendre l'enveloppe",fn:()=>{f.envelope=true;f.aube++;f.susp++}},
    {t:"Refuser",fn:()=>{}},
    {t:"Dénoncer Pavel au Comité",fn:()=>{f.denounced=true;f.loyal+=2;f.aube=0;S.money+=25}}]};
  return null;
}

/* ---------- Scène ---------- */
const sc=$("scene"),sx=sc.getContext("2d");let T=0;
const flakes=Array.from({length:70},()=>({x:Math.random()*160,y:Math.random()*72,v:.15+Math.random()*.35}));
function drawScene(){const p=(a,b,w,h,c)=>{sx.fillStyle=c;sx.fillRect(a,b,w,h)};T++;
p(0,0,160,72,"#27303f");p(0,24,160,20,"#2f3949");
for(let i=0;i<160;i+=4){const h=5+((i*37)%9);p(i,40-h,4,h,"#3b4658")}
p(20,6,2,2,"#f4f0e0");p(21,5,1,1,"#f4f0e0");
p(0,40,160,32,"#cdd2da");p(0,52,160,9,"#8d9099");for(let i=0;i<160;i+=10)p(i,56,5,1,"#c8c2a8");
for(let i=0;i<104;i+=6)p(i,34,1,8,"#5b5f68");p(0,35,104,1,"#5b5f68");p(0,38,104,1,"#5b5f68");
p(140,14,12,30,"#4a4030");p(138,10,16,5,"#6a5a40");p(141,16,10,4,"#e8c86a");p(145,1,1,9,"#999");p(146,1,7,4,"#b3302c");p(147,2,1,1,"#e8c86a");
p(104,30,16,22,"#6a5a40");p(102,28,20,3,"#4a4030");p(107,34,10,6,"#e8c86a");p(111,34,1,6,"#6a5a40");
p(121,44,3,14,"#3a3a3a");
if(S.gate>0){S.gate--;for(let i=0;i<9;i++)p(122,20+i*3,2,3,i%2?"#f2f2f2":"#c8302c")}else{for(let i=0;i<9;i++)p(124+i*4,45,4,2,i%2?"#f2f2f2":"#c8302c")}
const n=S.play?Math.min(11,S.queue.length+1):5;
for(let i=0;i<n;i++){const xx=94-i*8,bob=Math.floor(T/24+i)%7===0?1:0;p(xx+1,43+bob,3,3,SK[i%5]);p(xx+1,42+bob,3,1,HC[i%7]);p(xx,46+bob,5,7,CO[(i*3)%7]);p(xx+1,53,1,4,"#222");p(xx+3,53,1,4,"#222")}
for(const fl of flakes){p(fl.x|0,fl.y|0,1,1,"#f4f6fa");if(!reduced){fl.y+=fl.v;fl.x+=Math.sin((T+fl.v*100)/30)*.12;if(fl.y>72){fl.y=-1;fl.x=Math.random()*160}}}}
(function loop(){drawScene();requestAnimationFrame(loop)})();

/* ---------- Son ---------- */
let AC=null;
function snd(type){if(S.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
if(type==="stamp"){const b=AC.createBuffer(1,AC.sampleRate*.12|0,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);const s=AC.createBufferSource();s.buffer=b;const fi=AC.createBiquadFilter();fi.type="lowpass";fi.frequency.value=600;s.connect(fi).connect(AC.destination);s.start(t)}
else{const o=AC.createOscillator(),g=AC.createGain();o.type="square";o.frequency.value=type==="bad"?140:type==="call"?660:880;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.2)}}catch(_){}}

/* ---------- Rendu ---------- */
function hud(){$("hDay").textContent=S.mode==="endless"?S.day+" ∞":S.day+"/"+CAMPAIGN_DAYS;$("hDate").textContent=fmt(S.today);const m=Math.min(720,Math.floor(S.t/S.len*720));$("hClock").textContent=String(6+Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");$("hDone").textContent=S.done;$("hErr").textContent=S.err;$("hMoney").textContent=S.money}
function setSaveStatus(st){const el=$("hSave");el.textContent=st==="cloud"?"☁ synchronisé":st==="error"?"☁ erreur de synchro":st==="local"?"💾 sauvegardé":"";}
function say(who,t,k){const el=document.createElement("div");el.className="ln "+who;el.innerHTML=(who==="me"?"<b>Vous :</b> ":who==="npc"?"<b>Entrant :</b> ":"")+(k?`<span class="f" data-k="${k}">${esc(t)}</span>`:esc(t));$("log").appendChild(el);$("log").scrollTop=$("log").scrollHeight}
function renderBook(){
  let h=`<h3>Règlement · ${S.mode==="endless"?"jour "+S.day+" (infini)":"jour "+S.day}</h3><ul>`+activeRules().map(r=>`<li class="f${isNew(r.k)?" new":""}" data-k="rule-${r.k}">${esc(r.t)}</li>`).join("")+"</ul>";
  h+=`<h4>Pays</h4><p class="small" style="margin:0">`+Object.values(C).map(c=>`${c.n} = ${c.fr}`).join(" · ")+`</p>`;
  if(has("city")||has("seals"))h+=`<h4>Villes de délivrance</h4><ul class="small">`+Object.values(C).map(c=>`<li><b>${c.fr}</b> : ${c.cities.join(", ")}</li>`).join("")+`</ul><h4>Sceaux valides</h4><div class="seals f" data-k="rule-seals">`+VALID.map(s=>`<span class="seal">${s}</span>`).join("")+`</div>`;
  if(has("wanted"))h+=`<h4>Recherchés</h4><div class="wanted">`+S.wanted.map((w,i)=>`<div class="w f" data-k="wanted-${i}"><canvas width="32" height="32"></canvas><div><b>${esc(w.name)}</b><br><span class="small">${esc(w.crime)}</span></div></div>`).join("")+`</div>`;
  $("book").innerHTML=h;if(has("wanted"))$("book").querySelectorAll(".w canvas").forEach((c,i)=>drawFace(c,S.wanted[i].face,"#b9b4a6"));
}
const miss=(k,t)=>`<div class="doc miss f" data-k="${k}">${t}<br><small>non présenté</small></div>`;
function renderDesk(e){
  const co=C[e.cc];
  let h=`<div class="doc pp" style="--c:${co.col}"><div class="pph"><span class="f" data-k="pp-country">${co.n}</span><small>ПАСПОРТ · passeport</small></div><div class="ppb"><canvas id="ppPhoto" class="photo f" data-k="pp-photo" width="32" height="32"></canvas><dl>
<dt>Nom</dt><dd class="f" data-k="pp-name">${esc(e.pp.name)}</dd><dt>Né(e) le</dt><dd>${fmt(e.dob)}</dd><dt>Sexe</dt><dd>${e.sex}</dd>
<dt>Délivré</dt><dd class="f" data-k="pp-city">${esc(e.pp.city)}</dd><dt>N°</dt><dd class="f" data-k="pp-num">${esc(e.pp.num)}</dd><dt>Expire le</dt><dd class="f" data-k="pp-exp">${fmt(e.pp.exp)}</dd></dl></div><div class="stz" id="stz"></div></div>`;
  if(e.dp)h+=`<div class="doc dp"><div class="dh">Дипломатический пропуск<br><small>Laissez-passer diplomatique</small></div><dl><dt>Nom</dt><dd class="f" data-k="dp-name">${esc(e.dp.name)}</dd><dt>Rang</dt><dd>${e.dp.rank}</dd><dt>Pays accr.</dt><dd class="f" data-k="dp-country">${C[e.dp.cc].fr}</dd></dl><span class="seal">${esc(e.dp.seal)}</span></div>`;
  if(has("permit")){
    if(e.pm)h+=`<div class="doc pm"><div class="dh">Разрешение на въезд<br><small>Permis d'entrée</small></div><dl>
<dt>Nom</dt><dd class="f" data-k="pm-name">${esc(e.pm.name)}</dd><dt>Passeport</dt><dd class="f" data-k="pm-num">${esc(e.pm.num)}</dd><dt>Motif</dt><dd class="f" data-k="pm-purpose">${e.pm.purpose}</dd><dt>Durée</dt><dd>${e.pm.dur}</dd><dt>Valide au</dt><dd class="f" data-k="pm-exp">${fmt(e.pm.exp)}</dd>${has("weight")?`<dt>Poids décl.</dt><dd class="f" data-k="pm-weight">${e.pm.kg} kg</dd>`:""}</dl><span class="seal f" data-k="pm-seal">${esc(e.pm.seal)}</span></div>`;
    else if(!e.dp)h+=miss("pm-missing","Permis d'entrée");
  }
  if(has("work")&&e.pm&&e.pm.purpose==="Travail")h+=e.wv?`<div class="doc wv"><div class="dh">Разрешение на работу<br><small>Visa de travail</small></div><dl><dt>Nom</dt><dd class="f" data-k="wv-name">${esc(e.wv.name)}</dd><dt>Employeur</dt><dd>${esc(e.wv.employer)}</dd><dt>Valide au</dt><dd class="f" data-k="wv-exp">${fmt(e.wv.exp)}</dd></dl></div>`:miss("wv-missing","Visa de travail");
  if(has("vax"))h+=e.vx?`<div class="doc vx"><div class="dh">Справка о прививке<br><small>Certificat de vaccination</small></div><dl><dt>Nom</dt><dd class="f" data-k="vx-name">${esc(e.vx.name)}</dd><dt>Vaccin</dt><dd>Poliomyélite</dd><dt>Date</dt><dd class="f" data-k="vx-date">${fmt(e.vx.date)}</dd><dt>Médecin</dt><dd>${e.vx.dr}</dd></dl></div>`:(e.dp?"":miss("vx-missing","Certificat de vaccination"));
  if(has("idcard")&&e.cc==="SU")h+=e.id?`<div class="doc idc"><div class="dh">Внутренний паспорт<br><small>Carte d'identité intérieure</small></div><dl><dt>Nom</dt><dd class="f" data-k="id-name">${esc(e.id.name)}</dd><dt>N°</dt><dd>${e.id.num}</dd><dt>Ville</dt><dd class="f" data-k="id-city">${esc(e.id.city)}</dd></dl></div>`:miss("id-missing","Carte d'identité intérieure");
  $("desk").innerHTML=h;drawFace($("ppPhoto"),e.pp.photo,"#b9b4a6");
}

/* ---------- Inspection ---------- */
function clearSel(){S.sel=null;document.querySelectorAll(".f.sel").forEach(x=>x.classList.remove("sel"))}
function flash(keys,cls){keys.forEach(k=>document.querySelectorAll(`[data-k="${k}"]`).forEach(x=>{x.classList.add(cls);setTimeout(()=>x.classList.remove(cls),1600)}))}
function setInspect(v){S.inspect=v;document.body.classList.toggle("insp",v);$("bInspect").classList.toggle("on",v);$("bInspect").innerHTML=v?"Inspection : ON <small>(I)</small>":"Inspecter <small>(I)</small>";if(!v)clearSel();$("hint").textContent=v?"Cliquez sur deux éléments qui se contredisent (document, règle, visage, date…).":""}
function inspectClick(k){if(!S.cur||S.busy)return;
  if(!S.sel){S.sel=k;document.querySelectorAll(`[data-k="${k}"]`).forEach(x=>x.classList.add("sel"));$("hint").textContent="Premier élément choisi. Cliquez sur le second.";return}
  if(S.sel===k){clearSel();return}
  const a=S.sel,b=k;clearSel();const fl=S.cur.flaws.find(x=>x.keys.includes(a)&&x.keys.includes(b));
  if(fl){snd("bad");flash([a,b],"bad");$("hint").textContent="Incohérence : "+fl.why+".";if(!fl.found){fl.found=true;say("me",fl.id==="wanted"?"Votre visage me dit quelque chose.":"Expliquez-moi ça.");say("npc",fl.reply||pick(REP[fl.id]||["..."]))}}
  else{snd("call");flash([a,b],"good");$("hint").textContent="Aucune incohérence entre ces deux éléments."}}
document.addEventListener("click",ev=>{if(!S.inspect)return;const t=ev.target.closest("[data-k]");if(t){ev.preventDefault();inspectClick(t.dataset.k)}});

/* ---------- Déroulement d'une journée ---------- */
function prepareDay(){
  S.today=dateOf(S.day);
  S.prevRules=[...S.rules];
  S.rules=S.mode==="campaign"?campaignRules(S.day):endlessRules(S.day);
}
function startDay(){
  S.len=S.mode==="campaign"?LEN[S.day]:Math.max(150,240-S.day*6);
  S.t=0;S.over=false;S.busy=false;S.paused=false;S.done=S.ok=S.err=S.bonus=0;
  if(has("wanted")){const cr=shuffle(CRIMES);S.wanted=[0,1,2].map(i=>{const cc=pick(Object.keys(C)),co=C[cc],sex=chance(.7)?"M":"F";let l=pick(co.ln);if(sex==="F")l=co.fem(l);return{sex,name:l.toUpperCase()+", "+pick(sex==="M"?co.fm:co.ff),face:randFace(sex),crime:cr[i]}})}
  S.queue=Array.from({length:24},()=>gen());
  if(S.mode==="campaign")campaignSpecials(S.day).forEach(([at,mk])=>S.queue.splice(at,0,mk()));
  $("bDetain").hidden=!canDetain();$("bSearch").hidden=!has("search");$("scale").hidden=!has("weight");
  renderBook();hud();$("screen").hidden=true;S.play=true;setInspect(false);
  Music.setTempo(S.mode==="campaign"?82+S.day:Math.min(110,86+S.day*2));Music.setIntensity(1);
  next();
}
function next(){if(S.over){endDay();return}
  const e=S.queue.shift()||gen();S.cur=e;$("log").innerHTML="";renderDesk(e);
  const who=$("who");who.classList.remove("in");drawFace($("portrait"),e.face,"#4a4436");void who.offsetWidth;who.classList.add("in");snd("call");
  if(has("weight"))$("scale").innerHTML=`Balance : <b>${e.kgR} kg</b>`;
  say("me","Papiers, s'il vous plaît.");say("npc",e.greet);
  if(e.whisper)say("npc",e.whisper);
  if(has("permit")){say("me",e.foreign?"Motif de votre séjour ?":"Raison de votre passage ?");say("npc",e.talk,"talk-purpose")}
  if(e.sysLine)say("sys",e.sysLine);
}
function search(){if(!S.play||S.busy||!S.cur||!has("search"))return;const e=S.cur;if(e.searched){$("hint").textContent="Déjà fouillé.";return}
  S.busy=true;say("me","Ouvrez vos bagages.");snd("call");
  setTimeout(()=>{e.searched=true;if(e.needSearch){say("sys","Fouille : "+e.contra+" !");snd("bad");flash(["scale"],"bad")}else say("sys","Fouille : rien de suspect.");S.busy=false},1400)}
function reason(e,act){
  if(e.needSearch&&act==="detain"&&!e.searched)return"Arrestation pour contrebande sans fouille : aucune preuve.";
  if(e.verdict==="accept")return act==="detain"?"Arrestation d'un voyageur en règle.":"Refus injustifié : les documents étaient en règle.";
  const w=e.flaws.map(x=>x.why).join(" ; ");
  if(act==="accept")return"Entrée autorisée malgré : "+w+".";
  if(e.verdict==="detain")return w+" : il fallait "+(e.needSearch?"fouiller puis arrêter.":"l'arrêter.");
  return"Arrestation injustifiée, un refus suffisait ("+w+").";
}
let citeT=0;
function cite(t){const c=$("cite"),pen=has("strict")||S.err>2;c.innerHTML=`<b>${pen?"Citation · pénalité "+(has("strict")?10:5)+" ₽":"Avertissement"} n°${S.err}</b><p>${esc(t)}</p>`;c.hidden=false;clearTimeout(citeT);citeT=setTimeout(()=>c.hidden=true,5000)}
function decide(act){if(!S.play||S.paused||S.busy||!S.cur)return;if(act==="detain"&&!canDetain())return;S.busy=true;setInspect(false);
  const e=S.cur,m={accept:["ВЪЕЗД РАЗРЕШЁН","ok"],refuse:["ОТКАЗАНО","no"],detain:["ЗАДЕРЖАН","det"]}[act];
  let ok=act===e.verdict&&!(e.needSearch&&act==="detain"&&!e.searched);
  const hook=e.onDecide?e.onDecide(act)||{}:{};if(hook.ok!==undefined)ok=hook.ok;
  const z=$("stz");if(z)z.innerHTML=`<div class="stamp ${m[1]}">${m[0]}</div>`;snd("stamp");
  S.done++;S.tDone++;if(ok){S.ok++;S.tOk++}else{S.err++;S.tErr++;setTimeout(()=>snd("bad"),200);cite(reason(e,act))}
  if(hook.note)say("sys",hook.note);
  if(e.offer){if(act==="accept"){S.bonus+=e.offer;S.f.bribes++;S.f.susp++;say("sys",`Vous empochez les ${e.offer} ₽.`)}else say("npc","(Il reprend son argent en grommelant.)")}
  if(act==="accept")S.gate=90;if(act==="detain")say("sys","Deux gardes emmènent l'entrant.");
  setTimeout(()=>say("npc",pick(LEAVE[act])),300);hud();
  setTimeout(()=>$("who").classList.remove("in"),1300);
  setTimeout(()=>{S.busy=false;S.cur=null;if(S.over)endDay();else next()},1900);
}
setInterval(()=>{if(!S.play||S.paused)return;S.t+=.25;if(S.t>=S.len&&!S.over){S.over=true;say("sys","18:00 · Fin du service. Le poste ferme.");if(!S.busy){S.busy=true;setTimeout(()=>{S.busy=false;endDay()},1400)}}hud()},250);
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S.play)S.paused=true;else if(!document.hidden&&S.play&&$("screen").hidden)S.paused=false});

/* ---------- Sauvegarde ---------- */
const snap=()=>({mode:S.mode,day:S.day,money:S.money,tDone:S.tDone,tOk:S.tOk,tErr:S.tErr,f:S.f,fam:S.fam,prevRules:S.prevRules});
function persist(){const p={};p[S.mode]=JSON.parse(JSON.stringify(snap()));if(S.mode==="endless")p.best=Math.max(Save.get().best||0,S.day-1);Save.set(p).then(setSaveStatus)}
function clearRun(){const p={};p[S.mode]=null;if(S.mode==="endless")p.best=Math.max(Save.get().best||0,S.day-1);Save.set(p).then(setSaveStatus)}
function resume(mode){const s=Save.get()[mode];if(!s)return;Object.assign(S,JSON.parse(JSON.stringify(s)));S.mode=mode;S.rules=new Set(S.prevRules||[]);showBrief()}
function newRun(mode){Object.assign(S,{mode,day:1,money:30,tDone:0,tOk:0,tErr:0,f:freshF(),fam:freshFam(),rules:new Set(),prevRules:[]});persist();showBrief()}

/* ---------- Écrans ---------- */
function screen(h){Music.setIntensity(0);S.paused=true;const s=$("screen");s.innerHTML=h;s.hidden=false;const b=s.querySelector("button.big");if(b)b.focus()}
function closeScreen(){$("screen").hidden=true;S.paused=false}
function choice(cfg,done){
  screen(`<div class="paper"><div class="mast">${esc(cfg.title)}</div><p>${esc(cfg.text)}</p><div class="opts">${cfg.opts.map((o,i)=>`<button class="big alt" data-i="${i}">${esc(o.t)}</button>`).join("")}</div></div>`);
  $("screen").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{cfg.opts[+b.dataset.i].fn();done()});
}
function rulesHtml(){return activeRules().map(r=>`<li${isNew(r.k)?' class="new"':""}>${isNew(r.k)?"<b>Nouveau :</b> ":""}${esc(r.t)}</li>`).join("")}
function showBrief(){
  prepareDay();const d=S.day;
  const n=S.mode==="campaign"?NEWS[d]:[`Directives du jour n°${d}`,"Le ministère a remanié le règlement. Lisez-le attentivement : certaines règles disparaissent, d'autres se combinent.",pick(QUIPS)];
  screen(`<div class="paper"><div class="mast">ПРАВДА ГРАНИЦЫ<small>La Pravda des frontières · ${fmt(dateOf(d))} · ${S.mode==="campaign"?`jour ${d}/${CAMPAIGN_DAYS}`:`mode infini, jour ${d}`}</small></div><h2>${esc(n[0])}</h2><p>${esc(n[1])}</p><p class="side">${esc(n[2])}</p><h3>Directives du jour</h3><ul>${rulesHtml()}</ul><button id="go" class="big">Prendre son poste</button> <button id="quit" class="big alt">Menu</button></div>`);
  $("go").onclick=()=>{const ev=S.mode==="campaign"?morningEvent(d):null;if(ev)choice(ev,startDay);else startDay()};
  $("quit").onclick=showTitle;
}
const famState=m=>m.gone?"hospitalisée":m.sick?"malade":m.hunger>0&&m.cold>0?"a faim et froid":m.hunger>0?"a faim":m.cold>0?"a froid":"en forme";
function endDay(){if(!S.play)return;S.play=false;S.cur=null;setInspect(false);$("who").classList.remove("in");$("cite").hidden=true;
  const pay=S.ok*5,pen=has("strict")?S.err*10:Math.max(0,S.err-2)*5;
  S.money+=pay-pen+S.bonus;hud();
  const rows=`<tr><td>Voyageurs traités</td><td>${S.done}</td></tr><tr><td>Décisions correctes (× 5 ₽)</td><td>+${pay} ₽</td></tr><tr><td>Pénalités (${S.err} erreur${S.err>1?"s":""})</td><td>−${pen} ₽</td></tr>${S.bonus?`<tr><td>Revenus « divers »</td><td>+${S.bonus} ₽</td></tr>`:""}<tr class="tot"><td>Disponible</td><td>${S.money} ₽</td></tr>`;
  if(S.mode==="endless")return endlessEvening(rows);
  campaignEvening(rows);
}
function campaignEvening(rows){
  if(S.money<15){S.money=Math.max(S.money,0);return showEnd("debt")}
  const sick=S.fam.some(m=>m.sick&&!m.gone);
  const items=[{k:"rent",t:"Loyer",c:15,req:true},{k:"heat",t:"Chauffage",c:10},{k:"food",t:"Nourriture",c:10}];if(sick)items.push({k:"meds",t:"Médicaments",c:15});
  const warn=S.f.susp>=3?`<p class="side">Un homme en manteau gris attendait au coin de votre rue ce soir. Il ne vous a pas quitté des yeux.</p>`:`<p>${esc(pick(QUIPS))}</p>`;
  screen(`<div class="paper"><div class="mast">Rapport de fin de service<small>Jour ${S.day}/${CAMPAIGN_DAYS} · ${fmt(S.today)}</small></div><table>${rows}</table>
<h3>Dépenses du soir</h3><div class="budget">${items.map(i=>`<label><input type="checkbox" data-k="${i.k}" data-c="${i.c}" ${i.req?"checked disabled":"checked"}> ${i.t} <span>−${i.c} ₽</span></label>`).join("")}</div>
<p id="bTot"></p><p class="err" id="bErr"></p>
<h3>Famille</h3><ul class="fam">${S.fam.map(m=>`<li>${esc(m.n)} : <b>${famState(m)}</b></li>`).join("")}</ul>${warn}
<button id="go" class="big">Valider</button></div>`);
  const boxes=[...$("screen").querySelectorAll("input[data-k]")];
  const total=()=>boxes.filter(b=>b.checked).reduce((s,b)=>s+ +b.dataset.c,0);
  const upd=()=>{$("bTot").textContent=`Total : ${total()} ₽ · Reste : ${S.money-total()} ₽`;$("bErr").textContent=""};
  boxes.forEach(b=>b.onchange=upd);upd();
  $("go").onclick=()=>{const t=total();if(t>S.money){$("bErr").textContent="Pas assez d'argent : décochez une dépense.";return}
    const paid={};boxes.forEach(b=>paid[b.dataset.k]=b.checked);S.money-=t;
    S.fam.forEach(m=>{if(m.gone)return;m.hunger=paid.food?0:m.hunger+1;m.cold=paid.heat?0:m.cold+1;
      if(m.sick){if(paid.meds){m.sick=false;m.sickDays=0}else if(++m.sickDays>=2)m.gone=true}
      else if(m.hunger>=2||m.cold>=2)m.sick=true});
    if(S.day>=9&&S.f.susp>=5)return showEnd("arrested");
    if(S.day>=CAMPAIGN_DAYS)return finale();
    S.day++;persist();showBrief();
  };
}
function endlessEvening(rows){
  const exp=35+5*Math.floor(S.day/3);S.money-=exp;const lost=S.money<0;
  screen(`<div class="paper"><div class="mast">Rapport de fin de service<small>Mode infini · jour ${S.day}</small></div><table>${rows}<tr><td>Loyer, chauffage, nourriture</td><td>−${exp} ₽</td></tr><tr class="tot"><td>Épargne</td><td>${S.money} ₽</td></tr></table><p>${lost?"Vous ne pouvez plus payer.":esc(pick(QUIPS))}</p><button id="go" class="big">${lost?"Continuer":"Jour suivant"}</button></div>`);
  $("go").onclick=()=>{if(lost){S.day++;return showEnd("endless")}S.day++;persist();showBrief()};
}
function finale(){
  const f=S.f,acc=S.tDone?S.tOk/S.tDone:0;
  const fallback=()=>{if(f.loyal>=2)choice({title:"Le Comité",text:"Kirill Orlov vous attend devant chez vous. « Le Comité a besoin d'hommes comme vous. Un bureau, un salaire double. Il suffit de dire oui. »",opts:[{t:"Accepter le poste",fn:()=>{S._end="comite"}},{t:"Décliner poliment",fn:()=>{S._end=null}}]},()=>showEnd(S._end||(acc>=.9?"medal":acc>=.7?"kept":"siberia")));
    else showEnd(acc>=.9?"medal":acc>=.7?"kept":"siberia")};
  if(f.aube>=2&&!f.denounced)choice({title:"Рассвет",text:"Un mot glissé dans votre manteau : « Ce soir, 23 h. Ouvrez la barrière. Quarante personnes attendent dans la forêt. Il y a de la place pour les vôtres. — Pavel »",opts:[
    {t:"Ouvrir la barrière et partir avec eux",fn:()=>{S._end=f.susp-f.aube>=1?"ambush":"freedom"}},
    {t:"Ouvrir la barrière, mais rester",fn:()=>{S._end=f.susp-f.aube>=2?"ambush":"hero"}},
    {t:"Ne rien faire",fn:()=>{S._end=null}}]},()=>S._end?showEnd(S._end):fallback());
  else fallback();
}
function showEnd(kind){
  S.play=false;const acc=S.tDone?Math.round(S.tOk/S.tDone*100):0;const [t,b]=ENDINGS[kind];
  let fam="";if(S.mode==="campaign"){const gone=S.fam.filter(m=>m.gone),left=kind==="freedom";
    fam=`<p class="side">${gone.length?gone.map(m=>esc(m.n)).join(" et ")+(gone.length>1?" ont été hospitalisées":" a été hospitalisée")+(left?" et n'ont pas pu vous suivre.":"."):"Les vôtres sont en bonne santé."}</p>`}
  clearRun();
  screen(`<div class="paper"><div class="mast">${kind==="endless"?"Fin de partie":"Épilogue"}</div><h2>${esc(t)}</h2><p>${esc(b)}</p>${fam}<table><tr><td>${S.mode==="endless"?"Jours tenus":"Jours de service"}</td><td>${S.mode==="endless"?S.day-1:S.day+"/"+CAMPAIGN_DAYS}</td></tr><tr><td>Voyageurs traités</td><td>${S.tDone}</td></tr><tr><td>Précision</td><td>${acc} %</td></tr><tr><td>Épargne finale</td><td>${S.money} ₽</td></tr>${S.mode==="endless"?`<tr><td>Record</td><td>${Math.max(Save.get().best||0,S.day-1)} jours</td></tr>`:""}</table><button id="go" class="big">Retour au menu</button></div>`);
  $("go").onclick=showTitle;
}

/* ---------- Menu et comptes ---------- */
function showTitle(){
  S.play=false;const sv=Save.get();
  screen(`<div class="title"><h1>КПП-7</h1><p class="sub">Border Paper · poste-frontière n°7</p><p>Mars 1984. Vous êtes agent au poste-frontière n°7. Contrôlez les papiers, appliquez le règlement, nourrissez votre famille. Et choisissez votre camp.</p>
<div class="menu">
${sv.campaign?`<button id="mCont" class="big">Continuer la campagne · jour ${sv.campaign.day}</button>`:""}
<button id="mNew" class="big ${sv.campaign?"alt":""}">${sv.campaign?"Nouvelle campagne":"Commencer la campagne"}</button>
${sv.endless?`<button id="mECont" class="big alt">Continuer l'infini · jour ${sv.endless.day}</button>`:""}
<button id="mEnd" class="big alt">Mode infini</button>
<button id="mMusic" class="alt">${Music.isOn()?"Musique : oui":"Musique : non"}</button>
</div>
<p class="small">Record en mode infini : ${sv.best||0} jour${(sv.best||0)>1?"s":""}</p>
${sv.campaign||sv.endless||sv.best?`<button id="mReset" class="alt">Réinitialiser ma progression</button>`:""}
<div id="acct" class="acct"></div>
<details class="how"><summary>Comment jouer</summary><ul><li><b>Accepter / Refuser</b> : tamponnez le passeport. Plus tard : <b>Arrêter</b> et <b>Fouiller</b>.</li><li><b>Inspecter</b> : cliquez sur deux éléments qui se contredisent (un champ, une règle, la date du jour, le visage) pour confronter l'entrant.</li><li>Chaque jour : 2 erreurs tolérées, puis 5 ₽ de pénalité. Le soir, payez loyer, chauffage, nourriture et médicaments.</li><li>Certains voyageurs vous proposeront des marchés. Vos choix décident de la fin.</li><li>Raccourcis : A, R, D, F, I, Échap.</li></ul></details></div>`);
  if($("mCont"))$("mCont").onclick=()=>resume("campaign");
  $("mNew").onclick=()=>sv.campaign?confirmBox("Nouvelle campagne",`Votre campagne en cours (jour ${sv.campaign.day}) sera remplacée. Continuer ?`,"Recommencer",()=>newRun("campaign")):newRun("campaign");
  if($("mECont"))$("mECont").onclick=()=>resume("endless");
  $("mEnd").onclick=()=>sv.endless?confirmBox("Mode infini",`Votre partie infinie en cours (jour ${sv.endless.day}) sera remplacée. Votre record est conservé. Continuer ?`,"Nouvelle partie",()=>newRun("endless")):newRun("endless");
  $("mMusic").onclick=toggleMusic;
  if($("mReset"))$("mReset").onclick=()=>confirmBox("Réinitialiser ma progression",`Cela efface la campagne en cours, la partie infinie et votre record${Save.user()?", dans ce navigateur et sur votre compte en ligne":" dans ce navigateur"}. C'est définitif.`,"Tout effacer",async()=>{setSaveStatus(await Save.reset());showTitle()});
  renderAccount();
}
function confirmBox(title,text,okLabel,onOk){
  screen(`<div class="paper"><div class="mast">${esc(title)}</div><p>${esc(text)}</p><div class="opts"><button id="cOk" class="big">${esc(okLabel)}</button><button id="cNo" class="big alt">Annuler</button></div></div>`);
  $("cOk").onclick=onOk;$("cNo").onclick=showTitle;$("cNo").focus();
}
function renderAccount(){
  const el=$("acct");if(!el)return;
  if(!Save.enabled){el.innerHTML=`<p class="small">Sauvegarde locale activée. Comptes en ligne : non configurés.</p>`;return}
  const u=Save.user();
  if(u){const ps=(u.user_metadata&&u.user_metadata.pseudo)||u.email;el.innerHTML=`<p class="small">Connecté : <b>${esc(ps)}</b> · progression synchronisée</p><button id="aOut" class="alt">Se déconnecter</button>`;$("aOut").onclick=async()=>{await Save.signOut();renderAccount()};return}
  el.innerHTML=`<form id="aForm" class="aform"><p class="small"><b>Compte</b> : sauvegardez votre progression en ligne.</p>
<input id="aEmail" type="email" placeholder="email@exemple.fr" autocomplete="email" required>
<input id="aPseudo" type="text" placeholder="Pseudo (inscription)" autocomplete="nickname">
<input id="aPw" type="password" placeholder="Mot de passe (6 caractères min.)" autocomplete="current-password" required minlength="6">
<div class="row"><button type="submit" id="aIn">Se connecter</button><button type="button" id="aUp" class="alt">Créer un compte</button></div><p id="aMsg" class="small"></p></form>`;
  const msg=t=>$("aMsg").textContent=t;
  $("aForm").onsubmit=async ev=>{ev.preventDefault();msg("Connexion…");try{await Save.signIn($("aEmail").value.trim(),$("aPw").value);showTitle()}catch(e){msg("Échec : "+(e.message||e))}};
  $("aUp").onclick=async()=>{const em=$("aEmail").value.trim(),pw=$("aPw").value;if(!em||pw.length<6){msg("Email et mot de passe (6 caractères min.) requis.");return}msg("Création…");try{const r=await Save.signUp(em,pw,$("aPseudo").value.trim());if(r==="confirm")msg("Compte créé. Confirmez votre email, puis connectez-vous.");else showTitle()}catch(e){msg("Échec : "+(e.message||e))}};
}

/* ---------- Contrôles ---------- */
$("bAccept").onclick=()=>decide("accept");$("bRefuse").onclick=()=>decide("refuse");$("bDetain").onclick=()=>decide("detain");$("bSearch").onclick=search;
$("bInspect").onclick=()=>{if(S.play)setInspect(!S.inspect)};
$("bMute").onclick=()=>{S.mute=!S.mute;$("bMute").textContent=S.mute?"Bruitages : non":"Bruitages : oui"};
const musicLabel=()=>Music.isOn()?"Musique : oui":"Musique : non";
function toggleMusic(){Music.toggle();$("bMusic").textContent=musicLabel();if($("mMusic"))$("mMusic").textContent=musicLabel()}
$("bMusic").onclick=toggleMusic;$("bMusic").textContent=musicLabel();
["pointerdown","keydown"].forEach(t=>document.addEventListener(t,()=>Music.start(),{once:true}));
$("bMenu").onclick=()=>{if(S.play&&!confirmQuit())return;showTitle()};
function confirmQuit(){S.play=false;return true}
document.addEventListener("keydown",ev=>{if(!S.play||S.paused||ev.ctrlKey||ev.metaKey||ev.altKey)return;if(ev.target.closest&&ev.target.closest("input"))return;const k=ev.key.toLowerCase();
  if(k==="a")decide("accept");else if(k==="r")decide("refuse");else if(k==="d")decide("detain");else if(k==="f")search();else if(k==="i")setInspect(!S.inspect);else if(k==="escape"){if(S.sel)clearSel();else setInspect(false)}});

hud();showTitle();Save.init(()=>{if(!S.play)renderAccount()}).then(()=>{if(!S.play&&$("acct"))showTitle()});
window.__S=S;window.__G={decide,search,gen,campaignRules,endlessRules,has};
}
