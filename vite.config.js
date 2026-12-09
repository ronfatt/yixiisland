import {defineConfig,loadEnv} from 'vite';
import translate from './api/translate.js';
import chat from './api/chat.js';
import interpret from './api/interpret.js';
import publicConfig from './api/public-config.js';
export default defineConfig(({mode})=>{const local=loadEnv(mode,process.cwd(),'');for(const key of ['OPENAI_API_KEY','Openai','OPENAI_MODEL','SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_ANON_KEY'])if(local[key]&&!process.env[key])process.env[key]=local[key];const handlers={chat,interpret,translate,'public-config':publicConfig};return {plugins:[{name:'local-master-api',configureServer(server){for(const [endpoint,handler]of Object.entries(handlers))server.middlewares.use('/api/'+endpoint,async(req,res)=>{try{await handler(req,res)}catch{res.statusCode=500;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'本地服务暂时不可用。'}))}})}}]};});
