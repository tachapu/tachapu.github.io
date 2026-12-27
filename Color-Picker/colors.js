// H in degrees, S and V in percent. Keep full precision until displaying a code.
const clamp = (n, max = 100) => Math.min(max, Math.max(0, n));
const wrap = h => (h % 360 + 360) % 360;
const round = Math.round;

function rgbOf({h, s, v}) {
  const component = offset => {
    const k = (offset + h / 60) % 6;
    return round(255 * v / 100 * (1 - s / 100 * clamp(Math.min(k, 4-k), 1)));
  };
  return [component(5), component(3), component(1)];
}

function hsvOf([r,g,b], fallbackHue = 0) {
  const max = Math.max(r,g,b);
  const d = max - Math.min(r,g,b);
  let h = fallbackHue;
  if (d) {
    const sector = max === r ? (g-b)/d : max === g ? (b-r)/d+2 : (r-g)/d+4;
    h = wrap(60 * sector);
  }
  return { h, s: max ? 100*d/max : 0, v: max*100/255 };
}

function hexOf(color) {
  return '#' + rgbOf(color).map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function fromHex(value, fallbackHue) {
  let hex = value.trim().replace(/^#/, '');
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null;
  if (hex.length === 3) hex = [...hex].map(c => c+c).join('');
  return hsvOf(hex.match(/../g).map(n => parseInt(n,16)), fallbackHue);
}

function codes(color) {
  const {h,s,v} = color;
  const rgb = rgbOf(color);
  const l = v * (1 - s / 200);
  const saturation = l > 0 && l < 100 ? 100*(v-l)/Math.min(l,100-l) : 0;
  const max = Math.max(...rgb);
  const cmyk = rgb.map(n => max ? 100*(1-n/max) : 0);
  cmyk.push(100*(1-max/255));
  return {
    hex: hexOf(color),
    rgb: rgb.join(', '),
    hsl: [round(h)+'°', round(saturation)+'%', round(l)+'%'].join(', '),
    cmyk: cmyk.map(n => round(n)+'%').join(', ')
  };
}

function parseCode(type, value, fallbackHue) {
  if (type === 'hex') return fromHex(value, fallbackHue);
  const limits = {rgb:[255,255,255], hsl:[360,100,100], cmyk:[100,100,100,100]}[type];
  const parts = value.trim().split(/\s*,\s*|\s+/);
  if (parts.length !== limits.length) return null;
  const nums = [];
  for (const [i,part] of parts.entries()) {
    const suffix = limits[i] === 360 ? '°' : limits[i] === 100 ? '%' : '';
    const raw = suffix && part.endsWith(suffix) ? part.slice(0,-1) : part;
    if (!/^\d+(\.\d+)?$/.test(raw) || +raw > limits[i]) return null;
    nums.push(+raw);
  }
  if (type === 'rgb') return hsvOf(nums.map(round), fallbackHue);
  if (type === 'hsl') {
    const [h,s,l] = nums;
    const v = l + s/100*Math.min(l,100-l);
    return {h, s: v ? 200*(1-l/v) : 0, v};
  }
  return hsvOf(nums.slice(0,3).map(n => 255*(1-n/100)*(1-nums[3]/100)), fallbackHue);
}

function foreground(hex) {
  const [r,g,b] = rgbOf(fromHex(hex)).map(n => {
    const c = n/255;
    return c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4;
  });
  return .2126*r+.7152*g+.0722*b > .179 ? '#11121a' : '#ffffff';
}

// RGB hues at each 30-degree interval of the artist's wheel.
const rybHues = [0,15,30,45,60,90,120,180,240,265,290,325,360];
function hueAt(angle, model) {
  const a = wrap(angle);
  if (model !== 'ryb') return a;
  const i = Math.floor(a/30);
  return rybHues[i] + (a/30-i)*(rybHues[i+1]-rybHues[i]);
}

function angleOf(h, model) {
  if (model !== 'ryb') return h;
  const hue = wrap(h);
  const i = rybHues.findIndex(stop => stop > hue)-1;
  return 30*(i+(hue-rybHues[i])/(rybHues[i+1]-rybHues[i]));
}

function paletteOf({h,s,v}, kind, model) {
  const angle = angleOf(h,model);
  const variant = (offset, tint = 0) => hexOf({
    h: offset ? hueAt(angle+offset,model) : h,
    s: s * (1 - Math.max(0,tint)),
    v: tint > 0 ? v + (100-v)*tint : v*(1+tint)
  });
  switch (kind) {
    case 'analogous': return [-60,-30,0,30,60].map(a => variant(a));
    case 'mono': return [.68,.34,0,-.26,-.52].map(t => variant(0,t));
    case 'complement': return [variant(0,-.32),variant(0,.38),variant(0),variant(180),variant(180,.38)];
    case 'split': return [variant(150,.35),variant(150),variant(0),variant(210),variant(210,.35)];
    case 'triad': return [variant(120,.35),variant(120),variant(0),variant(240),variant(240,.35)];
    case 'tetrad': return [variant(-90),variant(0,.42),variant(0),variant(90),variant(180)];
  }
}
