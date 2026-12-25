/* Les Gribouilleurs — tout le jeu (Three.js r128). */
{
const $=s=>document.querySelector(s);
const hudEl1=document.getElementById('hud1'),hudEls=[hudEl1];for(let i=2;i<=4;i++){const e=hudEl1.cloneNode(true);e.id='hud'+i;hudEls[hudEls.length-1].after(e);hudEls.push(e)}
function mkHud(el){const q=c=>el.querySelector('.'+c);return{el,hearts:q('hearts'),score:q('score'),reticle:q('reticle'),prompt:q('prompt'),banner:q('banner'),tag:q('tag'),wname:q('wname'),wammo:q('wammo'),rbar:el.querySelector('.rbar i'),winv:q('winv'),wimg:q('wimg'),hurt:q('hurt'),fuel:q('fuel'),fuelBar:el.querySelector('.fuel i')}}
const huds=hudEls.map(mkHud);const HUD=()=>player?player.hud:huds[0];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v, rnd=(a,b)=>a+Math.random()*(b-a), pickOne=a=>a[Math.floor(Math.random()*a.length)];
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

if(!window.THREE){document.body.innerHTML='<p style="padding:30px;font:20px sans-serif">Le moteur 3D n\'a pas pu se charger. Vérifie la connexion internet puis recharge la page.</p>';throw new Error('no three')}

/* ---------------- son ---------------- */
let actx=null;
function audioOn(){if(!actx){try{actx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(actx&&actx.state==='suspended')actx.resume().catch(()=>{});if(actx)try{jungleStart()}catch(e){}}
function beep(f1,f2,dur,type,vol){if(!actx)return;const t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();o.type=type||'square';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+dur);g.gain.setValueAtTime(vol||.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur+.02)}
let noiseBuf=null;function noise(){if(!noiseBuf){noiseBuf=actx.createBuffer(1,actx.sampleRate,actx.sampleRate);const c=noiseBuf.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}const n=actx.createBufferSource();n.buffer=noiseBuf;return n}
// 10 pets différents : [fréquence début, fin, durée, vibrato Hz, profondeur, bulles Hz, forme, coupure]
const FARTS=[[95,55,.45,24,30,0,'sawtooth',800],[250,190,.16,42,45,0,'square',1500],[62,42,.95,13,16,9,'sawtooth',600],[70,170,.42,30,28,0,'sawtooth',900],[135,70,.26,58,60,0,'square',1100],[88,48,.7,17,20,6,'sawtooth',650],[320,130,.32,62,90,0,'triangle',2000],[110,62,.14,26,30,0,'sawtooth',900],[50,35,1.2,9,10,4,'sawtooth',450],[160,95,.38,35,50,12,'square',1000]];
let lastFart=-1;
function fart(vol,start){if(!actx)return;let v;do{v=Math.floor(Math.random()*FARTS.length)}while(v===lastFart);lastFart=v;const[f0,f1,dur,vr,vd,bub,type,cut]=FARTS[v],k=rnd(.85,1.18),t=(start||actx.currentTime),T=dur*rnd(.85,1.2);
 const o=actx.createOscillator(),l=actx.createOscillator(),lg=actx.createGain(),f=actx.createBiquadFilter(),g=actx.createGain();o.type=type;o.frequency.setValueAtTime(f0*k,t);o.frequency.exponentialRampToValueAtTime(f1*k,t+T);l.frequency.value=vr;lg.gain.value=vd*k;l.connect(lg);lg.connect(o.frequency);f.type='lowpass';f.frequency.value=cut;f.Q.value=3;
 const V=(vol||.2);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(V,t+.025);g.gain.setValueAtTime(V,t+T*.7);g.gain.exponentialRampToValueAtTime(.0001,t+T);o.connect(f);
 if(bub){const am=actx.createGain(),al=actx.createOscillator(),ag=actx.createGain();al.frequency.value=bub;ag.gain.value=.5;am.gain.value=.5;al.connect(ag);ag.connect(am.gain);f.connect(am);am.connect(g);al.start(t);al.stop(t+T+.05)}else f.connect(g);
 const n=noise(),nf=actx.createBiquadFilter(),ng=actx.createGain();nf.type='bandpass';nf.frequency.value=f0*3*k;nf.Q.value=1.2;ng.gain.value=.35;n.connect(nf);nf.connect(ng);ng.connect(g);
 g.connect(actx.destination);o.start(t);l.start(t);n.start(t);o.stop(t+T+.05);l.stop(t+T+.05);n.stop(t+T+.05);
 if(v===7&&!start)fart(vol,t+T+.07)}
function bigBoom(){if(!actx)return;const t=actx.currentTime,n=noise(),f=actx.createBiquadFilter(),g=actx.createGain();n.loop=true;f.type='lowpass';f.frequency.setValueAtTime(2400,t);f.frequency.exponentialRampToValueAtTime(90,t+1.1);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.3);n.connect(f);f.connect(g);g.connect(actx.destination);n.start(t);n.stop(t+1.35);
 const o=actx.createOscillator(),og=actx.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(28,t+.7);og.gain.setValueAtTime(.5,t);og.gain.exponentialRampToValueAtTime(.0001,t+.8);o.connect(og);og.connect(actx.destination);o.start(t);o.stop(t+.85)}
function whoosh(){if(!actx)return;const t=actx.currentTime,n=noise(),f=actx.createBiquadFilter(),g=actx.createGain();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(2500,t+.35);g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.0001,t+.45);n.connect(f);f.connect(g);g.connect(actx.destination);n.start(t);n.stop(t+.5)}
const SFX={shoot:()=>beep(900,300,.1,'square',.04),water:()=>beep(1400,700,.05,'triangle',.03),boom:()=>beep(220,40,.35,'sawtooth',.09),hit:()=>beep(500,900,.07,'triangle',.07),pop:()=>{beep(300,1200,.18,'triangle',.09);setTimeout(()=>beep(800,1600,.12,'sine',.06),60)},jump:()=>beep(260,620,.14,'sine',.07),hurt:()=>beep(220,80,.25,'sawtooth',.09),pick:()=>{beep(600,900,.08,'sine',.08);setTimeout(()=>beep(900,1300,.1,'sine',.08),70)},reload:()=>beep(180,260,.07,'square',.04),empty:()=>beep(120,100,.06,'square',.04),bounce:()=>beep(200,900,.25,'sine',.09),crate:()=>beep(160,90,.15,'square',.06),
 prout:()=>{if(!actx)return;const t=actx.currentTime,o=actx.createOscillator(),l=actx.createOscillator(),lg=actx.createGain(),g=actx.createGain(),f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=700;o.type='sawtooth';o.frequency.setValueAtTime(rnd(85,120),t);o.frequency.linearRampToValueAtTime(rnd(45,60),t+.4);l.frequency.value=rnd(18,32);lg.gain.value=28;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.42);o.connect(f);f.connect(g);g.connect(actx.destination);o.start(t);l.start(t);o.stop(t+.45);l.stop(t+.45)},
 saber:()=>{beep(160,70,.25,'sawtooth',.05);beep(900,250,.18,'sine',.05)},
 slice:()=>{beep(1400,300,.12,'triangle',.07);setTimeout(()=>beep(300,1500,.2,'triangle',.07),50)}};

/* ---------------- dessins par défaut ---------------- */
const OUT='#1b1b1b';
function S(g,fill,lw){if(fill){g.fillStyle=fill;g.fill()}g.lineWidth=lw||7;g.strokeStyle=OUT;g.lineJoin='round';g.stroke()}
function circ(g,x,y,r){g.beginPath();g.arc(x,y,r,0,Math.PI*2)}
function ell(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2)}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function limb(g,x1,y1,x2,y2,col,w){w=w||22;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=OUT;g.lineWidth=w+9;g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function star(g,x,y,r,col){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2)}g.closePath();S(g,col,5)}
function eyes(g,y,dx,r,cx){cx=cx||128;for(const s of[-1,1]){circ(g,cx+s*dx,y,r);S(g,'#fff',5);circ(g,cx+s*dx+2,y+2,r*.5);g.fillStyle=OUT;g.fill()}}
const DEF=[{id:'k5',name:'Tinchibald',role:'hero',src:KID.h2,back:true},{id:'k1',name:'Le Héros',role:'hero',src:KID.hero},{id:'k2',name:'Le Méchant Piquant',role:'villain',src:KID.villain},{id:'k3',name:'Dents-de-Scie',role:'villain',src:KID.v3},{id:'k4',name:'Grand Zigoto',role:'villain',src:KID.v4},{id:'k6',name:'Carrétoman',role:'villain',src:KID.v5},{id:'k7',name:'Tête de pois',role:'villain',src:KID.v6},{id:'k8',name:'Crayontoman',role:'villain',src:KID.v7},{id:'k9',name:'Superman-labar',role:'villain',src:KID.v8,gum:true},{id:'k11',name:'Nulos',role:'villain',src:KID.v9,side:KID.v9s,roll:true},{id:'k12',name:'Le Méchant Sap',role:'villain',src:KID.v10,snow:true},{id:'k10',name:'Zigotoman',role:'hero',src:KID.h3},];
let chars=[];
const wImg={};
function loadImg(src){return new Promise(res=>{const im=new Image();im.onload=()=>{const c=mk(im.width,im.height);c.getContext('2d').drawImage(im,0,0);res(c)};im.onerror=()=>res(null);im.src=src})}
function loadChars(){
 const defs=DEF.map(d=>{if(d.src)return Promise.all([loadImg(d.src),d.side?loadImg(d.side):null]).then(([c,sc])=>c&&{id:d.id,name:d.name,role:d.role,back:!!d.back,gum:!!d.gum,snow:!!d.snow,roll:!!d.roll,sideCanvas:sc||null,canvas:c,url:d.src,custom:false,kid:true});const c=mk(256,400);d.draw(c.getContext('2d'));return Promise.resolve({id:d.id,name:d.name,role:d.role,canvas:c,url:c.toDataURL(),custom:false})});
 const saved=store.get('grib.chars',[]).map(s2=>loadImg(s2.url).then(c=>c&&{id:s2.id,name:s2.name,role:s2.role,url:s2.url,canvas:c,custom:true}));
 const weps=Promise.all([loadImg(KID.prout),loadImg(KID.sabre),loadImg(KID.pexp),loadImg(KID.noel)]).then(([a,b,c,d])=>{wImg.prout=a;wImg.sabre=b;wImg.pexp=c;wImg.noel=d});
 return Promise.all([Promise.all(defs),Promise.all(saved),weps]).then(([a,b])=>{chars=a.concat(b).filter(Boolean);const H=heroes();if(H.length){if(!H.some(c=>c.id===heroId))heroId=H[0].id;if(!H.some(c=>c.id===hero2Id))hero2Id=(H[1]||H[0]).id;if(!H.some(c=>c.id===hero3Id))hero3Id=(H[2]||H[0]).id;if(!H.some(c=>c.id===hero4Id))hero4Id=(H[3]||H[1]||H[0]).id}});
}
const saveChars=()=>store.set('grib.chars',chars.filter(c=>c.custom).map(c=>({id:c.id,name:c.name,role:c.role,url:c.url})));
const heroes=()=>chars.filter(c=>c.role==='hero'), villains=()=>chars.filter(c=>c.role==='villain');
let startWave=store.get('grib.wave',1),heroId=store.get('grib.hero3','k5'), diff=store.get('grib.diff','facile');

/* ---------------- photo -> découpe ---------------- */
function processPhoto(img,thr){
 const max=560;let w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;const sc=Math.min(1,max/Math.max(w,h));w=Math.max(16,Math.round(w*sc));h=Math.max(16,Math.round(h*sc));
 const c=mk(w,h),g=c.getContext('2d');g.drawImage(img,0,0,w,h);const id=g.getImageData(0,0,w,h),d=id.data,N=w*h;
 // 1. fond local (fermeture : efface les traits fins, garde ombres et dégradés)
 const Lm=new Float32Array(N),hist=new Uint32Array(256);for(let i=0;i<N;i++){const l=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];Lm[i]=l;hist[l|0]++}
 const R=Math.max(6,Math.round(Math.max(w,h)*.022));
 const filt=(src,isMax)=>{const tmp=new Float32Array(N),o=new Float32Array(N);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=isMax?0:255;for(let k=Math.max(0,x-R),e=Math.min(w-1,x+R);k<=e;k++){const v=src[y*w+k];if(isMax?v>m:v<m)m=v}tmp[y*w+x]=m}
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){let m=isMax?0:255;for(let k=Math.max(0,y-R),e=Math.min(h-1,y+R);k<=e;k++){const v=tmp[k*w+x];if(isMax?v>m:v<m)m=v}o[y*w+x]=m}return o};
 const bg=filt(filt(Lm,true),false);
 let acc=0,paper=255;for(let v=255;v>=0;v--){acc+=hist[v];if(acc>N*.08){paper=v;break}}paper=Math.max(60,paper);
 // éclairage de la feuille : blocs larges, seulement les pixels gris (pas les couleurs du dessin)
 const Bk=Math.max(16,Math.round(Math.max(w,h)/6)),gw=Math.ceil(w/Bk),gh=Math.ceil(h/Bk),Gc=[0,1,2].map(()=>new Float32Array(gw*gh));
 for(let i=0;i<N;i++){const r0=d[i*4],g0=d[i*4+1],b0=d[i*4+2],mx=Math.max(r0,g0,b0),mn=Math.min(r0,g0,b0);if(mx<60||(mx-mn)/mx>.15)continue;const k=(((i/w)|0)/Bk|0)*gw+((i%w)/Bk|0);if(r0>Gc[0][k])Gc[0][k]=r0;if(g0>Gc[1][k])Gc[1][k]=g0;if(b0>Gc[2][k])Gc[2][k]=b0}
 const Sc=Gc.map(G=>{const o=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let sm=0,n=0;for(let j=-1;j<=1;j++)for(let q=-1;q<=1;q++){const xx=x+q,yy=y+j;if(xx<0||yy<0||xx>=gw||yy>=gh)continue;const v=G[yy*gw+xx];if(v>=60){sm+=v;n++}}o[y*gw+x]=n?sm/n:paper}return o});
 const lightAt=(G,x,y)=>{const fx=clamp(x/Bk-.5,0,gw-1),fy=clamp(y/Bk-.5,0,gh-1),x0=fx|0,y0=fy|0,x1=Math.min(gw-1,x0+1),y1=Math.min(gh-1,y0+1),ax=fx-x0,ay=fy-y0;return(G[y0*gw+x0]*(1-ax)+G[y0*gw+x1]*ax)*(1-ay)+(G[y1*gw+x0]*(1-ax)+G[y1*gw+x1]*ax)*ay};
 const t=thr/400,mask=new Uint8Array(N);
 for(let i=0;i<N;i++){const b2=Math.max(30,bg[i]),mx=Math.max(d[i*4],d[i*4+1],d[i*4+2]),mn=Math.min(d[i*4],d[i*4+1],d[i*4+2]);if((b2-Lm[i])/b2>t||(mx>40&&(mx-mn)/mx>.28))mask[i]=1;const px=i%w,py=(i/w)|0,cv=[0,1,2].map(ch=>Math.min(255,d[i*4+ch]*255/Math.max(60,lightAt(Sc[ch],px,py)))),cmx=Math.max(...cv),cmn=Math.min(...cv),grey=cmx<30||(cmx-cmn)/cmx<.22,gn=grey?2.6:1.15,off=grey?20:8;for(let ch=0;ch<3;ch++)d[i*4+ch]=255-Math.min(255,Math.max(0,255-cv[ch]-off)*gn)}
 // 2. boucher les trous du trait, remplir l'intérieur
 const dil=(m,r)=>{const tt=new Uint8Array(N),o=new Uint8Array(N);for(let y=0;y<h;y++){let s2=0;const row=y*w;for(let x=-r;x<w;x++){const a=x+r;if(a<w)s2+=m[row+a];const b=x-r-1;if(b>=0)s2-=m[row+b];if(x>=0)tt[row+x]=s2>0?1:0}}for(let x=0;x<w;x++){let s2=0;for(let y=-r;y<h;y++){const a=y+r;if(a<h)s2+=tt[a*w+x];const b=y-r-1;if(b>=0)s2-=tt[b*w+x];if(y>=0)o[y*w+x]=s2>0?1:0}}return o};
 const inv=m=>{const o=new Uint8Array(N);for(let i=0;i<N;i++)o[i]=m[i]?0:1;return o};
 const r=Math.max(2,Math.round(Math.max(w,h)*.012)),dm=dil(mask,r),out=new Uint8Array(N),st=[];
 const seed=i=>{if(!out[i]&&!dm[i]){out[i]=1;st.push(i)}};
 for(let x=0;x<w;x++){seed(x);seed((h-1)*w+x)}for(let y=0;y<h;y++){seed(y*w);seed(y*w+w-1)}
 while(st.length){const i=st.pop(),x=i%w;if(x>0)seed(i-1);if(x<w-1)seed(i+1);if(i>=w)seed(i-w);if(i<N-w)seed(i+w)}
 const ins=inv(dil(out,r));
 // 3. garder les morceaux qui ne touchent pas le bord (ombres, table, bord de feuille)
 const lab=new Int32Array(N),info=[null];let L=0;
 for(let i=0;i<N;i++){if(!ins[i]||lab[i])continue;L++;let n=0,edge=false;lab[i]=L;st.push(i);while(st.length){const j=st.pop(),x=j%w,y=(j/w)|0;n++;if(x===0||y===0||x===w-1||y===h-1)edge=true;for(const k of[x>0?j-1:-1,x<w-1?j+1:-1,j>=w?j-w:-1,j<N-w?j+w:-1])if(k>=0&&ins[k]&&!lab[k]){lab[k]=L;st.push(k)}}info.push({n,edge})}
 let big=0;for(const f of info)if(f&&!f.edge)big=Math.max(big,f.n);const useEdge=big===0;if(useEdge)for(const f of info)if(f)big=Math.max(big,f.n);
 const keep=new Uint8Array(N);for(let i=0;i<N;i++){const f=info[lab[i]];if(f&&(useEdge||!f.edge)&&f.n>=Math.max(40,big*.03))keep[i]=1}
 // 4. contour net façon figurine découpée
 const rim=dil(inv(keep),2);let x0=w,y0=h,x1=-1,y1=-1;
 for(let i=0;i<N;i++){if(keep[i]){const x=i%w,y=(i/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(rim[i]){d[i*4]=d[i*4+1]=d[i*4+2]=45}d[i*4+3]=255}else d[i*4+3]=0}
 if(x1<0)return null;
 g.putImageData(id,0,0);const p=3;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(w-1,x1+p);y1=Math.min(h-1,y1+p);
 const o=mk(x1-x0+1,y1-y0+1);o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o;
}
window.__gribProcess=processPhoto;

/* ---------------- moteur 3D ---------------- */
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('#view').appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#a9bba3');scene.fog=new THREE.Fog('#93a88d',22,85);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,300);camera.position.set(0,8,-20);const camera2=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,300),camera3=camera2.clone(),camera4=camera2.clone();const cams=[camera,camera2,camera3,camera4];
const hemi=new THREE.HemisphereLight('#d8ead0','#3a4526',.85);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe7b5',1.15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:130});sun.shadow.bias=-.0006;scene.add(sun,sun.target);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});

function ctex(w,h,draw,rx,ry){const c=mk(w,h);draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry||rx)}return t}
let ARENA=30,boxes=[],tanks=[];const AIR=k=>k==='heli'||k==='bomber'||k==='jet',NAV=k=>k==='cruiser'||k==='sub'||k==='lanceur';
// monde cyclique (ville) : WRAP = largeur d'un carreau ; on ressort de l'autre côté
let WRAP=0;const wrapD=d=>WRAP?d-WRAP*Math.round(d/WRAP):d;
function wrapP(p){if(!WRAP)return false;const h=WRAP/2;let c=false;if(p.x>h){p.x-=WRAP;c=true}else if(p.x<-h){p.x+=WRAP;c=true}if(p.z>h){p.z-=WRAP;c=true}else if(p.z<-h){p.z+=WRAP;c=true}return c}
let WCUR=null,INST_CELL=0;
// monde sans bord : sol et chemins suivent le joueur (sx, sz = pas de la texture ; 0 = copie la plus proche)
function follow(W,o,sx,sz){o.userData.nostat=true;(W.follow=W.follow||[]).push({o,bx:o.position.x,bz:o.position.z,sx,sz});return o}
// chaque objet fixe est posé, à l'affichage, à la copie la plus proche du joueur
function wrapStat(W){for(const t of W.tanks)t.g.userData.veh=true;W.stat=W.group.children.filter(o=>!o.userData.veh&&!o.userData.nostat).map(o=>({o,bx:o.position.x,bz:o.position.z,cx:o.position.x,cz:o.position.z}))}
// points d'apparition des méchants partout dans le carreau (hors obstacles)
function wrapSpawns(W,step){const A=W.arena;for(let x=-A+step/2;x<A;x+=step)for(let z=-A+step/2;z<A;z+=step){if(W.boxes.some(b=>x>b.min.x-1.5&&x<b.max.x+1.5&&z>b.min.z-1.5&&z<b.max.z+1.5))continue;W.spawns.push([x,z])}}
function bound(p,r){if(WRAP){wrapP(p);return}p.x=clamp(p.x,-ARENA+r,ARENA-r);p.z=clamp(p.z,-ARENA+r,ARENA-r)}
// rampes : boîte en pente (ax = axe de la pente, a0 = bas, a1 = haut)
function rampH(b,x,z){const a=b.ax==='x'?x:z,t=clamp((a-b.a0)/(b.a1-b.a0),0,1);return b.y0+(b.y1-b.y0)*t}
const W1={name:'jungle',group:new THREE.Group(),boxes:[],tanks:[],arena:72,wrap:true,start:{x:0,z:-13}},W2={name:'desert',group:new THREE.Group(),boxes:[],tanks:[],arena:110,wrap:true,start:{x:0,z:-18},spawns:[[-40,-40],[40,-40],[-40,40],[40,40],[0,-42],[0,42],[-42,10],[42,-10]],spots:[{x:5,z:-21,w:'explo'},{x:-5,z:-21,w:'lqp'},{x:0,z:-26,w:'calf'},{x:-6,z:-26,w:'flamme'},{x:10,z:-21,w:'trounoir'},{x:-30,z:-8,w:'tomates'},{x:30,z:8,w:'confettis'},{x:0,z:0,y:1.2,w:'lqp'},{x:-30,z:30,y:1.8,w:'laser'},{x:30,z:-30,y:1.8,w:'calf'},{x:0,z:30,w:'laser'},{x:6,z:-26,w:'jetpack'},{x:-34,z:20,w:'jetpack'},{x:-10,z:-26,w:'pexp'},{x:10,z:-26,w:'noel'}]};
scene.add(W1.group,W2.group);const _sceneAdd=scene.add.bind(scene);let capG=W1.group;scene.add=function(...a){if(capG){capG.add(...a);return this}return _sceneAdd(...a)};boxes=W1.boxes;tanks=W1.tanks;
// ---------- monde : base militaire cachée dans la forêt amazonienne ----------
let seedR=20261203;const srnd=()=>{seedR=(seedR*16807)%2147483647;return(seedR-1)/2147483646},sr=(a,b)=>a+srnd()*(b-a);
const litter=ctex(256,256,(g,w,h)=>{g.fillStyle='#3d4c29';g.fillRect(0,0,w,h);const C=['rgba(92,70,40,.55)','rgba(60,80,38,.55)','rgba(110,88,52,.45)','rgba(40,58,30,.6)','rgba(130,110,60,.35)'];for(let i=0;i<900;i++){g.save();g.translate(Math.random()*w,Math.random()*h);g.rotate(Math.random()*6.3);g.fillStyle=C[i%C.length];g.beginPath();g.ellipse(0,0,rnd(2,6),rnd(1,2.5),0,0,7);g.fill();g.restore()}for(let i=0;i<500;i++){g.fillStyle='rgba(90,130,60,.35)';g.fillRect(Math.random()*w,Math.random()*h,1,rnd(3,7))}},34);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(170,170),new THREE.MeshStandardMaterial({map:litter,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);follow(W1,ground,5,5);
const mudT=ctex(256,256,(g,w,h)=>{g.fillStyle='#5b4530';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=Math.random()<.5?'rgba(40,28,18,.35)':'rgba(120,96,66,.3)';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rnd(3,14),rnd(2,7),Math.random()*3,0,7);g.fill()}for(let i=0;i<5;i++){g.fillStyle='rgba(70,80,70,.5)';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rnd(10,22),rnd(5,10),Math.random()*3,0,7);g.fill()}},1);
function mudPatch(geo,x,z,ry,rep){const t=mudT.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;m.rotation.z=ry||0;m.position.set(x,.01,z);m.receiveShadow=true;scene.add(m);return m}
mudPatch(new THREE.CircleGeometry(8.5,40),0,0,0,[4,4]);
// deux chemins de boue qui traversent tout (ils suivent le joueur : on ne voit jamais leur bout)
follow(W1,mudPatch(new THREE.PlaneGeometry(3.4,300),0,0,0,[1.5,82]),0,300/82);follow(W1,mudPatch(new THREE.PlaneGeometry(3.4,300),0,0,Math.PI/2,[1.5,82]),300/82,0);
// textures de la jungle
const leafT=ctex(256,256,(g,w,h)=>{const C=['#2f5a2a','#3e6b32','#4b7a3a','#2a4d27','#56803f'];for(let i=0;i<9;i++){g.save();g.translate(w/2+rnd(-20,20),h);g.rotate(rnd(-1.25,1.25));const L=rnd(150,230),W=rnd(26,44);g.fillStyle=C[i%C.length];g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(W,-L*.5,0,-L);g.quadraticCurveTo(-W,-L*.5,0,0);g.fill();g.strokeStyle='rgba(20,40,15,.6)';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-L*.95);g.stroke();g.lineWidth=1;for(let y=20;y<L*.9;y+=14){g.beginPath();g.moveTo(0,-y);g.lineTo(W*.6,-y-12);g.moveTo(0,-y);g.lineTo(-W*.6,-y-12);g.stroke()}g.restore()}});
const frondT=ctex(256,64,(g,w,h)=>{g.strokeStyle='#4a5a2a';g.lineWidth=4;g.beginPath();g.moveTo(0,h/2);g.quadraticCurveTo(w/2,h/2-4,w,h/2+6);g.stroke();for(let x=10;x<w-6;x+=7){const L=(1-x/w)*24+6;g.strokeStyle=x%14?'#3d6a30':'#4f7d3a';g.lineWidth=3;g.beginPath();g.moveTo(x,h/2);g.lineTo(x+10,h/2-L);g.moveTo(x,h/2);g.lineTo(x+10,h/2+L);g.stroke()}});
const plantM=new THREE.MeshStandardMaterial({map:leafT,alphaTest:.45,side:THREE.DoubleSide,roughness:.8});
const frondM=new THREE.MeshStandardMaterial({map:frondT,alphaTest:.4,side:THREE.DoubleSide,roughness:.8});
// géométries instanciées
const crossGeo=(()=>{const a=new THREE.PlaneGeometry(1,1);a.translate(0,.5,0);const b=a.clone();b.rotateY(Math.PI/2);const g=new THREE.BufferGeometry();const pa=[...a.attributes.position.array,...b.attributes.position.array],uv=[...a.attributes.uv.array,...b.attributes.uv.array],nm=[...a.attributes.normal.array,...b.attributes.normal.array],ix=[...a.index.array,...Array.from(b.index.array).map(i=>i+4)];g.setAttribute('position',new THREE.Float32BufferAttribute(pa,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nm,3));g.setIndex(ix);return g})();
const PARTS={
 trunk:{geo:new THREE.CylinderGeometry(.45,.8,1,10).translate(0,.5,0),mat:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1})},
 fin:{geo:new THREE.BoxGeometry(.14,1,1).translate(0,.5,.5),mat:new THREE.MeshStandardMaterial({color:'#5a5040',roughness:1})},
 blob:{geo:new THREE.IcosahedronGeometry(1,1),mat:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.95,flatShading:true})},
 palm:{geo:new THREE.CylinderGeometry(.16,.26,1,8).translate(0,.5,0),mat:new THREE.MeshStandardMaterial({color:'#6a5a44',roughness:1})},
 frond:{geo:new THREE.PlaneGeometry(1,.3).translate(.5,0,0),mat:frondM},
 plant:{geo:crossGeo,mat:plantM},
 liana:{geo:new THREE.CylinderGeometry(.035,.035,1,5).translate(0,-.5,0),mat:new THREE.MeshStandardMaterial({color:'#4a5a2a',roughness:1})},
 rock:{geo:new THREE.DodecahedronGeometry(1,0),mat:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,flatShading:true})}};
const INST={};let INSIDE=true;
const _o=new THREE.Object3D(),_c=new THREE.Color();
function put(k,x,y,z,sx,sy,sz,ry,rx,rz,col){_o.position.set(x,y,z);_o.rotation.set(rx||0,ry||0,rz||0);_o.scale.set(sx,sy,sz);_o.updateMatrix();const key=k+(INSIDE?'':'|o');(INST[key]=INST[key]||[]).push([_o.matrix.clone(),col])}
const leafC=['#2c4a24','#365a2b','#40632f','#2f5230','#4a6b33','#3b5226'];
function giantTree(x,z,s,inside){const H=sr(13,19)*s;put('trunk',x,0,z,s,H,s,0,0,0,pickOneS(['#6e6553','#5f5747','#77705c']));
 for(let i=0;i<5;i++){const a=i/5*6.28+sr(-.3,.3);put('fin',x+Math.sin(a)*.25*s,0,z+Math.cos(a)*.25*s,s,sr(1.4,2.4)*s,sr(1.2,1.8)*s,a,0,0)}
 for(let i=0;i<7;i++){const a=srnd()*6.28,r=sr(0,4)*s,rr=sr(2.6,4.2)*s;put('blob',x+Math.sin(a)*r,H+sr(-1,1.5)*s,z+Math.cos(a)*r,rr,rr*.55,rr,srnd()*6,0,0,pickOneS(leafC))}
 const nl=inside?3:1;for(let i=0;i<nl;i++){const a=srnd()*6.28,r=sr(2,4)*s,L=H-sr(1.5,4);put('liana',x+Math.sin(a)*r,H-.5,z+Math.cos(a)*r,1,L,1,0,sr(-.05,.05),sr(-.05,.05))}}
function palm(x,z,s){const H=sr(5,8)*s,lean=sr(-.18,.18),lz=sr(-.18,.18);put('palm',x,0,z,s,H,s,0,lean,lz);
 const px=x-H*Math.sin(lz),py=H*Math.cos(lz)*Math.cos(lean),pz=z+H*Math.cos(lz)*Math.sin(lean);for(let i=0;i<8;i++){const a=i/8*6.28+sr(-.2,.2),L=sr(2.6,3.6)*s;put('frond',px,py-.1,pz,L,L,1,a,0,-sr(.25,.75))}}
function plant(x,z,s,col){put('plant',x,0,z,s,s*sr(.7,1.1),s,srnd()*3.14,0,0,col)}
const pickOneS=a=>a[Math.floor(srnd()*a.length)];

const clouds=[];
function buildInstances(){for(const key in INST){const L=INST[key];if(!L.length)continue;const[k,out]=key.split('|'),P=PARTS[k];
 // monde sans bord : un paquet par case (posé à la copie la plus proche, et caché hors de l'écran)
 if(INST_CELL){const C=INST_CELL,cells={};for(const e of L){const m=e[0].elements,ck=Math.floor(m[12]/C)+','+Math.floor(m[14]/C);(cells[ck]=cells[ck]||[]).push(e)}
  if(!P.geo.boundingSphere)P.geo.computeBoundingSphere();const gr=P.geo.boundingSphere.radius+P.geo.boundingSphere.center.length(),v=new THREE.Vector3(),sc=new THREE.Vector3(),q=new THREE.Quaternion();
  for(const ck in cells){const E=cells[ck],[i,j]=ck.split(',').map(Number),cx=(i+.5)*C,cz=(j+.5)*C,g=new THREE.BufferGeometry();for(const a in P.geo.attributes)g.setAttribute(a,P.geo.attributes[a]);if(P.geo.index)g.setIndex(P.geo.index);
   const im=new THREE.InstancedMesh(g,P.mat,E.length),bb=new THREE.Box3();
   E.forEach(([m,c],n)=>{const mm=m.clone();mm.elements[12]-=cx;mm.elements[14]-=cz;im.setMatrixAt(n,mm);mm.decompose(v,q,sc);const r=gr*Math.max(sc.x,sc.y,sc.z);bb.expandByPoint(v.clone().addScalar(r));bb.expandByPoint(v.clone().addScalar(-r));if(c)im.setColorAt(n,_c.set(c))});
   g.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=!out&&!['plant','frond','liana'].includes(k);im.receiveShadow=!out;im.position.set(cx,0,cz);scene.add(im)}
  continue}
 const im=new THREE.InstancedMesh(P.geo,P.mat,L.length);L.forEach(([m,c],i)=>{im.setMatrixAt(i,m);if(c){im.setColorAt(i,_c.set(c))}});if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=!out&&!['plant','frond','liana'].includes(k);im.receiveShadow=!out;im.frustumCulled=false;scene.add(im)}}
/* ---------------- décor & collisions ---------------- */
function texRep(t,rx,ry){const c=t.clone();c.needsUpdate=true;c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(rx,ry);return c}
const camoT=ctex(256,256,(g,w,h)=>{g.fillStyle='#646a52';g.fillRect(0,0,w,h);const C=['#4c5638','#6b5a40','#3e4630','#7a7a5c'];for(let i=0;i<46;i++){g.fillStyle=C[i%4];g.beginPath();const x=Math.random()*w,y=Math.random()*h;for(let k=0;k<7;k++){const a=k/7*6.28,r=rnd(10,30);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.7)}g.fill()}g.strokeStyle='rgba(30,30,20,.35)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()});
const dcamoT=ctex(256,256,(g,w,h)=>{g.fillStyle='#c8a874';g.fillRect(0,0,w,h);const C=['#a8865a','#8c6d45','#d9c093','#b59366'];for(let i=0;i<46;i++){g.fillStyle=C[i%4];g.beginPath();const x=Math.random()*w,y=Math.random()*h;for(let k=0;k<7;k++){const a=k/7*6.28,r=rnd(10,30);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.7)}g.fill()}});
const stoneT=ctex(256,128,(g,w,h)=>{g.fillStyle='#c9a26a';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let i=-1;i<5;i++){const x=i*64+(r%2)*32,y=r*32;g.fillStyle=['#c9a26a','#bf975f','#d3ae78','#b88f58'][(i+r*3+8)%4];g.fillRect(x+2,y+2,60,28);g.strokeStyle='rgba(110,80,45,.45)';g.lineWidth=2;g.strokeRect(x+2,y+2,60,28)}for(let i=0;i<400;i++){g.fillStyle='rgba(90,60,30,.15)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}});
const sandT=ctex(256,128,(g,w,h)=>{g.fillStyle='#6f6346';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let i=-1;i<5;i++){const x=i*64+(r%2)*32,y=r*32;const gr=g.createLinearGradient(0,y,0,y+30);gr.addColorStop(0,'#a8976d');gr.addColorStop(1,'#7d6e4c');g.fillStyle=gr;rr(g,x+2,y+2,60,28,12);g.fill();g.strokeStyle='rgba(60,50,30,.5)';g.lineWidth=2;g.stroke()}});
const woodT=ctex(128,128,(g,w,h)=>{g.fillStyle='#5a3f27';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle=x%32?'#634630':'#553a24';g.fillRect(x,0,15,h);g.strokeStyle='rgba(30,18,10,.6)';g.lineWidth=2;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let i=0;i<60;i++){g.strokeStyle='rgba(40,25,12,.35)';g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.lineTo(x+rnd(-1,1),y+rnd(6,18));g.stroke()}});
const crateT=ctex(128,128,(g,w,h)=>{g.fillStyle='#4b5a2e';g.fillRect(0,0,w,h);g.strokeStyle='#3a4623';g.lineWidth=3;for(let y=0;y<h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.lineWidth=10;g.strokeStyle='#3d4a25';g.strokeRect(5,5,w-10,h-10);g.fillStyle='rgba(225,215,170,.85)';g.font='bold 24px sans-serif';g.textAlign='center';g.fillText('MUN.',w/2,h/2+4);g.font='bold 12px sans-serif';g.fillText('7.62 · ◆ ◆',w/2,h/2+22)});
const hazT=ctex(128,32,(g,w,h)=>{g.fillStyle='#1c1c1c';g.fillRect(0,0,w,h);g.fillStyle='#c9a227';for(let x=-32;x<w;x+=24){g.beginPath();g.moveTo(x,h);g.lineTo(x+12,h);g.lineTo(x+24,0);g.lineTo(x+12,0);g.fill()}});
const crateGeo=new THREE.BoxGeometry(1,1,1);
const MAT=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.9},o));
// plusieurs pavés fusionnés en une seule forme (une seule chose à dessiner pour la carte graphique)
// parts : [x0,x1,y0,y1,z0,z1,couleur] ; uvS : taille d'un motif de texture en mètres (fenêtres des façades)
function boxesGeo(parts,uvS){const P=[],N=[],U=[],C=[],I=[];const col=new THREE.Color();
 for(const[x0,x1,y0,y1,z0,z1,c]of parts){if(x1-x0<.01||y1-y0<.01||z1-z0<.01)continue;const w=x1-x0,h=y1-y0,d=z1-z0,g=new THREE.BoxGeometry(w,h,d);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  const pa=g.attributes.position.array,na=g.attributes.normal.array,ua=g.attributes.uv.array,o=P.length/3;if(c)col.set(c);
  for(let i=0;i<pa.length/3;i++){P.push(pa[i*3],pa[i*3+1],pa[i*3+2]);N.push(na[i*3],na[i*3+1],na[i*3+2]);const f=Math.floor(i/4);let u=ua[i*2],v=ua[i*2+1];
   if(uvS){if(f===2||f===3){u=.02;v=.02}else{u*=(f<2?d:w)/uvS;v*=h/uvS}}U.push(u,v);C.push(col.r,col.g,col.b)}
  for(const k of g.index.array)I.push(k+o);g.dispose()}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return g}
// plafond au-dessus de la tête (pour ne pas traverser les plafonds en sautant ou en jetpack)
function ceilAt(x,z,r,y0,y1){let c=null;const q=r*.7;for(const b of boxes){if(b.dead||b.ramp)continue;if(x+q>b.min.x&&x-q<b.max.x&&z+q>b.min.z&&z-q<b.max.z&&b.min.y>=y0-.05&&b.min.y<y1&&(c==null||b.min.y<c))c=b.min.y}return c}
// pièces intérieures (maisons, halls d'immeubles) : la caméra reste dedans
function roomAt(p){const W=curWorld==='ville'?W4:null;if(!W||!W.rooms)return null;for(const R of W.rooms)if(p.x>R.x0&&p.x<R.x1&&p.z>R.z0&&p.z<R.z1&&p.y<R.y1-1)return R;return null}
function addBox(x,z,w,d,h,type,color,y0){
 y0=y0||0;let mesh=null;
 if(type==='crate'){mesh=new THREE.Mesh(crateGeo,MAT({map:crateT}));mesh.scale.set(w,h,d)}
 else if(type==='barrel'){mesh=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2,h,18),MAT({color:'#4d5a33',roughness:.6,metalness:.2}));const band=new THREE.Mesh(new THREE.CylinderGeometry(w/2+.02,w/2+.02,.22,18,1,true),MAT({map:texRep(hazT,3,1)}));for(const y of[-h/2+.12,h/2-.12]){const rg=new THREE.Mesh(new THREE.TorusGeometry(w/2,.025,6,18),MAT({color:'#2f3620'}));rg.rotation.x=Math.PI/2;rg.position.y=y;mesh.add(rg)}c.castShadow=true;mesh.add(c,band)}
 else if(type==='tramp'){mesh=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2*.92,h,28),MAT({color:'#3a3f38',metalness:.6,roughness:.4}));const top=new THREE.Mesh(new THREE.CircleGeometry(w/2*.8,28),MAT({color:'#1f2420',metalness:.3}));top.rotation.x=-Math.PI/2;top.position.y=h/2+.01;const ring=new THREE.Mesh(new THREE.TorusGeometry(w/2*.86,.06,8,32),new THREE.MeshStandardMaterial({color:'#7dff6a',emissive:'#5fdc4a',emissiveIntensity:1.2}));ring.rotation.x=Math.PI/2;ring.position.y=h/2+.02;const core=new THREE.Mesh(new THREE.CircleGeometry(w/2*.25,20),new THREE.MeshStandardMaterial({color:'#7dff6a',emissive:'#5fdc4a',emissiveIntensity:.8}));core.rotation.x=-Math.PI/2;core.position.y=h/2+.02;mesh.add(c,top,ring,core);c.castShadow=true;mesh.userData.ring=ring;glowRings.push(ring)}
 else if(type==='sand'){mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[MAT({map:texRep(sandT,d/2,h/1)}),MAT({map:texRep(sandT,d/2,h/1)}),MAT({color:'#8f7f58'}),MAT({color:'#8f7f58'}),MAT({map:texRep(sandT,w/2,h/1)}),MAT({map:texRep(sandT,w/2,h/1)})])}
 else if(type==='bunker'){mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),MAT({map:texRep(camoT,Math.max(w,d)/4,1),roughness:.95}))}
 else if(type==='wood'){mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),MAT({map:texRep(woodT,Math.max(w,d)/1.5,h/1.5)}))}
 else if(type==='stone'){mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),MAT({map:texRep(stoneT,Math.max(w,d)/2,Math.max(.5,h/1))}))}
 else if(type==='tent'){const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,h);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false});g.translate(0,-h/2,-d/2);mesh=new THREE.Group();const t=new THREE.Mesh(g,MAT({map:texRep(color==='desert'?dcamoT:camoT,1,1),side:THREE.DoubleSide}));t.castShadow=true;mesh.add(t);const door=new THREE.Mesh(new THREE.PlaneGeometry(w*.35,h*.6),MAT({color:'#1d2116'}));door.position.set(0,-h*.18,-d/2-.01);door.rotation.y=Math.PI;mesh.add(door)}
 else if(type==='log'){mesh=new THREE.Mesh(new THREE.CylinderGeometry(h/2,h/2*1.1,w,12),MAT({color:'#5b4630'}));mesh.rotation.z=Math.PI/2}
 else if(type==='ice'){mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),iceM)}
 else if(type!=='tree'&&type!=='rock'&&type!=='icewall'&&type!=='solid'){mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),MAT({color:color||'#5d6447'}))}
 if(mesh){mesh.position.set(x,y0+h/2,z);mesh.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(mesh)}
 const b={min:{x:x-w/2,y:y0,z:z-d/2},max:{x:x+w/2,y:y0+h,z:z+d/2},type,mesh,hp:type==='crate'?3:type==='barrel'?1:0,dead:false,flash:0};boxes.push(b);return b;
}
const glowRings=[];
// --- le bunker central (même place que l'ancien fort)
addBox(0,0,8,8,1.2,'bunker');addBox(-5,0,2,2.4,.6,'sand');addBox(5,0,2,2.4,.6,'sand');addBox(0,5,2.4,2,.6,'sand');
addBox(2.6,2.6,2,2,1.2,'bunker',null,1.2);addBox(-2.6,-2.6,1,1,1,'crate',null,1.2);
{const slit=new THREE.Mesh(new THREE.BoxGeometry(2.04,.16,2.04),MAT({color:'#121510'}));slit.position.set(2.6,2,2.6);scene.add(slit);
 const fr=new THREE.Mesh(new THREE.BoxGeometry(8.1,.22,8.1),MAT({map:texRep(sandT,4,.3)}));fr.position.set(0,1.31,0);scene.add(fr);
 // radar qui tourne + antenne avec voyant rouge
 const radar=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,1,8),MAT({color:'#3b3f36',metalness:.6}));pole.position.y=.5;radar.add(pole);const dish=new THREE.Mesh(new THREE.SphereGeometry(.7,20,10,0,Math.PI*2,0,1.1),MAT({color:'#7b806e',metalness:.4,side:THREE.DoubleSide}));dish.rotation.x=-1.1;dish.position.y=1.1;radar.add(dish);radar.position.set(2.6,2.4,2.6);scene.add(radar);window.__radar=radar;
 const ant=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,4.5,6),MAT({color:'#2d302a',metalness:.6}));ant.position.set(-3.4,1.2+2.25,3.4);scene.add(ant);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:'#ff3b30'}));lamp.position.set(-3.4,5.75,3.4);scene.add(lamp);window.__lamp=lamp;
 // filet de camouflage au-dessus du poste
 const netT=ctex(256,256,(g,w,h)=>{g.strokeStyle='rgba(40,46,28,.9)';g.lineWidth=2;for(let i=0;i<w;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.moveTo(i,0);g.lineTo(i-h,h);g.stroke()}const C=['#4a5a2f','#5d4c33','#3d4a27','#6a6a45'];for(let i=0;i<120;i++){g.fillStyle=C[i%4];g.save();g.translate(Math.random()*w,Math.random()*h);g.rotate(Math.random()*6);g.beginPath();g.ellipse(0,0,rnd(5,12),rnd(3,6),0,0,7);g.fill();g.restore()}});
 const mkNet=(x,z,w,d,y)=>{const n=new THREE.Mesh(new THREE.PlaneGeometry(w,d,8,8),MAT({map:texRep(netT,w/3,d/3),alphaTest:.3,side:THREE.DoubleSide}));const p=n.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-Math.sin((p.getX(i)/w+.5)*Math.PI)*Math.sin((p.getY(i)/d+.5)*Math.PI)*.5);n.geometry.computeVertexNormals();n.rotation.x=-Math.PI/2;n.position.set(x,y,z);n.castShadow=true;scene.add(n);for(const[px,pz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const po=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,y,6),MAT({color:'#4a3a28'}));po.position.set(x+px*w/2*.95,y/2,z+pz*d/2*.95);scene.add(po)}};
 window.__mkNet=mkNet;}
// --- murets de sacs de sable
for(const[x,z,w,d]of[[-12,9,6,1],[12,-9,6,1],[-9,-15,1,6],[9,15,1,6],[-20,0,1,5],[20,0,1,5]])addBox(x,z,w,d,1.1,'sand');
// --- miradors en bois
const roofs=[];function tower(x,z){addBox(x,z,3,3,1.8,'wood');const M2=MAT({color:'#4a3524'});for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,3,6),M2);p.position.set(x+a*1.4,1.8+1.5,z+b*1.4);p.castShadow=true;scene.add(p)}
 const roof=new THREE.Mesh(new THREE.ConeGeometry(2.6,1.3,4),MAT({color:'#5b5a35',flatShading:true,transparent:true}));roof.rotation.y=Math.PI/4;roof.position.set(x,5.4,z);roofs.push(roof);roof.castShadow=true;scene.add(roof);
 for(const[a,b,rx,rz]of[[0,-1.4,3,.08],[0,1.4,3,.08],[-1.4,0,.08,3],[1.4,0,.08,3]]){const rail=new THREE.Mesh(new THREE.BoxGeometry(rx,.08,rz),M2);rail.position.set(x+a,2.6,z+b);scene.add(rail)}}
tower(-20,20);addBox(-17.5,20,2,2,.8,'crate');tower(20,-20);addBox(17.5,-20,2,2,.8,'crate');
// --- tentes, rondins, rochers
addBox(-10,24,4,3,2.2,'tent');addBox(10,-24.5,4,3,2.2,'tent');__mkNet(-10,24,6.5,5,3.2);__mkNet(10,-24.5,6.5,5,3.2);
for(const[x,z,L]of[[-16,-8,4],[15,10,3.5],[-6,-21,3],[24,-4,3.5]])addBox(x,z,L,.8,.8,'log');
for(const[x,z,s2]of[[-23,9,1.1],[11,-15,.9],[-18,-15,1.3],[26,14,1.2],[-4,24,1],[16,24,.9]]){put('rock',x,s2*.35,z,s2*1.2,s2*.9,s2,srnd()*6,0,0,pickOneS(['#6b6656','#7a7360','#5f5b4c']));addBox(x,z,s2*1.9,s2*1.7,s2*1.1,'rock')}
// --- caisses de munitions, bidons, plateformes de saut
const crateSpots=[[-8,6,0],[-7,6,0],[-7.5,6,1],[8,-6,0],[8,-5,0],[14,12,0],[-14,-12,0],[-14,-11,0],[-13.5,-11.5,1],[4,-14,0],[-4,14,0],[22,10,0],[-22,-10,0],[10,22,0],[-10,-22,0]];
for(const[x,z,y]of crateSpots)addBox(x,z,1,1,1,'crate',null,y);
for(const[x,z]of[[-6,-9],[6,9],[16,-14],[-16,14],[24,24],[-24,-24]])addBox(x,z,.9,.9,1.1,'barrel');
for(const[x,z]of[[-13,-3],[13,3]])addBox(x,z,2.4,2.4,.4,'tramp');
// --- la mare
const pond=new THREE.Mesh(new THREE.CircleGeometry(4,36),new THREE.MeshStandardMaterial({color:'#3f5a48',metalness:.3,roughness:.15,transparent:true,opacity:.92}));pond.rotation.x=-Math.PI/2;pond.scale.set(1.2,.85,1);pond.position.set(15,.03,18);scene.add(pond);
mudPatch(new THREE.RingGeometry(3.9,4.6,36),15,18,0,[2,2]);
for(let i=0;i<9;i++){const lp=new THREE.Mesh(new THREE.CircleGeometry(rnd(.25,.45),12,.3,5.8),MAT({color:'#4f7a3a',side:THREE.DoubleSide}));lp.rotation.x=-Math.PI/2;lp.position.set(15+rnd(-3.6,3.6),.05,18+rnd(-2.6,2.6));scene.add(lp)}
// --- arbres et plantes dans la base (on évite chemins, objets, points d'apparition)
const keepOut=[[-8,-24.5],[4,-23.5],[-24,15],[-14,-20],[14,-4],[-14.8,-19],[13,-4.4],[0,-13],[5,-16],[-5,-16],[0,-21],[-22,-5],[22,5],[0,22],[-20,20],[20,-20],[-25,-25],[25,-25],[-25,25],[25,25],[0,-27],[0,27],[-27,8],[27,-8],[15,18]];
const freeSpot=(x,z,r)=>Math.abs(x)>2.6&&Math.abs(z)>2.6&&Math.hypot(x,z)>10&&!keepOut.some(([a,b])=>Math.hypot(a-x,b-z)<r+3)&&!boxes.some(b=>x>b.min.x-r-1&&x<b.max.x+r+1&&z>b.min.z-r-1&&z<b.max.z+r+1);
let nIn=0;for(let t=0;t<400&&nIn<9;t++){const x=sr(-27,27),z=sr(-27,27);if(!freeSpot(x,z,2.2))continue;const s2=sr(.8,1.05);giantTree(x,z,s2,true);addBox(x,z,1.5*s2,1.5*s2,6,'tree');nIn++}
let nP=0;for(let t=0;t<400&&nP<12;t++){const x=sr(-28,28),z=sr(-28,28);if(!freeSpot(x,z,1))continue;palm(x,z,sr(.8,1.1));addBox(x,z,.55,.55,5,'tree');nP++}
for(let t=0;t<900;t++){const x=sr(-29,29),z=sr(-29,29);if(Math.abs(x)<2.2||Math.abs(z)<2.2||Math.hypot(x,z)<9||keepOut.some(([a,b])=>Math.hypot(a-x,b-z)<2.2)||boxes.some(b=>x>b.min.x-.4&&x<b.max.x+.4&&z>b.min.z-.4&&z<b.max.z+.4))continue;if(srnd()<.45)plant(x,z,sr(.7,1.6),pickOneS(['#ffffff','#d9e8c0','#c7d9a8','#e8f0d0']))}
// --- la forêt tout autour : elle remplit tout le carreau (monde sans bord : on peut y entrer, on ressort de l'autre côté)
INSIDE=false;{const A=W1.arena,free=(x,z,r)=>(Math.abs(x)>31||Math.abs(z)>31)&&A-Math.abs(x)>r+1.5&&A-Math.abs(z)>r+1.5&&Math.abs(x)>r+2&&Math.abs(z)>r+2&&!boxes.some(b=>x>b.min.x-r-1&&x<b.max.x+r+1&&z>b.min.z-r-1&&z<b.max.z+r+1);
 let n=0;for(let t=0;t<4000&&n<120;t++){const x=sr(-A,A),z=sr(-A,A),s2=sr(.9,1.4);if(!free(x,z,2.2*s2))continue;giantTree(x,z,s2,false);addBox(x,z,1.5*s2,1.5*s2,6,'tree');n++}
 n=0;for(let t=0;t<4000&&n<90;t++){const x=sr(-A,A),z=sr(-A,A),s2=sr(.9,1.3);if(!free(x,z,1))continue;palm(x,z,s2);addBox(x,z,.55,.55,5,'tree');n++}
 for(let t=0;t<1500;t++){const x=sr(-A,A),z=sr(-A,A);if((Math.abs(x)<31&&Math.abs(z)<31)||Math.abs(x)<2||Math.abs(z)<2)continue;if(srnd()<.3)plant(x,z,sr(1.2,3),pickOneS(['#ffffff','#d9e8c0','#c7d9a8']))}}
INST_CELL=36;buildInstances();INST_CELL=0;
// --- rayons de soleil et lucioles
const rays=[];{const rm=new THREE.MeshBasicMaterial({color:'#fff2c2',transparent:true,opacity:.05,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});for(const[x,z]of[[-6,-6],[8,7],[-16,4],[12,-13],[2,16],[-14,-18]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(1.2,3.2,26,16,1,true),rm);c.position.set(x+5,12,z+3);c.rotation.set(-.2,0,-.35);scene.add(c);rays.push(c)}}
const ffN=70,ffPos=new Float32Array(ffN*3),ffSeed=[];for(let i=0;i<ffN;i++){ffPos[i*3]=rnd(-28,28);ffPos[i*3+1]=rnd(.5,3.5);ffPos[i*3+2]=rnd(-28,28);ffSeed.push([rnd(0,6),rnd(.3,.8)])}
const ffGeo=new THREE.BufferGeometry();ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));const fireflies=new THREE.Points(ffGeo,new THREE.PointsMaterial({color:'#d8ff7a',size:.13,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(fireflies);
function updateWorld(dt,t){updateSnowFx(dt);updateSeaFx(dt,t);fireflies.visible=curWorld==='jungle';if(window.__tumbles&&curWorld==='desert')for(const u of __tumbles){u.m.position.x+=u.v*dt;u.m.rotation.z-=u.v*dt/.55;u.ph+=dt*3;u.m.position.y=.55+Math.abs(Math.sin(u.ph))*.6;if(u.m.position.x>W2.arena)u.m.position.x-=2*W2.arena}if(window.__flag)__flag.rotation.y=Math.sin(t*2)*.35;for(const r of roofs){const near=players.some(Q=>Math.hypot(Q.pos.x-r.position.x,Q.pos.z-r.position.z)<4&&Q.pos.y>1);const o=near?.18:1;r.material.opacity+=(o-r.material.opacity)*Math.min(1,dt*6);r.material.depthWrite=r.material.opacity>.9}if(window.__radar)__radar.rotation.y+=dt*.9;if(window.__lamp)__lamp.visible=Math.sin(t*4)>-.2;for(const r of glowRings)r.material.emissiveIntensity=.9+Math.sin(t*3)*.4;for(let i=0;i<ffN;i++){const[s0,sp]=ffSeed[i];ffPos[i*3]+=Math.sin(t*sp+s0)*dt*.4;ffPos[i*3+1]+=Math.cos(t*sp*1.3+s0)*dt*.25;ffPos[i*3+2]+=Math.cos(t*sp+s0*2)*dt*.4}ffGeo.attributes.position.needsUpdate=true;rays.forEach((r,i)=>r.material.opacity=.045+Math.sin(t*.4+i)*.015)}
// --- sons de la jungle (insectes + oiseaux)
let jungleOn=false,birdT=2;
function jungleStart(){if(jungleOn||!actx)return;jungleOn=true;const n=noise();n.loop=true;const f=actx.createBiquadFilter();f.type='bandpass';f.frequency.value=4800;f.Q.value=6;const am=actx.createGain(),lfo=actx.createOscillator(),lg=actx.createGain();lfo.frequency.value=28;lg.gain.value=.5;am.gain.value=.5;lfo.connect(lg);lg.connect(am.gain);const g=actx.createGain();g.gain.value=.05;n.connect(f);f.connect(am);am.connect(g);g.connect(actx.destination);n.start();lfo.start();window.__jg=g;
 const wn=noise();wn.loop=true;const wf=actx.createBiquadFilter();wf.type='lowpass';wf.frequency.value=380;const wa=actx.createGain(),wl=actx.createOscillator(),wlg=actx.createGain();wl.frequency.value=.13;wlg.gain.value=.5;wa.gain.value=.6;wl.connect(wlg);wlg.connect(wa.gain);const wg=actx.createGain();wg.gain.value=0;wn.connect(wf);wf.connect(wa);wa.connect(wg);wg.connect(actx.destination);wn.start();wl.start();window.__wg=wg;ambience()}
function jungleTick(dt){if(!actx||!jungleOn||muted)return;birdT-=dt;if(birdT>0)return;if(curWorld==='mer'){birdT=rnd(4,9);for(let i=0;i<3;i++)setTimeout(()=>beep(rnd(1500,1800),rnd(900,1100),.22,'triangle',.02),i*230);return}if(curWorld!=='jungle'){birdT=rnd(7,14);beep(2300,1500,.8,'sine',.018);return}birdT=rnd(1.5,4.5);const r=Math.random(),t0=actx.currentTime;
 if(r<.5){const n=Math.floor(rnd(2,5)),f=rnd(1800,3400);for(let i=0;i<n;i++)setTimeout(()=>beep(f*rnd(.95,1.08),f*rnd(1.2,1.5),.09,'sine',.025),i*rnd(90,140))}
 else if(r<.8){beep(rnd(700,1000),rnd(400,500),.3,'triangle',.02);setTimeout(()=>beep(rnd(900,1200),rnd(500,700),.25,'triangle',.02),320)}
 else{for(let i=0;i<3;i++)setTimeout(()=>beep(rnd(260,320),rnd(180,220),.12,'square',.012),i*160)}}

let startCrates=boxes.filter(b=>b.type==='crate'||b.type==='barrel');W1.startCrates=startCrates;capG=null;

function collideCircle(p,r,h,st){st=st||.36;
 for(const b of boxes){if(b.dead)continue;if(p.y+h<=b.min.y)continue;
  const cx=clamp(p.x,b.min.x,b.max.x),cz=clamp(p.z,b.min.z,b.max.z);if(p.y>=(b.ramp?rampH(b,cx,cz):b.max.y)-st)continue;const dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
  if(d2>=r*r)continue;
  if(d2>1e-8){const d=Math.sqrt(d2),k=(r-d)/d;p.x+=dx*k;p.z+=dz*k}
  else{const o=[p.x-b.min.x+r,b.max.x-p.x+r,p.z-b.min.z+r,b.max.z-p.z+r],m=Math.min(...o);if(m===o[0])p.x-=o[0];else if(m===o[1])p.x+=o[1];else if(m===o[2])p.z-=o[2];else p.z+=o[3]}}
 bound(p,r);
}
function groundAt(x,z,r,y){let h=0,box=null;const q=r*.7;for(const b of boxes){if(b.dead)continue;if(x+q>b.min.x&&x-q<b.max.x&&z+q>b.min.z&&z-q<b.max.z){const top=b.ramp?rampH(b,clamp(x,b.min.x,b.max.x),clamp(z,b.min.z,b.max.z)):b.max.y;if(y>=top-.36&&top>h){h=top;box=b}}}return{h,box}}
function boxAtPoint(p,r){for(const b of boxes){if(b.dead)continue;if(p.x>b.min.x-r&&p.x<b.max.x+r&&p.y>b.min.y-r&&p.y<b.max.y+r&&p.z>b.min.z-r&&p.z<b.max.z+r){if(b.ramp&&p.y>rampH(b,p.x,p.z)+r)continue;return b}}return null}

/* ---------------- figurines en carton ---------------- */
const figCache=new Map(),THICK=.1,LAYERS=6;
function figData(ch){const key=ch.id;if(figCache.has(key))return figCache.get(key);
 let img=ch.canvas;if(ch.back){const fl=mk(img.width,img.height),fg=fl.getContext('2d');fg.translate(img.width,0);fg.scale(-1,1);fg.drawImage(img,0,0);img=fl}const H=1,W=img.width/img.height;const tex=new THREE.CanvasTexture(img);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=8;
 const sil=mk(img.width,img.height),sg=sil.getContext('2d');sg.drawImage(img,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle=ch.role==='villain'?'#8e3fb8':'#b8874f';sg.fillRect(0,0,sil.width,sil.height);
 const stex=new THREE.CanvasTexture(sil);stex.encoding=THREE.sRGBEncoding;const tex2=tex.clone();tex2.needsUpdate=true;tex2.wrapS=THREE.RepeatWrapping;tex2.repeat.x=-1;tex2.offset.x=1;const geo=new THREE.PlaneGeometry(W,H);geo.translate(0,H/2,0);
 const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5});
 const v={tex,tex2,stex,geo,W,H,dm};figCache.set(key,v);return v}
function buildFigure(ch,H){
 const f=figData(ch),group=new THREE.Group(),pivot=new THREE.Group(),body=new THREE.Group(),holder=new THREE.Group();group.add(pivot);pivot.add(body);body.add(holder);holder.scale.set(H,H,1);
 const lit=t=>new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.9,emissive:'#595959',emissiveMap:t}),fm=lit(f.tex),bm=lit(f.tex2),sm=new THREE.MeshStandardMaterial({map:f.stex,alphaTest:.5,roughness:1,side:THREE.DoubleSide});
 const front=new THREE.Mesh(f.geo,fm);front.position.z=THICK/2;front.castShadow=true;front.customDepthMaterial=f.dm;
 const back=new THREE.Mesh(f.geo,bm);back.rotation.y=Math.PI;back.position.z=-THICK/2;holder.add(front,back);
 for(let i=1;i<LAYERS;i++){const m=new THREE.Mesh(f.geo,sm);m.position.z=-THICK/2+THICK*i/LAYERS;holder.add(m)}
 const mats=[fm,bm,sm],tm=[fm,bm];
 // vue de côté (dessin de profil) : une 2e planche de carton, croisée à angle droit
 if(ch.sideCanvas){const f2=figData({id:ch.id+'#cote',canvas:ch.sideCanvas,role:ch.role}),h2=new THREE.Group();h2.rotation.y=Math.PI/2;h2.scale.set(H,H,1);body.add(h2);
  const fm2=lit(f2.tex),bm2=lit(f2.tex2),sm2=new THREE.MeshStandardMaterial({map:f2.stex,alphaTest:.5,roughness:1,side:THREE.DoubleSide});
  const a=new THREE.Mesh(f2.geo,fm2);a.position.z=THICK/2;a.castShadow=true;a.customDepthMaterial=f2.dm;const bk=new THREE.Mesh(f2.geo,bm2);bk.rotation.y=Math.PI;bk.position.z=-THICK/2;h2.add(a,bk);
  for(let i=1;i<LAYERS;i++){const m=new THREE.Mesh(f2.geo,sm2);m.position.z=-THICK/2+THICK*i/LAYERS;h2.add(m)}
  mats.push(fm2,bm2,sm2);tm.push(fm2,bm2)}
 scene.add(group);return{group,pivot,body,mats,tm,W:f.W*H,H}}
function disposeFigure(F){scene.remove(F.group);for(const m of F.mats)m.dispose()}
function flashFig(F,v){const b=.35+v*.65;for(const m of F.tm)m.emissive.setRGB(b,b,b)}

/* ---------------- armes ---------------- */
const WD={
 prout:{name:'Pisto-prout',mag:8,res:Infinity,rate:.38,reload:1.1,dmg:.5,speed:13,count:1,spread:.02,grav:0,size:.3,color:'gas',splash:0,arc:.03,gas:true,img:'prout'},
 sabre:{name:'Sabre laser',mag:Infinity,res:Infinity,rate:.34,reload:0,melee:true,img:'sabre'},
 bulles:{name:'Pistolet à bulles',mag:10,res:Infinity,rate:.24,reload:.9,dmg:1,speed:28,count:1,spread:.012,grav:0,size:.17,color:'#8fe9ff',splash:0,arc:0,col:'#29b6f6'},
 eau:{name:'Mitraillette à eau',mag:30,res:90,rate:.085,reload:1.3,dmg:.45,speed:34,count:1,spread:.045,grav:5,size:.11,color:'#3aa0ff',splash:0,arc:.02,col:'#ff8a2a'},
 confettis:{name:'Canon à confettis',mag:4,res:16,rate:.7,reload:1.5,dmg:.6,speed:26,count:8,spread:.13,grav:3,size:.11,color:'multi',splash:0,arc:.02,col:'#ff6fae'},
 laser:{name:'Mitrailleuse laser',mag:40,res:160,rate:.08,reload:1.5,dmg:.45,speed:48,count:1,spread:.02,grav:0,size:.08,color:'laser',splash:0,arc:0,col:'#2b2f2a',laser:true},
 calf:{name:'Calfitteuse ultime',mag:60,res:240,rate:.06,reload:1.8,dmg:.5,speed:46,count:1,spread:.035,grav:1,size:.075,color:'#ffd23f',splash:0,arc:.005,col:'#d4972f',thumb:'calf'},
 flamme:{name:'Lance-flamme',mag:120,res:360,rate:.05,reload:1.5,dmg:.32,speed:8,count:2,spread:.1,grav:-3,size:.26,color:'flame',splash:0,arc:0,col:'#3a3a3a',flame:true,life:.17,thumb:'flamme'},
 lqp:{name:'Lance-qui-pète',mag:3,res:12,rate:.75,reload:1.6,dmg:5.5,speed:17,count:1,spread:0,grav:12,size:.3,color:'poop',splash:3.8,arc:.22,col:'#a3d93f',poop:true,thumb:'lqp'},
 roquettes:{name:'Lance-roquettes',mag:2,res:8,rate:.8,reload:1.8,dmg:6,speed:24,count:1,spread:0,grav:0,size:.25,color:'rocket',splash:4.6,arc:0,col:'#556b2f',rocket:true},
 explo:{name:'Balles explosives',mag:12,res:48,rate:.2,reload:1.4,dmg:.6,speed:30,count:1,spread:.02,grav:2,size:.14,color:'#ff7a1a',splash:1.9,splashDmg:1.1,arc:.01,col:'#ff8a2a',small:true},
 tomates:{name:'Lance-tomates',mag:3,res:9,rate:.9,reload:1.6,dmg:3.2,speed:20,count:1,spread:0,grav:16,size:.3,color:'#e33b2e',splash:3.4,arc:.2,col:'#2fae6b'},
 trounoir:{name:'Bombe à trou noir',mag:1,res:2,rate:1,reload:1,dmg:0,speed:14,count:1,spread:0,grav:18,size:.2,color:'grenade',splash:0,arc:.3,col:'#111111',grenade:true,hole:true,thumb:'trounoir'},
 grenades:{name:'Grenades',mag:3,res:6,rate:.6,reload:.7,dmg:7,speed:15,count:1,spread:0,grav:18,size:.2,color:'grenade',splash:4.6,arc:.32,col:'#4b6b2a',grenade:true,thumb:'grenade'},
 // pistolet explosif (dessiné) : il lance une bombe atomique, une des armes les plus fortes du jeu
 pexp:{name:'Pistolet explosif',mag:1,res:4,rate:1.4,reload:2.4,dmg:16,speed:19,count:1,spread:0,grav:9,size:.32,color:'nuke',splash:11,arc:.14,col:'#ffd23f',nuke:true,img:'pexp'},
 // Pisto-Noël (dessiné) : il tire des choses de Noël au hasard (boules, sapins, guirlandes, étoiles)
 noel:{name:'Pisto-Noël',mag:10,res:40,rate:.28,reload:1.3,dmg:1.7,speed:24,count:1,spread:.03,grav:7,size:.3,color:'noel',splash:1.8,arc:.07,col:'#d62828',noel:true,img:'noel'}
};
// vignette de la grenade pour l'affichage (dessinée par le code)
KID.grenade=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.fillStyle='#4b6b2a';g.strokeStyle='#1d2316';g.lineWidth=4;g.beginPath();g.ellipse(46,58,26,30,0,0,7);g.fill();g.stroke();
 g.strokeStyle='#2b3320';g.lineWidth=3;for(const y of[46,58,70]){g.beginPath();g.moveTo(22,y);g.lineTo(70,y);g.stroke()}g.fillStyle='#2b2f22';g.fillRect(36,18,20,12);g.save();g.translate(58,22);g.rotate(.5);g.fillRect(0,-3,30,7);g.restore();
 g.strokeStyle='#c9a227';g.lineWidth=4;g.beginPath();g.arc(30,18,8,0,7);g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(36,48,7,11,-.4,0,7);g.fill();return c.toDataURL()})();
const WORDER=['prout','sabre','grenades','trounoir','calf','laser','explo','lqp','flamme','eau','confettis','tomates','pexp','noel'];
// grenade : on la lance en cloche, elle rebondit, clignote puis explose
const grenM={body:new THREE.MeshStandardMaterial({color:'#4b6b2a',roughness:.6,metalness:.2}),dark:new THREE.MeshStandardMaterial({color:'#2b2f22',roughness:.5,metalness:.4}),ring:new THREE.MeshStandardMaterial({color:'#c9a227',metalness:.7,roughness:.3}),off:new THREE.MeshBasicMaterial({color:'#5a1010'}),on:new THREE.MeshBasicMaterial({color:'#ff3030'})};
function grenadeMesh(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),grenM.body);b.scale.set(1,1.15,1);g.add(b);for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.162,.012,5,18),grenM.dark);r.rotation.x=Math.PI/2;r.position.y=-.08+i*.08;g.add(r)}
 const top=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.08,10),grenM.dark);top.position.y=.2;g.add(top);const lev=new THREE.Mesh(new THREE.BoxGeometry(.04,.22,.03),grenM.dark);lev.position.set(.08,.12,0);lev.rotation.z=-.25;g.add(lev);
 const pin=new THREE.Mesh(new THREE.TorusGeometry(.045,.01,5,12),grenM.ring);pin.position.set(-.08,.22,0);pin.rotation.y=Math.PI/2;g.add(pin);const led=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),grenM.off);led.position.set(0,.25,0);g.add(led);g.userData.led=led;g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function grenadeStep(s,dt){s.vel.y-=s.grav*dt;const n=Math.max(1,Math.ceil(s.vel.length()*dt/.3));let ground=false;
 for(let k=0;k<n;k++){const ox=s.pos.x,oy=s.pos.y,oz=s.pos.z;s.pos.addScaledVector(s.vel,dt/n);
  const bx=boxAtPoint(s.pos,.12);if(bx){const inX=ox>bx.min.x&&ox<bx.max.x,inZ=oz>bx.min.z&&oz<bx.max.z;if(inX&&inZ){s.pos.y=oy;if(s.vel.y<0){s.vel.y=-s.vel.y*.35;s.vel.x*=.7;s.vel.z*=.7}}else{if(!inX)s.vel.x*=-.5;if(!inZ)s.vel.z*=-.5;s.pos.x=ox;s.pos.z=oz}if(Math.abs(s.vel.y)>2||Math.hypot(s.vel.x,s.vel.z)>2)beep(rnd(700,900),500,.05,'square',.03)}
  const gh=groundAt(s.pos.x,s.pos.z,.05,s.pos.y).h;if(s.pos.y-.18<=gh){s.pos.y=gh+.18;ground=true;if(s.vel.y<0){if(s.vel.y<-2.5)beep(rnd(600,800),400,.05,'square',.03);s.vel.y=-s.vel.y*.38;s.vel.x*=.72;s.vel.z*=.72;if(s.vel.y<1.2)s.vel.y=0}}
  wrapP(s.pos)}
 if(ground){const f=Math.max(0,1-3.5*dt);s.vel.x*=f;s.vel.z*=f}
 for(const b of bots){if(b.dead)continue;if(Math.hypot(wrapD(b.pos.x-s.pos.x),wrapD(b.pos.z-s.pos.z))<.6&&s.pos.y>b.pos.y&&s.pos.y<b.pos.y+b.F.H){s.vel.x*=.2;s.vel.z*=.2}}
 s.m.position.copy(s.pos);const sp=Math.hypot(s.vel.x,s.vel.z);s.m.rotation.x+=s.spin*dt*Math.min(1,sp/3);s.m.rotation.z+=s.spin*.5*dt*Math.min(1,sp/3);
 s.bt=(s.bt||0)-dt;if(s.bt<=0){s.bt=s.life<.6?.09:s.life<1.4?.2:.45;const L=s.m.userData.led;L.material=L.material===grenM.on?grenM.off:grenM.on;if(L.material===grenM.on&&s.life<1.6)beep(2000,2000,.035,'square',.025)}}
function grenadeBoom(s){bigBoom();explode(s.pos.clone(),s.splash,s.dmg,{n:80,shake:.9});burst(s.pos,26,pBrown,8,1.4);for(let i=0;i<5;i++)puff(s.pos.clone().add(new THREE.Vector3(rnd(-.6,.6),rnd(0,.6),rnd(-.6,.6))))}
/* ---------- bombe à trou noir (dessin des enfants) : on la lance comme une grenade ; à la fin de la mèche,
   un trou noir s'ouvre 5 secondes et aspire tout ce qui est trop près. Les méchants aspirés disparaissent ;
   un joueur aspiré est recraché au point de départ du monde, tout étourdi (sans perdre de cœur). ---------- */
const HOLE_R=9,HOLE_T=5;let holes=[];
const holeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#111';g.lineCap='round';g.lineWidth=9;
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;g.beginPath();for(let k=0;k<=12;k++){const t=k/12,r=6+t*44,b=a+t*1.6;const x=64+Math.cos(b)*r,y=64+Math.sin(b)*r;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
 g.lineWidth=7;g.beginPath();g.arc(64,64,59,0,7);g.stroke();const t=new THREE.CanvasTexture(c);return t})();
const diskTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),G=g.createRadialGradient(128,128,20,128,128,128);G.addColorStop(0,'rgba(0,0,0,1)');G.addColorStop(.28,'rgba(20,0,40,1)');G.addColorStop(.42,'rgba(255,150,60,.95)');G.addColorStop(.6,'rgba(170,60,255,.75)');G.addColorStop(1,'rgba(60,0,120,0)');g.fillStyle=G;g.fillRect(0,0,256,256);
 g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=6;g.lineCap='round';for(let i=0;i<9;i++){const a=i/9*Math.PI*2;g.beginPath();for(let k=0;k<=14;k++){const t=k/14,r=40+t*85,b=a+t*1.9;const x=128+Math.cos(b)*r,y=128+Math.sin(b)*r;k?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}return new THREE.CanvasTexture(c)})();
const holeM={white:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.6}),black:new THREE.MeshStandardMaterial({color:'#111111',roughness:.5}),face:new THREE.MeshStandardMaterial({map:holeTex,roughness:.6,transparent:true}),
 core:new THREE.MeshBasicMaterial({color:'#000000'}),disk:new THREE.MeshBasicMaterial({map:diskTex,transparent:true,depthWrite:false,side:THREE.DoubleSide}),bit:new THREE.MeshBasicMaterial({color:'#b36bff',side:THREE.DoubleSide})};
function holeBombMesh(){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),holeM.white);body.scale.set(1,.85,.6);g.add(body);
 const out=new THREE.Mesh(new THREE.SphereGeometry(.195,16,12),new THREE.MeshBasicMaterial({color:'#111111',side:THREE.BackSide}));out.scale.copy(body.scale);g.add(out);
 for(const z of[1,-1]){const f=new THREE.Mesh(new THREE.CircleGeometry(.155,24),holeM.face);f.position.z=z*.109;if(z<0)f.rotation.y=Math.PI;f.scale.y=.85;g.add(f)}
 const cap=new THREE.Mesh(new THREE.BoxGeometry(.1,.07,.08),holeM.black);cap.position.set(-.05,.16,0);cap.rotation.z=.35;g.add(cap);
 const fuse=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.06,.18,0),new THREE.Vector3(-.08,.3,0),new THREE.Vector3(-.02,.38,0),new THREE.Vector3(.05,.4,0)]),10,.018,6),holeM.black);g.add(fuse);
 const led=new THREE.Mesh(new THREE.IcosahedronGeometry(.07,0),grenM.off);led.position.set(.07,.42,0);g.add(led);g.userData.led=led;
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
// le bruit : un grand souffle qui aspire (bruit filtré qui descend du sifflement aigu au grondement grave) + un grondement sourd qui tourne
function holeSound(){if(!actx)return null;const t=actx.currentTime,T=HOLE_T,n=noise();n.loop=true;const f=actx.createBiquadFilter(),g=actx.createGain(),o=actx.createOscillator(),og=actx.createGain(),lfo=actx.createOscillator(),lg=actx.createGain();
 f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(180,t+T);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.32,t+.35);g.gain.setValueAtTime(.32,t+T-.6);g.gain.exponentialRampToValueAtTime(.0001,t+T);
 lfo.frequency.value=5;lg.gain.value=.12;lfo.connect(lg);lg.connect(g.gain);
 o.type='sine';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(32,t+T);og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(.28,t+.5);og.gain.setValueAtTime(.28,t+T-.5);og.gain.exponentialRampToValueAtTime(.0001,t+T);
 n.connect(f);f.connect(g);g.connect(actx.destination);o.connect(og);og.connect(actx.destination);n.start(t);o.start(t);lfo.start(t);n.stop(t+T+.05);o.stop(t+T+.05);lfo.stop(t+T+.05);
 return{stop(){try{n.stop();o.stop();lfo.stop()}catch(e){}}}}
function gulp(){beep(1300,90,.4,'sine',.1);beep(700,60,.3,'triangle',.05)}
function spawnHole(pos,owner){const g=new THREE.Group();g.position.copy(pos);g.position.y+=1.1;
 const core=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),holeM.core);g.add(core);
 const disk=new THREE.Mesh(new THREE.PlaneGeometry(1,1),holeM.disk);disk.rotation.x=-Math.PI/2+.25;g.add(disk);
 const bits=[];const bg=new THREE.PlaneGeometry(.18,.18);for(let i=0;i<40;i++){const m=new THREE.Mesh(bg,holeM.bit);g.add(m);bits.push({m,a:rnd(0,7),r:rnd(1,HOLE_R),y:rnd(-1,2)})}
 g.scale.setScalar(.01);scene.add(g);shake=Math.max(shake,.5);const h={g,core,disk,bits,t:0,owner,snd:holeSound()};holes.push(h);vib(owner,.6,.6,400)}
function updateHoles(dt){for(let i=holes.length-1;i>=0;i--){const h=holes[i],c=h.g.position;h.t+=dt;const k=h.t<.4?h.t/.4:h.t>HOLE_T-.5?Math.max(.01,(HOLE_T-h.t)/.5):1;
 h.g.scale.setScalar(k);h.core.scale.setScalar(1+Math.sin(h.t*9)*.06);h.disk.scale.setScalar(7.5);h.disk.rotation.z-=dt*4;
 for(const b of h.bits){b.a+=dt*(2+6/b.r);b.r-=dt*(1.5+8/b.r);if(b.r<.9){b.r=HOLE_R*rnd(.6,1);b.y=rnd(-1,2)}b.y*=1-dt*1.5;b.m.position.set(Math.cos(b.a)*b.r,b.y,Math.sin(b.a)*b.r);b.m.rotation.set(b.a,b.a*2,0)}
 if(k>.3){curShooter=h.owner||null;
  for(const b of bots){if(b.dead||b.tank)continue;const dx=wrapD(c.x-b.pos.x),dz=wrapD(c.z-b.pos.z),d=Math.hypot(dx,dz);if(d>HOLE_R||Math.abs(b.pos.y+1-c.y)>6)continue;
   if(d<1.2){killBot(b,true);score+=150;gulp();burst(c.clone(),20,holeM.bit,5,.8);continue}
   const sp=(2+12*(1-d/HOLE_R))*dt,tx=-dz/d,tz=dx/d;b.pos.x+=dx/d*sp+tx*sp*.6;b.pos.z+=dz/d*sp+tz*sp*.6;wrapP(b.pos)}
  for(const Q of players){if(Q.ko>0||Q.tank)continue;const dx=wrapD(c.x-Q.pos.x),dz=wrapD(c.z-Q.pos.z),d=Math.hypot(dx,dz);if(d>HOLE_R*.8||Math.abs(Q.pos.y+1-c.y)>6)continue;
   if(d<1.1){spitOut(Q);continue}const sp=9*Math.pow(1-d/(HOLE_R*.8),1.4)*dt;Q.pos.x+=dx/d*sp;Q.pos.z+=dz/d*sp;wrapP(Q.pos);collideCircle(Q.pos,.45,1.7);if(Math.random()<dt*3)vib(Q,.2,.35,80)}
  curShooter=null}
 if(h.t>=HOLE_T){scene.remove(h.g);holes.splice(i,1);beep(220,40,.5,'sine',.15)}}}
// un joueur aspiré ressort au départ du monde, projeté en l'air
function spitOut(Q){gulp();vib(Q,1,1,500);Q.pos.set(P0.x,P0.y||0,P0.z);collideCircle(Q.pos,.45,1.7);Q.vy=9;Q.onGround=false;Q.inv0=Math.max(Q.inv0||0,2);banner(players.length>1?'Joueur '+(Q.idx+1)+' aspiré par le trou noir… et recraché !':'Aspiré par le trou noir… et recraché !',true);setTimeout(()=>beep(200,900,.35,'triangle',.1),250)}
const wParts={};
function cutoutWeapon(id){
 let P=wParts[id];
 if(!P){const cv=wImg[id],glow=id==='sabre',H=glow?1.15:.55,W=H*cv.width/cv.height;
  const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=8;
  const t2=tex.clone();t2.needsUpdate=true;t2.wrapS=THREE.RepeatWrapping;t2.repeat.x=-1;t2.offset.x=1;
  const sil=mk(cv.width,cv.height),sg=sil.getContext('2d');sg.drawImage(cv,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle=glow?'#3f8f1f':'#b8874f';sg.fillRect(0,0,sil.width,sil.height);const st=new THREE.CanvasTexture(sil);st.encoding=THREE.sRGBEncoding;
  const mat=t=>new THREE.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.8,emissive:glow?'#ffffff':'#000000',emissiveMap:glow?t:null,emissiveIntensity:glow?.6:0});
  P=wParts[id]={W,H,mf:mat(tex),mb:mat(t2),ms:new THREE.MeshStandardMaterial({map:st,alphaTest:.5,side:THREE.DoubleSide}),geo:new THREE.PlaneGeometry(W,H),dm:new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5})}}
 const g=new THREE.Group(),inner=new THREE.Group(),plate=new THREE.Group();g.add(inner);inner.add(plate);const T=.04;
 const f=new THREE.Mesh(P.geo,P.mf);f.position.z=T/2;f.castShadow=true;f.customDepthMaterial=P.dm;
 const b=new THREE.Mesh(P.geo,P.mb);b.rotation.y=Math.PI;b.position.z=-T/2;plate.add(f,b,new THREE.Mesh(P.geo,P.ms));
 if(id==='prout'){plate.position.set(P.W*.38,P.H*.24,0);inner.rotation.y=-Math.PI/2+.55}else if(id==='pexp'||id==='noel'){plate.position.set(P.W*.3,P.H*.3,0);plate.rotation.z=-.35;inner.rotation.y=-Math.PI/2+.55}else plate.position.set(-P.W*.34,P.H*.4,0);
 return g}
function poopMesh(s){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#7a4a1f',roughness:.6});[[.16,0],[.12,.11],[.08,.2]].forEach(([r,y])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),m);b.scale.y=.75;b.position.y=y;g.add(b)});const tip=new THREE.Mesh(new THREE.ConeGeometry(.05,.1,10),m);tip.position.y=.29;g.add(tip);g.scale.setScalar(s||1);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function lqpModel(){const g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.11,.19,.85,18),M('#c8ef7a'));body.rotation.x=Math.PI/2;g.add(body);
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),M('#8a5a2b'));nose.scale.z=.8;nose.position.z=.43;g.add(nose);
 const back=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),M('#c8ef7a'));back.scale.z=.5;back.position.z=-.42;g.add(back);
 const fin=new THREE.Mesh(new THREE.CircleGeometry(.12,14,0,Math.PI),new THREE.MeshStandardMaterial({color:'#8a5a2b',side:THREE.DoubleSide}));fin.rotation.y=Math.PI/2;fin.position.set(0,.14,-.05);g.add(fin);
 const grip=new THREE.Mesh(new THREE.BoxGeometry(.09,.34,.13),M('#1d2340'));grip.rotation.x=-.55;grip.position.set(0,-.24,.12);g.add(grip);
 const mag=poopMesh(.55);mag.position.set(0,.13,-.3);g.add(mag);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function flammeModel(){const g=new THREE.Group(),M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5,metalness:.4},o||{}));
 const tube=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.8,10),M('#2a2a2a'));tube.rotation.x=Math.PI/2;tube.position.set(0,.05,.02);g.add(tube);
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.42,10),M('#1d1d1d'));grip.position.set(0,-.16,-.36);g.add(grip);
 const brace=new THREE.Mesh(new THREE.BoxGeometry(.03,.12,.03),M('#1d1d1d'));brace.position.set(0,0,-.31);brace.rotation.x=.7;g.add(brace);
 const bell=new THREE.Mesh(new THREE.SphereGeometry(.2,18,12,0,Math.PI*2,0,Math.PI/2),M('#222222',{side:THREE.DoubleSide}));bell.rotation.x=-Math.PI/2;bell.position.set(0,.05,.62);g.add(bell);
 const face=new THREE.Mesh(new THREE.CircleGeometry(.2,22),M('#141414'));face.position.set(0,.05,.621);g.add(face);
 const holeM=new THREE.MeshStandardMaterial({color:'#ff9a2a',emissive:'#ff5a10',emissiveIntensity:.8});
 for(const[x,y]of[[0,0],[.1,.06],[-.1,.06],[.1,-.07],[-.1,-.07],[0,.13],[0,-.13]]){const h=new THREE.Mesh(new THREE.CircleGeometry(.035,10),holeM);h.position.set(x,.05+y,.623);g.add(h)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function laserModel(){const g=new THREE.Group(),M=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.35,metalness:.6,emissive:e||'#000000'});
 const body=new THREE.Mesh(new THREE.BoxGeometry(.15,.19,.62),M('#2b2f2a'));g.add(body);const strip=new THREE.Mesh(new THREE.BoxGeometry(.155,.03,.5),M('#ff3b30','#ff2a20'));strip.position.y=.02;g.add(strip);
 const grip=new THREE.Mesh(new THREE.BoxGeometry(.1,.24,.12),M('#1a1d19'));grip.rotation.x=.3;grip.position.set(0,-.18,-.12);g.add(grip);
 const sight=new THREE.Mesh(new THREE.BoxGeometry(.05,.06,.16),M('#3a3f38','#40ff60'));sight.position.set(0,.13,.05);g.add(sight);
 const spin=new THREE.Group();spin.position.z=.42;for(let i=0;i<3;i++){const a=i/3*6.28,b=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,.42,8),M('#4a4f47'));b.rotation.x=Math.PI/2;b.position.set(Math.cos(a)*.05,Math.sin(a)*.05,.1);spin.add(b);const tip=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.04,8),M('#ff3b30','#ff3b30'));tip.rotation.x=Math.PI/2;tip.position.set(Math.cos(a)*.05,Math.sin(a)*.05,.32);spin.add(tip)}g.add(spin);g.userData.spin=spin;
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function calfModel(){const g=new THREE.Group(),M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55},o||{}));
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.16,.1,1,20),M('#d4972f'));body.rotation.x=Math.PI/2;g.add(body);
 for(const z of[-.25,.05,.3]){const band=new THREE.Mesh(new THREE.TorusGeometry(.105+(z+.5)*.055,.012,6,20),M('#a8701c'));band.position.z=z;g.add(band)}
 const face=new THREE.Mesh(new THREE.CircleGeometry(.15,24),M('#8a5a1f'));face.position.z=.501;g.add(face);
 const spin=new THREE.Group();spin.position.z=.5;const ring=new THREE.Mesh(new THREE.TorusGeometry(.13,.02,8,28),M('#6b4a20'));spin.add(ring);for(let i=0;i<8;i++){const a=i/8*6.28,bl=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),M('#e8e2d0'));bl.scale.z=1.6;bl.position.set(Math.cos(a)*.13,Math.sin(a)*.13,.02);spin.add(bl)}g.add(spin);g.userData.spin=spin;
 const spike=new THREE.Mesh(new THREE.ConeGeometry(.03,.2,8),M('#1d1d1d'));spike.position.set(0,.24,.42);g.add(spike);
 const handle=new THREE.Mesh(new THREE.TorusGeometry(.09,.025,8,18,Math.PI),M('#b97a1e'));handle.rotation.y=Math.PI/2;handle.position.set(0,.12,.08);g.add(handle);
 const loop=new THREE.Mesh(new THREE.TorusGeometry(.08,.025,8,18),M('#b97a1e'));loop.rotation.y=Math.PI/2;loop.position.set(0,0,-.58);g.add(loop);
 const back=new THREE.Mesh(new THREE.CircleGeometry(.1,20),M('#c88a28'));back.position.z=-.501;back.rotation.y=Math.PI;g.add(back);const slot=new THREE.Mesh(new THREE.BoxGeometry(.03,.12,.01),M('#151515'));slot.position.z=-.51;g.add(slot);
 const fin=new THREE.Mesh(new THREE.BoxGeometry(.04,.14,.16),M('#b97a1e'));fin.rotation.x=.45;fin.position.set(0,-.14,-.12);g.add(fin);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function weaponModel(id){if(id==='grenades')return grenadeMesh();if(id==='trounoir')return holeBombMesh();if(id==='laser')return laserModel();if(id==='calf')return calfModel();if(id==='lqp')return lqpModel();if(id==='flamme')return flammeModel();if(WD[id].img&&wImg[WD[id].img])return cutoutWeapon(id);const d=WD[id],g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.45});
 const body=new THREE.Mesh(new THREE.BoxGeometry(.16,.2,id==='eau'?.7:id==='roquettes'?.4:.5),M(d.col));g.add(body);
 if(id==='roquettes'){const tb=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,1.1,14),M('#6b8e23'));tb.rotation.x=Math.PI/2;tb.position.set(0,.16,.05);g.add(tb);const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.25,12),M('#e5484d'));tip.rotation.x=Math.PI/2;tip.position.set(0,.16,.7);g.add(tip);const sg=new THREE.Mesh(new THREE.BoxGeometry(.05,.12,.12),M('#1d2340'));sg.position.set(.12,.3,-.1);g.add(sg)}
 if(id==='explo'){const dr=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.12,16),M('#ffd23f'));dr.rotation.z=Math.PI/2;dr.position.set(0,-.08,.05);g.add(dr);const bomb=new THREE.Mesh(new THREE.SphereGeometry(.11,12,10),M('#1d2340'));bomb.position.set(0,.18,.0);g.add(bomb);const fu=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.12,6),M('#ff4d6d'));fu.position.set(0,.31,0);g.add(fu);const br=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.25,10),M('#e5484d'));br.rotation.x=Math.PI/2;br.position.z=.36;g.add(br)}
 const grip=new THREE.Mesh(new THREE.BoxGeometry(.12,.26,.14),M('#1d2340'));grip.position.set(0,-.2,-.12);grip.rotation.x=.3;g.add(grip);
 if(id==='bulles'){const t=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),new THREE.MeshStandardMaterial({color:'#bff3ff',transparent:true,opacity:.75}));t.position.set(0,.17,-.05);g.add(t);const br=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.2,10),M('#ffd23f'));br.rotation.x=Math.PI/2;br.position.z=.33;g.add(br)}
 if(id==='eau'){const t=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.36,14),M('#3aa0ff'));t.position.set(0,.2,-.05);t.rotation.x=Math.PI/2;g.add(t);const br=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.25,10),M('#ffd23f'));br.rotation.x=Math.PI/2;br.position.z=.46;g.add(br)}
 if(id==='confettis'){const c=new THREE.Mesh(new THREE.CylinderGeometry(.2,.08,.36,16,1,true),new THREE.MeshStandardMaterial({color:'#ffd23f',side:THREE.DoubleSide}));c.rotation.x=Math.PI/2;c.position.z=.4;g.add(c)}
 if(id==='tomates'){const tb=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.7,14),M('#2fae6b'));tb.rotation.x=Math.PI/2;tb.position.set(0,.1,.1);g.add(tb);const tm=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),M('#e33b2e'));tm.position.set(0,.1,.48);g.add(tm)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}

/* ---------------- effets ---------------- */
const parts=[],pGeo=new THREE.PlaneGeometry(.14,.09),PAL=['#ff4d6d','#ffd23f','#2d7ff9','#2fae6b','#9b51e0','#ff8a2a','#56ccf2'];
const pMats=PAL.map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));const pPoop=new THREE.MeshBasicMaterial({color:'#7a4a1f',side:THREE.DoubleSide}),pGas=new THREE.MeshBasicMaterial({color:'#a3d93f',side:THREE.DoubleSide}),pBrown=new THREE.MeshBasicMaterial({color:'#a8693a',side:THREE.DoubleSide}),pBlue=new THREE.MeshBasicMaterial({color:'#7fd3ff',side:THREE.DoubleSide}),pRed=new THREE.MeshBasicMaterial({color:'#e33b2e',side:THREE.DoubleSide});
function burst(pos,n,mat,force,scale){for(let i=0;i<n;i++){if(parts.length>500){const o=parts.shift();scene.remove(o.m)}const m=new THREE.Mesh(pGeo,mat||pickOne(pMats));m.position.copy(pos);if(scale)m.scale.setScalar(scale);m.rotation.set(rnd(0,6),rnd(0,6),0);scene.add(m);const f=force||6;parts.push({m,v:new THREE.Vector3(rnd(-1,1)*f,rnd(.4,1.4)*f,rnd(-1,1)*f),s:new THREE.Vector3(rnd(-9,9),rnd(-9,9),0),life:rnd(1,1.8)})}}
function updateParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.v.y-=14*dt;p.v.multiplyScalar(1-1.6*dt);p.m.position.addScaledVector(p.v,dt);if(p.m.position.y<.03){p.m.position.y=.03;p.v.set(0,0,0);p.s.set(0,0,0)}p.m.rotation.x+=p.s.x*dt;p.m.rotation.y+=p.s.y*dt;if(p.life<=0){scene.remove(p.m);parts.splice(i,1)}}}
const ringGeo=new THREE.RingGeometry(.2,.5,24);
const fireM=new THREE.MeshBasicMaterial({color:'#ffb02e',transparent:true});const booms=[];function boomFX(pos,r,n,col){if(r>=4&&!col){const fb=new THREE.Mesh(shotGeo2,fireM.clone());fb.position.copy(pos);scene.add(fb);booms.push({m:fb,t:0,r:r*.45,ball:true})}const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:col||'#ffd23f',transparent:true,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(pos.x,Math.max(.05,pos.y),pos.z);scene.add(m);booms.push({m,t:0,r});burst(pos,n==null?40:n,null,r>=4?12:9)}
function updateBooms(dt){updateNukes(dt);for(let i=booms.length-1;i>=0;i--){const b=booms[i];b.t+=dt;const k=b.t/.4;b.m.scale.setScalar(b.ball?.5+b.r*Math.min(1,k*2.5):1+k*b.r*2);b.m.material.opacity=1-k;if(k>=1){scene.remove(b.m);b.m.material.dispose();booms.splice(i,1)}}}

/* ---------------- entrées : clavier + manette ---------------- */
const keys={};
addEventListener('keydown',e=>{if(e.target&&e.target.type==='text')return;keys[e.code]=true;if(e.code==='KeyM'){muted=!muted;ambience()}if(!actx&&state==='menu')audioOn();if(state==='play'&&['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const KB={jump:['Space'],fire:['KeyF','KeyJ','Mouse0'],switch:['Tab','KeyC','Mouse2'],pickup:['KeyE'],pause:['Escape','KeyP'],view:['KeyR','KeyV'],cup:[],cdown:['ShiftLeft','ShiftRight'],cleft:[],cright:[]};
const ACTIONS=Object.keys(KB);
const USINE={v2:1,v3:1,v4:1,x:{i:0,s:1},y:{i:1,s:-1},jump:[0],fire:[7,2],switch:[4],view:[5],pickup:[1],pause:[9],
 /* boutons C : sur la Brawler64 en XInput ils passent souvent par le stick droit ; sinon, les régler dans « Régler la manette » */
 cup:[{a:3,s:-1}],cdown:[{a:3,s:1}],cleft:[{a:2,s:-1}],cright:[{a:2,s:1}]};
/* Réglage de la manette de la maison (Brawler64), inscrit dans le jeu pour qu'il suive partout : autre navigateur, autre adresse, page publiée.
   Pour le changer : « Régler la manette », puis « Copier le réglage », et coller le code ici. Un réglage fait dans le navigateur reste prioritaire. */
const MAISON=null;
const DEFMAP=Object.assign(JSON.parse(JSON.stringify(USINE)),MAISON||{});
let padMap=Object.assign(JSON.parse(JSON.stringify(DEFMAP)),store.get('grib.map',{}));
/* Décembre 2026 : B (ancien bouton Recharger) sert maintenant à monter / descendre des véhicules, Recharger passe sur C bas.
   On convertit une fois un réglage enregistré avant ce changement. */
{const old=store.get('grib.map',null);if(old&&!old.v2){padMap.pickup=(old.reload&&old.reload.length?old.reload:DEFMAP.pickup).slice();padMap.reload=[{a:3,s:1}];padMap.v2=1;store.set('grib.map',padMap)}}
/* Boutons C devenus 4 actions réglables (C haut/bas/gauche/droite) : on complète un ancien réglage avec les valeurs d'usine. */
{const st=store.get('grib.map',null);if(st&&!st.v3){for(const k of ['cup','cdown','cleft','cright'])if(!(st[k]&&st[k].length))padMap[k]=USINE[k].slice();padMap.reload=(padMap.reload||[]).filter(e=>typeof e==='number');delete padMap.uturn;padMap.v3=1;store.set('grib.map',padMap)}}
/* Plus de rechargement (automatique) ; R change de vue, L change d'arme. On convertit une fois un réglage enregistré avant. */
{const st=store.get('grib.map',null);if(st&&!st.v4){padMap.view=(st.switch&&st.switch.length?st.switch:USINE.view).slice();delete padMap.reload;padMap.switch=Object.keys(padMap).some(k=>k!=='switch'&&Array.isArray(padMap[k])&&padMap[k].includes(4))?[]:USINE.switch.slice();padMap.v4=1;store.set('grib.map',padMap)}}
const mkIn=()=>({fwd:0,turn:0,strafe:0,look:0,cy:0,held:{},pressed:{},prev:{}});const inKB=mkIn(),inPad=mkIn(),inPad2=mkIn(),inP2=mkIn(),inP3=mkIn(),inP4=mkIn(),inPads=mkIn(),inAll=mkIn();let input=inAll,mouseDX=0,mouseDY=0,wheelSw=false;
function setIn(o,f,t,st,lk,act){o.fwd=clamp(f,-1,1);o.turn=clamp(t,-1,1);o.strafe=clamp(st,-1,1);o.look=lk;for(const a of ACTIONS){const d=!!act[a];o.pressed[a]=d&&!o.prev[a];o.held[a]=d;o.prev[a]=d}}
/* manettes branchées, dans l'ordre où le navigateur les a vues : la 1re pour le joueur 1, la 2e pour le joueur 2, etc. (jusqu'à 4) */
function getPads(){const ps=navigator.getGamepads?navigator.getGamepads():[];const a=[];for(const p of ps)if(p&&p.connected)a.push(p);return a.sort((x,y)=>x.index-y.index)}
function getPad(){return getPads()[0]||null}
/* À plusieurs, chaque joueur garde SA manette pendant toute la partie : si une manette s'éteint, les autres ne changent pas de joueur.
   padDe[i] : numéro (index du navigateur) de la manette du joueur i+1. Une manette rallumée va au joueur qui n'en a plus. */
let padDe=[];
function padsJoueurs(){const ps=getPads();if(players.length<2)return ps;const la=i=>ps.find(p=>p.index===i);
 for(const p of ps){if(padDe.slice(0,players.length).includes(p.index))continue;const k=players.findIndex((_,i)=>!la(padDe[i]));if(k<0)break;padDe[k]=p.index}
 return players.map((_,i)=>la(padDe[i])||null)}
function etiquettes(){const ps=padsJoueurs(),N=['1re','2e','3e','4e'];players.forEach((P,i)=>{P.hud.tag.textContent='Joueur '+(i+1)+' · '+(ps[i]?(i?N[i]+' manette':'manette'):i===1?'clavier + souris (clique pour viser)':'pas de manette : allume-la')})}
function entryDown(gp,e){if(typeof e==='number'){const b=gp.buttons[e];return!!b&&(b.pressed||b.value>.5)}return(gp.axes[e.a]||0)*e.s>.5}
function pollInput(){
 const locked=document.pointerLockElement===renderer.domElement;
 let kf=0,kt=0,ks=0;if(keys.KeyW||keys.ArrowUp)kf+=1;if(keys.KeyS||keys.ArrowDown)kf-=1;if(keys.ArrowRight)kt+=1;if(keys.ArrowLeft)kt-=1;
 if(locked){if(keys.KeyD)ks+=1;if(keys.KeyA)ks-=1}else{if(keys.KeyD)kt+=1;if(keys.KeyA)kt-=1}
 const look=mouseDX*.0026;mouseDX=0;
 const ka={};for(const a of ACTIONS)ka[a]=KB[a].some(k=>keys[k]);if(wheelSw){ka.switch=true;wheelSw=false}
 const pads=getPads(),pj=padsJoueurs(),rd=pads.map(readPad),none={f:0,t:0,s:0,c:0,a:{}};const[r1,r2,r3,r4]=[0,1,2,3].map(k=>{const i=pads.indexOf(pj[k]);return i<0?none:rd[i]});
 const or=(...l)=>{const o={};for(const a of ACTIONS)o[a]=l.some(x=>x[a]);return o};
 setIn(inKB,kf,kt,ks,look,ka);setIn(inPad,r1.f,r1.t,r1.s,0,r1.a);setIn(inPad2,r2.f,r2.t,r2.s,0,r2.a);
 // joueur 2 : 2e manette + clavier/souris ; menus : toutes les manettes ; à 1 joueur : tout
 setIn(inP2,kf+r2.f,kt+r2.t,ks+r2.s,look,or(ka,r2.a));
 // à 4 : joueurs 3 et 4 sur les 3e et 4e manettes
 setIn(inP3,r3.f,r3.t,r3.s,0,r3.a);setIn(inP4,r4.f,r4.t,r4.s,0,r4.a);inP3.cy=r3.c;inP4.cy=r4.c;inP3.lookY=0;inP4.lookY=0;
 const sf=rd.reduce((v,r)=>v+r.f,0),st=rd.reduce((v,r)=>v+r.t,0),ss=rd.reduce((v,r)=>v+r.s,0),sc=rd.reduce((v,r)=>v+r.c,0),aP=or(...rd.map(r=>r.a));
 setIn(inPads,sf,st,ss,0,aP);setIn(inAll,kf+sf,kt+st,ks+ss,look,or(ka,aP));
 // C haut / C bas de chaque manette (monter / descendre en vol)
 for(const o of [inKB,inPad,inPad2,inP2,inPads,inAll])o.cy=(o.held.cdown?1:0)-(o.held.cup?1:0);
 const lookY=mouseDY*.0022;mouseDY=0;inKB.lookY=lookY;inAll.lookY=lookY;inP2.lookY=lookY;inPad.lookY=0;inPad2.lookY=0;inPads.lookY=0;
}
function readPad(gp){let pf=0,pt=0,ps=0,pc=0;const pa={};
 let x=(gp.axes[padMap.x.i]||0)*padMap.x.s,y=(gp.axes[padMap.y.i]||0)*padMap.y.s;const m=Math.hypot(x,y);
 if(m<.2){x=0;y=0}else{const k=Math.min(1,(m-.2)/.75)/m;x*=k;y*=k}
 pf+=y;pt+=x;
 if(gp.mapping==='standard'){const B=i=>gp.buttons[i]&&gp.buttons[i].pressed;if(B(12))pf+=1;if(B(13))pf-=1;if(B(15))pt+=1;if(B(14))pt-=1}
 if(state!=='remap')for(const a of ACTIONS)pa[a]=(padMap[a]||[]).some(e=>entryDown(gp,e));
 // boutons C : C gauche / C droite = pas de côté, C haut / C bas = monter / descendre en vol
 ps=(pa.cright?1:0)-(pa.cleft?1:0);pc=(pa.cdown?1:0)-(pa.cup?1:0);
 return{f:pf,t:pt,s:ps,c:pc,a:pa}}
addEventListener('mousedown',e=>{if(state!=='play')return;keys['Mouse'+e.button]=true;if(e.target===renderer.domElement&&document.pointerLockElement!==renderer.domElement){try{const r=renderer.domElement.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(err){}}});
addEventListener('mouseup',e=>{keys['Mouse'+e.button]=false});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){mouseDX+=e.movementX||0;mouseDY+=e.movementY||0}});
addEventListener('wheel',()=>{if(state==='play')wheelSw=true},{passive:true});
addEventListener('contextmenu',e=>{if(state==='play')e.preventDefault()});
let padSeen='';
function padChip(){const ps=getPads(),gp=ps[0]||null,chip=$('#chip');const id=ps.map(p=>p.index+p.id).join('|');if(id===padSeen)return;padSeen=id;if(players.length>1)etiquettes();
 if(ps.length>1)chip.textContent=ps.length+' manettes : la 1re pour le joueur 1, la 2e pour le joueur 2'+(ps.length>2?', etc.':'');
 else if(gp){chip.textContent='Manette : '+gp.id.replace(/\(.*?\)/g,'').trim().slice(0,40);if(!MAISON&&!store.get('grib.map',null))chip.textContent+=' — règle-la dans le menu'}
 else chip.textContent='Pas de manette : allume-la et appuie sur un bouton';
 $('#padName').textContent=gp?('Manette trouvée : '+gp.id+(ps.length>1?' (+ '+(ps.length-1)+' autre, même réglage)':'')):'Aucune manette. Allume-la et appuie sur un bouton.'}

/* ---------------- vibrations de la manette ----------------
   vib(P, fort, léger, ms) : fait vibrer la manette du joueur P. fort = gros moteur (choc sourd), léger = petit moteur (bourdonnement), de 0 à 1.
   Une vibration plus faible n'interrompt pas une plus forte en cours. Réglage Oui / Non dans le menu (grib.vib). */
let vibOn=store.get('grib.vib',true);const vibCur={};
// force de chaque arme : [fort, léger, durée en ms]
const VIBW={pexp:[1,1,450],noel:[.25,.4,80],prout:[.12,.3,70],sabre:[.35,.55,110],bulles:[0,.22,40],eau:[0,.18,35],confettis:[.4,.5,110],laser:[.04,.3,35],calf:[.22,.42,45],lqp:[.6,.45,170],flamme:[.28,.4,60],roquettes:[.85,.6,220],explo:[.3,.45,70],tomates:[.5,.35,150],grenades:[.35,.25,100],trounoir:[.35,.25,100]};
// à plusieurs, la manette du joueur ; sinon, la 1re manette
function vibPad(P){return(P&&players.length>1?padsJoueurs()[P.idx]:getPad())||null}
function vib(P,s,w,ms){vibGp(vibPad(P),s,w,ms)}
function vibGp(gp,s,w,ms){if(!vibOn||!gp)return;const now=performance.now(),k=gp.index,c=vibCur[k],m=Math.max(s,w);
 if(c&&now<c.end&&m<c.m*.9)return;vibCur[k]={end:now+ms,m};s=Math.min(1,s);w=Math.min(1,w);
 try{const a=gp.vibrationActuator;if(a&&a.playEffect){a.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:s,weakMagnitude:w}).catch(()=>{});return}
  const h=gp.hapticActuators&&gp.hapticActuators[0];if(h&&h.pulse)h.pulse(m,ms)}catch(e){}}
// vibration qui dure tant qu'on la redemande (jetpack, chute) : renouvelée par petits bouts
function vibHold(P,s,w){const gp=vibPad(P);if(!gp)return;const c=vibCur[gp.index],now=performance.now();if(c&&c.end-now>40)return;vibGp(gp,s,w,110)}
function vibStop(){for(const gp of(navigator.getGamepads?navigator.getGamepads():[])){if(!gp)continue;vibCur[gp.index]=null;try{const a=gp.vibrationActuator;if(a&&a.reset)a.reset().catch(()=>{})}catch(e){}}}
function vibShot(P,w){const v=VIBW[w];if(v)vib(P,v[0],v[1],v[2]);else{const d=WD[w]||{};const p=Math.min(1,((d.dmg||1)*(d.count||1)+(d.splash||0))/9);vib(P,p*.8,.2+p*.4,50+p*150)}}

/* ---------------- jeu ---------------- */
let state='menu',player=null,players=[],mode=store.get('grib.mode',1),hero2Id=store.get('grib.hero4','k1'),hero3Id=store.get('grib.hero5','k10'),hero4Id=store.get('grib.hero6','k1'),curShooter=null,bots=[],shots=[],items=[],spots=[],wave=0,score=0,waveT=0,spawnQ=0,shake=0,menuT=0;
let P0={x:0,z:-13};
let spawnPts=[[-25,-25],[25,-25],[-25,25],[25,25],[0,-27],[0,27],[-27,8],[27,-8]];
const spotDefs_old=[{x:5,z:-16,w:'explo'},{x:-5,z:-16,w:'lqp'},{x:-22,z:-5,w:'eau'},{x:22,z:5,w:'confettis'},{x:0,z:0,y:1.2,w:'lqp'},{x:-20,z:20,y:1.8,w:'tomates'},{x:20,z:-20,y:1.8,w:'explo'}];
let spotDefs=[{x:5,z:-16,w:'explo'},{x:-5,z:-16,w:'lqp'},{x:0,z:-21,w:'calf'},{x:-4.5,z:-21,w:'flamme'},{x:4.5,z:-21,w:'trounoir'},{x:-22,z:-5,w:'tomates'},{x:22,z:5,w:'confettis'},{x:0,z:0,y:1.2,w:'lqp'},{x:-20,z:20,y:1.8,w:'laser'},{x:20,z:-20,y:1.8,w:'calf'},{x:0,z:22,w:'laser'},{x:-8,z:-23.5,w:'pexp'},{x:8,z:-23.5,w:'noel'},{x:4,z:-23.5,w:'jetpack'},{x:-24,z:15,w:'jetpack'}];
const DIFF={invincible:{hp:8,botHp:2.4,shotSp:8,rate:1.5,count:1,inv:true},facile:{hp:8,botHp:2.4,shotSp:8,rate:1.5,count:1},normal:{hp:5,botHp:3.2,shotSp:11.5,rate:1,count:2}};
function jetpackModel(){const g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.3});const plate=new THREE.Mesh(new THREE.BoxGeometry(.42,.5,.08),M('#3d4030'));g.add(plate);const fl=new THREE.Group();
 for(const sx of[-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.52,12),M('#6b6f58'));c.position.set(sx*.13,0,-.1);g.add(c);const cap=new THREE.Mesh(new THREE.ConeGeometry(.1,.16,12),M('#e5484d'));cap.position.set(sx*.13,.34,-.1);g.add(cap);const nz=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,.1,10),M('#2a2a24'));nz.position.set(sx*.13,-.31,-.1);g.add(nz);const f=new THREE.Mesh(new THREE.ConeGeometry(.09,.5,10),new THREE.MeshBasicMaterial({color:'#ffb02e',transparent:true,opacity:.85}));f.rotation.x=Math.PI;f.position.set(sx*.13,-.6,-.1);fl.add(f)}
 g.add(fl);fl.visible=false;g.userData.flames=fl;g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function giveJetpack(P){if(P.jet){P.fuel=100;return}P.jet=true;P.fuel=100;P.jp=jetpackModel();P.jp.position.set(0,P.F.H*.55,-.14);P.F.group.add(P.jp)}
function jetSound(P,dt){P.jsT-=dt;if(P.jsT>0||!actx)return;P.jsT=.09;const t=actx.currentTime,n=noise(),f=actx.createBiquadFilter(),g=actx.createGain();f.type='lowpass';f.frequency.value=700;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);n.connect(f);f.connect(g);g.connect(actx.destination);n.start(t,rnd(0,.5));n.stop(t+.13)}
const spotName=w=>w==='jetpack'?'Jetpack':WD[w].name;
const ringM=new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.7,side:THREE.DoubleSide});
function makeSpots(){for(const s of spots){scene.remove(s.g)}spots=spotDefs.map(d=>{const g=new THREE.Group(),m=d.w==='jetpack'?jetpackModel():weaponModel(d.w);m.scale.setScalar(d.w==='jetpack'?1.6:1.8);g.add(m);const r=new THREE.Mesh(new THREE.RingGeometry(.6,.8,28),ringM);r.rotation.x=-Math.PI/2;r.position.y=-.75;g.add(r);g.position.set(d.x,(d.y||0)+.8,d.z);scene.add(g);return{...d,y:d.y||0,g,active:true,t:0}})}
const itemGeo={ammo:new THREE.BoxGeometry(.6,.45,.45),heart:new THREE.SphereGeometry(.3,14,12)};
const itemMat={ammo:new THREE.MeshStandardMaterial({color:'#2fae6b',emissive:'#0b3d22'}),heart:new THREE.MeshStandardMaterial({color:'#ff4d6d',emissive:'#5a0e1c'})};
function dropItem(type,pos){const m=new THREE.Mesh(itemGeo[type],itemMat[type]);m.castShadow=true;if(type==='heart'){m.scale.set(1,.9,.6)}m.position.set(pos.x,pos.y+.5,pos.z);scene.add(m);items.push({type,m,t:22,y:groundAt(pos.x,pos.z,.2,pos.y+.5).h})}

function newPlayer(idx,hid,x){
 const ch=chars.find(c=>c.id===hid)||heroes()[0];
 const F=buildFigure(ch,1.75),gun=weaponModel('prout');F.group.add(gun);
 const D=DIFF[diff];
 const P={idx,F,gun,gunId:'prout',pos:new THREE.Vector3((P0.x||0)+x,P0.y||0,P0.z),vy:0,yaw:0,onGround:true,coy:0,hp:D.hp,maxHp:D.hp,inv:['prout','sabre','grenades'],cur:'prout',ammo:{prout:{mag:8,res:Infinity},sabre:{mag:Infinity,res:Infinity},grenades:{mag:3,res:3}},swing:0,fps:false,pitch:0,flashT:0,vis:true,vmG:null,gumT:0,slipT:0,gumMesh:null,jet:false,fuel:0,jsT:0,fireT:0,reloadT:0,turnT:0,turnFrom:0,inv0:0,walk:0,squash:0,recoil:0,size:1,sizeT:1,sizeTimer:0,ko:0,hud:huds[idx],cam:cams[idx],camLook:new THREE.Vector3(),in:mode>1?[inPad,inP2,inP3,inP4][idx]:inAll};
 player=P;placeGun();return P;
}
function nearestPlayer(p){let best=null,bd=1e9;for(const Q of players){if(Q.ko>0)continue;const d=Math.hypot(wrapD(Q.pos.x-p.x),wrapD(Q.pos.z-p.z));if(d<bd){bd=d;best=Q}}return best||players[0]}
function grow(P,amt){return;/* agrandissement désactivé à la demande */if(!P||P.ko>0)return;const was=P.sizeT;P.sizeT=Math.min(5,P.sizeT*(1+amt));P.sizeTimer=5;if(P.sizeT>=5&&was<5)banner('Joueur '+(P.idx+1)+' GÉANT !',true)}
function shrink(P){if(!P||P.ko>0)return;vib(P,.35,.6,250);P.sizeT=Math.max(.25,P.sizeT*.75);P.sizeTimer=5;beep(1100,250,.3,'square',.06)}
function revive(P){const O=players.find(Q=>Q!==P&&Q.ko<=0);if(curWorld==='mer'&&(!O||O.tank))P.pos.set(P0.x,P0.y,P0.z+1.6);else P.pos.set(O?O.pos.x+1.6:P0.x,O&&curWorld==='mer'?O.pos.y:0,O?O.pos.z:P0.z);collideCircle(P.pos,.45,1.7);P.hp=P.maxHp;P.ko=0;P.inv0=2;P.F.pivot.rotation.x=0;renderHearts(P);banner('Joueur '+(P.idx+1)+' revient !',true)}
function placeGun(){const P=player;P.F.group.remove(P.gun);P.gun=weaponModel(P.cur);P.gunId=P.cur;P.gun.position.set(-P.F.W*.42,P.F.H*.48,P.cur==='sabre'?.15:.32);P.F.group.add(P.gun);makeVM(P)}
/* ---------------- vue à la 1re personne (façon GoldenEye) ---------------- */
const vmScene=new THREE.Scene();vmScene.add(new THREE.HemisphereLight('#ffffff','#5a5a48',1.15));{const l=new THREE.DirectionalLight('#fff4e0',.85);l.position.set(1,2,1.5);vmScene.add(l)}
function makeVM(P){if(P.vmG)vmScene.remove(P.vmG);const g=new THREE.Group(),m=weaponModel(P.cur);m.rotation.y=Math.PI;const sab=P.cur==='sabre',pr=P.cur==='prout'||P.cur==='pexp'||P.cur==='noel';m.position.set(sab?.3:pr?.2:.24,sab?-.5:pr?-.25:-.27,sab?-.75:pr?-.68:-.6);m.scale.setScalar(sab?.75:pr?.5:1);if(P.cur==='flamme'){m.position.set(.26,-.3,-.62);m.scale.setScalar(.6)}g.add(m);
 const fl=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:'#ffe07a'}));fl.position.set(m.position.x-.06,m.position.y+.08,m.position.z-.55);fl.visible=false;g.add(fl);
 g.visible=false;vmScene.add(g);P.vmG=g;P.vm=m;P.vmBase=m.position.clone();P.vmFlash=fl}
function eyePos(P){if(P.tank){const p=P.F.group.position;return new THREE.Vector3(p.x,p.y+1.0,p.z)}return new THREE.Vector3(P.pos.x,P.pos.y+(1.55-(P.swim?.95:0)+Math.abs(Math.sin(P.walk))*.04)*P.size,P.pos.z)}
function toggleView(P){P.fps=!P.fps;P.pitch=0;banner(P.fps?'Vue à la 1re personne':'Vue de derrière',true);beep(600,900,.08,'sine',.05)}
function renderVM(P,cam){if(!P||!P.fps||P.tank||P.ko>0||!P.vmG)return;for(const Q of players)if(Q.vmG)Q.vmG.visible=Q===P;renderer.autoClear=false;renderer.clearDepth();renderer.render(vmScene,cam);renderer.autoClear=true}
function figVis(viewer){for(const Q of players)Q.F.group.visible=Q.vis!==false&&!(Q===viewer&&Q.fps)}
function startGame(){
 audioOn();setWorld(curWorld);clearFX();resetTanks();for(const b of bots)killBot(b,true);bots=[];for(const s of shots)scene.remove(s.m);shots=[];for(const it of items)scene.remove(it.m);items=[];
 for(const Q of players){disposeFigure(Q.F);if(Q.vmG)vmScene.remove(Q.vmG)}players=[];player=null;
 for(const b of startCrates)reviveBox(b);makeSpots();
 players=mode===4?[newPlayer(0,heroId,-2.4),newPlayer(1,hero2Id,-.8),newPlayer(2,hero3Id,.8),newPlayer(3,hero4Id,2.4)]:mode===3?[newPlayer(0,heroId,2),newPlayer(1,hero2Id,0),newPlayer(2,hero3Id,-2)]:mode===2?[newPlayer(0,heroId,-1.6),newPlayer(1,hero2Id,1.6)]:[newPlayer(0,heroId,0)];player=players[0];input=inAll;document.body.classList.toggle('duo',players.length>1);document.body.classList.toggle('quad',players.length>3);document.body.classList.toggle('trio',players.length===3);
 padDe=[];etiquettes();places=[0,1,2];placer();
 villQ=[];villQdone=false;playT=0;wave=startWave-1;score=0;spawnQ=0;waveT=1.2;
 for(const Q of players){player=Q;const c=camGoal();Q.cam.position.copy(c.pos);Q.camLook.copy(c.look)}player=players[0];
 setState('play');for(const Q of players)renderHearts(Q);
}
function reviveBox(b){if(!b.dead)return;for(const Q of players){const p=Q.pos;if(p.x>b.min.x-.6&&p.x<b.max.x+.6&&p.z>b.min.z-.6&&p.z<b.max.z+.6)return}b.dead=false;b.hp=b.type==='crate'?3:1;if(b.noelG)b.noelG.visible=true;else b.mesh.visible=true}
/* 3 joueurs : deux petits écrans en haut, un grand en bas sur toute la largeur. places = [haut gauche, haut droite, bas] (numéros des joueurs).
   Pour que ce soit juste, le grand écran change de joueur à chaque vague ; seuls deux joueurs échangent leur place, le 3e ne bouge pas. */
let places=[0,1,2];const FOV=62,FOV_LARGE=46;
function placer(){for(let i=0;i<3;i++){const c=huds[i].el.classList;c.remove('pl0','pl1','pl2');if(players.length===3)c.add('pl'+places.indexOf(i))}}
function tournerPlaces(){const suivant=(places[2]+1)%3,k=places.indexOf(suivant);places[k]=places[2];places[2]=suivant;placer();huds[suivant].banner.textContent='Vague '+wave+' : à toi le grand écran !'}
function nextWave(){wave++;banner('Vague '+wave);if(players.length===3&&wave>startWave)tournerPlaces();const D=DIFF[diff];spawnQ=Math.min(12,D.count+wave);for(const b of startCrates)reviveBox(b);if(wave>1)dropItem('heart',curWorld==='mer'?{x:P0.x+rnd(-3,3),y:P0.y+1.2,z:P0.z+rnd(3,7)}:{x:rnd(-4,4),y:1.2,z:rnd(-4,4)})}
/* Méchants : au début de la partie, un de chaque dessin des enfants (ordre au hasard), puis au hasard */
let villQ=[],villQdone=false;
function spawnBot(force){
 const vs=villains().filter(c=>c.kid||c.custom);if(!vs.length)return;if(!force&&!villQ.length&&!villQdone){villQ=vs.slice().sort(()=>Math.random()-.5);villQdone=true}const ch=force||(villQ.length?villQ.shift():pickOne(vs));const opts=spawnPts.filter(([x,z])=>players.every(Q=>Math.hypot(wrapD(x-Q.pos.x),wrapD(z-Q.pos.z))>16)&&(!WRAP||players.some(Q=>Math.hypot(wrapD(x-Q.pos.x),wrapD(z-Q.pos.z))<50)));const [x,z,sy]=pickOne(opts.length?opts:spawnPts);
 const F=buildFigure(ch,rnd(1.6,1.95));const D=DIFF[diff];const hp=D.botHp+Math.floor((wave-1)/2)*.8;
 const bar=new THREE.Group(),bg=new THREE.Sprite(new THREE.SpriteMaterial({color:'#1d2340',depthTest:false})),fg=new THREE.Sprite(new THREE.SpriteMaterial({color:'#ff4d6d',depthTest:false}));bg.scale.set(1,.12,1);fg.scale.set(1,.12,1);bar.add(bg,fg);bg.renderOrder=5;fg.renderOrder=6;scene.add(bar);
 const b={ch,tanker:Math.random()<(curWorld==='mer'?.3:tanks.some(t=>t.kind==='jeep')?.55:.45),tank:null,goTank:null,gas:0,pref:rnd(3.5,8.5),F,bar,fg,pos:new THREE.Vector3(x,sy||0,z),vy:0,yaw:0,hp,maxHp:hp,shootT:rnd(1.5,3)*D.rate,strafe:pickOne([-1,1]),strafeT:rnd(1,3),wander:null,flash:0,walk:rnd(0,6),warn:0,spd:(rnd(2.6,3.4)+wave*.08)/3};
 burst(new THREE.Vector3(x,(sy||0)+1,z),25,null,5);bots.push(b);if(curWorld==='mer'&&wave>=1&&Math.random()<Math.min(.5,.2+wave*.06))seaVehSpawn(b,x,z)}
function killBot(b,silent,cut){if(b.dead)return;if(b.tank){b.tank.bot=null;b.tank=null}if(b.goTank){b.goTank.res=null;b.goTank=null}if(cut&&!silent)sliceFX(b);disposeFigure(b.F);scene.remove(b.bar);b.bar.traverse(o=>{if(o.isSprite)o.material.dispose()});b.dead=true;if(!silent){if(cut)SFX.slice();else SFX.pop();burst(b.pos.clone().setY(b.pos.y+1),cut?25:60,null,8);score+=100;const r=Math.random();if(r<.35)dropItem('ammo',b.pos);else if(r<.5)dropItem('heart',b.pos)}}
function damageBot(b,d,cut){if(b.dead||b.tank)return;if(b.ch.snow&&!fireHit){sapShrug(b);return}if(b.ch.roll){rollBot(b);return}if(curShooter)grow(curShooter,Math.min(.15,d*.1));b.hp-=d;b.flash=.12;SFX.hit();if(b.hp<=0)killBot(b,false,cut)}
/* Nulos : quand on lui tire dessus, il se met en boule et roule ; au premier obstacle, il explose */
let boomC=null;
function rollBot(b){const R=b.roll;
 if(R&&boomC){if(!R.fuse){R.fuse=true;setTimeout(()=>{if(!b.dead&&b.roll)nulosBoom(b)},140)}return}
 let fx,fz;if(boomC){fx=b.pos.x-boomC.x;fz=b.pos.z-boomC.z}else{const S=curShooter||nearestPlayer(b.pos);fx=b.pos.x-S.pos.x;fz=b.pos.z-S.pos.z}
 let dd=Math.hypot(fx,fz);if(dd<.05){fx=Math.sin(b.yaw);fz=Math.cos(b.yaw);dd=1}b.flash=.12;SFX.hit();
 if(R){R.vx=fx/dd*R.sp;R.vz=fz/dd*R.sp;return}
 b.roll={vx:fx/dd*11,vz:fz/dd*11,sp:11,t:0,thump:0};if(b.goTank){b.goTank.res=null;b.goTank=null}b.warn=0;
 const c=b.F.H*.31;b.F.body.scale.y=.62;b.F.body.position.y=-c;b.F.pivot.position.y=c;b.F.pivot.scale.set(1,1,1);b.F.pivot.rotation.set(0,0,0);beep(300,900,.35,'triangle',.07)}
function rollStep(b,dt){const R=b.roll;R.t+=dt;const ox=b.pos.x+R.vx*dt,oz=b.pos.z+R.vz*dt;b.pos.x=ox;b.pos.z=oz;collideCircle(b.pos,.5,1.1);
 let hit=Math.hypot(b.pos.x-ox,b.pos.z-oz)>.01||(!WRAP&&(Math.abs(b.pos.x)>ARENA-.7||Math.abs(b.pos.z)>ARENA-.7))||R.t>8;
 if(!hit)for(const o of bots){if(o===b||o.dead)continue;if(Math.hypot(o.pos.x-b.pos.x,o.pos.z-b.pos.z)<(o.tank?2:1.1)&&Math.abs(o.pos.y-b.pos.y)<2.5){hit=true;break}}
 if(!hit)for(const Q of players){if(Q.ko>0)continue;if(Math.hypot(Q.pos.x-b.pos.x,Q.pos.z-b.pos.z)<(Q.tank?2.2:1)&&Math.abs(Q.pos.y-b.pos.y)<2){hit=true;break}}
 b.vy-=25*dt;b.pos.y+=b.vy*dt;const g=groundAt(b.pos.x,b.pos.z,.45,b.pos.y);if(b.pos.y<=g.h){b.pos.y=g.h;b.vy=0}
 if(hit){nulosBoom(b);return}
 b.yaw=Math.atan2(R.vx,R.vz);b.F.pivot.rotation.x+=R.sp/(b.F.H*.31)*dt;
 R.thump-=dt;if(R.thump<=0){R.thump=.28;beep(120,70,.08,'sine',.05);if(curWorld==='snow')burst(new THREE.Vector3(b.pos.x,.2,b.pos.z),3,pSnow,2.5,.7)}
 b.F.group.position.copy(b.pos);b.F.group.rotation.y=b.yaw;b.flash-=dt;flashFig(b.F,b.flash>0?.9:0);b.bar.position.set(b.pos.x,b.pos.y+b.F.H*.62+.4,b.pos.z)}
function nulosBoom(b){if(b.dead)return;const c=new THREE.Vector3(b.pos.x,b.pos.y+.7,b.pos.z);b.roll=null;killBot(b,false);bigBoom();setTimeout(()=>fart(.3),120);
 const sv=curShooter;curShooter=null;explode(c,4.5,6,{n:90,shake:.9});curShooter=sv;
 for(const Q of players){if(Q.ko>0)continue;if(Q.pos.distanceTo(c)<3.4){if(Q.tank)hurtTank(Q.tank);else hurtPlayer(Q)}}}
function damageBox(b,d){if(b.dead||!b.hp)return;b.hp-=d;b.flash=.1;if(b.hp<=0){b.dead=true;b.mesh.visible=false;if(b.noelG)b.noelG.visible=false;const c=new THREE.Vector3((b.min.x+b.max.x)/2,(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2);
 if(b.type==='barrel'){SFX.boom();explode(c,4,4,true)}else{SFX.crate();burst(c,24,pBrown,6,1.6);score+=10;const r=Math.random();if(r<.4)dropItem('ammo',{x:c.x,y:b.min.y,z:c.z});else if(r<.55)dropItem('heart',{x:c.x,y:b.min.y,z:c.z})}}}
function explode(c,r,d,o){o=typeof o==='object'?o:{};if(curShooter&&players.length>1)for(const Q of players){if(Q!==curShooter&&Q.ko<=0&&Q.pos.distanceTo(c)<r)shrink(Q)}boomFX(c,r,o.n,o.col);shake=Math.max(shake,o.shake==null?.35:o.shake);boomC=c;for(const b of bots){const dd=b.pos.distanceTo(c);if(dd<r+.4)damageBot(b,d*(1-dd/(r+.6)))}boomC=null;for(const b of boxes){if(b.dead||!b.hp)continue;const bc=new THREE.Vector3((b.min.x+b.max.x)/2,(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2);if(bc.distanceTo(c)<r*.8)setTimeout(()=>damageBox(b,5),80)}}

/* ---------------- pistolet explosif : la bombe atomique ---------------- */
const nukeM={body:new THREE.MeshStandardMaterial({color:'#ffd23f',roughness:.4,metalness:.3}),dark:new THREE.MeshStandardMaterial({color:'#222222',roughness:.5,metalness:.4})};
function nukeMesh(){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),nukeM.body);b.scale.set(1,1,1.7);g.add(b);
 const band=new THREE.Mesh(new THREE.CylinderGeometry(.225,.225,.07,16),nukeM.dark);band.rotation.x=Math.PI/2;g.add(band);
 const tail=new THREE.Mesh(new THREE.CylinderGeometry(.06,.12,.22,12),nukeM.dark);tail.rotation.x=Math.PI/2;tail.position.z=-.42;g.add(tail);
 for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(.02,.32,.2),nukeM.dark);const w=new THREE.Group();w.rotation.z=i*Math.PI/2+Math.PI/4;f.position.set(0,.13,-.5);w.add(f);g.add(w)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
/* ---------------- Pisto-Noël : boules, sapins, guirlandes et étoiles, tirés au hasard ---------------- */
const noelM=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.3,metalness:.4,emissive:e||'#000000',emissiveIntensity:e?.5:0});
const NOEL={red:noelM('#d62828','#5a0000'),gold:noelM('#ffd23f','#7a5a00'),green:noelM('#1f8a3a'),dark:noelM('#145a26'),blue:noelM('#2d7ff9','#0a2a66'),silver:noelM('#dfe6ee'),wood:noelM('#7a4a1f'),
 balls:['#d62828','#2d7ff9','#ffd23f','#c0c0c0','#9b51e0'].map(c=>noelM(c,c))};
const NOEL_KINDS=['boule','sapin','guirlande','etoile','perenoel'];
const starGeo=(()=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/2,r=i%2?.12:.3;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}sh.closePath();return new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:1}).center()})();
function noelMesh(kind){const g=new THREE.Group();kind=kind||pickOne(NOEL_KINDS);
 if(kind==='boule'){const m=pickOne(NOEL.balls),b=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),m);g.add(b);const cap=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.08,10),NOEL.gold);cap.position.y=.26;g.add(cap);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.045,.012,6,12),NOEL.gold);ring.position.y=.33;g.add(ring);const band=new THREE.Mesh(new THREE.TorusGeometry(.242,.018,6,24),NOEL.gold);band.rotation.x=Math.PI/2;g.add(band)}
 else if(kind==='sapin'){for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.32-i*.08,.3,10),NOEL.green);c.position.y=i*.17;g.add(c)}const t=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.14,8),NOEL.wood);t.position.y=-.2;g.add(t);
  const st=new THREE.Mesh(starGeo,NOEL.gold);st.scale.setScalar(.35);st.position.y=.5;g.add(st);for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.035,6,5),NOEL.balls[i%5]);const a=i*2.1,y=(i%3)*.17-.05,r=.26-(i%3)*.08;b.position.set(Math.cos(a)*r,y,Math.sin(a)*r);g.add(b)}}
 else if(kind==='guirlande'){const pts=[];for(let i=0;i<=30;i++){const t=i/30*Math.PI*4;pts.push(new THREE.Vector3(Math.cos(t)*.25,(i/30-.5)*.7,Math.sin(t)*.25))}
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.04,6),pickOne([NOEL.gold,NOEL.silver,NOEL.red,NOEL.green])));for(let i=0;i<8;i++){const p=pts[i*4],b=new THREE.Mesh(new THREE.SphereGeometry(.05,6,5),NOEL.balls[i%5]);b.position.copy(p);g.add(b)}}
 else if(kind==='perenoel')g.add(santaMesh());
 else if(kind==='cadeau'){const c=pickOne(NOEL.balls),r=pickOne([NOEL.gold,NOEL.red,NOEL.green,NOEL.silver].filter(m=>m!==c));const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.42,.5),c);g.add(b);
  for(const ry of[0,Math.PI/2]){const t=new THREE.Mesh(new THREE.BoxGeometry(.52,.44,.08),r);t.rotation.y=ry;g.add(t)}for(const sx of[-1,1]){const l=new THREE.Mesh(new THREE.TorusGeometry(.08,.025,6,12),r);l.position.set(sx*.07,.27,0);l.rotation.y=Math.PI/2;l.rotation.x=sx*.5;g.add(l)}}
 else{const st=new THREE.Mesh(starGeo,NOEL.gold);st.scale.setScalar(1.1);g.add(st)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData.noel=kind;return g}
// le Père Noël : manteau rouge, ceinture noire, grande barbe blanche, bonnet à pompon
const SANTA={skin:noelM('#f2c39b'),white:noelM('#ffffff'),black:noelM('#151515'),red:NOEL.red,gold:NOEL.gold};
function santaMesh(){const g=new THREE.Group(),M=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 M(new THREE.CylinderGeometry(.15,.22,.36,14),SANTA.red,0,-.08,0);M(new THREE.CylinderGeometry(.225,.225,.04,14),SANTA.white,0,-.26,0);
 M(new THREE.CylinderGeometry(.19,.19,.05,14),SANTA.black,0,-.06,0);M(new THREE.BoxGeometry(.07,.06,.02),SANTA.gold,0,-.06,.19);
 for(const sx of[-1,1]){const a=M(new THREE.CylinderGeometry(.045,.05,.24,8),SANTA.red,sx*.2,.0,0);a.rotation.z=sx*.5;M(new THREE.SphereGeometry(.05,8,6),SANTA.black,sx*.26,-.1,0);M(new THREE.CylinderGeometry(.05,.055,.1,8),SANTA.black,sx*.08,-.33,0)}
 M(new THREE.SphereGeometry(.12,14,10),SANTA.skin,0,.2,0);const b=M(new THREE.SphereGeometry(.11,12,10),SANTA.white,0,.13,.06);b.scale.set(1,1.2,.7);
 M(new THREE.SphereGeometry(.025,6,5),noelM('#e06666'),0,.2,.12);for(const sx of[-1,1])M(new THREE.SphereGeometry(.015,6,5),SANTA.black,sx*.045,.24,.105);
 M(new THREE.CylinderGeometry(.125,.125,.04,14),SANTA.white,0,.29,0);const h=M(new THREE.ConeGeometry(.115,.22,12),SANTA.red,.02,.4,0);h.rotation.z=-.35;M(new THREE.SphereGeometry(.04,8,6),SANTA.white,.08,.49,0);
 return g}
/* quand un tir du Pisto-Noël touche la carte, ce qu'il touche devient une chose de Noël.
   Un objet de taille raisonnable (caisse, baril, sac de sable, tente, rocher…) est remplacé par un cadeau, un sapin, un Père Noël… à sa taille ;
   sur le sol, un mur ou un bâtiment, une chose de Noël pousse à l'endroit touché. Elles restent (les 80 dernières). */
const noelProps=[];
function curW(){return({jungle:W1,desert:W2,snow:W3,ville:W4,mer:W5})[curWorld]||W1}
function fitNoel(g,w,h,d){g.updateMatrixWorld(true);const B=new THREE.Box3().setFromObject(g),S=B.getSize(new THREE.Vector3()),k=Math.min(h/S.y,1.3*Math.max(w,d)/Math.max(S.x,S.z));g.scale.setScalar(k);g.position.y-=B.min.y*k;return g}
function placeNoel(o,x,y,z){const W=curW(),g=new THREE.Group();g.add(o);g.position.set(x,y,z);g.rotation.y=rnd(0,7);W.group.add(g);if(W.stat)W.stat.push({o:g,bx:x,bz:z,cx:x,cz:z});
 noelProps.push({g,W});if(noelProps.length>80){const q=noelProps.shift();q.W.group.remove(q.g);if(q.W.stat){const i=q.W.stat.findIndex(e=>e.o===q.g);if(i>=0)q.W.stat.splice(i,1)}if(q.box){q.box.noelG=null;if(!q.box.dead&&q.box.mesh)q.box.mesh.visible=true}}
 for(let i=0;i<10;i++)puff(new THREE.Vector3(x+rnd(-.5,.5),y+rnd(0,1),z+rnd(-.5,.5)));return noelProps[noelProps.length-1]}
function noelize(s){const bx=s.hitBox;
 if(bx&&!bx.noelG&&!bx.tank&&!bx.ramp&&!bx.dead&&bx.type!=='tramp'){const w=bx.max.x-bx.min.x,h=bx.max.y-bx.min.y,d=bx.max.z-bx.min.z;
  if(Math.max(w,d)<=8&&h<=7&&h>.25){const kind=bx.mesh?pickOne(['cadeau','cadeau','sapin','perenoel','boule']):'sapin',o=fitNoel(noelMesh(kind),w,h,d);
   let x=(bx.min.x+bx.max.x)/2,z=(bx.min.z+bx.max.z)/2;if(bx.mesh)bx.mesh.visible=false;
   const p=placeNoel(o,x,bx.min.y,z);p.box=bx;bx.noelG=p.g;score+=5;return}}
 // sinon : une chose de Noël pousse là où le tir a touché
 const back=s.vel.clone().setY(0);const L=back.length();const x=s.pos.x-(L?back.x/L*.5:0),z=s.pos.z-(L?back.z/L*.5:0);
 const y=curWorld==='mer'&&s.pos.y<=.3?0:groundAt(x,z,.3,s.pos.y+.5).h,kind=pickOne(['sapin','sapin','perenoel','cadeau','boule','etoile']),H=kind==='sapin'?rnd(1.6,2.6):kind==='perenoel'?rnd(1.2,1.7):rnd(.6,1);
 placeNoel(fitNoel(noelMesh(kind),H*.7,H,H*.7),x,y,z)}
const pNoel=['#d62828','#ffd23f','#1f8a3a','#ffffff','#2d7ff9'].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
// petit air de clochettes (notes au hasard dans un accord joyeux)
function jingle(){const N=[1319,1568,1760,2093,2637];for(let i=0;i<3;i++)setTimeout(()=>{const f=pickOne(N);beep(f,f*.98,.18,'sine',.06);beep(f*2,f*2,.08,'triangle',.02)},i*55)}
function noelBoom(s){jingle();for(const b of bots){const dd=b.pos.distanceTo(s.pos);if(dd<s.splash+.4)damageBot(b,s.dmg*(1-dd/(s.splash+.6)))}if(s.hitBox||s.hitGround)noelize(s);burst(s.pos,22,pickOne(pNoel),5,1.1);burst(s.pos,14,pickOne(pNoel),4,1);if(s.m.userData.noel==='etoile')burst(s.pos,12,pNoel[1],7,.8)}
const nukes=[];let nukeFlash=null;
function nukeBoom(c,r,d){bigBoom();setTimeout(bigBoom,180);explode(c,r,d,{n:160,shake:1.6});boomFX(c,r*.7,60);burst(c,60,pRed,14,2.2);burst(c,40,pBrown,10,2);
 for(const P of players)if(P.pos.distanceTo(c)<r*3)vib(P,1,1,700);
 if(!nukeFlash){nukeFlash=document.createElement('div');nukeFlash.style.cssText='position:fixed;inset:0;background:#fff8d0;pointer-events:none;z-index:50;opacity:0;transition:opacity 1.2s ease-out';document.body.appendChild(nukeFlash)}
 nukeFlash.style.transition='none';nukeFlash.style.opacity='.85';requestAnimationFrame(()=>requestAnimationFrame(()=>{nukeFlash.style.transition='opacity 1.2s ease-out';nukeFlash.style.opacity='0'}));
 // le champignon atomique
 const g=new THREE.Group(),fire=new THREE.MeshBasicMaterial({color:'#ffb02e',transparent:true}),smoke=new THREE.MeshStandardMaterial({color:'#ff7a1a',emissive:'#ff5a00',emissiveIntensity:1,transparent:true,roughness:1});
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.5,1,1,14,1,true),smoke);stem.position.y=.5;g.add(stem);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),smoke);cap.scale.set(1.6,1,1.6);g.add(cap);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.4,.35,8,22),smoke);ring.rotation.x=Math.PI/2;g.add(ring);
 const ball=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),fire);g.add(ball);
 const gr=groundAt(c.x,c.z,.5,c.y+1).h;g.position.set(c.x,Math.min(c.y,gr+.2),c.z);scene.add(g);nukes.push({g,stem,cap,ring,ball,smoke,fire,t:0,r})}
function updateNukes(dt){for(let i=nukes.length-1;i>=0;i--){const n=nukes[i];n.t+=dt;const t=n.t,R=n.r,k=Math.min(1,t/1.4);
 n.ball.scale.setScalar(Math.max(.01,R*.55*Math.min(1,t*4)));n.fire.opacity=Math.max(0,1-t*1.4);
 const H=R*.62*(.25+.75*k);n.stem.scale.set(R*.09*(.5+k),H,R*.09*(.5+k));n.stem.position.y=H/2;
 n.cap.position.y=H;n.cap.scale.set(R*.3*(.4+.6*k),R*.2*(.4+.6*k),R*.3*(.4+.6*k));n.ring.position.y=H*.82;n.ring.scale.setScalar(R*.16*(.4+.6*k));
 const cool=Math.min(1,t/2.5);n.smoke.emissiveIntensity=1-cool;n.smoke.color.setRGB(1-.45*cool,.48+.07*cool,.1+.45*cool);n.smoke.opacity=t<3?1:Math.max(0,1-(t-3)/1.5);
 if(t>4.5){scene.remove(n.g);n.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});n.smoke.dispose();n.fire.dispose();nukes.splice(i,1)}}}
const laserGeo=new THREE.CylinderGeometry(.03,.03,1.3,6).rotateX(Math.PI/2),laserMat=new THREE.MeshBasicMaterial({color:'#ff4a3a'}),pLaser=new THREE.MeshBasicMaterial({color:'#ff6a50',side:THREE.DoubleSide}),pBrass=new THREE.MeshBasicMaterial({color:'#c9a227',side:THREE.DoubleSide}),pFire=new THREE.MeshBasicMaterial({color:'#ff7a1a',side:THREE.DoubleSide});
function flameSound(){if(!actx)return;const t=actx.currentTime,n=noise(),f=actx.createBiquadFilter(),g=actx.createGain();f.type='lowpass';f.frequency.value=rnd(700,1100);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.1);n.connect(f);f.connect(g);g.connect(actx.destination);n.start(t,rnd(0,.5));n.stop(t+.11)}
function laserPew(){beep(2300,420,.09,'square',.028);beep(1150,260,.1,'sawtooth',.018)}
function bang(){if(!actx)return;const t=actx.currentTime,n=noise(),f=actx.createBiquadFilter(),g=actx.createGain();f.type='bandpass';f.frequency.value=rnd(1400,2000);f.Q.value=.8;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.0001,t+.07);n.connect(f);f.connect(g);g.connect(actx.destination);n.start(t,rnd(0,.5));n.stop(t+.08);beep(150,55,.06,'square',.05)}
function casing(mz){const P=player;burst(mz.clone().set(mz.x-Math.cos(P.yaw)*.25,mz.y+.15,mz.z+Math.sin(P.yaw)*.25),1,pBrass,2.5,.5)}
const shotGeo=new THREE.SphereGeometry(1,10,8),shotGeo2=new THREE.SphereGeometry(1,16,12);
const rocketProto=(()=>{const g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5});const b=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.6,12),M('#f4f4f4'));b.rotation.x=Math.PI/2;g.add(b);const t=new THREE.Mesh(new THREE.ConeGeometry(.09,.22,12),M('#e5484d'));t.rotation.x=Math.PI/2;t.position.z=.41;g.add(t);for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(.02,.16,.14),M('#e5484d'));f.position.z=-.25;f.rotation.z=i*Math.PI/2;f.translateY(.1);g.add(f)}const fl=new THREE.Mesh(new THREE.ConeGeometry(.07,.3,10),new THREE.MeshBasicMaterial({color:'#ffd23f'}));fl.rotation.x=-Math.PI/2;fl.position.z=-.45;g.add(fl);return g})();
let smokes=[];const smokeM=new THREE.MeshLambertMaterial({color:'#d9d9d9',transparent:true,opacity:.7});
function puff(pos){const m=new THREE.Mesh(shotGeo,smokeM.clone());m.position.copy(pos);m.scale.setScalar(.12);scene.add(m);smokes.push({m,t:0})}
let splats=[];const splatGeo=new THREE.CircleGeometry(1,20);
function splat(p){const y=groundAt(p.x,p.z,.1,p.y+.5).h;const m=new THREE.Mesh(splatGeo,new THREE.MeshLambertMaterial({color:'#6b3f17',transparent:true,opacity:.9,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(p.x,y+.02,p.z);m.scale.set(rnd(1.1,1.6),rnd(.9,1.3),1);m.rotation.z=rnd(0,6);scene.add(m);splats.push({m,t:0});if(splats.length>20){const o=splats.shift();scene.remove(o.m);o.m.material.dispose()}}
function splotch(){if(!actx)return;const t=actx.currentTime,n=noise(),f=actx.createBiquadFilter(),g=actx.createGain();f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(120,t+.35);g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.0001,t+.4);n.connect(f);f.connect(g);g.connect(actx.destination);n.start(t);n.stop(t+.45);beep(180,50,.25,'sine',.3);setTimeout(()=>fart(.16),180)}
function updateSmoke(dt){for(let i=splats.length-1;i>=0;i--){const s=splats[i];s.t+=dt;if(s.t>5){s.m.material.opacity=.9*Math.max(0,1-(s.t-5)/1.5)}if(s.t>6.5){scene.remove(s.m);s.m.material.dispose();splats.splice(i,1)}}for(let i=smokes.length-1;i>=0;i--){const s=smokes[i];s.t+=dt;s.m.scale.setScalar(.12+s.t*.9);s.m.position.y+=dt*.6;s.m.material.opacity=.7*(1-s.t/.9);if(s.t>.9){scene.remove(s.m);s.m.material.dispose();smokes.splice(i,1)}}}
const gasGeo=new THREE.SphereGeometry(1,12,10);let gases=[],halves=[],slashes=[];
function spawnGas(pos){if(gases.length>14){const o=gases.shift();scene.remove(o.g);o.mat.dispose()}const mat=new THREE.MeshStandardMaterial({color:'#a3d93f',emissive:'#3d6b10',transparent:true,opacity:.5,depthWrite:false,roughness:1});const g=new THREE.Group();
 for(let i=0;i<6;i++){const m=new THREE.Mesh(gasGeo,mat);m.position.set(rnd(-1,1),rnd(.3,1.3),rnd(-1,1));m.scale.setScalar(rnd(.6,1.1));g.add(m)}const y=Math.max(0,pos.y-.7);g.position.set(pos.x,y,pos.z);g.scale.setScalar(.3);scene.add(g);gases.push({g,mat,t:0,x:pos.x,y,z:pos.z,owner:curShooter})}
function updateGas(dt){for(let i=gases.length-1;i>=0;i--){const c=gases[i];curShooter=c.owner||null;c.t+=dt;const k=Math.min(1,c.t/.35);c.g.scale.setScalar(.3+.9*k+c.t*.08);c.g.rotation.y+=dt*.6;c.mat.opacity=.5*Math.min(1,Math.max(0,(3.4-c.t)/.8));
 if(state==='play')for(const b of bots){if(b.dead||b.tank)continue;if(Math.hypot(b.pos.x-c.x,b.pos.z-c.z)<2.3&&b.pos.y<c.y+2.2&&b.pos.y+1.5>c.y){if(b.ch.snow){if(Math.random()<dt*2)sapShrug(b);continue}b.gas=.5;b.hp-=1.0*dt;if(b.hp<=0)killBot(b)}}
 if(c.t>3.4){scene.remove(c.g);c.mat.dispose();gases.splice(i,1)}}curShooter=null}
const pSaber=new THREE.MeshBasicMaterial({color:'#9dff5c',side:THREE.DoubleSide});
function swing(){const P=player;curShooter=P;vibShot(P,'sabre');P.swing=.3;for(const Q of players){if(Q===P||Q.ko>0)continue;const dx=Q.pos.x-P.pos.x,dz=Q.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d<3.1&&(d<.3||(dx*Math.sin(P.yaw)+dz*Math.cos(P.yaw))/d>.2))shrink(Q)}SFX.saber();const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw);
 const m=new THREE.Mesh(new THREE.RingGeometry(1.2,2.9,32,1,-1.2,2.4),new THREE.MeshBasicMaterial({color:'#9dff5c',transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));m.rotation.order='YXZ';m.rotation.set(-Math.PI/2+.25,P.yaw,-Math.PI/2);m.position.set(P.pos.x,P.pos.y+1,P.pos.z);scene.add(m);slashes.push({m,t:0});
 for(const b of bots){if(b.dead)continue;const dx=b.pos.x-P.pos.x,dz=b.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d>3.1||Math.abs(b.pos.y-P.pos.y)>1.8)continue;if(d>.3&&(dx*fx+dz*fz)/d<.2)continue;damageBot(b,3.4,true)}
 for(const t of tanks){if(!t.bot)continue;const dx=t.pos.x-P.pos.x,dz=t.pos.z-P.pos.z,d=Math.hypot(dx,dz);if(d<3.6&&(dx*fx+dz*fz)/Math.max(d,.01)>.1)tankBotHit(t)}
 for(const b of boxes){if(b.dead||!b.hp)continue;const dx=(b.min.x+b.max.x)/2-P.pos.x,dz=(b.min.z+b.max.z)/2-P.pos.z,d=Math.hypot(dx,dz);if(d<2.7&&(dx*fx+dz*fz)/Math.max(d,.01)>.2&&b.min.y<P.pos.y+1.8&&b.max.y>P.pos.y)damageBox(b,10)}
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];if(s.own!=='e')continue;if(Math.hypot(s.pos.x-P.pos.x,s.pos.z-P.pos.z)<2.9&&Math.abs(s.pos.y-P.pos.y-1)<1.6){burst(s.pos,8,pSaber,4,.8);scene.remove(s.m);s.m.material.dispose();shots.splice(i,1);score+=5}}curShooter=null}
function sliceFX(b){const f=figData(b.ch),H=b.F.H,W=f.W*H;for(const top of[1,0]){const geo=new THREE.PlaneGeometry(W,H/2),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*.5+(top?.5:0));geo.translate(0,H/4,0);
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:f.tex,alphaTest:.5,side:THREE.DoubleSide,transparent:true}));m.rotation.order='YXZ';m.rotation.y=b.yaw;m.position.set(b.pos.x,b.pos.y+(top?H/2:0),b.pos.z);m.castShadow=true;scene.add(m);
 halves.push({m,geo,v:new THREE.Vector3(rnd(-2,2),top?6:1.5,rnd(-2,2)),spin:top?rnd(-7,7):rnd(-2,2),t:0})}}
function updateCut(dt){for(let i=halves.length-1;i>=0;i--){const h=halves[i];h.t+=dt;h.v.y-=16*dt;h.m.position.addScaledVector(h.v,dt);if(h.m.position.y<0){h.m.position.y=0;h.v.set(0,0,0);h.spin=0}h.m.rotation.z+=h.spin*dt;
  if(h.t>1.1)h.m.material.opacity=Math.max(0,1-(h.t-1.1)/.5);if(h.t>1.6){burst(h.m.position.clone().setY(h.m.position.y+.4),18,null,5);scene.remove(h.m);h.geo.dispose();h.m.material.dispose();halves.splice(i,1)}}
 for(let i=slashes.length-1;i>=0;i--){const s=slashes[i];s.t+=dt;s.m.material.opacity=.55*(1-s.t/.22);if(s.t>.22){scene.remove(s.m);s.m.geometry.dispose();s.m.material.dispose();slashes.splice(i,1)}}}
function clearNoel(){for(const q of noelProps){q.W.group.remove(q.g);if(q.W.stat){const i=q.W.stat.findIndex(e=>e.o===q.g);if(i>=0)q.W.stat.splice(i,1)}if(q.box){q.box.noelG=null;if(!q.box.dead&&q.box.mesh)q.box.mesh.visible=true}}noelProps.length=0}
function clearFX(){clearNoel();for(const s of splats){scene.remove(s.m);s.m.material.dispose()}splats=[];for(const c of gases){scene.remove(c.g);c.mat.dispose()}gases=[];for(const h of halves){scene.remove(h.m)}halves=[];for(const s of slashes)scene.remove(s.m);slashes=[];for(const h of holes){scene.remove(h.g);if(h.snd)h.snd.stop()}holes=[]}
function fire(){
 const n0=shots.length,P=player,d=WD[P.cur],fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),rx=-Math.cos(P.yaw),rz=Math.sin(P.yaw);
 const mz=new THREE.Vector3(P.pos.x+(rx*P.F.W*.42+fx*.9)*P.size,P.pos.y+P.F.H*.5*P.size,P.pos.z+(rz*P.F.W*.42+fz*.9)*P.size);
 if(P.fps){const e=eyePos(P);mz.set(e.x+rx*.22+fx*.7,e.y-.22,e.z+rz*.22+fz*.7);P.flashT=.06}
 let dir=new THREE.Vector3(fx*Math.cos(P.fps?P.pitch:0),P.fps?Math.sin(P.pitch):0,fz*Math.cos(P.fps?P.pitch:0));const tgt=aimTarget();if(tgt)dir=tgt.clone().sub(mz).normalize();
 for(let i=0;i<d.count;i++){const v=dir.clone();v.x+=rnd(-1,1)*d.spread;v.y+=rnd(-1,1)*d.spread*.6+d.arc;v.z+=rnd(-1,1)*d.spread;v.normalize().multiplyScalar(d.speed*rnd(.92,1.05));
  if(d.laser){const m=new THREE.Mesh(laserGeo,laserMat);m.position.copy(mz);m.lookAt(mz.clone().add(v));scene.add(m);shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:d.dmg,grav:0,splash:0,life:1.4,r:.12,shared:true,kind:P.cur,laser:true,hits:new Set()});continue}
  if(d.flame){const m=new THREE.Mesh(shotGeo,new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.95,depthWrite:false}));m.scale.setScalar(.01);m.position.copy(mz);scene.add(m);shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:d.dmg,grav:d.grav,splash:0,life:d.life*rnd(.85,1.1),life0:d.life,r:d.size*(P.fps?.4:1),kind:P.cur,flame:true,age:0,hits:new Set()});continue}
  if(d.poop){const m=poopMesh(1.3);m.position.copy(mz);scene.add(m);shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:d.dmg,grav:d.grav,splash:d.splash,life:3,r:d.size,shared:true,kind:P.cur,poop:true,boomEnd:true,spin:rnd(5,9)});continue}
  if(d.noel){const m=noelMesh();m.position.copy(mz);scene.add(m);shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:d.dmg,grav:d.grav,splash:d.splash,life:2.6,r:d.size,shared:true,kind:P.cur,noel:true,boomEnd:true,spin:rnd(5,10)});continue}
  if(d.nuke){const m=nukeMesh();m.position.copy(mz);m.lookAt(mz.clone().add(v));scene.add(m);shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:d.dmg,grav:d.grav,splash:d.splash,life:4,r:d.size,shared:true,kind:P.cur,nuke:true,boomEnd:true});continue}
  if(d.grenade){const m=d.hole?holeBombMesh():grenadeMesh();m.position.copy(mz);scene.add(m);shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:d.dmg,grav:d.grav,splash:d.splash,life:2.4,r:.18,shared:true,kind:P.cur,grenade:true,hole:!!d.hole,spin:rnd(6,10)});continue}
  if(d.rocket){const m=rocketProto.clone();m.position.copy(mz);m.lookAt(mz.clone().add(v));scene.add(m);shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:d.dmg,grav:0,splash:d.splash,life:3,r:d.size,shared:true,kind:P.cur,rocket:true,boomEnd:true});continue}
  const mat=d.color==='multi'?pickOne(pMats):d.gas?new THREE.MeshStandardMaterial({color:'#a3d93f',emissive:'#4a7a12',transparent:true,opacity:.8,roughness:1}):new THREE.MeshBasicMaterial({color:d.color});const m=new THREE.Mesh(shotGeo,mat);m.scale.setScalar(d.size);m.position.copy(mz);scene.add(m);
  shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:d.dmg,grav:d.grav,splash:d.splash,life:2.2,r:d.size,shared:d.color==='multi',kind:P.cur,gas:!!d.gas,age:0,boomEnd:!!d.small})}
 for(let i=n0;i<shots.length;i++)shots[i].owner=P;vibShot(P,P.cur);P.recoil=.12;if(d.gas){fart(.24);P.recoil=.2}else if(d.poop){fart(.32);P.recoil=.3}else if(d.laser){laserPew();P.recoil=.05}else if(d.flame){flameSound();P.recoil=.03}else if(P.cur==='calf'){bang();P.recoil=.07;casing(mz)}else if(d.rocket){whoosh();P.recoil=.3}else if(d.grenade){beep(520,220,.16,'triangle',.06);P.recoil=.25}else if(d.noel){jingle();P.recoil=.1}else if(d.nuke){whoosh();beep(160,60,.5,'sawtooth',.07);P.recoil=.45}else if(P.cur==='eau')SFX.water();else if(P.cur==='tomates')SFX.boom();else SFX.shoot();
}
function aimTarget(){const P=player,fx=Math.sin(P.yaw),fz=Math.cos(P.yaw);let best=null,bs=1e9;
 for(const b of bots){if(b.dead)continue;const dx=wrapD(b.pos.x-P.pos.x),dz=wrapD(b.pos.z-P.pos.z),dist=Math.hypot(dx,dz);if(dist>(P.tank&&curWorld==='mer'?50:28)||dist<.5)continue;const cos=(dx*fx+dz*fz)/dist;if(cos<.965)continue;const sc=dist*(2-cos);if(sc<bs){bs=sc;best=b}}
 lastAimBot=best;return best?new THREE.Vector3(P.pos.x+wrapD(best.pos.x-P.pos.x),best.pos.y+best.F.H*.55,P.pos.z+wrapD(best.pos.z-P.pos.z)):null}
function botShoot(b,T){T=T||player;const D=DIFF[diff],o=new THREE.Vector3(b.pos.x+Math.sin(b.yaw)*.5,b.pos.y+b.F.H*.55,b.pos.z+Math.cos(b.yaw)*.5);
 const t=new THREE.Vector3(o.x+wrapD(T.pos.x-o.x)+rnd(-.6,.6),T.pos.y+1*Math.max(1,T.size*.8),o.z+wrapD(T.pos.z-o.z)+rnd(-.6,.6));const v=t.sub(o).normalize().multiplyScalar(D.shotSp);
 const gum=!!(b.ch&&b.ch.gum),snow=!!(b.ch&&b.ch.snow);const m=new THREE.Mesh(shotGeo,new THREE.MeshBasicMaterial({color:snow?'#ffffff':gum?'#ff5fb0':'#b04cff'}));m.scale.setScalar(snow?.34:gum?.27:.24);m.position.copy(o);scene.add(m);shots.push({m,pos:o,vel:v,own:'e',dmg:1,grav:0,splash:0,life:4,r:snow?.34:gum?.27:.24,gum,snow});if(gum)beep(500,900,.12,'sine',.05);if(snow)beep(1600,700,.14,'triangle',.04)}
/* Le Méchant Sap : ses boules de neige font glisser (comme sur le lac gelé) ; seuls le lance-flamme et le trou noir le battent */
let fireHit=false,sapMsgT=0;
function snowHit(P){P.slipT=5;burst(P.pos.clone().setY(P.pos.y+1),18,pFoam,4,.9);banner('De la neige partout… ça glisse !',true);beep(900,300,.3,'triangle',.07)}
function sapShrug(b){b.flash=.06;burst(b.pos.clone().setY(b.pos.y+1.2),4,pFoam,2.5,.5);const n=performance.now();if(n>sapMsgT){sapMsgT=n+7000;banner('Le Méchant Sap ne craint que le lance-flamme et le trou noir !',true);beep(1500,1900,.08,'sine',.05)}}
function stickGum(P){P.gumT=5;if(!P.gumMesh){const g=new THREE.Group(),M=new THREE.MeshStandardMaterial({color:'#ff6fb8',roughness:.3});for(const[x,y,z,r]of[[0,0,0,.2],[.15,.06,.05,.14],[-.14,.04,-.04,.13],[.02,.15,.02,.11]]){const s2=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),M);s2.position.set(x,y,z);g.add(s2)}const st=new THREE.Mesh(new THREE.CylinderGeometry(.02,.03,.45,6),M);st.position.set(.18,-.2,0);st.rotation.z=.4;g.add(st);g.position.set(0,P.F.H*.96,0);P.F.group.add(g);P.gumMesh=g}banner('Beurk ! Du chewing-gum dans les cheveux !',true);beep(300,180,.25,'triangle',.08)}

/* ---------------- chars d'assaut ---------------- */
const starT=ctex(64,64,(g,w,h)=>{g.fillStyle='#e8e4d2';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?12:28;g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}g.closePath();g.fill()});
function tankModel(tex){const g=new THREE.Group(),camo=MAT({map:texRep(tex||camoT,1,1),roughness:.8}),trackM=MAT({color:'#2a2a24',roughness:1}),darkM=MAT({color:'#3d4030',metalness:.3});
 const hull=new THREE.Mesh(new THREE.BoxGeometry(2.2,.72,3.5),camo);hull.position.y=.96;g.add(hull);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,.8),camo);nose.position.set(0,.84,1.95);nose.rotation.x=.55;g.add(nose);
 const wheels=[];for(const sx of[-1,1]){const tr=new THREE.Mesh(new THREE.BoxGeometry(.5,.72,3.9),trackM);tr.position.set(sx*1.22,.38,0);g.add(tr);
  for(let i=0;i<5;i++){const w=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.54,12),darkM);w.rotation.z=Math.PI/2;w.position.set(sx*1.22,.36,-1.5+i*.75);g.add(w);wheels.push(w);const hub=new THREE.Mesh(new THREE.BoxGeometry(.56,.08,.42),MAT({color:'#55593f'}));w.add(hub)}
  const fender=new THREE.Mesh(new THREE.BoxGeometry(.62,.06,4),MAT({color:'#4b5236'}));fender.position.set(sx*1.22,.77,0);g.add(fender);
  const st=new THREE.Mesh(new THREE.PlaneGeometry(.55,.55),MAT({map:starT,alphaTest:.5}));st.position.set(sx*1.105,.98,-.6);st.rotation.y=sx*Math.PI/2;g.add(st)}
 const turret=new THREE.Group();turret.position.set(0,1.32,-.2);g.add(turret);
 const tb=new THREE.Mesh(new THREE.CylinderGeometry(.85,1,.6,8),camo);tb.position.y=.3;turret.add(tb);
 const hatch=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.1,14),MAT({color:'#3a3f2c'}));hatch.position.set(.55,.66,-.35);hatch.rotation.z=-1.2;turret.add(hatch);
 const ant=new THREE.Mesh(new THREE.CylinderGeometry(.015,.02,1.6,5),MAT({color:'#222'}));ant.position.set(-.55,1.4,-.55);turret.add(ant);
 const cannonG=new THREE.Group();cannonG.position.set(0,.32,.8);turret.add(cannonG);
 const cannon=new THREE.Mesh(new THREE.CylinderGeometry(.11,.14,2.3,12),MAT({color:'#3f4530',metalness:.3}));cannon.rotation.x=Math.PI/2;cannon.position.z=1.15;cannonG.add(cannon);
 const brake=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.32,12),MAT({color:'#2f3424'}));brake.rotation.x=Math.PI/2;brake.position.z=2.3;cannonG.add(brake);
 for(const sx of[-1,1]){const st=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),MAT({map:starT,alphaTest:.5}));st.position.set(sx*.93,.3,0);st.rotation.y=sx*Math.PI/2;turret.add(st)}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return{g,turret,cannonG,wheels,mats:[camo,trackM,darkM],orig:[camo.color.clone(),trackM.color.clone(),darkM.color.clone()]}}
function tankBox(t){const c=Math.abs(Math.cos(t.yaw)),s=Math.abs(Math.sin(t.yaw)),hw=t.hw*c+t.hl*s,hd=t.hw*s+t.hl*c;Object.assign(t.box.min,{x:t.pos.x-hw,y:t.pos.y,z:t.pos.z-hd});Object.assign(t.box.max,{x:t.pos.x+hw,y:t.pos.y+(t.bh||(AIR(t.kind)?2.6:t.kind==='snow'||t.kind==='quad'?.95:1.35)),z:t.pos.z+hd})}
function addTank(x,z,yaw,tex){const m=tankModel(tex);m.kind='tank';m.hw=1.4;m.hl=1.95;return addVehicle(m,x,z,yaw,12)}
function addJeep(x,z,yaw){const m=jeepModel();m.kind='jeep';m.hw=1.15;m.hl=2.05;return addVehicle(m,x,z,yaw,8)}
function addVehicle(m,x,z,yaw,hp){scene.add(m.g);const t=Object.assign(m,{home:[x,z,yaw],pos:new THREE.Vector3(x,0,z),yaw,speed:0,tyaw:0,hp,maxHp:hp,reload:0,recoil:0,wreckT:0,pitch:0,driver:null,box:{min:{},max:{},type:'tank',mesh:null,hp:0,dead:false,flash:0},bot:null,res:null,botHits:0});t.box.tank=t;boxes.push(t.box);placeTank(t);tankBox(t);tanks.push(t);return t}
function vehGround(t,dt,me){t.vy=(t.vy||0)-25*dt;t.pos.y+=t.vy*dt;const gh=groundAt(t.pos.x,t.pos.z,.8,t.pos.y+.34).h;
 if(t.pos.y<=gh){if(t.vy<-9&&me){clank();shake=Math.max(shake,.25)}t.pos.y=gh;t.vy=0;const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw),y=t.pos.y+.9,a=groundAt(t.pos.x+fx*1.4,t.pos.z+fz*1.4,.3,y).h,b=groundAt(t.pos.x-fx*1.4,t.pos.z-fz*1.4,.3,y).h;t.slope=-Math.atan2(a-b,2.8)}
 else t.slope=(t.slope||0)*.97}
function placeTank(t){t.g.position.copy(t.pos);t.g.rotation.set(t.pitch,t.yaw,t.roll||0,'YXZ');t.turret.rotation.y=t.tyaw;t.cannonG.position.z=.8-t.recoil}
let eng=null;
function engineStart(kind){if(!actx||eng)return;const o=actx.createOscillator(),o2=actx.createOscillator(),f=actx.createBiquadFilter(),g=actx.createGain();o.type='sawtooth';o.frequency.value=38;o2.type='square';o2.frequency.value=19;f.type='lowpass';f.frequency.value=260;g.gain.value=.05;o.connect(f);o2.connect(f);f.connect(g);g.connect(actx.destination);o.start();o2.start();eng={o,o2,g,b:kind==='jet'?62:kind==='cruiser'?24:kind==='sub'?20:kind==='lanceur'?40:kind==='jeep'?70:kind==='snow'?95:kind==='quad'?85:kind==='heli'?22:kind==='bomber'?30:38}}
function engineSet(sp){if(!eng)return;const a=Math.abs(sp);eng.o.frequency.value=eng.b+a*6;eng.o2.frequency.value=eng.b/2+a*3;eng.g.gain.value=.05+a*.012}
function engineStop(){if(!eng)return;try{eng.o.stop();eng.o2.stop()}catch(e){}eng=null}
function clank(){beep(300,120,.12,'square',.06);setTimeout(()=>beep(200,90,.1,'square',.05),90)}
function honk(){beep(415,405,.16,'square',.07);setTimeout(()=>beep(415,405,.26,'square',.07),210)}
function cannonSFX(){if(!actx)return;const t=actx.currentTime,n=noise(),f=actx.createBiquadFilter(),g=actx.createGain();f.type='lowpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(100,t+.5);g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.0001,t+.6);n.connect(f);f.connect(g);g.connect(actx.destination);n.start(t);n.stop(t+.65);beep(110,35,.35,'sine',.4)}
function enterTank(t){const P=player;if(t.hp<=0)return;P.tank=t;P.swim=false;t.driver=P;t.box.dead=true;t.vx=t.vz=0;P.yaw=t.yaw;P.turnT=0;P.reloadT=0;P.gun.visible=false;P.F.group.scale.setScalar(.6);clank();engineStart(t.kind);banner(VEH[t.kind]+' !',true)}
function exitTank(eject,Q){const P=Q||player,t=P.tank;if(!t)return;t.driver=null;P.tank=null;t.speed=0;tankBox(t);t.box.dead=false;engineStop();
 const lx=-Math.cos(t.yaw),lz=Math.sin(t.yaw);P.pos.set(t.pos.x-lx*2.8,t.pos.y,t.pos.z-lz*2.8);if(AIR(t.kind)&&t.pos.y>2){P.para=true;if(!P.chute)P.chute=makeChute(P.F);P.chute.visible=true}collideCircle(P.pos,.45,1.7);P.vy=eject?9:0;P.onGround=!eject&&!P.para;P.F.group.scale.setScalar(1);P.gun.visible=true;clank()}
function hurtTank(t){const Q=players.find(Q=>Q.tank===t);if(Q)vib(Q,DIFF[diff].inv?.25:.75,DIFF[diff].inv?.35:.6,DIFF[diff].inv?120:260);if(DIFF[diff].inv){burst(new THREE.Vector3(t.pos.x,1.4,t.pos.z),6,pBrass,3,.6);beep(900,1500,.06,'sine',.04);return}t.hp--;shake=Math.max(shake,.2);SFX.hit();burst(new THREE.Vector3(t.pos.x,1.4,t.pos.z),8,pBrass,3,.7);if(t.hp<=0)destroyTank(t)}
function destroyTank(t){const c=new THREE.Vector3(t.pos.x,t.pos.y+1,t.pos.z);if(t.bot)ejectBot(t);if(t.driver)exitTank(true,t.driver);bigBoom();explode(c,4.5,6,{n:80,shake:1});t.hp=0;t.wreckT=20;for(const m of t.mats)m.color.setRGB(.22,.22,.2);banner(t.kind==='snow'?'Motoneige détruite !':t.kind==='tank'?'Char détruit !':VEH[t.kind]+' détruit !',true)}
function repairTank(t){t.hp=t.maxHp;t.wreckT=0;t.mats.forEach((m,i)=>m.color.copy(t.orig[i]));if(t.kind==='cruiser'||t.kind==='sub'){t.pos.y=0;t.tAlt=0;tankBox(t);placeTank(t)}}
function resetTanks(){engineStop();for(const t of tanks){t.driver=null;t.bot=null;t.res=null;t.botHits=0;const[x,z,y]=t.home;t.pos.set(x,t.home[3]||0,z);t.yaw=y;t.speed=0;t.tyaw=0;t.recoil=0;t.pitch=0;t.roll=0;t.vx=t.vz=t.vy=0;t.tAlt=0;repairTank(t);t.box.dead=false;tankBox(t);placeTank(t)}}
let flats=[];
function squishBot(b){if(b.ch.snow){sapShrug(b);const t=nearestPlayer(b.pos),dx=b.pos.x-t.pos.x,dz=b.pos.z-t.pos.z,dd=Math.hypot(dx,dz)||1;b.pos.x+=dx/dd*2.5;b.pos.z+=dz/dd*2.5;return}grow(player,.12);const f=figData(b.ch),H=b.F.H,W=f.W*H,geo=new THREE.PlaneGeometry(W,H);const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:f.tex,alphaTest:.5,transparent:true,side:THREE.DoubleSide}));m.rotation.set(-Math.PI/2,0,rnd(0,6.28));m.position.set(b.pos.x,b.pos.y+.04,b.pos.z);scene.add(m);flats.push({m,geo,t:0});beep(1200,250,.18,'square',.07);killBot(b)}
function updateTanks(dt){for(const t of tanks){if(t.radar)t.radar.rotation.y+=dt*1.4;if(t.flame)t.flame.visible=!!(t.driver||t.bot)&&t.speed>3;if(t.wreckT>0&&(t.kind==='cruiser'||t.kind==='sub')){t.pos.y+=(-1.4-t.pos.y)*Math.min(1,dt*.5);placeTank(t)}if(t.rotor){t.rotorV+=(((t.driver||t.bot||t.pos.y>.05)?30:0)-t.rotorV)*Math.min(1,dt*1.2);t.rotor.rotation.y+=t.rotorV*dt;t.tailRotor.rotation.x+=t.rotorV*1.6*dt;if(!t.driver&&!t.bot&&t.pos.y>0){t.pos.y=Math.max(groundAt(t.pos.x,t.pos.z,1.2,t.pos.y+.5).h,t.pos.y-4*dt);t.tAlt=0;t.pitch*=.95;t.roll*=.95;tankBox(t);placeTank(t)}}if(t.wreckT>0){t.wreckT-=dt;if(Math.random()<dt*6)puff(new THREE.Vector3(t.pos.x+rnd(-.5,.5),1.6,t.pos.z+rnd(-.5,.5)));if(t.wreckT<=0)repairTank(t)}if(!t.driver&&t.recoil>0){t.recoil=Math.max(0,t.recoil-dt);placeTank(t)}}
 for(let i=flats.length-1;i>=0;i--){const f=flats[i];f.t+=dt;if(f.t>3)f.m.material.opacity=Math.max(0,1-(f.t-3)/1.5);if(f.t>4.5){scene.remove(f.m);f.geo.dispose();f.m.material.dispose();flats.splice(i,1)}}}
function driveTank(t,dt,D){if(AIR(t.kind)){driveHeli(t,dt,D);return}if(NAV(t.kind)){driveNav(t,dt,D);return}const P=player,f=input.fwd;
 const S=t.kind==='snow',Qd=t.kind==='quad',J=t.kind==='jeep'||S||Qd;t.yaw-=input.turn*(S?2.7:Qd?2.8:J?2.3:1.7)*dt+input.look;const target=f*(S?(f>0?18:6):Qd?(f>0?17:6):J?(f>0?14:6):(f>0?7.5:4.5));const acc=(target-t.speed);t.speed+=acc*Math.min(1,dt*(J?2:2.5));t.pitch+=((-acc*.012+(t.slope||0))-t.pitch)*Math.min(1,dt*5);
 const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw);{const k=(S||onIce(t.pos))?Math.min(1,dt*(onIce(t.pos)?1.1:4)):1;t.vx=(t.vx||0)+(fx*t.speed-(t.vx||0))*k;t.vz=(t.vz||0)+(fz*t.speed-(t.vz||0))*k;t.pos.x+=t.vx*dt;t.pos.z+=t.vz*dt}
 for(const b of boxes){if(b.dead||!(b.type==='crate'||b.type==='barrel'))continue;const cx=clamp(t.pos.x,b.min.x,b.max.x),cz=clamp(t.pos.z,b.min.z,b.max.z);if(Math.hypot(t.pos.x-cx,t.pos.z-cz)<2&&Math.abs(t.speed)>.5)damageBox(b,10)}
 collideCircle(t.pos,S?1.3:1.75,1.4,.7);if(S){if(t.pos.y<.15&&kickerAt(t)&&t.speed>5){t.vy=6+t.speed*.35;beep(300,750,.25,'sine',.06)}t.vy=(t.vy||0)-25*dt;t.pos.y+=t.vy*dt;const gh=groundAt(t.pos.x,t.pos.z,.8,t.pos.y+.3).h;if(t.pos.y<=gh){if(t.vy<-8){clank();shake=Math.max(shake,.2)}t.pos.y=gh;t.vy=0}else t.pitch=clamp(-t.vy*.04,-.4,.4);if(Math.abs(t.speed)>6&&t.pos.y<.1&&Math.random()<.5)burst(new THREE.Vector3(t.pos.x-fx*1.6,.2,t.pos.z-fz*1.6),1,pSnow,2.5,.8)}else vehGround(t,dt,true);
 for(const b of bots){if(b.dead||b.tank)continue;const dx=b.pos.x-t.pos.x,dz=b.pos.z-t.pos.z,lz=dx*fx+dz*fz,lx=dx*fz-dz*fx;if(Math.abs(lx)<t.hw+.1&&Math.abs(lz)<t.hl+.25&&Math.abs(b.pos.y-t.pos.y)<1.3){if(Math.abs(t.speed)>1.2)squishBot(b);else{const s=lx<0?-1:1,push=t.hw+.15-Math.abs(lx);b.pos.x+=fz*s*push;b.pos.z-=fx*s*push}}}
 for(const w of t.wheels)w.rotation.x+=t.speed*dt/.3;
 const tg=aimTarget();let want=0;if(tg){want=Math.atan2(tg.x-t.pos.x,tg.z-t.pos.z)-t.yaw;want=Math.atan2(Math.sin(want),Math.cos(want))}t.tyaw+=(want-t.tyaw)*Math.min(1,dt*5);
 t.reload-=dt;t.recoil=Math.max(0,t.recoil-dt*1.2);if(input.held.fire&&t.reload<=0){if(J){t.reload=S?.18:.09;jeepFire(t,tg);vib(player,.15,.35,50)}else{t.reload=D.inv?.5:1.1;tankFire(t,tg);vib(player,.9,.6,260)}}
 if(input.pressed.jump)honk();
 placeTank(t);engineSet(t.speed);P.pos.copy(t.pos);P.yaw=t.yaw;P.vy=0;P.onGround=true}
function tankFire(t,tg){const wy=t.yaw+t.tyaw,fx=Math.sin(wy),fz=Math.cos(wy),bx=t.pos.x+Math.sin(t.yaw)*-.2,bz=t.pos.z+Math.cos(t.yaw)*-.2;
 const mz=new THREE.Vector3(bx+fx*3.3,t.pos.y+1.64,bz+fz*3.3);let dir=new THREE.Vector3(fx,0,fz);if(tg)dir=tg.clone().sub(mz).normalize();const v=dir.multiplyScalar(32);
 const m=rocketProto.clone();m.scale.setScalar(1.15);m.position.copy(mz);m.lookAt(mz.clone().add(v));scene.add(m);
 shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:7,grav:0,splash:4.2,life:3,r:.25,shared:true,kind:'tank',rocket:true,boomEnd:true,owner:player});
 t.recoil=.4;cannonSFX();shake=Math.max(shake,.3);burst(mz,12,pBrass,4,.9);for(let i=0;i<4;i++)puff(mz.clone().add(new THREE.Vector3(rnd(-.3,.3),rnd(0,.3),rnd(-.3,.3))))}
function boardTank(b,t){b.goTank=null;b.tank=t;t.bot=b;t.res=null;t.botHits=0;t.speed=0;t.reload=2.5;t.box.dead=false;b.F.group.scale.setScalar(.6);if(AIR(t.kind))t.tAlt=t.kind==='bomber'?15:t.kind==='jet'?14:9;b.fg.material.color.set('#ffd23f');clank();t.modeT=0;t.burst=0;t.stuckT=0;t.rev=0;t.last=t.pos.clone();banner(t.kind==='jet'?'Un méchant décolle en avion de chasse !':t.kind==='cruiser'?'Un méchant prend un croiseur !':t.kind==='sub'?'Un méchant plonge en sous-marin !':t.kind==='tank'?'Un méchant monte dans un char !':t.kind==='heli'?'Un méchant décolle en hélicoptère !':t.kind==='bomber'?'Un méchant décolle en bombardier ! Attention aux bombes !':t.kind==='quad'?'Un méchant vole un quad ! Poursuite !':t.kind==='snow'?'Un méchant vole une motoneige ! Poursuite !':'Un méchant vole un 4x4 ! Poursuite !',true)}
function botDriveTank(b,dt,D){const t=b.tank,P=nearestPlayer(t.pos),dx=wrapD(P.pos.x-t.pos.x),dz=wrapD(P.pos.z-t.pos.z),dist=Math.hypot(dx,dz);
 let dy=Math.atan2(dx,dz)-t.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));t.yaw+=clamp(dy,-1,1)*1.3*dt;
 const target=Math.abs(dy)<.9?(dist>13?4.2:dist<7?-2.5:0):0;t.speed+=(target-t.speed)*Math.min(1,dt*2);
 t.pos.x+=Math.sin(t.yaw)*t.speed*dt;t.pos.z+=Math.cos(t.yaw)*t.speed*dt;t.box.dead=true;collideCircle(t.pos,1.75,1.4,.7);vehGround(t,dt);t.box.dead=false;tankBox(t);
 for(const w of t.wheels)w.rotation.x+=t.speed*dt/.3;
 let tw=Math.atan2(dx,dz)-t.yaw;tw=Math.atan2(Math.sin(tw),Math.cos(tw));t.tyaw+=(tw-t.tyaw)*Math.min(1,dt*3);
 t.recoil=Math.max(0,t.recoil-dt*1.2);t.reload-=dt;if(t.reload<=0&&dist<26&&P.ko<=0){t.reload=rnd(3,4.5)*D.rate;enemyTankFire(t,P)}
 placeTank(t);b.pos.copy(t.pos);const a=t.yaw+t.tyaw;b.yaw=a;b.F.group.position.set(t.pos.x+Math.sin(t.yaw)*-.2-Math.sin(a)*.3,t.pos.y+1.62,t.pos.z+Math.cos(t.yaw)*-.2-Math.cos(a)*.3);b.F.group.rotation.y=a;b.F.group.scale.setScalar(.6);
 b.flash-=dt;flashFig(b.F,b.flash>0?.9:0);b.bar.position.set(t.pos.x,t.pos.y+3.2,t.pos.z);const k=Math.max(.001,1-t.botHits/3);b.fg.scale.x=k;b.fg.center.x=.5/k}
function vehPush(t){for(const Q of players){if(Q.ko>0)continue;if(Q.tank&&Q.tank!==t){const o=Q.tank,dx=o.pos.x-t.pos.x,dz=o.pos.z-t.pos.z,d=Math.hypot(dx,dz);if(d<3.5&&d>.01){const k=(3.5-d)/2;t.pos.x-=dx/d*k;t.pos.z-=dz/d*k;o.pos.x+=dx/d*k;o.pos.z+=dz/d*k;if(Math.abs(t.speed)>4)clank();t.speed*=.6;o.speed*=.6}}}}
function botDriveJeep(b,dt,D){const t=b.tank,P=nearestPlayer(t.pos),dx=wrapD(P.pos.x-t.pos.x),dz=wrapD(P.pos.z-t.pos.z),dist=Math.max(.01,Math.hypot(dx,dz));
 t.modeT-=dt;t.fleeHit=Math.max(0,(t.fleeHit||0)-dt);if(t.modeT<=0){t.flee=Math.random()<(P.tank?.5:.25);t.side=Math.random()<.5?-1:1;t.modeT=rnd(5,9)}
 const flee=t.flee||t.fleeHit>0,E=ARENA-7;let tx,tz;
 if(flee){tx=t.pos.x-dx/dist*22;tz=t.pos.z-dz/dist*22;if(!WRAP&&(Math.abs(tx)>E||Math.abs(tz)>E)){tx=t.pos.x-dz/dist*22*t.side;tz=t.pos.z+dx/dist*22*t.side}}
 else{const r=dist>14?0:6;tx=t.pos.x+dx-dz/dist*r*t.side;tz=t.pos.z+dz+dx/dist*r*t.side}
 if(!WRAP){tx=clamp(tx,-E,E);tz=clamp(tz,-E,E)}
 let dy=Math.atan2(tx-t.pos.x,tz-t.pos.z)-t.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
 if(t.rev>0){t.rev-=dt;t.speed+=(-5-t.speed)*Math.min(1,dt*3);t.yaw-=Math.sign(dy||1)*1.8*dt}
 else{t.yaw+=clamp(dy,-1,1)*2.4*dt;const want=Math.abs(dy)>2?5:flee?13:(dist>8?12:7);t.speed+=(want-t.speed)*Math.min(1,dt*1.8)}
 t.pos.x+=Math.sin(t.yaw)*t.speed*dt;t.pos.z+=Math.cos(t.yaw)*t.speed*dt;
 for(const bx of boxes){if(bx.dead||!(bx.type==='crate'||bx.type==='barrel'))continue;const cx=clamp(t.pos.x,bx.min.x,bx.max.x),cz=clamp(t.pos.z,bx.min.z,bx.max.z);if(Math.hypot(t.pos.x-cx,t.pos.z-cz)<1.9&&Math.abs(t.speed)>2)damageBox(bx,10)}
 t.box.dead=true;collideCircle(t.pos,1.6,1.3,.7);vehGround(t,dt);t.box.dead=false;vehPush(t);tankBox(t);
 t.stuckT+=dt;if(t.stuckT>1.3){if(t.last.distanceTo(t.pos)<1.2&&t.rev<=0)t.rev=1;t.last.copy(t.pos);t.stuckT=0}
 const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw);
 for(const Q of players){if(Q.ko>0||Q.tank)continue;const qx=Q.pos.x-t.pos.x,qz=Q.pos.z-t.pos.z,lz=qx*fx+qz*fz,lx=qx*fz-qz*fx;if(Math.abs(lx)<t.hw+.3&&Math.abs(lz)<t.hl+.3&&Math.abs(Q.pos.y-t.pos.y)<1.4){const sd=lx<0?-1:1;Q.pos.x+=fz*sd*2.2;Q.pos.z-=fx*sd*2.2;collideCircle(Q.pos,.45,1.7);if(Math.abs(t.speed)>3){Q.vy=6;Q.onGround=false;hurtPlayer(Q)}}}
 for(const w of t.wheels)w.rotation.x+=t.speed*dt/.5;t.pitch+=((-(t.speed>0?.01:0))-t.pitch)*Math.min(1,dt*4);
 let tw=Math.atan2(dx,dz)-t.yaw;tw=Math.atan2(Math.sin(tw),Math.cos(tw));t.tyaw+=(clamp(tw,-2.2,2.2)-t.tyaw)*Math.min(1,dt*4);
 t.reload-=dt;if(!flee&&dist<24&&P.ko<=0){if(t.burst>0){if(t.reload<=0){t.reload=.16*D.rate;t.burst--;enemyJeepShot(t,P)}}else if(t.reload<=-1.6*D.rate){t.burst=6}}
 if(dist<16&&Math.random()<dt*.15)honk();
 placeTank(t);b.pos.copy(t.pos);b.yaw=t.yaw;seatFig(t,b.F);b.F.group.scale.setScalar(.6);
 b.flash-=dt;flashFig(b.F,b.flash>0?.9:0);b.bar.position.set(t.pos.x,t.pos.y+3.1,t.pos.z);const k=Math.max(.001,1-t.botHits/3);b.fg.scale.x=k;b.fg.center.x=.5/k}
function enemyJeepShot(t,P){t.cannonG.getWorldPosition(v3);const o=v3.clone(),aim=new THREE.Vector3(P.pos.x+rnd(-.8,.8),P.pos.y+1,P.pos.z+rnd(-.8,.8)),v=aim.sub(o).normalize().multiplyScalar(26);
 const m=new THREE.Mesh(shotGeo,new THREE.MeshBasicMaterial({color:'#ff7a1a'}));m.scale.setScalar(.13);m.position.copy(o);scene.add(m);shots.push({m,pos:o,vel:v,own:'e',dmg:1,grav:0,splash:0,life:2,r:.13});bang();t.recoil=.06}
function enemyTankFire(t,P){const wy=t.yaw+t.tyaw,fx=Math.sin(wy),fz=Math.cos(wy),bx=t.pos.x+Math.sin(t.yaw)*-.2,bz=t.pos.z+Math.cos(t.yaw)*-.2;
 const mz=new THREE.Vector3(bx+fx*3.3,t.pos.y+1.64,bz+fz*3.3);const v=new THREE.Vector3(P.pos.x,P.pos.y+.8,P.pos.z).sub(mz).normalize().multiplyScalar(20);
 const m=rocketProto.clone();m.scale.setScalar(1.15);m.position.copy(mz);m.lookAt(mz.clone().add(v));scene.add(m);
 shots.push({m,pos:mz.clone(),vel:v,own:'e',dmg:1,grav:0,splash:3.2,life:3,r:.28,shared:true,kind:'etank',rocket:true,boomEnd:true});
 t.recoil=.4;cannonSFX();burst(mz,12,pBrass,4,.9);for(let i=0;i<3;i++)puff(mz.clone())}
function enemyBoom(c,r){bigBoom();boomFX(c,r,60);shake=Math.max(shake,.6);for(const Q of players){if(Q.ko>0)continue;if(Q.pos.distanceTo(c)<r+.5){if(Q.tank)hurtTank(Q.tank);else hurtPlayer(Q)}}}
function tankBotHit(t){const b=t.bot;if(!b)return;t.botHits++;if(t.kind==='jeep')t.fleeHit=3.5;b.flash=.15;clank();burst(new THREE.Vector3(t.pos.x,1.6,t.pos.z),10,pBrass,4,.8);if(t.botHits>=3)ejectBot(t)}
function ejectBot(t){const b=t.bot;if(t.kind!=='tank'){score+=150;setTimeout(()=>{if(state==='play')banner('Rattrapé ! +150',true)},700)}t.bot=null;t.botHits=0;t.speed=0;b.tank=null;b.tanker=false;const lx=-Math.cos(t.yaw),lz=Math.sin(t.yaw);b.pos.set(t.pos.x-lx*2.8,t.pos.y,t.pos.z-lz*2.8);collideCircle(b.pos,.45,1.7);b.vy=AIR(t.kind)?1:8;if(AIR(t.kind)&&t.pos.y>2){b.para=true;if(!b.chute)b.chute=makeChute(b.F);b.chute.visible=true}b.F.group.scale.setScalar(1);b.F.pivot.rotation.set(0,0,0);b.fg.material.color.set('#ff4d6d');b.shootT=2.5;tankBox(t);t.box.dead=false;banner(AIR(t.kind)?'Il saute en parachute !':NAV(t.kind)?'Il tombe à l\'eau !':t.kind==='tank'?'Il sort du char !':'Il tombe de son engin !',true);beep(700,300,.25,'square',.06)}
function tankHUD(){const t=player.tank;HUD().wname.textContent=VEH[t.kind];HUD().wammo.innerHTML=`${Math.max(0,Math.round(t.hp/t.maxHp*100))}<span> % ${t.kind==='tank'?'blindage':t.kind==='cruiser'||t.kind==='sub'?'coque':'carrosserie'}${DIFF[diff].inv?' (invincible)':''}</span>`;HUD().rbar.style.width=t.reload>0?(100*(1-t.reload/1.1))+'%':'100%';if(HUD().wimg.dataset.k!=='tank'){HUD().wimg.dataset.k='tank';HUD().wimg.setAttribute('src','')}}
function jeepModel(){const g=new THREE.Group(),body=MAT({map:texRep(dcamoT,1,1),roughness:.7}),dark=MAT({color:'#26261f',roughness:1}),metal=MAT({color:'#4a4a40',metalness:.5,roughness:.4});
 const ch=new THREE.Mesh(new THREE.BoxGeometry(2,.55,3.7),body);ch.position.y=.88;g.add(ch);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.92,.32,1.35),body);hood.position.set(0,1.3,1.1);g.add(hood);
 const gr=new THREE.Mesh(new THREE.BoxGeometry(1.6,.5,.06),dark);gr.position.set(0,1.0,1.86);g.add(gr);
 for(const sx of[-1,1]){const l=new THREE.Mesh(new THREE.CircleGeometry(.13,14),new THREE.MeshStandardMaterial({color:'#fff3c4',emissive:'#ffe08a',emissiveIntensity:.6}));l.position.set(sx*.62,1.12,1.9);g.add(l)}
 for(const[x,y,w,h]of[[-.93,1.8,.07,.75],[.93,1.8,.07,.75],[0,2.15,1.93,.07]]){const f=new THREE.Mesh(new THREE.BoxGeometry(w,h,.07),metal);f.position.set(x,y,.42);g.add(f)}
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.62),new THREE.MeshStandardMaterial({color:'#9fc5d6',transparent:true,opacity:.35,side:THREE.DoubleSide}));glass.position.set(0,1.8,.42);g.add(glass);
 for(const sx of[-1,1]){const st=new THREE.Mesh(new THREE.BoxGeometry(.7,.5,.6),dark);st.position.set(sx*.45,1.32,-.25);g.add(st)}
 const bar=new THREE.Mesh(new THREE.TorusGeometry(.92,.06,8,24,Math.PI),metal);bar.position.set(0,1.15,-1.2);g.add(bar);
 const spare=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.3,16),dark);spare.rotation.x=Math.PI/2;spare.position.set(0,1.25,-1.98);g.add(spare);
 const wheels=[];for(const[x,z]of[[-1.05,1.25],[1.05,1.25],[-1.05,-1.25],[1.05,-1.25]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.42,16),dark);w.rotation.z=Math.PI/2;w.position.set(x,.5,z);g.add(w);wheels.push(w);const hub=new THREE.Mesh(new THREE.BoxGeometry(.44,.1,.5),MAT({color:'#8a8a7a'}));w.add(hub);const fe=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,1.2),body);fe.position.set(x,1.08,z);g.add(fe)}
 const turret=new THREE.Group();turret.position.set(0,2.05,-1.2);g.add(turret);const mount=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,.3,8),metal);turret.add(mount);
 const cannonG=new THREE.Group();cannonG.position.set(0,.18,.8);turret.add(cannonG);const gb=new THREE.Mesh(new THREE.BoxGeometry(.18,.2,.55),dark);gb.position.z=-.75;cannonG.add(gb);const brl=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.8,8),metal);brl.rotation.x=Math.PI/2;brl.position.z=-.1;cannonG.add(brl);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return{g,turret,cannonG,wheels,mats:[body,dark,metal],orig:[body.color.clone(),dark.color.clone(),metal.color.clone()]}}
function jeepFire(t,tg){const P=player;t.cannonG.getWorldPosition(v3);const wy=t.yaw+t.tyaw,fx=Math.sin(wy),fz=Math.cos(wy);const mz=v3.clone().add(new THREE.Vector3(fx*.5,0,fz*.5));let dir=new THREE.Vector3(fx,0,fz);if(tg)dir=tg.clone().sub(mz).normalize();const v=dir.multiplyScalar(52);v.x+=rnd(-.8,.8);v.y+=rnd(-.3,.3);v.z+=rnd(-.8,.8);
 const m=new THREE.Mesh(shotGeo,new THREE.MeshBasicMaterial({color:t.kind==='snow'?'#ffffff':'#ffd23f'}));m.scale.setScalar(t.kind==='snow'?.15:.08);m.position.copy(mz);scene.add(m);shots.push({m,pos:mz.clone(),vel:v,own:'p',dmg:t.kind==='snow'?.8:.55,grav:0,splash:0,life:1.4,r:.08,kind:'calf',owner:P});if(t.kind==='snow')beep(420,180,.12,'triangle',.06);else{bang();casing(mz)}t.recoil=.06}
function seatFig(t,F){if(t.kind==='jet'||NAV(t.kind)){const c=Math.cos(t.yaw),s=Math.sin(t.yaw),K=t.kind,lz=K==='jet'?1.9:K==='cruiser'?.1:K==='sub'?1:-.6,lx=K==='lanceur'?-1.2:0,y=K==='jet'?1.45:K==='cruiser'?4.02:K==='sub'?2.75:.9;F.group.position.set(t.pos.x+lx*c+lz*s,t.pos.y+y,t.pos.z-lx*s+lz*c);F.group.rotation.y=t.yaw;return}if(t.kind==='snow'||t.kind==='quad'||AIR(t.kind)){const c=Math.cos(t.yaw),s=Math.sin(t.yaw),lz=t.kind==='heli'?.95:t.kind==='bomber'?2.2:t.kind==='quad'?-.3:-.35;F.group.position.set(t.pos.x+lz*s,t.pos.y+(t.kind==='heli'?.95:t.kind==='bomber'?1.75:t.kind==='quad'?.95:.9),t.pos.z+lz*c);F.group.rotation.y=t.yaw;return}if(t.kind==='jeep'){const c=Math.cos(t.yaw),s=Math.sin(t.yaw),lx=.45,lz=-.2;F.group.position.set(t.pos.x+lx*c+lz*s,t.pos.y+.95,t.pos.z-lx*s+lz*c);F.group.rotation.y=t.yaw}else{const a=t.yaw+t.tyaw;F.group.position.set(t.pos.x+Math.sin(t.yaw)*-.2-Math.sin(a)*.3,t.pos.y+1.62,t.pos.z+Math.cos(t.yaw)*-.2-Math.cos(a)*.3);F.group.rotation.y=a}}

// ---------- monde 2 : le désert (assez de place pour les chars et le 4x4) ----------
function buildDesert(){
 capG=W2.group;boxes=W2.boxes;tanks=W2.tanks;ARENA=W2.arena;INSIDE=true;for(const k in INST)delete INST[k];seedR=777;
 const duneT=ctex(256,256,(g,w,h)=>{g.fillStyle='#d8b57c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=6){g.strokeStyle=y%12?'rgba(170,130,80,.2)':'rgba(255,240,210,.25)';g.lineWidth=2;g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x*.05+y*.3)*3);g.stroke()}for(let i=0;i<1500;i++){g.fillStyle=Math.random()<.5?'rgba(140,100,60,.25)':'rgba(255,245,220,.3)';g.fillRect(Math.random()*w,Math.random()*h,1,1)}},70);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.MeshStandardMaterial({map:duneT,roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);follow(W2,gr,320/70,320/70);
 const packT=ctex(128,128,(g,w,h)=>{g.fillStyle='#c9a46c';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){g.fillStyle=Math.random()<.5?'rgba(120,90,55,.25)':'rgba(240,220,180,.25)';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rnd(2,8),rnd(1,4),Math.random()*3,0,7);g.fill()}for(const x of[w*.3,w*.7]){g.fillStyle='rgba(110,80,50,.3)';for(let y=0;y<h;y+=6)g.fillRect(x-5,y,10,3)}},1);
 const strip=(geo,x,z,ry,rep)=>{const t=packT.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;m.rotation.z=ry||0;m.position.set(x,.01,z);m.receiveShadow=true;scene.add(m);return m};
 strip(new THREE.CircleGeometry(10,40),0,0,0,[5,5]);follow(W2,strip(new THREE.PlaneGeometry(5,440),0,0,0,[1,120]),0,440/120);follow(W2,strip(new THREE.PlaneGeometry(5,440),0,0,Math.PI/2,[1,120]),440/120,0);
 // dunes et falaises : tout autour du camp, dans le carreau (monde sans bord)
 const A=ARENA,out=(x,z,m)=>(Math.abs(x)>48+m||Math.abs(z)>48+m)&&A-Math.abs(x)>m&&A-Math.abs(z)>m&&Math.abs(x)>m+3&&Math.abs(z)>m+3;
 const duneM=new THREE.MeshStandardMaterial({color:'#d6b178',roughness:1}),duneG=new THREE.SphereGeometry(1,24,12);for(let i=0,t=0;i<34&&t<2000;t++){const s=sr(10,24),x=sr(-A,A),z=sr(-A,A);if(!out(x,z,s*.6))continue;const m=new THREE.Mesh(duneG,duneM);m.scale.set(s,s*.09,s*1.3);m.rotation.y=srnd()*3;m.position.set(x,-s*.03,z);m.receiveShadow=true;scene.add(m);i++}
 const mesaM=new THREE.MeshStandardMaterial({color:'#b5835a',roughness:1,flatShading:true}),mesas=[];for(let i=0,t=0;i<11&&t<3000;t++){const rt=sr(7,12),rb=rt+sr(3,5),h=sr(12,26),x=sr(-A,A),z=sr(-A,A);if(!out(x,z,rb+3)||mesas.some(([a,b,r])=>Math.hypot(a-x,b-z)<r+rb+10))continue;mesas.push([x,z,rb]);const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,7),mesaM);m.position.set(x,h/2-1,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);addBox(x,z,(rt+rb)*.68,(rt+rb)*.68,h*.45,'solid');addBox(x,z,rt*1.35,rt*1.35,h-1,'solid');i++}
 // poste de commandement central
 addBox(0,0,10,10,1.2,'stone');addBox(-6.2,0,2.4,2.4,.6,'sand');addBox(6.2,0,2.4,2.4,.6,'sand');addBox(0,6.2,2.4,2.4,.6,'sand');addBox(3,3,2.2,2.2,1.3,'stone',null,1.2);addBox(-3,-3,1,1,1,'crate',null,1.2);
 {const ant=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,4.5,6),MAT({color:'#2d302a',metalness:.6}));ant.position.set(-4.2,3.45,4.2);scene.add(ant);const fl=new THREE.Mesh(new THREE.PlaneGeometry(.9,.55),MAT({color:'#b5452c',side:THREE.DoubleSide}));fl.position.set(-3.75,5.3,4.2);scene.add(fl);window.__flag=fl}
 // hangar ouvert (pour garer le 4x4)
 {const hx=-22,hz=-18,roofM=MAT({map:texRep(dcamoT,3,2),side:THREE.DoubleSide});const roof=new THREE.Mesh(new THREE.BoxGeometry(11,.2,9),roofM);roof.position.set(hx,4.7,hz);roof.castShadow=true;scene.add(roof);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,4.6,8),MAT({color:'#4a4a40',metalness:.5}));p.position.set(hx+a*5.2,2.3,hz+b*4.2);p.castShadow=true;scene.add(p);addBox(hx+a*5.2,hz+b*4.2,.35,.35,4.6,'tree')}}
 // murs en ruine, sacs de sable, tours, tentes
 for(const[x,z,w,d]of[[-14,13,8,1],[14,-13,8,1],[21,15,1,8],[-26,-1,1,8],[9,27,7,1],[-9,-29,7,1],[30,-6,1,6],[-30,10,6,1]])addBox(x,z,w,d,1.4,'stone');
 for(const[x,z,w,d]of[[-6,-12,4,1],[6,12,4,1],[-17,24,1,4],[17,-24,1,4]])addBox(x,z,w,d,1.1,'sand');
 tower(-30,30);addBox(-27.5,30,2,2,.8,'crate');tower(30,-30);addBox(27.5,-30,2,2,.8,'crate');
 addBox(-12,34,4,3,2.2,'tent','desert');addBox(-4,36,4,3,2.2,'tent','desert');addBox(24,30,4,3,2.2,'tent','desert');
 // oasis
 {const pond=new THREE.Mesh(new THREE.CircleGeometry(5,40),new THREE.MeshStandardMaterial({color:'#4f8fa0',metalness:.3,roughness:.1,transparent:true,opacity:.9}));pond.rotation.x=-Math.PI/2;pond.scale.set(1.3,.9,1);pond.position.set(28,.03,22);scene.add(pond);
  const ring=new THREE.Mesh(new THREE.RingGeometry(4.9,6,40),new THREE.MeshStandardMaterial({color:'#8a7a4a',roughness:1}));ring.rotation.x=-Math.PI/2;ring.scale.set(1.3,.9,1);ring.position.set(28,.02,22);scene.add(ring);
  for(const[x,z]of[[21,19],[22,27],[34,26],[35,17],[28,15.5]]){palm(x,z,sr(.9,1.15));addBox(x,z,.55,.55,5,'tree');plant(x+rnd(-1,1),z+rnd(-1,1),sr(1,1.5),'#d9e8c0')}}
 // cactus
 const cacM=new THREE.MeshStandardMaterial({color:'#5e7d3c',roughness:.9,flatShading:true});
 const cactus=(x,z,s)=>{const g=new THREE.Group(),t=new THREE.Mesh(new THREE.CylinderGeometry(.26*s,.3*s,3*s,8),cacM);t.position.y=1.5*s;g.add(t);const top=new THREE.Mesh(new THREE.SphereGeometry(.26*s,8,6),cacM);top.position.y=3*s;g.add(top);for(const sd of[-1,1]){if(srnd()<.25)continue;const h=sr(.9,1.6)*s,y=sr(1.1,1.8)*s;const a1=new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.16*s,.7*s,7),cacM);a1.rotation.z=Math.PI/2;a1.position.set(sd*.45*s,y,0);g.add(a1);const a2=new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.16*s,h,7),cacM);a2.position.set(sd*.8*s,y+h/2,0);g.add(a2);const c2=new THREE.Mesh(new THREE.SphereGeometry(.16*s,7,5),cacM);c2.position.set(sd*.8*s,y+h,0);g.add(c2)}g.rotation.y=srnd()*6;g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g);addBox(x,z,.7*s,.7*s,3*s,'tree')};
 const keep=[[0,-18],[5,-21],[-5,-21],[0,-26],[-30,-8],[30,8],[0,30],[6,-26],[-34,20],[-40,-40],[40,-40],[-40,40],[40,40],[0,-42],[0,42],[-42,10],[42,-10],[-12,-32],[34,4],[12,-32],[-22,-18],[28,22]];
 const free=(x,z,r)=>Math.abs(x)>3.2&&Math.abs(z)>3.2&&Math.hypot(x,z)>11&&!keep.some(([a,b])=>Math.hypot(a-x,b-z)<r+3.2)&&!boxes.some(b=>x>b.min.x-r-1&&x<b.max.x+r+1&&z>b.min.z-r-1&&z<b.max.z+r+1);
 let nc=0;for(let t=0;t<500&&nc<16;t++){const x=sr(-43,43),z=sr(-43,43);if(!free(x,z,1))continue;cactus(x,z,sr(.8,1.25));nc++}
 let nr=0;for(let t=0;t<500&&nr<14;t++){const x=sr(-43,43),z=sr(-43,43),s2=sr(.8,1.6);if(!free(x,z,s2*1.2))continue;put('rock',x,s2*.35,z,s2*1.25,s2*.9,s2,srnd()*6,0,0,pickOneS(['#b08458','#9c7450','#c19a6a']));addBox(x,z,s2*1.9,s2*1.7,s2*1.1,'rock');nr++}
 for(let i=0,t=0;i<70&&t<3000;t++){const x=sr(-A,A),z=sr(-A,A),sx=sr(1,3),sy=sr(.6,1.8),sz=sr(1,3);if(!out(x,z,sx+sz)||boxes.some(b=>x>b.min.x-4&&x<b.max.x+4&&z>b.min.z-4&&z<b.max.z+4))continue;put('rock',x,0,z,sx,sy,sz,srnd()*6,0,0,pickOneS(['#b08458','#9c7450']));addBox(x,z,Math.min(sx,sz)*1.5,Math.min(sx,sz)*1.5,sy*.9,'rock');i++}
 for(let i=0,t=0;i<16&&t<2000;t++){const x=sr(-A,A),z=sr(-A,A);if(!out(x,z,2)||boxes.some(b=>x>b.min.x-3&&x<b.max.x+3&&z>b.min.z-3&&z<b.max.z+3))continue;cactus(x,z,sr(.8,1.3));i++}
 for(let i=0,t=0;i<4&&t<2000;t++){const x=sr(-A,A),z=sr(-A,A);if(!out(x,z,6)||boxes.some(b=>x>b.min.x-7&&x<b.max.x+7&&z>b.min.z-7&&z<b.max.z+7))continue;for(let k=0;k<5;k++){const a=k/5*6.28,px=x+Math.cos(a)*4,pz=z+Math.sin(a)*4;palm(px,pz,sr(.9,1.15));addBox(px,pz,.55,.55,5,'tree')}const o=new THREE.Mesh(new THREE.CircleGeometry(3,28),new THREE.MeshStandardMaterial({color:'#4f8fa0',metalness:.3,roughness:.1}));o.rotation.x=-Math.PI/2;o.position.set(x,.03,z);scene.add(o);i++}
 // caisses, bidons, plateformes de saut
 for(const[x,z,y]of[[-9,8,0],[-8,8,0],[-8.5,8,1],[9,-8,0],[9,-7,0],[18,10,0],[-18,-6,0],[-18,-5,0],[-17.5,-5.5,1],[6,-16,0],[-6,17,0],[26,12,0],[-26,-12,0],[12,26,0],[-12,-24,0],[-27,-15,0],[-27,-14,0],[-17,-21.5,0]])addBox(x,z,1,1,1,'crate',null,y);
 for(const[x,z]of[[-8,-10],[8,10],[20,-18],[-20,18],[36,36],[-36,-36],[16,32],[-32,-28]])addBox(x,z,.9,.9,1.1,'barrel');
 for(const[x,z]of[[-16,-4],[16,4],[0,-35],[0,24]])addBox(x,z,2.4,2.4,.4,'tramp');
 // virevoltants
 window.__tumbles=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.55,1),new THREE.MeshStandardMaterial({color:'#8a6a3e',wireframe:true}));m.position.set(sr(-40,40),.55,sr(-40,40));scene.add(m);m.userData.nostat=true;__tumbles.push({m,v:sr(2,4),ph:sr(0,6)})}W2.dyn=__tumbles.map(u=>u.m);
 // véhicules
 addTank(-12,-32,.3,dcamoT);addTank(34,4,-Math.PI/2+.2,dcamoT);addJeep(12,-32,-.3);addJeep(-22,-18,Math.PI/2);
 INST_CELL=55;buildInstances();INST_CELL=0;for(const k in INST)delete INST[k];
 W2.startCrates=boxes.filter(b=>b.type==='crate'||b.type==='barrel');wrapSpawns(W2,20);wrapStat(W2);
 capG=null;
}

capG=W1.group;boxes=W1.boxes;tanks=W1.tanks;addTank(-14,-20,.6);addTank(14,-4,-Math.PI/2+.3);addJeep(-8,-24.5,Math.PI/2);capG=null;
W1.spots=spotDefs;W1.spawns=spawnPts;wrapSpawns(W1,18);wrapStat(W1);
buildDesert();
let lastAimBot=null;const VEH={tank:"Char d'assaut",jeep:'4x4',snow:'Motoneige',heli:'Hélicoptère',quad:'Quad',bomber:'Bombardier',jet:'Avion de chasse',cruiser:'Croiseur',sub:'Sous-marin',lanceur:'Lance-missiles'};
// ---------- monde 3 : la banquise (neige, glace, grottes, tunnels, motoneiges, hélicoptères) ----------
const W3={name:'snow',group:new THREE.Group(),boxes:[],tanks:[],arena:105,wrap:true,start:{x:0,z:-20},lake:{x:20,z:-14,r:14},kickers:[],
 spawns:[[-48,-48],[48,-48],[-48,48],[48,48],[0,-50],[0,50],[-50,10],[50,-10]],
 spots:[{x:5,z:-23,w:'explo'},{x:-5,z:-23,w:'lqp'},{x:0,z:-28,w:'calf'},{x:6,z:-28,w:'flamme'},{x:-10,z:-24,w:'trounoir'},{x:-6,z:-28,w:'jetpack'},{x:10,z:-26,w:'pexp'},{x:10,z:-30,w:'noel'},{x:34,z:26,w:'laser'},{x:-30,z:30,w:'jetpack'},{x:30,z:-38,w:'tomates'},{x:-32,z:-10,w:'confettis'}]};
scene.add(W3.group);
const pSnow=new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide});
const iceM=new THREE.MeshStandardMaterial({color:'#bfe6ff',roughness:.08,metalness:.15,transparent:true,opacity:.82,emissive:'#3a7fa8',emissiveIntensity:.22,side:THREE.DoubleSide});
function onIce(p){return curWorld==='snow'&&Math.hypot(p.x-W3.lake.x,p.z-W3.lake.z)<W3.lake.r&&p.y<.3}
function snowModel(){const g=new THREE.Group(),red=MAT({color:'#d63a2f',roughness:.4,metalness:.2}),dark=MAT({color:'#1f2226',roughness:.8}),metal=MAT({color:'#9aa3ad',metalness:.7,roughness:.3});
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.1,.55,2.2),red);body.position.set(0,.62,.05);g.add(body);
 const nose=new THREE.Mesh(new THREE.BoxGeometry(1.05,.4,.8),red);nose.position.set(0,.6,1.25);nose.rotation.x=-.45;g.add(nose);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(.7,.22,1.1),dark);seat.position.set(0,.98,-.35);g.add(seat);
 const ws=new THREE.Mesh(new THREE.PlaneGeometry(.9,.45),new THREE.MeshStandardMaterial({color:'#a9d4ee',transparent:true,opacity:.45,side:THREE.DoubleSide}));ws.position.set(0,1.15,.62);ws.rotation.x=-.5;g.add(ws);
 const bar=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,8),metal);bar.rotation.z=Math.PI/2;bar.position.set(0,1.12,.35);g.add(bar);
 const track=new THREE.Mesh(new THREE.BoxGeometry(.6,.35,1.6),dark);track.position.set(0,.22,-.4);g.add(track);
 for(const sx of[-1,1]){const ski=new THREE.Mesh(new THREE.BoxGeometry(.18,.05,1.5),metal);ski.position.set(sx*.55,.05,.95);g.add(ski);const tip=new THREE.Mesh(new THREE.BoxGeometry(.18,.05,.35),metal);tip.position.set(sx*.55,.17,1.78);tip.rotation.x=-.7;g.add(tip);const st=new THREE.Mesh(new THREE.BoxGeometry(.06,.45,.06),metal);st.position.set(sx*.55,.3,1.0);g.add(st)}
 const light=new THREE.Mesh(new THREE.CircleGeometry(.12,14),new THREE.MeshStandardMaterial({color:'#fff3c4',emissive:'#ffe08a',emissiveIntensity:.7}));light.position.set(0,.75,1.66);light.rotation.x=-.45;g.add(light);
 const turret=new THREE.Group();turret.position.set(0,1.15,1.0);g.add(turret);const cannonG=new THREE.Group();cannonG.position.set(0,.05,.8);turret.add(cannonG);const tube=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.4,10),metal);tube.rotation.x=Math.PI/2;tube.position.z=-.75;cannonG.add(tube);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return{g,turret,cannonG,wheels:[],mats:[red,dark,metal],orig:[red.color.clone(),dark.color.clone(),metal.color.clone()]}}
const wcamoT=ctex(256,256,(g,w,h)=>{g.fillStyle='#8f9ba6';g.fillRect(0,0,w,h);const C=['#5d6873','#3f4952','#b9c3cc','#6f7b86'];for(let i=0;i<40;i++){g.fillStyle=C[i%4];g.beginPath();const x=Math.random()*w,y=Math.random()*h;for(let k=0;k<7;k++){const a=k/7*6.28,r=rnd(10,30);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.7)}g.fill()}});
function heliModel(){const g=new THREE.Group(),body=MAT({map:texRep(wcamoT,1,1),roughness:.6,metalness:.2}),dark=MAT({color:'#2b2f33',roughness:.7}),metal=MAT({color:'#7d868f',metalness:.6,roughness:.35});
 const cab=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),body);cab.scale.set(1.05,.95,1.6);cab.position.set(0,1.45,.3);g.add(cab);
 const glass=new THREE.Mesh(new THREE.SphereGeometry(.9,18,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#9ccbe8',transparent:true,opacity:.5,metalness:.3,roughness:.1,side:THREE.DoubleSide}));glass.scale.set(.95,.8,1.05);glass.position.set(0,1.6,.95);glass.rotation.x=.35;g.add(glass);
 const boom=new THREE.Mesh(new THREE.CylinderGeometry(.16,.3,3.2,10),body);boom.rotation.x=Math.PI/2;boom.position.set(0,1.6,-2.2);g.add(boom);
 const fin=new THREE.Mesh(new THREE.BoxGeometry(.08,.9,.6),body);fin.position.set(0,2.05,-3.7);g.add(fin);
 const tail=new THREE.Group();tail.position.set(.14,2.05,-3.7);g.add(tail);for(let i=0;i<2;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.03,.9,.1),dark);b.rotation.x=i*Math.PI/2;tail.add(b)}
 const mast=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,.5,8),metal);mast.position.set(0,2.55,.2);g.add(mast);
 const rotor=new THREE.Group();rotor.position.set(0,2.82,.2);g.add(rotor);for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.22,.04,4.6),dark);b.position.z=0;b.rotation.y=i*Math.PI/4*2;rotor.add(b)}const hub=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.12,10),metal);rotor.add(hub);
 for(const sx of[-1,1]){const sk=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.8,8),metal);sk.rotation.x=Math.PI/2;sk.position.set(sx*.85,.08,.2);g.add(sk);for(const z of[-.5,.9]){const st=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.75,6),metal);st.position.set(sx*.75,.45,z);st.rotation.z=sx*.25;g.add(st)}
  const pod=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,1.1,10),dark);pod.rotation.x=Math.PI/2;pod.position.set(sx*1.25,1.15,.4);g.add(pod);const pw=new THREE.Mesh(new THREE.BoxGeometry(.5,.06,.25),metal);pw.position.set(sx*1.0,1.25,.4);g.add(pw);for(const k of[-1,1]){const tip=new THREE.Mesh(new THREE.ConeGeometry(.06,.2,8),MAT({color:'#e5484d'}));tip.rotation.x=Math.PI/2;tip.position.set(sx*1.25+k*.07,1.15,1.02);g.add(tip)}}
 const turret=new THREE.Group();turret.position.set(0,.85,1.3);g.add(turret);const cannonG=new THREE.Group();cannonG.position.set(0,0,.8);turret.add(cannonG);const gun=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.7,8),dark);gun.rotation.x=Math.PI/2;gun.position.z=-.6;cannonG.add(gun);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return{g,turret,cannonG,wheels:[],rotor,tailRotor:tail,mats:[body,dark,metal],orig:[body.color.clone(),dark.color.clone(),metal.color.clone()]}}
function addSnowmobile(x,z,yaw){const m=snowModel();m.kind='snow';m.hw=.75;m.hl=1.6;return addVehicle(m,x,z,yaw,6)}
function addHeli(x,z,yaw){const m=heliModel();m.kind='heli';m.hw=1.4;m.hl=2.6;const t=addVehicle(m,x,z,yaw,10);t.tAlt=0;t.rotorV=0;t.roll=0;t.side=1;return t}
function makeChute(F){const g=new THREE.Group(),c=new THREE.Mesh(new THREE.SphereGeometry(1.1,16,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#ff7a1a',side:THREE.DoubleSide,roughness:.8}));c.scale.y=.6;g.add(c);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,1.3,4),new THREE.MeshBasicMaterial({color:'#333'}));l.position.set(a*.5,-.6,b*.5);l.rotation.set(b*-.35,0,a*.35);g.add(l)}g.position.y=F.H*1.65;F.group.add(g);return g}
function heliFire(t,tg,own){const P=player;t.side=-t.side;const lx=-Math.cos(t.yaw)*1.25*t.side,lz=Math.sin(t.yaw)*1.25*t.side,fx=Math.sin(t.yaw),fz=Math.cos(t.yaw);
 const mz=new THREE.Vector3(t.pos.x+lx+fx*3.2,t.pos.y+1.05,t.pos.z+lz+fz*3.2);let dir=new THREE.Vector3(fx,-.08,fz).normalize();if(tg)dir=tg.clone().sub(mz).normalize();const v=dir.multiplyScalar(own==='e'?20:30);
 const m=rocketProto.clone();m.position.copy(mz);m.lookAt(mz.clone().add(v));scene.add(m);
 const s={m,pos:mz.clone(),vel:v,own,dmg:own==='e'?1:6,grav:0,splash:own==='e'?3:4,life:3.5,r:.25,shared:true,kind:'missile',rocket:true,boomEnd:true};if(own==='p'){s.owner=P;s.homing=lastAimBot}shots.push(s);whoosh()}
function driveHeli(t,dt,D){const P=player,f=input.fwd,JT=t.kind==='jet',B=t.kind==='bomber'||JT;
 t.yaw-=input.turn*(JT?1.6:B?1.3:1.9)*dt+input.look;
 if(B){/* avion (bombardier, avion de chasse) : A = moteur, stick haut / bas = assiette (nez en haut : il monte ; nez en bas : il descend) */
  const CEIL=curWorld==='ville'?60:curWorld==='mer'?45:32,gh0=groundAt(t.pos.x,t.pos.z,1.2,t.pos.y+.5).h,landed=t.pos.y-gh0<.6,thr=input.held.jump,TO=JT?12:8;t.landed=landed;t.thr=thr;
  const target=thr?(JT?32:24):(landed?0:(JT?14:9));t.speed+=(target-t.speed)*Math.min(1,dt*(thr?.7:.9));
  t.att=(t.att||0)+(clamp(f,-1,1)*.5-(t.att||0))*Math.min(1,dt*3);let att=t.att;if(landed&&t.speed<TO)att=Math.min(att,0);
  t.tAlt=clamp((landed?Math.max(t.tAlt,gh0):t.tAlt)+Math.sin(att)*t.speed*dt,0,CEIL)}
 else{let target=f*(f>0?16:7);t.speed+=(target-t.speed)*Math.min(1,dt*1.6);}
 if(!B){const CEIL=curWorld==='ville'?60:curWorld==='mer'?45:B?32:26,gh0=groundAt(t.pos.x,t.pos.z,1.2,t.pos.y+.5).h,landed=t.pos.y-gh0<.6,up=input.held.jump||input.cy<0,down=input.cy>0;t.landed=landed;
  if(up&&!(B&&landed&&t.speed<7))t.tAlt=Math.min(CEIL,Math.max(t.tAlt,t.pos.y)+9*dt);if(down)t.tAlt=Math.max(0,Math.min(t.tAlt,t.pos.y+.5)-9*dt);if(landed&&!up)t.tAlt=Math.min(t.tAlt,t.pos.y)}
 const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw);t.pos.x+=fx*t.speed*dt;t.pos.z+=fz*t.speed*dt;const gh=groundAt(t.pos.x,t.pos.z,1.2,t.pos.y+.5).h;t.pos.y+=(Math.max(gh,t.tAlt)-t.pos.y)*Math.min(1,dt*(B?6:2));
 if(t.pos.y<3.5||(curWorld==='mer'&&t.pos.y-gh<3.5)){collideCircle(t.pos,1.9,2.4)}else{bound(t.pos,0)}
 const vy=(t.pos.y-(t.lastY==null?t.pos.y:t.lastY))/Math.max(dt,.001);t.lastY=t.pos.y;t.pitch+=((JT?clamp(-vy*.06,-.45,.45):t.speed*.018)-t.pitch)*Math.min(1,dt*3);t.roll+=((input.turn*(JT?.7:.35))-t.roll)*Math.min(1,dt*3);
 const tg=aimTarget();t.reload-=dt;if(input.held.fire&&t.reload<=0){if(JT){t.reload=D.inv?.25:.45;heliFire(t,tg,'p');vib(player,.45,.4,120)}else if(B){if(t.pos.y>2){t.reload=D.inv?.3:.5;dropBomb(t,'p');vib(player,.3,.2,90)}}else{t.reload=D.inv?.35:.7;heliFire(t,tg,'p');vib(player,.45,.4,120)}}
 tankBox(t);placeTank(t);engineSet(Math.abs(t.speed)+t.pos.y*.3);P.pos.copy(t.pos);P.yaw=t.yaw;P.vy=0;P.onGround=t.pos.y<.2}
function botDriveHeli(b,dt,D){const t=b.tank,P=nearestPlayer(t.pos),dx=wrapD(P.pos.x-t.pos.x),dz=wrapD(P.pos.z-t.pos.z),dist=Math.max(.01,Math.hypot(dx,dz));
 t.orb=(t.orb||0)+dt*.35;const R=15,tx=t.pos.x+dx+Math.cos(t.orb)*R,tz=t.pos.z+dz+Math.sin(t.orb)*R;
 let dy=Math.atan2(dx,dz)-t.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));t.yaw+=clamp(dy,-1,1)*1.6*dt;
 const mx=tx-t.pos.x,mz=tz-t.pos.z,md=Math.hypot(mx,mz);if(md>.5){const sp=Math.min(10,md*1.2);t.pos.x+=mx/md*sp*dt;t.pos.z+=mz/md*sp*dt}
 t.tAlt=9+Math.sin(t.orb*2)*2;t.pos.y+=(t.tAlt-t.pos.y)*Math.min(1,dt*1.2);bound(t.pos,0);
 t.pitch+=(.12-t.pitch)*Math.min(1,dt*2);t.roll=Math.sin(t.orb*3)*.12;
 t.reload-=dt;if(t.reload<=0&&dist<34&&P.ko<=0&&Math.abs(dy)<.5){t.reload=rnd(3,4.5)*D.rate;heliFire(t,new THREE.Vector3(P.pos.x,P.pos.y+.8,P.pos.z),'e')}
 tankBox(t);placeTank(t);b.pos.copy(t.pos);b.yaw=t.yaw;seatFig(t,b.F);b.F.group.scale.setScalar(.6);
 b.flash-=dt;flashFig(b.F,b.flash>0?.9:0);b.bar.position.set(t.pos.x,t.pos.y+3.4,t.pos.z);const k=Math.max(.001,1-t.botHits/3);b.fg.scale.x=k;b.fg.center.x=.5/k}
function buildSnow(){
 capG=W3.group;boxes=W3.boxes;tanks=W3.tanks;ARENA=W3.arena;INSIDE=true;for(const k in INST)delete INST[k];seedR=4242;
 const snowT=ctex(256,256,(g,w,h)=>{g.fillStyle='#f3f6f9';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=Math.random()<.6?'rgba(170,190,210,.18)':'rgba(255,255,255,.7)';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rnd(4,18),rnd(2,8),Math.random()*3,0,7);g.fill()}for(let i=0;i<500;i++){g.fillStyle='rgba(150,175,200,.25)';g.fillRect(Math.random()*w,Math.random()*h,1,1)}},60);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(340,340),new THREE.MeshStandardMaterial({map:snowT,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);follow(W3,gr,340/60,340/60);
 // lac gelé (on glisse dessus)
 const iceT=ctex(256,256,(g,w,h)=>{const gd=g.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);gd.addColorStop(0,'#9fd3f0');gd.addColorStop(1,'#cfe9f7');g.fillStyle=gd;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.5;for(let i=0;i<26;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<5;k++){x+=rnd(-30,30);y+=rnd(-30,30);g.lineTo(x,y)}g.stroke()}});
 const L=W3.lake,lake=new THREE.Mesh(new THREE.CircleGeometry(L.r,48),new THREE.MeshStandardMaterial({map:iceT,roughness:.05,metalness:.25,polygonOffset:true,polygonOffsetFactor:-1}));lake.rotation.x=-Math.PI/2;lake.position.set(L.x,.02,L.z);lake.receiveShadow=true;scene.add(lake);
 // montagnes, congères : tout autour du camp, dans le carreau (monde sans bord)
 const A=ARENA,out=(x,z,m)=>(Math.abs(x)>54+m||Math.abs(z)>54+m)&&A-Math.abs(x)>m&&A-Math.abs(z)>m&&Math.abs(x)>m+3&&Math.abs(z)>m+3;
 const rockM=new THREE.MeshStandardMaterial({color:'#8d98a3',roughness:1,flatShading:true}),capM=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9,flatShading:true}),mts=[];
 for(let i=0,t=0;i<9&&t<4000;t++){const h=sr(26,48),w=sr(13,21),x=sr(-A,A),z=sr(-A,A);if(!out(x,z,w+2)||mts.some(([a,b,r])=>Math.hypot(a-x,b-z)<r+w+8))continue;mts.push([x,z,w]);const m=new THREE.Mesh(new THREE.ConeGeometry(w,h,7),rockM);m.position.set(x,h/2-2,z);m.castShadow=true;scene.add(m);const c=new THREE.Mesh(new THREE.ConeGeometry(w*.42,h*.42,7),capM);c.position.set(x,h-h*.21-2+.5,z);scene.add(c);
  for(let k=0;k<3;k++){const sd=w*(1-(k+.5)/3)*1.3;addBox(x,z,sd,sd,h/3,'solid',null,k*h/3-2)}i++}
 const bankM=new THREE.MeshStandardMaterial({color:'#f6f9fc',roughness:1}),bankG=new THREE.SphereGeometry(1,20,10);for(let i=0,t=0;i<30&&t<2000;t++){const s2=sr(5,11),x=sr(-A,A),z=sr(-A,A);if(!out(x,z,s2)||mts.some(([a,b,r])=>Math.hypot(a-x,b-z)<r+s2))continue;const m=new THREE.Mesh(bankG,bankM);m.scale.set(s2*1.3,s2*.16,s2);m.position.set(x,-s2*.05,z);m.receiveShadow=true;scene.add(m);i++}
 // sapins enneigés (surtout autour, quelques-uns dedans)
 if(!PARTS.cone)PARTS.cone={geo:new THREE.ConeGeometry(1,1,8).translate(0,.5,0),mat:new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.9,flatShading:true})};
 const pine=(x,z,s2,col)=>{INSIDE=!!col;const ry=srnd()*6;put('trunk',x,0,z,.3*s2,1.5*s2,.3*s2,ry,0,0,'#5a4530');for(let k=0;k<3;k++){const r=(1.7-k*.45)*s2,h=(2-k*.3)*s2,y=(1.2+k*1.1)*s2;put('cone',x,y,z,r,h,r,ry,0,0,'#2f4a3a');put('cone',x,y+h*.5,z,r*.62,h*.5,r*.62,ry,0,0,'#f4f8fb')}INSIDE=true;if(col)addBox(x,z,.8*s2,.8*s2,5*s2,'tree')};
 for(let i=0,t=0;i<160&&t<5000;t++){const x=sr(-A,A),z=sr(-A,A),s2=sr(1,1.8);if(!out(x,z,1.5)||boxes.some(b=>x>b.min.x-2&&x<b.max.x+2&&z>b.min.z-2&&z<b.max.z+2))continue;pine(x,z,s2,false);addBox(x,z,.8*s2,.8*s2,5*s2,'tree');i++}
 // tunnels de glace
 const tunnel=(x,z,len,ry)=>{const g=new THREE.Group();const arch=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.6,len,28,1,true,-Math.PI/2,Math.PI),iceM);arch.rotation.x=-Math.PI/2;g.add(arch);for(const s2 of[-1,1]){const rim=new THREE.Mesh(new THREE.TorusGeometry(3.6,.25,8,24,Math.PI),new THREE.MeshStandardMaterial({color:'#e9f6ff',roughness:.3}));rim.position.z=s2*len/2;g.add(rim)}g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  const c=Math.cos(ry),s3=Math.sin(ry);for(const sd of[-1,1]){const wx=x+sd*3.35*c,wz=z-sd*3.35*s3;const ax=Math.abs(s3)>.5;addBox(wx,wz,ax?len:.5,ax?.5:len,3.2,'icewall')}};
 tunnel(-12,22,16,0);tunnel(-32,-10,14,Math.PI/2);tunnel(18,44,12,Math.PI/2);
 // grotte de glace avec cristaux
 {const cx=34,cz=22,R=8,ea=Math.atan2(-cz,-cx),gap=1.1,a0=Math.atan2(-Math.sin(gap/2),-Math.cos(gap/2));
  const dome=new THREE.Mesh(new THREE.SphereGeometry(R,32,14,0,Math.PI*2-gap,0,Math.PI/2),iceM);dome.position.set(cx,-.2,cz);dome.rotation.y=a0-ea;scene.add(dome);
  for(let k=0;k<18;k++){const a=k/18*6.28;let da=Math.atan2(Math.sin(a-ea),Math.cos(a-ea));if(Math.abs(da)<.62)continue;addBox(cx+Math.cos(a)*R*.95,cz+Math.sin(a)*R*.95,2.6,2.6,3.5,'icewall')}
  const crM=new THREE.MeshStandardMaterial({color:'#7ff0ff',emissive:'#38d6ff',emissiveIntensity:.9,roughness:.2,transparent:true,opacity:.9,flatShading:true});for(let k=0;k<12;k++){const a=srnd()*6.28,r=sr(2,6),h=sr(.8,2.4);const c=new THREE.Mesh(new THREE.ConeGeometry(sr(.2,.45),h,5),crM);c.position.set(cx+Math.cos(a)*r,h/2,cz+Math.sin(a)*r);c.rotation.set(sr(-.3,.3),0,sr(-.3,.3));scene.add(c)}}
 // quelques blocs de glace, caisses, bidons, sapins (peu d'obstacles : on fonce !)
 for(const[x,z,w,d,h]of[[-22,-30,3,2,2],[30,-2,2,3,1.6],[-40,30,3,3,2.2],[12,6,2,2,1.4]])addBox(x,z,w,d,h,'ice');
 for(const[x,z,s2]of[[-20,40,1.2],[40,-26,1.3],[-44,-4,1.1],[32,46,1.2],[-8,40,1],[44,10,1.1]])pine(x,z,s2,true);
 for(const[x,z,y]of[[-24,-36,0],[-23,-36,0],[-23.5,-36,1],[38,-34,0],[-38,-30,0],[8,40,0],[-26,12,0],[44,40,0]])addBox(x,z,1,1,1,'crate',null,y);
 for(const[x,z]of[[-24,-30],[26,-30],[-44,44],[40,0]])addBox(x,z,.9,.9,1.1,'barrel');
 for(const[x,z]of[[-30,16],[14,-36]])addBox(x,z,2.4,2.4,.4,'tramp');
 // tremplins de neige pour les motoneiges
 const kM=new THREE.MeshStandardMaterial({color:'#cfeaff',roughness:.5,emissive:'#4aa8e8',emissiveIntensity:.12}),kS=new THREE.MeshStandardMaterial({color:'#ff7a1a',emissive:'#ff7a1a',emissiveIntensity:.4});
 for(const[x,z,ry]of[[0,-6,0],[-24,0,Math.PI/2],[6,28,Math.PI],[40,-16,-Math.PI/2],[-40,-40,Math.PI/4]]){const g=new THREE.Group(),w=new THREE.Mesh(new THREE.BoxGeometry(3.4,.25,4.5),kM);w.rotation.x=-.28;w.position.y=.55;g.add(w);for(const sx of[-1,1]){const st=new THREE.Mesh(new THREE.BoxGeometry(.2,.27,4.55),kS);st.rotation.x=-.28;st.position.set(sx*1.6,.6,0);g.add(st)}g.position.set(x,0,z);g.rotation.y=ry;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(g);W3.kickers.push({x,z,ry})}
 // héliport
 const hT=ctex(128,128,(g,w,h)=>{g.fillStyle='#5f6b76';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=6;g.beginPath();g.arc(64,64,52,0,7);g.stroke();g.fillStyle='#fff';g.font='bold 70px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',64,68)});
 for(const[x,z]of[[-14,-42],[14,-42]]){const pad=new THREE.Mesh(new THREE.CircleGeometry(4,32),new THREE.MeshStandardMaterial({map:hT,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-1}));pad.rotation.x=-Math.PI/2;pad.position.set(x,.03,z);scene.add(pad)}
 // neige qui tombe
 const N=1400,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=rnd(-60,60);pos[i*3+1]=rnd(0,30);pos[i*3+2]=rnd(-60,60)}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const flakes=new THREE.Points(geo,new THREE.PointsMaterial({color:'#ffffff',size:.16,transparent:true,opacity:.9,depthWrite:false}));flakes.frustumCulled=false;flakes.userData.nostat=true;scene.add(flakes);W3.flakes={pos,geo,N};
 // véhicules : motoneiges + hélicoptères
 addSnowmobile(-6,-16,0);addSnowmobile(6,-16,0);addSnowmobile(-30,-24,.6);addSnowmobile(26,4,-1.6);addHeli(-14,-42,0);addHeli(14,-42,0);
 INST_CELL=52.5;buildInstances();INST_CELL=0;for(const k in INST)delete INST[k];
 W3.startCrates=boxes.filter(b=>b.type==='crate'||b.type==='barrel');wrapSpawns(W3,20);wrapStat(W3);capG=null}
function updateSnowFx(dt){if(curWorld!=='snow'||!W3.flakes)return;const f=W3.flakes,p=f.pos,c=(players[0]||{pos:camera.position}).pos,menuT=performance.now()*.001;for(let i=0;i<f.N;i++){p[i*3+1]-=dt*(2.2+(i%5)*.3);p[i*3]+=Math.sin(menuT*.7+i)*dt*.4;if(p[i*3+1]<0){p[i*3+1]=28;p[i*3]=c.x+rnd(-55,55);p[i*3+2]=c.z+rnd(-55,55)}else if(WRAP){p[i*3]=c.x+wrapD(p[i*3]-c.x);p[i*3+2]=c.z+wrapD(p[i*3+2]-c.z)}}f.geo.attributes.position.needsUpdate=true}
function kickerAt(t){if(curWorld!=='snow')return false;for(const k of W3.kickers){const dx=t.pos.x-k.x,dz=t.pos.z-k.z,c=Math.cos(k.ry),s=Math.sin(k.ry),lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<1.9&&Math.abs(lz)<2.4)return true}return false}

buildSnow();
// ---------- monde 4 : la ville (immeubles à étages, rues, piste d'aviation, quads, bombardiers) ----------
const W4={name:'ville',group:new THREE.Group(),boxes:[],tanks:[],arena:112,wrap:true,start:{x:0,z:-20},
 spawns:(()=>{const a=[];for(let i=-4;i<4;i++)for(let j=-4;j<4;j++)if(i||j)a.push([i*28,j*28]);return a})(),
 spots:[{x:4,z:-22,w:'explo'},{x:-4,z:-22,w:'lqp'},{x:0,z:-26,w:'calf'},{x:0,z:-30,w:'pexp'},{x:-8,z:-24,w:'noel'},{x:0,z:-22,w:'flamme'},{x:8,z:-24,w:'trounoir'},{x:-5,z:-27,w:'jetpack'},{x:5,z:-27,w:'grenades'},{x:14,z:-14,y:4,w:'tomates'},{x:18,z:14,y:8,w:'laser'},{x:10,z:14,y:12,w:'jetpack'},{x:-10,z:-14,w:'confettis'},{x:-18,z:16,y:20,w:'calf'},{x:-19,z:12,y:12,w:'explo'},{x:20,z:-14,y:8,w:'grenades'},
  {x:70,z:10,y:16,w:'grenades'},{x:98,z:-71,y:20,w:'jetpack'},{x:-70,z:-45,y:12,w:'laser'},{x:-14,z:70,y:8,w:'tomates'},{x:70,z:-38,w:'grenades'},{x:-70,z:46,w:'lqp'},{x:42,z:94,w:'calf'},{x:-42,z:-94,w:'grenades'},{x:70,z:66,w:'explo'},{x:-98,z:-18,w:'grenades'}]};
scene.add(W4.group);for(const W of[W1,W2,W3,W4])W.group.userData.world=true;
function quadModel(){const g=new THREE.Group(),body=MAT({color:'#e0682b',roughness:.5,metalness:.2}),dark=MAT({color:'#1f2226',roughness:.9}),metal=MAT({color:'#9aa3ad',metalness:.7,roughness:.3});
 const ch=new THREE.Mesh(new THREE.BoxGeometry(1.1,.45,1.9),body);ch.position.y=.75;g.add(ch);
 for(const z of[.85,-.85]){const f=new THREE.Mesh(new THREE.BoxGeometry(1.7,.12,.8),body);f.position.set(0,1.0,z);g.add(f)}
 const seat=new THREE.Mesh(new THREE.BoxGeometry(.55,.2,.9),dark);seat.position.set(0,1.05,-.3);g.add(seat);
 const bar=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.1,8),metal);bar.rotation.z=Math.PI/2;bar.position.set(0,1.35,.45);g.add(bar);
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.45,8),metal);post.position.set(0,1.15,.5);g.add(post);
 const light=new THREE.Mesh(new THREE.CircleGeometry(.11,14),new THREE.MeshStandardMaterial({color:'#fff3c4',emissive:'#ffe08a',emissiveIntensity:.7}));light.position.set(0,.85,.96);g.add(light);
 const wheels=[];for(const[x,z]of[[-.78,.8],[.78,.8],[-.78,-.8],[.78,-.8]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.4,14),dark);w.rotation.z=Math.PI/2;w.position.set(x,.42,z);g.add(w);wheels.push(w);const hub=new THREE.Mesh(new THREE.BoxGeometry(.42,.1,.3),metal);w.add(hub)}
 const turret=new THREE.Group();turret.position.set(0,1.3,.75);g.add(turret);const cannonG=new THREE.Group();cannonG.position.set(0,0,.3);turret.add(cannonG);const gun=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.5,8),dark);gun.rotation.x=Math.PI/2;gun.position.z=.1;cannonG.add(gun);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return{g,turret,cannonG,wheels,mats:[body,dark,metal],orig:[body.color.clone(),dark.color.clone(),metal.color.clone()]}}
function bomberModel(){const g=new THREE.Group(),body=MAT({color:'#5b6b52',roughness:.6,metalness:.25}),dark=MAT({color:'#2b2f33',roughness:.7}),metal=MAT({color:'#8a939c',metalness:.6,roughness:.35}),red=MAT({color:'#c8323a'});
 const fus=new THREE.Mesh(new THREE.CylinderGeometry(.75,.55,7,16),body);fus.rotation.x=Math.PI/2;fus.position.set(0,1.6,0);g.add(fus);
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.75,16,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#9ccbe8',transparent:true,opacity:.6,metalness:.3,roughness:.1}));nose.rotation.x=Math.PI/2;nose.position.set(0,1.6,3.5);g.add(nose);
 const cock=new THREE.Mesh(new THREE.SphereGeometry(.5,14,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#9ccbe8',transparent:true,opacity:.6}));cock.scale.set(1,.7,1.6);cock.position.set(0,2.2,2.2);g.add(cock);
 const wing=new THREE.Mesh(new THREE.BoxGeometry(10,.16,1.6),body);wing.position.set(0,1.75,.4);g.add(wing);
 const tw=new THREE.Mesh(new THREE.BoxGeometry(3.6,.1,.9),body);tw.position.set(0,1.8,-3.2);g.add(tw);
 const fin=new THREE.Mesh(new THREE.BoxGeometry(.1,1.4,1),body);fin.position.set(0,2.5,-3.3);g.add(fin);
 for(const sx of[-1,1]){const rd=new THREE.Mesh(new THREE.CircleGeometry(.35,16),red);rd.position.set(sx*3.6,1.84,.4);rd.rotation.x=-Math.PI/2;g.add(rd)}
 const props=[];for(const sx of[-2.4,2.4]){const eng=new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,1.5,12),dark);eng.rotation.x=Math.PI/2;eng.position.set(sx,1.55,1.1);g.add(eng);
  const p=new THREE.Group();p.position.set(sx,1.55,1.9);g.add(p);for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.14,1.5,.04),metal);b.rotation.z=i*Math.PI*2/3;p.add(b)}props.push(p)}
 for(const sx of[-1.3,1.3]){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.1,6),metal);lg.position.set(sx,.75,.6);g.add(lg);const w=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.2,12),dark);w.rotation.z=Math.PI/2;w.position.set(sx,.3,.6);g.add(w)}
 {const lg=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.9,6),metal);lg.position.set(0,.75,-3);g.add(lg)}
 // soute à bombes (bombes visibles sous le ventre)
 for(const z of[-.8,0,.8]){const bm=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),dark);bm.scale.set(1,1,1.8);bm.position.set(0,.95,z);g.add(bm)}
 const turret=new THREE.Group();turret.position.set(0,1,1);g.add(turret);const cannonG=new THREE.Group();turret.add(cannonG);
 const rotor={_y:0,rotation:{get y(){return rotor._y},set y(v){rotor._y=v;for(const p of props)p.rotation.z=v}}};
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return{g,turret,cannonG,wheels:[],rotor,tailRotor:new THREE.Object3D(),mats:[body,dark,metal],orig:[body.color.clone(),dark.color.clone(),metal.color.clone()]}}
function addQuad(x,z,yaw){const m=quadModel();m.kind='quad';m.hw=.9;m.hl=1.3;return addVehicle(m,x,z,yaw,6)}
function addBomber(x,z,yaw){const m=bomberModel();m.kind='bomber';m.hw=1.6;m.hl=3.5;const t=addVehicle(m,x,z,yaw,12);t.tAlt=0;t.rotorV=0;t.roll=0;t.side=1;return t}
const bombProto=(()=>{const g=new THREE.Group(),M=new THREE.MeshStandardMaterial({color:'#2b2f33',roughness:.5,metalness:.3});const b=new THREE.Mesh(new THREE.SphereGeometry(.3,12,10),M);b.scale.set(1,1,2);g.add(b);for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(.04,.4,.3),M);f.rotation.z=i*Math.PI/2;f.position.z=-.6;f.translateY(.15);g.add(f)}const r=new THREE.Mesh(new THREE.TorusGeometry(.3,.04,6,16),new THREE.MeshStandardMaterial({color:'#ffd23f'}));g.add(r);return g})();
function dropBomb(t,own){const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw),sp=Math.max(0,t.speed);const p=new THREE.Vector3(t.pos.x,t.pos.y+.5,t.pos.z);const v=new THREE.Vector3(fx*sp*.85,-1.5,fz*sp*.85);
 const m=bombProto.clone();m.position.copy(p);m.lookAt(p.clone().add(v));scene.add(m);
 const s={m,pos:p,vel:v,own,dmg:own==='e'?1:8,grav:16,splash:own==='e'?3.5:5.5,life:6,r:.3,shared:true,kind:'bomb',rocket:true,boomEnd:true};if(own==='p')s.owner=player;shots.push(s);beep(900,250,.5,'sine',.05)}
function botDriveBomber(b,dt,D){const t=b.tank,P=nearestPlayer(t.pos),dx=wrapD(P.pos.x-t.pos.x),dz=wrapD(P.pos.z-t.pos.z),dist=Math.max(.01,Math.hypot(dx,dz));
 // passages en ligne droite au-dessus du joueur, demi-tour au bout
 if(t.pass==null)t.pass=0;t.pass-=dt;let dy=Math.atan2(dx,dz)-t.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));if(t.pass<=0||(!WRAP&&(Math.abs(t.pos.x)>ARENA-6||Math.abs(t.pos.z)>ARENA-6)))t.yaw+=clamp(dy,-1,1)*1.1*dt;if(dist<6)t.pass=2.5;
 t.speed+=(13-t.speed)*Math.min(1,dt*1.5);t.pos.x+=Math.sin(t.yaw)*t.speed*dt;t.pos.z+=Math.cos(t.yaw)*t.speed*dt;
 t.tAlt=15;const gh=groundAt(t.pos.x,t.pos.z,1.6,99).h;t.pos.y+=(Math.max(t.tAlt,gh+4)-t.pos.y)*Math.min(1,dt*1.2);bound(t.pos,0);
 t.pitch+=(0-t.pitch)*Math.min(1,dt*2);t.roll+=((-clamp(dy,-1,1)*.4*(t.pass>0?0:1))-t.roll)*Math.min(1,dt*2);
 t.reload-=dt;if(t.reload<=0&&dist<7&&P.ko<=0){t.reload=rnd(.9,1.5)*D.rate;dropBomb(t,'e')}
 tankBox(t);placeTank(t);b.pos.copy(t.pos);b.yaw=t.yaw;seatFig(t,b.F);b.F.group.scale.setScalar(.6);
 b.flash-=dt;flashFig(b.F,b.flash>0?.9:0);b.bar.position.set(t.pos.x,t.pos.y+3.4,t.pos.z);const k=Math.max(.001,1-t.botHits/3);b.fg.scale.x=k;b.fg.center.x=.5/k}
function buildCity(){
 capG=W4.group;boxes=W4.boxes;tanks=W4.tanks;ARENA=W4.arena;INSIDE=true;for(const k in INST)delete INST[k];seedR=9090;
 // La ville est un carreau de 8 x 8 pâtés qui se répète à l'infini : les routes passent sur les bords (x ou z = 28k), raccord compris.
 const A=ARENA,G=28,NB=Math.round(2*A/G),BC=[];for(let i=0;i<NB;i++)BC.push(-A+G/2+i*G);
 // sol : un carreau par pâté (trottoir au milieu, demi-routes sur les bords, passages piétons près des carrefours)
 const S=512,u=S/G;
 const groundT=ctex(S,S,(g,w,h)=>{g.fillStyle='#3b3d40';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.18)':'rgba(255,255,255,.06)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}
  const a=4*u,b=24*u;g.fillStyle='#b9b4aa';g.fillRect(a,a,b-a,b-a);g.strokeStyle='rgba(90,85,78,.45)';g.lineWidth=2;for(let x=a;x<=b+1;x+=u*1.5){g.beginPath();g.moveTo(x,a);g.lineTo(x,b);g.moveTo(a,x);g.lineTo(b,x);g.stroke()}
  for(let i=0;i<900;i++){g.fillStyle='rgba(80,75,70,.15)';g.fillRect(a+Math.random()*(b-a),a+Math.random()*(b-a),2,2)}
  g.fillStyle='#8f8a80';g.fillRect(a,a,b-a,6);g.fillRect(a,b-6,b-a,6);g.fillRect(a,a,6,b-a);g.fillRect(b-6,a,6,b-a);
  g.fillStyle='#f2f2f2';for(let t=a+u*1.8;t<b-u*1.8;t+=u*3.2){g.fillRect(t,0,u*1.6,3);g.fillRect(t,h-3,u*1.6,3);g.fillRect(0,t,3,u*1.6);g.fillRect(w-3,t,3,u*1.6)}
  g.fillStyle='#e9c341';const e=a-u*.45;g.fillRect(a,e,b-a,4);g.fillRect(a,b+u*.45-4,b-a,4);g.fillRect(e,a,4,b-a);g.fillRect(b+u*.45-4,a,4,b-a);
  g.fillStyle='#eeeeee';for(const c of[a+u*.3,b-u*1.9])for(let t=u*.3;t<a;t+=u*.9){g.fillRect(t,c,u*.5,u*1.6);g.fillRect(w-t-u*.5,c,u*.5,u*1.6);g.fillRect(c,t,u*1.6,u*.5);g.fillRect(c,h-t-u*.5,u*1.6,u*.5)}});
 const groundM=new THREE.MeshStandardMaterial({map:groundT,roughness:.95}),cellGeo=new THREE.PlaneGeometry(G,G);
 for(const x of BC)for(const z of BC){const m=new THREE.Mesh(cellGeo,groundM);m.rotation.x=-Math.PI/2;m.position.set(x,0,z);m.receiveShadow=true;scene.add(m)}
 const overlay=(x,z,w,d,mat,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y||.02,z);m.receiveShadow=true;scene.add(m);return m};
 // matériaux partagés
 const concM=MAT({color:'#a8a49c'}),slabM=MAT({color:'#b9b5ad'}),stepM=MAT({color:'#d9b44a'}),pillM=MAT({color:'#8e8a83'}),parM=MAT({color:'#c4523a'}),glassM=MAT({color:'#7fb3d1',metalness:.4,roughness:.15});
 const rampM=MAT({map:texRep(ctex(64,64,(g,w,h)=>{g.fillStyle='#9c978e';g.fillRect(0,0,w,h);g.fillStyle='#d9b44a';g.beginPath();g.moveTo(14,48);g.lineTo(32,20);g.lineTo(50,48);g.lineTo(42,48);g.lineTo(32,32);g.lineTo(22,48);g.fill()}),.5,.5)});
 const kickM=MAT({map:texRep(hazT,1,1)});
 const solid=(x,z,w,d,h,y0,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y0+h/2,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);const b=addBox(x,z,w,d,h,'solid',null,y0);b.mesh=m;return b};
 // rampe en coin (on monte dessus à pied ou en véhicule) : up = +1 si elle monte vers +x (ou +z)
 const wedge=(x0,x1,z0,z1,y0,y1,ax,up,mat)=>{const len=ax==='x'?x1-x0:z1-z0,wid=ax==='x'?z1-z0:x1-x0,dh=y1-y0;const sh=new THREE.Shape();sh.moveTo(-len/2,0);sh.lineTo(len/2,0);sh.lineTo(len/2,dh);sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:wid,bevelEnabled:false});geo.translate(0,0,-wid/2);const m=new THREE.Mesh(geo,mat);m.position.set((x0+x1)/2,y0,(z0+z1)/2);m.rotation.y=ax==='x'?(up>0?0:Math.PI):(up>0?-Math.PI/2:Math.PI/2);m.castShadow=true;m.receiveShadow=true;scene.add(m);
  const b=addBox((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,dh,'solid',null,y0);const lo=ax==='x'?[x0,x1]:[z0,z1];Object.assign(b,{ramp:true,ax,a0:up>0?lo[0]:lo[1],a1:up>0?lo[1]:lo[0],y0,y1,mesh:m});return b};
 // façades d'immeubles (fenêtres)
 const facade=(base,win,lit)=>ctex(128,128,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=Math.random()<.25?lit:win;g.fillRect(x*64+12,y*64+14,40,36);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=3;g.strokeRect(x*64+12,y*64+14,40,36);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x*64+14,y*64+16,12,32)}});
 const FAC=[facade('#c9b79c','#3d5566','#ffe9a8'),facade('#9aa7b3','#2f4352','#fff0c0'),facade('#b8735a','#34495a','#ffe3a0'),facade('#d8d2c4','#45606f','#fff4c8'),facade('#6f7c86','#22313c','#ffd98a'),facade('#a3b18a','#33475a','#fff0c0'),facade('#c98f7a','#2f4352','#ffe9a8')];
 const HFAC=[facade('#f2e3c6','#5a7a8c','#fff4c8'),facade('#e8c4b8','#4d6b7a','#fff0c0'),facade('#d6e2c8','#556f7f','#ffe9a8'),facade('#f5f0e6','#4a6a7c','#fff4c8')];
 const roofM=['#b5452f','#8a3b2a','#5a5f66','#a0522d'].map(c=>MAT({color:c})),capM=MAT({color:'#4a4e53'}),acM=MAT({color:'#8d939a',metalness:.4}),grayM=MAT({color:'#55595e'});
 // une seule matière par tour (les fenêtres se répètent grâce aux coordonnées de texture) : beaucoup moins de travail pour la carte graphique
 const FACM=FAC.map(t=>MAT({map:texRep(t,1,1)}));
 const towerGeo=(w,h,d)=>{const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv;for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;if(f===2||f===3)uv.setXY(k,.02,.02);else uv.setXY(k,uv.getX(k)*(f<2?d:w)/4,uv.getY(k)*h/4)}g.clearGroups();return g};
 // maisons et immeubles où l'on peut entrer : une porte, un intérieur meublé ; dans les immeubles, un hall avec un ascenseur jusqu'au toit
 W4.rooms=[];W4.lifts=[];
 const HFACM=HFAC.map(t=>MAT({map:texRep(t,1,1)})),inM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,emissive:'#1e1c1a'}),WT=.25,DW=1.6,DH=2.5;
 const hsh=(x,z,k)=>{const v=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v)},pickH=(a,x,z,k)=>a[Math.floor(hsh(x,z,k)*a.length)];
 // murs d'une boîte creuse (coordonnées locales), avec une porte au milieu de chaque côté demandé ('x-','x+','z-','z+')
 const shell=(w,d,h,doors,T)=>{const a=w/2,b=d/2,P=[];
  const side=(id,u0,u1,mk)=>{if(doors.includes(id)){mk(u0,-DW/2,0,h);mk(DW/2,u1,0,h);mk(-DW/2,DW/2,DH,h)}else mk(u0,u1,0,h)};
  side('x-',-b,b,(u0,u1,y0,y1)=>P.push([-a,-a+T,y0,y1,u0,u1]));side('x+',-b,b,(u0,u1,y0,y1)=>P.push([a-T,a,y0,y1,u0,u1]));
  side('z-',-a+T,a-T,(u0,u1,y0,y1)=>P.push([u0,u1,y0,y1,-b,-b+T]));side('z+',-a+T,a-T,(u0,u1,y0,y1)=>P.push([u0,u1,y0,y1,b-T,b]));return P};
 const solidParts=(x,z,P)=>{for(const[x0,x1,y0,y1,z0,z1]of P)if(x1-x0>.01&&y1-y0>.01&&z1-z0>.01)addBox(x+(x0+x1)/2,z+(z0+z1)/2,x1-x0,z1-z0,y1-y0,'solid',null,y0)};
 const meshAt=(x,y,z,geo,mat)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m};
 // repère « porte devant » : u en largeur, v en profondeur, v = -D/2 côté porte
 const frame=(w,d,door)=>{const sw=door[0]==='x',D=sw?w:d,W=sw?d:w,sg=door[1]==='-'?1:-1;
  const tf=(u,v)=>sw?[sg*v,u]:[u,sg*v];return{W,D,box:(u0,u1,y0,y1,v0,v1,c)=>{const[ax,az]=tf(u0,v0),[bx,bz]=tf(u1,v1);return[Math.min(ax,bx),Math.max(ax,bx),y0,y1,Math.min(az,bz),Math.max(az,bz),c]}}};
 const tower=(x,z,w,d,h,fi,doors)=>{const LH=4.4,T=.3,a=w/2-T,b=d/2-T;doors=doors||['x-','x+','z-','z+'];
  // les étages du haut (plein), posés sur le hall
  const m=new THREE.Mesh(towerGeo(w,h-LH,d),FACM[fi%FACM.length]);m.position.set(x,LH+(h-LH)/2,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);const bx=addBox(x,z,w,d,h-LH,'solid',null,LH);bx.mesh=m;
  const cap=new THREE.Mesh(new THREE.BoxGeometry(w+.4,.4,d+.4),capM);cap.position.set(x,h+.2,z);scene.add(cap);if(h>24){const ac=new THREE.Mesh(new THREE.BoxGeometry(2,1.2,1.6),acM),ox=sr(-w/4,w/4),oz=sr(-d/4,d/4);ac.position.set(x+Math.sign(ox||1)*Math.max(2.3,Math.abs(ox)),h+1,z+Math.sign(oz||1)*Math.max(2.3,Math.abs(oz)));scene.add(ac)}
  // le hall du rez-de-chaussée : murs à portes vitrées
  const sh=shell(w,d,LH,doors,T);solidParts(x,z,sh);meshAt(x,0,z,boxesGeo(sh,4),FACM[fi%FACM.length]);
  const I=[[-a,a,0,.04,-b,b,'#e2ddd2'],[-a,a,LH-.06,LH,-b,b,'#f2efe8']];
  for(const id of doors){const sw=id[0]==='x',sg=id[1]==='-'?-1:1,o=(sw?w:d)/2;// encadrement des portes
   if(sw)I.push([sg*o-.18,sg*o+.18,DH,DH+.25,-DW/2-.15,DW/2+.15,'#2f3b46'],[sg*o-.18,sg*o+.18,0,DH,-DW/2-.15,-DW/2,'#2f3b46'],[sg*o-.18,sg*o+.18,0,DH,DW/2,DW/2+.15,'#2f3b46']);
   else I.push([-DW/2-.15,DW/2+.15,DH,DH+.25,sg*o-.18,sg*o+.18,'#2f3b46'],[-DW/2-.15,-DW/2,0,DH,sg*o-.18,sg*o+.18,'#2f3b46'],[DW/2,DW/2+.15,0,DH,sg*o-.18,sg*o+.18,'#2f3b46'])}
  // ascenseur au milieu (rond bleu en bas, rond bleu sur le toit), lampes, plantes, banc d'accueil
  I.push([-.85,.85,.04,.08,-.85,.85,'#2fc7ff'],[-.55,.55,.08,.1,-.55,.55,'#bff0ff'],[-.85,.85,h+.4,h+.44,-.85,.85,'#2fc7ff'],[-.55,.55,h+.44,h+.46,-.55,.55,'#bff0ff']);
  for(const[px,pz]of[[-.95,-.95],[.95,-.95],[-.95,.95],[.95,.95]])I.push([px-.07,px+.07,0,LH,pz-.07,pz+.07,'#9aa3ad']);
  I.push([-1,1,LH-.4,LH-.06,-1,1,'#c7ced6']);
  for(const[px,pz]of[[-a+.5,-b+.5],[a-.5,b-.5],[-a+.5,b-.5],[a-.5,-b+.5]])I.push([px-.3,px+.3,0,.55,pz-.3,pz+.3,'#8a5a3b'],[px-.38,px+.38,.55,1.35,pz-.38,pz+.38,pickH(['#3f8a3a','#4f9a42','#2f7a33'],px+x,pz+z,1)]);
  for(const[lx,lz]of[[-a/2,-b/2],[a/2,b/2],[-a/2,b/2],[a/2,-b/2]])I.push([lx-.35,lx+.35,LH-.1,LH-.06,lz-.35,lz+.35,'#fff6c8']);
  if(a>3)I.push([-a+.3,-a+.9,0,1.05,-1.4,1.4,'#7a4f33'],[-a+.25,-a+1.05,1.05,1.12,-1.5,1.5,'#d8c49a']);
  meshAt(x,0,z,boxesGeo(I),inM);
  W4.rooms.push({x0:x-a,x1:x+a,z0:z-b,z1:z+b,y1:LH});W4.lifts.push({x,z,y0:0,y1:h});
  for(const[px,pz]of[[-.95,-.95],[.95,-.95],[-.95,.95],[.95,.95]])addBox(x+px,z+pz,.14,.14,LH,'solid');
  return bx};
 const house=(x,z,w,d,h,fi,door)=>{h=Math.max(h,3.6);const T=WT,F=frame(w,d,door),W=F.W,D=F.D,iu=W/2-T,iv=D/2-T,B=F.box;
  const sh=shell(w,d,h,[door],T);solidParts(x,z,sh);meshAt(x,0,z,boxesGeo(sh,3.5),HFACM[fi%HFACM.length]);
  addBox(x,z,w,d,.25,'solid',null,h-.25);
  const r=new THREE.Mesh(new THREE.ConeGeometry((w+.6)/Math.SQRT2,2.4,4),roofM[fi%roofM.length]);r.rotation.y=Math.PI/4;r.scale.set(1,1,(d+.6)/(w+.6));r.position.set(x,h+1.2,z);r.castShadow=true;scene.add(r);
  const wall=pickH(['#f3e3b3','#cfe3f0','#f2c9c9','#d4ecc8','#e6d6f2','#fff1d6'],x,z,2),blank=pickH(['#3d6fd6','#d6453d','#f2b93b','#3db36a','#9a4fd6'],x,z,3),wood='#8a5a3b',I=[];
  // sol, plafond, papier peint
  I.push(B(-iu,iu,0,.04,-iv,iv,'#b98a5a'),B(-iu,iu,h-.3,h-.25,-iv,iv,'#f6f2ea'));
  I.push(B(-iu,-iu+.03,0,h-.3,-iv,iv,wall),B(iu-.03,iu,0,h-.3,-iv,iv,wall),B(-iu,iu,0,h-.3,iv-.03,iv,wall),B(-iu,-DW/2,0,h-.3,-iv,-iv+.03,wall),B(DW/2,iu,0,h-.3,-iv,-iv+.03,wall),B(-DW/2,DW/2,DH,h-.3,-iv,-iv+.03,wall));
  // porte ouverte vers l'intérieur, cadre, paillasson dehors
  I.push(B(DW/2-.08,DW/2,0,DH-.05,-iv,-iv+DW-.1,'#7a3b22'),B(DW/2-.14,DW/2-.08,1.1,1.2,-iv+DW-.25,-iv+DW-.2,'#e8c34a'));
  I.push(B(-DW/2-.15,DW/2+.15,DH,DH+.2,-D/2-.06,-D/2,'#ffffff'),B(-DW/2-.15,-DW/2,0,DH,-D/2-.06,-D/2,'#ffffff'),B(DW/2,DW/2+.15,0,DH,-D/2-.06,-D/2,'#ffffff'),B(-.7,.7,0,.04,-D/2-.7,-D/2,'#6b4a2e'));
  // lit (on rebondit dessus !), oreiller
  const bu0=-iu+.1,bu1=-iu+1.5,bv0=iv-2.3,bv1=iv-.1;I.push(B(bu0,bu1,0,.4,bv0,bv1,wood),B(bu0+.05,bu1-.05,.4,.58,bv0+.05,bv1-.5,blank),B(bu0+.15,bu1-.15,.4,.62,bv1-.45,bv1-.08,'#ffffff'),B(bu0,bu1,0,1.05,bv1-.08,bv1,wood));
  {const c=B(bu0,bu1,0,.58,bv0,bv1);const bb=addBox(x+(c[0]+c[1])/2,z+(c[4]+c[5])/2,c[1]-c[0],c[5]-c[4],.58,'solid');bb.type='tramp'}
  // canapé contre le mur du fond, table basse, télé, tapis, lampe au plafond
  const su1=iu-.1,su0=Math.max(su1-2,bu1+.3);I.push(B(su0,su1,0,.45,iv-.9,iv-.1,blank),B(su0,su1,.45,1,iv-.3,iv-.1,blank),B(su0,su0+.2,.45,.7,iv-.9,iv-.3,blank),B(su1-.2,su1,.45,.7,iv-.9,iv-.3,blank));
  const tu=(su0+su1)/2;I.push(B(tu-.6,tu+.6,.38,.45,iv-2,iv-1.4,wood),B(tu-.1,tu+.1,0,.38,iv-1.8,iv-1.6,wood));
  {const c=B(tu-.6,tu+.6,0,.45,iv-2,iv-1.4);addBox(x+(c[0]+c[1])/2,z+(c[4]+c[5])/2,c[1]-c[0],c[5]-c[4],.45,'solid')}
  if(iv>2.6)I.push(B(tu-.7,tu+.7,0,.5,-iv+.1,-iv+.5,wood),B(tu-.6,tu+.6,.6,1.35,-iv+.25,-iv+.33,'#15181c'),B(tu-.53,tu+.53,.67,1.28,-iv+.33,-iv+.34,'#2d4f6e'),B(tu-.06,tu+.06,.5,.6,-iv+.25,-iv+.33,'#15181c'));
  I.push(B(-1,1,.04,.06,-.6,1,pickH(['#c8323a','#2f6fd6','#e3a73a','#3a9a5a'],x,z,4)),B(-.3,.3,h-.42,h-.3,-.3,.3,'#fff6c8'));
  meshAt(x,0,z,boxesGeo(I),inM);
  W4.rooms.push({x0:x-w/2+T,x1:x+w/2-T,z0:z-d/2+T,z1:z+d/2-T,y1:h-.25})};
 const trunkM=MAT({color:'#6e5a40'}),leafM=['#4f8a3a','#5f9a42','#3f7a33'].map(c=>MAT({color:c})),trunkG=new THREE.CylinderGeometry(.18,.25,3,7),leafG=new THREE.IcosahedronGeometry(1.6,0);
 const cityTree=(x,z,s)=>{s=s||1;const t=new THREE.Mesh(trunkG,trunkM);t.scale.setScalar(s);t.position.set(x,1.5*s,z);t.castShadow=true;scene.add(t);const l=new THREE.Mesh(leafG,pickOneS(leafM));l.scale.setScalar(s*sr(.85,1.2));l.position.set(x,3.6*s,z);l.rotation.y=sr(0,3);l.castShadow=true;scene.add(l);addBox(x,z,.6,.6,3*s,'tree')};
 const carCols=['#d63a2f','#2f6fd6','#f2c94c','#ffffff','#27ae60','#8e44ad'],tireM=MAT({color:'#1b1b1b'}),winM=MAT({color:'#2b3a46',metalness:.4,roughness:.2});
 const car=(x,z,ry)=>{const g=new THREE.Group(),cm=MAT({color:pickOneS(carCols),metalness:.3,roughness:.4});const b=new THREE.Mesh(new THREE.BoxGeometry(1.8,.7,4),cm);b.position.y=.65;g.add(b);const top=new THREE.Mesh(new THREE.BoxGeometry(1.6,.6,2),winM);top.position.set(0,1.3,-.2);g.add(top);for(const[a,c]of[[-.9,1.3],[.9,1.3],[-.9,-1.3],[.9,-1.3]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.25,12),tireM);w.rotation.z=Math.PI/2;w.position.set(a,.33,c);g.add(w)}g.position.set(x,0,z);g.rotation.y=ry;g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g);const r=Math.abs(Math.sin(ry))>.5;addBox(x,z,r?4:1.8,r?1.8:4,1.6,'tree')};
 // immeuble à étages ouvert (on peut monter par l'escalier intérieur jusqu'au toit)
 const H=4,TH=.3,RUN=6,NS=12;
 const rect=(a,b,c,e,y)=>{if(b-a>.05&&e-c>.05)solid((a+b)/2,(c+e)/2,b-a,e-c,TH,y-TH,slabM)};
 const sT=ctex(64,64,(g,w,h)=>{g.fillStyle='#1f5fbf';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 48px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('P',32,35)}),sM=MAT({map:sT});
 const etages=(cx,cz,w,d,n,col)=>{const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,lane=[[z0+.4,z0+2.2],[z0+2.2,z0+4]],sx0=cx-RUN/2,sx1=cx+RUN/2;
  const pm=col?MAT({color:col}):pillM;
  for(const[px,pz]of[[x0+.3,z0+.3],[x1-.3,z0+.3],[x0+.3,z1-.3],[cx,z1-.3],[x1-.3,z1-.3]])solid(px,pz,.6,.6,n*H,0,pm);for(const pz of[cz])for(const px of[x0+.3,x1-.3])solid(px,pz,.6,.6,n*H,0,pm);
  for(let k=1;k<=n;k++){const y=k*H,[hz0,hz1]=lane[(k-1)%2];
   rect(x0,x1,hz1,z1,y);rect(x0,x1,z0,hz0,y);rect(x0,sx0,hz0,hz1,y);rect(sx1,x1,hz0,hz1,y);
   const ph=k===n?1.1:.9;solid(cx,z1-.15,w,.3,ph,y,parM);solid(x0+.15,cz,.3,d,ph,y,parM);solid(x1-.15,cz,.3,d,ph,y,parM);solid(cx-w/4-1,z0+.15,w/2-2,.3,ph,y,parM);solid(cx+w/4+1,z0+.15,w/2-2,.3,ph,y,parM);
   const [lz0,lz1]=lane[(k-1)%2],dir=(k-1)%2?-1:1;for(let i=0;i<NS;i++){const sx=dir>0?sx0+(i+.5)*RUN/NS:sx1-(i+.5)*RUN/NS;solid(sx,(lz0+lz1)/2,RUN/NS,lz1-lz0,(i+1)*H/NS,(k-1)*H,stepM)}}
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),sM);sg.position.set(cx,2.6,z1+.05);scene.add(sg)};
 // parking à rampes : on y monte en voiture, en char ou en quad jusqu'au toit (rampes en lacet, une par étage)
 const garage=(cx,cz,n,col)=>{const hs=9.5,x0=cx-hs,x1=cx+hs,z0=cz-hs,z1=cz+hs,RL=6,LA=[z0+.6,z0+5],LB=[z1-5,z1-.6],pm=col?MAT({color:col}):pillM;
  for(const[px,pz]of[[x0+.4,z0+.4],[x1-.4,z0+.4],[x0+.4,z1-.4],[x1-.4,z1-.4],[x0+.4,cz],[x1-.4,cz],[cx-3,cz],[cx+3,cz]])solid(px,pz,.7,.7,n*H,0,pm);
  for(let k=1;k<=n;k++){const y=k*H,L=k%2?LA:LB,up=k%2?1:-1,ph=k===n?1.1:.9;
   rect(x0,x1,z0,L[0],y);rect(x0,x1,L[1],z1,y);rect(x0,cx-RL,L[0],L[1],y);rect(cx+RL,x1,L[0],L[1],y);
   wedge(cx-RL,cx+RL,L[0],L[1],y-H,y,'x',up,rampM);
   solid(cx,z0+.15,2*hs,.3,ph,y,parM);solid(cx,z1-.15,2*hs,.3,ph,y,parM);solid(x0+.15,cz,.3,2*hs,ph,y,parM);solid(x1-.15,cz,.3,2*hs,ph,y,parM);
   solid(cx,k%2?L[1]+.15:L[0]-.15,2*RL,.3,ph,y,parM);solid(up>0?cx-RL-.15:cx+RL+.15,(L[0]+L[1])/2,.3,L[1]-L[0],ph,y,parM)}
  for(const[sx,sz,ry]of[[cx,z1+.05,0],[cx,z0-.05,Math.PI]]){const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),sM);sg.position.set(sx,2.6,sz);sg.rotation.y=ry;scene.add(sg)}};
 // tremplin dans la rue
 const kicker=(x,z,ax,up)=>{const L=5,W=4.4;if(ax==='x')wedge(x-L/2,x+L/2,z-W/2,z+W/2,0,1.3,'x',up,kickM);else wedge(x-W/2,x+W/2,z-L/2,z+L/2,0,1.3,'z',up,kickM)};
 // héliport
 const hT=ctex(128,128,(g,w,h)=>{g.fillStyle='#5f6b76';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=6;g.beginPath();g.arc(64,64,52,0,7);g.stroke();g.fillStyle='#fff';g.font='bold 70px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',64,68)});
 const pad=(x,y,z)=>{const p=new THREE.Mesh(new THREE.CircleGeometry(3.6,32),new THREE.MeshStandardMaterial({map:hT,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-1}));p.rotation.x=-Math.PI/2;p.position.set(x,y+.02,z);scene.add(p)};
 const grassT=ctex(64,64,(g,w,h)=>{g.fillStyle='#5f8a3e';g.fillRect(0,0,w,h);for(let i=0;i<200;i++){g.fillStyle=Math.random()<.5?'#4f7a33':'#76a04c';g.fillRect(Math.random()*w,Math.random()*h,1,3)}});
 const grassM=new THREE.MeshStandardMaterial({map:texRep(grassT,8,8),polygonOffset:true,polygonOffsetFactor:-1}),grass6=new THREE.MeshStandardMaterial({map:texRep(grassT,3,3),polygonOffset:true,polygonOffsetFactor:-1});
 const waterM=new THREE.MeshStandardMaterial({color:'#5aa0c8',metalness:.3,roughness:.1,polygonOffset:true,polygonOffsetFactor:-2});
 const lotM=new THREE.MeshStandardMaterial({map:ctex(256,256,(g,w,h)=>{g.fillStyle='#45474a';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.2)':'rgba(255,255,255,.06)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.strokeStyle='#eeeeee';g.lineWidth=3;for(let x=14;x<w;x+=38){g.beginPath();g.moveTo(x,6);g.lineTo(x,82);g.moveTo(x,h-6);g.lineTo(x,h-82);g.stroke()}}),roughness:.95,polygonOffset:true,polygonOffsetFactor:-1});
 // ---- le centre (comme avant) ----
 garage(14,14,3,'#8e8a83');etages(-14,14,14,14,5,'#7f8a99');garage(14,-14,2,'#8e8a83');pad(-14,20,16);
 {const f=new THREE.Mesh(new THREE.CylinderGeometry(3,3.2,.7,28),concM);f.position.set(-14,.35,-14);scene.add(f);addBox(-14,-14,5.2,5.2,.7,'solid');const wtr=new THREE.Mesh(new THREE.CircleGeometry(2.7,28),new THREE.MeshStandardMaterial({color:'#5aa0c8',metalness:.3,roughness:.1}));wtr.rotation.x=-Math.PI/2;wtr.position.set(-14,.72,-14);scene.add(wtr);const c=new THREE.Mesh(new THREE.CylinderGeometry(.3,.4,1.8,12),concM);c.position.set(-14,1.6,-14);scene.add(c)
  for(const[x,z]of[[-20,-20],[-8,-20],[-20,-8],[-8,-8]]){overlay(x,z,6,6,grass6);cityTree(x,z,1.3)}}
 let fi=0;for(const[x,z,w,d,h]of[[42,14,14,16,22],[42,-14,16,14,14],[42,-42,14,14,30],[14,-42,16,12,18],[-14,-42,14,12,26],[-42,-42,16,16,16],[-42,-14,14,16,24],[-42,14,12,14,12]])tower(x,z,w,d,h,fi++);
 // piste d'aviation au nord
 {const rw=new THREE.Mesh(new THREE.PlaneGeometry(96,10),new THREE.MeshStandardMaterial({map:ctex(256,32,(g,w,h)=>{g.fillStyle='#2f3134';g.fillRect(0,0,w,h);g.fillStyle='#ffffff';for(let x=6;x<w;x+=24)g.fillRect(x,h/2-2,12,4);g.fillRect(0,2,w,2);g.fillRect(0,h-4,w,2)}),roughness:.95,polygonOffset:true,polygonOffsetFactor:-1}));rw.rotation.x=-Math.PI/2;rw.position.set(0,.02,46);scene.add(rw);
  const hg=new THREE.Mesh(new THREE.CylinderGeometry(6,6,14,24,1,true,0,Math.PI),MAT({color:'#7b8590',metalness:.5,side:THREE.DoubleSide}));hg.rotation.z=Math.PI/2;hg.rotation.y=Math.PI/2;hg.position.set(44,0,40);scene.add(hg);
  const tw=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.4,9,10),concM);tw.position.set(-48,4.5,38);scene.add(tw);addBox(-48,38,2.6,2.6,9,'tree');const top=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2,2,10),glassM);top.position.set(-48,10,38);scene.add(top);
  for(let x=-46;x<=46;x+=8)for(const z of[40.6,51.4]){const l=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),new THREE.MeshBasicMaterial({color:'#ffcc33'}));l.position.set(x,.15,z);scene.add(l)}}
 // ---- tout autour : la ville s'étend (pâtés générés une fois pour toutes) ----
 const SPEC={'70,14':['garage',4],'-70,-42':['garage',3],'-14,70':['garage',2],'98,-70':['garage',5],'70,-42':['park'],'-70,42':['park'],'42,98':['park'],'-42,-98':['park'],'98,42':['park'],'70,70':['lot'],'-98,-14':['lot'],'14,-70':['lot'],'-70,98':['lot'],'-42,70':['houses'],'42,-70':['houses'],'-98,-70':['houses'],'14,98':['houses']};
 const lots=[];
 for(const cx of BC)for(const cz of BC){if(Math.max(Math.abs(cx),Math.abs(cz))<50)continue;let sp=SPEC[cx+','+cz];if(!sp){const r=srnd();sp=r<.62?['tower']:r<.85?['houses']:['lot']}
  if(sp[0]==='garage')garage(cx,cz,sp[1]);
  else if(sp[0]==='park'){overlay(cx,cz,19,19,grassM);for(let i=0;i<7;i++){const a=i/7*6.28+sr(-.2,.2),r=sr(5.5,8);cityTree(cx+Math.cos(a)*r,cz+Math.sin(a)*r,sr(1,1.5))}overlay(cx,cz,6,4,waterM,.03)}
  else if(sp[0]==='lot'){overlay(cx,cz,19,19,lotM);lots.push([cx,cz]);for(const sz of[-6.5,6.5])for(let i=0;i<4;i++)if(srnd()<.6)car(cx-7.2+i*4.8,cz+sz,0)}
  else if(sp[0]==='houses'){let k=0;for(const sx of[-5,5])for(const sz of[-5,5]){const w=sr(5.5,7.5),d=sr(5.5,7.5);house(cx+sx,cz+sz,w,d,sr(3.2,5.2),k +Math.floor(srnd()*4),k%2?(sz<0?'z-':'z+'):(sx<0?'x-':'x+'));k++}cityTree(cx,cz,1.1)}
  else{if(srnd()<.55)tower(cx,cz,sr(13,17),sr(13,17),Math.round(sr(14,48)),fi++);else for(const sx of[-5,5])for(const sz of[-5,5])tower(cx+sx,cz+sz,sr(7,8.5),sr(7,8.5),Math.round(sr(8,26)),fi++,[sx<0?'x-':'x+',sz<0?'z-':'z+'])}}
 // tremplins dans les rues
 kicker(56,-84+14,'z',1);kicker(-56,70,'z',-1);kicker(-70,-56,'x',1);kicker(70,56,'x',-1);kicker(-84,14,'z',1);kicker(98,0,'x',-1);
 // lampadaires (un par tronçon de rue) et feux rouges
 const poleM=MAT({color:'#3a3d42',metalness:.5}),poleG=new THREE.CylinderGeometry(.08,.1,5,6),lampG=new THREE.SphereGeometry(.25,10,8),lampM=new THREE.MeshStandardMaterial({color:'#fff6d0',emissive:'#ffe9a0',emissiveIntensity:.8});
 for(let i=0;i<NB;i++)for(let j=0;j<NB;j++){const c=-A+i*G,t=BC[j],s=(i+j)%2?4.6:-4.6;for(const[x,z]of(i+j)%2?[[c+s,t]]:[[t,c+s]]){if(Math.abs(x)<56&&z>30&&z<58)continue;const p=new THREE.Mesh(poleG,poleM);p.position.set(x,2.5,z);scene.add(p);const l=new THREE.Mesh(lampG,lampM);l.position.set(x,5.1,z);scene.add(l)}}
 for(const[x,z]of[[-4.6,-4.6],[4.6,4.6],[23.4,-4.6],[-23.4,4.6],[4.6,-23.4],[-4.6,23.4]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,3.2,6),poleM);p.position.set(x,1.6,z);scene.add(p);const bx=new THREE.Mesh(new THREE.BoxGeometry(.35,1,.35),MAT({color:'#222'}));bx.position.set(x,3.4,z);scene.add(bx);[['#ff3b30',3.7],['#ffcc00',3.4],['#34c759',3.1]].forEach(([c,y])=>{const L=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:c}));L.position.set(x,y,z+.18);scene.add(L)});addBox(x,z,.2,.2,4,'tree')}
 for(const[x,z,ry]of[[30.8,-18,0],[30.8,-10,0],[-25.2,8,0],[-25.2,20,0],[8,-25.2,Math.PI/2],[-20,-30.8,Math.PI/2],[20,2.8,Math.PI/2],[-30.8,-20,0]])car(x,z,ry);
 // caisses, bidons, trampolines
 for(const[x,z,y]of[[-6,-30,0],[-5,-30,0],[-5.5,-30,1],[6,30,0],[22,-22,0],[22,-21,0],[-22,22,0],[-33,-33,0],[33,30,0],[-10,-10,0],[6,14,4],[21.5,14,8],[-8,8,12],[-34,30,0],[34,-33,0],[66,14,16],[74,14,16],[98,-70,20],[-70,-38,12],[-60,-90,0],[90,60,0],[60,-96,0]])addBox(x,z,1,1,1,'crate',null,y);
 for(const[x,z]of[[-7,-7],[7,-34],[34,7],[-34,-7],[18,-18],[-18,18],[60,60],[-60,-60],[86,-30],[-30,86]])addBox(x,z,.9,.9,1.1,'barrel');
 for(const[x,z]of[[-34,-34],[34,34],[-18,-22],[70,-42],[-70,42]])addBox(x,z,2.4,2.4,.4,'tramp');
 // véhicules : chars, 4x4, quads, hélicoptères, bombardiers
 addTank(-28,-40,0);addTank(28,-40,0,dcamoT);addTank(-84,-70,0);addTank(84,70,Math.PI,dcamoT);
 addJeep(-28,-12,0);addJeep(28,12,Math.PI);addQuad(-3,-14,0);addQuad(3,-14,0);addQuad(-28,10,Math.PI);addQuad(0,28,Math.PI/2);
 addJeep(10,-2,Math.PI/2);addQuad(14,10.5,Math.PI/2);addJeep(56,-28,0);addQuad(-56,56,Math.PI);addJeep(-84,28,0);addQuad(84,-56,0);
 for(const[x,z]of lots){addJeep(x,z,Math.PI/2)}
 {const h=addHeli(-14,16,Math.PI);h.home[3]=20;h.pos.y=20;tankBox(h);placeTank(h)}addHeli(14,46,-Math.PI/2);
 {const h=addHeli(70,14,0);h.home[3]=16;h.pos.y=16;tankBox(h);placeTank(h)}addHeli(-84,84,0);
 addBomber(-30,46,Math.PI/2);addBomber(-12,46,Math.PI/2);
 buildInstances();for(const k in INST)delete INST[k];
 for(const t of W4.tanks)t.g.userData.veh=true;
 // chaque objet fixe appartient à un pâté : à l'affichage, le pâté est posé à la copie la plus proche du joueur
 W4.stat=W4.group.children.filter(o=>!o.userData.veh).map(o=>({o,bx:o.position.x,bz:o.position.z,cx:Math.floor(o.position.x/G)*G+G/2,cz:Math.floor(o.position.z/G)*G+G/2}));
 W4.startCrates=boxes.filter(b=>b.type==='crate'||b.type==='barrel');capG=null}
buildCity();
// ---------- monde 5 : bataille navale (océan sans bord, porte-avions, croiseurs, sous-marins, avions de chasse, lance-missiles) ----------
const W5={name:'mer',group:new THREE.Group(),boxes:[],tanks:[],arena:120,wrap:true,start:{x:23,z:-10,y:5},ramps:[],spawns:[],spots:[],radars:[],lamps:[],gulls:[]};
scene.add(W5.group);W5.group.userData.world=true;
const pFoam=new THREE.MeshBasicMaterial({color:'#f4fbff',side:THREE.DoubleSide});
// éclaboussure (n grand = plongeon bruyant ; quiet = sillage)
function splash(p,n,quiet){burst(new THREE.Vector3(p.x,.15,p.z),n,n>3?pBlue:pFoam,n>3?5:1.6,n>3?1:.6);if(!quiet&&n>=8&&actx){const t=actx.currentTime,s=noise(),f=actx.createBiquadFilter(),g=actx.createGain();f.type='lowpass';f.frequency.value=900;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.0001,t+.5);s.connect(f);f.connect(g);g.connect(actx.destination);s.start(t,rnd(0,.4));s.stop(t+.55)}}
function foghorn(){beep(110,104,.9,'sawtooth',.07);beep(55,52,.9,'square',.05)}
const _numT={};function numT(s){return _numT[s]||(_numT[s]=ctex(128,56,(g,w,h)=>{g.fillStyle='#ffffff';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,h/2+2)}))}
const shine=()=>new THREE.MeshStandardMaterial({color:'#9ccbe8',transparent:true,opacity:.6,metalness:.3,roughness:.1});
const vehOut=(g,ex)=>g.traverse(o=>{if(o.isMesh&&o!==ex){o.castShadow=true;o.receiveShadow=true}});
// avion de chasse (décolle du porte-avions, tire des missiles)
function jetModel(foe){const g=new THREE.Group(),body=MAT({color:foe?'#43474f':'#a3afba',roughness:.45,metalness:.35}),dark=MAT({color:'#2b2f33',roughness:.7}),metal=MAT({color:'#d4d9de',metalness:.5,roughness:.3}),acc=MAT({color:foe?'#d0343c':'#2f6fd6'});
 const fus=new THREE.Mesh(new THREE.CylinderGeometry(.55,.72,6.2,14),body);fus.rotation.x=Math.PI/2;fus.position.set(0,1.35,0);g.add(fus);
 const nose=new THREE.Mesh(new THREE.ConeGeometry(.55,2.2,14),body);nose.rotation.x=Math.PI/2;nose.position.set(0,1.35,4.2);g.add(nose);
 const cock=new THREE.Mesh(new THREE.SphereGeometry(.45,14,8,0,Math.PI*2,0,Math.PI/2),shine());cock.scale.set(1,.9,2.4);cock.position.set(0,1.78,1.9);g.add(cock);
 const wsh=new THREE.Shape();wsh.moveTo(0,1.8);wsh.lineTo(3.8,-1.3);wsh.lineTo(3.8,-2);wsh.lineTo(-3.8,-2);wsh.lineTo(-3.8,-1.3);wsh.closePath();
 const wing=new THREE.Mesh(new THREE.ExtrudeGeometry(wsh,{depth:.12,bevelEnabled:false}),body);wing.rotation.x=Math.PI/2;wing.position.set(0,1.3,-.3);g.add(wing);
 for(const sx of[-1,1]){const rd=new THREE.Mesh(new THREE.CircleGeometry(.4,16),acc);rd.rotation.x=-Math.PI/2;rd.position.set(sx*2.3,1.31,-1.3);g.add(rd);
  const fin=new THREE.Mesh(new THREE.BoxGeometry(.1,1.4,1.2),body);fin.position.set(sx*.55,2.1,-2.6);fin.rotation.z=sx*-.3;g.add(fin);
  const st=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,.9),body);st.position.set(sx*1.05,1.35,-2.9);g.add(st);
  const ms=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1.4,8),metal);ms.rotation.x=Math.PI/2;ms.position.set(sx*2.5,1.02,-.6);g.add(ms);
  const mt=new THREE.Mesh(new THREE.ConeGeometry(.09,.25,8),acc);mt.rotation.x=Math.PI/2;mt.position.set(sx*2.5,1.02,.22);g.add(mt);
  const ml=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.7,6),metal);ml.position.set(sx*1.1,.65,-.6);g.add(ml);const mw=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.18,12),dark);mw.rotation.z=Math.PI/2;mw.position.set(sx*1.1,.25,-.6);g.add(mw)}
 {const ng=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.7,6),metal);ng.position.set(0,.65,2.6);g.add(ng);const nw=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.16,12),dark);nw.rotation.z=Math.PI/2;nw.position.set(0,.22,2.6);g.add(nw)}
 const noz=new THREE.Mesh(new THREE.CylinderGeometry(.5,.45,.5,14),dark);noz.rotation.x=Math.PI/2;noz.position.set(0,1.35,-3.3);g.add(noz);
 const fl=new THREE.Mesh(new THREE.ConeGeometry(.4,1.6,12),new THREE.MeshBasicMaterial({color:'#ffb347',transparent:true,opacity:.8}));fl.rotation.x=-Math.PI/2;fl.position.set(0,1.35,-4.3);fl.visible=false;g.add(fl);
 const turret=new THREE.Group();turret.position.set(0,1,2);g.add(turret);const cannonG=new THREE.Group();turret.add(cannonG);
 vehOut(g,fl);return{g,turret,cannonG,wheels:[],rotor:{rotation:{y:0}},tailRotor:new THREE.Object3D(),flame:fl,mats:[body,dark,metal],orig:[body.color.clone(),dark.color.clone(),metal.color.clone()]}}
// croiseur (navire de guerre : tourelle à l'avant, missiles)
function cruiserModel(foe){const g=new THREE.Group(),hullM=MAT({color:foe?'#3e434a':'#7a848d',roughness:.6,metalness:.2}),deckM=MAT({color:foe?'#2e3237':'#5c646b'}),dark=MAT({color:'#24282c'}),metal=MAT({color:'#a9b1b8',metalness:.5,roughness:.35}),acc=MAT({color:foe?'#d0343c':'#e8e8e8'});
 const sh=new THREE.Shape();sh.moveTo(-1.9,6.2);sh.lineTo(1.9,6.2);sh.lineTo(1.9,-3);sh.quadraticCurveTo(1.6,-5.6,0,-7);sh.quadraticCurveTo(-1.6,-5.6,-1.9,-3);sh.closePath();
 const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:2.3,bevelEnabled:false}),[deckM,hullM]);hull.rotation.x=-Math.PI/2;hull.position.y=-.9;g.add(hull);
 const sup=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.7,3.2),hullM);sup.position.set(0,2.25,-.6);g.add(sup);
 const brg=new THREE.Mesh(new THREE.BoxGeometry(2.2,.9,1.6),hullM);brg.position.set(0,3.55,.1);g.add(brg);const win=new THREE.Mesh(new THREE.BoxGeometry(2.24,.3,1.64),dark);win.position.set(0,3.65,.1);g.add(win);
 const mast=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,2.6,8),metal);mast.position.set(0,5.2,-.5);g.add(mast);const yard=new THREE.Mesh(new THREE.BoxGeometry(1.8,.06,.06),metal);yard.position.set(0,5.6,-.5);g.add(yard);
 const radar=new THREE.Group();radar.position.set(0,6.5,-.5);g.add(radar);radar.add(new THREE.Mesh(new THREE.BoxGeometry(1.4,.35,.08),metal));
 const fun=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.4,1.4),hullM);fun.position.set(0,3.4,-2.6);g.add(fun);const ftop=new THREE.Mesh(new THREE.BoxGeometry(1.25,.25,1.45),dark);ftop.position.set(0,4.2,-2.6);g.add(ftop);
 const ml=new THREE.Mesh(new THREE.BoxGeometry(1.6,.8,1.6),hullM);ml.position.set(0,1.8,-4.6);g.add(ml);for(const[a,b]of[[-.4,-.2],[.4,-.2],[-.4,.2],[.4,.2]]){const c=new THREE.Mesh(new THREE.CircleGeometry(.16,10),acc);c.position.set(a,1.8+b,-3.79);g.add(c)}
 for(const sx of[-1,1]){const t=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.65),new THREE.MeshBasicMaterial({map:numT(foe?'X 13':'D 61'),transparent:true}));t.position.set(sx*1.92,.75,1.5);t.rotation.y=sx*Math.PI/2;g.add(t)}
 const turret=new THREE.Group();turret.position.set(0,1.4,3.2);g.add(turret);const tb=new THREE.Mesh(new THREE.CylinderGeometry(.8,.9,.7,12),hullM);tb.position.y=.35;turret.add(tb);
 const cannonG=new THREE.Group();cannonG.position.set(0,.45,.8);turret.add(cannonG);for(const sx of[-.22,.22]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,2,10),dark);c.rotation.x=Math.PI/2;c.position.set(sx,0,1);cannonG.add(c)}
 vehOut(g);return{g,turret,cannonG,wheels:[],radar,mats:[hullM,deckM,metal],orig:[hullM.color.clone(),deckM.color.clone(),metal.color.clone()]}}
// sous-marin (plonge, remonte, tire des torpilles)
function subModel(foe){const g=new THREE.Group(),hullM=MAT({color:foe?'#3b2a2a':'#2e3a46',roughness:.5,metalness:.3}),dark=MAT({color:'#1b1f23'}),acc=MAT({color:foe?'#d0343c':'#f2c94c'}),metal=MAT({color:'#8a939c',metalness:.6,roughness:.35});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,7,18),hullM);body.rotation.x=Math.PI/2;body.position.y=.15;g.add(body);
 const bow=new THREE.Mesh(new THREE.SphereGeometry(.85,18,12),hullM);bow.scale.set(1,1,1.6);bow.position.set(0,.15,3.5);g.add(bow);
 const st=new THREE.Mesh(new THREE.ConeGeometry(.85,2.4,18),hullM);st.rotation.x=-Math.PI/2;st.position.set(0,.15,-4.7);g.add(st);
 const sail=new THREE.Mesh(new THREE.BoxGeometry(.7,1.6,2.2),hullM);sail.position.set(0,1.6,1);g.add(sail);const sc=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,2.2,12),hullM);sc.rotation.x=Math.PI/2;sc.position.set(0,2.4,1);g.add(sc);
 const peri=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.2,6),metal);peri.position.set(0,3.2,1.4);g.add(peri);
 const pl=new THREE.Mesh(new THREE.BoxGeometry(2.4,.07,.55),hullM);pl.position.set(0,1.9,1.2);g.add(pl);
 for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(.06,1.1,.8),hullM);f.position.set(0,.15,-5.1);f.rotation.z=i*Math.PI/2;f.translateY(.55);g.add(f)}
 const prop=new THREE.Group();prop.position.set(0,.15,-6);g.add(prop);for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.6,.05),metal);b.rotation.z=i*Math.PI*2/5;b.translateY(.3);prop.add(b)}
 const band=new THREE.Mesh(new THREE.CylinderGeometry(.87,.87,.3,18,1,true),acc);band.rotation.x=Math.PI/2;band.position.set(0,.15,-2);g.add(band);
 const turret=new THREE.Group();turret.position.set(0,.15,4);g.add(turret);const cannonG=new THREE.Group();turret.add(cannonG);
 vehOut(g);return{g,turret,cannonG,wheels:[],prop,mats:[hullM,dark,metal],orig:[hullM.color.clone(),dark.color.clone(),metal.color.clone()]}}
// lance-missiles fixe (sur le pont du porte-avions)
function lanceurModel(){const g=new THREE.Group(),body=MAT({color:'#6d7780',roughness:.6,metalness:.3}),dark=MAT({color:'#24282c'}),red=MAT({color:'#e5484d'}),metal=MAT({color:'#a9b1b8',metalness:.5,roughness:.35});
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.05,.6,14),dark);base.position.y=.3;g.add(base);const post=new THREE.Mesh(new THREE.CylinderGeometry(.25,.3,.6,10),metal);post.position.y=.9;g.add(post);
 const turret=new THREE.Group();turret.position.set(0,1.35,-.8);g.add(turret);const cannonG=new THREE.Group();cannonG.rotation.x=-.3;turret.add(cannonG);
 cannonG.add(new THREE.Mesh(new THREE.BoxGeometry(1.7,1,2.2),body));
 for(const[a,b]of[[-.42,-.24],[.42,-.24],[-.42,.24],[.42,.24]]){const c=new THREE.Mesh(new THREE.CircleGeometry(.2,12),dark);c.position.set(a,b,1.11);cannonG.add(c);const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.25,10),red);tip.rotation.x=Math.PI/2;tip.position.set(a,b,1.05);cannonG.add(tip)}
 const seat=new THREE.Mesh(new THREE.BoxGeometry(.6,.15,.6),dark);seat.position.set(-1.2,.8,-.6);g.add(seat);
 vehOut(g);return{g,turret,cannonG,wheels:[],mats:[body,dark,metal],orig:[body.color.clone(),dark.color.clone(),metal.color.clone()]}}
function addJet(x,z,yaw,y,foe){const m=jetModel(foe);m.kind='jet';m.hw=2.4;m.hl=3.8;const t=addVehicle(m,x,z,yaw,10);t.tAlt=0;t.rotorV=0;t.roll=0;t.side=1;t.foe=!!foe;if(y){t.home[3]=y;t.pos.y=y;tankBox(t);placeTank(t)}return t}
function addCruiser(x,z,yaw,foe){const m=cruiserModel(foe);m.kind='cruiser';m.hw=1.9;m.hl=6.6;m.bh=3.2;const t=addVehicle(m,x,z,yaw,16);t.roll=0;t.foe=!!foe;return t}
function addSub(x,z,yaw,foe){const m=subModel(foe);m.kind='sub';m.hw=.9;m.hl=5;m.bh=2.6;const t=addVehicle(m,x,z,yaw,10);t.roll=0;t.tAlt=0;t.foe=!!foe;return t}
function addLanceur(x,z,yaw,y){const m=lanceurModel();m.kind='lanceur';m.hw=1;m.hl=1.2;m.bh=2;const t=addVehicle(m,x,z,yaw,8);t.home[3]=y;t.pos.y=y;tankBox(t);placeTank(t);return t}
function navMissile(t,tg,own,up){t.cannonG.getWorldPosition(v3);const wy=t.yaw+(t.tyaw||0),fx=Math.sin(wy),fz=Math.cos(wy);const o=v3.clone().add(new THREE.Vector3(fx*1.4,.4,fz*1.4));let dir=new THREE.Vector3(fx,up||.1,fz).normalize();if(tg)dir=tg.clone().sub(o).normalize();const v=dir.multiplyScalar(own==='e'?18:30);
 const m=rocketProto.clone();m.scale.setScalar(1.3);m.position.copy(o);m.lookAt(o.clone().add(v));scene.add(m);
 const s={m,pos:o,vel:v,own,dmg:own==='e'?1:6,grav:0,splash:own==='e'?3:4.2,life:own==='e'?3.5:4,r:.28,shared:true,kind:'missile',rocket:true,boomEnd:true};if(own==='p'){s.owner=player;s.homing=lastAimBot}shots.push(s);whoosh();t.recoil=.25}
const torpProto=(()=>{const g=new THREE.Group(),M=new THREE.MeshStandardMaterial({color:'#3b4148',roughness:.5,metalness:.4});const b=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,1.1,10),M);b.rotation.x=Math.PI/2;g.add(b);const n=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshStandardMaterial({color:'#f2c94c'}));n.position.z=.55;g.add(n);return g})();
function torpedo(t,own,T){const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw);const o=new THREE.Vector3(t.pos.x+fx*(t.hl+1),.3,t.pos.z+fz*(t.hl+1));let dir=new THREE.Vector3(fx,0,fz);if(T){dir.set(wrapD(T.x-o.x),0,wrapD(T.z-o.z));if(dir.lengthSq()<.01)dir.set(fx,0,fz);dir.normalize()}const v=dir.multiplyScalar(own==='e'?13:20);
 const m=torpProto.clone();m.position.copy(o);m.lookAt(o.clone().add(v));scene.add(m);
 const s={m,pos:o,vel:v,own,dmg:own==='e'?1:8,grav:0,splash:own==='e'?3:4.5,life:4.5,r:.3,shared:true,kind:'torp',rocket:true,boomEnd:true,torp:true};if(own==='p'){s.owner=player;s.homing=lastAimBot}shots.push(s);beep(220,90,.4,'sine',.08);splash(o,8,true)}
// conduite des navires (croiseur, sous-marin) et du lance-missiles par le joueur
function driveNav(t,dt,D){const P=player,f=input.fwd,K=t.kind,SUB=K==='sub',L=K==='lanceur';
 if(L){t.yaw-=input.turn*1.5*dt+input.look;t.speed=0}
 else{const k0=.35+Math.min(1,Math.abs(t.speed)/5)*.65;t.yaw-=input.turn*(SUB?1.4:1.05)*k0*dt+input.look;
  const target=f*(f>0?(SUB?11:13):4.5);t.speed+=(target-t.speed)*Math.min(1,dt*.9);
  const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw),k=Math.min(1,dt*1.6);t.vx=(t.vx||0)+(fx*t.speed-(t.vx||0))*k;t.vz=(t.vz||0)+(fz*t.speed-(t.vz||0))*k;t.pos.x+=t.vx*dt;t.pos.z+=t.vz*dt;
  const ox=t.pos.x,oz=t.pos.z;collideCircle(t.pos,SUB?1.5:2.3,2,.1);if(Math.hypot(wrapD(t.pos.x-ox),wrapD(t.pos.z-oz))>.03&&Math.abs(t.speed)>3){t.speed*=.5;clank()}
  if(SUB){if(input.cy>0)t.tAlt=Math.max(-3.5,t.tAlt-2.2*dt);if(input.held.jump||input.cy<0)t.tAlt=Math.min(0,t.tAlt+2.2*dt)}
  const y0=t.pos.y;t.pos.y+=((SUB?t.tAlt:0)-t.pos.y)*Math.min(1,dt*2);if(SUB&&(y0>-.6)!==(t.pos.y>-.6)){splash(t.pos,10);beep(t.pos.y<y0?500:200,t.pos.y<y0?150:600,.5,'sine',.06)}
  const bob=SUB&&t.pos.y<-1?0:Math.sin(menuT*1.6+t.home[0])*.03;t.pitch+=((-t.speed*.004+bob)-t.pitch)*Math.min(1,dt*3);t.roll+=((input.turn*.07*Math.min(1,Math.abs(t.speed)/5))-t.roll)*Math.min(1,dt*2);
  if(t.prop)t.prop.rotation.z+=t.speed*dt*3;
  if(Math.abs(t.speed)>2&&t.pos.y>-.8&&Math.random()<.6)splash({x:t.pos.x-fx*t.hl+rnd(-.6,.6),z:t.pos.z-fz*t.hl+rnd(-.6,.6)},1,true);
  for(const b of bots){if(b.dead||b.tank||!b.swim)continue;const dx=wrapD(b.pos.x-t.pos.x),dz=wrapD(b.pos.z-t.pos.z),lz=dx*fx+dz*fz,lx=dx*fz-dz*fx;if(Math.abs(lx)<t.hw+.3&&Math.abs(lz)<t.hl+.3&&Math.abs(t.speed)>2&&t.pos.y>-1.5)squishBot(b)}}
 const tg=aimTarget();if(K==='cruiser'){let want=0;if(tg){want=Math.atan2(tg.x-t.pos.x,tg.z-t.pos.z)-t.yaw;want=Math.atan2(Math.sin(want),Math.cos(want))}t.tyaw+=(want-t.tyaw)*Math.min(1,dt*4)}
 t.reload-=dt;t.recoil=Math.max(0,t.recoil-dt*1.2);
 if(input.held.fire&&t.reload<=0){if(SUB){t.reload=D.inv?.6:1.1;torpedo(t,'p',tg);vib(player,.6,.3,200)}else{t.reload=D.inv?.3:L?.5:.7;navMissile(t,tg,'p',L?.28:.1);vib(player,.65,.45,180)}}
 if(input.pressed.jump&&!SUB)foghorn();
 tankBox(t);placeTank(t);engineSet(Math.abs(t.speed)*.6);P.pos.copy(t.pos);P.yaw=t.yaw;P.vy=0;P.onGround=true}
function navPrompt(t){const E='Descendre : B (E)';return t.kind==='sub'?'A ou C haut (Espace) remonte · C bas (Maj) plonge · Tir : torpilles · '+E+(t.pos.y<-1?' · sous l\'eau':''):t.kind==='cruiser'?'Tir : missiles · Saut = corne de brume · '+E:t.kind==='lanceur'?'Tourne pour viser · Tir : missiles · '+E:E+' · Saut = klaxon'}
// navires conduits par les méchants : ils tournent autour du joueur et tirent
function botDriveNav(b,dt,D){const t=b.tank,SUB=t.kind==='sub',P=nearestPlayer(t.pos),dx=wrapD(P.pos.x-t.pos.x),dz=wrapD(P.pos.z-t.pos.z),dist=Math.max(.01,Math.hypot(dx,dz));
 if(t.orb==null){t.orb=rnd(0,6.28);t.side=Math.random()<.5?-1:1}t.orb+=dt*.15*t.side;const R=dist>45?0:16,tx=dx+Math.cos(t.orb)*R,tz=dz+Math.sin(t.orb)*R;
 let dy=Math.atan2(tx,tz)-t.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
 if(t.rev>0){t.rev-=dt;t.speed+=(-4-t.speed)*Math.min(1,dt*2);t.yaw-=Math.sign(dy||1)*.8*dt}
 else{t.yaw+=clamp(dy,-1,1)*(SUB?1:.75)*dt;const want=Math.hypot(tx,tz)<4?3:Math.abs(dy)>1.6?4:SUB?8.5:7.5;t.speed+=(want-t.speed)*Math.min(1,dt*.8)}
 const fx=Math.sin(t.yaw),fz=Math.cos(t.yaw);t.pos.x+=fx*t.speed*dt;t.pos.z+=fz*t.speed*dt;
 t.box.dead=true;collideCircle(t.pos,SUB?1.5:2.3,2,.1);t.box.dead=false;vehPush(t);
 t.stuckT+=dt;if(t.stuckT>1.5){if(Math.hypot(wrapD(t.last.x-t.pos.x),wrapD(t.last.z-t.pos.z))<1.2&&t.rev<=0)t.rev=1.6;t.last.copy(t.pos);t.stuckT=0}
 t.reload-=dt;if(SUB)t.tAlt=t.reload>1.5&&dist>10?-2.6:0;const y0=t.pos.y;t.pos.y+=((SUB?t.tAlt:0)-t.pos.y)*Math.min(1,dt*1.5);if(SUB&&(y0>-.6)!==(t.pos.y>-.6))splash(t.pos,10,true);
 t.pitch+=((Math.sin(menuT*1.6+t.home[0])*.03)-t.pitch)*Math.min(1,dt*3);t.roll=Math.sin(menuT*1.1+t.home[1])*.025;if(t.prop)t.prop.rotation.z+=t.speed*dt*3;
 if(t.speed>2&&t.pos.y>-.8&&Math.random()<.5)splash({x:t.pos.x-fx*t.hl,z:t.pos.z-fz*t.hl},1,true);
 if(!SUB){let tw=Math.atan2(dx,dz)-t.yaw;tw=Math.atan2(Math.sin(tw),Math.cos(tw));t.tyaw+=(tw-t.tyaw)*Math.min(1,dt*3)}
 t.recoil=Math.max(0,t.recoil-dt*1.2);
 if(t.reload<=0&&dist<36&&P.ko<=0){t.reload=rnd(3,4.5)*D.rate;if(SUB){if(P.pos.y<1.5)torpedo(t,'e',{x:t.pos.x+dx,z:t.pos.z+dz})}else navMissile(t,new THREE.Vector3(t.pos.x+dx,P.pos.y+.8,t.pos.z+dz),'e')}
 tankBox(t);placeTank(t);b.pos.copy(t.pos);b.yaw=t.yaw;seatFig(t,b.F);b.F.group.scale.setScalar(.6);
 b.flash-=dt;flashFig(b.F,b.flash>0?.9:0);b.bar.position.set(t.pos.x,Math.max(t.pos.y,0)+(SUB?3.4:5),t.pos.z);const k=Math.max(.001,1-t.botHits/3);b.fg.scale.x=k;b.fg.center.x=.5/k}
// avion de chasse conduit par un méchant : passages au-dessus du joueur, missiles quand il est en face
function botDriveJet(b,dt,D){const t=b.tank,P=nearestPlayer(t.pos),dx=wrapD(P.pos.x-t.pos.x),dz=wrapD(P.pos.z-t.pos.z),dist=Math.max(.01,Math.hypot(dx,dz));
 if(t.pass==null)t.pass=0;t.pass-=dt;let dy=Math.atan2(dx,dz)-t.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));if(t.pass<=0)t.yaw+=clamp(dy,-1,1)*1.2*dt;if(dist<10)t.pass=2.2;
 t.speed+=(17-t.speed)*Math.min(1,dt*1.5);t.pos.x+=Math.sin(t.yaw)*t.speed*dt;t.pos.z+=Math.cos(t.yaw)*t.speed*dt;
 t.orb=(t.orb||0)+dt;t.tAlt=13+Math.sin(t.orb)*3;const gh=groundAt(t.pos.x,t.pos.z,1.6,99).h;t.pos.y+=(Math.max(t.tAlt,gh+5)-t.pos.y)*Math.min(1,dt*1.2);bound(t.pos,0);
 t.pitch+=(0-t.pitch)*Math.min(1,dt*2);t.roll+=((-clamp(dy,-1,1)*.6*(t.pass>0?0:1))-t.roll)*Math.min(1,dt*2);
 t.reload-=dt;if(t.reload<=0&&dist<40&&dist>8&&P.ko<=0&&Math.abs(dy)<.35){t.reload=rnd(2.2,3.2)*D.rate;heliFire(t,new THREE.Vector3(t.pos.x+dx,P.pos.y+.8,t.pos.z+dz),'e')}
 tankBox(t);placeTank(t);b.pos.copy(t.pos);b.yaw=t.yaw;seatFig(t,b.F);b.F.group.scale.setScalar(.6);
 b.flash-=dt;flashFig(b.F,b.flash>0?.9:0);b.bar.position.set(t.pos.x,t.pos.y+3.4,t.pos.z);const k=Math.max(.001,1-t.botHits/3);b.fg.scale.x=k;b.fg.center.x=.5/k}
// un méchant qui nage vers un joueur posé sur un navire passe par la rampe la plus pratique
function seaRamp(b,P){let best=null,bs=1e9;for(const R of W5.ramps){const s=Math.hypot(wrapD(R.fx-b.pos.x),wrapD(R.fz-b.pos.z))+Math.hypot(wrapD(P.pos.x-R.tx),wrapD(P.pos.z-R.tz));if(s<bs){bs=s;best=R}}return best}
// certains méchants arrivent directement en hélicoptère, en avion, en croiseur ou en sous-marin (pris dans la flotte ennemie)
function seaVehSpawn(b,x,z){const pool=tanks.filter(t=>t.foe&&!t.driver&&!t.bot&&(!t.res||t.res.dead)&&t.hp>0&&players.every(Q=>Math.hypot(wrapD(t.pos.x-Q.pos.x),wrapD(t.pos.z-Q.pos.z))>45));if(!pool.length)return false;
 const t=pickOne(pool),air=AIR(t.kind);if(!air&&groundAt(x,z,3,99).h>.01)return false;
 const Q=nearestPlayer({x,z});t.pos.set(x,air?(t.kind==='jet'?14:9):0,z);t.yaw=Math.atan2(wrapD(Q.pos.x-x),wrapD(Q.pos.z-z));t.speed=t.kind==='jet'?15:0;t.vx=t.vz=0;t.tAlt=0;t.orb=null;b.pos.copy(t.pos);boardTank(b,t);tankBox(t);placeTank(t);return true}
function buildSea(){
 capG=W5.group;boxes=W5.boxes;tanks=W5.tanks;ARENA=W5.arena;INSIDE=true;for(const k in INST)delete INST[k];seedR=5151;
 // l'eau : un grand plan qui suit le joueur ; vagues et reflets se répètent tous les 40 m, donc on ne voit jamais de raccord
 const tile=(g,w,h,fn)=>{for(const ox of[-w,0,w])for(const oy of[-h,0,h])fn(ox,oy)};
 const waterT=ctex(256,256,(g,w,h)=>{const gd=g.createLinearGradient(0,0,w,h);gd.addColorStop(0,'#2a78ad');gd.addColorStop(.5,'#2f86b9');gd.addColorStop(1,'#2a78ad');g.fillStyle='#2c7fb3';g.fillRect(0,0,w,h);
  for(let i=0;i<80;i++){const x=Math.random()*w,y=Math.random()*h,r=rnd(10,38),c=Math.random()<.55?`rgba(150,210,240,${rnd(.25,.5)})`:`rgba(18,74,120,${rnd(.25,.45)})`,lw=rnd(1.5,4);tile(g,w,h,(ox,oy)=>{g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.ellipse(x+ox,y+oy,r,r*.35,0,Math.PI*1.1,Math.PI*1.9);g.stroke()})}},40);
 const glintT=ctex(256,256,(g,w,h)=>{for(let i=0;i<90;i++){const x=Math.random()*w,y=Math.random()*h,r=rnd(3,10),a=rnd(.35,.8),lw=rnd(1,2.2);tile(g,w,h,(ox,oy)=>{g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=lw;g.beginPath();g.arc(x+ox,y+oy,r,Math.PI*1.15,Math.PI*1.85);g.stroke()})}},32);
 const wGeo=new THREE.PlaneGeometry(320,320,64,64);wGeo.rotateX(-Math.PI/2);
 const water=new THREE.Mesh(wGeo,new THREE.MeshStandardMaterial({map:waterT,roughness:.3,metalness:.15,transparent:true,opacity:.9,side:THREE.DoubleSide}));water.renderOrder=-2;water.receiveShadow=true;water.userData.nostat=true;scene.add(water);
 const glint=new THREE.Mesh(wGeo,new THREE.MeshBasicMaterial({map:glintT,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));glint.renderOrder=-1;glint.position.y=.03;water.add(glint);
 W5.water=water;W5.glintT=glintT;W5.waterT=waterT;W5.wGeo=wGeo;W5.wBase=Float32Array.from(wGeo.attributes.position.array);
 // matériaux partagés
 const grayM=MAT({color:'#7a848d',roughness:.6,metalness:.2}),darkM=MAT({color:'#30353a'}),metalM=MAT({color:'#a9b1b8',metalness:.5,roughness:.35}),yellowM=MAT({color:'#f2c94c'});
 const rampM=MAT({map:texRep(ctex(64,64,(g,w,h)=>{g.fillStyle='#5a6067';g.fillRect(0,0,w,h);g.fillStyle='#f2c94c';g.beginPath();g.moveTo(14,48);g.lineTo(32,20);g.lineTo(50,48);g.lineTo(42,48);g.lineTo(32,32);g.lineTo(22,48);g.fill()}),.5,.5)});
 const skull=(g,x,y,s)=>{g.save();g.translate(x,y);g.rotate(Math.PI);g.strokeStyle='#f2f2f2';g.lineWidth=s*.22;g.lineCap='round';g.beginPath();g.moveTo(-s,-s*.6);g.lineTo(s,s*1.5);g.moveTo(s,-s*.6);g.lineTo(-s,s*1.5);g.stroke();g.fillStyle='#f2f2f2';g.beginPath();g.arc(0,0,s*.75,0,7);g.fill();g.fillRect(-s*.45,s*.4,s*.9,s*.5);g.fillStyle='#202226';g.beginPath();g.arc(-s*.3,-s*.05,s*.2,0,7);g.arc(s*.3,-s*.05,s*.2,0,7);g.fill();g.beginPath();g.moveTo(0,s*.15);g.lineTo(-s*.1,s*.35);g.lineTo(s*.1,s*.35);g.fill();g.restore()};
 // porte-avions : 18 m de large, 66 m de pont + la proue ; on monte par les rampes (à pied, en nageant) ; avions et hélicos posés sur le pont
 const carrier=(cx,cz,rot,foe)=>{
  const T=(x,z)=>rot?[cx+z,cz-x]:[cx+x,cz+z],YAW=rot?Math.PI/2:0;
  const box=(x,z,w,d,h,y0,type)=>{const[X,Z]=T(x,z);return addBox(X,Z,rot?d:w,rot?w:d,h,type||'solid',null,y0)};
  const grp=new THREE.Group();grp.position.set(cx,0,cz);grp.rotation.y=YAW;scene.add(grp);
  const hullM=MAT({color:foe?'#3d4148':'#6f7a84',roughness:.7,metalness:.15}),topM=MAT({color:foe?'#33363b':'#50565d'});
  const sh=new THREE.Shape();sh.moveTo(-9,33);sh.lineTo(9,33);sh.lineTo(9,-33);sh.lineTo(5,-40);sh.lineTo(-5,-40);sh.lineTo(-9,-33);sh.closePath();
  const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:7.5,bevelEnabled:false}),[topM,hullM]);hull.rotation.x=-Math.PI/2;hull.position.y=-2.5;hull.castShadow=hull.receiveShadow=true;grp.add(hull);
  const stripe=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false}),MAT({color:foe?'#8a1f24':'#9b2a2a'}));stripe.rotation.x=-Math.PI/2;stripe.position.y=-.15;stripe.scale.set(1.006,1.004,1);grp.add(stripe);
  const U=8,deckT=ctex(144,528,(g,w,h)=>{g.fillStyle=foe?'#3a3d43':'#4d5259';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.15)':'rgba(255,255,255,.05)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}
   const L=foe?'#d0343c':'#f2f2f2',Y=foe?'#d0343c':'#f2c94c';g.fillStyle=L;for(let y=8;y<h;y+=28){g.fillRect(4,y,3,16);g.fillRect(w-7,y,3,16)}
   for(let y=20;y<h-20;y+=36)g.fillRect(11*U-2,y,4,20);g.strokeStyle=Y;g.lineWidth=3;g.beginPath();g.moveTo(6.5*U,h);g.lineTo(6.5*U,0);g.moveTo(15.5*U,h);g.lineTo(15.5*U,0);g.stroke();
   g.font='bold 28px sans-serif';g.textAlign='center';g.textBaseline='middle';for(const z of[-18,20]){const x=5*U,y=(z+33)*U;g.strokeStyle=Y;g.lineWidth=3;g.beginPath();g.arc(x,y,3*U,0,7);g.stroke();g.save();g.translate(x,y);g.rotate(Math.PI);g.fillStyle=L;g.fillText('H',0,1);g.restore()}
   g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.strokeRect(13*U,30*U,4.5*U,8*U);
   g.save();g.translate(11*U,2*U);g.rotate(Math.PI);g.fillStyle=L;g.font='bold 52px sans-serif';g.fillText(foe?'66':'13',0,0);g.restore();if(foe)skull(g,9*U,46*U,26)});
  const deck=new THREE.Mesh(new THREE.PlaneGeometry(18,66),MAT({map:deckT,roughness:.9,polygonOffset:true,polygonOffsetFactor:-1}));deck.rotation.x=-Math.PI/2;deck.position.y=5.01;deck.receiveShadow=true;grp.add(deck);
  for(const sx of[-1,1]){const n=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.9),new THREE.MeshBasicMaterial({map:numT(foe?'66':'13'),transparent:true}));n.position.set(sx*9.02,3,25);n.rotation.y=sx*Math.PI/2;grp.add(n)}
  box(0,0,18,66,5,0);box(0,36.5,10,7,5,0);
  // l'île (tour de contrôle) côté tribord, avec radar qui tourne
  const islT=ctex(64,128,(g,w,h)=>{g.fillStyle=foe?'#3e4249':'#7b858e';g.fillRect(0,0,w,h);g.fillStyle='#1d2a33';g.fillRect(0,14,w,14);for(let y=44;y<h-10;y+=22)for(let x=6;x<w;x+=14)g.fillRect(x,y,7,6)});
  const isl=new THREE.Mesh(new THREE.BoxGeometry(3.4,7,12),[MAT({map:texRep(islT,2,1)}),MAT({map:texRep(islT,2,1)}),hullM,hullM,MAT({map:islT}),MAT({map:islT})]);isl.position.set(-7.3,8.5,5);isl.castShadow=isl.receiveShadow=true;grp.add(isl);box(-7.3,5,3.4,12,7,5);
  const brg=new THREE.Mesh(new THREE.BoxGeometry(3.8,1.4,5),hullM);brg.position.set(-7.3,12.7,7);brg.castShadow=true;grp.add(brg);const bw=new THREE.Mesh(new THREE.BoxGeometry(3.84,.5,5.04),darkM);bw.position.set(-7.3,12.8,7);grp.add(bw);
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,5,8),metalM);mast.position.set(-7.3,15.9,4);grp.add(mast);const yard=new THREE.Mesh(new THREE.BoxGeometry(3,.08,.08),metalM);yard.position.set(-7.3,16.8,4);grp.add(yard);
  const radar=new THREE.Group();radar.position.set(-7.3,18.5,4);grp.add(radar);radar.add(new THREE.Mesh(new THREE.BoxGeometry(2.4,.5,.1),metalM));W5.radars.push(radar);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),new THREE.MeshBasicMaterial({color:'#ff3b30'}));lamp.position.set(-7.3,18.9,4);grp.add(lamp);W5.lamps.push(lamp);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),new THREE.MeshBasicMaterial({map:foe?ctex(64,40,(g,w,h)=>{g.fillStyle='#16181b';g.fillRect(0,0,w,h);skull(g,w/2,h/2-2,9)}):ctex(64,40,(g,w,h)=>{g.fillStyle='#2f6fd6';g.fillRect(0,0,w/3,h);g.fillStyle='#fff';g.fillRect(w/3,0,w/3,h);g.fillStyle='#e5484d';g.fillRect(2*w/3,0,w/3,h)}),side:THREE.DoubleSide}));flag.position.set(-6.3,17.6,4);flag.rotation.y=Math.PI/2;grp.add(flag);
  // rampes : à l'arrière (large) et sur chaque flanc
  const wedgeL=(x0,x1,z0,z1,y0,y1,ax,up)=>{const len=ax==='x'?x1-x0:z1-z0,wid=ax==='x'?z1-z0:x1-x0,dh=y1-y0;const s2=new THREE.Shape();s2.moveTo(-len/2,0);s2.lineTo(len/2,0);s2.lineTo(len/2,dh);s2.closePath();const geo=new THREE.ExtrudeGeometry(s2,{depth:wid,bevelEnabled:false});geo.translate(0,0,-wid/2);const m=new THREE.Mesh(geo,rampM);m.position.set((x0+x1)/2,y0,(z0+z1)/2);m.rotation.y=ax==='x'?(up>0?0:Math.PI):(up>0?-Math.PI/2:Math.PI/2);m.castShadow=m.receiveShadow=true;grp.add(m);
   const[ax0,az0]=T(x0,z0),[ax1,az1]=T(x1,z1),X0=Math.min(ax0,ax1),X1=Math.max(ax0,ax1),Z0=Math.min(az0,az1),Z1=Math.max(az0,az1),wax=rot?(ax==='x'?'z':'x'):ax,wup=rot&&ax==='x'?-up:up;
   const b=addBox((X0+X1)/2,(Z0+Z1)/2,X1-X0,Z1-Z0,dh,'solid',null,y0);const lo=wax==='x'?[X0,X1]:[Z0,Z1];Object.assign(b,{ramp:true,ax:wax,a0:wup>0?lo[0]:lo[1],a1:wup>0?lo[1]:lo[0],y0,y1});return b};
  const ramp=(x0,x1,z0,z1,up,foot,top)=>{wedgeL(x0,x1,z0,z1,0,5,'z',up);const[fx,fz]=T(...foot),[tx,tz]=T(...top);W5.ramps.push({fx,fz,tx,tz})};
  ramp(-5,5,-47,-33,1,[0,-48.5],[0,-31]);ramp(9,12,4,20,1,[10.5,2.5],[7.5,20.5]);ramp(-12,-9,-28,-12,-1,[-10.5,-10.5],[-7.5,-28.5]);
  // matériel sur le pont
  const tug=(x,z)=>{const[X,Z]=T(x,z);const m=new THREE.Mesh(new THREE.BoxGeometry(1.4,1,2.2),yellowM);m.position.set(x,5.5,z);m.castShadow=true;grp.add(m);box(x,z,1.4,2.2,1,5)};tug(7,12);tug(-4,30);
  for(const[x,z,y]of[[7.5,0,5],[7.5,1,5],[7.5,.5,6],[-2,-12,5],[8,-12,5]])box(x,z,1,1,1,y,'crate');
  for(const[x,z]of[[-6,-9],[7.5,-14]]){const[X,Z]=T(x,z);addBox(X,Z,.9,.9,1.1,'barrel',null,5)}
  // véhicules : avions sur la piste, hélicos sur leurs cercles, lance-missiles aux coins
  const veh=(fn,x,z,yaw,...a)=>{const[X,Z]=T(x,z);return fn(X,Z,yaw+YAW,...a)};
  veh(addJet,4.5,-24,0,5,foe);veh(addJet,-.5,-24,0,5,foe);
  for(const[x,z]of[[-4,-18],[-4,20]]){const h=veh(addHeli,x,z,0);h.home[3]=5;h.pos.y=5;h.foe=foe;tankBox(h);placeTank(h)}
  if(!foe)for(const[x,z,y]of[[7.5,-30,0],[-7.5,-30,0],[7.5,29,0],[-6.5,29,0]])veh(addLanceur,x,z,y,5);
  else{const h=veh(addHeli,5,10,0);h.home[3]=5;h.pos.y=5;h.foe=true;tankBox(h);placeTank(h)}
  for(const[x,z]of[[3,12],[-2,26],[6,-30],[-6,-26]]){const[X,Z]=T(x,z);W5.spawns.push([X,Z,5])}
 };
 carrier(24,0,0,false);carrier(-40,92,1,true);
 // navires du joueur, à l'eau près du porte-avions ; flotte ennemie près de l'autre porte-avions
 addCruiser(0,-14,0);addCruiser(48,-30,Math.PI);addSub(6,-42,0);addSub(44,12,0);
 addCruiser(-30,70,Math.PI/2,true);addCruiser(-66,70,Math.PI/2,true);addSub(-20,113,-Math.PI/2,true);addSub(-62,113,-Math.PI/2,true);
 // radeaux avec des armes, bidons qui flottent, bouées qui clignotent
 const W=['grenades','jetpack','calf','explo','tomates','laser','lqp','grenades','confettis','jetpack'];
 [[-30,-40],[62,44],[-62,0],[80,-70],[-92,48],[40,-92],[-10,58],[100,12],[-72,-80],[86,96]].forEach(([x,z],i)=>{addBox(x,z,3.2,3.2,.4,'wood');W5.spots.push({x,z,y:.4,w:W[i]});addBox(x+3,z+1,.9,.9,1.1,'barrel')});
 const buoyR=MAT({color:'#e5484d'}),buoyG=MAT({color:'#27ae60'});
 for(const[x,z,c]of[[0,-60,0],[48,-60,1],[-20,20,0],[70,0,1],[-50,-50,0],[20,60,1],[100,-30,0],[-100,-20,1],[60,90,0],[-90,90,1],[30,-110,0],[-110,60,1]]){const g=new THREE.Group(),M=c?buoyG:buoyR;const b=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,1,12),M);b.position.y=.3;g.add(b);const cone=new THREE.Mesh(new THREE.ConeGeometry(.35,.9,10),M);cone.position.y=1.25;g.add(cone);const l=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshBasicMaterial({color:c?'#7dff6a':'#ff5a4a'}));l.position.y=1.85;g.add(l);W5.lamps.push(l);g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g);addBox(x,z,1,1,1.6,'solid')}
 // mouettes (elles tournent au-dessus du joueur)
 {const gm=new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide}),wg=new THREE.PlaneGeometry(.9,.24).translate(.45,0,0);for(let i=0;i<7;i++){const g=new THREE.Group();const bd=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),gm);bd.scale.set(1,1,2.2);g.add(bd);const ws=[];for(const s of[-1,1]){const pv=new THREE.Group(),w=new THREE.Mesh(wg,gm);w.rotation.x=-Math.PI/2;if(s<0)w.rotation.y=Math.PI;pv.add(w);g.add(pv);ws.push([pv,s])}g.userData.nostat=true;scene.add(g);W5.gulls.push({g,ws,r:sr(10,30),h:sr(12,20),a:sr(0,6.28),sp:sr(.2,.4)*(srnd()<.5?-1:1)})}}
 // points d'apparition des méchants : dans l'eau tout autour (ils nagent) + sur les ponts
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*32+8,z=j*32-8;if(groundAt(x,z,5,99).h>0)continue;W5.spawns.push([x,z])}
 W5.spots.push({x:20,z:-8,y:5,w:'explo'},{x:26,z:-8,y:5,w:'lqp'},{x:23,z:-4,y:5,w:'calf'},{x:26,z:-4,y:5,w:'flamme'},{x:23,z:-8,y:5,w:'trounoir'},{x:30,z:-2,y:5,w:'jetpack'},{x:21,z:-2,y:5,w:'grenades'},{x:18,z:-4,y:5,w:'pexp'},{x:29,z:-6,y:5,w:'noel'},{x:24,z:14,y:5,w:'laser'},{x:28,z:26,y:5,w:'tomates'},{x:-40,z:92,y:5,w:'calf'},{x:-20,z:90,y:5,w:'grenades'});
 buildInstances();for(const k in INST)delete INST[k];
 for(const t of W5.tanks)t.g.userData.veh=true;
 // chaque objet fixe est posé à la copie la plus proche du joueur (les morceaux d'un même navire restent ensemble)
 W5.stat=W5.group.children.filter(o=>!o.userData.veh&&!o.userData.nostat).map(o=>({o,bx:o.position.x,bz:o.position.z,cx:o.position.x,cz:o.position.z}));
 W5.startCrates=boxes.filter(b=>b.type==='crate'||b.type==='barrel');capG=null}
// vagues, reflets, radars, lumières, mouettes
function updateSeaFx(dt,t){if(curWorld!=='mer'||!W5.water)return;const a=W5.wGeo.attributes.position.array,B=W5.wBase,k=.157;
 for(let i=0;i<a.length;i+=3){const x=B[i],z=B[i+2];a[i+1]=Math.sin(x*k+t*1.1)*.13+Math.sin(z*k*2+t*1.4)*.08+Math.sin((x+z)*k+t*.8)*.06}
 W5.wGeo.attributes.position.needsUpdate=true;W5.wGeo.computeVertexNormals();W5.waterT.offset.x=(t*.012)%1;W5.waterT.offset.y=(t*.008)%1;W5.glintT.offset.x=(-t*.02)%1;W5.glintT.offset.y=(t*.015)%1;
 for(const r of W5.radars)r.rotation.y+=dt*1.2;const on=Math.sin(t*3)>0;for(const l of W5.lamps)l.visible=on;
 const c=W5.water.position;for(const G of W5.gulls){G.a+=G.sp*dt;G.g.position.set(c.x+Math.cos(G.a)*G.r,G.h+Math.sin(t+G.r)*.6,c.z+Math.sin(G.a)*G.r);G.g.rotation.y=-G.a+(G.sp>0?0:Math.PI);for(const[pv,s]of G.ws)pv.rotation.z=s*Math.sin(t*7+G.r)*.5}}
// sous l'eau : brouillard bleu
function seaView(cam){if(curWorld!=='mer')return;const C=W_CFG.mer,u=cam.position.y<-.05;scene.fog.color.set(u?'#0e5470':C.fog);scene.fog.near=u?1:C.fn;scene.fog.far=u?32:C.ff;scene.background.set(u?'#0e5470':C.sky)}
buildSea();
// avions de chasse sur toutes les cartes (B pour monter, A moteur, stick pour l'assiette)
for(const[W,L]of[[W1,[[0,14,0],[20,17,0]]],[W2,[[-31,-17,0],[25,-17,0]]],[W3,[[0,-44,0],[28,-42,Math.PI/2]]],[W4,[[-36,54,Math.PI/2],[0,54,Math.PI/2]]]]){capG=W.group;boxes=W.boxes;tanks=W.tanks;for(const[x,z,y]of L){const t=addJet(x,z,y);t.g.userData.veh=true}}
capG=null;boxes=W5.boxes;tanks=W5.tanks;
window.__veh=()=>tanks.map(t=>[t.kind,+t.pos.x.toFixed(1),+t.pos.y.toFixed(1),+t.pos.z.toFixed(1),!!t.driver,!!t.bot,t.hp]);window.__vehTP=(x,z,yaw)=>{const t=player&&player.tank;if(t){t.pos.x=x;t.pos.z=z;if(yaw!=null)t.yaw=yaw;t.vx=t.vz=0}};window.__para=()=>players.map(P=>[!!P.para,+P.pos.y.toFixed(1)]);window.__spawn=n=>{const ch=chars.find(c=>c.name===n);if(ch)spawnBot(ch)};window.__sap=d=>{const P=player,L=bots.filter(b=>!b.dead&&b.ch.snow);if(d)for(const b of L)b.pos.set(P.pos.x+Math.sin(P.yaw)*d,b.pos.y,P.pos.z+Math.cos(P.yaw)*d);return{sap:L.map(b=>+b.hp.toFixed(2)),glisse:+(P.slipT||0).toFixed(1)}};window.__nulos=()=>bots.filter(b=>!b.dead&&b.ch.roll).map(b=>[+b.pos.x.toFixed(1),+b.pos.z.toFixed(1),!!b.roll]);window.__boardHeli=()=>{const b=bots.find(b=>!b.dead&&!b.tank),t=tanks.find(t=>t.kind==='heli'&&!t.bot&&!t.driver);if(b&&t){if(b.goTank){b.goTank.res=null;b.goTank=null}b.pos.copy(t.pos);boardTank(b,t)}};
const W_CFG={jungle:{sky:'#a9bba3',fog:'#93a88d',fn:20,ff:62,hemi:['#d8ead0','#3a4526',.85],sun:['#ffe7b5',1.15]},snow:{sky:'#cfdce8',fog:'#dfe8f0',fn:32,ff:100,hemi:['#ffffff','#9fb4c8',1.0],sun:['#fff6ea',1.3]},ville:{sky:'#c8d2db',fog:'#c8d2db',fn:30,ff:100,hemi:['#f2f4f8','#6b6f75',.95],sun:['#fff3e0',1.35]},mer:{sky:'#9ec9e6',fog:'#b4d2e6',fn:40,ff:118,hemi:['#eaf4ff','#2f6f96',1.0],sun:['#fff4e0',1.4]},desert:{sky:'#bcd3e6',fog:'#e3cfa3',fn:40,ff:100,hemi:['#fff4de','#b08850',.95],sun:['#fff0d0',1.45]}};
let curWorld=store.get('grib.world','jungle'),muted=false;
function setWorld(n){curWorld=n==='desert'||n==='snow'||n==='ville'||n==='mer'?n:'jungle';const W=curWorld==='desert'?W2:curWorld==='snow'?W3:curWorld==='ville'?W4:curWorld==='mer'?W5:W1,C=W_CFG[curWorld];W1.group.visible=W===W1;W2.group.visible=W===W2;W3.group.visible=W===W3;W4.group.visible=W===W4;W5.group.visible=W===W5;boxes=W.boxes;tanks=W.tanks;startCrates=W.startCrates;spotDefs=W.spots;spawnPts=W.spawns;P0=W.start;ARENA=W.arena;WCUR=W;WRAP=W.wrap?2*W.arena:0;for(const c of cams){c.far=W.wrap?Math.round(C.ff*1.2):300;c.updateProjectionMatrix()}
 scene.background.set(C.sky);scene.fog.color.set(C.fog);scene.fog.near=C.fn;scene.fog.far=C.ff;hemi.color.set(C.hemi[0]);hemi.groundColor.set(C.hemi[1]);hemi.intensity=C.hemi[2];sun.color.set(C.sun[0]);sun.intensity=C.sun[1];ambience()}
function ambience(){if(window.__jg)__jg.gain.value=(!muted&&curWorld==='jungle')?.05:0;if(window.__wg)__wg.gain.value=(!muted&&(curWorld==='desert'||curWorld==='snow'||curWorld==='ville'||curWorld==='mer'))?.07:0}
setWorld(curWorld);


function startReload(){const P=player,a=P.ammo[P.cur],d=WD[P.cur];if(P.reloadT>0||a.mag>=d.mag||a.res<=0)return;P.reloadT=d.reload;SFX.reload()}
function finishReload(){const P=player,a=P.ammo[P.cur],d=WD[P.cur];const take=Math.min(d.mag-a.mag,a.res);a.mag+=take;if(a.res!==Infinity)a.res-=take;SFX.reload()}
function switchWeapon(to){const P=player;const i=P.inv.indexOf(P.cur);P.cur=to||P.inv[(i+1)%P.inv.length];P.reloadT=0;P.fireT=.15;placeGun();SFX.pick()}
function hurtPlayer(P){P=P||player;if(P.inv0>0||state!=='play'||P.ko>0)return;if(DIFF[diff].inv){P.inv0=.4;vib(P,.15,.4,110);beep(900,1500,.08,'sine',.05);burst(P.pos.clone().setY(P.pos.y+1),10,pBlue,3,.8);return}P.hp--;P.inv0=1.1;shake=.4;SFX.hurt();vib(P,P.hp<=0?1:.85,P.hp<=0?1:.75,P.hp<=0?700:320);renderHearts(P);const h=P.hud.hurt;h.classList.add('on');setTimeout(()=>h.classList.remove('on'),120);if(P.hp<=0){if(players.length>1){P.ko=6;P.sizeT=1;banner('Joueur '+(P.idx+1)+' KO !',true);renderHearts(P);if(players.every(Q=>Q.ko>0))gameOver()}else gameOver()}}
function gameOver(){setState('over');$('#overS').textContent=players.length>1?`Score ${score} · vous avez atteint la vague ${wave} ensemble.`:`Score ${score} · tu as atteint la vague ${wave}.`;burst(player.pos.clone().setY(1),60,null,7)}

const v3=new THREE.Vector3();
// ascenseurs des immeubles de la ville : rester une seconde sur le rond bleu, en bas (hall) ou en haut (toit)
function liftStep(P,dt){const W=curWorld==='ville'?W4:null;if(!W||!W.lifts)return;let on=null,top=false;
 for(const L of W.lifts)if(Math.hypot(wrapD(P.pos.x-L.x),wrapD(P.pos.z-L.z))<.9){if(Math.abs(P.pos.y-L.y0)<.35){on=L;top=false}else if(Math.abs(P.pos.y-L.y1)<.6){on=L;top=true}}
 if(!on){P.liftT=0;P.liftLock=false;return}if(P.liftLock||!P.onGround)return;
 if(!P.liftT){banner(top?'Ascenseur : on redescend…':'Ascenseur : on monte sur le toit…',true);beep(520,780,.35,'sine',.05)}
 P.liftT=(P.liftT||0)+dt;if(P.liftT>1){P.pos.y=top?on.y0:on.y1;P.vy=0;P.liftLock=true;P.liftT=0;beep(780,1170,.3,'sine',.06)}}
function updatePlayer(P,dt){
 const D=DIFF[diff];
 if(input.pressed.pause){setState('pause');return}
 const wd=WD[P.cur],am=P.ammo[P.cur];let f=input.fwd;
 // changer de vue (1re / 3e personne), à pied comme dans un véhicule
 if(input.pressed.view)toggleView(P);
 if(P.tank)driveTank(P.tank,dt,D);else{
 // tourner
 if(P.turnT>0){P.turnT-=dt;const k=1-Math.max(0,P.turnT)/.3;P.yaw=P.turnFrom+Math.PI*(k*k*(3-2*k))}else P.yaw-=input.turn*2.7*dt+input.look;
 // avancer / reculer
 const sp=(f>0?6.8:4.4)*Math.sqrt(P.size)*(P.gumT>0?.55:1)*(P.swim?.55:1),fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),st=input.strafe*5.2*Math.sqrt(P.size);
 {const vx=fx*f*sp-fz*st,vz=fz*f*sp+fx*st;if(onIce(P.pos)||P.slipT>0){const k=Math.min(1,dt*1.3);P.vx=(P.vx||0)+(vx-(P.vx||0))*k;P.vz=(P.vz||0)+(vz-(P.vz||0))*k}else{P.vx=vx;P.vz=vz}P.pos.x+=P.vx*dt;P.pos.z+=P.vz*dt}collideCircle(P.pos,.45,1.7);
 liftStep(P,dt);
 // saut
 P.coy-=dt;if(input.pressed.jump&&(P.onGround||P.coy>0)){P.vy=(P.swim?6:9.4)*Math.sqrt(P.size);P.onGround=false;P.coy=0;SFX.jump()}
 if(P.jet){/* jetpack illimité : jamais à court de carburant, plafond très haut */const thr=input.held.jump&&!(P.onGround&&P.vy<=0)&&P.pos.y<120;P.fuel=100;if(thr){P.vy=Math.min(P.vy+40*dt,7.5);P.onGround=false;jetSound(P,dt);vibHold(P,.12,.38);if(Math.random()<.5)puff(new THREE.Vector3(P.pos.x-Math.sin(P.yaw)*.3*P.size,P.pos.y+.3*P.size,P.pos.z-Math.cos(P.yaw)*.3*P.size))}else if(P.onGround)P.fuel=Math.min(100,P.fuel+30*dt);P.jp.userData.flames.visible=thr;P.jp.userData.flames.scale.y=thr?rnd(.7,1.3):1}
 P.vy-=25*dt;if(P.para){if(P.vy<-3.5)P.vy=-3.5;if(P.onGround){P.para=false;if(P.chute)P.chute.visible=false}}const y0=P.pos.y;P.pos.y+=P.vy*dt;const g=groundAt(P.pos.x,P.pos.z,.45,P.onGround?Math.max(P.pos.y,y0):P.pos.y);
 if(P.vy>0&&P.pos.y>y0){const c=ceilAt(P.pos.x,P.pos.z,.45,y0+1.7,P.pos.y+1.7);if(c!=null){P.pos.y=Math.max(y0,c-1.7);P.vy=0}}
 if(P.pos.y<=g.h){const fall=P.vy;P.pos.y=g.h;if(fall<-8){const k=-fall-8;vib(P,Math.min(1,.25+k/16),Math.min(.6,.15+k/25),Math.min(280,90+k*12))}if(curWorld==='mer'&&!g.box&&fall<-5)splash(P.pos,fall<-12?28:14);if(g.box&&g.box.type==='tramp'&&fall<-1){P.vy=15.5;P.onGround=false;SFX.bounce();P.squash=.3}else{if(fall<-6)P.squash=.2;P.vy=0;P.onGround=true;P.coy=.12}}else{if(P.onGround)P.coy=.12;P.onGround=false;if(!P.para&&P.vy<-10)vibHold(P,0,Math.min(.5,.12+(-P.vy-10)/30))}
 P.swim=curWorld==='mer'&&!g.box&&P.pos.y<.05;
 // armes
 P.fireT-=dt;
 if(P.reloadT>0){P.reloadT-=dt;if(P.reloadT<=0)finishReload()}
 if(input.pressed.switch&&P.inv.length>1)switchWeapon();
 if(P.fps&&input.lookY)P.pitch=clamp(P.pitch-input.lookY,-.9,.8);
 // 1re personne, comme GoldenEye : C haut / C bas lèvent ou baissent la tête
 if(P.fps&&input.cy)P.pitch=clamp(P.pitch-input.cy*1.5*dt,-.9,.8);
 if(wd.melee){if(input.held.fire&&P.fireT<=0){swing();P.fireT=wd.rate}}
 else if(input.held.fire&&P.fireT<=0&&P.reloadT<=0){if(am.mag>0){fire();if(!D.inv)am.mag--;P.fireT=wd.rate;if(am.mag===0&&am.res>0)startReload()}else if(am.res>0)startReload();else if(input.pressed.fire){SFX.empty();banner('Plus de munitions !',true)}}
 }
 // ramasser
 let near=null;for(const s of spots){if(!s.active)continue;if(!P.tank&&Math.hypot(s.x-P.pos.x,s.z-P.pos.z)<1.9&&Math.abs(s.y-P.pos.y)<1.2)near=s}
 let nearT=null;if(!P.tank)for(const t of tanks)if(t.hp>0&&!t.bot&&Math.hypot(P.pos.x-clamp(P.pos.x,t.box.min.x,t.box.max.x),P.pos.z-clamp(P.pos.z,t.box.min.z,t.box.max.z))<1.7&&Math.abs(P.pos.y-t.pos.y)<1.8)nearT=t;
 HUD().prompt.textContent=P.tank?(AIR(P.tank.kind)?((P.tank.kind==='bomber'||P.tank.kind==='jet')?(P.tank.landed&&P.tank.speed<(P.tank.kind==='jet'?12:8)?'A (Espace) : moteur, pour rouler et décoller · ':'A : moteur · ')+'stick haut : monter, stick bas : descendre · ':'A ou C haut (Espace) monte · C bas (Maj) descend · ')+(P.tank.landed?'B (E) : sortir':(P.tank.kind==='bomber'?'Tir : bombes · ':P.tank.kind==='jet'?'Tir : missiles · ':'')+'B (E) : parachute · '+Math.round(P.tank.pos.y)+' m'):NAV(P.tank.kind)?navPrompt(P.tank):'Descendre : B (E) · Saut = klaxon'):nearT?('Monter : '+VEH[nearT.kind])+' : B (E)':'';
 let acted=false;if(input.pressed.pickup){if(P.tank){exitTank();acted=true}else if(nearT){enterTank(nearT);acted=true}}
 if(near&&near.w==='jetpack'){giveJetpack(P);banner('Jetpack ! Garde Saut appuyé pour voler',true);SFX.pick();near.active=false;near.t=20;scene.remove(near.g)}
 else if(near){const w=near.w;if(!P.inv.includes(w)){P.inv.push(w);P.inv.sort((a,b)=>WORDER.indexOf(a)-WORDER.indexOf(b));P.ammo[w]={mag:WD[w].mag,res:WD[w].mag*2};SFX.pick();banner(WD[w].name+' : dans ton arsenal (L pour la prendre)',true)}/* on garde l'arme en main : la nouvelle va dans l'arsenal */else{P.ammo[w].res+=WD[w].mag*2;SFX.pick();banner(WD[w].name+' : munitions',true)}near.active=false;near.t=20;scene.remove(near.g)}
 for(let i=items.length-1;i>=0;i--){const it=items[i];
  if(Math.hypot(it.m.position.x-P.pos.x,it.m.position.z-P.pos.z)<1.2&&Math.abs(it.y-P.pos.y)<1.3){if(it.type==='heart'){if(P.hp>=P.maxHp)continue;P.hp++;renderHearts(P)}else{for(const w of P.inv)if(P.ammo[w].res!==Infinity)P.ammo[w].res+=WD[w].mag}SFX.pick();scene.remove(it.m);items.splice(i,1);continue}
  }
 P.sizeTimer-=dt;if(P.sizeTimer<=0)P.sizeT=1;P.size+=(P.sizeT-P.size)*Math.min(1,dt*5);
 P.inv0-=dt;P.vis=P.inv0>0?Math.floor(P.inv0*14)%2===0:true;P.F.group.visible=P.vis;
 // animation figurine
 const moving=Math.abs(f)>.05||Math.abs(input.turn)>.05;P.walk+=dt*(moving?11:0);
 animFig(P.F,P.walk,moving&&P.onGround?Math.max(Math.abs(f),.4):0,P.squash,P.onGround);P.squash=Math.max(0,P.squash-dt);
 P.F.group.position.copy(P.pos);P.F.group.rotation.y=P.yaw;if(P.swim&&!P.tank){P.F.group.position.y-=.95*P.size-Math.sin(menuT*3+P.idx)*.06;if(moving&&Math.random()<dt*8)splash(P.pos,1,true)}if(P.tank){const t=P.tank;seatFig(t,P.F);P.F.pivot.rotation.z=0;P.F.pivot.position.y=0}P.F.group.scale.setScalar(P.size*(P.tank?.6:1));P.recoil=Math.max(0,P.recoil-dt);if(P.gun.userData.spin){P.spinV=Math.max(0,(P.spinV||0)+(input.held.fire?60:-40)*dt);P.spinV=Math.min(P.spinV,30);P.gun.userData.spin.rotation.z+=P.spinV*dt}if(P.cur==='sabre'){P.swing=Math.max(0,P.swing-dt);const k=1-P.swing/.3;P.gun.rotation.set(P.swing>0?-.6*Math.sin(k*Math.PI):0,P.swing>0?1.4-2.8*(1-(1-k)*(1-k)):0,P.swing>0?-.5*Math.sin(k*Math.PI):0)}else{P.gun.rotation.set(0,0,0);P.gun.position.z=.32-P.recoil}
 // HUD
 HUD().score.innerHTML=`${score}<small>Vague ${wave} · ${bots.length+spawnQ} méchant${bots.length+spawnQ>1?'s':''}</small>`;
 if(P.tank)tankHUD();else{HUD().wname.textContent=wd.name;HUD().wammo.innerHTML=wd.melee?'∞<span> coupe tout</span>':D.inv?'∞<span> illimité</span>':`${am.mag}<span> / ${am.res===Infinity?'∞':am.res}</span>`;const wk=WD[P.cur].img||WD[P.cur].thumb,wsrc=wk?KID[wk]:'';if(HUD().wimg.dataset.k!==P.cur){HUD().wimg.dataset.k=P.cur;HUD().wimg.setAttribute('src',wsrc)}
 HUD().rbar.style.width=P.reloadT>0?(100*(1-P.reloadT/wd.reload))+'%':'0';}
 const inv=P.inv.map(w=>`<span class="${w===P.cur?'on':''}">${WD[w].name.split(' ')[0]}</span>`).join('');if(HUD().winv.dataset.v!==inv){HUD().winv.dataset.v=inv;HUD().winv.innerHTML=inv}
 P.hud.fuel.classList.toggle('on',!!P.jet);if(P.jet)P.hud.fuelBar.style.width=P.fuel+'%';
 P.slipT=(P.slipT||0)-dt;P.gumT-=dt;if(P.gumT<=0&&P.gumMesh){P.F.group.remove(P.gumMesh);P.gumMesh=null}
 const tg=aimTarget();HUD().reticle.classList.toggle('lock',!!tg);
}
function update(dt){
 for(const P of players){player=P;input=P.in;if(P.ko>0){P.ko-=dt;renderHearts(P);P.F.pivot.rotation.x=-1.35;P.F.group.scale.setScalar(1);if(P.ko<=0)revive(P);continue}updatePlayer(P,dt);if(state!=='play')break}
 player=players[0];input=inAll;if(state!=='play')return;
 globalUpdate(dt)}
function globalUpdate(dt){const D=DIFF[diff];
 for(const s of spots){if(!s.active){s.t-=dt;if(s.t<=0){s.active=true;scene.add(s.g)}continue}s.g.rotation.y+=dt*1.6;s.g.position.y=s.y+.8+Math.sin(menuT*3)*.12}
 for(let i=items.length-1;i>=0;i--){const it=items[i];it.t-=dt;it.m.rotation.y+=dt*2;it.m.position.y=it.y+.45+Math.sin(menuT*4+i)*.1;if(it.t<=0){scene.remove(it.m);items.splice(i,1)}}
 // vagues
 if(spawnQ>0){waveT-=dt;if(waveT<=0&&bots.length<8){spawnBot();spawnQ--;waveT=.9}}
 else if(!bots.length){waveT-=dt;if(waveT<=0){if(wave>0){score+=50*wave}nextWave();waveT=1.4}}
 // bots
 bots=bots.filter(b=>!b.dead);for(const b of bots)updateBot(b,dt,D);updateTanks(dt);
 // tirs
 const had=bots.length;updateShots(dt);updateHoles(dt);
 if(had&&!spawnQ&&bots.every(b=>b.dead)){waveT=2.6;setTimeout(()=>{if(state==='play')banner('Bravo !')},400)}
}
function animFig(F,w,amt,sq,onG){F.pivot.rotation.z=Math.sin(w)*.13*amt;F.pivot.position.y=Math.abs(Math.sin(w))*.14*amt;const s=sq>0?1-Math.sin(sq/.3*Math.PI)*.18:1;F.pivot.scale.set(2-s,s,1)}
function updateBot(b,dt,D){
 if(b.tank){(b.tank.kind==='bomber'?botDriveBomber:b.tank.kind==='jet'?botDriveJet:NAV(b.tank.kind)?botDriveNav:b.tank.kind==='heli'?botDriveHeli:b.tank.kind==='tank'?botDriveTank:botDriveJeep)(b,dt,D);return}
 if(b.roll){rollStep(b,dt);return}
 if(b.tanker&&!b.goTank&&wave>=1&&!((b.goCool=(b.goCool||0)-dt)>0)){let best=null,bd=26;for(const t of tanks){if(t.kind==='lanceur'||t.driver||t.bot||t.hp<=0||(t.res&&t.res!==b&&!t.res.dead))continue;const d=Math.hypot(t.pos.x-b.pos.x,t.pos.z-b.pos.z);if(d<bd){bd=d;best=t}}if(best){b.goTank=best;best.res=b;b.goD=1e9;b.goT=0;b.goFail=0}}
 const P=nearestPlayer(b.pos),dx=wrapD(P.pos.x-b.pos.x),dz=wrapD(P.pos.z-b.pos.z),dist=Math.hypot(dx,dz);let mx=0,mz=0,moving=false;
 if(dist<32){const ty=Math.atan2(dx,dz);let dy=ty-b.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));b.yaw+=dy*Math.min(1,dt*5);
  const ux=dx/dist,uz=dz/dist;let adv=dist>b.pref+1?1:dist<b.pref-1.5?-.8:0;b.strafeT-=dt;if(b.strafeT<=0){b.strafe*=-1;b.strafeT=rnd(1.2,3)}
  mx=ux*adv+(-uz)*b.strafe*.7;mz=uz*adv+ux*b.strafe*.7;
  b.shootT-=dt;if(b.shootT<.35&&b.warn<=0)b.warn=.35;if(b.shootT<=0){if(dist<22)botShoot(b,P);b.shootT=rnd(1.6,2.8)*D.rate}}
 else if(WRAP){mx=dx/dist;mz=dz/dist;b.yaw=Math.atan2(mx,mz)}
 else{if(!b.wander||Math.hypot(b.wander.x-b.pos.x,b.wander.z-b.pos.z)<1){b.wander={x:rnd(-ARENA+3,ARENA-3),z:rnd(-ARENA+3,ARENA-3)}}const wx=b.wander.x-b.pos.x,wz=b.wander.z-b.pos.z,wd=Math.hypot(wx,wz);mx=wx/wd;mz=wz/wd;b.yaw=Math.atan2(mx,mz)}
 if(b.goTank){const t=b.goTank;if(t.driver||t.bot||t.hp<=0){t.res=null;b.goTank=null}else{const gx=wrapD(t.pos.x-b.pos.x),gz=wrapD(t.pos.z-b.pos.z),gd=Math.hypot(gx,gz);if(gd<3&&Math.abs(t.pos.y-b.pos.y)<2){boardTank(b,t);return}
  b.goT+=dt;if(b.goT>1.5){b.goT=0;if(b.goD-gd<.8){b.det=1.3;b.detS=Math.random()<.5?-1:1;if(++b.goFail>3){t.res=null;b.goTank=null;b.goCool=8}}b.goD=gd}
  let ux=gx/gd,uz=gz/gd;if(b.det>0){b.det-=dt;const px=-uz*b.detS,pz=ux*b.detS;ux=px+ux*.25;uz=pz+uz*.25}mx=ux*1.3;mz=uz*1.3;b.yaw=Math.atan2(mx,mz)}}
 if(curWorld==='mer'&&!b.goTank&&P.pos.y-b.pos.y>2&&dist<60){const R=seaRamp(b,P);if(R){const up=b.pos.y>.15,gx=wrapD((up?R.tx:R.fx)-b.pos.x),gz=wrapD((up?R.tz:R.fz)-b.pos.z),gd=Math.max(.01,Math.hypot(gx,gz));mx=gx/gd*1.2;mz=gz/gd*1.2;if(dist>12)b.yaw=Math.atan2(mx,mz)}}
 if(b.gas>0){b.gas-=dt;b.shootT+=dt*.6}const gs=(b.gas>0?.4:1)*(b.swim?.6:1);const ml=Math.hypot(mx,mz);if(ml>.05){moving=true;b.pos.x+=mx/Math.max(1,ml)*b.spd*gs*dt;b.pos.z+=mz/Math.max(1,ml)*b.spd*gs*dt}
 for(const o of bots){if(o===b||o.dead)continue;const ex=b.pos.x-o.pos.x,ez=b.pos.z-o.pos.z,ed=Math.hypot(ex,ez);if(ed<1&&ed>.001){b.pos.x+=ex/ed*(1-ed)*.5;b.pos.z+=ez/ed*(1-ed)*.5}}
 if(dist<.95&&dist>.001){b.pos.x-=dx/dist*(.95-dist);b.pos.z-=dz/dist*(.95-dist)}
 collideCircle(b.pos,.45,1.7);b.vy-=25*dt;if(b.para&&b.vy<-3)b.vy=-3;b.pos.y+=b.vy*dt;const g=groundAt(b.pos.x,b.pos.z,.45,b.pos.y);if(b.pos.y<=g.h){if(curWorld==='mer'&&!g.box&&b.vy<-6)splash(b.pos,12,true);b.pos.y=g.h;b.vy=0;if(b.para){b.para=false;if(b.chute)b.chute.visible=false}}b.swim=curWorld==='mer'&&!g.box&&b.pos.y<.05;
 b.walk+=dt*(moving?10:0);b.warn-=dt;animFig(b.F,b.walk,moving?.8:0,0,true);if(b.warn>0)b.F.pivot.scale.set(1+b.warn*.3,1-b.warn*.3,1);
 b.F.group.position.copy(b.pos);if(b.swim)b.F.group.position.y-=.95;b.F.group.rotation.y=b.yaw;b.flash-=dt;if(b.flash>0)flashFig(b.F,.9);else if(b.gas>0){for(const m of b.F.tm)m.emissive.setRGB(.15,.65,.05);b.F.pivot.rotation.x=Math.sin(menuT*30)*.08}else{flashFig(b.F,0);b.F.pivot.rotation.x=0}
 b.bar.position.set(b.pos.x,b.pos.y+b.F.H+.35-(b.swim?.95:0),b.pos.z);const k=Math.max(.001,b.hp/b.maxHp);b.fg.scale.x=k;b.fg.center.x=.5/k;
}
function updateShots(dt){
 curShooter=null;
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];curShooter=s.own==='p'?s.owner||null:null;s.life-=dt;if(s.grenade){grenadeStep(s,dt);if(s.life>0)continue;if(s.hole)spawnHole(s.pos.clone(),s.owner);else grenadeBoom(s);scene.remove(s.m);shots.splice(i,1);continue}if(s.poop||s.noel){s.m.rotation.x+=s.spin*dt;s.m.rotation.z+=s.spin*.4*dt}if(s.nuke)s.m.lookAt(s.pos.x+s.vel.x,s.pos.y+s.vel.y,s.pos.z+s.vel.z);if(s.homing&&!s.homing.dead&&s.life<3.3){const sp=s.vel.length(),w=new THREE.Vector3(s.homing.pos.x,s.homing.pos.y+1,s.homing.pos.z).sub(s.pos).normalize().multiplyScalar(sp);s.vel.lerp(w,Math.min(1,dt*3)).setLength(sp)}if(s.torp){s.vel.y=0;s.pos.y=.3}if(s.rocket){s.m.lookAt(v3.copy(s.pos).add(s.vel));if(s.torp){if(Math.random()<.5)splash(s.pos,1,true)}else if(Math.random()<.8)puff(s.pos.clone().addScaledVector(s.vel,-.03))}if(s.flame){s.age+=dt;const k=Math.min(1,s.age/s.life0);s.m.scale.setScalar(s.r*(.7+k*2.3));s.m.material.color.setRGB(1,.82-k*.62,.2-k*.18);s.m.material.opacity=.95*(1-k*.6)}if(s.gas){s.age+=dt;s.m.scale.setScalar(s.r*(1+s.age*2.2));s.vel.multiplyScalar(1-1.4*dt);if(s.life>.9)s.life=.9}s.vel.y-=s.grav*dt;const nSub=Math.min(8,Math.max(1,Math.ceil(s.vel.length()*dt/.35)));let hit=false;
  for(let k=0;k<nSub&&!hit;k++){s.pos.addScaledVector(s.vel,dt/nSub);wrapP(s.pos);
   if(s.pos.y<=0){hit=true;s.hitGround=true;if(curWorld==='mer')splash(s.pos,6,true);break}
   const bx=boxAtPoint(s.pos,s.r*.5);if(bx){hit=true;s.hitBox=bx;if(s.own==='p'&&!s.splash)damageBox(bx,s.dmg);if(s.own==='p'&&bx.tank&&bx.tank.bot)tankBotHit(bx.tank);break}
   if(s.own==='p'){for(const b of bots){if(b.dead)continue;if(Math.hypot(wrapD(b.pos.x-s.pos.x),wrapD(b.pos.z-s.pos.z))<.5+s.r&&s.pos.y>b.pos.y&&s.pos.y<b.pos.y+b.F.H){if(s.laser){if(!s.hits.has(b)){s.hits.add(b);damageBot(b,s.dmg);burst(s.pos,5,pLaser,3,.6)}continue}if(s.flame){if(!s.hits.has(b)){s.hits.add(b);fireHit=true;damageBot(b,b.ch.snow?s.dmg*2:s.dmg);fireHit=false;if(Math.random()<.3)burst(s.pos,2,pFire,2,.5)}continue}hit=true;if(!s.splash||s.kind==='explo'){damageBot(b,s.dmg);b.pos.x+=s.vel.x*.008;b.pos.z+=s.vel.z*.008}break}}}
   if(!hit&&s.own==='e'){for(const Q of players){if(Q.ko>0)continue;const T=Q.tank,Rr=T?2:.5*Math.sqrt(Q.size),Hh=T?2.4:1.75*Q.size;if(Math.hypot(wrapD(Q.pos.x-s.pos.x),wrapD(Q.pos.z-s.pos.z))<Rr+s.r&&s.pos.y>Q.pos.y-.1&&s.pos.y<Q.pos.y+Hh){hit=true;if(T)hurtTank(T);else{hurtPlayer(Q);if(s.gum)stickGum(Q);if(s.snow)snowHit(Q)}break}}}
   if(!hit&&s.own==='p'&&s.owner&&players.length>1){for(const Q of players){if(Q===s.owner||Q.ko>0)continue;const T=Q.tank,Rr=T?2:.5*Math.sqrt(Q.size),Hh=T?2.4:1.75*Q.size;if(Math.hypot(wrapD(Q.pos.x-s.pos.x),wrapD(Q.pos.z-s.pos.z))<Rr+s.r&&s.pos.y>Q.pos.y-.1&&s.pos.y<Q.pos.y+Hh){hit=true;shrink(Q);break}}}}
  s.m.position.copy(s.pos);
  if(hit||s.life<=0){if(s.gas)spawnGas(s.pos);if(s.flame){}else if(hit||s.boomEnd){if(s.nuke){nukeBoom(s.pos.clone(),s.splash,s.dmg)}else if(s.noel){noelBoom(s)}else if(s.poop){splotch();explode(s.pos.clone(),s.splash,s.dmg,{n:0,shake:.45,col:'#7a4a1f'});burst(s.pos,45,pPoop,7,1.6);spawnGas(s.pos);splat(s.pos)}else if(s.rocket&&s.own==='e'){enemyBoom(s.pos.clone(),s.splash)}else if(s.rocket){bigBoom();explode(s.pos.clone(),s.splash,s.dmg,{n:90,shake:.9});burst(s.pos,30,pBrown,9,1.5)}else if(s.kind==='explo'){fart(.18);explode(s.pos.clone(),s.splash,WD.explo.splashDmg,{n:14,shake:.12});burst(s.pos,8,pGas,4,1.2)}else if(s.splash){SFX.boom();explode(s.pos.clone(),s.splash,s.dmg);burst(s.pos,20,pRed,6,1.4)}else burst(s.pos,s.own==='e'?6:4,s.kind==='eau'||s.kind==='bulles'?pBlue:s.laser?pLaser:s.kind==='calf'?pBrass:null,3,.7)}
   scene.remove(s.m);if(!s.shared)s.m.material.dispose();shots.splice(i,1)}}
}
function camGoal(){const P=player,fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),rx=-Math.cos(P.yaw),rz=Math.sin(P.yaw);
 const T=P.tank,kz=T?1:(.55+.45*P.size),off=T?0:.75*P.size,D2=(T?(T.kind==='bomber'?17:T.kind==='heli'?13:T.kind==='jet'||T.kind==='cruiser'?15:T.kind==='sub'?11:9.5):6.4)*kz,deep=T&&T.kind==='sub'&&T.pos.y<-1,U=(T?(deep?.3:T.kind==='bomber'||T.kind==='cruiser'?5.5:T.kind==='heli'?4:T.kind==='jet'?4.5:T.kind==='sub'?3:2.6):1.8)*kz;const tgt=new THREE.Vector3(P.pos.x+rx*off,P.pos.y+(deep?.8:T?2:1.55*P.size),P.pos.z+rz*off);const pos=new THREE.Vector3(tgt.x-fx*D2,tgt.y+U,tgt.z-fz*D2);
 if(!T){const R=roomAt(P.pos);if(R){pos.x=clamp(pos.x,R.x0+.35,R.x1-.35);pos.z=clamp(pos.z,R.z0+.35,R.z1-.35);pos.y=Math.min(pos.y,R.y1-.35)}}
 return{pos,look:new THREE.Vector3(tgt.x+fx*6,tgt.y-.2,tgt.z+fz*6)}}
const camLook=new THREE.Vector3();
function updateCamera(dt){for(const P of players){player=P;const cam=P.cam;if(WRAP&&P._wp){const ox=P.pos.x-P._wp.x,oz=P.pos.z-P._wp.z,sx=Math.abs(ox)>WRAP/2?Math.sign(ox)*WRAP:0,sz=Math.abs(oz)>WRAP/2?Math.sign(oz)*WRAP:0;if(sx||sz){cam.position.x+=sx;cam.position.z+=sz;P.camLook.x+=sx;P.camLook.z+=sz}}(P._wp||(P._wp=new THREE.Vector3())).copy(P.pos);if(P.fps&&P.ko<=0){const e=eyePos(P),yw=P.tank?P.tank.yaw:P.yaw,pt=P.pitch;cam.position.copy(e);P.camLook.set(e.x+Math.sin(yw)*Math.cos(pt)*10,e.y+Math.sin(pt)*10,e.z+Math.cos(yw)*Math.cos(pt)*10);cam.lookAt(P.camLook);
  if(P.vmG){P.vmG.position.copy(cam.position);P.vmG.quaternion.copy(cam.quaternion);const mv=Math.abs(P.in.fwd)>.05&&P.onGround?1:0,b=P.vmBase;P.vm.position.set(b.x+Math.cos(P.walk*.5)*.012*mv,b.y+Math.abs(Math.sin(P.walk*.5))*.02*mv,b.z+P.recoil*.9);P.vm.rotation.set(P.recoil*1.2+(P.cur==='sabre'&&P.swing>0?Math.sin((1-P.swing/.3)*Math.PI)*-1.1:0),Math.PI+(P.cur==='sabre'&&P.swing>0?(1-P.swing/.3)*1.6-.8:0),0);P.flashT-=dt;P.vmFlash.visible=P.flashT>0}}
 else{const c=camGoal();cam.position.lerp(c.pos,1-Math.exp(-9*dt));P.camLook.lerp(c.look,1-Math.exp(-12*dt));cam.lookAt(P.camLook)}
 if(shake>0){cam.position.x+=rnd(-1,1)*shake*.3;cam.position.y+=rnd(-1,1)*shake*.3}
 const r=new THREE.Vector3(P.pos.x+Math.sin(P.yaw)*14,P.pos.y+P.F.H*.5*P.size,P.pos.z+Math.cos(P.yaw)*14),t=aimTarget(),p=t||r;cam.updateMatrixWorld();p.project(cam);
 const el=P.hud.reticle;el.style.left=((p.x+1)/2*100)+'%';el.style.top=((1-p.y)/2*100)+'%'}
 shake=Math.max(0,shake-dt*1.5);player=players[0]}

/* ---------------- HUD & écrans ---------------- */
function renderHearts(P){P=P||player;const el=P.hud.hearts;if(P.ko>0){el.innerHTML='KO… '+Math.ceil(P.ko);return}if(DIFF[diff].inv){el.innerHTML='<b>★</b> Invincible';return}el.innerHTML='<b>'+'♥'.repeat(Math.max(0,P.hp))+'</b><i>'+'♥'.repeat(Math.max(0,P.maxHp-P.hp))+'</i>'}
let banT=0;function banner(t,small){for(const h of huds){const el=h.banner;el.textContent=t;el.style.fontSize=small?'clamp(22px,3.5vw,38px)':'';el.classList.remove('show');void el.offsetWidth;el.classList.add('show')}}
function setState(s){state=s;if(s!=='play')vibStop();setNav(null);if(s!=='play'&&eng)eng.g.gain.value=0;for(const sc of document.querySelectorAll('.screen'))sc.hidden=sc.id!==s;document.body.classList.toggle('playing',s==='play'||s==='pause'||s==='over'||s==='turn'||(s==='rest'&&players.length>0));if(s==='menu')renderMenu();if(s==='atelier')renderAtelier();if(s==='remap')remapIdle();if(s!=='play')for(const h of huds)h.prompt.textContent='';if(s!=='play'){try{document.exitPointerLock()}catch(e){}}}
function cardHTML(c,sel,del){return`<button class="pick${sel?' on':''}" data-id="${esc(c.id)}"><img src="${esc(c.url)}" alt=""><span>${esc(c.name)}</span>${del?`<i class="del" data-del="${esc(c.id)}">Supprimer</i>`:''}</button>`}
function renderMenu(){for(const b of document.querySelectorAll('[data-vib]'))b.classList.toggle('on',(b.dataset.vib==='1')===vibOn);for(const b of document.querySelectorAll('[data-world]'))b.classList.toggle('on',b.dataset.world===curWorld);$('#wNum').textContent=startWave;$('#wHint').textContent=`≈ ${Math.min(12,DIFF[diff].count+startWave)} méchants pour commencer`;if(!heroes().some(c=>c.id===hero2Id))hero2Id=heroes()[0].id;if(!heroes().some(c=>c.id===hero3Id))hero3Id=heroes()[0].id;if(!heroes().some(c=>c.id===hero4Id))hero4Id=heroes()[0].id;$('#p2box').hidden=mode<2;$('#p3box').hidden=mode<3;$('#p4box').hidden=mode<4;$('#heroPick2').innerHTML=heroes().map(c=>cardHTML(c,c.id===hero2Id)).join('');$('#heroPick3').innerHTML=heroes().map(c=>cardHTML(c,c.id===hero3Id)).join('');$('#heroPick4').innerHTML=heroes().map(c=>cardHTML(c,c.id===hero4Id)).join('');for(const b of document.querySelectorAll('[data-mode]'))b.classList.toggle('on',+b.dataset.mode===mode);$('#p1label').textContent=mode>1?'Joueur 1 (1re manette)':'Choisis ton héros';$('#weps').innerHTML=[['prout','Pisto-prout'],['sabre','Sabre laser'],['lqp','Lance-qui-pète'],['calf','Calfitteuse ultime'],['flamme','Lance-flamme'],['pexp','Pistolet explosif'],['noel','Pisto-Noël']].map(([k,n])=>`<figure><img src="${esc(KID[k])}" alt=""><figcaption>${n}</figcaption></figure>`).join('');if(!heroes().some(c=>c.id===heroId))heroId=heroes()[0].id;$('#heroPick').innerHTML=heroes().map(c=>cardHTML(c,c.id===heroId)).join('');for(const b of document.querySelectorAll('[data-diff]'))b.classList.toggle('on',b.dataset.diff===diff);showMenuHero()}
let menuFig=null;function showMenuHero(){if(menuFig)disposeFigure(menuFig);const ch=chars.find(c=>c.id===heroId);menuFig=buildFigure(ch,1.75);menuFig.group.position.set(0,1.2,-2)}
function pickHero(id){heroId=id;store.set('grib.hero3',id);renderMenu()}
$('#heroPick').addEventListener('click',e=>{const b=e.target.closest('.pick');if(b)pickHero(b.dataset.id)});
$('#heroPick2').addEventListener('click',e=>{const b=e.target.closest('.pick');if(b){hero2Id=b.dataset.id;store.set('grib.hero4',hero2Id);renderMenu()}});
$('#heroPick3').addEventListener('click',e=>{const b=e.target.closest('.pick');if(b){hero3Id=b.dataset.id;store.set('grib.hero5',hero3Id);renderMenu()}});
$('#heroPick4').addEventListener('click',e=>{const b=e.target.closest('.pick');if(b){hero4Id=b.dataset.id;store.set('grib.hero6',hero4Id);renderMenu()}});
for(const b of document.querySelectorAll('[data-world]'))b.onclick=()=>{setWorld(b.dataset.world);store.set('grib.world',curWorld);renderMenu()};
$('#wMinus').onclick=()=>{startWave=Math.max(1,startWave-1);store.set('grib.wave',startWave);renderMenu()};$('#wPlus').onclick=()=>{startWave=Math.min(20,startWave+1);store.set('grib.wave',startWave);renderMenu()};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=+b.dataset.mode;store.set('grib.mode',mode);renderMenu()};
for(const b of document.querySelectorAll('[data-vib]'))b.onclick=()=>{vibOn=b.dataset.vib==='1';store.set('grib.vib',vibOn);getPads().forEach(gp=>vibGp(gp,.7,.5,300));renderMenu()};
for(const b of document.querySelectorAll('[data-diff]'))b.onclick=()=>{diff=b.dataset.diff;store.set('grib.diff',diff);renderMenu()};
$('#bPlay').onclick=()=>{if(menuFig){disposeFigure(menuFig);menuFig=null}startGame()};
$('#bAtelier').onclick=()=>setState('atelier');$('#bRemap').onclick=()=>setState('remap');
$('#bResume').onclick=()=>setState('play');$('#bQuit').onclick=$('#bMenu2').onclick=()=>{cleanupToMenu()};
$('#bAgain').onclick=()=>startGame();
function cleanupToMenu(){clearFX();resetTanks();for(const s2 of spots)scene.remove(s2.g);spots=[];for(const it of items)scene.remove(it.m);items=[];for(const b of bots)killBot(b,true);bots=[];for(const s of shots)scene.remove(s.m);shots=[];for(const Q of players){disposeFigure(Q.F);if(Q.vmG)vmScene.remove(Q.vmG)}players=[];player=null;document.body.classList.remove('duo','quad','trio');setState('menu')}
$('#keysHelp').innerHTML=[['Stick / ZQSD','avancer, reculer, tourner'],['Saut / Espace','sauter (les trampolines font voler !)'],['Tir / F','tirer, garder appuyé'],['Passer dessus','prendre une arme ou un jetpack par terre'],['C gauche / C droite','pas de côté'],['Changer d\'arme / L / Tab','changer d\'arme (on recharge tout seul)'],['B / E','monter dans un véhicule ou en sortir (en vol : parachute)'],['Avion','A = moteur, stick haut / bas = monter / descendre'],['Hélicoptère','A ou C haut monte, C bas descend'],['Saut maintenu (bouton A)','voler avec le jetpack'],['Saut dans le char','klaxon !'],['Souris (joueur 2)','clic sur le jeu pour viser, clic gauche tirer, clic droit ou molette changer d\'arme, A/D pas de côté'],['Vue / R ou V','1re ou 3e personne, à pied ou en véhicule ; en 1re personne, C haut / C bas lèvent ou baissent la tête, comme GoldenEye'],['Pause / Échap / P','pause']].map(([a,b])=>`<b>${a}</b><span>${b}</span>`).join('');

/* ---------------- atelier ---------------- */
let edImg=null,edCanvas=null,edRole='hero';
function renderAtelier(){const L=(r)=>chars.filter(c=>c.role===r).map(c=>cardHTML(c,false,c.custom)).join('');$('#listH').innerHTML=L('hero');$('#listV').innerHTML=L('villain')}
for(const id of['#listH','#listV'])$(id).addEventListener('click',e=>{const d=e.target.closest('[data-del]');if(!d)return;
 if(d.dataset.armed){chars=chars.filter(c=>c.id!==d.dataset.del);saveChars();renderAtelier()}else{d.dataset.armed='1';d.textContent='Sûr ?'}});
function redraw(){if(!edImg)return;edCanvas=processPhoto(edImg,+$('#thr').value);const pv=$('#prev'),g=pv.getContext('2d');if(!edCanvas){pv.width=10;pv.height=10;$('#amsg').textContent='Rien trouvé : baisse le curseur.';return}$('#amsg').textContent='';pv.width=edCanvas.width;pv.height=edCanvas.height;g.drawImage(edCanvas,0,0)}
let rq=0;$('#thr').addEventListener('input',()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(redraw)});
$('#file').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const url=URL.createObjectURL(f),im=new Image();im.onload=()=>{edImg=im;$('#editor').hidden=false;redraw();URL.revokeObjectURL(url)};im.onerror=()=>{$('#amsg').textContent='Cette image ne s\'ouvre pas. Essaie une photo JPEG ou PNG.'};im.src=url;e.target.value=''});
for(const b of document.querySelectorAll('[data-role]'))b.onclick=()=>{edRole=b.dataset.role;for(const x of document.querySelectorAll('[data-role]'))x.classList.toggle('on',x===b)};
$('#bCancel').onclick=()=>{edImg=null;$('#editor').hidden=true};
$('#bSave').onclick=()=>{if(!edCanvas)return;let url=edCanvas.toDataURL('image/webp',.9);if(url.indexOf('image/webp')<0)url=edCanvas.toDataURL('image/png');
 const c={id:'c'+Date.now().toString(36),name:($('#cname').value.trim()||(edRole==='hero'?'Mon héros':'Mon méchant')).slice(0,24),role:edRole,url,canvas:edCanvas,custom:true};chars.push(c);
 const ok=saveChars();$('#amsg').textContent=ok?`${c.name} est prêt${edRole==='hero'?' à jouer':' à attaquer'} !`:'Plus de place pour le garder après fermeture, mais il marche pour aujourd\'hui.';
 if(edRole==='hero'){heroId=c.id;store.set('grib.hero3',c.id)}edImg=null;edCanvas=null;$('#editor').hidden=true;$('#cname').value='';renderAtelier()};
$('#bBack1').onclick=()=>setState('menu');

/* ---------------- réglage manette ---------------- */
const STEPS=[{k:'y',t:'Pousse le stick vers le HAUT',ax:1},{k:'x',t:'Pousse le stick vers la DROITE',ax:1},{k:'jump',t:'Bouton A : SAUTER, voler en jetpack, MOTEUR de l\'avion',tip:'Par exemple A'},{k:'fire',t:'Bouton pour TIRER (et lancer les missiles)',tip:'Par exemple Z, la gâchette sous la manette'},{k:'pickup',t:'Bouton B : ENTRER dans un véhicule ou en SORTIR',tip:'Par exemple B'},{k:'view',t:'Bouton pour CHANGER DE VUE (1re / 3e personne)',tip:'Par exemple R'},{k:'switch',t:'Bouton pour CHANGER D\'ARME',tip:'Par exemple L'},{k:'cup',t:'Appuie sur C HAUT',tip:'1re personne : lever la tête. Hélicoptère : monter.'},{k:'cdown',t:'Appuie sur C BAS',tip:'1re personne : baisser la tête. Hélicoptère : descendre.'},{k:'cleft',t:'Appuie sur C GAUCHE',tip:'Pas chassé à gauche'},{k:'cright',t:'Appuie sur C DROITE',tip:'Pas chassé à droite'},{k:'pause',t:'Bouton PAUSE',tip:'Start'}];
let rm=null;
function remapIdle(){rm=null;$('#rstep').textContent='Appuie sur Commencer, puis suis les consignes.';$('#rtip').textContent='Astuce : sur Mac, utilise Chrome. Si la manette ne répond pas, essaie son mode Switch ou PC.'}
function snap(gp){return{a:gp.axes.slice(),b:gp.buttons.map(b=>b.pressed||b.value>.5)}}
$('#bRStart').onclick=()=>{const gp=getPad();if(!gp){$('#rstep').textContent='Je ne vois pas de manette.';$('#rtip').textContent='Connecte-la en Bluetooth, puis appuie sur un de ses boutons.';return}rm={i:0,map:Object.assign(JSON.parse(JSON.stringify(padMap)),{v2:1,v3:1,v4:1}),wait:true,base:null,used:new Set()};showStep()};
$('#bSkip').onclick=()=>{if(!rm)return;rm.i++;rm.wait=true;showStep()};
$('#bReset').onclick=()=>{padMap=JSON.parse(JSON.stringify(DEFMAP));store.set('grib.map',padMap);rm=null;$('#rstep').textContent='Réglages d\'usine remis.';$('#rtip').textContent=''};
$('#bCode').onclick=()=>{const t=JSON.stringify(rm?rm.map:padMap);$('#rstep').textContent='Code du réglage :';$('#rtip').textContent=t;try{navigator.clipboard.writeText(t).then(()=>{$('#rstep').textContent='Code du réglage (copié) :'},()=>{})}catch(e){}};
$('#bBack2').onclick=()=>{if(rm){padMap=rm.map;store.set('grib.map',padMap);rm=null;padSeen=''}setState('menu')};
function showStep(){if(rm.i>=STEPS.length){padMap=rm.map;store.set('grib.map',padMap);rm=null;$('#rstep').textContent='C\'est réglé !';$('#rtip').textContent='Tu peux jouer.';padSeen='';return}const s=STEPS[rm.i];$('#rstep').textContent=`${rm.i+1}/${STEPS.length} · ${s.t}`;$('#rtip').textContent=s.tip||'Pousse bien jusqu\'au bout.'}
function remapTick(){const gp=getPad();padChip();
 $('#live').textContent=gp?('Boutons appuyés : '+(gp.buttons.map((b,i)=>b.pressed||b.value>.5?i:null).filter(x=>x!==null).join(', ')||'aucun')+' · Axes : '+gp.axes.map(a=>a.toFixed(1)).join(' ')):'';
 if(!rm||!gp)return;
 if(rm.wait){const sn=snap(gp);const calm=!sn.b.some(Boolean)&&(!rm.base||sn.a.every((a,i)=>Math.abs(a-rm.base.a[i])<.3));if(calm||!rm.base){if(!sn.b.some(Boolean)){rm.base=sn;rm.wait=false}}return}
 const s=STEPS[rm.i],sn=snap(gp);
 let bi=-1,bd=0;sn.a.forEach((a,i)=>{const d=a-rm.base.a[i];if(Math.abs(d)>.6&&Math.abs(d)>bd){bd=Math.abs(d);bi=i}});
 if(s.ax){if(bi>=0){rm.map[s.k]={i:bi,s:Math.sign(sn.a[bi]-rm.base.a[bi])};rm.used.add(bi);next()}return}
 const pb=sn.b.findIndex((v,i)=>v&&!rm.base.b[i]);
 if(pb>=0){rm.map[s.k]=[pb];next()}else if(bi>=0&&!rm.used.has(bi)){rm.map[s.k]=[{a:bi,s:Math.sign(sn.a[bi]-rm.base.a[bi])}];next()}
 function next(){SFX.pick();rm.i++;rm.wait=true;showStep()}
}
addEventListener('gamepadconnected',()=>{padSeen='?';padChip()});addEventListener('gamepaddisconnected',()=>{padSeen='?';padChip()});

/* ---------------- boucle ---------------- */
/* ---------------- temps de jeu : chacun son tour + extinction à 20 h ---------------- */
const TEMPS={tourMinutes:5,tourPauseSecondes:60,jeuMinutes:10,pauseMinutes:10,pauseMinutes3:1,sansPause:['2026-12-12'],extinction:[20,0],reveil:[7,0],sansExtinction:['2026-12-12'],avertirSecondes:120,compteSecondes:30};
/* Mode forcé (make run-force, ou « ?force » au bout de l'adresse) : aucune limite de temps, ni tour de rôle, ni pause, ni extinction.
   Le chrono enregistré n'est ni lu ni modifié : une pause en cours attend toujours au prochain lancement normal. */
const FORCE=new URLSearchParams(location.search).has('force');
let playT=0,cfStep='';
function turnChime(){beep(660,660,.18,'sine',.08);setTimeout(()=>beep(880,880,.18,'sine',.08),180);setTimeout(()=>beep(1320,1320,.3,'sine',.08),360)}
$('#bTurnOk').onclick=()=>{playT=0;setState(players.length?'play':'menu')};
/* chrono : temps de jeu affiché en permanence ; après TEMPS.jeuMinutes de jeu, pause obligatoire de TEMPS.pauseMinutes 
   sansPause : jours (AAAA-MM-JJ, heure du Mac) sans pause obligatoire ; le lendemain elle revient toute seule.
   CH est gardé dans le navigateur (grib.chrono) : recharger la page ne remet pas le chrono à zéro et ne fait pas sauter la pause.
   jeu : secondes jouées ; vu : dernier instant joué ; fin : heure de fin de la pause obligatoire (ms).
   Une absence aussi longue que la pause (menu, jeu fermé) compte comme une pause : le chrono repart de zéro.
   À 3 joueurs (trois), la pause obligatoire ne dure que TEMPS.pauseMinutes3, et il n'y a pas de tour de rôle : tout le monde joue déjà. */
const CH=Object.assign({jeu:0,vu:0,fin:0,tour:0,trois:false},FORCE?{}:store.get('grib.chrono',{}));let chSaveT=0;
const chSave=()=>FORCE||store.set('grib.chrono',CH),mmss=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
addEventListener('storage',e=>{if(e.key==='grib.chrono'&&!FORCE)Object.assign(CH,store.get('grib.chrono',{}))});
function goRest(){setState('rest');if(window.__jg)__jg.gain.value=0;if(window.__wg)__wg.gain.value=0;$('#bRestOk').hidden=true;$('#restH').textContent='Pause obligatoire !';$('#restS').textContent=`Ça fait ${TEMPS.jeuMinutes} minutes que ${CH.trois?'vous jouez. Allez vous dégourdir':'tu joues. Va te dégourdir'} les jambes ! Le jeu revient dans :`}
/* changement de joueur toutes les TEMPS.tourMinutes : pause de TEMPS.tourPauseSecondes avec décompte avant le bouton OK (CH.tour : heure de fin, gardée elle aussi) */
function goTurn(){setState('turn');$('#bTurnOk').hidden=true;$('#turnT').hidden=false;$('#turnT').textContent=String(TEMPS.tourPauseSecondes);$('#turnS').textContent=`Ça fait ${TEMPS.tourMinutes} minutes que tu joues. Petite pause, puis c'est au tour de ton frère :`}
function turnReady(){$('#turnT').hidden=true;$('#turnS').textContent='Passe la manette à ton frère, puis clique sur OK.';$('#bTurnOk').hidden=false;turnChime()}
function restDone(){$('#restH').textContent='C\'est reparti !';$('#restS').textContent='La pause est finie, tu peux rejouer.';$('#restT').textContent='0:00';const b=$('#bRestOk');b.textContent=players.length?'Reprendre':'OK';b.hidden=false;turnChime()}
$('#bRestOk').onclick=()=>{playT=0;ambience();setState(players.length?'play':'menu')};
const jourMac=()=>{const d=new Date(),p2=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
function chronoTick(raw){const now=Date.now(),lim=FORCE||(TEMPS.sansPause||[]).includes(jourMac())?0:TEMPS.jeuMinutes*60,pauseMs=()=>(CH.trois?TEMPS.pauseMinutes3:TEMPS.pauseMinutes)*60000,el=$('#chrono');
 if(!lim&&CH.fin){CH.fin=0;CH.jeu=0;chSave();if(state==='rest')restDone()}
 if(CH.tour&&!CH.fin){if(now<CH.tour){if(state!=='turn'&&state!=='night')goTurn();const t=String(Math.ceil((CH.tour-now)/1000));if($('#turnT').textContent!==t)$('#turnT').textContent=t}
  else{CH.tour=0;chSave();if(state==='turn')turnReady()}}
 if(CH.fin){if(now<CH.fin){if(state!=='rest'&&state!=='night')goRest();const t=mmss((CH.fin-now)/1000+.999);if($('#restT').textContent!==t)$('#restT').textContent=t}
  else{CH.fin=0;CH.jeu=0;chSave();if(state==='rest')restDone()}}
 else if(state==='play'){if(now-CH.vu>pauseMs())CH.jeu=0;CH.trois=players.length===3;const avant=CH.jeu;CH.jeu+=Math.min(raw,.5);CH.vu=now;
  if(lim&&avant<lim-60&&CH.jeu>=lim-60){banner('Pause dans 1 minute !',true);beep(520,520,.25,'triangle',.08);setTimeout(()=>beep(520,520,.25,'triangle',.08),300)}
  if(lim&&CH.jeu>=lim){CH.jeu=lim;CH.fin=now+pauseMs();chSave();turnChime();goRest()}else if(now-chSaveT>2000){chSaveT=now;chSave()}}
 else if(CH.jeu&&now-CH.vu>pauseMs()){CH.jeu=0;chSave()}
 const txt='⏱ '+mmss(CH.jeu)+(FORCE?' · sans limite':'');if(el.textContent!==txt)el.textContent=txt;el.classList.toggle('late',lim>0&&CH.jeu>=lim-60);el.hidden=state==='night'}
/* code secret : rouvre le jeu après l'extinction, jusqu'au prochain réveil (grib.nuit : heure de fin, en ms). Majuscules, accents et apostrophes sont ignorés. */
const CODE_NUIT='Je veux quand même';
let nuitOK=+store.get('grib.nuit',0)||0,avantNuit='menu',muetAvant=false;
const codeNet=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function nightTry(){const i=$('#nightCode');if(state!=='night')return;
 if(codeNet(i.value)!==codeNet(CODE_NUIT)){$('#nightMsg').textContent='Raté ! Allez, au lit.';i.select();return}
 const w=new Date();w.setHours(TEMPS.reveil[0],TEMPS.reveil[1],0,0);if(w<=Date.now())w.setDate(w.getDate()+1);nuitOK=+w;store.set('grib.nuit',nuitOK);
 i.value='';i.blur();muted=muetAvant;audioOn();ambience();
 if(!players.length)setState('menu');else{setState(avantNuit==='over'?'over':'pause');const Q=players.find(P=>P.tank);if(Q)engineStart(Q.tank.kind);if(eng)eng.g.gain.value=0}}
$('#bNightOk').onclick=nightTry;$('#nightCode').addEventListener('keydown',e=>{if(e.key==='Enter')nightTry()});
function goNight(){avantNuit=state;muetAvant=muted;$('#nightCode').value='';$('#nightMsg').textContent='';try{engineStop()}catch(e){}muted=true;try{ambience()}catch(e){}$('#curfew').hidden=true;$('#countdown').hidden=true;setState('night')}
/* sansExtinction : soirs (AAAA-MM-JJ, heure du Mac) où le jeu ne s'éteint pas à 20 h mais à minuit ; le lendemain, la règle normale reprend */
function curfewTick(){if(FORCE)return;const d=new Date(),now=d.getHours()*3600+d.getMinutes()*60+d.getSeconds()+d.getMilliseconds()/1000,wake=TEMPS.reveil[0]*3600+TEMPS.reveil[1]*60,p2=n=>String(n).padStart(2,'0');let stop=TEMPS.extinction[0]*3600+TEMPS.extinction[1]*60;
 if(stop>wake&&(TEMPS.sansExtinction||[]).includes(d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())))stop=86400;
 const night=stop>wake?(now>=stop||now<wake):(now>=stop&&now<wake);
 if(night&&Date.now()>=nuitOK){if(state!=='night')goNight();return}
 if(state==='night'){muted=muetAvant;try{ambience()}catch(e){}if(players.length)cleanupToMenu();else setState('menu')}
 let left=stop-now;if(left<0)left+=86400;
 const pill=$('#curfew'),cd=$('#countdown');
 if(left>TEMPS.avertirSecondes){if(!pill.hidden)pill.hidden=true;if(!cd.hidden)cd.hidden=true;cfStep='';return}
 const sec=Math.ceil(left);pill.hidden=false;const txt=`Le jeu s'éteint dans ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;if(pill.textContent!==txt)pill.textContent=txt;
 const step=left>60?'2min':left>TEMPS.compteSecondes?'1min':'';if(step&&cfStep!==step){cfStep=step;banner(step==='2min'?"Le jeu s'éteint dans 2 minutes":"Plus qu'une minute !",true);beep(520,520,.25,'triangle',.08);setTimeout(()=>beep(520,520,.25,'triangle',.08),300)}
 if(left<=TEMPS.compteSecondes){cd.hidden=false;const n=String(Math.max(1,sec));if(cd.textContent!==n){cd.textContent=n;cd.classList.remove('pop');void cd.offsetWidth;cd.classList.add('pop');beep(sec<=5?1050:760,sec<=5?1050:760,.12,'sine',.07)}}else if(!cd.hidden)cd.hidden=true}
let navFocus=null,navCD2=0;
function navItems(){const sc=document.querySelector('.screen:not([hidden])');if(!sc)return[];return[...sc.querySelectorAll('button,label.btn')].filter(e=>e.offsetParent!==null&&!e.disabled)}
function setNav(el){if(navFocus)navFocus.classList.remove('padfocus');navFocus=el;if(el){el.classList.add('padfocus');try{el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}}}
function padNav(dt){const it=navItems();if(!it.length)return;
 if(!navFocus||!document.contains(navFocus)||!it.includes(navFocus)){const def=state==='menu'?$('#bPlay'):state==='turn'?$('#bTurnOk'):state==='rest'?$('#bRestOk'):state==='pause'?$('#bResume'):state==='over'?$('#bAgain'):null;setNav(def&&it.includes(def)?def:it[0])}
 const x=inPads.turn,y=inPads.fwd;navCD2-=dt;if(Math.abs(x)<.35&&Math.abs(y)<.35)navCD2=0;
 if(navCD2<=0&&(Math.abs(x)>.6||Math.abs(y)>.6)){navCD2=.25;const dx=Math.abs(x)>Math.abs(y)?Math.sign(x):0,dy=dx?0:-Math.sign(y);const r0=navFocus.getBoundingClientRect(),cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;let best=null,bs=1e9;
  for(const e of it){if(e===navFocus)continue;const r=e.getBoundingClientRect(),ex=r.left+r.width/2-cx,ey=r.top+r.height/2-cy,along=ex*dx+ey*dy;if(along<=4)continue;const sc=along+Math.abs(ex*dy-ey*dx)*2.2;if(sc<bs){bs=sc;best=e}}
  if(best){setNav(best);beep(700,700,.03,'sine',.03)}}
 if(inPads.pressed.jump||inPads.pressed.fire){const el=navFocus,key=el.dataset.id,par=el.parentElement&&el.parentElement.id;el.click();if(key&&par&&!document.contains(el)){const n=document.querySelector('#'+par+' [data-id="'+key+'"]');if(n)setNav(n)}}
 if(inPads.pressed.pickup){if(state==='pause')setState('play');else if(state==='atelier')setState('menu')}}
let last=performance.now(),navCD=0,qT=0,qN=0,qLvl=0;
function autoQuality(dt){if(state!=='play'||qLvl>=2)return;qT+=dt;qN++;if(qT<3)return;const avg=qT/qN;qT=0;qN=0;if(avg>.04){qLvl++;if(qLvl===1)renderer.setPixelRatio(1);else{sun.shadow.mapSize.set(1024,1024);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}}}
function frame(now){requestAnimationFrame(frame);const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;menuT+=dt;curfewTick();chronoTick(raw);
 pollInput();padChip();
 updateWorld(dt,menuT);jungleTick(dt);autoQuality(Math.min(raw,.5));
 if(state==='play'){playT=FORCE||players.length===3?0:playT+dt;if(playT>=TEMPS.tourMinutes*60){playT=0;CH.tour=Date.now()+TEMPS.tourPauseSecondes*1000;chSave();goTurn();turnChime()}else{update(dt);if(state==='play'||state==='over')updateCamera(dt)}}
 else if(state==='turn'||state==='night'||state==='rest'){if(state!=='night')padNav(dt)}
 else if(state==='pause'){if(input.pressed.pause)setState('play');else padNav(dt)}
 else if(state==='over'){padNav(dt);updateBots0(dt)}
 else if(state==='remap'){remapTick();orbit(dt)}
 else{orbit(dt);if(state==='menu'||state==='atelier'){padNav(dt);if(state==='menu'&&inPads.pressed.pause)$('#bPlay').click()}}
 for(const b of boxes)if(b.flash>0){b.flash-=dt;b.mesh.scale.y=b.type==='crate'?1+b.flash*1.5:1}
 updateParts(dt);updateBooms(dt);updateGas(dt);updateCut(dt);updateSmoke(dt);
 renderAll()}
function sunAt(P){sun.position.set(P.pos.x+16,P.pos.y+34,P.pos.z+9);sun.target.position.copy(P.pos);sun.target.updateMatrixWorld()}
function setAspect(c,a,f=FOV){if(Math.abs(c.aspect-a)>1e-3||c.fov!==f){c.aspect=a;c.fov=f;c.updateProjectionMatrix()}}
const _wrapMv=[];
function wrapView(P){const SW=WCUR&&WCUR.wrap&&WCUR.stat?WCUR:null;if(!WRAP||!P||!SW)return;const px=P.pos.x,pz=P.pos.z,im=v=>WRAP*Math.round(v/WRAP);
 for(const s of SW.stat){s.o.position.x=s.bx+im(px-s.cx);s.o.position.z=s.bz+im(pz-s.cz)}if(SW===W5)W5.water.position.set(Math.round(px/40)*40,0,Math.round(pz/40)*40);if(SW.follow)for(const f of SW.follow){f.o.position.x=f.sx?Math.round(px/f.sx)*f.sx:f.bx+im(px-f.bx);f.o.position.z=f.sz?Math.round(pz/f.sz)*f.sz:f.bz+im(pz-f.bz)}
 const mv=o=>{const ox=im(px-o.position.x),oz=im(pz-o.position.z);if(ox||oz){o.position.x+=ox;o.position.z+=oz;_wrapMv.push(o,ox,oz)}};
 for(const o of scene.children)if(!o.isLight&&!o.userData.world&&o!==sun.target)mv(o);for(const t of SW.tanks)mv(t.g);if(SW.dyn)for(const o of SW.dyn)mv(o)}
function wrapBack(){for(let i=0;i<_wrapMv.length;i+=3){const o=_wrapMv[i];o.position.x-=_wrapMv[i+1];o.position.z-=_wrapMv[i+2]}_wrapMv.length=0}
function renderAll(){const W=innerWidth,H=innerHeight,split=players.length>1&&(state==='play'||state==='pause'||state==='over'||state==='turn'||state==='rest'||state==='night');
 if(!split){setAspect(camera,W/H);renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);if(players.length&&state!=='menu'&&state!=='atelier'&&state!=='remap')sunAt(players[0]);figVis(players[0]);if(players.length)wrapView(players[0]);seaView(camera);renderer.render(scene,camera);wrapBack();renderVM(players[0],camera);return}
 renderer.setScissorTest(true);const Q3=players.length===3,Q4=players.length>2,h=H/2;for(let i=0;i<players.length;i++){const P=players[i],pl=Q3?places.indexOf(i):i,large=Q3&&pl===2,w=Q4&&!large?W/2:W,x=Q4&&pl%2?W/2:0,y=(Q4?pl<2:pl===0)?H/2:0;setAspect(P.cam,w/h,large?FOV_LARGE:FOV);renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);sunAt(P);figVis(P);wrapView(P);seaView(P.cam);renderer.render(scene,P.cam);wrapBack();renderVM(P,P.cam)}renderer.setScissorTest(false)}
function updateBots0(dt){for(const b of bots){b.walk+=dt*6;animFig(b.F,b.walk,.6,0,true);b.F.pivot.position.y=Math.abs(Math.sin(b.walk))*.4}}
function orbit(dt){const a=menuT*.18;camera.position.set(Math.sin(a)*9,4.2,Math.cos(a)*9-2);camera.lookAt(0,2.1,-2);if(menuFig){menuFig.group.rotation.y=Math.sin(menuT*.8)*.6;menuFig.pivot.position.y=Math.abs(Math.sin(menuT*3))*.15}
 sun.position.set(16,34,9);sun.target.position.set(0,0,0)}

loadChars().then(()=>{setState('menu');requestAnimationFrame(frame)});
window.__gribTP=(x,z,yaw)=>{if(player){player.pos.x=x;player.pos.z=z;if(yaw!=null)player.yaw=yaw}};window.__ft=()=>bots.forEach(b=>b.tanker=true);window.__ev=c=>eval(c);window.__chrono=()=>({...CH,state});window.__tk=()=>tanks.map(t=>[!!t.bot,!!t.res,t.botHits,+t.pos.x.toFixed(1),+t.pos.z.toFixed(1),t.box.dead]);window.__bt=()=>bots.map(b=>[!!b.tank,!!b.goTank,b.tanker,+b.pos.x.toFixed(1),+b.pos.z.toFixed(1)]);window.__py=()=>players.map(P=>[+P.pos.y.toFixed(2),+P.fuel.toFixed(0),+P.size.toFixed(2),P.hp]);window.__gribArme=(w,devant)=>{const P=player;if(!P.inv.includes(w)){P.inv.push(w);P.ammo[w]={mag:WD[w].mag,res:WD[w].res}}switchWeapon(w);if(devant)for(const b of bots.slice(0,devant))b.pos.set(P.pos.x+Math.sin(P.yaw)*14+rnd(-3,3),b.pos.y,P.pos.z+Math.cos(P.yaw)*14+rnd(-3,3));return P.cur};window.__grib=()=>({state,wave,spawnQ,bots:bots.map(b=>[+b.pos.x.toFixed(1),+b.pos.z.toFixed(1),+b.hp.toFixed(1)]),p:player&&[+player.pos.x.toFixed(1),+player.pos.z.toFixed(1)],t:+menuT.toFixed(1)});
}
