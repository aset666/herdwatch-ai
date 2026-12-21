from pathlib import Path
import json,csv,statistics as st
def read(n):return Path(n).read_text(encoding='utf8')
s=read('index.html')
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
def cut(a,b,new):
 global s
 s=s[:s.index(a)]+new+s[s.index(b,s.index(a)):]
records=list(csv.DictReader(read('trials.csv').splitlines()))
assert len(records)==3500
tab=[['Condition','Controller','Success %','Seconds']]
for test,name in dict.fromkeys((r['test'],r['policy']) for r in records):
 vals=[]
 for col in ['home','time']:
  a=[st.mean(100*(r[col]=='5') if col=='home' else int(r[col]) for r in records if (r['test'],r['policy'],r['seed'])==(test,name,str(k))) for k in [11,22,33,44,55]]
  vals.append(f'{st.mean(a):.2f} ± {st.stdev(a):.2f}')
 tab.append([test,name,*vals])
with open('extra-summary.csv','w',newline='') as f:csv.writer(f).writerows(tab)
sub('<option>Q-learning','<option>SARSA</option><option>Tabular</option><option>NoTime</option><option>Q-learning')
sub('<label>FIELD SEED',"""<label>LANDSCAPE</label><select id=land><option>Classic<option>Green Pasture<option>Rocky Valley<option>Riverside Farm<option>Forest Farm<option>Kazakhstan Steppe<option>Custom</select>
<label>POWER</label><select id=power><option>Classic<option>Dynamic<option>Fast</select><label>FIELD SEED""")
sub('<option>Roaming','<option>Wild</option><option>Roaming')
sub('id=kind></select>','id=kind></select><small>Custom: Shift + click to toggle a wall. Wild: Jr follows first same-species adult. Orange = stress.</small>')
sub('>Signal</button>', '>Signal</button><button onclick="hover()">Hover</button><button onclick="returnBase()">Dock</button>')
sub('id=matrix></div>','id=matrix></div><details><summary>New tests · SARSA / Q-learning / transfer / reward</summary><p>Five animals, no assist. Solo = group off. NoTime = trained without time penalty. Tabular = retrained Q-learning. <a href="trials.csv">Raw results</a></p><div id=more></div></details>')
sub('function tick(g,action){','function tick(g,action){return stepLive(g,action)} function physics(g,action){')
sub("g.brain=brain","if(g.method==='NoTime')brain=extra[$('seed').value].NoTime;g.brain=brain")
sub("if(['DDQN','Custom','DQN']", """if(['SARSA','Tabular'].includes(g.method))action=arg(extra[$('seed').value][obs(g)]||[0,0,0,0])
   else if(['DDQN','Custom','DQN','NoTime']""")
sub("['DDQN','DQN','Custom','Q-learning']", "['DDQN','DQN','Custom','Q-learning','SARSA','Tabular','NoTime']")
sub("g.capacity=g.energy;", """g.wild=$('roam').value==='Wild';g.stress=g.a.map(()=>0);g.heading=[];g.parents=layout.map((p,i)=>{let j=layout.findIndex(q=>p[2]===q[2]);return i!==j&&layout.slice(0,i).filter(q=>q[2]===p[2]).length%2?j:-1})
 g.power=['Dynamic','Fast'].includes($('power').value);g.fast=$('power').value==='Fast';g.charges=0;g.capacity=g.energy;""")
