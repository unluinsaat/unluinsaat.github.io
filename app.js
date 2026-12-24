'use strict';
const $=i=>document.getElementById(i),html=document.documentElement,RAD=Math.PI/180;
const tuval=$('tuval'),cx=tuval.getContext('2d',{alpha:false}),kureT=$('kure'),evT=$('evc'),bhT=$('bhc'),katS=$('kat'),igne=$('igne'),panel=$('panel');
const N=180,DUR=4;                                     // halka kare sayısı, büyük karelerin aralığı
const KAM={y:{c:[8,-6,6],R:222,H:66,f:60,en:16,boy:9},d:{c:[8,-8,9],R:288,H:106,f:47.5,en:9,boy:16}};
const KAMB={y:{r:1.26,h:1.22,f:46,cz:11.5,en:16,boy:9},d:{r:1.30,h:1.36,f:37,cz:12.5,en:9,boy:16}};
const PLAN={110:[.02,28.11,-12.18,12.28],120:[-.12,30.61,-12.38,12.48],150:[0,35.28,-12.57,12.7],77:[.03,26.43,-13.65,13.87]},MRK={110:[14.064,.049],120:[15.246,.046],150:[17.636,.062],77:[13.231,.107]};
let V=null;                                             // veri.json
let sekil='y',mod='n',gor='site',idx=0,hiz=0,W=0,H=0,DPR=1,z=1,px=0,py=0,kx=0,ky=0;   // kx,ky: panel payı
let secB=null,secK=null,secD=null,nokta=null,kirli=true,filtre=null,sonDok=0;
const favori=new Set((()=>{try{return JSON.parse(localStorage.getItem('kor-fav')||'[]')}catch(e){return[]}})());
const favYaz=()=>{try{localStorage.setItem('kor-fav',JSON.stringify([...favori]))}catch(e){}};
const IK={yuru:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.500 21V9.500L12 3l8.500 6.500V21M9.500 21v-6.500h5V21"/></svg>',
 yer:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7.500 7.500 0 0 0-7.500 7.500C4.500 15 12 22 12 22s7.500-7 7.500-12.500A7.500 7.500 0 0 0 12 2Zm0 10.200a2.700 2.700 0 1 1 0-5.400 2.700 2.700 0 0 1 0 5.400Z"/></svg>',
 goz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/></svg>',
 kalp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"><path d="M12 20S3.500 15 3.500 9.200A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.400C20.500 15 12 20 12 20Z"/></svg>',
 pay:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7h16v-7M12 15V4M8 7.500 12 3.500l4 4"/></svg>'};

/* ---------- paketli görseller: birkaç resim tek dosyada iner, ilk gelen hemen açılır ---------- */
const PKI=new Map,PKA=new Map,cekF=window.fetch.bind(window);
class Paket{constructor(u){this.u=u;this.par=[];this.n=0;this.bek=[];this.oku()}
  async oku(){try{const r=await cekF(this.u);if(!r.ok)throw Error('paket '+r.status);if(r.body&&r.body.getReader){const o=r.body.getReader();for(;;){const{done,value}=await o.read();if(done)break;this.par.push(value);this.n+=value.length;this.bak()}}else{const b=await r.arrayBuffer();this.par=[b];this.n=b.byteLength}this.blob=new Blob(this.par);this.par=null;this.bak()}catch(e){this.hata=e;PKA.delete(this.u);this.bak()}}
  al(o,l,t){return new Promise((ok,no)=>{this.bek.push([o,l,t,ok,no]);this.bak()})}
  bak(){this.bek=this.bek.filter(([o,l,t,ok,no])=>{if(this.hata){no(this.hata);return false}if(this.blob||this.n>=o+l){ok((this.blob||new Blob(this.par)).slice(o,o+l,t));return false}return true})}}
function pkKur(pk){for(const g in pk||{})for(const f in pk[g]){const L=pk[g][f],uz=f.slice(f.lastIndexOf('.'));let o=0;for(let i=0;i<L.length;i+=2){PKI.set(g+'/'+L[i]+uz,[g+'/'+f,o,L[i+1],uz==='.mp4'?'video/mp4':'image/webp']);o+=L[i+1]}}}
window.fetch=(u,o)=>{const k=typeof u==='string'&&PKI.get(u);if(!k)return cekF(u,o);let p=PKA.get(k[0]);if(p){PKA.delete(k[0]);PKA.set(k[0],p)}else{p=new Paket(k[0]);PKA.set(k[0],p);if(PKA.size>10){for(const[a,q]of PKA)if(q.blob&&q!==p){PKA.delete(a);break}}}return p.al(k[1],k[2],k[3]).then(b=>new Response(b,{headers:{'Content-Type':k[3]}}))};
/* ---------- kareler ---------- */
class Set360{                                           // halka: 45 dosya, her birinde yan yana 4 kare (2x2)
  constructor(ad){this.ad=ad;this.kare=new Map;this.blob=new Array(N/4).fill(null);this.bek=new Map;this.sira=[];this.dolu=0;this.bas=false;const g=new globalThis.Set;for(const a of[9,3,1])for(let i=0;i<N/4;i+=a)if(!g.has(i)){g.add(i);this.sira.push(i)}}
  baslat(){if(this.bas)return;this.bas=true;for(let i=0;i<4;i++)this.isci()}
  async isci(){while(this.sira.length){const i=this.sira.shift();try{const r=await fetch(`h/${this.ad}/${i}.webp`);if(!r.ok)throw 0;this.blob[i]=await r.blob()}catch(e){}this.dolu++;if(this===halka())ilerleme(this.dolu/(N/4));kirli=true}}
  yakin(i){const M=N/4,j=i>>2;for(let d=0;d<=M/2;d++)for(const s of d?[1,-1]:[1]){const k=((j+s*d)%M+M)%M;if(this.blob[k])return d?k*4+(s>0?0:3):i}return-1}
  coz(j){if(this.kare.has(j)||this.bek.has(j)||this.bek.size>1||!this.blob[j])return;this.bek.set(j,1);createImageBitmap(this.blob[j]).then(b=>{this.kare.set(j,b);this.bek.delete(j);while(this.kare.size>5){const o=this.kare.keys().next().value;this.kare.get(o).close?.();this.kare.delete(o)}kirli=true}).catch(()=>{this.bek.delete(j);this.blob[j]=null})}
  al(i,yon=0){const k=this.yakin(i);if(k<0)return null;const M=N/4,j=k>>2;this.coz(j);if(this.kare.has(j)){const b=this.kare.get(j);this.kare.delete(j);this.kare.set(j,b);if(yon)this.coz(((j+yon)%M+M)%M);return this.par(k,b)}
    let e=null,m=1e9;for(const q of this.kare.keys()){const o=((q-j)%M+M)%M,u=Math.min(o,M-o);if(u<m){m=u;e=q}}if(e===null)return null;const o=((e-j)%M+M)%M;return this.par(e*4+(o<M/2?0:3),this.kare.get(e))}
  par(k,b){const w=b.width/2,h=b.height/2,q=k&3;return[k,b,[(q&1)*w,(q>>1)*h,w,h]]}
}
const HAL={};const halka=()=>HAL[sekil+mod]||(HAL[sekil+mod]=new Set360(sekil+mod));
const ILK=new Map,ONB=[];
function resim(u){if(!ILK.has(u)){ILK.set(u,new Promise((ok,no)=>{const i=new Image;i.decoding='async';i.onload=()=>(i.decode?i.decode().catch(()=>0):Promise.resolve()).then(()=>ok(i));i.onerror=()=>{ILK.delete(u);no(u)};if(PKI.has(u))fetch(u).then(r=>r.blob()).then(b=>{i.src=URL.createObjectURL(b);const e=i.onload;i.onload=()=>{e();setTimeout(()=>URL.revokeObjectURL(i.src),4000)}}).catch(()=>i.onerror());else i.src=u}));ONB.push(u);if(ONB.length>9){ILK.delete(ONB.shift())}}return ILK.get(u)}
let buyuk=null,buyukK=0,gecis=null;                     // buyuk:{i,img,an}  gecis: eski görüntüden yumuşak geçiş
const ilerleme=o=>{const e=$('inen');e.style.width=(o*100)+'%';e.style.opacity=o>=1?0:1};

/* ---------- kamera ---------- */
const v3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nok=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],car=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],bir=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
function kam(p,c,f,en,boy){const i=bir(v3(c,p)),s=bir(car(i,[0,0,1])),u=car(s,i),t=Math.tan(f*RAD/2);return{p,i,s,u,tx:t,ty:t*boy/en}}
function kamHalka(i){const k=KAM[sekil],a=(120+2*i)*RAD;return kam([k.c[0]+k.R*Math.cos(a),k.c[1]+k.R*Math.sin(a),k.H],k.c,k.f,k.en,k.boy)}
function kamBlok(b){const k=KAMB[sekil],a=b.kam.az*RAD;return kam([b.m[0]+b.kam.R*k.r*Math.cos(a),b.m[1]+b.kam.R*k.r*Math.sin(a),b.kam.H*k.h],[b.m[0],b.m[1],k.cz],k.f,k.en,k.boy)}
let C=null,IW=16,IH=9,ek=1,hkx=0,hky=0,hek=1;           // etkin kamera, resim ölçüsü, panel payı hedefleri
function yerlesim(){const s=Math.max(W/IW,H/IH)*z*ek;return{s,x:W/2+px+kx-IW*s/2,y:H/2+py+ky-IH*s/2,w:IW*s,h:IH*s}}
function sinirla(){const s=Math.max(W/IW,H/IH)*z*hek,mx=Math.max(0,(IW*s-W)/2),my=Math.max(0,(IH*s-H)/2);px=Math.max(-mx-hkx,Math.min(mx-hkx,px));py=Math.max(-my,Math.min(my,py))}
function ekran(q){const d=v3(q,C.p),b=nok(d,C.i);if(b<1)return null;const Y=yerlesim();return[Y.x+Y.w*(.5+nok(d,C.s)/b/C.tx/2),Y.y+Y.h*(.5-nok(d,C.u)/b/C.ty/2),b]}

