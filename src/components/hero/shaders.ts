/**
 * Particle shaders. All motion runs on the GPU; the CPU only updates a handful
 * of uniforms per frame.
 *
 * - Assemble: each point eases from its scatter position to its target,
 *   staggered by a per-point random so the face resolves organically.
 * - Breathe: a slow sine wave along y displaces depth.
 * - Orbit: halo points rotate on a tilted ring and dim when behind the face.
 * - Pointer: points within a radius are pushed outward and toward the camera.
 * - Scan: a thin band sweeps down the portrait, brightening what it passes.
 */

export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uPointer;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec2 uMouse;
  uniform vec2 uScale;

  attribute vec3 aScatter;
  attribute vec4 aData;

  varying float vAlpha;
  varying float vMix;

  vec3 orbit(vec3 p, float rnd) {
    float theta = p.x + uTime * (0.045 + rnd * 0.05);
    vec3 q = vec3(cos(theta) * p.y, p.z, sin(theta) * p.y);
    float tx = 1.2;
    q = vec3(q.x, q.y * cos(tx) - q.z * sin(tx), q.y * sin(tx) + q.z * cos(tx));
    float tz = -0.34;
    q = vec3(q.x * cos(tz) - q.y * sin(tz), q.x * sin(tz) + q.y * cos(tz), q.z);
    return q;
  }

  void main() {
    float rnd = aData.x;
    float lum = aData.y;
    float kind = aData.z;
    float edge = aData.w;

    vec3 target;
    float alpha;
    float size;

    if (kind < 0.5) {
      target = vec3(position.x * uScale.x, position.y * uScale.y, position.z * uScale.y);
      target.z += sin(position.y * 9.0 + uTime * 0.9 + rnd * 6.2831) * 0.03 * uScale.y;
      target.x += sin(uTime * 0.6 + rnd * 40.0) * 0.002 * uScale.x;
      // Edges carry the glow; flat areas (skin, backdrop) stay light so the
      // photo's natural colour shows through.
      alpha = 0.1 + lum * 0.22 + edge * 0.55;
      size = 0.6 + lum * 0.8 + edge * 0.5;
    } else {
      vec3 q = orbit(position, rnd);
      target = q * uScale.x;
      // dim the half of the ring that passes behind the portrait
      alpha = mix(0.12, 0.75, smoothstep(-0.25, 0.25, q.z)) * (0.45 + edge * 0.55);
      size = 0.5 + rnd * 0.9;
    }

    float t = clamp(uIntro * 1.7 - rnd * 0.7, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - t, 4.0);
    vec3 scatter = aScatter * vec3(uScale.x, uScale.y, uScale.y);
    vec3 pos = mix(scatter, target, e);

    vec2 d = pos.xy - uMouse;
    float radius = 0.26 * uScale.y;
    float f = (1.0 - smoothstep(0.0, radius, length(d))) * uPointer;
    pos.xy += normalize(d + 1e-5) * f * radius * 0.5;
    pos.z += f * 0.45 * uScale.y;

    float span = uScale.y * 1.5;
    float scanY = span * 0.5 - mod(uTime * 0.14 * uScale.y, span);
    float scan = (1.0 - smoothstep(0.0, 0.025 * uScale.y, abs(pos.y - scanY))) * (1.0 - kind);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * size * (1.0 + f * 0.9 + scan * 0.7) * uPixelRatio / -mv.z;

    vMix = clamp(lum * 0.55 + f * 0.9 + scan, 0.0, 1.0);
    vAlpha = alpha * (0.15 + 0.85 * e) * (1.0 + scan * 0.8);
  }
`;

export const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  varying float vAlpha;
  varying float vMix;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float falloff = pow(1.0 - d * 2.0, 1.5);
    vec3 color = mix(uColorA, uColorB, vMix);
    color = mix(color, uColorC, smoothstep(0.82, 1.0, vMix));
    gl_FragColor = vec4(color, falloff * vAlpha);
  }
`;