sub("if(e.button!=2)", "if(e.shiftKey&&$('land').value==='Custom'){paintWall(x,y);return}if(e.button!=2)")
sub("label('🪨',","label($('land').value==='Forest Farm'?'🌲':$('land').value==='Riverside Farm'?'🌊':'🪨',")
sub("let [x,y]=g.d.map(X);","ecologyDraw(g);let [x,y]=g.d.map(X);")
sub("if(g.cmd?.route", "if(g.cmd?.route")
sub("i>=18?'#d4b37b':","i>=18?'#d4b37b':$('land').value==='Kazakhstan Steppe'?((i+j)%2?'#cfb877':'#d4bd80'):")
sub("if(!done(g)&&g.a[j])","if(g.returning)$('note').textContent='Station · '+g.last;else if(!done(g)&&g.a[j])")
sub("['Corrections',g.corrections]", "['Corrections',g.corrections],['Recharges',g.charges]")
sub("...(localNet?['Custom']:[]),'Q-learning'", "...(localNet?['Custom']:[]),'SARSA','Tabular','NoTime','Q-learning'")
sub('let {opts,raw,chosen,id}=g.detail',"""let {opts,raw,chosen,id}=g.detail""")
sub("'<h2>Animal #'+","'<p>Last tick: '+(g.delta||0).toFixed(2)+' · '+(raw===chosen?'No correction':opts[raw].f[4]?'Correction: not closer to gate':'Correction: blocked')+'</p><h2>Animal #'+")
sub('<button class=primary onclick="launch()">',"""<p>Initial ε <input id=e0 value=0.8 type=number style="width:80px"> Replay <input id=bufferSize value=5000 type=number style="width:86px"> Animals <input id=number value=5 type=number style="width:70px"></p>
<p>Uses the current obstacle layout. Fixed 320 battery, 400 ticks, standard animals. Custom models can be compared in Compare.</p>
<button onclick="pauseTrain()" id=hold>Pause / Resume</button><input type=file accept=".json" onchange="loadNet(this)" title="Load model JSON"><button class=primary onclick="launch()">""")
sub('Five animals · fixed training terrain · no assistance.', 'DQN or DDQN · no assistance.')
sub('let cfg={kind:',"""let cfg={walls:rocks,count:+$('number').value,epsilon:+$('e0').value,capacity:+$('bufferSize').value,kind:""")
sub('if(!Number.isInteger(cfg.seed)',"""if(!Number.isInteger(cfg.count)||cfg.count<1||cfg.count>32||cfg.epsilon<0||cfg.epsilon>1||!Number.isInteger(cfg.capacity)||cfg.capacity<8||cfg.capacity>50000)return alert('Animals 1–32, epsilon 0–1, replay 8–50000')
 if(!Number.isInteger(cfg.seed)""")
sub('worker.postMessage(cfg)','paused=false;worker.postMessage(cfg)')
sub("let worker=null", "let paused=false;let worker=null")
sub('function stopWorker()',"""function pauseTrain(){if(worker){paused=!paused;worker.postMessage({pause:paused});$('msg').textContent=paused?'Paused':'Running'}}
async function loadNet(input){
 try{
 let x=JSON.parse(await input.files[0].text()),n=x.net,vec=(v,k)=>Array.isArray(v)&&v.length===k&&v.every(Number.isFinite)
 if(!vec(n.v,16)||!Array.isArray(n.w)||n.w.length!==16||!n.w.every(y=>vec(y,12))||!Number.isFinite(n.b))throw Error()
 localNet=x;$('useModel').disabled=$('downloadNet').disabled=false;$('msg').textContent='Loaded. Press Fly this model.'
 }catch{alert('Choose a saved training JSON file.')}
}
function stopWorker()""")
worker=read('learn.js').split("if(typeof postMessage==='function')onmessage")[0]+read('engine.js')
worker=worker.replace('function fit(cfg)','async function fit(cfg)').replace('net:train()', 'net:await train(cfg)').replace('function train(){','async function train(cfg){').replace('steps++%5000','steps++%(cfg.capacity||5000)').replace('Math.max(.04,.8-ep/160)','Math.min(cfg.epsilon??.8,Math.max(.04,(cfg.epsilon??.8)-ep/160))').replace('let g=createGame(layout(Math.floor(random()*900000))', 'await new Promise(f=>setTimeout(f,0));while(paused)await new Promise(f=>setTimeout(f,80));let g=createGame(layout(Math.floor(random()*900000),cfg.count||5)')
worker+="""\nlet paused=false;onmessage=async({data:d})=>{if('pause' in d){paused=d.pause;return}if(d.walls){rocks.splice(0,rocks.length,...d.walls);maps[1]=fieldMap(true)}postMessage({result:await fit(d)})}"""
cut('workerCode=', ';\nlet paused=false;let worker=', 'workerCode='+json.dumps(worker))
sub('charts();requestAnimationFrame', 'const extra='+read('extra.json')+';\n'+read('maps.js')+'\n'+read('wild.js')+"\n$('more').innerHTML=table("+json.dumps(tab)+");charts();requestAnimationFrame")
sub("$('original').onclick=()=>{","$('original').onclick=()=>{$('land').value='Classic';$('power').value='Classic';$('roam').value='Standard';")
sub("+'<p>Q estimates", """+'<div style="display:flex;align-items:end;height:90px;gap:6px">'+g.detail.h.map((v,i)=>'<span title="Neuron '+(i+1)+' / '+v.toFixed(3)+'" style="flex:1;background:#b6e68a;border-radius:4px;height:'+Math.max(2,88*v/Math.max(.001,...g.detail.h))+'px"></span>').join('')+'</div><p>Q estimates""")
Path('index.html').write_text(s,encoding='utf8')
