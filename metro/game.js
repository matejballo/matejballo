// Metro ve štatlu v2 — mapa: © OpenStreetMap contributors (ODbL)
{
const $=s=>document.querySelector(s);
const cv=$('#cv'),ctx=cv.getContext('2d');
const mapCv=document.createElement('canvas'),mx=mapCv.getContext('2d');
let D=null,DPR=1,W=0,H=0,scale=.04,cx=0,cy=0,mapDirty=true;
const LAT0=49.1951,LON0=16.6068,KX=Math.cos(LAT0*Math.PI/180)*111320,KY=110574;
const geo=(la,lo)=>[(lo-LON0)*KX,-(la-LAT0)*KY];
const R_CATCH=800,MIN_GAP=320;
const LC=[['A','#e30613'],['B','#1f5fd1'],['C','#ffb800'],['D','#22a447'],['E','#ff4fa3'],['F','#11b5a4']];
const CAT={hokna:['#ff8a00','Hokna'],skola:['#2f7cf6','Škola'],statl:['#e83e8c','Štatl'],prygl:['#14b8a6','Prýgl a zeleň'],domu:['#56b000','Domů'],akce:['#7c3aed','Akce'],pivo:['#c98a1b','Na pivo']};
const YEARS=[1995,2000,2005,2010,2015,2020,2025,2030,2035];
const DN=['Po','Út','St','Čt','Pá','So','Ne'];
const WN={jasno:'JASNO',oblacno:'OBLAČNO',dest:'DÉŠŤ',snih:'SNÍH',bourka:'BOUŘKA'};
const POI={
 prygl:[['Prýgl',49.2335,16.5160],['Lužánky',49.2075,16.6085],['Hády',49.2215,16.6765],['Špilberk',49.1945,16.5995],['Riviéra',49.1890,16.5690],['Kraví hora',49.2050,16.5900]],
 skola:[['Kampus Bohunice',49.1770,16.5670],['VUT Technická',49.2265,16.5755],['VUT Kolejní',49.2310,16.5740],['Mendelu',49.2105,16.6150],['MU Joštova',49.1990,16.6050],['VUT Veveří',49.2025,16.5960]]};
/* KALENDÁŘ: jedno kolo = pětiletka; uvnitř běží roky, měsíce a roční období. Na svátek se kalendář zastaví. */
const EVENTS=[{n:'Strojírenský veletrh',p:[49.1885,16.5800],m:[9],c:60},{n:'Kometa hraje doma v Rondu',p:[49.18543,16.60206],m:[9,10,11,0,1,2],c:45},
 {n:'Ignis Brunensis na Prýglu',p:[49.2335,16.5160],m:[5],c:90},{n:'Vánoční trhy na Zelňáku a Svoboďáku',p:[49.1935,16.6085],m:[11],c:90},{n:'Promoce v kampusu',p:[49.1770,16.5670],m:[5],c:40},
 {n:'Majáles v Lužánkách',p:[49.2075,16.6085],m:[4],c:70},{n:'Letní kino na Špilberku',p:[49.1945,16.5995],m:[6,7],c:40},{n:'Sáňkování na Kraví hoře',p:[49.2050,16.5900],m:[0,1],c:40}];
const HOLIDAYS=[{n:'17. listopad na Svoboďáku',p:[49.1949,16.6083],doy:320,c:170,flags:1,t:'Výročí sametové revoluce. Svoboďák je plný lidí se svíčkama a vlajkama. Kdo jede metrem, nemusí hledat, kde zaparkovat.'}];
const MES=['leden','únor','březen','duben','květen','červen','červenec','srpen','září','říjen','listopad','prosinec'],MD=[0,31,59,90,120,151,181,212,243,273,304,334];
const SEAS=m=>['zima','jaro','leto','podzim'][[0,0,1,1,1,2,2,2,3,3,3,0][m]],SN={zima:'zima',jaro:'jaro',leto:'léto',podzim:'podzim'},SIC={zima:'snow',jaro:'flower',leto:'sun',podzim:'leaf'},SCOL={zima:'#5aa9e6',jaro:'#ff6fae',leto:'#ffb800',podzim:'#e0731e'};
const TMON=[-1,1,5,11,16,19,21,21,16,10,5,0],HOLD=150,CALLEN=7*1440-360-HOLD*HOLIDAYS.length*5;
const SNEWS={zima:['Napadl sníh. Řidiči stojí na Hradecké, metro jede.','Kraví hora je plná sáněk.','Na Zelňáku voní svařák a trdelník.'],jaro:['Lužánky kvetou. Brňáci vylezli z hokny.','Jaro! Na Špilberku se líbají studenti.','Magnolie u Mendelu kvetou, lidi fotí jak Japonci.'],
 leto:['Prázdniny. Půlka Brna je na Prýglu.','Vedro jak v Kuřimi. Klimatizované metro bodne.','Kampus je prázdný, studenti jsou u vody.'],podzim:['Padá listí, na Kraví hoře pouští draky.','Začala škola, kampus je zase plný.','Prší. Kdo má metro, ten je v suchu.']};
const NEWS=['Praha se ptá, kde leží Brno. Ministerstvo hledá v atlasu.','Odsun nádraží znovu odložen. Nový termín: až zamrzne Prýgl v červenci.','Magistrát schválil studii ke studii o metru.',
 'Hlášení v hantecu: „Příští zastávka Štatl, vystupovat vlevo.“','Pražský Hrad: Brno? To je ta zastávka před Vídní, ne?','Pod Štatlem našli další sklep. Tunel zase zdraží.',
 'V Tokiu nechali slizovku navrhnout železnici. V Brně to zkusíme s tebou.','Řidič z Líšně: „Kde mám teď zaparkovat?“ Odpověď: Nikde. Jeď metrem.','Šalina č. 1 má zpoždění. Řidič šel na škopek.','Kde bylo parkoviště, je park. Lidi se usmívají. Podezřelé.',
 'Na Hlavasu zase kopou. Prý našli plány metra z roku 1988. Ještě s razítkem.','Magistrát chce metro, ale nejdřív anketu. Pak druhou anketu. Pak kafe.','Pražák se ztratil v Brně, hledá Václavák. Poslali ho na Svoboďák, prý je to skoro totéž.','Kolona na Hradecké je tak dlouhá, že má vlastní PSČ.','Šalinkarta platí i v metru. Teda kdyby nějaké bylo.','Odborníci tvrdí, že metro pod Brnem nejde. Odborníci z Prahy.'];
const WNEWS={jasno:'Zoncna peče, všichni valí na Prýgl.',oblacno:'Zataženo. Brňák nevychází, Brňák jede metrem.',dest:'Leje jak z konve. Metro praská ve švech.',snih:'Sníh! Silničáři překvapení jako každý rok.',bourka:'Bouřka. Prýgl zavřený, všichni v metru.'};
const ICONS={
coin:'<circle cx="12" cy="12" r="9"/><path d="M8 15.5v-7l4 4.5 4-4.5v7"/>',
cal:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
metro:'<rect x="5" y="3" width="14" height="14" rx="4"/><path d="M5 10h14M9 21l1.5-4M15 21l-1.5-4"/><circle cx="9" cy="13.5" r="1" fill="currentColor"/><circle cx="15" cy="13.5" r="1" fill="currentColor"/>',
smile:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/>',
car:'<path d="M3.5 16v-3.8l2.2-4.7h12.6l2.2 4.7V16z"/><path d="M3.5 12.2h17"/><circle cx="7.5" cy="17" r="1.9" fill="var(--icbg,#fff)"/><circle cx="16.5" cy="17" r="1.9" fill="var(--icbg,#fff)"/>',
pen:'<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 013 3L8 18.5z"/><path d="M13.5 7l3 3"/>',
hammer:'<path d="M13.5 3.5l7 7-2.5 2.5-7-7z"/><path d="M12.8 9.2L4.5 17.5a2.1 2.1 0 003 3l8.3-8.3"/>',
flow:'<path d="M4.5 17c1.5-7 13.5-7 15 0"/><path d="M16 16.5l3.5.5.6-3.6"/><circle cx="4.5" cy="17" r="1.6" fill="currentColor"/><path d="M7 8.5c3-2.5 7-2.5 10 0" opacity=".45"/>',
help:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.8"/><path d="M5.6 5.6l3.7 3.7M14.7 14.7l3.7 3.7M18.4 5.6l-3.7 3.7M9.3 14.7l-3.7 3.7"/>',
slime:'<path d="M4 19c0-6.5 3.2-12 8-12s8 5.5 8 12c-1.5 0-1.6-1.6-3-1.6S15.5 19 14 19s-1.5-1.6-3-1.6S9.5 19 8 19s-1.6-1.6-4 0z"/><circle cx="10" cy="12.5" r="1.1" fill="currentColor"/><circle cx="14" cy="12.5" r="1.1" fill="currentColor"/>',
home:'<path d="M3.5 11L12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
pause:'<path d="M9 6.5v11M15 6.5v11" stroke-width="3.4"/>',
play:'<path d="M8 5.5v13l10-6.5z" fill="currentColor"/>',
ff:'<path d="M3.5 6.5v11l7.5-5.5zM12 6.5v11l7.5-5.5z" fill="currentColor"/>',
fff:'<path d="M1.5 7.5v9l5.5-4.5zM8.5 7.5v9l5.5-4.5zM15.5 7.5v9l5.5-4.5z" fill="currentColor"/>',
plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
trash:'<path d="M4 7h16M9.5 3.5h5M6.5 7l1 13h9l1-13"/><path d="M10 11v5M14 11v5"/>',
shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
cut:'<circle cx="6" cy="6.5" r="2.6"/><circle cx="6" cy="17.5" r="2.6"/><path d="M8.2 8l11.8 10M8.2 16L20 6"/>',
link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
insert:'<circle cx="12" cy="12" r="4.2"/><path d="M2.5 12h5.3M16.2 12h5.3"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
route:'<path d="M4 18c4 0 4-12 8-12s4 12 8 12"/><circle cx="4" cy="18" r="2.2" fill="currentColor"/><circle cx="20" cy="18" r="2.2" fill="currentColor"/>',
bolt:'<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
spark:'<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
again:'<path d="M20 12a8 8 0 11-2.3-5.7"/><path d="M20 4v4h-4"/>',
job:'<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5h6v2.5M3.5 12.5h17"/>',
people:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19c0-3.5 2.5-5.5 5.5-5.5s5.5 2 5.5 5.5"/><circle cx="16.5" cy="9" r="2.4"/><path d="M15.8 13.6c2.8-.3 4.7 1.6 4.7 5"/>',
pin:'<circle cx="12" cy="12" r="8"/><path d="M8.8 15v-6l3.2 3.5 3.2-3.5v6"/>',
undo:'<path d="M9 6.5L4 11.5l5 5"/><path d="M4 11.5h10.5a5.5 5.5 0 010 11H11"/>',
reroute:'<circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="6" r="2.2"/><path d="M7 17c5-1 3-9 10-10"/><path d="M7 12.5c2-3 4-4.5 6.5-5" stroke-dasharray="2 3" opacity=".5"/>',
unlink:'<circle cx="12" cy="12" r="4"/><path d="M2.5 12h4M17.5 12h4M4 20l16-16"/>',
keys:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7.5 14h9" stroke-width="2.6"/>',
snow:'<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.5 4.3L12 6.3l2.5-2M9.5 19.7L12 17.7l2.5 2"/>',
flower:'<circle cx="12" cy="6.8" r="3"/><circle cx="17" cy="10.4" r="3"/><circle cx="15.1" cy="16.3" r="3"/><circle cx="8.9" cy="16.3" r="3"/><circle cx="7" cy="10.4" r="3"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
leaf:'<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15z"/><path d="M5 19l8-8"/>',
map:'<path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5L15 20l-6-2.5-5.5 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>'};
const ic=(n,c='')=>`<svg class="ic${c?' '+c:''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;
document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',ic(e.dataset.ic)));
const pic=(n='beda',alt='Béďa')=>`<img class="franta fimg" src="assets/${n}.webp" alt="${alt}" draggable="false">`,FRANTA=pic(),FRANTA_SVG=`<svg class="franta" viewBox="0 0 120 120" aria-hidden="true"><g stroke="#1a1a2e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M12 121c2-22 20-31 48-31s46 9 48 31z" fill="#4a78c2"/>
<path d="M46 91l14 19 14-19z" fill="#fff"/>
<path d="M45 89l-8 18 17-3zM75 89l8 18-17-3z" fill="#6c97d8"/>
<path d="M22 113c4-8 10-12 17-13M98 113c-4-8-10-12-17-13" fill="none" stroke="#ffd23f" stroke-width="2" stroke-dasharray="3 3"/>
<circle cx="90" cy="111" r="6.5" fill="#e30613" stroke-width="2"/>
<path d="M40 68C38 82 33 93 24 103c8 1 13 2 20-2 5 1 9-3 11-7h10c2 4 6 8 11 7 7 4 12 3 20 2-9-10-14-21-16-35z" fill="#f0c75e"/><path d="M31 99l5-5M89 99l-5-5M46 96l2-6M74 96l-2-6" fill="none" stroke-width="2"/><rect x="52" y="77" width="16" height="15" fill="#f2c29b"/>
<circle cx="36" cy="59" r="5.5" fill="#f2c29b"/><circle cx="84" cy="59" r="5.5" fill="#f2c29b"/>
<ellipse cx="60" cy="56" rx="24" ry="27" fill="#f6cba5"/>
<path d="M35 52c-3-16 4-26 12-29 2-5 9-6 13-3 5-4 13-2 15 3 9 3 13 13 10 29-4-8-9-12-15-10-4-6-14-6-18 0-6-3-12 1-17 10z" fill="#f0c75e"/><path d="M36.5 52v11l3.5 3V52zM83.5 52v11l-3.5 3V52z" fill="#f0c75e" stroke-width="2"/>
<path d="M57 55h6M40 54l-4 2M80 54l4 2" fill="none"/>
<rect x="39.5" y="49" width="18" height="14" rx="4.5" fill="#bfe3ff" fill-opacity=".6"/><rect x="62.5" y="49" width="18" height="14" rx="4.5" fill="#bfe3ff" fill-opacity=".6"/>
<path d="M44.5 57.5q4 2.5 8 0M67.5 57.5q4 2.5 8 0" fill="none" stroke-width="2.6"/>
<circle cx="42" cy="69" r="4.5" fill="#ff7b7b" fill-opacity=".55" stroke="none"/><circle cx="78" cy="69" r="4.5" fill="#ff7b7b" fill-opacity=".55" stroke="none"/>
<ellipse cx="60" cy="65" rx="4.5" ry="4" fill="#f59a8a"/>
<path d="M47 73c5-4 10-2 13 0 3-2 8-4 13 0-4 4-9 3-13 2-4 1-9 2-13-2z" fill="#f0c75e"/>
<path d="M53 79q7 4 14 0" fill="none"/></g>
<text x="90" y="114.5" font-family="Fira Sans Condensed,Arial" font-weight="900" font-size="9" fill="#fff" text-anchor="middle">M</text></svg>`;
document.querySelector('#coach .cav').innerHTML=FRANTA;document.querySelector('#beda .bav').innerHTML=FRANTA;
const REWARDS=[{i:'route',n:'Nová linka',d:'Další barva do sbírky',ok:()=>S.slots<6,f:()=>S.slots++},{i:'metro',n:'Vlak navíc',d:'Nová souprava metra do depa',f:()=>S.stock++},{i:'metro',n:'Dva vlaky',d:'Starší soupravy z Vídně, ale jezdí',f:()=>S.stock+=2},
 {i:'plus',n:'Delší soupravy',d:'Kapacita vlaků +4',f:()=>S.cap+=4},{i:'coin',n:'Eurodotace',d:'+90 mega do kasy',f:()=>S.money+=90},{i:'bolt',n:'Rychlejší vlaky',d:'+15 % rychlost',f:()=>S.spd*=1.15},{i:'smile',n:'Klidní řidiči',d:'Hněv řidičů −30',f:()=>S.anger=Math.max(0,S.anger-30)}];
const CALM=.55,TS=2.7; // TS: o kolik pomaleji běží hodiny a kalendář (≈30 s na sezónu, ≈2 min na rok při 1×)
let S=null,live=null,tool='build',heat=true,flows=true,hover={st:-1,street:-1},drag=null,pan=null,ptrs=new Map(),newsI=0,lastNews=0;
const toastEl=$('#toast');let tt;function toast(t,i='spark'){toastEl.innerHTML=ic(i)+'<span>'+esc(t)+'</span>';toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('show'),2600)}
const SH={};const shade=(c,a)=>{const k=c+a;if(SH[k])return SH[k];const n=parseInt(c.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(a<0?v*(1+a):v+(255-v)*a)));return SH[k]=`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- data ---------- */
const P2=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i]*10,a[i+1]*10]);return o};
function pathOf(list,closed){const p=new Path2D();for(const a of list){p.moveTo(a[0]*10,a[1]*10);for(let i=2;i<a.length;i+=2)p.lineTo(a[i]*10,a[i+1]*10);if(closed)p.closePath()}return p}
function pip(x,y,r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
let L={},MC=[],CTV=[],STREETS=[],RIVERS=[],G=null;
function prep(){
 L.city=new Path2D();MC=D.mc.map(m=>{const rs=m.r.map(P2);rs.forEach(r=>{L.city.moveTo(...r[0]);r.forEach(p=>L.city.lineTo(...p));L.city.closePath()});return{n:m.n,rs}});
 L.mcb=pathOf(D.mc.flatMap(m=>m.r),true);
 CTV=D.ctv.map(c=>({n:c.n.replace(' u Brna',''),rs:c.r.map(P2),c:[c.c[0]*10,c.c[1]*10]}));L.ctvb=pathOf(D.ctv.flatMap(c=>c.r),true);
 L.lu={};for(const k in D.lu)L.lu[k]=pathOf(D.lu[k],true);
 L.water=pathOf(D.water,true);L.minor=pathOf(D.minor);L.rail=pathOf(D.rail);L.tram=pathOf(D.tram);
 RIVERS=D.rivers.map(r=>({n:r.n,p:P2(r.p)}));L.river=pathOf(D.rivers.map(r=>r.p));
 L.anon={};for(const k in D.anon)L.anon[k]=pathOf(D.anon[k]);
 STREETS=D.streets.map((s,i)=>{const ps=s.p.map(P2);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,len=0;ps.forEach(p=>p.forEach((q,k)=>{x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);if(k)len+=Math.hypot(q[0]-p[k-1][0],q[1]-p[k-1][1])}));
  return{i,n:s.n,c:s.c,ps,path:pathOf(s.p),bb:[x0-60,y0-60,x1+60,y1+60],len}});
 const g=D.grid;G={g:g.g,x0:g.x0,y0:g.y0,nx:g.nx,ny:g.ny,res0:Float32Array.from(g.res),job0:Float32Array.from(g.job)};
 G.ctv=new Int16Array(g.nx*g.ny).fill(-1);for(let i=0;i<G.ctv.length;i++){const x=G.x0+(i%G.nx+.5)*G.g,y=G.y0+(Math.floor(i/G.nx)+.5)*G.g;G.ctv[i]=CTV.findIndex(c=>c.rs.some(r=>pip(x,y,r)))}
 CTV.forEach((c,i)=>{if(c.n==='Město Brno')c.n='Štatl';c.path=new Path2D();c.rs.forEach(r=>{c.path.moveTo(...r[0]);r.forEach(p=>c.path.lineTo(...p));c.path.closePath()});c.col=(i*5+(i>>2))%8});
}
function cellXY(i){return[G.x0+(i%G.nx+.5)*G.g,G.y0+(Math.floor(i/G.nx)+.5)*G.g]}
function ctvIdx(x,y){const gx=Math.floor((x-G.x0)/G.g),gy=Math.floor((y-G.y0)/G.g);return gx<0||gy<0||gx>=G.nx||gy>=G.ny?-1:G.ctv[gy*G.nx+gx]}
function inCity(x,y){return MC.some(m=>m.rs.some(r=>pip(x,y,r)))}
function ctvAt(x,y){const c=CTV.find(c=>c.rs.some(r=>pip(x,y,r)));return c?c.n:'Brno'}
function segDist(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((px-a[0])*dx+(py-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)}
function streetDist(s,x,y){if(x<s.bb[0]-400||x>s.bb[2]+400||y<s.bb[1]-400||y>s.bb[3]+400)return 1e9;let d=1e9;for(const p of s.ps)for(let k=1;k<p.length;k++)d=Math.min(d,segDist(x,y,p[k-1],p[k]));return d}

/* ---------- stav hry ---------- */
function simWeather(seed){let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;return DN.map(()=>{const v=r();const k=v<.3?'jasno':v<.62?'oblacno':v<.84?'dest':v<.93?'snih':'bourka';return{k,t:k==='snih'?-3+r()*4:4+r()*24}})}
function newGame(){
 S={min:360,round:0,money:250,del:0,slots:2,stock:0,cap:8,spd:1500,boom:.8,limit:16,speed:1,run:false,netVer:0,sel:0,anger:0,roadPen:0,
  lines:LC.map(([l,c])=>({l,c,stops:[],loop:false,spent:0})),trains:[],st:[],removed:new Set(),grow:new Float32Array(G.nx*G.ny),
  res:Float32Array.from(G.res0),job:Float32Array.from(G.job0),cal:0,hold:0,hol:null,holY:-1,wxk:-1,wx:null,season:null,snews:'',acc:{t:0,sat:0,anger:0},gu:0,park:0,rpark:0,spent:0,adj:[],
  trips:{m:0,c:0},bought:0,flow:new Float32Array(CTV.length*CTV.length),flowM:new Float32Array(CTV.length*CTV.length),selSt:-1,moving:-1,tripsAll:{m:0,c:0},rdel:0,hist:[],rm:0,rc:0,sat:50,rinc:0,covC:0,capR:new Float32Array(G.nx*G.ny),sites:SITES.map(x=>({...x,open:false,served:false})),flags:{},dil:0,subBonus:0,rgu:0};
buildCum();renderChips();renderInfo();mapDirty=true;
}
let cumRes,cumJob,idxR,idxJ;
function buildCum(){idxR=[];idxJ=[];const a=[],b=[];let sr=0,sj=0;for(let i=0;i<S.res.length;i++){if(S.res[i]>0){sr+=S.res[i];idxR.push(i);a.push(sr)}if(S.job[i]>0){sj+=S.job[i];idxJ.push(i);b.push(sj)}}cumRes=Float64Array.from(a);cumJob=Float64Array.from(b)}
function sample(cum,idx){const r=Math.random()*cum[cum.length-1];let lo=0,hi=cum.length-1;while(lo<hi){const m=lo+hi>>1;if(cum[m]<r)lo=m+1;else hi=m}return idx[lo]}
function jit(i){const[x,y]=cellXY(i);return[x+(Math.random()-.5)*G.g,y+(Math.random()-.5)*G.g]}

/* ---------- pohled ---------- */
function fit(){const bb=D.bb;scale=Math.min(W/(bb[2]-bb[0]),H/(bb[3]-bb[1]))*1.08;cx=(bb[0]+bb[2])/2+600;cy=(bb[1]+bb[3])/2+900;clampView()}
function clampView(){const bb=D.bb,mn=Math.min(W/(bb[2]-bb[0]),H/(bb[3]-bb[1]))*.9;scale=Math.max(mn,Math.min(.35,scale));cx=Math.max(bb[0],Math.min(bb[2],cx));cy=Math.max(bb[1],Math.min(bb[3],cy));mapDirty=true}
const w2s=(x,y)=>[(x-cx)*scale+W/2,(y-cy)*scale+H/2];
const s2w=(x,y)=>[(x-W/2)/scale+cx,(y-H/2)/scale+cy];
function zoomAt(f,sx,sy){const[wx,wy]=s2w(sx,sy);scale*=f;clampView();const[nx,ny]=s2w(sx,sy);cx+=wx-nx;cy+=wy-ny;clampView()}
function layout(){const r=cv.parentElement.getBoundingClientRect();DPR=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=mapCv.width=Math.round(W*DPR);cv.height=mapCv.height=Math.round(H*DPR);if(D){if(!S||!layout.done){fit();layout.done=1}clampView()}}

/* ---------- mapa ---------- */
function renderMap(){
 const m=mx;m.setTransform(1,0,0,1,0,0);m.fillStyle='#1f2a4d';m.fillRect(0,0,mapCv.width,mapCv.height);
 m.fillStyle='rgba(255,255,255,.07)';const gs=22*DPR;for(let y=gs/2;y<mapCv.height;y+=gs)for(let x=(y/gs%2?gs/2:gs);x<mapCv.width;x+=gs){m.beginPath();m.arc(x,y,1.6*DPR,0,6.283);m.fill()}
 const k=DPR*scale;m.setTransform(k,0,0,k,DPR*(W/2-cx*scale),DPR*(H/2-cy*scale));const px=1/scale;m.lineCap='round';m.lineJoin='round';
 m.save();m.translate(7*px,9*px);m.fillStyle='#111a36';m.fill(L.city,'evenodd');m.restore();m.save();m.clip(L.city,'evenodd');
 const PAL=['#ffe3a3','#ffd0e1','#c9ecd9','#cfe3ff','#e6d6ff','#ffd9c2','#fff1b8','#d4f2f0'];for(const c of CTV){m.fillStyle=PAL[c.col];m.fill(c.path)}
 const se=S.season||'jaro',GC={zima:['#e4eef2','rgba(120,150,170,.5)'],jaro:['#b4e59a','rgba(60,150,70,.55)'],leto:['#8fd27a','rgba(40,130,50,.6)'],podzim:['#e8bf6a','rgba(170,100,30,.55)']}[se];
 if(se==='zima'){m.fillStyle='rgba(255,255,255,.38)';m.fill(L.city,'evenodd')}
 if(L.lu.green){m.fillStyle=GC[0];m.fill(L.lu.green);m.strokeStyle=GC[1];m.lineWidth=1.4*px;m.stroke(L.lu.green);
  if(se!=='leto'){m.save();m.clip(L.lu.green);const st=13/scale,x0=cx-W/2/scale,y0=cy-H/2/scale,cols=se==='jaro'?['#ff8fc0','#ffd1e6','#fff']:se==='podzim'?['#e0611b','#c8361d','#f2a51a','#8a4b1c']:['#fff','#f4fbff'];
   for(let gx=Math.floor(x0/st);gx<=Math.ceil((x0+W/scale)/st);gx++)for(let gy=Math.floor(y0/st);gy<=Math.ceil((y0+H/scale)/st);gy++){const h=Math.sin(gx*127.1+gy*311.7)*43758.5453,f=h-Math.floor(h);if(f<(se==='zima'?.35:.55))continue;
    m.fillStyle=cols[Math.floor(f*997)%cols.length];m.beginPath();m.arc((gx+(f*7%1))*st,(gy+(f*13%1))*st,(se==='zima'?1.6:2.2)*px*(.7+f*.6),0,6.283);m.fill()}m.restore()}}
 if(heat){for(let i=0;i<S.res.length;i++){const r=S.res[i],j=S.job[i];if(r<40&&j<60)continue;const[x,y]=cellXY(i);
  if(r>=40){m.fillStyle='rgba(31,60,136,.55)';m.beginPath();m.arc(x-G.g*.12,y+G.g*.1,G.g*.46*Math.min(1,Math.sqrt(r/1600)),0,6.283);m.fill()}
  if(j>=60){m.fillStyle='rgba(227,6,19,.55)';m.beginPath();m.arc(x+G.g*.2,y-G.g*.18,G.g*.3*Math.min(1,Math.sqrt(j/2600)),0,6.283);m.fill()}}}
 m.strokeStyle='#fffaf0';m.lineWidth=Math.max(30,3.5*px);m.stroke(L.ctvb);
 m.fillStyle='#5cc3f2';m.fill(L.water);m.strokeStyle='#3aa8e8';m.lineWidth=Math.max(26,6*px);m.stroke(L.river);m.strokeStyle='#a8e2ff';m.lineWidth=Math.max(7,1.6*px);m.stroke(L.river);
 if(scale>.13){m.strokeStyle='rgba(255,255,255,.75)';m.lineWidth=Math.max(5,1.1*px);m.stroke(L.minor)}
 m.strokeStyle='rgba(31,42,77,.5)';m.lineWidth=1.8*px;m.setLineDash([.1*px,4*px]);m.stroke(L.rail);m.setLineDash([]);
 const CW=[5,3.6,2.8,2.1],CC=['#ffd23f','#ffffff','#ffffff','#ffffff'];
 for(const kk in L.anon){const c=+kk;if(c>1&&scale<.06)continue;m.strokeStyle='rgba(31,42,77,.55)';m.lineWidth=(CW[c]+2)*px;m.stroke(L.anon[kk]);m.strokeStyle=CC[c];m.lineWidth=CW[c]*px;m.stroke(L.anon[kk])}
 for(let c=3;c>=0;c--)for(const s of STREETS){if(s.c!==c||S.removed.has(s.i))continue;m.strokeStyle='rgba(31,42,77,.55)';m.lineWidth=(CW[c]+2)*px;m.stroke(s.path);m.strokeStyle=CC[c];m.lineWidth=CW[c]*px;m.stroke(s.path)}
 for(const i of S.removed){const s=STREETS[i];m.strokeStyle='#7cc56a';m.lineWidth=7*px;m.stroke(s.path);m.strokeStyle='#2f8a3a';m.lineWidth=5*px;m.setLineDash([.1*px,9*px]);m.stroke(s.path);m.setLineDash([])}
 m.restore();m.strokeStyle='rgba(31,42,77,.45)';m.lineWidth=1.6*px;m.stroke(L.mcb);m.strokeStyle='#ffd23f';m.lineWidth=3.5*px;m.stroke(L.city);m.strokeStyle='rgba(31,42,77,.45)';m.lineWidth=1.6*px;m.stroke(L.mcb);
 m.setTransform(DPR,0,0,DPR,0,0);m.textAlign='center';m.textBaseline='middle';
 const fs=scale>.09?13:11;m.font=`800 ${fs}px "Fira Sans Condensed",sans-serif`;
 m.font=`900 ${fs}px "Fira Sans Condensed",sans-serif`;for(const c of CTV){const[x,y]=w2s(...c.c);if(x<-60||y<-20||x>W+60||y>H+20)continue;const t=c.n.toUpperCase();m.lineWidth=4;m.strokeStyle='rgba(255,250,240,.95)';m.strokeText(t,x,y);m.fillStyle='#1f2a4d';m.fillText(t,x,y)}
 if(scale>.07){m.font='italic 600 12px "Fira Sans",sans-serif';m.fillStyle='#2a7fc0';const seen=new Set();for(const r of RIVERS){if(!r.n||seen.has(r.n))continue;seen.add(r.n);const p=r.p[r.p.length>>1];const[x,y]=w2s(...p);m.fillText(r.n,x+30,y)}}
 mapDirty=false;
}


/* ---------- dominanty (cartoon 3D) ---------- */
const MU='#0000dc',VU='#e4002b',ME='#79be15',JA='#a3195b',VE='#0072bc',UO='#5b6b2f';
const LM=[['Hrad Veveří',49.2532,16.4627,'hrad',.075],['Prýgl',49.2335,16.5160,'lod',.075],['Kampus MUNI',49.1770,16.5670,'kampus',.075],['Letiště Tuřany',49.1513,16.6944,'letiste',.075],
 ['Za Lužánkami',49.2100,16.6090,'stadion',.09],['Vila Tugendhat',49.2072,16.6160,'vila',.09],['Hvězdárna',49.2045,16.5840,'hvezdarna',.09],['Pavilon A',49.1876,16.5797,'pavilon',.075],
 ['AZ Tower',49.1782,16.6070,'az',.075],['Starobrno',49.1907,16.5928,'pivovar',.12],['Špilberk',49.1946,16.5994,'spilberk',.075],['Janáčkovo divadlo',49.1990,16.6105,'divadlo',.12],
 ['Hlavní nádraží',49.1905,16.6128,'nadrazi',.09],['Petrov',49.1910,16.6076,'petrov',.09],['Stará radnice',49.1937,16.6079,'radnice',.16],['Orloj',49.1951,16.6083,'orloj',.16],
 // sport
 ['Rondo',49.18543,16.60206,'rondo',.09],['Arena Brno (nová)',49.1914,16.5762,'arena',.09],
 // funkcionalismus a Fuchs
 ['Hotel Avion (Fuchs)',49.19675,16.60616,'funk',.14,'#fff',.8,{w:6,d:8,h:26,sign:1}],['Zemanova kavárna (Fuchs)',49.19761,16.61345,'funk',.14,'#fff',.8,{w:16,d:9,h:5,glass:1}],
 ['Fuchsova vila',49.20682,16.58391,'funk',.14,'#fff',.7,{w:12,d:9,h:8}],['Kavárna Era',49.21056,16.61911,'funk',.12,'#fff',.8,{w:10,d:10,h:12,band:'#d7263d'}],
 ['Palác Morava',49.19501,16.61446,'funk',.14,'#fff',.8,{w:14,d:12,h:18}],['Alfa pasáž',49.19462,16.61003,'funk',.18,'#f4efe4',.75,{w:14,d:10,h:14}],
 ['Kounicovy koleje',49.20827,16.58276,'funk',.12,'#efe9dc',.8,{w:20,d:7,h:15}],['Krematorium',49.17212,16.58627,'funk',.1,'#3b3b46',.9,{w:18,d:10,h:12,band:'#f4efe4'}],
 ['Vila Stiassny',49.19698,16.57291,'muzeum',.12,'#f6f1e6',.75],['Jurkovičova vila',49.20663,16.57612,'domek',.12,'#f3dfb8',.8],
 // muzea a galerie
 ['Moravské zemské muzeum',49.19184,16.60839,'muzeum',.16,'#efe2c6',.8],['Místodržitelský palác',49.19764,16.60818,'muzeum',.16,'#f1e3c2',.8],['Uměleckoprůmyslové muzeum',49.19431,16.60478,'muzeum',.16,'#e8d9bd',.8],
 ['Dům umění',49.19635,16.61461,'funk',.16,'#f7f3ea',.75,{w:14,d:10,h:9,glass:1}],['Technické muzeum',49.22826,16.58170,'muzeum',.11,'#d9e2ea',.85],['Mendelovo muzeum',49.19130,16.59380,'muzeum',.13,'#f2e6c8',.8],
 ['Anthropos',49.19212,16.56716,'mamut',.1,'#e6dcc8',.9],['Kostnice u sv. Jakuba',49.19634,16.60796,'kostnice',.2,'#d8d2c4',.6],
 // divadla
 ['Mahenovo divadlo',49.19609,16.61351,'divadlo2',.14,'#efe2c0',.85,{dome:1}],['Městské divadlo',49.20156,16.60841,'divadlo2',.15,'#f2ecdf',.8],['Reduta',49.19233,16.60958,'divadlo2',.18,'#f0d9b5',.65],
 ['Husa na provázku',49.19195,16.60789,'divadlo2',.2,'#ffd23f',.6],['HaDivadlo',49.19456,16.61001,'divadlo2',.2,'#ff4fa3',.55],['Divadlo Bolka Polívky',49.19700,16.60834,'divadlo2',.2,'#9ad0ec',.6],
 ['Divadlo Polárka',49.20823,16.59801,'divadlo2',.16,'#7fd3c7',.6],['Divadlo Radost',49.19891,16.61780,'divadlo2',.16,'#ffb800',.6],['Besední dům',49.19599,16.60427,'divadlo2',.18,'#e7c9a0',.65],
 // univerzity
 ['Rektorát MUNI',49.19665,16.60233,'fakulta',.15,MU,.75],['FI MUNI',49.20994,16.59917,'fakulta',.13,MU,.7],['FSS MUNI',49.19746,16.60239,'fakulta',.2,MU,.6],['FF MUNI',49.20101,16.60379,'fakulta',.15,MU,.7],
 ['PřF MUNI',49.20423,16.59749,'fakulta',.15,MU,.7],['PdF MUNI',49.18709,16.59597,'fakulta',.15,MU,.7],['ESF MUNI',49.19348,16.57726,'fakulta',.13,MU,.7],['Právnická fakulta MUNI',49.20814,16.59258,'fakulta',.14,MU,.7],
 ['Rektorát VUT',49.20173,16.60346,'fakulta',.16,VU,.7],['FIT VUT (kartouzy)',49.22657,16.59538,'fakulta',.11,VU,.8],['FSI a FEKT VUT',49.22456,16.57577,'fakulta',.1,VU,.95],['FCH VUT',49.23159,16.57820,'fakulta',.13,VU,.7],
 ['FP VUT',49.23108,16.57351,'fakulta',.13,VU,.7],['FA VUT',49.18706,16.59385,'fakulta',.15,VU,.7],['FaVU VUT',49.19769,16.59266,'fakulta',.15,VU,.65],['FAST VUT',49.2058,16.5945,'fakulta',.14,VU,.75],
 ['Mendelu',49.21089,16.61501,'fakulta',.11,ME,.9],['VETUNI',49.21781,16.59617,'fakulta',.11,VE,.85],['JAMU',49.19683,16.60432,'fakulta',.2,JA,.6],['Divadelní fakulta JAMU',49.19619,16.61093,'fakulta',.2,JA,.55],
 ['Univerzita obrany',49.2093,16.5936,'fakulta',.13,UO,.8],
 // hospody
 ...[['U Míče',49.20925,16.60494,'mice','#ffe08a'],['Traubka',49.20225,16.61535,'traubka','#9b2d2d'],['Mýdlo',49.20180,16.61500,'mydlo','#f3e3a0'],['Severka',49.20772,16.59788,'severka','#a8c8f0'],
  ['Lokál U Caipla',49.19587,16.60945,'lokal','#ffffff'],['U Poutníka',49.19278,16.60663,'poutnik','#e9d3a8'],['Na Božence',49.22907,16.58922,'bozenka','#b98a5a'],['Pegas',49.19619,16.60711,'pegas','#f2e1c4'],
  ['Zelená kočka',49.19595,16.61016,'kocka','#9fd4a3'],['Výčep Na stojáka',49.19676,16.60929,'stojaka','#f39c8b'],['Stopkova pivnice',49.19557,16.60651,'stopka','#e8d27a'],
  ['Ochutnávková pivnice',49.20091,16.60786,'tabule','#e8b4e0'],['U Bláhovky',49.19919,16.59225,'blahovka','#c9a46a'],['Super Panda Circus',49.19266,16.60519,'panda','#2a2a35'],['Bar, který neexistuje',49.19588,16.60973,'neni','#cfd6dd'],
  ['Kabinet múz',49.19562,16.61248,'muzy','#f7f3ea'],['Fléda',49.20987,16.60334,'fleda','#3b3b46'],['U Čápa',49.19963,16.59805,'','#f6c56b'],['U Tygra',49.20465,16.61169,'tygr','#ffb800'],['Kohout na víně',49.19624,16.61446,'','#e8b4e0'],
  ['U Sedláka',49.19497,16.61412,'','#a8c8f0'],['U Šimona',49.19181,16.59715,'','#9fd4a3'],['U Ričího',49.20254,16.59615,'','#f39c8b'],['U Čolka',49.21074,16.58698,'','#ffe08a'],['Bajkazyl',49.1887,16.6163,'bajk','#11b5a4']]
  .map(([n,a,b,p,c])=>[n,a,b,'hospoda',.17,c,.62,{p}])]
 .map(([n,la,lo,k,ms,c,sz,o])=>{const[x,y]=geo(la,lo);return{n,x,y,k,ms,c,sz:sz||1,...(o||{})}}).sort((a,b)=>a.y-b.y);
const BUILT={'Orloj':2010,'AZ Tower':2013,'Arena Brno (nová)':2026,'Kampus MUNI':2004,'FIT VUT (kartouzy)':2007,'Technické muzeum':2003,'Kostnice u sv. Jakuba':2012,'Mendelovo muzeum':2002,'HaDivadlo':2007,
 'Super Panda Circus':2013,'Bar, který neexistuje':2011,'Lokál U Caipla':2014,'Výčep Na stojáka':2012,'Bajkazyl':2010,'Kabinet múz':2005,'Traubka':2015,'Mýdlo':2016,
 'Létající talíř nad Prýglem':2030,'Orloj XXL':2030,'Muzeum hantecu':2030,'Pavilon Mušle':2035,'Vesmírný výtah Kraví hora':2035,'Nové hlavní nádraží':2035};
[['Létající talíř nad Prýglem',49.2290,16.5290,'ufo',.075,'#b8f2e6',1.1],['Orloj XXL',49.1866,16.6205,'orlojxxl',.075,'#2a2a35',1.1],['Muzeum hantecu',49.2085,16.6335,'hantec',.09,'#ff4fa3',.9],
 ['Pavilon Mušle',49.1838,16.5745,'musle',.08,'#ff9ec4',1],['Vesmírný výtah Kraví hora',49.2048,16.5875,'vytah',.075,'#ffd23f',1],['Nové hlavní nádraží',49.1797,16.6215,'nadrazi2',.08,'#e8f4fb',1]]
 .forEach(([n,la,lo,k,ms,c,sz])=>{const[x,y]=geo(la,lo);LM.push({n,x,y,k,ms,c,sz})});LM.sort((a,b)=>a.y-b.y);LM.forEach(l=>l.from=BUILT[l.n]||0);
const lmOn=l=>!S||l.from<=curYear();
const PLACES=k=>LM.filter(l=>l.k===k);
POI.pivo=PLACES('hospoda');
const SITES=[{n:'Univerzitní kampus',la:49.1770,lo:16.5670,y:1,res:1500,job:9000,d:'Nové fakulty MUNI, tisíce studentů a doktorů'},
 {n:'Galerie Vaňkovka',la:49.1877,lo:16.6147,y:2,res:0,job:4500,d:'Z ruiny strojírny nákupák'},
 {n:'Spielberk a AZ Tower',la:49.1795,lo:16.6060,y:3,res:500,job:7500,d:'Kanceláře u Svratky'},
 {n:'CEITEC a Technologický park',la:49.2300,lo:16.5770,y:4,res:500,job:5500,d:'Vědci a ajťáci v Králově Poli'},
 {n:'Nová Zbrojovka',la:49.2080,lo:16.6330,y:5,res:5000,job:4500,d:'Z fabriky na zbraně nová čtvrť'},
 {n:'Trnitá a nové nádraží',la:49.1830,lo:16.6180,y:6,res:7000,job:7000,d:'Odsun nádraží konečně (aspoň na papíře)'},
 {n:'Špitálka',la:49.1960,lo:16.6250,y:6,res:3000,job:3000,d:'Z teplárny nová čtvrť'},
 {n:'Kosmodrom Tuřany',la:49.1540,lo:16.6800,y:7,res:1500,job:7000,d:'Lety na Měsíc, přestup v Chrlicích'},
 {n:'Nové hlavní nádraží',la:49.1797,lo:16.6215,y:8,res:3000,job:8000,d:'Po 100 letech debat. Fakt.'}].map(o=>{const[x,y]=geo(o.la,o.lo);return{...o,yr:o.y,x,y}});
const SITE_R=700;
function served(x,y){return S.st.some(t=>!t.dead&&S.adj[t.i]&&S.adj[t.i].length&&Math.hypot(t.x-x,t.y-y)<=R_CATCH)}
function openSites(){const msg=[];for(const st of S.sites){if(st.open||st.yr!==S.round)continue;st.open=true;st.served=served(st.x,st.y);const f=st.served?1:.45,cells=[];
  for(let i=0;i<S.res.length;i++){const[x,y]=cellXY(i);if(Math.hypot(x-st.x,y-st.y)<=SITE_R)cells.push(i)}
  cells.forEach(i=>{S.res[i]+=st.res*f/cells.length;S.job[i]+=st.job*f/cells.length;S.capR[i]+=(st.res+st.job)/cells.length});
  if(st.served)S.money+=40;msg.push(st.served?`${st.n} otevřeno a metro už tam jezdí: plná zástavba, +40 mega.`:`${st.n} otevřeno bez metra. Vyrostla jen půlka a zbytek jezdí autem.`)}return msg}
let SL={ver:-1,nodes:[],E:[],it:0,show:false};
function physIter(nodes,E,wt){const N=nodes.length,ws=wt.reduce((a,b)=>a+b,0),pick=()=>{let r=Math.random()*ws;for(let i=0;i<N;i++){r-=wt[i];if(r<=0)return i}return N-1};
 const s=pick();let t=pick();if(t===s)t=(s+1)%N;const A=Array.from({length:N},()=>new Float64Array(N+1));E.forEach(e=>{const c=e.D/e.L;A[e.a][e.a]+=c;A[e.b][e.b]+=c;A[e.a][e.b]-=c;A[e.b][e.a]-=c});A[s][N]=1;A[t].fill(0);A[t][t]=1;A[t][N]=0;
 for(let i=0;i<N;i++){let p=i;for(let r=i+1;r<N;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];const v=A[i][i]||1e-9;for(let r=0;r<N;r++){if(r===i)continue;const f=A[r][i]/v;if(f)for(let c=i;c<=N;c++)A[r][c]-=f*A[i][c]}}
 const pr=A.map((row,i)=>row[N]/(row[i]||1e-9));E.forEach(e=>{const Q=Math.abs(e.D/e.L*(pr[e.a]-pr[e.b]));const f=Q**1.6/(1+Q**1.6);e.D+=.12*(f-e.D);e.D=Math.max(1e-4,e.D)})}
function knnEdges(nodes){const E=[],seen=new Set();nodes.forEach((a,i)=>{nodes.map((b,j)=>[j,Math.hypot(a.x-b.x,a.y-b.y)]).filter(x=>x[0]!==i).sort((p,q)=>p[1]-q[1]).slice(0,5).forEach(([j,d])=>{const k=Math.min(i,j)+','+Math.max(i,j);if(!seen.has(k)){seen.add(k);E.push({a:Math.min(i,j),b:Math.max(i,j),L:d/1000,D:1})}})});return E}
function slimeTick(n){const nodes=S.st.filter(t=>!t.dead&&S.adj[t.i]&&S.adj[t.i].length);if(nodes.length<3){SL.nodes=[];SL.E=[];SL.ver=S.netVer;return}
 if(SL.ver!==S.netVer){SL.nodes=nodes;SL.E=knnEdges(nodes);SL.it=0;SL.ver=S.netVer}
 const wt=SL.nodes.map(t=>t.res+t.job*.8+1);for(let k=0;k<n&&SL.it<300;k++,SL.it++)physIter(SL.nodes,SL.E,wt)}
function slimeStrong(){if(!SL.E.length)return[];const mx=Math.max(...SL.E.map(e=>e.D));return SL.E.filter(e=>e.D/mx>=.15)}
function myEdges(){const set=new Set();S.lines.forEach(Ln=>{const n=Ln.stops.length,m=Ln.loop?n:n-1;for(let i=0;i<m;i++){const a=Ln.stops[i],b=Ln.stops[(i+1)%n];set.add(Math.min(a,b)+','+Math.max(a,b))}});return set}
function routeScore(){const km=netKmNow(),share=S.rm+S.rc>5?S.rm/(S.rm+S.rc):0,cov=coverage(),eff=km?Math.min(100,S.rm/km*25):0;
 let match=0;const st=slimeStrong();if(st.length&&SL.it>=40){const me=myEdges();const hit=st.filter(e=>{const a=SL.nodes[e.a].i,b=SL.nodes[e.b].i;return me.has(Math.min(a,b)+','+Math.max(a,b))}).length;match=Math.round(hit/st.length*100)}
 const sp=Math.round(share*100),spN=Math.min(100,Math.round(share/.25*100)),total=Math.round(spN*.35+cov*.25+eff*.2+match*.2);return{sp,spN,cov,eff:Math.round(eff),match,total,ready:SL.it>=40}}POI.skola.push(...PLACES('fakulta'));
let LX=0,LY=0,LK=1;
const iso=(u,v,z)=>[LX+(u-v)*.87*LK,LY+((u+v)*.5-z)*LK];
function face(pts,c){ctx.fillStyle=c;ctx.beginPath();pts.forEach((p,i)=>{const q=iso(...p);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.closePath();ctx.fill();ctx.stroke()}
function ibox(u,v,w,d,h,c,z0=0){const a=u-w/2,b=u+w/2,e=v-d/2,f=v+d/2,t=z0+h;face([[a,f,z0],[b,f,z0],[b,f,t],[a,f,t]],shade(c,-.1));face([[b,e,z0],[b,f,z0],[b,f,t],[b,e,t]],shade(c,-.26));face([[a,e,t],[b,e,t],[b,f,t],[a,f,t]],c)}
function iroof(u,v,w,d,z,h,c){const a=u-w/2,b=u+w/2,e=v-d/2,f=v+d/2,A=[u,v,z+h];face([[a,f,z],[b,f,z],A],shade(c,-.1));face([[b,f,z],[b,e,z],A],shade(c,-.28))}
function icyl(u,v,r,h,c,z0=0){const[bx,by]=iso(u,v,z0),[tx,ty]=iso(u,v,z0+h),rx=1.23*r*LK,ry=.71*r*LK;ctx.fillStyle=shade(c,-.18);ctx.beginPath();ctx.moveTo(tx-rx,ty);ctx.lineTo(bx-rx,by);ctx.ellipse(bx,by,rx,ry,0,Math.PI,0,true);ctx.lineTo(tx+rx,ty);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(tx,ty,rx,ry,0,0,6.283);ctx.fill();ctx.stroke()}
function idome(u,v,r,z,c){const[tx,ty]=iso(u,v,z),rx=1.23*r*LK;ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(tx,ty,rx,rx*.85,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(tx-rx*.35,ty-rx*.45,rx*.18,rx*.12,-.5,0,6.283);ctx.fill()}
function icone(u,v,r,z,h,c){const[bx,by]=iso(u,v,z),[ax,ay]=iso(u,v,z+h),rx=1.23*r*LK,ry=.71*r*LK;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(bx-rx,by);ctx.lineTo(ax,ay);ctx.lineTo(bx+rx,by);ctx.ellipse(bx,by,rx,ry,0,0,Math.PI);ctx.closePath();ctx.fill();ctx.stroke()}
function sign(t,c,u,v,z){const[x,y]=iso(u,v,z);ctx.font=`900 ${Math.max(6,2.3*LK)}px "Fira Sans Condensed"`;const w=ctx.measureText(t).width+3*LK;ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x-w/2,y-1.8*LK,w,3.6*LK,1.6*LK);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y+.2*LK)}
function rroof(u,v,w,d,z,c){ibox(u,v,w+.6,d+.6,1,shade(c,-.1),z);const[a,b]=iso(u-w/2,v+d/2,z+1),[e,f]=iso(u+w/2,v+d/2,z+1),[g,hh]=iso(u+w/2,v-d/2,z+1);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo((a+e)/2,(b+f)/2-7*LK,e,f);ctx.quadraticCurveTo((e+g)/2,(f+hh)/2-7*LK,g,hh);ctx.lineTo(g-(e-a),hh-(f-b));ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse((a+e)/2-2*LK,(b+f)/2-4.5*LK,2.4*LK,1*LK,-.4,0,6.283);ctx.fill()}
function awning(u0,u1,v,z,c1,c2){const n=4,st=(u1-u0)/n;for(let k=0;k<n;k++){const[a,b]=iso(u0+k*st,v,z),[e,f]=iso(u0+(k+1)*st,v,z);ctx.fillStyle=k%2?c2:c1;ctx.beginPath();ctx.moveTo(a,b-1.2*LK);ctx.lineTo(e,f-1.2*LK);ctx.lineTo(e,f);ctx.quadraticCurveTo((a+e)/2,(b+f)/2+3*LK,a,b);ctx.closePath();ctx.fill();ctx.stroke()}}
function mug(u,v,z){const[x,y]=iso(u,v,z);ctx.fillStyle='#f4b324';ctx.beginPath();ctx.roundRect(x-1.8*LK,y-1.6*LK,3.6*LK,4.6*LK,LK);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(x+2.2*LK,y+.8*LK,1.1*LK,-1.4,1.4);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,y-1.6*LK,2.2*LK,1.2*LK,0,0,6.283);ctx.fill();ctx.stroke()}
function ball(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.stroke();if(c==='#fff'){ctx.fillStyle='#1a1a2e';ctx.beginPath();ctx.arc(x,y,r*.38,0,6.283);ctx.fill()}}
function glow(x,y,c){const g=ctx.createRadialGradient(x,y,0,x,y,7*LK);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,210,63,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,7*LK,0,6.283);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,2.2*LK,0,6.283);ctx.fill();ctx.stroke()}
function bubble(x,y,r,a){ctx.save();ctx.globalAlpha*=Math.max(0,a);ctx.fillStyle='rgba(200,240,255,.5)';ctx.strokeStyle='#5cc3f2';ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-r*.35,y-r*.35,r*.25,0,6.283);ctx.fill();ctx.restore()}
function star(x,y,r){ctx.fillStyle='#ffd23f';ctx.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}ctx.closePath();ctx.fill();ctx.stroke()}
function umbrella(u,v){const[a,b]=iso(u,v,0),[c,d]=iso(u,v,6);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();ctx.fillStyle='#e30613';ctx.beginPath();ctx.ellipse(c,d,3.6*LK,1.8*LK,0,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(c,d,1.2*LK,1.8*LK,0,Math.PI,0);ctx.closePath();ctx.fill()}
function bike(u,v){const[x,y]=iso(u,v,1.2);ctx.lineWidth=1.2;[-1.6,1.6].forEach(o=>{ctx.beginPath();ctx.arc(x+o*LK,y,1.2*LK,0,6.283);ctx.stroke()});ctx.beginPath();ctx.moveTo(x-1.6*LK,y);ctx.lineTo(x,y-1.4*LK);ctx.lineTo(x+1.6*LK,y);ctx.stroke();ctx.lineWidth=1.6}
function wing(x,y){ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x-1*LK,y);ctx.quadraticCurveTo(x-6*LK,y-6*LK,x-7*LK,y-1*LK);ctx.quadraticCurveTo(x-4*LK,y-1.5*LK,x-1*LK,y);ctx.moveTo(x+1*LK,y);ctx.quadraticCurveTo(x+6*LK,y-6*LK,x+7*LK,y-1*LK);ctx.quadraticCurveTo(x+4*LK,y-1.5*LK,x+1*LK,y);ctx.fill();ctx.stroke()}
function ears(x,y,c){ctx.fillStyle=c;[-1,1].forEach(o=>{ctx.beginPath();ctx.moveTo(x+o*1*LK,y+2*LK);ctx.lineTo(x+o*3.5*LK,y-3*LK);ctx.lineTo(x+o*5*LK,y+2*LK);ctx.closePath();ctx.fill();ctx.stroke()})}
function guy(u,v,k){const[x,y]=iso(u,v,0);const c=['#1f5fd1','#ff4fa3','#22a447'][k];ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x-1*LK,y-4.4*LK,2*LK,4.4*LK,LK);ctx.fill();ctx.stroke();ctx.fillStyle='#ffe0bd';ctx.beginPath();ctx.arc(x,y-5.6*LK,1.2*LK,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#f4b324';ctx.fillRect(x+.8*LK,y-3.8*LK,1.2*LK,1.8*LK)}
function note(x,y){ctx.fillStyle='#1a1a2e';ctx.beginPath();ctx.ellipse(x-1.5*LK,y+1.5*LK,1.6*LK,1.1*LK,-.4,0,6.283);ctx.fill();ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y+1.3*LK);ctx.lineTo(x,y-4*LK);ctx.quadraticCurveTo(x+2.5*LK,y-3*LK,x+2.5*LK,y-1*LK);ctx.stroke();ctx.lineWidth=1.6}
function bat(x,y){ctx.fillStyle='#1a1a2e';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-3*LK,y-3*LK,x-7*LK,y-1.5*LK);ctx.quadraticCurveTo(x-5*LK,y,x-4.5*LK,y+1.5*LK);ctx.quadraticCurveTo(x-2*LK,y+.5*LK,x,y+1.8*LK);ctx.quadraticCurveTo(x+2*LK,y+.5*LK,x+4.5*LK,y+1.5*LK);ctx.quadraticCurveTo(x+5*LK,y,x+7*LK,y-1.5*LK);ctx.quadraticCurveTo(x+3*LK,y-3*LK,x,y);ctx.fill()}
function stripes(u,v,r,z){const[x,y]=iso(u,v,z);ctx.strokeStyle='#fff';ctx.lineWidth=1.4*LK;[-.5,0,.5].forEach(o=>{ctx.beginPath();ctx.moveTo(x+o*r*1.2*LK,y+ .3*LK);ctx.lineTo(x,y-9*LK);ctx.stroke()});ctx.lineWidth=1.6;ctx.strokeStyle='#1a1a2e'}
function stripesBox(w,d,h){for(let u=-w/2+2;u<w/2-1;u+=3)face([[u,d/2+.06,h*.2],[u+1,d/2+.06,h*.2],[u+1.5,d/2+.06,h*.55],[u+.5,d/2+.06,h*.55]],'#1a1a2e')}
const LMD={
 hospoda:l=>{const p=l.p;if(p==='neni'){ctx.globalAlpha*=.4;ctx.setLineDash([3,3])}
  const big=p==='stopka'||p==='muzy',w=big?15:12,d=big?11:9,h=p==='muzy'?22:p==='bozenka'?6:7,body=p==='bozenka'?'#b98a5a':l.c;
  if(p==='bajk'){ibox(0,0,18,8,10,'#c97a5a');face([[-5,4.05,0],[5,4.05,0],[5,4.05,6],[-5,4.05,6]],'#3b2a24');const[a,b]=iso(0,4.1,6);ctx.fillStyle='#3b2a24';ctx.beginPath();ctx.ellipse(a,b,4.4*LK,2.6*LK,0,Math.PI,0);ctx.fill();bike(-6,6);bike(6,6.5);sign('BAJKAZYL','#11b5a4',0,4.1,9);return}
  ibox(0,0,w,d,h,body);if(p==='bozenka'){iroof(0,0,w,d,h,3,'#6b4226')}else if(p==='panda'){icone(0,0,w*.62,h,9,'#e30613');stripes(0,0,w*.62,h)}else if(p==='lokal'||p==='muzy'){ibox(0,0,w+.6,d+.6,1,'#1a1a2e',h)}else{rroof(0,0,w,d,h,p==='traubka'?'#5b1e1e':'#c9573d')}
  awning(-w/2+.6,w/2-.6,d/2+.05,h*.62,p==='fleda'?'#7c3aed':'#e30613','#fff');ibox(-w/4,d/2+.1,2.6,.3,3.6,'#6b4226');
  if(p!=='lokal'&&p!=='neni')mug(w/2+.2,d/2,h*.7);
  const[x,y]=iso(0,0,h+(p==='panda'?9:5));
  if(p==='mice'){[['#fff',-5],['#ff8a00',-1.5],['#fff',2],['#8a5a3c',5.5]].forEach(([c,o])=>ball(x+o*LK,y+1*LK,1.7*LK,c))}
  else if(p==='traubka'){glow(x,y-1*LK,'#ffd23f')}
  else if(p==='mydlo'){sign('MÝDLO','#5cc3f2',0,d/2+.1,h*.35);const t=performance.now()/900;[0,1,2].forEach(k=>{const q=(t+k*.33)%1;bubble(x+(k-1)*3*LK+Math.sin(t*3+k)*LK,y-q*14*LK,(1.2+k*.4)*LK,1-q)})}
  else if(p==='severka'){star(x,y-2*LK,3.4*LK);umbrella(w/2+4,-2);umbrella(w/2+4,3)}
  else if(p==='lokal'){[-3,0,3].forEach(o=>{const[a,b]=iso(o,d/2+.1,h*.45);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.roundRect(a-1*LK,b-1.4*LK,2*LK,2.8*LK,LK);ctx.fill();ctx.stroke()});sign('LOKÁL','#e30613',0,d/2+.1,h*.85)}
  else if(p==='poutnik'){ibox(-w/2-2,0,1.4,d+5,5,'#d9c49a');ibox(0,-d/2-2,w+5,1.4,5,'#d9c49a');const[a,b]=iso(w/2+1,d/2+1,0),[c,e]=iso(w/2+1,d/2+1,9);ctx.strokeStyle='#6b4226';ctx.lineWidth=1.6*LK;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,e);ctx.stroke();ctx.lineWidth=1.6;ctx.strokeStyle='#1a1a2e'}
  else if(p==='bozenka'){ball(x,y,2*LK,'#fff')}
  else if(p==='pegas'){icyl(w/2+3.5,-1,3,5,'#d4823f');idome(w/2+3.5,-1,3,5,'#e89a55');wing(x,y)}
  else if(p==='kocka'){ears(x,y,'#3a9a5a')}
  else if(p==='stojaka'){[-3,0,3].forEach((o,k)=>guy(w/2+2.5,o,k))}
  else if(p==='stopka'){ibox(0,0,w+.4,d+.4,1.4,'#2f7a52',h*.9);sign('PLZEŇ','#2f7a52',0,d/2+.1,h*.35)}
  else if(p==='tabule'){const[a,b]=iso(w/2+1.5,d/2+1.5,0);ctx.fillStyle='#22313a';ctx.beginPath();ctx.moveTo(a-1.6*LK,b);ctx.lineTo(a,b-6*LK);ctx.lineTo(a+1.6*LK,b);ctx.closePath();ctx.fill();ctx.stroke()}
  else if(p==='panda'){const[a,b]=iso(0,0,h+10);ball(a,b,2.4*LK,'#fff');ctx.fillStyle='#1a1a2e';[-1.3,1.3].forEach(o=>{ctx.beginPath();ctx.arc(a+o*LK,b-1.9*LK,.9*LK,0,6.283);ctx.fill()})}
  else if(p==='neni'){ctx.setLineDash([]);ctx.globalAlpha/=.4;ctx.font=`900 ${Math.max(8,3*LK)}px "Fira Sans Condensed"`;ctx.fillStyle='#7c3aed';ctx.textAlign='center';ctx.fillText('?',x,y)}
  else if(p==='muzy'){note(x,y)}
  else if(p==='fleda'){bat(x,y)}
  else if(p==='tygr'){stripesBox(w,d,h)}
  else if(p==='blahovka'){umbrella(w/2+3.5,0)}},

 domek:l=>{ibox(0,0,14,10,8,l.c);iroof(0,0,14,10,8,7,'#8a5a3c');ibox(-3,5.1,4,.3,3,'#5aa0c8',2);ibox(4,5.1,3,.3,5,'#6b4226')},
 fakulta:l=>{ibox(0,0,20,12,11,'#f1ead9');ibox(0,0,20.4,12.4,2,l.c,11);[-5,-1.7,1.7,5].forEach(u=>ibox(u,6.8,1.2,1.2,7,'#ffffff'));ibox(0,6.8,12,1.6,1.2,'#e3dccb',7);
  const[a,b]=iso(-7,-3,13),[c,d]=iso(-7,-3,26);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();const fw=Math.sin(performance.now()/300)*LK;
  ctx.fillStyle=l.c;ctx.beginPath();ctx.moveTo(c,d);ctx.quadraticCurveTo(c+4*LK,d-1*LK+fw,c+8*LK,d+1.5*LK);ctx.lineTo(c+8*LK,d+5.5*LK);ctx.quadraticCurveTo(c+4*LK,d+3*LK+fw,c,d+4.5*LK);ctx.closePath();ctx.fill();ctx.stroke()},
 divadlo2:l=>{ibox(0,0,18,14,12,l.c);if(l.dome){ibox(0,0,18.3,14.3,1.5,'#c9a54a',12);idome(0,0,6,13.5,'#3f7d6b')}else iroof(0,0,18,14,12,5,'#3f7d6b');
  face([[-5,7.05,1],[5,7.05,1],[5,7.05,9],[-5,7.05,9]],'#d7263d');face([[-5,7.06,9],[5,7.06,9],[5,7.06,10.5],[-5,7.06,10.5]],'#f2c14e');
  [[-2.2,'#fff'],[2.2,'#ffd23f']].forEach(([u,c])=>{const[x,y]=iso(u,7.1,5);ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,1.5*LK,0,6.283);ctx.fill();ctx.stroke()})},
 muzeum:l=>{ibox(0,-1,20,12,9,l.c);[-7.5,-4.5,-1.5,1.5,4.5,7.5].forEach(u=>ibox(u,6,1.3,1.3,8,'#ffffff'));ibox(0,6,20,2.6,1.4,shade(l.c,-.05),8);iroof(0,1,20,16,9.4,5,'#c9573d')},
 funk:l=>{const w=l.w,d=l.d,h=l.h;ibox(0,0,w,d,h,l.c);const bc=l.band||'#2d4b73';if(l.glass)ibox(0,0,w+.2,d+.2,h*.55,'#9fd3f2',h*.15);else for(let z=2;z<h-1.5;z+=3)ibox(0,0,w+.3,d+.3,1.1,bc,z);
  ibox(0,0,w+.8,d+.8,.8,shade(l.c,-.08),h);if(l.sign){ibox(w/2+.9,d/2-1.6,1,2.4,h*.75,'#e30613',h*.18);const[x,y]=iso(w/2+1.4,d/2-1.6,h*.7);ctx.save();ctx.fillStyle='#fff';ctx.font=`900 ${Math.max(7,2.6*LK)}px "Fira Sans Condensed"`;ctx.textAlign='center';'AVION'.split('').forEach((ch,i)=>ctx.fillText(ch,x,y+i*2.8*LK));ctx.restore()}},
 rondo:()=>{icyl(0,0,18,7,'#d9dde3');const[x,y]=iso(0,0,7);ctx.fillStyle='#e30613';ctx.beginPath();ctx.ellipse(x,y-2*LK,22*LK,12*LK,0,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,y-2.6*LK,13*LK,6.5*LK,0,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#1f3c88';ctx.font=`900 ${Math.max(8,4.2*LK)}px "Fira Sans Condensed"`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('KOMETA',x,y-2.4*LK)},
 arena:()=>{icyl(0,0,22,10,'#cfd8e3');const[x,y]=iso(0,0,10);ctx.fillStyle='#eaf1f8';ctx.beginPath();ctx.ellipse(x,y,27*LK,15.5*LK,0,0,6.283);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#11b5a4';ctx.lineWidth=2;for(let k=-2;k<=2;k++){ctx.beginPath();ctx.ellipse(x,y,(20-Math.abs(k)*3)*LK,(11-Math.abs(k)*2)*LK,0,0,6.283);ctx.stroke()}ctx.strokeStyle='#1a1a2e';ctx.lineWidth=1.6;
  const[a,b]=iso(16,-14,0),[c,d]=iso(16,-14,46),[e,f]=iso(-6,-14,46);ctx.strokeStyle='#ffb800';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineTo(e,f);ctx.moveTo(c,d);ctx.lineTo(c+8*LK,d+4*LK);ctx.stroke();ctx.lineWidth=1.6;ctx.strokeStyle='#1a1a2e';ctx.beginPath();ctx.moveTo(e+2*LK,f);ctx.lineTo(e+2*LK,f+12*LK);ctx.stroke()},
 mamut:l=>{ibox(0,0,18,11,3,l.c);const[x,y]=iso(0,0,3);ctx.fillStyle='#7a4a24';[-6,-2.5,2.5,6].forEach(dx=>{ctx.fillRect(x+dx*LK-1.3*LK,y-6*LK,2.6*LK,6*LK);ctx.strokeRect(x+dx*LK-1.3*LK,y-6*LK,2.6*LK,6*LK)});
  ctx.beginPath();ctx.ellipse(x,y-10*LK,9*LK,6*LK,0,0,6.283);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(x-9*LK,y-13*LK,4.2*LK,0,6.283);ctx.fill();ctx.stroke();
  ctx.lineWidth=2.2*LK;ctx.strokeStyle='#7a4a24';ctx.beginPath();ctx.moveTo(x-12*LK,y-12*LK);ctx.quadraticCurveTo(x-15*LK,y-6*LK,x-12.5*LK,y-3*LK);ctx.stroke();
  ctx.lineWidth=1.3*LK;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(x-10.5*LK,y-10.5*LK);ctx.quadraticCurveTo(x-13*LK,y-6*LK,x-8*LK,y-6.5*LK);ctx.stroke();ctx.lineWidth=1.6;ctx.strokeStyle='#1a1a2e'},
 ufo:l=>{const t=performance.now()/600,b=Math.sin(t)*2;const[x,y]=iso(0,0,34+b);const g=ctx.createLinearGradient(x,y,x,y+38*LK);g.addColorStop(0,'rgba(184,242,230,.65)');g.addColorStop(1,'rgba(184,242,230,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-6*LK,y);ctx.lineTo(x+6*LK,y);ctx.lineTo(x+16*LK,y+38*LK);ctx.lineTo(x-16*LK,y+38*LK);ctx.closePath();ctx.fill();
  ctx.fillStyle='#cfd8e3';ctx.beginPath();ctx.ellipse(x,y,20*LK,6*LK,0,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#b8f2e6';ctx.beginPath();ctx.ellipse(x,y-3*LK,9*LK,7*LK,0,Math.PI,0);ctx.fill();ctx.stroke();
  for(let k=0;k<6;k++){const a=t*2+k*1.047;ctx.fillStyle=['#e30613','#ffd23f','#22a447'][k%3];ctx.beginPath();ctx.arc(x+Math.cos(a)*15*LK,y+Math.sin(a)*3.6*LK+1*LK,1.5*LK,0,6.283);ctx.fill()}},
 orlojxxl:l=>{icyl(0,0,7,48,'#2a2a35');idome(0,0,7,48,'#2a2a35');icyl(0,0,7.6,3,'#f2c14e',24);[-8,8].forEach(u=>{icyl(u,4,6,5,'#2a2a35');idome(u,4,6,5,'#3a3a48')});const[x,y]=iso(0,0,62);ctx.fillStyle='#ffd23f';ctx.font=`900 ${Math.max(8,3*LK)}px "Fira Sans Condensed"`;ctx.textAlign='center';ctx.fillText('XXL',x,y)},
 hantec:l=>{ibox(0,0,18,12,12,l.c);rroof(0,0,18,12,12,'#7c3aed');const[x,y]=iso(-2,0,30);ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(x-12*LK,y-5*LK,24*LK,10*LK,4*LK);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-2*LK,y+5*LK);ctx.lineTo(x,y+9*LK);ctx.lineTo(x+3*LK,y+5*LK);ctx.fill();ctx.fillStyle='#1a1a2e';ctx.font=`900 ${Math.max(7,3.4*LK)}px "Fira Sans Condensed"`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ŠALINA!',x,y)},
 musle:l=>{const[x,y]=iso(0,0,0);ctx.fillStyle='#ff9ec4';ctx.beginPath();ctx.ellipse(x,y-12*LK,11*LK,16*LK,0,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#ff6fa8';ctx.beginPath();ctx.ellipse(x,y-12*LK,5*LK,11*LK,0,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#ffe3ee';ctx.beginPath();ctx.ellipse(x,y-12*LK,1.6*LK,6*LK,0,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y-21*LK,2*LK,0,6.283);ctx.fill();ctx.stroke()},
 vytah:l=>{ibox(0,0,12,12,6,'#cfd8e3');const[a,b]=iso(0,0,6);ctx.strokeStyle='#1a1a2e';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a,-50);ctx.stroke();ctx.lineWidth=1.6;const q=(performance.now()/4000)%1,cy=b-q*(b+50);ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.roundRect(a-3*LK,cy-4*LK,6*LK,8*LK,2*LK);ctx.fill();ctx.stroke();ctx.fillStyle='#5cc3f2';ctx.fillRect(a-1.6*LK,cy-2*LK,3.2*LK,2*LK)},
 nadrazi2:l=>{ibox(0,0,40,14,8,'#e8f4fb');const[a,b]=iso(-20,7,8),[e,f]=iso(20,7,8),[g,h]=iso(20,-7,8);ctx.fillStyle='#9fd3f2';ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo((a+e)/2,(b+f)/2-22*LK,e,f);ctx.quadraticCurveTo((e+g)/2,(f+h)/2-14*LK,g,h);ctx.lineTo(g-(e-a),h-(f-b));ctx.closePath();ctx.fill();ctx.stroke();sign('NOVÉ NÁDRAŽÍ','#e30613',0,7.1,4)},
 kostnice:l=>{ibox(0,0,12,10,5,l.c);const[x,y]=iso(0,0,11);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,4*LK,0,6.283);ctx.fill();ctx.stroke();ctx.fillRect(x-2.2*LK,y+2.6*LK,4.4*LK,2.6*LK);ctx.strokeRect(x-2.2*LK,y+2.6*LK,4.4*LK,2.6*LK);
  ctx.fillStyle='#1a1a2e';[-1.5,1.5].forEach(d=>{ctx.beginPath();ctx.arc(x+d*LK,y,1.1*LK,0,6.283);ctx.fill()})},
 petrov:()=>{ibox(4,0,26,12,13,'#e6d7b4');iroof(4,0,26,12,13,6,'#5c7680');[-3.5,3.5].forEach(v=>{ibox(-11,v,5,5,30,'#dccaa0');iroof(-11,v,5,5,30,17,'#3d5662')})},
 spilberk:()=>{ctx.fillStyle='#7cc35b';const[x,y]=iso(0,0,0);ctx.beginPath();ctx.ellipse(x,y+4*LK,34*LK,17*LK,0,0,6.283);ctx.fill();ctx.stroke();ibox(0,0,26,26,7,'#f0c97e',2);ibox(-2,-2,14,14,8,'#f7dc9c',9);ibox(9,-9,6,6,20,'#f0c97e',2);iroof(9,-9,6,6,22,8,'#d8473b')},
 orloj:()=>{icyl(0,0,3.4,22,'#2a2a35');idome(0,0,3.4,22,'#2a2a35');icyl(0,0,3.7,1.6,'#f2c14e',12)},
 radnice:()=>{ibox(3,3,12,12,10,'#f3e4c3');iroof(3,3,12,12,10,5,'#c9573d');ibox(-3,-3,6,6,28,'#f3e4c3');iroof(-3,-3,6,6,28,10,'#2f7a52');const[x,y]=iso(9,-6,12);ctx.fillStyle='#4caf50';ctx.beginPath();ctx.ellipse(x,y,5*LK,2.4*LK,.3,0,6.283);ctx.fill();ctx.stroke()},
 nadrazi:()=>{ibox(0,0,36,11,10,'#f4e7c9');ibox(0,0,37,12,2.5,'#c94a3b',10);ibox(0,0,7,7,22,'#f4e7c9');iroof(0,0,7,7,22,5,'#c94a3b');const[x,y]=iso(3.6,0,18);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,2.3*LK,0,6.283);ctx.fill();ctx.stroke()},
 pavilon:()=>{ibox(0,0,28,28,6,'#eef2f5');icyl(0,0,9,8,'#bfe6f7',6);idome(0,0,9,14,'#8fd0f0')},
 vila:()=>{ibox(0,0,22,12,5,'#a9d6ef');ibox(2,-2,18,12,6,'#ffffff',5);ibox(-6,4,6,4,1,'#ffffff',11)},
 az:()=>{ibox(0,0,12,12,64,'#79bfe9');for(let z=8;z<64;z+=8)ibox(0,0,12.4,12.4,1,'#e8f4fb',z);ibox(0,0,7,7,6,'#e8f4fb',64)},
 divadlo:()=>{ibox(0,0,24,16,14,'#f6f6f1');ibox(0,0,26,18,2,'#2d2d38',14);ibox(0,0,24.4,16.4,4,'#a9d6ef',5)},
 hvezdarna:()=>{ibox(0,0,12,12,8,'#efe6d6');idome(0,0,5,8,'#cfd6dd')},
 lod:()=>{const b=Math.sin(performance.now()/500)*1.2;LY+=b*LK;face([[-12,-3,0],[12,-3,0],[9,3,-2],[-9,3,-2]],'#ffffff');ctx.fillStyle='#ffd23f';const p=[iso(0,0,0),iso(0,0,24),iso(-10,0,3)];ctx.beginPath();p.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#e30613';const p2=[iso(1,0,1),iso(1,0,20),iso(9,0,3)];ctx.beginPath();p2.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fill();ctx.stroke()},
 hrad:()=>{ibox(0,0,24,14,10,'#ead8b2');iroof(0,0,24,14,10,5,'#c9573d');icyl(11,-5,4.5,22,'#ead8b2');icone(11,-5,5,22,10,'#c9573d')},
 kampus:()=>{ibox(-7,2,12,24,10,'#c95c3e');ibox(8,-6,11,11,17,'#d9714c');ibox(8,10,11,8,7,'#e8e2d6')},
 stadion:()=>{const[x,y]=iso(0,0,0);ctx.fillStyle='#9aa3ad';ctx.beginPath();ctx.ellipse(x,y,30*LK,16*LK,0,0,6.283);ctx.fill();ctx.stroke();ctx.fillStyle='#62b34c';ctx.beginPath();ctx.ellipse(x,y+1*LK,19*LK,9.5*LK,0,0,6.283);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(x,y-8.5*LK);ctx.lineTo(x,y+10.5*LK);ctx.stroke();ctx.strokeStyle='#1a1a2e'},
 letiste:()=>{const[x,y]=iso(0,0,6);ctx.save();ctx.translate(x,y);ctx.rotate(-.45);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,0,20*LK,3.6*LK,0,0,6.283);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-3*LK,0);ctx.lineTo(-9*LK,-15*LK);ctx.lineTo(-4*LK,-15*LK);ctx.lineTo(5*LK,0);ctx.lineTo(-4*LK,15*LK);ctx.lineTo(-9*LK,15*LK);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#e30613';ctx.beginPath();ctx.moveTo(-15*LK,0);ctx.lineTo(-20*LK,-7*LK);ctx.lineTo(-17*LK,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()},
 pivovar:()=>{ibox(0,0,18,12,10,'#bb573d');iroof(0,0,18,12,10,5,'#7a3326');icyl(8,-5,1.8,24,'#8e3d2a')}};
/* sprity z assets/ (Gemini); když se nenačtou, kreslí se dominanty kódem */
const SPR={},spr=n=>{let i=SPR[n];if(!i){i=SPR[n]=new Image();i.onload=()=>{mapDirty=true};i.src=`assets/${n}.webp`}return i.complete&&i.naturalWidth?i:null};
const LMS={'Janáčkovo divadlo':'lm-divadlo','Mahenovo divadlo':'lm-mahen','Krematorium':'lm-krematorium'},
 PS={tygr:'pub-tygr',pegas:'pub-pegas',stojaka:'pub-stojaka',panda:'pub-panda',neni:'pub-neni',muzy:'pub-muzy',fleda:'pub-fleda',bajk:'pub-bajk',tabule:'pub-ochutnavkova'},
 KS={hrad:'lm-hrad',lod:'lm-prygl',kampus:'lm-kampus',letiste:'lm-letiste',stadion:'lm-stadion',vila:'lm-vila',hvezdarna:'lm-hvezdarna',pavilon:'lm-pavilon',az:'lm-az',pivovar:'lm-pivovar',spilberk:'lm-spilberk',divadlo:'lm-divadlo',
  nadrazi:'lm-nadrazi',petrov:'lm-petrov',radnice:'lm-radnice',orloj:'lm-orloj',rondo:'lm-rondo',arena:'lm-arena',funk:'lm-funk',muzeum:'lm-muzeum',domek:'lm-domek',mamut:'lm-mamut',kostnice:'lm-kostnice',divadlo2:'lm-divadlo2',
  ufo:'lm-ufo',orlojxxl:'lm-orlojxxl',hantec:'lm-hantec',musle:'lm-musle',vytah:'lm-vytah',nadrazi2:'lm-nadrazi2'},
 // šířka spritu v jednotkách LK
 SW={'lm-spilberk':62,'lm-nadrazi':58,'lm-nadrazi2':58,'lm-stadion':58,'lm-letiste':58,'lm-arena':52,'lm-hrad':52,'lm-kampus':52,'lm-rondo':46,'lm-pavilon':44,'lm-petrov':44,'lm-prygl':42,'lm-radnice':36,'lm-vila':38,
  'lm-divadlo':38,'lm-mahen':38,'lm-krematorium':38,'lm-musle':38,'lm-muzeum':36,'lm-fakulta-muni':36,'lm-fakulta-vut':36,'lm-fakulta':36,'lm-mamut':34,'lm-ufo':34,'lm-funk':30,'lm-domek':32,'lm-divadlo2':32,'lm-hantec':32,
  'lm-vytah':34,'lm-hvezdarna':32,'lm-pivovar':32,'lm-kostnice':28,'lm-orlojxxl':30,'lm-az':26,'lm-orloj':20};
function lmSprite(l){if(l.spr===undefined){let n=LMS[l.n];if(!n)n=l.k==='hospoda'?(PS[l.p]||'pub-'+(1+[...l.n].reduce((a,c)=>a+c.charCodeAt(0),0)%3)):l.k==='fakulta'?(l.c===MU?'lm-fakulta-muni':l.c===VU?'lm-fakulta-vut':'lm-fakulta'):KS[l.k]||'';l.spr=n}return l.spr?spr(l.spr):null}
function drawSprite(im,x,y,w){const h=w*im.naturalHeight/im.naturalWidth;ctx.drawImage(im,x-w/2,y+w*.25-h,w,h);return w*.25}
/* ---------- růst čtvrtí: kolem stanic přibývají domy, na bulvárech stromy ---------- */
const HS={k:'',list:[],tk:'',trees:[]};
const hrand=(a,b)=>{let h=Math.imul(a,73856093)^Math.imul(b+1,19349663);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
function growthBuild(force){const con=S.st.filter(s=>!s.dead&&S.adj[s.i]&&S.adj[s.i].length),key=S.round+'|'+con.map(s=>s.i).join(',');if(!force&&key===HS.k)return;HS.k=key;const out=[];
 for(let i=0;i<S.res.length&&out.length<700;i++){const d0=G.res0[i]+G.job0[i],gain=S.res[i]+S.job[i]-d0;if(gain<110)continue;const[x,y]=cellXY(i);if(!con.some(s=>Math.hypot(s.x-x,s.y-y)<=R_CATCH+150))continue;
  const n=Math.min(2,Math.floor(gain/130)),js=S.job[i]/Math.max(1,S.res[i]+S.job[i]);
  for(let k=0;k<n;k++){const r=hrand(i,k),hx=x+(hrand(i,k+7)-.5)*200,hy=y+(hrand(i,k+13)-.5)*200;
   if(LM.some(l=>lmOn(l)&&Math.abs(l.x-hx)<170&&Math.abs(l.y-hy)<170)||S.st.some(s=>!s.dead&&Math.hypot(s.x-hx,s.y-hy)<130))continue;
   const t=r<.04?'dum-skola':r<.06?'dum-kostel':js>.62?(r<.65?'dum-novostavba':'dum-tovarna'):d0>900?(r<.6?'dum-cinzak':'dum-novostavba'):d0>250?(r<.45?'dum-panelak':r<.75?'dum-novostavba':'dum-cinzak'):(r<.7?'dum-rodinny':'dum-novostavba');
   out.push({x:hx,y:hy,t,s:.85+hrand(i,k+21)*.3})}}
 HS.list=out.sort((a,b)=>a.y-b.y)}
function treesBuild(){const key=[...S.removed].join(',');if(key===HS.tk)return;HS.tk=key;const out=[];
 for(const i of S.removed){const st=STREETS[i];if(!st)continue;for(const p of st.ps){let acc=80;for(let k=1;k<p.length;k++){const[ax,ay]=p[k-1],[bx,by]=p[k],L=Math.hypot(bx-ax,by-ay);while(acc<L){const f=acc/L;out.push({x:ax+(bx-ax)*f,y:ay+(by-ay)*f});acc+=130}acc-=L}}}
 HS.trees=out.sort((a,b)=>a.y-b.y)}
/* vlak shora: bílý sprite obarvený barvou linky (cache podle barvy) */
const TRC={};function trainSpr(c){if(TRC[c])return TRC[c];const im=spr('vlak');if(!im)return null;const w=200,h=44,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
 g.drawImage(im,0,0,w,h);g.globalCompositeOperation='multiply';g.fillStyle=c;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(im,0,0,w,h);return TRC[c]=cv}
function drawGrowth(){if(!S||scale<.085)return;growthBuild();treesBuild();const base=Math.max(1,Math.min(2.2,scale/.075));ctx.save();ctx.globalAlpha=Math.min(1,(scale-.085)/.03);
 const tr=spr('strom');if(tr)for(const t of HS.trees){const[x,y]=w2s(t.x,t.y);if(x<-40||y<-40||x>W+40||y>H+40)continue;drawSprite(tr,x,y,22*base)}
 ctx.globalAlpha*=.88;for(const h of HS.list){const im=spr(h.t);if(!im)continue;const[x,y]=w2s(h.x,h.y);if(x<-60||y<-90||x>W+60||y>H+40)continue;drawSprite(im,x,y,(h.t==='dum-rodinny'?15:17)*base*h.s)}
 ctx.restore()}
function drawLandmarks(){if(scale<.07)return;const a=Math.min(1,(scale-.07)/.025),base=Math.max(1.1,Math.min(2.3,scale/.07)),labs=[];ctx.save();ctx.lineJoin='round';
 for(const l of LM){if(scale<l.ms||!lmOn(l))continue;const[x,y]=w2s(l.x,l.y);if(x<-120||y<-160||x>W+120||y>H+60)continue;LK=base*l.sz;LX=x;LY=y;ctx.lineWidth=1.6;ctx.strokeStyle='#1a1a2e';ctx.globalAlpha=a*Math.min(1,.25+(scale-l.ms)/.02);
  const im=lmSprite(l);let dy=(l.sz<1?12:16)*LK;
  if(im){const bob=l.k==='ufo'?Math.sin(performance.now()/600)*3*LK:l.k==='lod'?Math.sin(performance.now()/500)*LK:0;dy=Math.max(dy,drawSprite(im,x,y+bob,(SW[l.spr]||(l.k==='hospoda'?30:36))*LK)+9)}
  else{ctx.fillStyle='rgba(26,26,46,.18)';ctx.beginPath();ctx.ellipse(x+4*LK,y+3*LK,20*LK,8*LK,0,0,6.283);ctx.fill();LMD[l.k](l)}
  if(scale>=Math.max(.085,l.sz<1?l.ms+.035:0))labs.push([l,x,y+dy])}
 ctx.globalAlpha=a;ctx.textAlign='center';ctx.textBaseline='middle';const box=[];
 for(const[l,x,y]of labs.sort((p,q)=>q[0].sz-p[0].sz)){const sm=l.sz<1;ctx.font=`800 ${sm?11:13}px "Fira Sans Condensed",sans-serif`;const w=ctx.measureText(l.n).width+6,r=[x-w/2,y-8,w,16];
  if(box.some(b=>r[0]<b[0]+b[2]&&b[0]<r[0]+r[2]&&r[1]<b[1]+b[3]&&b[1]<r[1]+r[3]))continue;box.push(r);
  ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.strokeText(l.n,x,y);ctx.fillStyle=l.k==='hospoda'?'#9a3f22':l.k==='fakulta'?l.c:'#e30613';ctx.fillText(l.n,x,y)}
 ctx.restore()}
/* ---------- kreslení ---------- */
function hour(){return(S.min%1440)/60}
function day(){return Math.min(6,Math.floor(S.min/1440))}
function nightA(){const h=hour();return h<5||h>=22?.38:h<7?.38*(7-h)/2:h>=19?.38*(h-19)/3:0}
function offFor(k){return(k%2?1:-1)*Math.ceil(k/2)*4}
function nextIdx(Ln,i,d){const n=Ln.stops.length;if(Ln.loop)return(i+d+n)%n;let j=i+d;if(j<0||j>=n)j=i-d;return j}
function draw(){
 if(mapDirty)renderMap();
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(mapCv,0,0);ctx.setTransform(DPR,0,0,DPR,0,0);drawGrowth();drawLandmarks();drawCrowds();
 const na=nightA();if(na>0){ctx.fillStyle=`rgba(14,22,60,${na})`;ctx.fillRect(0,0,W,H)}
 const pS=S.st.map(s=>w2s(s.x,s.y));
 // spádové oblasti
 ctx.fillStyle='rgba(255,210,63,.16)';ctx.strokeStyle='rgba(31,60,136,.35)';ctx.lineWidth=1;
 S.st.forEach((s,i)=>{if(s.dead)return;ctx.beginPath();ctx.arc(pS[i][0],pS[i][1],R_CATCH*scale,0,6.283);ctx.fill();if(hover.st===i)ctx.stroke()});
 drawSites();if(SL.show)drawSlime();
 if(tool==='bull'&&hover.street>=0){const s=STREETS[hover.street];ctx.save();ctx.setTransform(DPR*scale,0,0,DPR*scale,DPR*(W/2-cx*scale),DPR*(H/2-cy*scale));ctx.strokeStyle='rgba(227,6,19,.8)';ctx.lineWidth=9/scale;ctx.lineCap='round';ctx.stroke(s.path);ctx.restore()}
 if(flows)drawFlows();
 // linky
 ctx.lineCap='round';ctx.lineJoin='round';
 S.lines.forEach((Ln,k)=>{const n=Ln.stops.length;if(n<2)return;const o=offFor(k);ctx.beginPath();const m=Ln.loop?n:n-1;
  for(let i=0;i<m;i++){const a=pS[Ln.stops[i]],b=pS[Ln.stops[(i+1)%n]];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ox=-dy/l*o,oy=dx/l*o;ctx.moveTo(a[0]+ox,a[1]+oy);ctx.lineTo(b[0]+ox,b[1]+oy)}
  ctx.strokeStyle='#fff';ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle=Ln.c;ctx.lineWidth=6;ctx.stroke()});
 if(drag&&drag.to){const a=pS[drag.from],t=hover.st>=0&&hover.st!==drag.from?pS[hover.st]:drag.to;ctx.strokeStyle=S.lines[drag.line].c;ctx.lineWidth=4;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(t[0],t[1]);ctx.stroke();ctx.setLineDash([]);
  if(hover.st>=0&&hover.st!==drag.from){const c=segCost(S.st[drag.from],S.st[hover.st]);tag(`${c.cost} mega${c.riv?' · přes řeku':''}`,t[0],t[1]-22,c.cost>S.money?'#e30613':'#1a1a2e')}}
 // stanice
 S.st.forEach((s,i)=>{if(s.dead)return;const[x,y]=pS[i];if(S.selSt===i){ctx.strokeStyle='#ff4fa3';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,16,0,6.283);ctx.stroke()}const nl=S.lines.filter(Ln=>Ln.stops.includes(i)).length;const r=nl>1?9:7;
  ctx.fillStyle='#1a1a2e';ctx.beginPath();ctx.arc(x,y,r+2.5,0,6.283);ctx.fill();ctx.fillStyle=hover.st===i?'#ffd23f':'#fff';ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();
  if(nl>1){ctx.fillStyle='#1a1a2e';ctx.beginPath();ctx.arc(x,y,3,0,6.283);ctx.fill()}
  if(s.crowd>0){ctx.strokeStyle='#ff9f43';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,r+7,-1.571,-1.571+s.crowd*6.283);ctx.stroke()}
  const over=s.wait.length>lim(s),bl=false;
  s.wait.slice(0,24).forEach((p,k)=>{const px=x+r+7+(k%6)*7,py=y-10+Math.floor(k/6)*7;ctx.fillStyle='#1a1a2e';ctx.beginPath();ctx.arc(px,py,3.6,0,6.283);ctx.fill();ctx.fillStyle=bl?'#ff2a2a':CAT[p.cat][0];ctx.beginPath();ctx.arc(px,py,2.4,0,6.283);ctx.fill()})});
 // vlaky
 S.trains.forEach(tr=>{const Ln=tr.line;if(Ln.stops.length<2)return;const k=S.lines.indexOf(Ln),a=pS[Ln.stops[tr.i]],b=pS[Ln.stops[nextIdx(Ln,tr.i,tr.dir)]];const t=tr.dwell>0?0:tr.prog;
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,o=offFor(k);const x=a[0]+dx*t-dy/l*o,y=a[1]+dy*t+dx/l*o;ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
  const f=Math.min(1,tr.pax.length/S.cap),tv=trainSpr(Ln.c);
  if(tv){ctx.fillStyle='#1a1a2e';rr(-24,-6.5,48,13,6);ctx.drawImage(tv,-22.5,-5,45,10);ctx.fillStyle='rgba(26,26,46,.7)';ctx.fillRect(-11,-1.4,22,2.8);ctx.fillStyle='#fff';ctx.fillRect(-11,-1.4,22*f,2.8)}
  else{ctx.fillStyle='#1a1a2e';rr(-12,-6,24,12,5);ctx.fillStyle=Ln.c;rr(-10,-4,20,8,3);ctx.fillStyle='#fff';ctx.fillRect(-8,-1.5,16*f,3)}ctx.restore()});
 // popisky
 ctx.font='800 13px "Fira Sans Condensed",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
 S.st.forEach((s,i)=>{if(s.dead)return;const[x,y]=pS[i];tagPlain(s.name,x+12,y+16)});
 const bsg=tool==='bull'&&hover.mx!=null&&!pan&&hover.st<0?hitSeg([hover.mx,hover.my]):null;
 if(bsg){const Ln=S.lines[bsg.k],n=Ln.stops.length,a=S.st[Ln.stops[bsg.j]],b=S.st[Ln.stops[(bsg.j+1)%n]],A=w2s(a.x,a.y),B=w2s(b.x,b.y);ctx.save();ctx.lineCap='round';ctx.strokeStyle='rgba(227,6,19,.35)';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.stroke();ctx.setLineDash([8,7]);ctx.strokeStyle='#e30613';ctx.lineWidth=4;ctx.stroke();ctx.restore();tag(`Upravit úsek ${a.name} – ${b.name} (linka ${Ln.l})`,hover.mx,hover.my-24,'#e30613')}
 else if(tool==='bull'&&hover.street>=0){const b=bullInfo(hover.street),s=b.s;tag(s.c===0?`${s.n}: dálnici nezbouráš`:b.ok?`Zbourat ${s.n}? +${b.gain} mega, hněv řidičů +${b.ang} %`:`${s.n}: řidiči mají ${Math.round(S.anger)} % hněvu, teď to magistrát nepovolí`,hover.mx,hover.my-24,'#e30613')}
 if(tool==='build'&&hover.st<0&&!drag&&hover.mx!=null&&!pan){ctx.strokeStyle='rgba(26,26,46,.45)';ctx.setLineDash([4,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(hover.mx,hover.my,R_CATCH*scale,0,6.283);ctx.stroke();ctx.setLineDash([])}
 if(tool==='build'&&hover.st<0&&!drag&&!pan&&S.moving<0&&S.selSt<0&&hover.mx!=null){const sg=hitSeg([hover.mx,hover.my]);if(sg){const Ln=S.lines[sg.k];ctx.fillStyle='#fff';ctx.strokeStyle=Ln.c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(hover.mx,hover.my,7,0,6.283);ctx.fill();ctx.stroke();tag(`Klikni = nová stanice na lince ${Ln.l} · zrušit úsek: Bourat (B)`,hover.mx,hover.my-22,'#1a1a2e')}}
 if(tool==='build'&&hover.mx!=null&&!pan&&hover.st<0&&!S.rewire){const segH=!drag&&S.moving<0&&S.selSt<0&&hitSeg([hover.mx,hover.my]);
  if(hover.sp&&!segH){ctx.save();ctx.setTransform(DPR*scale,0,0,DPR*scale,DPR*(W/2-cx*scale),DPR*(H/2-cy*scale));ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=7/scale;ctx.lineCap='round';ctx.stroke(hover.sp.path);ctx.restore()}
  if(!segH&&(hover.sn||hover.cn)){const lbl=[hover.sn,hover.cn&&hover.cn!=='Brno'&&hover.cn!==hover.sn?hover.cn:null].filter(Boolean).join(' · ');
   let extra='';if(drag&&drag.from!=null){const[wx,wy]=s2w(hover.mx,hover.my),c2=segCost(S.st[drag.from],{x:wx,y:wy});extra=` · ${c2.d.toFixed(1).replace('.',',')} km, ${c2.cost} mega`}
   if(lbl)tag(lbl+extra,hover.mx,hover.my+30,'#1f3c88')}}
 if(S.moving>=0&&hover.mx!=null){const a=pS[S.moving];ctx.strokeStyle='#ff4fa3';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(hover.mx,hover.my);ctx.stroke();ctx.setLineDash([]);tag('Klikni, kam stanici přesunout · Esc = zrušit',hover.mx,hover.my-26,'#1a1a2e')}
 if(S.rewire&&hover.mx!=null){const Ln=S.lines[S.rewire.k],idx=Ln.stops.indexOf(S.rewire.i),t=hover.st>=0?pS[hover.st]:[hover.mx,hover.my];if(idx>=0){ctx.strokeStyle=Ln.c;ctx.lineWidth=5;ctx.setLineDash([8,6]);nbrs(Ln,idx).forEach(o=>{const a=pS[o];ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(t[0],t[1]);ctx.stroke()});ctx.setLineDash([]);const q=pS[S.rewire.i];ctx.strokeStyle='#ff4fa3';ctx.lineWidth=3;ctx.beginPath();ctx.arc(q[0],q[1],13,0,7);ctx.stroke();tag(`Klikni na stanici, kudy má linka ${Ln.l} jet · Esc = zrušit`,hover.mx,hover.my-26,'#1a1a2e')}}
 // počasí
 const w=curW();if(w.k==='dest'||w.k==='bourka'||w.k==='snih')rain(w.k==='snih');seasonFx();
}
const SITESPR={'Univerzitní kampus':'site-kampus','Galerie Vaňkovka':'site-vankovka','CEITEC a Technologický park':'site-ceitec','Nová Zbrojovka':'site-zbrojovka','Trnitá a nové nádraží':'site-trnita','Špitálka':'site-spitalka','Kosmodrom Tuřany':'site-kosmodrom','Nové hlavní nádraží':'site-nadrazi'};
function siteSprite(st,x,y,r,up){const n=SITESPR[st.n];if(!n)return false;if(!up&&LM.some(l=>lmOn(l)&&Math.hypot(l.x-st.x,l.y-st.y)<300))return false;const im=spr(n);if(!im)return false;
 ctx.save();ctx.globalAlpha=up?.55:1;drawSprite(im,x,y,Math.max(46,Math.min(170,r*1.15)));ctx.restore();return true}
function drawSites(){ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 for(const st of S.sites){const up=!st.open&&st.yr<=S.round+2,[x,y]=w2s(st.x,st.y),r=SITE_R*scale;if(!up&&!st.open)continue;if(x<-r-80||x>W+r+80||y<-r-40||y>H+r+40)continue;
  if(up){const now=st.yr===S.round+1,ok=served(st.x,st.y);ctx.setLineDash([10,7]);ctx.lineWidth=3;ctx.strokeStyle=ok?'#22a447':now?'#ff4fa3':'#ffb800';ctx.fillStyle=ok?'rgba(34,164,71,.08)':'rgba(255,210,63,.12)';ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.stroke();ctx.setLineDash([]);
   if(!siteSprite(st,x,y,r,true)){const[c0,c1]=[x-r*.35,y-r*.1];ctx.strokeStyle='#ffb800';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(c0,c1+14);ctx.lineTo(c0,c1-18);ctx.lineTo(c0+22,c1-18);ctx.moveTo(c0-8,c1-18);ctx.lineTo(c0,c1-18);ctx.stroke();ctx.lineWidth=1.5;ctx.strokeStyle='#1a1a2e';ctx.beginPath();ctx.moveTo(c0+18,c1-18);ctx.lineTo(c0+18,c1-6);ctx.stroke()}
   tag(`${st.n} · ${YEARS[st.yr]}${ok?' · metro je tam':''}`,x,y-r-6,ok?'#22a447':'#c2410c')}
  else{ctx.lineWidth=2;ctx.strokeStyle=st.served?'rgba(34,164,71,.5)':'rgba(120,120,140,.45)';ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.stroke();siteSprite(st,x,y,r,false);if(scale>.05){ctx.font='800 12px "Fira Sans Condensed"';tagPlain(st.n,x,y-r+12)}}}
 ctx.restore()}
function drawSlime(){const st=slimeStrong();if(!st.length)return;const mx=Math.max(...SL.E.map(e=>e.D));ctx.save();ctx.lineCap='round';
 st.forEach(e=>{const a=w2s(SL.nodes[e.a].x,SL.nodes[e.a].y),b=w2s(SL.nodes[e.b].x,SL.nodes[e.b].y),v=e.D/mx;ctx.strokeStyle=`rgba(230,170,0,${.25+v*.45})`;ctx.lineWidth=4+v*14;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()});ctx.restore()}
function topFlows(n){const N=CTV.length,out=[];for(let a=0;a<N;a++)for(let b=a+1;b<N;b++){const v=S.flow[a*N+b]+S.flow[b*N+a];if(v<1)continue;out.push({a,b,v,m:S.flowM[a*N+b]+S.flowM[b*N+a]})}return out.sort((p,q)=>q.v-p.v).slice(0,n)}
const FLC={t:0,m:new Map(),rank:[]};
function flowsUpdate(){const fl=topFlows(14),mx=fl.length?fl[0].v:1,seen=new Set();FLC.rank=fl.slice(0,5).map(f=>f.a+'-'+f.b);
 fl.forEach(f=>{const k=f.a+'-'+f.b;seen.add(k);let o=FLC.m.get(k);if(!o){o={a:f.a,b:f.b,dv:0,ds:f.m/f.v};FLC.m.set(k,o)}o.tv=f.v/mx;o.ts=f.m/f.v});for(const[k,o]of FLC.m)if(!seen.has(k))o.tv=0}
function drawFlows(){const now=performance.now();if(now-FLC.t>2500){flowsUpdate();FLC.t=now}if(!FLC.m.size)return;ctx.lineCap='round';
 const arr=[...FLC.m.values()];arr.forEach(o=>{o.dv+=(o.tv-o.dv)*.02;o.ds+=(o.ts-o.ds)*.02});arr.sort((p,q)=>p.dv-q.dv);
 for(const o of arr){if(o.tv===0&&o.dv<.01){FLC.m.delete(o.a+'-'+o.b);continue}const A=w2s(...CTV[o.a].c),B=w2s(...CTV[o.b].c),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,bend=l*.18,qx=(A[0]+B[0])/2-dy/l*bend,qy=(A[1]+B[1])/2+dx/l*bend;
  const sh=Math.max(0,Math.min(1,o.ds)),r=Math.round(255*(1-sh)+34*sh),g=Math.round(138*(1-sh)+164*sh),b=Math.round(101*(1-sh)+71*sh);
  ctx.strokeStyle=`rgba(${r},${g},${b},${.1+o.dv*.32})`;ctx.lineWidth=2+o.dv*14;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.quadraticCurveTo(qx,qy,B[0],B[1]);ctx.stroke()}
 FLC.rank.forEach((k,n)=>{const o=FLC.m.get(k);if(!o||o.dv<.15)return;const A=w2s(...CTV[o.a].c),B=w2s(...CTV[o.b].c),dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1;const x=(A[0]+B[0])/2-dy/l*l*.09,y=(A[1]+B[1])/2+dx/l*l*.09;
  ctx.globalAlpha=Math.min(1,o.dv*1.5);ctx.fillStyle='#1a1a2e';ctx.beginPath();ctx.arc(x,y,11,0,6.283);ctx.fill();ctx.fillStyle='#ffd23f';ctx.font='900 13px "Fira Sans Condensed"';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n+1,x,y+1);ctx.globalAlpha=1})}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function hoverCard(){if(!S)return;if(hover.st>=0&&!drag&&!pan&&S.moving<0&&!S.rewire&&tool==='build'&&!S.st[hover.st].dead){const hs=S.st[hover.st],q=w2s(hs.x,hs.y),ls=S.lines.filter(Ln=>Ln.stops.includes(hs.i)).map(Ln=>Ln.l).join(', ');
  card([hs.name,`${ctvAt(hs.x,hs.y)} · linky: ${ls||'žádná'}`,`Bydlí ${Math.round(hs.res).toLocaleString('cs')} · práce ${Math.round(hs.job).toLocaleString('cs')}`,`Čeká ${hs.wait.length} · klikni = upravit`],q[0],q[1]-16)}}
function card(lines,x,y){ctx.textAlign='left';ctx.textBaseline='middle';const f=i=>i?'600 12px "Fira Sans",sans-serif':'900 15px "Fira Sans Condensed",sans-serif';let w=0;lines.forEach((t,i)=>{ctx.font=f(i);w=Math.max(w,ctx.measureText(t).width)});w+=20;const h=lines.length*17+12;
 x=Math.max(4,Math.min(W-w-4,x-w/2));y=y-h<4?y+40:y-h;ctx.fillStyle='#1a1a2e';rr(x+3,y+3,w,h,10);ctx.fillStyle='#fff6e4';rr(x,y,w,h,10);ctx.strokeStyle='#1a1a2e';ctx.lineWidth=2.5;ctx.stroke();
 lines.forEach((t,i)=>{ctx.font=f(i);ctx.fillStyle=i?'#3a3a4a':'#e30613';ctx.fillText(t,x+10,y+14+i*17)})}
function tag(t,x,y,c){ctx.font='800 13px "Fira Sans",sans-serif';const w=ctx.measureText(t).width+16;x=Math.max(4,Math.min(W-w-4,x-w/2));ctx.fillStyle='#1a1a2e';rr(x+2,y-12,w,24,8);ctx.fillStyle='#fff';rr(x,y-14,w,24,8);ctx.fillStyle=c;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,x+8,y-2)}
function tagPlain(t,x,y){ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.strokeText(t,x,y);ctx.fillStyle='#1a1a2e';ctx.fillText(t,x,y)}
const fx=[];function seasonFx(){const se=S.season;if(!se)return;if(se==='zima'||se==='leto'){fx.length=0;if(se==='leto'){ctx.fillStyle='rgba(255,190,60,.07)';ctx.fillRect(0,0,W,H)}else{ctx.fillStyle='rgba(170,205,255,.08)';ctx.fillRect(0,0,W,H)}return}
 const n=se==='jaro'?26:38,cols=se==='jaro'?['#ff9cc8','#ffd6ea','#fff0f6']:['#e0611b','#c8361d','#f2a51a','#a8541c'];while(fx.length<n)fx.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*6.28,v:.25+Math.random()*.45,c:cols[Math.random()*cols.length|0],s:3+Math.random()*3});
 const sp=S.speed||0,tm=performance.now()/1000;for(const f of fx){f.y+=f.v*(.4+sp*.3);f.x+=Math.sin(tm*.8+f.r)*.5+.15;f.r+=.02;if(f.y>H+10){f.y=-10;f.x=Math.random()*W}if(f.x>W+10)f.x=-10;
  ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.r);ctx.fillStyle=f.c;ctx.beginPath();ctx.ellipse(0,0,f.s,f.s*(se==='jaro'?.75:.45),0,0,6.283);ctx.fill();ctx.restore()}}