/* ---------- çizim ---------- */
function boyut(){DPR=Math.min(devicePixelRatio||1,3);W=innerWidth;H=innerHeight;const y=W/H<1.12?'d':'y';for(const c of[tuval,kureT,evT,bhT]){let k=DPR;const m=c===tuval?5.2e6:c===kureT?3.2e6:W<800?2.7e6:3.6e6;if(W*H*k*k>m)k=Math.sqrt(m/(W*H));c.width=Math.round(W*k);c.height=Math.round(H*k)}
  if(y!==sekil){sekil=y;buyuk=null;if(gor==='blok')blokAc(secB,true)}IW=KAM[sekil].en*100;IH=KAM[sekil].boy*100;if(acildi)halka().baslat();payAyar();kirli=true;ikinci()}
function payAyar(){hkx=0;hky=0;hek=1;if(document.body.classList.contains('panel')){if(W>800){hkx=-205;hek=(W+410)/W}else hky=-Math.min(panel.offsetHeight,H*.56)/2+(gor==='blok'?H*.03:0)}sinirla();kirli=true}
function bas(img,o=1,r){const Y=yerlesim(),k=tuval.width/W;cx.globalAlpha=o;if(r)cx.drawImage(img,...r,Y.x*k,Y.y*k,Y.w*k,Y.h*k);else cx.drawImage(img,Y.x*k,Y.y*k,Y.w*k,Y.h*k);cx.globalAlpha=1}
function dongu(t){
  requestAnimationFrame(dongu);
  if(gor==='ev'){if(kirli){kirli=false;E.kirli=true}E.kare(t);evUi();return}
  if(gor==='ic'){if(icHareket(t)||kirli){kirli=false;K.ciz();icIgne()}return}
  if(gor==='site'){
    if(!surukle&&hiz){idx+=hiz;hiz*=.94;if(Math.abs(hiz)<.02){hiz=0;otur()}kirli=true}
    if(hedef!==null){const d=((hedef-idx)%N+N*1.5)%N-N/2;if(Math.abs(d)<.05){idx=hedef;hedef=null;ikinci()}else idx+=Math.sign(d)*Math.min(Math.abs(d),Math.max(.06,Math.abs(d)*.14));kirli=true}
    if(sunum&&hedef===null&&!hiz&&!surukle){idx+=.045;kirli=true}
    idx=(idx%N+N)%N}
  if(Math.abs(hkx-kx)+Math.abs(hky-ky)+Math.abs(hek-ek)*400>.4){kx+=(hkx-kx)*.16;ky+=(hky-ky)*.16;ek+=(hek-ek)*.16;kirli=true}else{kx=hkx;ky=hky;ek=hek}
  if(buyuk&&buyukK<1){buyukK=Math.min(1,(t-buyuk.an)/260);kirli=true}
  if(gecis){gecis.k=(t-gecis.an)/gecis.sure;kirli=true}
  if(!kirli)return;kirli=false;if(!vd.hidden)vd.style.transform=`translate(${kx.toFixed(1)}px,${ky.toFixed(1)}px) scale(${ek.toFixed(4)})`;if(gor==='ucus'){igneler();if(katS.firstChild)katS.innerHTML='';return}cx.fillStyle='#17181a';cx.fillRect(0,0,tuval.width,tuval.height);
  if(gor==='site'){if(!halka().kare.size&&!buyuk&&!gecis){for(const q in HAL){const e=HAL[q].kare.values().next().value;if(e&&q[0]===sekil){bas(e,1,[0,0,e.width/2,e.height/2]);break}}kirli=true}const i=Math.round(idx)%N,yn=Math.sign(hiz||(surukle&&surukle.v)||(hedef!==null?(((hedef-idx)%N+N*1.5)%N-N/2):sunum?1:0)),g=halka().al(i,yn);C=kamHalka(g?g[0]:i);if(g)bas(g[1],1,g[2]);if(buyuk&&buyuk.i===i&&buyuk.ad===sekil+mod){C=kamHalka(i);bas(buyuk.img,g?buyukK:1)}}
  else if(gor==='blok'&&buyuk){C=kamBlok(secB);bas(buyuk.img,1)}
  if(gecis){if(gecis.k>=1)gecis=null;else{cx.globalAlpha=1-gecis.k;const b=1+(gecis.buy||0)*gecis.k;cx.drawImage(gecis.c,-tuval.width*(b-1)/2,-tuval.height*(b-1)/2,tuval.width*b,tuval.height*b);cx.globalAlpha=1}}
  if(C){igneler();katCiz()}
}
function gecisAc(sure=420,buy=0){if(matchMedia('(prefers-reduced-motion:reduce)').matches)sure=1;const c=document.createElement('canvas');c.width=tuval.width;c.height=tuval.height;c.getContext('2d').drawImage(tuval,0,0);gecis={c,an:performance.now(),sure,k:0,buy}}
let hedef=null,surukle=null,sunum=false,beklenen=0;
function otur(){hedef=Math.round(idx/DUR)*DUR%N;kirli=true}
function ikinci(){                                      // durunca büyük kare
  if(gor!=='site'||sunum)return;const i=Math.round(idx/DUR)*DUR%N,ad=sekil+mod;if(buyuk&&buyuk.i===i&&buyuk.ad===ad)return;const no=++beklenen;
  resim(`d/${ad}/${i/DUR}.webp`).then(img=>{if(no!==beklenen||gor!=='site'||ad!==sekil+mod)return;buyuk={i,img,ad,an:performance.now()};buyukK=0;kirli=true;if(!acBek)yuklendi()}).catch(()=>{if(!acBek)yuklendi()})}
