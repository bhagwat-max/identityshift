"use client";
import {useState,useEffect,useRef} from "react";
import {sb} from "./sync";
import {EMPTY} from "./lib";
const b64=s=>{const r=(s+"=".repeat((4-s.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/"),raw=atob(r);return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)))};
export default function Settings({S,user,upd}){
  const [email,setEmail]=useState(""),[m,setM]=useState(""),[t,setT]=useState("07:30"),[rm,setRm]=useState(""),[can,setCan]=useState(false),dp=useRef(null);
  const pub=process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  useEffect(()=>{const h=e=>{e.preventDefault();dp.current=e;setCan(true)};addEventListener("beforeinstallprompt",h);return()=>removeEventListener("beforeinstallprompt",h)},[]);
  const enable=async()=>{try{
    if(!("Notification" in window)||!("serviceWorker" in navigator)){setRm("This browser does not support push. On iPhone, add the app to your Home Screen first.");return}
    if(await Notification.requestPermission()!=="granted"){setRm("Notifications are blocked in your browser settings.");return}
    const reg=await navigator.serviceWorker.ready,sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(pub)});
    const {error}=await sb.from("push_subs").upsert({endpoint:sub.endpoint,user_id:user.id,sub:sub.toJSON(),time:t,tz_offset:new Date().getTimezoneOffset(),last_sent:null});
    setRm(error?"Could not save: "+error.message:"Done. You will get a reminder around "+t+" on days you have not done your task.")
  }catch(e){setRm("Could not enable: "+e.message)}};
  const off=async()=>{try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub){await sb.from("push_subs").delete().eq("endpoint",sub.endpoint);await sub.unsubscribe()}setRm("Reminders turned off.")}catch(e){setRm(e.message)}};
  const exp=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:"application/json"}));a.download="identityshift-backup.json";a.click()};
  const imp=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!j||!Array.isArray(j.ids)||!Array.isArray(j.votes))throw 0;if(confirm("Replace your current progress with this backup?"))upd(()=>({...EMPTY,...j}))}catch(x){alert("That file is not a valid backup.")}};r.readAsText(f)};
  return <>
    {sb?<div className="setcard"><h3>Save on all your phones (free)</h3>{user?<><p className="mute">Logged in as {user.email}. Your progress is saved online automatically.</p><button className="chip" onClick={()=>sb.auth.signOut()}>Log out</button></>:<><p className="mute">Get a login link on your email. No password needed.</p><input type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/><button className="btn full" onClick={async()=>{const {error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin}});setM(error?error.message:"Check your email for the login link.")}}>Send login link</button><p className="mute">{m}</p></>}</div>
    :<div className="setcard"><h3>Save on all your phones</h3><p className="mute">Not turned on yet. Your progress is saved only in this phone browser. Use Backup below to stay safe.</p></div>}
    {sb&&pub&&<div className="setcard"><h3>Daily reminder message</h3>{user?<><p className="mute">We send it only on days you have not done your task. On iPhone, first add the app to your Home Screen.</p><input type="time" value={t} onChange={e=>setT(e.target.value)}/><div className="acts"><button className="chip" onClick={enable}>Turn on</button><button className="chip" onClick={off}>Turn off</button></div><p className="mute">{rm}</p></>:<p className="mute">Log in above to turn on reminders.</p>}</div>}
    <div className="setcard"><h3>Add to your phone</h3>{can?<button className="btn full" onClick={()=>dp.current&&dp.current.prompt()}>Install IdentityShift</button>:<p className="mute">Android: tap the browser menu (three dots), then Install app. iPhone: tap Share, then Add to Home Screen.</p>}</div>
    <div className="setcard"><h3>Backup</h3><div className="acts"><button className="chip" onClick={exp}>Save backup file</button><label className="chip">Load backup file<input type="file" accept="application/json" hidden onChange={imp}/></label></div></div>
  </>}
