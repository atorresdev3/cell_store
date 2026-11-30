/* Geometría del teléfono y del suelo del visor. Las unidades conservan la proporción del equipo. */
const BLOG_IPHONE_MESH = (() => {
    const width = .94;
    const height = width * 163.4 / 78;
    const depth = width * 8.75 / 78;
    const rear = depth / 2;
    const bottom = -height / 2;
    const vents = [-.324, -.285, -.246, -.207, -.168, .191, .230, .269, .308];
    const screws = [-.111, .113];
    const stride = 14;
    const identity = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const baseFrame = [[1, 0, 0], [0, 0, 1], [0, -1, 0]];

    /* Tanto la pasada de luz como la de sombra perforan las mismas aberturas. */
    const openings = `
        float portDistance(vec3 p) {
            vec2 bounds = abs(p.xz) - vec2(.065, .0065);
            float gap = length(max(bounds, 0.0)) + min(max(bounds.x, bounds.y), 0.0) - .0105;
            ${vents.map((x) => `gap = min(gap, length(p.xz - vec2(${x.toFixed(4)}, 0.0)) - .0105);`).join("\n")}
            ${screws.map((x) => `gap = min(gap, length(p.xz - vec2(${x.toFixed(4)}, 0.0)) - .0070);`).join("\n")}
            return gap;
        }

        bool chassisBase(vec3 p, float kind) {
            return kind < .5 && p.y <= ${(bottom + .0013).toFixed(6)};
        }
    `;

    function material(hex, roughness, metal, kind = 2) {
        const channels = [0, 2, 4].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255);
        return [...channels, roughness, metal, kind];
    }

    function build() {
        const vertices = [];
        const chassis = material("4d2b35", .33, .77, 0);
        const rearShoulder = material("4a2832", .39, .47);
        const polished = material("734453", .23, .86);
        const button = material("67404a", .32, .77);
        const seam = material("24161c", .58, .16);
        const ceramic = material("412630", .5, .13, 1);
        const plateau = material("52313b", .41, .42);
        const plateauEdge = material("4d2b35", .33, .77);
        const cameraWall = material("55313d", .28, .72);
        const retainingRing = material("3b2631", .31, .61);
        const glass = material("181822", .16, .12, 4);
        const blackGlass = material("110e15", .22, .06);
        const black = material("0c0b11", .53, .06);
        const display = material("1c101a", .18, .08, 3);
        const flash = material("c5bdad", .34, .14, 5);
        const sensor = material("201922", .28, .38);

        /* Un marco local permite modelar los botones y el conector sobre el canto. */
        function point(x, y, z, nx, ny, nz, u, v, coat, center, axes) {
            if (axes !== identity) {
                const [a, b, c] = axes;
                vertices.push(
                    center[0] + a[0] * x + b[0] * y + c[0] * z,
                    center[1] + a[1] * x + b[1] * y + c[1] * z,
                    center[2] + a[2] * x + b[2] * y + c[2] * z,
                    a[0] * nx + b[0] * ny + c[0] * nz,
                    a[1] * nx + b[1] * ny + c[1] * nz,
                    a[2] * nx + b[2] * ny + c[2] * nz,
                    u, v, ...coat,
                );
            } else {
                vertices.push(center[0] + x, center[1] + y, center[2] + z, nx, ny, nz, u, v, ...coat);
            }
        }

        /* Los biseles curvos unen cada cara con el metal sin quiebres en los reflejos. */
        function slab(w, h, d, radius, center, coat, {
            front = coat, back = front, bevel = .02, axes = identity, detail = 7,
        } = {}) {
            radius = Math.min(radius, Math.min(w, h) / 2);
            const round = Math.min(bevel, d * .46, radius * .74);
            const outline = [];
            for (let corner = 0; corner < 4; corner += 1) {
                const x = (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - radius);
                const y = (corner < 2 ? 1 : -1) * (h / 2 - radius);
                for (let step = 0; step <= detail; step += 1) {
                    const angle = (corner + step / detail) * Math.PI / 2;
                    const nx = Math.cos(angle);
                    const ny = Math.sin(angle);
                    outline.push({ x: x + nx * radius, y: y + ny * radius, nx, ny });
                }
            }
            const bevelSteps = d > .018 ? 5 : 3;
            const rings = [];
            for (const sign of [-1, 1]) {
                for (let i = 0; i <= bevelSteps; i += 1) {
                    const step = sign < 0 ? bevelSteps - i : i;
                    const theta = step / bevelSteps * Math.PI / 2;
                    rings.push({
                        z: sign * (d / 2 - round + round * Math.sin(theta)),
                        inset: round * (1 - Math.cos(theta)),
                        side: Math.cos(theta),
                        normal: sign * Math.sin(theta),
                    });
                }
            }

            function corner(p, ring, surface) {
                const x = p.x - p.nx * ring.inset;
                const y = p.y - p.ny * ring.inset;
                point(x, y, ring.z, p.nx * ring.side, p.ny * ring.side, ring.normal,
                    x / w + .5, y / h + .5, surface, center, axes);
            }

            for (let i = 0; i < outline.length; i += 1) {
                const a = outline[i];
                const b = outline[(i + 1) % outline.length];
                for (let j = 1; j < rings.length; j += 1) {
                    const lower = rings[j - 1];
                    const upper = rings[j];
                    corner(a, lower, coat); corner(b, lower, coat); corner(b, upper, coat);
                    corner(a, lower, coat); corner(b, upper, coat); corner(a, upper, coat);
                }
                const first = rings[0];
                const last = rings.at(-1);
                point(0, 0, first.z, 0, 0, -1, .5, .5, back, center, axes);
                corner(b, first, back); corner(a, first, back);
                point(0, 0, last.z, 0, 0, 1, .5, .5, front, center, axes);
                corner(a, last, front); corner(b, last, front);
            }
        }

        /* Los perfiles de revolución dan una altura y curvatura distintas a cada anillo. */
        function lathe(x, y, distance, radius, profile, coats) {
            const sides = 48;
            const center = [x, y, distance];
            for (let row = 1; row < profile.length; row += 1) {
                const a = profile[row - 1];
                const b = profile[row];
                const dr = b[0] - a[0];
                const dz = b[1] - a[1];
                const norm = Math.hypot(dr, dz) || 1;
                const coat = coats[row - 1] ?? coats.at(-1);
                for (let sector = 0; sector < sides; sector += 1) {
                    const angle = sector * Math.PI * 2 / sides;
                    const next = (sector + 1) * Math.PI * 2 / sides;
                    function emit(edge, theta) {
                        const nx = Math.cos(theta);
                        const ny = Math.sin(theta);
                        const r = edge[0];
                        point(nx * r, ny * r, edge[1], nx * dz / norm, ny * dz / norm, -dr / norm,
                            nx * r / (radius * 2) + .5, ny * r / (radius * 2) + .5, coat, center, identity);
                    }
                    emit(a, angle); emit(a, next); emit(b, next);
                    emit(a, angle); emit(b, next); emit(b, angle);
                }
            }
        }

        function lens(x, y, radius) {
            const z = rear + .028;
            lathe(x, y, z, radius, [
                [radius * .93, 0], [radius, .007], [radius, .023], [radius * .97, .035],
                [radius * .916, .041], [radius * .846, .042], [radius * .804, .038], [radius * .765, .029],
            ], [seam, cameraWall, cameraWall, polished, polished, retainingRing, blackGlass]);
            const clear = radius * .767;
            lathe(x, y, z, clear, [
                [clear, .029], [clear * .95, .033], [clear * .83, .036],
                [clear * .62, .040], [clear * .34, .043], [0, .0445],
            ], [glass]);
        }

        /* Carcasa unibody, cristal trasero separado y frontal con cantos oscuros. */
        slab(width, height, depth, .142, [0, 0, 0], chassis, { front: rearShoulder, back: blackGlass, bevel: .027, detail: 13 });
        slab(.852, 1.284, .007, .111, [0, -.263, rear - .001], seam, { bevel: .0031, detail: 10 });
        slab(.846, 1.278, .009, .108, [0, -.263, rear + .0029], ceramic, { bevel: .004, detail: 11 });

        slab(.899, height - .041, .015, .133, [0, 0, -rear + .0005], polished, { front: blackGlass, bevel: .0068, detail: 12 });
        slab(.872, height - .077, .009, .117, [0, 0, -rear - .0097], blackGlass, { back: display, bevel: .004, detail: 12 });
        const upper = height / 2 - .120;
        slab(.145, .040, .0026, .020, [0, upper, -rear - .0153], black, { bevel: .001 });
        slab(.020, .020, .002, .01, [-.043, upper, -rear - .017], sensor, { bevel: .0008 });
        slab(.096, .006, .001, .003, [0, height / 2 - .062, -rear - .0145], blackGlass, { bevel: .0004 });

        /* Módulo, tres ópticas de vidrio y sensores con sus propios acabados. */
        slab(.889, .532, .042, .112, [0, .678, rear + .013], plateauEdge, {
            front: plateau, bevel: .018, detail: 11,
        });
        lens(-.249, .798, .1125);
        lens(-.249, .558, .1125);
        lens(-.012, .677, .1165);
        slab(.089, .089, .012, .0445, [.281, .805, rear + .036], retainingRing, { front: flash, bevel: .0055 });
        slab(.072, .072, .008, .036, [.284, .543, rear + .033], retainingRing, { front: blackGlass, bevel: .003 });
        slab(.018, .018, .004, .009, [.275, .668, rear + .034], seam, { front: sensor, bevel: .0014 });

        /* Botoneras con junta, insertos de antena y huecos de la base revestidos por dentro. */
        for (const [sign, buttons] of [[1, [[.585, .092], [.358, .154], [.157, .154]]], [-1, [[.368, .228], [-.399, .151]]]]) {
            const axes = [[0, 0, -sign], [0, 1, 0], [sign, 0, 0]];
            for (const [y, length] of buttons) {
                slab(.049, length, .008, .021, [sign * (width / 2 + .0007), y, 0], seam, { axes, bevel: .003 });
                slab(.039, length - .012, .014, .016, [sign * (width / 2 + .005), y, 0], button, { axes, bevel: .0055 });
            }
            for (const y of [-.804, .819]) {
                slab(.054, .010, .0026, .002, [sign * (width / 2 + .0006), y, 0], seam, { axes, bevel: .0004, detail: 3 });
            }
        }
        slab(.156, .036, .005, .015, [0, bottom + .016, 0], black, { axes: baseFrame, bevel: .0018 });
        slab(.090, .008, .006, .004, [0, bottom + .0125, 0], sensor, { axes: baseFrame, bevel: .0017 });
        for (const x of vents) {
            slab(.021, .021, .004, .0105, [x, bottom + .0135, 0], black, { axes: baseFrame, bevel: .0017 });
        }
        for (const x of screws) {
            slab(.014, .014, .003, .007, [x, bottom + .004, 0], sensor, { axes: baseFrame, bevel: .001 });
        }

        const phoneCount = vertices.length / stride;
        const floor = material("211318", .9, 0, 7);
        const origin = [0, 0, 0];
        for (const [x, z] of [[-2.6, -2.1], [2.6, -2.1], [2.6, 2.1], [-2.6, -2.1], [2.6, 2.1], [-2.6, 2.1]]) {
            point(x, 0, z, 0, 1, 0, 0, 0, floor, origin, identity);
        }
        return { vertices: new Float32Array(vertices), phoneCount };
    }

    return { width, height, depth, stride, openings, build };
})();
