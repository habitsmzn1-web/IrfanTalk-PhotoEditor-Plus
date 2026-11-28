/* IrfanTalk Photo Editor — free version */
{
const $=s=>document.querySelector(s);
const ws=$('#ws'),cv=$('#view');
let vx=null;try{vx=cv.getContext('2d',{alpha:false,desynchronized:true})}catch(_){}if(!vx)vx=cv.getContext('2d');
const DM=navigator.deviceMemory||4,COARSE=matchMedia('(pointer:coarse)').matches;
const FOK='filter' in CanvasRenderingContext2D.prototype;
const MAXD=DM<=2?3000:DM<=4?4096:6000,MAXB=Math.min(450e6,DM*70e6);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const ctx2=c=>c.getContext('2d');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=d=>'#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
const svg=s=>`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${s.split('|').map(d=>`<path d="${d}"/>`).join('')}</svg>`;
const IC={
 marquee:'M3 3h3M8 3h4M14 3h3v3M17 8v4M17 14v3h-3M12 17H8M6 17H3v-3M3 12V8M3 6V3',
 lasso:'M10 3c4.4 0 8 2.2 8 5s-3.6 5-8 5-8-2.2-8-5 3.6-5 8-5z|M6 12c-1.5 1.5-1 3.5 1 3.5s2.5 1.5 1 3',
 wand:'M3 17L12 8|M14 2v3M17 6h-3M16.5 3.5l-1.6 1.6M11 3.5l1 1M17 10l-1-1',
 move:'M10 2v16M2 10h16|M7 5l3-3 3 3M7 15l3 3 3-3M5 7l-3 3 3 3M15 7l3 3-3 3',
 crop:'M5 1v14h14|M1 5h14v14',
 clone:'M7 3h6v4l-1 3H8L7 7z|M4 12h12v3H4z|M4 18h12',
 brush:'M15 2l3 3-8 8-3-3z|M7 10c-2.5 0-4 1.6-4 4 0 1.5-1 2.5-2 3.5 3.5 0 7-1 7-4.5',
 pencil:'M3 17l1-4 9-9 3 3-9 9z|M12 5l3 3',
 eraser:'M8 18h10|M3 13l8-8a2 2 0 013 0l3 3a2 2 0 010 3l-7 7H8z|M7 9l5 5',
 gradient:'M2 4h16v12H2z|M6 4v12|M10 4v12|M14 4v12',
 bucket:'M4 9l6-6 7 7-6 6a2 2 0 01-3 0L4 12a2 2 0 010-3z|M4 10h13|M18 14s-2 2.2-2 3.5a2 2 0 004 0c0-1.3-2-3.5-2-3.5z',
 blur:'M10 2s5 6 5 10a5 5 0 01-10 0c0-4 5-10 5-10z',
 dodge:'M7 3a4 4 0 110 8 4 4 0 010-8z|M10 10l7 7',
 text:'M4 4h12|M10 4v13|M7 17h6',
 shape:'M2 2h9v9H2z|M14 10a4 4 0 110 8 4 4 0 010-8z',
 eyedrop:'M13 3l4 4-2 2-4-4z|M11 5l-8 8v4h4l8-8',
 hand:'M6 11V5.5a1.5 1.5 0 013 0V10|M9 9V4a1.5 1.5 0 013 0v6|M12 9.5V5a1.5 1.5 0 013 0v7c0 3.5-2.5 6-6 6-2.5 0-4-1.5-5.5-4L2 11a1.4 1.4 0 012.3-1.6L6 12',
 zoom:'M8.5 3a5.5 5.5 0 110 11 5.5 5.5 0 010-11z|M12.5 12.5L18 18',
 undo:'M7 4L3 8l4 4|M3 8h9a5 5 0 010 10H8',redo:'M13 4l4 4-4 4|M17 8H8a5 5 0 000 10h4',
 eye:'M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z|M10 7.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5z',
 eyeoff:'M3 3l14 14|M8 4.4A9 9 0 0110 4c5.5 0 9 6 9 6a15 15 0 01-2.5 3.2|M5.5 6C3 7.6 1 10 1 10s3.5 6 9 6a8 8 0 003.6-.9',
 layers:'M10 2l8 4-8 4-8-4z|M2 10l8 4 8-4|M2 14l8 4 8-4',
 plus:'M10 4v12M4 10h12',copy:'M7 7h9v9H7z|M4 13V4h9',up:'M10 15V5M6 9l4-4 4 4',down:'M10 5v10M6 11l4 4 4-4',
 merge:'M6 3l4 4 4-4|M10 7v8|M5 17h10',trash:'M4 6h12|M8 6V4h4v2|M6 6l1 11h6l1-11'
};
const TOOLS=[['marquee','Marquee','M'],['lasso','Lasso','L'],['wand','Magic Wand','W'],['move','Move','V'],['crop','Crop','C'],'-',
 ['clone','Clone Stamp','S'],['brush','Brush','B'],['pencil','Pencil','N'],['eraser','Eraser','E'],['gradient','Gradient','G'],['bucket','Paint Bucket','K'],['blur','Blur / Sharpen / Smudge','R'],['dodge','Dodge / Burn / Sponge','O'],'-',
 ['text','Type','T'],['shape','Shape','U'],['eyedrop','Eyedropper','I'],['hand','Hand','H'],['zoom','Zoom','Z']];
const TL=TOOLS.filter(t=>t!=='-');
const S={tool:'brush',fg:'#e8541c',bg:'#ffffff',size:24,hard:80,op:100,tol:32,shape:'rect',fill:true,font:72,mq:'rect',smode:'new',contig:true,grad:'linear',bmode:'blur',dmode:'dodge',zmode:'in'};
let doc=null,uid=0,layerN=1,view={s:1,x:0,y:0},undo=[],redo=[],hover=null,crop=null,act=null,spaceDown=false,touchMode=false,pinch=null;
let sel=null,clipb=null,cloneSrc=null,cloneOff=null,cloneSetMode=false,T=null,preview=null,antOff=0;
const strokeC=mk(1,1),sx=ctx2(strokeC);
const AL=()=>doc.layers[doc.active];
function layer(name){const c=mk(doc.w,doc.h);return{id:++uid,name,c,ctx:ctx2(c),vis:true,op:1,blend:'source-over',x:0,y:0}}
const fit2=(c,w,h)=>{if(c.width!==w||c.height!==h){c.width=w;c.height=h}else ctx2(c).clearRect(0,0,w,h)};
const dup=c=>{const d=mk(c.width,c.height);ctx2(d).drawImage(c,0,0);return d};

/* ================= history (copy-on-write) ================= */
function cloneInto(L){const c=dup(L.c);L.c=c;L.ctx=ctx2(c)}
function snapNow(name){return{name,w:doc.w,h:doc.h,active:doc.active,layers:doc.layers.map(L=>({...L})),bytes:0}}
function pushHist(name,touch,all){
  const s=snapNow(name),list=touch==='active'?[AL()]:(touch||[]);
  list.forEach(L=>{cloneInto(L);s.bytes+=L.c.width*L.c.height*4});
  if(all)s.bytes=doc.layers.reduce((a,L)=>a+L.c.width*L.c.height*4,0);
  undo.push(s);redo=[];let tot=undo.reduce((a,b)=>a+b.bytes,0);
  while(undo.length>60||(tot>MAXB&&undo.length>3))tot-=undo.shift().bytes;
  renderHist();
}
function restore(s){const sz=doc.w+'x'+doc.h;doc.w=s.w;doc.h=s.h;doc.layers=s.layers.map(L=>({...L}));doc.active=Math.min(s.active,doc.layers.length-1);if(sz!==doc.w+'x'+doc.h){sel=null;fit()}}
function pushPatch(name,L,r){const c=mk(r.w,r.h);ctx2(c).drawImage(L.c,r.x,r.y,r.w,r.h,0,0,r.w,r.h);undo.push({name,patch:{id:L.id,x:r.x,y:r.y,c},bytes:r.w*r.h*4});redo=[];
  let tot=undo.reduce((a,b)=>a+b.bytes,0);while(undo.length>60||(tot>MAXB&&undo.length>3))tot-=undo.shift().bytes;renderHist()}
function swapPatch(e){const p=e.patch,L=doc.layers.find(l=>l.id===p.id);if(!L)return e;const cur=mk(p.c.width,p.c.height);ctx2(cur).drawImage(L.c,p.x,p.y,p.c.width,p.c.height,0,0,p.c.width,p.c.height);
  L.ctx.clearRect(p.x,p.y,p.c.width,p.c.height);L.ctx.drawImage(p.c,p.x,p.y);return{name:e.name,patch:{...p,c:cur},bytes:e.bytes}}
function doUndo(){if(T)return cancelT();if(!undo.length)return;const s=undo.pop();if(s.patch){redo.push(swapPatch(s));refresh();return}const c=snapNow(s.name);c.bytes=s.bytes;redo.push(c);restore(s);crop=null;refresh()}
function doRedo(){if(!redo.length)return;const r=redo.pop();if(r.patch){undo.push(swapPatch(r));refresh();return}const c=snapNow(r.name);c.bytes=r.bytes;undo.push(c);restore(r);refresh()}
function silentUndo(){const s=undo.pop();if(s){if(s.patch)swapPatch(s);else restore(s)}renderHist()}

/* ================= pixel helpers ================= */
function boxPass(s,t,w,h,r,horiz){const k=1/(2*r+1),n=horiz?w:h,m=horiz?h:w,st=horiz?4:w*4,ln=horiz?w*4:4;
  for(let j=0;j<m;j++){const base=j*ln;for(let c=0;c<4;c++){let acc=0;for(let i=-r;i<=r;i++)acc+=s[base+clamp(i,0,n-1)*st+c];
    for(let i=0;i<n;i++){t[base+i*st+c]=acc*k;acc+=s[base+Math.min(n-1,i+r+1)*st+c]-s[base+Math.max(0,i-r)*st+c]}}}}
function blurData(d,w,h,rad){const r=Math.max(1,Math.round(rad*.6));const t=new Uint8ClampedArray(d.length);for(let i=0;i<3;i++){boxPass(d,t,w,h,r,true);boxPass(t,d,w,h,r,false)}}
function blurCanvas(c,rad){const o=mk(c.width,c.height),x=ctx2(o);if(rad<=0){x.drawImage(c,0,0);return o}
  if(FOK){x.filter=`blur(${rad}px)`;x.drawImage(c,0,0);x.filter='none';return o}
  const id=ctx2(c).getImageData(0,0,c.width,c.height);blurData(id.data,c.width,c.height,rad);x.putImageData(id,0,0);return o}
function sharpenData(d,w,h,amt){const s=new Uint8ClampedArray(d),R=w*4;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,u=y?i-R:i,dn=y<h-1?i+R:i,l=x?i-4:i,r=x<w-1?i+4:i;
  for(let c=0;c<3;c++)d[i+c]=s[i+c]+amt*(4*s[i+c]-s[u+c]-s[dn+c]-s[l+c]-s[r+c])}}
function lutData(d,lr,lg,lb){for(let i=0;i<d.length;i+=4){d[i]=lr[d[i]];d[i+1]=lg[d[i+1]];d[i+2]=lb[d[i+2]]}}
const mkLut=f=>{const t=new Uint8ClampedArray(256);for(let v=0;v<256;v++)t[v]=f(v);return t};
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h,s,l]}
function hue2(p,q,t){if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p}
function hsl2rgb(h,s,l){if(!s)return[l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return[hue2(p,q,h+1/3)*255,hue2(p,q,h)*255,hue2(p,q,h-1/3)*255]}
function conv3(d,w,h,k,bias){const s=new Uint8ClampedArray(d);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;for(let c=0;c<3;c++){let a=0,q=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=clamp(x+dx,0,w-1),yy=clamp(y+dy,0,h-1);a+=s[(yy*w+xx)*4+c]*k[q++]}d[i+c]=a+bias}}}
function busy(on){$('#busy').classList.toggle('on',on)}