function drawCrowds(){if(!S)return;const tm=performance.now()/1000;for(const ev of actEvents()){const[wx,wy]=geo(...ev.p),[x,y]=w2s(wx,wy);if(x<-80||y<-80||x>W+80||y>H+80)continue;
 const R=Math.max(14,(ev.doy?190:120)*scale),N=ev.c||50,dr=Math.max(2.4,Math.min(5.5,R/14)),cols=['#1a1a2e','#e30613','#1f3c88','#ffd23f','#3ddc97','#ff5fa8','#fff'];
 for(let i=0;i<N;i++){const hh=Math.sin(i*91.7)*4375.85,hf=hh-Math.floor(hh),a=i*2.39996+hf*1.7,rr=R*Math.min(1,Math.sqrt((i+.5)/N)*(.75+hf*.5)),px=x+Math.cos(a)*rr+Math.sin(tm*2+i)*1.2,py=y+Math.sin(a)*rr*.75+Math.cos(tm*1.7+i*1.3)*1.2;ctx.fillStyle=cols[i%cols.length];ctx.beginPath();ctx.arc(px,py,dr,0,6.283);ctx.fill();if(dr>3.5){ctx.fillStyle='#f6cba5';ctx.beginPath();ctx.arc(px,py-dr*.9,dr*.55,0,6.283);ctx.fill()}}
 if(ev.flags){for(let k=0;k<5;k++){const a=k*1.26+.4,fx2=x+Math.cos(a)*R*.6,fy=y+Math.sin(a)*R*.45;ctx.strokeStyle='#1a1a2e';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(fx2,fy);ctx.lineTo(fx2,fy-18);ctx.stroke();const wv=Math.sin(tm*3+k)*1.5;
   ctx.fillStyle='#fff';ctx.fillRect(fx2,fy-18,13,4+wv*.2);ctx.fillStyle='#d7141a';ctx.fillRect(fx2,fy-14,13,4);ctx.strokeStyle='#1a1a2e';ctx.lineWidth=1;ctx.strokeRect(fx2,fy-18,13,8);ctx.fillStyle='#11457e';ctx.beginPath();ctx.moveTo(fx2,fy-18);ctx.lineTo(fx2+6.5,fy-14);ctx.lineTo(fx2,fy-10);ctx.fill()}
  for(let k=0;k<14;k++){const a=k*.45,cx2=x+Math.cos(a)*R*.25,cy2=y+R*.15+Math.sin(a)*R*.12,g=.5+.5*Math.sin(tm*6+k*2);ctx.fillStyle=`rgba(255,200,80,${.35+.4*g})`;ctx.beginPath();ctx.arc(cx2,cy2,3+g*1.5,0,6.283);ctx.fill()}}
 tag(ev.n,x,y-R*.8-14,ev.doy?'#d7141a':'#1f3c88')}}
