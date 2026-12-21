from pathlib import Path
import json,statistics as st,csv
def read(n):return Path(n).read_text(encoding='utf8')
data=list(csv.DictReader(read('paired.csv').splitlines()))
nets=json.loads(read('networks.json'))
assert len(data)==8000
summary={}
for n in [5,10,15,20]:
 summary[n]=[]
 for assist in ['0','1']:
  for name in ['DDQN','DQN','Greedy','Random']:
   groups=[[r for r in data if (r['seed'],r['n'],r['method'],r['assist'])==(seed,str(n),name,assist)] for seed in nets]
   assert all(len(g)==50 for g in groups)
   row=[name,['Off','On'][int(assist)]]
   for col in ['success','time','home','fixes']:
    a=[st.mean(100*(int(r['home'])==n) if col=='success' else float(r[col]) for r in g) for g in groups]
    row.append(f'{st.mean(a):.2f} ± {st.stdev(a):.2f}')
   summary[n].append(row)
with open('summary.csv','w',encoding='utf8',newline='') as f:
 wr=csv.writer(f);wr.writerow(['n','method','assist','success','time','home','fixes'])
 for n,rows in summary.items():
  for row in rows:wr.writerow([n,*row])
s=read('index.html')
def sub(x,y):
 global s
 assert x in s,x
 s=s.replace(x,y)
sub('</nav>','<button onclick="panel(0)">Research</button><button onclick="panel(1)">Train</button><button onclick="panel(2)">Inspect</button></nav>')
sub('<script>',read('panel.html')+'<script>')
sub('<option>DDQN</option><option>Q-learning','<option>DDQN</option><option>DQN</option><option>Custom</option><option>Q-learning')
sub("if(g.method=='DDQN')action=", """let brain=g.method==='DQN'?nets[$('seed').value].DQN.net:g.method==='Custom'?(localNet?.net||models[$('seed').value]):models[$('seed').value]
   g.brain=brain
   if(['DDQN','Custom','DQN'].includes(g.method))action=""")
sub("forward(models[$('seed').value],o.f)","forward(g.brain,o.f)")
sub("if(g.assist&&['DDQN','Q-learning']", "let raw=action;if(g.assist&&['DDQN','DQN','Custom','Q-learning']")
sub("g.values=g.method=='DDQN'?", "g.values=['DQN','DDQN','Custom'].includes(g.method)?")
sub('let {u,v,moves,hits,progress,home,j}=g.cmd','let {u,v,moves,hits,progress,home,j}=g.cmd')
sub('g.cmd=opts[action];',"""if(['DDQN','DQN','Custom'].includes(g.method)){let h=[];forward(g.brain,opts[action].f,h);g.detail={opts,raw,chosen:action,id:opts[0].j,h}}
  g.cmd=opts[action];""")
sub("['Learned','Nearest','Q-learning'", "['Learned','Nearest','DQN',...(localNet?['Custom']:[]),'Q-learning'")
sub("charts();requestAnimationFrame", "const nets="+json.dumps(nets)+",summary="+json.dumps(summary)+",workerCode="+json.dumps(read('learn.js')+'\n'+read('engine.js'))+";\n"+read('panel.js')+"""
$('policy').onchange=()=>{if($('policy').value==='Custom'&&!localNet){$('policy').value='DDQN';panel(1)}reset()}
charts();requestAnimationFrame""")
sub('PATH ASSIST · DDQN / Q','PATH ASSIST')
sub('DDQN TARGET','DDQN TARGET')
sub('<label>ROCKS','<label>FIELD SEED</label><input id=terrain value=0 type=number min=0 max=999999><label>ANIMALS</label><select id=roam><option>Standard</option><option>Roaming</option></select><label>ROCKS')
sub('g.capacity=g.energy','g.capacity=g.energy;g.drift=$("roam").value==="Roaming";g.weather=77')
s=s.replace('if(done(g)&&g.a.some(Boolean))g.r-=5','if(g.drift&&g.t>=(g.nextDrift||25)&&!done(g)&&!g.cmd){wander(g);g.nextDrift=g.t+25} if(done(g)&&g.a.some(Boolean))g.r-=5',1)
sub('charts();requestAnimationFrame',read('terrain.js')+'\ncharts();requestAnimationFrame')
sub("$('original').onclick=()=>edit(initial.map((p,i)=>[...p,i]));","$('original').onclick=()=>{$('terrain').value=0;$('terrain').onchange();edit(initial.map((p,i)=>[...p,i]))};")
Path('index.html').write_text(s,encoding='utf8')
