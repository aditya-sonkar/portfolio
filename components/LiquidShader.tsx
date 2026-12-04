"use client";

import React, { useEffect, useRef } from "react";

interface LiquidShaderProps {
  imageSrc?: string;
  className?: string;
}

const vertexShaderSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = (a_position + 1.0) * 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  precision highp float;

  varying vec2 v_uv;
  uniform sampler2D u_texture;
  uniform vec2 u_resolution;
  uniform vec2 u_tex_resolution;
  uniform vec2 u_mouse;
  uniform vec2 u_trail_1;
  uniform vec2 u_trail_2;
  uniform vec2 u_velocity;
  uniform float u_time;
  uniform float u_intensity;

  // Emulates CSS "object-cover" math inside shader with safety margin for live drift & parallax
  vec2 getCoverUV(vec2 uv, vec2 screenRes, vec2 texRes) {
    float screenAspect = screenRes.x / screenRes.y;
    float texAspect = texRes.x / texRes.y;
    vec2 scale = screenAspect > texAspect 
      ? vec2(1.0, texAspect / screenAspect) 
      : vec2(screenAspect / texAspect, 1.0);
    scale *= vec2(0.84, 0.80);
    return (uv - 0.5) * scale + 0.5;
  }

  // Soft circular 9-tap Vogel disk blur + chromatic split for creamy glass wake
  vec3 sampleBlurredChroma(vec2 uv, vec2 chromaOffset, float radiusX, float radiusY) {
    vec3 accR = vec3(0.0);
    vec3 accG = vec3(0.0);
    vec3 accB = vec3(0.0);

    // 9 golden-angle spiral points (zero grid artifacts, ultra-creamy blur)
    for (int i = 0; i < 9; i++) {
      float fi = float(i);
      float angle = fi * 2.3999632 + 0.4;
      float r = sqrt((fi + 0.5) / 9.0);
      vec2 disk = vec2(cos(angle) * radiusX, sin(angle) * radiusY) * r;

      accR += texture2D(u_texture, uv + disk + chromaOffset).rgb;
      accG += texture2D(u_texture, uv + disk).rgb;
      accB += texture2D(u_texture, uv + disk - chromaOffset).rgb;
    }

    return vec3(accR.r, accG.g, accB.b) / 9.0;
  }

  void main() {
    vec2 uv = getCoverUV(v_uv, u_resolution, u_tex_resolution);

    // 0. Subtle cursor parallax shift on the entire background
    vec2 parallaxOffset = (u_mouse - 0.5) * vec2(-0.022, 0.015);
    uv += parallaxOffset;

    // 1. Vertical-only live drift (columns stay locked horizontally; liquid light flows up/down inside)
    float t = u_time * 0.72;
    float verticalTide = sin(u_time * 0.50) * 0.030 + cos(u_time * 0.28) * 0.015;
    uv.y += verticalTide;

    // 2. Per-column vertical ripples inside each flute channel (strictly up/down, zero left-right drift)
    float columnWave = sin(v_uv.x * 22.0 + t * 0.9) * 0.014 + cos(v_uv.x * 11.0 - t * 0.6) * 0.010;
    float verticalRipple = sin(uv.y * 5.0 + t * 0.8) * 0.012;
    vec2 ambientFlow = vec2(0.0, columnWave + verticalRipple);

    // 3. Subtle, refined Blurry Cursor Trail + Gentle Prismatic Refraction
    vec2 cursorDisplacement = vec2(0.0);
    vec2 chromaSplit = vec2(0.0012, 0.0);
    float wakeTotal = 0.0;
    float haloTotal = 0.0;

    if (u_intensity > 0.001) {
      float aspect = u_resolution.x / u_resolution.y;

      // Head node (tight, subtle)
      vec2 d0 = v_uv - u_mouse;
      d0.x *= aspect;
      float len0 = length(d0);
      float m0 = smoothstep(0.19, 0.0, len0);
      float h0 = smoothstep(0.24, 0.09, len0) * (1.0 - smoothstep(0.10, 0.0, len0));

      // Trailing node (soft fluid wake)
      vec2 d1 = v_uv - u_trail_1;
      d1.x *= aspect;
      float len1 = length(d1);
      float m1 = smoothstep(0.22, 0.0, len1) * 0.70;
      float h1 = smoothstep(0.26, 0.10, len1) * (1.0 - smoothstep(0.11, 0.0, len1)) * 0.65;

      // Tail cloud
      vec2 d2 = v_uv - u_trail_2;
      d2.x *= aspect;
      float len2 = length(d2);
      float m2 = smoothstep(0.24, 0.0, len2) * 0.45;

      wakeTotal = clamp(max(m0, max(m1, m2)), 0.0, 1.0) * u_intensity;
      haloTotal = clamp(max(h0, h1), 0.0, 1.0) * u_intensity;

      // Continuous smooth radial lens bend (zero center pinch discontinuity)
      vec2 smoothPush0 = d0 * smoothstep(0.24, 0.0, len0) * 0.14;
      vec2 smoothPush1 = d1 * smoothstep(0.26, 0.0, len1) * 0.08;
      vec2 drag = u_velocity * wakeTotal * 0.07;

      cursorDisplacement = (smoothPush0 + smoothPush1) * u_intensity + drag;

      // Continuous prismatic RGB edge shimmer
      chromaSplit += ((d0 * haloTotal + d1 * haloTotal * 0.5) * 0.045) + (u_velocity * 0.028 * wakeTotal);
    }

    // Soft tilt-shift depth blur at bottom/top edges + subtle frosted blur inside cursor wake
    float edgeBlur = smoothstep(0.34, 0.0, v_uv.y) * 0.018 + smoothstep(0.84, 1.0, v_uv.y) * 0.008;
    float blurX = 0.0022 + edgeBlur * 0.55 + wakeTotal * 0.016;
    float blurY = 0.0065 + edgeBlur + wakeTotal * 0.020;

    vec2 finalUV = uv + ambientFlow + cursorDisplacement;
    vec3 col = sampleBlurredChroma(finalUV, chromaSplit, blurX, blurY);

    // Very faint diffusion inside the cursor wake
    col += vec3(0.010, 0.008, 0.009) * wakeTotal;

    // Slightly darker, moodier obsidian depth + luminous highlights
    col = smoothstep(0.02, 0.985, col);
    col = pow(col, vec3(1.08));
    col *= 0.89;

    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(luma), col, 1.06);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