/* ================= selection ================= */
const newMask=()=>mk(doc.w,doc.h);
function setSel(mask,mode,path){
  if(!sel){if(mode==='sub'||mode==='int')return;mode='new'}
  if(mode==='new')sel={m:mask,path:path||null};
  else{const x=ctx2(sel.m);x.globalCompositeOperation=mode==='add'?'source-over':mode==='sub'?'destination-out':'destination-in';x.drawImage(mask,0,0);x.globalCompositeOperation='source-over';sel.path=null}
  finishSel();
}
function finishSel(){
  if(!sel)return render();
  const W=doc.w,H=doc.h,d=ctx2(sel.m).getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++){const row=y*W;for(let x=0;x<W;x++)if(d[(row+x)*4+3]>127){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}}
  if(x1<0){sel=null;render();return}
  sel.bb={x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};sel.edge=null;
  if(!sel.path){const bw=sel.bb.w+2,bh=sel.bb.h+2,e=mk(bw,bh),id=ctx2(e).createImageData(bw,bh),o=id.data;
    const A=(x,y)=>x<0||y<0||x>=W||y>=H?0:d[(y*W+x)*4+3];
    for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){if(A(x,y)>127&&(A(x-1,y)<=127||A(x+1,y)<=127||A(x,y-1)<=127||A(x,y+1)<=127)){const k=((y-y0+1)*bw+(x-x0+1))*4,v=((x+y)>>2)&1?0:255;o[k]=o[k+1]=o[k+2]=v;o[k+3]=255}}
    ctx2(e).putImageData(id,0,0);sel.edge=e;sel.ex=x0-1;sel.ey=y0-1}
  render();
}
function selAll(){const m=newMask();ctx2(m).fillRect(0,0,doc.w,doc.h);const p=new Path2D();p.rect(0,0,doc.w,doc.h);setSel(m,'new',p)}
function deselect(){sel=null;render()}
function selInverse(){if(!sel)return selAll();const m=newMask(),x=ctx2(m);x.fillRect(0,0,doc.w,doc.h);x.globalCompositeOperation='destination-out';x.drawImage(sel.m,0,0);sel={m,path:null};finishSel()}
function feather(r){if(!sel)return;sel={m:blurCanvas(sel.m,r),path:null};finishSel()}
function selFromAlpha(){const L=AL(),m=newMask();ctx2(m).drawImage(L.c,L.x,L.y);setSel(m,'new',null)}
function applyMasked(L,fn){
  if(!sel){fn(L);return}
  const before=dup(L.c);fn(L);const after=L.c,W=after.width,H=after.height;
  const r=mk(W,H),rx=ctx2(r);rx.drawImage(before,0,0);rx.globalCompositeOperation='destination-out';rx.drawImage(sel.m,-L.x,-L.y);
  const a=mk(W,H),ax=ctx2(a);ax.drawImage(after,0,0);ax.globalCompositeOperation='destination-in';ax.drawImage(sel.m,-L.x,-L.y);
  rx.globalCompositeOperation='lighter';rx.drawImage(a,0,0);L.c=r;L.ctx=rx;rx.globalCompositeOperation='source-over';
}
function floodMask(d,W,H,x,y,tol,contig){
  const m=new Uint8Array(W*H),k0=(y*W+x)*4,t0=d[k0],t1=d[k0+1],t2=d[k0+2],t3=d[k0+3];
  const ok=i=>{const k=i*4;return Math.abs(d[k]-t0)<=tol&&Math.abs(d[k+1]-t1)<=tol&&Math.abs(d[k+2]-t2)<=tol&&Math.abs(d[k+3]-t3)<=tol};
  if(!contig){for(let i=0;i<W*H;i++)if(ok(i))m[i]=1;return m}
  const seen=new Uint8Array(W*H),st=[y*W+x];
  while(st.length){const i=st.pop();if(seen[i])continue;seen[i]=1;if(!ok(i))continue;m[i]=1;const px=i%W;
    if(px>0&&!seen[i-1])st.push(i-1);if(px<W-1&&!seen[i+1])st.push(i+1);if(i>=W&&!seen[i-W])st.push(i-W);if(i<W*(H-1)&&!seen[i+W])st.push(i+W)}
  return m;
}
function wand(p,mode){const L=AL(),x=Math.floor(p.x-L.x),y=Math.floor(p.y-L.y),W=L.c.width,H=L.c.height;if(x<0||y<0||x>=W||y>=H)return;
  const m=floodMask(L.ctx.getImageData(0,0,W,H).data,W,H,x,y,S.tol,S.contig),t=mk(W,H),tc=ctx2(t),id=tc.createImageData(W,H),o=id.data;
  for(let i=0;i<m.length;i++)if(m[i])o[i*4+3]=255;tc.putImageData(id,0,0);const mm=newMask();ctx2(mm).drawImage(t,L.x,L.y);setSel(mm,mode,null)}
const selMode=e=>e.shiftKey?'add':e.altKey?'sub':S.smode;

/* ================= rendering ================= */
let rq=0;const render=()=>{if(!rq)rq=requestAnimationFrame(draw)};
const checker=(()=>{const c=mk(16,16),x=ctx2(c);x.fillStyle='#fff';x.fillRect(0,0,16,16);x.fillStyle='#d4d4d4';x.fillRect(0,0,8,8);x.fillRect(8,8,8,8);return vx.createPattern(c,'repeat')})();
function bbRect(bb,c){const x=Math.max(0,Math.floor(bb.x0)),y=Math.max(0,Math.floor(bb.y0)),x1=Math.min(c.width,Math.ceil(bb.x1)),y1=Math.min(c.height,Math.ceil(bb.y1));return x1>x&&y1>y?{x,y,w:x1-x,h:y1-y}:null}
const rgC=mk(64,64),rg=ctx2(rgC),trC=mk(64,64),tr=ctx2(trC);
const grow=(c,w,h)=>{if(c.width<w||c.height<h){c.width=Math.max(c.width,Math.ceil(w*1.25));c.height=Math.max(c.height,Math.ceil(h*1.25))}};
function compositeStroke(ctx,r,L,ox,oy){
  grow(rgC,r.w,r.h);rg.save();rg.clearRect(0,0,r.w,r.h);
  if(act.soft&&FOK)rg.filter=`blur(${act.soft}px)`;rg.drawImage(strokeC,r.x,r.y,r.w,r.h,0,0,r.w,r.h);rg.filter='none';
  if(act.E){rg.globalCompositeOperation='source-in';rg.drawImage(act.E,r.x,r.y,r.w,r.h,0,0,r.w,r.h)}
  if(sel){rg.globalCompositeOperation='destination-in';rg.drawImage(sel.m,r.x+L.x,r.y+L.y,r.w,r.h,0,0,r.w,r.h)}
  rg.restore();ctx.save();ctx.globalAlpha=act.alpha;ctx.globalCompositeOperation=act.kind==='erase'?'destination-out':'source-over';
  ctx.drawImage(rgC,0,0,r.w,r.h,r.x-(ox||0),r.y-(oy||0),r.w,r.h);ctx.restore();
}
function fit2b(c,w,h){if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
function drawLive(L){
  const r=act&&act.stroke&&L===AL()?bbRect(act.bb,L.c):null;
  if(!r){vx.drawImage(L.c,L.x,L.y);return}
  vx.save();vx.beginPath();vx.rect(L.x,L.y,L.c.width,L.c.height);vx.rect(L.x+r.x,L.y+r.y,r.w,r.h);vx.clip('evenodd');vx.drawImage(L.c,L.x,L.y);vx.restore();
  grow(trC,r.w,r.h);tr.clearRect(0,0,r.w,r.h);tr.drawImage(L.c,r.x,r.y,r.w,r.h,0,0,r.w,r.h);compositeStroke(tr,r,L,r.x,r.y);
  vx.drawImage(trC,0,0,r.w,r.h,L.x+r.x,L.y+r.y,r.w,r.h);
}
function drawT(c){const w=T.f.c.width,h=T.f.c.height;c.save();c.translate(T.cx+T.tx,T.cy+T.ty);c.rotate(T.rot);c.scale(T.sx,T.sy);c.drawImage(T.f.c,-w/2,-h/2);c.restore()}
function tCorners(){const w=T.f.c.width*Math.abs(T.sx)/2,h=T.f.c.height*Math.abs(T.sy)/2,cs=Math.cos(T.rot),sn=Math.sin(T.rot),cx=T.cx+T.tx,cy=T.cy+T.ty;
  const P=(a,b)=>({x:cx+a*cs-b*sn,y:cy+a*sn+b*cs});return{P,w,h,cx,cy}}
function draw(){
  rq=0;const d=Math.min(devicePixelRatio||1,2);
  vx.setTransform(1,0,0,1,0,0);vx.fillStyle='#0d0e10';vx.fillRect(0,0,cv.width,cv.height);if(!doc)return;
  vx.setTransform(d*view.s,0,0,d*view.s,d*view.x,d*view.y);
  vx.save();vx.beginPath();vx.rect(0,0,doc.w,doc.h);vx.clip();vx.fillStyle=checker;vx.fill();
  vx.imageSmoothingEnabled=view.s<2;vx.imageSmoothingQuality=view.s<1?'medium':'low';
  doc.layers.forEach((L,i)=>{if(!L.vis)return;vx.globalAlpha=L.op;vx.globalCompositeOperation=L.blend;
    if(preview&&preview.L===L)vx.drawImage(preview.c,L.x,L.y,L.c.width,L.c.height);else drawLive(L);
    if(i===doc.active){if(act&&act.float)vx.drawImage(act.float.c,act.float.x+act.dx,act.float.y+act.dy);if(T)drawT(vx)}});
  vx.restore();
  const px=1/view.s;vx.lineWidth=px;vx.strokeStyle='rgba(255,255,255,.18)';vx.strokeRect(0,0,doc.w,doc.h);
  if(sel){vx.save();if(act&&act.float)vx.translate(act.dx,act.dy);
    if(sel.path){vx.lineWidth=px;vx.setLineDash([4*px,4*px]);vx.lineDashOffset=-antOff*px;vx.strokeStyle='#000';vx.stroke(sel.path);vx.lineDashOffset=-antOff*px+4*px;vx.strokeStyle='#fff';vx.stroke(sel.path)}
    else if(sel.edge){vx.imageSmoothingEnabled=false;vx.drawImage(sel.edge,sel.ex,sel.ey)}vx.restore()}
  if(act&&act.marq){const a=act.a,b=act.b,r=mqRect(a,b,act.shift);vx.save();vx.lineWidth=px;vx.setLineDash([4*px,4*px]);vx.strokeStyle='#fff';vx.beginPath();
    if(S.mq==='ellipse')vx.ellipse(r.x+r.w/2,r.y+r.h/2,r.w/2,r.h/2,0,0,Math.PI*2);else vx.rect(r.x,r.y,r.w,r.h);vx.stroke();vx.strokeStyle='#000';vx.lineDashOffset=4*px;vx.stroke();vx.restore()}
  if(act&&act.lasso){vx.save();vx.lineWidth=px*1.2;vx.strokeStyle='#fff';vx.beginPath();act.pts.forEach((q,i)=>i?vx.lineTo(q.x,q.y):vx.moveTo(q.x,q.y));vx.stroke();vx.setLineDash([3*px,3*px]);vx.strokeStyle='#000';vx.stroke();vx.restore()}
  if(crop){const r=normR(crop);vx.fillStyle='rgba(0,0,0,.55)';vx.beginPath();vx.rect(0,0,doc.w,doc.h);vx.rect(r.x,r.y,r.w,r.h);vx.fill('evenodd');
    vx.strokeStyle='rgba(255,255,255,.35)';vx.beginPath();for(let k=1;k<3;k++){vx.moveTo(r.x+r.w*k/3,r.y);vx.lineTo(r.x+r.w*k/3,r.y+r.h);vx.moveTo(r.x,r.y+r.h*k/3);vx.lineTo(r.x+r.w,r.y+r.h*k/3)}vx.stroke();
    vx.strokeStyle='#fff';vx.lineWidth=1.5*px;vx.strokeRect(r.x,r.y,r.w,r.h)}
  if(act&&act.line&&act.moved){vx.strokeStyle='#fff';vx.lineWidth=1.5*px;vx.beginPath();vx.moveTo(act.a.x,act.a.y);vx.lineTo(act.b.x,act.b.y);vx.stroke()}
  if(T){const{P,w,h}=tCorners(),hs=(COARSE?9:5)*px;const pts=[P(-w,-h),P(w,-h),P(w,h),P(-w,h)];vx.strokeStyle='#fff';vx.lineWidth=px*1.2;vx.beginPath();pts.forEach((q,i)=>i?vx.lineTo(q.x,q.y):vx.moveTo(q.x,q.y));vx.closePath();vx.stroke();
    const rh=P(0,-h-28*px);vx.beginPath();vx.moveTo(P(0,-h).x,P(0,-h).y);vx.lineTo(rh.x,rh.y);vx.stroke();
    [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].forEach(([a,b])=>{const q=P(a*w,b*h);vx.fillStyle='#fff';vx.fillRect(q.x-hs,q.y-hs,hs*2,hs*2);vx.strokeStyle='#000';vx.strokeRect(q.x-hs,q.y-hs,hs*2,hs*2)});
    vx.beginPath();vx.arc(rh.x,rh.y,hs*1.2,0,Math.PI*2);vx.fillStyle='#f0782a';vx.fill()}
  if(S.tool==='clone'&&cloneSrc){let q=cloneSrc;if(act&&act.stroke&&cloneOff&&hover)q={x:hover.x-cloneOff.dx,y:hover.y-cloneOff.dy};const r=10*px;vx.strokeStyle='#fff';vx.lineWidth=1.5*px;vx.beginPath();vx.moveTo(q.x-r,q.y);vx.lineTo(q.x+r,q.y);vx.moveTo(q.x,q.y-r);vx.lineTo(q.x,q.y+r);vx.stroke();vx.beginPath();vx.arc(q.x,q.y,r*.6,0,7);vx.stroke()}
  if(hover&&!touchMode&&['brush','pencil','eraser','clone','blur','dodge'].includes(S.tool)){vx.beginPath();vx.arc(hover.x,hover.y,Math.max(S.size/2,px*2),0,Math.PI*2);vx.lineWidth=3*px;vx.strokeStyle='rgba(0,0,0,.55)';vx.stroke();vx.lineWidth=px;vx.strokeStyle='#fff';vx.stroke()}
}
const normR=c=>({x:Math.min(c.x,c.x2),y:Math.min(c.y,c.y2),w:Math.abs(c.x2-c.x),h:Math.abs(c.y2-c.y)});
function mqRect(a,b,sq){let w=b.x-a.x,h=b.y-a.y;if(sq){const m=Math.max(Math.abs(w),Math.abs(h));w=Math.sign(w||1)*m;h=Math.sign(h||1)*m}return{x:Math.min(a.x,a.x+w),y:Math.min(a.y,a.y+h),w:Math.abs(w),h:Math.abs(h)}}
function sizeCanvas(){const d=Math.min(devicePixelRatio||1,2),r=ws.getBoundingClientRect();cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);render()}
const wsRO=new ResizeObserver(sizeCanvas);wsRO.observe(ws);
setInterval(()=>{if(sel&&sel.path&&!act){antOff=(antOff+1)%8;render()}},180);

