let worker=null,localNet=null
function panel(i){
 running=false;draw()
 ;['metrics','training','inspect'].forEach((k,j)=>$(k).hidden=j!==i)
 if(i===0)scores()
 if(i===2)explain()
 if(!$('research').open)$('research').showModal()
}
function scores(){
 let n=$('batch').value
 $('matrix').innerHTML=table([['Agent','Assist','Success %','Time (s)','Home','Fixes'],...summary[n]])
}
function stopWorker(){
 if(worker){worker.terminate();worker=null;$('msg').textContent='Stopped.'}
}
function launch(){
 stopWorker()
 let cfg={kind:$('algo').value,seed:+$('ts').value,episodes:+$('eps').value,gamma:+$('gammaBox').value,rate:+$('lrBox').value}
 if(!Number.isInteger(cfg.seed)||!Number.isInteger(cfg.episodes)||cfg.episodes<1||cfg.episodes>500||cfg.gamma<0||cfg.gamma>1||cfg.rate<=0||cfg.rate>.01)return alert('Integer seed, 1–500 episodes, gamma 0–1, rate above 0 and at most 0.01')
 let url=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'}))
 worker=new Worker(url);URL.revokeObjectURL(url)
 let c=$('chart').getContext('2d');c.clearRect(0,0,740,150);c.beginPath();c.strokeStyle='#cbfa85'
 $('msg').textContent='Training…';$('trainingProgress').value=0
 worker.onerror=e=>{stopWorker();$('msg').textContent=e.message||'Worker unavailable. Use localhost.'}
 worker.onmessage=({data:d})=>{
  if(d.result){
   localNet=d.result;stopWorker();$('msg').textContent='Ready · '+cfg.kind+' / seed '+cfg.seed+' / '+cfg.episodes+' episodes'
   $('useModel').disabled=$('downloadNet').disabled=false;return
  }
  $('trainingProgress').value=d.ep/cfg.episodes
  $('msg').textContent='Episode '+d.ep+' / '+cfg.episodes+' · return '+d.reward.toFixed(2)
  c.lineTo(739*d.ep/cfg.episodes,Math.min(149,Math.max(1,90-d.reward*.55)));c.stroke()
 }
 worker.postMessage(cfg)
}
function useLocal(){
 $('policy').value='Custom';$('targetMode').value='Nearest';$('research').close();rows=[];human=null;tab(0);reset()
}
function downloadLocal(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(localNet)],{type:'application/json'}));a.download=localNet.cfg.kind+'-seed'+localNet.cfg.seed+'.json';a.click()
}
function explain(){
 let g=game
 if(!g.detail){$('inspect').textContent='Select DDQN or DQN and press Step first.';return}
 let {opts,raw,chosen,id}=g.detail
 $('inspect').innerHTML='<h2>Animal #'+(id+1)+' · '+g.method+'</h2><p>Network: '+dirs[raw]+' → executed: '+dirs[chosen]+'</p>'+table([['Push','Q','Progress','Blocked','Approach','Moving'],...opts.map((o,i)=>[dirs[i],g.values[i],o.progress,o.hits,o.travel,o.moves.length])])+'<p>12 inputs for the executed action</p>'+opts[chosen].f.map(v=>v.toFixed(2)).join(' · ')+'<p>16 ReLU activations</p>'+g.detail.h.map(v=>v.toFixed(2)).join(' · ')+'<p>Q estimates future return. It is not a probability. The route planner may change the selected action.</p>'
}
