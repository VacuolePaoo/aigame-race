import { T, V, PI, sin, tau, rand, lerp, texture, basic, radial, clamp } from './kit.js';
import { carMaterials } from './car.js';
// Sky zenith, horizon, fog, sun, ground bounce, fill light and sun direction.
const lightSets = [
  [0x307dba, 0xffb078, 0xffbb8d, 0xffdfae, 0xb28895, 0xcdeaff, [0.39, 0.255, -0.94]],
  [0x247ec4, 0xd4f7ff, 0x9fcce2, 0xffedbb, 0x9ba89b, 0xe4f4ff, [-0.6, 0.65, -0.28]],
  [0x13143c, 0xce4f91, 0x4d4382, 0x9cd9ff, 0xcb85d6, 0xc6cbff, [-0.52, 0.47, -0.69]],
  [0x086698, 0xffd485, 0xffb576, 0xffdb9d, 0xb25d41, 0xffefd2, [-0.43, 0.5, -0.72]],
  [0x04082d, 0x3575a9, 0x537fb4, 0xcaf3ff, 0x8faec9, 0xe2ecff, [0.26, 0.42, -0.8]],
  [0x6d31b4, 0xff9a78, 0xb677be, 0xffe8aa, 0xd393f8, 0xf0edff, [0.31, 0.62, -0.61]],
];
const noise = `
float hash(vec2 st){ vec3 p=fract(vec3(st.xyx)*.1031); p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z); }
float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float cloud(vec2 st){return noise(st)*.55+noise(st*2.14)*.264+noise(st*5.38)*.126+noise(st*13.1)*.06;}
`;
const skyFrag = `
uniform vec3 highCol,lowCol,sunCol,sun,fogCol;
uniform float clock,phase,id;
varying vec3 ray;
${noise}
void main(){
 vec3 d=normalize(ray); float h=clamp(d.y,0.,1.);float l=max(0.,dot(d,sun));
 vec3 c=mix(lowCol,highCol,smoothstep(-.065,.72,h));
 vec2 uv=d.xz/max(.12,h+.08)*1.25;
 float m=cloud(uv*vec2(1.,1.48)+vec2(clock*.013,phase*2.));
 float cl=smoothstep(.478,.675,m)*smoothstep(.0,.19,h);
 c=mix(c,mix(highCol*.679,sunCol*1.25,smoothstep(.46,.733,m)),cl*(id==2.?.31:id==4.?.26:.68));
 if(id==4.||id==2.){
  c+=vec3(.69,.97,1.3)*smoothstep(.9994,1.,hash(floor(d.xz/(h+.23)*417.)))*smoothstep(.1,.32,h);
  if(id==4.){
    float a=d.x*4.+d.z*1.9+clock*.067;
    float band=h-.277-.098*sin(a)-.066*sin(a*2.14);
    c+=mix(vec3(.45,.08,1.),vec3(.02,1.,.63),noise(vec2(a,3.)))*exp(-abs(band)*9.)*(.26+1.08*noise(vec2(a*54.,phase+1.)))*smoothstep(0.,.09,band+.069);
  }
 }
 c+=sunCol*(pow(l,9.)*.38+pow(l,65.)*.7+pow(l,390.)*.6);
 c+=sunCol*smoothstep(.9982,.99848,l)*3.1;
 c=mix(fogCol,c,smoothstep(-.09,.097,d.y));
 gl_FragColor=vec4(c,1.);
}`;
function panorama(w, sky, night) {
  const r = rand(652);
  const env = texture(1024, 512, (c, x, y) => {
    const g = c.createLinearGradient(0, 0, 0, y);
    const cols = night
      ? ['#122159', '#454eac', '#eab6fa', '#434983', '#191b27']
      : ['#88bbf7', '#ecf4ff', '#ffe6b9', '#866556', '#312d39'];
    cols.forEach((col, i) => g.addColorStop([0, 0.34, 0.49, 0.51, 1][i], col));
    c.fillStyle = g;
    c.fillRect(0, 0, x, y);
    for (let i = 0; i < 70; i++) {
      const left = r() * x,
        width = 5 + r() * 67,
        h = 26 + r() * 100;
      c.fillStyle = r() < 0.32 ? (night ? '#63dffd' : '#fdfdf3') : '#191e37';
      c.fillRect(left, 279 - h, width, h);
      c.fillStyle = night ? '#fc4d85' : '#ffdf92';
      c.fillRect(left, 279 - h, width, 5);
    }
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) c.fillRect(i * 210, 106 + r() * 51, 102, 17);
  });
  env.mapping = T.EquirectangularReflectionMapping;
  w.scene.environment = env;
}
function sea(w, level) {
  const mat = new T.ShaderMaterial({
    uniforms: w.uniforms,
    vertexShader: `varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
    fragmentShader: `varying vec3 pos;uniform vec3 fogCol,sun,sunCol;uniform float clock,id;${noise}
    void main(){vec3 v=cameraPosition-pos;vec3 eye=normalize(v);vec2 p=pos.xz*vec2(.29,1.5);
    float n=cloud(p+clock*.69);vec3 normal=normalize(vec3(n-.5,1.,noise(p*.46-clock*.55)-.5));
    float shimmer=pow(max(0.,dot(normal,normalize(sun+eye))),87.);
    vec3 base=id==2.?vec3(.022,.014,.076):vec3(.021,.23,.35);
    vec3 col=mix(base,fogCol,.038+n*.328)+sunCol*shimmer*2.8;
    gl_FragColor=vec4(mix(col,fogCol,smoothstep(60.,750.,length(v))),1.);}`,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(15000, 15000), mat);
  plane.rotation.x = -PI / 2;
  plane.position.y = level;
  w.scene.add(plane);
}
export function lightWorld(w) {
  const { scene, track } = w;
  const id = track.id;
  const [top, low, fog, sun, ground, fill, direction] = lightSets[id];
  w.night = id === 2 || id === 4;
  w.glow = radial();
  w.carMats = carMaterials();
  w.fire = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `varying float p; void main(){p=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying float p;void main(){gl_FragColor=vec4(mix(vec3(1.8,3.,4.),vec3(.01,.1,1.9),smoothstep(.0,.7,p)),1.-p);}`,
  });
  w.colorMat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true });
  w.bulbs = new Map();
  w.bulb = (hex, power = 1.9) => {
    const key = hex + '-' + power;
    if (!w.bulbs.has(key)) w.bulbs.set(key, basic(new T.Color(hex).multiplyScalar(power)));
    return w.bulbs.get(key);
  };
  w.uniforms = {
    sun: { value: V(...direction).normalize() },
    highCol: { value: new T.Color(top) },
    lowCol: { value: new T.Color(low) },
    sunCol: { value: new T.Color(sun) },
    fogCol: { value: new T.Color(fog) },
    clock: { value: 0 },
    phase: { value: 0 },
    id: { value: id },
  };
  w.sky = new T.Mesh(
    new T.SphereGeometry(1020, 48, 26),
    new T.ShaderMaterial({
      uniforms: w.uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: skyFrag,
    })
  );
  w.sky.renderOrder = -100;
  scene.add(w.sky);
  panorama(w, top, w.night);
  scene.fog = new T.FogExp2(fog, [0.00295, 0.00346, 0.00338, 0.00315, 0.0039, 0.00254][id]);
  w.ambient = new T.HemisphereLight(fill, ground, [1.84, 1.76, 1.03, 1.68, 1.57, 2.05][id]);
  scene.add(w.ambient);
  w.sun = new T.DirectionalLight(sun, [3.09, 2.44, 1.42, 2.88, 1.42, 2.83][id]);
  w.sun.castShadow = true;
  w.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(w.sun.shadow.camera, { left: -42, right: 42, bottom: -42, top: 42, near: 5, far: 190 });
  w.sun.shadow.camera.updateProjectionMatrix();
  w.sun.shadow.normalBias = 0.025;
  w.sun.shadow.bias = -0.00023;
  const rim = new T.DirectionalLight(w.night ? 0xfa77b9 : 0xffefce, w.night ? 1 : 0.61);
  rim.position.set(-4, 3, 7);
  scene.add(w.sun, w.sun.target, rim);
  if (id < 3) sea(w, [-6.5, -27, -10][id]);
  const baseFog = scene.fog.color.clone(),
    endFog = new T.Color([0xff93ab, 0xdfdaf5, 0x243564, 0xfa8042, 0x659bdf, 0x498dcf][id]);
  w.lightUpdate = (cam, f, d, clock) => {
    w.sky.position.copy(cam.position);
    w.uniforms.clock.value = clock;
    const fraction = clamp(d / track.length);
    w.uniforms.phase.value = fraction;
    w.uniforms.sun.value
      .set(direction[0] + 0.42 * sin(fraction * PI), direction[1] + 0.118 * sin(fraction * tau), direction[2])
      .normalize();
    scene.fog.color.copy(baseFog).lerp(endFog, fraction * 0.764);
    w.uniforms.fogCol.value.copy(scene.fog.color);
    const lightDir = w.uniforms.sun.value;
    w.sun.target.position.copy(f.o).addScaledVector(f.f, 16);
    w.sun.position.copy(w.sun.target.position).addScaledVector(lightDir, 98);
  };
}
// A single full-screen pass keeps the centre legible. Acceleration stretches just the
// outer field; impacts add a short directional colour split, not an abrupt screen shake.
export class FinishPass {
  constructor(renderer) {
    this.renderer = renderer;
    this.scene = new T.Scene();
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.state = {
      source: { value: null },
      stretch: { value: 0 },
      impact: { value: 0 },
      fade: { value: 0 },
      boost: { value: 0 },
      eye: { value: new T.Vector2(0.5, 0.56) },
      seed: { value: 0 },
    };
    const mat = new T.ShaderMaterial({
      uniforms: this.state,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 st;uniform sampler2D source;uniform float stretch,impact,fade,boost,seed;uniform vec2 eye;
      void main(){
        vec2 dir=st-eye;float edge=smoothstep(.17,.65,length(dir));
        vec2 v=dir*stretch*edge;
        vec3 col=texture2D(source,st).rgb;
        if(stretch>.001){
          for(int i=1;i<7;i++)col+=texture2D(source,st-v*float(i)/6.).rgb;
          col/=7.;
        }
        if(impact+boost>.01){
          vec2 d=dir*edge*(impact*.038+boost*.007);
          col.r=mix(col.r,texture2D(source,st+d).r,.39);col.b=mix(col.b,texture2D(source,st-d).b,.39);
        }
        col+=edge*edge*(vec3(.015,.237,.412)*boost+vec3(.91,.135,.015)*impact);
        col*=1.-edge*.18;
        // Soft highlight rolloff with a little extra saturation in the midtones.
        col=col*(1.25+.31*col)/(1.+.63*col+.31*col*col);
        col=mix(vec3(dot(col,vec3(.21,.72,.07))),col,1.083);
        col=pow(max(col,0.),vec3(.465));
        col+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.011;
        gl_FragColor=vec4(mix(col,vec3(.028,.033,.061),fade),1.);
      }`,
    });
    this.scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat));
  }
  resize(w, h, quality) {
    const renderer = this.renderer;
    renderer.setSize(w, h, false);
    const hdr = renderer.extensions.has('EXT_color_buffer_float');
    this.target?.dispose();
    this.target = new T.WebGLRenderTarget(w, h, {
      type: hdr ? T.HalfFloatType : T.UnsignedByteType,
      samples: quality ? 2 : 0,
    });
    this.state.source.value = this.target.texture;
  }
  draw(scene, cam) {
    const gl = this.renderer;
    gl.setRenderTarget(this.target);
    gl.render(scene, cam);
    gl.setRenderTarget(null);
    gl.render(this.scene, this.cam);
  }
}