/* ================= view ================= */
function fit(){const r=ws.getBoundingClientRect();if(!r.width||!doc)return;const pad=r.width<600?12:40;const s=Math.min((r.width-pad*2)/doc.w,(r.height-pad*2)/doc.h);view.s=s>0?s:1;view.x=(r.width-doc.w*view.s)/2;view.y=(r.height-doc.h*view.s)/2;status();render()}
function zoomAt(px,py,s){s=clamp(s,.02,32);const dx=(px-view.x)/view.s,dy=(py-view.y)/view.s;view.s=s;view.x=px-dx*s;view.y=py-dy*s;status();render()}
function zoomBy(f){const r=ws.getBoundingClientRect();zoomAt(r.width/2,r.height/2,view.s*f)}
function toDoc(e){const r=ws.getBoundingClientRect();const a=e.clientX-r.left,b=e.clientY-r.top;return{x:(a-view.x)/view.s,y:(b-view.y)/view.s,sx:a,sy:b}}

/* ================= pointer input ================= */
const pts=new Map();
ws.addEventListener('contextmenu',e=>e.preventDefault());
ws.addEventListener('pointerdown',e=>{
  touchMode=e.pointerType==='touch';
  if(innerWidth<=900)$('#panel').classList.remove('open');
  try{ws.setPointerCapture(e.pointerId)}catch(_){}
  const p=toDoc(e);pts.set(e.pointerId,p);
  if(pts.size===2){cancelAct();const[a,b]=[...pts.values()];pinch={d:Math.hypot(a.sx-b.sx,a.sy-b.sy)||1,cx:(a.sx+b.sx)/2,cy:(a.sy+b.sy)/2,v:{...view},t:Date.now(),moved:false};return}
  if(pts.size>2||!doc)return;
  if(e.button===1||S.tool==='hand'||spaceDown){act={pan:true,sx:p.sx,sy:p.sy,v:{...view}};ws.style.cursor='grabbing';return}
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(T){tStart(p,e);return}
  start(p,e);render();
});
ws.addEventListener('pointermove',e=>{
  const p=toDoc(e);hover=p;if(pts.has(e.pointerId))pts.set(e.pointerId,p);
  if(pinch&&pts.size>=2){const[a,b]=[...pts.values()];const d=Math.hypot(a.sx-b.sx,a.sy-b.sy),cx=(a.sx+b.sx)/2,cy=(a.sy+b.sy)/2;
    if(Math.abs(d-pinch.d)>12||Math.hypot(cx-pinch.cx,cy-pinch.cy)>12)pinch.moved=true;
    const v=pinch.v,s=clamp(v.s*d/pinch.d,.02,32),dx=(pinch.cx-v.x)/v.s,dy=(pinch.cy-v.y)/v.s;view.s=s;view.x=cx-dx*s;view.y=cy-dy*s;status();render();return}
  if(doc&&p.x>=0&&p.y>=0&&p.x<doc.w&&p.y<doc.h)$('#stPos').textContent=`X ${p.x|0}  Y ${p.y|0}`;
  if(!act){if(['brush','pencil','eraser','clone','blur','dodge'].includes(S.tool))render();return}
  if(act.pan){view.x=act.v.x+p.sx-act.sx;view.y=act.v.y+p.sy-act.sy;render();return}
  if(act.tr){tMove(p,e);render();return}
  const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];
  (evs.length>1?evs:[e]).forEach(ce=>moveTool(toDoc(ce),ce));render();
});
const up=e=>{
  pts.delete(e.pointerId);
  if(pinch){if(!pinch.moved&&!pinch.done&&Date.now()-pinch.t<350){pinch.done=true;doUndo();toast('Undo (2 ungli tap)')}if(pts.size<2&&!pts.size)pinch=null;act=null;return}
  if(act){if(act.pan)setCursor();else if(act.tr){act=null;optsRender()}else endTool(toDoc(e),e);act=null;render()}
};
ws.addEventListener('pointerup',up);ws.addEventListener('pointercancel',up);
ws.addEventListener('pointerleave',()=>{hover=null;render()});
ws.addEventListener('wheel',e=>{e.preventDefault();if(!doc)return;const p=toDoc(e);
  const pad=!e.ctrlKey&&(Math.abs(e.deltaX)>0||(e.deltaMode===0&&!Number.isInteger(e.deltaY)));
  if(e.shiftKey){view.x-=e.deltaY||e.deltaX;render()}else if(e.ctrlKey||!pad)zoomAt(p.sx,p.sy,view.s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)));
  else{view.x-=e.deltaX;view.y-=e.deltaY;render()}},{passive:false});
function cancelAct(){if(act&&act.float&&act.hist){silentUndo()}else if(act&&act.hist)silentUndo();if(act&&act.stroke)sx.clearRect(0,0,strokeC.width,strokeC.height);act=null;render()}

/* ================= tools ================= */
const width=e=>e.pointerType==='pen'&&e.pressure>0?S.size*(.15+.85*e.pressure):S.size;
const growBB=(x,y,m)=>{const b=act.bb;b.x0=Math.min(b.x0,x-m);b.y0=Math.min(b.y0,y-m);b.x1=Math.max(b.x1,x+m);b.y1=Math.max(b.y1,y+m)};
function startStroke(name,L,kind,lx,ly,e,E,soft){
  fit2(strokeC,L.c.width,L.c.height);
  act={stroke:true,name,kind,lx,ly,soft,E,alpha:S.op/100,bb:{x0:lx,y0:ly,x1:lx,y1:ly}};
  sx.lineCap=sx.lineJoin='round';sx.strokeStyle=sx.fillStyle=kind==='paint'?S.fg:'#000';
  const w=width(e);sx.beginPath();sx.arc(lx,ly,w/2,0,Math.PI*2);sx.fill();growBB(lx,ly,w/2+soft*3+2);
}
function makeEffect(kind,L){const c=mk(L.c.width,L.c.height),x=ctx2(c);
  if(kind==='clone'){x.drawImage(L.c,cloneOff.dx,cloneOff.dy);return c}
  if(kind==='blur')return blurCanvas(L.c,Math.max(2,S.size/10));
  x.drawImage(L.c,0,0);
  if(kind==='sharpen'){const id=x.getImageData(0,0,c.width,c.height);sharpenData(id.data,c.width,c.height,.8);x.putImageData(id,0,0);return c}
  const F={dodge:'brightness(1.35)',burn:'brightness(.7) saturate(1.15)',sponge:'saturate(.15)'}[kind];
  if(FOK){x.clearRect(0,0,c.width,c.height);x.filter=F;x.drawImage(L.c,0,0);x.filter='none';return c}
  const id=x.getImageData(0,0,c.width,c.height),d=id.data;
  if(kind==='sponge'){for(let i=0;i<d.length;i+=4){const g=.3*d[i]+.59*d[i+1]+.11*d[i+2];d[i]=g+(d[i]-g)*.15;d[i+1]=g+(d[i+1]-g)*.15;d[i+2]=g+(d[i+2]-g)*.15}}
  else{const f=kind==='dodge'?1.35:.7,l=mkLut(v=>v*f);lutData(d,l,l,l)}
  x.putImageData(id,0,0);return c}
function start(p,e){
  const L=AL(),lx=p.x-L.x,ly=p.y-L.y,t=S.tool;
  if(t==='zoom'){zoomAt(p.sx,p.sy,view.s*(e.altKey||S.zmode==='out'?.5:2));return}
  if(t==='eyedrop'){pick(p);return}
  if(t==='marquee'){act={marq:true,a:p,b:p,mode:selMode(e),shift:false};return}
  if(t==='lasso'){act={lasso:true,pts:[p],mode:selMode(e)};return}
  if(t==='wand'){wand(p,selMode(e));return}
  if(t==='crop'){const x=clamp(p.x,0,doc.w),y=clamp(p.y,0,doc.h);act={crop:true};crop={x,y,x2:x,y2:y};return}
  if(t==='text'){textDlg(p);return}
  if(!L.vis)return toast('Ye layer hidden hai — pehle eye on karein');
  const soft=(100-S.hard)/100*S.size/3;
  if(t==='brush')startStroke('Brush',L,'paint',lx,ly,e,null,soft);
  else if(t==='pencil')startStroke('Pencil',L,'paint',lx,ly,e,null,0);
  else if(t==='eraser')startStroke('Eraser',L,'erase',lx,ly,e,null,soft);
  else if(t==='clone'){
    if(e.altKey||cloneSetMode){cloneSrc={x:p.x,y:p.y};cloneOff=null;cloneSetMode=false;optsRender();toast('Clone source set');return}
    if(!cloneSrc)return toast(COARSE?'Pehle "Source chunein" dabakar source par tap karein':'Pehle Alt+click se source chunein');
    if(!cloneOff)cloneOff={dx:p.x-cloneSrc.x,dy:p.y-cloneSrc.y};
    const E=makeEffect('clone',L);startStroke('Clone Stamp',L,'paint',lx,ly,e,E,soft);
  }
  else if(t==='blur'){
    if(S.bmode==='smudge'){pushHist('Smudge','active');act={smudge:true,hist:true,last:{x:lx,y:ly}};return}
    const E=makeEffect(S.bmode,L);startStroke(S.bmode==='blur'?'Blur':'Sharpen',L,'paint',lx,ly,e,E,soft);
  }
  else if(t==='dodge'){const E=makeEffect(S.dmode,L);startStroke({dodge:'Dodge',burn:'Burn',sponge:'Sponge'}[S.dmode],L,'paint',lx,ly,e,E,soft)}
  else if(t==='shape'||t==='gradient'){fit2(strokeC,L.c.width,L.c.height);
    act={stroke:true,name:t==='shape'?'Shape':'Gradient',kind:'paint',x0:lx,y0:ly,soft:0,shape:t==='shape',line:t==='gradient',a:p,b:p,alpha:S.op/100,bb:{x0:0,y0:0,x1:L.c.width,y1:L.c.height}}}
  else if(t==='move'){
    if(sel){pushHist('Move','active');const f=cutFloat(L);if(!f){silentUndo();return}act={float:f,hist:true,x0:p.x,y0:p.y,dx:0,dy:0}}
    else{pushHist('Move');act={move:true,hist:true,x0:p.x,y0:p.y,lx:L.x,ly:L.y}}}
  else if(t==='bucket'){pushHist('Paint Bucket','active');let ok=false;applyMasked(L,L2=>{ok=bucket(L2,Math.floor(lx),Math.floor(ly))});if(!ok)silentUndo();thumbs()}
}
function smudgeStep(L,a,b){const s=Math.ceil(S.size)+2,r=S.size/2;if(!smP||smP.width!==s){smP=mk(s,s)}const pc=ctx2(smP);pc.clearRect(0,0,s,s);pc.drawImage(L.c,a.x-s/2,a.y-s/2,s,s,0,0,s,s);
  const c=L.ctx;c.save();c.beginPath();c.arc(b.x,b.y,r,0,Math.PI*2);c.clip();c.globalAlpha=S.op/100*.9;c.drawImage(smP,b.x-s/2,b.y-s/2);c.restore()}
