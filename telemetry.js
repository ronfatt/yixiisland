import {inject,track} from '@vercel/analytics';
export function safeAnalyticsEvent(event){try{const url=new URL(event.url);url.search='';url.hash='';return {...event,url:url.toString()};}catch{return null;}}
if(import.meta.env?.PROD)inject({beforeSend:safeAnalyticsEvent});
const allowed=new Set(['game_started','member_login']);
export function trackGameEvent(name){if(import.meta.env?.PROD&&allowed.has(name))track(name,{game:'yixiisland'});}
