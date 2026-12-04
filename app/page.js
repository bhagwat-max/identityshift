"use client";
import {useState,useEffect,useRef} from "react";
import Insights,{Legend} from "./Insights";
import StarMap from "./StarMap";
import dynamic from "next/dynamic";
const Web3D=dynamic(()=>import("./Web3D"),{ssr:false});
import Settings from "./Settings";
import {sb,pull,push} from "./sync";
import {KEY,HUES,NT,TINY,STARTERS,EMPTY,dk,ago,xl,has,wk,restLeft,flow,glow,real,stage,msg,badgeList} from "./lib";

function Sign({onDone,children}){
  const [p,setP]=useState(0),t=useRef(0);
  const stop=()=>{clearInterval(t.current);setP(0)};
  const start=()=>{let v=0;t.current=setInterval(()=>{v+=4;setP(v);if(v>=100){clearInterval(t.current);setP(0);navigator.vibrate?.([30,40,60]);onDone()}},40)};
  return <button className="btn full sign" style={{"--p":p+"%"}} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onDone()}}}><span>{children}</span></button>}
function Fresh({n,days,onBegin}){const [t,setT]=useState("");return <div className="toast"><p>New week, new start.</p><div className="mute" style={{marginBottom:10}}>Last 7 days: {n} check-ins on {days} days. Today is a fresh start.</div><input placeholder="Your goal for this week (optional)" value={t} onChange={e=>setT(e.target.value)}/><button className="btn full" onClick={()=>onBegin(t)}>Start</button></div>}
function Note({onSave}){const [t,setT]=useState("");return <input className="note-in" placeholder="What did you do today? (optional)" value={t} maxLength={140} onChange={e=>setT(e.target.value)} onBlur={()=>t.trim()&&onSave(t.trim())} onKeyDown={e=>{if(e.key==="Enter")e.target.blur()}}/>}
function Adder({canCancel,add,cancel}){
  const [f,setF]=useState({n:"",t:"",u:"",c:"",o:""});const set=k=>e=>setF({...f,[k]:e.target.value});
  const name=f.n.trim().replace(/^i am\s+/i,"");
  return <>
    <h1 className="id-line">Who do you want to <i>become?</i></h1>
    <p className="mute">Pick one. Then do small tasks every day. Each task makes one web.</p>
    <div className="chips" style={{flexWrap:"wrap"}}>{STARTERS.map(s=><button key={s[0]} className="chip" aria-pressed={f.n===s[0]} onClick={()=>setF({n:s[0],t:s[1],u:s[2],c:s[3],o:""})}>I am {s[0]}</button>)}</div>
    <input placeholder="Or write your own (example: a person who cooks)" value={f.n} onChange={set("n")}/>
    <details className="more"><summary>Change the tasks (optional)</summary><div style={{paddingBottom:14}}>
      <input placeholder="Small task (example: cut one onion)" value={f.t} onChange={set("t")}/>
      <input placeholder="Full task (example: cook dinner)" value={f.u} onChange={set("u")}/>
      <input placeholder="When will you do it? (example: after I reach home)" value={f.c} onChange={set("c")}/>
      <input placeholder="If it feels hard, I will... (example: do only the small task)" value={f.o} onChange={set("o")}/></div></details>
    <div style={{height:14}}/>
    <Sign onDone={()=>name&&add({...f,n:name})}>Press and hold to become {name||"…"}</Sign>
    {canCancel&&<button className="btn ghost" style={{marginTop:8}} onClick={cancel}>Cancel</button>}
  </>}