let smP=null;
function drawShape(c,x,y,w,h){
  c.save();c.fillStyle=c.strokeStyle=S.fg;c.lineWidth=S.size;c.lineJoin=c.lineCap='round';c.beginPath();
  if(S.shape==='line'){c.moveTo(x,y);c.lineTo(x+w,y+h);c.stroke()}
  else{if(S.shape==='rect')c.rect(x,y,w,h);else if(S.shape==='round'){const rx=Math.min(Math.abs(w),Math.abs(h))*.18,X=Math.min(x,x+w),Y=Math.min(y,y+h),W=Math.abs(w),H=Math.abs(h);
      c.moveTo(X+rx,Y);c.arcTo(X+W,Y,X+W,Y+H,rx);c.arcTo(X+W,Y+H,X,Y+H,rx);c.arcTo(X,Y+H,X,Y,rx);c.arcTo(X,Y,X+W,Y,rx);c.closePath()}
    else c.ellipse(x+w/2,y+h/2,Math.abs(w/2),Math.abs(h/2),0,0,Math.PI*2);S.fill?c.fill():c.stroke()}
  c.restore();
}
function moveTool(p,e){
  const L=AL(),lx=p.x-L.x,ly=p.y-L.y;
  if(act.marq){act.b=p;act.shift=e.shiftKey&&act.mode!=='add'}
  else if(act.lasso){const q=act.pts[act.pts.length-1];if(Math.hypot(q.x-p.x,q.y-p.y)*view.s>2)act.pts.push(p)}
  else if(act.smudge){const a=act.last,dist=Math.hypot(lx-a.x,ly-a.y),step=Math.max(1,S.size/6),n=Math.ceil(dist/step);let pr=a;
    for(let i=1;i<=n;i++){const q={x:a.x+(lx-a.x)*i/n,y:a.y+(ly-a.y)*i/n};smudgeStep(L,pr,q);pr=q}act.last={x:lx,y:ly}}
  else if(act.stroke&&!act.shape&&!act.line){const w=width(e);sx.lineWidth=w;sx.beginPath();sx.moveTo(act.lx,act.ly);sx.lineTo(lx,ly);sx.stroke();act.lx=lx;act.ly=ly;growBB(lx,ly,w/2+act.soft*3+2)}
  else if(act.shape){sx.clearRect(0,0,strokeC.width,strokeC.height);let w=lx-act.x0,h=ly-act.y0;
    if(e.shiftKey){const m=Math.max(Math.abs(w),Math.abs(h));w=Math.sign(w||1)*m;h=Math.sign(h||1)*m}drawShape(sx,act.x0,act.y0,w,h);act.moved=true}
  else if(act.line){act.b=p;sx.clearRect(0,0,strokeC.width,strokeC.height);const g=S.grad==='radial'?sx.createRadialGradient(act.x0,act.y0,0,act.x0,act.y0,Math.hypot(lx-act.x0,ly-act.y0)||1):sx.createLinearGradient(act.x0,act.y0,lx,ly);
    g.addColorStop(0,S.fg);g.addColorStop(1,S.bg);sx.fillStyle=g;sx.fillRect(0,0,strokeC.width,strokeC.height);act.moved=Math.hypot(p.x-act.a.x,p.y-act.a.y)>2}
  else if(act.move){L.x=Math.round(act.lx+p.x-act.x0);L.y=Math.round(act.ly+p.y-act.y0);act.moved=true}
  else if(act.float){act.dx=Math.round(p.x-act.x0);act.dy=Math.round(p.y-act.y0)}
  else if(act.crop){crop.x2=clamp(p.x,0,doc.w);crop.y2=clamp(p.y,0,doc.h)}
}
function endTool(){
  const L=AL();
  if(act.marq){const r=mqRect(act.a,act.b,act.shift);if(r.w*view.s<3||r.h*view.s<3){if(act.mode==='new')deselect();return}
    const p=new Path2D();if(S.mq==='ellipse')p.ellipse(r.x+r.w/2,r.y+r.h/2,r.w/2,r.h/2,0,0,Math.PI*2);else p.rect(r.x,r.y,r.w,r.h);const m=newMask();ctx2(m).fill(p);setSel(m,act.mode,p)}
  else if(act.lasso){if(act.pts.length<3){if(act.mode==='new')deselect();return}const p=new Path2D();act.pts.forEach((q,i)=>i?p.lineTo(q.x,q.y):p.moveTo(q.x,q.y));p.closePath();const m=newMask();ctx2(m).fill(p);setSel(m,act.mode,p)}
  else if(act.stroke){
    if((act.shape||act.line)&&!act.moved){sx.clearRect(0,0,strokeC.width,strokeC.height);return}
    const r=bbRect(act.bb,L.c);if(r){pushPatch(act.name,L,r);compositeStroke(L.ctx,r,L)}sx.clearRect(0,0,strokeC.width,strokeC.height);thumbs()}
  else if(act.smudge)thumbs();
  else if(act.move){if(!act.moved)silentUndo();else thumbs()}
  else if(act.float){const f=act.float;L.ctx.drawImage(f.c,f.x+act.dx-L.x,f.y+act.dy-L.y);
    if(act.dx||act.dy){const m=newMask();ctx2(m).drawImage(sel.m,act.dx,act.dy);let p=null;if(sel.path){p=new Path2D();p.addPath(sel.path,new DOMMatrix().translate(act.dx,act.dy))}sel={m,path:p};finishSel()}else{silentUndo()}thumbs()}
  else if(act.crop){const r=normR(crop);if(r.w<3||r.h<3)crop=null;optsRender()}
}
function alphaBB(c){const W=c.width,H=c.height,d=ctx2(c).getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++){const row=y*W;for(let x=0;x<W;x++)if(d[(row+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y}}return x1<0?null:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}}
function cutFloat(L){
  if(sel){const b=sel.bb,c=mk(b.w,b.h),x=ctx2(c);x.drawImage(L.c,b.x-L.x,b.y-L.y,b.w,b.h,0,0,b.w,b.h);x.globalCompositeOperation='destination-in';x.drawImage(sel.m,b.x,b.y,b.w,b.h,0,0,b.w,b.h);
    L.ctx.save();L.ctx.globalCompositeOperation='destination-out';L.ctx.drawImage(sel.m,-L.x,-L.y);L.ctx.restore();return{c,x:b.x,y:b.y}}
  const b=alphaBB(L.c);if(!b)return null;const c=mk(b.w,b.h);ctx2(c).drawImage(L.c,b.x,b.y,b.w,b.h,0,0,b.w,b.h);L.ctx.clearRect(b.x,b.y,b.w,b.h);return{c,x:b.x+L.x,y:b.y+L.y}}
function pick(p){const x=Math.floor(p.x),y=Math.floor(p.y);if(x<0||y<0||x>=doc.w||y>=doc.h)return;
  const c=mk(1,1),cx=ctx2(c);doc.layers.forEach(L=>{if(!L.vis)return;cx.globalAlpha=L.op;cx.globalCompositeOperation=L.blend;cx.drawImage(L.c,L.x-x,L.y-y)});
  const d=cx.getImageData(0,0,1,1).data;if(!d[3])return toast('Yahan transparent area hai');S.fg=hex(d);colorsRender()}
function bucket(L,x,y){const W=L.c.width,H=L.c.height;if(x<0||y<0||x>=W||y>=H)return false;
  const id=L.ctx.getImageData(0,0,W,H),d=id.data,m=floodMask(d,W,H,x,y,S.tol,S.contig),[r,g,b]=rgb(S.fg),fa=S.op/100;
  for(let i=0;i<m.length;i++){if(!m[i])continue;const k=i*4,oa=d[k+3]/255,na=fa+oa*(1-fa);if(na>0){d[k]=(r*fa+d[k]*oa*(1-fa))/na;d[k+1]=(g*fa+d[k+1]*oa*(1-fa))/na;d[k+2]=(b*fa+d[k+2]*oa*(1-fa))/na}d[k+3]=na*255}
  L.ctx.putImageData(id,0,0);return true}

/* ================= free transform ================= */
function startT(){if(T)return;const L=AL();if(!L.vis)return toast('Layer hidden hai');pushHist('Free Transform','active');const f=cutFloat(L);if(!f){silentUndo();return toast('Layer khali hai')}
  T={f,cx:f.x+f.c.width/2,cy:f.y+f.c.height/2,sx:1,sy:1,rot:0,tx:0,ty:0};optsRender();render()}
function applyT(){if(!T)return;const L=AL();L.ctx.save();L.ctx.translate(-L.x,-L.y);L.ctx.imageSmoothingQuality='high';drawT(L.ctx);L.ctx.restore();
  if(sel){const m=newMask(),x=ctx2(m);drawT(x);sel={m,path:null};finishSel()}T=null;optsRender();thumbs();render()}
function cancelT(){if(!T)return;T=null;silentUndo();optsRender();refresh()}
function tStart(p,e){const{P,w,h,cx,cy}=tCorners(),tol=(COARSE?26:12)/view.s;const hs=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
  const rh=P(0,-h-28/view.s);if(Math.hypot(p.x-rh.x,p.y-rh.y)<tol){act={tr:'rot',a0:Math.atan2(p.y-cy,p.x-cx)-T.rot};return}
  for(const[a,b]of hs){const q=P(a*w,b*h);if(Math.hypot(p.x-q.x,p.y-q.y)<tol){act={tr:'scale',hx:a,hy:b,F:P(-a*w,-b*h)};return}}
  const cs=Math.cos(-T.rot),sn=Math.sin(-T.rot),dx=p.x-cx,dy=p.y-cy,lx=dx*cs-dy*sn,ly=dx*sn+dy*cs;
  if(Math.abs(lx)<=w&&Math.abs(ly)<=h)act={tr:'move',x0:p.x,y0:p.y,tx0:T.tx,ty0:T.ty};else act={tr:'rot',a0:Math.atan2(p.y-cy,p.x-cx)-T.rot}}
function tMove(p,e){const w0=T.f.c.width,h0=T.f.c.height;
  if(act.tr==='move'){T.tx=act.tx0+p.x-act.x0;T.ty=act.ty0+p.y-act.y0}
  else if(act.tr==='rot'){const{cx,cy}=tCorners();let a=Math.atan2(p.y-cy,p.x-cx)-act.a0;if(e.shiftKey)a=Math.round(a/(Math.PI/12))*Math.PI/12;T.rot=a}
  else{const cs=Math.cos(-T.rot),sn=Math.sin(-T.rot),dx=p.x-act.F.x,dy=p.y-act.F.y;let vx2=dx*cs-dy*sn,vy2=dx*sn+dy*cs;
    let W=Math.abs(T.sx)*w0,H=Math.abs(T.sy)*h0;
    if(act.hx&&act.hy){if(!e.shiftKey){const k=Math.max(Math.abs(vx2)/w0,Math.abs(vy2)/h0);vx2=Math.sign(vx2||1)*k*w0;vy2=Math.sign(vy2||1)*k*h0}W=Math.abs(vx2);H=Math.abs(vy2)}
    else if(act.hx){W=Math.abs(vx2);vy2=0}else{H=Math.abs(vy2);vx2=0}
    T.sx=Math.sign(T.sx)*Math.max(1,W)/w0;T.sy=Math.sign(T.sy)*Math.max(1,H)/h0;
    const c2=Math.cos(T.rot),s2=Math.sin(T.rot),hx=vx2/2,hy=vy2/2;T.tx=act.F.x+hx*c2-hy*s2-T.cx;T.ty=act.F.y+hx*s2+hy*c2-T.cy}
  const o=$('#tInfo');if(o)o.textContent=`W ${Math.round(Math.abs(T.sx)*100)}%  H ${Math.round(Math.abs(T.sy)*100)}%  ${Math.round(T.rot*180/Math.PI)}°`}

