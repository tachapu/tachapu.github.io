(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=class{onStage=()=>{};worker=null;sequence=0;pending=new Map;estimateDepth(e,t){return this.request(`depth`,e,t)}estimateNormals(e,t){return this.request(`normal`,e,t)}request(e,n,r){let{data:i,width:a,height:o}=t(n,r*2),s=++this.sequence;return new Promise((t,n)=>{this.pending.set(s,{resolve:t,reject:n}),this.ensureWorker().postMessage({type:`estimate`,id:s,task:e,pixels:i.buffer,width:a,height:o,resolution:r},[i.buffer])})}ensureWorker(){if(this.worker)return this.worker;let e=new Worker(new URL(new URL(`depth.worker-BfpFwsSM.js`,import.meta.url).href,``+import.meta.url),{type:`module`});return e.onmessage=({data:e})=>{switch(e.type){case`stage`:this.onStage({task:e.task,stage:e.stage,device:e.device});break;case`progress`:this.onStage({task:e.task,stage:`download`,loaded:e.loaded,total:e.total});break;case`result`:{let{id:t,data:n,width:r,height:i}=e;this.pending.get(t)?.resolve({data:n,width:r,height:i}),this.pending.delete(t);break}case`error`:this.pending.get(e.id)?.reject(Error(e.message)),this.pending.delete(e.id)}},e.onerror=t=>{let n=Error(t.message||`推定ワーカーを起動できませんでした`);for(let{reject:e}of this.pending.values())e(n);this.pending.clear(),e.terminate(),this.worker=null},this.worker=e,e}};function t(e,t){let n=Math.min(1,t/Math.min(e.width,e.height)),r=Math.max(1,Math.round(e.width*n)),i=Math.max(1,Math.round(e.height*n)),a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`,{willReadFrequently:!0});return o.imageSmoothingQuality=`high`,o.drawImage(e,0,0,r,i),{data:o.getImageData(0,0,r,i).data,width:r,height:i}}function n(e,t=1024){let n=Math.min(1,t/Math.max(e.width,e.height)),r=Math.max(1,Math.round(e.width*n)),i=Math.max(1,Math.round(e.height*n)),a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`,{willReadFrequently:!0});o.drawImage(e,0,0,r,i);let s=o.getImageData(0,0,r,i).data,c=new Float32Array(r*i),l=1/0,u=-1/0;for(let e=0;e<c.length;e++){let t=.2126*s[e*4]+.7152*s[e*4+1]+.0722*s[e*4+2];c[e]=t,t<l&&(l=t),t>u&&(u=t)}let d=u-l||1;for(let e=0;e<c.length;e++)c[e]=(c[e]-l)/d;return{data:c,width:r,height:i}}var r=.03,i=1.2,a=.008;function o(e){return a*Math.tanh(e/a)}var s=.12;function c(e,t,n,r){let{width:a,height:s}=e,c=a*s,f=new Float32Array(c);if(n)for(let t=0;t<c;t++)f[t]=1-e.data[t];else f.set(e.data);let p=new Float32Array(c);if(t>.05)for(let e of[t,t*.5])h(f,p,f,a,s,1,0,e),h(p,f,p,a,s,0,1,e);let m=new Float32Array(c),g=new Float32Array(c);if(r){if(u(r,m,g,a,s),t>.05)for(let e of[m,g])h(e,p,f,a,s,1,0,t*.5),h(p,e,f,a,s,0,1,t*.5);return l(m,g,f,a,s,1,1)}for(let e=0;e<s;e++)for(let t=0;t<a;t++){let n=e*a+t,r=f[n];m[n]=o(t===0?f[n+1]-r:t===a-1?r-f[n-1]:d(r-f[n-1],f[n+1]-r)),g[n]=o(e===0?f[n+a]-r:e===s-1?r-f[n-a]:d(r-f[n-a],f[n+a]-r))}for(let e of[m,g])h(e,p,f,a,s,1,0,i),h(p,e,f,a,s,0,1,i);return l(m,g,f,a,s,a,s)}function l(e,t,n,r,i,a,o){let s=new Float32Array(r*i*4);for(let r=0;r<n.length;r++){let i=r*4;s[i]=e[r]*a,s[i+1]=t[r]*o,s[i+2]=n[r],s[i+3]=1}return{data:s,width:r,height:i}}function u({normals:e,aspect:t,unitStrength:n},r,i,a,o){let{data:c,width:l,height:u}=e,d=l*u;for(let e=0;e<o;e++){let f=Math.min(u-1,Math.max(0,(e+.5)/o*u-.5)),p=Math.floor(f),m=Math.min(u-1,p+1),h=f-p;for(let o=0;o<a;o++){let u=Math.min(l-1,Math.max(0,(o+.5)/a*l-.5)),f=Math.floor(u),g=Math.min(l-1,f+1),_=u-f,v=p*l+f,y=p*l+g,b=m*l+f,x=m*l+g,ee=(1-_)*(1-h),te=_*(1-h),ne=(1-_)*h,re=_*h,ie=c[v]*ee+c[y]*te+c[b]*ne+c[x]*re,ae=c[d+v]*ee+c[d+y]*te+c[d+b]*ne+c[d+x]*re,oe=c[d*2+v]*ee+c[d*2+y]*te+c[d*2+b]*ne+c[d*2+x]*re,se=Math.max(oe,s)*n,ce=e*a+o;r[ce]=-ie/se*t,i[ce]=-ae/se}}}function d(e,t){let n=Math.abs(e),i=Math.abs(t);if(e*t<=0)return n+i<r?(e+t)*.5:0;let a=Math.min(n,i),o=Math.max(n,i);return o<r*.5||o<a*3?(e+t)*.5:n<i?e:t}var f=256,p=new Float32Array(257),m=f/(r*4);for(let e=0;e<=f;e++){let t=e/m;p[e]=Math.exp(-(t*t)/(2*r*r))}function h(e,t,n,r,i,a,o,s){let c=Math.max(1,Math.ceil(s*2)),l=new Float32Array(c+1);for(let e=0;e<=c;e++)l[e]=Math.exp(-(e*e)/(2*s*s));let u=a+o*r;for(let o=0;o<i;o++)for(let s=0;s<r;s++){let d=o*r+s,h=n[d],g=a?s:o,_=(a?r:i)-1,v=Math.min(c,g),y=Math.min(c,_-g),b=e[d],x=1;for(let t=-v;t<=y;t++){if(t===0)continue;let r=d+t*u,i=Math.min(f,Math.abs(n[r]-h)*m|0),a=l[t<0?-t:t]*p[i];b+=e[r]*a,x+=a}t[d]=b/x}}var g=class{limit;entries=[];cursor=-1;constructor(e=200){this.limit=e}get canUndo(){return this.cursor>0}get canRedo(){return this.cursor<this.entries.length-1}commit(e){return e!==this.entries[this.cursor]&&(this.entries.length=this.cursor+1,this.entries.push(e),this.entries.length>this.limit&&this.entries.shift(),this.cursor=this.entries.length-1,!0)}amend(e){this.cursor<0?this.commit(e):(this.entries.length=this.cursor+1,this.entries[this.cursor]=e)}undo(){return this.canUndo?this.entries[--this.cursor]:null}redo(){return this.canRedo?this.entries[++this.cursor]:null}},_=128,v=32,y=192,b=.022,x=96,ee={shadowSteps:40,raySteps:6,rayShadowSteps:10,blurTaps:56},te={shadowSteps:128,raySteps:20,rayShadowSteps:28,blurTaps:176},ne={x:0,y:0,width:1,height:1},re=`#version 300 es
in vec2 aPosition;
uniform vec4 uView;  // xy: top-left of the covered part of the picture, zw: its size
out vec2 vUv;
void main() {
  // (0,0) is the top-left of the picture, matching how the textures are uploaded.
  vec2 unit = vec2(aPosition.x * 0.5 + 0.5, 0.5 - aPosition.y * 0.5);
  vUv = uView.xy + unit * uView.zw;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,ie=`
vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

