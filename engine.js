// Shared dynamics for training, benchmarks and browser playback
const rocks=[[6,4],[6,5],[6,6],[11,8],[11,9],[11,10],[14,3],[14,4],[15,11]];
const key=([x,y])=>x+32*y;
function fieldMap(enabled){
 const wall=new Set(enabled?rocks.map(key):[]),cost=[],queue=[[18,7]];
 cost[key(queue[0])]=0;
 for(let p of queue)for(let [dx,dy] of D){
  let x=p[0]+dx,y=p[1]+dy,k=x+32*y;
  if(x>=1&&x<=17&&y>=1&&y<=13&&!wall.has(k)&&cost[k]==null){
   cost[k]=cost[key(p)]+1;queue.push([x,y])
  }
 }
 return cost
}
const maps=[fieldMap(false),fieldMap(true)]
function createGame(a,method,energy=320,max=400,blocks=true,group=true){
 return {method,a,d:[18,6],t:0,m:0,r:0,path:[[18,6]],cmd:null,rand:42,max,energy,blocks,group,extra:0}
}
function done(g){return g.t>=g.max||g.energy<=0||!g.a.some(Boolean)}
// Low-altitude demo: one BFS for all four approach positions.
function routes(start){
 let queue=[start],paths=new Map([[key(start),[]]])
 for(let p of queue)for(let [dx,dy] of D){
  let b=[p[0]+dx,p[1]+dy],k=key(b)
  if(b[0]<0||b[0]>18||b[1]<0||b[1]>14||paths.has(k)||rocks.some(r=>key(r)==k))continue
  paths.set(k,paths.get(key(p)).concat([b]));queue.push(b)
 }
 return paths
}
function options(g){
 let paths=g.assist&&g.blocks&&g.method!='Manual'?routes(g.d):null
 let j=-1;g.a.forEach((p,i)=>{if(p&&(j<0||dist(p,g.d)<dist(g.a[j],g.d)))j=i})
 if(g.ranker){
  if(!g.a[g.focus]){
   let top=-Infinity
   g.a.forEach((p,i)=>{if(p){
    let score=rankFeatures(g,p).reduce((s,x,k)=>s+x*g.ranker[k],0)
    if(score>top){top=score;g.focus=i}
   }})
  }
  j=g.focus
 }
 j=g.manualTarget??j
 let [x,y]=g.a[j],cost=maps[+g.blocks]
 return D.map(([dx,dy],a)=>{
  let u=x-dx,v=y-dy,travel=dist(g.d,[u,v]),progress=0,home=0,hits=0,moves=[]
  let route
  if(paths){
   // A directed signal can also be sent from a flanking cell.
   route=[[u,v],[u+dy,v+dx],[u-dy,v-dx],[x,y]].map(b=>paths.get(key(b))).find(Boolean)
   route=route.slice()
   travel=route.length
   ;[u,v]=route.at(-1)||g.d
  }
  g.a.forEach((p,i)=>{
   if(!p||i!=j&&(!g.group||dist(p,[x,y])>1))return
   let b=[p[0]+dx,p[1]+dy],next=cost[key(b)]
   if(next==null||b[0]>17&&dist(b)){hits++;return}
   if(g.assist&&i!=j&&next>=cost[key(p)])return
   moves.push([i,next?b:null]);progress+=cost[key(p)]-next;if(!next)home++
  })
  let valid=moves.some(m=>m[0]==j)
  return {j,u,v,a,moves,hits,progress,home,travel,route,
   f:[1,progress/2,home,hits/2,+valid,travel/20,Math.min(1,g.energy/320),moves.length/3,dx,dy,(7-y)/7,(18-x)/18]}
 })
}
function tick(g,action){
 if(done(g))return
 if(!g.cmd){
  if(action==null&&g.method=='Manual')return
  let opts=options(g),p=g.a[opts[0].j]
  if(action==null){
   if(g.method=='DDQN')action=arg(opts.map(o=>forward(models[$('seed').value],o.f)))
   else if(g.method=='Greedy')action=arg(opts.map(o=>o.f[4]?maps[+g.blocks][key(p)]-maps[+g.blocks][key([p[0]+D[o.a][0],p[1]+D[o.a][1]])]:-100))
   else if(g.method=='Random')action=(g.rand=(Math.imul(1664525,g.rand)+1013904223)>>>0)>>>30
   else action=arg(qAt(p))
  }
  if(g.assist&&['DDQN','Q-learning'].includes(g.method)){
   let cost=maps[+g.blocks],toward=o=>o.f[4]&&cost[key([p[0]+D[o.a][0],p[1]+D[o.a][1]])]<cost[key(p)]
   if(!toward(opts[action])){action=opts.findIndex(toward);g.corrections++}
  }
  g.cmd=opts[action];g.last=dirs[action]
 }
 let {u,v,moves,hits,progress,home,j}=g.cmd,[x,y]=g.d
 g.t++;g.energy--;g.r-=.05;g.pulse=false
 if(x!=u||y!=v){g.d=g.cmd.route?.shift()||(x!=u?[x+Math.sign(u-x),y]:[x,y+Math.sign(v-y)]);g.path.push(g.d);g.m++}
 else{
  for(let [i,b] of moves){g.a[i]=b;if(i!=j)g.extra++}
  g.r+=progress+12*home-2*hits;g.cmd=null;g.pulse=true
 }
 if(done(g)&&g.a.some(Boolean))g.r-=5
}
function arg(a){return a.indexOf(Math.max(...a))}
function rankFeatures(g,p){
 return [1,dist(g.d,p)/30,maps[+g.blocks][key(p)]/30,g.a.filter(b=>b&&dist(p,b)==1).length/4]
}
function forward(net,x,h){
 let y=net.b
 for(let i=0;i<net.w.length;i++){
  let z=0,w=net.w[i];for(let k=0;k<x.length;k++)z+=w[k]*x[k]
  z=Math.max(0,z);if(h)h.push(z);y+=net.v[i]*z
 }
 return y
}