/* ================= adjustments & filters (dialogs with live preview) ================= */
const ADJ={
 levels:['Levels',[['ib','Input black',0,253,0],['ig','Gamma',10,300,100],['iw','Input white',2,255,255],['ob','Output black',0,255,0],['ow','Output white',0,255,255]],
  (d,v)=>{const ib=v.ib,iw=Math.max(v.iw,ib+1),g=v.ig/100,l=mkLut(x=>{const t=clamp((x-ib)/(iw-ib),0,1)**(1/g);return v.ob+t*(v.ow-v.ob)});lutData(d,l,l,l)}],
 bc:['Brightness/Contrast',[['b','Brightness',-150,150,0],['c','Contrast',-100,100,0]],
  (d,v)=>{const c=v.c*2.55,f=259*(c+255)/(255*(259-c)),l=mkLut(x=>f*(x-128)+128+v.b);lutData(d,l,l,l)}],
 hs:['Hue/Saturation',[['h','Hue',-180,180,0],['s','Saturation',-100,100,0],['l','Lightness',-100,100,0]],
  (d,v)=>{const hs=v.h/360,sf=1+v.s/100,lf=v.l/100;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;let[h,s,l]=rgb2hsl(d[i],d[i+1],d[i+2]);h=(h+hs+1)%1;s=clamp(s*sf,0,1);l=lf>0?l+(1-l)*lf:l*(1+lf);const o=hsl2rgb(h,s,l);d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2]}}],
 cb:['Color Balance',[['r','Cyan ↔ Red',-100,100,0],['g','Magenta ↔ Green',-100,100,0],['b','Yellow ↔ Blue',-100,100,0]],
  (d,v)=>{const f=a=>mkLut(x=>x+a*.9*(1-Math.abs(x-128)/160));lutData(d,f(v.r),f(v.g),f(v.b))}],
 thr:['Threshold',[['t','Level',1,255,128]],(d,v)=>{for(let i=0;i<d.length;i+=4){const y=.299*d[i]+.587*d[i+1]+.114*d[i+2]>=v.t?255:0;d[i]=d[i+1]=d[i+2]=y}}],
 post:['Posterize',[['n','Levels',2,32,5]],(d,v)=>{const n=v.n-1,l=mkLut(x=>Math.round(x/255*n)*255/n);lutData(d,l,l,l)}],
 gblur:['Gaussian Blur',[['r','Radius (px)',1,80,6]],(d,v,w,h,k)=>blurData(d,w,h,v.r*k),(L,v)=>{const b=blurCanvas(L.c,v.r);L.ctx.clearRect(0,0,L.c.width,L.c.height);L.ctx.drawImage(b,0,0)}],
 usm:['Unsharp Mask',[['a','Amount %',10,300,120],['r','Radius (px)',1,30,3]],(d,v,w,h,k)=>{const b=new Uint8ClampedArray(d);blurData(b,w,h,Math.max(1,v.r*k));const a=v.a/100;for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)d[i+c]=d[i+c]+a*(d[i+c]-b[i+c])}],
 noise:['Add Noise',[['a','Amount',1,100,18],['m','Monochrome (0/1)',0,1,1]],(d,v)=>{const a=v.a*2.2;for(let i=0;i<d.length;i+=4){if(v.m){const n=(Math.random()-.5)*a;d[i]+=n;d[i+1]+=n;d[i+2]+=n}else{d[i]+=(Math.random()-.5)*a;d[i+1]+=(Math.random()-.5)*a;d[i+2]+=(Math.random()-.5)*a}}}],
 mosaic:['Mosaic',[['n','Cell size (px)',2,120,16]],(d,v,w,h,k)=>{const n=Math.max(1,Math.round(v.n*k));for(let by=0;by<h;by+=n)for(let bx=0;bx<w;bx+=n){let r=0,g=0,b=0,a=0,c=0;const ex=Math.min(w,bx+n),ey=Math.min(h,by+n);
   for(let y=by;y<ey;y++)for(let x=bx;x<ex;x++){const i=(y*w+x)*4;r+=d[i];g+=d[i+1];b+=d[i+2];a+=d[i+3];c++}for(let y=by;y<ey;y++)for(let x=bx;x<ex;x++){const i=(y*w+x)*4;d[i]=r/c;d[i+1]=g/c;d[i+2]=b/c;d[i+3]=a/c}}}],
 vig:['Vignette',[['a','Amount %',0,100,55],['s','Size %',10,100,55]],(d,v,w,h)=>{const cx=w/2,cy=h/2,R=Math.hypot(cx,cy),r0=R*v.s/100,a=v.a/100;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=clamp((Math.hypot(x-cx,y-cy)-r0)/(R-r0||1),0,1),f=1-a*t*t,i=(y*w+x)*4;d[i]*=f;d[i+1]*=f;d[i+2]*=f}}]
};
function adjDlg(key){
  if(T)return toast('Pehle transform Apply karein');const[name,ctrls,fn,canvasFn]=ADJ[key];const L=AL();if(!L.vis)return toast('Layer hidden hai');
  const k=Math.min(1,1400/Math.max(L.c.width,L.c.height)),sw=Math.max(1,Math.round(L.c.width*k)),sh=Math.max(1,Math.round(L.c.height*k));
  const small=mk(sw,sh),scx=ctx2(small);scx.drawImage(L.c,0,0,sw,sh);const base=scx.getImageData(0,0,sw,sh);
  let mSmall=null;if(sel){mSmall=mk(sw,sh);ctx2(mSmall).drawImage(sel.m,-L.x*k,-L.y*k,doc.w*k,doc.h*k)}
  const v={};ctrls.forEach(c=>v[c[0]]=c[4]);preview={L,c:mk(sw,sh)};let pend=0;
  const upd=()=>{pend=0;const id=new ImageData(new Uint8ClampedArray(base.data),sw,sh);fn(id.data,v,sw,sh,k);const pc=ctx2(preview.c);pc.clearRect(0,0,sw,sh);
    if(mSmall){pc.drawImage(small,0,0);const t=mk(sw,sh),tc=ctx2(t);tc.putImageData(id,0,0);tc.globalCompositeOperation='destination-in';tc.drawImage(mSmall,0,0);pc.drawImage(t,0,0)}else pc.putImageData(id,0,0);render()};
  const m=modal(`<h2>${name}</h2>${ctrls.map(c=>`<label class="ar"><span>${c[1]}</span><input type="range" data-a="${c[0]}" min="${c[2]}" max="${c[3]}" value="${c[4]}"><output>${c[4]}</output></label>`).join('')}
    <label class="chk"><input type="checkbox" id="pvw" checked> Preview</label>`,()=>{
      preview=null;busy(true);setTimeout(()=>{pushHist(name,'active');applyMasked(L,L2=>{if(canvasFn&&FOK)canvasFn(L2,v);else{const id=L2.ctx.getImageData(0,0,L2.c.width,L2.c.height);fn(id.data,v,L2.c.width,L2.c.height,1);L2.ctx.putImageData(id,0,0)}});busy(false);thumbs();render()},30)},'OK',true,()=>{preview=null;render()});
  m.addEventListener('input',e=>{const a=e.target.dataset.a;if(a){v[a]=+e.target.value;e.target.nextElementSibling.textContent=e.target.value;if(!pend)pend=requestAnimationFrame(upd)}
    if(e.target.id==='pvw'){if(e.target.checked){preview={L,c:preview?preview.c:mk(sw,sh)};upd()}else{preview=null;render()}}});
  upd();
}
function quick(name,fn){if(T)return;const L=AL();busy(true);setTimeout(()=>{pushHist(name,'active');applyMasked(L,L2=>{const id=L2.ctx.getImageData(0,0,L2.c.width,L2.c.height);fn(id.data,L2.c.width,L2.c.height);L2.ctx.putImageData(id,0,0)});busy(false);thumbs();render()},30)}
const desat=d=>{for(let i=0;i<d.length;i+=4){const g=.299*d[i]+.587*d[i+1]+.114*d[i+2];d[i]=d[i+1]=d[i+2]=g}};
const invert=d=>{for(let i=0;i<d.length;i+=4){d[i]=255-d[i];d[i+1]=255-d[i+1];d[i+2]=255-d[i+2]}};
const sepia=d=>{for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];d[i]=r*.393+g*.769+b*.189;d[i+1]=r*.349+g*.686+b*.168;d[i+2]=r*.272+g*.534+b*.131}};
function autoLevels(d){const hs=[0,1,2].map(()=>new Uint32Array(256));let n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<8)continue;n++;hs[0][d[i]]++;hs[1][d[i+1]]++;hs[2][d[i+2]]++}if(!n)return;
  const L=hs.map(h=>{let a=0,lo=0,hi=255;for(let v=0;v<256;v++){a+=h[v];if(a>n*.005){lo=v;break}}a=0;for(let v=255;v>=0;v--){a+=h[v];if(a>n*.005){hi=v;break}}hi=Math.max(hi,lo+1);return mkLut(v=>(v-lo)*255/(hi-lo))});lutData(d,L[0],L[1],L[2])}
const emboss=(d,w,h)=>conv3(d,w,h,[-2,-1,0,-1,1,1,0,1,2],0);
const edges=(d,w,h)=>{conv3(d,w,h,[-1,-1,-1,-1,8,-1,-1,-1,-1],0);invert(d)};
function oldPhoto(d,w,h){sepia(d);for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*26;d[i]+=n;d[i+1]+=n;d[i+2]+=n}ADJ.vig[2](d,{a:60,s:45},w,h)}

/* ================= image & layer ops ================= */
function transformAll(name,nw,nh,fn){if(T)applyT();pushHist(name,null,true);doc.layers.forEach(L=>{const c=mk(nw,nh),x=ctx2(c);x.imageSmoothingQuality='high';fn(x);x.drawImage(L.c,L.x,L.y);L.c=c;L.ctx=x;L.x=L.y=0});
  doc.w=Math.round(nw);doc.h=Math.round(nh);crop=null;sel=null;fit();refresh();optsRender()}
function rotate(dir){const w=doc.w,h=doc.h;if(dir===2)transformAll('Rotate 180°',w,h,x=>{x.translate(w,h);x.rotate(Math.PI)});
  else if(dir===1)transformAll('Rotate 90° CW',h,w,x=>{x.translate(h,0);x.rotate(Math.PI/2)});else transformAll('Rotate 90° CCW',h,w,x=>{x.translate(0,w);x.rotate(-Math.PI/2)})}
function flip(hz){const w=doc.w,h=doc.h;transformAll(hz?'Flip Canvas H':'Flip Canvas V',w,h,x=>{if(hz){x.translate(w,0);x.scale(-1,1)}else{x.translate(0,h);x.scale(1,-1)}})}
function flipLayer(hz){const L=AL();pushHist(hz?'Flip Layer H':'Flip Layer V','active');applyMasked(L,L2=>{const s=dup(L2.c),W=s.width,H=s.height;L2.ctx.clearRect(0,0,W,H);L2.ctx.save();if(hz){L2.ctx.translate(W,0);L2.ctx.scale(-1,1)}else{L2.ctx.translate(0,H);L2.ctx.scale(1,-1)}L2.ctx.drawImage(s,0,0);L2.ctx.restore()});thumbs();render()}
function applyCrop(){if(!crop)return;const r=normR(crop),x0=Math.round(r.x),y0=Math.round(r.y);crop=null;transformAll('Crop',Math.round(r.w),Math.round(r.h),x=>x.translate(-x0,-y0))}
function cropToSel(){if(!sel)return toast('Pehle selection banayein');const b=sel.bb;transformAll('Crop',b.w,b.h,x=>x.translate(-b.x,-b.y))}
function flattenImg(){pushHist('Flatten Image');const c=flatComp(),L=layer('Background');L.ctx.drawImage(c,0,0);doc.layers=[L];doc.active=0;refresh()}
function mergeVisible(){pushHist('Merge Visible');const c=flatComp(),L=layer('Merged');L.ctx.drawImage(c,0,0);doc.layers=doc.layers.filter(l=>!l.vis);doc.layers.push(L);doc.active=doc.layers.length-1;refresh()}
function addLayer(){pushHist('New Layer');const L=layer('Layer '+(++layerN));doc.layers.splice(doc.active+1,0,L);doc.active++;refresh()}
function dupLayer(){const s=AL();pushHist(sel?'Layer via Copy':'Duplicate Layer');const L=layer(sel?'Layer '+(++layerN):s.name+' copy');
  L.ctx.drawImage(s.c,s.x,s.y);if(sel){L.ctx.globalCompositeOperation='destination-in';L.ctx.drawImage(sel.m,0,0);L.ctx.globalCompositeOperation='source-over'}Object.assign(L,{op:s.op,blend:s.blend});doc.layers.splice(doc.active+1,0,L);doc.active++;refresh()}
function cutLayer(){if(!sel)return;const s=AL();pushHist('Layer via Cut','active');const L=layer('Layer '+(++layerN));L.ctx.drawImage(s.c,s.x,s.y);L.ctx.globalCompositeOperation='destination-in';L.ctx.drawImage(sel.m,0,0);L.ctx.globalCompositeOperation='source-over';
  s.ctx.save();s.ctx.globalCompositeOperation='destination-out';s.ctx.drawImage(sel.m,-s.x,-s.y);s.ctx.restore();doc.layers.splice(doc.active+1,0,L);doc.active++;refresh()}
function delLayer(){if(doc.layers.length<2)return toast('Aakhri layer delete nahi ho sakti');pushHist('Delete Layer');doc.layers.splice(doc.active,1);doc.active=Math.max(0,doc.active-1);refresh()}
function mergeDown(){if(!doc.active)return toast('Neeche koi layer nahi hai');const b=doc.layers[doc.active-1];pushHist('Merge Down',[b]);const t=AL();
  b.ctx.save();b.ctx.globalAlpha=t.op;b.ctx.globalCompositeOperation=t.blend;if(t.vis)b.ctx.drawImage(t.c,t.x-b.x,t.y-b.y);b.ctx.restore();doc.layers.splice(doc.active,1);doc.active--;refresh()}
function moveLayer(d){const i=doc.active,j=i+d;if(j<0||j>=doc.layers.length)return;pushHist(d>0?'Bring Forward':'Send Backward');const a=doc.layers;[a[i],a[j]]=[a[j],a[i]];doc.active=j;refresh()}
function fillWith(col,name){const L=AL();pushHist(name||'Fill','active');applyMasked(L,L2=>{L2.ctx.save();L2.ctx.globalAlpha=S.op/100;L2.ctx.fillStyle=col;L2.ctx.fillRect(0,0,L2.c.width,L2.c.height);L2.ctx.restore()});thumbs();render()}
function clearSel(){const L=AL();pushHist('Clear','active');if(sel){L.ctx.save();L.ctx.globalCompositeOperation='destination-out';L.ctx.drawImage(sel.m,-L.x,-L.y);L.ctx.restore()}else L.ctx.clearRect(0,0,L.c.width,L.c.height);thumbs();render()}
function copySel(merged){const src=merged?flatComp():null,L=AL(),b=sel?sel.bb:{x:0,y:0,w:doc.w,h:doc.h},c=mk(b.w,b.h),x=ctx2(c);
  if(merged)x.drawImage(src,-b.x,-b.y);else x.drawImage(L.c,L.x-b.x,L.y-b.y);if(sel){x.globalCompositeOperation='destination-in';x.drawImage(sel.m,-b.x,-b.y)}clipb={c,x:b.x,y:b.y};toast('Copy ho gaya')}
