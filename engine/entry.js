import { component } from './components.js';
import { T, disposeScene } from './kit.js';
import { lightWorld, FinishPass } from './lighting.js';
import { roads } from './road.js';
import { Car } from './car.js';
import { Director, Effects, length } from './director.js';
import { landmarks } from './landscape.js';
// Embed course stills in the same build so file:// and the preview server
// display the identical scene cards without a separate asset request.
import bay from '../art/route-0.webp';
import ridge from '../art/route-1.webp';
import port from '../art/route-2.webp';
import mesa from '../art/route-3.webp';
import glacier from '../art/route-4.webp';
import workshop from '../art/route-5.webp';
class RoadView {
  static previews = [bay, ridge, port, mesa, glacier, workshop];
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = new T.WebGLRenderer({ canvas, alpha: false, powerPreference: 'high-performance', antialias: false });
    this.gl.shadowMap.type = T.PCFSoftShadowMap;
    this.camera = new T.PerspectiveCamera(54, innerWidth / innerHeight, 0.105, 1290);
    this.pass = new FinishPass(this.gl);
    this.resize();
  }
  resize(quality = this.quality ?? 1) {
    this.quality = quality;
    const k = Math.min(
      devicePixelRatio,
      (quality ? 2048 : 1280) / innerWidth,
      (quality ? 1250 : 800) / innerHeight
    );
    this.pass.resize(Math.max(1, Math.round(innerWidth * k)), Math.max(1, Math.round(innerHeight * k)), quality);
    this.gl.shadowMap.enabled = !!quality;
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
  }
  load(race) {
    if (this.world) {
      disposeScene(this.world.scene);
      this.world.glow.dispose();
    }
    this.race = race;
    const track = race.track;
    const w = (this.world = { scene: new T.Scene(), track, race, chunks: [], animate: [] });
    lightWorld(w);
    roads(w);
    landmarks(w);
    this.director = new Director(this.camera);
    this.hero = new Car(w, race.paint, -1, false, race.model);
    this.competitors = race.ai.map((a) => new Car(w, a.paint, a.i, false, a.model));
    if (race.ghostData) this.competitors.push(new Car(w, race.ghostStyle.paint, -1, true, race.ghostStyle.model));
    this.effects = new Effects(w, this.hero, this.competitors);
    this.clock = 0;
    this.filmLength = length;
  }
  draw(dt, reduce = false, touch = false, film = null) {
    const { race, world: w, camera: cam, hero, pass, director } = this;
    this.clock += dt;
    let p = race.player,
      cars = race.mode ? [race.ghost] : race.ai;
    let shot = 0,
      offset = 0;
    if (film !== null) {
      [shot, offset] = director.shot(film, p.v);
      const poses = race.replay(offset);
      p = poses.shift();
      cars = poses;
      this.effects.pool.visible = false;
    }
    const f = hero.update(p, this.clock, dt, director.kick);
    for (let i = 0; i < this.competitors.length; i++) {
      const car = this.competitors[i],
        a = cars[i];
      car.root.visible = !!a && Math.abs(a.z - p.z) < 400;
      if (car.root.visible) car.update(a, this.clock, dt);
    }
    if (film === null) {
      director.chase(w, p, f, dt, reduce, pass.state);
      this.effects.update(p, dt, reduce);
    } else director.film(w, f, p, film, shot, pass.state);
    w.lightUpdate(cam, f, p.z, this.clock);
    for (const [d, group] of w.chunks) {
      group.visible = Math.abs(p.z - d) < (this.quality ? 830 : 620);
    }
    for (const animate of w.animate) animate(this.clock, p.z);
    pass.draw(w.scene, cam);
    return shot;
  }
}
window.RoadView = RoadView;
// A transparent turntable uses exactly the same geometry and paint as the racing scene.
class Showroom {
  constructor() {
    this.gl = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    const el = (this.canvas = this.gl.domElement);
    el.setAttribute('aria-label', '拖动旋转赛车');
    this.cam = new T.PerspectiveCamera(21, 2, 0.05, 30);
    this.w = { scene: new T.Scene(), track: { id: 0, toy: false } };
    lightWorld(this.w);
    this.w.scene.fog = null;
    this.w.scene.children.forEach((m) => {
      if (!m.isLight) m.visible = false;
    });
    this.w.sun.position.set(-3, 6, 1);
    this.w.sun.intensity = 2.36;
    this.w.sun.color.setHex(0xfff5ea);
    this.w.ambient.intensity = 1.58;
    const bounce = new T.DirectionalLight(0xc7ddff, 1.21);
    bounce.position.set(3, 1, 3);
    this.w.scene.add(bounce);
    this.angle = 0.873;
    this.elevation = 0.32;
    this.zoom = 1;
    const rim = new T.DirectionalLight(0xffeee5, 2.36);
    rim.position.set(-4, 1, -3);
    this.w.scene.add(rim);
    el.addEventListener(
      'wheel',
      (e) => {
        if (!this.item) return;
        e.preventDefault();
        this.zoom = Math.max(0.73, Math.min(1.41, this.zoom - e.deltaY * 0.001));
        this.render();
      },
      { passive: false }
    );
    this.glide = 0;
    this.target = 0;
    el.onpointerdown = (e) => {
      this.last = e.clientX;
      this.lastY = e.clientY;
      this.held = true;
      this.glide = 0;
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (!this.held) return;
      this.glide = (e.clientX - this.last) * 0.011;
      this.angle += this.glide;
      if (this.item)
        this.elevation = Math.max(-1.39, Math.min(1.39, this.elevation + (e.clientY - this.lastY) * 0.009));
      this.lastY = e.clientY;
      this.last = e.clientX;
      this.render();
    };
    el.onlostpointercapture = () => {
      this.held = false;
      this.coast();
    };
    this.observer = new ResizeObserver(() => this.render());
  }
  coast() {
    cancelAnimationFrame(this.raf);
    if (this.held || Math.abs(this.glide) < 0.001) return;
    this.glide *= 0.913;
    this.angle += this.glide;
    this.render();
    this.raf = requestAnimationFrame(() => this.coast());
  }
  cutaway(on) {
    if (!!this.xray === on) return;
    if (!on) {
      for (const [mesh, original] of this.xray.restore) {
        mesh.material = original;
      }
      for (const m of this.xray.materials) m.dispose();
      this.xray = null;
      return;
    }
    const restore = new Map();
    const glass = (color, opacity) =>
      new T.MeshPhongMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        shininess: 50,
        side: T.FrontSide,
      });
    const skin = glass(0x5acddd, 0.116),
      rubber = glass(0x5879a1, 0.22),
      rim = glass(0x92ddf9, 0.24);
    this.xray = { restore, materials: [skin, rubber, rim] };
    const replace = (root, wheel) =>
      root.traverse((o) => {
        if (!o.isMesh) return;
        restore.set(o, o.material);
        o.material = wheel ? (o.material === this.w.carMats.rubber ? rubber : rim) : skin;
      });
    replace(this.car.shell, false);
    this.car.wheels.forEach((w) => replace(w, true));
  }
  inspect(parent, id, level, electric) {
    this.cutaway(false);
    this.observer.disconnect();
    if (this.car) this.car.root.visible = false;
    const asset = id + level + electric;
    if (!this.item || asset !== this.asset) {
      if (this.item) {
        this.item.removeFromParent();
        disposeScene(this.item);
      }
      this.item = component(id, level, electric);
      this.asset = asset;
      this.w.scene.add(this.item);
      this.angle = id === 'gear' ? 0.86 : 0.56;
      this.elevation = id === 'drive' || id === 'front' ? 0.69 : 0.35;
      this.zoom = 1;
    }
    this.glide = 0;
    this.held = false;
    this.item.visible = true;
    this.canvas.setAttribute('aria-label', '拖动查看零件，滚轮缩放');
    parent.replaceChildren(this.canvas);
    this.observer.observe(parent);
    this.render();
  }
  mount(parent, model, paint, toy, menu = false, fit = null) {
    this.cutaway(false);
    if (this.item) {
      this.item.removeFromParent();
      disposeScene(this.item);
      this.item = null;
    }
    this.canvas.setAttribute('aria-label', '拖动旋转赛车');
    // Hydraulic/gear/heat slider changes only update the rig, not the mesh.
    const values = fit?.build.values;
    const key = JSON.stringify([
      fit?.build.parts,
      values?.height,
      values?.angle,
      values?.lip,
      values?.trackWidth,
      values?.toeF,
      values?.toeR,
      values?.camberF,
      values?.camberR,
    ]);
    this.observer.disconnect();
    if (
      !this.car ||
      this.car.model !== model ||
      this.paint !== paint ||
      this.car.toy !== !!toy ||
      this.fitKey !== key
    ) {
      this.fitKey = key;
      this.w.fit = fit;
      if (this.car) {
        this.car.root.removeFromParent();
        disposeScene(this.car.root);
      }
      this.w.track.toy = !!toy;
      this.car = new Car(this.w, paint, -1, false, model);
      this.paint = paint;
      for (const [jet, glint] of this.car.flames) {
        jet.visible = glint.visible = false;
      }
    }
    this.car.fit = fit;
    this.car.root.visible = true;
    this.testPose({ roll: 0, body: 0, angle: 0, wheels: [0, 0, 0, 0] }, 0);
    if (this.menu !== menu || menu) this.angle = 0.89;
    this.menu = menu;
    this.held = false;
    this.glide = 0;
    parent.replaceChildren(this.canvas);
    this.observer.observe(parent);
    this.render();
  }
  testPose(p, z) {
    const car = this.car;
    car.shell.position.y = p.body + (car.fit?.ride || 0);
    car.shell.rotation.x = p.angle;
    car.shell.rotation.z = p.roll;
    car.poseSuspension(p.wheels);
    for (const wheel of car.wheels) wheel.rotation.x = -z / wheel.userData.r;
  }
  render() {
    const w = this.canvas.parentElement?.clientWidth,
      h = this.canvas.parentElement?.clientHeight;
    if (!w || !h || !this.canvas.isConnected) return;
    const aspect = w / h,
      r = Math.min(2, 1800 / w);
    if (this.canvas.width !== Math.round(w * r) || this.canvas.height !== Math.round(h * r))
      this.gl.setSize(Math.round(w * r), Math.round(h * r), false);
    const a = this.angle,
      cam = this.cam;
    cam.aspect = aspect;
    if (this.item) {
      const radius = this.item.userData.radius;
      const d = (radius * 5.06) / Math.min(1, aspect) / this.zoom;
      cam.position.set(
        d * Math.sin(a) * Math.cos(this.elevation),
        d * Math.sin(this.elevation),
        d * Math.cos(a) * Math.cos(this.elevation)
      );
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      this.gl.render(this.w.scene, cam);
      return;
    }
    const d = Math.max(5.95, (this.menu ? 14.4 : 16.72) / aspect, this.car.model === 4 ? 7.6 : 6.3);
    cam.position.set(
      Math.sin(a) * d,
      (this.car.model === 4 ? 0.82 : 0.67) + d * (this.menu ? 0.122 : 0.184),
      Math.cos(a) * d
    );
    cam.lookAt(0, this.car.model === 4 ? 0.79 : 0.628, 0);
    cam.updateProjectionMatrix();
    this.gl.render(this.w.scene, cam);
  }
}
window.Showroom = Showroom;
