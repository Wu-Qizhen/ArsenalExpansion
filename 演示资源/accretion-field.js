// The accretion flow is sampled in orbital coordinates. Inner lanes shear
// past outer lanes; the second sample is the lensed back of the same flow.
function createAccretionField(canvas) {
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return null;
 const resources=[];
 function compile(kind,src){
  const shader=gl.createShader(kind);resources.push(shader);
  gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  return shader;
 }
 let program,buffer;
 function dispose(){
  if(buffer)gl.deleteBuffer(buffer);
  if(program)gl.deleteProgram(program);
  resources.forEach(shader=>gl.deleteShader(shader));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
 }
 try {
 program=gl.createProgram();
 gl.attachShader(program,compile(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform vec2 res,center;uniform float size,t;
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 plasma(float r,float a){
  float v=t*.53/pow(max(.85,r),1.38);
  vec2 ring=vec2(cos(a-v),sin(a-v));
  float eddy=noise(ring*3.7+r*2.9)+.45*noise(ring*7.3-r*4.8);
  float fine=noise(vec2(r*73.+eddy*2.2,ring.y*3.+ring.x*1.8));
  float streak=.5+.5*cos(r*117.+eddy*13.+sin(a*3.-v)*2.);
  float lane=.12+1.7*pow(fine,2.)+.55*pow(streak,5.);
  float shape=smoothstep(.86,1.13,r)*exp(-max(0.,r-1.15)*1.15);
  float doppler=.6+.7*pow(.5+.5*cos(a+.23*t),2.);
  vec3 hue=mix(vec3(1.,.28,.065),vec3(1.42,1.05,.7),smoothstep(.26,.88,eddy*.52+fine*.46));
  return hue*shape*lane*doppler;
 }
 float stars(vec2 p,float density){
  vec2 g=p*density;float seed=hash(floor(g));
  vec2 delta=fract(g)-vec2(seed,hash(floor(g)+74.));
  return smoothstep(.084,0.002,length(delta))*step(.89,seed)*seed;
 }
 void main(){
  vec2 pix=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  vec2 p=(pix-center)/size;
  p=rot(.18+.11*sin(.29*t))*p;
  float R=max(length(p),.002);
  vec2 sky=p+.088*p/(R*R+.075)+vec2(t*.009,-t*.003);
  float neb=noise(sky*2.)*.66+noise(sky*7.)*.27+noise(sky*23.)*.07;
  vec3 col=vec3(.008,.014,.025)+vec3(.089,.108,.15)*pow(neb,3.);
  col+=vec3(.85,.87,1.)*(stars(sky,37.)+.44*stars(sky+1.3,69.));
  float tilt=.21+.09*sin(.36*t);
  vec2 plane=vec2(p.x,p.y/tilt);
  float r=length(plane),a=atan(plane.y,plane.x);
  float sh=smoothstep(.793,.819,R);
  col*=mix(.025,1.,sh);
  // Photon ring, upper image and weaker lower image behind the shadow.
  float archY=p.y<0.?.98:.70;
  vec2 arch=vec2(p.x/1.24,p.y/archY);
  float ar=length(arch);
  float band=exp(-abs(ar-.88)*13.)*smoothstep(.68,.85,R);
  col+=plasma(1.07+abs(ar-.88)*4.,atan(arch.y,arch.x)+3.14)*band*(p.y<0.?1.13:.45);
  col+=vec3(1.,.64,.34)*exp(-abs(R-.808)*180.)*.60;
  float visible=p.y>=0.?1.:sh;
  col+=plasma(r,a)*visible*1.62;
  col+=vec3(.27,.095,.028)*exp(-abs(p.y)*5.-abs(p.x)*.7)*visible;
  col=pow(1.-exp(-col*1.44),vec3(.82));
  gl_FragColor=vec4(col,1.);
 }`));
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const attr=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 const loc=Object.fromEntries(['res','center','size','t'].map(k=>[k,gl.getUniformLocation(program,k)]));
 return {dispose,paint(w,h,x,y,scale,time){
  const d=Math.min(1.2,1450/Math.max(1,w));
  const W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;gl.viewport(0,0,W,H)}
  gl.uniform2f(loc.res,W,H);gl.uniform2f(loc.center,x*d,y*d);gl.uniform1f(loc.size,scale*d);gl.uniform1f(loc.t,time);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }};
 }catch(error){console.warn('星盘渲染使用兼容模式',error);dispose();return null}
}
