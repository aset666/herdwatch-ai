const fs=require('fs'),read=n=>fs.readFileSync(n,'utf8')
new Function('fs',read('learn.js')+'\n'+read('engine.js')+`
seed=11;let w=JSON.parse(fs.readFileSync('weights.json'));models[11]=w.models[11]
let g=createGame(w.initial,'DDQN'),frames=[]
function snap(){frames.push([g.t,g.d,g.a.slice(),g.energy,g.last])}
snap();while(!done(g)){tick(g);snap()}
fs.writeFileSync('trace.json',JSON.stringify({rocks,frames}))
`)(fs)
