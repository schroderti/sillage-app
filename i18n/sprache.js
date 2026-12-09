/* Sillage – Übersetzer. Die App ist auf Deutsch geschrieben; ist Englisch eingestellt,
   tauscht dieses Skript jeden Text auf dem Bildschirm gegen die englische Fassung.
   W = feste Texte (aus i18n/*-en.txt), R = Sätze mit Zahlen oder Namen (Muster unten). */
(function(){
const W=new Map(Object.entries(window.SILLAGE_EN_W||{})), LC=new Map();
for(const [k,v] of W) LC.set(k.toLowerCase(),v);
const klein=s=>s&&s[0].toLowerCase()+s.slice(1);
function tw(s){
  if(W.has(s)) return W.get(s);
  const l=LC.get(s.toLowerCase()); if(l===undefined) return null;
  return s[0]!==s[0].toUpperCase()?klein(l):l;
}
// Listen wie „Holzig, Würzig · Sommer“ Stück für Stück
function tl(s){
  const v=tw(s); if(v!=null) return v;
  if(!/, | · | und /.test(s)) return null;
  let treffer=false;
  const out=s.split(/(, | · | und )/).map(p=>{ if(p===", "||p===" · ") return p; if(p===" und ") return " and "; const x=tw(p); if(x!=null){treffer=true; return x;} return p; });
  return treffer?out.join(""):null;
}
const t=s=>{ if(s==null) return ""; const v=tl(s); return v==null?s:v; };
const n1=(n,a,b)=>n==1?a:b;
const EIGEN=/^([A-Z][a-z]+(ian|ese|ish)|African|Arabian|Moroccan|Guatemalan|Sichuan|Amalfi|Atlas|Bourbon|French|Granny|Smith|Grasse|Earl|Grey|Java|Madagascar|Peru|Singapore|Taif|Thai|Tolu|Virginia)$/;   // Herkunft/Eigennamen bleiben groß
const tk=s=>t(s).split(", ").map(w=>w.split(" ").map(x=>EIGEN.test(x)?x:klein(x)).join(" ").replace(/\/([A-Z])/g,(m,c)=>"/"+c.toLowerCase())).join(", ");   // Liste klein: „winter, date, party“   // Einzahl/Mehrzahl

const R=[
  [/^(Guten Morgen|Hallo|Guten Abend|Gute Nacht)(?:(, | )([^·]*?))?( ?·)?$/,(m,g,sep,name,dot)=>t(g)+(name&&name.trim()?(g==="Hallo"?" ":", ")+name.trim():"")+(dot?" ·":"")],
  [/^(-?\d+)° (sonnig|bewölkt|Nebel|Regen|Schnee|Schauer)$/,(m,n,w)=>n+"° "+klein(t(w))],
  [/^(Sonnig|Bewölkt|Nebel|Regen|Schnee|Schauer) · (.+)$/,(m,w,o)=>t(w)+" · "+t(o)],
  [/^Bei (-?\d+)° leicht genug, wird in der Wärme nicht zu schwer$/,(m,n)=>`Light enough for ${n}°, won't feel heavy in the heat`],
  [/^Bei (-?\d+)° genau richtig: warm und dicht$/,(m,n)=>`Just right at ${n}°: warm and dense`],
  [/^Die Intensität passt zu (-?\d+)°$/,(m,n)=>`The intensity suits ${n}°`],
  [/^Für (-?\d+)° eigentlich etwas zu (schwer|leicht)$/,(m,n,w)=>`Actually a bit too ${w==="schwer"?"heavy":"light"} for ${n}°`],
  [/^Passt zum Anlass: (.+)$/,(m,a)=>"Suits the occasion: "+t(a)],
  [/^Für (.+) nicht ideal, passt aber sonst am besten$/,(m,a)=>`Not ideal for ${klein(t(a))}, but the best match otherwise`],
  [/^Passt zu deiner Stimmung: (.+)$/,(m,a)=>"Matches your mood: "+klein(t(a))],
  [/^Typisch für den (.+)$/,(m,a)=>"Typical for "+klein(t(a))],
  [/^Hält etwa ([\d.,]+) Stunden$/,(m,n)=>`Lasts about ${n} hours`],
  [/^Hält nur etwa ([\d.,]+) Stunden – zum Nachsprühen mitnehmen$/,(m,n)=>`Only lasts about ${n} hours – take it along to reapply`],
  [/^Fast leer, noch (\d+) %$/,(m,n)=>`Almost empty, ${n} % left`],
  [/^([\d.,]+) Stunden$/,(m,n)=>n+" hours"],
  [/^Zuletzt getragen · (\d+) Sprüher$/,(m,n)=>`Last worn · ${n} ${n1(n,"spray","sprays")}`],
  [/^(.+) · (\d+) Sprüher · noch (\d+) %$/,(m,a,n,p)=>`${a} · ${n} ${n1(n,"spray","sprays")} · ${p} % left`],
  [/^(.+) · (\d+) % voll$/,(m,a,p)=>`${a} · ${p} % full`],
  [/^(\d+) Sprüher$/,(m,n)=>`${n} ${n1(n,"spray","sprays")}`],
  [/^Kein Duft in deinem Schrank passt zu „(.*)“\.$/,(m,q)=>`No perfume in your cabinet matches “${q}”.`],
  [/^(\d+) von (\d+) Düften$/,(m,a,b)=>`${a} of ${b} perfumes`],
  [/^(\d+) (Duft|Düfte)( ·)?$/,(m,n,_,d)=>`${n} ${n1(n,"perfume","perfumes")}${d||""}`],
  [/^(\d+) (Duft|Düfte) · zusammen ca\. (\d+) €$/,(m,n,_,s)=>`${n} ${n1(n,"perfume","perfumes")} · approx. €${s} in total`],
  [/^(.+) fast leer$/,(m,a)=>a+" almost empty"],
  [/^Jetzt (-?\d+)°, (.+)$/,(m,n,o)=>`Now ${n}°, ${t(o)}`],
  [/^Noch offen: (.+)$/,(m,a)=>"Still open: "+t(a)],
  [/^(\d+)\. Platz$/,(m,n)=>"No. "+n],
  [/^Alle deine Düfte bewertet \((\d+)\)$/,(m,n)=>`All your perfumes ranked (${n})`],
  [/^Für (.+?) bist du gut ausgestattet\. Für (.+) hast du noch nichts Passendes\.$/,(m,a,b)=>`You're well stocked for ${tk(a)}. You have nothing yet for ${tk(b)}.`],
  [/^Für (.+?) bist du gut ausgestattet\. Hier sind Ideen für mehr Abwechslung\.$/,(m,a)=>`You're well stocked for ${tk(a)}. Here are ideas for more variety.`],
  [/^Für (.+) hast du noch nichts Passendes\.$/,(m,a)=>`You have nothing yet for ${tk(a)}.`],
  [/^Am meisten fehlt: (.+)$/,(m,a)=>"Missing most: "+t(a)],
  [/^Du hast (\d+) passende Düfte\.$/,(m,n)=>`You have ${n} matching perfumes.`],
  [/^Du hast schon (\d+) passende Düfte\. Für mehr Abwechslung:$/,(m,n)=>`You already have ${n} matching perfumes. For more variety:`],
  [/^Hat (.+) – wie Düfte, die du magst\.$/,(m,a)=>`Has ${tk(a)} – like perfumes you love.`],
  [/^„(.*)“ gibt es noch nicht in Sillage\.$/,(m,q)=>`“${q}” isn't in Sillage yet.`],
  [/^„(.*)“ nicht gefunden$/,(m,q)=>`“${q}” not found`],
  [/^(.+) ist jetzt in deinem Schrank$/,(m,a)=>`${a} is now in your cabinet`],
  [/^(.+) ist schon in deinem Schrank$/,(m,a)=>`${a} is already in your cabinet`],
  [/^Live-Wetter aktiv: (-?\d+)° an deinem Ort$/,(m,t)=>`Live weather on: ${t}° at your location`],
  [/^Live-Wetter aktiv: (-?\d+)° in (.+)$/,(m,t,o)=>`Live weather on: ${t}° in ${o}`],
  [/^(?:([\d.,]+) ml · )?(?:bei (.+?) · )?Preis ungefähr, kann sich ändern\.$/,(m,ml,s)=>(ml?ml+" ml · ":"")+(s?"at "+s+" · ":"")+"Approximate price, may change."],
  [/^Im Shop ansehen · (.+)$/,(m,s)=>"View in shop · "+s],
  [/^Flaschengröße: ([\d.,]+) ml$/,(m,n)=>`Bottle size: ${n} ml`],
  [/^(.+) wirklich aus deinem Schrank entfernen\? Bewertung, Komplimente und Füllstand gehen dabei verloren\.( Dein Foto wird auch gelöscht\.)?$/,(m,a,f)=>`Really remove ${a} from your cabinet? Rating, compliments and fill level will be lost.${f?' Your photo will be deleted too.':''}`],
  [/^Heute passt (.+) von (.+)\.$/,(m,a,b)=>`Today ${a} by ${b} is a great fit.`],
  [/^(.+) hat noch (\d+) %\. Zeit für Nachschub\?$/,(m,a,p)=>`${a} has ${p} % left. Time for a refill?`],
  [/^(\d+) Düfte aus dem Widget eingetragen$/,(m,n)=>`${n} perfumes logged from the widget`],
  [/^Kostenlos passen (\d+) Düfte in deinen Schrank\. Mit Pro unbegrenzt\.$/,(m,n)=>`The free cabinet holds ${n} perfumes. Unlimited with Pro.`],
  [/^Kostenlos passen (\d+) Düfte hinein$/,(m,n)=>`Free version: room for ${n} perfumes`],
  [/^(?:(\d+) Tage gratis, danach )?(.+?) pro (Monat|Jahr)\. Verlängert sich automatisch, jederzeit in den iPhone-Einstellungen kündbar\.$/,(m,d,p,z)=>(d?`${d} days free, then `:"")+`${p} per ${z==="Monat"?"month":"year"}. Renews automatically, cancel any time in your iPhone settings.`],
  [/^Aktiv: (.+)\. Danke, dass du Sillage unterstützt\.$/,(m,a)=>`Active: ${t(a)}. Thank you for supporting Sillage.`],
  [/^(.+)\/Monat(?: · (\d+) % gespart)?$/,(m,p,s)=>`${p}/month`+(s?` · save ${s} %`:"")],
  [/^Für (.+) kaufen$/,(m,p)=>"Buy for "+p],
  [/^(\d+) Tage gratis testen$/,(m,n)=>`Try ${n} days free`],
  [/^(\d+)× getragen$/,(m,n)=>`worn ${n}×`],
  [/^seit (\d+) Tagen$/,(m,n)=>`${n} days ago`],
  [/^Sicherung vom (.+) Uhr laden\? Dein jetziger Schrank auf diesem Gerät wird dabei ersetzt\.$/,(m,d)=>`Load the backup from ${d}? The cabinet on this device will be replaced.`],
  [/^zuletzt (.+) Uhr$/,(m,d)=>"last "+d],
  [/^Gerade fast leer: (.+)$/,(m,a)=>"Almost empty: "+a],
  [/^Kein Flakon unter (\d+) %\.$/,(m,n)=>`No bottle below ${n} %.`],
  [/^Heute noch nichts eingetragen – Erinnerung um (.+) Uhr\.$/,(m,z)=>`Nothing logged today – reminder at ${z}.`],
  [/^Wetter jetzt: (-?[\d.,]+)° in (.+?)( – GPS ist nicht erlaubt, darum die Stadt)?$/,(m,n,o,g)=>`Weather now: ${n}° in ${t(o)}`+(g?" – GPS isn't allowed, so using the city":"")],
  [/^Richtet sich nach deinem Schrank – gerade: (.+)\. Gilt für die Kauftipps\.$/,(m,a)=>`Based on your cabinet – currently: ${t(a)}. Applies to Shopping.`],
  [/^Alle (\d+) Düfte von der Wunschliste nehmen\?$/,(m,n)=>`Remove all ${n} perfumes from your wishlist?`],
  [/^([\d.,]+) Düfte in der Datenbank$/,(m,n)=>`${n} perfumes in the database`],
  [/^Flakon (.+), 3D – zum Drehen zur Seite ziehen$/,(m,a)=>a+" bottle, 3D – drag sideways to rotate"],
  [/^Flakon (.+)$/,(m,a)=>a+" bottle"],
  [/^Zu (.+) springen$/,(m,a)=>"Jump to "+a],
  [/^\+?(\d+) weitere$/,(m,n)=>n+" more"],
  [/^ca\. (.*\d.*€)$/,(m,p)=>"approx. "+p],
  [/^ca\. ([\d.,]+) Std\.$/,(m,n)=>`approx. ${n} hrs`],
  [/^(.+) wurde entfernt$/,(m,a)=>`${a} was removed`],
];

let SKIP=null;   // Duftnamen und Marken nie übersetzen
function skip(s){
  if(!SKIP){ SKIP=new Set(); if(typeof DB!=="undefined") for(const d of DB){ if(!W.has(d.name)) SKIP.add(d.name); if(!W.has(d.brand)) SKIP.add(d.brand); } }
  return SKIP.has(s);
}
function tr(raw){
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(raw), s=m[2];
  if(!s||!/[A-Za-zÄÖÜäöüß]{2}/.test(s)||skip(s)) return null;
  let v=tw(s);
  if(v==null) for(const [re,f] of R){ const x=re.exec(s); if(x){ v=f(...x); break; } }
  if(v==null) v=tl(s);
  return v==null||v===s?null:m[1]+v+m[3];
}
const T=s=>{ const v=tr(String(s)); return v==null?s:v; };

const ATTR=["aria-label","placeholder","title","alt"];
function attrs(el){ for(const a of ATTR){ const x=el.getAttribute(a); if(x){ const v=tr(x); if(v!=null) el.setAttribute(a,v); } } }
function text(n){
  const p=n.parentNode; if(!p||p.nodeName==="SCRIPT"||p.nodeName==="STYLE"||p.nodeName==="TEXTAREA") return;
  const v=tr(n.nodeValue); if(v==null) return;
  if(p.nodeName==="OPTION"&&!p.hasAttribute("value")) p.setAttribute("value",n.nodeValue.trim());
  n.nodeValue=v;
}
function walk(root){
  if(root.nodeType===3){ text(root); return; }
  if(root.nodeType!==1||root.nodeName==="SCRIPT"||root.nodeName==="STYLE") return;
  attrs(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT); let n;
  while((n=w.nextNode())){ if(n.nodeType===3) text(n); else attrs(n); }
}
function start(){
  document.documentElement.lang="en"; document.title=T(document.title);
  walk(document.body);
  new MutationObserver(list=>{ for(const m of list){
    if(m.type==="childList") m.addedNodes.forEach(walk);
    else if(m.type==="characterData") text(m.target);
    else if(m.type==="attributes") attrs(m.target);
  } }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  // Text auf Bildern (Schrank als Bild teilen)
  const ft=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(s,...a){ return ft.call(this,T(s),...a); };
}
window.SillageSprache={T,start,tr};
})();
