import {createClient} from "@supabase/supabase-js";
import webpush from "web-push";
const {SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,VAPID_PUBLIC,VAPID_PRIVATE}=process.env;
if(!SUPABASE_URL||!SUPABASE_SERVICE_ROLE_KEY||!VAPID_PUBLIC||!VAPID_PRIVATE){console.log("Missing secrets, nothing to do.");process.exit(0)}
const sb=createClient(SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY);
webpush.setVapidDetails("mailto:noreply@example.com",VAPID_PUBLIC,VAPID_PRIVATE);
const now=new Date(),utcMin=now.getUTCHours()*60+now.getUTCMinutes();
const {data:subs,error}=await sb.from("push_subs").select("*");
if(error){console.error(error);process.exit(1)}
for(const s of subs||[]){
  const local=((utcMin-s.tz_offset)%1440+1440)%1440,[h,m]=s.time.split(":").map(Number),diff=((local-(h*60+m))%1440+1440)%1440;
  if(diff>=30)continue;
  const day=t=>new Date(t-s.tz_offset*60000).toISOString().slice(0,10),today=day(now.getTime());
  if(s.last_sent===today)continue;
  const {data:p}=await sb.from("profiles").select("data").eq("user_id",s.user_id).maybeSingle();
  const voted=((p&&p.data&&p.data.votes)||[]).some(v=>!v.seed&&day(v.t)===today);
  if(voted){await sb.from("push_subs").update({last_sent:today}).eq("endpoint",s.endpoint);continue}
  try{await webpush.sendNotification(s.sub,JSON.stringify({title:"IdentityShift",body:"One tiny vote keeps your map glowing."}));await sb.from("push_subs").update({last_sent:today}).eq("endpoint",s.endpoint);console.log("sent")}
  catch(e){if(e.statusCode===404||e.statusCode===410)await sb.from("push_subs").delete().eq("endpoint",s.endpoint);else console.error(e.statusCode,e.body)}
}
