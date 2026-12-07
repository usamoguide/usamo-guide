import * as React from 'react';

/*
  The footer's living ground: a slow, domain-warped gradient in the section
  kinds' hues (blue, green, amber, rose), rising out of the page's ink. WebGL1 at a fraction of the pixels; it draws only while the
  footer is on screen, draws one still frame under reduced motion or when
  paused, and leaves the CSS gradient on .lx-footer-ground showing when WebGL
  is not there.
*/

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 res;
uniform float t;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = vec2(uv.x * res.x / res.y, uv.y) * 1.6;
  float s = t * 0.035;
  vec2 q = vec2(fbm(p + vec2(0.0, s)), fbm(p + vec2(5.2, -s)));
  vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + s), fbm(p + 3.0 * q + vec2(8.3, 2.8) - s));
  float f = fbm(p + 2.5 * r);

  vec3 blue = vec3(0.561, 0.710, 1.0);
  vec3 green = vec3(0.498, 0.827, 0.655);
  vec3 amber = vec3(0.949, 0.769, 0.427);
  vec3 rose = vec3(1.0, 0.561, 0.702);
  vec3 col = mix(blue, green, smoothstep(0.2, 0.8, q.x));
  col = mix(col, rose, smoothstep(0.35, 0.95, r.y));
  col = mix(col, amber, smoothstep(0.6, 1.0, f) * 0.6);

  // Strongest along the foot of the slab, fading up into the grey.
  float rise = smoothstep(1.05, 0.0, uv.y);
  float glow = (0.22 + 0.7 * f * f) * rise * rise;
  vec3 ground = vec3(0.004, 0.0, 0.047);
  gl_FragColor = vec4(mix(ground, col, glow), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
}

export default function FooterGradient({
  paused,
}: {
  paused: boolean;
}): JSX.Element {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const pausedRef = React.useRef(paused);
  const drawOnce = React.useRef<() => void>(() => {});
  pausedRef.current = paused;

  React.useEffect(() => {
    const el = canvas.current;
    const gl = el?.getContext('webgl', {
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    });
    if (!el || !gl) return;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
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
    el.dataset.ready = 'true';

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let visible = false;
    let t = 20;
    let last = performance.now();

    const resize = () => {
      // A soft gradient needs few pixels: render at a third, scaled up.
      const scale = 0.34;
      el.width = Math.max(1, Math.round(el.clientWidth * scale));
      el.height = Math.max(1, Math.round(el.clientHeight * scale));
      gl.viewport(0, 0, el.width, el.height);
    };
    const draw = () => {
      gl.uniform2f(uRes, el.width, el.height);
      gl.uniform1f(uT, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    drawOnce.current = draw;
    const frame = (now: number) => {
      t += Math.min(now - last, 50) / 1000;
      last = now;
      draw();
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (visible && !still.matches && !pausedRef.current) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else {
        draw();
      }
    };

    resize();
    draw();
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
    (el as HTMLCanvasElement & { sync?: () => void }).sync = sync;

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      still.removeEventListener('change', sync);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  React.useEffect(() => {
    (
      canvas.current as (HTMLCanvasElement & { sync?: () => void }) | null
    )?.sync?.();
  }, [paused]);

  return (
    <span className="lx-footer-ground" aria-hidden="true">
      <canvas ref={canvas} className="lx-footer-canvas" />
    </span>
  );
}
