import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {execFile} from 'node:child_process'
import {createHash} from 'node:crypto'
const host='127.0.0.1:8765',origin='http://'+host
const safe=x=>typeof x==='string'&&x.trim()&&x.length<500&&!/[<>&]/.test(x)
const base=x=>x.trim().split(/\s+/).pop().toLowerCase()
export function check(a,p){
 if(!safe(a.title)||!Array.isArray(a.words)||a.words.length!==p.count||!Array.isArray(a.paragraphs)||!a.paragraphs.length)throw Error('格式不完整')
 const tokens=[],seen=new Set(p.known.map(base))
 for(const para of a.paragraphs){
 if(!safe(para.zh)||!Array.isArray(para.tokens)||!para.tokens.length)throw Error('缺少翻译')
 for(const t of para.tokens){
 if(!Array.isArray(t)||t.length!==3||!safe(t[0])||!/^[\p{L}\p{M}\d]+(?:[-’'][\p{L}\p{M}\d]+)*$/u.test(t[0])||!safe(t[1])||!/[\u3400-\u9fff]/.test(t[1])||typeof t[2]!=='string'||!/^[.,!?:;]*$/.test(t[2]))throw Error('分词有误')
 tokens.push(t[0].toLowerCase())
 }}
 if(tokens.length<140||tokens.length>160)throw Error('文章词数为'+tokens.length+'，须在140到160之间')
 for(const w of a.words){
 if(!Array.isArray(w)||w.length!==3||!w.every(safe)||!/[\u3400-\u9fff]/.test(w[2])||! /^(?:(?:der|die|das) )?\p{L}+$/u.test(w[0]))throw Error('词条不完整')
 const b=base(w[0]);if(seen.has(b)||!tokens.includes(b))throw Error('单词重复或未出现在原文：'+b);seen.add(b)
 }
 a.hash=createHash('sha256').update(tokens.join(' ')).digest('hex')
 if(p.hashes.includes(a.hash))throw Error('文章重复')
 return a
}
const chinese=x=>safe(x)&&/\p{Script=Han}/u.test(x)
function normalize(a){
 if(!a||typeof a!=='object'||!Array.isArray(a.words))throw Error('缺少新词列表')
 const words=a.words.map(w=>{
  const [word,ipa,zh]=Array.isArray(w)?w:[w?.word,w?.ipa,w?.zh]
  return [typeof word==='string'?word.trim().replace(/\s+/g,' '):word,typeof ipa==='string'?ipa.trim().replace(/^[\[/]|[\]/]$/g,''):ipa,zh]
 })
 const units=a.sentences??a.paragraphs
 if(!Array.isArray(units)||!units.length)throw Error('缺少正文')
 const lines=units.map((line,i)=>{
  if(!chinese(line?.zh)||!Array.isArray(line.tokens)||!line.tokens.length)throw Error('第'+(i+1)+'句缺少中文翻译或分词')
  const tokens=[]
  for(const item of line.tokens){
   let [de,zh,punct]=Array.isArray(item)?item:[item?.word,item?.zh,item?.punct]
   if(typeof de!=='string')throw Error('第'+(i+1)+'句有空白词条')
   de=de.trim()
   if(/^[.,!?:;]+$/.test(de)&&tokens.length){tokens.at(-1)[2]=de;continue}
   const tail=de.match(/[.,!?:;]+$/)?.[0]||''
   de=de.slice(0,de.length-tail.length)
   punct=String(punct??'').trim()||tail
   if(!chinese(zh))zh=words.find(w=>safe(w[0])&&base(w[0])===de.toLowerCase())?.[2]
   if(!chinese(zh))throw Error('第'+(i+1)+'句第'+(tokens.length+1)+'个词缺少中文释义')
   if(!/^[\p{L}\p{M}\d]+(?:[-’'][\p{L}\p{M}\d]+)*$/u.test(de)||! /^[.,!?:;]*$/.test(punct))throw Error('第'+(i+1)+'句第'+(tokens.length+1)+'个词的分词或标点有误')
   tokens.push([de,zh,punct])
  }
  return {tokens,zh:line.zh}
 })
 return {title:a.title,words,lines}
}
function assemble(d,p){
 const {title,words,lines}=d
 if(words.length!==p.count)throw Error('需要'+p.count+'个新词，实际收到'+words.length+'个')
 const seen=new Set(p.known.map(base))
 for(const w of words){
  if(!w.every(safe)||!chinese(w[2])||! /^(?:(?:der|die|das) )?\p{L}+$/u.test(w[0]))throw Error('新词的拼写、音标或中文释义不完整')
  const b=base(w[0]);if(seen.has(b))throw Error('重复新词：'+b);seen.add(b)
 }
 const used=new Set(),choices=[]
 let n=0
 for(const [i,line] of lines.entries()){
  n+=line.tokens.length
  for(const t of line.tokens)used.add(t[0].toLowerCase())
  if(n>=140&&n<=160&&words.every(w=>used.has(base(w[0])))&&/[.!?]$/.test(line.tokens.at(-1)[2]))choices.push({end:i+1,dist:Math.abs(n-150)})
 }
 const missing=words.filter(w=>!used.has(base(w[0]))).map(w=>w[0])
 if(n<140||(missing.length&&n<155)){
  const e=Error('正文共'+n+'词'+(missing.length?'，缺少原形：'+missing.join('、'):'，不足140词'))
  e.append={title,previous:lines.map(l=>l.tokens.map(t=>t[0]+t[2]).join(' ')),missing,need:Math.max(160-n,8)}
  throw e
 }
 if(!choices.length)throw Error(missing.length?'正文未覆盖：'+missing.join('、'):'共'+n+'词，无法在140–160词处完整断句并覆盖新词')
 const selected=lines.slice(0,choices.sort((a,b)=>a.dist-b.dist)[0].end)
 const paragraphs=[]
 for(let i=0;i<3;i++){
  const part=selected.slice(Math.floor(i*selected.length/3),Math.floor((i+1)*selected.length/3))
  if(part.length)paragraphs.push({tokens:part.flatMap(l=>l.tokens),zh:part.map(l=>l.zh).join('')})
 }
 return check({title,words,paragraphs},p)
}

export async function generate(p,call=fetch){
 let draft,append,feedback=''
 const errors=[]
 for(let i=0;i<2;i++){
 const format='每个 sentences 元素是一个完整短句，含逐词中文和整句翻译。只输出 JSON。示例 {"title":"Im Park","words":[["der Park","paʁk","公园"]],"sentences":[{"tokens":[["Im","在…里"],["Park.","公园"]],"zh":"在公园里。"}]}。标点放在前一个德语词的末尾。每个词单独标注，包括冠词。避免引号、缩写。'
 const prompt=append?'接着 previous 的故事只补写约 '+append.need+' 词，分成每句6至10词的完整德语短句。第一句优先补上 missing 中缺少的原形，每句都可作为结尾。不要重复原文，只返回 sentences。'+format:
 '为中文母语的德语学习者写一篇生活故事。按 level、已完成次数 completed、易错词及错次 weak 调整难度。挑选恰好 '+p.count+' 个实用新词，避开 known 及其变形。新词只用单词，名词带定冠词，附IPA和中文。根据日期更换场景，避开 titles。前八句自然覆盖全部新词原形（名词不计冠词），可复现易错词。写约20个短句，每句8到10词，在第14句前讲完主线，余下为可独立省略的感想或细节，任一句末尾都能自然结束。不要题目。'+format+feedback
 const r=await call('https://api.deepseek.com/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+process.env.DEEPSEEK_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'deepseek-flash',thinking:{type:'disabled'},response_format:{type:'json_object'},max_tokens:6500,messages:[{role:'system',content:prompt},{role:'user',content:JSON.stringify(append?{level:p.level,...append}:{...p,hashes:undefined})}]}),signal:AbortSignal.timeout(110000)})
 if(!r.ok)throw Error(({401:'密钥无效，请重启并重新输入',402:'DeepSeek 账户余额不足',429:'请求过于频繁，请稍后重试'})[r.status]||'DeepSeek 请求失败 '+r.status)
 try{
  const choice=(await r.json()).choices?.[0]
  if(choice?.finish_reason==='length')throw Error('模型输出被截断')
  if(!choice?.message?.content?.trim())throw Error('模型未返回正文')
  const a=JSON.parse(choice.message.content.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''))
  if(append)draft.lines.push(...normalize({...a,words:draft.words}).lines)
  else draft=normalize(a)
  return assemble(draft,p)
 }catch(e){
  const reason=e instanceof SyntaxError?'模型返回的 JSON 不完整':e.message
  errors.push(reason)
  append=e.append
  feedback='上次未通过检查：'+reason+'。请修正。'
 }
 }
 throw Error('生成未完成：'+errors.join('；第二次：'))
}
if(process.env.DEUTSCHMATE_START==='1'){
 const html=()=>readFileSync(new URL('DeutschMate.html',import.meta.url))
 let busy=false
 createServer(async(req,res)=>{
 if(req.headers.host!==host)return res.writeHead(403).end()
 res.setHeader('Cache-Control','no-store')
 if(req.method==='GET'&&req.url==='/')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(html())
 if(req.url!=='/lesson'||req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return res.writeHead(403).end()
 if(busy)return res.writeHead(429).end('{"error":"正在生成，请稍等"}')
 busy=true
 try{let body='';req.setEncoding('utf8');for await(const chunk of req){body+=chunk;if(body.length>200000)throw Error('学习记录过长')}
 const p=JSON.parse(body)
 if(![3,6].includes(p.count)||!['A2','B1'].includes(p.level))throw Error('学习设置有误')
 res.end(JSON.stringify(await generate(p)))
 }catch(e){res.writeHead(502).end(JSON.stringify({error:e.name==='TimeoutError'?'请求超时，请重试':e.message}))}finally{busy=false}
 }).listen(8765,'127.0.0.1',()=>{console.log('请保持窗口开启。浏览器地址 '+origin+' ，按 Control+C 停止。');execFile('/usr/bin/open',[origin])})
}
