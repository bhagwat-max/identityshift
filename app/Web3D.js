"use client";
import {useEffect,useRef} from "react";
import {TINY} from "./lib";

function setup(THREE,LS,el){const {LineSegments2,LineMaterial,LineSegmentsGeometry}=LS;
  const px=()=>Math.max(1,el.clientWidth),py=()=>Math.max(1,el.clientHeight);
  const reduce=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(px(),py(),false);
  renderer.domElement.style.width="100%";renderer.domElement.style.height="100%";renderer.domElement.style.display="block";el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,px()/py(),.1,100);
  scene.add(new THREE.AmbientLight(0xffffff,1.1));
  const dl=new THREE.DirectionalLight(0xffffff,2.4);dl.position.set(3,5,7);scene.add(dl);
  const rim=new THREE.PointLight(0x66ccff,60,25);rim.position.set(-6,3,-3);scene.add(rim);
  let lmats=[];const fit=()=>{lmats.forEach(m=>m.resolution.set(px(),py()));const a=px()/py();cam.aspect=a;cam.position.set(0,.5,11*Math.max(1,1.35/a));cam.lookAt(0,0,0);cam.updateProjectionMatrix();renderer.setSize(px(),py(),false)};fit();
  const ro=new ResizeObserver(fit);ro.observe(el);
  const dot=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.55,"rgba(255,255,255,.95)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();

  // ---- Jaal, an original web hero ----
  const M=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:.1,...(o||{})});
  const suit=M(0x2c3fa6),dark=M(0x0b0f1a,{roughness:.3}),saf=M(0xff9933),glass=M(0xffffff,{emissive:0xffffff,emissiveIntensity:1.2});
  const hero=new THREE.Group();hero.position.set(-3.3,-1.7,2.4);hero.scale.setScalar(1.2);scene.add(hero);
  const add=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);(p||hero).add(o);return o};
  add(new THREE.CapsuleGeometry(.27,.55,6,12),suit,0,1.15,0);
  add(new THREE.CylinderGeometry(.285,.285,.1,16),saf,0,.88,0);
  add(new THREE.CylinderGeometry(.09,.09,.02,16),saf,0,1.3,.27).rotation.x=Math.PI/2;
  add(new THREE.SphereGeometry(.28,20,16),suit,0,1.78,0);
  const visor=add(new THREE.SphereGeometry(.2,16,12),dark,0,1.78,.14);visor.scale.set(1.05,.62,.6);
  [-1,1].forEach(s=>{const e=add(new THREE.SphereGeometry(.05,10,8),glass,s*.09,1.8,.27);e.scale.set(1.5,.7,.5)});
  add(new THREE.TorusGeometry(.27,.055,8,20),saf,0,1.5,0).rotation.x=Math.PI/2;
  const tail=new THREE.Group();tail.position.set(0,1.5,-.22);hero.add(tail);add(new THREE.BoxGeometry(.14,.55,.03),saf,0,-.27,0,tail);
  [-1,1].forEach(s=>{add(new THREE.CapsuleGeometry(.11,.5,6,10),suit,s*.13,.42,0);add(new THREE.SphereGeometry(.13,12,10),saf,s*.13,.1,.03)});
  add(new THREE.CapsuleGeometry(.09,.5,6,10),suit,-.36,1.15,0);
  const arm=new THREE.Group();arm.position.set(.36,1.4,0);arm.rotation.x=Math.PI/2;hero.add(arm);
  const ag=new THREE.CapsuleGeometry(.09,.5,6,10);ag.rotateX(Math.PI/2);ag.translate(0,0,.32);add(ag,suit,0,0,0,arm);
  const tip=new THREE.Object3D();tip.position.set(0,0,.74);arm.add(tip);
  add(new THREE.CylinderGeometry(.07,.07,.12,12),M(0x22d3ee,{emissive:0x22d3ee,emissiveIntensity:1.4}),0,0,.62,arm).rotation.x=Math.PI/2;
  const restQ=arm.quaternion.clone(),dummy=new THREE.Object3D();dummy.position.copy(arm.position);hero.add(dummy);

  // ---- the web ----
  const web=new THREE.Group();web.position.set(1.0,.3,0);scene.add(web);
  let objs=[],pendingT=null,anim=null,latest=null,lastShot=null;
  const clear=()=>{objs.forEach(o=>{web.remove(o);o.geometry.dispose();o.material.dispose()});objs=[];lmats=[]};
  const hc=h=>new THREE.Color().setHSL(h/360,.85,.6),tinyC=new THREE.Color(TINY),grey=new THREE.Color(0x8892aa);
  const centers=n=>Array.from({length:n},(_,k)=>n===1?[0,0]:[(k-(n-1)/2)*3.3,k%2?.7:-.4]);
  const npos=(c,k,m,cnt,n)=>{const sc=Math.sqrt(12/Math.max(cnt,12))*(n>1?.7:1),a=m*2.39996+k*1.3,r=.8*Math.sqrt(m+1)*sc;return new THREE.Vector3(c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r,Math.sin(m*1.7)*.18)};
  const mkLines=(pos,col,op,lw)=>{const g=new LineSegmentsGeometry();g.setPositions(pos);g.setColors(col);const m=new LineMaterial({linewidth:lw,vertexColors:true,transparent:true,opacity:op});m.resolution.set(px(),py());lmats.push(m);const o=new LineSegments2(g,m);o.frustumCulled=false;web.add(o);objs.push(o)};
  const build=S=>{clear();const n=S.ids.length,C=centers(n),L=[],LC=[],F=[],FC=[],Pp=[],Pc=[];
    S.ids.forEach((d,k)=>{const st=S.votes.filter(v=>v.id===d.id),full=hc(d.h),hub=new THREE.Vector3(C[k][0],C[k][1],0);Pp.push(hub.x,hub.y,0);Pc.push(1,1,1);
      st.forEach((v,m)=>{if(v.t===pendingT)return;const p=npos(C[k],k,m,st.length,n),c=v.kind==="full"?full:tinyC,pr=m>0?npos(C[k],k,m-1,st.length,n):hub;
        Pp.push(p.x,p.y,p.z);Pc.push(c.r,c.g,c.b);L.push(pr.x,pr.y,pr.z,p.x,p.y,p.z);LC.push(c.r,c.g,c.b,c.r,c.g,c.b);
        if(m>=5){const q=npos(C[k],k,m-5,st.length,n);F.push(q.x,q.y,q.z,p.x,p.y,p.z);FC.push(c.r,c.g,c.b,c.r,c.g,c.b)}
        if(m%3===0){F.push(hub.x,hub.y,0,p.x,p.y,p.z);FC.push(grey.r,grey.g,grey.b,grey.r,grey.g,grey.b)}})});
    for(let i=0;i<S.ids.length-1;i++){F.push(C[i][0],C[i][1],0,C[i+1][0],C[i+1][1],0);FC.push(grey.r,grey.g,grey.b,grey.r,grey.g,grey.b)}
    if(F.length)mkLines(F,FC,.4,1.3);if(L.length)mkLines(L,LC,1,3.6);
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(Pp,3));g.setAttribute("color",new THREE.Float32BufferAttribute(Pc,3));
    const pts=new THREE.Points(g,new THREE.PointsMaterial({size:.9,map:dot,transparent:true,depthWrite:false,vertexColors:true,sizeAttenuation:true}));web.add(pts);objs.push(pts)};

  // ---- spray, new strand, pop ----
  const N=44,sg=new THREE.BufferGeometry();sg.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(N*3),3));
  const sm=new THREE.PointsMaterial({size:.7,map:dot,depthWrite:false,color:0xffffff,transparent:true,opacity:.95}),spray=new THREE.Points(sg,sm);spray.frustumCulled=false;spray.visible=false;scene.add(spray);
  const gg=new LineSegmentsGeometry();gg.setPositions([0,0,0,0,0,1]);
  const gm=new LineMaterial({color:0xffffff,linewidth:5});gm.resolution.set(px(),py());lmats.push(gm);const grow=new LineSegments2(gg,gm);grow.frustumCulled=false;grow.visible=false;web.add(grow);
  const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(3),3));
  const pm=new THREE.PointsMaterial({size:.9,map:dot,transparent:true,depthWrite:false,color:0xffffff}),pop=new THREE.Points(pg,pm);pop.frustumCulled=false;pop.visible=false;web.add(pop);
  const jit=Array.from({length:N},()=>[Math.random()-.5,Math.random()-.5,Math.random()-.5]);
  const finish=()=>{pendingT=null;anim=null;spray.visible=false;grow.visible=false;pop.visible=false;arm.quaternion.copy(restQ);if(latest)build(latest)};
  const startAnim=(S,v)=>{if(anim)finish();const k=S.ids.findIndex(i=>i.id===v.id);if(k<0)return;const st=S.votes.filter(z=>z.id===v.id),m=st.findIndex(z=>z.t===v.t),n=S.ids.length,C=centers(n);
    const cur=npos(C[k],k,m,st.length,n),prev=m>0?npos(C[k],k,m-1,st.length,n):new THREE.Vector3(C[k][0],C[k][1],0);
    const color=v.kind==="full"?hc(S.ids[k].h):tinyC;sm.color.copy(color);gm.color.copy(color);pm.color.copy(color);
    pendingT=v.t;anim={t0:performance.now(),prev,cur};};
  const sync=(S,shot,init)=>{latest=S;if(shot&&shot.t!==lastShot){lastShot=shot.t;if(!init&&!reduce){const v=S.votes.find(z=>z.t===shot.t);if(v)startAnim(S,v)}}build(S)};

  const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),tmp=new THREE.Vector3(),tp=new THREE.Vector3(),tw=new THREE.Vector3(),aimQ=new THREE.Quaternion();
  let raf=0;const t0=performance.now();
  const loop=()=>{raf=requestAnimationFrame(loop);if(document.hidden)return;const t=(performance.now()-t0)/1000;
    hero.position.y=-1.7+Math.sin(t*2)*.04;tail.rotation.x=Math.sin(t*3)*.25;web.rotation.y=Math.sin(t*.35)*.18;
    if(anim){const e=(performance.now()-anim.t0)/1000;
      tw.copy(anim.cur);web.localToWorld(tw);hero.updateMatrixWorld(true);
      dummy.lookAt(tw);aimQ.copy(dummy.quaternion);
      const a=e<1.25?cl(e/.25,0,1):cl(1-(e-1.25)/.3,0,1);arm.quaternion.slerpQuaternions(restQ,aimQ,a);
      hero.rotation.y=cl((tw.x-hero.position.x)*.04,-.3,.3)*a;
      tip.getWorldPosition(tp);
      if(e>.2&&e<1.0){spray.visible=true;const pa=sg.attributes.position;for(let j=0;j<N;j++){const p=cl((e-.2-j/N*.35)/.4,0,1);if(p<=0||p>=1){pa.setXYZ(j,0,-50,0);continue}tmp.lerpVectors(tp,tw,p);const w=Math.sin(p*Math.PI)*.18;pa.setXYZ(j,tmp.x+jit[j][0]*w,tmp.y+jit[j][1]*w,tmp.z+jit[j][2]*w)}pa.needsUpdate=true}else spray.visible=false;
      if(e>.7){const g=cl((e-.7)/.45,0,1),A=anim.prev,B=anim.cur;gg.setPositions([A.x,A.y,A.z,A.x+(B.x-A.x)*g,A.y+(B.y-A.y)*g,A.z+(B.z-A.z)*g]);grow.visible=true;
        if(g>=1){const pp=pg.attributes.position;pp.setXYZ(0,anim.cur.x,anim.cur.y,anim.cur.z);pp.needsUpdate=true;pop.visible=true;pm.size=.9+Math.sin(cl((e-1.15)/.3,0,1)*Math.PI)*1.0}}
      if(e>1.6)finish();
    }else hero.rotation.y*=.9;
    renderer.render(scene,cam)};
  loop();
  const dispose=()=>{cancelAnimationFrame(raf);ro.disconnect();clear();renderer.dispose();if(renderer.domElement.parentNode===el)el.removeChild(renderer.domElement)};
  return {sync,dispose};
}

export default function Web3D({S,shot,big,onFail}){
  const host=useRef(null),api=useRef(null),latest=useRef({S,shot});latest.current={S,shot};
  useEffect(()=>{let dead=false;(async()=>{try{const [THREE,a1,a2,a3]=await Promise.all([import("three"),import("three/addons/lines/LineSegments2.js"),import("three/addons/lines/LineMaterial.js"),import("three/addons/lines/LineSegmentsGeometry.js")]);if(dead||!host.current)return;const a=setup(THREE,{LineSegments2:a1.LineSegments2,LineMaterial:a2.LineMaterial,LineSegmentsGeometry:a3.LineSegmentsGeometry},host.current);api.current=a;a.sync(latest.current.S,latest.current.shot,true)}catch(e){if(!dead&&onFail)onFail()}})();return()=>{dead=true;if(api.current){api.current.dispose();api.current=null}}},[]);
  useEffect(()=>{if(api.current)api.current.sync(S,shot,false)},[S.votes,S.ids,shot]);
  return <div ref={host} className={"stage3d"+(big?" big":"")} role="img" aria-label="3D web with Jaal the web hero"/>}
