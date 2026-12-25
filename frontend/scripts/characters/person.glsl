// A person sculpted from smooth shapes. The head is about 2.1 units tall, with the eyes at y = 0,
// the chin at y = -1.05 and the face looking towards +z.

uniform vec2 uOffset;
uniform float uSize;
uniform vec3 uSkin, uHair, uLips, uIris, uCloth, uCloth2, uAccent;
uniform float uWidth, uJaw, uNose, uAge, uBrow, uStubble, uPlump, uSoft;
// The expression
uniform float uBrowIn, uBrowOut, uLid, uSquint, uSmile, uOpen, uPucker, uFlush;
uniform vec2 uGaze;
uniform vec3 uTurn;
out vec4 result;

const float PI = 3.14159265;
const int SKIN = 1, HAIR = 2, EYE = 3, CLOTH = 4, CLOTH2 = 5, ACCENT = 6, METAL = 7, TEETH = 8,
  MOUTH = 9, GLASS = 10, BROW = 11, DARKCLOTH = 12;

// ---------- Tools ----------

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) {
  return 0.5 * noise(p) + 0.25 * noise(p * 2.03) + 0.125 * noise(p * 4.1) + 0.0625 * noise(p * 8.2);
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float ball(vec3 p, vec3 c, float r) { return length(p - c) - r; }
float egg(vec3 p, vec3 c, vec3 r) {
  p -= c;
  float a = length(p / r), b = length(p / (r * r));
  return a * (a - 1.0) / b;
}
float stick(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
mat2 spin(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
// Distance to a curve with three points, and how far along it we are
vec2 curve(vec3 p, vec3 A, vec3 B, vec3 C) {
  vec3 a = B - A, b = A - 2.0 * B + C, c = a * 2.0, d = A - p;
  float kk = 1.0 / dot(b, b), kx = kk * dot(a, b);
  float ky = kk * (2.0 * dot(a, a) + dot(d, b)) / 3.0, kz = kk * dot(d, a);
  float q = ky - kx * kx, r = kx * (2.0 * kx * kx - 3.0 * ky) + kz, h = r * r + 4.0 * q * q * q;
  if (h >= 0.0) {
    h = sqrt(h);
    vec2 x = (vec2(h, -h) - r) / 2.0, uv = sign(x) * pow(abs(x), vec2(1.0 / 3.0));
    float t = clamp(uv.x + uv.y - kx, 0.0, 1.0);
    return vec2(length(d + (c + b * t) * t), t);
  }
  float z = sqrt(-q), v = acos(clamp(r / (q * z * 2.0), -1.0, 1.0)) / 3.0;
  float m = cos(v), n = sin(v) * 1.732050808;
  vec2 t = clamp(vec2(m + m, -n - m) * z - kx, 0.0, 1.0);
  float d1 = length(d + (c + b * t.x) * t.x), d2 = length(d + (c + b * t.y) * t.y);
  return d1 < d2 ? vec2(d1, t.x) : vec2(d2, t.y);
}

// ---------- Face ----------

const vec3 EYE_AT = vec3(0.288, 0.0, 0.560);
const float EYE_R = 0.165;
const float MOUTH_Y = -0.615;

// The lower face follows the jaw down when the mouth opens
vec3 dropJaw(vec3 p) {
  float low = smoothstep(MOUTH_Y + 0.02, MOUTH_Y - 0.2, p.y) * smoothstep(-0.5, 0.3, p.z);
  p.y += low * uOpen * 0.15;
  return p;
}

vec3 toHead(vec3 p) {
  vec3 pivot = vec3(0.0, -1.0, -0.15);
  p -= pivot;
  p.xz = spin(uTurn.y) * p.xz;
  p.yz = spin(uTurn.x) * p.yz;
  p.xy = spin(uTurn.z) * p.xy;
  return p + pivot;
}

float skull(vec3 p) {
  p.x /= uWidth;
  vec3 q = vec3(abs(p.x), p.yz);
  vec3 j = dropJaw(q);
  float d = egg(q, vec3(0, 0.27, -0.14), vec3(0.735, 0.80, 0.88));
  d = smin(d, egg(j, vec3(0, -0.26, 0.10), vec3(0.585, 0.76, 0.62)), 0.26);
  d = smin(d, egg(j, vec3(0, -0.62, 0.16), vec3(0.44 * uJaw, 0.34, 0.44)), 0.2);
  d = smin(d, ball(j, vec3(0.40 * uJaw, -0.52, -0.02), 0.13), 0.24);
  d = smin(d, egg(j, vec3(0, -0.90, 0.47), vec3(0.17 * uJaw, 0.12, 0.14)), 0.17);
  // Cheeks lift with a smile and hang a little with age
  d = smin(d, egg(q, vec3(0.37, -0.22 + 0.05 * max(uSmile, 0.0), 0.44), vec3(0.19, 0.17, 0.17) * (1.0 + 0.06 * uSoft)), 0.17 + 0.05 * uSoft);
  d = smin(d, egg(j, vec3(0.34, -0.55, 0.32), vec3(0.17, 0.20, 0.17) * (0.7 + 0.35 * uPlump)), 0.24);
  // A second chin
  if (uPlump > 0.6) d = smin(d, egg(j, vec3(0, -0.98, 0.14), vec3(0.42, 0.20, 0.34)), 0.30);
  return d * min(uWidth, 1.0);
}

float skinHead(vec3 p) {
  float d = skull(p);
  if (d > 0.6) return d - 0.2;
  vec3 q = vec3(abs(p.x), p.yz);
  vec3 j = dropJaw(q);

  // Forehead, brow ridge and eye sockets
  d = smin(d, stick(q, vec3(0.10, 0.19 + uBrowIn * 0.05, 0.665), vec3(0.42, 0.20 + uBrowOut * 0.05, 0.50), 0.05 - 0.03 * uSoft, 0.045 - 0.03 * uSoft), 0.15);
  d = smax(d, -egg(q, vec3(0.28, 0.02, 0.82), vec3(0.21, 0.13, 0.17 - 0.025 * uSoft)), 0.13 + 0.04 * uSoft);
  // Frown lines between the brows
  float frown = max(-uBrowIn, 0.0);
  d += 0.016 * frown * exp(-pow((q.x - 0.055) * 45.0, 2.0)) * smoothstep(0.10, 0.18, p.y) * smoothstep(0.36, 0.24, p.y) * step(0.0, p.z);

  // Nose
  float nose = stick(p, vec3(0, 0.12, 0.665), vec3(0, -0.29, 0.86 + uNose * 0.03), 0.045 - 0.012 * uSoft, 0.075 - 0.018 * uSoft);
  nose = smin(nose, ball(p, vec3(0, -0.325, 0.865 + uNose * 0.03), 0.088 + uNose * 0.012 - 0.012 * uSoft), 0.07);
  nose = smin(nose, egg(q, vec3(0.092 + uNose * 0.012, -0.365, 0.775), vec3(0.06, 0.055, 0.085)), 0.045);
  nose = smin(nose, stick(p, vec3(0, -0.36, 0.86), vec3(0, -0.41, 0.74), 0.035, 0.03), 0.04);
  d = smin(d, nose, 0.10);
  d = smax(d, -egg(q, vec3(0.05, -0.415, 0.825), vec3(0.032, 0.035, 0.05)), 0.03);

  // Muzzle, philtrum and the fold from nose to mouth
  d = smin(d, egg(j, vec3(0, -0.60, 0.42), vec3(0.28, 0.20, 0.265)), 0.14);
  d += 0.012 * exp(-pow(p.x * 32.0, 2.0)) * smoothstep(-0.57, -0.53, p.y) * smoothstep(-0.41, -0.47, p.y) * step(0.0, p.z);
  float fold = curve(q, vec3(0.145, -0.36, 0.76), vec3(0.27, -0.44, 0.70), vec3(0.31 + 0.03 * uSmile, -0.66, 0.58)).x;
  d += (0.010 * (1.0 - uSoft) + 0.020 * uAge + 0.016 * max(uSmile, 0.0) * (1.0 - 0.4 * uSoft)) * exp(-fold * fold * 900.0);

  // Ears
  vec3 e = p;
  e.x = abs(e.x) - 0.715 * uWidth;
  e -= vec3(0, -0.10, -0.10);
  e *= 1.12;
  e.xz = spin(-0.30) * e.xz;
  e.xy = spin(0.12) * e.xy;
  float ear = egg(e, vec3(0.02, 0, 0), vec3(0.045, 0.215, 0.125));
  ear = smin(ear, length(vec2(length(e.yz * vec2(0.62, 1.0)) - 0.115, e.x - 0.04)) - 0.022, 0.03);
  ear = smax(ear, -egg(e, vec3(0.075, 0.01, 0.015), vec3(0.05, 0.12, 0.062)), 0.03);
  ear = smin(ear, egg(e, vec3(0.03, -0.19, 0.03), vec3(0.035, 0.055, 0.05)), 0.04);
  d = smin(d, ear / 1.12, 0.05);

  // Eyelids: a thin shell over the eyeball with an almond opening
  vec3 v = q - EYE_AT;
  float r = length(v);
  float across = atan(v.x, v.z), up = asin(clamp(v.y / max(r, 0.001), -1.0, 1.0));
  float almond = 1.0 - pow(abs(across + 0.03) / 0.86, 2.2);
  float top = uLid * 0.50 * almond + 0.06 * across - 0.02;
  float bottom = -(0.30 - 0.22 * uSquint) * almond + 0.06 * across - 0.03;
  bottom = min(bottom, top);
  float gap = min(top - up, up - bottom) * EYE_R;
  float lid = abs(r - EYE_R - 0.014) - 0.013;
  lid = smax(lid, gap, 0.012);
  lid = max(lid, -v.z - 0.02);
  // Opens the face around the eyeball, then puts the lids back
  d = smax(d, -(r - EYE_R - 0.012), 0.03);
  d = smin(d, lid, 0.035);
  // The crease above the lid, and bags below with age
  float crease = abs(up - top - 0.30) * EYE_R;
  d += 0.010 * exp(-crease * crease * 6000.0) * smoothstep(0.32, 0.2, r) * smoothstep(0.9, 0.4, abs(across));
  d -= 0.018 * uAge * exp(-pow((up - bottom + 0.42) * 6.0, 2.0)) * smoothstep(0.34, 0.2, r);

  // Lips. They are part of the skin; the colour comes later
  float wide = 0.215 + 0.035 * uSmile - 0.06 * uPucker;
  float corner = MOUTH_Y + 0.055 * uSmile;
  float part = uOpen * 0.075;
  vec3 mid = vec3(0, MOUTH_Y, 0.705 + 0.03 * uPucker), end = vec3(wide, corner, 0.585 - 0.02 * uSmile);
  float hollow = egg(p, vec3(0, MOUTH_Y - part * 0.55, 0.66), vec3(wide * (0.72 + 0.18 * uOpen), 0.012 + part * 1.1, 0.24));
  d = smax(d, -hollow, 0.03);
  vec2 upper = curve(q, mid + vec3(0, 0.030 + part * 0.45, 0.0), vec3(wide * 0.62, MOUTH_Y + 0.042 + part * 0.5 + 0.015 * uSmile, 0.69), end);
  vec2 lower = curve(q, mid + vec3(0, -0.044 - part * 1.7, -0.008), vec3(wide * 0.60, MOUTH_Y - 0.050 - part * 1.6 + 0.01 * uSmile, 0.675), end);
  float full = 1.0 - 0.18 * max(uSmile, 0.0);
  float lips = min(upper.x - mix(0.036 + 0.010 * uSoft, 0.010, upper.y) * full, lower.x - mix(0.048 + 0.010 * uSoft, 0.012, lower.y) * full);
  d = smin(d, lips, 0.026);
  // Dimples at the corners
  d += 0.02 * max(uSmile, 0.0) * exp(-dot(q - end - vec3(0.035, 0, 0), q - end - vec3(0.035, 0, 0)) * 700.0);

  // Lines on the forehead
  float raised = max(uBrowIn, 0.0) + max(uBrowOut, 0.0);
  float lines = sin((p.y + 0.02 * cos(p.x * 7.0)) * 62.0) * smoothstep(0.32, 0.40, p.y) * smoothstep(0.66, 0.56, p.y) * smoothstep(0.5, 0.2, q.x) * step(0.0, p.z);
  d += 0.0045 * (uAge * 0.8 + raised * 0.5) * lines;
  // Crow's feet
  float feet = sin(atan(q.y + 0.01, q.x - 0.40) * 13.0) * smoothstep(0.42, 0.47, q.x) * smoothstep(0.60, 0.52, q.x) * smoothstep(0.13, 0.06, abs(q.y));
  d += 0.003 * (uAge + max(uSmile, 0.0) * uSquint) * feet * step(0.2, p.z);
  return d;
}

float neck(vec3 p) {
  float r = NECK;
  float d = stick(p, vec3(0, -0.62, -0.20), vec3(0, -1.65, -0.34), r, r * 1.08);
  vec3 q = vec3(abs(p.x), p.yz);
  d = smin(d, stick(q, vec3(0.42, -0.62, -0.18), vec3(0.07, -1.52, 0.02), 0.045, 0.045), 0.14);
  #ifdef MAN
  d = smin(d, ball(p, vec3(0, -1.17, 0.10), 0.05), 0.12);
  #endif
  return d;
}

float torso(vec3 p) {
  vec3 q = vec3(abs(p.x), p.yz);
  float s = SHOULDERS;
  float d = stick(q, vec3(0.0, -2.2, -0.30), vec3(s, -2.10, -0.34), 0.56, 0.36);
  d = smin(d, stick(q, vec3(0.12, -1.42, -0.42), vec3(s * 0.95, -1.86, -0.40), 0.22, 0.20), 0.34);
  d = smin(d, stick(q, vec3(s + 0.02, -2.0, -0.34), vec3(s + 0.16, -3.2, -0.30), 0.33, 0.28), 0.12);
  d = smin(d, egg(p, vec3(0, -2.7, -0.16), vec3(0.95, 1.0, 0.60 + 0.25 * uPlump)), 0.3);
  #ifndef MAN
  d = smin(d, egg(q, vec3(0.36, -2.55, 0.18), vec3(0.34, 0.36, 0.30)), 0.25);
  #endif
  return d;
}

// ---------- Hair ----------

// Fine ridges that run along the hair
float strands(vec2 across_along, float fine) {
  vec3 s = vec3(across_along.x * fine, across_along.y * 2.2, 1.7);
  return (noise(s) - 0.5) + 0.6 * (noise(s * vec3(2.7, 1.3, 1.0) + 9.0) - 0.5);
}

vec2 hairFlow; // for the shine, set by hair()

float hair(vec3 p) {
  vec3 q = vec3(abs(p.x), p.yz);
  float base = skull(p);
  if (base > 1.5) return base - 1.2;
  float d = 1e3;

  #ifdef HAIR_SHORT
  // A side parting: long on one side, short on the other
  float side = p.x - PARTING;
  float front = 0.58 + 0.06 * cos(side * 5.0) - 0.46 * smoothstep(0.36, 0.68, q.x);
  front -= 0.60 * smoothstep(0.30, -0.20, p.z);
  float thick = HAIR_THICK * (0.45 + 0.8 * smoothstep(0.25, 0.95, p.y)) * smoothstep(-0.55, -0.12, p.y);
  thick *= 1.0 - 0.20 * exp(-side * side * 160.0) * smoothstep(0.5, 0.8, p.y);
  thick += 0.09 * HAIR_THICK * 5.0 * smoothstep(0.55, 0.15, abs(p.x + 0.1 * sign(-PARTING))) * smoothstep(0.45, 0.75, p.z) * smoothstep(0.45, 0.7, p.y);
  vec2 flow = vec2(mix(p.z * 1.3 + p.y * 0.5, atan(p.z + 0.25, side + 0.001) * 0.9, smoothstep(0.30, 0.70, p.y)), p.y);
  float s = strands(flow, 44.0);
  thick += s * 0.045 * smoothstep(0.0, 0.06, thick);
  d = base - thick;
  d = smax(d, (front - p.y) * 0.75 + 0.05 * s, 0.05);
  d = smax(d, -(length(vec2(p.y + 0.12, p.z + 0.10)) - 0.24) * step(0.5, q.x), 0.04);
  hairFlow = flow;
  #endif

  #ifdef HAIR_MESSY
  float front = 0.44 + 0.05 * sin(p.x * 9.0 + 1.0) - 0.36 * smoothstep(0.30, 0.66, q.x);
  front -= 0.5 * smoothstep(0.30, -0.20, p.z);
  float clump = noise(p * vec3(7.0, 4.0, 5.0) + 4.0);
  float thick = HAIR_THICK * (0.4 + 0.9 * smoothstep(0.25, 0.95, p.y)) * smoothstep(-0.55, -0.12, p.y);
  thick += 0.15 * (clump - 0.35) * smoothstep(0.4, 0.8, p.y);
  vec2 flow = vec2(atan(p.x + 0.25, p.z + 0.9) * 1.2 + clump * 0.5, length(p.xz) + p.y);
  if (p.y < 0.40) flow = vec2(p.z * 1.3, p.y);
  float s = strands(flow, 38.0);
  thick += s * 0.06 * smoothstep(0.0, 0.06, thick);
  d = base - thick;
  d = smax(d, (front - p.y) * 0.75 + 0.07 * s, 0.05);
  d = smax(d, -(length(vec2(p.y + 0.12, p.z + 0.10)) - 0.24) * step(0.5, q.x), 0.04);
  hairFlow = flow;
  #endif

  #ifdef HAIR_BALD_TOP
  // Hair round the sides and combed back thinly over the top
  float front = 0.62 - 0.50 * smoothstep(0.40, 0.70, q.x) - 0.55 * smoothstep(0.25, -0.20, p.z) + 0.10 * exp(-pow((q.x - 0.40) * 7.0, 2.0));
  float thick = HAIR_THICK * smoothstep(-0.55, -0.15, p.y) * (0.80 + 0.35 * smoothstep(0.5, 0.75, q.x));
  vec2 flow = vec2(mix(p.y * 1.3 + p.z * 0.45, p.x * 1.2, smoothstep(0.45, 0.85, p.y)), p.z);
  float s = strands(flow, 46.0);
  thick += s * 0.034 * smoothstep(0.0, 0.06, thick);
  d = base - thick;
  d = smax(d, (front - p.y) * 0.75 + 0.085 * s, 0.07);
  d = smax(d, -(length(vec2(p.y + 0.12, p.z + 0.10)) - 0.23) * step(0.5, q.x), 0.04);
  hairFlow = flow;
  #endif

  #ifdef HAIR_LONG
  // Parted hair that falls past the ears to HAIR_END
  float side = p.x - PARTING;
  float edge = 0.62 - 1.25 * pow(abs(side) * 0.98, 1.5);
  float s0 = p.y < 0.3 ? 0.0 : 1.0;
  vec2 flow = vec2(atan(p.z + 0.35, side + 0.001) * 0.8, p.y);
  float s = strands(flow, 42.0);
  float thick = HAIR_THICK * (0.7 + 0.5 * smoothstep(0.2, 0.9, p.y));
  thick *= 1.0 - 0.30 * exp(-side * side * 300.0) * smoothstep(0.4, 0.7, p.y);
  float cap = base - thick - s * 0.035;
  cap = smax(cap, (edge - p.y) * 0.6 * smoothstep(-0.1, 0.25, p.z) - 1.0 * (1.0 - smoothstep(-0.1, 0.25, p.z)), 0.06);
  cap = max(cap, -p.y - 0.15);
  // The lengths, on both sides and behind
  float sway = 0.05 * sin(p.y * 3.2 + 0.6);
  float fall = smoothstep(0.35, HAIR_END, p.y);
  vec3 c = q - vec3(0.60 + sway * fall + HAIR_FLARE * fall, 0, -0.20 + 0.18 * fall);
  float lock = length(c.xz * vec2(1.0, 0.62)) - (0.215 + 0.05 * sin(fall * PI)) - strands(vec2(atan(c.x, c.z + 0.02) * 0.45, p.y), 42.0) * 0.045;
  lock = smax(lock, HAIR_END - 0.05 * s - p.y, 0.14);
  lock = smax(lock, p.y - 0.55, 0.3);
  float back = egg(p, vec3(0, (HAIR_END + 0.4) * 0.5, -0.50), vec3(0.72, (0.5 - HAIR_END) * 0.62, 0.42)) - s * 0.03;
  d = smin(cap, min(lock * 0.8, back), 0.12);
  hairFlow = flow;
  #endif

  #ifdef HAIR_TIED
  // Pulled back tightly from the forehead
  float edge = 0.56 - 0.34 * smoothstep(0.25, 0.64, q.x) - 0.6 * smoothstep(0.20, -0.25, p.z);
  vec2 flow = vec2(atan(p.x, p.y + 0.15) * 1.1, p.z);
  float s = strands(flow, 44.0);
  d = base - HAIR_THICK * smoothstep(-0.65, -0.2, p.y + 0.4 * p.z) - s * 0.028;
  d = smax(d, (edge - p.y) * 0.75 + 0.03 * s, 0.05);
  d = smax(d, -(length(vec2(p.y + 0.12, p.z + 0.10)) - 0.24) * step(0.5, q.x), 0.04);
  #ifdef PONYTAIL
  vec2 tail = curve(p, vec3(0.10, 0.75, -0.95), vec3(0.98, 1.05, -1.05), vec3(0.98, -0.75, -0.62));
  float ps = strands(vec2(atan(p.z + 0.8, p.x - 0.8), p.y), 14.0);
  d = smin(d, (tail.x - 0.25 * sin((0.30 + 0.62 * tail.y) * PI) - ps * 0.05) * 0.8, 0.08);
  #endif
  #ifdef BUN
  vec3 b = p - vec3(0, 0.42, -1.12);
  d = smin(d, length(b) - 0.36 - 0.05 * strands(vec2(atan(b.y, b.x) + length(b.xy) * 5.0, 0.0), 9.0), 0.06);
  #endif
  hairFlow = flow;
  #endif
  return d * 0.8;
}

// Beard and moustache grow out of the face
float whiskers(vec3 p) {
  float d = 1e3;
  vec3 q = vec3(abs(p.x), p.yz);
  #ifdef MOUSTACHE
  vec2 c = curve(q, vec3(0.0, -0.475, 0.775), vec3(0.16, -0.475, 0.77), vec3(0.265, -0.60 + 0.05 * uSmile + CURL, 0.625));
  float s = strands(vec2(q.x * 1.6 - q.y * 1.1, q.y), 30.0);
  d = (c.x - mix(MOUSTACHE, 0.012, pow(c.y, 1.6)) - s * 0.022) * 0.75;
  #endif
  #ifdef BEARD
  vec3 j = dropJaw(q);
  float bs = strands(vec2(p.x * 1.4 + p.z * 0.8, p.y), 26.0);
  float edge = -0.62 + 0.70 * smoothstep(0.36, 0.64, q.x) - 0.10 * smoothstep(0.30, 0.10, q.x) * step(0.0, p.z);
  float beard = skull(p) - BEARD - bs * 0.03;
  beard = smax(beard, (p.y - edge) * 0.7 + bs * 0.05, 0.05);
  beard = smax(beard, -egg(j, vec3(0, MOUTH_Y - 0.02 - uOpen * 0.05, 0.72), vec3(0.27, 0.10 + uOpen * 0.06, 0.4)), 0.04);
  beard = smax(beard, -0.55 - p.y * 0.4 - p.z, 0.05);
  d = min(d, beard * 0.8);
  #endif
  #ifdef GOATEE
  vec3 g = dropJaw(q);
  float gs = strands(vec2(p.x * 1.5, p.y), 26.0);
  float goat = skull(p) - 0.035 - gs * 0.025;
  goat = smax(goat, egg(g, vec3(0, -0.90, 0.6), vec3(0.17, 0.13, 0.4)) + gs * 0.03, 0.03);
  d = min(d, goat * 0.8);
  #endif
  return d;
}

float brows(vec3 p) {
  vec3 q = vec3(abs(p.x), p.yz);
  float in_ = uBrowIn * 0.075, out_ = uBrowOut * 0.07;
  vec2 c = curve(q, vec3(0.095 - 0.02 * max(-uBrowIn, 0.0), 0.195 + in_, 0.735), vec3(0.27, 0.285 + (in_ + out_) * 0.6, 0.715), vec3(0.455, 0.185 + out_, 0.52));
  float s = strands(vec2(q.x * 1.8 + q.y * 2.4, q.y), 34.0);
  float r = uBrow * 0.042 * (1.0 - 0.7 * pow(c.y, 2.0)) * smoothstep(-0.12, 0.12, c.y);
  return (c.x - r * (1.0 + 0.34 * s)) * 0.7;
}

// ---------- Clothes and things ----------

void keep(inout vec2 best, float d, int id) { if (d < best.x) best = vec2(d, float(id)); }

// Soft folds in cloth
float folds(vec3 p) {
  return 0.030 * (fbm(vec3(p.x * 1.7 + p.y * 0.9, p.y * 0.9 - abs(p.x) * 0.8, p.z) * 1.6) - 0.45);
}

// A pointed collar that stands round the neck and folds over
float collar(vec3 p, float open) {
  vec3 q = vec3(abs(p.x), p.yz);
  vec3 c = q - vec3(0, 0, -0.26);
  float lean = p.y + 1.36 - 0.24 * c.z;
  float r = length(c.xz * vec2(1.0, 0.94));
  float outer = NECK + 0.075 - lean * 0.34;
  float d = abs(r - outer) - 0.016;
  float point = lean + 0.17 + 0.16 * smoothstep(0.42, 0.06, q.x) * step(0.0, c.z);
  d = smax(d, -point, 0.02);
  d = smax(d, lean - 0.10, 0.03);
  d = smax(d, (open + max(-lean, 0.0) * 0.55 - q.x) * 0.8 - step(c.z, 0.0), 0.02);
  return d * 0.75;
}

// The opening of a T-shirt: an egg around the bottom of the neck, lower at the front
float roundNeck(vec3 p, float size) {
  vec3 c = p - vec3(0, -1.33 - 0.10 * smoothstep(-0.4, 0.3, p.z), -0.18);
  return (length(c * vec3(1.0, 1.25, 0.86)) - size) * 0.85;
}

void clothes(vec3 p, inout vec2 best) {
  float body = torso(p);
  if (body > 1.0 && p.y < -2.4) { keep(best, body - 0.4, CLOTH); return; }
  float f = folds(p);
  vec3 q = vec3(abs(p.x), p.yz);
  float n = neck(p);

  #ifdef SHIRT
  float shirt = smin(body - 0.035, n - 0.05, 0.12) - f;
  // The open neck
  shirt = smax(shirt, -(egg(p, vec3(0, -1.32, 0.10), vec3(0.19, 0.27, 0.6))), 0.03);
  shirt = smax(shirt, p.y + 1.30 - 0.15 * p.z, 0.04);
  shirt -= 0.012 * smoothstep(0.085, 0.075, q.x) * step(0.0, p.z);
  keep(best, shirt * 0.8, CLOTH);
  keep(best, collar(p, 0.10), CLOTH);
  for (int i = 0; i < 3; i++) {
    float y = -1.78 - float(i) * 0.36;
    vec3 b = vec3(p.x, p.y - y, p.z);
    float at = torso(vec3(0, y, p.z)) - 0.055;
    keep(best, max(length(b.xy) - 0.032, abs(at) - 0.016), TEETH);
  }
  #endif
  #ifdef POCKET
  vec3 k = p - vec3(0.62, -2.22, 0);
  float pocket = max(max(abs(k.x) - 0.20, abs(k.y) - 0.20), body - 0.062 - f);
  pocket = max(pocket, -(abs(k.y - 0.12) - 0.008) * step(0.0, body - 0.055 - f) - 0.0);
  keep(best, max(pocket, -p.z) * 0.8, CLOTH);
  #endif

  #ifdef JACKET
  // Opens in a deep V, with folded lapels
  float v = q.x - (0.055 + max(p.y + 2.75, 0.0) * 0.30);
  float jacket = body - 0.085 - f;
  jacket = smax(jacket, -v * 0.9 - step(p.z, -0.3), 0.02);
  jacket = smax(jacket, -(length((p - vec3(0, 0, -0.28)).xz) - NECK - 0.13 + max(-p.y - 1.45, 0.0) * 1.2), 0.03);
  keep(best, jacket * 0.75, CLOTH2);
  #ifdef LAPELS
  float lap = body - 0.125 - f;
  lap = smax(lap, -v * 0.9, 0.015);
  float w = 0.30 - 0.20 * smoothstep(-1.9, -2.8, p.y) - 0.13 * smoothstep(0.03, 0.0, abs(p.y + 1.88) - 0.0);
  lap = smax(lap, v - w, 0.02);
  lap = max(lap, p.y + 1.45);
  keep(best, max(lap, -p.z - 0.35) * 0.75, CLOTH2);
  #endif
  #endif

  #ifdef ROUND_NECK
  float tee = smax(smin(body, n, 0.22) - 0.045 - f * 0.6, p.y + 1.34 - 0.25 * max(-p.z - 0.2, 0.0), 0.03);
  float hole = roundNeck(p, 0.47);
  keep(best, smax(tee, -hole, 0.02) * 0.8, CLOTH);
  keep(best, smax(abs(tee - 0.008) - 0.020, abs(hole - 0.045) - 0.045, 0.015) * 0.75, CLOTH2);
  #endif

  #ifdef HOODIE
  float hood = body - 0.09 - f * 1.6;
  hood = smax(hood, -(egg(p, vec3(0, -1.36, 0.05), vec3(0.36, 0.34, 0.75))), 0.05);
  keep(best, hood * 0.75, CLOTH);
  vec3 h = p - vec3(0, -1.50, -0.32);
  h.yz = spin(-0.50) * h.yz;
  float ring = length(vec2(length(h.xz * vec2(1.0, 0.86)) - 0.60, (h.y + 0.05) * 0.70)) - 0.125 - 0.05 * smoothstep(0.2, -0.4, h.z) + 0.03 * sin(h.y * 14.0) - f * 1.5;
  ring = smax(ring, -(length(vec2(length(h.xz * vec2(1.0, 0.86)) - 0.50, (h.y - 0.12) * 0.8)) - 0.10), 0.05);
  keep(best, ring * 0.7, CLOTH);
  for (float i = -1.0; i < 2.0; i += 2.0) {
    vec2 cord = curve(p, vec3(i * 0.20, -1.80, 0.33), vec3(i * 0.26, -2.05, 0.46), vec3(i * 0.22, -2.36, 0.44));
    keep(best, cord.x - 0.024, ACCENT);
  }
  #endif

  #ifdef TANK
  float tank = body - 0.03 - f * 0.4;
  float neckline = length((p.xy - vec2(0, -1.45)) * vec2(1.0, 0.78)) - 0.50;
  tank = smax(tank, -neckline, 0.015);
  tank = smax(tank, q.x - 0.80 + 0.45 * smoothstep(-2.6, -1.7, p.y) * 0.35, 0.015);
  keep(best, tank * 0.8, CLOTH);
  float strap = max(body - 0.045, abs(neckline - 0.045) - 0.03);
  keep(best, max(strap, q.x - 0.62) * 0.8, ACCENT);
  #endif

  #ifdef CHEF
  float coat = smin(body - 0.06, n - 0.07, 0.10) - f;
  coat = smax(coat, p.y + 1.22 - 0.2 * p.z, 0.04);
  coat = smax(coat, -(egg(p, vec3(0, -1.22, 0.30), vec3(0.17, 0.24, 0.5))), 0.03);
  float flap = p.x + 0.28 + 0.05 * p.y;
  coat -= 0.02 * smoothstep(-0.01, 0.01, flap);
  keep(best, coat * 0.8, CLOTH);
  for (int i = 0; i < 6; i++) {
    float y = -1.86 - float(i / 2) * 0.34, x = i % 2 == 0 ? -0.18 : 0.36;
    float at = torso(vec3(x, y, p.z)) - 0.105;
    keep(best, max(length(p.xy - vec2(x, y)) - 0.042, abs(at) - 0.025), ACCENT);
  }
  #endif

  #ifdef SAREE
  float blouse = body - 0.03 - f * 0.4;
  blouse = smax(blouse, -(length((p.xy - vec2(0, -1.50)) * vec2(1.0, 0.85)) - 0.40), 0.015);
  keep(best, blouse * 0.8, CLOTH2);
  // Pleats that cross the chest and go over one shoulder
  float along = p.x * 0.80 + p.y * 0.62 + 1.42;
  float pleat = 0.022 * abs(sin(along * 20.0));
  float cloth = body - 0.095 - pleat - f;
  cloth = smax(cloth, -along - 0.05, 0.02);
  cloth = smax(cloth, along - 1.7, 0.02);
  cloth = smax(cloth, -(length((p.xz - vec2(0, -0.28))) - 0.50 + max(-p.y - 1.5, 0.0) * 1.2), 0.03);
  keep(best, cloth * 0.7, abs(along - 0.06) < 0.11 ? ACCENT : CLOTH);
  #endif

  #ifdef SCARF
  // A cotton towel worn round the neck
  vec3 g = p - vec3(0, -1.50, -0.26);
  g.yz = spin(-0.38) * g.yz;
  float a = atan(g.x, g.z);
  float roll = length(vec2(length(g.xz * vec2(1.0, 0.90)) - 0.56, g.y)) - 0.125 - 0.022 * sin(a * 3.0 + g.y * 26.0) - f * 1.5;
  vec2 hang = curve(p, vec3(0.36, -1.36, -0.12), vec3(0.50, -1.80, 0.46), vec3(0.40, -2.62, 0.46));
  vec2 hang2 = curve(p, vec3(-0.36, -1.36, -0.12), vec3(-0.50, -1.80, 0.46), vec3(-0.42, -2.45, 0.46));
  roll = smax(roll, p.z + 0.12, 0.15);
  roll = smin(roll, min(hang.x, hang2.x) - 0.135 - 0.018 * sin(p.x * 46.0), 0.1);
  keep(best, roll * 0.65, ACCENT);
  #endif
}

void extras(vec3 p, inout vec2 best) {
  vec3 q = vec3(abs(p.x), p.yz);
  #ifdef GLASSES
  vec3 g = q - vec3(0.285, -0.015, 0.80 - 0.10 * smoothstep(0.1, 0.5, q.x));
  g.xz = spin(-0.18) * g.xz;
  vec2 size = GLASSES;
  vec2 k = abs(g.xy) - size + 0.09;
  float shape = length(max(k, 0.0)) + min(max(k.x, k.y), 0.0) - 0.09;
  float frame = length(vec2(shape, g.z)) - 0.020;
  frame = min(frame, curve(q, vec3(0.0, 0.035, 0.835), vec3(0.05, 0.035, 0.835), vec3(0.09, 0.0, 0.81)).x - 0.018);
  frame = min(frame, stick(q, vec3(0.285 + size.x + 0.02, 0.05, 0.72), vec3(0.775 * uWidth, 0.02, -0.05), 0.017, 0.015));
  keep(best, frame, GLASS);
  #endif
  #ifdef EARRINGS
  vec3 r = q - vec3(0.80 * uWidth, -0.36, -0.05);
  keep(best, length(r) - EARRINGS, METAL);
  #endif
  #ifdef NECKLACE
  float on = smin(neck(p), torso(p), 0.22) - 0.012;
  keep(best, (length(vec2(roundNeck(p, 0.43), on)) - 0.020 - 0.008 * sin(atan(p.x, p.z + 0.18) * 80.0)) * 0.6, METAL);
  #endif
  #ifdef HEADBAND
  vec3 h = p - vec3(0, 0.50, -0.12);
  h.yz = spin(0.30) * h.yz;
  keep(best, smax(abs(skull(p) - 0.075) - 0.02, abs(h.y) - 0.085, 0.02) * 0.8, ACCENT);
  #endif
  #ifdef CAP
  // A costume cap: puffy crown, dark band and a shiny peak
  vec3 c = p - vec3(0, 0.55, -0.12);
  c.yz = spin(0.12) * c.yz;
  float crown = egg(c, vec3(0, 0.36, 0.02), vec3(0.98, 0.30, 1.02));
  crown = smin(crown, max(length(c.xz * vec2(1.0, 0.88)) - 0.80, abs(c.y - 0.12) - 0.14), 0.10);
  keep(best, crown * 0.8, CLOTH2);
  float band = max(length(c.xz * vec2(1.0, 0.88)) - 0.825, abs(c.y - 0.05) - 0.085);
  keep(best, band * 0.8, DARKCLOTH);
  vec3 k = c - vec3(0, -0.05, 0.72);
  k.yz = spin(-0.45) * k.yz;
  float peak = max(egg(k, vec3(0, 0.02 - 0.32 * k.x * k.x, 0), vec3(0.72, 0.09, 0.50)), -(egg(k, vec3(0, -0.10 - 0.32 * k.x * k.x, -0.03), vec3(0.74, 0.12, 0.54))));
  keep(best, max(peak, -k.z - 0.05) * 0.6, GLASS);
  keep(best, box(c - vec3(0, 0.26, 0.98), vec3(0.13, 0.13, 0.035), 0.03), METAL);
  #endif
  #ifdef CHEF_HAT
  vec3 c = p - vec3(0, 0.62, -0.14);
  c.yz = spin(0.10) * c.yz;
  float a = atan(c.x, c.z);
  keep(best, max(length(c.xz * vec2(1.0, 0.88)) - 0.79, abs(c.y - 0.08) - 0.17) * 0.8, TEETH);
  float puff = egg(c, vec3(0, 0.56, 0), vec3(1.0, 0.42, 1.02)) - 0.035 * sin(a * 11.0) * smoothstep(0.75, 0.2, c.y);
  keep(best, puff * 0.6, TEETH);
  #endif
  #ifdef HEADSET
  vec3 h = p - vec3(0, 0.12, -0.12);
  float band = length(vec2(length(h.xy * vec2(1.02, 0.80)) - 0.93, h.z)) - 0.040;
  keep(best, max(band, -h.y - 0.10), GLASS);
  vec3 pad = q - vec3(0.86, -0.06, -0.10);
  keep(best, egg(pad, vec3(0), vec3(0.085, 0.20, 0.17)), GLASS);
  vec2 mic = curve(p, vec3(-0.90, -0.15, 0.0), vec3(-0.82, -0.62, 0.55), vec3(-0.36, -0.66, 0.82));
  keep(best, mic.x - 0.016, GLASS);
  keep(best, egg(p, vec3(-0.35, -0.66, 0.83), vec3(0.07, 0.045, 0.045)), GLASS);
  #endif
}

// ---------- Everything together ----------

vec2 scene(vec3 w) {
  vec2 best = vec2(1e3, 0.0);
  vec3 p = toHead(w);
  float headZone = length(p - vec3(0.1, 0.05, -0.1)) - 2.0;
  float chest = smin(neck(w), torso(w), 0.22);
  if (headZone < 0.0) {
    float face = skinHead(p);
    keep(best, smin(face, chest, 0.10), SKIN);
    vec3 v = vec3(abs(p.x), p.yz) - EYE_AT;
    float bulge = length(v - vec3(uGaze.x * sign(p.x), uGaze.y, 1.0) * EYE_R * 0.42) - EYE_R * 0.66;
    keep(best, smin(length(v) - EYE_R, bulge, 0.02), EYE);
    keep(best, brows(p), BROW);
    float teeth = egg(p, vec3(0, MOUTH_Y + 0.035, 0.50), vec3(0.20, 0.052 + 0.02 * uOpen, 0.17));
    keep(best, teeth, TEETH);
    keep(best, egg(p, vec3(0, MOUTH_Y - 0.05 - uOpen * 0.10, 0.48), vec3(0.17, 0.05, 0.15)), MOUTH);
    #if defined(MOUSTACHE) || defined(BEARD) || defined(GOATEE)
    keep(best, whiskers(p), HAIR);
    #endif
    keep(best, hair(p), HAIR);
    extras(p, best);
  } else keep(best, min(chest, headZone + 0.4), SKIN);
  clothes(w, best);
  return best;
}

vec3 normalAt(vec3 p, float e) {
  vec3 n = vec3(0);
  for (int i = 0; i < 4; i++) {
    vec3 k = 0.5773 * (2.0 * vec3((((i + 3) >> 1) & 1), ((i >> 1) & 1), (i & 1)) - 1.0);
    n += k * scene(p + k * e).x;
  }
  return normalize(n);
}
float shadowTo(vec3 p, vec3 to, float soft, float far) {
  float light = 1.0, t = 0.03;
  for (int i = 0; i < 40; i++) {
    float d = scene(p + to * t).x;
    light = min(light, 0.5 + 0.5 * d / (soft * t));
    if (light < 0.0 || t > far) break;
    t += clamp(d, 0.02, 0.25);
  }
  light = max(light, 0.0);
  return light * light * (3.0 - 2.0 * light);
}
float openness(vec3 p, vec3 n) {
  float shade = 0.0, weight = 1.0;
  for (int i = 1; i <= 6; i++) {
    float h = 0.012 + 0.30 * pow(float(i) / 6.0, 2.0);
    shade += (h - scene(p + n * h).x) * weight;
    weight *= 0.80;
  }
  return clamp(1.0 - 1.15 * shade, 0.0, 1.0);
}

vec3 room(vec3 d) {
  // A studio: two soft boxes and a warm floor
  vec3 c = mix(vec3(0.42, 0.36, 0.34), vec3(0.72, 0.78, 0.92), 0.5 + 0.5 * d.y);
  c += vec3(3.2, 3.0, 2.7) * smoothstep(0.80, 0.90, dot(d, normalize(vec3(-0.65, 0.65, 0.70))));
  c += vec3(0.9, 1.1, 1.5) * smoothstep(0.84, 0.95, dot(d, normalize(vec3(0.9, 0.3, 0.35))));
  return c;
}

float highlight(vec3 n, vec3 v, vec3 l, float rough, float f0) {
  vec3 h = normalize(l + v);
  float nh = max(dot(n, h), 0.0), nv = max(dot(n, v), 0.001), nl = max(dot(n, l), 0.0), vh = max(dot(v, h), 0.0);
  float a = rough * rough, a2 = a * a, k = a * 0.5;
  float d = a2 / (PI * pow(nh * nh * (a2 - 1.0) + 1.0, 2.0));
  float g = 1.0 / ((nv * (1.0 - k) + k) * (nl * (1.0 - k) + k) * 4.0 + 0.001);
  return d * g * (f0 + (1.0 - f0) * pow(1.0 - vh, 5.0)) * nl;
}

vec4 shade(vec3 from, vec3 dir) {
  float t = 9.0, id = 0.0;
  bool hit = false;
  for (int i = 0; i < 260; i++) {
    vec2 s = scene(from + dir * t);
    id = s.y;
    if (s.x < 0.0008) { hit = true; break; }
    t += s.x * 0.62;
    if (t > 17.0) break;
  }
  if (!hit) return vec4(0);

  int what = int(id + 0.5);
  vec3 w = from + dir * t, p = toHead(w), q = vec3(abs(p.x), p.yz), v = -dir;
  vec3 n = normalAt(w, 0.0016);
  vec3 colour = mix(vec3(dot(uSkin, vec3(0.3, 0.59, 0.11))), uSkin, 0.86);
  float rough = 0.5, f0 = 0.04, coat = 0.0, bleed = 0.0;
  bool strand = false;

  if (what == SKIN) {
    bleed = 1.0;
    rough = 0.50;
    float mottle = fbm(p * 7.0), pores = noise(p * 95.0);
    colour *= 0.90 + 0.20 * mottle;
    // Blood near the surface: cheeks, nose, ears and eyelids
    float red = 0.8 * exp(-dot(q - vec3(0.36, -0.26, 0.58), q - vec3(0.36, -0.26, 0.58)) * 14.0);
    red += 0.7 * exp(-dot(p - vec3(0, -0.34, 0.92), p - vec3(0, -0.34, 0.92)) * 60.0);
    red += 0.6 * smoothstep(0.70, 0.80, q.x) * step(abs(p.y + 0.1), 0.35);
    colour = mix(colour, colour * vec3(1.10, 0.74, 0.68), clamp(red * (0.55 + 1.1 * uFlush), 0.0, 1.0));
    colour *= mix(vec3(1), vec3(1.06, 0.80, 0.76), uFlush * 0.35);
    // Darker around the eyes
    float around = exp(-pow(length((q - EYE_AT).xy * vec2(0.85, 1.25)) - 0.13, 2.0) * 130.0) * step(0.3, p.z);
    colour *= mix(vec3(1), vec3(0.74, 0.63, 0.62), around * (0.26 + 0.35 * uAge));
    // Stubble
    vec3 j = dropJaw(q);
    float beard = smoothstep(-0.40, -0.58, p.y - 0.42 * smoothstep(0.38, 0.62, q.x)) * smoothstep(-1.12, -0.98, p.y) * smoothstep(-0.25, 0.05, p.z);
    beard = max(beard, smoothstep(0.24, 0.16, q.x) * smoothstep(-0.42, -0.46, p.y) * smoothstep(-0.60, -0.56, p.y) * step(0.3, p.z));
    colour = mix(colour, colour * vec3(0.50, 0.52, 0.56), beard * uStubble * (0.55 + 0.65 * noise(p * 60.0)));
    // Age spots and freckles
    colour *= 1.0 - 0.09 * uAge * smoothstep(0.66, 0.80, noise(p * 13.0 + 3.0));
    // Lip colour
    float wide = 0.215 + 0.035 * uSmile - 0.06 * uPucker, part = uOpen * 0.075;
    float ny = p.y - MOUTH_Y - 0.055 * uSmile * pow(min(q.x / wide, 1.2), 2.0);
    float bow = 0.066 + 0.012 * uSoft + part * 0.7 - 0.018 * exp(-q.x * q.x * 900.0) + 0.008 * exp(-pow((q.x - 0.055) * 26.0, 2.0));
    float shapeUp = bow * (1.0 - pow(min(q.x / wide, 1.0), 2.2)), shapeLow = (0.098 + 0.014 * uSoft + part * 2.0) * (1.0 - pow(min(q.x / wide, 1.0), 2.6));
    float lip = smoothstep(0.012, -0.012, ny - shapeUp) * smoothstep(0.014, -0.014, -ny - shapeLow) * step(0.4, p.z) * smoothstep(wide + 0.01, wide - 0.02, q.x);
    colour = mix(colour, uLips * (0.88 + 0.25 * noise(vec3(p.x * 85.0, p.y * 14.0, 0.0))), lip * LIP_STRENGTH);
    rough = mix(rough, 0.34, lip);
    // Oil on the forehead and nose
    rough -= 0.07 * smoothstep(0.30, 0.0, q.x) * step(0.4, p.z);
    rough += 0.10 * (pores - 0.5);
    vec3 bump = vec3(noise(p * 90.0 + 7.0), noise(p * 90.0 + 17.0), noise(p * 90.0 + 29.0)) - 0.5;
    n = normalize(n + bump * (0.085 + 0.05 * uAge) * (1.0 - lip * 0.5));
    #ifdef KOHL
    float line = exp(-pow((length((q - EYE_AT)) - EYE_R - 0.012) * 40.0, 2.0));
    vec3 e = q - EYE_AT;
    float up = asin(clamp(e.y / length(e), -1.0, 1.0)), ac = atan(e.x, e.z);
    float almond = 1.0 - pow(abs(ac + 0.03) / 0.86, 2.2);
    float top = uLid * 0.50 * almond + 0.06 * ac - 0.02, bottom = -(0.30 - 0.22 * uSquint) * almond + 0.06 * ac - 0.03;
    float ink = max(smoothstep(0.17, 0.05, abs(up - top - 0.03)), 0.6 * smoothstep(0.10, 0.03, abs(up - bottom + 0.02)));
    colour = mix(colour, vec3(0.035, 0.022, 0.022), ink * step(length(e), 0.20) * step(abs(ac), 0.92));
    #else
    vec3 e = q - EYE_AT;
    float up = asin(clamp(e.y / length(e), -1.0, 1.0)), ac = atan(e.x, e.z);
    float top = uLid * 0.50 * (1.0 - pow(abs(ac + 0.03) / 0.86, 2.2)) + 0.06 * ac - 0.02;
    colour = mix(colour, vec3(0.05, 0.03, 0.03), 0.75 * smoothstep(0.09, 0.02, abs(up - top - 0.01)) * step(length(e), 0.19) * step(abs(ac), 0.88));
    #endif
  } else if (what == EYE) {
    vec3 e = q - EYE_AT;
    vec3 look = normalize(vec3(uGaze.x * sign(p.x), uGaze.y, 1.0));
    float a = acos(clamp(dot(normalize(e), look), -1.0, 1.0));
    vec3 side = normalize(e - look * dot(e, look));
    float angle = atan(side.y, side.x);
    float iris = 0.55, pupil = 0.22;
    vec3 white = vec3(0.86, 0.82, 0.79);
    float veins = smoothstep(0.60, 0.72, noise(vec3(angle * 6.0, a * 9.0, 2.0)));
    white = mix(white, vec3(0.80, 0.42, 0.38), (veins * 0.22 + 0.35 * smoothstep(0.65, 1.25, a)) * (0.7 + 0.6 * uFlush));
    float fibres = 0.55 + 0.75 * noise(vec3(angle * 11.0, a * 5.0, 5.0));
    vec3 ring = uIris * fibres * mix(1.7, 0.75, smoothstep(pupil, iris, a));
    ring = mix(ring, uIris * 0.18, smoothstep(iris - 0.10, iris, a));
    ring = mix(vec3(0.004), ring, smoothstep(pupil - 0.03, pupil + 0.03, a));
    colour = mix(ring, white, smoothstep(iris - 0.03, iris + 0.03, a));
    rough = 0.07;
    f0 = 0.05;
    coat = 1.0;
    n = normalize(mix(e / length(e) * vec3(sign(p.x), 1, 1), n, 0.6));
  } else if (what == HAIR || what == BROW) {
    strand = true;
    hairFlow = vec2(p.x * 1.6, p.y);
    if (what == HAIR) hair(p);
    float s = noise(vec3(hairFlow.x * 60.0, hairFlow.y * 3.0, 1.0));
    colour = (uHair + 0.006) * (0.55 + 0.9 * s);
    #ifdef GREYING
    colour = mix(colour, vec3(0.62, 0.62, 0.64), GREYING * smoothstep(0.35, 0.65, noise(vec3(hairFlow.x * 38.0, hairFlow.y * 1.2, 4.0))));
    #endif
    if (what == BROW) colour = mix(uHair, uSkin * 0.35, 0.25) * (0.6 + 0.7 * s);
    #ifdef STREAK
    if (what == HAIR) colour = mix(colour, STREAK * (0.4 + s), smoothstep(0.62, 0.95, p.y) * smoothstep(-0.5, 0.2, p.z) * smoothstep(0.35, 0.60, noise(vec3(hairFlow.x * 7.0, 0.0, 3.0))));
    #endif
    rough = 0.42;
  } else if (what == TEETH) {
    colour = vec3(0.86, 0.83, 0.77);
    rough = 0.22;
    if (p.z > 0.3 && p.y < -0.4 && p.y > -0.8 && w.y > -1.0) {
      colour *= 0.62 + 0.38 * smoothstep(0.0, 0.10, abs(sin(p.x * 34.0)));
      colour *= 1.15;
    } else { rough = 0.75; colour = vec3(0.84, 0.83, 0.81); }
  } else if (what == MOUTH) {
    colour = vec3(0.42, 0.13, 0.13);
    rough = 0.3;
  } else if (what == METAL) {
    colour = vec3(0.90, 0.62, 0.25);
    rough = 0.22;
    f0 = 0.9;
  } else if (what == GLASS) {
    colour = FRAME;
    rough = 0.18;
    coat = 0.6;
  } else {
    colour = what == CLOTH ? uCloth : what == CLOTH2 ? uCloth2 : what == ACCENT ? uAccent : uCloth2 * 0.35;
    rough = 0.82;
    // Threads
    vec2 weave = w.xy * 150.0;
    float thread = 0.5 + 0.5 * sin(weave.x) * sin(weave.y);
    colour *= 0.88 + 0.16 * thread + 0.12 * (fbm(w * 5.0) - 0.45);
    n = normalize(n + 0.07 * vec3(cos(weave.x) * sin(weave.y), sin(weave.x) * cos(weave.y), 0.0));
    #ifdef CHECKS
    if (what == CLOTH) {
      vec2 c = abs(fract(w.xy * 3.6 + 0.1 * folds(w) * 30.0) - 0.5);
      colour = mix(colour, uCloth2, 0.55 * smoothstep(0.26, 0.24, c.x) + 0.0);
      colour = mix(colour, uCloth2, 0.45 * smoothstep(0.26, 0.24, c.y));
      colour = mix(colour, vec3(0.85), 0.5 * max(smoothstep(0.035, 0.02, abs(c.x - 0.40)), smoothstep(0.035, 0.02, abs(c.y - 0.40))));
    }
    #endif
    #ifdef SCARF
    if (what == ACCENT) {
      float bandIt = smoothstep(0.42, 0.44, abs(fract(w.y * 2.6 + w.x * 0.6) - 0.5));
      colour = mix(colour, vec3(0.86, 0.80, 0.70), bandIt * 0.8);
    }
    #endif
    #ifdef SAREE
    if (what == ACCENT) { colour = mix(vec3(0.80, 0.50, 0.12), vec3(0.95, 0.72, 0.30), thread); rough = 0.38; f0 = 0.4; }
    if (what == CLOTH) {
      vec2 c = fract(w.xy * 4.5) - 0.5;
      colour = mix(colour, vec3(0.90, 0.62, 0.22), 0.8 * smoothstep(0.07, 0.05, length(c)));
      rough = 0.5;
    }
    #endif
  }

  // ---------- Light ----------
  float ao = openness(w, n);
  vec3 key = normalize(vec3(-0.62, 0.62, 0.78)), fill = normalize(vec3(0.85, 0.15, 0.62)), rim = normalize(vec3(0.75, 0.55, -0.85)), rim2 = normalize(vec3(-0.9, 0.35, -0.7));
  float ks = shadowTo(w + n * 0.012, key, 0.16, 3.0);
  float rs = shadowTo(w + n * 0.012, rim, 0.12, 2.5);
  float nk = dot(n, key);
  vec3 keyLight = vec3(1.0, 0.93, 0.84) * 3.3, fillLight = vec3(0.70, 0.78, 1.0) * 0.72, rimLight = vec3(0.90, 0.94, 1.0) * 2.7;

  vec3 diffuse;
  if (bleed > 0.0) {
    // Light travels a little way under skin, so its shadows have a warm red edge
    vec3 wrap = vec3(0.42, 0.16, 0.10);
    vec3 soft = clamp((nk + wrap) / (1.0 + wrap), 0.0, 1.0);
    vec3 shadowed = pow(vec3(ks), vec3(0.62, 0.95, 1.05));
    diffuse = keyLight * soft * soft * shadowed * 0.96;
    // Ears glow with light from behind
    float ear = smoothstep(0.72, 0.84, q.x) * step(abs(p.y + 0.1), 0.35);
    diffuse += vec3(1.6, 0.32, 0.14) * ear * rs * 0.55;
  } else diffuse = keyLight * max(nk, 0.0) * ks;
  diffuse += fillLight * (0.5 + 0.5 * dot(n, fill)) * ao;
  diffuse += rimLight * max(dot(n, rim), 0.0) * rs * 0.55 + rimLight * vec3(1.0, 0.85, 0.7) * max(dot(n, rim2), 0.0) * 0.30 * ao;
  vec3 sky = mix(vec3(0.62, 0.48, 0.42), vec3(0.66, 0.74, 0.92), 0.5 + 0.5 * n.y);
  vec3 dim = bleed > 0.0 ? pow(vec3(ao), vec3(0.72, 1.05, 1.15)) : vec3(ao);
  diffuse += sky * dim * 0.80;
  // Teeth and tongue sit in the dark
  if ((what == TEETH || what == MOUTH) && w.y > -1.0 && p.y < -0.4 && p.y > -0.9) diffuse = diffuse * (0.35 + 0.65 * smoothstep(0.0, 0.8, ao)) + (what == TEETH ? 0.55 : 0.12);

  vec3 light = colour * diffuse / PI * 1.55;
  float glow = 0.0;
  if (strand) {
    // Two bands of shine along the hair, as on real strands
    vec3 along = what == HAIR && p.y > 0.4 ? normalize(cross(n, normalize(vec3(p.z + 0.2, 0.0, -p.x)))) : normalize(vec3(0.12 * p.x, -1.0, 0.15));
    along = normalize(along - n * dot(along, n) + 0.25 * n * (noise(vec3(hairFlow.x * 50.0, hairFlow.y * 2.0, 8.0)) - 0.5));
    for (int i = 0; i < 2; i++) {
      vec3 l = i == 0 ? key : rim;
      float s = i == 0 ? ks : rs;
      vec3 h = normalize(l + v);
      float a = dot(normalize(along + n * 0.08), h), b = dot(normalize(along - n * 0.16), h);
      float fade = smoothstep(-0.3, 0.6, dot(n, l)) * s * (i == 0 ? 1.0 : 1.3);
      light += fade * (vec3(0.10) * pow(max(1.0 - a * a, 0.0), 40.0) + (uHair * 2.4 + 0.022) * pow(max(1.0 - b * b, 0.0), 10.0)) * ao;
    }
    light += room(reflect(-v, n)) * 0.012 * ao;
  } else {
    light += keyLight * highlight(n, v, key, rough, f0) * ks * (f0 > 0.3 ? colour : vec3(1));
    light += rimLight * highlight(n, v, rim, rough, f0) * rs * 0.55;
    light += fillLight * highlight(n, v, fill, rough, f0) * ao;
    if (bleed > 0.0) light += keyLight * highlight(n, v, key, 0.28, 0.028) * ks * 0.30;
    float fres = f0 + (1.0 - f0) * pow(1.0 - max(dot(n, v), 0.0), 5.0);
    vec3 r = room(reflect(-v, n));
    float gloss = f0 > 0.3 ? 0.75 : coat > 0.0 ? coat : (1.0 - rough) * 0.35;
    light += r * fres * gloss * ao * (f0 > 0.3 ? colour : vec3(1));
    if (what == EYE) {
      // The upper lid shades the eye
      float under = smoothstep(0.0, 0.55, ao);
      light *= 0.42 + 0.68 * under;
    }
    if (what >= CLOTH) light += colour * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.20 * ao;
  }

  return vec4(light, 1.0);
}

void main() {
  vec2 px = gl_FragCoord.xy + uOffset;
  vec2 uv = (px / uSize) * 2.0 - 1.0;
  vec3 from = vec3(0.0, -0.10, 13.0);
  vec3 to = vec3(uv.x * 2.05, uv.y * 2.05 - 0.21, 0.0);
  vec4 c = shade(from, normalize(to - from));
  // Film-like tones
  vec3 x = c.rgb * 0.86;
  x = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  c.rgb = pow(clamp(x, 0.0, 1.0), vec3(1.0 / 2.2)) * c.a;
  result = c;
}
