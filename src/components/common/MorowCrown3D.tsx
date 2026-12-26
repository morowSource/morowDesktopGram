import { memo, useEffect, useRef, useState } from '../../lib/teact/teact';

import type { RgbTuple } from '../../morow/badges';

import { getMorowCrownPalette, MOROW_CROWN_EMOJI_ID } from '../../morow/badges';
import buildClassName from '../../util/buildClassName';

import CustomEmoji from './CustomEmoji';

type CrownGeometry = {
  positions: Float32Array;
  uvs: Float32Array;
  normals: Float32Array;
  vertexCount: number;
};

type CrownProps = {
  size: number;
  numberText?: string;
  variant: 'accent' | 'white';
  flipTrigger?: number;
  interactive?: boolean;
  className?: string;
};

type ParticlesProps = {
  variant: 'accent' | 'white';
  count?: number;
  className?: string;
};

const MODEL_URL = './morow-models/morow_crown.binobj';
const ENGRAVING_SIZE = 512;

let cachedGeometryPromise: Promise<CrownGeometry> | undefined;

function parseBinObj(buffer: ArrayBuffer): CrownGeometry {
  const view = new DataView(buffer);
  let offset = 0;

  const readFloats = () => {
    const count = view.getInt32(offset, false);
    offset += 4;
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      arr[i] = view.getFloat32(offset, false);
      offset += 4;
    }
    return arr;
  };

  const vertices = readFloats();
  const textures = readFloats();
  const sourceNormals = readFloats();
  const numFaces = view.getInt32(offset, false);
  offset += 4;

  const positions = new Float32Array(numFaces * 3);
  const uvs = new Float32Array(numFaces * 2);
  const normals = new Float32Array(numFaces * 3);

  let maxAbs = 0.001;
  for (let i = 0; i < vertices.length; i += 1) {
    const a = Math.abs(vertices[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const scale = 1 / maxAbs;

  for (let i = 0; i < numFaces; i += 1) {
    const posIdx = 3 * view.getInt32(offset, false);
    offset += 4;
    const texIdx = 2 * view.getInt32(offset, false);
    offset += 4;
    const normIdx = 3 * view.getInt32(offset, false);
    offset += 4;

    positions[i * 3] = (vertices[posIdx] || 0) * scale;
    positions[i * 3 + 1] = (vertices[posIdx + 1] || 0) * scale;
    positions[i * 3 + 2] = (vertices[posIdx + 2] || 0) * scale;

    uvs[i * 2] = texIdx >= 0 && texIdx < textures.length ? textures[texIdx] : 0;
    uvs[i * 2 + 1] = texIdx + 1 >= 0 && texIdx + 1 < textures.length ? 1 - textures[texIdx + 1] : 0;

    normals[i * 3] = sourceNormals[normIdx] || 0;
    normals[i * 3 + 1] = sourceNormals[normIdx + 1] || 0;
    normals[i * 3 + 2] = sourceNormals[normIdx + 2] || 1;
  }

  return { positions, uvs, normals, vertexCount: numFaces };
}

function loadCrownGeometry(): Promise<CrownGeometry> {
  if (!cachedGeometryPromise) {
    cachedGeometryPromise = fetch(MODEL_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then(parseBinObj)
      .catch((err) => {
        cachedGeometryPromise = undefined;
        throw err;
      });
  }
  return cachedGeometryPromise;
}

const VERTEX_SHADER_SRC = `
attribute vec3 a_Position;
attribute vec2 a_UV;
attribute vec3 a_Normal;

uniform mat4 u_MVP;
uniform mat4 u_World;

varying vec3 vNormal;
varying vec2 vUV;

void main() {
  vNormal = a_Normal;
  vUV = a_UV;
  gl_Position = u_MVP * vec4(a_Position, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision highp float;

uniform sampler2D u_Engraving;
uniform float u_EngravingEnabled;
uniform mat4 u_World;
uniform vec3 u_Color1;
uniform vec3 u_Color2;
uniform vec3 u_EdgeColor;
uniform float u_Spec1;
uniform float u_Spec2;
uniform float u_Diffuse;
uniform float u_Time;

varying vec3 vNormal;
varying vec2 vUV;

void main() {
  vec3 normal = vNormal;
  float mask = 0.0;
  if (u_EngravingEnabled > 0.5 && vNormal.z < 0.0) {
    vec2 uv = 1.0 - vUV;
    float d = 1.5 / 512.0;
    mask = texture2D(u_Engraving, uv).a;
    float dx = texture2D(u_Engraving, uv + vec2(d, 0.0)).a - texture2D(u_Engraving, uv - vec2(d, 0.0)).a;
    float dy = texture2D(u_Engraving, uv + vec2(0.0, d)).a - texture2D(u_Engraving, uv - vec2(0.0, d)).a;
    normal = normalize(normal + vec3(dx, -dy, 0.0) * (0.011 / (2.0 * d)));
  }

  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 vNormalW = normalize(vec3(u_World * vec4(normal, 0.0)));
  vec3 vLight2 = normalize(vec3(-400.0, 400.0, 400.0));
  vec3 vLight4 = normalize(vec3(0.0, 0.0, 100.0));
  vec3 vRimLight = normalize(vec3(180.0, -240.0, 320.0));

  // Subtle moving specular shimmer across the crown surface
  float shift = sin(u_Time * 1.4) * 0.12;
  vec3 half2 = normalize(viewDir + vLight2 + vec3(shift, shift * 0.4, 0.0));
  float specComp2 = pow(max(0.0, dot(vNormalW, half2)), 96.0) * u_Spec1;

  vec3 half4 = normalize(viewDir + vLight4);
  float specComp3 = pow(max(0.0, dot(vNormalW, half4)), 26.0) * u_Spec2;

  vec3 halfRim = normalize(viewDir + vRimLight);
  float rimSpec = pow(max(0.0, dot(vNormalW, halfRim)), 48.0) * 0.22;

  float facing = max(0.0, dot(vNormalW, viewDir));
  float diffuse = max(facing, 1.0 - u_Diffuse);

  float mixValue = clamp(distance(vUV, vec2(1.0, 0.0)), 0.0, 1.0);
  vec3 gradColor = mix(u_Color1, u_Color2, mixValue);

  vec3 lit = gradColor + vec3(1.0) * (specComp2 + specComp3 + rimSpec);
  vec3 color = mix(u_EdgeColor, lit, diffuse);
  color *= (1.0 - 0.16 * mask);

  gl_FragColor = vec4(color, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | undefined {
  const shader = gl.createShader(type);
  if (!shader) return undefined;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return undefined;
  }
  return shader;
}

function multiplyMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      out[col * 4 + row] = a[row] * b[col * 4]
        + a[4 + row] * b[col * 4 + 1]
        + a[8 + row] * b[col * 4 + 2]
        + a[12 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function createPerspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function createTranslation(tx: number, ty: number, tz: number): Float32Array {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    tx, ty, tz, 1,
  ]);
}

function createRotationX(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return new Float32Array([
    1, 0, 0, 0,
    0, c, s, 0,
    0, -s, c, 0,
    0, 0, 0, 1,
  ]);
}

function createRotationY(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return new Float32Array([
    c, 0, -s, 0,
    0, 1, 0, 0,
    s, 0, c, 0,
    0, 0, 0, 1,
  ]);
}

function createCrownEngravingCanvas(text: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = ENGRAVING_SIZE;
  canvas.height = ENGRAVING_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, ENGRAVING_SIZE, ENGRAVING_SIZE);
  const len = text.length;
  let sizeRatio = 0.084;
  if (len <= 4) {
    sizeRatio = 0.125;
  } else if (len === 5) {
    sizeRatio = 0.102;
  }

  ctx.font = `700 ${Math.round(ENGRAVING_SIZE * sizeRatio)}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.filter = 'blur(0.75px)';
  ctx.fillText(text, ENGRAVING_SIZE * 0.5, ENGRAVING_SIZE * 0.61);

  return canvas;
}

function rgbToNorm([r, g, b]: RgbTuple): [number, number, number] {
  return [r / 255, g / 255, b / 255];
}

export const MorowCrown3D = memo(({
  size,
  numberText,
  variant,
  flipTrigger = 0,
  interactive = false,
  className,
}: CrownProps) => {
  const canvasRef = useRef<HTMLCanvasElement>();
  const [fallback, setFallback] = useState(false);

  const rotRef = useRef({
    yaw: -0.18,
    pitch: 0.08,
    targetYaw: -0.18,
    targetPitch: 0.08,
    velYaw: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    flipBase: 0,
  });

  const numberTextRef = useRef(numberText);
  numberTextRef.current = numberText;

  const uploadEngravingRef = useRef<((text?: string) => void) | undefined>();

  useEffect(() => {
    uploadEngravingRef.current?.(numberText);
  }, [numberText]);

  useEffect(() => {
    if (flipTrigger > 0) {
      const state = rotRef.current;
      state.flipBase += Math.PI;
      state.targetYaw = state.flipBase;
      state.targetPitch = 0.05;
      state.velYaw = 0;
    }
  }, [flipTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) {
      setFallback(true);
      return undefined;
    }

    const vertShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fragShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vertShader || !fragShader) {
      setFallback(true);
      return undefined;
    }

    const program = gl.createProgram();
    if (!program) {
      setFallback(true);
      return undefined;
    }
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return undefined;
    }

    gl.useProgram(program);

    const aPosition = gl.getAttribLocation(program, 'a_Position');
    const aUV = gl.getAttribLocation(program, 'a_UV');
    const aNormal = gl.getAttribLocation(program, 'a_Normal');
    const uMVP = gl.getUniformLocation(program, 'u_MVP');
    const uWorld = gl.getUniformLocation(program, 'u_World');
    const uColor1 = gl.getUniformLocation(program, 'u_Color1');
    const uColor2 = gl.getUniformLocation(program, 'u_Color2');
    const uEdgeColor = gl.getUniformLocation(program, 'u_EdgeColor');
    const uSpec1 = gl.getUniformLocation(program, 'u_Spec1');
    const uSpec2 = gl.getUniformLocation(program, 'u_Spec2');
    const uDiffuse = gl.getUniformLocation(program, 'u_Diffuse');
    const uTime = gl.getUniformLocation(program, 'u_Time');
    const uEngravingEnabled = gl.getUniformLocation(program, 'u_EngravingEnabled');
    const uEngraving = gl.getUniformLocation(program, 'u_Engraving');

    const engravingTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, engravingTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uEngraving, 0);

    let hasEngraving = false;
    const applyEngraving = (text?: string) => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, engravingTex);
      if (text) {
        const maskCanvas = createCrownEngravingCanvas(text);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, gl.ALPHA, gl.UNSIGNED_BYTE, maskCanvas);
        hasEngraving = true;
      } else {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, 1, 1, 0, gl.ALPHA, gl.UNSIGNED_BYTE, new Uint8Array([0]));
        hasEngraving = false;
      }
    };
    applyEngraving(numberTextRef.current);
    uploadEngravingRef.current = applyEngraving;

    let posBuf: WebGLBuffer | undefined;
    let uvBuf: WebGLBuffer | undefined;
    let normBuf: WebGLBuffer | undefined;
    let vertexCount = 0;
    let cancelled = false;
    let rafId = 0;

    const palette = getMorowCrownPalette();
    const color1 = variant === 'white' ? [1, 1, 1] : rgbToNorm(palette.color1Rgb);
    const color2 = variant === 'white' ? rgbToNorm(palette.bannerWhite2Rgb) : rgbToNorm(palette.color2Rgb);
    const edgeColor = variant === 'white' ? rgbToNorm(palette.bannerEdgeRgb) : rgbToNorm(palette.edgeRgb);

    gl.uniform3f(uColor1, color1[0], color1[1], color1[2]);
    gl.uniform3f(uColor2, color2[0], color2[1], color2[2]);
    gl.uniform3f(uEdgeColor, edgeColor[0], edgeColor[1], edgeColor[2]);
    gl.uniform1f(uSpec1, variant === 'white' ? 0.45 : 0.72);
    gl.uniform1f(uSpec2, variant === 'white' ? 0.25 : 0.36);
    gl.uniform1f(uDiffuse, 0.78);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelSize = Math.round(size * dpr);
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    gl.viewport(0, 0, pixelSize, pixelSize);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    const projection = createPerspective(Math.PI / 5.2, 1, 0.1, 20);
    const view = createTranslation(0, 0, -4.1);
    const pv = multiplyMat4(projection, view);

    const startTime = performance.now();

    const render = (now: number) => {
      if (cancelled) return;
      const t = (now - startTime) / 1000;
      const state = rotRef.current;

      if (!state.dragging) {
        if (Math.abs(state.velYaw) > 0.0005) {
          state.targetYaw += state.velYaw;
          state.velYaw *= 0.92;
        }
        if (!interactive) {
          // Gentle continuous showcase rotation for the banner crown
          state.yaw = Math.sin(t * 0.9) * 0.36;
          state.pitch = Math.cos(t * 0.7) * 0.09 + 0.05;
        } else {
          const idleWobble = Math.sin(t * 1.1) * 0.08;
          state.yaw += (state.targetYaw + idleWobble - state.yaw) * 0.1;
          state.pitch += (state.targetPitch - state.pitch) * 0.1;
        }
      }

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      if (vertexCount > 0 && posBuf && uvBuf && normBuf) {
        const world = multiplyMat4(createRotationX(state.pitch), createRotationY(state.yaw));
        const mvp = multiplyMat4(pv, world);

        gl.uniformMatrix4fv(uWorld, false, world);
        gl.uniformMatrix4fv(uMVP, false, mvp);
        gl.uniform1f(uTime, t);
        gl.uniform1f(uEngravingEnabled, hasEngraving ? 1 : 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.enableVertexAttribArray(aPosition);
        gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
        gl.enableVertexAttribArray(aUV);
        gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
        gl.enableVertexAttribArray(aNormal);
        gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
      }

      rafId = window.requestAnimationFrame(render);
    };

    void loadCrownGeometry()
      .then((geo) => {
        if (cancelled) return;
        posBuf = gl.createBuffer() || undefined;
        uvBuf = gl.createBuffer() || undefined;
        normBuf = gl.createBuffer() || undefined;
        if (!posBuf || !uvBuf || !normBuf) return;

        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geo.uvs, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);

        vertexCount = geo.vertexCount;
      })
      .catch(() => {
        if (!cancelled) setFallback(true);
      });

    rafId = window.requestAnimationFrame(render);

    return () => {
      cancelled = true;
      uploadEngravingRef.current = undefined;
      window.cancelAnimationFrame(rafId);
      if (posBuf) gl.deleteBuffer(posBuf);
      if (uvBuf) gl.deleteBuffer(uvBuf);
      if (normBuf) gl.deleteBuffer(normBuf);
      if (engravingTex) gl.deleteTexture(engravingTex);
      gl.deleteProgram(program);
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
    };
  }, [interactive, size, variant]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const state = rotRef.current;
    state.dragging = true;
    state.velYaw = 0;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const state = rotRef.current;
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;

    state.yaw += dx * 0.015;
    state.targetYaw = state.yaw;
    state.velYaw = dx * 0.008;
    state.pitch = Math.max(-0.65, Math.min(0.65, state.pitch + dy * 0.01));
    state.targetPitch = state.pitch;
  };

  const handlePointerUp = () => {
    if (!interactive) return;
    rotRef.current.dragging = false;
  };

  if (fallback) {
    return (
      <div
        className={buildClassName('morow-crown-fallback', className)}
        style={`width:${size}px;height:${size}px;`}
      >
        <CustomEmoji documentId={MOROW_CROWN_EMOJI_ID} size={Math.round(size * 0.6)} />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={buildClassName(
        'morow-crown-3d',
        interactive && 'morow-crown-3d--interactive',
        className,
      )}
      style={`width:${size}px;height:${size}px;`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    />
  );
});

type StarParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  alpha: number;
};

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.quadraticCurveTo(x, y, x, y + radius);
  ctx.quadraticCurveTo(x, y, x - radius, y);
  ctx.quadraticCurveTo(x, y, x, y - radius);
  ctx.closePath();
  ctx.fill();
}

export const MorowStarParticles = memo(({
  variant,
  count = 44,
  className,
}: ParticlesProps) => {
  const canvasRef = useRef<HTMLCanvasElement>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = canvas.clientWidth || 300;
    let height = canvas.clientHeight || 190;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || width;
      height = canvas.clientHeight || height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: StarParticle[] = [];
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.25 + Math.random() * 0.72;
      particles.push({
        x: 0.5 + Math.cos(angle) * dist * 0.45,
        y: 0.5 + Math.sin(angle) * dist * 0.45,
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.008 - Math.random() * 0.018,
        size: 2.2 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        speed: 1.5 + Math.random() * 2.5,
        alpha: 0.35 + Math.random() * 0.65,
      });
    }

    const palette = getMorowCrownPalette();
    const fillStyle = variant === 'white' ? '#ffffff' : palette.accentHex;
    let rafId = 0;
    let prev = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = fillStyle;

      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < -0.08 || p.x < -0.08 || p.x > 1.08) {
          p.x = 0.2 + Math.random() * 0.6;
          p.y = 0.75 + Math.random() * 0.25;
        }
        const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * p.speed + p.phase));
        const px = p.x * width;
        const py = p.y * height;
        ctx.globalAlpha = p.alpha * twinkle;
        drawFourPointStar(ctx, px, py, p.size * (0.7 + 0.3 * twinkle));
      }
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : undefined;
    observer?.observe(canvas);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [count, variant]);

  return (
    <canvas
      ref={canvasRef}
      className={buildClassName('morow-star-particles', className)}
      aria-hidden
    />
  );
});
