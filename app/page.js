"use client";
import {useState,useEffect,useRef} from "react"; import Insights,{Legend,TINY} from "./Insights";

const KEY="identityshift.v3",HUES=[215,160,265,330,190,120],NT=[523,587,659,784,880,1047,1175];
const STARTERS=[["a reader","Read one page","Read for 20 minutes","After I pour my coffee"],["a mover","Put on your shoes","Move for 30 minutes","When I get home"],["a writer","Write one sentence","Write for 20 minutes","Before I open social media"],["a calm person","Take three slow breaths","Sit quietly for 10 minutes","When I lock my phone tonight"]];
const EMPTY={ids:[],votes:[],xp:0,q:{},b:{},mute:false};
const dk=t=>{const d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()};
const ago=n=>dk(Date.now()-n*864e5);
const xl=x=>{let l=1;while(x>=l*l*40)l++;return l};
const level=n=>n<7?["Curious",7]:n<21?["Practicing",21]:["Embodied",null];
const has=(votes,k)=>votes.some(v=>dk(v.t)===ago(k));

function flow(votes){let c=0,g=0,k=has(votes,0)?0:1;for(;k<90;k++){if(has(votes,k))c++;else if(g<1&&c>0)g++;else break}return c}
function glow(votes){if(!votes.length)return 1;const h=(Date.now()-votes[votes.length-1].t)/36e5;return Math.max(0,1-h/60)}
function quest(S){const k=dk(Date.now()),td=S.votes.filter(v=>dk(v.t)===k),fu=td.filter(v=>v.kind==="full").length,u=new Set(td.map(v=>v.id)).size;
  const Q=[["Cast 2 votes today",td.length,2],["Cast a full vote today",fu,1],S.ids.length>1?["Vote for 2 identities today",u,2]:["Cast 3 votes today",td.length,3]][new Date().getDate()%3];
  return {t:Q[0],p:Math.min(Q[1],Q[2]),g:Q[2],done:Q[1]>=Q[2],k}}
function badges(S){const f=flow(S.votes),n=S.votes.length,fu=S.votes.filter(v=>v.kind==="full").length;
  return [["⭐","First star",n>=1],["🔥","3-day flow",f>=3],["🌊","7-day flow",f>=7],["✨","25 stars",n>=25],["🏔️","10 full votes",fu>=10],["💎","100 stars",n>=100]]}
function msg(d,st,v){const n=st.length,prev=st[st.length-2],gap=prev?Math.round((v.t-prev.t)/864e5):0;
  if(n===2&&st[0].seed)return "Your first real vote. The founding star isn’t alone anymore.";
  if(gap>=2)return "You came back. That’s the whole skill.";
  if([3,7,14,21,50,100].includes(n))return n+" votes for being "+d.name+". That’s evidence, not intention.";
  const pool=["You voted for who you’re becoming.","Another thread, and old ones stay.","Small, real, and on the record."];
  if(v.kind==="tiny")pool.push("Tiny counts. It’s a real vote.");
  if(st.slice(0,-1).some(x=>x.feel===3))pool.push("Last time this felt like fire. Chase that.");
  return pool[Math.floor(Math.random()*pool.length)]}