const drops=[];function rain(snow){const n=snow?120:160;while(drops.length<n)drops.push([Math.random()*W,Math.random()*H]);ctx.strokeStyle=snow?'rgba(255,255,255,.9)':'rgba(80,140,220,.45)';ctx.lineWidth=snow?3:1.5;ctx.beginPath();
 for(const d of drops){if(S.run&&S.speed){d[1]+=snow?.6:4.5;d[0]+=snow?Math.sin(d[1]*.05)*.3:-1}if(d[1]>H){d[1]=-5;d[0]=Math.random()*W}if(d[0]<0)d[0]=W;ctx.moveTo(d[0],d[1]);ctx.lineTo(d[0]+(snow?.5:-2),d[1]+(snow?.5:9))}ctx.stroke()}

/* ---------- síť ---------- */
function riverCross(a,b){let n=0;for(const r of RIVERS){if(!/Svratka|Svitava/.test(r.n))continue;for(let k=1;k<r.p.length;k++)if(inter(a,b,r.p[k-1],r.p[k]))n++}return Math.min(n,2)}
function inter(a,b,c,d){const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));const A=[a.x,a.y],B=[b.x,b.y];return o(A,B,c)!==o(A,B,d)&&o(c,d,A)!==o(c,d,B)}
function segCost(a,b){const riv=riverCross(a,b),d=Math.hypot(a.x-b.x,a.y-b.y)/1000;return{cost:Math.round(d*10+riv*20),riv,d}}
function rebuild(){S.adj=S.st.map(()=>[]);S.lines.forEach(Ln=>{const n=Ln.stops.length,m=Ln.loop?n:n-1;for(let i=0;i<m;i++){const a=Ln.stops[i],b=Ln.stops[(i+1)%n];S.adj[a].push(b);S.adj[b].push(a)}});S.netVer++;
 S.comp=S.st.map(()=>-1);let c=0;S.st.forEach((_,i)=>{if(S.comp[i]>=0||!S.adj[i].length)return;const q=[i];S.comp[i]=c;while(q.length){const u=q.pop();for(const v of S.adj[u])if(S.comp[v]<0){S.comp[v]=c;q.push(v)}}c++});
 S.st.forEach(s=>{s.nl=S.lines.filter(Ln=>Ln.stops.includes(s.i)).length;s.wait=s.wait.filter(p=>{p.path=route(s.i,p.tgt);p.ver=S.netVer;return!!p.path})});renderChips();renderInfo()}
