import * as React from 'react';
import { SectionID } from '../../../content/ordering';

/*
  The ground behind a track's title: a known picture from mathematics,
  glowing in the track's hue and always slowly moving.
    Foundations    the Mandelbrot set, light pulsing out along its filaments
    Intermediate   a Julia set, morphing as its constant c moves round the cardioid
    General        another Julia set, on its own path
    Advanced       the gyroid, a minimal surface, cut to a ball and turning;
                   its level drifts so the sheet keeps re-forming
    Olympiad       a domain-coloured complex function, (z^3 - 1)/(z^2 + a):
                   its zeros and poles drift as a wanders
  It fades out towards the text. WebGL1 with an alpha canvas over the page;
  draws only while on screen, one still frame under reduced motion, nothing
  at all without WebGL. Styles: .track-field in src/styles/components.css.
*/

const HUES: Record<SectionID, [number, number, number]> = {
  general: [0.957, 0.929, 0.918],
  foundations: [0.498, 0.827, 0.655],
  intermediate: [0.561, 0.71, 1.0],
  advanced: [0.949, 0.769, 0.427],
  usamo: [1.0, 0.561, 0.702],
};

// 0 Mandelbrot, 1 Julia, 2 gyroid, 3 domain colouring.
const MODES: Record<SectionID, number> = {
  general: 1,
  foundations: 0,
  intermediate: 1,
  advanced: 2,
  usamo: 3,
};