function cutSel(){copySel();clearSel()}
function pasteClip(){if(!clipb)return toast('Clipboard khali hai');pushHist('Paste');const L=layer('Layer '+(++layerN));L.ctx.drawImage(clipb.c,clipb.x,clipb.y);doc.layers.splice(doc.active+1,0,L);doc.active++;refresh()}
function dropShadow(){const L=AL();modal(`<h2>Drop Shadow</h2>${[['dx','Distance X',-100,100,10],['dy','Distance Y',-100,100,12],['b','Blur',0,60,14],['o','Opacity %',0,100,55]].map(c=>`<label class="ar"><span>${c[1]}</span><input type="range" data-k="${c[0]}" min="${c[2]}" max="${c[3]}" value="${c[4]}"><output>${c[4]}</output></label>`).join('')}`,m=>{
  const g=k=>+m.querySelector(`[data-k=${k}]`).value;pushHist('Drop Shadow','active');const s=mk(L.c.width,L.c.height),x=ctx2(s);x.drawImage(L.c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,s.width,s.height);
  const bl=blurCanvas(s,g('b')),o=dup(L.c);L.ctx.clearRect(0,0,s.width,s.height);L.ctx.globalAlpha=g('o')/100;L.ctx.drawImage(bl,g('dx'),g('dy'));L.ctx.globalAlpha=1;L.ctx.drawImage(o,0,0);thumbs();render()},'Apply').addEventListener('input',e=>{if(e.target.dataset.k)e.target.nextElementSibling.textContent=e.target.value})}
function strokeLayer(){const L=AL();modal(`<h2>Stroke</h2><label class="ar"><span>Size</span><input type="range" data-k="s" min="1" max="40" value="6"><output>6</output></label><p style="color:var(--mut);margin:6px 0 0">Color: foreground color</p>`,m=>{
  const n=+m.querySelector('[data-k=s]').value;pushHist('Stroke','active');const s=mk(L.c.width,L.c.height),x=ctx2(s);x.drawImage(L.c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=S.fg;x.fillRect(0,0,s.width,s.height);
  const o=dup(L.c);L.ctx.clearRect(0,0,s.width,s.height);for(let a=0;a<24;a++){const t=a/24*Math.PI*2;L.ctx.drawImage(s,Math.cos(t)*n,Math.sin(t)*n)}L.ctx.drawImage(o,0,0);thumbs();render()},'Apply').addEventListener('input',e=>{if(e.target.dataset.k)e.target.nextElementSibling.textContent=e.target.value})}
function flatComp(white){const c=mk(doc.w,doc.h),x=ctx2(c);if(white){x.fillStyle='#fff';x.fillRect(0,0,doc.w,doc.h)}doc.layers.forEach(L=>{if(!L.vis)return;x.globalAlpha=L.op;x.globalCompositeOperation=L.blend;x.drawImage(L.c,L.x,L.y)});return c}

/* ================= files ================= */
let fileMode='open';
function pickFile(m){fileMode=m;$('#fileIn').value='';$('#fileIn').click()}
$('#fileIn').addEventListener('change',e=>{const f=e.target.files[0];if(f)loadFile(f,fileMode)});
function loadImg(blob){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob),i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('bad'));i.src=u})}
async function loadFile(f,mode){
  let img;try{img=await loadImg(f)}catch(_){return toast('Ye file image nahi lagti')}
  if(T)applyT();const name=(f.name||'Image').replace(/\.[^.]+$/,'').slice(0,40)||'Image';let w=img.naturalWidth,h=img.naturalHeight;
  if(mode==='open'){const k=Math.min(1,MAXD/Math.max(w,h));if(k<1)toast(`Badi photo — ${Math.round(w*k)}px tak chhoti ki gayi (device memory)`);w=Math.round(w*k);h=Math.round(h*k);
    doc={w,h,layers:[],active:0};const L=layer(name);L.ctx.imageSmoothingQuality='high';L.ctx.drawImage(img,0,0,w,h);doc.layers=[L];layerN=1;undo=[];redo=[];crop=null;sel=null;cloneSrc=null;
    $('#stMsg').textContent=name;fit();refresh();
  }else{pushHist('Place');const L=layer(name),k=Math.min(1,doc.w/w,doc.h/h),dw=w*k,dh=h*k;L.ctx.imageSmoothingQuality='high';L.ctx.drawImage(img,(doc.w-dw)/2,(doc.h-dh)/2,dw,dh);
    doc.layers.splice(doc.active+1,0,L);doc.active++;refresh();toast('Nayi layer: '+name)}
}
ws.addEventListener('dragover',e=>{e.preventDefault();ws.classList.add('dragging')});
ws.addEventListener('dragleave',()=>ws.classList.remove('dragging'));
ws.addEventListener('drop',e=>{e.preventDefault();ws.classList.remove('dragging');const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(f)loadFile(f,'place')});
document.addEventListener('paste',e=>{const it=[...((e.clipboardData||{}).items||[])].find(i=>i.type.startsWith('image/'));if(it){e.preventDefault();loadFile(it.getAsFile(),'place')}});
async function saveBlob(blob,name){
  let dl=null;try{if(window.claude&&window.claude.use)dl=await window.claude.use('downloads')}catch(_){}
  if(dl){try{await dl.save({filename:name,data:blob});toast('Saved: '+name);return}catch(err){const c=err&&err.code;if(c==='declined')return toast('Save cancel hua');if(c==='rate_limited')return toast('Thodi der baad dobara try karein')}}
  if(!window.claude){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return toast('Download ho gaya: '+name)}
  const u=URL.createObjectURL(blob);modal(`<h2>Image tayyar hai</h2><p style="color:var(--mut);margin:0">Tablet/phone par image ko <b>long-press</b> karein, PC par <b>right-click → Save image</b>.</p><img src="${u}" alt="Exported image">`,null,'Close');
}
async function doExport(fmt,q){if(T)applyT();const c=flatComp(fmt!=='png'),mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp'}[fmt];
  const blob=await new Promise(r=>c.toBlob(r,mime,q));if(!blob)return toast('Export fail hua');
  const t=new Date(),p=n=>String(n).padStart(2,'0');saveBlob(blob,`photo-${t.getFullYear()}${p(t.getMonth()+1)}${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}.${fmt}`)}

/* ================= dialogs ================= */
let onCloseFn=null;
function modal(html,onOk,okLabel,side,onCancel){const box=$('#modal');box.innerHTML=`<div>${html}<div class="mb">${onOk?'<button class="tb" data-x>Cancel</button>':''}<button class="tb pri" data-ok>${okLabel||'OK'}</button></div></div>`;const m=box.firstElementChild;
  $('#modalBg').hidden=false;$('#modalBg').classList.toggle('side',!!side);onCloseFn=onCancel||null;const first=m.querySelector('textarea,input:not([type=range]):not([type=checkbox])');if(first&&!touchMode)setTimeout(()=>first.focus(),30);
  m.onclick=e=>{if(e.target.closest('[data-x]'))closeModal(true);else if(e.target.closest('[data-ok]')){onCloseFn=null;if(!onOk||onOk(m)!==false)closeModal()}};return m}
function closeModal(cancel){$('#modalBg').hidden=true;$('#modal').innerHTML='';if(cancel!==false&&onCloseFn)onCloseFn();onCloseFn=null}
$('#modalBg').addEventListener('pointerdown',e=>{if(e.target.id==='modalBg')closeModal(true)});
function newDlg(){const m=modal(`<h2>New document</h2><div class="pre">${[['Square',1080,1080],['HD',1920,1080],['Story',1080,1920],['A4 300dpi',2480,3508],['Passport',413,531]].map(p=>`<button data-w="${p[1]}" data-h="${p[2]}">${p[0]} · ${p[1]}×${p[2]}</button>`).join('')}</div>
  <div class="g2"><div><label for="nw">Width (px)</label><input id="nw" type="number" inputmode="numeric" value="1920"></div><div><label for="nh">Height (px)</label><input id="nh" type="number" inputmode="numeric" value="1080"></div></div>
  <label for="nbg">Background</label><select id="nbg"><option value="#ffffff">White</option><option value="">Transparent</option><option value="fg">Foreground color</option><option value="#000000">Black</option></select>`,m=>{
    const w=clamp(+m.querySelector('#nw').value|0,1,MAXD),h=clamp(+m.querySelector('#nh').value|0,1,MAXD);let bg=m.querySelector('#nbg').value;if(bg==='fg')bg=S.fg;newDoc(w,h,bg);$('#stMsg').textContent='Untitled'},'Create');
  m.querySelector('.pre').onclick=e=>{const b=e.target.closest('button');if(b){m.querySelector('#nw').value=b.dataset.w;m.querySelector('#nh').value=b.dataset.h}}}
function sizeDlg(){const m=modal(`<h2>Image Size</h2><div class="g2"><div><label for="rw">Width (px)</label><input id="rw" type="number" inputmode="numeric" value="${doc.w}"></div><div><label for="rh">Height (px)</label><input id="rh" type="number" inputmode="numeric" value="${doc.h}"></div></div>
  <label class="chk"><input type="checkbox" id="rl" checked> Constrain proportions</label>`,m=>{const w=clamp(+m.querySelector('#rw').value|0,1,MAXD),h=clamp(+m.querySelector('#rh').value|0,1,MAXD);if(w===doc.w&&h===doc.h)return;const k1=w/doc.w,k2=h/doc.h;transformAll('Image Size',w,h,x=>x.scale(k1,k2))});
  const rw=m.querySelector('#rw'),rh=m.querySelector('#rh'),rl=m.querySelector('#rl');rw.oninput=()=>{if(rl.checked)rh.value=Math.round(rw.value*doc.h/doc.w)};rh.oninput=()=>{if(rl.checked)rw.value=Math.round(rh.value*doc.w/doc.h)}}
function canvasDlg(){let an=4;const m=modal(`<h2>Canvas Size</h2><div class="g2"><div><label for="cw">Width (px)</label><input id="cw" type="number" inputmode="numeric" value="${doc.w}"></div><div><label for="ch">Height (px)</label><input id="ch" type="number" inputmode="numeric" value="${doc.h}"></div></div>
  <label>Anchor</label><div class="anc">${[0,1,2,3,4,5,6,7,8].map(i=>`<button data-an="${i}" class="${i===4?'on':''}" aria-label="Anchor ${i+1}"></button>`).join('')}</div>`,m=>{const w=clamp(+m.querySelector('#cw').value|0,1,MAXD),h=clamp(+m.querySelector('#ch').value|0,1,MAXD);
    const ax=an%3/2,ay=Math.floor(an/3)/2,ox=(w-doc.w)*ax,oy=(h-doc.h)*ay;transformAll('Canvas Size',w,h,x=>x.translate(Math.round(ox),Math.round(oy)))});
  m.querySelector('.anc').onclick=e=>{const b=e.target.closest('[data-an]');if(!b)return;an=+b.dataset.an;m.querySelectorAll('.anc button').forEach(x=>x.classList.toggle('on',x===b))}}
function fillDlg(){modal(`<h2>Fill</h2><label for="fc">Use</label><select id="fc"><option value="fg">Foreground color</option><option value="bg">Background color</option><option value="#ffffff">White</option><option value="#000000">Black</option><option value="#808080">50% Gray</option></select><p style="color:var(--mut);margin:10px 0 0">${sel?'Sirf selection ke andar bharega.':'Poori layer bharegi.'} Opacity: tool opacity.</p>`,m=>{let v=m.querySelector('#fc').value;fillWith(v==='fg'?S.fg:v==='bg'?S.bg:v)})}
function featherDlg(){if(!sel)return toast('Pehle selection banayein');const m=modal(`<h2>Feather Selection</h2><label class="ar"><span>Radius (px)</span><input type="range" id="fr" min="1" max="100" value="8"><output>8</output></label>`,m=>feather(+m.querySelector('#fr').value));m.addEventListener('input',e=>{if(e.target.id==='fr')e.target.nextElementSibling.textContent=e.target.value})}
function exportDlg(){const m=modal(`<h2>Export image</h2><label for="ef">Format</label><select id="ef"><option value="png">PNG — transparency ke saath</option><option value="jpg">JPG — chhoti file</option><option value="webp">WEBP</option></select>
  <label class="ar"><span>Quality</span><input type="range" id="eq" min="40" max="100" value="92"><output>92%</output></label><p style="color:var(--mut);margin:12px 0 0">Size: ${doc.w} × ${doc.h}px · sab visible layers merge hongi</p>`,m=>{doExport(m.querySelector('#ef').value,m.querySelector('#eq').value/100)},'Export');
  m.querySelector('#eq').oninput=e=>e.target.nextElementSibling.textContent=e.target.value+'%'}
