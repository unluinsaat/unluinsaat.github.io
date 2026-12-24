// Kısmi ya da tam küre fotoğraf (eşdikdörtgen) göstericisi
class Kure{
  constructor(c){this.c=c;this.gl=c.getContext('webgl',{antialias:false,alpha:false})||null;this.yaw=0;this.pit=0;this.fov=70;this.tex=null;this.L=[180,-90,90];if(!this.gl)return;
    const g=this.gl,mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},p=g.createProgram();
    g.attachShader(p,mk(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p,mk(g.FRAGMENT_SHADER,`precision highp float;precision highp sampler2D;varying vec2 v;uniform sampler2D t,t2;uniform float k;uniform vec2 h;uniform vec2 r;uniform vec3 L;uniform vec3 L2;
    vec3 al(sampler2D s,vec3 d,vec3 l){float lo=atan(d.x,-d.z)/l.x*.5+.5;float la=asin(clamp(d.y,-1.,1.));float y=(la-l.y)/(l.z-l.y);return texture2D(s,vec2(lo,1.-clamp(y,0.,1.))).rgb;}
    void main(){vec3 d=normalize(vec3(v*h,-1.));float c=cos(r.y),s=sin(r.y);d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);c=cos(r.x);s=sin(r.x);d=vec3(d.x*c-d.z*s,d.y,d.x*s+d.z*c);vec3 o=al(t,d,L);if(k<1.)o=mix(al(t2,d,L2),o,k);gl_FragColor=vec4(o,1.);}`));
    g.linkProgram(p);g.useProgram(p);this.p=p;const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
    this.u=n=>g.getUniformLocation(p,n);this.U={};for(const n of['t','t2','k','h','r','L','L2'])this.U[n]=this.u(n);this.k=1;this.max=g.getParameter(g.MAX_TEXTURE_SIZE)}
  yukle(img,L,koru){const g=this.gl;if(!g)return;let w=img.width,h=img.height,src=img;const M=Math.min(this.max,8192);if(w>M){const c=document.createElement('canvas');c.width=M;c.height=Math.round(h*M/w);c.getContext('2d').drawImage(img,0,0,c.width,c.height);src=c}
    if(this.eski)g.deleteTexture(this.eski);this.eski=koru?this.tex:null;if(!koru&&this.tex)g.deleteTexture(this.tex);this.L2=this.L;this.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.tex);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,src);
    for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);this.L=L;this.k=koru&&this.eski?0:1}
  // dikey açı; dar ekranda daha geniş
  vf(){return this.fov*Math.PI/180}
  sinir(){const as=this.c.width/this.c.height,v=this.vf(),hf=2*Math.atan(Math.tan(v/2)*as),D=180/Math.PI,[lx,a,b]=this.L;
    if(lx<179){const m=Math.max(0,lx-hf*D/2);this.yaw=Math.max(-m,Math.min(m,this.yaw))}
    const hm=v*D/2;const lo=a+hm*.96,hi=b-hm*.96;this.pit=lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,this.pit));if(lx>=179)this.pit=Math.max(-70,Math.min(70,this.pit))}
  ciz(){const g=this.gl;if(!g||!this.tex)return;this.sinir();g.viewport(0,0,this.c.width,this.c.height);const t=Math.tan(this.vf()/2),D=Math.PI/180,U=this.U;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tex);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.eski||this.tex);
    g.uniform1i(U.t,0);g.uniform1i(U.t2,1);g.uniform1f(U.k,this.k);g.uniform2f(U.h,t*this.c.width/this.c.height,t);g.uniform2f(U.r,this.yaw*D,this.pit*D);g.uniform3f(U.L,this.L[0]*D,this.L[1]*D,this.L[2]*D);const l=this.L2||this.L;g.uniform3f(U.L2,l[0]*D,l[1]*D,l[2]*D);g.drawArrays(g.TRIANGLES,0,3)}
}
