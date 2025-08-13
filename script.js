// ======= State =======
const stage = document.getElementById('stage');
const fx = document.getElementById('fx');
const ctx = stage.getContext('2d');
const fxc = fx.getContext('2d');
const wrap = document.getElementById('stageWrap');
const hint = document.getElementById('hint');

const fileInput = document.getElementById('fileInput');
const btnSave = document.getElementById('btnSave');
const btnConfetti = document.getElementById('btnConfetti');
const btnUndo = document.getElementById('btnUndo');
const btnRedo = document.getElementById('btnRedo');
const btnDelete = document.getElementById('btnDelete');

const sizeRange = document.getElementById('size');
const rotRange = document.getElementById('rot');
const sizeOut = document.getElementById('sizeOut');
const rotOut = document.getElementById('rotOut');

const textInput = document.getElementById('textInput');
const btnAddText = document.getElementById('btnAddText');
const textColorInput = document.getElementById('textColor');
const fontFamilySelect = document.getElementById('fontFamily');

const stickerBar = document.getElementById('stickerBar');
const stickerTabs = document.getElementById('stickerTabs');

const EMOJI_CATEGORIES = {
  'Tình yêu': ['❤️', '💖', '🥰', '😍', '😘', '😻', '💘', '💝', '💓', '💗', '💞', '💕', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎'],
  'Cảm xúc': ['😂', '😎', '🎉', '🤯', '😭', '😡', '😱', '🤩', '😊', '😇', '🙂', '😉', '😌', '😜', '😝', '😋', '😗', '😙', '🤔', '🤫', '😶', '😏', '😒', '🙄', '😬', '🤥', '😷', '🤒', '🤕', '🤢', '🤧', '🤮', '😵', '🥴', '😴', '🤤', '😪', '😫', '😩', '😤', '😢', '😥', '😨', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😰', '😟', '😕', '🙁', '😔', '😞', '😖', '😣'],
  'Thiên nhiên': ['☀️', '🌸', '🌻', '🦋', '🐞', '🌳', '🌊', '🌈', '🌙', '⭐', '✨', '⚡', '🔥', '💧', '🍂', '🍁', '🍀', '🌷', '🌹', '🌺', '🌵', '🌴'],
  'Động vật': ['🐶', '🐱', '🦄', '🐰', '🐼', '🦊', '🐻', '🦁', '🐯', '🐮', '🐷', '🐸', '🐨', '🐭', '🐹', '🐢', '🐍', '🐦', '🐧', '🦆', '🐔', '🦅', '🦉', '🐺', '🐗', '🐴', '🦓', '🦒', '🐘', '🦏', '🦛', '🐒', '🦍', '🐳', '🐬', '🐠', '🐟', '🐙', '🦀', '🦞', '🦐', '🦑'],
  'Đồ ăn': ['🍕', '🍔', '🍟', '🍣', '🍦', '🍩', '🍫', '🍎', '🍓', '🍒', '🍑', '🍍', '🍉', '🍌', '🍋', '🍊', '🍇', '🥝', '🥑', '🥦', '🥕', '🌽', '🍞', '🧀', '🥓', '🍳', '🥞', '🧇', '🍜', '🍝', '🍲', '🍛', '🍚', '🍙', '🍘', '🍡', '🍵', '☕', '🥛', '🍼', '🥤', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹'],
  'Ngày lễ': ['🎁', '🎄', '🎃', '🎂', '🎈', '🍾', '🎊', '🎉', '🎀', '🎗️', '🧧', '🎇', '🎆', '✨', '🕯️', '👻', '🎅', '⛄', '🤶', '👼', '⛪', '🕌', '🕍', '🕍'],
  'Vật dụng': ['👑', '💬', '⭐', '🎵', '🔥', '💡', '⏰', '📱', '📸', '📹', '📷', '💻', '🖥️', '⌨️', '🖱️', '💿', '💾', '📞', '📠', '🔌', '🔋', '🔑', '🔓', '🔒', '💡', '🔎', '💰', '💵', '💸', '💳', '📧', '✉️', '📦', '🎁', '🔔', '📢', '🔊', '🎤', '🎧', '🎸', '🎹', '🎺', '🎻', '🎲', '🧩', '🎮', '🕹️', '🎨', '🖌️', '🖍️', '✏️', '📖', '📚', '📓', '📄', '📃', '📅', '🗓️', '📍', '📌', '📎', '✂️'],
};
let currentCategory = Object.keys(EMOJI_CATEGORIES)[0];

let bgImage = null; // Image object
let dpr = Math.max(devicePixelRatio || 1, 1);
let state = { items: [], selectedId: null };
let hist = { stack: [], idx: -1 };

function pushHistory(){
  const snapshot = JSON.stringify(state);
  hist.stack.splice(hist.idx+1);
  hist.stack.push(snapshot);
  hist.idx = hist.stack.length-1;
  updateUndoRedo();
}
function applySnapshot(s){ state = JSON.parse(s); draw(); syncUI(); }
function undo(){ if(hist.idx>0){ hist.idx--; applySnapshot(hist.stack[hist.idx]); } }
function redo(){ if(hist.idx<hist.stack.length-1){ hist.idx++; applySnapshot(hist.stack[hist.idx]); } }
function updateUndoRedo(){ btnUndo.disabled = !(hist.idx>0); btnRedo.disabled = !(hist.idx<hist.stack.length-1); }

function setCanvasSize(){
  const r = wrap.getBoundingClientRect();
  const w = r.width - 32; // padding inside wrap
  const h = Math.max(420, w*9/16);
  [stage, fx].forEach(c=>{ c.style.width = w+'px'; c.style.height = h+'px'; c.width = Math.floor(w*dpr); c.height = Math.floor(h*dpr); });
  draw();
}
window.addEventListener('resize', setCanvasSize);

// ======= Stickers / Text items =======
function uid(){ return Math.random().toString(36).slice(2,9); }
function addEmoji(emoji){
  const id = uid();
  const {width,height} = stage;
  state.items.push({ id, kind:'emoji', emoji, x: width/2, y: height/2, size: 100, rot: 0 });
  state.selectedId = id; pushHistory(); draw(); syncUI();
}
function addText(text){
    if(!text) return;
    const id = uid();
    const {width,height} = stage;
    state.items.push({
        id,
        kind:'text',
        text,
        x: width/2,
        y: height/2,
        size: 100,
        rot: 0,
        color: textColorInput.value,
        font: fontFamilySelect.value
    });
    state.selectedId = id;
    pushHistory();
    draw();
    syncUI();
}
function removeSelected(){
    const i = state.items.findIndex(it=>it.id===state.selectedId);
    if(i>=0){
        state.items.splice(i,1);
        state.selectedId=null;
        pushHistory();
        draw();
        syncUI();
    }
}
function getSelected(){ return state.items.find(it=>it.id===state.selectedId)||null; }

// ======= Drawing =======
function clearCanvas(){ ctx.clearRect(0,0,stage.width,stage.height); }
function drawBG(){
  ctx.save();
  ctx.fillStyle = '#fff';
  ctx.fillRect(0,0,stage.width,stage.height);
  if(bgImage){
    const cw=stage.width, ch=stage.height, iw=bgImage.width, ih=bgImage.height;
    const scale = Math.min(cw/iw, ch/ih);
    const w = iw*scale, h = ih*scale; const x = (cw-w)/2, y=(ch-h)/2;
    ctx.drawImage(bgImage, x, y, w, h);
  }
  ctx.restore();
}
function drawItems(){
  state.items.forEach(it=>{
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.rot * Math.PI/180);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Set font based on item kind
    const fontStyle = (it.kind === 'text' && it.font) ? it.font : 'system-ui, Apple Color Emoji, Segoe UI Emoji';
    ctx.font = `${Math.round(it.size)}px ${fontStyle}`;
    
    if(it.kind==='emoji'){
      ctx.fillText(it.emoji, 0, 0);
    }else{
      // Set color for text items
      ctx.fillStyle = it.color || '#111';
      ctx.shadowColor = 'rgba(0,0,0,.08)';
      ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
      ctx.fillText(it.text, 0, 0);
      ctx.shadowBlur = 0;
    }
    if(it.id===state.selectedId){
      const box = approxItemBox(it);
      ctx.strokeStyle = '#8b5cf6'; ctx.lineWidth = 2*dpr; ctx.setLineDash([6*dpr,4*dpr]);
      ctx.strokeRect(-box.w/2, -box.h/2, box.w, box.h);
    }
    ctx.restore();
  });
}
function draw(){ clearCanvas(); drawBG(); drawItems(); }

// approximate bounding box for hit-test
function approxItemBox(it){
  const h = it.size;
  let w = h;
  if(it.kind==='text'){
    const fontStyle = (it.kind === 'text' && it.font) ? it.font : 'system-ui, Apple Color Emoji, Segoe UI Emoji';
    ctx.save(); 
    ctx.font = `${Math.round(it.size)}px ${fontStyle}`; 
    w = ctx.measureText(it.text).width; 
    ctx.restore();
  }
  return { w, h };
}
function hitTest(x,y){
  for(let i=state.items.length-1;i>=0;i--){
    const it = state.items[i];
    const dx = x - it.x, dy = y - it.y;
    const cos = Math.cos(-it.rot*Math.PI/180), sin = Math.sin(-it.rot*Math.PI/180);
    const lx = dx*cos - dy*sin, ly = dx*sin + dy*cos;
    const box = approxItemBox(it);
    if(Math.abs(lx) <= box.w/2 && Math.abs(ly) <= box.h/2){ return it; }
  }
  return null;
}

// ======= Pointer interaction (mouse + touch via Pointer Events) =======
let dragging = null; let dragOffX=0, dragOffY=0;
stage.addEventListener('pointerdown', e=>{
  const pt = toCanvasPoint(e);
  const hit = hitTest(pt.x, pt.y);
  if(hit){
    state.selectedId = hit.id;
    dragging = hit;
    dragOffX = pt.x-hit.x;
    dragOffY = pt.y-hit.y;
    pushHistory();
    draw();
    syncUI();
    
    // Ngăn chặn cuộn trang trên thiết bị di động
    e.preventDefault();
  }
});
window.addEventListener('pointermove', e=>{
  if(!dragging) return;
  const pt = toCanvasPoint(e);
  dragging.x = pt.x - dragOffX;
  dragging.y = pt.y - dragOffY;
  draw();
  
  // Ngăn chặn cuộn trang trong khi kéo
  e.preventDefault();
});
window.addEventListener('pointerup', ()=>{ dragging=null; });

function toCanvasPoint(e){
  const r = stage.getBoundingClientRect();
  const x = (e.clientX - r.left) * (stage.width / r.width);
  const y = (e.clientY - r.top) * (stage.height / r.height);
  return {x,y};
}

// ======= Controls =======
sizeRange.addEventListener('input', ()=>{ const s=getSelected(); if(!s) return; s.size = +sizeRange.value; sizeOut.textContent=sizeRange.value; draw(); });
rotRange.addEventListener('input', ()=>{ const s=getSelected(); if(!s) return; s.rot = +rotRange.value; rotOut.textContent=rotRange.value; draw(); });
function syncUI(){
  const s=getSelected();
  const enabled = !!s; [sizeRange,rotRange,btnDelete].forEach(el=>el.disabled=!enabled);
  if(s){
    sizeRange.value = Math.round(s.size);
    rotRange.value = Math.round(s.rot);
    sizeOut.textContent=sizeRange.value;
    rotOut.textContent=rotRange.value;
  }
  
  // Hiển thị và cập nhật màu sắc, phông chữ cho text
  const isTextSelected = s && s.kind === 'text';
  textColorInput.disabled = !isTextSelected;
  fontFamilySelect.disabled = !isTextSelected;
  if(isTextSelected){
    textColorInput.value = s.color;
    fontFamilySelect.value = s.font;
  }
}

// Thêm listeners cho màu sắc và phông chữ
textColorInput.addEventListener('change', () => {
    const s = getSelected();
    if (s && s.kind === 'text') {
        s.color = textColorInput.value;
        pushHistory();
        draw();
    }
});
fontFamilySelect.addEventListener('change', () => {
    const s = getSelected();
    if (s && s.kind === 'text') {
        s.font = fontFamilySelect.value;
        pushHistory();
        draw();
    }
});


// ======= Stickers toolbar =======
function renderStickerBar(category){
  stickerBar.innerHTML = '';
  const emojis = EMOJI_CATEGORIES[category] || [];
  emojis.forEach(ej=>{
    const b=document.createElement('button'); b.className='sticker-btn'; b.textContent=ej; b.addEventListener('click',()=>addEmoji(ej)); stickerBar.appendChild(b);
  });
}

function renderStickerTabs(){
  stickerTabs.innerHTML = '';
  Object.keys(EMOJI_CATEGORIES).forEach(category => {
    const b = document.createElement('button');
    b.className = 'sticker-tab-btn';
    if (category === currentCategory) {
      b.classList.add('active');
    }
    b.textContent = category;
    b.addEventListener('click', () => {
      currentCategory = category;
      renderStickerTabs();
      renderStickerBar(currentCategory);
    });
    stickerTabs.appendChild(b);
  });
}

// ======= Image upload & DnD =======
fileInput.addEventListener('change', ev=>{ const f=ev.target.files?.[0]; if(f) loadImageFile(f); });

;['dragenter','dragover'].forEach(type=>wrap.addEventListener(type, (e)=>{ e.preventDefault(); wrap.classList.add('drop-active'); }));
;['dragleave','drop'].forEach(type=>wrap.addEventListener(type, (e)=>{ e.preventDefault(); if(type==='drop'){ const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/')); if(f) loadImageFile(f); } wrap.classList.remove('drop-active'); }));

function loadImageFile(file){
  const reader = new FileReader();
  reader.onload = e=>{ const img=new Image(); img.onload=()=>{ bgImage = img; hint.style.display='none'; pushHistory(); draw(); }; img.src = e.target.result; };
  reader.readAsDataURL(file);
}

// ======= Export / Save =======
btnSave.addEventListener('click', ()=>{
  const out = document.createElement('canvas');
  out.width = stage.width; out.height = stage.height; const octx = out.getContext('2d');
  octx.fillStyle = '#fff'; octx.fillRect(0,0,out.width,out.height);
  if(bgImage){ const cw=out.width, ch=out.height, iw=bgImage.width, ih=bgImage.height; const scale = Math.min(cw/iw, ch/ih); const w=iw*scale, h=ih*scale; const x=(cw-w)/2, y=(ch-h)/2; octx.drawImage(bgImage,x,y,w,h); }
  state.items.forEach(it=>{
    octx.save();
    octx.translate(it.x, it.y);
    octx.rotate(it.rot*Math.PI/180);
    octx.textAlign='center';
    octx.textBaseline='middle';
    
    const fontStyle = (it.kind === 'text' && it.font) ? it.font : 'system-ui, Apple Color Emoji, Segoe UI Emoji';
    octx.font = `${Math.round(it.size)}px ${fontStyle}`;
    
    if(it.kind==='emoji') octx.fillText(it.emoji,0,0); else { octx.fillStyle=it.color||'#111'; octx.fillText(it.text,0,0); }
    octx.restore();
  });
  out.toBlob((blob)=>{ const a=document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'photo-booth.png'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 2000); }, 'image/png');
});

// ======= Confetti mini effect =======
btnConfetti.addEventListener('click', burstConfetti);
function burstConfetti(){
  const particles = Array.from({length:80},()=>({
    x: stage.width/2, y: stage.height/2, r: 2+Math.random()*4,
    vx: (Math.random()-0.5)*8, vy: -Math.random()*10-4, life: 60+Math.random()*20
  }));
  let t=0; const timer = setInterval(()=>{
    t++; fxc.clearRect(0,0,fx.width,fx.height);
    particles.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=0.3; p.life--; fxc.beginPath(); fxc.arc(p.x,p.y,p.r,0,Math.PI*2); fxc.fill(); });
    if(t>90){ clearInterval(timer); fxc.clearRect(0,0,fx.width,fx.height); }
  }, 16);
}

// ======= Keyboard shortcuts =======
window.addEventListener('keydown', (e)=>{
  const s=getSelected();
  if(e.key==='Delete' && s){ e.preventDefault(); removeSelected(); }
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z'){ e.preventDefault(); undo(); }
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='y'){ e.preventDefault(); redo(); }
  if(!s) return;
  const step = 6*dpr; if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){ e.preventDefault(); if(e.key==='ArrowLeft') s.x-=step; if(e.key==='ArrowRight') s.x+=step; if(e.key==='ArrowUp') s.y-=step; if(e.key==='ArrowDown') s.y+=step; draw(); }
});

// ======= Buttons =======
btnUndo.addEventListener('click', undo); btnRedo.addEventListener('click', redo); btnDelete.addEventListener('click', removeSelected);
btnAddText.addEventListener('click', ()=>{ addText(textInput.value.trim()); textInput.value=''; textInput.focus(); });
textInput.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ addText(textInput.value.trim()); textInput.value=''; } });

// ======= Init =======
renderStickerTabs();
renderStickerBar(currentCategory);
setCanvasSize();
syncUI();
updateUndoRedo();