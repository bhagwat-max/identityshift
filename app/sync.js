import {createClient} from "@supabase/supabase-js";
const u=process.env.NEXT_PUBLIC_SUPABASE_URL,k=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const sb=u&&k?createClient(u,k):null;
export async function pull(id){const {data,error}=await sb.from("profiles").select("data").eq("user_id",id).maybeSingle();if(error)throw error;return data?data.data:null}
export async function push(id,d){const {error}=await sb.from("profiles").upsert({user_id:id,data:d,updated_at:new Date().toISOString()});if(error)throw error}
