"use client";
import {useState} from "react";
import {TINY} from "./lib";
export {TINY};
const FC=h=>`hsl(${h} 85% 62%)`;
const dk=t=>{const d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()};
const RANGES=[["week","Week"],["month","Month"],["year","Year"]];

export function Legend(){
  return <p className="legend"><span><i style={{background:TINY}}/>Small task (amber web)</span><span><i style={{background:"linear-gradient(135deg,#60a5fa,#a78bfa)"}}/>Full task (colour web)</span></p>}

function build(r){
  const n=new Date(),y=n.getFullYear(),m=n.getMonth(),d=n.getDate(),b=[];
  if(r==="live")for(let h=0;h<24;h++)b.push({s:+new Date(y,m,d,h),e:+new Date(y,m,d,h+1),l:h%6===0?String(h):""});
  else if(r==="year")for(let i=11;i>=0;i--){const s=new Date(y,m-i,1);b.push({s:+s,e:+new Date(y,m-i+1,1),l:s.toLocaleDateString(undefined,{month:"narrow"})})}
  else{const c=r==="week"?7:30;for(let i=c-1;i>=0;i--){const s=new Date(y,m,d-i);b.push({s:+s,e:+new Date(y,m,d-i+1),l:r==="week"?s.toLocaleDateString(undefined,{weekday:"short"}).slice(0,2):(i%5===0?String(s.getDate()):"")})}}
  return b}
function label(r,b){const d=new Date(b.s);return r==="live"?d.getHours()+":00":r==="year"?d.toLocaleDateString(undefined,{month:"long",year:"numeric"}):d.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"})}

export default function Insights({S,onReset}){
  const [r,setR]=useState("week"),[f,setF]=useState("all");
  const ids=S.ids,hue=id=>(ids.find(x=>x.id===id)||{h:215}).h;
  const vs=S.votes.filter(v=>!v.seed&&(f==="all"||v.id===f));
  const B=build(r),t0=B[0].s,t1=B[B.length-1].e,span=t1-t0;
  const bs=B.map(b=>({...b,v:vs.filter(v=>v.t>=b.s&&v.t<b.e)}));
  const inR=vs.filter(v=>v.t>=t0&&v.t<t1),prev=vs.filter(v=>v.t>=t0-span&&v.t<t0).length;
  const units=bs.map(b=>b.v.reduce((a,v)=>a+(v.kind==="full"?1:.55),0)),mx=Math.max(4,...units);
  const W=340,H=110,cw=W/bs.length,bw=Math.min(26,cw*.68),fu=Math.min(16,(H-8)/mx);
  const full=inR.filter(v=>v.kind==="full").length,tiny=inR.length-full;
  const rank=ids.map(i=>{const a=inR.filter(v=>v.id===i.id),fl=a.filter(v=>v.kind==="full").length;return {i,n:a.length,fl,ti:a.length-fl,pts:bs.map(b=>b.v.filter(v=>v.id===i.id).length)}}).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
  const peak=inR.length?label(r,bs[units.indexOf(Math.max(...units))]):"";
  const top=rank[0];
  const sentence=!inR.length?"No check-ins in this time yet. Do one task and your first block appears.":"Most check-ins: "+top.i.name+" ("+top.n+" of "+inR.length+", "+Math.round(top.n/inR.length*100)+"%). "+(full>tiny?"You mostly do the full task. ":full<tiny?"You mostly do the small task, and that is fine. ":"You do small and full tasks equally. ")+"Best "+(r==="live"?"hour":r==="year"?"month":"day")+": "+peak+".";
  return <>
    <h2>Insights</h2><p className="mute">Your progress over time. Every block is one check-in.</p>
    <div className="seg">{RANGES.map(([k,l])=><button key={k} aria-pressed={r===k} onClick={()=>setR(k)}>{l}</button>)}</div>
    <div className="chips">{[{id:"all",name:"All",h:215},...ids].map(i=><button key={i.id} className="chip" style={{"--h":i.h}} aria-pressed={f===i.id} onClick={()=>setF(i.id)}>{i.name}</button>)}</div>
    <div className="tiles">
      <div className="tile"><b>{inR.length}</b><span>check-ins</span></div>
      <div className="tile"><b>{full}/{tiny}</b><span>full / small</span></div>
      <div className="tile"><b>{(inR.length-prev>=0?"+":"")+(inR.length-prev)}</b><span>vs last time</span></div>
    </div>
    <div className="mirror"><span className="mute">Highlights</span><p>{sentence}</p></div>
    <svg key={r+f} className="city" viewBox={"0 0 "+W+" "+(H+20)} role="img" aria-label="Votes over time as a building skyline">
      <line x1="0" x2={W} y1={H} y2={H} stroke="rgba(255,255,255,.2)"/>
      {bs.map((b,k)=>{let y=H;const x=k*cw+(cw-bw)/2;return <g key={k}>{b.v.map((v,j)=>{const h=(v.kind==="full"?1:.55)*fu;y-=h;return <rect key={j} x={x} y={y+1} width={bw} height={Math.max(1,h-2)} rx="2" fill={v.kind==="full"?FC(hue(v.id)):TINY} style={{animationDelay:k*25+"ms"}}/>})}<text x={x+bw/2} y={H+13} textAnchor="middle" fontSize="9" fill="var(--mute)">{b.l}</text></g>})}
    </svg>
    <p className="legend"><span><i style={{background:TINY}}/>Small task (short block)</span><span><i style={{background:"linear-gradient(135deg,#60a5fa,#a78bfa)"}}/>Full task (tall block)</span></p>
    <h2 style={{fontSize:28,marginTop:18}}>What you do most</h2>
    {rank.length===0&&<p className="mute">Nothing here yet.</p>}
    {rank.map(x=>{const mxp=Math.max(1,...x.pts);return <div className="rk" key={x.i.id}>
      <div className="rkh"><b>I am {x.i.name}</b><span className="mute">{x.n} check-ins</span></div>
      <div className="split"><i style={{flex:x.fl,background:FC(x.i.h)}}/><i style={{flex:x.ti,background:TINY}}/></div>
      <svg className="spark" viewBox="0 0 100 24" preserveAspectRatio="none"><polyline fill="none" stroke={FC(x.i.h)} strokeWidth="2" vectorEffect="non-scaling-stroke" points={x.pts.map((p,k)=>(k/(x.pts.length-1)*100)+","+(22-p/mxp*20)).join(" ")}/></svg>
      <div className="mute" style={{fontSize:12}}>{x.fl} full, {x.ti} small</div>
    </div>})}
    {Object.keys(S.why||{}).length>0&&<><h2 style={{fontSize:28,marginTop:18}}>What stops you</h2><div className="chips" style={{flexWrap:"wrap"}}>{Object.entries(Object.values(S.why).reduce((a,w)=>({...a,[w]:(a[w]||0)+1}),{})).sort((a,b)=>b[1]-a[1]).map(([w,c])=><span className="chip" key={w}>{w} x{c}</span>)}</div></>}<button className="btn ghost" style={{marginTop:24}} onClick={onReset}>Delete everything</button>
  </>}