const FONTS=['Inter','Georgia','Impact','Arial Black','Courier New','Trebuchet MS','Times New Roman','cursive'];
function textDlg(p){modal(`<h2>Type</h2><label for="tt">Text</label><textarea id="tt" placeholder="Yahan likhein…"></textarea>
  <div class="g2"><div><label for="tf">Font</label><select id="tf">${FONTS.map(f=>`<option>${f}</option>`).join('')}</select></div><div><label for="ts">Size (px)</label><input id="ts" type="number" inputmode="numeric" value="${S.font}"></div></div>
  <div class="g2"><label class="chk"><input type="checkbox" id="tb" checked> Bold</label><label class="chk"><input type="checkbox" id="ti"> Italic</label></div>`,m=>{const txt=m.querySelector('#tt').value;if(!txt.trim())return;const f=m.querySelector('#tf').value,sz=clamp(+m.querySelector('#ts').value||72,4,2000);S.font=sz;
    const font=`${m.querySelector('#ti').checked?'italic ':''}${m.querySelector('#tb').checked?700:400} ${sz}px "${f}", sans-serif`;
    const go=()=>{pushHist('Type');const L=layer('T  '+txt.split('\n')[0].slice(0,24));const c=L.ctx;c.font=font;c.fillStyle=S.fg;c.globalAlpha=S.op/100;c.textBaseline='top';
      txt.split('\n').forEach((l,i)=>c.fillText(l,p.x,p.y+i*sz*1.2));doc.layers.splice(doc.active+1,0,L);doc.active++;refresh()};
    (document.fonts&&document.fonts.load?document.fonts.load(font).catch(()=>{}):Promise.resolve()).then(go)},'Add')}
function renameDlg(i){const L=doc.layers[i];const m=modal(`<h2>Rename layer</h2><input id="rn" maxlength="40">`,m=>{const v=m.querySelector('#rn').value.trim();if(v){L.name=v;renderLayers();thumbs()}});m.querySelector('#rn').value=L.name}
function helpDlg(){modal(`<h2>Shortcuts</h2><div style="color:var(--mut);line-height:1.8">M Marquee · L Lasso · W Wand · V Move · C Crop<br>S Clone · B Brush · N Pencil · E Eraser · G Gradient · K Bucket<br>R Blur/Sharpen/Smudge · O Dodge/Burn/Sponge · T Type · U Shape<br>I Eyedropper · H Hand · Z Zoom · [ ] size · D/X colors<br>Ctrl+A/D select all/none · Ctrl+Shift+I inverse · Ctrl+T transform<br>Ctrl+L Levels · Ctrl+U Hue/Sat · Ctrl+B Color Balance · Ctrl+J copy layer<br>Touch: 2 ungli = zoom/pan, 2 ungli tap = undo<br>Clone (touch): "Source chunein" dabayein, phir source par tap</div>`,null,'Close')}

/* ================= menus ================= */
const MENUS={
 file:[['New…','Ctrl+N',newDlg],['Open…','Ctrl+O',()=>pickFile('open')],['Place…','',()=>pickFile('place')],'-',['Export…','Ctrl+S',exportDlg]],
 edit:[['Undo','Ctrl+Z',doUndo],['Redo','Ctrl+Shift+Z',doRedo],'-',['Cut','Ctrl+X',cutSel],['Copy','Ctrl+C',()=>copySel(false)],['Copy Merged','Ctrl+Shift+C',()=>copySel(true)],['Paste','Ctrl+V',pasteClip],['Clear','Del',clearSel],'-',
   ['Fill…','Shift+F5',fillDlg],['Fill with Foreground','Alt+Del',()=>fillWith(S.fg)],['Fill with Background','Ctrl+Del',()=>fillWith(S.bg)],'-',['Free Transform','Ctrl+T',startT],['Flip Layer Horizontal','',()=>flipLayer(1)],['Flip Layer Vertical','',()=>flipLayer(0)]],
 image:[['#','Adjustments'],['Levels…','Ctrl+L',()=>adjDlg('levels')],['Auto Levels','Ctrl+Shift+L',()=>quick('Auto Levels',autoLevels)],['Brightness/Contrast…','',()=>adjDlg('bc')],['Hue/Saturation…','Ctrl+U',()=>adjDlg('hs')],['Color Balance…','Ctrl+B',()=>adjDlg('cb')],
   ['Desaturate','Ctrl+Shift+U',()=>quick('Desaturate',desat)],['Invert','Ctrl+I',()=>quick('Invert',invert)],['Threshold…','',()=>adjDlg('thr')],['Posterize…','',()=>adjDlg('post')],'-',
   ['Image Size…','Ctrl+Alt+I',sizeDlg],['Canvas Size…','Ctrl+Alt+C',canvasDlg],['Crop to Selection','',cropToSel],['Rotate 90° CW','',()=>rotate(1)],['Rotate 90° CCW','',()=>rotate(-1)],['Rotate 180°','',()=>rotate(2)],['Flip Canvas Horizontal','',()=>flip(1)],['Flip Canvas Vertical','',()=>flip(0)]],
 layer:[['New Layer','Ctrl+Shift+N',addLayer],['Duplicate / Layer via Copy','Ctrl+J',dupLayer],['Layer via Cut','Ctrl+Shift+J',cutLayer],['Delete Layer','',delLayer],'-',['#','Layer Style'],['Drop Shadow…','',dropShadow],['Stroke…','',strokeLayer],'-',
   ['Bring Forward','Ctrl+]',()=>moveLayer(1)],['Send Backward','Ctrl+[',()=>moveLayer(-1)],['Merge Down','Ctrl+E',mergeDown],['Merge Visible','Ctrl+Shift+E',mergeVisible],['Flatten Image','',flattenImg]],
 select:[['All','Ctrl+A',selAll],['Deselect','Ctrl+D',deselect],['Inverse','Ctrl+Shift+I',selInverse],['Feather…','Ctrl+Alt+D',featherDlg],['Load Layer Transparency','',selFromAlpha]],
 filter:[['Auto Enhance','',()=>quick('Auto Enhance',autoLevels)],'-',['#','Blur & Sharpen'],['Gaussian Blur…','',()=>adjDlg('gblur')],['Unsharp Mask…','',()=>adjDlg('usm')],['Sharpen','',()=>quick('Sharpen',(d,w,h)=>sharpenData(d,w,h,.7))],
   ['#','Stylize'],['Emboss','',()=>quick('Emboss',emboss)],['Find Edges','',()=>quick('Find Edges',edges)],['Mosaic…','',()=>adjDlg('mosaic')],['Add Noise…','',()=>adjDlg('noise')],
   ['#','Photo'],['Vignette…','',()=>adjDlg('vig')],['Sepia','',()=>quick('Sepia',sepia)],['Old Photo','',()=>quick('Old Photo',oldPhoto)]],
 view:[['Zoom In','Ctrl++',()=>zoomBy(1.25)],['Zoom Out','Ctrl+-',()=>zoomBy(.8)],['Fit on Screen','Ctrl+0',fit],['Actual Pixels','Ctrl+1',()=>{const r=ws.getBoundingClientRect();zoomAt(r.width/2,r.height/2,1)}],'-',['Panels','',()=>$('#panel').classList.toggle('open')],['Shortcuts','',helpDlg]]
};
let menuFns=[];
$('#menus').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const menu=$('#menu');if(!menu.hidden&&b.classList.contains('on'))return closeMenu();
  closeMenu();b.classList.add('on');menuFns=[];
  menu.innerHTML=MENUS[b.dataset.m].map(it=>it==='-'?'<hr>':it[0]==='#'?`<div class="mh">${it[1]}</div>`:(menuFns.push(it[2]),`<button data-f="${menuFns.length-1}">${it[0]}<kbd>${COARSE?'':it[1]}</kbd></button>`)).join('');
  const r=b.getBoundingClientRect();menu.hidden=false;menu.style.top=r.bottom+4+'px';menu.style.left=Math.max(4,Math.min(r.left,innerWidth-menu.offsetWidth-8))+'px'});
$('#allMenuB').addEventListener('click',e=>{const menu=$('#menu');if(!menu.hidden)return closeMenu();menuFns=[];
  menu.innerHTML=Object.keys(MENUS).map(k=>`<div class="mh" style="font-size:12px;color:var(--acc)">${k[0].toUpperCase()+k.slice(1)}</div>`+MENUS[k].map(it=>it==='-'?'':it[0]==='#'?'':(menuFns.push(it[2]),`<button data-f="${menuFns.length-1}">${it[0]}<kbd></kbd></button>`)).join('')).join('');
  const r=e.currentTarget.getBoundingClientRect();menu.hidden=false;menu.style.top=r.bottom+4+'px';menu.style.left='4px'});
$('#menu').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){const f=menuFns[+b.dataset.f];closeMenu();f()}});
function closeMenu(){$('#menu').hidden=true;document.querySelectorAll('#menus .on').forEach(b=>b.classList.remove('on'))}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menu,#menus,#allMenuB'))closeMenu()});

/* ================= UI ================= */
$('#tools').innerHTML=TOOLS.map(t=>t==='-'?'<hr>':`<button data-t="${t[0]}" title="${t[1]} (${t[2]})" aria-label="${t[1]}">${svg(IC[t[0]])}</button>`).join('')+
  `<div class="tsw" title="Foreground / Background"><span class="b" id="tBg"></span><span class="f" id="tFg"></span><input type="color" id="tIn" aria-label="Foreground color"><input type="color" id="tBgIn" class="bi" aria-label="Background color"></div>`;
$('#tools').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)setTool(b.dataset.t)});
function setCursor(){const t=S.tool;ws.style.cursor=touchMode?'':t==='hand'?'grab':t==='move'?'move':t==='zoom'?'zoom-in':['brush','pencil','eraser','clone','blur','dodge'].includes(t)?'none':'crosshair'}
function setTool(t){if(T&&t!=='move')applyT();S.tool=t;if(t!=='crop')crop=null;cloneSetMode=false;document.querySelectorAll('#tools [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===t));setCursor();optsRender();render()}
const RNG={size:['Size',1,500,'px'],hard:['Hardness',0,100,'%'],op:['Opacity',1,100,'%'],str:['Strength',1,100,'%'],tol:['Tolerance',0,255,'']};
const SEGS={mq:[['rect','Rectangle'],['ellipse','Ellipse']],smode:[['new','New'],['add','Add'],['sub','Subtract'],['int','Intersect']],shape:[['rect','Rect'],['round','Rounded'],['ellipse','Ellipse'],['line','Line']],
  grad:[['linear','Linear'],['radial','Radial']],bmode:[['blur','Blur'],['sharpen','Sharpen'],['smudge','Smudge']],dmode:[['dodge','Dodge'],['burn','Burn'],['sponge','Sponge']],zmode:[['in','Zoom in'],['out','Zoom out']]};
const OPT={marquee:['seg:mq','seg:smode'],lasso:['seg:smode'],wand:['tol','contig','seg:smode'],move:[],crop:[],clone:['src','size','hard','op'],brush:['size','hard','op'],pencil:['size','op'],eraser:['size','hard','op'],
  gradient:['seg:grad','op'],bucket:['tol','contig','op'],blur:['seg:bmode','size','str'],dodge:['seg:dmode','size','str'],text:['op'],shape:['seg:shape','fill','size','op'],eyedrop:[],hand:[],zoom:['seg:zmode']};
const HINT={marquee:'Shift = add · Alt = subtract',lasso:'Ungli/mouse se area gherein',wand:'Ek jaise rang wala area chunein',move:'Selection ho to sirf selected pixels hilenge',hand:'Drag = pan · 2 ungli = zoom',eyedrop:'Tap karke color uthayein',text:'Jahan text chahiye wahan tap karein',
  bucket:'Selection ke andar hi bharega',gradient:'Drag: foreground → background',zoom:'Tap = zoom · Alt = zoom out',clone:COARSE?'':'Alt+click = source',crop:'Drag karke area chunein'};
function optsRender(){
  if(T){$('#opts').innerHTML=`<span class="tn">Free Transform</span><span class="hint" id="tInfo">W ${Math.round(Math.abs(T.sx)*100)}%  H ${Math.round(Math.abs(T.sy)*100)}%  ${Math.round(T.rot*180/Math.PI)}°</span>
    <button class="tb" data-tf="h">Flip H</button><button class="tb" data-tf="v">Flip V</button><button class="tb" data-tf="r">Rotate 90°</button><button class="tb pri" data-tf="ok">Apply</button><button class="tb" data-tf="x">Cancel</button><span class="hint">Kone = size · bahar drag = ghumao · Shift = free</span>`;return}
  const t=S.tool,name=TL.find(x=>x[0]===t)[1];let h=`<span class="tn">${name}</span>`;
  (OPT[t]||[]).forEach(k=>{if(k.startsWith('seg:')){const key=k.slice(4);h+=`<div class="seg">${SEGS[key].map(([v,l])=>`<button data-seg="${key}" data-v="${v}" class="${S[key]===v?'on':''}">${l}</button>`).join('')}</div>`}
    else if(k==='str'){h+=`<label class="rg">Strength<input type="range" data-k="op" min="1" max="100" value="${S.op}"><output>${S.op}%</output></label>`}
    else if(RNG[k]){const r=RNG[k];h+=`<label class="rg">${r[0]}<input type="range" data-k="${k}" min="${r[1]}" max="${r[2]}" value="${S[k]}"><output>${S[k]}${r[3]}</output></label>`}
    else if(k==='fill')h+=`<div class="seg"><button data-fill="1" class="${S.fill?'on':''}">Fill</button><button data-fill="0" class="${S.fill?'':'on'}">Outline</button></div>`;
    else if(k==='contig')h+=`<div class="seg"><button data-contig="1" class="${S.contig?'on':''}">Contiguous</button><button data-contig="0" class="${S.contig?'':'on'}">All</button></div>`;
    else if(k==='src')h+=`<button class="tb${cloneSetMode?' pri':''}" data-src="1">${cloneSetMode?'Ab source par tap karein':'Source chunein'}</button>`});
  if(t==='crop'&&crop)h+=`<span class="hint">${Math.round(normR(crop).w)} × ${Math.round(normR(crop).h)}px</span><button class="tb pri" data-crop="1">Apply crop</button><button class="tb" data-crop="0">Cancel</button>`;
  if(t==='move')h+=`<button class="tb" data-tf="start">Free Transform</button>`;
  if(sel&&['marquee','lasso','wand'].includes(t))h+=`<button class="tb" data-act="desel">Deselect</button><button class="tb" data-act="inv">Inverse</button>`;
  if(HINT[t])h+=`<span class="hint">${HINT[t]}</span>`;
  $('#opts').innerHTML=h}
$('#opts').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;S[k]=+e.target.value;e.target.nextElementSibling.textContent=S[k]+(RNG[k]||RNG.op)[3];render()});
$('#opts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.seg){S[d.seg]=d.v;optsRender()}else if(d.fill){S.fill=d.fill==='1';optsRender()}else if(d.contig){S.contig=d.contig==='1';optsRender()}
  else if(d.src){cloneSetMode=!cloneSetMode;optsRender()}
  else if(d.crop){d.crop==='1'?applyCrop():(crop=null,optsRender(),render())}
  else if(d.act){d.act==='desel'?deselect():selInverse();optsRender()}
  else if(d.tf){if(d.tf==='start')return startT();if(!T)return;if(d.tf==='ok')applyT();else if(d.tf==='x')cancelT();else if(d.tf==='h'){T.sx*=-1;render()}else if(d.tf==='v'){T.sy*=-1;render()}else if(d.tf==='r'){T.rot+=Math.PI/2;render()}}});
