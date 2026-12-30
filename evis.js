// Telefonda yürürken görüntü hazırlığı ekranı bekletmesin: açma ve sıkıştırma burada, ayrı bir işçide yapılır.
let g=null,pr=null,U=null,kay=null,ky=[0,0],hdf={},yok=false;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D s;uniform int k;uniform ivec2 of;out highp uvec4 o;
void main(){ivec2 b=ivec2(gl_FragCoord.xy)*4;vec3 c[16];vec3 m=vec3(0.),mn=vec3(1.),mx=vec3(0.);for(int i=0;i<16;i++){ivec2 p=min(b+ivec2(i&3,i>>2),ivec2(k-1))+of;c[i]=texelFetch(s,p,0).rgb;m+=c[i];mn=min(mn,c[i]);mx=max(mx,c[i]);}m/=16.;
 vec3 A=vec3(0.),B=vec3(0.);for(int i=0;i<16;i++){vec3 d=c[i]-m;A+=d*d;B+=vec3(d.x*d.y,d.x*d.z,d.y*d.z);}vec3 v=mx-mn+1e-4;for(int i=0;i<4;i++){v=vec3(A.x*v.x+B.x*v.y+B.y*v.z,B.x*v.x+A.y*v.y+B.z*v.z,B.y*v.x+B.z*v.y+A.z*v.z);float q=max(max(abs(v.x),abs(v.y)),abs(v.z));v=q>1e-12?v/q:vec3(1.);}v=normalize(v);
 float t0=1e9,t1=-1e9;for(int i=0;i<16;i++){float t=dot(c[i]-m,v);t0=min(t0,t);t1=max(t1,t);}uvec3 q0=uvec3(clamp(m+v*t0,0.,1.)*255.+.5),q1=uvec3(clamp(m+v*t1,0.,1.)*255.+.5);if(q1.x+q1.y+q1.z<q0.x+q0.y+q0.z){uvec3 z=q0;q0=q1;q1=z;}
 vec3 f0=vec3(q0)/255.,dd=vec3(q1)/255.-f0;float L=dot(dd,dd);uint a=0u,e=0u;for(int i=0;i<16;i++){uint x=L<1e-9?0u:uint(clamp(floor(dot(c[i]-f0,dd)/L*7.+.5),0.,7.));for(int j=0;j<3;j++)if(((x>>uint(j))&1u)==1u){int n=3*i+j;if(n<32)a|=1u<<uint(31-n);else e|=1u<<uint(63-n);}}
 o=uvec4(0x10053u|(q0.x<<17)|((q1.x&127u)<<25),(q1.x>>7)|(q0.y<<1)|(q1.y<<9)|(q0.z<<17)|((q1.z&127u)<<25),(q1.z>>7)|e,a);}`;
function kur(){
  if(g||yok)return!!g;
  try{
    const c=new OffscreenCanvas(4,4),w=c.getContext('webgl2',{antialias:false,depth:false,alpha:false,powerPreference:'high-performance'});if(!w)throw 0;
    const p=w.createProgram();for(const[t,s]of[[w.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}'],[w.FRAGMENT_SHADER,FS]]){const o=w.createShader(t);w.shaderSource(o,s);w.compileShader(o);if(!w.getShaderParameter(o,w.COMPILE_STATUS))throw Error(w.getShaderInfoLog(o));w.attachShader(p,o)}
    w.linkProgram(p);if(!w.getProgramParameter(p,w.LINK_STATUS))throw Error('bağ');w.useProgram(p);U={s:w.getUniformLocation(p,'s'),k:w.getUniformLocation(p,'k'),of:w.getUniformLocation(p,'of')};w.bindVertexArray(w.createVertexArray());w.disable(w.DEPTH_TEST);w.disable(w.BLEND);w.pixelStorei(w.UNPACK_ALIGNMENT,1);w.uniform1i(U.s,0);
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();g=null;kay=null;hdf={};yok=true});g=w;return true
  }catch(e){yok=true;return false}
}
function yer(b,h){if(kay&&ky[0]===b&&ky[1]===h)return;if(kay)g.deleteTexture(kay);kay=g.createTexture();ky=[b,h];g.bindTexture(g.TEXTURE_2D,kay);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,b,h);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST)}
function hedef(n){let q=hdf[n];if(!q){q=hdf[n]={t:g.createTexture(),f:g.createFramebuffer()};g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,q.t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA32UI,n,n);g.bindFramebuffer(g.FRAMEBUFFER,q.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,q.t,0);g.activeTexture(g.TEXTURE0)}g.bindFramebuffer(g.FRAMEBUFFER,q.f)}
// sıra: kol sütunlu kaynaktan yüz yüz; astc=1 ise ekran kartı biçiminde, değilse hazır resim olarak
const SR=[];let is=false;
onmessage=e=>{if(e.data.at){const i=SR.findIndex(q=>q.no===e.data.at);if(i>=0)SR.splice(i,1);return}SR.push(e.data);don()};
async function don(){if(is)return;is=true;while(SR.length){const q=SR.shift();try{await yap(q)}catch(h){postMessage({no:q.no,hata:String(h&&h.message||h)})}}is=false}
async function yap({no,b,kol,sat,pay,astc}){
  const im=await createImageBitmap(b),kc=im.height/sat,kw=kc-2*pay;
  try{
    if(!astc){for(let i=0;i<kol*sat;i++){const r=await createImageBitmap(im,(i%kol)*kc+pay,(i/kol|0)*kc+pay,kw,kw);postMessage({no,i,kw,r},[r])}postMessage({no,son:1});return}
    if(kw%4||!kur())throw Error('sıkıştırma yok');
    const mx=g.getParameter(g.MAX_TEXTURE_SIZE),tek=im.width<=mx&&im.height<=mx;g.activeTexture(g.TEXTURE0);if(tek){yer(im.width,im.height);g.bindTexture(g.TEXTURE_2D,kay);g.texSubImage2D(g.TEXTURE_2D,0,0,0,im.width,im.height,g.RGBA,g.UNSIGNED_BYTE,im)}
    for(let i=0;i<kol*sat;i++){let ox=(i%kol)*kc+pay,oy=(i/kol|0)*kc+pay;
      if(!tek){const r=await createImageBitmap(im,ox,oy,kw,kw);yer(kw,kw);g.bindTexture(g.TEXTURE_2D,kay);g.texSubImage2D(g.TEXTURE_2D,0,0,0,kw,kw,g.RGBA,g.UNSIGNED_BYTE,r);r.close&&r.close();ox=oy=0}
      const n=kw/4;hedef(n);g.viewport(0,0,n,n);g.uniform1i(U.k,kw);g.uniform2i(U.of,ox,oy);g.drawArrays(g.TRIANGLES,0,3);const d=new Uint32Array(n*n*4);g.readPixels(0,0,n,n,g.RGBA_INTEGER,g.UNSIGNED_INT,d);
      if(!g||g.isContextLost()||i===0&&!d.some(x=>x))throw Error('sıkıştırma boş');postMessage({no,i,kw,d:d.buffer},[d.buffer])}
    postMessage({no,son:1})
  }finally{im.close&&im.close()}
}
