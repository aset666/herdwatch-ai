const results=['seed,map,n,method,assist,home,time,meters,reward,fixes'],nets={}
const origRoutes=routes,cache=new Map()
routes=start=>{if(!cache.has(key(start)))cache.set(key(start),origRoutes(start));return cache.get(key(start))}
for(let k of [11,22,33,44,55]){
 nets[k]={}
 for(let method of ['DDQN','DQN']){
  let model=nets[k][method]=fit({seed:k,kind:method,episodes:180,gamma:.85,rate:.002})
  models[k]=model.net
  for(let name of (method==='DDQN'?[method,'Greedy','Random']:[method]))
  for(let n of [5,10,15,20])for(let m=1000000;m<1000050;m++)for(let assist of [false,true]){
   let g=createGame(layout(m,n),name===method?'DDQN':name,64*n,80*n)
   g.assist=assist;g.rand=k+m;g.corrections=0
   while(!done(g))rollout(g)
   results.push([k,m,n,name,+assist,g.a.filter(p=>!p).length,g.t,g.m,g.r.toFixed(3),g.corrections].join(','))
  }
  console.log(k,method)
 }
}
fs.writeFileSync('paired.csv',results.join('\n'))
fs.writeFileSync('networks.json',JSON.stringify(nets))
