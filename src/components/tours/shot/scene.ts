/**
 * The 3D half of the shot, in plain WebGL2 so the page carries no 3D library.
 *
 * Two pictures share one canvas:
 *  - "drawing": the street view, held as model + photo + distance. The model is one
 *    tone from dark to light, like an unpainted architect's model. The photo spreads
 *    outward from the building through real space, not across the screen.
 *  - "rooms": 360 degree scenes, each pushed out to its true distance, so moving
 *    between two of them is a move through the room and not a cross-fade.
 *
 * World axes are the tour's own: x east, y north, z up, in metres.
 */

import { MEDIA } from '@/data/waha-one';
import { grab } from './grab';

export type Frame = 'wide' | 'tall';
export type RoomId = 'a1' | 'a2' | 'a3' | 'a4' | 'a5' | 'r1';

const RAD = Math.PI / 180;

/** Half-extents of the film frame, as tangents. The canvas is cropped to match the film's object-fit: cover. */
const FRAME = { wide: [1, 0.5625], tall: [0.5625, 1] } as const;

/** Slice of the sphere each drawing covers, in degrees: half yaw, lowest pitch, highest pitch. */
const SLICE = { wide: [52, -45, 41], tall: [40, -60, 54] } as const;
const FILE = { wide: 'w', tall: 't' } as const;

const STREET = [13.4, -37, 29.5] as const;
export const ROOM_AT: Record<RoomId, readonly [number, number, number]> = {
  a1: [8.6, 15.6, 17.756],
  a2: [12.3, 14.85, 17.756],
  a3: [8.75, 21, 17.756],
  a4: [13.05, 21, 17.756],
  a5: [8.12, 25.42, 17.756],
  r1: [6.35, 12.8, 28.776],
};

const HEAD = `#version 300 es
precision highp float; precision highp int;
`;

const DRAW_VS = `${HEAD}
layout(location=0) in vec2 aUv;
uniform vec3 uSlice; uniform mat4 uView; uniform vec3 uShift; uniform sampler2D uDepth;
out vec3 vPos;
void main(){
  float yaw = mix(-uSlice.x, uSlice.x, aUv.x), pitch = mix(uSlice.z, uSlice.y, aUv.y);
  vec3 d = vec3(sin(yaw)*cos(pitch), cos(yaw)*cos(pitch), sin(pitch));
  float dist = 20.0 * exp(textureLod(uDepth, aUv, 0.0).r * 5.2983174);
  vPos = d * dist;
  gl_Position = uView * vec4(vPos - uShift, 1.0);
}`;

