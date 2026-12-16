import {generate,check} from './DeutschMate.mjs'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const code=readFileSync(new URL('DeutschMate.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
const app={value:'demo'},db={},cx=vm.createContext({document:{querySelector:()=>app},location:{origin:'http://127.0.0.1:8765'},setInterval(){},window:{scrollTo(){}},localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v}})
const run=s=>vm.runInContext(s,cx)
run(code)
let calls=0
cx.fetch=async(url,options)=>{
 const p=JSON.parse(options.body),a=run('({title:"Am Markt",words:data[0][0],paragraphs:stories[0].map((tokens,i)=>({tokens,zh:zh[0][i]}))})')
 const model=async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(++calls===1?{}:a)}}]})})
 const result=await generate(p,model)
 assert.throws(()=>check(result,{...p,known:['der Markt']}))
 assert.throws(()=>check(result,{...p,hashes:[result.hash]}))
 return {ok:true,json:async()=>result}
}
run('enter();goal(0);daily(3)');await run('today()');assert.equal(calls,2);run('read()');assert.match(app.innerHTML,/全文翻译/);assert.equal(run('known().length'),0);run('finish();book()');assert.equal(run('known().length'),3)
run('enter();goal(0);daily(3)');await run('today()');assert.equal(calls,2);assert.ok(run('all.indexOf(words[0])')>=0);console.log('PASS: retry, duplicate checks, reading, notebook, cache')
const p={known:[],hashes:[],count:3,level:'A2'}
const sample=run('({title:"Am Markt",words:data[0][0],paragraphs:stories[0].map((tokens,i)=>({tokens,zh:zh[0][i]}))})')
const line={tokens:[['Das','这'],['ist','是'],['ein','一个'],['schöner','美好的'],['Tag.','日子']],zh:'这是美好的一天。'}
const mock=x=>async()=>({ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(x)}}]})})
const long={...sample,sentences:[...sample.paragraphs,...Array(10).fill(line)]}
assert.equal((await generate(p,mock(long))).paragraphs.flatMap(v=>v.tokens).length,148)
let turn=0
const completed=await generate(p,async(url,opts)=>{
 if(++turn===1)return mock({...sample,paragraphs:sample.paragraphs.slice(0,2)})()
 const payload=JSON.parse(JSON.parse(opts.body).messages[1].content)
 assert.equal(payload.previous.length,2)
 return mock({sentences:Array(16).fill(line)})()
})
assert.equal(turn,2)
const count=completed.paragraphs.flatMap(v=>v.tokens).length
assert.ok(count>=140&&count<=160)
assert.ok(completed.paragraphs.at(-1).zh.includes('美好'))
await assert.rejects(generate(p,mock({})),/缺少新词列表/)
await assert.rejects(generate(p,mock({...sample,words:[...sample.words.slice(0,2),['die Mauer','maʊɐ','墙']]})),/缺少原形/)
await assert.rejects(generate(p,mock({...sample,paragraphs:[{tokens:[['Heute','']],zh:'今天'}]})),/缺少中文释义/)
console.log('PASS: sentence selection, continuation, punctuation, gloss and vocabulary errors')
run('read();read();home()')
assert.equal(run('s.studyDays.length'),1)
assert.equal(run('studyStats(s,day()).words'),3)
assert.equal((app.innerHTML.match(/class="origami"/g)||[]).length,1)
const dec=Date.UTC(2026,11,1)/86400000
cx.dec=dec
run('globalThis.testRecord={book:{a:0,b:3},studyDays:[dec-1,dec,dec,...Array.from({length:31},(_,j)=>dec+j)]}')
assert.equal(run('studyStats(testRecord,dec+30).monthCount'),31)
assert.equal(run('studyStats(testRecord,dec+31).monthCount'),0)
assert.equal(run('studyStats(testRecord,dec+31).days'),32)
assert.equal(run('studyStats({cacheDay:dec,cache:{a:{done:true}},book:{}},dec).days'),1)
assert.equal(run('starJar(31).split("class=\\"origami\\"").length-1'),31)
console.log('PASS: repeated study, distinct vocabulary, legacy cache, 31 stars, year rollover')
run('chooseJar(2,4);confirmJar();home()')
assert.equal(run('s.jars[monthKey(day())].shape'),2)
assert.equal(run('s.jars[monthKey(day())].color'),4)
run('s.jars["2024-02"]={shape:1,color:3};s.studyDays.push(Date.UTC(2024,1,29)/86400000);pastJars()')
assert.match(app.innerHTML,/2024 年 2 月/)
assert.match(app.innerHTML,/#498edb/)
assert.match(app.innerHTML,/1 颗星 · 学习 1 天/)
for(let i=0;i<3;i++)assert.equal(run('starJar(31,'+i+').match(/class="origami"/g).length'),31)
console.log('PASS: saved jar, history, three shapes')
