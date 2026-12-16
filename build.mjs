import {readFileSync,writeFileSync} from 'node:fs'
const source=readFileSync('DeutschMate.html','utf8')
const page=source.replace("const ai=location.origin==='http://127.0.0.1:8765'","const ai=false")
.replace(/function login\(\).*?\nfunction enter\(\)/s,`function login(){show('每天一点德语','<p>选几个新词，读一篇德语故事。每学一天，给本月的星星罐添一颗星。</p>'+B('开始体验 →','enter()',true)+'<p><small>公开演示使用预设词库和短文。进度只保存在当前浏览器。</small></p>')}
function enter()`)
.replace("let u=document.querySelector('#user').value.trim()","let u='DeutschMateDemo'")
.replace(/async function today\(\).*?function list\(\)/s,'function today(){list()} function list()')
.replace('<title>DeutschMate</title>','<title>DeutschMate · 每日德语阅读</title>')
if(page.includes("fetch('/lesson'")||!page.includes('开始体验'))throw Error('Check demo build')
writeFileSync('docs/index.html',page)