function StarMap({S,big,fresh}){
  const n=S.ids.length,g=glow(S.votes);let out=[];
  const cx=S.ids.map((_,i)=>{const a=-Math.PI/2+2*Math.PI*i/n,r=n>1?(big?125:112):0;return [Math.cos(a)*r,Math.sin(a)*r]});
  S.ids.forEach((d,k)=>{
    const st=S.votes.filter(v=>v.id===d.id),[px,py]=cx[k],col=`hsl(${d.h} 75% var(--L))`;
    out.push(<circle key={"h"+k} cx={px} cy={py} r={10+Math.min(st.length,30)} fill={col} opacity={.03+.14*g}/>);
    st.forEach((v,m)=>{const ang=m*2.39996+k*1.3,rad=7*Math.sqrt(m+1),x=px+Math.cos(ang)*rad,y=py+Math.sin(ang)*rad;
      if(m>0){const pa=(m-1)*2.39996+k*1.3,pr=7*Math.sqrt(m);out.push(<line key={"l"+k+m} x1={px+Math.cos(pa)*pr} y1={py+Math.sin(pa)*pr} x2={x} y2={y} stroke={v.kind==="full"?col:TINY} opacity={v.kind==="full"?.7:.45}/>)}
      out.push(<circle key={"s"+k+m} className={fresh===v.t?"new":""} cx={x} cy={y} r={v.kind==="full"?3.8:2.4} fill={v.kind==="full"?col:TINY}/>)});
    out.push(<text key={"t"+k} x={px} y={py+4} textAnchor="middle" fontSize="11" fill="var(--mute)" style={{paintOrder:"stroke",stroke:"var(--bg)",strokeWidth:4}}>{d.name.replace(/^an? /,"")+" \u00b7 "+st.length}</text>);
  });
  return <svg className="map" viewBox={`-200 -${big?200:150} 400 ${big?400:300}`} role="img" aria-label={`Identity map with ${S.votes.length} stars`}>{out}</svg>}

function Sign({onDone,children}){
  const [p,setP]=useState(0),t=useRef(0);
  const stop=()=>{clearInterval(t.current);setP(0)};
  const start=()=>{let v=0;t.current=setInterval(()=>{v+=4;setP(v);if(v>=100){clearInterval(t.current);setP(0);navigator.vibrate?.([30,40,60]);onDone()}},40)};
  return <button className="btn full sign" style={{"--p":p+"%"}} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onDone()}}}><span>{children}</span></button>}

function Adder({S,add,cancel}){
  const [f,setF]=useState({n:"",t:"",u:"",c:""});const set=k=>e=>setF({...f,[k]:e.target.value});
  return <>
    <h1 className="id-line">Who are you <i>becoming?</i></h1>
    <p className="mute">Pick one to start. You’ll get a founding star right away, and every vote after adds another.</p>
    <div className="chips" style={{flexWrap:"wrap"}}>{STARTERS.map(s=><button key={s[0]} className="chip" onClick={()=>setF({n:s[0],t:s[1],u:s[2],c:s[3]})}>I am {s[0]}</button>)}</div>
    <p className="mute">Or write your own</p>
    <input placeholder="I am… (a person who cooks)" value={f.n} onChange={set("n")}/>
    <input placeholder="Tiny action (Chop one onion)" value={f.t} onChange={set("t")}/>
    <input placeholder="Full action (Cook dinner)" value={f.u} onChange={set("u")}/>
    <input placeholder="When will you do it? (After I get home)" value={f.c} onChange={set("c")}/>
    <p className="mute">People who decide <i>when</i> they’ll act follow through far more often. Hold the button to sign your commitment.</p>
    <Sign onDone={()=>f.n.trim()&&add(f)}>Hold to become {f.n.trim().replace(/^i am\s+/i,"")||"…"}</Sign>
    {S.ids.length>0&&<button className="btn ghost" style={{marginTop:8}} onClick={cancel}>Cancel</button>}
  </>}

