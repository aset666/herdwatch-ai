const fs=require('fs'),read=n=>fs.readFileSync(n,'utf8')
new Function('fs',read('learn.js').replace('let before=g.r;rollout(g,a)','let before=g.r,t=g.t;rollout(g,a);g.r+=.05*(g.t-t)')+'\n'+read('engine.js')+'\n'+read('maps.js')+'\n'+read('trials.js'))(fs)
