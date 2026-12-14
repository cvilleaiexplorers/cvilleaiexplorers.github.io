// Blue Ridge at dusk: a particle field of the ridgelines west of Charlottesville.
// Stylized from the look of the real skyline, not surveyed terrain.
// Coordinates are in canvas-height units: x runs 0..aspect, y runs 0 (bottom)..1 (top).

(() => {
  let canvas = document.getElementById("field");
  if (!canvas) return;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const small = () => innerWidth < 760;

  const LAYERS = 6;

  // Shared terrain, mirrored in GLSL below.
  const ridgeJS = (x, d, o) => {
    const w = x * (2.4 - d * 1.1) + o;
    const n = 0.55 * Math.sin(w) + 0.25 * Math.sin(w * 2.3 + o * 1.7) +
              0.12 * Math.sin(w * 5.1 + o * 0.6) + 0.08 * Math.sin(w * 9.7 + o * 2.3);
    const s = Math.min(1.1, Math.max(0.6, state.top / 0.45));
    return (state.top - d * state.top * 0.58) + (0.09 + d * 0.105) * s * n;
  };
  const layerOffset = (l) => l * 1.913 + 0.7;

  const state = {
    time: 0, top: 0.261, sunX: 1, sunSink: 0,
    mouse: [-10, -10], mouseStrength: 0, mouseStrengthTarget: 0
  };

  function measureSun() {
    state.sunX = canvas.clientWidth / canvas.clientHeight * (small() ? 0.69 : 0.465);
    state.sunSink = document.getElementById("next-meetup").dataset.state === "date" ? -0.021 : 0.004;
    const sky = canvas.closest(".hero");
    const center = ridgeJS(state.sunX, 0, 0.7) - state.sunSink;
    sky.style.setProperty("--sun-x", state.sunX * canvas.clientHeight + "px");
    sky.style.setProperty("--sun-y", center * canvas.clientHeight + "px");
  }

  let gl = null;

  const VERT = `
    attribute vec4 a_seed;
    attribute float a_layer;
    uniform float u_top, u_aspect, u_time, u_dpr, u_size, u_sunX, u_sunSink, u_mouseStrength, u_layers;
    uniform vec2 u_mouse;
    varying vec3 v_color;
    varying float v_alpha;

    float ridge(float x, float d, float o) {
      float w = x * (2.4 - d * 1.1) + o;
      float n = 0.55 * sin(w) + 0.25 * sin(w * 2.3 + o * 1.7) + 0.12 * sin(w * 5.1 + o * 0.6) + 0.08 * sin(w * 9.7 + o * 2.3);
      float s = clamp(u_top / 0.45, 0.6, 1.1);
      return (u_top - d * u_top * 0.58) + (0.09 + d * 0.105) * s * n;
    }

    void main() {
      vec3 hazeFar = vec3(0.60, 0.73, 1.0);
      vec3 hazeNear = vec3(0.19, 0.33, 0.72);
      vec3 glow = vec3(1.0, 0.31, 0.035);
      float sunY = ridge(u_sunX, 0.0, 0.7) - u_sunSink;
      vec2 p;
      vec3 col;
      float alpha;
      float size;

      if (a_layer > u_layers + 0.5) {
        // first stars
        p = vec2(a_seed.x * u_aspect, 0.26 + a_seed.y * 0.13);
        float tw = 0.5 + 0.5 * sin(u_time * (0.5 + a_seed.z) + a_seed.w * 6.2832);
        col = vec3(0.86, 0.9, 1.0);
        alpha = (0.05 + 0.2 * tw) * a_seed.z;
        size = 1.3;
      } else if (a_layer > u_layers - 0.5) {
        // the sun, resting on the far ridge
        float ang = a_seed.x * 6.2832;
        float core = step(a_seed.z, 0.5);
        float rad = mix(0.04 + pow(a_seed.y, 1.4) * 0.4, sqrt(a_seed.y) * 0.062, core);
        p = vec2(u_sunX, sunY) + vec2(cos(ang), sin(ang) * 0.75) * rad;
        p.y += 0.002 * sin(u_time * 0.7 + a_seed.w * 6.2832);
        float hidden = step(p.y, ridge(p.x, 0.0, 0.7));
        col = mix(glow, vec3(1.0, 0.71, 0.28), core * (1.0 - a_seed.y));
        alpha = mix(0.37 * (1.0 - rad / 0.45), 0.9 * (1.0 - 0.4 * a_seed.y), core) * (1.0 - hidden);
        size = mix(1.5, 2.0, core);
      } else {
        // ridgelines, far (d = 0) to near (d = 1); haze thins below each crest
        float d = a_layer / (u_layers - 1.0);
        float o = a_layer * 1.913 + 0.7;
        float x0 = fract(a_seed.x - u_time * 0.0035 * (0.4 + d));
        p.x = x0 * (u_aspect + 0.3) - 0.15;
        float depth = pow(a_seed.y, 3.2);
        float spread = 0.03 + d * 0.22;
        p.y = ridge(p.x, d, o) - depth * spread;
        p.y += 0.003 * sin(u_time * 0.5 + a_seed.w * 6.2832 + p.x * 6.0);
        float crest = 1.0 - smoothstep(0.0, 0.25, depth);
        col = mix(hazeFar, hazeNear, d);
        col = mix(col, vec3(0.88, 0.92, 1.0), crest * 0.5 * (1.0 - d * 0.4));
        float dx = p.x - u_sunX;
        float dy = p.y - sunY;
        float sunI = exp(-(dx * dx * 4.5 + dy * dy * 28.0)) * pow(1.0 - d, 1.12);
        // Sunset light shifts from violet to peach along the distant crests.
        col = mix(col, vec3(0.75, 0.45, 0.94), smoothstep(0.0, 0.42, sunI));
        col = mix(col, vec3(1.0, 0.54, 0.28), smoothstep(0.24, 0.72, sunI));
        col = mix(col, glow, smoothstep(0.74, 1.0, sunI));
        alpha = (mix(0.42, 0.8, d) + 0.34 * sunI) * (0.3 + 0.7 * crest) * (1.0 - 0.55 * depth);
        size = mix(0.9, 1.9, d) * (0.7 + a_seed.z * 0.9);
      }

      // particles part around the pointer
      vec2 v = p - u_mouse;
      float f = u_mouseStrength * exp(-dot(v, v) / 0.01);
      p += normalize(v + vec2(1e-5)) * f * 0.05;

      v_color = col;
      v_alpha = alpha;
      gl_Position = vec4(p.x / u_aspect * 2.0 - 1.0, p.y * 2.0 - 1.0, 0.0, 1.0);
      gl_PointSize = size * u_dpr * u_size;
    }
  `;

  const FRAG = `
    precision mediump float;
    varying vec3 v_color;
    varying float v_alpha;
    void main() {
      float r = length(gl_PointCoord - 0.5);
      float a = (1.0 - smoothstep(0.08, 0.5, r)) * v_alpha;
      gl_FragColor = vec4(v_color * a, a);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function buildParticles() {
    const perLayer = small() ? 2600 : 10000;
    const counts = [];
    for (let l = 0; l < LAYERS; l++) counts.push(Math.round(perLayer * (0.6 + 0.8 * (l / (LAYERS - 1)))));
    counts.push(small() ? 1900 : 5400); // sun
    counts.push(small() ? 110 : 240);   // stars
    const total = counts.reduce((a, b) => a + b, 0);
    const data = new Float32Array(total * 5);
    let i = 0;
    counts.forEach((n, layer) => {
      for (let k = 0; k < n; k++) {
        data[i++] = Math.random();
        data[i++] = Math.random();
        data[i++] = Math.random();
        data[i++] = Math.random();
        data[i++] = layer;
      }
    });
    return { data, total };
  }

  function startGL() {
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);

    const u = {};
    ["u_top", "u_aspect", "u_time", "u_dpr", "u_size", "u_sunX", "u_sunSink",
     "u_mouseStrength", "u_layers", "u_mouse"].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));

    const buf = gl.createBuffer();
    let count = 0;
    let builtSmall = null;
    function upload() {
      const { data, total } = buildParticles();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const aSeed = gl.getAttribLocation(prog, "a_seed");
      const aLayer = gl.getAttribLocation(prog, "a_layer");
      gl.enableVertexAttribArray(aSeed);
      gl.vertexAttribPointer(aSeed, 4, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(aLayer);
      gl.vertexAttribPointer(aLayer, 1, gl.FLOAT, false, 20, 16);
      count = total;
      builtSmall = small();
    }
    upload();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    let dpr = 1;
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, small() ? 1.75 : 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (builtSmall !== small()) upload();
      measureSun();
    }

    function draw() {
      const h = canvas.clientHeight;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.u_top, state.top);
      gl.uniform1f(u.u_aspect, canvas.clientWidth / h);
      gl.uniform1f(u.u_time, state.time);
      gl.uniform1f(u.u_dpr, dpr);
      gl.uniform1f(u.u_size, small() ? 1 : 1.08);
      gl.uniform1f(u.u_sunX, state.sunX);
      gl.uniform1f(u.u_sunSink, state.sunSink);
      gl.uniform1f(u.u_mouseStrength, state.mouseStrength);
      gl.uniform1f(u.u_layers, LAYERS);
      gl.uniform2f(u.u_mouse, state.mouse[0], state.mouse[1]);
      gl.drawArrays(gl.POINTS, 0, count);
    }

    return { resize, draw };
  }

  // ---------- 2D fallback: one still frame ----------
  function startStill() {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    let dpr = 1;
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      measureSun();
    }
    function draw() {
      const W = canvas.width, H = canvas.height, aspect = W / H;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const px = (x, y) => [(x / aspect) * W, (1 - y) * H];
      const sunY = ridgeJS(state.sunX, 0, 0.7) - state.sunSink;
      for (let l = 0; l < LAYERS; l++) {
        const d = l / (LAYERS - 1), o = layerOffset(l);
        const n = small() ? 2200 : 6000;
        for (let k = 0; k < n; k++) {
          const x = Math.random() * (aspect + 0.3) - 0.15;
          const depth = Math.pow(Math.random(), 3.2);
          const y = ridgeJS(x, d, o) - depth * (0.03 + d * 0.22);
          const crest = 1 - Math.min(1, depth / 0.25);
          const dx = x - state.sunX, dy = y - sunY;
          const sunI = Math.exp(-(dx * dx * 4.5 + dy * dy * 28)) * Math.pow(1 - d, 1.12);
          const a = (0.35 + 0.30 * d + 0.2 * sunI) * (0.3 + 0.7 * crest) * (1 - 0.55 * depth);
          const tint = Math.min(1, sunI * 1.5);
          const r = Math.round((160 - 106 * d) * (1 - tint) + 255 * tint);
          const g = Math.round((190 - 90 * d) * (1 - tint) + 113 * tint);
          const b = Math.round((252 - 46 * d) * (1 - tint) + 42 * tint);
          const [X, Y] = px(x, y);
          ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
          const s = (0.74 + 0.7 * d) * dpr;
          ctx.fillRect(X, Y, s, s);
        }
      }
      for (let k = 0; k < (small() ? 620 : 1600); k++) {
        const ang = Math.random() * Math.PI * 2, rad = Math.sqrt(Math.random()) * 0.062;
        const x = state.sunX + Math.cos(ang) * rad, y = sunY + Math.sin(ang) * rad * 0.75;
        if (y < ridgeJS(x, 0, 0.7)) continue;
        const [X, Y] = px(x, y);
        ctx.fillStyle = `rgba(255,${Math.round(175 - rad * 1600)},32,0.75)`;
        ctx.fillRect(X, Y, 1.6 * dpr, 1.6 * dpr);
      }
    }
    return { resize, draw };
  }

  // A context is bound to one renderer type. Use a fresh canvas if GL fails
  // after the browser has already granted a context.
  const motion = document.getElementById("motion");
  let renderer, raf, paused = false, visible = true, last = 0;
  function frame(now) {
    if (now - last > 30) {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      state.time += dt;
      state.mouseStrength += (state.mouseStrengthTarget - state.mouseStrength) * (1 - Math.exp(-7 * dt));
      renderer.draw();
    }
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(raf);
    motion.hidden = !gl || reduceMotion.matches;
    if (!motion.hidden && !paused && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function resize() {
    if (!renderer) return;
    renderer.resize();
    renderer.draw();
  }
  function fallback() {
    if (gl) {
      const fresh = canvas.cloneNode(false);
      canvas.replaceWith(fresh);
      canvas = fresh;
      gl = null;
    }
    renderer = startStill();
    resize();
    sync();
  }
  if (!reduceMotion.matches) {
    try {
      gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
      if (gl) {
        renderer = startGL();
        canvas.addEventListener("webglcontextlost", fallback, { once: true });
      }
    } catch (err) {
      console.warn("Using the still ridgeline.", err);
    }
  }
  if (!renderer) fallback();
  else { resize(); sync(); }

  motion.addEventListener("click", () => {
    paused = !paused;
    motion.classList.toggle("paused", paused);
    motion.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
    sync();
  });
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(document.querySelector(".landscape"));
  }
  document.addEventListener("visibilitychange", sync);
  reduceMotion.addEventListener("change", sync);
  document.addEventListener("meetup-expired", resize);
  addEventListener("resize", resize);
  canvas.addEventListener("pointermove", e => {
    if (!gl || e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    state.mouse = [(e.clientX - r.left) / r.height, (r.bottom - e.clientY) / r.height];
    state.mouseStrengthTarget = 1;
  });
  canvas.addEventListener("pointerleave", () => { state.mouseStrengthTarget = 0; });
})();
