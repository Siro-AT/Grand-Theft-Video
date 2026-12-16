import * as T from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

// Linear high dynamic range scene pass. Reconstruct view-space distances
// from the actual projection so the occlusion radius stays constant on zoom.
export function cinema(renderer) {
  const hdr = renderer.extensions.has("EXT_color_buffer_float");
  const depth = new T.DepthTexture(1, 1);
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: depth,
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    samples: Math.min(4, renderer.capabilities.maxSamples),
  });
  const size = new T.Vector2();
  const uniforms = {
    sceneMap: { value: target.texture },
    zMap: { value: depth },
    inv: { value: new T.Matrix4() },
    pixel: { value: new T.Vector2() },
  };
  const quad = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 coord;
    void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 coord;
  uniform sampler2D sceneMap,zMap;
  uniform mat4 inv;
  uniform vec2 pixel;
  vec3 surface(vec2 p){
    vec4 q=inv*vec4(vec3(p,texture2D(zMap,p).r)*2.-1.,1.);
    return q.xyz/q.w;
  }
  void main(){
    vec3 p=surface(coord);
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    float radius=clamp(.14/(-p.z*inv[1].y),.004,.145);
    float shade=0.;
    vec3 glow=vec3(0.);
    vec2 aspect=vec2(pixel.x/pixel.y,1.);
    for(int i=0;i<24;i++){
      float t=(float(i)+.5)/24.;
      float a=float(i)*2.399963;
      vec2 dir=vec2(cos(a),sin(a))*aspect;
      vec3 delta=surface(coord+dir*radius*(.016+t*t))-p;
      float d=length(delta);
      shade+=max(0.,dot(n,delta)/(d+.0001)-.10)*(1.-smoothstep(.01,.36,d));
      vec3 tap=texture2D(sceneMap,coord+dir*(.001+.041*t*t)).rgb;
      glow+=min(max(tap-.85,vec3(0.)),vec3(4.));
    }
    vec3 col=texture2D(sceneMap,coord).rgb;
    col*=exp(-shade*.185);
    col+=glow*.005;
    float l=dot(col,vec3(.2126,.7152,.0722));
    col=mix(vec3(l),col,.9);
    col*=mix(vec3(.81,.93,1.08),vec3(1.055,1.01,.96),smoothstep(.015,.42,l));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
    }),
  );
  return (scene, camera) => {
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    uniforms.inv.value.copy(camera.projectionMatrixInverse);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    quad.render(renderer);
  };
}
