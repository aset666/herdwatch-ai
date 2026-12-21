const fs=require('fs')
const src=n=>fs.readFileSync(n,'utf8')
const run=new Function('fs',src('learn.js')+'\n'+src('engine.js')+'\n'+src('experiment.js'))
run(fs)
