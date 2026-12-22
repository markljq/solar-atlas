const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1360,height:850}})
p.on('pageerror',e=>{throw e})
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
await p.click('#play')
await p.mouse.click(828,455)
console.log('3D click',await p.locator('aside h1').textContent({timeout:3000}))
await p.keyboard.press('Escape')
let result=await p.evaluate(()=>{
let seen=[]
const check=b=>{let name=b.textContent;b.click();let text=document.querySelector('aside').innerText;if(![name,'平均半径','体积','距地球','发现时间','发现者'].every(s=>text.includes(s)))throw Error(name);seen.push(name)}
for(let b of document.querySelectorAll('nav button')){
check(b)
let count=document.querySelectorAll('.chip').length
for(let i=0;i<count;i++){b.click();check(document.querySelectorAll('.chip')[i])}
}
return seen})
console.log(result.length,result.join(','))
await p.click('#reset')
const x=()=>p.locator('.tag').nth(3).evaluate(t=>t.style.left)
let a=await x()
await p.mouse.move(670,350);await p.mouse.wheel(0,-220);await p.waitForTimeout(400)
let b=await x()
await p.mouse.down();await p.mouse.move(830,480,{steps:8});await p.mouse.up();await p.waitForTimeout(450)
let c=await x();console.log('zoom and drag',a,b,c)
if(a===b||b===c)throw Error('controls')
await p.click('#names');await p.waitForTimeout(300);console.log('visible labels',await p.locator('.tag:visible').count())
}finally{await browser.close()}
})()