function route(from,tgt){if(from===tgt)return null;const prev=new Map([[from,-1]]),q=[from];while(q.length){const u=q.shift();if(u===tgt){const o=[];let v=u;while(v!==-1){o.unshift(v);v=prev.get(v)}return o}for(const v of S.adj[u])if(!prev.has(v)){prev.set(v,u);q.push(v)}}return null}
function nameFor(x,y,self){let best=null,bd=140;for(const s of STREETS){if(!s.n||/tunel|galerie|MÚK|x /i.test(s.n))continue;const d=streetDist(s,x,y);if(d<bd){bd=d;best=s}}
 const used=new Set(S.st.filter(o=>o!==self&&!o.dead).map(o=>o.name));const ca=ctvAt(x,y)==="Město Brno"?"Štatl":ctvAt(x,y);let name=best?best.n.replace(/^VMO\s*/,'').replace(/\s*\(.*\)/,''):ca;if(!name||used.has(name))name=ca;let k=2,base=name;while(used.has(name))name=`${base} ${['','','II','III','IV','V'][k++]||k}`;return name}
function addStation(x,y){
 if(!inCity(x,y)){toast('Tam už není Brno. Tam je Šlapanice.');return}
 if(S.st.some(s=>!s.dead&&Math.hypot(s.x-x,s.y-y)<MIN_GAP)){toast('Moc blízko jiné stanice.');return}
 if(S.money<15){toast('Nemáš love. Stanice stojí 15 mega.');return}
 S.money-=15;const name=nameFor(x,y,null);
 const s={i:S.st.length,x,y,name,wait:[],crowd:0};S.st.push(s);S.adj.push([]);S.comp.push(-1);catchment(s);toast(`Nová stanice: ${name}`);renderInfo();return s
}
function catchment(s){let r=0,j=0;const g=G.g,x0=Math.floor((s.x-R_CATCH-G.x0)/g),x1=Math.floor((s.x+R_CATCH-G.x0)/g),y0=Math.floor((s.y-R_CATCH-G.y0)/g),y1=Math.floor((s.y+R_CATCH-G.y0)/g);
 for(let gy=Math.max(0,y0);gy<=Math.min(G.ny-1,y1);gy++)for(let gx=Math.max(0,x0);gx<=Math.min(G.nx-1,x1);gx++){const i=gy*G.nx+gx,[x,y]=cellXY(i);if(Math.hypot(x-s.x,y-s.y)<=R_CATCH){r+=S.res[i];j+=S.job[i]}}s.res=r;s.job=j}
function nearestSt(x,y){let b=-1,bd=R_CATCH;for(const s of S.st){if(s.dead)continue;const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;b=s.i}}return b}
function tryAdd(k,from,to){
 const Ln=S.lines[k],n=Ln.stops.length;if(Ln.loop)return false;
 const closing=n>=3&&((from===Ln.stops[n-1]&&to===Ln.stops[0])||(from===Ln.stops[0]&&to===Ln.stops[n-1]));
 if(Ln.stops.includes(to)&&!closing)return false;
 const c=segCost(S.st[from],S.st[to]);if(c.cost>S.money){toast('Nemáš love. Magistrát nedá.');return false}
 S.money-=c.cost;Ln.spent+=c.cost;
 if(!n){Ln.stops=[from,to];S.trains.push({line:Ln,i:0,dir:1,prog:0,pax:[],dwell:0});toast(`Linka ${Ln.l} jede! Metro pod Brnem.`)}
 else if(closing){Ln.loop=true;toast(`Linka ${Ln.l} je okružní.`)}
 else if(from===Ln.stops[n-1])Ln.stops.push(to);
 else{Ln.stops.unshift(to);S.trains.forEach(t=>{if(t.line===Ln)t.i++})}
 rebuild();return true}
function segsOf(Ln){const n=Ln.stops.length,m=Ln.loop?n:n-1,o=[];for(let j=0;j<m;j++)o.push([j,Ln.stops[j],Ln.stops[(j+1)%n]]);return o}
function hitSeg(p){let best=null,bd=12;S.lines.forEach((Ln,k)=>{if(Ln.stops.length<2)return;segsOf(Ln).forEach(([j,a,b])=>{const A=w2s(S.st[a].x,S.st[a].y),B=w2s(S.st[b].x,S.st[b].y),d=segDist(p[0],p[1],A,B);if(d<bd){bd=d;best={k,j}}})});return best}
function nearestSeg(Ln,s){let best=-1,bd=1e9;segsOf(Ln).forEach(([j,a,b])=>{const d=segDist(s.x,s.y,[S.st[a].x,S.st[a].y],[S.st[b].x,S.st[b].y]);if(d<bd){bd=d;best=j}});return best}
function insertInto(k,j,i){const Ln=S.lines[k];if(Ln.stops.includes(i))return false;const n=Ln.stops.length,a=S.st[Ln.stops[j]],b=S.st[Ln.stops[(j+1)%n]],s0=S.st[i];
 const cost=Math.max(0,segCost(a,s0).cost+segCost(s0,b).cost-segCost(a,b).cost);if(cost>S.money){toast(`Vložení stojí ${cost} mega. Nemáš love.`);return false}
 S.money-=cost;Ln.spent+=cost;Ln.stops.splice(j+1,0,i);S.trains.forEach(t=>{if(t.line===Ln&&t.i>j)t.i++});rebuild();toast(`${s0.name} vložena do linky ${Ln.l}${cost?` (+${cost} mega tunelu)`:''}.`);return true}

/* EDIT: přepojit / vyřadit / zpět */
function fixTrains(Ln,idx){const n=Ln.stops.length;S.trains.forEach(t=>{if(t.line!==Ln)return;if(idx!=null&&t.i>idx)t.i--;t.i=Math.max(0,Math.min(n-1,t.i));t.prog=0;if(!Ln.loop){if(t.i>=n-1)t.dir=-1;else if(t.i===0)t.dir=1}})}
function nbrs(Ln,idx){const n=Ln.stops.length,o=[];if(idx>0)o.push(Ln.stops[idx-1]);else if(Ln.loop)o.push(Ln.stops[n-1]);if(idx<n-1)o.push(Ln.stops[idx+1]);else if(Ln.loop)o.push(Ln.stops[0]);return o}
function unlink(k,i){const Ln=S.lines[k],idx=Ln.stops.indexOf(i),n=Ln.stops.length;if(idx<0)return false;
 if(n<=2){delLine(k);return true}if(!Ln.loop&&(idx===0||idx===n-1)){shorten(k,i);return true}
 const nb=nbrs(Ln,idx),A=S.st[nb[0]],B=S.st[nb[1]],old=segCost(A,S.st[i]).cost+segCost(S.st[i],B).cost,nw=segCost(A,B).cost,diff=nw-old;
 if(diff>S.money){toast(`Spojit sousedy stojí ${diff} mega. Nemáš love.`);return false}
 const ref=diff<0?Math.round(-diff*.4):0;S.money+=ref-Math.max(0,diff);Ln.spent=Math.max(0,Ln.spent+diff);Ln.stops.splice(idx,1);if(Ln.loop&&Ln.stops.length<3)Ln.loop=false;fixTrains(Ln,idx);rebuild();
 toast(`${S.st[i].name} vyřazena z linky ${Ln.l}${ref?`, vráceno ${ref} mega`:''}. Stanice zůstala.`,'unlink');return true}
function rewire(k,i,j){const Ln=S.lines[k],idx=Ln.stops.indexOf(i);if(idx<0||i===j)return false;
 if(Ln.stops.includes(j)){toast(`${S.st[j].name} už na lince ${Ln.l} je.`);return false}
 const nb=nbrs(Ln,idx),old=nb.reduce((a,o)=>a+segCost(S.st[o],S.st[i]).cost,0),nw=nb.reduce((a,o)=>a+segCost(S.st[o],S.st[j]).cost,0),diff=nw-old;
 if(diff>S.money){toast(`Přepojení stojí ${diff} mega. Nemáš love.`);return false}
 const ref=diff<0?Math.round(-diff*.4):0;S.money+=ref-Math.max(0,diff);Ln.spent=Math.max(0,Ln.spent+diff);Ln.stops[idx]=j;fixTrains(Ln,null);rebuild();
 toast(`Linka ${Ln.l} teď jede přes ${S.st[j].name} místo ${S.st[i].name}${diff>0?` (+${diff} mega tunelu)`:ref?`, vráceno ${ref} mega`:''}.`,'reroute');return true}
let UNDO=[],txn=null,txD=0;
const sig=()=>S.lines.map(l=>l.stops.join(',')+(l.loop?'o':'')).join('|')+'#'+S.st.map(s=>s.dead?'x':(s.x|0)+','+(s.y|0)).join(';');
function txBegin(){if(txD++===0)txn={sig:sig(),money:S.money,stLen:S.st.length,st:S.st.map(s=>({x:s.x,y:s.y,name:s.name,dead:!!s.dead,custom:s.custom})),lines:S.lines.map(l=>({stops:[...l.stops],loop:!!l.loop,spent:l.spent}))}}
function txEnd(){if(--txD>0)return;txD=0;const t=txn;txn=null;if(!t||!S||t.sig===sig())return;t.after=S.money;UNDO.push(t);if(UNDO.length>30)UNDO.shift();renderUndo()}
const U=fn=>function(...a){txBegin();try{return fn.apply(this,a)}finally{txEnd()}};
function renderUndo(){const b=$('#tUndo');if(b){b.disabled=!UNDO.length;b.title=UNDO.length?`Vrátit poslední změnu (${UNDO.length}) · Ctrl+Z`:'Zatím není co vrátit'}}
function undo(){const t=UNDO.pop();renderUndo();if(!t||!S){toast('Není co vrátit.');return}
 S.money+=t.money-t.after;
 S.st.forEach((s,i)=>{if(i>=t.stLen){s.dead=true;s.wait=[];s.crowd=0;return}const o=t.st[i],mv=s.x!==o.x||s.y!==o.y;Object.assign(s,o);if(s.dead){s.wait=[];s.crowd=0}if(mv)catchment(s)});
 S.lines.forEach((Ln,k)=>{Object.assign(Ln,{stops:[...t.lines[k].stops],loop:t.lines[k].loop,spent:t.lines[k].spent})});
 S.trains=S.trains.filter(tr=>{if(tr.line.stops.length>=2)return true;if(tr.extra)S.stock++;return false});
 S.lines.forEach(Ln=>{if(Ln.stops.length<2)return;if(!S.trains.some(tr=>tr.line===Ln))S.trains.push({line:Ln,i:0,dir:1,prog:0,pax:[],dwell:0});fixTrains(Ln,null)});
 S.trains.forEach(tr=>{tr.pax=tr.pax.filter(p=>!S.st[p.tgt].dead)});
 S.selSt=-1;S.moving=-1;S.rewire=null;rebuild();toast(`Vráceno zpět.${UNDO.length?` Ještě ${UNDO.length}× můžeš.`:''}`,'undo')}
/* BÉĎA: hází hlášky v bublině */
let bedaT=0,bedaNext=12000,bedaI=0;
function beda(t,ms=9000,who='beda',force=false,mood=''){if(!force&&typeof RX!=='undefined'&&performance.now()<(RX.lock||0))return;const b=$('#beda'),p=who!=='beda'&&typeof PEOPLE!=='undefined'&&PEOPLE[who];$('#beda .bav').innerHTML=p?(p.img?pic(p.img,p.n):`<span class="wav" style="background:${p.c}">${ic(p.i)}</span>`):pic(mood?'beda-'+mood:'beda');$('#beda .bname').textContent=p?`${p.n} hlásí`:'Béďa hlásí';$('#btxt').innerHTML=t;b.hidden=false;b.classList.remove('out');void b.offsetWidth;b.classList.add('in');clearTimeout(b._t);b._t=setTimeout(bedaHide,ms)}
function bedaHide(){const b=$('#beda');b.classList.remove('in');b.classList.add('out');setTimeout(()=>{if(b.classList.contains('out'))b.hidden=true},350)}
function bedaTick(){if(!S||!S.run||!S.speed||modalOpen()||!$('#coach').hidden||!$('#beda').hidden)return;const now=performance.now();if(now<bedaNext)return;bedaNext=now+26000+Math.random()*12000;
 const over=S.lines.map((Ln,k)=>[Ln,k]).filter(([Ln])=>Ln.stops.length>1).map(([Ln])=>{const tr=S.trains.filter(t=>t.line===Ln),pax=tr.reduce((a,t)=>a+t.pax.length,0);return[Ln,tr.length?pax/(tr.length*S.cap):0]}).find(x=>x[1]>.85);
 const r=bedaI++%3;if(over&&r===1){beda(`Linka <b>${over[0].l}</b> je nacpaná jak šalina na Mendláku. Přidej vlak, ne?`);return}
 beda(esc(r===2&&S.snews?S.snews:NEWS[Math.random()*NEWS.length|0]))}
function cancelModes(){S.moving=-1;S.rewire=null}
function ask(title,html,ok,okd,fn,i='trash'){dlg(title,html,[{t:'Nech to být',d:'Nic se nezmění',i:'shield',k:'safe',f:()=>{}},{t:ok,d:okd,i,k:'danger',f:()=>{fn();renderInfo();renderChips()}}])}
function askDemolish(i){const s=S.st[i];if(!s||s.dead)return;const ls=S.lines.filter(Ln=>Ln.stops.includes(i)).map(Ln=>Ln.l);
 ask('Zbourat stanici?',`<h2>Opravdu chceš zbourat stanici ${esc(s.name)}?</h2><p>${ls.length?`Leží na lince ${ls.join(', ')}. Linka se spojí rovnou mezi sousedními stanicemi.`:'Zatím na žádné lince neleží.'}${s.wait.length?` Na nástupišti čeká ${s.wait.length} lidí, ti pojedou autem.`:''}</p><p>Vrátí se ti jen 5 mega, postavit ji znovu stojí 15.</p>`,'Zbourat stanici','+5 mega',()=>{demolish(i);S.selSt=-1})}
function askSeg(k,j){const Ln=S.lines[k],n=Ln.stops.length,a=Ln.stops[j],b=Ln.stops[(j+1)%n],A=S.st[a].name,B=S.st[b].name,L=`linky ${Ln.l}`;
 if(n<=2){askDelLine(k);return}const btn=[{t:'Nech to být',d:'Nic se nezmění',i:'shield',k:'safe',f:()=>{}}],done=()=>{renderInfo();renderChips()};
 if(Ln.loop){btn.push({t:'Rozpojit okruh tady',d:`Konečné budou ${B} a ${A}`,i:'cut',k:'danger',f:()=>{txBegin();try{Ln.stops=Ln.stops.slice(j+1).concat(Ln.stops.slice(0,j+1));Ln.loop=false;fixTrains(Ln,null);rebuild();toast(`Okruh ${Ln.l} rozpojen mezi ${A} a ${B}.`,'cut')}finally{txEnd()}done()}})}
 else{const end0=j===0,end1=j===n-2;
  if(!end0){const p0=S.st[Ln.stops[j-1]].name;btn.push({t:`Vynechat ${A}`,d:`Linka pojede rovnou ${p0} → ${B}`,i:'unlink',k:'danger',f:()=>{unlink(k,a);done()}})}
  if(!end1){const n1=S.st[Ln.stops[j+2]].name;btn.push({t:`Vynechat ${B}`,d:`Linka pojede rovnou ${A} → ${n1}`,i:'unlink',k:'danger',f:()=>{unlink(k,b);done()}})}
  if(end0||end1){const t=end0?a:b;btn.push({t:`Zkrátit o ${S.st[t].name}`,d:'Linka tam skončí, vrátí se 40 % ceny tunelu',i:'cut',k:'danger',f:()=>{shorten(k,t);done()}})}
  else{const left=j+1,right=n-j-1,cutRight=right<=left,keep=cutRight?A:B;
   btn.push({t:'Rozpojit tady',d:`Konečná bude ${keep}, kratší kus (${cutRight?right:left} st.) se zruší`,i:'cut',k:'danger',f:()=>{txBegin();try{for(let q=0;q<(cutRight?right:left);q++){const st=cutRight?Ln.stops[Ln.stops.length-1]:Ln.stops[0];shorten(k,st)}}finally{txEnd()}done()}})}}
 dlg('Upravit úsek',`<h2>Úsek ${esc(A)} – ${esc(B)} ${L}</h2><p>Co s ním? Stanice zůstanou stát, jen jimi linka přestane jezdit. Když se spleteš, <b>Ctrl+Z</b> to vrátí.</p>`,btn)}
