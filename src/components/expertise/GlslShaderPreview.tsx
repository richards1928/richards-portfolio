"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Organic FBM value-noise burgundy/cream fragment shader
const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float t = u_time * 0.35;
  float n1 = fbm(uv * 3.2 + vec2(t, -t * 0.6));
  float n2 = fbm(uv * 4.5 + vec2(n1 * 1.4, t * 0.5));

  vec3 darkBurgundy = vec3(0.318, 0.125, 0.184); // #51202F
  vec3 burgundy     = vec3(0.447, 0.184, 0.259); // #722F42
  vec3 rose         = vec3(0.651, 0.420, 0.471); // #A66B78
  vec3 cream        = vec3(0.961, 0.941, 0.910); // #F5F0E8

  vec3 col = mix(darkBurgundy, burgundy, smoothstep(0.18, 0.52, n2));
  col = mix(col, rose, smoothstep(0.48, 0.78, n2));
  col = mix(col, cream, smoothstep(0.76, 0.96, n2) * 0.65);

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function GlslShaderPreview() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId: number | null = null;
    const start = performance.now();

    const draw = (now: number) => {
      const w = canvas.clientWidth || 300;
      const h = canvas.clientHeight || 130;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw(start);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      data-testid="specimen-glsl"
      className="relative w-full h-full rounded-xl overflow-hidden border border-[#722F42]/30 bg-[#51202F]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <span className="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#29251F]/85 text-[#FFFCF7] text-xs font-mono">
        fbm(uv, u_time)
      </span>
    </div>
  );
}
