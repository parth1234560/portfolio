// Shared sky, sea, light and weather for the hero scene and the drive mode.
// Page colours for each theme live in game.css.
export const THEMES = {
  sunset: {
    label: "Sunset", swatch: ["#7d2165", "#e14d5c", "#ffab62"],
    sky: [[1, .74, .45], [.96, .40, .36], [.62, .15, .42], [.17, .06, .32]], cloud: [[1, .55, .40], [.80, .25, .45]],
    sun: [1, .90, .62], glow: [1, .42, .18], sunY: .17, stars: .8, deep: [.16, .05, .24],
    fog: 0xd8495f, hemi: [0xffa27a, 0x4a1f66, 1.9], key: [0xffb070, 2.6], fill: [0xff7fa0, 1.1],
  },
  midnight: {
    label: "Midnight", swatch: ["#080b1f", "#7a2a8a", "#4fe3d6"],
    sky: [[.95, .28, .55], [.42, .12, .45], [.10, .07, .28], [.02, .03, .12]], cloud: [[.5, .15, .45], [.12, .10, .32]],
    sun: [.92, .95, 1], glow: [.22, .26, .55], sunY: .27, stars: 1.3, deep: [.02, .03, .12],
    fog: 0x4a1a5c, hemi: [0x7f80ff, 0x24104a, 1.7], key: [0x9fb4ff, 1.5], fill: [0xff5fae, 1.2],
  },
  daybreak: {
    label: "Daybreak", swatch: ["#10415c", "#73b8db", "#ffd9a0"],
    sky: [[1, .88, .70], [.98, .72, .66], [.45, .72, .86], [.13, .42, .72]], cloud: [[1, .92, .86], [.97, .90, .93]],
    sun: [1, .97, .82], glow: [.9, .5, .2], sunY: .30, stars: 0, deep: [.03, .25, .36],
    fog: 0xf2b8a6, hemi: [0xffffff, 0x7a8aa8, 2.3], key: [0xfff0d0, 2.0], fill: [0xffffff, 1.1],
  },
  storm: {
    label: "Storm", swatch: ["#10181d", "#4b5b60", "#ffc233"],
    sky: [[.55, .60, .55], [.30, .38, .42], [.15, .21, .29], [.06, .09, .15]], cloud: [[.45, .50, .50], [.22, .28, .35]],
    sun: [.62, .68, .64], glow: [.12, .16, .15], sunY: .2, stars: 0, deep: [.05, .09, .12], rain: true,
    fog: 0x4b5b60, hemi: [0x9fb3b8, 0x2a3640, 2.0], key: [0xc9d6d0, 1.1], fill: [0xa9c4c8, .9],
  },
};

export const currentTheme = () => (THEMES[document.documentElement.dataset.theme] ? document.documentElement.dataset.theme : "sunset");

