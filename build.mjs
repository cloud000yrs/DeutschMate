import {readFileSync,writeFileSync} from 'node:fs'
const source=readFileSync('DeutschMate.html','utf8')
const page=source.replace("const ai=location.origin==='http://127.0.0.1:8765'","const ai=false")
.replace(/function login\(\).*?\nfunction enter\(\)/s,`function login(){show('每天一点德语','<p>选几个新词，读一篇德语故事。每学一天，给本月的星星罐添一颗星。</p><a style="display:inline-block;background:#087b60;color:white;padding:13px 19px;border-radius:15px;text-decoration:none;font-weight:bold" href="https://deutschmate-cloud000yrs.woodypersimmon11.chatgpt.site/">登录云端版 · AI 生成与跨设备同步</a> '+B('免登录体验','enter()')+'<p><small>免登录体验使用预设词库，记录仅保存在当前浏览器。云端版支持用户名和密码登录，原 ChatGPT 用户可以绑定用户名，旧版记录不会自动合并。</small></p>')}
function enter()`)
.replace("let u=document.querySelector('#user').value.trim()","let u='DeutschMateDemo'")
.replace(/async function today\(\).*?function list\(\)/s,'function today(){list()} function list()')
.replace('<title>DeutschMate</title>','<title>DeutschMate · 每日德语阅读</title>')
if(page.includes("fetch('/lesson'")||!page.includes('免登录体验'))throw Error('Check demo build')
writeFileSync('docs/index.html',page)
