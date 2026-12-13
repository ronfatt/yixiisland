import {chromium} from 'playwright';import assert from 'node:assert/strict';
const id='11111111-1111-4111-8111-111111111111',user={id,email:'traveler@example.invalid',aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{}};const token=Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:id,exp:Math.floor(Date.now()/1000)+3600,role:'authenticated',aud:'authenticated'})).toString('base64url')+'.fixture';
const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(30000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/api/public-config',r=>r.fulfill({json:{configured:true,url:'https://fixture.supabase.co',publishableKey:'sb_publishable_fixture'}}));await p.route('https://fixture.supabase.co/**',async r=>{const u=r.request().url();let data={};if(u.includes('/token'))data={access_token:token,refresh_token:'fixture',token_type:'bearer',expires_in:3600,user};else if(u.endsWith('/user'))data=user;else if(u.includes('yixi_load_member_data'))data={revision:1,member:{display_name:'测试旅人',birth_date:'2001-02-03',birth_time:4,gender:'女',time_certainty:'certain',avatar:{preset:'sunny',name:'测试旅人'},tutorial_version:1},progress:{}};else if(u.includes('yixi_save_member_data'))data={revision:2};else if(u.includes('yixi_consultation_history'))data=[];await r.fulfill({json:data});});await p.route('**/api/interpret',r=>r.fulfill({json:{text:'这是测试解读。愿你从容看待今天。'}}));await p.goto('http://127.0.0.1:5187');await p.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).membership.configured);console.log('game loaded');await p.click('#draw');await p.fill('#member-email',user.email);await p.fill('#member-password','fictional-password');await p.click('#member-auth-form button[type=submit]');await p.waitForFunction(()=>JSON.parse(render_game_to_text()).game.active);console.log('logged in');const activity=()=>p.evaluate(()=>JSON.parse(render_game_to_text()).activity);const close=async()=>{await p.click('#close');assert.equal(await activity(),null)};

await p.setViewportSize({width:390,height:844});
async function visit(){await p.click('#quick-journal');await p.getByRole('button',{name:'南岸缘林 · 今日修行'}).click();}
const wishes=[{wish:'旧愿依旧',branch:1}];
await p.route('**/rpc/yixi_tend_tree',r=>r.fulfill({json:{people:2,growth:4,watered:true}}));
await p.route('**/rpc/yixi_silk',r=>{const body=r.request().postDataJSON();if(body.p_wish)wishes.unshift({wish:body.p_wish,branch:body.p_branch});return r.fulfill({json:wishes});});
await visit();await p.getByRole('button',{name:'姻缘树',exact:true}).click();
await p.getByPlaceholder('写在红彩带上的心愿').fill('相伴看花开');
await p.getByRole('button',{name:'选树枝挂红绸'}).click();
assert.equal(await p.locator('#modal').isVisible(),false);
const branch=p.getByRole('button',{name:'系上红绸 2',exact:true});
await branch.waitFor();await p.waitForTimeout(500);
const end=await branch.boundingBox();
await branch.click();
for(let i=0;i<20&&wishes.length===1;i++)await p.evaluate(()=>advanceTime(650));
await p.waitForFunction(()=>!document.body.classList.contains('tying-silk'));
assert.equal(wishes[0].branch,1);
await p.evaluate(()=>advanceTime(1500));await p.waitForTimeout(500);
await p.mouse.click(end.x+end.width/2+3,end.y+end.height/2+25);
const other=p.getByRole('button',{name:'查看重叠的红绸'});
if(await p.getByText('旧愿依旧',{exact:true}).isVisible())await other.click();
await p.getByText('相伴看花开',{exact:true}).waitFor();
console.log('PASS mobile branch selection, map walk and tie, and reading a saved ribbon');
await close();
await visit();await p.getByRole('button',{name:/出发 ·/}).click();for(let i=0;i<5;i++)await p.evaluate(()=>advanceTime(10000));
await visit();await p.getByText('今日修行印 1 / 3').waitFor();await p.getByRole('button',{name:'奇遇',exact:true}).click();await p.getByRole('button',{name:/^到.*寻/}).click();for(let i=0;i<5;i++)await p.evaluate(()=>advanceTime(10000));
await visit();await p.getByRole('button',{name:'奇遇',exact:true}).click();await p.getByText('节气印已收入手帐').waitFor();await p.getByRole('button',{name:'灵宠',exact:true}).click();await p.locator('#content select').selectOption('3');await p.getByRole('button',{name:'结伴游岛'}).click();assert.equal(await p.locator('#mobile-dock button:visible').count(),3);await visit();await p.getByRole('button',{name:'灵宠',exact:true}).click();assert.equal(await p.locator('#content select').inputValue(),'3');assert.deepEqual(errors,[]);console.log('PASS practice, seasonal collection, pet adoption and mobile navigation');}finally{await b.close()}
