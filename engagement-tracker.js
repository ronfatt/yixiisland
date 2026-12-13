export const FEATURES=['master','pond','tower','zodiac','tara','fortune','chart','garden','journal','history','avatar','practice','tree','season','pet'];
export const DURATION_BUCKETS=['under_10s','10_30s','30_60s','1_3m','3_10m','over_10m'];
export function durationBucket(ms){const s=ms/1000;return s<10?'under_10s':s<30?'10_30s':s<60?'30_60s':s<180?'1_3m':s<600?'3_10m':'over_10m';}
export function createFeatureTracker({emit,now=()=>performance.now(),visible=()=>true}){
 let current=null;
 function settle(){if(!current)return;const t=now();if(current.mark!==null)current.elapsed+=Math.max(0,t-current.mark);current.mark=visible()?t:null;}
 function close(feature){if(!current||(feature&&current.feature!==feature))return false;settle();const previous=current;current=null;emit(`feature_${previous.feature}_finished`,{duration_bucket:durationBucket(previous.elapsed),outcome:previous.completed?'completed':'unfinished'});return true;}
 function open(feature){if(!FEATURES.includes(feature))return false;if(current?.feature===feature)return false;close();current={feature,elapsed:0,mark:visible()?now():null,completed:false};emit(`feature_${feature}_started`,{});return true;}
 function complete(feature){if(current?.feature!==feature||current.completed)return false;settle();current.completed=true;emit(`feature_${feature}_completed`,{});return true;}
 return {open,complete,close,pause(){settle();if(current)current.mark=null;},resume(){if(current&&visible())current.mark=now();},state(){return current?{feature:current.feature,completed:current.completed}:null;}};
}