let acBek=false;

/* ---------- işaretler ---------- */
const ISR=[];
function igneKur(){igne.innerHTML='';ISR.length=0;
  const ek=(s,ic,p,tik,o={})=>{const d=document.createElement('div');d.className='ig '+s;d.innerHTML=ic;const b=d.firstElementChild;if(tik)b.addEventListener('click',e=>{e.stopPropagation();tik()});else b.style.pointerEvents='none';igne.append(d);ISR.push({d,p,...o})};
  for(const b of V.blok)ek('harf',`<button aria-label="${b.ad} Blok">${b.ad}</button>`,[b.m[0],b.m[1],30.5],()=>blokAc(b),{blok:b});
  for(const e of V.etiket)if(e.tur!=='yol')ek('yer',`<button class="cam">${IK.yer}<span>${e.ad}</span> <small>${e.uz}</small></button>`,e.p,null,{cevre:1});
  ek('yer biz',`<button>${IK.yer}<span>Korenerji</span></button>`,[10,4,52],null,{biz:1});
  for(const n of V.nokta)ek('nok',`<button class="cam" aria-label="${n.ad}">${IK.goz}</button>`,n.p,()=>icAc(n.id),{nok:1})}
function igneler(){const y=[];
  for(const q of ISR){let g=gor==='site'&&!sunum&&!film;if(q.biz&&document.body.classList.contains('panel'))g=false;if(q.nok)g=g&&nokAcik;const e=g?ekran(q.p):null;if(!e||e[0]<-40||e[0]>W+40||e[1]<-60||e[1]>H+20){q.d.hidden=true;continue}
    q.d.hidden=false;q.e=e;let X=e[0],Y=e[1];if(q.cevre||q.biz){const w=q.w||(q.w=q.d.firstElementChild.offsetWidth);X=Math.max(28,Math.min(W-w+8,X));Y=Math.max(136,Y);y.push([X-18,Y-60,w,38,q])}
    q.d.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;q.d.style.zIndex=q.biz?9:Math.round(3000-e[2]);
    if(q.blok)q.d.classList.toggle('sonuk',!!filtre&&!filtre.has(q.blok.ad))}
  y.sort((a,b)=>(b[4].biz?1:0)-(a[4].biz?1:0));for(let i=1;i<y.length;i++)for(let j=0;j<i;j++){const a=y[i],b=y[j];if(b[4].d.hidden)continue;if(a[0]<b[0]+b[2]+6&&b[0]<a[0]+a[2]+6&&a[1]<b[1]+b[3]+4&&b[1]<a[1]+a[3]+4){a[4].d.hidden=true;break}}}
let nokAcik=false;

/* ---------- kat ve daire vurgusu ---------- */
const kes=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};
function yuzler(b){const L=[],n=b.cevre.length,g=(p,q,t,nx,ny)=>{const l=Math.hypot(nx,ny)||1,m=[p[0]+(q[0]-p[0])*t+nx/l*.03,p[1]+(q[1]-p[1])*t+ny/l*.03];for(let j=0;j<n;j++)if(kes(C.p,m,b.cevre[j],b.cevre[(j+1)%n]))return false;return true};for(let i=0;i<b.cevre.length;i++){const p=b.cevre[i],q=b.cevre[(i+1)%b.cevre.length],nx=q[1]-p[1],ny=p[0]-q[0];if((C.p[0]-p[0])*nx+(C.p[1]-p[1])*ny>0&&(g(p,q,.5,nx,ny)||g(p,q,.12,nx,ny)||g(p,q,.88,nx,ny)))L.push([p,q,b.kd[i],Math.hypot((p[0]+q[0])/2-C.p[0],(p[1]+q[1])/2-C.p[1])])}return L.sort((a,c)=>c[3]-a[3])}
const katz=k=>[k?k*V.kat.h-.28:-.35,(k+1)*V.kat.h-.28];
function dort(f,k){const[a,b]=katz(k),q=[[...f[0],a],[...f[1],a],[...f[1],b],[...f[0],b]].map(ekran);return q.includes(null)?null:q}
function katCiz(){if(gor!=='blok'||!secB){if(katS.firstChild)katS.innerHTML='';return}katS.setAttribute('viewBox',`0 0 ${W} ${H}`);let s='';const F=yuzler(secB);
  if(secK!==null)for(const f of F){const q=dort(f,secK);if(!q)continue;const sec=secD===null||f[2]===secD;s+=`<path d="M${q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')}Z" fill="rgba(214,165,110,${sec?(secD===null?.34:.5):.16})" stroke="rgba(255,232,204,${sec?.95:.45})" stroke-width="${sec?1.6:.9}" stroke-linejoin="round"/>`}
  katS.innerHTML=s}
const icinde=(q,x,y)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if(q[i][1]>y!==q[j][1]>y&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c};
function blokBul(x,y){let e=null,m=1e9;for(const b of V.blok){const d=Math.hypot(b.m[0]-C.p[0],b.m[1]-C.p[1]);if(d>=m)continue;for(const f of yuzler(b)){const a=[[...f[0],0],[...f[1],0],[...f[1],25],[...f[0],25]].map(ekran);if(!a.includes(null)&&icinde(a,x,y)){e=b;m=d;break}}if(e!==b){const t=ekran([b.m[0],b.m[1],27]);if(t&&Math.hypot(t[0]-x,t[1]-y)<26){e=b;m=d}}}return e}
function katBul(x,y){for(const f of yuzler(secB).reverse())for(let k=0;k<V.kat.n;k++){const q=dort(f,k);if(q&&icinde(q,x,y))return[k,f[2]]}return null}

/* ---------- dokunma ---------- */
const par=new Map;let kis=0,ty=0;const sahne=$('sahne');
sahne.addEventListener('pointerdown',e=>{sahne.setPointerCapture(e.pointerId);par.set(e.pointerId,[e.clientX,e.clientY]);if(film){vNo++;return filmBit(false)}if(sunum)return sunumKapat();$('ipucu').style.opacity=0;hedef=null;hiz=0;surukle={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),v:0};if(par.size===2)kis=Math.hypot(...fark())});
const fark=()=>{const[a,b]=[...par.values()];return[a[0]-b[0],a[1]-b[1]]};
sahne.addEventListener('pointermove',e=>{if(!par.has(e.pointerId)||!surukle)return;par.set(e.pointerId,[e.clientX,e.clientY]);
  if(par.size===2){const d=Math.hypot(...fark());if(kis){if(gor==='ev'){E.fov=Math.max(40,Math.min(88,E.fov*kis/d));E.kirli=true}else if(gor==='ic')K.fov=Math.max(35,Math.min(88,K.fov*kis/d));else yakinlas(d/kis,...orta2())}kis=d;surukle.cok=1;kirli=true;return}
  const dx=e.clientX-surukle.x,dy=e.clientY-surukle.y;surukle.x=e.clientX;surukle.y=e.clientY;
  if(gor==='ev'){const k=E.fov/H*1.15;E.yaw-=dx*k;E.pit=Math.max(-70,Math.min(70,E.pit+dy*k));E.donus=null;evV=[dx*k,dy*k];E.kirli=true;return}
  if(gor==='ic'){const k=K.fov/H;K.yaw-=dx*k;K.pit+=dy*k;surukle.v=dx*k;surukle.vy=dy*k;kirli=true;return}
  if(z>1.03||gor==='blok'){px+=dx;py+=dy;if(z>1.03)sinirla();else{px-=dx;py-=dy}kirli=true;if(z>1.03)return;if(gor==='blok')return}
  const dd=-dx*(W<700?.115:.07);idx+=dd;surukle.v=surukle.v*.6+dd*.4;kirli=true});
