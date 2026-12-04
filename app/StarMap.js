"use client";
import {glow,TINY} from "./lib";
export default function StarMap({S,big,fresh}){
  const n=S.ids.length,g=glow(S.votes),out=[];
  const cx=S.ids.map((_,i)=>{const a=-Math.PI/2+2*Math.PI*i/n,r=n>1?(big?125:112):0;return [Math.cos(a)*r,Math.sin(a)*r]});
  S.ids.forEach((d,k)=>{
    const st=S.votes.filter(v=>v.id===d.id),[px,py]=cx[k],col=`hsl(${d.h} 75% var(--L))`;
    out.push(<circle key={"h"+k} cx={px} cy={py} r={10+Math.min(st.length,30)} fill={col} opacity={.03+.14*g}/>);
    st.forEach((v,m)=>{const ang=m*2.39996+k*1.3,rad=7*Math.sqrt(m+1),x=px+Math.cos(ang)*rad,y=py+Math.sin(ang)*rad,full=v.kind==="full";
      if(m>0){const pa=(m-1)*2.39996+k*1.3,pr=7*Math.sqrt(m);out.push(<line key={"l"+k+m} x1={px+Math.cos(pa)*pr} y1={py+Math.sin(pa)*pr} x2={x} y2={y} stroke={full?col:TINY} opacity={full?.7:.45}/>)}
      out.push(<circle key={"s"+k+m} className={fresh===v.t?"new":""} cx={x} cy={y} r={full?3.8:2.4} fill={full?col:TINY}/>)});
    out.push(<text key={"t"+k} x={px} y={py+4} textAnchor="middle" fontSize="11" fill="var(--mute)" style={{paintOrder:"stroke",stroke:"var(--bg)",strokeWidth:4}}>{d.name.replace(/^an? /,"")+" · "+st.length}</text>);
  });
  return <svg className="map" viewBox={`-200 -${big?200:150} 400 ${big?400:300}`} role="img" aria-label={`Identity map with ${S.votes.length} stars`}>{out}</svg>}