function askDelLine(k){const Ln=S.lines[k];if(!Ln.stops.length)return;const n=S.trains.filter(t=>t.line===Ln).length;
 ask('Zrušit linku?',`<h2>Opravdu chceš zrušit linku ${Ln.l}?</h2><p>Zmizí ${Ln.stops.length-1} ${(u=>u===1?'úsek':u<5?'úseky':'úseků')(Ln.stops.length-1)} tunelu, stanice zůstanou. Vlaky (${n}) odjedou do depa${n>1?', koupené ti zůstanou':''}.</p><p>Vrátí se ti jen ${Math.round(Ln.spent*.4)} mega ze ${Math.round(Ln.spent)} investovaných.</p>`,'Zrušit linku',`+${Math.round(Ln.spent*.4)} mega`,()=>delLine(k))}
function askShorten(k,i){const Ln=S.lines[k];ask('Zkrátit linku?',`<h2>Zkrátit linku ${Ln.l} o stanici ${esc(S.st[i].name)}?</h2><p>Poslední úsek tunelu zmizí a vrátí se ti 40 % jeho ceny. Stanice zůstane stát.</p>`,'Zkrátit linku','',()=>shorten(k,i))}
function bullInfo(i){const s=STREETS[i],near=S.st.some(t=>!t.dead&&S.adj[t.i]&&S.adj[t.i].length&&streetDist(s,t.x,t.y)<700),gain=[0,40,25,15][s.c],ang=near?[0,20,12,7][s.c]:[0,30,18,10][s.c]+15;return{s,near,gain,ang,ok:S.anger+ang<=100}}
function askBulldoze(i){const st=STREETS[i];if(st.c===0){bulldoze(i);return}const b=bullInfo(i);if(!b.ok){bulldoze(i);return}
 ask('Zbourat silnici?',`<h2>Opravdu chceš zbourat ${esc(st.n)}?</h2><p>Místo silnice vznikne bulvár se stromy a domy, dostaneš +${b.gain} mega za pozemky. Zpátky to nepůjde.</p><p>Hněv řidičů: <b>${Math.round(S.anger)} % → ${Math.round(S.anger+b.ang)} %</b>${b.near?' (u metra se zlobí míň)':'. Se stanicí metra poblíž by se zlobili míň.'}</p>`,'Zbourat silnici',`+${b.gain} mega`,()=>bulldoze(i))}
function demolish(i){const s=S.st[i];if(s.dead)return;let joined=false;
 S.lines.forEach(Ln=>{const idx=Ln.stops.indexOf(i);if(idx<0)return;if(idx>0&&idx<Ln.stops.length-1)joined=true;Ln.stops.splice(idx,1);if(Ln.loop&&Ln.stops.length<3)Ln.loop=false;
  if(Ln.stops.length<2){S.trains=S.trains.filter(t=>{if(t.line!==Ln)return true;if(t.extra)S.stock++;return false});Ln.stops=[];Ln.loop=false;Ln.spent=0;return}
  const n=Ln.stops.length;S.trains.forEach(t=>{if(t.line!==Ln)return;if(t.i>idx||(t.i===idx&&idx>=n))t.i--;t.i=Math.max(0,Math.min(n-1,t.i));t.prog=0;if(!Ln.loop){if(t.i===n-1)t.dir=-1;else if(t.i===0)t.dir=1}})});
 S.trains.forEach(t=>{t.pax=t.pax.filter(p=>p.tgt!==i)});s.dead=true;s.wait=[];s.crowd=0;S.money+=5;if(S.selSt===i)S.selSt=-1;if(S.moving===i)S.moving=-1;rebuild();
 toast(`${s.name} zbourána, vráceno 5 mega.${joined?' Linka teď jede rovnou mezi sousedy.':''}`)}
function moveStation(i,x,y){const s=S.st[i];if(!inCity(x,y)){toast('Tam už není Brno.');return}
 if(S.st.some(o=>o!==s&&!o.dead&&Math.hypot(o.x-x,o.y-y)<MIN_GAP)){toast('Moc blízko jiné stanice.');return}
 let before=0,after=0;new Set(S.adj[i]).forEach(j=>{const o=S.st[j];before+=segCost(s,o).cost;after+=segCost({x,y},o).cost});
 const price=10+Math.max(0,after-before);if(S.money<price){toast(`Přesun stojí ${price} mega. Nemáš love.`);return}
 S.money-=price;s.x=x;s.y=y;if(!s.custom)s.name=nameFor(x,y,s);catchment(s);S.moving=-1;rebuild();toast(`Přesunuto za ${price} mega: ${s.name}`)}
function shorten(k,i){const Ln=S.lines[k],n=Ln.stops.length;if(n<=2){delLine(k);S.selSt=i;renderInfo();return}const front=Ln.stops[0]===i,other=front?Ln.stops[1]:Ln.stops[n-2],ref=Math.round(segCost(S.st[i],S.st[other]).cost*.4);
 if(front){Ln.stops.shift();S.trains.forEach(t=>{if(t.line===Ln){t.i=Math.max(0,t.i-1);t.prog=0;if(t.i===0)t.dir=1}})}else{Ln.stops.pop();S.trains.forEach(t=>{if(t.line===Ln){t.i=Math.min(n-2,t.i);t.prog=0;if(t.i===n-2)t.dir=-1}})}
 Ln.spent=Math.max(0,Ln.spent-ref/.4);S.money+=ref;rebuild();toast(`Linka ${Ln.l} zkrácena, vráceno ${ref} mega.`)}
function delLine(k){const Ln=S.lines[k],ref=Math.round(Ln.spent*.4);S.trains=S.trains.filter(t=>{if(t.line!==Ln)return true;if(t.extra)S.stock++;return false});Ln.stops=[];Ln.loop=false;Ln.spent=0;S.money+=ref;rebuild();toast(`Linka zrušena, vráceno ${ref} mega.`)}
function bulldoze(i){const s=STREETS[i];if(s.c===0){toast('Dálnici nezbouráš. To by Praha nedovolila.');return}
 const{near,gain,ang,ok}=bullInfo(i);if(!ok){toast(`Řidiči mají ${Math.round(S.anger)} % hněvu, tohle by byla petice. Magistrát bourání teď nepovolí. Počkej, až vychladnou, s metrem to jde rychleji.`,'car');return}S.removed.add(i);S.money+=gain;S.anger=Math.min(100,S.anger+ang);S.roadPen=Math.min(.35,S.roadPen+[0,.05,.03,.015][s.c]);
 for(let gi=0;gi<S.grow.length;gi++){const[x,y]=cellXY(gi);if(Math.abs(x-(s.bb[0]+s.bb[2])/2)>(s.bb[2]-s.bb[0])/2+400||Math.abs(y-(s.bb[1]+s.bb[3])/2)>(s.bb[3]-s.bb[1])/2+400)continue;if(streetDist(s,x,y)<380)S.grow[gi]=1}
 mapDirty=true;toast(near?`${s.n}: místo silnice bulvár a domy. +${gain} mega, lidi mají metro za rohem.`:`${s.n}: bulvár bez metra? Řidiči: „A čím mám jako jezdit?“ Hněv +${ang}. Dej sem stanici.`);
 renderInfo()}

/* ---------- kalendář ---------- */
function calNow(){const f=Math.min(4.99999,S.cal*5),yi=Math.floor(f),doy=S.hold>0&&S.hol?S.hol.doy:(f-yi)*365;let m=11;while(MD[m]>doy)m--;return{y:YEARS[S.round]+yi,yi,m,dm:Math.floor(doy-MD[m])+1,doy,s:SEAS(m)}}
const curYear=()=>S?YEARS[S.round]+Math.min(4,Math.floor(S.cal*5)):1995;
function wxFor(k,m){let z=(k*9301+49297)%2147483647||7;const r=()=>(z=(z*16807)%2147483647)/2147483647;r();r();const se=SEAS(m),v=r();
 const kk=se==='zima'?(v<.25?'jasno':v<.55?'oblacno':v<.82?'snih':'dest'):se==='jaro'?(v<.35?'jasno':v<.65?'oblacno':v<.93?'dest':'bourka'):se==='leto'?(v<.55?'jasno':v<.75?'oblacno':v<.88?'dest':'bourka'):(v<.22?'jasno':v<.58?'oblacno':v<.95?'dest':'snih');
 let t=TMON[m]+(r()-.5)*8;if(kk==='snih')t=Math.min(t,.5);return{k:kk,t}}
const curW=()=>S.wx||{k:'oblacno',t:10};
function actEvents(){const c=calNow(),o=EVENTS.filter(e=>e.m.includes(c.m)&&(!e.from||curYear()>=e.from));if(S.hold>0&&S.hol)o.unshift(S.hol);return o}
function calTick(dmin){const b=calNow();
 if(S.hold>0){S.hold-=dmin;if(S.hold<=0){S.hold=0;S.hol=null;toast('Svátek skončil, kalendář jede dál.','cal')}}else S.cal=Math.min(.99999,S.cal+dmin/CALLEN);
 const c=calNow(),wk=Math.floor(S.cal*5*24)+S.round*977;if(wk!==S.wxk){S.wxk=wk;S.wx=wxFor(wk,c.m)}
 if(c.s!==S.season){const first=!S.season;S.season=c.s;S.snews=SNEWS[c.s][Math.random()*SNEWS[c.s].length|0];mapDirty=true;if(!first&&$('#coach').hidden)beda(`<b>${SN[c.s][0].toUpperCase()+SN[c.s].slice(1)}!</b> ${esc(S.snews)}`,7000)}
 if(c.yi!==b.yi){const nl=LM.filter(l=>l.from===c.y);toast(`Šťastný nový rok ${c.y}!${nl.length?' Nově v Brně: '+nl.map(l=>l.n).join(', ')+'.':''}`,'cal')}
 if(!S.hold&&c.yi===b.yi&&S.holY!==c.yi)for(const H of HOLIDAYS)if(b.doy<H.doy&&c.doy>=H.doy){S.hold=HOLD;S.hol=H;S.holY=c.yi;toast(`${H.n}! Kalendář se na chvíli zastavil.`,'flag');beda(`<b>${esc(H.n)}.</b> ${esc(H.t)}`,8000);break}}
/* ---------- simulace ---------- */
function purpose(h,wk,w){const r=Math.random();let p;
 if(h<9)p=r<.66?'hokna':r<.9?'skola':'statl';else if(h<15)p=r<.35?'statl':r<.55?'hokna':r<.7?'prygl':r<.85?'domu':'skola';else if(h<19)p=r<.6?'domu':r<.82?'statl':'prygl';else p=r<.6?'domu':'statl';
 if(wk&&(p==='hokna'||p==='skola')&&Math.random()<.85)p=Math.random()<.5?'statl':'prygl';
 if(h>=17&&h<23&&Math.random()<(DN[day()]==='Pá'?.3:.18))p='pivo';
 const c=calNow(),se=c.s;
 if(se==='leto'&&(c.m===6||c.m===7)&&p==='skola'&&Math.random()<.9)p='prygl';if(se==='leto'&&Math.random()<.12)p='prygl';if(se==='jaro'&&wk&&Math.random()<.15)p='prygl';
 if(se==='zima'&&p==='prygl'&&Math.random()<.6)p='statl';if(c.m===8&&p==='statl'&&Math.random()<.25)p='skola';
 if(p==='prygl'&&(w.k==='bourka'||((w.k==='dest'||w.k==='snih')&&Math.random()<.8)))p='statl';return p}
function gravity(cum,idx,ox,oy,dk){let best=null,bw=-1;for(let k=0;k<4;k++){const i=sample(cum,idx),[x,y]=cellXY(i),wv=Math.exp(-Math.hypot(x-ox,y-oy)/dk)*Math.random();if(wv>bw){bw=wv;best=i}}return best}
function trip(h,wk,w,ev){
 let cat=purpose(h,wk,w),o,d;
 if(ev){cat='akce';o=jit(sample(cumRes,idxR));d=geo(...ev.p)}
 else if(cat==='domu'){const i=sample(cumJob,idxJ);o=jit(i);d=jit(gravity(cumRes,idxR,...o,6000))}
 else{o=jit(sample(cumRes,idxR));if(cat==='hokna'||cat==='statl')d=jit(gravity(cumJob,idxJ,...o,cat==='statl'?4500:7000));else{const L2=POI[cat];let p=L2[Math.random()*L2.length|0];if(p.from&&!lmOn(p))p=L2[0];d=p.x!=null?[p.x,p.y]:geo(p[1],p[2]);d[0]+=(Math.random()-.5)*300;d[1]+=(Math.random()-.5)*300}}
 const dist=Math.hypot(o[0]-d[0],o[1]-d[1]);if(dist<1300)return;
 const A=nearestSt(...o),B=nearestSt(...d);let metro=false;
 if(A>=0&&B>=0&&A!==B&&S.comp[A]>=0&&S.comp[A]===S.comp[B]){const pm=Math.min(.95,.55+S.roadPen+(w.k==='dest'||w.k==='snih'?.1:0));if(Math.random()<pm){metro=true;S.st[A].wait.push({cat,tgt:B,ver:-1,path:null})}}
 const co=ctvIdx(...o),cd=ctvIdx(...d);if(co>=0&&cd>=0&&co!==cd){const k=co*CTV.length+cd;S.flow[k]++;if(metro)S.flowM[k]++}
 if(metro){S.trips.m++;S.tripsAll.m++;S.rm++}else{S.trips.c++;S.tripsAll.c++;S.rc++}}
function step(dt){
 const sm=dt*72/TS;S.min+=sm;calTick(sm);const h=hour(),d=day(),wk=d>=5,w=curW(),sf={zima:1,jaro:1,leto:.85,podzim:1.05}[S.season]||1;
 const tod=h<5?.05:h<6?.3:h<9?1.5:h<15?.75:h<19?1.35:h<22?.55:.15;const wf={jasno:1,oblacno:1,dest:1.1,snih:1.15,bourka:1.2}[w.k];
 let n=70*S.boom*tod*wf*sf*dt;while(n>0){if(Math.random()<n)trip(h,wk,w,null);n--}
 for(const ev of actEvents()){const rate=(ev.doy?5:1.1)*dt*S.boom*(h<7||h>23?.2:1);if(Math.random()<rate)trip(h,wk,w,ev)}
 const fd=Math.exp(-dt/25);S.rm*=fd;S.rc*=fd;const ff=Math.exp(-dt/90);for(let k=0;k<S.flow.length;k++){if(S.flow[k]){S.flow[k]*=ff;S.flowM[k]*=ff}}
 const ws=w.k==='snih'?.75:1;
 for(const tr of S.trains){const Ln=tr.line,n2=Ln.stops.length;if(n2<2)continue;if(tr.dwell>0){tr.dwell-=dt;continue}
  const a=S.st[Ln.stops[tr.i]],b=S.st[Ln.stops[nextIdx(Ln,tr.i,tr.dir)]];tr.prog+=S.spd*ws*dt/(Math.hypot(b.x-a.x,b.y-a.y)||1);
  if(tr.prog>=1){tr.prog=0;tr.i=nextIdx(Ln,tr.i,tr.dir);if(!Ln.loop){if(tr.i===n2-1)tr.dir=-1;else if(tr.i===0)tr.dir=1}arrive(tr)}}
 for(const s of S.st){if(s.dead)continue;s.crowd=s.wait.length>lim(s)?s.crowd+dt/30:Math.max(0,s.crowd-dt/20);if(s.crowd>=1)giveUp(s)}
 satTick(dt);if(S.min>=7*1440)endRound()}
function arrive(tr){
 const Ln=tr.line,si=Ln.stops[tr.i],s=S.st[si],nx=Ln.stops[nextIdx(Ln,tr.i,tr.dir)];let mv=0;
 tr.pax=tr.pax.filter(p=>{if(p.tgt===si){S.del++;S.rdel++;if(p.cat==='hokna'||p.cat==='statl'||p.cat==='skola'){S.park++;S.rpark++}const fr=fare();S.money+=fr;S.rinc+=fr;mv++;return false}if(p.ver!==S.netVer){p.path=route(si,p.tgt);p.ver=S.netVer;if(!p.path){mv++;return false}}else p.path.shift();if(p.path[1]!==nx){s.wait.push(p);mv++;return false}return true});
 for(let k=0;k<s.wait.length&&tr.pax.length<S.cap;){const p=s.wait[k];if(p.ver!==S.netVer){p.path=route(si,p.tgt);p.ver=S.netVer}
  if(!p.path){s.wait.splice(k,1);continue}if(p.path[1]===nx){s.wait.splice(k,1);tr.pax.push(p);mv++}else k++}
 tr.dwell=.25+mv*(s.nl>1?.035:.06)}
function fare(){return(.8+S.sat/100)/TS}
function subsidy(){return Math.round(40+S.sat*.8)}
function satTick(dt){const sh=S.rm+S.rc>5?S.rm/(S.rm+S.rc):0,over=S.st.filter(t=>!t.dead&&t.wait.length>lim(t)).length,con=S.st.some(t=>!t.dead&&S.adj[t.i]&&S.adj[t.i].length);
 S.anger=Math.max(0,S.anger-dt*(.25+sh)); // řidiči časem vychladnou, rychleji když mají metro
 const tg=con?Math.max(0,Math.min(100,30+sh*220+S.covC*.35-over*12-S.anger*.12)):35;S.sat+=(tg-S.sat)*Math.min(1,dt/12);S.acc.t+=dt;S.acc.sat+=S.sat*dt;S.acc.anger+=S.anger*dt}
function lim(s){return S.limit+10*Math.max(0,(s.nl||1)-1)}
function split(t){const a=t.m+t.c;return a?Math.round(t.m/a*100):0}
function coverage(){let tot=0,cov=0;const con=S.st.filter(s=>S.adj[s.i].length);for(let i=0;i<S.res.length;i++){if(!S.res[i])continue;tot+=S.res[i];const[x,y]=cellXY(i);if(con.some(s=>Math.hypot(s.x-x,s.y-y)<=R_CATCH))cov+=S.res[i]}return tot?Math.round(cov/tot*100):0}

/* ---------- kola ---------- */
function dlg(title,html,btns){$('#modal .dlg').classList.remove('wide');$('#dtitle').textContent=title;$('#dbody').innerHTML=html+`<div class="acts">${btns.map((b,i)=>`<button class="btn act${b.k?' '+b.k:''}" data-i="${i}">${b.i?`<span class="ib">${ic(b.i)}</span>`:''}<span class="tx">${esc(b.t)}${b.d?`<small>${esc(b.d)}</small>`:''}</span></button>`).join('')}</div>`;
 $('#modal').classList.add('show');$('#dbody').querySelectorAll('.acts .btn').forEach(el=>el.onclick=()=>{$('#modal').classList.remove('show');btns[+el.dataset.i].f()});$('#dbody .acts .btn').focus()}
/* ---------- PŘÍBĚH: kapitoly, mise, dilemata, noviny ---------- */
const PEOPLE={beda:{n:'Béďa',c:'#8fd3ff',i:'smile',img:'beda'},lojza:{n:'Lojza ve Felicii',c:'#8fd3ff',i:'car',img:'lojza'},marcela:{n:'paní Marcela z Líšně',c:'#ffd6ea',i:'people',img:'marcela'},
 primator:{n:'primátor Kňourek',c:'#ffd84d',i:'flag',img:'primator'},ministr:{n:'ministr Vltavský z Prahy',c:'#cfd8e3',i:'coin',img:'ministr'},sef:{n:'majitel nákupáku',c:'#ffe08a',i:'coin',img:'sef'},ajtak:{n:'ajťáci z CEITECu',c:'#b8f2e6',i:'bolt',img:'ajtaci'}};
const sfx={money:v=>{S.money=Math.max(0,S.money+v)},sat:v=>{S.sat=Math.max(0,Math.min(100,S.sat+v))},anger:v=>{S.anger=Math.max(0,Math.min(100,S.anger+v))},sub:v=>{S.subBonus=(S.subBonus||0)+v}};
const siteBy=n=>S.sites.find(x=>x.n===n),siteBoost=(n,f)=>{const st=siteBy(n);if(st){st.res*=f;st.job*=f}};
const linesAt=i=>usedLines().filter(L=>L.stops.includes(i)).length;
const nearSite=(n,cond)=>{const st=siteBy(n);return!!st&&S.st.some(t=>!t.dead&&S.adj[t.i]&&S.adj[t.i].length&&Math.hypot(t.x-st.x,t.y-st.y)<=R_CATCH&&(!cond||cond(t)))};
const siteGoal=n=>({t:`Metro u: ${n}`,ok:()=>nearSite(n)});
const CH=[
 {t:'Krtek pod Štatlem',intro:'Rok 1995. Praha říká, že Brno metro nikdy mít nebude. Tak jim ukaž, že jo. Postav první pořádnou linku a dostaň metro do Bohunic, kde roste nový Univerzitní kampus.',
  goals:[{t:'Linka aspoň se 4 stanicemi',ok:()=>usedLines().some(L=>L.stops.length>=4)},siteGoal('Univerzitní kampus')],
  dil:{who:'ministr',q:'„Dáme vám 100 mega, když se linka A bude jmenovat Pražská.“',a:[{t:'Beru, peníze jsou peníze',d:'+100 mega, spokojenost Brňáků −10',i:'coin',f:()=>{sfx.money(100);sfx.sat(-10);S.flags.praha=1;beda('Pražská linka v Brně. Týden s tebou nemluvím.',8000)}},{t:'Nikdy!',d:'Spokojenost Brňáků +10',i:'shield',f:()=>{sfx.sat(10);beda('Takovýho metraře jsem chtěl!',7000)}}]},
  news:['Brňáci poprvé pod zemí. Studenti stihnou přednášku i po pivu.','Metro jezdí prázdné. Jediný pasažér je krtek.']},
 {t:'Nákupák z ruiny',intro:'Ze staré strojírny u nádraží roste Galerie Vaňkovka. Tisíce lidí tam budou chtít nakupovat a pracovat. Dostaň tam metro, než otevřou.',
  goals:[siteGoal('Galerie Vaňkovka')],
  dil:{who:'sef',q:'„Zaplatím vám stanici, když se bude jmenovat Vaňkovka Shopping Experience Station.“',a:[{t:'Beru',d:'+40 mega, stanice u Vaňkovky dostane to jméno',i:'coin',f:()=>{sfx.money(40);S.flags.vank=1;beda('Vaňkovka Shopping Experience Station. To bude znít v hlášení…',8000)}},{t:'Ani omylem',d:'Spokojenost Brňáků +5',i:'shield',f:()=>sfx.sat(5)}]},
  news:['Z vlaku rovnou do obchodu. Lidi utrácí, parkoviště zeje prázdnotou.','U Vaňkovky stojí kolona až na Zvonařku.']},
 {t:'Mrakodrap u Svratky',intro:'U Svratky roste AZ Tower, nejvyšší budova v zemi, a kolem ní kanceláře Spielberku. Napoj je a ať metrem jezdí aspoň pětina cest.',
  goals:[siteGoal('Spielberk a AZ Tower'),{t:'Metrem jezdí aspoň 20 % cest',ok:()=>split(S.trips)>=20}],
  dil:{who:'primator',q:'„Mám takovou malou prosbu. Chatu v Bystrci. Kdyby tam náhodou vedla linka…“',a:[{t:'Pro vás cokoliv',d:'+60 mega, hněv řidičů +10',i:'coin',f:()=>{sfx.money(60);sfx.anger(10);S.flags.chata=1;beda('Stanice u primátorovy chaty. Srnky budou mít radost.',7000)}},{t:'To teda ne',d:'Dotace na konci pětiletky −30 mega',i:'shield',f:()=>{sfx.sub(-30);beda('Primátor se urazil. Ale máš páteř, to se cení.',7000)}}]},
  news:['Nejvyšší budova v zemi má metro u vchodu.','AZ Tower: výtah jede rychleji než doprava k němu.']},
 {t:'Ajťáci v Králově Poli',intro:'V Králově Poli vyrůstá CEITEC a Technologický park. Vědci a ajťáci chtějí jezdit metrem. Napoj je a postav aspoň tři přestupní stanice.',
  goals:[siteGoal('CEITEC a Technologický park'),{t:'Aspoň 3 přestupní stanice',ok:()=>S.st.filter(s=>!s.dead&&linesAt(s.i)>=2).length>=3}],
  dil:{who:'ajtak',q:'Ajťáci chtějí v tunelech wi-fi. Béďa chce hlášení v hantecu. Na obojí peníze nejsou.',a:[{t:'Wi-fi',d:'Vlaky jezdí o 10 % rychleji (vědci všechno optimalizují)',i:'bolt',f:()=>{S.spd*=1.1}},{t:'Hantec',d:'Spokojenost +15 a hlášení v hantecu',i:'smile',f:()=>{sfx.sat(15);S.flags.hantec=1;beda('„Příští zastávka Štatl, vystupovat vlevo, pozor na hokny.“ Krása.',8000)}}]},
  news:['V Brně jezdí metro chytřejší než pražský magistrát.','Vědci vynalezli teleport. Stejně ho nikdo nepoužívá, všichni stojí v koloně.']},
 {t:'Kometa a referendum',intro:'Ze Zbrojovky bude nová čtvrť a Kometa jde po titulu. Napoj Zbrojovku a hlídej, ať se na stanicích nikdo nemačká.',
  goals:[siteGoal('Nová Zbrojovka'),{t:'Na přeplněných stanicích to vzdá nejvýš 30 lidí',ok:()=>(S.rgu||0)<=30}],
  dil:{who:'marcela',q:'Referendum o nádraží: má zůstat v centru, nebo se přesunout na Trnitou?',a:[{t:'Ať zůstane',d:'+50 mega, Trnitá poroste pomaleji',i:'home',f:()=>{sfx.money(50);siteBoost('Trnitá a nové nádraží',.7)}},{t:'Přesunout',d:'−40 mega, Trnitá vyroste o polovinu víc',i:'move',f:()=>{sfx.money(-40);siteBoost('Trnitá a nové nádraží',1.5)}}]},
  news:['Kometa mistrem! Fanoušci dojeli metrem, policie se nudila.','Oslavy titulu skončily v koloně na Křenové.']},
 {t:'Velká Trnitá',intro:'Dvě nové čtvrti najednou: Trnitá u nového nádraží a Špitálka místo teplárny. Napoj obě.',
  goals:[siteGoal('Trnitá a nové nádraží'),siteGoal('Špitálka')],
  dil:{who:'ministr',q:'„Musíte ušetřit. Co obětujete?“',a:[{t:'Kratší soupravy',d:'Kapacita vlaků −2',i:'minus',f:()=>{S.cap=Math.max(4,S.cap-2)}},{t:'Dražší jízdenka',d:'Spokojenost Brňáků −15',i:'coin',f:()=>sfx.sat(-15)},{t:'Ať si Praha nechá dotaci',d:'Dotace na konci pětiletky −50 mega',i:'x',f:()=>sfx.sub(-50)}]},
  news:['Nová čtvrť bez jediného parkovacího domu. Řidiči nevěří vlastním očím.','Trnitá: tisíce nových bytů, nula stanic. Lidi jezdí tramvají na střeše.']},
 {t:'Kosmodrom Tuřany',intro:'Z letiště v Tuřanech se stává kosmodrom. Lety na Měsíc! Prodluž metro až tam, ať astronauti nestojí v koloně.',
  goals:[siteGoal('Kosmodrom Tuřany')],
  dil:{who:'ministr',q:'„Na Měsíc poletí jen Praha, nebo i Brno?“',a:[{t:'I Brno!',d:'−80 mega, kosmodrom přitáhne o polovinu víc lidí',i:'star',f:()=>{sfx.money(-80);siteBoost('Kosmodrom Tuřany',1.5)}},{t:'Ať si to Praha nechá',d:'+80 mega',i:'coin',f:()=>sfx.money(80)}]},
  news:['Z Tuřan na Měsíc s přestupem v Chrlicích. Praha pořád čeká na metro na letiště.','Raketa odstartovala, cestující ještě stojí v koloně na Kaštanové.']},
 {t:'Po sto letech',intro:'Po sto letech debat se otevírá nové hlavní nádraží. Fakt. Postav u něj přestup aspoň dvou linek.',
  goals:[{t:'Přestup aspoň 2 linek u Nového hlavního nádraží',ok:()=>nearSite('Nové hlavní nádraží',t=>linesAt(t.i)>=2)}],
  dil:{who:'primator',q:'„Slavnostní otevření nádraží. Pásku přestřihnu já, nebo ten váš Béďa?“',a:[{t:'Pan primátor',d:'Dotace na konci pětiletky +60 mega',i:'flag',f:()=>sfx.sub(60)},{t:'Béďa!',d:'Spokojenost Brňáků +20',i:'smile',f:()=>{sfx.sat(20);S.flags.suit=1;beda('Já v obleku a s nůžkama! Mamka bude koukat v televizi.',9000,'beda',true,'suit')}}]},
  news:['Odsun nádraží dokončen. Historici hlásí konec jedné éry nudy.','Nové nádraží otevřeno. Vlaky jezdí, metro ne. Lidi chodí pěšky přes Trnitou.']},
 {t:'Inspekce z Prahy',intro:'Na konci pětiletky přijede ministr Vltavský na inspekci a sveze se tvým metrem. Ukaž mu, že Brno metro mít může. Sbírej body.',
  goals:[{t:'Aspoň 650 bodů, ať má ministr co obdivovat',ok:()=>metrics().total>=650}],
  dil:{who:'ministr',q:'„Na inspekci přijedu. Mám jet autem, nebo tím vaším metrem?“',a:[{t:'Metrem, ať vidí',d:'Spokojenost +10',i:'metro',f:()=>sfx.sat(10)},{t:'Ať ho veze Lojza',d:'Lojza ho sveze Felicií. Hněv řidičů −20',i:'car',f:()=>{sfx.anger(-20);beda('Lojza veze ministra Felicií po Hradecké. To bude zážitek.',8000)}}]},
  news:['','']}];
function chGoalsHtml(c){return c.goals.map(g=>{const ok=g.ok();return`<div class="goal${ok?' ok':''}">${ic(ok?'check':'flag')}<span>${esc(g.t)}</span></div>`}).join('')}
function missionCard(){const c=CH[S.round];if(!c)return'';return`<div class="mission"><small>Kapitola ${S.round+1} z ${CH.length} · ${YEARS[S.round]}–${YEARS[S.round]+4}</small><b>${esc(c.t)}</b>${chGoalsHtml(c)}<small class="mbonus">Splněná mise: +50 mega a spokojenost +5</small></div>`}
function chapterIntro(){const c=CH[S.round];if(!c)return;dlg(`Kapitola ${S.round+1} z ${CH.length}`,`<img class="chart" src="assets/ch${S.round+1}.webp" alt="">${''}<div class="hello">${FRANTA}<div class="bub"><b>${esc(c.t)}</b><br>${esc(c.intro)}</div></div><h3>Mise do roku ${YEARS[S.round]+4}</h3>${chGoalsHtml(c)}<p class="hint">Mise najdeš i vpravo v panelu. Splněná mise: +50 mega a spokojenost +5.</p>`,[{t:'Jedem',d:`Rok ${YEARS[S.round]}, ${Math.round(S.money)} mega v kase`,i:'play',k:'gift',f:()=>{renderInfo();autoSave()}}])}
function portrait(who){const p=PEOPLE[who];return`<div class="who"><span class="wav" style="background:${p.c}">${p.img?pic(p.img,p.n):ic(p.i)}</span><b>${esc(p.n)}</b></div>`}
function dilTick(){const c=CH[S.round];if(!c||!c.dil||S.dil||!S.run||S.cal<.42||modalOpen()||tut>=0)return;S.dil=1;const d=c.dil;
 dlg('Rozhodni',`${portrait(d.who)}<p class="dq">${esc(d.q)}</p>`,d.a.map(a=>({t:a.t,d:a.d,i:a.i,f:()=>{a.f();renderInfo();renderChips();autoSave()}})))}