const orta2=()=>{const[a,b]=[...par.values()];return[(a[0]+b[0])/2,(a[1]+b[1])/2]};
function yakinlas(k,x,y){const o=z;z=Math.max(1,Math.min(3.2,z*k));k=z/o;px=(px+kx-(x-W/2))*k+(x-W/2)-kx;py=(py-(y-H/2))*k+(y-H/2);sinirla();kirli=true}
function birak(e){if(!par.has(e.pointerId))return;par.delete(e.pointerId);if(!surukle)return;const s=surukle;if(par.size){kis=0;surukle={...s,cok:1};return}surukle=null;
  const kisa=Math.hypot(e.clientX-s.x0,e.clientY-s.y0)<9&&performance.now()-s.t<420&&!s.cok;
  if(kisa&&gor==='ev'){const k=E.dokun(e.clientX,e.clientY,W,H);if(k)E.yuru(k,null);evV=[0,0];return}if(kisa){const t=performance.now();if(t-sonDok<320&&gor!=='ic'){sonDok=0;clearTimeout(tek);const x=e.clientX,y=e.clientY;z>1.2?(z=1,px=py=0,sinirla()):yakinlas(2,x,y);kirli=true;return}sonDok=t;clearTimeout(tek);const x=e.clientX,y=e.clientY;tek=setTimeout(()=>dokun(x,y),gor==='site'?230:170);otur();return}
  if(gor==='site'&&z<=1.03){hiz=Math.max(-3.2,Math.min(3.2,s.v));if(performance.now()-s.t<60||Math.abs(hiz)<.12){hiz=0;otur()}}else if(gor==='ic'){icV=[s.v||0,s.vy||0]}}
