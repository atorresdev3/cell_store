/* Luz, materiales y sombra del visor. Todo el estudio se dibuja localmente en WebGL. */
const BLOG_IPHONE_STUDIO = (() => {
    const coordinates = `
        uniform vec3 uPose;
        uniform vec3 uLight;
        uniform vec3 uLightRight;
        uniform vec3 uLightUp;

        vec3 orbit(vec3 point) {
            float cy = cos(uPose.x), sy = sin(uPose.x);
            float cp = cos(uPose.y), sp = sin(uPose.y);
            float cr = cos(uPose.z), sr = sin(uPose.z);
            point = vec3(cy * point.x + sy * point.z, point.y, cy * point.z - sy * point.x);
            point = vec3(point.x, cp * point.y - sp * point.z, sp * point.y + cp * point.z);
            return vec3(cr * point.x - sr * point.y, sr * point.x + cr * point.y, point.z);
        }

        vec3 toLight(vec3 point) {
            return vec3(dot(point, uLightRight) / 1.88, dot(point, uLightUp) / 1.88, -dot(point, uLight) / 2.4);
        }
    `;
    const precision = `
        #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
        #else
        precision mediump float;
        #endif
    `;
    const shadowVertex = `
        attribute vec3 aPosition;
        attribute vec3 aMaterial;
        varying vec3 vLocal;
        varying float vKind;
        ${coordinates}

        void main() {
            vLocal = aPosition;
            vKind = aMaterial.z;
            gl_Position = vec4(toLight(orbit(aPosition)), 1.0);
        }
    `;
    const shadowFragment = `
        ${precision}
        varying vec3 vLocal;
        varying float vKind;
        ${BLOG_IPHONE_MESH.openings}

        void main() {
            if (chassisBase(vLocal, vKind) && portDistance(vLocal) < 0.0) discard;
            float farDepth = clamp(gl_FragCoord.z, 0.0, .9999);
            vec2 encoded = fract(farDepth * vec2(1.0, 255.0));
            encoded.x -= encoded.y / 255.0;
            gl_FragColor = vec4(encoded, 0.0, 1.0);
        }
    `;

    const vertex = `
        attribute vec3 aPosition;
        attribute vec3 aNormal;
        attribute vec2 aUv;
        attribute vec3 aColor;
        attribute vec3 aMaterial;
        uniform float uAspect;
        uniform float uFloor;
        uniform float uZoom;
        varying vec3 vLocal;
        varying vec3 vWorld;
        varying vec3 vNormal;
        varying vec2 vUv;
        varying vec3 vColor;
        varying vec3 vMaterial;
        varying vec3 vShadow;
        ${coordinates}

        void main() {
            vLocal = aPosition;
            if (aMaterial.z > 6.5) {
                vWorld = vec3(aPosition.x, uFloor, aPosition.z);
                vNormal = vec3(0.0, 1.0, 0.0);
            } else {
                vWorld = orbit(aPosition);
                vNormal = orbit(aNormal);
            }
            vUv = aUv;
            vColor = aColor;
            vMaterial = aMaterial;
            vShadow = toLight(vWorld) * .5 + .5;

            vec3 eye = vWorld - vec3(0.0, .29, 4.0);
            float distance = -dot(eye, vec3(0.0, .085, .996381));
            float vertical = dot(eye, vec3(0.0, .996381, -.085));
            /* Planos de recorte próximos al estudio para conservar el detalle de las juntas. */
            gl_Position = vec4(vec2(eye.x / uAspect, vertical) * 3.31 * uZoom,
                distance * 1.411348 - 3.496454, distance);
        }
    `;
    const fragment = `
        ${precision}
        uniform vec3 uLight;
        uniform sampler2D uShadow;
        uniform sampler2D uAppleMark;
        uniform float uShadowStep;
        uniform float uShadowEnabled;
        uniform float uFootprint;
        varying vec3 vLocal;
        varying vec3 vWorld;
        varying vec3 vNormal;
        varying vec2 vUv;
        varying vec3 vColor;
        varying vec3 vMaterial;
        varying vec3 vShadow;
        ${BLOG_IPHONE_MESH.openings}

        float sampleShadow(vec2 at, float depth) {
            vec2 pixels = texture2D(uShadow, at).rg;
            return step(depth, dot(pixels, vec2(1.0, 1.0 / 255.0)));
        }

        /* Filtra el mapa de profundidad con una penumbra más amplia en el suelo. */
        float visibility(float slope, float blur) {
            if (uShadowEnabled < .5 || any(lessThan(vShadow, vec3(.011))) || any(greaterThan(vShadow, vec3(.989)))) return 1.0;
            float depth = vShadow.z - (.00132 + (1.0 - slope) * .0022);
            vec2 uv = vShadow.xy;
            float s = uShadowStep * blur;
            return (
                sampleShadow(uv, depth) * 2.0
                + sampleShadow(uv + vec2(.87, .4) * s, depth)
                + sampleShadow(uv + vec2(-.87, -.4) * s, depth)
                + sampleShadow(uv + vec2(-.37, .93) * s, depth)
                + sampleShadow(uv + vec2(.37, -.93) * s, depth)
                + sampleShadow(uv + vec2(1.62, -.87) * s, depth)
                + sampleShadow(uv + vec2(-1.35, .97) * s, depth)
            ) * .125;
        }

        float softbox(vec3 ray, vec3 axis, vec2 halfSize, float softness) {
            vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), axis));
            vec3 up = cross(axis, side);
            vec2 offset = abs(vec2(dot(ray, side), dot(ray, up)));
            vec2 edge = 1.0 - smoothstep(halfSize, halfSize + softness, offset);
            return edge.x * edge.y * smoothstep(.25, .8, dot(ray, axis));
        }

        float noise(vec2 p) {
            vec2 q = fract(p * vec2(.1031, .11369));
            q += dot(q, q.yx + 19.19);
            return fract(q.x * q.y);
        }

        /* La pantalla tiene arte propio, inspirado en láminas de metal curvadas. */
        vec3 wallpaper(vec2 uv) {
            vec2 p = vec2(1.0 - uv.x, uv.y);
            float twist = .31 * sin(p.y * 4.25 - 1.68) + .13 * cos(p.y * 8.9 + .28);
            float fold = p.x - twist - .34;
            float broad = exp(-5.3 * abs(fold + .05));
            float crease = exp(-67.0 * abs(fold - .12));
            float edge = exp(-26.0 * abs(fold + .24 + p.y * .07));
            float curve = p.y + .33 * cos(p.x * 3.8) - .22 * p.x;
            float crossing = exp(-15.0 * abs(curve - .79));
            vec3 wine = vec3(.025, .010, .028);
            wine += vec3(.29, .072, .108) * broad * (.45 + .55 * p.y);
            wine += vec3(.48, .255, .302) * crease * (.55 + .45 * p.y);
            wine += vec3(.326, .115, .168) * edge;
            wine += vec3(.40, .285, .292) * crossing * smoothstep(.22, .86, p.x);
            return wine * (.82 + .26 * p.y);
        }

        vec3 lens(vec3 reflected, float facing, float soft, float shine) {
            vec2 uv = vUv - .5;
            float radius = length(uv) * 2.0;
            float angle = atan(uv.y, uv.x + .00001);
            float rim = exp(-89.0 * abs(radius - .885));
            float outer = exp(-52.0 * abs(radius - .704));
            float inner = exp(-57.0 * abs(radius - .433));
            float aperture = 1.0 - smoothstep(.26, .43, radius + .023 * cos(angle * 7.0));
            float ringSheen = .47 + .53 * cos(angle + 1.84);
            float panel = softbox(reflected, uLight, vec2(.063, .14), .10);
            float coating = exp(-18.0 * length(uv - vec2(-.09, .10))) * (.38 + .62 * facing);
            vec3 color = vec3(.006, .006, .012) + aperture * vec3(.006, .012, .020);
            color += (outer + inner * .74) * vec3(.018, .025, .062) * (.42 + ringSheen * .55);
            color += rim * vec3(.039, .029, .056) * ringSheen;
            color += coating * vec3(.047, .094, .142) * .51;
            color += panel * vec3(.16, .20, .255) * (.58 + .42 * shine);
            color += soft * vec3(.055, .033, .059);
            return color;
        }

        void main() {
            float kind = vMaterial.z;
            if (kind > 6.5) {
                vec2 p = vWorld.xz;
                float fade = 1.0 - smoothstep(.28, 1.14, length(p * vec2(.77, .96)));
                if (fade < .002) discard;
                float pool = exp(-dot(p * vec2(.92, 1.36), p * vec2(.92, 1.36)) * 1.65);
                vec2 contact = p * vec2(uFootprint, 3.1);
                float ambient = exp(-dot(contact, contact) * 1.25);
                float shadowWeight = (1.0 - visibility(1.0, 5.8)) * fade;
                float alpha = clamp((pool * .18 + ambient * .24 + shadowWeight * .39) * fade, 0.0, .73);
                vec3 floorColor = mix(vec3(.24, .141, .172), vec3(.046, .027, .041), min(1.0, shadowWeight * .86 + ambient * .54));
                gl_FragColor = vec4(floorColor * alpha, alpha);
                return;
            }

            float opening = .1;
            if (chassisBase(vLocal, kind)) {
                opening = portDistance(vLocal);
                if (opening < 0.0) discard;
            }
            vec3 normal = normalize(vNormal);
            vec3 view = normalize(vec3(0.0, .29, 4.0) - vWorld);
            vec3 reflected = reflect(-view, normal);
            float facing = max(0.0, dot(normal, view));
            float lit = max(0.0, dot(normal, uLight));
            float diffuseShadow = visibility(lit, 1.04);
            bool ceramic = kind > .5 && kind < 1.5;
            float mark = 0.0;
            if (ceramic) {
                /* Proyecta la manzana sobre el cristal en coordenadas del teléfono. */
                vec2 markUv = vec2(vLocal.x, -.263 - vLocal.y) / .255 + .5;
                mark = texture2D(uAppleMark, markUv).a;
            }
            float rough = mix(vMaterial.x, .23, mark);
            float metal = mix(vMaterial.y, .53, mark);
            float softness = .085 + rough * .26;
            vec3 rimLight = normalize(vec3(.92, .19, -.35));
            vec3 fillLight = normalize(vec3(.54, .40, .74));
            vec3 keyPanel = normalize(uLight * 4.2 - vWorld);
            vec3 rimPanel = normalize(rimLight * 3.6 + vec3(0.0, .47, 0.0) - vWorld);
            float soft = softbox(reflected, keyPanel, vec2(.23, .43), softness);
            float strip = softbox(reflected, rimPanel, vec2(.085, .62), softness);
            float fill = softbox(reflected, fillLight, vec2(.19, .30), softness);
            float skim = softbox(reflected, normalize(vec3(.08, .29, 1.0)), vec2(.085, .47), .087 + rough * .17);

            if (kind > 2.5 && kind < 3.5) {
                vec3 art = pow(wallpaper(vUv), vec3(2.2)) * (.79 + facing * .35);
                art += soft * vec3(.052, .034, .055) + strip * vec3(.015, .012, .023) + skim * vec3(.018, .014, .018);
                gl_FragColor = vec4(pow(clamp(art, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
                return;
            }
            if (kind > 3.5 && kind < 4.5) {
                vec3 optic = lens(reflected, facing, soft, diffuseShadow);
                gl_FragColor = vec4(pow(clamp(optic, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
                return;
            }

            vec3 base = pow(mix(vColor, vec3(.157, .086, .116), mark), vec3(2.2));
            float shimmer = noise(floor(vUv * vec2(420.0, 670.0))) - .5;
            float matte = ceramic ? mix(1.0, .20, mark) : .52;
            float temperature = .77 + vLocal.y * .10 + vWorld.y * .072;
            float edgeOcclusion = smoothstep(.0, .13, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
            float ao = .84 + .16 * edgeOcclusion;
            vec3 ambient = vec3(.42, .365, .39) + (.03 + max(normal.y, 0.0) * .06);
            vec3 direct = vec3(1.24, 1.08, 1.035) * lit * (.22 + .78 * diffuseShadow);
            vec3 bounce = vec3(.43, .245, .288) * max(0.0, dot(normal, rimLight));
            vec3 color = base * (ambient + direct + bounce) * (1.0 - metal * .54) * ao * temperature;

            float fresnel = pow(1.0 - facing, 4.2);
            vec3 reflectance = mix(vec3(.034), .054 + base * .54, metal);
            vec3 environment = vec3(1.35, 1.05, 1.12) * soft * (1.0 - rough * .50)
                + vec3(1.75, 1.05, 1.20) * strip * (1.0 - rough * .52)
                + vec3(.49, .36, .48) * fill
                + vec3(1.03, .70, .80) * skim * (.30 + metal * .66)
                + vec3(.34, .19, .23) * fresnel;
            color += environment * reflectance * (1.0 + fresnel * .42) * (.76 + .24 * diffuseShadow);
            color += base * shimmer * .064 * matte;
            color += (1.0 - smoothstep(.0004, .0031, opening)) * vec3(.041, .024, .031) * (.45 + .55 * lit);
            if (kind > 4.5 && kind < 5.5) {
                float radius = length(vUv - .5) * 2.0;
                float pearl = (1.0 - smoothstep(.15, .69, radius)) * .26;
                float texture = .024 * cos(91.0 * radius);
                color += vec3(.65, .64, .62) * (.17 + pearl + texture) + soft * .15;
            }
            gl_FragColor = vec4(pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
        }
    `;

    let mesh = null;
    const normalize = (v) => {
        const length = Math.hypot(...v);
        return v.map((axis) => axis / length);
    };
    const cross = ([ax, ay, az], [bx, by, bz]) => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];

    function makeProgram(gl, vertexSource, fragmentSource) {
        function part(type, source) {
            const shader = gl.createShader(type);
            if (!shader) return null;
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
            gl.deleteShader(shader);
            return null;
        }
        const vs = part(gl.VERTEX_SHADER, vertexSource);
        const fs = part(gl.FRAGMENT_SHADER, fragmentSource);
        const program = vs && fs ? gl.createProgram() : null;
        if (program) {
            gl.attachShader(program, vs);
            gl.attachShader(program, fs);
            gl.linkProgram(program);
        }
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        if (!program || gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
        gl.deleteProgram(program);
        return null;
    }

    /* El mapa se guarda en dos canales para funcionar también en WebGL 1 sin extensiones. */
    function createShadowMap(gl, size) {
        const color = gl.createTexture();
        if (!color) return null;
        gl.bindTexture(gl.TEXTURE_2D, color);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        const frame = gl.createFramebuffer();
        const depth = gl.createRenderbuffer();
        if (frame && depth) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
            gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
            gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, size, size);
            gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
            const acceptsDepth = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.bindRenderbuffer(gl.RENDERBUFFER, null);
            if (acceptsDepth) return { size, color, frame };
        }
        if (frame) gl.deleteFramebuffer(frame);
        if (depth) gl.deleteRenderbuffer(depth);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 0, 0, 255]));
        return { size: 1, color, frame: null };
    }

    /* Convierte el ícono de Bootstrap Icons en una máscara local con bordes suavizados. */
    function createAppleMark(gl) {
        const mask = document.createElement("canvas");
        mask.width = mask.height = 128;
        const context = mask.getContext("2d");
        if (!context || typeof Path2D === "undefined") return null;
        const silhouette = new Path2D(`
            M11.182.008 C11.148-.03 9.923.023 8.857 1.18 c-1.066 1.156-.902 2.482-.878 2.516
            s1.52.087 2.475-1.258 .762-2.391.728-2.43
            m3.314 11.733 c-.048-.096-2.325-1.234-2.113-3.422 s1.675-2.789 1.698-2.854
            -.597-.79-1.254-1.157 a3.7 3.7 0 0 0-1.563-.434 c-.108-.003-.483-.095-1.254.116
            -.508.139-1.653.589-1.968.607 -.316.018-1.256-.522-2.267-.665
            -.647-.125-1.333.131-1.824.328 -.49.196-1.422.754-2.074 2.237
            -.652 1.482-.311 3.83-.067 4.56 s.625 1.924 1.273 2.796
            c.576.984 1.34 1.667 1.659 1.899 s1.219.386 1.843.067
            c.502-.308 1.408-.485 1.766-.472 .357.013 1.061.154 1.782.539
            .571.197 1.111.115 1.652-.105 .541-.221 1.324-1.059 2.238-2.758 q.52-1.185.473-1.282
        `);
        context.setTransform(7.5, 0, 0, 7.5, 4, 4);
        context.fill(silhouette);

        const texture = gl.createTexture();
        if (!texture) return null;
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.activeTexture(gl.TEXTURE0);
        return texture;
    }

    function create(canvas) {
        const gl = canvas.getContext("webgl", {
            alpha: true, depth: true, antialias: true, powerPreference: "low-power", premultipliedAlpha: true,
        });
        if (!gl) return null;
        const main = makeProgram(gl, vertex, fragment);
        const shadow = makeProgram(gl, shadowVertex, shadowFragment);
        const shadowMap = createShadowMap(gl, matchMedia("(width < 48rem)").matches ? 320 : 512);
        const buffer = gl.createBuffer();
        if (!main || !shadowMap || !buffer || !createAppleMark(gl)) return null;

        mesh ??= BLOG_IPHONE_MESH.build();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.DITHER);
        const fields = [
            ["aPosition", 3, 0], ["aNormal", 3, 3], ["aUv", 2, 6], ["aColor", 3, 8], ["aMaterial", 3, 11],
        ];
        const stride = BLOG_IPHONE_MESH.stride * Float32Array.BYTES_PER_ELEMENT;
        function pipeline(program, names) {
            const uniforms = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));
            const attributes = fields.map(([name, size, offset]) => [gl.getAttribLocation(program, name), size, offset])
                .filter(([location]) => location >= 0);
            return { program, uniforms, attributes };
        }
        const global = ["uPose", "uLight", "uLightRight", "uLightUp"];
        const lit = pipeline(main, [...global, "uShadow", "uShadowEnabled", "uShadowStep", "uAspect", "uFloor", "uFootprint", "uZoom"]);
        const cast = shadow && shadowMap.frame ? pipeline(shadow, global) : null;
        gl.useProgram(main);
        gl.uniform1i(gl.getUniformLocation(main, "uAppleMark"), 1);
        let ratio = 1;
        let enabled = new Set();
        function use(pass, pose, source, right, up) {
            gl.useProgram(pass.program);
            const active = new Set(pass.attributes.map(([location]) => location));
            for (const location of enabled) if (!active.has(location)) gl.disableVertexAttribArray(location);
            for (const [location, size, offset] of pass.attributes) {
                gl.enableVertexAttribArray(location);
                gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset * Float32Array.BYTES_PER_ELEMENT);
            }
            enabled = active;
            gl.uniform3fv(pass.uniforms.uPose, pose);
            gl.uniform3fv(pass.uniforms.uLight, source);
            gl.uniform3fv(pass.uniforms.uLightRight, right);
            gl.uniform3fv(pass.uniforms.uLightUp, up);
        }

        function resize(width, height) {
            ratio = width / height;
            const pixelBudget = width < 360 ? 255_000 : 410_000;
            const scale = Math.min(devicePixelRatio || 1, 1.7, Math.sqrt(pixelBudget / (width * height)));
            const w = Math.max(1, Math.floor(width * scale));
            const h = Math.max(1, Math.floor(height * scale));
            if (canvas.width !== w) canvas.width = w;
            if (canvas.height !== h) canvas.height = h;
        }

        /* La sombra sigue a la luz y a la pose. El plano acompaña al punto más bajo del chasis. */
        function draw(pose, lightX, lightY) {
            const [yaw, pitch, roll] = pose;
            const source = normalize([-.63 + lightX * .71, .73 + lightY * .30, .82]);
            const right = normalize(cross([0, 1, 0], source));
            const up = cross(source, right);
            const i = Math.sin(yaw), j = Math.cos(yaw);
            const p = Math.sin(pitch), q = Math.cos(pitch);
            const r = Math.sin(roll), s = Math.cos(roll);
            const extent = Math.abs(j * r + i * p * s) * BLOG_IPHONE_MESH.width * .5
                + Math.abs(q * s) * BLOG_IPHONE_MESH.height * .5
                + Math.abs(i * r - j * p * s) * (BLOG_IPHONE_MESH.depth * .5 + .038);
            const floor = -extent - .034;

            if (cast) {
                gl.bindFramebuffer(gl.FRAMEBUFFER, shadowMap.frame);
                gl.viewport(0, 0, shadowMap.size, shadowMap.size);
                gl.clearColor(1, 0, 0, 1);
                gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
                use(cast, pose, source, right, up);
                gl.drawArrays(gl.TRIANGLES, 0, mesh.phoneCount);
            }
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            use(lit, pose, source, right, up);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, shadowMap.color);
            gl.uniform1i(lit.uniforms.uShadow, 0);
            gl.uniform1f(lit.uniforms.uShadowEnabled, Number(Boolean(cast)));
            gl.uniform1f(lit.uniforms.uShadowStep, 1 / shadowMap.size);
            gl.uniform1f(lit.uniforms.uAspect, ratio);
            gl.uniform1f(lit.uniforms.uFloor, floor);
            gl.uniform1f(lit.uniforms.uFootprint, 1.58 + Math.abs(i) * .82);
            const baseZoom = Math.max(0, Math.min(1, (Math.abs(pitch) - .79) / .82));
            gl.uniform1f(lit.uniforms.uZoom, 1 + baseZoom * baseZoom * .22);
            gl.depthMask(false);
            gl.drawArrays(gl.TRIANGLES, mesh.phoneCount, 6);
            gl.depthMask(true);
            gl.drawArrays(gl.TRIANGLES, 0, mesh.phoneCount);
        }

        return { resize, draw };
    }

    return { create };
})();