export function atmosphere(T, scene, { waterY = 0, waterAlpha = 0.66, fogNear = 45, fogFar = 230, neutral = 0 } = {}) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const v = () => ({ value: new T.Vector3() });
  const u = { t: { value: 0 }, c0: v(), c1: v(), c2: v(), c3: v(), k0: v(), k1: v(), sunC: v(), glow: v(), deep: v(), sunY: { value: .17 }, stars: { value: 1 }, wa: { value: waterAlpha } };
  const sky = `
    uniform float t,sunY,stars,wa;uniform vec3 c0,c1,c2,c3,k0,k1,sunC,glow,deep;
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
    vec3 sky(vec3 d){
      float h=max(d.y,0.);
      vec3 c=mix(c0,c1,smoothstep(0.,.11,h));
      c=mix(c,c2,smoothstep(.08,.27,h));
      c=mix(c,c3,smoothstep(.22,.58,h));
      vec2 q=vec2(d.x*2.2/(h+.22)+t*.006,h*17./(h+.35));
      float cl=ns(q*1.4)*.55+ns(q*3.1)*.3+ns(q*6.5)*.15;
      c=mix(c,mix(k0,k1,smoothstep(.05,.35,h)),smoothstep(.50,.78,cl)*.62*smoothstep(.02,.1,h)*(1.-smoothstep(.34,.6,h)));
      float s=distance(d,normalize(vec3(0.,sunY,-1.)));
      c+=glow*exp(-s*4.2)*.55;
      return mix(c,sunC,1.-smoothstep(.150,.158,s));
    }`;

  const dome = new T.Mesh(new T.SphereGeometry(500, 48, 32), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: u,
    vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 d;${sky}void main(){vec3 n=normalize(d);vec3 c=sky(n);
      vec2 g=n.xy*210.;float st=step(.9965,h21(floor(g)))*(1.-smoothstep(.1,.5,length(fract(g)-.5)));
      c+=st*smoothstep(.34,.6,n.y)*stars;gl_FragColor=vec4(c,1.);}`,
  }));
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  scene.add(dome);

  const water = new T.Mesh(new T.PlaneGeometry(1000, 1000), new T.ShaderMaterial({
    transparent: true, uniforms: u,
    vertexShader: `varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 w;${sky}
    float H(vec2 q){return ns(q*vec2(.35,.9)+vec2(t*.25,t*.5))+.5*ns(q*vec2(1.1,2.4)-vec2(t*.4,t*.2));}
    void main(){
      vec3 v=normalize(w-cameraPosition);float far=length(w-cameraPosition);
      vec2 p=w.xz;float e=.12;
      float a=H(p);vec3 n=normalize(vec3(a-H(p+vec2(e,0.)),e*7.,a-H(p+vec2(0.,e))));
      n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(30.,220.,far)*.8));
      vec3 r=reflect(v,n);r.y=abs(r.y);
      float f=pow(1.-max(dot(-v,n),0.),3.);
      vec3 c=mix(deep,sky(r)*vec3(.92,.82,.88),.25+.75*f);
      gl_FragColor=vec4(c,mix(wa,1.,smoothstep(60.,260.,far)));}`,
  }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = waterY;
  scene.add(water);

  const hemi = new T.HemisphereLight(), key = new T.DirectionalLight(), fill = new T.DirectionalLight();
  key.position.set(0, 14, -40);
  fill.position.set(0, 12, 40);
  scene.add(hemi, key, fill);
  scene.fog = new T.Fog(0xffffff, fogNear, fogFar);

  // rain: line segments that wrap around the camera
  const N = 900, pos = new Float32Array(N * 6), end = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const x = (Math.random() - .5) * 60, y = Math.random() * 40, z = (Math.random() - .5) * 60;
    pos.set([x, y, z, x, y, z], i * 6);
    end[i * 2 + 1] = 1;
  }
  const rg = new T.BufferGeometry();
  rg.setAttribute("position", new T.BufferAttribute(pos, 3));
  rg.setAttribute("e", new T.BufferAttribute(end, 1));
  const rain = new T.LineSegments(rg, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `attribute float e;uniform float t;void main(){vec3 p=position;p.y=mod(p.y-t*42.,40.)-16.+e*1.1;p.x+=e*.12;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `void main(){gl_FragColor=vec4(.8,.9,.95,.32);}`,
  }));
  rain.frustumCulled = false;
  scene.add(rain);

  let th, flash = 0, nextFlash = 7;
  function apply(name) {
    th = THEMES[name] || THEMES.sunset;
    ["c0", "c1", "c2", "c3"].forEach((k, i) => u[k].value.set(...th.sky[i]));
    u.k0.value.set(...th.cloud[0]); u.k1.value.set(...th.cloud[1]);
    u.sunC.value.set(...th.sun); u.glow.value.set(...th.glow); u.deep.value.set(...th.deep);
    u.sunY.value = th.sunY; u.stars.value = th.stars;
    scene.fog.color.set(th.fog);
    hemi.color.set(th.hemi[0]); hemi.groundColor.set(th.hemi[1]); hemi.intensity = th.hemi[2];
    key.color.set(th.key[0]); key.intensity = th.key[1];
    fill.color.set(th.fill[0]); fill.intensity = th.fill[1];
    const white = new T.Color(0xffffff); // drive mode softens the tint so colours stay readable
    for (const c of [hemi.color, hemi.groundColor, key.color, fill.color]) c.lerp(white, neutral);
    rain.visible = !!th.rain && !calm;
  }
  apply(currentTheme());

  function tick(dt, cam) {
    u.t.value += dt;
    rain.position.copy(cam.position);
    if (cam.userData.roams) { dome.position.copy(cam.position); dome.position.y = 0; }
    if (th.rain && !calm) { // one soft glow of distant lightning every so often
      nextFlash -= dt;
      if (nextFlash < 0) { flash = 1; nextFlash = 9 + Math.random() * 9; }
      flash = Math.max(0, flash - dt * 1.1);
      hemi.intensity = th.hemi[2] + flash * 1.6;
    }
  }
  return { apply, tick, water };
}
