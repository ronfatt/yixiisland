const json=(res,status,body)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(body));};
export function createTrafficHandler({env=process.env,fetchImpl=fetch,now=()=>new Date()}={}){return async(req,res)=>{
 if(req.method!=='GET')return json(res,405,{error:'请求方式不支持。'});
 if(req.headers.origin){let origin;try{origin=new URL(req.headers.origin).host}catch{}if(origin!==req.headers.host)return json(res,403,{error:'请从管理后台查看。'});}
 const auth=req.headers.authorization;if(!/^Bearer [A-Za-z0-9._-]+$/.test(auth||''))return json(res,401,{error:'请先登录。'});
 const base=env.SUPABASE_URL,key=env.SUPABASE_PUBLISHABLE_KEY;if(!base||!key)return json(res,503,{error:'管理服务正在准备。'});
 const url=new URL(req.url,'https://admin.local'),gameId=url.searchParams.get('game'),days=Math.min(90,Math.max(1,Number(url.searchParams.get('days'))||30));
 try{const headers={apikey:key,Authorization:auth,'Content-Type':'application/json'};
 // Live Auth verification plus a database-owned admin grant. No editable metadata is trusted.
 const user=await fetchImpl(base+'/auth/v1/user',{headers,signal:AbortSignal.timeout(8000)});if(!user.ok)return json(res,401,{error:'登录已过期，请重新登录。'});
 const gate=await fetchImpl(base+'/rest/v1/rpc/game_admin_context',{method:'POST',headers,body:'{}',signal:AbortSignal.timeout(8000)});if(!gate.ok)return json(res,403,{error:'这个账号没有管理权限。'});const context=await gate.json(),game=context.games?.find(g=>g.id===gameId);if(!game?.analytics_project_id)return json(res,404,{error:'未找到这个游戏的访问统计。'});
 const token=env.VERCEL_ANALYTICS_TOKEN;if(!token)return json(res,200,{configured:false,status:'not_configured',message:'访问统计尚未连接。'});
 const end=now(),start=new Date(end);start.setUTCHours(0,0,0,0);start.setUTCDate(start.getUTCDate()-days+1);const params=new URLSearchParams({teamId:env.VERCEL_ANALYTICS_TEAM_ID||'team_HCPe7D0yM3HhGk6ZUvYjL7i2',projectId:game.analytics_project_id,since:start.toISOString(),until:end.toISOString()});const authorization={Authorization:'Bearer '+token};
 const get=async(path,extra={})=>{const query=new URLSearchParams(params);for(const [k,v]of Object.entries(extra))query.set(k,v);const response=await fetchImpl('https://api.vercel.com/v1/query/web-analytics/visits/'+path+'?'+query,{headers:authorization,signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error();return (await response.json()).data;};
 const [totals,daily,countries,devices]=await Promise.all([get('count'),get('aggregate',{by:'day',limit:'90'}),get('aggregate',{by:'country',limit:'6'}),get('aggregate',{by:'deviceType',limit:'5'})]);
 if(!Number.isFinite(totals?.pageviews)||!Number.isFinite(totals?.visitors))throw Error();
 return json(res,200,{configured:true,status:'ready',totals:{pageviews:totals.pageviews,visitors:totals.visitors},daily:(Array.isArray(daily)?daily:[]).map(r=>({date:String(r.timestamp||'').slice(0,10),pageviews:r.pageviews,visitors:r.visitors})),countries:(Array.isArray(countries)?countries:[]).map(r=>({label:r.country||'未知',visitors:r.visitors})),devices:(Array.isArray(devices)?devices:[]).map(r=>({label:r.deviceType||'未知',visitors:r.visitors})),since:start.toISOString(),until:end.toISOString(),timeZone:'UTC'});
 }catch{return json(res,502,{error:'访问统计暂时未能读取，请稍后重试。'});}
};}
export default createTrafficHandler();
