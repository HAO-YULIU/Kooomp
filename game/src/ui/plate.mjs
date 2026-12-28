// 會動的場景圖：把算好的「月光」「燭火」「遠近」三張圖疊起來，加上燭火晃動、霧、前後移動的立體感。開場動畫和分院儀式共用。
// 圖在 game/img/scene/：<名字>-a.webp（月光）、-f.webp（燭火）、-d.webp（紅＝遠近、綠＝鏡面或水面）
const VS = 'attribute vec2 p; varying vec2 v; void main(){ v=p*.5+.5; v.y=1.-v.y; gl_Position=vec4(p,0.,1.); }';
const FS = `precision highp float; varying vec2 v;
uniform sampler2D A,F,D; uniform vec2 S; uniform vec3 cam; uniform float T,par,amb,fire,expo,fog,burn,vein,dust,beam,water,grain; uniform vec3 fogC,tint; uniform float tintK;
uniform vec4 G; uniform float glass,mist,fig,lag,shade,hand,stars,knock,eyes; uniform vec3 mistC; uniform vec3 K[4]; uniform vec3 KC[4];
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n2(p)*.55+n2(p*2.1+7.3)*.28+n2(p*4.3+3.1)*.17; }
float cap(vec2 p,vec2 a,vec2 b,float r){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r; }
float sm(float a,float b,float k){ float q=max(k-abs(a-b),0.); return min(a,b)-q*q/(4.*k); }
float body(vec2 p,float t){ // 穿長袍的學生
  float a=length((p-vec2(0.,.60))*vec2(1.12,.95))-.078; a=sm(a,cap(p,vec2(0.,.52),vec2(0.,.46),.034),.03);
  float r=max(abs(p.x)-mix(.10,.215,smoothstep(.47,.30,p.y))-.03*smoothstep(.3,0.,p.y),p.y-.475+abs(p.x)*.42); return sm(a,r,.045); }
float tall(vec2 p){ // 站在後面的高影子：頭歪著，一隻手搭在你的肩上
  p.x-=.085; vec2 q=p-vec2(0.,.835); q=mat2(.94,.34,-.34,.94)*q; float a=length(q*vec2(1.45,.86))-.082; a=sm(a,cap(p,vec2(0.,.75),vec2(-.01,.66),.02),.03);
  float r=max(abs(p.x)-mix(.045,.16,smoothstep(.70,.50,p.y)),p.y-.70+abs(p.x)*.55); a=sm(a,r,.04); return a; }
float fingers(vec2 p){ float d=9.; for(int i=0;i<5;i++){ float k=float(i); vec2 a=vec2(.155-k*.022,.47-k*.004); d=min(d,cap(p,a,a+vec2(-.014-.004*k,-.085-.02*sin(k*1.3+.6)),.0062)); } return min(d,cap(p,vec2(.075,.475),vec2(.17,.49),.016)); }
float palm(vec2 p){ float d=length(p*vec2(1.1,.92))-.045; for(int i=0;i<4;i++){ float k=float(i)-1.5; vec2 a=vec2(k*.024,.035-abs(k)*.006),b=vec2(k*.036,.108-abs(k-.3)*.013); d=sm(d,cap(p,a,b,.0105),.008); } return sm(d,cap(p,vec2(-.036,-.012),vec2(-.078,.035),.0115),.01); }
void main(){
  vec2 uv=cam.xy+(v-.5)*S/cam.z; float d=texture2D(D,uv).r; vec2 sway=vec2(sin(T*.21),cos(T*.17))*.5;
  for(int i=0;i<3;i++){ d=texture2D(D,uv+sway*par*(d-.35)).r; } vec2 q=uv+sway*par*(d-.35); vec3 dm=texture2D(D,q).rgb; float mk=dm.g;
  if(water>0.){ float w=mk*water; q.x+=w*(n2(vec2(q.x*26.,q.y*150.-T*1.1))-.5)*.010*smoothstep(.55,.95,q.y+.12); q.y+=w*(n2(vec2(q.x*9.+T*.3,q.y*70.-T*.8))-.5)*.006; }
  vec3 a=texture2D(A,q).rgb, f=texture2D(F,q).rgb; a*=a; f*=f;
  float fl=1.+grain*(.13*sin(T*9.1+q.x*17.)*sin(T*5.3+q.y*9.)+.10*(n2(vec2(T*5.+q.x*6.,q.y*5.))-.5)*2.);
  float lum=dot(f,vec3(.35,.5,.15)); vec3 fc=mix(f,lum*tint*2.2,tintK);
  vec3 c=a*amb+fc*fire*fl;
  for(int i=0;i<4;i++){ vec2 e=(q-K[i].xy)*vec2(1.7778,1.); float r=dot(e,e), g=K[i].z; c+=min(a*2.6+f*2.2,vec3(.55))*g*smoothstep(.0085,.0045,r)*mix(vec3(1.),KC[i],.45)+KC[i]*g*.17*exp(-r*130.); }
  if(glass>0.&&mk>.02){
    vec2 g=vec2(((q.x-G.x)/(G.z-G.x)-.5)*.62,1.-(q.y-G.y)/(G.w-G.y));
    float kn=knock*sin(length(g-vec2(-.12,.30))*70.-T*34.)*exp(-length(g-vec2(-.12,.30))*5.); g+=kn*.010;
    vec2 m=g*vec2(3.2,3.6); float f1=fb(m+vec2(T*.05,-T*.09)); float f2=fb(m*1.7+vec2(f1*2.4-T*.06,f1*1.7+T*.04)); float mm=smoothstep(.25,.85,f2*.7+f1*.45);
    vec3 deep=vec3(.010,.016,.022)+f*.25+a*.4; vec3 gl=mix(deep,mistC,mm*mist);
    if(stars>0.){ vec2 sp=g*vec2(26.,26.); vec2 id=floor(sp); float s=h1(id); vec2 o=vec2(h1(id+3.1),h1(id+7.7))*.7+.15; float st=smoothstep(.13,.0,length(fract(sp)-o))*step(.80,s)*(.55+.45*sin(T*2.+s*40.)); gl=mix(gl,vec3(.010,.016,.045)+vec3(.8,.88,1.)*st*1.5+vec3(.10,.11,.22)*smoothstep(.45,.8,fb(g*4.+2.))*.5,stars*.9); }
    if(shade>0.){ vec2 p=g+vec2(sin(T*.4)*.005,-(1.-shade)*.12); float s=smoothstep(.028,-.022,tall(p)); gl=mix(gl,vec3(.001,.001,.002),s*shade); float ey=smoothstep(.011,.002,length((p-vec2(.062,.842))*vec2(1.,1.5)))+smoothstep(.011,.002,length((p-vec2(.105,.857))*vec2(1.,1.5))); gl+=vec3(.55,.75,.5)*ey*shade*shade*eyes; }
    if(fig>0.){ vec2 p=g; p.x+=sin(T*.7-lag*2.)*.006+lag*.03; p.x/=1.+.012*sin(T*1.3); float b=body(p,T); float s=smoothstep(.026,-.020,b); float rim=exp(-abs(b)*60.); vec3 fc2=vec3(.004,.006,.010); gl=mix(gl,fc2,s*.94*fig); gl+=mistC*rim*.35*fig; 
      float e2=smoothstep(.010,.002,length((p-vec2(-.027,.607))*vec2(1.,1.7)))+smoothstep(.010,.002,length((p-vec2(.027,.607))*vec2(1.,1.7))); gl+=vec3(.7,.85,1.)*e2*eyes*.8*fig; }
    if(shade>0.) gl=mix(gl,vec3(.03,.035,.04),smoothstep(.006,-.002,fingers(g))*shade*fig);
    if(hand>0.){ vec2 p=g-vec2(-.13,.27); p=mat2(.98,.17,-.17,.98)*p; float s=smoothstep(.008,-.006,palm(p*.82)); float dr=smoothstep(.006,.0,abs(p.x+.012*sin(p.y*30.)))*smoothstep(-.32*hand,-.04,p.y)*step(p.y,-.02); gl=mix(gl,vec3(.42,.45,.47)*(.6+.5*n2(p*90.)),s*hand*.85); gl=mix(gl,vec3(.35,.38,.4),dr*hand*.35); }
    float eg=min(min(g.x+.31,.31-g.x),min(g.y,1.-g.y)); gl*=.35+.65*smoothstep(0.,.10,eg); gl+=vec3(.5,.6,.75)*.035*smoothstep(.02,.0,abs(g.x+g.y*.35-.30-.02*sin(T*.3)));
    c=mix(c,gl*1.3+a*.25,smoothstep(.1,.7,mk)*glass); }
  float far=1.-dm.r; if(beam>0.){ float x=(uv.x+uv.y*.42); float b=smoothstep(.55,.9,n2(vec2(x*15.,T*.05)))*smoothstep(.95,.1,uv.y)*smoothstep(.62,.05,uv.x); c+=vec3(.16,.22,.36)*b*beam*(.55+.6*fb(vec2(uv.x*5.-T*.03,uv.y*5.+T*.02))); }
  float fo=fb(vec2(uv.x*3.-T*.035,uv.y*5.+T*.012)); fo*=fb(vec2(uv.x*6.+T*.05,uv.y*7.+2.))*1.6; c=mix(c,fogC,clamp(fog*fo*far*smoothstep(.15,.95,uv.y+.15),0.,.85)*(1.-mk*glass));
  if(dust>0.){ for(int i=0;i<2;i++){ float z=float(i); vec2 p=uv*vec2(1.7778,1.)*(11.+z*8.)+vec2(T*(.05+z*.03),-T*(.09+z*.05)); vec2 id=floor(p); vec2 o=.5+.32*vec2(sin(T*.6+h1(id)*40.),cos(T*.5+h1(id+4.)*40.)); float s=smoothstep(.055,.0,length(fract(p)-o))*step(.72,h1(id+9.)); c+=mix(vec3(1.,.72,.4),tint,tintK)*s*dust*.45*(.5+.5*sin(T+h1(id)*20.)); } }
  c*=expo; c=c/(1.+c*.22); 
  if(vein>0.||burn>0.){ vec2 p=(v-.5)*vec2(S.x/S.y*1.7778,1.); float r=length(p); vec2 w=p*3.2+vec2(fb(p*3.),fb(p*3.+9.))*1.6; float rg=1.-abs(n2(w*1.9)*2.-1.); float rg2=1.-abs(n2(w*4.7+5.)*2.-1.); float ln=pow(rg,14.)+.6*pow(rg2,16.); float reach=smoothstep(1.15-vein*1.1,1.45-vein*1.1,r+.25*n2(p*4.));
    c=mix(c,vec3(.0),clamp(ln*reach*1.8,0.,1.)); c+=vec3(.42,.05,.75)*ln*reach*.16*(.7+.3*sin(T*2.4+r*9.));
    float e=burn*1.5-(fb(p*3.5+4.)*.75+(1.-clamp(r,0.,1.))*.5); c=mix(c,vec3(0.),smoothstep(-.02,.05,e)); c+=vec3(.55,.08,.9)*exp(-abs(e)*42.)*step(.001,burn)*step(burn,.999)*.7; }
  vec2 vg=v-.5; c*=1.-dot(vg,vg)*.85; c=sqrt(max(c,0.)); c+=(h1(v*917.+fract(T))-.5)*.022; gl_FragColor=vec4(c,1.); }`;