function storyTick(){if(S.flags&&S.flags.vank){const st=siteBy('Galerie Vaňkovka');if(st){const t=S.st.find(t=>!t.dead&&!t.custom&&!t.vank&&Math.hypot(t.x-st.x,t.y-st.y)<=R_CATCH);if(t){t.name='Vaňkovka Shopping Experience Station';t.vank=1}}}dilTick()}
const votes=ok=>Math.round(Math.min(95,22+S.sat*.62+(ok?6:0)));
function paperHtml(c,ok,res){const y=YEARS[S.round],cv=document.createElement('canvas');cv.width=1600;cv.height=1000;let img='';try{drawPlan(cv);img=cv.toDataURL('image/jpeg',.82)}catch(e){}
 const sp=split(S.trips),up=S.sites.filter(x=>x.yr===S.round+2),v=votes(ok),sub=subsidy()+(S.subBonus||0);
 return`<div class="paper"><div class="mast"><b><img src="assets/noviny-logo.webp" alt="Brněnský večerník"></b><span>Prosinec ${y+4} · cena 5 Kč · vychází, kdy se mu chce</span></div>
 <h1>${esc(ok?c.news[0]:c.news[1])}</h1>
 <div class="pcols"><div><figure><img src="assets/ch${S.round+1}.webp" alt=""><figcaption>Foto: archiv Večerníku</figcaption></figure>${img?`<figure class="pplan"><img src="${img}" alt="Plánek metra"><figcaption>Plánek metra k roku ${y+4}</figcaption></figure>`:''}</div>
 <div class="pside"><h4>${ic('flag')}Mise „${esc(c.t)}“: ${ok?'splněno':'nesplněno'}</h4>${res}${ok?'<p><b>+50 mega</b> a spokojenost +5.</p>':'<p>Bonus propadl. Příště to vyjde.</p>'}
 <h4>${ic('people')}Volby: pro metro ${v} %</h4><p>${v>=60?'Brňáci metro milujou.':v>=45?'Brňáci metro tolerujou.':'Brňáci brblají.'} Magistrát posílá <b>${sub} mega</b>.</p>
 <h4>${ic('metro')}Pětiletka v číslech</h4><p>Metro odvezlo <b>${S.rdel.toLocaleString('cs')}</b> lidí, jezdí jím <b>${sp} %</b> cest. Jízdné vyneslo <b>${Math.round(S.rinc)} mega</b>.</p>
 ${up.length?`<h4>${ic('cal')}Za pět let se otevře</h4><p>${up.map(x=>`${esc(x.n)}: ${esc(x.d)}`).join('. ')}.</p>`:''}</div></div></div>`}
function endingFor(sc){return sc>=650?['Praha závidí','Ministr vystoupil na Štatlu a zeptal se, jestli by Brno nepostavilo metro i Praze.','end-best']:sc>=400?['Brno má metro','Ministr po jízdě: „Funguje to. Nechápu jak, ale funguje.“','end-mid']:['Sklepy na víno','Ministr se svezl jednou stanicí a odjel. Ze stanic jsou teď vinárny. Brňáci si nestěžují.','end-worst']}
/* ---------- Béďa (a spol.) reagují na to, co hráč dělá ---------- */
let RX={last:0,done:{}};
function react(key,text,who='beda',cd=0){if(!S||!S.run||tut>=0||modalOpen()||!$('#coach').hidden)return false;const now=performance.now();if(now-RX.last<9000)return false;const d=RX.done[key];if(d&&(!cd||now-d<cd))return false;
 RX.done[key]=now;RX.last=now;RX.lock=now+5000;bedaNext=Math.max(bedaNext,now+24000);beda(text,8500,who,true,who==='beda'?RXM[key]||'':'');return true}
const RXM={st1:'happy',line1:'happy','lm-tygr':'happy',pub:'happy',loop:'happy',sp30:'happy',sp50:'happy',sat80:'happy',train1:'happy',rename:'happy',broke:'shock',drahy:'shock',pole:'shock',over:'shock',river:'shock',delline:'shock'};
const lmNear=s=>{let b=null,bd=520;for(const l of LM){if(!lmOn(l))continue;const d=Math.hypot(l.x-s.x,l.y-s.y);if(d<bd){bd=d;b={n:l.n,t:l.k,x:l.x,y:l.y}}}return b};
const PUBT=new Set(['mice','traubka','mydlo','severka','lokal','poutnik','bozenka','pegas','kocka','stojaka','stopka','tabule','blahovka','panda','neni','muzy','fleda','','bajk']);
const LMRX={pivovar:'Stanice u Starobrna. Konečně někdo myslí na logistiku.',lod:'Metro k Prýglu. V létě se tam narvou všichni i s nafukovacím krokodýlem.',kostnice:'Stanice u kostnice. Aspoň tam nikdo nebude reklamovat zpoždění.',
 mamut:'Mamut z Anthroposu bude jezdit metrem. Konečně vyleze z muzea.',hvezdarna:'Metro ke hvězdárně. Kdo nestihne kometu, stihne aspoň vlak.',stadion:'Stanice Za Lužánkami. Stanici máme, teď ještě ten stadion.',
 vila:'Vila Tugendhat má metro. Mies van der Rohe by chtěl čistší dlaždičky.',rondo:'Stanice u Ronda. Kometa jede, fanoušci taky!',letiste:'Metro na letiště. Na tohle Praha čeká dodnes.',tygr:'Stanice U Tygra. Sem se vždycky vrátíš.',
 spilberk:'Stanice pod Špilberkem. Kasematy tunely mají, ty jen přidáváš.',petrov:'Stanice pod Petrovem. Zvony tu bijou poledne v jedenáct, tak snad aspoň vlaky pojedou na čas.',radnice:'Stanice u Staré radnice. Pozdravuj draka.',
 orloj:'Stanice u orloje. Kuličku nechytíš, ale vlak jo.',nadrazi:'Stanice u nádraží. To se nikdy nepřestěhuje, že jo.',az:'Metro k AZ Tower. Výtahem nahoru, vlakem dolů.',divadlo:'Metro k divadlu. Po představení domů bez taxíku.',divadlo2:'Metro k divadlu. Po představení domů bez taxíku.',
 fakulta:'Studenti z {n} teď budou chodit pozdě s lepší výmluvou.',pavilon:'Stanice u výstaviště. Na veletrh konečně bez kolony.',hrad:'Metro až k Veveří? Rytíři by koukali.',arena:'Stanice u nové arény. Kometa už nemusí do Ronda pěšky.'};
function rxStation(s){if(!s)return;const live=S.st.filter(t=>!t.dead).length;
 if(live===1&&react('st1','První stanice! Teď ji spoj s další, ať to není jen díra do země.'))return;
 const l=lmNear(s);if(l){if(l.n==='U Tygra'&&react('lm-tygr',LMRX.tygr))return;if((l.t==='hospoda'||PUBT.has(l.t))&&react('pub',`Stanice u hospody ${l.n}. Brňák jde na jedno, metrem se vrátí po dvanáctém.`,'beda',90000))return;const t=LMRX[l.t];if(t&&react('lm-'+l.n,t.replace('{n}',l.n)))return}
 if((s.res||0)+(s.job||0)<350)react('pole','Stanice v poli. Tam jezdí leda srnky a Lojza na houby.','beda',90000)}
function rxLine(k,a,b,n0,lp){const Ln=S.lines[k];if(!Ln)return;const A=S.st[a],B=S.st[b];
 if(!RX.done.line1&&usedLines().length===1&&n0===0&&react('line1','První tunel! Praha teď tvrdí, že to byl jejich nápad.'))return;
 if(n0===0&&k>0&&react('line'+k,`Linka ${Ln.l}! Brno má víc linek metra než Praha nápadů.`))return;
 if(!lp&&Ln.loop&&react('loop','Okružní jízda! Turisti budou jezdit dokola a magistrát bude tvrdit, že to byl plán.'))return;
 if(A&&B&&riverCross(A,B)>0&&react('river','Tunel pod řekou. Doufám, že máš holínky.','beda',120000))return;
 if(A&&B&&segCost(A,B).cost>=70&&react('drahy','Tenhle tunel stál víc než Lojzova Felicie. Desetkrát.','beda',120000))return;
 if(Ln.stops.length>=10)react('dlouha'+k,`Linka ${Ln.l} má ${Ln.stops.length} stanic. Kdo jede z jednoho konce na druhý, ať si vezme svačinu.`)}
function rxTick(){if(!S||!S.run)return;const live=S.st.filter(t=>!t.dead);
 const over=live.find(t=>t.wait.length>lim(t)*.9);if(over&&react('over',`Na stanici ${esc(over.name)} čekám tak dlouho, že jsem si upletla svetr. Přidejte vlak!`,'marcela',70000))return;
 if(S.money<20&&live.length>2&&react('broke','Kasa je prázdná. Zkus poprosit Prahu, ať se zasmějeme.','beda',150000))return;
 if(S.anger>=80&&react('angry','Už toho mám dost! Ještě jedna zbouraná silnice a jdu na magistrát.','lojza',120000))return;
 const sp=split(S.trips);if(S.trips.m+S.trips.c>200){if(sp>=50&&react('sp50','Půlka Brna jezdí metrem. Lojza prodává Felicii.'))return;if(sp>=30&&react('sp30','Třetina Brna jezdí metrem. Na Hradecké je poprvé volno.'))return}
 if(S.sat>=80&&react('sat80','Metro jezdí, babičky spokojené. Upeču vám bábovku.','marcela'))return;
 if(S.round===0&&S.cal>.12&&!live.length)react('idle','Tak co, budem stavět, nebo jen koukat na mapu? Klikni do mapy a postav stanici.')}
function autoSave(){}
function endRound(){S.run=false;const sp=split(S.trips);S.hist.push({y:YEARS[S.round],del:S.rdel,sp,cov:coverage(),jcov:jobCoverage(),km:netKmNow(),park:S.rpark,anger:S.anger|0,rs:routeScore().total,...(()=>{const a0=S.acc0||{t:0,sat:0,anger:0},t=S.acc.t-a0.t;return t>0?{sat:(S.acc.sat-a0.sat)/t,ang:(S.acc.anger-a0.anger)/t}:{sat:S.sat,ang:S.anger}})()});S.acc0={...S.acc};S.rpark=0;
 if(S.round>=YEARS.length-1){showEnd(true);return}
 const pool=REWARDS.filter(r=>!r.ok||r.ok()).sort(()=>Math.random()-.5).slice(0,2),c=CH[S.round],res=chGoalsHtml(c),ok=c.goals.every(g=>g.ok());if(ok){sfx.money(50);sfx.sat(5)}S.lastOk=ok;
 dlg(`Pětiletka ${YEARS[S.round]}–${YEARS[S.round]+4}`,paperHtml(c,ok,res)+`<p class="pnext">Na rok ${YEARS[S.round+1]} si vyber jednu věc:</p>`,pool.map(r=>({t:r.n,d:r.d,i:r.i,k:'gift',f:()=>{r.f();nextRound()}})));$('#modal .dlg').classList.add('wide')}
function nextRound(){growthBuild(true);const h0=HS.list.length;S.rpark=0;UNDO=[];renderUndo();S.round++;S.money+=Math.max(0,subsidy()+(S.subBonus||0));S.subBonus=0;S.dil=0;S.rgu=0;S.rinc=0;S.boom+=.18;S.rdel=0;S.min=360;S.trips={m:0,c:0};S.anger=Math.max(0,S.anger-split(S.tripsAll)*.3);
 const con=S.st.filter(s=>S.adj[s.i].length);
 for(let i=0;i<S.res.length;i++){const[x,y]=cellXY(i);const near=con.some(s=>Math.hypot(s.x-x,s.y-y)<=R_CATCH);const gr=S.grow[i];
  if(near){S.res[i]=Math.min(G.res0[i]*4+600+S.capR[i],S.res[i]*(1.08+gr*.06)+gr*60);S.job[i]=Math.min(G.job0[i]*4+600+S.capR[i],S.job[i]*(1.06+gr*.04)+gr*30)}else{S.res[i]*=1.004;if(gr){S.res[i]+=40;S.job[i]+=20}}}
 const sm=openSites();growthBuild(true);const dh=HS.list.length-h0;if(dh>=3)sm.push(`Kolem metra vyrostlo ${dh} nových domů.`);if(sm.length)setTimeout(()=>toast(sm.join(' ')),400);buildCum();S.st.forEach(catchment);S.cal=0;S.hold=0;S.hol=null;S.holY=-1;S.wxk=-1;mapDirty=true;renderChips();renderInfo();S.run=true;setTimeout(chapterIntro,sm.length?900:100)}
let lastGU=0;function giveUp(s){const n=Math.ceil(s.wait.length*.5);S.gu+=n;S.rgu=(S.rgu||0)+n;s.wait.splice(0,n);S.trips.c+=n;S.tripsAll.c+=n;S.rc+=n;S.sat=Math.max(0,S.sat-5);S.anger=Math.min(100,S.anger+2);s.crowd=.35;
 if(performance.now()-lastGU>6000){lastGU=performance.now();toast(`Na stanici ${s.name} se nedalo nastoupit. ${n} lidí to vzdalo a jede autem. Přidej vlak nebo přestup.`)}}
function gameOver(s){S.run=false;clearSave();S.over=true;S.hist.push({y:YEARS[S.round],del:S.rdel,sp:split(S.trips),cov:coverage(),anger:S.anger|0,rs:routeScore().total});
 dlg('Kolaps',`<h2>${esc(s.name)} praská ve švech</h2><p>Na nástupišti se mačká ${s.wait.length} lidí a vlak nikde. Praha si ničeho nevšimla.</p><p>Dotáhl jsi to do roku <b>${YEARS[S.round]}</b>. Plánek ti ale nikdo nevezme.</p>`,[{t:'Ukaž můj plánek',d:'a diplom',f:()=>showEnd(false)},{t:'Ještě jednou',f:start}])}
function start(){UNDO=[];RX={last:0,done:{}};setGS((LENS.find(l=>l.k===lenK)||LENS[1]).gs);newGame();S.runId=Date.now().toString(36)+Math.random().toString(36).slice(2,6);rebuild();S.run=true;setSpeed(1);$('#end').classList.remove('show')}
const TUT=[
 {t:'Čus, já su Béďa a provedu tě. Tohle je Brno. <b>Modré tečky</b> jsou místa, kde lidi bydlí, <b>červené</b> místa, kde pracují. Čím větší tečka, tím víc lidí. Čas zatím stojí.',btn:1},
 {t:'Klikni do mapy na místo s <b>velkými modrými tečkami</b>, třeba do Bystrce, Líšně nebo Žabovřesk. Postavíš první stanici za 15 mega. Žlutý kruh ukazuje, odkud k ní lidi dojdou pěšky.',ok:()=>S.st.filter(t=>!t.dead).length>=1,w:'Čekám, až postavíš stanici…'},
 {t:'Výborně! Teď postav druhou stanici tam, kde je hodně <b>červených teček</b>, třeba ve Štatlu u náměstí Svobody. Lidi chtějí jezdit z domova do práce.',ok:()=>S.st.filter(t=>!t.dead).length>=2,w:'Čekám na druhou stanici…'},
 {t:'Teď <b>chyť myší (nebo prstem) první stanici a táhni ji na druhou</b>. Postavíš tunel linky A. Cena se ukáže při tažení.',ok:()=>S.lines.some(Ln=>Ln.stops.length>=2),w:'Čekám na první linku…',hl:'#cv'},
 {t:'Jede to! Pustil jsem čas. Barevné tečky u stanic jsou <b>čekající lidi</b>, barva říká, kam jedou. Za každého odvezeného dostaneš <b>jízdné</b> a spokojenější Brňáci platí víc.',btn:1,go:1},
 {t:'Tlusté oblouky na mapě ukazují, <b>kam lidi jezdí</b>. Oranžový oblouk = jezdí autem, protože tam metro nemá. Zelený = jezdí metrem. Postav další stanici a linku tam, kde je oblouk nejtlustší a nejoranžovější.',btn:1,hl:'#tFlow'},
 {t:'Triky: <b>klikni přímo na linku</b> a vložíš stanici mezi dvě. <b>Klikni na stanici</b> a můžeš ji přejmenovat, přesunout, zbourat nebo napojit na jinou linku. Stanice se dvěma linkami je <b>přestup</b> a unese víc lidí.',btn:1},
 {t:'Když se u stanice točí <b>oranžový kroužek</b>, je tam moc lidí. Když se nedočkají, vzdají to a sednou do auta, a spokojenost Brňáků klesne. Prohrát nejde, jde jen o to, jak dobře Brno postavíš. Přidej vlak metra tlačítkem <b>+ vlak</b> u linky, nebo tam přiveď druhou linku.',btn:1,hl:'#chips'},
 {t:'Vpravo je <b>Skóre trasy</b>: kolik lidí jezdí metrem, pokrytí, efektivita a jak moc se podobáš slizovce. Spokojení lidi = dražší jízdenka a větší dotace od magistrátu na konci každého kola.',btn:1,hl:'#info'},
 {t:'Poslední věc: <b>žluté přerušované kruhy</b> jsou stavby, které se teprve otevřou. Dovez tam metro včas. Roky běží i s ročními obdobími a svátky, hodnotí se vždy po pětiletce. Končíme v roce 2040 a pak tě čeká diplom. Hurá do toho!',btn:1,end:1}];
let tut=-1;
function tutShow(){const st=TUT[tut],c=$('#coach');document.querySelectorAll('.pulse').forEach(e=>e.classList.remove('pulse'));if(!st){const was=!c.hidden;c.hidden=true;tut=-1;if(was&&S&&S.run)setTimeout(chapterIntro,300);return}
 c.hidden=false;$('#ctxt').innerHTML=st.t+(st.w?`<br><span class="wait">${st.w}</span>`:'');$('#cNext').hidden=!st.btn;$('#cNext').textContent=st.end?'Jedem!':'Dál';if(st.hl&&st.hl!=='#cv')$(st.hl).classList.add('pulse')}
function tutNext(){const st=TUT[tut];if(st&&st.go)setSpeed(1);if(st&&st.end){try{localStorage.setItem('metro-tut','1')}catch(e){}}tut++;if(tut>=TUT.length)tut=-1;if(tut<0){tutShow();return}tutShow()}
function tutStart(){tut=0;setSpeed(0);tutShow()}
function tutTick(){if(tut<0)return;const st=TUT[tut];if(st.ok&&st.ok())tutNext()}
$('#cNext').onclick=tutNext;$('#cSkip').onclick=()=>{if(S.speed===0)setSpeed(1);tut=-1;tutShow();try{localStorage.setItem('metro-tut','1')}catch(e){}};
$('#tUndo').onclick=()=>undo();$('#bedaX').onclick=()=>bedaHide();$('#tMap').onclick=()=>showMap();$('#tKeys').onclick=()=>keyHelp();
$('#tHelp').onclick=()=>{$('#modal').classList.remove('show');tutStart()};
/* ---------- délka hry a ukládání ---------- */
// délka hry = jak rychle běží celá simulace (vlaky, lidi i kalendář), ekonomika zůstává stejná
const LENS=[{k:10,n:'Rychlovka',d:'asi 10 minut',gs:10},{k:30,n:'Na kafe',d:'asi 30 minut',gs:3.3},{k:60,n:'Na večer',d:'asi hodina',gs:1.66},{k:100,n:'Pohodová',d:'1 h 40 min, sezóna 30 s',gs:1}];
let GS=1;
const ROUNDSEC=245.6; // reálné sekundy jedné pětiletky při TS=1 a rychlosti 1×
let lenK=30;try{lenK=+localStorage.getItem('metro-len')||30}catch(e){}if(!LENS.some(l=>l.k===lenK))lenK=30;
const fmtS=n=>{n=Math.round(n);return n<60?`${n} s`:n%60&&n<600?`${Math.floor(n/60)} min ${n%60} s`:`${Math.round(n/60)} min`};
function setGS(g){GS=g;const yr=ROUNDSEC*TS/5/GS,t=['Pauza · mezerník',`1× · rok za ${fmtS(yr)}`,`2× · rok za ${fmtS(yr/2)}`,`3× · rok za ${fmtS(yr/3)}`];document.querySelectorAll('#spd .btn').forEach((b,i)=>{b.dataset.tip=t[i];if(i)b.setAttribute('aria-label',`Rychlost ${i}×, ${t[i].split('· ')[1]}`)})}
const SAVEK='metro-save-v1';
function autoSave(){if(!S||!S.runId||S.over||!S.st.length)return;try{const o=JSON.stringify({v:1,t:Date.now(),gs:GS,len:lenK,S},function(k,v){
  if(v instanceof Float32Array)return{__f:Array.from(v,x=>Math.round(x*10)/10)};if(v instanceof Set)return{__s:[...v]};
  if(k==='line'&&v&&v.stops)return S.lines.indexOf(v);if(k==='wait'||k==='pax')return[];if(k==='hol'||k==='adj'||k==='comp')return undefined;return v});localStorage.setItem(SAVEK,o)}catch(e){}}
function savedGame(){try{const o=JSON.parse(localStorage.getItem(SAVEK)||'null');return o&&o.v===1&&o.S&&o.S.st?o:null}catch(e){return null}}
function clearSave(){try{localStorage.removeItem(SAVEK)}catch(e){}}
function loadGame(){const o=savedGame();if(!o)return start();UNDO=[];renderUndo();
 const T=JSON.parse(JSON.stringify(o.S),(k,v)=>v&&typeof v==='object'?(v.__f?Float32Array.from(v.__f):v.__s?new Set(v.__s):v):v);
 S=T;S.hold=0;S.hol=null;S.selSt=-1;S.moving=-1;S.rewire=null;S.st.forEach(s=>{s.wait=[];s.crowd=0});S.trains.forEach(t=>{t.line=S.lines[t.line];t.pax=[];t.i=0;t.dir=1;t.prog=0;t.dwell=0});S.trains=S.trains.filter(t=>t.line);
 lenK=o.len||lenK;setGS(o.gs||1);S.comp=[];rebuild();S.st.forEach(catchment);buildCum();mapDirty=true;S.run=true;setSpeed(1);renderChips();renderInfo();$('#end').classList.remove('show');
 const ago=Math.round((Date.now()-o.t)/60000);toast(`Vítej zpátky! Kapitola ${S.round+1}, rok ${calNow().y}.`,'again');setTimeout(()=>beda(`Čus, zase ty! Pokračujem tam, kde jsme skončili${ago>60*20?' včera':''}. ${esc(CH[S.round]?.t||'')}.`,7000),600)}
addEventListener('visibilitychange',()=>{if(document.hidden)autoSave()});addEventListener('pagehide',autoSave);
function intro(){const sv=savedGame(),lensHtml=`<h3 class="lenh">Jak dlouho chceš hrát?</h3><div class="lens">${LENS.map(l=>`<button class="btn${l.k===lenK?' on':''}" data-len="${l.k}"><b>${l.n}</b><small>${l.d}</small></button>`).join('')}</div>`;
 const cont=sv?[{t:'Pokračovat v rozehrané hře',d:`Kapitola ${sv.S.round+1}: ${CH[sv.S.round]?.t||''} · ${(LENS.find(l=>l.k===sv.len)||{}).n||''}`,i:'again',k:'gift',f:loadGame}]:[];
 dlg('Vítej v Brně',`<img class="chart hero" src="assets/uvod.webp" alt=""><div class="hello">${FRANTA}<div class="bub"><b>Čus, já su Béďa.</b> Brno metro nikdy mít nebude. Tak si ho postavíme sami, ne?</div></div><div class="how"><div>${ic('pin')}<span><b>Klikni</b> do mapy<br>= stanice</span></div><div>${ic('route')}<span><b>Táhni</b> mezi stanicema<br>= linka</span></div><div>${ic('flow')}<span><b>Oranžové</b> oblouky<br>předělej na zelené</span></div></div>`,[...cont,{t:sv?'Nová hra s průvodcem':'Proveď mě hrou',d:'Béďa ti vše ukáže krok za krokem',i:'flag',k:sv?'':'gift',f:()=>{start();tutStart()}},{t:sv?'Nová hra':'Znám to, jedem',d:'Rok 1995, 250 mega v kase',i:'play',f:()=>{start();setTimeout(chapterIntro,50)}}]);
 $('#dbody .acts').insertAdjacentHTML('beforebegin',lensHtml);document.querySelectorAll('#dbody .lens .btn').forEach(b=>b.onclick=()=>{lenK=+b.dataset.len;try{localStorage.setItem('metro-len',lenK)}catch(e){}document.querySelectorAll('#dbody .lens .btn').forEach(x=>x.classList.toggle('on',x===b))})}

/* ---------- UI ---------- */
function tPrice(){return 40+S.bought*12}
const linePrice=()=>60+30*Math.max(0,S.slots-2);
function buyLine(){if(S.slots>=S.lines.length){toast('Víc barev nemáme. Šest linek stačí i Vídni.','route');return}const p=linePrice();if(S.money<p){toast(`Nová linka stojí ${p} mega. Nemáš love.`,'coin');return}S.money-=p;S.slots++;S.sel=S.slots-1;renderChips();toast(`Linka ${S.lines[S.sel].l} je tvoje! Táhni ze stanice na stanici.`,'route')}
function renderChips(){$('#chips').innerHTML=S.lines.slice(0,S.slots).map((Ln,k)=>{const nt=S.trains.filter(t=>t.line===Ln).length;
 return `<div class="chip${k===S.sel?' sel':''}"><button class="lt" data-k="${k}" style="background:${Ln.c}" aria-label="Linka ${Ln.l}">${Ln.l}${nt>1?` <small>×${nt}</small>`:''}</button>${Ln.stops.length?`<button class="mini" data-add="${k}" title="${S.stock?'Vlak z depa':`Koupit vlak metra za ${tPrice()} mega`}">${ic('plus','sm')}${ic('metro')}</button><button class="mini" data-del="${k}" title="Zrušit linku" aria-label="Zrušit linku ${Ln.l}">${ic('trash')}</button>`:''}</div>`}).join('')+(S.slots<S.lines.length?`<button class="btn addln" data-buyl="1" title="Koupit další linku metra">${ic('plus','sm')}Linka ${S.lines[S.slots].l}<small>${linePrice()} mega</small></button>`:'')+(S.stock?`<span class="pill">${ic('metro')}v depu: ${S.stock}</span>`:'')}
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.buyl){buyLine();return}if(b.dataset.k!=null){S.sel=+b.dataset.k;renderChips()}else if(b.dataset.del!=null)askDelLine(+b.dataset.del);
 else if(b.dataset.add!=null)buyTrain(+b.dataset.add)});
function buyTrain(k){const Ln=S.lines[k];if(Ln.stops.length<2)return;if(S.stock>0)S.stock--;else if(S.money>=tPrice()){S.money-=tPrice();S.bought++}else{toast(`Vlak metra stojí ${tPrice()} mega. Nemáš love.`);return}S.trains.push({line:Ln,i:0,dir:1,prog:0,pax:[],dwell:0,extra:true});renderChips();renderLed();toast(`Nový vlak vyjel na linku ${Ln.l}.`,'metro')}
$('#led').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-add]');if(b&&S){e.preventDefault();buyTrain(+b.dataset.add)}});
function setTool(t){tool=t;$('#tBuild').classList.toggle('on',t==='build');$('#tBull').classList.toggle('on',t==='bull');$('#tBuild').setAttribute('aria-pressed',t==='build');$('#tBull').setAttribute('aria-pressed',t==='bull');cv.style.cursor=t==='bull'?'not-allowed':'crosshair';renderInfo()}
$('#tBuild').onclick=()=>setTool('build');$('#tBull').onclick=()=>setTool('bull');
$('#tFlow').onclick=()=>{flows=!flows;$('#tFlow').classList.toggle('on',flows);$('#tFlow').setAttribute('aria-pressed',flows);renderInfo()};
$('#tSlime').onclick=()=>{SL.show=!SL.show;$('#tSlime').classList.toggle('on',SL.show);$('#tSlime').setAttribute('aria-pressed',SL.show);if(SL.show)slimeTick(20)};
$('#tHeat').onclick=()=>{heat=!heat;$('#tHeat').classList.toggle('on',heat);$('#tHeat').setAttribute('aria-pressed',heat);mapDirty=true};
function setSpeed(v){S.speed=v;document.querySelectorAll('#spd .btn').forEach(b=>b.classList.toggle('on',+b.dataset.s===v))}
$('#spd').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setSpeed(+b.dataset.s)});
$('#info').addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||S.selSt<0)return;const i=S.selSt,a=b.dataset.act;
 if(a==='rewire'){const k=+b.dataset.k;S.moving=-1;S.rewire=S.rewire&&S.rewire.k===k?null:{k,i};if(S.rewire)toast(`Klikni na stanici, přes kterou má linka ${S.lines[k].l} jet místo ${S.st[i].name}.`,'reroute')}else if(a==='unlink')unlink(+b.dataset.k,i);else if(a==='move'){S.rewire=null;S.moving=S.moving===i?-1:i;if(S.moving>=0)toast('Klikni do mapy, kam stanici přesunout.')}else if(a==='del')askDemolish(i);else if(a==='short')askShorten(+b.dataset.k,i);else if(a==='ins'){const k=+b.dataset.k;insertInto(k,nearestSeg(S.lines[k],S.st[i]),i)}else if(a==='join'){const Ln=S.lines[+b.dataset.k],e0=Ln.stops[0],e1=Ln.stops[Ln.stops.length-1],s0=S.st[i],e=Math.hypot(S.st[e0].x-s0.x,S.st[e0].y-s0.y)<Math.hypot(S.st[e1].x-s0.x,S.st[e1].y-s0.y)?e0:e1;if(tryAdd(+b.dataset.k,e,i))toast(`Přestup! ${s0.name} je teď uzel.`)}else if(a==='close'){S.selSt=-1;S.moving=-1}renderInfo()});