const DRAW_FS = `${HEAD}
in vec3 vPos; out vec4 o; uniform vec3 uSlice;
uniform sampler2D uModel, uPhoto, uMask; uniform vec3 uEye;
uniform float uPen, uBuilt, uSpread, uLod;
float h(vec2 p){ p = fract(p*vec2(.1031,.11369)); p += dot(p, p.yx+19.19); return fract((p.x+p.y)*p.x); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f*=f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
const vec3 PAPER = vec3(236., 239., 234.) / 255.;
// one material, from deep shade to lit stone; the top of the scale is the page itself
vec3 clay(float t){
  vec3 c = mix(vec3(27.,39.,33.), vec3(61.,77.,69.), clamp(t/.2, 0., 1.));
  c = mix(c, vec3(111.,125.,115.), clamp((t-.2)/.22, 0., 1.));
  c = mix(c, vec3(160.,166.,152.), clamp((t-.42)/.2, 0., 1.));
  c = mix(c, vec3(201.,197.,181.), clamp((t-.62)/.18, 0., 1.));
  c = mix(c, vec3(220.,217.,204.), clamp((t-.8)/.1, 0., 1.));
  return mix(c/255., PAPER, clamp((t-.9)/.1, 0., 1.));
}
void main(){
  // read the picture along the true line of sight, so depth edges never bend it
  vec2 vUv = vec2(atan(vPos.x, vPos.y)/uSlice.x*.5 + .5, (uSlice.z - asin(vPos.z/length(vPos)))/(uSlice.z - uSlice.y));
  vec3 P = uEye + vPos;
  // distance from the building, squeezed so the street and the hills take similar time
  float far = clamp(log(1.0 + length(P.xy - vec2(13.7, 6.0)) / 14.0) / 5.66, 0.0, 1.0);
  float grain = n(vUv*vec2(46.,40.))*.55 + n(vUv*vec2(190.,164.))*.45;
  float q = far*.86 + grain*.14;
  float mask = textureLod(uMask, vUv, uLod).r;
  float pen = smoothstep(far - .34, far + .02, uPen*1.38 - .34); // rises evenly, outward from the building
  float tone = textureLod(uModel, vUv, uLod).r;
  tone = mix(1.0, mix(tone, 1.0, smoothstep(.96, .985, tone)), pen);
  float lead = uSpread*1.16 - q;
  float wash = smoothstep(0.0, .1, lead);
  float built = mask * smoothstep(0.0, .8, uBuilt*1.95 - (P.z/32.0)*.9 - grain*.25); // colour climbs from the street up
  float photo = max(wash, built);
  vec3 c = textureLod(uPhoto, vUv, uLod).rgb;
  // the colour arrives like a wash: pale at its leading edge
  c = mix(c, vec3(.965,.975,.965), (1.0 - smoothstep(.02, .17, lead)) * .22 * wash * (1.0 - built));
  // lay the model on the page like a print: where it is as light as the paper, the headline shows through
  vec3 m = clay(tone);
  // distance takes the warmth out, which also keeps the headline one clean colour where it crosses the hills
  m = mix(m, PAPER * vec3(.95, 1., .965) * dot(m/PAPER, vec3(.3, .5, .2)), smoothstep(90., 380., length(vPos)) * smoothstep(1.0, .93, tone));
  vec3 k = 1.0 - m/PAPER;
  float a = clamp(max(k.r, max(k.g, k.b)), 0.0, 1.0);
  o = vec4(mix(max(m - PAPER*(1.0 - a), 0.0), c, photo), mix(a, 1.0, photo));
}`;

const ROOM_VS = `${HEAD}
layout(location=0) in vec3 aDir;
uniform mat4 uView; uniform vec3 uOff; uniform sampler2D uDepth;
out vec3 vDir;
void main(){
  vec3 d = normalize(aDir);
  float pole = abs(d.x)+abs(d.y) < 1e-5 ? 1.0 : 0.0;
  vec2 uv = vec2(.5 + atan(d.x, d.y+pole)*.15915494, .5 - asin(clamp(d.z,-1.,1.))*.31830989);
  ivec2 size = textureSize(uDepth, 0);
  vec2 c = texelFetch(uDepth, ivec2(clamp(uv*vec2(size), vec2(0.), vec2(size)-1.)), 0).rg;
  float dist = .05 * exp((c.r*65280. + c.g*255.)/65535. * 11.2897819);
  vDir = d*dist; // position, not direction: its interpolation stays on the line of sight
  gl_Position = uView * vec4(d*dist + uOff, 1.0);
}`;

const ROOM_FS = `${HEAD}
in vec3 vDir; out vec4 o; uniform samplerCube uCube; uniform float uAlpha;
void main(){ o = vec4(texture(uCube, vec3(-vDir.x, vDir.z, -vDir.y)).rgb, 1.0) * uAlpha; }`;

type GL = WebGL2RenderingContext;

function program(gl: GL, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
  const at = new Map<string, WebGLUniformLocation | null>();
  return { p, u: (name: string) => (at.has(name) ? at.get(name)! : (at.set(name, gl.getUniformLocation(p, name)), at.get(name)!)) };
}

const RAW: ImageBitmapOptions = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };

const picture = async (url: string) => createImageBitmap(await grab(url), RAW);

