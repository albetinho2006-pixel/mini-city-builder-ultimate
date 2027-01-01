/* Mini City Builder Ultimate - renderer WebGL2 foundation.
 * Dependency-free scene renderer. The existing Canvas renderer remains the default
 * until the WebGL scene is fully integrated and visually validated.
 */
(() => {
  "use strict";
  const vertex = `#version 300 es
  in vec3 aPosition;
  in vec3 aColor;
  uniform mat4 uViewProjection;
  out vec3 vColor;
  void main(){ gl_Position=uViewProjection*vec4(aPosition,1.0); vColor=aColor; }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec3 vColor;
  out vec4 outColor;
  void main(){ outColor=vec4(vColor,1.0); }`;
  const compile=(gl,type,source)=>{
    const shader=gl.createShader(type); gl.shaderSource(shader,source); gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(message||"Shader compilation failed");}
    return shader;
  };
  const multiply=(a,b)=>{
    const o=new Float32Array(16);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
    return o;
  };
  const perspective=(fov,aspect,near,far)=>{
    const f=1/Math.tan(fov/2),nf=1/(near-far),o=new Float32Array(16);
    o[0]=f/aspect;o[5]=f;o[10]=(far+near)*nf;o[11]=-1;o[14]=2*far*near*nf;return o;
  };
  const lookAt=(eye,center,up)=>{
    let zx=eye[0]-center[0],zy=eye[1]-center[1],zz=eye[2]-center[2],n=Math.hypot(zx,zy,zz)||1;zx/=n;zy/=n;zz/=n;
    let xx=up[1]*zz-up[2]*zy,xy=up[2]*zx-up[0]*zz,xz=up[0]*zy-up[1]*zx;n=Math.hypot(xx,xy,xz)||1;xx/=n;xy/=n;xz/=n;
    const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
    return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*eye[0]+xy*eye[1]+xz*eye[2]),-(yx*eye[0]+yy*eye[1]+yz*eye[2]),-(zx*eye[0]+zy*eye[1]+zz*eye[2]),1]);
  };
  const cube=(out,x,y,z,w,d,h,color)=>{
    const [r,g,b]=color,faces=[
      [[0,0,0],[w,0,0],[w,d,0],[0,d,0]],
      [[0,0,h],[0,d,h],[w,d,h],[w,0,h]],
      [[0,0,0],[0,d,0],[0,d,h],[0,0,h]],
      [[w,0,0],[w,0,h],[w,d,h],[w,d,0]],
      [[0,0,0],[0,0,h],[w,0,h],[w,0,0]],
      [[0,d,0],[w,d,0],[w,d,h],[0,d,h]]
    ];
    const shades=[.72,1,.82,.64,.9,.76],tri=[0,1,2,0,2,3];
    faces.forEach((face,fi)=>tri.forEach(i=>{const p=face[i];out.push(x+p[0],y+p[1],z+p[2],r*shades[fi],g*shades[fi],b*shades[fi]);}));
  };
  function create(canvas){
    if(!(canvas instanceof HTMLCanvasElement))throw new TypeError("A WebGL canvas is required");
    const gl=canvas.getContext("webgl2",{antialias:true,alpha:false});
    if(!gl)throw new Error("WebGL 2 is not supported by this device/browser");
    const program=gl.createProgram(),vs=compile(gl,gl.VERTEX_SHADER,vertex),fs=compile(gl,gl.FRAGMENT_SHADER,fragment);
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"Program link failed");
    gl.deleteShader(vs);gl.deleteShader(fs);
    const vao=gl.createVertexArray(),buffer=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    const stride=6*4,pos=gl.getAttribLocation(program,"aPosition"),col=gl.getAttribLocation(program,"aColor");
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,stride,0);
    gl.enableVertexAttribArray(col);gl.vertexAttribPointer(col,3,gl.FLOAT,false,stride,12);
    const matrix=gl.getUniformLocation(program,"uViewProjection");
    let angle=-.65,distance=29,frame=0,raf=0,disposed=false;
    const render=()=>{
      if(disposed)return;
      const ratio=Math.min(window.devicePixelRatio||1,1.5),width=Math.max(1,Math.round(canvas.clientWidth*ratio)),height=Math.max(1,Math.round(canvas.clientHeight*ratio));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      gl.viewport(0,0,width,height);gl.enable(gl.DEPTH_TEST);gl.clearColor(.55,.76,.81,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const vertices=[];
      cube(vertices,-9,-9,-.22,18,18,.22,[.38,.58,.42]);
      for(let i=-9;i<=9;i+=3){cube(vertices,i-.035,-9,0,.07,18,.012,[.83,.84,.75]);cube(vertices,-9,i-.035,0,18,.07,.012,[.83,.84,.75]);}
      const blocks=[[-7,-7,1.6,1.6,2.1,[.82,.72,.58]],[-3,-7,2.1,1.7,4.8,[.42,.65,.72]],[2,-7,1.8,1.8,2.8,[.76,.79,.82]],[6,-6,1.8,2,1.6,[.68,.55,.45]],[-7,1,2.2,2,1.4,[.79,.67,.52]],[-2,1,2.4,2.1,3.8,[.45,.66,.75]],[3,2,2,2,2.2,[.82,.82,.78]]];
      blocks.forEach(b=>cube(vertices,b[0],b[1],0,b[2],b[3],b[4],b[5]));
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);
      const eye=[Math.cos(angle)*distance,Math.sin(angle)*distance,distance*.78],view=lookAt(eye,[0,0,0],[0,0,1]);
      const projection=perspective(Math.PI/4,width/height,.1,100),vp=multiply(projection,view);
      gl.useProgram(program);gl.bindVertexArray(vao);gl.uniformMatrix4fv(matrix,false,vp);gl.drawArrays(gl.TRIANGLES,0,vertices.length/6);
      frame++;raf=requestAnimationFrame(render);
    };
    const down=e=>{canvas.__mcbDrag={x:e.clientX,angle};canvas.setPointerCapture(e.pointerId);};
    const move=e=>{if(canvas.__mcbDrag){angle=canvas.__mcbDrag.angle+(e.clientX-canvas.__mcbDrag.x)*.008;}};
    const up=()=>{canvas.__mcbDrag=null;};
    canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);
    render();
    return {rotate(delta){angle+=Number(delta)||0;},zoom(delta){distance=Math.max(15,Math.min(48,distance-(Number(delta)||0)));},dispose(){disposed=true;cancelAnimationFrame(raf);canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",up);gl.deleteBuffer(buffer);gl.deleteVertexArray(vao);gl.deleteProgram(program);},get frame(){return frame;}};
  }
  window.MCBUWebGL={create,version:2};
})();