$('#info').addEventListener('change',e=>{if(e.target.id==='stName'&&S.selSt>=0)react('rename',`${esc(S.st[S.selSt].name)}? To se mi líbí víc než ten magistrátní název.`,'beda',60000)});
$('#info').addEventListener('input',e=>{if(e.target.id==='stName'&&S.selSt>=0){const s=S.st[S.selSt];s.name=e.target.value.trim()||s.name;s.custom=true}});
$('#zin').onclick=()=>zoomAt(1.4,W/2,H/2);$('#zout').onclick=()=>zoomAt(1/1.4,W/2,H/2);
function renderInfo(){if(!S)return;const el=$('#info');
 if(S.selSt>=0&&!S.st[S.selSt].dead){const s=S.st[S.selSt],lines=S.lines.map((Ln,k)=>[Ln,k]).filter(([Ln])=>Ln.stops.includes(s.i));
  el.innerHTML=`<h3 class="ih">${ic('pin')}Upravit stanici</h3><label class="fld">Název<input id="stName" maxlength="32" value="${esc(s.name)}"></label><p>${esc(ctvAt(s.x,s.y))} · linky: ${lines.map(([Ln])=>Ln.l).join(', ')||'žádná'}</p><div class="stats"><span>${ic('home')}Bydlí v dosahu</span><b>${Math.round(s.res).toLocaleString('cs')}</b><span>${ic('job')}Pracuje v dosahu</span><b>${Math.round(s.job).toLocaleString('cs')}</b><span>${ic('people')}Čeká</span><b>${s.wait.length}</b></div>
  <div class="ibtns"><button class="btn${S.moving===s.i?' on':''}" data-act="move">${ic('move')}${S.moving===s.i?'Klikni do mapy…':'Přesunout'}</button><button class="btn warn" data-act="del">${ic('trash')}Zbourat stanici</button>${lines.map(([Ln,k])=>`<button class="btn${S.rewire&&S.rewire.k===k?' on':''}" data-act="rewire" data-k="${k}" style="border-color:${Ln.c}">${ic('reroute')}${S.rewire&&S.rewire.k===k?'Klikni na jinou stanici…':`Přepojit linku ${Ln.l} jinam`}</button><button class="btn" data-act="unlink" data-k="${k}" style="border-color:${Ln.c}">${ic('unlink')}${isEnd(Ln,s.i)?`Zkrátit linku ${Ln.l}`:`Vyřadit z linky ${Ln.l}`}</button>`).join('')}${S.lines.slice(0,S.slots).map((Ln,k)=>[Ln,k]).filter(([Ln])=>Ln.stops.length>1&&!Ln.loop&&!Ln.stops.includes(s.i)).map(([Ln,k])=>`<button class="btn" data-act="join" data-k="${k}" style="border-color:${Ln.c}">${ic('link')}Napojit konec linky ${Ln.l}</button><button class="btn" data-act="ins" data-k="${k}" style="border-color:${Ln.c}">${ic('insert')}Vložit do linky ${Ln.l}</button>`).join('')}<button class="btn on" data-act="close">${ic('check')}Hotovo</button></div>
  ${s.nl>1?`<p><b>Přestupní uzel</b>: unese o ${10*(s.nl-1)} lidí víc a nastupuje se rychleji.</p>`:''}<p class="hint">Spletl ses? Tlačítko <b>Zpět</b> (Ctrl+Z) vrátí poslední změnu. Přepojit = linka pojede přes jinou stanici. Vyřadit = stanice zůstane, linka ji objede.</p>`;return}
const hs=null;
 if(hs){el.innerHTML=`<h3 class="ih">${ic('pin')}${esc(hs.name)}</h3><p>${esc(ctvAt(hs.x,hs.y))}</p><div class="stats"><span>${ic('home')}Bydlí v dosahu</span><b>${Math.round(hs.res).toLocaleString('cs')}</b><span>${ic('job')}Pracuje v dosahu</span><b>${Math.round(hs.job).toLocaleString('cs')}</b><span>${ic('people')}Čeká na nástupišti</span><b>${hs.wait.length}</b><span>${ic('route')}Linky</span><b>${S.lines.filter(Ln=>Ln.stops.includes(hs.i)).map(Ln=>Ln.l).join(', ')||'žádná'}</b></div>`;return}
 const leg=Object.values(CAT).map(([c,n])=>`<span><i class="dot" style="background:${c}"></i>${n}</span>`).join('');
 el.innerHTML=tool==='bull'?`<h3 class="ih">${ic('hammer')}Bourání</h3><p>Klikni na stanici a zbouráš ji (+5 mega). <b>Klikni na tunel metra</b> a linka může stanici vynechat, nebo se rozpojit. Klikni na hlavní ulici a místo ní vznikne bulvár se stromy a domy, víc lidí přesedne do metra a dostaneš love za pozemky.</p><p>Hlavní tah: +40 mega, hněv +30. Menší ulice: +15 až 25 mega. Hněv časem opadne, rychleji když lidi jezdí metrem. Když by přetekl přes 100 %, magistrát bourání nepovolí, dokud řidiči nevychladnou. Peníze ti nikdo nebere.</p>`
 :`${flowCard()}<h3 class="ih" style="margin-top:14px">${ic('help')}Jak na to</h3><p>Klikni do mapy = stanice. Táhni ze stanice na stanici = linka. Klikni na linku = nová stanice uprostřed úseku. Klikni na stanici = upravit, zbourat nebo vložit do jiné linky (přestup). Přibliž mapu a uvidíš brněnské dominanty. Nejvíc lidí bydlí v tmavě modrých místech, práce je v červených.</p><p>Stanic: <b>${S.st.filter(s=>!s.dead).length}</b></p><div class="leg">${leg}</div>`}
function netKmNow(){return S.lines.reduce((a,Ln)=>{const n=Ln.stops.length,m=Ln.loop?n:n-1;let t=0;for(let i=0;i<m;i++){const A=S.st[Ln.stops[i]],B=S.st[Ln.stops[(i+1)%n]];t+=Math.hypot(A.x-B.x,A.y-B.y)}return a+t/1000},0)}
function flowCard(){const fl=topFlows(5);const km=netKmNow();const eff=km?Math.round(S.trips.m/km):0;const R=routeScore(),bar=(n,v,c,t)=>`<div class="bar"><span>${n}</span><i><b style="width:${v}%;background:${c}"></b></i><em>${t??v}</em></div>`;
 const MM=metrics();return `${missionCard()}<div class="live"><span>${ic('star')}Průběžně <b>${MM.total}</b> bodů</span><small>${rank(MM.total)[0]}</small></div><div class="minicats">${CATS.slice(1).map(([k,n,i])=>`<span title="${n}">${ic(i)}<b>${MM.cat[k]}</b></span>`).join('')}</div><h3 class="ih">${ic('slime')}Skóre trasy <span class="big">${R.total}</span>/100</h3>${bar('Jezdí metrem',R.spN,'#22a447',R.sp+' %')}${bar('Pokrytí',R.cov,'#1f5fd1',R.cov+' %')}${bar('Efektivita',R.eff,'#ffb800')}${bar('Jako slizovka',R.match,'#e6a700')}
 <p class="hint">${!R.ready?'Slizovka zatím roste, postav aspoň 3 propojené stanice.':R.match<40?'Slizovka by vedla linky jinudy. Zapni „Slizovka“ a podívej se kudy.':'Tvoje síť sedí slizovce. Příroda souhlasí.'}</p>
 <div class="stats"><span>Spokojenost Brňáků</span><b>${Math.round(S.sat)} %</b><span>Jízdné letos</span><b>${Math.round(S.rinc)} mega</b><span>Cena jízdenky</span><b>×${(fare()*TS).toFixed(2)}</b><span>Dotace na konci kola</span><b>${subsidy()} mega</b></div>
 <h3 class="ih" style="margin-top:12px">${ic('flow')}Kam lidi nejvíc jezdí</h3>${fl.length?`<ol class="fl">${fl.map(f=>`<li><b>${esc(CTV[f.a].n)} ⇄ ${esc(CTV[f.b].n)}</b><span>${Math.round(f.v*.8)} cest/den · metrem ${Math.round(f.m/f.v*100)} %</span></li>`).join('')}</ol><p class="hint">Oranžové oblouky = lidi jedou autem, zelené = jezdí metrem. Postav linku tam, kde je oblouk nejtlustší a nejoranžovější.</p>`:'<p class="hint">Za chvíli se tu ukáže, mezi kterými čtvrtěmi lidi jezdí.</p>'}
 <div class="stats"><span>Efektivita sítě</span><b>${eff} cest/km</b><span>Pokrytí obyvatel</span><b>${coverage()} %</b></div>`}
function renderLed(){const d=day(),h=hour(),w=curW(),cal=calNow(),hh=String(h|0).padStart(2,'0'),mm=String((S.min%60)|0).padStart(2,'0');
 if(performance.now()-lastNews>8000){lastNews=performance.now();newsI=(newsI+1)%NEWS.length}
 const worst=S.st.filter(s=>!s.dead).sort((a,b)=>b.wait.length-a.wait.length)[0],evs=actEvents();
 const L=S.lines.map((Ln,k)=>[Ln,k]).filter(([Ln])=>Ln.stops.length>1).map(([Ln,k])=>{const tr=S.trains.filter(t=>t.line===Ln),pax=tr.reduce((a,t)=>a+t.pax.length,0),load=tr.length?pax/(tr.length*S.cap):0,wt=Ln.stops.reduce((a,i)=>a+S.st[i].wait.length,0),need=load>.8||wt>S.limit*.6*Math.max(1,Ln.stops.length/3);return{Ln,k,tr:tr.length,pax,load,wt,need}});
 const bar=v=>{const n=Math.round(Math.min(1,v)*8);return'█'.repeat(n)+'░'.repeat(8-n)},onT=L.reduce((a,x)=>a+x.pax,0),wAll=S.st.reduce((a,s2)=>a+(s2.dead?0:s2.wait.length),0);
 $('#led').innerHTML=`<div class="row hl"><span>BRNO ${cal.y}</span><span>${S.hold>0?cal.dm+'. ':''}${MES[cal.m].toUpperCase()}</span></div><div class="row"><span>${SN[cal.s].toUpperCase()} · ${WN[w.k]}</span><span>${Math.round(w.t)}°C · ${hh}:${mm}</span></div>${S.hold>0&&S.hol?`<div class="hol">★ ${esc(S.hol.n).toUpperCase()} ★</div><div class="news">${esc(S.hol.t)}</div>`:''}<hr>`+
  (L.length?`<div class="row dim"><span>LINKA  VYTÍŽENOST</span><span>VLAKY</span></div>`+L.map(x=>`<div class="lrow${x.need?' need':''}"><b class="lb" style="background:${x.Ln.c}">${x.Ln.l}</b><span class="lbar">${bar(x.load)}</span><span class="lpc">${Math.round(x.load*100)}%</span><span class="ltr">${x.tr}</span><button class="ladd" data-add="${x.k}" title="Přidat vlak na linku ${x.Ln.l} (${S.stock?'z depa':tPrice()+' mega'})">+</button></div><div class="lsub${x.need?' hl':' dim'}">${x.need?`▲ PŘIDEJ VLAK · ČEKÁ ${x.wt}`:`VEZE ${x.pax} · ČEKÁ ${x.wt}`}</div>`).join('')+`<hr><div class="row"><span>VE VLACÍCH</span><span class="hl">${onT}</span></div><div class="row"><span>NA NÁSTUPIŠTÍCH</span><span class="${wAll>S.limit?'hl':''}">${wAll}</span></div><div class="row"><span>V DEPU</span><span>${S.stock} vl.</span></div>`
  :`<div class="news">ZATÍM ŽÁDNÁ LINKA. TÁHNI ZE STANICE NA STANICI A TADY UVIDÍŠ, JAK JSOU VLAKY NACPANÉ.</div>`)+
  (evs.length?`<hr>`+evs.filter(e=>!e.doy).map(e=>`<div class="hl">AKCE: ${esc(e.n).toUpperCase()}</div>`).join(''):'')+(worst&&worst.wait.length?`<hr><div class="${worst.wait.length>S.limit?'hl':''}">NEJVÍC ČEKÁ: ${esc(worst.name).toUpperCase()} (${worst.wait.length})</div>`:'');
 $('#money').textContent=S.money|0;$('#year').textContent=cal.y;$('#clock').textContent=`${DN[d]} ${hh}:${mm}`;{const sp=$('#seasP'),key=cal.s+cal.m+(S.hold>0?'h':'');if(sp.dataset.k!==key){sp.dataset.k=key;sp.style.setProperty('--ac',SCOL[cal.s]);sp.innerHTML=ic(SIC[cal.s])+`<span>${S.hold>0?cal.dm+'. ':''}${MES[cal.m]}</span>`}}$('#split').textContent=split(S.trips)+' %';$('#anger').style.width=S.anger+'%';S.covC=coverage();$('#sat').style.width=Math.round(S.sat)+'%';$('#sat').parentElement.parentElement.title=`Spokojenost Brňáků ${Math.round(S.sat)} %, jízdenka ×${(fare()*TS).toFixed(2)}`}

/* ---------- ovládání ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function hitSt(p){let b=-1,bd=16;S.st.forEach((s,i)=>{if(s.dead)return;const q=w2s(s.x,s.y),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd){bd=d;b=i}});return b}
function hitStreet(p){const[x,y]=s2w(...p);let b=-1,bd=14/scale;for(const s of STREETS){if(S.removed.has(s.i)||!s.n)continue;const d=streetDist(s,x,y);if(d<bd){bd=d;b=s.i}}return b}
const isEnd=(Ln,s)=>Ln.stops.length&&!Ln.loop&&(Ln.stops[0]===s||Ln.stops[Ln.stops.length-1]===s);
let drag0=-1;
cv.addEventListener('pointerdown',e=>{drag0=-1;if(!S)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=pos(e);ptrs.set(e.pointerId,p);
 if(ptrs.size===2){if(drag&&drag.tx)txEnd();drag=null;const[a,b]=[...ptrs.values()];pan={pinch:Math.hypot(a[0]-b[0],a[1]-b[1]),moved:true};return}
 const s=tool==='build'&&S.moving<0&&!S.rewire?hitSt(p):-1;
 if(s>=0){drag0=s;const Ln=S.lines[S.sel];if(!Ln.stops.length||isEnd(Ln,s)){drag={line:S.sel,from:s,to:null};txBegin();drag.tx=1;return}
  let k=S.lines.findIndex((l,i)=>i<S.slots&&isEnd(l,s));if(k<0)k=S.lines.findIndex((l,i)=>i<S.slots&&!l.stops.length);
  if(k>=0){S.sel=k;renderChips();drag={line:k,from:s,to:null};txBegin();drag.tx=1;return}toast('Linku prodlužuj z konce. Nebo vyber jinou barvu.')}
 pan={sx:p[0],sy:p[1],cx,cy,moved:false}});
cv.addEventListener('pointermove',e=>{if(!S)return;const p=pos(e);hover.mx=p[0];hover.my=p[1];
 if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,p);
 if(pan&&pan.pinch&&ptrs.size===2){const[a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomAt(d/pan.pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);pan.pinch=d;return}
 if(pan&&!pan.pinch&&ptrs.size){const dx=p[0]-pan.sx,dy=p[1]-pan.sy;if(Math.abs(dx)+Math.abs(dy)>6)pan.moved=true;if(pan.moved){cx=pan.cx-dx/scale;cy=pan.cy-dy/scale;clampView()}return}
 const hs=hitSt(p);hover.st=hs;
 hover.street=tool==='bull'?hitStreet(p):-1;
 if(tool==='build'&&performance.now()-(hover.nt||0)>60){hover.nt=performance.now();const[wx,wy]=s2w(...p);let b=null,bd=Math.max(25,16/scale);for(const st of STREETS){if(!st.n)continue;const d=streetDist(st,wx,wy);if(d<bd){bd=d;b=st}}hover.sn=b?b.n:null;hover.sp=b;hover.cn=ctvAt(wx,wy)}
 if(drag){drag.to=p;if(hs>=0&&hs!==drag.from&&tryAdd(drag.line,drag.from,hs)){drag.from=hs;drag.added=true}}});
function up(e){if(!S)return;const p=pos(e);const had=ptrs.delete(e.pointerId);if(!had&&e.type!=='pointerup')return;txBegin();try{upIn(e,p)}finally{txEnd();if(drag&&drag.tx&&!ptrs.size){drag.tx=0;txEnd()}if(!ptrs.size){pan=null;drag=null}}}
function upIn(e,p){
 if(drag0>=0&&!(drag&&drag.added)&&hitSt(p)===drag0){S.selSt=drag0;S.moving=-1;renderInfo()}
 else if(pan&&!pan.moved&&!pan.pinch){if(tool==='build'&&S.rewire){const j=hitSt(p),r=S.rewire;S.rewire=null;if(j>=0&&j!==r.i){rewire(r.k,r.i,j);S.selSt=j}else toast('Přepojení zrušeno.');renderInfo()}else if(tool==='build'){if(S.moving>=0){moveStation(S.moving,...s2w(...p));renderInfo()}else if(S.selSt>=0){S.selSt=-1;renderInfo()}else{const sg=hitSeg(p);const ns=addStation(...s2w(...p));if(ns&&sg)insertInto(sg.k,sg.j,ns.i)}}else{const hsx=hitSt(p);if(hsx>=0)askDemolish(hsx);else{const sg=hitSeg(p);if(sg)askSeg(sg.k,sg.j);else{const st=hitStreet(p);if(st>=0)askBulldoze(st)}}}}
}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{hover.mx=null;hover.street=-1;hover.sn=null;hover.sp=null});
cv.addEventListener('wheel',e=>{e.preventDefault();const p=pos(e);zoomAt(Math.exp(-e.deltaY*.0015),...p)},{passive:false});
const modalOpen=()=>$('#modal').classList.contains('show');
function escape(){if(modalOpen()){const sb=$('#dbody .act.safe')||$('#dbody .act.esc');if(sb)sb.click();return}
 if(drag){if(drag.tx){drag.tx=0;txEnd()}drag=null;return}
 if(S.rewire||S.moving>=0){S.rewire=null;S.moving=-1;toast('Zrušeno.','x')}else if(S.selSt>=0)S.selSt=-1;else if(tool==='bull')setTool('build');else if(SL.show)$('#tSlime').click();
 renderInfo()}
function selLine(k){if(k>=S.slots){toast(`Linka ${S.lines[k].l} ještě není. Kup ji tlačítkem „+ Linka“ (${linePrice()} mega).`,'route');return}S.sel=k;renderChips();toast(`Kreslíš linku ${S.lines[k].l}.`,'route')}
function keyHelp(){const K=(k,t)=>`<div class="krow"><span>${k.split(' ').map(x=>`<kbd>${x}</kbd>`).join(' ')}</span><span>${t}</span></div>`;
 dlg('Klávesy',`<h2>Ovládání klávesnicí</h2><div class="keys"><div>${K('Esc','zrušit výběr, přesun, dialog')}${K('1 … 6','vybrat linku A–F')}${K('T','vlak navíc na vybranou linku')}${K('B','bourat / stavět')}${K('Ctrl Z','zpět')}${K('Mezerník','pauza')}${K('R','rychlost 1× → 2× → 3×')}</div><div>${K('M','přesunout vybranou stanici')}${K('P','přepojit linku jinam')}${K('V','vyřadit stanici z linky')}${K('Del','zbourat vybranou stanici')}${K('← ↑ → ↓','posun mapy')}${K('+ −','zoom')}${K('L','ukázat mapku metra')}${K('N','koupit novou linku')}${K('F H S','oblouky, lidi, slizovka')}</div></div>`,[{t:'Jasně',i:'check',k:'esc',f:()=>{}}])}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase(),c=e.code||'';
 if(e.key==='Escape'){if(S||modalOpen()){e.preventDefault();S?escape():(($('#dbody .act.safe')||$('#dbody .act.esc'))?.click())}return}
 if(!S||modalOpen()||e.altKey)return;
 if((e.metaKey||e.ctrlKey)&&(k==='z'||c==='KeyZ')){e.preventDefault();undo();return}if(e.metaKey||e.ctrlKey)return;
 const pan=(dx,dy)=>{cx+=dx*120/scale;cy+=dy*120/scale;clampView()};
 if(/^Digit[1-6]$/.test(c)||/^Numpad[1-6]$/.test(c))selLine(+c.slice(-1)-1);
 else if(e.key===' '){e.preventDefault();setSpeed(S.speed?0:1)}
 else if(k==='r'){const n={0:1,1:2,2:3,3:1}[S.speed]??1;setSpeed(n);toast(`Rychlost ${n}×`,'ff')}
 else if(k==='b')setTool(tool==='bull'?'build':'bull');
 else if(k==='t')buyTrain(S.sel);
 else if(k==='f')$('#tFlow').click();else if(k==='h')$('#tHeat').click();else if(k==='s')$('#tSlime').click();
 else if(k==='?'||(k===','&&e.shiftKey)||k==='k')keyHelp();
 else if(k==='u')undo();else if(k==='l')showMap();else if(k==='n')buyLine();
 else if((e.key==='Delete'||e.key==='Backspace')&&S.selSt>=0){e.preventDefault();askDemolish(S.selSt)}
 else if(k==='m'&&S.selSt>=0){S.rewire=null;S.moving=S.moving===S.selSt?-1:S.selSt;if(S.moving>=0)toast('Klikni do mapy, kam stanici přesunout. Esc = zrušit.','move');renderInfo()}
 else if((k==='p'||k==='v')&&S.selSt>=0){const i=S.selSt,ks=S.lines.map((L2,j)=>j).filter(j=>S.lines[j].stops.includes(i));if(!ks.length){toast('Stanice neleží na žádné lince.');return}const kk=ks.includes(S.sel)?S.sel:ks[0];
  if(k==='v'){unlink(kk,i);renderInfo()}else{S.moving=-1;S.rewire={k:kk,i};toast(`Klikni na stanici, přes kterou má linka ${S.lines[kk].l} jet. Esc = zrušit.`,'reroute');renderInfo()}}
 else if(e.key==='ArrowLeft'){e.preventDefault();pan(-1,0)}else if(e.key==='ArrowRight'){e.preventDefault();pan(1,0)}else if(e.key==='ArrowUp'){e.preventDefault();pan(0,-1)}else if(e.key==='ArrowDown'){e.preventDefault();pan(0,1)}
 else if(c==='Equal'||c==='NumpadAdd'||(e.key==='+'&&!c.startsWith('Digit')))zoomAt(1.3,W/2,H/2);
 else if(c==='Minus'||c==='NumpadSubtract'||e.key==='-')zoomAt(1/1.3,W/2,H/2)});

/* ---------- konec hry: plánek, slizovka, diplom ---------- */
/* BODOVÁNÍ: pět kategorií 0–100, průměr přes všechny pětiletky, ať se počítá celá hra, ne jen konec */
function jobCoverage(){let tot=0,cov=0;const con=S.st.filter(s=>!s.dead&&S.adj[s.i].length);for(let i=0;i<S.job.length;i++){if(!S.job[i])continue;tot+=S.job[i];const[x,y]=cellXY(i);if(con.some(s=>Math.hypot(s.x-x,s.y-y)<=R_CATCH))cov+=S.job[i]}return tot?Math.round(cov/tot*100):0}
function bulvKm(){let sv=0,un=0;for(const i of S.removed){const st=STREETS[i],km=(st.len||0)/1000;if(S.st.some(t=>!t.dead&&S.adj[t.i]&&S.adj[t.i].length&&streetDist(st,t.x,t.y)<700))sv+=km;else un+=km}return{sv,un}}
const sat01=(x,k)=>100*(1-Math.exp(-Math.max(0,x)/k)),avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,wavg=(H,f)=>{let s=0,w=0;H.forEach((h,i)=>{const v=f(h);if(v==null||isNaN(v))return;s+=v*(i+1);w+=i+1});return w?s/w:0};
const PPL=60; // jedna simulovaná cesta ≈ tolik skutečných lidí za den
function metrics(){const now={sp:split(S.trips),cov:coverage(),jcov:jobCoverage(),km:netKmNow(),del:S.rdel,park:S.rpark,sat:S.acc.t?S.acc.sat/S.acc.t:S.sat,ang:S.acc.t?S.acc.anger/S.acc.t:S.anger},H=S.run||!S.hist.length?[...S.hist,now]:S.hist;
 const covW=wavg(H,h=>h.cov),jcW=wavg(H,h=>h.jcov??h.cov),obs=.65*covW+.35*jcW,spRaw=wavg(H,h=>h.sp),met=Math.min(100,spRaw/45*100);
 const effRaw=wavg(H,h=>h.km>0?h.del/TS/h.km:null),eff=sat01(effRaw,EFFK);
 const satAvg=wavg(H,h=>h.sat??S.sat),angAvg=wavg(H,h=>h.ang??h.anger),guP=S.del+S.gu?S.gu/(S.del+S.gu)*100:0,spo=Math.max(0,satAvg-Math.min(25,guP*.8));
 const bk=bulvKm(),parkDay=wavg(H,h=>h.park||0)/7/TS*PPL/1.3,mes=.55*sat01(bk.sv+.3*bk.un,4)+.25*sat01(parkDay,PARKK)+.2*(100-angAvg);
 const cat={obs,met,eff,spo,mes},W={obs:.22,met:.22,eff:.16,spo:.18,mes:.22};for(const k in cat)cat[k]=Math.max(0,Math.min(100,Math.round(cat[k])));let base=0;for(const k in W)base+=W[k]*cat[k];
 // stejný vzorec přepočítává server (supabase/010-metro-zebricek.sql)
 const mn=Math.min(...Object.values(cat)),bal=.8+.2*mn/100,sites=Math.min(20,S.sites.filter(x=>x.served).length),total=Math.round(base*10*bal)+sites*10;
 const carsDay=Math.round(wavg(H,h=>h.del||0)/7/TS*PPL/1.3);
 return{total,cat,bal:Math.round(bal*100),sites,raw:{sp:Math.round(spRaw),eff:Math.round(effRaw),sat:Math.round(satAvg),anger:Math.round(angAvg),gu:Math.round(guP),bulv:+bk.sv.toFixed(1),bulvUn:+bk.un.toFixed(1),park:Math.round(parkDay),cars:carsDay,cov:Math.round(covW),jcov:Math.round(jcW)}}}
