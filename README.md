# 知命小岛 · 易玺神社

会员云存档：Supabase 邮箱登录/注册，保存角色、出生资料、手帐、咨询记录与教学进度。游客可继续本机游玩，也可登录后主动导入游客存档。会员入口位于手机菜单及电脑顶部；配置与权限说明见 [supabase/README.md](supabase/README.md)。

代码仓库：https://github.com/ronfatt/yixiisland 。发布流程：完成修改和验证后，先提交并推送 GitHub，再部署对应版本至 Vercel。

2026-12-07：手机角色创建一屏操作、名字复用、生肖顺时针排列。八字使用独立节气四柱计算；紫微采用可点选十二宫盘，宫位干支与八字四柱分别显示。命盘、今日运程、天运塔及生肖解读由服务端 OpenAI 生成白话内容，失败时显示重试。

原创 Three.js 手机游戏风格命理小岛，使用 iztro、lunar-javascript 和服务端 OpenAI Responses API。

## 运行

```sh
npm install
npm run dev
npm run build
npm run test:api
```

部署运行时 Node 24；本地已在 Node 20.20 验证。Vite 开发地址 http://localhost:5173 。本地 API 由 vite.config.js 适配，同一服务处理 `/api/chat`。

## 当前内容

- 360° 镜头、滚轮/双指缩放、点击地面、键盘与手机方向按钮移动，全岛俯瞰。
- 面积约为初版4倍的彩色岛屿，景点、步道、可扩建空地集中定义在 world-config.js。
- 五款可玩旅人：初晴、竹青、桃夭、星澜、橙野。3D预览和游戏共用模型，支持发型、脸型、服装、配件、肤色和颜色混搭。
- 易玺神社：朱红柱、斗拱、木格窗、门钉双门、青绿翘角重檐、金字木匾；入口牌坊远离主殿，保留开阔前庭。
- 易玺大师：逐句建档，确认出生时辰是否准确；提问后5秒祈福，OpenAI结合服务端排盘解读，可连续追问六轮。失败可重试，并明确标识离线解读。
- 许愿池：抛币后查看当日固定运程；天运塔：触摸后获得留意事项和行动建议。
- 十二生肖庭：12座原创立像及独立2027年文化年运，按春节年界2027-02-06至2028-01-25，探访记录保存至手帐。
- 绿度母亭：位于主殿左后方，开放高亭与按用户四视图重建的低多边形3D绿度母，包含冠饰、背光、卷发、衣褶和莲座；跪拜后得到原创祝福文并保存至手帐。祈愿文字不是佛经原文。

## OpenAI 配置

在 Vercel 项目环境变量配置服务端密钥 `OPENAI_API_KEY`，勾选所需的 Preview / Production；可用 `OPENAI_MODEL` 覆盖默认 `gpt-5.4-mini`。不要将密钥设为 VITE_ 前缀，也不要提交密钥到源码。本地可复制 .env.example 为 .env.local 并自行填写；仓库已忽略私密环境文件。

密钥从不发送至浏览器。浏览器将出生资料和当轮对话发到本项目 `/api/chat`，服务端校验并计算盘卦，再调用 OpenAI。界面在首次提问前说明数据用途。请求使用 `store:false`；这不等于对 OpenAI 服务端所有安全日志或保留策略作额外保证。

对话不建立服务器数据库。档案、造型与手帐保存在当前浏览器 localStorage；AI追问历史仅在本轮内存保存，离开对话会终止待处理请求。出生资料仍属个人信息，应只输入自己有权使用的资料。

请求限制：单次用户文本1200字符、最多6次问答、响应最多1600 tokens、服务端40秒上游超时；同源检查、请求体上限、带签名的起卦会话。IP限流为单实例内存实现，不是全局配额；大规模公开流量需要额外平台限流/全局预算。

## 排盘与解读边界

shared/fortune-engine.js 提供版本化的可计算数据：