/** Column-major view-projection for a camera at the origin. */
function camera(yaw: number, pitch: number, tx: number, ty: number, near: number) {
  const [sy, cy, sp, cp] = [Math.sin(yaw * RAD), Math.cos(yaw * RAD), Math.sin(pitch * RAD), Math.cos(pitch * RAD)];
  const r = [cy, -sy, 0];
  const u = [-sy * sp, -cy * sp, cp];
  const f = [sy * cp, cy * cp, sp];
  const far = 9000;
  const a = (far + near) / (far - near);
  const b = (-2 * far * near) / (far - near);
  return new Float32Array([
    r[0] / tx, u[0] / ty, f[0] * a, f[0],
    r[1] / tx, u[1] / ty, f[1] * a, f[1],
    r[2] / tx, u[2] / ty, f[2] * a, f[2],
    0, 0, b, 0,
  ]);
}

interface Room {
  low?: WebGLTexture;
  full?: WebGLTexture;
  depth?: WebGLTexture;
  ready?: Promise<void>;
  sharp?: Promise<void>;
}

export interface DrawingState {
  /** 0..1: how far the pen has got */
  pen: number;
  /** 0..1: the building itself, in colour */
  built: number;
  /** 0..1: colour over everything else */
  spread: number;
  pitch: number;
  /** small sideways / vertical camera shift in metres */
  shift: [number, number];
}