// Interleaved gradient noise: decorrelates the samples of neighbouring pixels
// so a low sample count shows up as fine grain instead of banding.
float noise(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

// Display encoding plus half a code value of dither against banding.
vec3 encode(vec3 linear) {
  return toSrgb(linear) + (noise(gl_FragCoord.xy + 31.0) - 0.5) / 255.0;
}
`,ae=`#version 300 es
precision highp float;
precision highp sampler2D;

#define MAX_LIGHTS 16
#define MAX_SHADOW_STEPS ${_}
#define MAX_RAY_STEPS ${v}

uniform sampler2D uImage;   // sRGB texture: sampling returns linear light
uniform sampler2D uGeo;     // (dDepth/du, dDepth/dv, depth, 1)
uniform sampler2D uShade;   // estimated brightness of the picture's own lighting
uniform bool uHasGeo;
uniform bool uEncode;       // false when drawing into the sRGB target of the lens pass
uniform float uAspect;
uniform float uDepthScale;
uniform float uNormalStrength;
uniform float uDetail;
uniform float uDetailLod;
uniform vec2 uDetailStep;
uniform float uAmbient;
uniform float uSpecular;
uniform float uDeshade;
uniform float uShadowStrength;
uniform float uShadowSoftness;
uniform float uShadowBias;
uniform int uShadowSteps;
uniform float uFarCutoff;
uniform float uFog;
uniform vec3 uFogColor;
uniform float uGrade;
uniform vec3 uGradeColor;
uniform float uRays;
uniform int uRaySteps;
uniform int uRayShadowSteps;
uniform int uViewMode;      // 0 result, 1 original, 2 depth, 3 normals
uniform float uSplit;       // texels left of this u show the original picture
uniform int uLightCount;
uniform vec4 uLightPos[MAX_LIGHTS];    // xyz position (direction to the light if directional), w kind: 0 point, 1 directional, 2 spot
uniform vec4 uLightColor[MAX_LIGHTS];  // rgb linear colour * intensity, a = reach
uniform vec4 uLightBeam[MAX_LIGHTS];   // spot only: xyz beam axis, w = cos(outer half-angle)
uniform float uLightInner[MAX_LIGHTS]; // spot only: cos(inner half-angle)

in vec2 vUv;
out vec4 outColor;
${ie}
float perceivedLuma(vec3 c) {
  return sqrt(dot(c, vec3(0.2126, 0.7152, 0.0722)));
}

// Marches from a point towards a light through the height field.
// Returns 1 when fully lit and 0 when fully occluded.
float visibility(vec3 origin, vec3 target, float jitter, int steps) {
  vec3 ray = target - origin;
  // Nothing can occlude the ray once it has risen above the tallest point.
  float tMax = 1.0;
  if (ray.z > 1e-5) tMax = min(1.0, (uDepthScale - origin.z) / ray.z);
  if (tMax <= 0.0) return 1.0;

  float rayLength = length(ray);
  float stepScale = tMax / float(steps);
  float occlusion = 0.0;
  for (int i = 0; i < MAX_SHADOW_STEPS; i++) {
    if (i >= steps) break;
    float t = (float(i) + jitter) * stepScale;
    vec3 p = origin + ray * t;
    vec2 uv = vec2(p.x / uAspect, p.y);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;
    float surface = textureLod(uGeo, uv, 0.0).z * uDepthScale;
    // How far the ray is buried, relative to how far it has travelled: nearby
    // occluders give hard contact shadows, distant ones a wide penumbra.
    float buried = surface - p.z - uShadowBias;
    occlusion = max(occlusion, buried / (uShadowSoftness * t * rayLength + 0.002));
    if (occlusion >= 1.0) break;
  }
  return 1.0 - clamp(occlusion, 0.0, 1.0);
}

// How much of light i's output arrives at a point before any shadowing, the
// direction it arrives from, and the far end of the segment to test for occluders.
float arriving(int i, vec3 point, out vec3 toLight, out vec3 target) {
  vec4 light = uLightPos[i];
  if (light.w > 0.5 && light.w < 1.5) {
    toLight = light.xyz;
    target = point + toLight * 4.0;
    return 1.0;
  }
  vec3 offset = light.xyz - point;
  float dist = max(length(offset), 1e-4);
  toLight = offset / dist;
  target = light.xyz;
  // Inverse-square-like falloff, windowed so it reaches exactly zero at
  // the light's reach instead of trailing off forever.
  float x = dist / uLightColor[i].a;
  float window = clamp(1.0 - x * x, 0.0, 1.0);
  float attenuation = window * window / (1.0 + 4.0 * x * x);
  if (light.w > 1.5) {
    vec4 beam = uLightBeam[i];
    attenuation *= smoothstep(beam.w, uLightInner[i], dot(-toLight, beam.xyz));
  }
  return attenuation;
}

// Light scattered towards the viewer by the air in front of a surface point:
// a glow around each light, cut by shafts of shadow behind whatever blocks it.
vec3 scattered(vec3 position, float jitter) {
  vec3 total = vec3(0.0);
  float offset = noise(gl_FragCoord.xy + 71.0);
  for (int i = 0; i < MAX_LIGHTS; i++) {
    if (i >= uLightCount) break;
    vec4 light = uLightPos[i];
    // Above the tallest point of the scene nothing casts a shaft, so the
    // column of air only needs to reach a little past the light itself.
    bool directional = light.w > 0.5 && light.w < 1.5;
    float ceiling = directional ? uDepthScale : max(uDepthScale, light.z) + 0.2;
    float span = ceiling - position.z;
    if (span <= 0.0) continue;

    float amount = 0.0;
    for (int s = 0; s < MAX_RAY_STEPS; s++) {
      if (s >= uRaySteps) break;
      vec3 point = position + vec3(0.0, 0.0, span * (float(s) + offset) / float(uRaySteps));
      vec3 toLight;
      vec3 target;
      float energy = arriving(i, point, toLight, target);
      if (!directional) {
        // Air close to a lamp is far brighter than the surfaces it lights from
        // a distance: without this the glow is a flat wash over the picture.
        vec3 gap = target - point;
        energy /= 1.0 + 30.0 * dot(gap, gap);
      }
      if (energy < 0.002) continue;
      amount += energy * visibility(point, target, jitter, uRayShadowSteps);
    }
    total += uLightColor[i].rgb * (amount * span / float(uRaySteps));
  }
  return total * uRays;
}

void main() {
  vec4 image = texture(uImage, vUv);
  vec3 albedo = image.rgb;

  if (uViewMode == 1 || !uHasGeo || vUv.x < uSplit) {
    outColor = vec4(uEncode ? toSrgb(albedo) : albedo, image.a);
    return;
  }

  vec3 geo = textureLod(uGeo, vUv, 0.0).xyz;
  // Everything beyond the cutoff is backdrop (sky, distant scenery) that the
  // added lights should not reach. The fade widens with the cutoff: a deep
  // cutoff usually crosses receding ground, where a narrow one shows as a line.
  float reached = smoothstep(uFarCutoff * 0.6 - 0.04, uFarCutoff, geo.z);
  if (uViewMode == 2) {
    // Tint the excluded backdrop so the cutoff can be judged by eye.
    vec3 shade = vec3(geo.z);
    outColor = vec4(mix(shade * vec3(0.3, 0.45, 1.0) + vec3(0.0, 0.03, 0.16), shade, reached), 1.0);
    return;
  }

  // Gradients are stored per unit of u and v; dividing u's by the aspect
  // ratio puts both in world units.
  vec3 normal = normalize(vec3(-vec2(geo.x / uAspect, geo.y) * uNormalStrength, 1.0));

  if (uDetail > 0.0) {
    // Fine relief the depth model cannot resolve (fabric, bark, brickwork),
    // approximated by treating brighter texels as slightly raised.
    float left = perceivedLuma(textureLod(uImage, vUv - vec2(uDetailStep.x, 0.0), uDetailLod).rgb);
    float right = perceivedLuma(textureLod(uImage, vUv + vec2(uDetailStep.x, 0.0), uDetailLod).rgb);
    float up = perceivedLuma(textureLod(uImage, vUv - vec2(0.0, uDetailStep.y), uDetailLod).rgb);
    float down = perceivedLuma(textureLod(uImage, vUv + vec2(0.0, uDetailStep.y), uDetailLod).rgb);
    normal = normalize(normal - vec3(right - left, down - up, 0.0) * uDetail * 3.0);
  }

  if (uViewMode == 3) {
    outColor = vec4(normal.x * 0.5 + 0.5, 0.5 - normal.y * 0.5, normal.z * 0.5 + 0.5, 1.0);
    return;
  }

  if (uDeshade > 0.0) {
    // Divide out the picture's own lighting so the new lights are not fighting it.
    albedo *= pow(textureLod(uShade, vUv, 0.0).r, -uDeshade);
  }

  vec3 position = vec3(vUv.x * uAspect, vUv.y, geo.z * uDepthScale);
  float jitter = noise(gl_FragCoord.xy);
  vec3 diffuse = vec3(0.0);
  vec3 specular = vec3(0.0);

  for (int i = 0; i < MAX_LIGHTS; i++) {
    if (i >= uLightCount || reached <= 0.0) break;
    vec3 toLight;
    vec3 target;
    float attenuation = arriving(i, position, toLight, target);

    float facing = dot(normal, toLight);
    // A little wrap keeps the terminator from looking cut out with a knife;
    // estimated normals are never exact enough for a hard Lambert edge.
    float lambert = clamp((facing + 0.12) / 1.12, 0.0, 1.0);
    if (lambert * attenuation < 0.0005) continue;

    float lit = 1.0;
    if (uShadowStrength > 0.0) {
      lit = mix(1.0, visibility(position, target, jitter, uShadowSteps), uShadowStrength);
    }

    vec3 radiance = uLightColor[i].rgb * (attenuation * lit);
    diffuse += radiance * lambert;

    vec3 halfway = normalize(toLight + vec3(0.0, 0.0, 1.0));
    specular += radiance * pow(max(dot(normal, halfway), 0.0), 48.0) * step(0.0, facing);
  }
  diffuse *= reached;
  specular *= reached;

  // Highlights fade out on near-black texels: in a photo those are almost
  // always voids (night sky, deep shadow), and a sheen there reads as haze.
  float gloss = uSpecular * smoothstep(0.0, 0.06, dot(albedo, vec3(0.2126, 0.7152, 0.0722)));
  vec3 color = albedo * (uAmbient + diffuse) + specular * gloss * mix(albedo, vec3(1.0), 0.35);

  // Atmosphere, nearest effect last: the scene is tinted with distance, then
  // veiled by haze, and the light caught in the air sits in front of both.
  float away = 1.0 - geo.z;
  color *= mix(vec3(1.0), uGradeColor, uGrade * away);
  color = mix(color, uFogColor, 1.0 - exp(-uFog * 5.0 * away * away));
  if (uRays > 0.0) color += scattered(position, jitter);

  // Roll off highlights on the brightest channel so strong lights saturate
  // towards white-hot smoothly instead of clipping each channel separately.
  float peak = max(color.r, max(color.g, color.b));
  if (peak > 0.8) color *= (0.8 + 0.2 * tanh((peak - 0.8) / 0.2)) / peak;

  outColor = vec4(uEncode ? encode(color) : color, image.a);
}`,oe=`#version 300 es
precision highp float;
precision highp sampler2D;

#define MAX_TAPS ${y}

uniform sampler2D uScene;   // lit scene in linear light, with a margin around the visible part
uniform sampler2D uGeo;
uniform vec2 uSceneSize;    // in pixels
uniform float uMargin;      // pixels of scene around the output on every side
uniform vec2 uUvPerPixel;   // picture uv covered by one output pixel
uniform float uFocus;
uniform float uFocusRange;
uniform float uMaxRadius;   // in output pixels
uniform float uTapLod;
uniform float uSplit;
uniform int uTaps;

in vec2 vUv;
out vec4 outColor;
${ie}
// Radius of the blur disc at a depth, in output pixels.
float blurRadius(float depth) {
  return clamp((abs(depth - uFocus) - uFocusRange) * 2.5, 0.0, 1.0) * uMaxRadius;
}

void main() {
  vec2 pixel = gl_FragCoord.xy + uMargin;
  vec4 centre = textureLod(uScene, pixel / uSceneSize, 0.0);
  vec3 color = centre.rgb;

  if (vUv.x >= uSplit) {
    float centreDepth = textureLod(uGeo, vUv, 0.0).z;
    float centreRadius = blurRadius(centreDepth);
    // White noise rather than the structured dither pattern: rotating a spiral
    // by a regular pattern leaves faint stripes in smooth areas.
    float rotation = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831853;
    float total = 1.0;
    for (int i = 0; i < MAX_TAPS; i++) {
      if (i >= uTaps) break;
      // Golden-angle spiral: even coverage of the disc for any sample count.
      float radius = sqrt((float(i) + 0.5) / float(uTaps)) * uMaxRadius;
      float angle = float(i) * 2.39996323 + rotation;
      vec2 offset = vec2(cos(angle), sin(angle)) * radius;
      // Framebuffer y runs up, picture v runs down.
      float sampleDepth = textureLod(uGeo, vUv + offset * vec2(uUvPerPixel.x, -uUvPerPixel.y), 0.0).z;
      float sampleRadius = blurRadius(sampleDepth);
      // A soft background must not smear over a sharper subject in front of it.
      if (sampleDepth < centreDepth) sampleRadius = min(sampleRadius, centreRadius * 2.0);
      float weight = smoothstep(radius - 0.5, radius + 0.5, sampleRadius);
      // Each sample stands for a patch of the disc, so read a matching mip level.
      vec3 sampleColor = textureLod(uScene, (pixel + offset) / uSceneSize, uTapLod).rgb;
      color += mix(color / total, sampleColor, weight);
      total += 1.0;
    }
    color /= total;
  }

  outColor = vec4(encode(color), centre.a);
}`,se=`uImage.uGeo.uShade.uHasGeo.uEncode.uAspect.uDepthScale.uNormalStrength.uDetail.uDetailLod.uDetailStep.uAmbient.uSpecular.uDeshade.uShadowStrength.uShadowSoftness.uShadowBias.uShadowSteps.uFarCutoff.uFog.uFogColor.uGrade.uGradeColor.uRays.uRaySteps.uRayShadowSteps.uViewMode.uSplit.uView.uLightCount.uLightPos.uLightColor.uLightBeam.uLightInner`.split(`.`),ce=[`uScene`,`uGeo`,`uView`,`uSceneSize`,`uMargin`,`uUvPerPixel`,`uFocus`,`uFocusRange`,`uMaxRadius`,`uTapLod`,`uSplit`,`uTaps`],le={result:0,original:1,depth:2,normal:3},S={image:0,geo:1,shade:2,scene:3},ue=class{canvas;maxTextureSize;gl;scene;lens;sceneTexture;sceneTarget;sceneSize={width:0,height:0};imageWidth=1;imageHeight=1;geometry=null;hasShading=!1;lightPos=new Float32Array(64);lightColor=new Float32Array(64);lightBeam=new Float32Array(64);lightInner=new Float32Array(16);constructor(e){this.canvas=e;let t=e.getContext(`webgl2`,{alpha:!0,antialias:!1,depth:!1,premultipliedAlpha:!1});if(!t)throw Error(`このブラウザは WebGL2 に対応していません`);this.gl=t,this.maxTextureSize=t.getParameter(t.MAX_TEXTURE_SIZE),this.scene=this.link(ae,se),this.lens=this.link(oe,ce),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),this.createTexture(S.image),this.createTexture(S.geo),this.createTexture(S.shade),this.sceneTexture=this.createTexture(S.scene),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),this.sceneTarget=t.createFramebuffer(),t.useProgram(this.scene.handle),t.uniform1i(this.scene.uniforms.uImage,S.image),t.uniform1i(this.scene.uniforms.uGeo,S.geo),t.uniform1i(this.scene.uniforms.uShade,S.shade),t.useProgram(this.lens.handle),t.uniform1i(this.lens.uniforms.uScene,S.scene),t.uniform1i(this.lens.uniforms.uGeo,S.geo)}get aspect(){return this.imageWidth/this.imageHeight}setImage(e){let{gl:t}=this;this.imageWidth=e.width,this.imageHeight=e.height,t.activeTexture(t.TEXTURE0+S.image),t.texImage2D(t.TEXTURE_2D,0,t.SRGB8_ALPHA8,t.RGBA,t.UNSIGNED_BYTE,e),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR)}setGeometry(e){let{gl:t}=this;this.geometry=e,e&&(t.activeTexture(t.TEXTURE0+S.geo),t.texImage2D(t.TEXTURE_2D,0,t.RGBA16F,e.width,e.height,0,t.RGBA,t.FLOAT,e.data))}setShading(e){let{gl:t}=this;this.hasShading=e!==null,e&&(t.activeTexture(t.TEXTURE0+S.shade),t.texImage2D(t.TEXTURE_2D,0,t.R16F,e.width,e.height,0,t.RED,t.FLOAT,e.data))}depthAt(e,t){let n=this.geometry;if(!n)return .5;let r=Math.min(n.width-1,Math.max(0,Math.floor(e*n.width))),i=Math.min(n.height-1,Math.max(0,Math.floor(t*n.height)));return n.data[(i*n.width+r)*4+2]}render(e){let{gl:t}=this,{settings:n}=e,r=e.view??ne,i=t.drawingBufferWidth,a=t.drawingBufferHeight,o=Math.min(x,b*n.blur*a/r.height);if(e.viewMode!==`result`||!this.geometry||o<.25){t.bindFramebuffer(t.FRAMEBUFFER,null),this.drawScene(e,r,i,a,!0);return}let s=Math.max(0,Math.min(Math.ceil(o),Math.floor((this.maxTextureSize-Math.max(i,a))/2))),c=i+s*2,l=a+s*2,u={x:r.width/i,y:r.height/a};t.activeTexture(t.TEXTURE0+S.scene),(this.sceneSize.width!==c||this.sceneSize.height!==l)&&(this.sceneSize={width:c,height:l},t.texImage2D(t.TEXTURE_2D,0,t.SRGB8_ALPHA8,c,l,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,this.sceneTarget),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,this.sceneTexture,0)),t.bindFramebuffer(t.FRAMEBUFFER,this.sceneTarget),this.drawScene(e,{x:r.x-s*u.x,y:r.y-s*u.y,width:c*u.x,height:l*u.y},c,l,!1),t.generateMipmap(t.TEXTURE_2D);let d=Math.min(e.quality.blurTaps,y),f=this.lens.uniforms;t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,i,a),t.useProgram(this.lens.handle),t.uniform4f(f.uView,r.x,r.y,r.width,r.height),t.uniform2f(f.uSceneSize,c,l),t.uniform1f(f.uMargin,s),t.uniform2f(f.uUvPerPixel,u.x,u.y),t.uniform1f(f.uFocus,n.focus),t.uniform1f(f.uFocusRange,n.focusRange),t.uniform1f(f.uMaxRadius,o),t.uniform1f(f.uTapLod,Math.max(0,Math.log2(o*Math.sqrt(Math.PI)/Math.sqrt(d))-.5)),t.uniform1f(f.uSplit,e.split??-1),t.uniform1i(f.uTaps,d),t.drawArrays(t.TRIANGLES,0,3)}capture(e,t,n){let{canvas:r}=this,i={width:r.width,height:r.height};r.width=t,r.height=n,this.render(e);let a=new Promise((e,t)=>{r.toBlob(n=>n?e(n):t(Error(`画像のエンコードに失敗しました`)),`image/png`)});return r.width=i.width,r.height=i.height,a}drawScene({viewMode:e,settings:t,lights:n,quality:r,split:i},a,o,s,c){let{gl:l,aspect:u}=this,d=this.scene.uniforms,f=0;for(let e of n){if(!e.enabled||e.intensity<=0||f===16)continue;let n=f*4;if(e.type===`directional`){let t=(e.x-.5)*u,r=e.y-.5,i=Math.hypot(t,r,e.z)||1;this.lightPos.set([t/i,r/i,e.z/i,1],n)}else{let r=[e.x*u,e.y,e.z];if(this.lightPos.set([...r,e.type===`spot`?2:0],n),e.type===`spot`){let i=this.depthAt(e.targetX,e.targetY)*t.depthScale,a=[e.targetX*u-r[0],e.targetY-r[1],i-r[2]],o=Math.hypot(...a)||1,s=e.angle*Math.PI/180,c=s*(1-Math.max(e.softness,.03));this.lightBeam.set([a[0]/o,a[1]/o,a[2]/o,Math.cos(s)],n),this.lightInner[f]=Math.cos(c)}}let[r,i,a]=de(e.color);this.lightColor.set([r*e.intensity,i*e.intensity,a*e.intensity,e.radius],n),f++}let p=Math.max(1,this.imageHeight/1400);l.viewport(0,0,o,s),l.useProgram(this.scene.handle),l.uniform1i(d.uHasGeo,+!!this.geometry),l.uniform1i(d.uEncode,+!!c),l.uniform4f(d.uView,a.x,a.y,a.width,a.height),l.uniform1f(d.uSplit,i??-1),l.uniform1f(d.uAspect,u),l.uniform1f(d.uDepthScale,Math.max(t.depthScale,1e-4)),l.uniform1f(d.uNormalStrength,t.normalStrength),l.uniform1f(d.uDetail,t.detail),l.uniform1f(d.uDetailLod,Math.log2(p)),l.uniform2f(d.uDetailStep,p/this.imageWidth,p/this.imageHeight),l.uniform1f(d.uAmbient,t.ambient),l.uniform1f(d.uSpecular,t.specular),l.uniform1f(d.uDeshade,this.hasShading?t.deshade:0),l.uniform1f(d.uShadowStrength,t.shadowStrength),l.uniform1f(d.uShadowSoftness,.03+t.shadowSoftness*.6),l.uniform1f(d.uShadowBias,.002+t.depthScale*.012),l.uniform1i(d.uShadowSteps,Math.min(r.shadowSteps,_)),l.uniform1f(d.uFarCutoff,t.farCutoff),l.uniform1f(d.uFog,t.fog),l.uniform3fv(d.uFogColor,de(t.fogColor)),l.uniform1f(d.uGrade,t.grade),l.uniform3fv(d.uGradeColor,de(t.gradeColor)),l.uniform1f(d.uRays,t.rays),l.uniform1i(d.uRaySteps,Math.min(r.raySteps,v)),l.uniform1i(d.uRayShadowSteps,Math.min(r.rayShadowSteps,_)),l.uniform1i(d.uViewMode,le[e]),l.uniform1i(d.uLightCount,f),l.uniform4fv(d.uLightPos,this.lightPos),l.uniform4fv(d.uLightColor,this.lightColor),l.uniform4fv(d.uLightBeam,this.lightBeam),l.uniform1fv(d.uLightInner,this.lightInner),l.drawArrays(l.TRIANGLES,0,3)}createTexture(e){let{gl:t}=this,n=t.createTexture();return t.activeTexture(t.TEXTURE0+e),t.bindTexture(t.TEXTURE_2D,n),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),n}link(e,t){let{gl:n}=this,r=n.createProgram();if(n.attachShader(r,this.compile(n.VERTEX_SHADER,re)),n.attachShader(r,this.compile(n.FRAGMENT_SHADER,e)),n.bindAttribLocation(r,0,`aPosition`),n.linkProgram(r),!n.getProgramParameter(r,n.LINK_STATUS))throw Error(`シェーダーのリンクに失敗しました: ${n.getProgramInfoLog(r)}`);return{handle:r,uniforms:Object.fromEntries(t.map(e=>[e,n.getUniformLocation(r,e)]))}}compile(e,t){let{gl:n}=this,r=n.createShader(e);if(n.shaderSource(r,t),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS))throw Error(`シェーダーのコンパイルに失敗しました: ${n.getShaderInfoLog(r)}`);return r}};function de(e){let t=parseInt(e.slice(1),16),n=e=>{let n=(t>>e&255)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4};return[n(16),n(8),n(0)]}var fe=.03,pe=1.3,me=1.8,he=112,ge=288,_e=.14,ve=6;function ye(e){let t=be(e,he),n=t.luminance.slice();xe(t,n,Math.max(2,Math.round(Math.max(t.width,t.height)*_e)),ve,!0);let r=new Float32Array(n.length);for(let e=0;e<r.length;e++)r[e]=t.luminance[e]-n[e];let i=be(e,ge),a=i.width*i.height,o=Se(r,t.width,t.height,i.width,i.height);for(let e=0;e<a;e++)o[e]=i.luminance[e]-o[e];xe(i,o,5,2,!0);let s=new Float32Array(a);for(let e=0;e<a;e++)s[e]=i.luminance[e]-o[e];xe(i,s,4,1,!1);let c=0;for(let e=0;e<a;e++)c+=s[e];c/=a;for(let e=0;e<a;e++)s[e]=Math.exp(Math.min(me,Math.max(-1.8,s[e]-c)));return{data:s,width:i.width,height:i.height}}function be(e,t){let n=Math.min(1,t/Math.max(e.width,e.height)),r=Math.max(1,Math.round(e.width*n)),i=Math.max(1,Math.round(e.height*n)),a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`,{willReadFrequently:!0});o.imageSmoothingQuality=`high`,o.drawImage(e,0,0,r,i);let s=o.getImageData(0,0,r,i).data,c=r*i,l=new Float32Array(c),u=new Float32Array(c),d=new Float32Array(c);for(let e=0;e<c;e++){let t=Ce(s[e*4]),n=Ce(s[e*4+1]),r=Ce(s[e*4+2]);l[e]=Math.log(.2126*t+.7152*n+.0722*r+.002);let i=t+n+r+.03;u[e]=(t+.01)/i,d[e]=(n+.01)/i}return{width:r,height:i,luminance:l,chromaR:u,chromaG:d}}function xe(e,t,n,r,i){let{width:a,height:o,luminance:s,chromaR:c,chromaG:l}=e,u=1/(2*fe*fe),d=i?1/(2*pe*pe):0,f=new Float32Array(n+1);for(let e=0;e<=n;e++)f[e]=Math.exp(-(e*e)/(2*(n/2)**2));let p=t,m=new Float32Array(t.length);for(let e=0;e<r*2;e++){let t=e%2==0,r=t?1:a,i=(t?a:o)-1;for(let e=0;e<o;e++)for(let o=0;o<a;o++){let h=e*a+o,g=t?o:e,_=Math.min(n,g),v=Math.min(n,i-g),y=p[h],b=1;for(let e=-_;e<=v;e++){if(e===0)continue;let t=h+e*r,n=c[t]-c[h],i=l[t]-l[h],a=s[t]-s[h],o=f[e<0?-e:e]*Math.exp(-(n*n+i*i)*u-a*a*d);y+=p[t]*o,b+=o}m[h]=y/b}[p,m]=[m,p]}}function Se(e,t,n,r,i){let a=new Float32Array(r*i);for(let o=0;o<i;o++){let s=Math.min(n-1,Math.max(0,(o+.5)/i*n-.5)),c=Math.floor(s),l=Math.min(n-1,c+1),u=s-c;for(let n=0;n<r;n++){let i=Math.min(t-1,Math.max(0,(n+.5)/r*t-.5)),s=Math.floor(i),d=Math.min(t-1,s+1),f=i-s,p=e[c*t+s]*(1-f)+e[c*t+d]*f,m=e[l*t+s]*(1-f)+e[l*t+d]*f;a[o*r+n]=p*(1-u)+m*u}}return a}function Ce(e){let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4}var we={ambient:[0,1.5],shadowStrength:[0,1],shadowSoftness:[0,1],specular:[0,1],farCutoff:[0,.9],deshade:[0,1],fog:[0,1],grade:[0,1],rays:[0,1],blur:[0,1],focus:[0,1],focusRange:[0,.5],depthScale:[.02,1],normalStrength:[0,5],smoothing:[0,8],detail:[0,1]},C={intensity:[0,6],radius:[.1,3],z:[.02,2],angle:[5,75],softness:[0,1]},Te={ambient:.55,shadowStrength:.7,shadowSoftness:.4,specular:.2,farCutoff:0,deshade:0,fog:0,fogColor:`#c9d6e4`,grade:0,gradeColor:`#1f3f66`,rays:0,blur:0,focus:.85,focusRange:.1,depthScale:.3,normalStrength:1.5,smoothing:1.5,detail:.15,invertDepth:!1,depthResolution:518,normalSource:`depth`},Ee=[`fogColor`,`gradeColor`],De=[`#ffd7a3`,`#ffffff`,`#9fc4ff`,`#ff8a5c`,`#ff5fa2`,`#8f7bff`,`#5fe0c0`],Oe={point:`点光源`,spot:`スポット`,directional:`平行光`};function ke(e,t,n){let r=n.length,i=r%3,a=Math.floor(r/3)%3,o=1+Math.max(0,...n.filter(t=>t.type===e).map(e=>Number(/(\d+)\s*$/.exec(e.name)?.[1]??0))),s={id:t,name:`${Oe[e]} ${o}`,type:e,x:.3+.2*i,y:.3+.2*a,z:.5,color:De[r%De.length],intensity:1.8,radius:1.2,targetX:.5,targetY:.55,angle:22,softness:.5,enabled:!0};return e===`spot`?Object.assign(s,{x:.2+.3*i,y:.12,z:.9,intensity:3,radius:3}):e===`directional`&&Object.assign(s,{x:.12+.38*i,y:.1,z:.6,intensity:.9}),s}function w(e,t,n){return Math.min(n,Math.max(t,e))}function Ae(e){return typeof e==`object`&&!!e}function je(e){return typeof e==`string`&&/^#[0-9a-f]{6}$/i.test(e)}function T(e,[t,n],r){return typeof e==`number`&&Number.isFinite(e)?w(e,t,n):r}function Me(e,t){if(!Ae(e)||!Array.isArray(e.lights))return null;let n=[];for(let t of e.lights.slice(0,16)){if(!Ae(t))continue;let{type:e}=t;if(e!==`point`&&e!==`spot`&&e!==`directional`)continue;let r=ke(e,n.length+1,n),i=[-3,4];n.push({...r,name:typeof t.name==`string`&&t.name.trim()?t.name.trim().slice(0,40):r.name,x:T(t.x,i,r.x),y:T(t.y,i,r.y),z:T(t.z,C.z,r.z),color:je(t.color)?t.color:r.color,intensity:T(t.intensity,C.intensity,r.intensity),radius:T(t.radius,C.radius,r.radius),targetX:T(t.targetX,[0,1],r.targetX),targetY:T(t.targetY,[0,1],r.targetY),angle:T(t.angle,C.angle,r.angle),softness:T(t.softness,C.softness,r.softness),enabled:t.enabled!==!1})}let r=Ae(e.settings)?e.settings:{},i={...t};for(let e of Object.keys(we))i[e]=T(r[e],we[e],Te[e]);for(let e of Ee){let t=r[e];i[e]=je(t)?t:Te[e]}return{lights:n,settings:i}}var Ne=`depth-relight:session`,Pe=`depth-relight:presets`;function Fe(e){try{let t=localStorage.getItem(e);return t===null?null:JSON.parse(t)}catch{return null}}function Ie(e,t){try{return localStorage.setItem(e,t),!0}catch{return!1}}function Le(){return Fe(Ne)}function Re(e){return Ie(Ne,e)}function ze(){let e=Fe(Pe);return Array.isArray(e)?e.filter(e=>typeof e?.name==`string`&&e.name.trim()!==``&&`state`in e).map(({name:e,state:t})=>({name:e.trim().slice(0,40),state:t})):[]}function Be(e){return Ie(Pe,JSON.stringify(e))}var Ve=518,He=8192,Ue=56,We=.5,Ge=8,Ke=`<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="2"/></svg>`,qe=`<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"/><path d="M3 13 13 3"/></svg>`,Je=`<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5 5 13h6l.5-8.5"/></svg>`,E=e=>document.querySelector(e),D=E(`#stage`),Ye=E(`#dropzone`),O=E(`#canvas-wrap`),k=E(`#view`),Xe=E(`#handles`),Ze=E(`#guide-reach`),Qe=E(`#guide-direction`),A=E(`#compare`),$e=E(`#compare-grip`),et=E(`#toggle-compare`),tt=E(`#zoom`),nt=E(`#zoom-label`),rt=E(`#hint`),j=E(`#status`),it=E(`#status-spinner`),at=E(`#status-text`),ot=E(`#status-bar`),st=E(`#status-bar-fill`),ct=E(`#status-retry`),lt=E(`#light-list`),ut=E(`#light-empty`),dt=E(`#light-editor`),M=E(`#light-color`),ft=E(`#invert-depth`),pt=E(`#normal-source`),mt=E(`#undo`),ht=E(`#redo`),gt=E(`#export-image`),_t=E(`#load-depth`),vt=E(`#save-depth`),yt=E(`#preset-form`),bt=E(`#preset-name`),xt=E(`#preset-list`),St=E(`#preset-empty`),N=E(`#file-image`),Ct=E(`#file-depth`),P={...Te},F=null,wt=null,Tt=null,Et=null,Dt=null,Ot=!1,I=[],L=null,kt=`result`,At=1,R=0,z={zoom:1,panX:0,panY:0},jt={x:0,y:0,width:1,height:1},B={on:!1,position:.5},V=new g,H=ze(),Mt=0,Nt=0,Pt=!1,U;try{U=new ue(k)}catch(e){throw q(dn(e)),e}var Ft=new e;Ft.onStage=e=>{let t=e.task===`depth`?`深度`:`法線`;if(e.stage===`download`){let n=e=>(e/1048576).toFixed(0),r=e.total>0?e.loaded/e.total:0;cn(`${t}推定モデルを取得中… ${n(e.loaded)} / ${n(e.total)} MB`,r)}else e.stage===`model`?cn(`${t}推定モデルを読み込み中…`):cn(`${t}を推定中…（${e.device===`webgpu`?`WebGPU`:`WASM`}）`)};function It(){return JSON.stringify({lights:I,settings:P})}function W(){clearTimeout(Nt);let e=It();V.commit(e)&&Re(e),Ht()}function Lt(){clearTimeout(Nt),Nt=window.setTimeout(W,500)}function Rt(e){let t=JSON.parse(e);I=t.lights,Object.assign(P,t.settings,{depthResolution:P.depthResolution,normalSource:P.normalSource}),At=Math.max(At,...I.map(e=>e.id+1)),I.some(e=>e.id===L)||(L=null),Re(e),zn(),$(),G(!0)}function zt(){W();let e=V.undo();e&&Rt(e),Ht()}function Bt(){W();let e=V.redo();e&&Rt(e),Ht()}function Vt(e){I=e.lights.map(e=>({...e,id:At++})),Object.assign(P,e.settings),L=null,zn(),$(),G(!0)}function Ht(){mt.disabled=!V.canUndo,ht.disabled=!V.canRedo}mt.addEventListener(`click`,zt),ht.addEventListener(`click`,Bt);var Ut=0,Wt=0,Gt=!1;function Kt(){return{viewMode:kt,settings:P,lights:I,quality:ee,view:jt,split:B.on?(B.position*D.clientWidth-O.offsetLeft)/O.offsetWidth:void 0}}function qt(){F&&(Gt&&(Gt=!1,U.setGeometry(wt?c(wt,P.smoothing,P.invertDepth,Jt()):null),J()),P.deshade>0&&Dt!==F.bitmap&&(U.setShading(ye(F.bitmap)),Dt=F.bitmap),U.render(Kt()))}function Jt(){if(Tt&&P.normalSource===`model`)return{normals:Tt,aspect:U.aspect,unitStrength:Te.normalStrength}}function G(e=!1){Gt||=e,Ut||=requestAnimationFrame(()=>{Ut=0,qt()})}function Yt(){return Math.min(Ue,Math.round(D.clientWidth*.06))}function Xt(){if(!F)return 1;let e=Yt();return Math.max(1e-4,Math.min((D.clientWidth-e*2)/F.bitmap.width,(D.clientHeight-e*2)/F.bitmap.height))}function Zt(e){return Math.max(4,Ge/e)}function Qt(){if(!F)return;let{width:e,height:t}=F.bitmap,n=D.clientWidth,r=D.clientHeight,i=Yt(),a=Xt();z.zoom=w(z.zoom,We,Zt(a));let o=a*z.zoom,s=Math.max(1,Math.round(e*o)),c=Math.max(1,Math.round(t*o)),l=Math.max(0,(s-n)/2+i),u=Math.max(0,(c-r)/2+i);z.panX=w(z.panX,-l,l),z.panY=w(z.panY,-u,u);let d=Math.round((n-s)/2+z.panX),f=Math.round((r-c)/2+z.panY);O.style.left=`${d}px`,O.style.top=`${f}px`,O.style.width=`${s}px`,O.style.height=`${c}px`;let p=Math.max(0,-d),m=Math.max(0,-f),h=Math.max(1,Math.min(s,n-d)-p),g=Math.max(1,Math.min(c,r-f)-m);k.style.left=`${p}px`,k.style.top=`${m}px`,k.style.width=`${h}px`,k.style.height=`${g}px`,k.style.touchAction=l>0||u>0?`none`:`pan-y`,jt={x:p/s,y:m/c,width:h/s,height:g/c};let _=Math.min(window.devicePixelRatio||1,2),v=Math.max(1,Math.round(h*_)),y=Math.max(1,Math.round(g*_));(k.width!==v||k.height!==y)&&(k.width=v,k.height=y),A.style.left=`${Math.round(B.position*n)}px`,A.style.top=`${Math.max(0,f)}px`,A.style.height=`${Math.max(0,Math.min(r,f+c)-Math.max(0,f))}px`,nt.textContent=`${Math.round(s/e*100)}%`,rt.hidden=f+c>r-28,J(),qt()}function $t(){Wt||=requestAnimationFrame(()=>{Wt=0,Qt()})}new ResizeObserver(Qt).observe(D);function K(e,t,n){if(!F)return;let r=D.getBoundingClientRect(),i=t===void 0?0:t-r.left-r.width/2,a=n===void 0?0:n-r.top-r.height/2,o=w(z.zoom*e,We,Zt(Xt())),s=o/z.zoom;z.panX=i-(i-z.panX)*s,z.panY=a-(a-z.panY)*s,z.zoom=o,$t()}function en(){Object.assign(z,{zoom:1,panX:0,panY:0}),$t()}function tn(){K(1/Xt()/z.zoom)}function nn(e){return e===k||e===D||e===O}D.addEventListener(`wheel`,e=>{if(!F)return;e.preventDefault();let t=e.deltaMode===WheelEvent.DOM_DELTA_LINE?e.deltaY*16:e.deltaY;K(Math.exp(-t*(e.ctrlKey?.01:.0015)),e.clientX,e.clientY)},{passive:!1}),D.addEventListener(`pointerdown`,e=>{if(!F||e.button!==0||!nn(e.target))return;let t={x:e.clientX,y:e.clientY,panX:z.panX,panY:z.panY},n=!1,r=e=>{let r=e.clientX-t.x,i=e.clientY-t.y;!n&&Math.hypot(r,i)<4||(n=!0,D.classList.add(`panning`),z.panX=t.panX+r,z.panY=t.panY+i,$t())},i=()=>{window.removeEventListener(`pointermove`,r),window.removeEventListener(`pointerup`,i),window.removeEventListener(`pointercancel`,i),D.classList.remove(`panning`),n||(Ot?an(e.clientX,e.clientY):wn(null))};window.addEventListener(`pointermove`,r),window.addEventListener(`pointerup`,i),window.addEventListener(`pointercancel`,i)}),D.addEventListener(`dblclick`,e=>{if(!F||!nn(e.target))return;let t=O.getBoundingClientRect();Sn(`point`,(e.clientX-t.left)/t.width,(e.clientY-t.top)/t.height)&&W()});function rn(e){Ot=e,D.classList.toggle(`picking`,e),Q.setAttribute(`aria-pressed`,String(e))}function an(e,t){let n=O.getBoundingClientRect(),r=(e-n.left)/n.width,i=(t-n.top)/n.height;r<0||r>1||i<0||i>1||(P.focus=U.depthAt(r,i),rn(!1),zn(),G(),W())}E(`#zoom-in`).addEventListener(`click`,()=>K(1.25)),E(`#zoom-out`).addEventListener(`click`,()=>K(.8)),E(`#zoom-fit`).addEventListener(`click`,en),E(`#zoom-actual`).addEventListener(`click`,tn);function on(e){B.on=e,et.setAttribute(`aria-pressed`,String(e)),A.hidden=!e||!F,$t()}function sn(e){B.position=w(e,.02,.98),$t()}et.addEventListener(`click`,()=>on(!B.on)),A.addEventListener(`pointerdown`,e=>{if(e.button!==0)return;e.preventDefault(),$e.focus();let t=e=>{let t=D.getBoundingClientRect();sn((e.clientX-t.left)/t.width)},n=()=>{window.removeEventListener(`pointermove`,t),window.removeEventListener(`pointerup`,n),window.removeEventListener(`pointercancel`,n)};window.addEventListener(`pointermove`,t),window.addEventListener(`pointerup`,n),window.addEventListener(`pointercancel`,n),t(e)}),$e.addEventListener(`keydown`,e=>{let t=e.key===`ArrowLeft`?-1:+(e.key===`ArrowRight`);t&&(e.preventDefault(),sn(B.position+t*(e.shiftKey?.1:.02)))});function cn(e,t){clearTimeout(Mt),Pt=!0,j.hidden=!1,j.classList.remove(`error`),it.hidden=!1,ct.hidden=!0,at.textContent=e,ot.hidden=t===void 0,t!==void 0&&(st.style.width=`${Math.round(t*100)}%`)}function q(e,t){clearTimeout(Mt),Pt=!1,j.hidden=!1,j.classList.add(`error`),it.hidden=!0,ot.hidden=!0,at.textContent=e,ct.hidden=!t,ct.onclick=t??null}function ln(e){Pt||(clearTimeout(Mt),j.hidden=!1,j.classList.remove(`error`),it.hidden=!0,ot.hidden=!0,ct.hidden=!0,at.textContent=e,Mt=window.setTimeout(un,2600))}function un(){clearTimeout(Mt),Pt=!1,j.hidden=!0}function dn(e){return e instanceof Error?e.message:String(e)}async function fn(e,t){let n=++R,r;try{r=await createImageBitmap(e,{premultiplyAlpha:`none`});let t=Math.min(U.maxTextureSize,He),n=Math.max(r.width,r.height);if(n>t){let e=await createImageBitmap(r,{resizeWidth:Math.round(r.width*t/n),resizeHeight:Math.round(r.height*t/n),resizeQuality:`high`,premultiplyAlpha:`none`});r.close(),r=e}}catch{q(`この画像は読み込めませんでした。JPEG・PNG・WebP などの形式でお試しください。`);return}n===R?(F?.bitmap.close(),F={bitmap:r,name:t.replace(/\.[^.]+$/,``)||`image`},wt=null,Tt=null,Dt=null,U.setImage(r),U.setGeometry(null),U.setShading(null),Ye.hidden=!0,O.hidden=!1,rt.hidden=!1,Object.assign(z,{zoom:1,panX:0,panY:0}),$(),Qt(),await pn()):r.close()}async function pn(){if(!F)return;let e=++R;cn(`深度推定を準備中…`);try{let t=await Ft.estimateDepth(F.bitmap,P.depthResolution);if(e!==R)return;hn(t),un(),P.normalSource===`model`&&mn()}catch(t){if(e!==R)return;console.error(t),q(`深度を推定できませんでした: ${dn(t)}`,pn)}}async function mn(){if(!F||Tt||Et===F.bitmap){G(!0);return}let e=F;Et=e.bitmap,cn(`法線推定を準備中…`);try{let t=await Ft.estimateNormals(e.bitmap,Ve);if(F!==e)return;Tt=t,un(),G(!0)}catch(t){if(F!==e)return;console.error(t),P.normalSource=`depth`,pt.value=`depth`,q(`法線を推定できませんでした: ${dn(t)}`)}finally{Et===e.bitmap&&(Et=null)}}function hn(e){if(wt=e,I.length===0&&Sn(`point`,.28,.24)){let e=It();V.amend(e),Re(e)}G(!0),$()}async function gn(e){let t=++R;try{let r=await createImageBitmap(e);if(t!==R)return;hn(n(r)),r.close(),un()}catch{q(`この深度マップは読み込めませんでした。`)}}function _n(e){return[...e??[]].find(e=>e.type.startsWith(`image/`))}E(`#open-image`).addEventListener(`click`,()=>N.click()),Ye.addEventListener(`click`,()=>N.click()),N.addEventListener(`change`,()=>{let e=N.files?.[0];N.value=``,e&&fn(e,e.name)}),_t.addEventListener(`click`,()=>Ct.click()),Ct.addEventListener(`change`,()=>{let e=Ct.files?.[0];Ct.value=``,e&&gn(e)}),window.addEventListener(`dragover`,e=>{e.preventDefault(),D.classList.add(`dragover`)}),window.addEventListener(`dragleave`,e=>{e.relatedTarget||D.classList.remove(`dragover`)}),window.addEventListener(`drop`,e=>{e.preventDefault(),D.classList.remove(`dragover`);let t=_n(e.dataTransfer?.files);t&&fn(t,t.name)}),window.addEventListener(`paste`,e=>{let t=_n(e.clipboardData?.files);t&&fn(t,t.name||`pasted`)});async function vn(e,t){if(F)try{let{width:n,height:r}=F.bitmap,i={viewMode:e,settings:e===`depth`?{...P,farCutoff:0}:P,lights:I,quality:te},a=U.capture(i,n,r);qt();let o=URL.createObjectURL(await a),s=document.createElement(`a`);s.href=o,s.download=`${F.name}-${t}.png`,s.click(),setTimeout(()=>URL.revokeObjectURL(o),1e4)}catch(e){q(`書き出しに失敗しました: ${dn(e)}`)}}gt.addEventListener(`click`,()=>void vn(`result`,`relit`)),vt.addEventListener(`click`,()=>void vn(`depth`,`depth`));var yn=new Map,bn=new Map;function xn(){return I.find(e=>e.id===L)}function Sn(e,t,n){if(I.length>=16){ln(`光源は最大 16 個までです`);return}let r=ke(e,At++,I);return t!==void 0&&n!==void 0&&(r.x=t,r.y=n),I.push(r),L=r.id,$(),r}function Cn(e){I=I.filter(t=>t.id!==e),L===e&&(L=null),$(),W()}function wn(e){L!==e&&(L=e,Tn(),J(),Rn())}function Tn(){ut.hidden=I.length>0,lt.replaceChildren(...I.map(e=>{let t=document.createElement(`li`);t.className=`light-item`,t.classList.toggle(`selected`,e.id===L),t.classList.toggle(`off`,!e.enabled);let n=document.createElement(`button`);n.type=`button`,n.className=`light-select`,n.setAttribute(`aria-pressed`,String(e.id===L));let r=document.createElement(`span`);r.className=`light-dot ${e.type}`,r.style.setProperty(`--tint`,e.color);let i=document.createElement(`span`);i.textContent=e.name,n.append(r,i),n.addEventListener(`click`,()=>wn(e.id));let a=document.createElement(`button`);a.type=`button`,a.className=`icon-btn`,a.title=e.enabled?`消灯する`:`点灯する`,a.setAttribute(`aria-label`,`${e.name}を${a.title}`),a.innerHTML=e.enabled?Ke:qe,a.addEventListener(`click`,()=>{e.enabled=!e.enabled,Tn(),J(),G(),W()});let o=document.createElement(`button`);return o.type=`button`,o.className=`icon-btn danger`,o.title=`削除`,o.setAttribute(`aria-label`,`${e.name}を削除`),o.innerHTML=Je,o.addEventListener(`click`,()=>Cn(e.id)),t.append(n,a,o),t}))}function En(){let e=D.getBoundingClientRect(),t=O.getBoundingClientRect();return{minX:(e.left+16-t.left)/t.width,maxX:(e.right-16-t.left)/t.width,minY:(e.top+16-t.top)/t.height,maxY:(e.bottom-16-t.top)/t.height}}function Dn(e,t,n){let r=En();e.x=w(t,r.minX,r.maxX),e.y=w(n,r.minY,r.maxY),J(),G()}function On(e,t,n){e.targetX=w(t,0,1),e.targetY=w(n,0,1),J(),G()}function kn(e,t,n){e.addEventListener(`pointerdown`,r=>{if(r.button!==0)return;e.setPointerCapture(r.pointerId);let i=O.getBoundingClientRect(),[a,o]=t(),s=r.clientX-(i.left+a*i.width),c=r.clientY-(i.top+o*i.height),l=e=>{let t=O.getBoundingClientRect();n((e.clientX-s-t.left)/t.width,(e.clientY-c-t.top)/t.height)},u=()=>{e.removeEventListener(`pointermove`,l),e.removeEventListener(`pointerup`,u),e.removeEventListener(`pointercancel`,u),W()};e.addEventListener(`pointermove`,l),e.addEventListener(`pointerup`,u),e.addEventListener(`pointercancel`,u)}),e.addEventListener(`keydown`,e=>{let r=e.shiftKey?.05:.01,i={ArrowLeft:[-r,0],ArrowRight:[r,0],ArrowUp:[0,-r],ArrowDown:[0,r]}[e.key];if(!i)return;e.preventDefault();let[a,o]=t();n(a+i[0],o+i[1]),Lt()})}function An(){yn.clear(),bn.clear();let e=[];for(let t of I){if(t.type===`spot`){let n=document.createElement(`button`);n.type=`button`,n.className=`handle-target`,n.setAttribute(`aria-label`,`${t.name}の照射先（矢印キーで移動）`),kn(n,()=>[t.targetX,t.targetY],(e,n)=>On(t,e,n)),bn.set(t.id,n),e.push(n)}let n=document.createElement(`button`);n.type=`button`,n.className=`handle ${t.type}`,n.setAttribute(`aria-label`,`${t.name}（矢印キーで移動）`),n.addEventListener(`pointerdown`,()=>wn(t.id)),n.addEventListener(`focus`,()=>wn(t.id)),kn(n,()=>[t.x,t.y],(e,n)=>Dn(t,e,n)),n.addEventListener(`wheel`,e=>{e.preventDefault(),e.stopPropagation(),wn(t.id),t.z=w(t.z*Math.exp(-e.deltaY*.002),...C.z),J(),Rn(),G(),Lt()},{passive:!1}),yn.set(t.id,n),e.push(n)}Xe.replaceChildren(...e),J()}function J(){for(let e of I){let t=yn.get(e.id);if(!t)continue;t.style.left=`${e.x*100}%`,t.style.top=`${e.y*100}%`,t.style.setProperty(`--tint`,e.color),t.style.setProperty(`--size`,`${18+e.z*7}px`),t.classList.toggle(`selected`,e.id===L),t.classList.toggle(`off`,!e.enabled);let n=bn.get(e.id);n&&(n.hidden=e.id!==L,n.style.left=`${e.targetX*100}%`,n.style.top=`${e.targetY*100}%`)}let e=xn(),t=O.clientWidth,n=O.clientHeight,r=null,i=null;if(e?.type===`point`){let t=Math.max(0,e.z-P.depthScale*.5);r={x:e.x,y:e.y,radius:Math.sqrt(Math.max(0,e.radius**2-t**2))}}else if(e?.type===`spot`){let t=U.depthAt(e.targetX,e.targetY)*P.depthScale,n=Math.hypot((e.targetX-e.x)*U.aspect,e.targetY-e.y,t-e.z);r={x:e.targetX,y:e.targetY,radius:n*Math.tan(e.angle*Math.PI/180)},i={x:e.targetX,y:e.targetY}}else e?.type===`directional`&&(i={x:.5,y:.5});Ze.style.display=r?``:`none`,Qe.style.display=e&&i?``:`none`,r&&(Ze.setAttribute(`cx`,String(r.x*t)),Ze.setAttribute(`cy`,String(r.y*n)),Ze.setAttribute(`r`,String(r.radius*n))),e&&i&&(Qe.setAttribute(`x1`,String(e.x*t)),Qe.setAttribute(`y1`,String(e.y*n)),Qe.setAttribute(`x2`,String(i.x*t)),Qe.setAttribute(`y2`,String(i.y*n)))}for(let e of[`point`,`spot`,`directional`])E(`#add-${e}`).addEventListener(`click`,()=>{Sn(e)&&W()});function jn(e,t){let[n,r]=t.range,i=document.createElement(`label`);i.className=`slider`;let a=document.createElement(`span`);a.className=`slider-head`;let o=document.createElement(`span`);o.className=`slider-label`,o.textContent=t.label;let s=document.createElement(`output`);a.append(o,s);let c=document.createElement(`input`);c.type=`range`,c.min=String(n),c.max=String(r),c.step=String(t.step??.01),i.append(a,c),e.append(i);let l=()=>{let e=t.get();e!==void 0&&(c.value=String(e),s.textContent=t.format?t.format(e):e.toFixed(2),c.style.setProperty(`--fill`,`${(e-n)/(r-n)*100}%`))};return c.addEventListener(`input`,()=>{t.set(parseFloat(c.value)),l()}),c.addEventListener(`change`,W),l(),{row:i,sync:l}}var Mn=[];function Y(e,t,n,r=!1){let i=jn(e,{label:n,range:we[t],get:()=>P[t],set:e=>{P[t]=e,J(),G(r)}});Mn.push(i.sync)}var X=E(`#lighting-sliders`);Y(X,`ambient`,`元の明るさ（環境光）`),Y(X,`shadowStrength`,`影の濃さ`),Y(X,`shadowSoftness`,`影のやわらかさ`),Y(X,`specular`,`光沢`),Y(X,`farCutoff`,`遠景を除外（深度ビューで青く表示）`),Y(X,`deshade`,`元の陰影を弱める（簡易推定）`);var Nn=E(`#depth-sliders`);Y(Nn,`depthScale`,`奥行き`),Y(Nn,`normalStrength`,`凹凸の強さ`),Y(Nn,`smoothing`,`深度のスムージング`,!0),Y(Nn,`detail`,`質感ディテール`);function Pn(e,t,n){let r=document.createElement(`label`);r.className=`field inline`;let i=document.createElement(`span`);i.className=`field-label`,i.textContent=n;let a=document.createElement(`input`);a.type=`color`,r.append(i,a),e.append(r),a.addEventListener(`input`,()=>{P[t]=a.value,G()}),a.addEventListener(`change`,W);let o=()=>{a.value=P[t]};o(),Mn.push(o)}var Z=E(`#effect-sliders`);Y(Z,`fog`,`霧の濃さ`),Pn(Z,`fogColor`,`霧の色`),Y(Z,`grade`,`遠景の色かぶり`),Pn(Z,`gradeColor`,`遠景にかぶせる色`),Y(Z,`rays`,`光のにじみと筋`),Y(Z,`blur`,`背景ぼかし`),Y(Z,`focus`,`ピント位置（奥 ↔ 手前）`);var Q=document.createElement(`button`);Q.type=`button`,Q.className=`btn small toggle pick-focus`,Q.textContent=`画像をクリックしてピントを合わせる`,Q.setAttribute(`aria-pressed`,`false`),Q.addEventListener(`click`,()=>rn(!Ot)),Z.append(Q),Y(Z,`focusRange`,`ピントの合う幅`);function Fn(e,t,n,r){return jn(E(`#light-sliders`),{label:t,range:C[e],step:n,format:r,get:()=>xn()?.[e],set:t=>{let n=xn();n&&(n[e]=t,J(),G())}})}var In={intensity:Fn(`intensity`,`強さ`),radius:Fn(`radius`,`届く範囲`),z:Fn(`z`,`高さ（奥 ↔ 手前）`),angle:Fn(`angle`,`照射角`,1,e=>`${e.toFixed(0)}°`),softness:Fn(`softness`,`ふちのぼかし`)};function Ln(e){let t=xn();t&&(t.color=e,M.value=e,Tn(),J(),G())}M.addEventListener(`input`,()=>Ln(M.value)),M.addEventListener(`change`,W),E(`#swatches`).append(...De.map(e=>{let t=document.createElement(`button`);return t.type=`button`,t.className=`swatch`,t.style.background=e,t.setAttribute(`aria-label`,`色 ${e}`),t.addEventListener(`click`,()=>{Ln(e),W()}),t}));function Rn(){let e=xn();if(dt.hidden=!e,e){M.value=e.color,In.radius.row.hidden=e.type===`directional`,In.angle.row.hidden=e.type!==`spot`,In.softness.row.hidden=e.type!==`spot`;for(let e of Object.values(In))e.sync()}}function zn(){for(let e of Mn)e();ft.checked=P.invertDepth,pt.value=P.normalSource}pt.addEventListener(`change`,()=>{P.normalSource=pt.value,P.normalSource===`model`?mn():G(!0)}),ft.addEventListener(`change`,()=>{P.invertDepth=ft.checked,G(!0),W()}),E(`#depth-resolution`).addEventListener(`change`,e=>{P.depthResolution=Number(e.target.value),pn()});var Bn=[...document.querySelectorAll(`#view-mode button`)];for(let e of Bn)e.addEventListener(`click`,()=>{kt=e.dataset.mode;for(let t of Bn)t.setAttribute(`aria-pressed`,String(t===e));G()});function Vn(){St.hidden=H.length>0,xt.replaceChildren(...H.map(e=>{let t=document.createElement(`li`);t.className=`light-item`;let n=document.createElement(`button`);n.type=`button`,n.className=`light-select`,n.title=`このプリセットを適用`,n.textContent=e.name,n.addEventListener(`click`,()=>{let t=Me(e.state,P);t?(Vt(t),W(),ln(`「${e.name}」を適用しました`)):ln(`このプリセットは読み込めませんでした`)});let r=document.createElement(`button`);return r.type=`button`,r.className=`icon-btn danger`,r.title=`削除`,r.setAttribute(`aria-label`,`プリセット「${e.name}」を削除`),r.innerHTML=Je,r.addEventListener(`click`,()=>{H=H.filter(t=>t!==e),Be(H),Vn()}),t.append(n,r),t}))}yt.addEventListener(`submit`,e=>{e.preventDefault();let t=bt.value.trim();if(!t)return;let n=JSON.parse(It()),r=H.find(e=>e.name===t);r?r.state=n:H.push({name:t,state:n}),Be(H)?(bt.value=``,ln(r?`「${t}」を上書きしました`:`「${t}」を保存しました`)):(ln(`ブラウザの保存領域に書き込めませんでした`),H=ze()),Vn()}),E(`#reset-all`).addEventListener(`click`,()=>{Vt({lights:[],settings:{...Te,invertDepth:P.invertDepth,depthResolution:P.depthResolution,normalSource:P.normalSource}}),W()}),window.addEventListener(`keydown`,e=>{let t=e.target;if(t instanceof HTMLTextAreaElement||t instanceof HTMLInputElement&&(t.type===`text`||t.type===`search`))return;let n=e.metaKey||e.ctrlKey,r=e.key.toLowerCase();if(n&&r===`z`)e.preventDefault(),e.shiftKey?Bt():zt();else if(n&&r===`y`)e.preventDefault(),Bt();else if(!(n||e.altKey)){if(e.key===`Escape`&&Ot)rn(!1);else if(e.key===`Delete`||e.key===`Backspace`){if(t instanceof HTMLInputElement||t instanceof HTMLSelectElement)return;L!==null&&(e.preventDefault(),Cn(L))}else e.key===`0`?en():e.key===`1`?tn():e.key===`+`||e.key===`=`?K(1.25):e.key===`-`&&K(.8)}});function $(){Tn(),An(),Rn(),gt.disabled=!F,_t.disabled=!F,vt.disabled=!wt,et.disabled=!F,A.hidden=!B.on||!F,tt.hidden=!F,G()}var Hn=Me(Le(),P);Hn?Vt(Hn):$(),V.commit(It()),Ht(),Vn();