// Keep the opening sun and its reflection on the same path in both views.
export function sunlightX(mobile: boolean, progress: number, pointer: number) {
  return (mobile ? .615 : .77) - progress * .068 - pointer * .009
}

export function lakePixelRatio(width: number, height: number) {
  return Math.min(devicePixelRatio, 2, Math.sqrt(3_000_000 / (width * height)))
}

// Both views sample the same wave field in shoreline-relative coordinates.
export const lakeSurface = `
  uniform sampler2D sailPrint;
  uniform float aspect, travel, age, time, current;
  uniform vec2 drop, hull, sailSize;

  void lake(inout vec2 p, float depth, float light, out float reflection, out float glint, out vec4 mirror) {
    vec2 local = (p - hull) / sailSize;
    float t = travel * 1.8 + time * 1.25;
    float row = log(1.0 + depth * 2.5) * 68.0;
    float wave = sin(row + sin(p.x * 53.0 + t * .32) - t);
    wave += .58 * sin(row * 1.73 + p.x * 26.0 + t * .73);
    wave += .28 * sin(row * 2.71 - p.x * 91.0 + time * .82);
    float radius = length((p - drop) * vec2(aspect, 2.5));
    float front = radius - age * .41;
    float ring = sin(front * 135.0) * (1.0 - smoothstep(.0, .14, abs(front)))
               * (1.0 - smoothstep(.4, 1.6, age));
    float surface = smoothstep(.0, .18, depth);
    p += surface * (.003 * wave + .010 * ring);
    glint = surface * (.23 * smoothstep(1.12, 1.58, wave) + .42 * max(ring, 0.0));
    glint += surface * .04 * (sin(p.x * 38.0 + time * .55) * .5 + .5);
    float trail = (p.x - light) * aspect + wave * .036;
    reflection = surface * (1.0 - smoothstep(.0, .095 + depth * .16, abs(trail)))
               * (.18 + .76 * smoothstep(.15, 1.3, wave)) * (1.0 - depth * .56);
    mirror = vec4(0.0);
    if (abs(local.x) < 2.4 && local.y < .08 && local.y > -.8) {
      float behind = -local.x * sign(current);
      float crest = abs(local.y + .012 * wave) - behind * .065;
      glint += .58 * abs(current) * smoothstep(.12, .45, behind)
             * (1.0 - smoothstep(.45, 2.4, behind)) * (1.0 - smoothstep(.0, .024, abs(crest)));
      if (local.y < 0.0 && abs(local.x) < .65) {
        vec2 uv = vec2(.5 + local.x, .05 - local.y * 1.35);
        uv += (wave + ring * 2.0) * vec2(.018 - local.y * .09, .028);
        mirror = texture2D(sailPrint, uv);
        mirror.a *= (1.0 - smoothstep(.06, .98, uv.y)) * (.48 + .1 * wave);
      }
    }
  }
`