// Where in its motion each track starts.
const SEEDS: Record<SectionID, number> = {
  general: 1.1,
  foundations: 0,
  intermediate: 2.1,
  advanced: 0,
  usamo: 0,
};

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const frag = (derivatives: boolean) => `
${derivatives ? '#extension GL_OES_standard_derivatives : enable' : ''}
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res;
uniform float t;
uniform float seed;
uniform float mode;
uniform vec3 hue;
uniform float wide;

const float TAU = 6.2831853;

vec2 cmul(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
vec2 cdiv(vec2 a, vec2 b) { return vec2(a.x * b.x + a.y * b.y, a.y * b.x - a.x * b.y) / dot(b, b); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// A thin line where x crosses an integer, w wide.
float grid(float x, float w) {
  float d = 0.5 - abs(fract(x) - 0.5);
  return 1.0 - smoothstep(0.0, w, d);
}

// Escape-time glow: bright along the boundary, light travelling outwards.
vec3 escape(vec2 z, vec2 c) {
  float n = 0.0;
  float m2 = 0.0;
  for (int i = 0; i < 110; i++) {
    z = cmul(z, z) + c;
    m2 = dot(z, z);
    if (m2 > 256.0) break;
    n += 1.0;
  }
  if (m2 <= 256.0) return hue * 0.035;
  float sn = n - log2(log2(m2)) + 4.0;
  float g = 1.0 - exp(-sn * 0.085);
  float pulse = 0.62 + 0.38 * cos(sn * 0.55 - t * 1.1);
  return hue * pow(g, 2.6) * 1.2 * pulse + vec3(pow(g, 14.0) * 0.55);
}

vec3 mandelbrot(vec2 p) {
  float zoom = 1.32 + 0.07 * sin(t * 0.09);
  vec2 c = rot(0.08 * sin(t * 0.05)) * p * zoom + vec2(-0.62, 0.0);
  return escape(vec2(0.0), c);
}

vec3 julia(vec2 p) {
  // c walks just inside the main cardioid's edge, where Julia sets are
  // connected and most intricate (the rabbit, the San Marco, spirals).
  float a = seed + t * 0.06;
  vec2 e = vec2(cos(a), sin(a));
  vec2 c = 0.985 * (0.5 * e - 0.25 * cmul(e, e));
  return escape(rot(t * 0.02) * p * 1.45, c);
}

// The gyroid, a triply periodic minimal surface, as a thin sheet cut to a
// ball. Its level drifts, so the surface keeps re-forming as it turns.
float gyroidLevel;
float sheet(vec3 q) {
  float k = 3.4;
  float g = dot(sin(q * k), cos(q.yzx * k)) + gyroidLevel;
  return abs(g) / k - 0.022;
}
float scene(vec3 q) {
  return max(sheet(q), length(q) - 1.2);
}

vec3 gyroid(vec2 p) {
  gyroidLevel = 0.42 * sin(t * 0.11);
  mat2 spin = rot(t * 0.09);
  mat2 tilt = rot(0.55 + 0.25 * sin(t * 0.05));
  vec3 ro = vec3(0.0, 0.0, 3.6);
  vec3 rd = normalize(vec3(p * 0.95, -2.0));
  float dist = 0.0;
  float closest = 10.0;
  vec3 q = ro;
  bool hit = false;
  for (int i = 0; i < 110; i++) {
    q = ro + rd * dist;
    q.yz = tilt * q.yz;
    q.xz = spin * q.xz;
    float d = scene(q);
    closest = min(closest, length(q) - 1.2);
    if (d < 0.0012) { hit = true; break; }
    dist += d * 0.6;
    if (dist > 6.5) break;
  }
  float halo = exp(-max(closest, 0.0) * 7.0) * 0.12;
  if (!hit) return hue * halo;
  vec3 r = rd;
  r.yz = tilt * r.yz;
  r.xz = spin * r.xz;
  vec2 h = vec2(0.002, 0.0);
  vec3 n = normalize(vec3(
    scene(q + h.xyy) - scene(q - h.xyy),
    scene(q + h.yxy) - scene(q - h.yxy),
    scene(q + h.yyx) - scene(q - h.yyx)));
  float rim = 1.0 - abs(dot(n, r));
  float cut = 1.0 - smoothstep(0.0, 0.035, abs(length(q) - 1.2));
  float flow = grid(length(q) * 9.0 - t * 0.45, 0.12);
  float depth = exp(-(dist - 2.5) * 0.75);
  vec3 col = hue * (0.07 + 0.6 * pow(rim, 1.6) + 0.95 * cut + 0.32 * flow)
    + vec3(pow(rim, 7.0) * 0.25 + cut * 0.15);
  return col * depth + hue * halo;
}

vec3 domain(vec2 p) {
  vec2 z = rot(t * 0.03) * p * 1.55;
  vec2 a = 0.75 * vec2(cos(t * 0.09), sin(t * 0.13));
  vec2 f = cdiv(cmul(cmul(z, z), z) - vec2(1.0, 0.0), cmul(z, z) + a);
  float mag = log(length(f));
  float m = mag * 1.6 - t * 0.25;
  // Phase bands, read from two branch cuts so the lines stay thin at both.
  float ph1 = atan(f.y, f.x) / TAU * 12.0;
  float ph2 = atan(-f.y, -f.x) / TAU * 12.0 + 6.0;
  ${
    derivatives
      ? `float wm = clamp(fwidth(m) * 1.2, 0.02, 0.4);
  float w1 = fwidth(ph1);
  float w2 = fwidth(ph2);
  float ph = w1 < w2 ? ph1 : ph2;
  float wp = clamp(min(w1, w2) * 1.2, 0.02, 0.4);`
      : 'float wm = 0.08; float ph = ph1; float wp = 0.08;'
  }
  float lines = max(grid(m, wm), grid(ph, wp));
  float near = exp(-abs(mag) * 0.55);
  return hue * 0.72 * (lines * (0.2 + 0.8 * near) + near * 0.05);
}

void main() {
  vec2 ctr = mix(vec2(0.5, 0.45), vec2(0.72, 0.5), wide) * res;
  vec2 p = (gl_FragCoord.xy - ctr) / (res.y * 0.5);
  vec3 col;
  if (mode < 0.5) col = mandelbrot(p);
  else if (mode < 1.5) col = julia(p);
  else if (mode < 2.5) col = gyroid(p);
  else col = domain(p);

  vec2 uv = gl_FragCoord.xy / res;
  float side = mix(0.4, smoothstep(0.42, 0.72, uv.x), wide);
  float edges = smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.84, uv.y);
  float fade = side * edges * smoothstep(1.9, 0.9, length(p));
  col *= fade;
  float a = clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0);
  gl_FragColor = vec4(col, a);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
}

export default function TrackField({
  division,
}: {
  division: SectionID;
}): JSX.Element {
  const canvas = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext('webgl', {
      antialias: false,
      premultipliedAlpha: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    if (!el || !gl) return;
    const derivatives = Boolean(gl.getExtension('OES_standard_derivatives'));
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, frag(derivatives));
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'res');
    const uT = gl.getUniformLocation(prog, 't');
    gl.uniform1f(gl.getUniformLocation(prog, 'seed'), SEEDS[division]);
    gl.uniform1f(gl.getUniformLocation(prog, 'mode'), MODES[division]);
    gl.uniform3fv(gl.getUniformLocation(prog, 'hue'), HUES[division]);
    const uWide = gl.getUniformLocation(prog, 'wide');
    const wideQuery = window.matchMedia('(min-width: 1024px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');

    let raf = 0;
    let visible = false;
    let t = 0;
    let last = performance.now();

    const resize = () => {
      // Lines need more pixels than a wash: render at most 1x the CSS size.
      const scale = Math.min(window.devicePixelRatio || 1, 1);
      el.width = Math.max(1, Math.round(el.clientWidth * scale));
      el.height = Math.max(1, Math.round(el.clientHeight * scale));
      gl.viewport(0, 0, el.width, el.height);
    };
    const draw = () => {
      gl.uniform2f(uRes, el.width, el.height);
      gl.uniform1f(uT, t);
      gl.uniform1f(uWide, wideQuery.matches ? 1 : 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now: number) => {
      t += Math.min(now - last, 50) / 1000;
      last = now;
      draw();
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (visible && !still.matches) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else {
        draw();
      }
    };

    resize();
    draw();
    el.dataset.ready = 'true';
    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    still.addEventListener('change', sync);
    wideQuery.addEventListener('change', draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      still.removeEventListener('change', sync);
      wideQuery.removeEventListener('change', draw);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [division]);

  return <canvas ref={canvas} className="track-field" aria-hidden="true" />;
}
