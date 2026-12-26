// The flame on the match, drawn by the graphics card. startFlame(canvas) returns a function that puts it out.
(() => {
  const SHADER = `
    precision highp float;
    uniform vec2 size; uniform float time, age;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    float cloud(vec2 p) { return noise(p) * .6 + noise(p * 2.1 + 7.) * .28 + noise(p * 4.3 + 3.) * .12; }
    void main() {
      // 1 unit = 100 px; the match head is at (0, 0) and y points up
      vec2 p = (gl_FragCoord.xy / size) * vec2(1.8, 2.6) - vec2(.9, .34);
      float flare = exp(-age * 4.2), grow = 1. - exp(-age * 16.);
      float height = (1.38 + .16 * noise(vec2(time * 2.3, 1.)) + .1 * noise(vec2(time * 6.1, 5.)) + .55 * flare) * grow;
      float t = (p.y + .17) / (height + .17);
      float up = smoothstep(.12, 1., t);
      // Hot air pulls the flame about, more towards the tip
      p.x += (cloud(vec2(p.y * 1.5 - time * 2.6, time * .35)) - .5) * (.42 + flare) * up * up;
      p.x += (cloud(vec2(p.x * 5. + 9., p.y * 4.2 - time * 5.)) - .5) * (.075 + .5 * flare) * (.25 + up);
      float c = clamp(t, 0., 1.);
      float width = (.41 + .42 * flare) * pow(c, .42) * pow(1. - c, .78) * 1.32 + .0001;
      float d = abs(p.x) / width;
      float soft = mix(.16, .5, up);
      float body = (1. - smoothstep(1. - soft, 1.02, d)) * step(0., t) * step(t, 1.);
      float inside = clamp(1. - d * d, 0., 1.);
      // Hottest in the middle, above the head
      float heat = inside * smoothstep(.02, .34, t) * (1. - .62 * smoothstep(.55, 1., t));
      heat = clamp(heat * 1.02 + flare * .7 * inside, 0., 1.);
      vec3 color = mix(vec3(.93, .25, .02), vec3(1., .52, .05), smoothstep(0., .22, heat));
      color = mix(color, vec3(1., .78, .2), smoothstep(.18, .5, heat));
      color = mix(color, vec3(1., .95, .66), smoothstep(.5, .92, heat));
      color = mix(color, vec3(1., 1., .95), smoothstep(.93, 1.05, heat));
      float alpha = body * mix(.62, 1., smoothstep(.08, .5, heat));
      // Around the head the flame is thin and see-through, with a blue rim underneath
      float low = 1. - smoothstep(.06, .27, t);
      alpha *= 1. - low * .62 * (1. - flare);
      float blue = low * smoothstep(.25, .95, d) * body * (1. - flare);
      color = mix(color, vec3(.16, .36, 1.), blue * .9);
      alpha = max(alpha, blue * .42);
      gl_FragColor = vec4(color * alpha, alpha);
    }`;

  window.startFlame = (canvas) => {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true });
    if (!gl) return () => {};
    const add = (program, type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); };
    const program = gl.createProgram();
    add(program, gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0, 1); }');
    add(program, gl.FRAGMENT_SHADER, SHADER);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const spot = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(spot);
    gl.vertexAttribPointer(spot, 2, gl.FLOAT, false, 0, 0);
    const set = (name) => gl.getUniformLocation(program, name), time = set('time'), age = set('age');
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(set('size'), canvas.width, canvas.height);
    const start = performance.now();
    let frame = 0;
    const draw = () => {
      const s = (performance.now() - start) / 1000;
      gl.uniform1f(time, s + 20);
      gl.uniform1f(age, s);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(frame); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
  };
})();
