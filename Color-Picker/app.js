'use strict';

const byId = id => document.getElementById(id);
const all = selector => document.querySelectorAll(selector);
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const initialColor = '#7952F5';
const model = byId('model');
let color = fromHex(initialColor);
let mode = 'disc';
let saved = [];
let toastTimer;

function notify(message) {
  clearTimeout(toastTimer);
  const toast = byId('toast');
  (document.querySelector('dialog[open]') || document.body).append(toast);
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'),2000);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    (document.querySelector('dialog[open]') || document.body).append(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    if (!ok) return notify('コピーできませんでした。値を選択してコピーしてください');
  }
  notify('コピーしました');
}

const channels = [['h','色相',360,'°'],['s','彩度',100,'%'],['v','明度',100,'%']];
for (const [key,label,max,unit] of channels) {
  const row = document.createElement('div');
  row.className = 'slider';
  row.innerHTML = `<label for="${key}">${label}</label>
    <input id="${key}" type="range" min="0" max="${max}">
    <div class="number"><input id="${key}-number" type="number" aria-label="${label}の数値" min="0" max="${max}" step="1"><span>${unit}</span></div>`;
  byId('sliders').append(row);
  const slider = byId(key);
  const field = byId(key+'-number');
  slider.oninput = () => update({...color,[key]:+slider.value});
  field.onfocus = () => field.select();
  field.oninput = () => {
    if (field.value !== '' && field.validity.valid) update({...color,[key]:+field.value},field);
  };
  field.onblur = () => {
    if (field.value !== '' && field.value !== String(round(color[key]))) {
      update({...color,[key]:clamp(round(+field.value),max)});
    }
    field.value = round(color[key]);
  };
  field.onkeydown = event => {
    if (event.key === 'Enter') field.blur();
  };
}

for (const button of all('[data-copy]')) {
  const type = button.dataset.copy;
  const input = byId(type);
  button.onclick = () => copy(codes(color)[type]);
  input.onfocus = () => input.select();
  input.onkeydown = event => {
    if (event.key === 'Escape') input.value = codes(color)[type];
    if (['Escape','Enter'].includes(event.key)) input.blur();
  };
  input.onblur = () => {
    if (input.value === codes(color)[type]) return;
    const next = parseCode(type,input.value,color.h);
    if (!next) notify(type.toUpperCase()+' の値を確認してください');
    update(next || color);
  };
}

function place(pin, [x,y], fill) {
  pin.style.left = (50+50*x)+'%';
  pin.style.top = (50+50*y)+'%';
  pin.style.background = fill;
}
let lastPaint;
function update(next,editing=null) {
  color = next;
  const {h,s,v} = color;
  const values = codes(color);
  const paintKey = model.value + mode + (isRing(mode) ? h : v);
  if (lastPaint !== paintKey) {
    paintWheel(byId('wheel'),mode,color,model.value);
    lastPaint = paintKey;
  }
  const pure = hexOf({h,s:100,v:100});
  byId('hue-pin').hidden = !isRing(mode);
  if (isRing(mode)) place(byId('hue-pin'),point(angleOf(h,model.value),(1+ringInner)/2),pure);
  place(byId('pin'),selectedPoint(mode,color,model.value),values.hex);

  byId('preview').style.backgroundColor = values.hex;
  byId('preview').style.color = foreground(values.hex);
  for (const [type,str] of Object.entries(values)) byId(type).value = str;
  const tracks = {
    h: ['red,#ff0,#0f0,#0ff,blue,#f0f,red',pure],
    s: [hexOf({h,s:0,v})+','+hexOf({h,s:100,v}),values.hex],
    v: ['black,'+hexOf({h,s,v:100}),values.hex]
  };
  for (const [key] of channels) {
    const slider = byId(key);
    const field = byId(key+'-number');
    slider.value = round(color[key]);
    if (field !== editing) field.value = slider.value;
    slider.style.background = 'linear-gradient(to right,' + tracks[key][0]+')';
    slider.style.setProperty('--thumb',tracks[key][1]);
  }
  showSavedState();
  renderPalette();
}

function refreshModes() {
  for (const button of all('[data-mode]')) {
    paintWheel(button.querySelector('canvas'),button.dataset.mode,{h:262,s:100,v:100},model.value,true);
  }
  update(color);
}
model.onchange = refreshModes;
for (const button of all('[data-mode]')) {
  button.onclick = () => {
    mode = button.dataset.mode;
    for (const option of all('[data-mode]')) option.setAttribute('aria-pressed',option===button);
    update(color);
  };
}

