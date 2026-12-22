const fs=require('node:fs')
const js=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,minify:true,write:false,legalComments:'none'}).outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('template.html','utf8').replace('/*APP*/',()=>js.replaceAll('</script','<\\/script')+'\n/*'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'*/'))
