const fs=require('fs')
const D=[[1,0],[-1,0],[0,1],[0,-1]],dirs=['E','W','S','N'],dist=([x,y],[u,v]=[18,7])=>Math.abs(x-u)+Math.abs(y-v)
const models={},$=()=>({value:seed})
let seed,r
function random(){return (r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296}
function layout(s){
 let a=[]
 while(a.length<5){
  let p=[12,13].map((n,i)=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return (s>>>8)%n+1})
  if(maps[1][key(p)]&&!a.some(b=>!dist(b,p)))a.push(p)
 }
 return a
}
function qAt([x,y]){return table['('+Math.min(2,18-x)+', '+Math.max(-2,Math.min(2,7-y))+')']||[0,0,0,0]}
let table
function rollout(g,a){tick(g,a);while(g.cmd&&!done(g))tick(g)}
function train(){
 let net={w:Array.from({length:16},()=>Array.from({length:12},()=>random()-.5)),v:Array.from({length:16},()=>random()-.5),b:0}
 let target=structuredClone(net),memory=[],steps=0
 for(let ep=0;ep<180;ep++){
  let g=createGame(layout(Math.floor(random()*900000)),'DDQN')
  while(!done(g)){
   let X=options(g).map(o=>o.f),a=random()<Math.max(.04,.8-ep/160)?Math.floor(random()*4):arg(X.map(x=>forward(net,x)))
   let before=g.r;rollout(g,a)
   memory[steps++%5000]=[X[a],g.r-before,done(g)?null:options(g).map(o=>o.f)]
   if(steps%4===0)for(let n=0;n<8;n++){
    let [x,reward,next]=memory[Math.floor(random()*memory.length)]
    // Double DQN: online selects, frozen target evaluates.
    let y=reward
    if(next)y+=.85*forward(target,next[arg(next.map(f=>forward(net,f)))])
    let h=[],err=y-forward(net,x,h),lr=.002*Math.max(-1,Math.min(1,err))
    loss+=Math.abs(err)<1?err*err/2:Math.abs(err)-.5;updates++
    net.b+=lr
    h.forEach((z,i)=>{if(z>0){
     let grad=lr*net.v[i];net.v[i]+=lr*z
     for(let k=0;k<x.length;k++)net.w[i][k]+=grad*x[k]
    }})
   }
   if(steps%300===0)target=structuredClone(net)
  }
  curves[seed].push(+g.r.toFixed(3))
  logs[seed].push([loss/(updates||1),Math.max(.04,.8-ep/160),+!g.a.some(Boolean),g.t]);loss=updates=0
 }
 return net
}
let loss=0,updates=0,logs={},ranks={},curves={},csv=['seed,map,method,home,time,meters,energy,group_moves,reward']
function main(){
 for(seed of [11,22,33,44,55]){
  r=seed;curves[seed]=[];logs[seed]=[];table=JSON.parse(fs.readFileSync('q'+seed+'.json'));models[seed]=train()
  let w=[0,0,0,0]
  for(let ep=0;ep<100;ep++){
   let g=createGame(layout(910000+seed*100+ep),'DDQN');g.assist=true;g.corrections=0;g.ranker=w
   while(!done(g)){
    if(random()<.3){let ids=g.a.map((p,i)=>p?i:null).filter(i=>i!=null);g.focus=ids[Math.floor(random()*ids.length)]}
    let i=options(g)[0].j,x=rankFeatures(g,g.a[i]),t=g.t,n=g.a.filter(Boolean).length
    while(!done(g)&&g.a[i])rollout(g)
    let err=(n-g.a.filter(Boolean).length)-(g.t-t)/40-w.reduce((s,v,k)=>s+v*x[k],0)
    x.forEach((v,k)=>w[k]+=.09*err*v)
   }
  }
  ranks[seed]=w
  for(let m=1000000;m<1000050;m++)for(let learned of [true,false]){
   let g=createGame(layout(m),'DDQN');g.assist=true;g.corrections=0;if(learned)g.ranker=w
   while(!done(g))rollout(g)
   csv.push([seed,m,learned?'Smart':'NearestAssist',g.a.filter(p=>!p).length,g.t,g.m,g.energy,g.extra,g.r.toFixed(3)].join(','))
  }
  for(let method of ['DDQN','Greedy','Random','Q-learning']){
   let wins=0,t=0,home=0
   for(let m=1000000;m<1000050;m++){
    let g=createGame(layout(m),method);g.rand=m+seed
    while(!done(g))rollout(g)
    let count=g.a.filter(x=>!x).length
    wins+=+(count==5);t+=g.t;home+=count
    csv.push([seed,m,method,count,g.t,g.m,g.energy,g.extra,g.r.toFixed(3)].join(','))
   }
   console.log(seed,method,wins,t/50,home/50)
  }
 }
 fs.writeFileSync('weights.json',JSON.stringify({models,curves,logs,ranks,initial:layout(1000000)}))
 fs.writeFileSync('benchmark.csv',csv.join('\n'))
}
eval(fs.readFileSync('engine.js','utf8').replaceAll('const ','var ')+'\nmain()')
