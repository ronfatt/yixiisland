import {inject,track} from '@vercel/analytics';
import {FEATURES,DURATION_BUCKETS,createFeatureTracker} from './engagement-tracker.js';
export function safeAnalyticsEvent(event){try{const url=new URL(event.url);url.search='';url.hash='';return {...event,url:url.toString()};}catch{return null;}}
if(import.meta.env?.PROD)inject({beforeSend:safeAnalyticsEvent});
const allowed=new Set(['game_started','member_login']);
export function trackGameEvent(name){if(import.meta.env?.PROD&&allowed.has(name))try{track(name,{game:'yixiisland'});}catch{}}
export function featureEventPayload(name,properties={}){const match=name.match(/^feature_([a-z]+)_(started|completed|finished)$/);if(!match||!FEATURES.includes(match[1]))return null;const data={game:'yixiisland'};if(match[2]==='finished'){if(!DURATION_BUCKETS.includes(properties.duration_bucket)||!['completed','unfinished'].includes(properties.outcome))return null;data.duration_bucket=properties.duration_bucket;data.outcome=properties.outcome;}return {name,data};}
function emit(name,properties){const payload=featureEventPayload(name,properties);if(payload&&import.meta.env?.PROD)try{track(payload.name,payload.data);}catch{}}
export function finishGroveJourney(feature){
 if(!['practice','season'].includes(feature))return;
 if(featureUsage.state()?.feature===feature)featureUsage.complete(feature);
 else emit('feature_'+feature+'_completed',{});
}
export const featureUsage=createFeatureTracker({emit,visible:()=>typeof document!=='undefined'&&document.visibilityState==='visible'});
if(typeof document!=='undefined'){document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')featureUsage.pause();else featureUsage.resume();});window.addEventListener('pagehide',()=>featureUsage.close());}
