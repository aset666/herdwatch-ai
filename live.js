function configure(g){
 g.capacity=g.energy
 if(g.method==='DDQN'&&$('targetMode').value==='Learned')g.ranker=ranks[$('seed').value]
 return g
}
function updateUI(g,N,n){
 $('charge').value=g.energy/g.capacity;$('progress').value=n/(N||1)
 $('stats').firstElementChild.innerHTML='<small>Battery</small>'+Math.round(100*g.energy/g.capacity)+'%'
 let j=g.cmd?.j??g.focus
 if(!done(g)&&g.a[j])$('note').textContent='Target #'+(j+1)+' · '+names[layout[j][2]]+'  /  '+(g.cmd?'Approach → '+g.last:'Tracking')+'  ·  '+(N-n)+' outside'
 if(done(g)&&N&&!g.reported){
  running=false;g.reported=true
  $('summary').innerHTML='<small>MISSION REPORT · '+g.method+'</small><h2>'+(n===N?'All animals home':g.energy?'Time limit':'Battery empty')+' · '+n+'/'+N+'</h2>'+table([['Time',g.t+' s'],['Distance',g.m+' m'],['Charge',Math.round(100*g.energy/g.capacity)+'%'],['Return',g.r.toFixed(2)],['Group moves',g.extra],['Corrections',g.corrections]])+'<p>'+$('counts').innerHTML+'</p>'
  $('report').showModal()
 }
}
let frameTime=0
function animate(now){
 requestAnimationFrame(animate)
 if(!running)return
 if(now-frameTime<1000/parseFloat($('speed').value))return
 frameTime=now
 try{tick(game);draw()}catch(err){running=false;$('note').textContent='Paused: '+err.message;console.error(err)}
}
function begin(){
 if(done(game))reset()
 running=!running;frameTime=0;draw()
}
function charts(){
 const colors=['#c3f27e','#ffc47b','#77ddff','#ff94af','#bb9aff']
 $('plots').innerHTML=['Return','Huber loss','Exploration ε','Success fraction','Seconds incl. failures'].map((name,k)=>{
 let lines=Object.keys(logs).map(s=>(k?logs[s].map(r=>r[k-1]):curves[s]).map((v,i,a)=>a.slice(Math.max(0,i-9),i+1).reduce((a,b)=>a+b,0)/Math.min(i+1,10)))
 let lo=Math.min(0,...lines.flat()),hi=Math.max(.01,...lines.flat())
 return '<div>'+name+'<svg viewBox="0 0 320 108">'+lines.map((l,j)=>'<polyline fill="none" stroke-width="1.6" stroke="'+colors[j]+'" points="'+l.map((v,i)=>(34+i*1.55)+','+(85-76*(v-lo)/(hi-lo))).join(' ')+'"/>').join('')+'<g fill="#bed6cc" font-size="10"><text y="12">'+hi.toFixed(1)+'</text><text y="86">'+lo.toFixed(1)+'</text><text x="34" y="103">1　　　　 Episode　　　　 180</text></g></svg></div>'
 }).join('')+'<div>Training seeds<p>'+Object.keys(logs).map((s,j)=>'<span style="color:'+colors[j]+'">● '+s+'</span>').join('　')+'</p>10-episode rolling means · first nine use available episodes. Target selection trained separately.</div>'
}
function compareLive(){
 if(!layout.some(p=>p[2]<5))return alert('Add livestock first')
 running=false
 rows=[['Controller','Home','Seconds','Meters','Return','Fixes']]
 for(let m of ['Learned','Nearest','Q-learning','Greedy','Random','Manual']){
  let g=m==='Manual'?human:fresh(['Learned','Nearest'].includes(m)?'DDQN':m)
  if(!g)continue
  if(m==='Nearest')delete g.ranker
  if(m==='Learned')g.ranker=ranks[$('seed').value]
  while(!done(g))tick(g)
  rows.push([(g.method==='DDQN'?'DDQN / ':'')+m,layout.filter(p=>p[2]<5).length-g.a.filter(Boolean).length,g.t,g.m,g.r.toFixed(2),g.corrections])
 }
 let full=rows.slice(1).filter(r=>r[1]===layout.filter(p=>p[2]<5).length)
 let winner=k=>full.length?full.slice().sort((a,b)=>a[k]-b[k])[0][0]:'No completion'
 $('ranking').innerHTML='<p class="card">Assist '+$('assist').value+'　 ·　 Fastest / least energy: '+winner(2)+'　 ·　 Shortest flight: '+winner(3)+'</p>'+table(rows.map((r,i)=>i?r.map((v,k)=>k===2?v+'<i style="width:'+Math.round(v/Math.max(...rows.slice(1).map(z=>z[k]))*140)+'px"></i>':v):r))
 tab(1)
}
compare=compareLive
$('targetMode').onchange=()=>{rows=[];reset()}
$('start').onclick=begin
charts();requestAnimationFrame(animate)
