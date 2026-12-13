import { T, V, frame, rand, clamp, tau, PI, basic, flare } from './kit.js';

// Camera-facing flame volumes use a hot core and a turbulent, cooling boundary.
// World-space sparks, ground wave and light keep the flash tied to the contact.
const flame = `
varying vec2 st;varying float visibility;uniform float age,seed,alpha;
float hash(vec2 p){vec3 t=fract(p.xyx*vec3(.123,.142,.127));t+=dot(t,t.yzx+23.41);return fract((t.x+t.y)*t.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
void main(){
 vec2 q=(st-.5)*2.;float d=length(q);if(d>1.)discard;
 vec2 p=q*2.2+vec2(seed,-age*3.4);
 float f=noise(p)*.5+noise(p*2.23+age)*.29+noise(p*5.01)*.15+noise(p*11.59)*.06;
 float density=1.-d+f*.78-.47;
 float heat=clamp(density*1.09+f*.45+.116-age*(2.19+fract(seed)*1.14),0.,1.);
 vec3 smoke=mix(vec3(.037,.027,.053),vec3(.39,.30,.35),clamp(.55*q.y+f,0.,1.));
 vec3 fire=mix(vec3(1.52,.036,.004),vec3(3.7,.64,.008),smoothstep(.07,.6,heat));
 fire=mix(fire,vec3(4.5,2.65,.79),smoothstep(.65,1.,heat));
 vec3 c=mix(smoke,fire,smoothstep(.02,.34,heat));
 float a=smoothstep(.0,.24,density)*(1.-smoothstep(.77,1.,d))*alpha*visibility;
 gl_FragColor=vec4(c,a);
}`;
export class ImpactBurst {
  constructor(w, parent) {
    this.group = new T.Group();
    this.group.visible = false;
    parent.add(this.group);
    const r = rand(593),
      quad = new T.PlaneGeometry(1, 1);
    this.cloud = Array.from({ length: 15 }, (_, i) => {
      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { age: { value: 0 }, seed: { value: r() * 37 }, alpha: { value: 1 } },
        vertexShader: `varying vec2 st;varying float visibility;void main(){st=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);visibility=smoothstep(3.4,8.6,-p.z);p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
        fragmentShader: flame,
      });
      const obj = new T.Mesh(quad, m);
      this.group.add(obj);
      obj.renderOrder = 3 + i;
      const theta = i * 2.4;
      return {
        obj,
        delay: r() * 0.087,
        x: Math.sin(theta) * (i < 10 ? 1.9 : 0.85),
        z: r() * 2 - 1,
        y: 0.39 + r() * 2.14,
        size: 1.79 + r() * 1.63,
      };
    });
    // Keep the same light count on normal frames: adding a light at impact
    // would force WebGL to recompile every lit surface during the burst.
    this.light = new T.PointLight(0xff8029, 0, 15, 1.75);
    parent.add(this.light);
    this.flash = flare(w.glow, 0xffb336, 1, 1, 1);
    this.flash.renderOrder = 24;
    this.group.add(this.flash);
    this.ring = new T.Mesh(
      new T.RingGeometry(0.88, 1, 72),
      basic(0xffba4a, null, { transparent: true, depthWrite: false, blending: T.AdditiveBlending })
    );
    this.ring.rotation.x = -PI / 2;
    this.group.add(this.ring);
    this.streaks = new T.InstancedMesh(new T.BoxGeometry(), basic(0xffffff), 118);
    this.streaks.frustumCulled = false;
    this.group.add(this.streaks);
    this.seeds = Array.from({ length: this.streaks.count }, (_, i) => {
      const a = r() * tau,
        speed = 4 + r() * 16;
      this.streaks.setColorAt(i, new T.Color([0xff5126, 0xff9c19, 0xffe460, 0xffefdb][i % 4]).multiplyScalar(2.3));
      return [Math.cos(a) * speed, 1.8 + r() * 12, Math.sin(a) * speed, r() * 0.73 + 0.25];
    });
    this.temp = new T.Object3D();
    this.world = w;
  }
  trigger(e) {
    this.event = e;
    const f = (this.f = frame(this.world.track, e.other ? (e.z + e.other.z) * 0.5 : e.z));
    this.offset = e.other ? (e.x + e.other.x) * 3.3 : e.x * 6.6;
    this.advance = e.other ? Math.min(e.speed, e.other.speed) : e.speed * 0.48;
    this.group.quaternion.copy(f.q);
  }
  draw(time, reduce) {
    const e = this.event,
      age = e ? time - e.time : Infinity;
    this.group.visible = age >= 0 && age < 1.96;
    if (!this.group.visible) {
      this.light.intensity = 0;
      return;
    }
    const drive = this.advance * (1 - Math.exp(-age * 1.95)) * 0.54;
    this.group.position.copy(this.f.at(this.offset, 0, drive));
    const flash = Math.exp(-age * 12.6),
      strength = reduce ? 0.42 : 1;
    this.light.position.copy(this.group.position).addScaledVector(this.f.n, 2);
    this.light.intensity = 146 * flash * strength;
    this.flash.position.set(0, 1.71, 0);
    this.flash.scale.set(10 + age * 17, 6 + age * 9, 1);
    this.flash.material.opacity = flash * 0.79 * strength;
    this.ring.position.y = 0.12;
    this.ring.scale.setScalar(0.45 + Math.min(1, age * 2.4) * 7.7);
    this.ring.material.opacity = clamp(1 - age * 2.34) * strength;
    for (const { obj, delay, x, y, z, size } of this.cloud) {
      const t = age - delay,
        k = 1 - Math.exp(-t * 9);
      obj.visible = t >= 0;
      if (t < 0) continue;
      obj.position.set(x * k * (1 + t * 1.08), 0.38 + y * k + 3.2 * t * t, z * k + 0.37 * t);
      obj.scale.setScalar(size * (0.17 + k * 0.82 + t * 0.28));
      obj.material.uniforms.age.value = t;
      obj.material.uniforms.alpha.value = strength * clamp(1.08 - t * 0.67);
    }
    let count = 0;
    const m = this.temp;
    for (const [vx, vy, vz, life] of this.seeds) {
      if (age > life) continue;
      const h = 0.6 + vy * age - 10.8 * age * age;
      m.position.set(vx * age, 0.06 + Math.abs(h), vz * age);
      m.lookAt(vx * (age + 0.02), m.position.y + (vy - 21.6 * age) * 0.02 * Math.sign(h), vz * (age + 0.02));
      m.scale.set(0.034, 0.034, (1 - age / life) * 0.784);
      m.updateMatrix();
      this.streaks.setMatrixAt(count++, m.matrix);
    }
    this.streaks.count = count;
    this.streaks.instanceMatrix.needsUpdate = true;
  }
}