let tek=0;sahne.addEventListener('pointerup',birak);sahne.addEventListener('pointercancel',e=>{par.delete(e.pointerId);if(!par.size){surukle=null;otur()}});
sahne.addEventListener('wheel',e=>{e.preventDefault();if(gor==='ev'){E.fov=Math.max(40,Math.min(88,E.fov*(e.deltaY>0?1.05:.95)));E.kirli=true}else if(gor==='ic'){K.fov=Math.max(35,Math.min(88,K.fov*(e.deltaY>0?1.06:.94)));kirli=true}else yakinlas(e.deltaY>0?.9:1.11,e.clientX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{if(e.key==='Escape'){sunum?sunumKapat():geri()}const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(!s||e.target.closest?.('#panel'))return;if(gor==='site'){hedef=((Math.round(idx/DUR)+s)*DUR+N)%N;kirli=true}else if(gor==='ic'){K.yaw+=s*8;kirli=true}});
// klavyeyle yürüme: W A S D ya da oklar; sol/sağ ok ve Q E bakışı çevirir
const TUS=new Set,TK={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowDown:'s',KeyQ:'q',KeyE:'e',ArrowLeft:'q',ArrowRight:'e'};
addEventListener('keydown',e=>{const k=TK[e.code];if(gor!=='ev'||!k||e.ctrlKey||e.metaKey)return;e.preventDefault();TUS.add(k);tusYon()});addEventListener('keyup',e=>{const k=TK[e.code];if(k){TUS.delete(k);tusYon()}});addEventListener('blur',()=>{TUS.clear();tusYon()});
function tusYon(){if(!E)return;const x=(TUS.has('d')?1:0)-(TUS.has('a')?1:0),y=(TUS.has('w')?1:0)-(TUS.has('s')?1:0);if(x||y){E.ofs=Math.atan2(x,y)*180/Math.PI;E.basili=true;E.donus=null}else if(!$('yuru').classList.contains('bas')){E.basili=false;E.ofs=0}}
function dokun(x,y){if(gor==='site'){const b=C&&blokBul(x,y);if(b)blokAc(b)}else if(gor==='blok'){const r=katBul(x,y);if(r){secK=r[0];secD=r[1];daireGoster()}}}

/* ---------- blok ---------- */
const kad=k=>k?`${k}. kat`:'Zemin kat';
const UC=new Map;                                       // uçuş ve film dosyaları
function dosya(u){if(!UC.has(u)){UC.set(u,fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(()=>{UC.delete(u);return null}))}return UC.get(u)}
const vd=$('ucus');let vNo=0,gitNo=0;
function ucur(url){                                     // videoyu baştan sona oynat; oynatılamazsa false
  return new Promise(ok=>{const no=++vNo;let bitti=false;const son=r=>{if(bitti)return;bitti=true;vd.onended=vd.onerror=vd.onplaying=null;ok(r&&no===vNo)};if(!url)return son(false);
    vd.onended=()=>son(true);vd.onerror=()=>son(false);vd.onplaying=()=>{const g=()=>{if(no===vNo)vd.style.opacity=1};vd.requestVideoFrameCallback?vd.requestVideoFrameCallback(g):setTimeout(g,40)};
    vd.style.transition='none';vd.style.opacity=0;vd.hidden=false;vd.src=url;const p=vd.play();p&&p.catch(()=>son(false));const bek=()=>{if(bitti)return;if(vd.duration&&vd.currentTime>=vd.duration-.03)return son(true);setTimeout(bek,60)};bek();setTimeout(()=>{if(!vd.currentTime)son(false)},2600)})}
function vKapat(sure=220){vNo++;if(vd.hidden)return;vd.style.transition=`opacity ${sure}ms`;vd.style.opacity=0;const n=vNo;setTimeout(()=>{if(n===vNo){vd.hidden=true;vd.pause()}},sure+30)}
const blokKare=b=>((Math.round((b.kam.az-120)/2/DUR)*DUR)%N+N)%N,sinirli=(p,ms)=>Promise.race([p,new Promise(o=>setTimeout(()=>o(null),ms))]),bekleT=ms=>new Promise(o=>setTimeout(o,ms));
function blokGoster(b,img,u){gor='blok';z=1;px=py=0;buyuk={img,ad:u,i:-1,an:0};buyukK=1;document.body.classList.remove('icerde');payAyar();kirli=true}
async function blokAc(b,sessiz){if(!b)return;const no=++gitNo,ilk=gor!=='blok'||secB!==b,site=gor==='site'&&!sessiz;nokAcik=false;secB=b;if(ilk&&!sessiz){secK=null;secD=null}
  const u=`b/${sekil}${mod}/${b.ad}.webp`,im=resim(u);im.catch(()=>0);if(sessiz&&secD!==null)daireGoster();else blokPanel();const hata=()=>uyar('Görüntü yüklenemedi, tekrar deneyin');
  if(!site){try{const img=await im;if(no!==gitNo)return;gecisAc(ilk?520:380,ilk?.12:0);blokGoster(b,img,u)}catch(e){hata()}return}
  const v=mod==='g'?Promise.resolve(null):dosya(`u/${sekil}${mod}/${b.ad}.mp4`),i=blokKare(b);z=1;px=py=0;hiz=0;hedef=i;kirli=true;const t0=performance.now();
  while(hedef!==null&&performance.now()-t0<1600)await bekleT(40);if(no!==gitNo)return;idx=i;hedef=null;kirli=true;await bekleT(30);
  const url=await sinirli(v,2500);if(no!==gitNo)return;gor='ucus';kirli=true;const ok=await ucur(url);let img;try{img=await im}catch(e){if(no===gitNo){gor='site';vKapat();hata()}return}
  if(no!==gitNo)return;if(!ok)gecisAc(620,.22);blokGoster(b,img,u);requestAnimationFrame(()=>requestAnimationFrame(()=>vKapat(ok?200:0)))}
async function blokCik(){const b=secB,no=++gitNo,i=blokKare(b),v=mod==='g'?Promise.resolve(null):dosya(`u/${sekil}${mod}/${b.ad}r.mp4`);pKap();sekme('site');z=1;px=py=0;hiz=0;hedef=null;idx=i;halka().baslat();for(let q=0;q<30&&!halka().blob.some(b=>b);q++)await bekleT(60);if(no!==gitNo)return;const url=await sinirli(v,700);if(no!==gitNo)return;
  gor='ucus';katS.innerHTML='';kirli=true;const ok=await ucur(url);if(no!==gitNo)return;if(!ok)gecisAc(520,-.12);gor='site';secB=null;buyuk=null;kirli=true;ikinci();halka().al(i);for(let q=0;q<25&&!halka().kare.size&&!(buyuk&&buyuk.i===i);q++)await bekleT(40);kirli=true;requestAnimationFrame(()=>requestAnimationFrame(()=>vKapat(ok?240:0)))}
function pAc(b,ic,tam){$('pt').innerHTML=b;$('pi').innerHTML=ic;$('pi').scrollTop=0;panel.classList.toggle('tam',!!tam);document.body.classList.add('panel');requestAnimationFrame(payAyar)}
function pKap(){document.body.classList.remove('panel');filtre=null;payAyar()}
const planSvg=(b,sec)=>{const p=PLAN[b.tip],m=MRK[b.tip],w=p[1]-p[0],h=p[3]-p[2],X=v=>v-p[0],Y=v=>p[3]-v;const R=(a,c,d,e)=>`M${X(a)} ${Y(c)}H${X(d)}V${Y(e)}H${X(a)}Z`;
  const yol=b.daire.map((f,i)=>{let d;if(b.tip==='77'){d=i>3?(i===4?R(7,p[3],2*m[0]-7,5.0):R(7,-4.8,2*m[0]-7,p[2])):(()=>{const[sx,sy]=f.q,x0=sx>0?p[0]:2*m[0]-9.6,x1=sx>0?9.6:p[1];const a=sx>0?7.15:2*m[0]-7.15;const yo=sy>0?p[3]:m[1],ya=sy>0?m[1]:p[2];return sy>0?(sx>0?`M${X(x0)} ${Y(yo)}H${X(a)}V${Y(3.8)}H${X(x1)}V${Y(ya)}H${X(x0)}Z`:`M${X(x1)} ${Y(yo)}H${X(a)}V${Y(3.8)}H${X(x0)}V${Y(ya)}H${X(x1)}Z`):(sx>0?`M${X(x0)} ${Y(ya)}H${X(a)}V${Y(-3.6)}H${X(x1)}V${Y(yo)}H${X(x0)}Z`:`M${X(x1)} ${Y(ya)}H${X(a)}V${Y(-3.6)}H${X(x0)}V${Y(yo)}H${X(x1)}Z`)})()}
    else{const[sx,sy]=f.q;d=R(sx>0?p[0]:m[0],sy>0?p[3]:m[1],sx>0?m[0]:p[1],sy>0?m[1]:p[2])}
    return`<path data-d="${i}" class="${i===sec?'on':''}" d="${d}"/>`}).join('');
  return`<div class="plan"><img src="p/${b.tip}.webp" alt="${b.oda} kat planı"><svg viewBox="0 0 ${w} ${h}">${yol}</svg><svg class="kuzey" viewBox="0 0 30 30" style="inset:10px 10px auto auto;width:32px;height:32px;transform:rotate(${b.aci}deg)"><path d="M15 3l5.500 13h-11z" fill="#b1402f"/><path d="M15 27l5.500-11h-11z" fill="#c9c5bf"/><text x="15" y="29" font-size="0">K</text></svg></div>`};
function blokPanel(){const b=secB;pAc(`${b.ad} Blok<small>${b.oda} daireler, ${b.emsal} m² emsal, katta ${b.daire.length} daire</small>`,
  `<h3>Kat seçin</h3><div class="katlar">${[...Array(V.kat.n)].map((_,k)=>`<button data-k="${k}" class="${k===secK?'on':''}" aria-label="${kad(k)}">${k||'Z'}</button>`).join('')}</div>${planSvg(b,secD)}<p class="not">Daireye planın üstünden ya da binadan dokunun. Mobilyalar temsilidir.</p>`)}
$('pi').addEventListener('click',e=>{const q=e.target.closest('[data-k],[data-d],[data-is],[data-f],[data-dai],[data-n]');if(!q)return;const s=q.dataset;
  if(s.k!==undefined){secK=+s.k;secD===null?blokPanel():daireGoster();kirli=true}
  else if(s.d!==undefined){secD=+s.d;if(secK===null)secK=3;daireGoster()}
  else if(s.dai){const[b,k,d]=coz(s.dai);filtre=null;secK=k;secD=d;const B=V.blok.find(q=>q.ad===b);blokAc(B,gor==='blok'&&secB===B);secK=k;secD=d;daireGoster()}
  else if(s.n)icAc(s.n);else if(s.f)filtreSec(s.f,s.v);else if(s.is)islem(s.is,q)});
const kod=()=>`${secB.ad}-${secK}-${secD+1}`,coz=s=>{const[a,k,d]=s.split('-');return[a.toUpperCase(),+k,+d-1]};
const dno=(b,k,d)=>k*b.daire.length+d+1;
function daireGoster(){const b=secB,f=b.daire[secD],k=kod();kirli=true;try{history.replaceState(null,'','#'+k.toLowerCase())}catch(e){}
  const m=encodeURIComponent(`Korenerji Yozgat projesi\n${b.ad} Blok, ${kad(secK)}, daire ${dno(b,secK,secD)}\n${b.oda}, ${b.emsal} m² emsal, ${f.yon} cephe\nBilgi: 0534 062 42 23`);
  pAc(`${b.ad} Blok, daire ${dno(b,secK,secD)}<small>${kad(secK)}</small>`,
  `<div class="bilgi"><div><b>${b.oda}</b>Oda sayısı</div><div><b>${b.emsal} m²</b>Emsal alanı</div><div><b>${f.yon}</b>Cephe</div><div><b>${secK} / 7</b>Bulunduğu kat</div></div>
  ${V.daire?`<button class="dugme ana" data-is="gez">${IK.yuru}${b.tip==='110'?'Daireyi gez':'Örnek daireyi gez (3+1)'}</button>`:''}<button class="dugme${V.daire?'':' ana'}" data-is="balkon">${IK.goz}Balkondan manzaraya bak</button><div class="iki"><button class="dugme" data-is="fav" aria-pressed="${favori.has(k)}">${IK.kalp}<span>${favori.has(k)?'Favoride':'Favoriye ekle'}</span></button><a class="dugme" target="_blank" rel="noopener" href="https://wa.me/?text=${m}">${IK.pay}WhatsApp</a></div>
  <h3>Kat</h3><div class="katlar">${[...Array(V.kat.n)].map((_,q)=>`<button data-k="${q}" class="${q===secK?'on':''}" aria-label="${kad(q)}">${q||'Z'}</button>`).join('')}</div>${planSvg(b,secD)}<p class="not">Blok harfleri, daire numaraları ve mobilyalar temsilidir.</p>`)}
function islem(a,q){if(a==='balkon')manzaraAc();else if(a==='gez')evAc('ev');else if(a==='bahce')evAc('bh');else if(a==='fav'){const k=kod();favori.has(k)?favori.delete(k):favori.add(k);favYaz();q.querySelector('span').textContent=favori.has(k)?'Favoride':'Favoriye ekle';uyar(favori.has(k)?'Favorilere eklendi':'Favoriden çıkarıldı')}else if(a==='sunum')sunumAc();else if(a==='film'){siteye();setTimeout(()=>{if(mod==='g')$('mod').onclick();uyar('Yükleniyor…');filmAc(true).then(ok=>{if(!ok&&!film)uyar('Film açılamadı')})},120)}else if(a==='kopya'){navigator.clipboard?.writeText(q.dataset.v).then(()=>uyar('Numara kopyalandı')).catch(()=>0)}}
const uyar=m=>{const u=$('uyari');u.textContent=m;u.classList.add('on');clearTimeout(uyar.t);uyar.t=setTimeout(()=>u.classList.remove('on'),1900)};

/* ---------- daire bul ---------- */
let F={oda:'',yon:'',kat:'',fav:''};
function filtreSec(a,v){F[a]=F[a]===v?'':v;bulPanel()}
function bulPanel(){const L=[];for(const b of V.blok)for(let k=0;k<V.kat.n;k++)b.daire.forEach((f,d)=>{if(F.oda&&`${b.oda}|${b.emsal}`!==F.oda||F.yon&&!f.yon.toLowerCase().includes(F.yon)||F.kat&&!(F.kat==='alt'?k<3:F.kat==='orta'?k>2&&k<6:k>5)||F.fav&&!favori.has(`${b.ad}-${k}-${d+1}`))return;L.push([b,k,d,f])});
  filtre=new Set(L.map(q=>q[0].ad));kirli=true;const T=[...new Map(V.blok.map(b=>[`${b.oda}|${b.emsal}`,`${b.oda}, ${b.emsal} m²`]))],bt=(a,v,t)=>`<button data-f="${a}" data-v="${v}" class="${F[a]===v?'on':''}">${t}</button>`,ust=$('pi').scrollTop,acik=document.body.classList.contains('panel');
  pAc(`Daire bul<small>${L.length} daire uyuyor</small>`,`<h3>Tip</h3><div class="sec4">${T.map(([v,t])=>bt('oda',v,t)).join('')}</div><h3>Cephe</h3><div class="sec4">${[['kuzey','Kuzey'],['güney','Güney'],['doğu','Doğu'],['batı','Batı']].map(q=>bt('yon',...q)).join('')}</div><h3>Kat</h3><div class="sec4">${[['alt','Zemin – 2'],['orta','3 – 5'],['ust','6 – 7']].map(q=>bt('kat',...q)).join('')}${favori.size?bt('fav','1',`Favorilerim (${favori.size})`):''}</div>
  <div class="liste" style="margin-top:16px">${L.slice(0,40).map(([b,k,d,f])=>`<button data-dai="${b.ad}-${k}-${d+1}"><i>${b.ad}</i><span><b>${b.oda}, ${b.emsal} m²</b>${kad(k)}, ${f.yon} cephe</span><span>No ${dno(b,k,d)}</span></button>`).join('')}</div>${L.length>40?`<p class="not">İlk 40 daire gösteriliyor. Seçimi daraltın.</p>`:''}${L.length?'':'<p class="not">Bu seçimde daire yok. Bir filtreyi kaldırın.</p>'}`,true);if(acik)$('pi').scrollTop=ust}

/* ---------- içeride: 360 noktalar ve balkon ---------- */
const K=new Kure(kureT);let icV=[0,0],manz=null;
function icGir(){gecisAc(1);gor='ic';kureT.hidden=false;document.body.classList.add('icerde');document.body.classList.remove('panel');katS.innerHTML='';igne.style.visibility='hidden';icV=[0,0];K.fov=W/H<.8?82:66}
function icHareket(t){let h=false;if(K.k<1){K.k=Math.min(1,K.k+.05);h=true}if(!surukle&&(Math.abs(icV[0])>.01||Math.abs(icV[1])>.01)){K.yaw-=icV[0];K.pit+=icV[1];icV=icV.map(v=>v*.93);h=true}if(sunum){K.yaw+=.04;h=true}return h}
function icIgne(){}
function icAc(id,ayni){const n=V.nokta.find(q=>q.id===id),onc=gor==='ic'&&!manz;if(!K.gl)return uyar('Bu cihaz 360 görüntüyü açamıyor');uyar('Yükleniyor…');resim(`n/${mod}/${id}.webp`).then(img=>{const y0=onc&&nokta?V.nokta.find(q=>q.id===nokta).bak-K.yaw:null;K.yukle(img,[180,-90,90],gor==='ic');nokta=id;manz=null;if(gor!=='ic')icGir();if(!ayni){K.yaw=y0===null?0:((n.bak-y0+540)%360)-180;K.pit=0}$('icad').textContent=n.ad;
    $('serit').innerHTML=`<button data-x="1">Siteye dön</button>`+V.nokta.map(q=>`<button data-n="${q.id}" class="${q.id===id?'on':''}">${q.ad}</button>`).join('');$('serit').querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'});$('uyari').classList.remove('on');kirli=true}).catch(()=>uyar('Görüntü yüklenemedi, tekrar deneyin'))}
function manzaraAc(ayni){const b=secB,k=secK,d=secD,f=b.daire[d];if(!K.gl)return uyar('Bu cihaz manzarayı açamıyor');uyar('Yükleniyor…');resim(`m/${mod}/${b.ad}${d}${k<4?'a':'b'}.webp`).then(im=>createImageBitmap(im,0,(k%4)*im.naturalHeight/4,im.naturalWidth,im.naturalHeight/4)).then(img=>{K.yukle(img,[f.L,-46,34],gor==='ic');manz=[b,k,d];nokta=null;if(gor!=='ic')icGir();if(!ayni){K.yaw=0;K.pit=-3}K.fov=W/H<.8?64:58;$('icad').textContent=`${b.ad} Blok, ${kad(k)}, ${f.yon} balkonu`;
    $('serit').innerHTML=`<button data-x="2">Daireye dön</button>`+[0,2,4,7].concat([0,2,4,7].includes(k)?[]:k).sort((a,c)=>a-c).map(q=>`<button data-kk="${q}" class="${q===k?'on':''}">${kad(q)}</button>`).join('');$('uyari').classList.remove('on');kirli=true}).catch(()=>uyar('Görüntü yüklenemedi, tekrar deneyin'))}
$('serit').addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;if(q.dataset.oda)evOdayaGit(q.dataset.oda);else if(q.dataset.x==='ev')evCik();else if(q.dataset.x)icCik(q.dataset.x==='2');else if(q.dataset.n)icAc(q.dataset.n);else{secK=+q.dataset.kk;manzaraAc(true)}});
function icCik(blok){halka().baslat();gor=blok&&secB?'blok':'site';kureT.hidden=true;igne.style.visibility='';document.body.classList.remove('icerde');nokta=null;manz=null;if(gor==='blok'){buyuk=null;blokAc(secB,true);daireGoster()}else{buyuk=null;sekme('site');ikinci()}kirli=true}

/* ---------- yürüyerek gezme: örnek daire ve bahçe ---------- */
const EVL={};let E=null,evAdi='',evV=[0,0],evOda='';
const EVB={ev:{c:evT,kok:'ev/',plan:'ev/plan.webp',ad:'Örnek daire, 3+1',x:[-.35,14.55],y:[12.65,-.43],geri:'Çık'},bh:{c:bhT,kok:'bh/',plan:'bh/plan.webp',ad:'Site bahçesi',ilk:'Havuzlu meydan',geri:'Çık'}};
async function evAc(tur,oda){const T=EVB[tur];if(!EVL[tur]){try{EVL[tur]=new Ev(T.c,T.kok)}catch(e){return uyar('Bu cihaz gezintiyi açamıyor')}}const Q=EVL[tur];if(!Q.gl)return uyar('Bu cihaz gezintiyi açamıyor');uyar('Yükleniyor…');
  try{await Q.yukle();const od=oda||T.ilk||Object.keys(Q.V.bas)[0],b=Q.V.bas[od],p=Q.V.n[b.n];await Q.git(b.n,Math.atan2(b.h[0]-p[0],b.h[1]-p[1])*180/Math.PI,-4)}catch(e){return uyar('Gezinti yüklenemedi, tekrar deneyin')}
  if(gor==='ic')kureT.hidden=true;for(const k in EVB)EVB[k].c.hidden=k!==tur;for(const k in EVL)if(k!==tur)EVL[k].bosalt();evOnce=gor==='blok'?secB:null;E=Q;evAdi=tur;gor='ev';E.fov=W/H<.8?82:66;evV=[0,0];document.body.classList.remove('panel');document.body.classList.add('icerde','yur');$('mod').hidden=!(tur==='ev'&&V.aksam);evMod(mod);katS.innerHTML='';igne.style.visibility='hidden';$('uyari').classList.remove('on');evOda='';
  const P=T.x?T:Q.V.plan;$('mplan').innerHTML=`<img src="${T.plan}" alt=""><svg viewBox="0 0 ${Math.abs(P.x[1]-P.x[0])} ${Math.abs(P.y[1]-P.y[0])}"><path id="mk" d="M0 0L-1.300-2.200A2.550 2.550 0 0 1 1.300-2.200Z" fill="#c99a68" fill-opacity=".55" transform="scale(1)"/><circle id="mn" r=".3" fill="#b1402f" stroke="#fff" stroke-width=".1"/></svg>`;
  $('serit').innerHTML=`<button data-x="ev">${T.geri}</button>`+Object.keys(Q.V.bas).map(q=>`<button data-oda="${q}">${q}</button>`).join('');E.kirli=true;try{history.replaceState(null,'',tur==='ev'?'#daire':'#bahce')}catch(e){}}
let evOnce=null;const modYaz=(m,ev)=>{const g=m==='g';$('mod').querySelector('span').textContent=g?'Gündüz':ev?'Akşam':'Gece';$('mod').querySelector('svg').innerHTML=g?'<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.500 1.500M17.200 17.200l1.500 1.500M18.700 5.300l-1.500 1.500M6.800 17.200l-1.500 1.500"/>':'<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500Z"/>';$('mod').setAttribute('aria-label',g?'Gündüz görünümü':ev?'Akşam görünümü':'Gece görünümü')};
async function evMod(m){if(!E||evAdi!=='ev'||!V.aksam)return;modYaz(m,true);const ok=await E.gorunum(m==='g'?'ea/':'ev/');if(!ok)uyar('Akşam görüntüleri yüklenemedi')}
function evCik(){$('icad').hidden=false;for(const k in EVB)EVB[k].c.hidden=true;if(E)E.bosalt();$('halk').innerHTML='';document.body.classList.remove('icerde','yur');$('mod').hidden=false;modYaz(mod);igne.style.visibility='';E=null;if(evOnce){secB=evOnce;gor='blok';buyuk=null;blokAc(secB,true);if(secD!==null)daireGoster()}else{gor='site';secB=null;buyuk=null;halka().baslat();sekme('site');ikinci();try{history.replaceState(null,'','#site')}catch(e){}}kirli=true}
function evOdayaGit(od){const b=E.V.bas[od],p=E.V.n[b.n],y=Math.atan2(b.h[0]-p[0],b.h[1]-p[1])*180/Math.PI;E.donpit=-4;if(b.n===E.nok&&!E.b){E.yaw=y;E.pit=-4;E.kirli=true}else E.yuru(b.n,y)}
let evT0=0;function evUi(){const n_=performance.now(),dt_=Math.min(.05,(n_-evT0)/1000);evT0=n_;const dn=(TUS.has('e')?1:0)-(TUS.has('q')?1:0);if(dn){E.yaw+=dn*95*dt_;E.donus=null;E.kirli=true}
  if(!surukle&&(Math.abs(evV[0])>.02||Math.abs(evV[1])>.02)){E.yaw-=evV[0];E.pit=Math.max(-70,Math.min(70,E.pit+evV[1]));evV=evV.map(v=>v*.9);E.kirli=true}
  const P=EVB[evAdi].x?EVB[evAdi]:E.V.plan,sx=Math.sign(P.x[1]-P.x[0]),X=(E.P[0]-P.x[0])*sx,Y=(E.P[1]-P.y[0])*Math.sign(P.y[1]-P.y[0]),ol=P.o||1,mk=$('mk');if(mk){mk.setAttribute('transform',`translate(${X.toFixed(2)} ${Y.toFixed(2)}) rotate(${E.yaw.toFixed(1)}) scale(${ol})`);$('mn').setAttribute('cx',X.toFixed(2));$('mn').setAttribute('cy',Y.toFixed(2));$('mn').setAttribute('r',.3*ol);$('mn').setAttribute('stroke-width',.1*ol)}
  const od=E.V.oda[E.b&&E.t>.5?E.b:E.nok];if(od!==evOda){evOda=od;$('icad').textContent=od;$('icad').hidden=od in E.V.bas;for(const b of $('serit').querySelectorAll('[data-oda]')){const s=b.dataset.oda===od;b.classList.toggle('on',s);if(s)b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}}
  const h=$('halk'),K_=E.b||E.yol.length?[]:E.kom[E.nok]||[];while(h.children.length<K_.length)h.append(document.createElement('i'));while(h.children.length>K_.length)h.lastChild.remove();K_.forEach((k,i)=>{const n=E.V.n[k],q=E.ekran([n[0],n[1],n[2]-1.5],W,H),e=h.children[i];if(!q){e.style.opacity=0;return}const m=H/(2*Math.tan(E.fov*Math.PI/360)*q[2])*.42/64,ez=Math.max(.14,Math.min(1,1.5/Math.hypot(1.5,q[2])*1.1));e.style.opacity=.9;e.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) scale(${m.toFixed(3)},${(m*ez).toFixed(3)})`})}
$('yuru').addEventListener('pointerdown',e=>{if(!E)return;e.preventDefault();$('yuru').setPointerCapture(e.pointerId);$('yuru').classList.add('bas');E.basili=true;E.ofs=0;E.donus=null});for(const o of['pointerup','pointercancel'])$('yuru').addEventListener(o,()=>{$('yuru').classList.remove('bas');if(E)E.basili=false});$('yuru').addEventListener('contextmenu',e=>e.preventDefault());
$('mplan').addEventListener('click',e=>{if(!E)return;const P=EVB[evAdi].x?EVB[evAdi]:E.V.plan,r=$('mplan').getBoundingClientRect(),x=P.x[0]+(P.x[1]-P.x[0])*(e.clientX-r.left)/r.width,y=P.y[0]+(P.y[1]-P.y[0])*(e.clientY-r.top)/r.height;let k=null,m=1e9;for(const q in E.V.n){const n=E.V.n[q],d=Math.hypot(n[0]-x,n[1]-y);if(d<m){m=d;k=q}}if(k&&k!==E.nok)E.yuru(k,E.yaw)});
$('gec').onclick=()=>{vNo++;filmBit(false)};

/* ---------- alt menü ---------- */
function sekme(s){for(const b of document.querySelectorAll('nav button'))b.classList.toggle('sec',b.dataset.s===s);nokAcik=s==='gez'}
function siteye(){if(gor==='ev'){evOnce=null;evCik();return}if(gor==='ic')return icCik(false);if(gor==='blok'){try{history.replaceState(null,'','#site')}catch(e){}return blokCik()}if(gor==='ucus'){gitNo++;vKapat();gor='site';secB=null}pKap();sekme('site');try{history.replaceState(null,'','#site')}catch(e){}kirli=true}
function geri(){if(gor==='ev')evCik();else if(gor==='ic')icCik(!!manz);else if(gor==='blok')siteye();else{pKap();sekme('site')}}
$('pk').onclick=()=>gor==='blok'?siteye():(pKap(),sekme('site'));$('ad').onclick=siteye;
document.querySelector('nav').addEventListener('click',e=>{const s=e.target.closest('button')?.dataset.s;if(!s)return;sekme(s);
  if(s==='site')siteye();else if(s==='bul')bulPanel();
  else if(s==='gez')pAc('İçinde gez<small>Yürüyün ya da bir noktadan çevrenize bakın</small>',`${V.daire?'<button class="nokta" data-is="gez" style="height:150px;background-image:url(o/daire.webp)"><b>Örnek daire, 3+1</b></button>':''}${V.bahce?'<button class="nokta" data-is="bahce" style="height:130px;background-image:url(o/yuruyus.webp)"><b>Bahçede yürüyüş</b></button>':''}<h3>360° bakış noktaları</h3>`+V.nokta.map(n=>`<button class="nokta" data-n="${n.id}" style="background-image:url(o/${n.id}.webp)"><b>${n.ad}</b></button>`).join(''));
  else pAc('Bize ulaşın<small>Korenerji Mühendislik, Mimarlık</small>',`<a class="tel" href="tel:+905340624223">0534 062 42 23</a><a class="tel" href="tel:+905384383228">0538 438 32 28</a><a class="dugme ana" target="_blank" rel="noopener" href="https://wa.me/905340624223?text=${encodeURIComponent('Merhaba, Yozgat projeniz hakkında bilgi almak istiyorum.')}">WhatsApp’tan yazın</a><a class="dugme" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=39.8229,34.8196">${IK.yer}Konumu haritada aç</a><button class="dugme" data-is="film">Tanıtım uçuşunu izle</button><button class="dugme" data-is="sunum">Sunum modu, büyük ekran için</button><p class="not">Görseller proje çizimlerinden hazırlanmış temsili görüntülerdir. Çevredeki evler ve ağaçlar temsilidir.</p>`)});
$('mod').onclick=()=>{mod=mod==='n'?'g':'n';if(gor==='ev'){evMod(mod);return}modYaz(mod);
  if(gor==='site'){const i=Math.round(idx/DUR)*DUR%N;hedef=null;idx=i;const u=`d/${sekil+mod}/${i/DUR}.webp`,ad=sekil+mod;resim(u).then(img=>{if(ad!==sekil+mod)return;gecisAc(700);buyuk={i,img,ad,an:0};buyukK=1;kirli=true}).catch(()=>0);halka().baslat();ilerleme(halka().dolu/(N/4))}else if(gor==='blok'){halka().baslat();blokAc(secB,true)}else if(manz)manzaraAc(true);else icAc(nokta,true)};
$('buyut').onclick=()=>{const d=document;if(d.fullscreenElement)d.exitFullscreen();else html.requestFullscreen?.().catch(()=>uyar('Tam ekran bu tarayıcıda açılamıyor'))||uyar('Tam ekran bu tarayıcıda açılamıyor')};
if(!html.requestFullscreen)$('buyut').hidden=true;
let sunT=0;function sunumAc(){siteye();sunum=true;document.body.classList.add('sunum');html.requestFullscreen?.().catch(()=>0);sunT=setInterval(()=>$('mod').onclick(),45000)}
function sunumKapat(){sunum=false;clearInterval(sunT);document.body.classList.remove('sunum');otur()}

/* ---------- başlangıç ---------- */
let acildi=false,film=false;
async function filmAc(tekrar){const no=++gitNo,url=await sinirli(dosya(`f/${sekil}.mp4`),tekrar?9000:7000);if(!url||no!==gitNo||gor!=='site')return false;
  film=true;document.body.classList.add('film');halka().baslat();idx=0;hedef=null;hiz=0;z=1;px=py=0;buyuk=null;ikinci();kirli=true;const p=ucur(url);if(!tekrar)setTimeout(()=>$('yuk').classList.add('bitti'),120);const ok=await p;filmBit(ok);return ok}
function filmBit(ok){if(!film)return;film=false;document.body.classList.remove('film');vKapat(ok?260:420);kirli=true}
function yuklendi(){if(acildi)return;acildi=true;$('cub').firstElementChild.style.width='100%';setTimeout(()=>$('yuk').classList.add('bitti'),250);halka().baslat();setTimeout(()=>$('ipucu').style.opacity=0,7000);
  const h=location.hash.slice(1);if(h==='daire'&&V.daire)evAc('ev');else if(h==='bahce'&&V.bahce)evAc('bh');else if(/^[a-h]-[0-7]-[1-6]$/.test(h)){const[b,k,d]=coz(h),B=V.blok.find(q=>q.ad===b);if(B&&B.daire[d]){blokAc(B);secK=k;secD=d;daireGoster()}}}
fetch('veri.json').then(r=>r.json()).then(v=>{V=v;pkKur(v.pk);$('cub').firstElementChild.style.width='35%';igneKur();sekil='';const der=/^#([a-h]-[0-7]-[1-6]|daire|bahce)$/.test(location.hash);if(!der&&mod==='n')acBek=true;boyut();addEventListener('resize',boyut);requestAnimationFrame(dongu);if(acBek)filmAc().then(ok=>{acBek=false;yuklendi()});setTimeout(()=>{acBek=false;if(!film)yuklendi()},11000)}).catch(()=>{$('yuk').querySelector('p').textContent='Sayfa verisi yüklenemedi. Sayfayı yenileyin.'});
