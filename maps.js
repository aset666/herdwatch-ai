function terrain(name,s,occupied=[]){
 let walls=[],rand=n=>((s=(Math.imul(s,1664525)+1013904223)>>>0)>>>8)%n
 const put=(x,y)=>{if(!occupied.some(p=>p&&!dist(p,[x,y])))walls.push([x,y])}
 if(name==='Riverside Farm'){
  let x=7+rand(4),bridge=3+rand(8)
  for(let y=1;y<=13;y++)if(Math.abs(y-bridge)>1)put(x,y)
 }else if(name==='Forest Farm'){
  for(let x of [4,8,12,15]){
   let pass=2+rand(10)
   for(let y=2;y<=12;y++)if(Math.abs(y-pass)>1&&rand(6))put(x,y)
  }
 }else if(name==='Rocky Valley'){
  for(let i=0;i<300&&walls.length<22;i++){
   let x=2+rand(14),y=2+rand(11)
   if(walls.every(p=>dist(p,[x,y])>1))put(x,y)
  }
 }
 return walls
}
function obs(g){
 let O=options(g),p=g.a[O[0].j]
 return [Math.min(2,18-p[0]),Math.max(-2,Math.min(2,7-p[1])),...O.map(o=>o.f[4]?Math.sign(o.progress):'x')].join(',')
}