const EFFK=40,PARKK=6000;
function score(){return metrics().total}
function oldScore(){const last=S.hist[S.hist.length-1]||{sp:0,cov:0};const rs=S.hist.length?S.hist.reduce((a,h)=>a+(h.rs||0),0)/S.hist.length:0;return Math.round(S.del*1+split(S.tripsAll)*40+coverage()*25+S.removed.size*30+rs*30+S.sites.filter(x=>x.served).length*150+(S.hist.length>=YEARS.length?800:0))}
function rank(sc){return sc>=800?['Nejlepší metrista ve štatlu','Generální ředitel brněnského metra']:sc>=650?['Mistr podzemí','Praha už tuší, kde je Brno']:sc>=500?['Čestný metrař','Slušná hokna, magistrát zve na škopek']:sc>=350?['Výpravčí','Metro jede, Brňáci kývou']:['Učeň podzemí','Začátek je vždycky v kolóně']}
function usedLines(){return S.lines.filter(Ln=>Ln.stops.length>1)}
/* ŽEBŘÍČEK BRNA: Supabase (veřejný publishable klíč, zápis jen přes funkci metro_submit s kontrolou) */
const SB_URL='https://amicbpzwygbyvntxcukv.supabase.co',SB_KEY='sb_publishable_po2iteib9sZm9Php9aBXkg_l8Ktp2mi',SBH={apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'};
const GCOL={t:'total',obs:'obs',met:'met',eff:'eff',spo:'spo',mes:'mes'};
async function gbFetch(cat){const r=await fetch(`${SB_URL}/rest/v1/metro_scores?select=run_id,name,total,obs,met,eff,spo,mes,stations,km,lines,bulv,created_at&order=${GCOL[cat]}.desc,created_at.asc&limit=10`,{headers:SBH});if(!r.ok)throw new Error(r.status);
 return(await r.json()).map(x=>({id:x.run_id,n:x.name,d:x.created_at.slice(0,10),t:x.total,c:{obs:x.obs,met:x.met,eff:x.eff,spo:x.spo,mes:x.mes},st:x.stations,km:+x.km,ln:x.lines,bulv:+x.bulv}))}
async function gbSubmit(m,name,netKm){const r=await fetch(`${SB_URL}/rest/v1/rpc/metro_submit`,{method:'POST',headers:SBH,body:JSON.stringify({p_run:S.runId,p_name:name,p_total:m.total,p_obs:m.cat.obs,p_met:m.cat.met,p_eff:m.cat.eff,p_spo:m.cat.spo,p_mes:m.cat.mes,p_sites:m.sites,p_stations:S.st.filter(x=>!x.dead).length,p_km:+netKm.toFixed(1),p_lines:usedLines().length,p_bulv:m.raw.bulv})});
 if(!r.ok){let j={};try{j=await r.json()}catch(e){}const err=new Error(j.code==='P0001'&&j.message?j.message:r.status===404||j.code==='PGRST202'?'žebříček Brna ještě není zapojený.':'žebříček Brna je teď nedostupný, zkus to za chvíli.');throw err}}
/* ŽEBŘÍČEK v tomhle prohlížeči (localStorage) */
const LBK='metro-zebricek-v1',CATS=[['t','Celkem','star'],['obs','Obslužnost','pin'],['met','Metrem místo auta','metro'],['eff','Efektivita','bolt'],['spo','Spokojenost','smile'],['mes','Město pro lidi','home']];
const lbLoad=()=>{try{return JSON.parse(localStorage.getItem(LBK)||'[]')}catch(e){return[]}},lbSave=a=>{try{localStorage.setItem(LBK,JSON.stringify(a.sort((x,y)=>y.t-x.t).slice(0,60)))}catch(e){}};
function lbRecord(m,name,netKm){const a=lbLoad();let e=a.find(x=>x.id===S.runId);if(!e){e={id:S.runId};a.push(e)}Object.assign(e,{n:(name||'Anonymní metrař').slice(0,40),d:new Date().toISOString().slice(0,10),t:m.total,c:m.cat,st:S.st.filter(x=>!x.dead).length,km:+netKm.toFixed(1),ln:usedLines().length,bulv:m.raw.bulv});lbSave(a);return e}
function lbHtml(cat,list){const a=list||lbLoad(),v=e=>cat==='t'?e.t:e.c[cat];const rows=a.slice().sort((x,y)=>v(y)-v(x)).slice(0,10);
 return rows.length?`<ol class="lb">${rows.map((e,i)=>`<li class="${e.id===S.runId?'me':''}"><span class="lbp">${i+1}.</span><span class="lbn">${esc(e.n)}<small>${e.d} · ${e.st} ${e.st===1?'stanice':e.st>1&&e.st<5?'stanice':'stanic'} · ${e.km} km · ${e.ln} ${e.ln===1?'linka':e.ln>1&&e.ln<5?'linky':'linek'}${e.bulv?` · ${e.bulv} km bulvárů`:''}</small></span><b>${v(e)}${cat==='t'?'':'/100'}</b></li>`).join('')}</ol>`:'<p class="hint">Zatím prázdno.</p>'}
function scoreHtml(m){const R=m.raw,C=[
 ['obs','Obslužnost',`${R.cov} % Brňáků a ${R.jcov} % pracovních míst má stanici do 10 minut pěšky.`],
 ['met','Metrem místo auta',`${R.sp} % cest napříč Brnem jede metrem (strop hodnocení je 45 %).`],
 ['eff','Efektivita',`${R.eff} cest na kilometr tunelu za týden. Metro do polí body nepřinese.`],
 ['spo','Spokojenost',`Průměrná spokojenost ${R.sat} %${R.gu?`, ${R.gu} % lidí to na přeplněném nástupišti vzdalo`:''}.`],
 ['mes','Město pro lidi',`${R.bulv} km bulvárů u metra${R.bulvUn?` (+${R.bulvUn} km bez metra, ty se počítají jen napůl)`:''}, ~${R.park.toLocaleString('cs')} volných parkovacích míst denně, hněv řidičů v průměru ${R.anger} %.`]];
 return `<div class="scorebox"><div class="sctot"><b>${m.total}</b><span>bodů z 1000</span></div><div class="scsub"><p>Body jsou vážený průměr pěti kategorií přes všechny pětiletky (pozdější váží víc). Kdo jednu kategorii úplně zanedbá, přijde o až 20 % (vyváženost ${m.bal} %).${m.sites?` Bonus +${m.sites*10} za ${m.sites} ${m.sites===1?'čtvrť':m.sites<5?'čtvrti':'čtvrtí'}, kam metro dojelo včas.`:''}</p>
 <p class="big2">Z ulic denně zmizelo ~${R.cars.toLocaleString('cs')} aut.</p></div></div>
 <div class="scats">${C.map(([k,n,t])=>`<div class="scat"><div class="scath">${ic(CATS.find(c=>c[0]===k)[2])}<span>${n}</span><b>${m.cat[k]}</b></div><i><b style="width:${m.cat[k]}%"></b></i><p>${t}</p></div>`).join('')}</div>`}
function showEnd(won){clearSave();if(S)S.over=true;
 if(!S.runId)S.runId=Date.now().toString(36)+Math.random().toString(36).slice(2,6);const M=metrics(),sc=M.total,[title,sub]=rank(sc),ul=usedLines(),netKm=ul.reduce((a,Ln)=>{const n=Ln.stops.length,m=Ln.loop?n:n-1;let s=0;for(let i=0;i<m;i++){const A=S.st[Ln.stops[i]],B=S.st[Ln.stops[(i+1)%n]];s+=Math.hypot(A.x-B.x,A.y-B.y)}return a+s/1000},0);
 let nm='';try{nm=localStorage.getItem('metro-name')||''}catch(e){}
 $('#endin').innerHTML=`${won?(()=>{const[e1,e2,e3]=endingFor(sc);return`<div class="ending"><small>Brněnský večerník · inspekce z Prahy</small><img src="assets/${e3}.webp" alt=""><b>${e1}</b><p>${e2}</p></div>`})():''}<h2>${won?'Rok 2040: Brno má metro!':'Konec jízdy, ale plánek zůstává'}</h2><p>${won?'Teda aspoň tady. ':''}Tohle je síť, kterou jsi vymyslel. Vytiskni si ji, pošli ji na magistrát, nebo aspoň babičce do Líšně.</p>
 <div class="kpis"><div class="kpi"><b>${S.del.toLocaleString('cs')}</b><span>odvezených lidí</span></div><div class="kpi"><b>${split(S.tripsAll)} %</b><span>cest metrem místo auta</span></div><div class="kpi"><b>${coverage()} %</b><span>Brňáků má stanici za rohem</span></div><div class="kpi"><b>${netKm.toFixed(1)} km</b><span>tunelů, ${S.st.length} stanic</span></div><div class="kpi"><b>${S.removed.size}</b><span>zbouraných silnic</span></div></div>
 <h3>Hodnocení sítě</h3>${scoreHtml(M)}
 <h3>Žebříček</h3><div class="lbsend"><input id="nm2" maxlength="40" placeholder="Tvoje jméno do žebříčku" value="${esc(nm)}"><button class="btn on" id="gbSend">${ic('flag')}Poslat do žebříčku Brna</button><span id="gbMsg" class="hint"></span></div>
 <div class="lbsrc"><button class="btn on" data-src="g">${ic('map')}Celé Brno</button><button class="btn" data-src="l">${ic('home')}Tenhle prohlížeč</button></div>
 <div class="lbtabs">${CATS.map(([k,n,i],j)=>`<button class="btn${j?'':' on'}" data-lb="${k}">${ic(i)}${n}</button>`).join('')}</div><div id="lbList"><p class="hint">Načítám žebříček Brna…</p></div><p class="hint">Do žebříčku Brna se výsledek pošle, až klikneš na tlačítko. Jméno uvidí všichni.</p>
 <h3>Tvůj plánek metra</h3><canvas id="plan" width="1600" height="1000"></canvas>
 <h3>Co by postavila slizovka</h3><div class="two"><canvas id="slime" width="900" height="640"></canvas><div class="card" id="slimeTxt"><h3>Hlenka Physarum</h3><p>V Tokiu vědci rozsypali ovesné vločky podle měst kolem Tokia a nechali slizovku hledat cestu. Vyrostla jí síť skoro stejná jako skutečná železnice.</p><p>Tady dostala tvoje stanice a hustotu lidí. Počítám…</p></div></div>
 <h3>Diplom</h3><div class="namebox"><input id="nm" maxlength="40" placeholder="Tvoje jméno na diplom" value="${esc(nm)}"><button class="btn" id="saveD">${ic('dl')}Uložit diplom jako obrázek</button><button class="btn" id="saveP">${ic('map')}Uložit plánek</button><button class="btn on" id="again">${ic('again')}Hrát znovu</button></div>
 <canvas id="dip" width="1600" height="1130"></canvas><img id="saved" alt="Uložený obrázek">`;
 $('#end').classList.add('show');$('#end').scrollTop=0;
 const plan=$('#plan');drawPlan(plan);runSlime($('#slime'),netKm);
 const dip=$('#dip'),redraw=()=>drawDiploma(dip,plan,$('#nm').value.trim(),title,sub,sc,netKm);redraw();
 lbRecord(M,nm,netKm);let sent=false;const lbCat=()=>$('.lbtabs .on')?.dataset.lb||'t',lbSrc=()=>$('.lbsrc .on')?.dataset.src||'g';
 async function lbShow(){const cat=lbCat(),src=lbSrc(),el=$('#lbList');if(src==='l'){el.innerHTML=lbHtml(cat);return}el.innerHTML='<p class="hint">Načítám žebříček Brna…</p>';
  try{const g=await gbFetch(cat);if(lbCat()===cat&&lbSrc()==='g')el.innerHTML=g.length?lbHtml(cat,g):'<p class="hint">Žebříček Brna je zatím prázdný. Buď první!</p>'}catch(e){if(lbSrc()==='g')el.innerHTML='<p class="hint">Žebříček Brna je teď nedostupný. Ukazuju výsledky z tohohle prohlížeče.</p>'+lbHtml(cat)}}
 document.querySelectorAll('.lbtabs .btn').forEach(b=>b.onclick=()=>{document.querySelectorAll('.lbtabs .btn').forEach(x=>x.classList.toggle('on',x===b));lbShow()});
 document.querySelectorAll('.lbsrc .btn').forEach(b=>b.onclick=()=>{document.querySelectorAll('.lbsrc .btn').forEach(x=>x.classList.toggle('on',x===b));lbShow()});lbShow();
 const setName=v=>{try{localStorage.setItem('metro-name',v)}catch(e){}redraw();lbRecord(M,v.trim(),netKm);if(lbSrc()==='l')lbShow();if(sent)$('#gbSend').lastChild.textContent='Změnit jméno v žebříčku'};
 $('#nm').oninput=()=>{$('#nm2').value=$('#nm').value;setName($('#nm').value)};$('#nm2').oninput=()=>{$('#nm').value=$('#nm2').value;setName($('#nm2').value)};
 $('#gbSend').onclick=async()=>{const n=$('#nm2').value.trim();if(!n){$('#gbMsg').textContent='Napiš jméno, ať víme, kdo je metrař.';$('#nm2').focus();return}const b=$('#gbSend');b.disabled=true;$('#gbMsg').textContent='Posílám…';
  try{await gbSubmit(M,n,netKm).catch(e=>{throw e instanceof TypeError?new Error('žebříček Brna je teď nedostupný, zkus to za chvíli.'):e});sent=true;$('#gbMsg').textContent=`Hotovo! ${n} je v žebříčku Brna.`;b.lastChild.textContent='Změnit jméno v žebříčku';document.querySelectorAll('.lbsrc .btn').forEach(x=>x.classList.toggle('on',x.dataset.src==='g'));lbShow()}
  catch(e){$('#gbMsg').textContent='Nepovedlo se: '+e.message}finally{b.disabled=false}};
 $('#saveD').onclick=()=>save(dip,'diplom-metro-ve-statlu.png');$('#saveP').onclick=()=>save(plan,'planek-metro-brno.png');$('#again').onclick=start;
}
function showMap(){if(!usedLines().length){toast('Zatím nemáš žádnou linku. Táhni ze stanice na stanici.','map');return}const c=document.createElement('canvas');c.width=1600;c.height=1000;drawPlan(c);
 dlg('Tvoje mapka metra',`<div class="mapwrap"></div><p class="hint">Takhle by vypadal plánek ve vagonu. Linky, přestupy a konečné, Brno ${curYear()}.</p>`,[{t:'Stáhnout PNG',d:'planek-metro-brno.png',i:'dl',k:'gift',f:()=>save(c,`planek-metro-brno-${curYear()}.png`)},{t:'Zavřít',d:'Hraje se dál',i:'x',k:'esc',f:()=>{}}]);$('#modal .dlg').classList.add('wide');$('#dbody .mapwrap').appendChild(c)}
function save(c,name){const url=c.toDataURL('image/png');const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();const im=$('#saved');if(im){im.src=url;im.style.display='block'}toast('Pokud se stahování nespustí, podrž prst nebo klikni pravým na obrázek dole.')}
function schematic(Wc,Hc,m){
 const ids=[...new Set(usedLines().flatMap(Ln=>Ln.stops))];if(!ids.length)return{pos:{},T:null};
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;ids.forEach(i=>{const s=S.st[i];x0=Math.min(x0,s.x);y0=Math.min(y0,s.y);x1=Math.max(x1,s.x);y1=Math.max(y1,s.y)});
 const k=Math.min((Wc-2*m)/Math.max(1,x1-x0),(Hc-2*m)/Math.max(1,y1-y0)),ox=(Wc-(x1-x0)*k)/2,oy=(Hc-(y1-y0)*k)/2,g=40;
 const T0=(x,y)=>[ox+(x-x0)*k,oy+(y-y0)*k];
 // rybí oko: hustý střed se roztáhne, okraje se stáhnou (jako skutečné plánky metra)
 const P=ids.map(i=>T0(S.st[i].x,S.st[i].y)),med=a=>a.slice().sort((p,q)=>p-q)[a.length>>1],cx=med(P.map(p=>p[0])),cy=med(P.map(p=>p[1]));
 const R=Math.max(1,...P.map(p=>Math.hypot(p[0]-cx,p[1]-cy))),EXP=ids.length>12?.6:.8;
 const fe=(x,y)=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(!d)return[x,y];const f=R*Math.pow(d/R,EXP)/d;return[cx+dx*f,cy+dy*f]};
 let Q=P.map(p=>fe(...p));
 // přizpůsobit plátnu
 let FT=[0,0,1,0,0];const fit=()=>{let a0=1e9,b0=1e9,a1=-1e9,b1=-1e9;Q.forEach(([x,y])=>{a0=Math.min(a0,x);b0=Math.min(b0,y);a1=Math.max(a1,x);b1=Math.max(b1,y)});const ky=Math.min((Wc-2*m)/Math.max(1,a1-a0),(Hc-2*m)/Math.max(1,b1-b0)),kk=Math.min((Wc-2*m)/Math.max(1,a1-a0),ky*1.5),qx=(Wc-(a1-a0)*kk)/2,qy=(Hc-(b1-b0)*ky)/2;FT=[a0,b0,kk,qx,qy,FT,ky];Q=Q.map(([x,y])=>[qx+(x-a0)*kk,qy+(y-b0)*ky])};
 fit();
 // odpudit stanice, které jsou moc blízko
 const MIN=Math.min(90,Math.max(52,Math.sqrt((Wc-2*m)*(Hc-2*m)/ids.length)*.55));
 for(let it=0;it<80;it++){let moved=0;for(let a2=0;a2<Q.length;a2++)for(let b2=a2+1;b2<Q.length;b2++){const dx=Q[b2][0]-Q[a2][0],dy=Q[b2][1]-Q[a2][1],d=Math.hypot(dx,dy)||.01;if(d<MIN){const push=(MIN-d)/2,ux=dx/d,uy=dy/d;Q[a2][0]-=ux*push;Q[a2][1]-=uy*push;Q[b2][0]+=ux*push;Q[b2][1]+=uy*push;moved++}}if(!moved)break}
 fit();
 // řeky jen jako podklad: stejné rybí oko a oba fity (odpuzování stanic už ne)
 const F2=FT,F1=FT[5],ap=(F,[x,y])=>[F[3]+(x-F[0])*F[2],F[4]+(y-F[1])*F[6]];
 const T=(x,y)=>ap(F2,ap(F1,fe(...T0(x,y)))),pos={},taken=new Set();
 const order=ids.map((i,j)=>j).sort((a2,b2)=>S.st[ids[b2]].res-S.st[ids[a2]].res);
 order.forEach(j=>{const i=ids[j],[x,y]=Q[j];let gx=Math.round(x/g),gy=Math.round(y/g);
  outer:for(let r=0;r<8;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(!taken.has((gx+dx)+','+(gy+dy))){gx+=dx;gy+=dy;break outer}}
  taken.add(gx+','+gy);pos[i]=[gx*g,gy*g]});
 return{pos,T}}
function octi(a,b){const dx=b[0]-a[0],dy=b[1]-a[1],ax=Math.abs(dx),ay=Math.abs(dy);if(ax===ay||!ax||!ay)return[a,b];return ax>ay?[a,[a[0]+Math.sign(dx)*(ax-ay),a[1]],b]:[a,[a[0],a[1]+Math.sign(dy)*(ay-ax)],b]}
function drawPlan(c){const g=c.getContext('2d'),Wc=c.width,Hc=c.height;g.fillStyle='#1b2033';g.fillRect(0,0,Wc,Hc);
 const{pos,T}=schematic(Wc,Hc-120,130);g.save();g.translate(0,70);
 if(T){g.strokeStyle='rgba(110,170,230,.12)';g.lineWidth=18;g.lineCap='round';g.lineJoin='round';for(const r of RIVERS){if(!/Svratka|Svitava/.test(r.n))continue;g.beginPath();r.p.forEach((p,k)=>{const q=T(...p);k?g.lineTo(...q):g.moveTo(...q)});g.stroke()}}
 const ul=usedLines();ul.forEach(Ln=>{const k=S.lines.indexOf(Ln),o=offFor(k)*2.2,n=Ln.stops.length,m=Ln.loop?n:n-1;g.strokeStyle=Ln.c;g.lineWidth=14;g.lineCap='round';g.lineJoin='round';g.beginPath();
  for(let i=0;i<m;i++){const a=pos[Ln.stops[i]],b=pos[Ln.stops[(i+1)%n]];const pts=octi(a,b);const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;const ox=-dy/l*o,oy=dx/l*o;pts.forEach((p,j)=>{(i===0&&j===0)||j>0?(i===0&&j===0?g.moveTo(p[0]+ox,p[1]+oy):g.lineTo(p[0]+ox,p[1]+oy)):0})}g.stroke()});
 const ids=Object.keys(pos).map(Number);g.textBaseline='middle';
 const nlOf=i=>ul.filter(Ln=>Ln.stops.includes(i)).length,isTerm=i=>ul.some(Ln=>!Ln.loop&&(Ln.stops[0]===i||Ln.stops[Ln.stops.length-1]===i));
 // překážky: stanice, odznaky konečných, nadpis, legenda (v souřadnicích po translate(0,70))
 const obs=[],segs=[],placed=[];
 ids.forEach(i=>{const[x,y]=pos[i],r=(nlOf(i)>1?15:9)+3;obs.push([x-r,y-r,x+r,y+r])});
 ul.forEach(Ln=>{if(!Ln.loop)[Ln.stops[0],Ln.stops[Ln.stops.length-1]].forEach(i=>{const[x,y]=pos[i];obs.push([x-20,y+20,x+20,y+60])})});
 obs.push([40,30-70,560,125-70]);obs.push([40,Hc-60-ul.length*34-70,470,Hc-70]);obs.push([Wc-560,Hc-45-70,Wc,Hc-70]);
 ul.forEach(Ln=>{const k=S.lines.indexOf(Ln),o=offFor(k)*2.2,n=Ln.stops.length,m=Ln.loop?n:n-1;for(let i=0;i<m;i++){const a=pos[Ln.stops[i]],b=pos[Ln.stops[(i+1)%n]],pts=octi(a,b),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ox=-dy/l*o,oy=dx/l*o;
  for(let j=1;j<pts.length;j++)segs.push([pts[j-1][0]+ox,pts[j-1][1]+oy,pts[j][0]+ox,pts[j][1]+oy])}});
 const ovl=(A,B)=>Math.max(0,Math.min(A[2],B[2])-Math.max(A[0],B[0]))*Math.max(0,Math.min(A[3],B[3])-Math.max(A[1],B[1]));
 const segHit=(q,R)=>{let t0=0,t1=1;const dx=q[2]-q[0],dy=q[3]-q[1],P=[-dx,dx,-dy,dy],Q=[q[0]-R[0],R[2]-q[0],q[1]-R[1],R[3]-q[1]];for(let k=0;k<4;k++){if(!P[k]){if(Q[k]<0)return false}else{const t=Q[k]/P[k];if(P[k]<0){if(t>t1)return false;if(t>t0)t0=t}else{if(t<t0)return false;if(t<t1)t1=t}}}return true};
 const DIRS=[[1,0],[-1,0],[1,-1],[1,1],[-1,-1],[-1,1],[0,-1],[0,1]];
 const order=ids.slice().sort((a,b)=>(isTerm(b)*2+(nlOf(b)>1))-(isTerm(a)*2+(nlOf(a)>1)));
 const labels=[];
 order.forEach(i=>{const[x,y]=pos[i],term=isTerm(i),r=nlOf(i)>1?15:9,name=S.st[i].name;let best=null;
  for(const fs of term?[26,21,17]:nlOf(i)>1?[21,17,14]:[19,16,14]){g.font=`${term?900:700} ${fs}px "Fira Sans Condensed",sans-serif`;const w=g.measureText(name).width,h=fs*1.05;
   for(const dist of[r+9,r+30])DIRS.forEach(([dx,dy],di)=>{const d=dx&&dy?dist*.8:dist,ax=x+dx*d,ay=y+dy*d,x0=dx>0?ax:dx<0?ax-w:ax-w/2,y0=dy>0?ay:dy<0?ay-h:ay-h/2,R=[x0-3,y0-2,x0+w+3,y0+h+2];
    let c=di*2+(dist>r+9?25:0)+(term?(26-fs)*4:(19-fs)*8);
    if(R[0]<12||R[2]>Wc-12||R[1]<-62||R[3]>Hc-80)c+=5000;
    for(const B of placed)c+=ovl(R,B)*20;for(const B of obs)c+=ovl(R,B)*20;for(const q of segs)if(segHit(q,R))c+=60;
    if(!best||c<best.c)best={c,x0,y:y0+h/2,f:g.font,R}})
   if(best.c<100)break}
  // když se jméno nikam nevejde, obyčejná stanice ho vynechá (přestupy a konečné ho mají vždy)
  if(best.c>=400&&!term&&nlOf(i)<2)return;placed.push(best.R);labels.push([name,best])});
 ids.forEach(i=>{const[x,y]=pos[i],nl=nlOf(i);g.fillStyle='#fff';g.strokeStyle='#1b2033';g.lineWidth=4;g.beginPath();g.arc(x,y,nl>1?15:9,0,6.283);g.fill();g.stroke();if(nl>1){g.fillStyle='#1b2033';g.beginPath();g.arc(x,y,5,0,6.283);g.fill()}});
 ul.forEach(Ln=>{if(Ln.loop)return;[Ln.stops[0],Ln.stops[Ln.stops.length-1]].forEach(i=>{const[x,y]=pos[i];g.fillStyle=Ln.c;g.beginPath();g.roundRect(x-18,y+22,36,36,8);g.fill();g.fillStyle='#fff';g.font='900 26px "Fira Sans Condensed"';g.textAlign='center';g.fillText(Ln.l,x,y+41)})});
 g.textAlign='left';g.lineJoin='round';labels.forEach(([name,b])=>{g.font=b.f;g.strokeStyle='#1b2033';g.lineWidth=7;g.strokeText(name,b.x0,b.y);g.fillStyle='#fff';g.fillText(name,b.x0,b.y)});
 g.restore();g.fillStyle='#e30613';g.beginPath();g.roundRect(48,40,76,76,14);g.fill();g.fillStyle='#fff';g.font='900 58px "Fira Sans Condensed"';g.textAlign='center';g.textBaseline='middle';g.fillText('M',86,80);
 g.textAlign='left';g.font='900 64px "Fira Sans Condensed"';g.fillText('Brno',142,72);g.font='600 22px "Fira Sans"';g.fillStyle='#aab3cc';g.fillText(`Plán sítě metra, rok ${YEARS[Math.min(S.round,YEARS.length-1)]+(S.hist.length>=YEARS.length?5:0)} · ${S.st.length} stanic`,144,112);
 let ly=Hc-40-ul.length*34;ul.forEach(Ln=>{g.fillStyle=Ln.c;g.beginPath();g.roundRect(48,ly-14,34,28,6);g.fill();g.fillStyle='#fff';g.font='900 20px "Fira Sans Condensed"';g.textAlign='center';g.fillText(Ln.l,65,ly+1);g.textAlign='left';g.font='600 20px "Fira Sans"';
  g.fillText(Ln.loop?`Okružní: ${S.st[Ln.stops[0]].name}`:`${S.st[Ln.stops[0]].name} – ${S.st[Ln.stops[Ln.stops.length-1]].name}`,94,ly+1);ly+=34});
 g.font='500 15px "Fira Sans"';g.fillStyle='#6f7894';g.textAlign='right';g.fillText('Metro ve štatlu · podklad © OpenStreetMap contributors',Wc-30,Hc-24);if(!ul.length){g.fillStyle='#fff';g.font='800 40px "Fira Sans Condensed"';g.textAlign='center';g.fillText('Žádná linka. Brno zůstalo v koloně.',Wc/2,Hc/2)}}
function runSlime(c,netKm){const g=c.getContext('2d'),Wc=c.width,Hc=c.height;const nodes=S.st.filter(s=>S.adj[s.i].length);const txt=$('#slimeTxt');
 if(nodes.length<3){g.fillStyle='#1b2033';g.fillRect(0,0,Wc,Hc);g.fillStyle='#ffd23f';g.font='800 30px "Fira Sans Condensed"';g.textAlign='center';g.fillText('Slizovka potřebuje aspoň 3 stanice.',Wc/2,Hc/2);return}
 const N=nodes.length,E=[],seen=new Set();nodes.forEach((a,i)=>{nodes.map((b,j)=>[j,Math.hypot(a.x-b.x,a.y-b.y)]).filter(x=>x[0]!==i).sort((p,q)=>p[1]-q[1]).slice(0,5).forEach(([j,d])=>{const k=i<j?i+','+j:j+','+i;if(!seen.has(k)){seen.add(k);E.push({a:Math.min(i,j),b:Math.max(i,j),L:d/1000,D:1})}})});
 const wt=nodes.map(s=>s.res+s.job*.8+1),wsum=wt.reduce((a,b)=>a+b,0),pick=()=>{let r=Math.random()*wsum;for(let i=0;i<N;i++){r-=wt[i];if(r<=0)return i}return N-1};
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;nodes.forEach(s=>{x0=Math.min(x0,s.x);y0=Math.min(y0,s.y);x1=Math.max(x1,s.x);y1=Math.max(y1,s.y)});const k=Math.min((Wc-80)/Math.max(1,x1-x0),(Hc-80)/Math.max(1,y1-y0)),ox=(Wc-(x1-x0)*k)/2,oy=(Hc-(y1-y0)*k)/2,T=s=>[ox+(s.x-x0)*k,oy+(s.y-y0)*k];
 function iter(){const s=pick();let t=pick();if(t===s)t=(s+1)%N;const A=Array.from({length:N},()=>new Float64Array(N+1));E.forEach(e=>{const cnd=e.D/e.L;A[e.a][e.a]+=cnd;A[e.b][e.b]+=cnd;A[e.a][e.b]-=cnd;A[e.b][e.a]-=cnd});A[s][N]=1;A[t].fill(0);A[t][t]=1;A[t][N]=0;
  for(let i=0;i<N;i++){let p=i;for(let r=i+1;r<N;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];const v=A[i][i]||1e-9;for(let r=0;r<N;r++){if(r===i)continue;const f=A[r][i]/v;if(f)for(let cc=i;cc<=N;cc++)A[r][cc]-=f*A[i][cc]}}
  const pr=A.map((row,i)=>row[N]/(row[i]||1e-9));E.forEach(e=>{const Q=Math.abs(e.D/e.L*(pr[e.a]-pr[e.b]));const f=Q**1.6/(1+Q**1.6);e.D+=.12*(f-e.D);e.D=Math.max(1e-4,e.D)})}
 let it=0;const total=420;function frame(){for(let j=0;j<8&&it<total;j++,it++)iter();g.fillStyle='#1b2033';g.fillRect(0,0,Wc,Hc);
  const mx2=Math.max(...E.map(e=>e.D));E.forEach(e=>{const a=T(nodes[e.a]),b=T(nodes[e.b]),v=e.D/mx2;if(v<.04)return;g.strokeStyle=`rgba(255,210,63,${Math.min(1,.15+v)})`;g.lineWidth=2+v*14;g.lineCap='round';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()});
  nodes.forEach(s=>{const[x,y]=T(s);g.fillStyle='#fff8d0';g.beginPath();g.arc(x,y,5+Math.sqrt(s.res)/18,0,6.283);g.fill()});
  g.fillStyle='#ffd23f';g.font='800 22px "Fira Sans Condensed"';g.textAlign='left';g.fillText(it<total?`Slizovka roste… ${Math.round(it/total*100)} %`:'Slizovka hotová',20,32);
  if(it<total)requestAnimationFrame(frame);else{const kept=E.filter(e=>e.D/mx2>=.12),km=kept.reduce((a,e)=>a+e.L,0);const sameKm=Math.abs(km-netKm)/Math.max(km,netKm)<.2;
   txt.innerHTML=`<h3>Slizovka vs. ty</h3><p>Slizovka propojila tvých ${N} stanic sítí dlouhou <b>${km.toFixed(1)} km</b>. Tvoje síť má <b>${netKm.toFixed(1)} km</b>.</p><p>${netKm<km*.85?'Postavil jsi to úsporněji než sliz. Respekt, ale nejsou tam zbytečné objížďky?':sameKm?'Skoro stejně jako sliz. Příroda by souhlasila.':'Tvoje síť je delší než slizovky. Je odolnější, ale magistrát bude brblat nad rozpočtem.'}</p><p>Silné žluté pruhy jsou cesty, kudy proudí nejvíc lidí. Tam se vyplatí víc vlaků.</p>`}}
 frame()}
function drawDiploma(c,plan,name,title,sub,sc,netKm){const g=c.getContext('2d'),Wc=c.width,Hc=c.height;
 g.fillStyle='#fff6e4';g.fillRect(0,0,Wc,Hc);g.fillStyle='#e30613';g.fillRect(0,Hc-110,Wc,110);g.fillStyle='#1f3c88';g.fillRect(0,Hc-122,Wc,12);
 g.strokeStyle='#1a1a2e';g.lineWidth=10;g.strokeRect(34,34,Wc-68,Hc-68);g.strokeStyle='#e30613';g.lineWidth=4;g.setLineDash([18,10]);g.strokeRect(56,56,Wc-112,Hc-112);g.setLineDash([]);
 ['#e30613','#1f5fd1','#ffb800','#22a447','#ff4fa3','#11b5a4'].forEach((cl,i)=>{g.fillStyle=cl;g.beginPath();g.arc(120+i*44,130,16,0,6.283);g.fill()});
 g.textAlign='center';g.fillStyle='#1a1a2e';g.font='900 150px "Fira Sans Condensed"';g.fillText('DIPLOM',Wc/2,250);
 g.font='600 34px "Fira Sans"';g.fillStyle='#5b5b70';g.fillText('se uděluje',Wc/2,315);
 g.font='900 78px "Fira Sans Condensed"';g.fillStyle='#e30613';g.fillText(name||'Neznámý metrista z Brna',Wc/2,405);
 g.font='800 46px "Fira Sans Condensed"';g.fillStyle='#1f3c88';g.fillText(`za titul „${title}“`,Wc/2,475);
 g.font='italic 600 30px "Fira Sans"';g.fillStyle='#5b5b70';g.fillText(sub,Wc/2,522);
 const pw=640,ph=400;g.save();g.beginPath();g.roundRect(100,575,pw,ph,18);g.clip();g.drawImage(plan,100,575,pw,ph);g.restore();g.strokeStyle='#1a1a2e';g.lineWidth=5;g.beginPath();g.roundRect(100,575,pw,ph,18);g.stroke();
 g.textAlign='left';g.fillStyle='#1a1a2e';const rows=[['Odvezeno lidí',S.del.toLocaleString('cs')],['Cest metrem',split(S.tripsAll)+' %'],['Pokrytí obyvatel',coverage()+' %'],['Délka sítě',netKm.toFixed(1)+' km'],['Zbouraných silnic',S.removed.size],['Body',sc.toLocaleString('cs')]];
 rows.forEach(([a,b],i)=>{g.font='600 32px "Fira Sans"';g.fillStyle='#5b5b70';g.fillText(a,800,625+i*58);g.font='900 38px "Fira Sans Condensed"';g.fillStyle='#1a1a2e';g.textAlign='right';g.fillText(String(b),1490,625+i*58);g.textAlign='left'});
 g.save();g.translate(1350,180);g.rotate(-.22);g.strokeStyle='rgba(227,6,19,.8)';g.lineWidth=7;g.beginPath();g.arc(0,0,105,0,6.283);g.stroke();g.lineWidth=3;g.beginPath();g.arc(0,0,88,0,6.283);g.stroke();
 g.fillStyle='rgba(227,6,19,.85)';g.textAlign='center';g.font='900 23px "Fira Sans Condensed"';g.fillText('SPOLEK PŘÁTEL',0,-20);g.font='900 30px "Fira Sans Condensed"';g.fillText('BRNĚNSKÉHO',0,12);g.fillText('METRA',0,44);g.restore();
 const dt=new Date();g.textAlign='center';g.fillStyle='#fff';g.font='800 34px "Fira Sans Condensed"';g.fillText(`Metro ve štatlu · Brno, ${dt.getDate()}. ${dt.getMonth()+1}. ${dt.getFullYear()} · Praha o tom neví`,Wc/2,Hc-46)}

/* ---------- smyčka ---------- */
let last=performance.now(),acc=0,acc2=0;
let acc3=0;function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(S&&D){if(S.run&&S.speed>0&&!$('#modal').classList.contains('show')&&!$('#end').classList.contains('show')){let t=dt*S.speed*CALM*GS;while(t>0&&S.run){const s=Math.min(t,.05);step(s);t-=s}}
  draw();hoverCard();acc+=dt;if(acc>.3){acc=0;tutTick();bedaTick();if(S.run){storyTick();rxTick();if((acc3+=1)%33===0)autoSave()}if(S.run)slimeTick(3);renderLed();if(S.selSt<0&&tool==='build'&&(acc2+=1)%4===0)renderInfo()}}requestAnimationFrame(loop)}
new ResizeObserver(()=>{layout();mapDirty=true}).observe(cv.parentElement);
fetch('brno.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(async d=>{D=d;prep();layout();newGame();rebuild();
 await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,2500))]);mapDirty=true;intro()})
 .catch(()=>{$('#led').textContent='MAPU SE NEPODAŘILO NAČÍST. ZKUS TO ZNOVU.'});
requestAnimationFrame(loop);
addStation=U(addStation);tryAdd=U(tryAdd);insertInto=U(insertInto);demolish=U(demolish);moveStation=U(moveStation);shorten=U(shorten);delLine=U(delLine);unlink=U(unlink);rewire=U(rewire);
// reakce na akce hráče (obaluje funkce už obalené pro Zpět)
{const _a=addStation;addStation=function(x,y){const s=_a(x,y);if(s)setTimeout(()=>rxStation(s),0);return s}
 const _t=tryAdd;tryAdd=function(k,a,b){const Ln=S.lines[k],n0=Ln?Ln.stops.length:0,lp=Ln&&Ln.loop;const r=_t(k,a,b);if(r)setTimeout(()=>rxLine(k,a,b,n0,lp),0);return r}
 const _d=delLine;delLine=function(k){const r=_d(k);react('delline','Linka zrušena. Krtek pláče.','beda',60000);return r}
 const _m=demolish;demolish=function(i){const r=_m(i);react('demo','Zbouráno. Za sto let tu archeologové najdou tvoje turnikety.','beda',90000);return r}
 const _u=unlink;unlink=function(k,i){const n=S.st[i]&&S.st[i].name,r=_u(k,i);if(r&&n)react('unl',`Linka vynechala ${esc(n)}. Ta stanice teď smutně kouká na projíždějící vlaky.`,'beda',90000);return r}
 const _b=bulldoze;bulldoze=function(i){const n0=S.removed.size,r=_b(i);if(S.removed.size>n0){const s=STREETS[i];react('bull',s.c===1?`${esc(s.n)} je fuč?! Kde mám jako parkovat, v Rondu?`:`${esc(s.n)} je bulvár. Já se snad odstěhuju do Šlapanic.`,'lojza',45000)}return r}
 const _bt=buyTrain;buyTrain=function(k){const n0=S.trains.length,r=_bt(k);if(S.trains.length>n0)react('train1','Další vlak! Starší souprava z Vídně, ale jezdí.');return r}
 const _un=undo;undo=function(){const r=_un.apply(this,arguments);react('undo','Ctrl+Z. Kéž by to šlo i na magistrátu.','beda',120000);return r}}
window.metroDebug={rx:()=>RX,lmNear:s=>lmNear(s),react:(...a)=>react(...a),metrics,jobCoverage,bulvKm,undo,unlink,rewire,get UNDO(){return UNDO},get S(){return S},w2s,insertInto,hitSeg,demolish,moveStation,shorten,renderInfo,topFlows,addStation,tryAdd,step,showEnd,bulldoze,STREETS:()=>STREETS,geo,routeScore,slimeTick,SL:()=>SL,openSites,LM,nextRound,HS};
}