const picker = byId('picker');
let drag = null;
function pointer(event) {
  const bounds = picker.getBoundingClientRect();
  const x = 2*(event.clientX-bounds.left)/bounds.width-1;
  const y = 2*(event.clientY-bounds.top)/bounds.height-1;
  if (event.type === 'pointerdown') {
    if (event.button !== 0 || drag) return;
    const ring = isRing(mode) && Math.hypot(x,y) >= ringInner-.015;
    drag = {id:event.pointerId, part:ring?'ring':'inside'};
    picker.setPointerCapture(event.pointerId);
  }
  if (drag?.id === event.pointerId) update(pickColor(mode,drag.part,x,y,color,model.value));
}
picker.onpointerdown = pointer;
picker.onpointermove = event => { if (drag) pointer(event) };
picker.onlostpointercapture = () => { drag = null };
picker.onkeydown = event => {
  const delta = event.shiftKey ? 10 : 1;
  const {h,s} = color;
  const changes = {
    ArrowLeft: {h:wrap(h-delta)}, ArrowRight:{h:wrap(h+delta)},
    ArrowUp:{s:clamp(s+delta)}, ArrowDown:{s:clamp(s-delta)}
  };
  if (changes[event.key]) {
    event.preventDefault();
    update({...color,...changes[event.key]});
  }
};

byId('random').onclick = () => update({
  h: Math.floor(Math.random()*360),
  s: round(35+65*Math.random()),
  v: round(55+45*Math.random())
});
byId('reset').onclick = () => update(fromHex(initialColor));

let palette;
const swatches = Array.from({length:5},(_,i) => {
  const swatch = document.createElement('div');
  swatch.className = 'swatch';
  swatch.innerHTML = '<button class="pick"></button><button class="icon">'+icon('copy')+'</button>';
  swatch.firstElementChild.onclick = () => update(fromHex(palette[i],color.h));
  swatch.lastElementChild.onclick = () => copy(palette[i]);
  byId('swatches').append(swatch);
  return swatch;
});
function renderPalette() {
  palette = paletteOf(color,byId('harmony').value,model.value);
  swatches.forEach((swatch,i) => {
    const hex = palette[i];
    swatch.style.backgroundColor = hex;
    swatch.style.color = foreground(hex);
    swatch.firstElementChild.textContent = hex;
    swatch.lastElementChild.title = hex+' をコピー';
    swatch.lastElementChild.setAttribute('aria-label',hex+' をコピー');
  });
}
byId('harmony').onchange = renderPalette;
byId('copy-palette').setAttribute('aria-label','すべてコピー');
byId('copy-palette').onclick = () => copy(palette.join(', '));

function readStorage(key) {
  try { return localStorage.getItem('huekit.'+key) } catch { return null }
}
function writeStorage(key,value) {
  try { localStorage.setItem('huekit.'+key,value) }
  catch { notify('ブラウザの制限により、このページを閉じるまで保持します') }
}
try {
  const list = JSON.parse(readStorage('saved'));
  if (Array.isArray(list)) saved = list.filter(hex => /^#[0-9A-F]{6}$/.test(hex));
} catch { /* Ignore invalid saved data. */ }
function showSavedState() {
  const active = saved.includes(hexOf(color));
  const button = byId('save');
  button.setAttribute('aria-pressed',active);
  button.title = active ? 'お気に入りから削除' : 'お気に入りに追加';
  button.setAttribute('aria-label',button.title);
  byId('count').hidden = !saved.length;
  byId('count').textContent = saved.length;
}
function toggleSaved(hex) {
  const remove = saved.includes(hex);
  saved = remove ? saved.filter(item => item!==hex) : [hex,...saved];
  showSavedState();
  if (byId('saved').open) renderSaved();
  else notify(remove ? 'お気に入りから削除しました' : 'お気に入りに追加しました');
  writeStorage('saved', JSON.stringify(saved));
}
function renderSaved() {
  const list = byId('saved-list');
  list.replaceChildren();
  if (!saved.length) list.innerHTML = '<p>色のプレビューにあるハートを押すと、ここに色を保存できます。</p>';
  for (const hex of saved) {
    const row = document.createElement('div');
    row.className = 'saved-item';
    row.innerHTML = '<button><span class="chip"></span>'+hex+'</button>'+
      '<button class="icon" aria-label="'+hex+' をコピー">'+icon('copy')+'</button>'+
      '<button class="icon" aria-label="'+hex+' を削除">'+icon('close')+'</button>';
    row.querySelector('.chip').style.background = hex;
    row.children[0].onclick = () => { update(fromHex(hex)); byId('saved').close() };
    row.children[1].onclick = () => copy(hex);
    row.children[2].onclick = () => toggleSaved(hex);
    list.append(row);
  }
}
byId('save').onclick = () => toggleSaved(hexOf(color));
byId('favorites').onclick = () => {
  renderSaved();
  byId('saved').showModal();
};
byId('help').onclick = () => byId('instructions').showModal();
for (const dialog of all('dialog')) {
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onpointerdown = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  };
}
function theme(dark) {
  document.documentElement.classList.toggle('dark',dark);
  const button = byId('theme');
  button.title = dark ? 'ライトモード' : 'ダークモード';
  button.setAttribute('aria-label',button.title);
  button.innerHTML = icon(dark ? 'sun' : 'moon');
  paintTicks(byId('ticks'),dark);
}
byId('theme').onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  theme(dark);
  writeStorage('theme',dark ? 'dark' : 'light');
};
theme(readStorage('theme') === 'dark');
refreshModes();
