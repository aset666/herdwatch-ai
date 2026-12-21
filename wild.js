const baseRocks=rocks.slice()
function reMap(walls){
 rocks.splice(0,rocks.length,...walls);maps[1]=fieldMap(true)
 if(maps[1].filter(Number.isFinite).length!==222-rocks.length)return false
 rows=[];human=null;historyStack=[];reset();return true
}
function field(){
 let name=$('land').value,s=+$('terrain').value
 if(name==='Classic'){classicTerrain();return}
 if(name==='Kazakhstan Steppe'){
  let free=[]
  for(let x=1;x<=7;x++)for(let y=1;y<=13;y++)free.push([x,y])
  layout=layout.map(p=>{s=(1664525*s+1013904223)>>>0;return [...free.splice((s>>>8)%free.length,1)[0],p[2]]})
 }
 reMap(name==='Custom'?[]:terrain(name,s,layout))
}
function paintWall(x,y){
 if(layout.some(p=>!dist(p,[x,y])))return
 let old=rocks.slice(),next=old.filter(p=>dist(p,[x,y]))
 if(next.length===old.length)next.push([x,y])
 if(next.length>65||!reMap(next)){reMap(old);alert('Keep free paths to the gate. Maximum 65 obstacles.')}
}
let classicTerrain=$('terrain').onchange
$('land').onchange=$('terrain').onchange=field
$('power').onchange=()=>{rows=[];human=null;reset()}
const traits=[[1,2,.7],[1,3,.95],[2,3,.55],[2,2,.25],[.6,1,.5]]
function ecology(g){
 let rand=()=>((g.weather=(1664525*g.weather+1013904223)>>>0)/4294967296)
 g.a.forEach((p,i)=>{
  if(!p)return
  let [speed,radius,social]=traits[layout[i][2]],near=dist(g.d,p)<=radius
  g.stress[i]=Math.min(100,Math.max(0,g.stress[i]+(near?12:-4)))
  let mother=g.a[g.parents[i]],follow=mother&&dist(mother,p)>1
  if(rand()>Math.min(.95,speed*(follow?.8:near?.35:.09)))return
  let candidates=D.map(([x,y])=>[p[0]+x,p[1]+y]).filter(b=>maps[+g.blocks][key(b)]>0&&!g.a.some(z=>z&&!dist(z,b)))
  if(!candidates.length)return
  let friends=g.a.filter((b,j)=>b&&i!==j&&layout[i][2]===layout[j][2]&&dist(b,p)<=5)
  let goal=follow?mother:friends.length&&rand()<social?friends[0]:null
  if(!g.heading[i]||rand()<.35)g.heading[i]=D[Math.floor(rand()*4)]
  let ahead=p.map((v,k)=>v+g.heading[i][k])
  let score=b=>goal?-dist(b,goal):near?dist(g.d,b)*(1+g.stress[i]/100):-dist(b,ahead)
  candidates.sort((a,b)=>score(b)-score(a))
  if(!goal||score(candidates[0])>score(p))g.a[i]=candidates[0]
 })
}
function dock(g){
 if(!g.power||g.cmd||done(g))return false
 if(!g.returning&&g.method!=='Manual'&&g.energy<=Math.min(g.capacity*.65,dist(g.d,[18,6])+48))g.returning=true
 if(!g.returning)return false
 let p=g.d
 if(dist(p,[18,6])){
  g.last='Return';g.d=g.blocks?routes(p).get(key([18,6]))[0]:p[0]!==18?[p[0]+1,p[1]]:[18,p[1]+Math.sign(6-p[1])]
  g.energy=Math.max(0,g.energy-1);g.m++;g.path.push(g.d)
 }else{
  g.last='Charge';g.energy=Math.min(g.capacity,g.energy+5)
  if(g.energy===g.capacity){g.returning=false;g.charges++}
 }
 g.t++;g.r-=.05;if(done(g))g.r-=5;return true
}
function stepLive(g,action){
 if(done(g))return
 let before=g.r,m=g.m,t=g.t,energy=g.energy
 if(!dock(g)){
  physics(g,action)
  if(g.t===t)return
  if(g.power){
   if(g.m===m)g.energy=Math.max(0,energy-.5)
   else if(g.fast&&g.cmd?.route?.length&&g.energy>=.8){
    g.d=g.cmd.route.shift();g.path.push(g.d);g.m++;g.energy-=.8
   }
  }
  if(g.wild&&!g.cmd&&!done(g))ecology(g)
 }
 g.energy=Math.max(0,Math.round(g.energy*10)/10)
 g.delta=g.r-before
}
function ecologyDraw(g){
 if(g.power)label('⚡',X(18),Y(6)+11,30,'#ffe389')
 if(g.wild)g.a.forEach((p,i)=>{if(p){
  let x=X(p[0]),y=Y(p[1]);rect(x-15,y+17,30,4,'#284743');rect(x-15,y+17,.3*g.stress[i],4,'#ef6328')
  if(g.parents[i]>=0)label('Jr',x+14,y-10,14,'#652a19')
 }})
}
function hover(){
 if(game.method!=='Manual'||!game.power||done(game))return
 game.t++;game.energy=Math.max(0,+(game.energy-.2).toFixed(2));game.r-=.05;game.last='Hover';draw()
}
function returnBase(){
 if(game.method!=='Manual'||!game.power||done(game))return
 game.returning=true;while(game.returning&&!done(game))dock(game);draw()
}