export default function LiquidShader({
  imageSrc = "/veil.webp",
  className = "",
}: LiquidShaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let animationFrameId = 0;
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let cleanup: (() => void) | undefined;

    const init = () => {
      if (cancelled) return;
      const isMobile = window.innerWidth < 768;
      const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
      if (!gl) return;

    // Compile Shader helper
    const createShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertShader = createShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragShader = createShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertShader || !fragShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    // Setup Fullscreen Quad Buffer
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1.0, -1.0,
        1.0, -1.0,
        -1.0, 1.0,
        -1.0, 1.0,
        1.0, -1.0,
        1.0, 1.0,
      ]),
      gl.STATIC_DRAW
    );

    const aPositionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(aPositionLocation);
    gl.vertexAttribPointer(aPositionLocation, 2, gl.FLOAT, false, 0, 0);

    // Uniform Locations
    const uTextureLoc = gl.getUniformLocation(program, "u_texture");
    const uResolutionLoc = gl.getUniformLocation(program, "u_resolution");
    const uTexResolutionLoc = gl.getUniformLocation(program, "u_tex_resolution");
    const uMouseLoc = gl.getUniformLocation(program, "u_mouse");
    const uTrail1Loc = gl.getUniformLocation(program, "u_trail_1");
    const uTrail2Loc = gl.getUniformLocation(program, "u_trail_2");
    const uVelocityLoc = gl.getUniformLocation(program, "u_velocity");
    const uTimeLoc = gl.getUniformLocation(program, "u_time");
    const uIntensityLoc = gl.getUniformLocation(program, "u_intensity");

    // Texture Setup with immediate complete initialization
    const texture = gl.createTexture();
    let texWidth = 1920;
    let texHeight = 1080;

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // 1x1 initial fallback pixel (prevents incomplete texture error in WebGL)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([200, 40, 40, 255])
    );

    const uploadTexture = (img: HTMLImageElement) => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      texWidth = img.naturalWidth;
      texHeight = img.naturalHeight;

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    };

    const viewportWidth = window.innerWidth;
    const texTargetW = isMobile ? 750 : viewportWidth > 2560 ? 3840 : viewportWidth > 1920 ? 2048 : 1200;
    const resolvedSrc = imageSrc.startsWith("/")
      ? `/_next/image?url=${encodeURIComponent(imageSrc)}&w=${texTargetW}&q=75`
      : imageSrc;

    const image = new Image();
    image.onload = () => uploadTexture(image);
    image.onerror = () => {
      if (image.src !== imageSrc) image.src = imageSrc;
    };
    image.src = resolvedSrc;
    if (image.complete && image.naturalWidth > 0) {
      uploadTexture(image);
    }

    // Mouse & Inertia Tracking (multi-stage trailing glass wake)
    const targetMouse = { x: 0.5, y: 0.5 };
    const currentMouse = { x: 0.5, y: 0.5 };
    const trail1 = { x: 0.5, y: 0.5 };
    const trail2 = { x: 0.5, y: 0.5 };
    const velocity = { x: 0, y: 0 };
    const lastMouse = { x: 0.5, y: 0.5 };
    let intensity = 0.0;
    let targetIntensity = 0.0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1.0 - (e.clientY - rect.top) / rect.height; // Inverted Y for WebGL

      targetMouse.x = Math.max(0, Math.min(1, x));
      targetMouse.y = Math.max(0, Math.min(1, y));

      const deltaX = targetMouse.x - lastMouse.x;
      const deltaY = targetMouse.y - lastMouse.y;
      velocity.x = Math.max(-0.18, Math.min(0.18, velocity.x + deltaX * 0.75));
      velocity.y = Math.max(-0.18, Math.min(0.18, velocity.y + deltaY * 0.75));

      lastMouse.x = targetMouse.x;
      lastMouse.y = targetMouse.y;

      targetIntensity = Math.min(0.85, targetIntensity + Math.hypot(deltaX, deltaY) * 3.5);
    };

    const handleMouseLeave = () => {
      targetIntensity = 0.0;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);

    // Responsive Canvas Resizing matching actual canvas dimensions (no vertical stretching)
    const resizeCanvas = () => {
      const w = window.innerWidth;
      const dpr = w < 768 ? 0.5 : w > 1920 ? Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 1.25);
      const finalWidth = canvas.clientWidth || window.innerWidth || 1920;
      const finalHeight = canvas.clientHeight || window.innerHeight || 1080;

      if (canvas.width !== Math.round(finalWidth * dpr) || canvas.height !== Math.round(finalHeight * dpr)) {
        canvas.width = Math.round(finalWidth * dpr);
        canvas.height = Math.round(finalHeight * dpr);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    // Render Animation Loop with Visibility Optimization
    let isVisible = true;
    let lastDrawTime = 0;
    const startTime = performance.now();

    const drawFrame = (currentTime: number) => {
      const time = (currentTime - startTime) * 0.001;

      // Smooth inertia lerp (fluid damping + multi-stage trailing glass wake)
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.14;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.14;

      trail1.x += (currentMouse.x - trail1.x) * 0.07;
      trail1.y += (currentMouse.y - trail1.y) * 0.07;

      trail2.x += (trail1.x - trail2.x) * 0.045;
      trail2.y += (trail1.y - trail2.y) * 0.045;

      velocity.x *= 0.90;
      velocity.y *= 0.90;

      targetIntensity *= 0.945;
      intensity += (targetIntensity - intensity) * 0.12;

      const safeIntensity = intensity < 0.001 ? 0.0 : intensity;
      const safeVelX = Math.abs(velocity.x) < 0.0001 ? 0.0 : velocity.x;
      const safeVelY = Math.abs(velocity.y) < 0.0001 ? 0.0 : velocity.y;

      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uTextureLoc, 0);

      gl.uniform2f(uResolutionLoc, canvas.width, canvas.height);
      gl.uniform2f(uTexResolutionLoc, texWidth, texHeight);
      gl.uniform2f(uMouseLoc, currentMouse.x, currentMouse.y);
      gl.uniform2f(uTrail1Loc, trail1.x, trail1.y);
      gl.uniform2f(uTrail2Loc, trail2.x, trail2.y);
      gl.uniform2f(uVelocityLoc, safeVelX, safeVelY);
      gl.uniform1f(uTimeLoc, time);
      gl.uniform1f(uIntensityLoc, safeIntensity);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const render = (currentTime: number = performance.now()) => {
      if (!isVisible) return;
      if (!isMobile || currentTime - lastDrawTime >= 33) {
        lastDrawTime = currentTime;
        drawFrame(currentTime);
      }
      animationFrameId = requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = requestAnimationFrame(render);
      }
    }, { threshold: 0.05 });
    observer.observe(canvas);

    render();

      cleanup = () => {
        observer.disconnect();
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseleave", handleMouseLeave);
        window.removeEventListener("resize", resizeCanvas);

        if (program) {
          gl.deleteProgram(program);
        }
        if (positionBuffer) {
          gl.deleteBuffer(positionBuffer);
        }
        if (texture) {
          gl.deleteTexture(texture);
        }
      };
    };

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(init, { timeout: 450 });
    } else {
      timerId = setTimeout(init, 100);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
      cleanup?.();
    };
  }, [imageSrc]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none select-none ${className}`}
    />
  );
}
