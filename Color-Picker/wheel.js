// All positions are expressed relative to a wheel of radius 1.
const radians = Math.PI / 180;
const ringInner = .82;
const squareHalf = .54;
const triangleRadius = .76;
const triangleHalf = triangleRadius * Math.sqrt(3) / 2;
const isRing = mode => mode === 'square' || mode === 'triangle';

function point(h, radius) {
  return [-radius*Math.sin(h*radians), -radius*Math.cos(h*radians)];
}

function trianglePoint(s,v) {
  const hue = v*s/10000;
  const white = v/100 - hue;
  const black = 1-v/100;
  return [(black-white)*triangleHalf, triangleRadius*(.5-1.5*hue)];
}

function selectedPoint(mode,{h,s,v},model) {
  if (mode === 'square') return [squareHalf*(s/50-1), squareHalf*(1-v/50)];
  if (mode === 'triangle') return trianglePoint(s,v);
  const angle = angleOf(h,model);
  if (mode === 'steps') {
    const step = round(s/100*6);
    return point(15*round(angle/15),step ? (step+.5)/7 : 0);
  }
  return point(angle,s/100);
}

function pickColor(mode,part,x,y,color,model) {
  const distance = Math.hypot(x,y);
  const angle = Math.atan2(-x,-y)/radians;
  const h = distance < .0001 ? color.h : hueAt(angle,model);
  if (part === 'ring') return {...color,h};
  if (mode === 'square') {
    return {...color, s:clamp((1+x/squareHalf)*50), v:clamp((1-y/squareHalf)*50)};
  }
  if (mode === 'triangle') {
    const hue = clamp((.5-y/triangleRadius)/1.5,1);
    const white = clamp((1-hue-x/triangleHalf)/2,1-hue);
    const v = hue + white;
    return {...color, s:v ? clamp(100*hue/v) : color.s, v:clamp(100*v)};
  }
  if (mode === 'steps') {
    const step = Math.min(6,Math.floor(distance*7));
    return {...color,h:step ? hueAt(15*round(angle/15),model) : color.h, s:100*step/6};
  }
  return {...color,h,s:clamp(distance*100)};
}

function contextFor(canvas,size) {
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.translate(size/2,size/2);
  ctx.scale(size/2,size/2);
  return ctx;
}

function paintTicks(canvas,dark) {
  const ctx = contextFor(canvas,1200);
  for (let i=0;i<120;i++) {
    const major = i%10 === 0;
    ctx.strokeStyle = dark ? '#737488' : major ? '#9da1b2' : '#c6c9d5';
    ctx.lineWidth = major ? .007 : .0047;
    ctx.beginPath();
    ctx.moveTo(0,.935);
    ctx.lineTo(0,major ? .993 : .965);
    ctx.stroke();
    ctx.rotate(3*radians);
  }
}

function paintWheel(canvas,mode,color,model,mini=false) {
  const ctx = contextFor(canvas, mini ? 100 : 1080);
  const {h,v} = color;
  const value = v*255/100;
  const hueColor = hexOf({h,s:100,v:100});
  if (mode === 'steps') {
    const segments = mini ? 12 : 24;
    const rings = mini ? 3 : 7;
    const angle = 360/segments;
    for (let j=0;j<rings;j++) {
      const outer = (j+1)/rings;
      const inner = j/rings;
      for (let i=0;i<(j ? segments : 1);i++) {
        const a = (-90-(i+.5)*angle)*radians;
        const b = j ? a+angle*radians : a+2*Math.PI;
        ctx.beginPath();
        ctx.arc(0,0,outer,a,b);
        if (j) ctx.arc(0,0,inner,b,a,true);
        ctx.closePath();
        ctx.fillStyle = hexOf({h:hueAt(i*angle,model), s:100*j/(rings-1),v});
        ctx.fill();
        ctx.lineWidth = mini ? .025 : .006;
        ctx.strokeStyle = '#ffffffb5';
        ctx.stroke();
      }
    }
    return;
  }

  const spectrum = ctx.createConicGradient(-Math.PI/2,0,0);
  for (let i=0;i<=12;i++) {
    spectrum.addColorStop(i/12,hexOf({h:hueAt(-30*i,model),s:100,v:isRing(mode)?100:v}));
  }
  // The RYB segment between purple and pink crosses the RGB magenta corner.
  if (model === 'ryb') spectrum.addColorStop(1-angleOf(300,model)/360,hexOf({h:300,s:100,v:isRing(mode)?100:v}));
  ctx.beginPath();
  ctx.arc(0,0,1,0,Math.PI*2);
  if (isRing(mode)) ctx.arc(0,0,mini ? .72 : ringInner,0,Math.PI*2,true);
  ctx.fillStyle = spectrum;
  ctx.fill('evenodd');
  if (mode === 'disc') {
    const fade = ctx.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'rgb('+value+','+value+','+value+')');
    fade.addColorStop(1,'rgba('+value+','+value+','+value+',0)');
    ctx.fillStyle = fade;
    ctx.fill();
  } else if (mode === 'square') {
    const t = squareHalf;
    const across = ctx.createLinearGradient(-t,0,t,0);
    across.addColorStop(0,'white');
    across.addColorStop(1,hueColor);
    ctx.fillStyle = across;
    ctx.fillRect(-t,-t,t*2,t*2);
    const down = ctx.createLinearGradient(0,-t,0,t);
    down.addColorStop(0,'#0000');
    down.addColorStop(1,'black');
    ctx.fillStyle = down;
    ctx.fillRect(-t,-t,t*2,t*2);
  } else {
    // The distances from two sides give the hue and white weights.
    const r = triangleRadius;
    const w = triangleHalf;
    ctx.beginPath();
    ctx.moveTo(0,-r);
    ctx.lineTo(w,r/2);
    ctx.lineTo(-w,r/2);
    ctx.closePath();
    const hue = ctx.createLinearGradient(0,-r,0,r/2);
    hue.addColorStop(0,hueColor);
    hue.addColorStop(1,'black');
    ctx.fillStyle = hue;
    ctx.fill();
    const white = ctx.createLinearGradient(-w,r/2,w/2,-r/4);
    white.addColorStop(0,'white');
    white.addColorStop(1,'black');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = white;
    ctx.fill();
  }
}
