/* Whorl: a head of hair drawn strand by strand in WebGL2, seen from behind.
   Every strand is grown once on the CPU (gravity, head and shoulder contact), then styled on the GPU. */
(() => {
  const SEG = 60, DS = 0.1;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const HEAD = [0.8, 1.0, 0.92];

  function grow(count, opt) {
    const r = rng(opt.seed || 7);
    const W = opt.whorl || [0.1, 0.8, 0.6];
    const wl = Math.hypot(...W); const w = W.map((v) => v / wl);
    const pos = new Float32Array(count * SEG * 4), info = new Float32Array(count * 4);
    const roots = [];
    let guard = 0;
    while (roots.length < count && guard++ < count * 30) {
      const y = 1 - 2 * r(), a = r() * Math.PI * 2, s = Math.sqrt(1 - y * y);
      const d = [Math.cos(a) * s, y, Math.sin(a) * s];
      const line = d[2] > 0 ? -0.62 + 0.1 * Math.abs(d[0]) : -0.25 - d[2] * 0.7;
      if (d[1] < line || d[2] < -0.55) continue;
      roots.push(d);
    }
    const clumps = opt.clumps || 420;
    const sub = clumps * 5;
    const one = (d, i, lift, jit) => {
      const p = [d[0] * HEAD[0], d[1] * HEAD[1], d[2] * HEAD[2]];
      // away from the whorl, with a little spin around it
      const dot = d[0] * w[0] + d[1] * w[1] + d[2] * w[2];
      let t = [dot * d[0] - w[0], dot * d[1] - w[1], dot * d[2] - w[2]];
      const tl = Math.hypot(...t) || 1; t = t.map((v) => v / tl);
      const c = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]];
      const spin = 0.75 * Math.exp(-(1 - dot) * 2.4);
      let v = [0, 1, 2].map((k) => t[k] + c[k] * spin + d[k] * 0.16 + jit[k] * 0.12);
      const part = opt.part || 0;
      for (let s = 0; s < SEG; s++) {
        const o = (i * SEG + s) * 4;
        pos[o] = p[0]; pos[o + 1] = p[1]; pos[o + 2] = p[2]; pos[o + 3] = i;
        const g = 0.2 + s * 0.012;
        v[1] -= g; v[0] += jit[0] * 0.012 + part * 0.01; v[2] += jit[2] * 0.008;
        if (p[1] < -0.4) { v[0] -= p[0] * 0.085 * (opt.tuck ?? 1); v[2] += (0.42 + lift * 0.9 - p[2]) * 0.05 * (p[2] > -0.1 ? 1 : 0.2); }
        let l = Math.hypot(...v); v = v.map((q) => q / l);
        for (let k = 0; k < 3; k++) p[k] += v[k] * DS;
        // head
        const e = 1 + lift * Math.min(1, s / 7);
        const h = [HEAD[0] * e, HEAD[1] * e, HEAD[2] * e];
        const q = Math.hypot(p[0] / h[0], p[1] / h[1], p[2] / h[2]);
        if (q < 1) {
          for (let k = 0; k < 3; k++) p[k] /= q;
          let n = [p[0] / (h[0] * h[0]), p[1] / (h[1] * h[1]), p[2] / (h[2] * h[2])];
          const nl = Math.hypot(...n); n = n.map((z) => z / nl);
          const vn = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
          if (vn < 0) v = v.map((z, k) => z - n[k] * vn);
        }
        // back and shoulders
        if (p[1] < -1.25) {
          const sh = Math.min(1, (-1.25 - p[1]) / 0.8);
          const zb = 0.3 + 0.3 * sh + lift * 0.55, inX = Math.abs(p[0]) < 1.3;
          if (inX && p[2] < zb && p[2] > -0.15) { p[2] += (zb - p[2]) * 0.35; }
        }
      }
    };
    const lifts = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const L = Math.pow(r(), 0.8);
      lifts[i] = L;
      const jit = [r() - 0.5, r() - 0.5, r() - 0.5];
      one(roots[i], i, 0.03 + L * (opt.volume ?? 0.17), jit);
      info[i * 4] = r(); info[i * 4 + 1] = L; info[i * 4 + 2] = r(); info[i * 4 + 3] = r();
    }
    // two scales of clumping, strand to lock and lock to section
    const pull = (n, amt, setPhase) => {
      const cell = new Map(), key = (a, b, c) => a * 961 + b * 31 + c, S = 3.6;
      for (let i = 0; i < n && i < count; i++) {
        const d = roots[i], k = key(Math.floor(d[0] * S) + 9, Math.floor(d[1] * S) + 9, Math.floor(d[2] * S) + 9);
        (cell.get(k) || cell.set(k, []).get(k)).push(i);
      }
      for (let i = n; i < count; i++) {
        const d = roots[i]; let best = -1, bd = 9;
        const a = Math.floor(d[0] * S) + 9, b = Math.floor(d[1] * S) + 9, c = Math.floor(d[2] * S) + 9;
        for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
          const L = cell.get(key(a + x, b + y, c + z)); if (!L) continue;
          for (const j of L) {
            const e = roots[j], dd = (d[0] - e[0]) ** 2 + (d[1] - e[1]) ** 2 + (d[2] - e[2]) ** 2 + (lifts[i] - lifts[j]) ** 2 * 0.05;
            if (dd < bd) { bd = dd; best = j; }
          }
        }
        if (best < 0) continue;
        if (setPhase) { info[i * 4 + 2] = info[best * 4 + 2]; for (let s = 0; s < SEG; s++) pos[(i * SEG + s) * 4 + 3] = best; }
        for (let s = 2; s < SEG; s++) {
          const u = Math.min(1, s / 26), k = amt * u * u * (3 - 2 * u), o = (i * SEG + s) * 4, q = (best * SEG + s) * 4;
          for (let m = 0; m < 3; m++) pos[o + m] += (pos[q + m] - pos[o + m]) * k;
        }
      }
    };
    pull(sub, opt.fine ?? 0.55, false);
    pull(clumps, opt.coarse ?? 0.42, true);
    if (opt.after) opt.after(pos, info, count, SEG);
    return { pos, info };
  }

  const COMMON = `#version 300 es
precision highp float;precision highp sampler2D;
uniform mat4 uVP;uniform vec3 uEye;uniform float uTime;`;

  const HV = COMMON + `
uniform sampler2D uPos,uInfo,uComb;uniform vec4 uStyle;/*wave,curl,cut,layer*/uniform float uW,uAspect,uSway;uniform vec2 uPx;
in float aT;in float aS;
out vec3 vT,vP;out float vU,vSide,vCut,vLay,vRnd,vRnd2,vClump;
vec3 path(int i,int id,vec4 nf){
  i=clamp(i,0,${SEG - 1});vec4 q=texelFetch(uPos,ivec2(i,id),0);vec3 p=q.xyz;float s=float(i)*${DS};
  float ph=nf.z*6.2831;float g=smoothstep(.35,2.2,s);
  float r=.72+.56*nf.x*.35;
  vec3 pc=texelFetch(uPos,ivec2(i,int(q.w+.5)),0).xyz;
  p=mix(p,pc,clamp(uStyle.x*.5+uStyle.y*.62,0.,1.)*g*(.55+.45*nf.y));
  vec3 o=normalize(vec3(pc.x,0.,pc.z+.12)+1e-4);vec3 b=vec3(o.z,0.,-o.x);float hand=nf.z>.5?1.:-1.;
  float wf=s*3.5+(nf.z-.5)*2.3+(nf.x-.5)*.45;float gw=uStyle.x*smoothstep(1.,2.3,s);
  p+=gw*(b*sin(wf)*.2*mix(clamp(pc.x*7.,-1.,1.),hand,.2)+o*(cos(wf)*.1+.07*nf.z)+b*pc.x*.06);
  float cg=uStyle.y*smoothstep(.2,1.5,s);float f=hand*(s*(7.4+2.2*fract(nf.z*7.))+(nf.x-.5)*.9)+ph*5.;
  float am=.075+.05*fract(nf.z*13.);
  p+=cg*(b*sin(f)*am+o*(cos(f)*am+.05+.16*nf.z)+vec3(pc.x*.13*smoothstep(.4,3.,s),.1*s,0.));
  p.x+=uSway*sin(uTime*.7+p.y*1.1+nf.z*1.5)*.018*smoothstep(1.,4.,s);
  return p;}
void main(){
  int id=gl_InstanceID,i=int(aT+.5);vec4 nf=texelFetch(uInfo,ivec2(0,id),0);
  vec3 p=path(i,id,nf),a=path(i-1,id,nf),b=path(i+1,id,nf);
  vec4 raw=texelFetch(uPos,ivec2(i,id),0);
  vec4 c=uVP*vec4(p,1.),c1=uVP*vec4(b,1.),c0=uVP*vec4(a,1.);
  vec2 t=(c1.xy/c1.w-c0.xy/c0.w);t.x*=uAspect;t=normalize(t+1e-6);vec2 n=vec2(-t.y,t.x);n.x/=uAspect;
  float u=aT/${SEG - 1}.;
  vec2 cb=texture(uComb,c.xy/c.w*.5+.5).xy*smoothstep(.06,.5,u)*(.75+.5*nf.x);
  c.xy+=cb*c.w;
  float cut=uStyle.z+(nf.w-.5)*.05+uStyle.w*nf.x*nf.x*(.4+nf.y);
  float left=raw.y-cut;vCut=left;
  float w=uW*(.6+.8*nf.w)*(smoothstep(-.02,.22,left)*.65+.35)*mix(.7,1.,smoothstep(0.,.1,u));
  c.xy+=n*aS*w*c.w;
  vT=normalize(b-a);vP=p;vU=u;vSide=aS;vLay=nf.y;vRnd=nf.x;vRnd2=nf.w;vClump=nf.z;gl_Position=c;}`;

  const HF = COMMON + `
uniform vec3 uA0,uA1,uB0,uB1;uniform float uDye,uSpec;uniform vec3 uRim;uniform vec4 uStyle;
in vec3 vT,vP;in float vU,vSide,vCut,vLay,vRnd,vRnd2,vClump;out vec4 o;
float kk(vec3 T,vec3 L,vec3 V,float sh,float e){vec3 H=normalize(L+V);float d=dot(T,H)+sh;return pow(max(1.-d*d,0.),e*.5)*smoothstep(-1.,0.,d);}
void main(){
  if(vCut<0.)discard;
  float d=smoothstep(0.,.22,uDye*1.5-vU*1.1-.08*vRnd-.12*vClump);
  vec3 root=mix(uA0,uB0,d),tip=mix(uA1,uB1,d);
  float tone=clamp(smoothstep(.0,.75,vU)*.75+(vRnd-.5)*.45+(vClump-.5)*.55+.12,0.,1.);
  vec3 col=mix(root,tip,tone);
  vec3 N=normalize(vec3(vP.x*1.25,max(vP.y,0.)*.8+.05,vP.z+.25));vec3 V=normalize(uEye-vP);vec3 T=normalize(vT);
  vec3 L1=normalize(vec3(-.75,.95,.75)),L2=normalize(vec3(.95,.25,.35)),L3=normalize(vec3(.1,.7,1.));
  float dif1=clamp(dot(N,L1)*.75+.3,0.,1.)*sqrt(max(1.-pow(dot(T,L1),2.),0.));
  float dif2=clamp(dot(N,L2)*.8+.1,0.,1.);
  float occ=mix(.2,1.,smoothstep(-.05,.95,vLay));occ*=mix(.72,1.,smoothstep(.0,.14,vU));
  occ*=.8+.2*smoothstep(-1.15,.1,vP.y)+.12*(1.-smoothstep(-2.4,-1.3,vP.y));
  float jit=(vRnd-.5)*.16+(vClump-.5)*.12;
  float s1=kk(T,L3,V,-.06+jit,120.)*.55+kk(T,L1,V,-.1+jit,46.)*.7;
  float s2=kk(T,L3,V,.16+jit,22.)*.55+kk(T,L1,V,.14+jit,14.)*.5;
  float bev=1.-.35*vSide*vSide;
  vec3 c=col*(.16+dif1*.95+dif2*uRim*.8)*occ*bev;
  c+=tip*s2*.75*occ*uSpec;
  c+=mix(vec3(1.),tip/max(max(tip.r,tip.g),max(tip.b,.02)),.58)*s1*.5*occ*occ*uSpec*(.4+.9*vRnd2);
  float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);c+=uRim*tip*edge*.55*occ;
  o=vec4(pow(c,vec3(1./2.2)),1.);}`;

  const BV = COMMON + `
in vec2 aG;out vec3 vP,vN;out vec2 vG;
float sst(float a,float b,float x){return smoothstep(a,b,x);}
vec3 S(vec2 g){float y=-.45-g.y*4.;float a=g.x*6.28318;
  float f=1.-sst(-2.45,-1.12,y);float rx=.41+.05*sst(-.9,-.5,y)+1.17*mix(f,f*f,.35)+.14*sst(2.3,4.4,-y);
  float rz=.4+f*.2;float e=mix(1.,.72,f);float c=cos(a),s=sin(a);
  return vec3(sign(c)*pow(abs(c),e)*rx,y,sign(s)*pow(abs(s),e)*rz-.06+f*.02-.12*sst(-1.2,-.5,y));}
uniform float uHead;void main(){if(uHead>.5){float t=aG.y*3.1416,a=aG.x*6.28318;vec3 q=vec3(sin(t)*cos(a),cos(t),sin(t)*sin(a));if(q.y<-.55)q.y=-.55-(q.y+.55)*.0;vN=q;vP=q*vec3(.79,.99,.9);vG=aG;gl_Position=uVP*vec4(vP,1.);return;}vec3 p=S(aG);vec3 dx=S(aG+vec2(.004,0.))-S(aG-vec2(.004,0.)),dy=S(aG+vec2(0.,.004))-S(aG-vec2(0.,.004));
  vN=normalize(cross(dy,dx));vP=p;vG=aG;gl_Position=uVP*vec4(p,1.);}`;
  const BF = COMMON + `
uniform vec3 uCloth,uSkin,uRim;uniform vec4 uStyle;uniform float uCollar;uniform vec3 uScalp;uniform float uHead;in vec3 vP,vN;in vec2 vG;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
void main(){if(uHead>.5){o=vec4(pow(uScalp*.55*(.5+.5*clamp(vP.y+.5,0.,1.)),vec3(1./2.2)),1.);return;}vec3 N=normalize(vN);if(dot(N,uEye-vP)<0.)N=-N;
  float col=uCollar+.012*sin(vG.x*6.283*2.);float isC=step(vP.y,col);
  float neck=step(-1.36,vP.y);
  float rib=neck>.5?sin(vG.x*6.28318*30.):sin(vP.x*70.)*.8;float kn=sin(vP.y*110.+abs(rib)*2.4);
  vec3 T=vec3(1.,0.,0.);N=normalize(N+isC*(T*rib*.34+vec3(0.,1.,0.)*kn*.12));
  vec3 L1=normalize(vec3(-.75,.95,.75)),L2=normalize(vec3(.95,.25,.35));
  float d=clamp(dot(N,L1)*.7+.3,0.,1.);float r=clamp(dot(N,L2)*.8+.1,0.,1.);
  vec3 c=mix(uSkin,uCloth,isC);
  vec3 V=normalize(uEye-vP);float fr=pow(1.-clamp(dot(N,V),0.,1.),2.5);
  float un=vP.y-uStyle.z;float half_=1.02+uStyle.y*.5;
  float sh=smoothstep(-.75,.12,un)*(1.-smoothstep(half_*.62,half_*1.22,abs(vP.x)));
  float ao=1.-.72*sh;ao*=mix(1.,.72,smoothstep(.06,0.,abs(vP.y-col))*(1.-isC));
  ao*=1.-.35*smoothstep(-1.75,-1.3,vP.y)*isC;
  vec3 k=c*(.12+d*d*1.5+r*uRim*.9)*(isC>.5?.8+.2*rib:1.)*ao+c*fr*.35*ao;
  k*=1.-.08*isC*(h(floor(gl_FragCoord.xy))-.5);
  o=vec4(pow(k,vec3(1./2.2)),1.);}`;

  const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));

  function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return o;
  }

  class Hair {
    constructor(canvas, opt = {}) {
      this.cv = canvas; this.opt = opt;
      const gl = this.gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!opt.keep, powerPreference: "high-performance" });
      if (!gl) throw new Error("no webgl2");
      this.count = Math.min(opt.count || 9000, gl.getParameter(gl.MAX_TEXTURE_SIZE)); this.live = this.count;
      const prog = (v, f) => {
        const p = gl.createProgram();
        for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
          const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh));
          gl.attachShader(p, sh);
        }
        gl.linkProgram(p);
        const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
        for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); }
        return { p, u };
      };
      this.hp = prog(HV, HF); this.bp = prog(BV, BF);
      const g = grow(this.count, opt.grow || {});
      const tex = (w, h, data) => {
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        return t;
      };
      this.tp = tex(SEG, this.count, g.pos); this.ti = tex(1, this.count, g.info);
      this.GN = 28; this.comb = new Float32Array(this.GN * this.GN * 4); this.active = 0;
      this.tc = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tc);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, this.GN, this.GN, 0, gl.RGBA, gl.FLOAT, this.comb);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const strip = new Float32Array(SEG * 4);
      for (let i = 0; i < SEG; i++) strip.set([i, -1, i, 1], i * 4);
      this.vh = gl.createVertexArray(); gl.bindVertexArray(this.vh);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW);
      const aT = gl.getAttribLocation(this.hp.p, "aT"), aS = gl.getAttribLocation(this.hp.p, "aS");
      gl.enableVertexAttribArray(aT); gl.vertexAttribPointer(aT, 1, gl.FLOAT, false, 8, 0);
      gl.enableVertexAttribArray(aS); gl.vertexAttribPointer(aS, 1, gl.FLOAT, false, 8, 4);
      const U = 160, R = 90, m = [];
      for (let y = 0; y < R; y++) for (let x = 0; x < U; x++) {
        const a = [x / U, y / R], b = [(x + 1) / U, y / R], c = [x / U, (y + 1) / R], d = [(x + 1) / U, (y + 1) / R];
        m.push(...a, ...b, ...c, ...b, ...d, ...c);
      }
      this.bn = m.length / 2;
      this.vb = gl.createVertexArray(); gl.bindVertexArray(this.vb);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m), gl.STATIC_DRAW);
      const aG = gl.getAttribLocation(this.bp.p, "aG"); gl.enableVertexAttribArray(aG); gl.vertexAttribPointer(aG, 2, gl.FLOAT, false, 0, 0);
      this.s = Object.assign({ wave: 0, curl: 0, cut: -2.6, layer: 0.25, dye: 1, yaw: 0, pitch: 0.06, dist: 11, cx: 0, cy: -0.75, fov: 0.42, width: 1.15, sway: 1, spec: 1, collar: -0.98, body: true,
        a: ["#5a1c08", "#d4672a"], b: ["#5a1c08", "#d4672a"], rim: "#cfe2f2", cloth: "#24324a", skin: "#d8a184" }, opt.style || {});
    }
    resize(w, h, dpr) { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } this.dpr = dpr; }
    /* push hair near a point; x,y,dx,dy in clip space */
    brush(x, y, dx, dy, r = 0.2) {
      const n = this.GN, c = this.comb;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const gx = (i + 0.5) / n * 2 - 1, gy = (j + 0.5) / n * 2 - 1, d = ((gx - x) ** 2 + (gy - y) ** 2) / (r * r);
        if (d > 6) continue; const k = Math.exp(-d), o = (j * n + i) * 4;
        c[o + 2] += dx * k * 9; c[o + 3] += dy * k * 5;
      }
      this.active = 1;
    }
    step(dt) {
      if (!this.active) return; const c = this.comb; let e = 0; dt = Math.min(dt, 0.033);
      for (let o = 0; o < c.length; o += 4) for (let k = 0; k < 2; k++) {
        c[o + 2 + k] += (-c[o + k] * 34 - c[o + 2 + k] * 5.2) * dt; c[o + k] += c[o + 2 + k] * dt;
        c[o + k] = Math.max(-0.32, Math.min(0.32, c[o + k])); e += Math.abs(c[o + k]) + Math.abs(c[o + 2 + k]) * 0.1;
      }
      if (e < 0.02) { c.fill(0); this.active = 0; }
      const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tc); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.GN, this.GN, gl.RGBA, gl.FLOAT, c);
    }
    draw(time) {
      const gl = this.gl, s = this.s, W = this.cv.width, H = this.cv.height, asp = W / H;
      const f = 1 / Math.tan(s.fov / 2), n = 2, fa = 30;
      const P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]);
      const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch);
      const eye = [sy * cp * s.dist, sp * s.dist, cy * cp * s.dist];
      const Rx = [cy, 0, -sy], Uy = [-sy * sp, cp, -cy * sp], Fz = [sy * cp, sp, cy * cp];
      const tgt = [0, s.cy, 0], E = eye.map((v, i) => v + tgt[i]);
      const dt = (a) => -(a[0] * E[0] + a[1] * E[1] + a[2] * E[2]);
      const Vw = new Float32Array([Rx[0], Uy[0], Fz[0], 0, Rx[1], Uy[1], Fz[1], 0, Rx[2], Uy[2], Fz[2], 0, dt(Rx) - s.cx, dt(Uy), dt(Fz), 1]);
      const VP = mul(P, Vw);
      gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      const set = (q) => { gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.uVP, false, VP); gl.uniform3fv(q.u.uEye, E); if (q.u.uTime) gl.uniform1f(q.u.uTime, time); if (q.u.uStyle) gl.uniform4f(q.u.uStyle, s.wave, s.curl, s.cut, s.layer); if (q.u.uRim) gl.uniform3fv(q.u.uRim, hex(s.rim)); };
      set(this.bp); gl.bindVertexArray(this.vb); gl.uniform1f(this.bp.u.uHead, 1); gl.uniform3fv(this.bp.u.uScalp, hex(s.dye > 0.5 ? s.b[0] : s.a[0])); gl.drawArrays(gl.TRIANGLES, 0, this.bn);
      if (s.body) {
        const u = this.bp.u; gl.uniform1f(u.uHead, 0); gl.uniform3fv(u.uCloth, hex(s.cloth)); gl.uniform3fv(u.uSkin, hex(s.skin)); gl.uniform1f(u.uCollar, s.collar);
        gl.bindVertexArray(this.vb); gl.drawArrays(gl.TRIANGLES, 0, this.bn);
      }
      set(this.hp); const u = this.hp.u;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tp); gl.uniform1i(u.uPos, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.ti); gl.uniform1i(u.uInfo, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tc); gl.uniform1i(u.uComb, 2); gl.activeTexture(gl.TEXTURE0);
      const px = H / (2 * s.dist * Math.tan(s.fov / 2)); // pixels per unit
      const w = Math.max(0.62, 0.0040 * px * s.width * Math.sqrt(9000 / this.live)) / H * 2;
      gl.uniform1f(u.uW, w); gl.uniform1f(u.uAspect, asp); gl.uniform1f(u.uSway, s.sway); gl.uniform1f(u.uDye, s.dye); gl.uniform1f(u.uSpec, s.spec);
      gl.uniform3fv(u.uA0, hex(s.a[0])); gl.uniform3fv(u.uA1, hex(s.a[1])); gl.uniform3fv(u.uB0, hex(s.b[0])); gl.uniform3fv(u.uB1, hex(s.b[1]));
      gl.bindVertexArray(this.vh); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2, this.live);
    }
  }
  window.WhorlHair = Hair;
})();
