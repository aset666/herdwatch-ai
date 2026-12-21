const D=[[1,0],[-1,0],[0,1],[0,-1]],dirs=['E','W','S','N'],dist=([x,y],[u,v]=[18,7])=>Math.abs(x-u)+Math.abs(y-v)
const models={},$=()=>({value:seed})
let seed,r
function random(){return (r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296}
function layout(s,count=5){
 let a=[]
 while(a.length<count){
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
 for(let ep=0;ep<episodes;ep++){
  let g=createGame(layout(Math.floor(random()*900000)),'DDQN')
  while(!done(g)){
   let X=options(g).map(o=>o.f),a=random()<Math.max(.04,.8-ep/160)?Math.floor(random()*4):arg(X.map(x=>forward(net,x)))
   let before=g.r;rollout(g,a)
   memory[steps++%5000]=[X[a],g.r-before,done(g)?null:options(g).map(o=>o.f)]
   if(steps%4===0)for(let n=0;n<8;n++){
    let [x,reward,next]=memory[Math.floor(random()*memory.length)]
    // Double DQN: online selects, frozen target evaluates.
    let y=reward
    if(next)y+=gamma*forward(target,next[arg(next.map(f=>forward(kind==="DQN"?target:net,f)))])
    let h=[],err=y-forward(net,x,h),lr=rate*Math.max(-1,Math.min(1,err))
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
  if(typeof postMessage==="function")postMessage({ep:ep+1,reward:g.r});logs[seed].push([loss/(updates||1),Math.max(.04,.8-ep/160),+!g.a.some(Boolean),g.t]);loss=updates=0
 }
 return net
}

let loss=0,updates=0,logs={},curves={},kind,episodes,gamma,rate
function fit(cfg){
 seed=r=cfg.seed;kind=cfg.kind;episodes=cfg.episodes;gamma=cfg.gamma;rate=cfg.rate
 curves[seed]=[];logs[seed]=[]
 return {net:train(),history:curves[seed],metrics:logs[seed],cfg}
}
if(typeof postMessage==='function')onmessage=e=>postMessage({result:fit(e.data)})
