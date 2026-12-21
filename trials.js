const base=rocks.slice(),records=['seed,map,test,policy,home,time,reward'],saved={},nets=JSON.parse(fs.readFileSync('networks.json'))
function trainTable(k,on){
 let q={},rng=k,rand=()=>((rng=(Math.imul(1664525,rng)+1013904223)>>>0)/4294967296)
 for(let ep=0;ep<180;ep++){
  let g=createGame(layout(Math.floor(rand()*900000)),'table')
  function choose(){let v=q[obs(g)]??=[0,0,0,0];return [v,rand()<Math.max(.04,.8-ep/160)?Math.floor(rand()*4):arg(v)]}
  let [v,a]=choose()
  while(!done(g)){
   let prev=g.r;rollout(g,a)
   let [u,b]=done(g)?[[0],0]:choose()
   v[a]+=.15*(g.r-prev+.85*(on?u[b]:Math.max(...u))-v[a]);v=u;a=b
  }
 }
 return q
}
for(let k of [11,22,33,44,55]){
 let agent=saved[k]={SARSA:trainTable(k,true),Tabular:trainTable(k,false),NoTime:fit({seed:k,kind:'DDQN',episodes:180,gamma:.85,rate:.002}).net}
 for(let test of ['Standard','Solo','Green Pasture','Rocky Valley','Forest Farm','Riverside Farm']){
 for(let m=1000000;m<1000050;m++){
  const original=layout(m)
  if(!['Standard','Solo'].includes(test)){
   rocks.splice(0,rocks.length,...terrain(test,m));maps[1]=fieldMap(true)
  }
  let a=original.map(p=>p.slice())
  for(let i=0;i<a.length;i++)if(!maps[1][key(a[i])]){
   let x=1;while(a.some(p=>!dist(p,[x,1]))||!maps[1][key([x,1])])x++
   a[i]=[x,1]
  }
  for(let policy of test==='Standard'?['DDQN','NoTime','SARSA','Tabular']:['DDQN','Greedy']){
   let g=createGame(a.slice(),policy==='Greedy'?'Greedy':'DDQN',320,400,true,test!=='Solo')
   models[k]=policy==='NoTime'?agent.NoTime:nets[k].DDQN.net
   while(!done(g))rollout(g,['SARSA','Tabular'].includes(policy)?arg(agent[policy][obs(g)]||[0,0,0,0]):undefined)
   records.push([k,m,test,policy,g.a.filter(p=>!p).length,g.t,g.r.toFixed(2)].join(','))
  }
  rocks.splice(0,rocks.length,...base);maps[1]=fieldMap(true)
 }}
 console.log(k)
}
fs.writeFileSync('extra.json',JSON.stringify(saved));fs.writeFileSync('trials.csv',records.join('\n'))