export default function Home(){
  const [S,setS]=useState(EMPTY),[ready,setReady]=useState(false),[view,setView]=useState("today"),[sel,setSel]=useState(null),[adding,setAdding]=useState(false),[toast,setToast]=useState(null),[fresh,setFresh]=useState(null),[user,setUser]=useState(null),[shot,setShot]=useState(null),[fail,setFail]=useState(false);
  const SR=useRef(S),tt=useRef(0),fx=useRef(null),P=useRef([]),raf=useRef(0),AC=useRef(null),synced=useRef(false);
  const upd=fn=>{const m={...fn(SR.current),updatedAt:Date.now()};SR.current=m;setS(m);try{localStorage.setItem(KEY,JSON.stringify(m))}catch{}};
  const d=S.ids.find(i=>i.id===sel)||S.ids[0],use3d=!S.lite&&!fail;

  useEffect(()=>{try{const r=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem("identityshift.v3"));if(r&&r.ids){const m={...EMPTY,...r};SR.current=m;setS(m);setSel(m.ids[0]?m.ids[0].id:null);setAdding(!m.ids.length)}else setAdding(true)}catch{setAdding(true)}setReady(true)},[]);
  useEffect(()=>{if(!sb)return;sb.auth.getSession().then(({data})=>setUser(data.session?data.session.user:null));const {data:l}=sb.auth.onAuthStateChange((_e,s)=>setUser(s?s.user:null));return()=>l.subscription.unsubscribe()},[]);
  useEffect(()=>{if(!user||!ready)return;let live=true;(async()=>{try{const r=await pull(user.id);if(!live)return;if(r&&(r.updatedAt||0)>(SR.current.updatedAt||0)){const m={...EMPTY,...r};SR.current=m;setS(m);try{localStorage.setItem(KEY,JSON.stringify(m))}catch{}setSel(m.ids[0]?m.ids[0].id:null);setAdding(!m.ids.length)}else await push(user.id,SR.current);synced.current=true}catch{}})();return()=>{live=false}},[user,ready]);
  useEffect(()=>{if(!user||!synced.current)return;const t=setTimeout(()=>push(user.id,S).catch(()=>{}),1500);return()=>clearTimeout(t)},[S,user]);
  useEffect(()=>{document.documentElement.style.setProperty("--h",d?d.h:215)},[d?d.h:0]);

  const ping=ns=>{if(SR.current.mute)return;try{const A=AC.current=AC.current||new (window.AudioContext||window.webkitAudioContext)();ns.forEach((f,i)=>{const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+i*.09;o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.15,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+.5)})}catch{}};
  const tick=()=>{const c=fx.current;if(!c)return;const x=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;P.current=P.current.filter(p=>p.l>0);P.current.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.l-=.016;x.globalAlpha=Math.max(p.l,0);x.fillStyle=`hsl(${p.h} 85% 62%)`;x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()});raf.current=P.current.length?requestAnimationFrame(tick):0};
  const burst=(x,y,h,n,big)=>{if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(big?7:4)*(.4+Math.random());P.current.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(big?3:1),l:1,h:h+Math.random()*60-30,r:2+Math.random()*3})}if(!raf.current)raf.current=requestAnimationFrame(tick)};

  const add=f=>{const nd={id:"i"+Date.now(),name:f.n,tiny:(f.t||"").trim()||"Do the smallest version",full:(f.u||"").trim()||"Do the full version",cue:(f.c||"").trim(),obs:(f.o||"").trim(),h:HUES[SR.current.ids.length%HUES.length]};
    upd(s=>({...s,ids:[...s.ids,nd],votes:[...s.votes,{id:nd.id,t:Date.now(),kind:"tiny",seed:true}]}));setSel(nd.id);setAdding(false);setView("today");burst(innerWidth/2,innerHeight/2,nd.h,70,true);ping([NT[0],NT[2],NT[4]])};

  const cast=(kind,e)=>{
    const s0=SR.current,st0=s0.votes.filter(v=>v.id===d.id),quiet=stage(st0)[2]===2,l0=xl(s0.xp),r=e.currentTarget.getBoundingClientRect(),v={id:d.id,t:Date.now(),kind};
    const n={...s0,votes:[...s0.votes,v],b:{...s0.b}};
    const f=flow(n.votes),spark=!quiet&&Math.random()<.05,cnt=real(n.votes).filter(z=>dk(z.t)===dk(v.t)).length,gain=Math.round((kind==="full"?25:10)*(1+Math.min(f,7)*.1)*(spark?3:1)*(cnt>4?.3:1));
    n.xp+=gain;v.xp=gain;
    const nb=[];badgeList(n).forEach(x=>{if(x[2]&&!n.b[x[1]]){n.b[x[1]]=1;nb.push(x[1])}});
    const pg=(n.pledges||{})[d.id];if(pg&&!pg.done&&Date.now()<pg.s+9*864e5&&new Set(n.votes.filter(z=>z.id===d.id&&z.t>=pg.s).map(z=>dk(z.t))).size>=7){n.pledges={...n.pledges,[d.id]:{...pg,done:1}};n.xp+=100;v.xp+=100;n.b["Promise kept"]=1;nb.push("Promise kept")}
    const up=xl(n.xp)>l0;let text=msg(d,n.votes.filter(z=>z.id===d.id),v,quiet);if(spark)text="✨ Bonus points! "+text;
    upd(()=>n);clearTimeout(tt.current);setToast(null);const td={id:d.id,text,gain,up,nb,r:0};if(use3d)tt.current=setTimeout(()=>setToast(td),1500);else setToast(td);setFresh(v.t);setShot({t:v.t,kind,id:d.id});
    burst(r.left+r.width/2,r.top+r.height/2,d.h,quiet?8:kind==="full"?50:24,false);
    if(!quiet)ping(kind==="full"?[NT[0],NT[2],NT[3]]:[NT[Math.min(f,6)]]);
    if(spark){burst(innerWidth/2,innerHeight/3,45,40,true);ping([784,988,1175])}
    if(!quiet&&(up||nb.length))setTimeout(()=>{burst(innerWidth/2,innerHeight/2,d.h,90,true);ping(NT)},250);
    try{navigator.vibrate?.(up?[30,50,30,50,60]:kind==="full"?[20,40,20]:12)}catch{}};
  const lastEdit=fn=>upd(s=>{const vs=[...s.votes];if(vs.length)vs[vs.length-1]=fn(vs[vs.length-1]);return {...s,votes:vs}});
  const feel=i=>{lastEdit(v=>({...v,feel:i}));setToast(i===1?{id:d.id,text:"Hard days make you strong. You still showed up as "+d.name+".",gain:0,up:false,nb:[],r:1}:null)};
  const saveNote=t=>lastEdit(v=>({...v,note:t}));
  const undo=()=>{clearTimeout(tt.current);const l=SR.current.votes[SR.current.votes.length-1];if(!l)return;upd(s=>({...s,votes:s.votes.slice(0,-1),xp:Math.max(0,s.xp-(l.xp||0))}));setToast(null)};
  const gone=id=>SR.current.votes.filter(v=>v.id===id).reduce((a,v)=>a+(v.xp||0),0);
  const clearId=()=>{if(!confirm("Remove all check-ins for "+d.name+"?"))return;const g=gone(d.id);upd(s=>({...s,votes:s.votes.filter(v=>v.id!==d.id),xp:Math.max(0,s.xp-g)}));setToast(null)};
  const delId=()=>{if(!confirm("Delete "+d.name+" and all its check-ins?"))return;const g=gone(d.id),rest=SR.current.ids.filter(i=>i.id!==d.id);upd(s=>({...s,ids:s.ids.filter(i=>i.id!==d.id),votes:s.votes.filter(v=>v.id!==d.id),xp:Math.max(0,s.xp-g)}));setSel(rest[0]?rest[0].id:null);setToast(null);if(!rest.length)setAdding(true)};
  const resetAll=()=>{if(confirm("Delete everything on this phone: goals, check-ins and points?")){upd(()=>({...EMPTY}));setSel(null);setAdding(true);setToast(null);setView("today")}};
  const editPlan=()=>{const c=prompt("When will you do it? (example: after tea)",d.cue||"");if(c===null)return;const o=prompt("If it feels hard, I will...",d.obs||"");if(o===null)return;upd(s=>({...s,ids:s.ids.map(i=>i.id===d.id?{...i,cue:c.trim(),obs:o.trim()}:i)}))};
  const remind=()=>{const t=prompt("Reminder time (24-hour, example: 07:30)","07:30");if(!t)return;const m=/^(\d{1,2}):(\d{2})$/.exec(t.trim());if(!m){alert("Use HH:MM, like 07:30");return}const p=q=>String(q).padStart(2,"0"),nw=new Date(),s=nw.getFullYear()+p(nw.getMonth()+1)+p(nw.getDate())+"T"+p(m[1])+m[2]+"00";const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//IdentityShift//EN","BEGIN:VEVENT","UID:"+d.id+"@identityshift","DTSTAMP:"+s,"DTSTART:"+s,"RRULE:FREQ=DAILY","SUMMARY:I am "+d.name+": "+d.tiny,"DESCRIPTION:"+(d.cue||"Your cue")+(d.obs?" - If it feels hard: "+d.obs:""),"BEGIN:VALARM","TRIGGER:PT0M","ACTION:DISPLAY","DESCRIPTION:IdentityShift","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="identityshift-reminder.ics";a.click()};
  const startPledge=()=>{const t=new Date();upd(s=>({...s,pledges:{...(s.pledges||{}),[d.id]:{s:+new Date(t.getFullYear(),t.getMonth(),t.getDate()),done:0}}}));burst(innerWidth/2,innerHeight/2,d.h,50,true);ping([NT[2],NT[4]])};
  const begin=(k,t)=>{upd(s=>({...s,seen:{...(s.seen||{}),[k]:1},intent:{...(s.intent||{}),[wk(0)]:t.trim()}}));burst(innerWidth/2,innerHeight/3,d.h,80,true);ping([NT[0],NT[3],NT[5]])};
  const share=()=>{
    const c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d"),w7=S.votes.filter(v=>Date.now()-v.t<7*864e5&&!v.seed),dd=new Set(w7.map(v=>dk(v.t))).size,g=x.createLinearGradient(0,0,1080,1350);
    g.addColorStop(0,"#0a0d14");g.addColorStop(1,"hsl("+d.h+",55%,20%)");x.fillStyle=g;x.fillRect(0,0,1080,1350);
    for(let i=0;i<110;i++){x.fillStyle="rgba(255,255,255,"+Math.random()*.6+")";x.beginPath();x.arc(Math.random()*1080,Math.random()*1350,Math.random()*2,0,6.283);x.fill()}
    S.votes.filter(v=>v.id===d.id).forEach((v,m)=>{const a=m*2.39996,r=20*Math.sqrt(m+1);x.fillStyle=v.kind==="full"?"hsl("+d.h+",90%,66%)":TINY;x.beginPath();x.arc(540+Math.cos(a)*r,930+Math.sin(a)*r,v.kind==="full"?7:4.5,0,6.283);x.fill()});
    x.textAlign="center";x.fillStyle="#9aa3bb";x.font="italic 70px Georgia,serif";x.fillText("I am",540,250);
    let fs=140;do{x.font=fs+"px Georgia,serif";fs-=6}while(x.measureText(d.name+".").width>940&&fs>40);x.fillStyle="#eceff7";x.fillText(d.name+".",540,400);
    x.font="46px sans-serif";x.fillStyle="#cfd5e6";x.fillText(w7.length+" check-ins in "+dd+" days this week",540,520);x.fillText("Streak: "+flow(S.votes)+" days",540,590);
    x.font="34px sans-serif";x.fillStyle="#7e88a3";x.fillText("IdentityShift",540,1290);
    c.toBlob(async b=>{const f=new File([b],"identityshift-week.png",{type:"image/png"});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:"I am "+d.name+"."});return}}catch(e){}const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=f.name;a.click()})};

  if(!ready)return <main/>;
  let body;
  if(adding||!d)body=<Adder canCancel={S.ids.length>0} add={add} cancel={()=>setAdding(false)}/>;
  else if(view==="today"){
    const st=S.votes.filter(v=>v.id===d.id),n=st.length,stg=stage(st),days=new Set(st.map(v=>dk(v.t))).size,xl0=xl(S.xp),lo=(xl0-1)**2*40,hi=xl0**2*40,fl=flow(S.votes),gl=glow(S.votes),rest=restLeft(S.votes),intent=(S.intent||{})[wk(0)];
    const today=has(st,0),y=has(st,1),y2=has(st,2),lk=new Date().getDay()===1?"w"+wk(0):new Date().getDate()===1?"m"+dk(Date.now()):null,rl=real(S.votes),last7=rl.filter(v=>Date.now()-v.t<7*864e5),todayN=rl.filter(v=>dk(v.t)===ago(0)).length;
    const pl=(S.pledges||{})[d.id],plDays=pl?new Set(st.filter(v=>v.t>=pl.s).map(v=>dk(v.t))).size:0,plLeft=pl?Math.max(0,Math.ceil((pl.s+9*864e5-Date.now())/864e5)):0,canAdd=rl.length>=10,left=stg[1]?stg[1]-n:0;
    const chapter=lk&&!(S.seen||{})[lk]&&rl.length>0?<Fresh n={last7.length} days={new Set(last7.map(v=>dk(v.t))).size} onBegin={t=>begin(lk,t)}/>:null;
    const comeback=n>1&&!today&&!y&&!y2?<div className="toast"><p>Welcome back! Your webs are still here.</p><div className="mute" style={{marginBottom:10}}>Do one small task to start again. What stopped you? (optional)</div><div className="chips">{["Tired","Busy","Forgot","Not in mood","Travel"].map(w=><button key={w} className="chip" aria-pressed={((S.why||{})[dk(Date.now())])===w} onClick={()=>upd(s=>({...s,why:{...(s.why||{}),[dk(Date.now())]:w}}))}>{w}</button>)}</div></div>:null;
    body=<>
      <header className="hud"><div className="ring" style={{"--p":(S.xp-lo)/(hi-lo)*100+"%"}}><span>{xl0}</span></div><div className="xp"><b>Level {xl0}</b><div className="mute" style={{fontSize:12}}>{S.xp} / {hi} points</div></div><span className="flowb">{fl?`🔥 ${fl}`:"🌱 0"}</span><button className="chip" aria-label="Toggle sound" onClick={()=>upd(s=>({...s,mute:!s.mute}))}>{S.mute?"🔇":"🔊"}</button></header>
      <div className="grid">
        <section className="stage">
          <div className="chips">{S.ids.map(i=><button key={i.id} className="chip" style={{"--h":i.h}} aria-pressed={i.id===d.id} onClick={()=>{setSel(i.id);setToast(null)}}>{i.name}</button>)}{canAdd&&<button className="chip" onClick={()=>setAdding(true)}>+ Add another</button>}</div>
          {use3d?<Web3D S={S} shot={shot} onFail={()=>setFail(true)}/>:<StarMap S={S} fresh={fresh}/>}
          <p className="mute glowline">Web glow {Math.round(gl*100)}%{gl<.5?" · do one task to make it shine again":""}</p>
          {S.ids.length===1&&!canAdd&&<p className="mute glowline">Focus on one goal first. You can add another after 10 check-ins.</p>}
        </section>
        <section className="panel">
          {chapter}
          <h1 className="id-line">I am <i>{d.name}.</i></h1>
          <div className="tiles"><div className="tile"><b>{n}</b><span>check-ins</span></div><div className="tile"><b>{fl}</b><span>day streak</span></div><div className="tile"><b>{stg[0]}</b><span>your stage</span></div></div>
          {stg[1]?<><div className="bar"><b style={{width:Math.min(100,n/stg[1]*100)+"%"}}/></div><p className="mute" style={{margin:"2px 0 0"}}><span className={left<=2?"acc":""}>{left<=2?"Almost there: "+left+" more":left+" more check-ins to the next stage"}</span></p></>:stg[2]===2?<div className="note">You are {d.name} now. Your habit is strong, so rewards are calm. Just keep going.</div>:<p className="mute">Strong habit after 14 active days. You have {days}.</p>}
          <p className="mute" style={{margin:"8px 0 0"}}>Rest days left this week: <b className="acc">{rest}</b> of 2. If you miss a day, one rest day is used and your streak stays safe.</p>
          {intent&&<p className="mute" style={{margin:"4px 0 0"}}>Goal for this week: {intent}</p>}
          <div className="days" aria-label="Last 14 days">{Array.from({length:14},(_,i)=>{const k=13-i,t=st.filter(v=>dk(v.t)===ago(k));return <span key={i} style={t.length?{background:t.some(v=>v.kind==="full")?`hsl(${d.h} 90% 60%)`:TINY}:{}}/>})}</div>
          {pl&&!pl.done&&plLeft>0&&<div className="quest"><span>7-day promise</span><b>{plDays}/7 days done, {plLeft} days left</b></div>}
          {pl&&pl.done&&<div className="quest done"><span>Promise kept: 7 days as {d.name}</span><b>+100 XP</b></div>}
          {pl&&!pl.done&&plLeft===0&&<div className="note">Your promise ended at {plDays}/7. It is okay. You can start a new one anytime.</div>}
          {comeback}
          {rl.length===0&&<div className="note">Press a button below to do your first task. The small task is enough.</div>}
          {toast&&toast.id===d.id&&<div className="toast float"><p>{toast.text}</p><div className="mute" style={{marginBottom:10}}>{toast.r?"":"+"+toast.gain+" points"}{toast.up?" · Level up!":""}{toast.nb.length?" · Reward: "+toast.nb.join(", "):""}</div>{!toast.r&&<Note key={fresh} onSave={saveNote}/>}<div className="acts" style={{marginTop:0,marginBottom:10}}><button className="chip" onClick={undo}>↩ Undo</button><button className="chip" onClick={()=>setToast(null)}>Close</button></div><div className="mute" style={{margin:"0 0 6px"}}>How was it? (optional)</div><div className="feel">{[["😓","Hard",1],["🙂","Okay",2],["🔥","Great",3]].map(([e,l,i])=><button key={i} onClick={()=>feel(i)}><span>{e}</span><small>{l}</small></button>)}</div></div>}
          {todayN>=3&&<div className="note">That is enough for today. Great work! Come back tomorrow.</div>}
          {d.cue&&<p className="mute" style={{marginTop:12}}>⏰ Time to do it: {d.cue}</p>}
          {d.obs&&<p className="mute" style={{margin:"4px 0 0"}}>↪ If it feels hard: {d.obs}</p>}
          <div className="vote"><button className="btn full" onClick={e=>cast("full",e)}>⚡ I did the full task<small>{d.full}</small></button><button className="btn" onClick={e=>cast("tiny",e)}>✦ I did the small task<small>{d.tiny}</small></button></div>
          <details className="more"><summary>More</summary><div className="acts">
            <button className="chip" onClick={undo} disabled={!S.votes.length}>↩ Undo last check-in</button>
            {(!pl||pl.done||plLeft===0)&&<button className="chip" onClick={startPledge}>Make a 7-day promise</button>}
            <button className="chip" onClick={editPlan}>Change my plan</button><button className="chip" onClick={remind}>Daily reminder (calendar)</button><button className="chip" onClick={share}>Share this week card</button>
            <button className="chip" onClick={clearId}>Clear check-ins</button><button className="chip" onClick={()=>upd(s=>({...s,lite:!s.lite}))}>{S.lite?"Turn 3D on":"Turn 3D off"}</button><button className="chip" onClick={delId}>Delete this goal</button></div></details>
        </section>
      </div></>}
  else if(view==="map")body=<>
    <h2>Your Web</h2><p className="mute">Every check-in makes one web thread. Jaal never removes them.</p>
    {use3d?<Web3D S={S} shot={shot} big onFail={()=>setFail(true)}/>:<StarMap S={S} big fresh={fresh}/>}<Legend/>
    <div className="badges">{[["⭐","First step"],["🌊","7-day streak"],["🏔️","30 check-ins"],["🤝","Promise kept"]].map(([i,l])=><div key={l} className={"badge"+(S.b[l]?" on":"")}><span>{i}</span>{l}</div>)}</div>
    {S.ids.map(i=>{const st=S.votes.filter(v=>v.id===i.id);return <div className="row" key={i.id}><div><b>I am {i.name}</b><div className="mute">{stage(st)[0]}</div></div><div className="mute">{st.length} check-ins</div></div>})}</>;
  else if(view==="insights")body=<Insights S={S} onReset={resetAll}/>;
  else{
    const wk7=real(S.votes).filter(v=>Date.now()-v.t<7*864e5),dd=new Set(wk7.map(v=>dk(v.t))).size;
    body=<>
      <h2>History</h2><p className="mute">Everything you did, in one place.</p>
      <div className="mirror"><span className="mute">This week</span><p>{wk7.length?`${wk7.length} check-ins in ${dd} ${dd===1?"day":"days"}. You become what you do again and again.`:"No check-ins this week yet. Start with one small task."}</p></div>
      {S.votes.length===0&&<p className="mute">Nothing yet.</p>}
      {[...S.votes].reverse().map((v,i)=>{const x=S.ids.find(z=>z.id===v.id);return x&&<div className="row" key={i}><div><b>{x.name}</b><div className="mute">{v.seed?"First step":v.kind==="full"?x.full:x.tiny}</div>{v.note&&<div style={{fontSize:14,marginTop:2}}>“{v.note}”</div>}</div><div className="mute" style={{textAlign:"right"}}>{new Date(v.t).toLocaleDateString(undefined,{month:"short",day:"numeric"})} {["","😐","🙂","🔥"][v.feel||0]}</div></div>})}
      <h2 style={{fontSize:28,marginTop:28}}>Settings</h2>
      <Settings S={S} user={user} upd={upd}/>
      <button className="btn ghost" style={{marginTop:12}} onClick={resetAll}>Delete everything</button></>}
  return <>
    <canvas id="fx" ref={fx}/>
    <main className={view==="today"&&!adding&&d?"wide":""}>{body}</main>
    {!adding&&<nav>{[["today","✦","Today"],["insights","▤","Progress"],["map","◎","Web"],["journal","❝","History"]].map(([k,i,l])=><button key={k} aria-current={view===k?"page":undefined} onClick={()=>setView(k)}><span>{i}</span>{l}</button>)}</nav>}
  </>}