export default function Home(){
  const [S,setS]=useState(EMPTY),[ready,setReady]=useState(false),[view,setView]=useState("today"),[sel,setSel]=useState(null),[adding,setAdding]=useState(false),[toast,setToast]=useState(null),[fresh,setFresh]=useState(null);
  const fx=useRef(null),P=useRef([]),raf=useRef(0),AC=useRef(null);
  useEffect(()=>{try{const r=JSON.parse(localStorage.getItem(KEY));if(r&&r.ids){setS({...EMPTY,...r});setSel(r.ids[0]?.id||null);setAdding(!r.ids.length)}else setAdding(true)}catch{setAdding(true)}setReady(true)},[]);
  const commit=n=>{setS(n);try{localStorage.setItem(KEY,JSON.stringify(n))}catch{}};
  const d=S.ids.find(i=>i.id===sel)||S.ids[0];
  useEffect(()=>{document.documentElement.style.setProperty("--h",d?d.h:215)},[d]);

  const ping=ns=>{if(S.mute)return;try{const A=AC.current=AC.current||new (window.AudioContext||window.webkitAudioContext)();ns.forEach((f,i)=>{const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+i*.09;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.15,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+.5)})}catch{}};
  const tick=()=>{const c=fx.current;if(!c)return;const x=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;P.current=P.current.filter(p=>p.l>0);
    P.current.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.l-=.016;x.globalAlpha=Math.max(p.l,0);x.fillStyle=`hsl(${p.h} 85% 62%)`;x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()});
    raf.current=P.current.length?requestAnimationFrame(tick):0};
  const burst=(x,y,h,n,big)=>{if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(big?7:4)*(.4+Math.random());P.current.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(big?3:1),l:1,h:h+Math.random()*60-30,r:2+Math.random()*3})}if(!raf.current)raf.current=requestAnimationFrame(tick)};

  const add=f=>{const nd={id:"i"+Date.now(),name:f.n.trim().replace(/^i am\s+/i,""),tiny:f.t.trim()||"Do the smallest version",full:f.u.trim()||"Do the full version",cue:f.c.trim(),h:HUES[S.ids.length%HUES.length]};
    commit({...S,ids:[...S.ids,nd],votes:[...S.votes,{id:nd.id,t:Date.now(),kind:"tiny",seed:true}]});
    setSel(nd.id);setAdding(false);setView("today");burst(innerWidth/2,innerHeight/2,nd.h,70,true);ping([NT[0],NT[2],NT[4]])};

  const cast=(kind,e)=>{
    const l0=xl(S.xp),q0=quest(S).done,r=e.currentTarget.getBoundingClientRect(),v={id:d.id,t:Date.now(),kind};
    const n={...S,votes:[...S.votes,v],q:{...S.q},b:{...S.b}};
    const f=flow(n.votes),spark=Math.random()<.15,gain=Math.round((kind==="full"?25:10)*(1+Math.min(f,7)*.1)*(spark?3:1));
    n.xp+=gain;let qb=0;const q1=quest(n);if(!q0&&q1.done&&!n.q[q1.k]){n.q[q1.k]=1;qb=40;n.xp+=qb}
    v.xp=gain+qb;v.qk=qb?q1.k:null;const nb=[];badges(n).forEach(x=>{if(x[2]&&!n.b[x[1]]){n.b[x[1]]=1;nb.push(x[1])}});
    const up=xl(n.xp)>l0;let text=msg(d,n.votes.filter(z=>z.id===d.id),v);if(spark)text="✨ Bonus spark! "+text;
    setToast({id:d.id,text,gain,qb,up,nb});setFresh(v.t);commit(n);
    burst(r.left+r.width/2,r.top+r.height/2,d.h,kind==="full"?50:24,false);
    ping(kind==="full"?[NT[0],NT[2],NT[3]]:[NT[Math.min(f,6)]]);
    if(spark){burst(innerWidth/2,innerHeight/3,45,40,true);ping([784,988,1175])}
    if(up||nb.length||qb)setTimeout(()=>{burst(innerWidth/2,innerHeight/2,d.h,90,true);ping(NT)},250);
    try{navigator.vibrate?.(up?[30,50,30,50,60]:kind==="full"?[20,40,20]:12)}catch{}};
  const feel=i=>{const vs=[...S.votes];vs[vs.length-1]={...vs[vs.length-1],feel:i};commit({...S,votes:vs});setToast(null)};

  const undo=()=>{const l=S.votes[S.votes.length-1];if(!l)return;const q={...S.q};if(l.qk)delete q[l.qk];commit({...S,votes:S.votes.slice(0,-1),xp:Math.max(0,S.xp-(l.xp||0)),q});setToast(null)};
