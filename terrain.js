const standard=rocks.slice()
function wander(g){
 const rand=()=>((g.weather=(1664525*g.weather+1013904223)>>>0)>>>8)
 let ids=g.a.map((p,i)=>p?i:null).filter(i=>i!==null)
 if(!ids.length)return
 let i=ids[rand()%ids.length],p=g.a[i],d=D[rand()%4],b=[p[0]+d[0],p[1]+d[1]]
 if(maps[+g.blocks][key(b)]>0&&!g.a.some(q=>q&&!dist(q,b)))g.a[i]=b
}
$('roam').onchange=()=>{rows=[];human=null;reset()}
$('terrain').onchange=()=>{
 let s=Number($('terrain').value)>>>0
 rocks.splice(0,rocks.length,...standard)
 if(s){
  rocks.length=0
  const rand=()=>((s=(1664525*s+1013904223)>>>0)>>>8)
  for(let k=0;k<400&&rocks.length<12;k++){
   let p=[2+rand()%13,2+rand()%11]
   if(!rocks.some(b=>dist(p,b)<3)&&!layout.some(b=>!dist(p,b)))rocks.push(p)
  }
 }
 maps[1]=fieldMap(true)
 historyStack=[];rows=[];human=null;reset()
}
