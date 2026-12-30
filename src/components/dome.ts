export const AYAAT = 6236;
export const NEVER = 1e6;

const vertex = `
attribute vec3 place; attribute vec3 trait; attribute float out_; // trait: seed, size, which ayah
// out_: the second it goes out, or minus the second it comes back
uniform float t, clock, turn, voice, dpr, zoom, one, warm, rise; uniform vec2 wide, apex, seat, screen; uniform vec3 hand; // hand: where a finger is and how firmly; wide: half width and height of the dome
varying vec4 tint; varying float flare;
void main() {
  float c = cos(turn), s = sin(turn);
  vec3 p = vec3(c * place.x + s * place.z, place.y, c * place.z - s * place.x);
  p *= 1. + voice * .07 * sin(place.y * 10. + clock * 6. + trait.x * 1.5); // the voice runs down the dome in waves
  p.yz = mat2(.97, .24, -.24, .97) * p.yz;
  float near = 1. / (1.45 - .45 * p.z);
  vec2 at = vec2(p.x * wide.x, (p.y - 1.) * wide.y) * mix(.8, 1.15, near - .4) + apex;
  vec2 away = (at - hand.xy) * screen; // the stars part around a finger and light up
  float touch = hand.z * exp(-dot(away, away) * 9.);
  at += away / (length(away) + .02) * touch * .16 / screen;
  float order = (1. - place.y) * .9;
  float born = smoothstep(0., .9, t - order);
  float gone = out_ > 0. ? smoothstep(0., .5, t - out_ - order * .5) : 1. - smoothstep(0., .5, t + out_);
  float ember = mix(.12, .5, smoothstep(rise + 2., rise + 6., t));
  float twinkle = .82 + .18 * sin(clock * (1. + trait.x * 2.) + trait.x * 40.);
  float light = born * mix(1., ember, gone) * twinkle * (1. + voice * .5 + touch * 1.6) * mix(.6, 1.35, near - .4) * smoothstep(-.35, .35, place.y + .1);
  float chosen = max(step(warm + .01, out_), step(out_, 0.)) * smoothstep(warm, warm + .8, t) * (1. - gone);
  vec3 cold = mix(vec3(.42, .64, 1.), vec3(.95, .97, 1.), fract(trait.x * 7.3));
  vec3 color = mix(cold, vec3(1., .74, .48), step(.8, fract(trait.x * 3.7)));
  flare = step(abs(trait.z - one), .5) * smoothstep(rise, rise + 1.4, t);
  gl_Position = vec4(mix(at, seat, flare), 0., 1.);
  gl_PointSize = dpr * mix((trait.y * near + chosen * 12.) * zoom, 250. * zoom, flare);
  tint = vec4(mix(color, vec3(1., .86, .56), max(chosen, flare)), max(max(light, chosen), flare));
}`;

const fragment = `
precision mediump float; varying vec4 tint; varying float flare;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.; float d = length(p);
  float dot_ = exp(-d * d * 14.) + .35 * exp(-d * d * 3.5) * (1. - d);
  vec2 q = abs(p);
  float rays = exp(-q.x * q.x * 9000.) * exp(-q.y * 5.) + exp(-q.y * q.y * 9000.) * exp(-q.x * 5.);
  float star = exp(-d * d * 260.) * 1.3 + exp(-d * 8.) * .6 + rays * .6;
  float a = mix(dot_, star, flare) * smoothstep(1., .75, d) * tint.a;
  gl_FragColor = vec4(mix(tint.rgb, vec3(1.), min(1., a * a * .7)) * a, a);
}`;

export type Sky = {
  out: Float32Array; // for each ayah, when its star goes out; minus the second it comes back
  one: number; // the ayah whose star comes forward, at `rise`
  rise: number;
  warm: number; // when the stars still lit turn gold
  seat?: [number, number]; // where that star comes to rest
};

export type Motion = {
  turn: number; // how far the sky has turned, in radians
  voice: number; // how loud someone is, 0 to 1
  hand: [x: number, y: number, held: number]; // a finger on the sky, from -1 to 1 each way
};

/** Sets out a star for every ayah on a dome, and returns a function that draws one moment of it. */
export function dome(el: HTMLCanvasElement) {
  const gl = el.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  let seed = 72;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const data = new Float32Array(AYAAT * 6);
  for (let i = 0; i < AYAAT; i++) {
    const y = 1 - ((i + 0.5) / AYAAT) * 1.25;
    const turn = random() * 6.2832;
    const out = 1 + (random() + random() + random() - 1.5) * 0.09 + (random() > 0.97 ? random() * 0.35 : 0); // a shell, with strays
    const flat = Math.sqrt(1 - y * y) * out;
    const size = 3 + 5 * random() ** 3 + (random() > 0.98 ? 8 + 14 * random() : 0);
    data.set([Math.cos(turn) * flat, y * out, Math.sin(turn) * flat, random(), size, i], i * 6);
  }
  const attribute = (name: string, count: number, stride: number, offset: number) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, count, gl.FLOAT, false, stride, offset);
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  attribute("place", 3, 24, 0);
  attribute("trait", 3, 24, 12);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, AYAAT * 4, gl.DYNAMIC_DRAW);
  attribute("out_", 1, 4, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE); // light adds up
  const set = (name: string, ...v: number[]) => {
    const at = gl.getUniformLocation(program, name);
    if (v.length === 3) gl.uniform3f(at, v[0], v[1], v[2]);
    else if (v.length === 2) gl.uniform2f(at, v[0], v[1]);
    else gl.uniform1f(at, v[0]);
  };

  return (sky: Sky, seconds: number, now: number, { turn, voice, hand }: Motion = { turn: now * 0.06, voice: 0, hand: [0, 0, 0] }) => {
    const dpr = Math.min(2, devicePixelRatio);
    const [w, h] = [Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr)];
    if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
    gl.viewport(0, 0, w, h);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, sky.out);
    set("t", seconds);
    set("clock", now);
    set("turn", turn);
    set("voice", voice);
    set("hand", ...hand);
    set("screen", w / Math.min(w, h), h / Math.min(w, h));
    set("dpr", dpr);
    set("zoom", Math.min(2, Math.max(1, el.clientWidth / 800))); // bigger screen, bigger stars
    set("one", sky.one);
    set("warm", sky.warm);
    set("rise", sky.rise);
    const apex: [number, number] = [0, w > h ? 0.2 : 0.08];
    set("apex", ...apex);
    set("seat", ...(sky.seat ?? apex));
    set("wide", w > h ? 1.02 : 1.5, w > h ? 1.15 : 0.75);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, AYAAT);
  };
}
