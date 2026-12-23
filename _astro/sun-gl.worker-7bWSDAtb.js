(function(){let e=null,t=null,n=!1,r=0,i=i=>{if(!e){t=i;return}let{gl:a,cv:o,u:s}=e;i.s!==r&&i.s>0&&(r=i.s,o.width=o.height=i.s,a.viewport(0,0,i.s,i.s)),r&&(a.uniform2f(s.R,r,r),a.uniform1f(s.T,i.t),a.uniform3f(s.C,i.c[0],i.c[1],i.c[2]),a.uniform1f(s.Q,i.q),a.uniform1f(s.H,i.h),a.uniform1f(s.A,i.a),a.uniform1f(s.F,i.f),a.uniform1f(s.J,i.j),a.uniform1f(s.K,i.k),a.drawArrays(a.TRIANGLE_STRIP,0,4),n||(n=!0,postMessage(`shown`)))},a=n=>{let r=n.getContext(`webgl`,{premultipliedAlpha:!0,alpha:!0,antialias:!1});if(!r){postMessage(`fail`);return}let a=r.getExtension(`KHR_parallel_shader_compile`),o=(e,t)=>{let n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n},s=r.createProgram();r.attachShader(s,o(r.VERTEX_SHADER,`attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`)),r.attachShader(s,o(r.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R; uniform float T; uniform vec3 C; uniform float Q; uniform float H; uniform float J; uniform float A; uniform float F; uniform float K;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) { v += a * n(p); p = m * p; a *= .5; } return v; }
// Bruit 3D : la texture est posée sur la sphère elle-même, ce qui permet de la faire tourner sans couture.
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y),
             mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
float fbm3(vec3 p){ float v = 0., a = .5;
  for (int i = 0; i < 4; i++) { v += a * n3(p); p = p * 2.03 + vec3(1.7, -9.2, 4.1); a *= .5; } return v; }
void main(){
  // K : rayon du disque dans la toile (la toile est fixe, le soleil grossit dedans, au centième de pixel près).
  vec2 uv = ((gl_FragCoord.xy / R) * 2. - 1.) / K; float r = length(uv);
  if (r > 1.) { gl_FragColor = vec4(0.); return; }
  // Contour froissé pendant l'effondrement : le rayon varie selon l'angle et bouge vite.
  float ang = atan(uv.y, uv.x), edge = 1. - J * .42 * max(0., fbm(vec2(cos(ang), sin(ang)) * 3.2 + vec2(T * 1.4, -T * .9)) - .28);
  if (r > edge) { gl_FragColor = vec4(0.); return; }
  uv /= edge; r /= edge;
  float z = sqrt(max(0., 1. - r * r));
  // Point de la sphère, incliné puis tourné sur son axe : le soleil tourne sur lui-même (un tour en ~2 min, plus vite en s'effondrant).
  vec3 q = vec3(uv, z);
  float ct = cos(.38), st = sin(.38); q.yz = mat2(ct, st, -st, ct) * q.yz;
  float sa = A, cs = cos(sa), sn = sin(sa); q.xz = mat2(cs, -sn, sn, cs) * q.xz;
  // Surface en fusion : le bruit est déformé par lui-même et ce champ de déformation coule dans le temps,
  // si bien que les cellules s'étirent, se mélangent et se reforment sans jamais s'arrêter.
  float t = F;
  vec3 w = vec3(fbm3(q * 1.7 + vec3(0., t, 0.)), fbm3(q * 1.7 + vec3(5.2, 1.3, 2.1) - vec3(t * .8, 0., 0.)), fbm3(q * 1.7 + vec3(1.7, 9.2, 4.3) + vec3(0., 0., t * .9)));
  float f = fbm3(q * 2.5 + w * 2. + vec3(t * .25, -t * .2, t * .15));
  f += (n3(q * 9. + vec3(0., F * 2.4, F * 1.5)) - .5) * .07;     // petites flammèches qui scintillent
  vec3 base = min(C * 1.1, vec3(1.));
  vec3 dark = C * mix(vec3(.9, .66, .55), vec3(.7, .35, .3), Q);
  vec3 lite = mix(base, vec3(1., .82, .35), .6 - Q * .35);
  vec3 col = mix(dark, base, smoothstep(.2 + Q * .12, .4 + Q * .12, f));
  col = mix(col, lite, smoothstep(.55, .65, f) * (.85 - Q * .5));
  col *= .93 + .07 * z;                                // à peine plus sombre vers le bord
  col += mix(C, vec3(1., .85, .5), .5) * pow(1. - z, 3.) * .55;   // liseré lumineux
  // Soleil jeune (début de boucle) : plus lumineux, zones sombres adoucies, comme un vrai soleil ; l'effet s'efface en géante rouge.
  float young = (1. - Q) * (1. - H);
  col = mix(col, min(col * 1.22 + vec3(.06, .035, 0.), vec3(1.)), young * .75);
  col = mix(col, min(C * 1.25, vec3(1.)), J * .6);                 // surface plus uniforme et vive en s'effondrant
  col = mix(col, vec3(1., .98, .9), smoothstep(.62, .9, H) * (.4 + .6 * z));   // cœur blanc brûlant en fin d'effondrement
  float a = smoothstep(1., 1. - max(.025, 3. / (R.x * K)), r);
  gl_FragColor = vec4(col * a, a);
}`)),r.linkProgram(s);let c=()=>{if(a&&!r.getProgramParameter(s,a.COMPLETION_STATUS_KHR)){setTimeout(c,30);return}if(!r.getProgramParameter(s,r.LINK_STATUS)){postMessage(`fail`);return}r.useProgram(s);let o=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,o),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),r.STATIC_DRAW);let l=r.getAttribLocation(s,`p`);r.enableVertexAttribArray(l),r.vertexAttribPointer(l,2,r.FLOAT,!1,0,0);let u={};for(let e of[`R`,`T`,`C`,`Q`,`H`,`J`,`A`,`F`,`K`])u[e]=r.getUniformLocation(s,e);if(e={gl:r,cv:n,u},t){let e=t;t=null,i(e)}};c()};onmessage=e=>{try{let t=e.data;t&&t.canvas?a(t.canvas):t&&typeof t.s==`number`&&i(t)}catch{postMessage(`fail`)}}})();