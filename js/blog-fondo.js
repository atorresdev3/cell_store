/* Aurora de humo y polvo cinematográfico. Shader WebGL 1 sin dependencias. */
(() => {
    const page = document.querySelector(".blog-page");
    if (!page) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(width < 48rem)");
    const layers = [...document.querySelectorAll("[data-blog-tone]")];
    const canvas = document.createElement("canvas");
    canvas.className = "blog-aurora";
    canvas.setAttribute("aria-hidden", "true");
    canvas.hidden = true;
    page.prepend(canvas);

    /* El triángulo de pantalla llena alimenta la simulación a media resolución. */
    const vertexSource = `
        attribute vec2 aPosition;
        void main() {
            gl_Position = vec4(aPosition, 0.0, 1.0);
        }
    `;
    const fragmentSource = `
        #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
        #else
        precision mediump float;
        #endif

        uniform vec2 uSize;
        uniform vec2 uPointer;
        uniform vec2 uTrail;
        uniform float uTime;
        uniform float uEnergy;
        uniform float uTone;
        uniform float uCompact;

        /* Ruido de valor y FBM para deformar las corrientes sin texturas externas. */
        float hash(vec2 p) {
            vec3 q = fract(vec3(p.xyx) * .1031);
            q += dot(q, q.yzx + 33.33);
            return fract((q.x + q.y) * q.z);
        }

        float noise(vec2 p) {
            vec2 cell = floor(p);
            vec2 f = fract(p);
            vec2 s = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), s.x),
                mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), s.x), s.y);
        }

        float fbm(vec2 p) {
            float sum = .50 * noise(p);
            p = mat2(.87, .5, -.5, .87) * p * 2.03 + vec2(7.3, 2.1);
            sum += .26 * noise(p);
            p = mat2(.8, -.6, .6, .8) * p * 2.11 + vec2(1.7, 5.9);
            sum += .13 * noise(p);
            if (uCompact < .5) sum += .065 * noise(p * 2.07 + vec2(4.5, 8.1));
            return sum;
        }

        /* Una sola capa usa celdas grandes en móvil. Dos profundidades ganan parallax en escritorio. */
        float dust(vec2 p, float scale, vec2 drift, float time) {
            vec2 field = p * scale + drift;
            vec2 cell = floor(field);
            vec2 local = fract(field);
            float seed = hash(cell);
            vec2 point = vec2(.22 + .56 * hash(cell + 11.7), .22 + .56 * hash(cell + 6.1));
            float radius = mix(.034, .075, seed);
            float d = length(local - point);
            float glint = .57 + .43 * sin(time * .7 + seed * 38.0);
            return (1.0 - smoothstep(radius * .34, radius, d)) * step(.79, seed) * glint;
        }

        void main() {
            vec2 uv = gl_FragCoord.xy / uSize;
            vec2 aspect = vec2(uSize.x / uSize.y, 1.0);
            vec2 p = (uv - .5) * aspect;
            p.x -= min(.38, aspect.x * .14);
            float t = uTime * .061;

            /* La perturbación se concentra en un tramo entre el cursor y su estela. */
            vec2 cursor = (uv - uPointer) * aspect;
            vec2 trail = (uTrail - uPointer) * aspect;
            float s = clamp(dot(cursor, trail) / max(dot(trail, trail), .003), 0.0, 1.0);
            vec2 wake = cursor - s * trail;
            float wakeFalloff = 1.0 / (1.0 + 47.0 * dot(wake, wake));
            p += (vec2(-wake.y, wake.x) * 1.27 - trail * .47)
                * uEnergy * wakeFalloff;

            vec2 flow = p * 2.68 + vec2(t * .75, -t * .24);
            vec2 warp = vec2(fbm(flow + vec2(1.9, 3.2)), fbm(flow + vec2(5.4, 1.1)));
            float curl = fbm(flow * 1.14 + 2.76 * warp + vec2(-t * .21, t * .39));
            float folded = p.y + .23 * sin(p.x * 2.75 + warp.x * 4.1 + t)
                + .52 * (curl - .5) + p.x * .26;
            float ribbon = exp(-7.9 * abs(folded - .035));
            float echo = exp(-13.5 * abs(folded + .205 + .07 * sin(p.x * 5.2 - t)));
            float fibers = smoothstep(.23, .77, curl + (warp.y - .5) * .34);
            float plume = (ribbon + .59 * echo) * (.29 + fibers * 1.06);
            float glow = exp(-dot(p * vec2(1.03, 1.41), p * vec2(1.03, 1.41)) * 1.7);
            float colorDrive = .24 + .76 * uTone;
            float vignette = 1.0 - .59 * smoothstep(.2, .72, length((uv - .5) * vec2(1.0, .88)));
            vec3 color = vec3(.044, .043, .058) + vec3(.024, .01, .019) * glow;
            color += colorDrive * vec3(.40, .016, .055) * plume * vignette;
            color += colorDrive * vec3(.115, .014, .032) * glow * (.31 + echo * .59);

            vec2 parallax = (uPointer - .5) * uEnergy;
            vec2 particles = uv * aspect;
            float speck = dust(particles, mix(39.0, 24.0, uCompact), parallax * 1.4 + vec2(t * .23, t * .12), uTime);
            if (uCompact < .5) speck += .55 * dust(particles, 56.0, -parallax * 2.4 + vec2(-t * .12, t * .18), uTime);
            color += vec3(.34, .23, .28) * speck * .61;
            float grain = hash(gl_FragCoord.xy + floor(uTime * 6.0)) - .5;
            color = color * vignette + grain * .033;
            gl_FragColor = vec4(max(vec3(.022, .021, .029), color), 1.0);
        }
    `;

    let gl = null;
    let uniforms = null;
    let program = null;
    let buffer = null;
    let frame = 0;
    let lastDraw = 0;
    let time = 0;
    let lost = false;
    let targetTone = .8;
    let tone = targetTone;
    let width = 1;
    let height = 1;
    const pointer = { x: .74, y: .56, targetX: .74, targetY: .56, tailX: .74, tailY: .56, energy: 0, activity: 0 };

    function compile(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
        gl.deleteShader(shader);
        return null;
    }

    /* Si el dispositivo no puede compilar o crear el contexto, permanece el degradado CSS. */
    function initialize() {
        if (gl && program) return true;
        if (lost) return false;
        gl ??= canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
        if (!gl) return false;
        const vertex = compile(gl.VERTEX_SHADER, vertexSource);
        const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
        if (!vertex || !fragment) {
            if (vertex) gl.deleteShader(vertex);
            if (fragment) gl.deleteShader(fragment);
            return false;
        }

        const pipeline = gl.createProgram();
        gl.attachShader(pipeline, vertex);
        gl.attachShader(pipeline, fragment);
        gl.linkProgram(pipeline);
        gl.deleteShader(vertex);
        gl.deleteShader(fragment);
        if (!gl.getProgramParameter(pipeline, gl.LINK_STATUS)) {
            gl.deleteProgram(pipeline);
            return false;
        }
        program = pipeline;
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const attribute = gl.getAttribLocation(program, "aPosition");
        gl.enableVertexAttribArray(attribute);
        gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
        uniforms = Object.fromEntries(["uSize", "uPointer", "uTrail", "uTime", "uEnergy", "uTone", "uCompact"]
            .map((name) => [name, gl.getUniformLocation(program, name)]));
        return true;
    }

    /* Usa media resolución lógica, con un tope adicional para pantallas grandes. */
    function resize() {
        width = document.documentElement.clientWidth;
        height = innerHeight;
        if (!gl || !program || canvas.hidden) return;
        const scale = Math.min(compact.matches ? .45 : .5, Math.sqrt(650_000 / Math.max(1, width * height)));
        canvas.width = Math.max(1, Math.floor(width * scale));
        canvas.height = Math.max(1, Math.floor(height * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.uSize, canvas.width, canvas.height);
        gl.uniform1f(uniforms.uCompact, Number(compact.matches));
    }

    function readTone() {
        const reader = innerHeight * .48;
        const current = layers.findLast((layer) => layer.getBoundingClientRect().top <= reader);
        targetTone = current ? Number(current.dataset.blogTone) : .83;
    }

    /* Lerps separados para el cursor, su cola y el nivel de rojo del capítulo visible. */
    function draw(now) {
        if (document.hidden || motion.matches || lost) {
            sync();
            return;
        }
        const period = compact.matches ? 43 : 32;
        if (!lastDraw || now - lastDraw >= period) {
            const delta = lastDraw ? Math.min(.105, (now - lastDraw) / 1000) : .033;
            lastDraw = now;
            time += delta;
            const mix = (rate) => 1 - Math.exp(-delta * rate);
            pointer.x += (pointer.targetX - pointer.x) * mix(8);
            pointer.y += (pointer.targetY - pointer.y) * mix(8);
            pointer.tailX += (pointer.x - pointer.tailX) * mix(3.3);
            pointer.tailY += (pointer.y - pointer.tailY) * mix(3.3);
            pointer.activity *= Math.exp(-delta * 2.25);
            pointer.energy += (pointer.activity - pointer.energy) * mix(5.5);
            tone += (targetTone - tone) * mix(2.3);
            gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
            gl.uniform2f(uniforms.uTrail, pointer.tailX, pointer.tailY);
            gl.uniform1f(uniforms.uTime, time);
            gl.uniform1f(uniforms.uEnergy, pointer.energy);
            gl.uniform1f(uniforms.uTone, tone);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        frame = requestAnimationFrame(draw);
    }

    function sync() {
        cancelAnimationFrame(frame);
        frame = 0;
        lastDraw = 0;
        page.toggleAttribute("data-blog-paused", document.hidden);
        if (motion.matches || lost) {
            canvas.hidden = true;
            return;
        }
        if (document.hidden || !initialize()) return;
        canvas.hidden = false;
        resize();
        readTone();
        frame = requestAnimationFrame(draw);
    }

    /* Entrada en pasivo para arrastrar el humo sin interceptar el scroll ni el carrusel. */
    function aim(x, y) {
        if (!frame) return;
        pointer.targetX = x / Math.max(1, width);
        pointer.targetY = 1 - y / Math.max(1, height);
        pointer.activity = 1;
    }

    window.addEventListener("pointermove", (event) => {
        if (event.isPrimary && event.pointerType !== "touch") aim(event.clientX, event.clientY);
    }, { passive: true });
    window.addEventListener("touchmove", (event) => {
        if (event.touches.length === 1) aim(event.touches[0].clientX, event.touches[0].clientY);
    }, { passive: true });

    let toneFrame = 0;
    window.addEventListener("scroll", () => {
        if (!frame || toneFrame) return;
        toneFrame = requestAnimationFrame(() => {
            toneFrame = 0;
            readTone();
        });
    }, { passive: true });
    window.addEventListener("resize", () => { resize(); readTone(); }, { passive: true });
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        lost = true;
        program = buffer = uniforms = null;
        sync();
    });
    canvas.addEventListener("webglcontextrestored", () => {
        lost = false;
        sync();
    });
    sync();
})();
