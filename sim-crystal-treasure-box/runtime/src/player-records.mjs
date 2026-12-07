import categories from './player-stat-categories.mjs';
export const statLabels={ancientCrystal:'Ancient Secondary Weapon Crystal',mythicSub:'Mythic Secondary Weapon',legendarySub:'Legendary Secondary Weapon',chaos:'Chaos Equipment',ancient:'Ancient Equipment',mythic:'Mythic Equipment',legendary:'Legendary Equipment',rare:'Unique Equipment',shards5:'Chaos Shard x5 Ticket',shards10:'Chaos Shard x10 Ticket'};
const KEY='crystalchest.player.v1'; // Historical key: delete old records only.
const fresh=()=>({version:1,muted:false,draws:0,normalDraws:0,feverDraws:0,singles:0,normalTen:0,feverTen:0,feverTriggers:0,luckyTriggers:0,gaugeTriggers:0,items:Object.fromEntries(Object.keys(statLabels).map(k=>[k,0])),runIds:[],activationIds:[]});
export function createPlayerRecords({onChange=()=>{}}={}){
 let state=fresh(),closed=false;
 // Remove only the old statistics record. Browser HTTP/material caches are untouched.
 try{globalThis.localStorage?.removeItem(KEY);}catch{}
 const snapshot=()=>({...state,items:{...state.items},runIds:[...state.runIds],activationIds:[...state.activationIds],persistence:'PAGE_MEMORY_ONLY',shardsTotal:state.items.shards5*5+state.items.shards10*10});
 function save(){onChange(snapshot());}
 function recordRun({pool,runId,results}){
  if(closed||!['NORMAL','FEVER'].includes(pool)||typeof runId!=='string'||!runId||state.runIds.includes(runId))return false;
  if(!Array.isArray(results)||![1,11].includes(results.length)||(pool==='FEVER'&&results.length!==11))return false;
  const keys=results.map(r=>r?.sourceRowKey||r?.officialSourceRowKey);
  // Exact source-row joins only. Reject the entire update if a key is unknown.
  if(keys.some(k=>!categories[k]||JSON.parse(k)[0]!==pool))return false;
  for(const k of keys)state.items[categories[k]]++;
  state.draws+=keys.length;state[pool==='NORMAL'?'normalDraws':'feverDraws']+=keys.length;
  state[pool==='FEVER'?'feverTen':keys.length===1?'singles':'normalTen']++;
  state.runIds.push(runId);state.runIds=state.runIds.slice(-512);save();return true;
 }
 function recordActivation({runId,lucky,accepted,before,after,diagnostic=false}){
  if(closed||diagnostic||!accepted||before?.phase!=='normal-progress'||after?.phase!=='fever-test-active'||!runId||state.activationIds.includes(runId))return false;
  state.feverTriggers++;state[lucky?'luckyTriggers':'gaugeTriggers']++;state.activationIds.push(runId);state.activationIds=state.activationIds.slice(-512);save();return true;
 }
 return{snapshot,recordRun,recordActivation,setMuted(value){if(closed)return;state.muted=!!value;save();},reset({dispose=false}={}){state=fresh();if(dispose)closed=true;save();}};
}