const load = (src) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error(src)); im.src = src; });
const cache = {};
/** 先把一個場景的三張圖下載好（失敗會丟出錯誤） */
export function loadPlate(name) { return (cache[name] ??= Promise.all(['a', 'f', 'd'].map((k) => load(`img/scene/${name}-${k}.webp`))).catch((e) => { delete cache[name]; throw e; })); }
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2);
const FIRST = { x: 0.5, y: 0.5, zoom: 1, par: 0.012, amb: 1, fire: 1, expo: 1, fog: 0, fogC: '#5a6478', burn: 0, vein: 0, dust: 0, beam: 0, water: 0, grain: 1, tint: '#ffb060', tintK: 0,
  glass: 0, mist: 0.5, mistC: '#6f8ea6', fig: 0, lag: 0, shade: 0, hand: 0, stars: 0, knock: 0, eyes: 0, k0: 0, k1: 0, k2: 0, k3: 0 };

/** 在 canvas 上播場景。p＝目前的數值；to({數值}, 秒) 慢慢變過去；use(名字) 換場景；at(u, v) 圖上的一點在畫面哪裡 */
export function createPlate(canvas, { asp = 16 / 9, glassRect = [0, 0, 1, 1], crests = [], crestColors = [] } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  const p = { ...FIRST }, tw = {}; let raf = 0, dead = false, tex = {}, cur = null, res = 1, slow = 0, last = 0, clock = 0; const U = {};
  const quiet = calm();
  if (gl) {
    const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn('[plate]', gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(pr, i).name; U[k] = gl.getUniformLocation(pr, k); }
    ['A', 'F', 'D'].forEach((k, i) => gl.uniform1i(U[k], i)); gl.uniform4f(U.G, ...glassRect);
    canvas.addEventListener('webglcontextlost', () => { dead = true; });
  }
  async function use(name, rect) {
    const ims = await loadPlate(name); if (dead) return; cur = name; if (gl && rect) gl.uniform4f(U.G, ...rect);
    if (!gl) { canvas.style.background = `#000 url(img/scene/${name}-f.webp) center/cover`; return; }
    tex[name] ??= ims.map((im) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; });
  }
  const view = () => { const s = canvas.clientWidth / Math.max(1, canvas.clientHeight); return s > asp ? [1, asp / s] : [s / asp, 1]; }; // 蓋滿畫面，看得到圖的多少
  const centre = (S) => { const m = quiet ? 0.004 : p.par * 0.7, z = p.zoom, lim = (c, w) => { const h = w / z / 2 + m; return h >= 0.5 ? 0.5 : Math.min(1 - h, Math.max(h, c)); }; return [lim(p.x, S[0]), lim(p.y, S[1])]; };
  const at = (u, v) => { const S = view(), [cx, cy] = centre(S); return [((u - cx) * p.zoom / S[0] + 0.5) * canvas.clientWidth, ((v - cy) * p.zoom / S[1] + 0.5) * canvas.clientHeight]; };
  const ease = (x) => x * x * (3 - 2 * x);
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame);
    const real = last ? (now - last) / 1000 : 0; last = now; const dt = Math.min(0.1, real); clock += dt;
    // 太慢的裝置：畫小一點再放大
    if (real > 0.045 && real < 5) { slow += real > 0.2 ? 5 : 1; if (slow > 8 && res > 0.22) { res *= real > 0.2 ? 0.5 : 0.75; slow = 0; } } else slow = Math.max(0, slow - 0.2);
    for (const k in tw) { const w = tw[k]; w.t += Math.min(0.5, real); const x = w.d <= 0 ? 1 : Math.min(1, w.t / w.d); p[k] = w.a + (w.b - w.a) * (w.lin ? x : ease(x)); if (x >= 1) delete tw[k]; }
    if (!gl || !tex[cur]) return;
    const k = Math.min(devicePixelRatio || 1, 1.5, 1700 / Math.max(canvas.clientWidth, canvas.clientHeight)) * res, w = Math.max(2, Math.round(canvas.clientWidth * k)), h = Math.max(2, Math.round(canvas.clientHeight * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    tex[cur].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    const S = view(), [cx, cy] = centre(S), f = (n, v) => gl.uniform1f(U[n], v);
    gl.uniform2f(U.S, S[0], S[1]); gl.uniform3f(U.cam, cx, cy, p.zoom); f('T', quiet ? 3 : clock % 1000); f('par', quiet ? 0 : p.par); f('grain', quiet ? 0 : p.grain);
    for (const n of ['amb', 'fire', 'expo', 'fog', 'burn', 'vein', 'dust', 'beam', 'water', 'tintK', 'glass', 'mist', 'fig', 'lag', 'shade', 'hand', 'stars', 'knock', 'eyes']) f(n, p[n]);
    gl.uniform3f(U.fogC, ...rgb(p.fogC)); gl.uniform3f(U.tint, ...rgb(p.tint)); gl.uniform3f(U.mistC, ...rgb(p.mistC));
    gl.uniform3fv(U['K[0]'], [0, 1, 2, 3].flatMap((i) => [...(crests[i] ?? [-9, -9]), p[`k${i}`]])); gl.uniform3fv(U['KC[0]'], [0, 1, 2, 3].flatMap((i) => rgb(crestColors[i] ?? '#ffffff')));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  raf = requestAnimationFrame(frame);
  return { p, use, at, quiet,
    to(o, d = 1, { lin = false } = {}) { for (const k in o) { if (typeof o[k] === 'number') { if (d <= 0) { p[k] = o[k]; delete tw[k]; } else tw[k] = { a: p[k], b: o[k], t: 0, d, lin }; } else p[k] = o[k]; } },
    dispose() { dead = true; cancelAnimationFrame(raf); tex = {}; gl?.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