const gone=id=>S.votes.filter(v=>v.id===id).reduce((a,v)=>a+(v.xp||0),0);
const clearId=()=>{if(!d||!confirm("Clear all votes for "+d.name+"?"))return;commit({...S,votes:S.votes.filter(v=>v.id!==d.id),xp:Math.max(0,S.xp-gone(d.id))});setToast(null)};
const delId=()=>{if(!d||!confirm("Delete "+d.name+" and all its votes?"))return;const ids=S.ids.filter(i=>i.id!==d.id);commit({...S,ids,votes:S.votes.filter(v=>v.id!==d.id),xp:Math.max(0,S.xp-gone(d.id))});setSel(ids[0]?ids[0].id:null);setToast(null);if(!ids.length)setAdding(true)};
const resetAll=()=>{if(confirm("Delete ALL identities, votes and XP on this device?")){commit({...EMPTY});setSel(null);setAdding(true);setToast(null);setView("today")}};if(!ready)return <main/>;
  let body;
  if(adding||!d)body=<Adder S={S} add={add} cancel={()=>setAdding(false)}/>;
  else if(view==="today"){
    const st=S.votes.filter(v=>v.id===d.id),n=st.length,lv=level(n),left=lv[1]?lv[1]-n:0,xl0=xl(S.xp),lo=(xl0-1)**2*40,hi=xl0**2*40,fl=flow(S.votes),q=quest(S),gl=glow(S.votes);
    const today=has(st,0),y=has(st,1),y2=has(st,2);
    body=<>
      <header className="hud"><div className="ring" style={{"--p":(S.xp-lo)/(hi-lo)*100+"%"}}><span>{xl0}</span></div><div className="xp"><b>Level {xl0}</b><div className="mute" style={{fontSize:12}}>{S.xp} / {hi} XP</div></div><span className="flowb">{fl?`🔥 ${fl}`:"🌱 0"}</span><button className="chip" aria-label="Toggle sound" onClick={()=>commit({...S,mute:!S.mute})}>{S.mute?"🔇":"🔊"}</button></header>
      <div className="grid">
        <section className="stage">
          <div className="chips">{S.ids.map(i=><button key={i.id} className="chip" style={{"--h":i.h}} aria-pressed={i.id===d.id} onClick={()=>{setSel(i.id);setToast(null)}}>{i.name}</button>)}<button className="chip" onClick={()=>setAdding(true)}>+ Add</button></div>
          <StarMap S={S} fresh={fresh}/><Legend/>
          <p className="mute glowline">Map glow {Math.round(gl*100)}%{gl<.5?" · cast a vote to relight it":""}</p>
        </section>
        <section className="panel">
          <h1 className="id-line">I am <i>{d.name}.</i></h1>
          <div className="tiles"><div className="tile"><b>{n}</b><span>votes</span></div><div className="tile"><b>{fl}</b><span>day flow</span></div><div className="tile"><b>{lv[0]}</b><span>stage</span></div></div>
          {lv[1]&&<><div className="bar"><b style={{width:Math.min(100,n/lv[1]*100)+"%"}}/></div><p className="mute" style={{margin:"2px 0 0"}}><span className={left<=2?"acc":""}>{left<=2?`Almost there: ${left} to go`:`${left} votes to the next stage`}</span></p></>}
          <div className="days" aria-label="Last 14 days">{Array.from({length:14},(_,i)=>{const k=13-i,t=st.filter(v=>dk(v.t)===ago(k)),c=t.some(v=>v.kind==="full")?1:t.length?.5:0;return <span key={i} style={c?{background:t.some(v=>v.kind==="full")?`hsl(${d.h} 90% 60%)`:TINY}:{}}/>})}</div>
          <div className={"quest"+(q.done?" done":"")}><span>{q.done?"✓ ":"Daily quest: "}{q.t}</span><b>{q.p}/{q.g} · +40 XP</b></div>
          {n>0&&!today&&!y&&y2&&<div className="note">Yesterday was quiet. One tiny vote keeps your map glowing. Never miss twice.</div>}
          {n>0&&!today&&!y&&!y2&&<div className="note">It’s been a few days. Your stars are still here. One tiny vote restarts the glow.</div>}
          {toast&&toast.id===d.id&&<div className="toast"><p>{toast.text}</p><div className="mute" style={{marginBottom:10}}>+{toast.gain} XP{toast.qb?` · Quest done +${toast.qb}`:""}{toast.up?" · Level up!":""}{toast.nb.length?` · Badge: ${toast.nb.join(", ")}`:""}</div><button className="chip" style={{marginBottom:10}} onClick={undo}>{"\u21A9"} Undo this vote</button><div className="feel">{[["😐",1],["🙂",2],["🔥",3]].map(([e,i])=><button key={i} aria-label={"Felt "+e} onClick={()=>feel(i)}>{e}</button>)}</div></div>}
          {d.cue&&<p className="mute" style={{marginTop:14}}>⏰ {d.cue}, I will…</p>}
          <div className="acts"><button className="chip" onClick={undo} disabled={!S.votes.length}>{"\u21A9"} Undo last vote</button><button className="chip" onClick={clearId}>Clear votes</button><button className="chip" onClick={delId}>Delete identity</button></div><div className="vote"><button className="btn full" onClick={e=>cast("full",e)}>⚡ Cast a full vote<small>{d.full}</small></button><button className="btn" onClick={e=>cast("tiny",e)}>✦ Cast a tiny vote<small>{d.tiny}</small></button></div>
        </section>
      </div>
    </>}
  else if(view==="insights")body=<Insights S={S} onReset={resetAll}/>;else if(view==="map")body=<>
    <h2>The person you’re becoming</h2><p className="mute">Every vote is a permanent star. Nothing here ever fades.</p>
    <StarMap S={S} big fresh={fresh}/><Legend/>
    <div className="badges">{badges(S).map(b=><div key={b[1]} className={"badge"+(S.b[b[1]]?" on":"")}><span>{b[0]}</span>{b[1]}</div>)}</div>
    {S.ids.map(i=>{const n=S.votes.filter(v=>v.id===i.id).length;return <div className="row" key={i.id}><div><b>I am {i.name}</b><div className="mute">{level(n)[0]}</div></div><div className="mute">{n} votes</div></div>})}</>;
  else{
    const wk=S.votes.filter(v=>Date.now()-v.t<7*864e5&&!v.seed),days=new Set(wk.map(v=>dk(v.t))).size;
    body=<>
      <h2>Your proof</h2><p className="mute">Evidence of what you actually did.</p>
      <div className="mirror"><span className="mute">This week</span><p>{wk.length?`${wk.length} votes across ${days} ${days===1?"day":"days"}. You are what you repeatedly do.`:"No votes yet this week. The first one is the loudest."}</p></div>
      {S.votes.length===0&&<p className="mute">Nothing yet.</p>}
      {[...S.votes].reverse().map((v,i)=>{const x=S.ids.find(z=>z.id===v.id);return x&&<div className="row" key={i}><div><b>{x.name}</b><div className="mute">{v.seed?"Founding star":v.kind==="full"?x.full:x.tiny}</div></div><div className="mute" style={{textAlign:"right"}}>{new Date(v.t).toLocaleDateString(undefined,{month:"short",day:"numeric"})} {["","😐","🙂","🔥"][v.feel||0]}</div></div>})}
      <button className="btn ghost" style={{marginTop:24}} onClick={()=>{if(confirm("Delete all identities and votes on this device?")){commit({...EMPTY});setSel(null);setAdding(true);setToast(null)}}}>Reset all progress</button></>}
  return <>
    <canvas id="fx" ref={fx}/>
    <main className={view==="today"&&!adding&&d?"wide":""}>{body}</main>
    {!adding&&<nav>{[["today","✦","Today"],["insights","\u25a4","Insights"],["map","◎","Map"],["journal","❝","Journal"]].map(([k,i,l])=><button key={k} aria-current={view===k?"page":undefined} onClick={()=>setView(k)}><span>{i}</span>{l}</button>)}</nav>}
  </>}