1. iztro 紫微十二宫主辅星、亮度与四化，以及流年、流月、流日资料。正确区分早子与晚子。
2. 梅花农历年支数、月、日、时起卦，64卦规范卦序、本卦、互卦、变卦、动爻和体用关系。同一轮追问保持初始卦，不反复换卦。
3. 若问题明确指定“2027年”等年份，另算该年流年资料，以年中日期作流年锚点，不把该日的流月流日当成全年结果。
4. OpenAI 只解释实际提供的盘卦事实，不自行编造星曜位置、古籍爻辞或预测准确率。界面可展开计算依据与假设。

出生时辰按出生地钟表时间输入，不校正真太阳时、经度和历史夏令时；时辰不确定会明确提示。默认闰月规则、流派差异、时区与引擎版本写入上下文。当前尚未内置逐卦逐爻校核的经文数据库。三体系融合是产品解释框架，计算一致性与文学表达的改善不等于事件预测经过科学验证，不保证算命准确。

资料：https://docs.iztro.com/quick-start 、https://developers.openai.com/api/reference/resources/responses/methods/create 、https://www.si.edu/spotlight/lunar-year-goat 、https://rubinmuseum.org/collection/c2003-11-1/ 。

## 部署

Vercel 团队 ronfatts-projects，项目 yixi-shrine-island，新加坡函数区域。构建为 Vite 静态内容加 api/chat.js Node 函数；vercel.json 配置构建与60秒函数时限。

- 预览访问：https://yixi-shrine-island-ronfatts-projects.vercel.app
- 首次源码部署自动生成的正式域名：https://yixi-shrine-island.vercel.app
- 本轮已实际验证的预览部署：dpl_65FgHrA3AKbzshs83r9CwoyfMNnm。

后续更新优先部署预览；Vercel API 的预览 target 为 staging，避免省略 target 后意外创建 production。API源码部署清单仅含运行所需源码、包文件与配置，不包含 output、测试截图或环境文件。

## 验证

- `npm run test:api`：10项真实计算/接口边界测试，包含64卦、有效日期、晚子时、会话签名、上游错误与2027流年。
- scripts/verify-master-chat.js：浏览器模拟供应商测试，验证建档、追问历史、依据展示、失败重试与手机界面。
- scripts/verify-live-master.js：通过真实浏览器操作Vercel预览，已验证两次真实OpenAI请求均200、同轮起卦不变、2027指定流年和手机画面。测试使用示例出生资料，不记录密钥。
- scripts/verify-avatars.js、verify-camera.js、verify-world.js、verify-zodiac.js、verify-shrine.js、verify-tara.js 为各模块浏览器验证脚本。旧 verify-game.js 的固定建档步骤需适配新加入的时辰确认步骤后再运行。

## 背景音乐与加载

用户提供的 Guixin_Acoustic_Demo_FB_52s.mp3 作为背景音乐。播放资源为 assets/guixin-bgm.mp3，保留51.9秒时长，128kbps立体声，约0.83MB（比2.08MB原文件小约60%）。点击右上♫后才创建原生音频播放器与请求资源；首屏、创建角色和进入游戏都不下载音乐。低音量循环、渐入/渐出、切后台暂停，回前台恢复；浏览器阻止恢复时可再点击继续。刷新默认关闭。播放独立于Three.js的每帧逻辑。

verify-music.js 检查无初始媒体请求、实际播放推进、播放期间移动、开关、页面可见性和手机操作；不宣称所有设备都绝无帧率变化。较大部署资产先upload_file，再通过SHA1与size引用，避免将音频内嵌代码或输出到部署文本清单。

大师与绿度母模型由 poly-models.js 构建为实体网格，支持360度查看。大师约7,134三角面，绿度母约20,408三角面，按材质合并静态网格减少绘制调用；大师祈福使用独立手臂骨架式分组。

手机界面以地图为主：右上菜单集中景点导航与个人功能；轻点地面行走，拖动环视、双指缩放；靠近景点显示互动。方向按钮已移除。

手机底部保留三项快捷入口：景点、今日运程、手帐。首次创建旅人进入游戏时显示两步点击/镜头教学，支持跳过及菜单重看；完成状态随当前浏览器存档保存，尚未接入会员账户同步。