export class Scene {
  readonly gl: GL;
  private draw: ReturnType<typeof program>;
  private room: ReturnType<typeof program>;
  private grid: { vao: WebGLVertexArrayObject; count: number };
  private cube: { vao: WebGLVertexArrayObject; count: number };
  private sheets: Partial<Record<'model' | 'photo' | 'mask' | 'depth', WebGLTexture>> = {};
  private rooms = new Map<RoomId, Room>();
  private frame: Frame = 'wide';
  private big: boolean;
  /** width of the drawing in pixels */
  private wide = 2704;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no webgl2');
    this.gl = gl;
    this.draw = program(gl, DRAW_VS, DRAW_FS);
    this.room = program(gl, ROOM_VS, ROOM_FS);
    this.grid = this.makeGrid(180, 150);
    this.cube = this.makeCube(56);
    this.big = Math.max(screen.width, screen.height) * Math.min(devicePixelRatio, 2) > 1700 && screen.width > 820;
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  }

  private makeGrid(nx: number, ny: number) {
    const v: number[] = [];
    const idx: number[] = [];
    for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) v.push(x / nx, y / ny);
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) {
        const a = y * (nx + 1) + x;
        idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
      }
    return this.mesh(v, idx, 2);
  }

  private makeCube(k: number) {
    // right, up, forward of each face
    const faces = [
      [1, 0, 0, 0, 0, 1, 0, 1, 0], [0, -1, 0, 0, 0, 1, 1, 0, 0], [-1, 0, 0, 0, 0, 1, 0, -1, 0],
      [0, 1, 0, 0, 0, 1, -1, 0, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [1, 0, 0, 0, 1, 0, 0, 0, -1],
    ];
    const v: number[] = [];
    const idx: number[] = [];
    for (const m of faces) {
      const base = v.length / 3;
      for (let y = 0; y <= k; y++)
        for (let x = 0; x <= k; x++) {
          const a = (x / k) * 2 - 1;
          const b = (y / k) * 2 - 1;
          for (let i = 0; i < 3; i++) v.push(m[i] * a + m[3 + i] * b + m[6 + i]);
        }
      for (let y = 0; y < k; y++)
        for (let x = 0; x < k; x++) {
          const a = base + y * (k + 1) + x;
          idx.push(a, a + 1, a + k + 1, a + 1, a + k + 2, a + k + 1);
        }
    }
    return this.mesh(v, idx, 3);
  }

  private mesh(v: number[], idx: number[], size: number) {
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, count: idx.length };
  }

  private flat(img: ImageBitmap, kind: 'grey' | 'colour' | 'data') {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    const [inner, fmt] = kind === 'grey' ? [gl.R8, gl.RED] : kind === 'colour' ? [gl.RGBA8, gl.RGBA] : [gl.RGBA8, gl.RGBA];
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, fmt, gl.UNSIGNED_BYTE, img);
    const mip = kind !== 'data';
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    img.close();
    return t;
  }

  /** The model first, so the street can start to appear; then the photo. */
  async loadDrawing(frame: Frame, onModel: () => void, onPhoto: () => void) {
    this.frame = frame;
    const base = `${MEDIA}/hero.${FILE[frame]}`;
    const [model, mask, depth, photo] = [picture(`${base}.model.webp`), picture(`${base}.mask.webp`), picture(`${base}.depth.png`), picture(`${base}.color.webp`)];
    photo.catch(() => {});
    const a = await Promise.all([model, mask, depth]);
    this.wide = a[0].width;
    this.sheets.model = this.flat(a[0], 'grey');
    this.sheets.mask = this.flat(a[1], 'grey');
    this.sheets.depth = this.flat(a[2], 'grey');
    onModel();
    this.sheets.photo = this.flat(await photo, 'colour');
    onPhoto();
  }

  /** One face per frame, so a large room never costs a visible hitch. */
  private async cubeFrom(faces: ImageBitmap[]) {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 1, gl.RGBA8, faces[0].width, faces[0].width);
    // front, left, right, back, top, bottom as stored; where each sits in a GL cube map
    const to = [gl.TEXTURE_CUBE_MAP_NEGATIVE_Z, gl.TEXTURE_CUBE_MAP_POSITIVE_X, gl.TEXTURE_CUBE_MAP_NEGATIVE_X, gl.TEXTURE_CUBE_MAP_POSITIVE_Z, gl.TEXTURE_CUBE_MAP_POSITIVE_Y, gl.TEXTURE_CUBE_MAP_NEGATIVE_Y];
    for (const [i, img] of faces.entries()) {
      if (i) await new Promise(requestAnimationFrame);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
      gl.texSubImage2D(to[i], 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img);
      img.close();
    }
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
    // always seen enlarged, so no mipmaps: they would also draw hairlines where near meets far
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }

  /** A small version of the whole room: quick to fetch, enough to stand in. */
  loadRoom(id: RoomId) {
    const room = this.rooms.get(id) ?? {};
    this.rooms.set(id, room);
    room.ready ??= (async () => {
      const [depth, sheet] = await Promise.all([picture(`${MEDIA}/rooms/${id}.depth.png`), grab(`${MEDIA}/rooms/${id}.low.webp`)]);
      const faces = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => createImageBitmap(sheet, (i % 3) * 512, Math.floor(i / 3) * 512, 512, 512, RAW)));
      room.depth = this.flat(depth, 'data');
      room.low = await this.cubeFrom(faces);
    })();
    room.ready.catch(() => { room.ready = undefined; });
    return room.ready;
  }

  /** The same room at full detail, fetched once someone is actually in it. */
  sharpen(id: RoomId, done: () => void) {
    const room = this.rooms.get(id);
    if (!room?.low || room.sharp) return;
    const size = this.big ? 1536 : 1024;
    room.sharp = Promise.all([...'flrbud'].map((f) => picture(`${MEDIA}/rooms/${id}.${f}.${size}.webp`))).then(async (faces) => {
      room.full = await this.cubeFrom(faces);
      done();
    });
    room.sharp.catch(() => { room.sharp = undefined; });
  }

  has(id: RoomId) {
    return !!this.rooms.get(id)?.low;
  }

  resize(maxRatio: number) {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const k = Math.min(devicePixelRatio || 1, maxRatio);
    const [W, H] = [Math.round(w * k), Math.round(h * k)];
    if (this.canvas.width !== W || this.canvas.height !== H) {
      this.canvas.width = W;
      this.canvas.height = H;
    }
  }

  private lens(frame: Frame): [number, number] {
    const a = this.canvas.width / Math.max(1, this.canvas.height);
    const [x, y] = FRAME[frame];
    return a > x / y ? [x, x / a] : [y * a, y];
  }

  private begin() {
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
  }

  private bind(unit: number, target: number, tex: WebGLTexture | undefined, at: WebGLUniformLocation | null) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, tex ?? null);
    gl.uniform1i(at, unit);
  }

  drawing(s: DrawingState) {
    const gl = this.gl;
    this.begin();
    if (!this.sheets.model) return;
    const { p, u } = this.draw;
    const [half, low, high] = SLICE[this.frame];
    gl.disable(gl.BLEND);
    gl.useProgram(p);
    this.bind(0, gl.TEXTURE_2D, this.sheets.model, u('uModel'));
    this.bind(1, gl.TEXTURE_2D, this.sheets.photo ?? this.sheets.model, u('uPhoto'));
    this.bind(2, gl.TEXTURE_2D, this.sheets.mask, u('uMask'));
    this.bind(3, gl.TEXTURE_2D, this.sheets.depth, u('uDepth'));
    gl.uniform3f(u('uSlice'), half * RAD, low * RAD, high * RAD);
    const [tx, ty] = this.lens(this.frame);
    // one level of detail for the whole picture; the automatic choice goes wrong where near meets far
    gl.uniform1f(u('uLod'), Math.max(0, Math.log2(((this.wide / (2 * half * RAD)) * 2 * tx) / this.canvas.width) - 0.35));
    gl.uniformMatrix4fv(u('uView'), false, camera(0, s.pitch, tx, ty, 2));
    gl.uniform3f(u('uShift'), s.shift[0], 0, s.shift[1]);
    gl.uniform3f(u('uEye'), ...STREET);
    gl.uniform1f(u('uPen'), s.pen);
    gl.uniform1f(u('uBuilt'), this.sheets.photo ? s.built : 0);
    gl.uniform1f(u('uSpread'), this.sheets.photo ? s.spread : 0);
    gl.bindVertexArray(this.grid.vao);
    gl.drawElements(gl.TRIANGLES, this.grid.count, gl.UNSIGNED_INT, 0);
  }

  /**
   * One room, or a move of t (0..1) to the next: a step towards it, a dissolve, and the
   * last step in. Walking the whole way would drag the camera through the walls.
   */
  inside(frame: Frame, yaw: number, pitch: number, at: RoomId, to: RoomId | null, t: number) {
    const gl = this.gl;
    this.begin();
    const { p, u } = this.room;
    const a = ROOM_AT[at];
    const b = to ? ROOM_AT[to] : a;
    const way = [0, 1, 2].map((i) => b[i] - a[i]);
    const stride = Math.min(0.5, 1.1 / Math.max(0.01, Math.hypot(...way)));
    gl.useProgram(p);
    gl.uniformMatrix4fv(u('uView'), false, camera(yaw, pitch, ...this.lens(frame), 0.03));
    gl.bindVertexArray(this.cube.vao);
    const one = (id: RoomId, alpha: number, step: number) => {
      const room = this.rooms.get(id);
      if (!room?.low) return;
      this.bind(0, gl.TEXTURE_CUBE_MAP, room.full ?? room.low, u('uCube'));
      this.bind(1, gl.TEXTURE_2D, room.depth, u('uDepth'));
      gl.uniform3f(u('uOff'), -way[0] * step, -way[1] * step, -way[2] * step);
      gl.uniform1f(u('uAlpha'), alpha);
      gl.drawElements(gl.TRIANGLES, this.cube.count, gl.UNSIGNED_INT, 0);
    };
    gl.disable(gl.BLEND);
    one(at, 1, t * stride);
    if (to && t > 0) {
      const k = Math.min(1, Math.max(0, (t - 0.22) / 0.5));
      gl.enable(gl.BLEND);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      one(to, k * k * (3 - 2 * k), (t - 1) * stride);
    }
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
