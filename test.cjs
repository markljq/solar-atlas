const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1360,height:850}})
p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
await p.waitForSelector('nav button',{timeout:10000})
await p.waitForTimeout(500)
async function shot(name){await p.waitForTimeout(800);await p.screenshot({path:name+'.jpg',quality:85})}
await p.click('#play');await shot('home')
await p.locator('nav button').nth(6).click();await shot('sat')
await p.getByText('土卫六',{exact:true}).last().click();console.log(await p.locator('aside').innerText())
await p.keyboard.press('Escape');await p.setViewportSize({width:390,height:844});await shot('phone')
}finally{await browser.close()}
})()