const PAL=['#000000','#ffffff','#e8541c','#f6b13c','#ffd23f','#3ddc84','#1fb8a8','#22344f','#3d7bff','#ff5ca8','#8b5a2b','#808080'];
$('#pal').innerHTML=PAL.map(c=>`<button style="background:${c}" data-c="${c}" aria-label="${c}"></button>`).join('');
$('#pal').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){S.fg=b.dataset.c;colorsRender()}});
function colorsRender(){$('#fgSw').style.background=S.fg;$('#bgSw').style.background=S.bg;$('#fgIn').value=S.fg;$('#bgIn').value=S.bg;$('#tIn').value=S.fg;$('#tBgIn').value=S.bg;if(document.activeElement!==$('#hexIn'))$('#hexIn').value=S.fg.toUpperCase();$('#tFg').style.background=S.fg;$('#tBg').style.background=S.bg}
$('#fgIn').addEventListener('input',e=>{S.fg=e.target.value;colorsRender()});$('#tIn').addEventListener('input',e=>{S.fg=e.target.value;colorsRender()});
$('#bgIn').addEventListener('input',e=>{S.bg=e.target.value;colorsRender()});$('#tBgIn').addEventListener('input',e=>{S.bg=e.target.value;colorsRender()});
$('#hexIn').addEventListener('input',e=>{let v=e.target.value.trim();if(!v.startsWith('#'))v='#'+v;if(/^#[0-9a-f]{6}$/i.test(v)){S.fg=v.toLowerCase();colorsRender()}});
const swap=()=>{[S.fg,S.bg]=[S.bg,S.fg];colorsRender()};$('#swapB').onclick=swap;
const BL=[['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['darken','Darken'],['lighten','Lighten'],['color-dodge','Color Dodge'],['color-burn','Color Burn'],['hard-light','Hard Light'],['soft-light','Soft Light'],['difference','Difference'],['exclusion','Exclusion'],['hue','Hue'],['saturation','Saturation'],['color','Color'],['luminosity','Luminosity']];
$('#blend').innerHTML=BL.map(b=>`<option value="${b[0]}">${b[1]}</option>`).join('');
$('#blend').addEventListener('change',e=>{pushHist('Blend Mode');AL().blend=e.target.value;render()});
let lopH=0;
$('#lop').addEventListener('input',e=>{if(!lopH){pushHist('Layer Opacity');lopH=1}AL().op=e.target.value/100;$('#lopV').textContent=e.target.value+'%';render()});
$('#lop').addEventListener('change',()=>{lopH=0});
const LB=[['plus','New layer',addLayer],['copy','Duplicate',dupLayer],['up','Bring forward',()=>moveLayer(1)],['down','Send backward',()=>moveLayer(-1)],['merge','Merge down',mergeDown],['trash','Delete layer',delLayer]];
$('#lbtns').innerHTML=LB.map((b,i)=>`<button class="ib" data-lb="${i}" title="${b[1]}" aria-label="${b[1]}">${svg(IC[b[0]])}</button>`).join('');
$('#lbtns').addEventListener('click',e=>{const b=e.target.closest('[data-lb]');if(b){if(T)applyT();LB[+b.dataset.lb][2]()}});
function renderLayers(){
  $('#layers').innerHTML=doc.layers.map((L,i)=>`<div class="ly${i===doc.active?' on':''}" data-i="${i}"><button class="eye${L.vis?'':' off'}" data-eye="${i}" aria-label="Show or hide layer">${svg(L.vis?IC.eye:IC.eyeoff)}</button><canvas width="88" height="68" data-th="${i}"></canvas><span class="ln" title="Double-tap = rename">${esc(L.name)}</span></div>`).reverse().join('');
  const L=AL();$('#lop').value=Math.round(L.op*100);$('#lopV').textContent=Math.round(L.op*100)+'%';$('#blend').value=L.blend}
let lastTap={i:-1,t:0};
$('#layers').addEventListener('click',e=>{const eye=e.target.closest('[data-eye]');if(eye){const L=doc.layers[+eye.dataset.eye];L.vis=!L.vis;renderLayers();thumbs();render();return}
  const row=e.target.closest('[data-i]');if(!row)return;const i=+row.dataset.i,now=Date.now();
  if(lastTap.i===i&&now-lastTap.t<400&&e.target.closest('.ln'))renameDlg(i);lastTap={i,t:now};
  if(doc.active!==i){if(T)applyT();doc.active=i;renderLayers();thumbs();render()}});
let thQ=0;function thumbs(){if(thQ)return;thQ=requestAnimationFrame(()=>{thQ=0;document.querySelectorAll('#layers canvas').forEach(c=>{const L=doc.layers[+c.dataset.th];if(!L)return;const x=ctx2(c);x.clearRect(0,0,c.width,c.height);
  const k=Math.min(c.width/doc.w,c.height/doc.h),w=doc.w*k,h=doc.h*k,ox=(c.width-w)/2,oy=(c.height-h)/2;x.fillStyle='#e9e9e9';x.fillRect(ox,oy,w,h);x.drawImage(L.c,ox+L.x*k,oy+L.y*k,L.c.width*k,L.c.height*k)})})}
function renderHist(){const n=undo.length;let h=`<button data-h="0" class="${n===0?'cur':''}">Open</button>`+undo.map((s,k)=>`<button data-h="${k+1}" class="${k+1===n?'cur':''}">${esc(s.name)}</button>`).join('');
  h+=redo.slice().reverse().map((s,j)=>`<button data-h="${n+j+1}" class="fut">${esc(s.name)}</button>`).join('');
  const box=$('#hist');box.innerHTML=h;box.scrollTop=box.scrollHeight;$('#undoB').disabled=!n&&!T;$('#redoB').disabled=!redo.length}
$('#hist').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;if(T)cancelT();let k=+b.dataset.h;while(undo.length>k)doUndo();while(undo.length<k&&redo.length)doRedo()});
function status(){if(!doc)return;$('#zVal').textContent=Math.round(view.s*100)+'%';$('#stDoc').textContent=`${doc.w} × ${doc.h}px · ${doc.layers.length} layer${doc.layers.length>1?'s':''}`}
function refresh(){renderLayers();renderHist();thumbs();status();render()}
let tt=0;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2400)}

/* ================= header & keys ================= */
$('#undoB').innerHTML=svg(IC.undo);$('#redoB').innerHTML=svg(IC.redo);$('#panelB').innerHTML=svg(IC.layers);
$('#undoB').onclick=doUndo;$('#redoB').onclick=doRedo;$('#zIn').onclick=()=>zoomBy(1.25);$('#zOut').onclick=()=>zoomBy(.8);
$('#zVal').onclick=()=>{const r=ws.getBoundingClientRect();if(Math.abs(view.s-1)<.01)fit();else zoomAt(r.width/2,r.height/2,1)};
$('#exportB').onclick=exportDlg;$('#panelB').onclick=()=>$('#panel').classList.toggle('open');
document.addEventListener('keydown',e=>{
  if(!$('#modalBg').hidden){if(e.key==='Escape')closeModal(true);if(e.key==='Enter'&&e.target.tagName!=='TEXTAREA'){const ok=$('#modal [data-ok]');if(ok){e.preventDefault();ok.click()}}return}
  if(e.target.matches('input,textarea,select'))return;
  const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey,sh=e.shiftKey,al=e.altKey;
  if(e.code==='Space'){if(!spaceDown){spaceDown=true;ws.style.cursor='grab'}e.preventDefault();return}
  if(T&&k==='enter'){e.preventDefault();return applyT()}if(T&&k==='escape')return cancelT();
  if(c){const map={z:()=>sh?doRedo():doUndo(),y:doRedo,0:fit,1:()=>{const r=ws.getBoundingClientRect();zoomAt(r.width/2,r.height/2,1)},'=':()=>zoomBy(1.25),'+':()=>zoomBy(1.25),'-':()=>zoomBy(.8),
      o:()=>pickFile('open'),s:exportDlg,a:selAll,d:()=>al?featherDlg():deselect(),i:()=>al?sizeDlg():sh?selInverse():quick('Invert',invert),j:()=>sh?cutLayer():dupLayer(),t:startT,
      l:()=>sh?quick('Auto Levels',autoLevels):adjDlg('levels'),u:()=>sh?quick('Desaturate',desat):adjDlg('hs'),b:()=>adjDlg('cb'),e:()=>sh?mergeVisible():mergeDown(),n:()=>sh?addLayer():newDlg(),
      c:()=>al?canvasDlg():copySel(sh),x:cutSel,v:pasteClip,']':()=>moveLayer(1),'[':()=>moveLayer(-1),backspace:()=>fillWith(S.bg),delete:()=>fillWith(S.bg)};
    if(map[k]){e.preventDefault();map[k]()}return}
  if(k==='['||k===']'){S.size=clamp(S.size+(k===']'?1:-1)*(S.size>=20?5:1),1,500);optsRender();render();return}
  if(k==='x')return swap();if(k==='d'){S.fg='#000000';S.bg='#ffffff';return colorsRender()}
  if(k==='enter'&&crop)return applyCrop();if(k==='escape'){crop=null;optsRender();return render()}
  if(k==='delete'||k==='backspace'){e.preventDefault();return al?fillWith(S.fg):clearSel()}
  if(k==='f5'&&sh){e.preventDefault();return fillDlg()}
  const t=TL.find(t=>t[2].toLowerCase()===k);if(t)setTool(t[0]);
});
document.addEventListener('keyup',e=>{if(e.code==='Space'){spaceDown=false;setCursor()}});

/* ================= start ================= */
function newDoc(w,h,bg){if(T){T=null}doc={w,h,layers:[],active:0};const L=layer('Background');if(bg){L.ctx.fillStyle=bg;L.ctx.fillRect(0,0,w,h)}doc.layers.push(L);layerN=1;undo=[];redo=[];crop=null;sel=null;cloneSrc=null;fit();refresh()}
function sample(){newDoc(1200,800,null);const c=AL().ctx;
  let g=c.createLinearGradient(0,0,0,800);g.addColorStop(0,'#24324f');g.addColorStop(.55,'#e8763a');g.addColorStop(1,'#f2b45a');c.fillStyle=g;c.fillRect(0,0,1200,800);
  g=c.createRadialGradient(820,430,10,820,430,170);g.addColorStop(0,'#fff6d5');g.addColorStop(.35,'#ffd36b');g.addColorStop(1,'rgba(255,200,80,0)');c.fillStyle=g;c.fillRect(0,0,1200,800);
  [['#3b2a4d',520,.0025,60],['#2a1f3a',600,.004,45],['#160f22',680,.006,35]].forEach(([col,base,f,amp],j)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,800);
    for(let x=0;x<=1200;x+=10)c.lineTo(x,base-amp*Math.sin(x*f+j*2)-amp*.5*Math.sin(x*f*2.7+j));c.lineTo(1200,800);c.fill()});
  const L=layer('Layer 1');doc.layers.push(L);doc.active=1;refresh()}
colorsRender();setTool('brush');sizeCanvas();sample();
}
