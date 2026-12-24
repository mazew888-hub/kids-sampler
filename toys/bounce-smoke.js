// Piano's coloured smoke (fluid.js, unchanged, Asher's "Dry ice" settings), puffed out by bounces. Draws sky, smoke and the pixel layer in one pass.
'use strict';
const Smoke = cv => {
  let W = 1, H = 1, ink, sky; const F = window.Fluid && Fluid(cv, { box: () => [W, H], curl: 6, velFade: 3, dyeFade: .45, sim: 96, dye: 256 }); if (!F) return null; const gl = F.gl;
  const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }, p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, F.VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, `precision highp float;precision highp sampler2D;uniform sampler2D uDye,uInk,uSky;uniform vec2 size;
void main(){vec2 q=floor(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)),p=(q+.5)/size;vec3 c=max(texture2D(uDye,vec2(p.x,1.-p.y)).rgb,0.);float m=max(c.r,max(c.g,c.b)),d=mod(q.x+q.y*2.,4.)/4.;
 float l=floor((1.-exp(-m*1.9))*26.+d)/26.;vec3 s=mix(texture2D(uSky,p).rgb,c/max(m,.0001)*.78,l*.86);vec4 k=texture2D(uInk,p);gl_FragColor=vec4(s*(1.-k.a)+k.rgb,1.);}`));
  gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p); const u = n => gl.getUniformLocation(p, n), U = { d: u('uDye'), i: u('uInk'), s: u('uSky'), z: u('size') };
  const put = d => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); return t; };
  return {
    size(w, h, back) { W = cv.width = w; H = cv.height = h; F.resize(); for (const t of [ink, sky]) t && gl.deleteTexture(t); ink = put(null); sky = put(new Uint8Array(back.buffer)); },
    // x, y and speeds in grid pixels, y down. k = colour 0..255, amt = how much smoke, r = how wide in pixels
    puff(x, y, vx, vy, k, amt, r) { F.splat(x / W, 1 - y / H, vx, -vy, k.map(v => v / 255 * amt), (r / H) ** 2); },
    draw(dt, px) { F.step(dt); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(p); gl.uniform2f(U.z, W, H); [[U.d, F.dye()], [U.i, ink], [U.s, sky]].forEach(([l, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(l, i); }); gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px.buffer)); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); } };
};
