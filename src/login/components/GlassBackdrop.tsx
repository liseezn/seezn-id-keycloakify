import { useEffect, useRef } from "react";

/**
 * SeeZn ID 1.2.0 liquid-glass backdrop.
 *
 * A small WebGL2 layer paints slow brand-blue light fields behind the login
 * page. The glass card's CSS backdrop-filter samples this canvas, so the
 * frosted surface actually refracts moving colour instead of a flat gradient.
 * Falls back to the CSS gradient when WebGL2 is unavailable, and renders a
 * single static frame when the user prefers reduced motion.
 */
export function GlassBackdrop() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }

        const gl = canvas.getContext("webgl2", {
            antialias: true,
            alpha: false,
            powerPreference: "high-performance"
        });

        if (!gl) {
            canvas.classList.add("is-unavailable");
            return;
        }

        const ctx: WebGL2RenderingContext = gl;
        const view: HTMLCanvasElement = canvas;

        const vertexSource = `#version 300 es
            in vec2 aPos;
            void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
        `;
        const fragmentSource = `#version 300 es
            precision highp float;
            out vec4 outColor;
            uniform vec2 uRes;
            uniform float uTime;
            uniform float uDark;

            float hash(vec2 p) {
                p = fract(p * vec2(123.34, 456.21));
                p += dot(p, p + 45.32);
                return fract(p.x * p.y);
            }
            float blob(vec2 p, vec2 c, float r) {
                float d = length(p - c);
                return smoothstep(r, r * 0.12, d);
            }

            void main() {
                vec2 uv = gl_FragCoord.xy / uRes;
                vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
                float t = uTime * 0.12;

                vec3 bg = mix(vec3(0.93, 0.95, 0.98), vec3(0.018, 0.024, 0.045), uDark);
                vec3 c1 = mix(vec3(0.00, 0.40, 0.80), vec3(0.16, 0.59, 1.00), uDark);
                vec3 c2 = mix(vec3(0.20, 0.68, 1.00), vec3(0.38, 0.80, 1.00), uDark);
                vec3 c3 = mix(vec3(0.55, 0.80, 1.00), vec3(0.10, 0.45, 0.90), uDark);

                vec2 p1 = vec2(-0.55 + sin(t * 0.90) * 0.18,  0.38 + cos(t * 0.70) * 0.12);
                vec2 p2 = vec2( 0.58 + cos(t * 0.80) * 0.16,  0.08 + sin(t * 0.60) * 0.15);
                vec2 p3 = vec2( 0.05 + sin(t * 0.50) * 0.22, -0.48 + cos(t * 0.90) * 0.10);
                vec2 p4 = vec2(-0.15 + cos(t * 1.10) * 0.14,  0.05 + sin(t * 0.85) * 0.20);

                float b1 = blob(p, p1, 0.72);
                float b2 = blob(p, p2, 0.60);
                float b3 = blob(p, p3, 0.78);
                float b4 = blob(p, p4, 0.42);

                vec3 col = bg;
                col = mix(col, c1, b1 * 0.46);
                col = mix(col, c2, b2 * 0.34);
                col = mix(col, c3, b3 * 0.30);
                col = mix(col, c2, b4 * 0.22);
                col += vec3(0.055) * smoothstep(0.45, 1.0, uv.y) * (1.0 - uDark * 0.75);
                col += (hash(gl_FragCoord.xy) - 0.5) * 0.012;

                outColor = vec4(col, 1.0);
            }
        `;

        function compile(type: number, source: string) {
            const shader = ctx.createShader(type);
            if (!shader) {
                return null;
            }
            ctx.shaderSource(shader, source);
            ctx.compileShader(shader);
            if (!ctx.getShaderParameter(shader, ctx.COMPILE_STATUS)) {
                ctx.deleteShader(shader);
                return null;
            }
            return shader;
        }

        const vertexShader = compile(ctx.VERTEX_SHADER, vertexSource);
        const fragmentShader = compile(ctx.FRAGMENT_SHADER, fragmentSource);
        if (!vertexShader || !fragmentShader) {
            view.classList.add("is-unavailable");
            return;
        }

        const program = ctx.createProgram();
        if (!program) {
            view.classList.add("is-unavailable");
            return;
        }
        ctx.attachShader(program, vertexShader);
        ctx.attachShader(program, fragmentShader);
        ctx.linkProgram(program);
        if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) {
            view.classList.add("is-unavailable");
            return;
        }
        ctx.useProgram(program);

        const buffer = ctx.createBuffer();
        ctx.bindBuffer(ctx.ARRAY_BUFFER, buffer);
        ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
        const position = ctx.getAttribLocation(program, "aPos");
        ctx.enableVertexAttribArray(position);
        ctx.vertexAttribPointer(position, 2, ctx.FLOAT, false, 0, 0);

        const resolution = ctx.getUniformLocation(program, "uRes");
        const time = ctx.getUniformLocation(program, "uTime");
        const dark = ctx.getUniformLocation(program, "uDark");

        const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

        let raf = 0;
        let running = true;
        let start = performance.now();
        let darkValue = darkQuery.matches ? 1 : 0;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            view.width = Math.max(1, Math.floor(window.innerWidth * dpr));
            view.height = Math.max(1, Math.floor(window.innerHeight * dpr));
            ctx.viewport(0, 0, view.width, view.height);
            ctx.uniform2f(resolution, view.width, view.height);
        }

        function draw(now: number) {
            ctx.uniform1f(time, (now - start) / 1000);
            ctx.uniform1f(dark, darkValue);
            ctx.drawArrays(ctx.TRIANGLES, 0, 3);
        }

        function loop(now: number) {
            if (!running) {
                return;
            }
            draw(now);
            raf = requestAnimationFrame(loop);
        }

        function repaint() {
            cancelAnimationFrame(raf);
            raf = 0;
            if (motionQuery.matches) {
                draw(performance.now());
            } else {
                start = performance.now();
                raf = requestAnimationFrame(loop);
            }
        }

        function onDarkChange(event: MediaQueryListEvent) {
            darkValue = event.matches ? 1 : 0;
            if (motionQuery.matches) {
                repaint();
            }
        }

        resize();
        draw(performance.now());
        repaint();

        window.addEventListener("resize", resize);
        darkQuery.addEventListener("change", onDarkChange);
        motionQuery.addEventListener("change", repaint);

        return () => {
            running = false;
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
            darkQuery.removeEventListener("change", onDarkChange);
            motionQuery.removeEventListener("change", repaint);
            ctx.getExtension("WEBGL_lose_context")?.loseContext();
        };
    }, []);

    return <canvas ref={canvasRef} className="sz-glass-bg" aria-hidden="true" />;
}
