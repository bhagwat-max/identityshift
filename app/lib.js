export const KEY="identityshift.v4",HUES=[215,160,265,330,190,120],NT=[523,587,659,784,880,1047,1175],TINY="#f5b942";
export const STARTERS=[["a reader","Read one page","Read for 20 minutes","After I pour my coffee"],["a mover","Put on your shoes","Move for 30 minutes","When I get home"],["a writer","Write one sentence","Write for 20 minutes","Before I open social media"],["a calm person","Take three slow breaths","Sit quietly for 10 minutes","When I lock my phone tonight"]];
export const EMPTY={ids:[],votes:[],xp:0,b:{},why:{},pledges:{},seen:{},intent:{},mute:false,updatedAt:0};
export const dk=t=>{const d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()};
export const ago=n=>dk(Date.now()-n*864e5);
export const has=(votes,k)=>votes.some(v=>dk(v.t)===ago(k));
export const xl=x=>{let l=1;while(x>=l*l*40)l++;return l};
export const real=v=>v.filter(x=>!x.seed);
export function wk(k){const t=Date.now()-k*864e5,m=(new Date(t).getDay()+6)%7;return dk(t-m*864e5)}
export function restLeft(votes){const sd=t=>{const q=new Date(t);return +new Date(q.getFullYear(),q.getMonth(),q.getDate())},f=votes.length?Math.min(...votes.map(v=>v.t)):Date.now(),dw=(new Date().getDay()+6)%7,ds=Math.round((sd(Date.now())-sd(f))/864e5);let u=0;for(let k=1;k<=Math.min(dw,ds);k++){if(!has(votes,k))u++}return Math.max(0,2-u)}
export function flow(votes){if(!votes.length)return 0;const f=Math.min(...votes.map(v=>v.t)),u={};let c=0,k=has(votes,0)?0:1;for(;k<400&&Date.now()-k*864e5>=f-864e5;k++){if(has(votes,k))c++;else{const w=wk(k);if((u[w]||0)<2)u[w]=(u[w]||0)+1;else break}}return c}
export function glow(votes){if(!votes.length)return 1;const h=(Date.now()-votes[votes.length-1].t)/36e5;return Math.max(0,1-h/60)}
export function stage(st){const n=st.length,days=new Set(st.map(v=>dk(v.t))).size;if(n>=21)return days>=14?["Strong habit",null,2]:["Growing",null,1];return n>=7?["Growing",21,1]:["Starting",7,0]}
export const badgeList=S=>{const n=S.votes.length,f=flow(S.votes);return [["⭐","First step",n>=1],["🌊","7-day streak",f>=7],["🏔️","30 check-ins",n>=30]]};
export function msg(d,st,v,quiet){const n=st.length,prev=st[st.length-2],gap=prev?Math.round((v.t-prev.t)/864e5):0;
  if(quiet)return "Saved. You are "+d.name+".";
  if(n===2&&st[0].seed)return "Great! Your first task is done. Your web has started.";
  if(gap>=2)return "You came back. That is what matters.";
  if([3,7,14,21,50,100].includes(n))return n+" check-ins as "+d.name+". Well done!";
  const pool=["You are becoming who you want to be.","One more web thread. Old ones stay forever.","Small steps are real steps."];
  if(v.kind==="tiny")pool.push("A small task counts too!");
  if(st.slice(0,-1).some(x=>x.feel===3))pool.push("Last time you felt great. Keep going!");
  return pool[Math.floor(Math.random()*pool.length)]}
