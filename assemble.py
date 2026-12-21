from pathlib import Path
import json,statistics as st,csv
def read(n):return Path(n).read_text(encoding='utf8')
w=json.loads(read('weights.json'))
tables={i:json.loads(read('q'+i+'.json')) for i in w['models']}
rows=list(csv.DictReader(read('benchmark.csv').splitlines()))
bench=[['Policy','Success %','Seconds','Home','Meters','Reward']]
for m in ['Smart','NearestAssist','DDQN','Greedy','Q-learning','Random']:
    line=[m]
    for k in ['success','time','home','meters','reward']:
        a=[st.mean(float(r[k]) if k!='success' else 100*(r['home']=='5') for r in rows if r['method']==m and r['seed']==i) for i in tables]
        line.append(f'{st.mean(a):.2f} ± {st.stdev(a):.2f}')
    bench.append(line)
print(bench)
s=read('studio.html.in')
def sub(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b)
def span(a,b,v):
    global s
    s=s[:s.index(a)]+v+s[s.index(b,s.index(a)):]
sub('PAYLOAD',json.dumps([tables,w['curves'],w['initial'],1000000]))
span("$('bench').innerHTML=table(",");reset();loop()", "$('bench').innerHTML=table("+json.dumps(bench))
sub('<option>Q-learning','<option>DDQN</option><option>Q-learning')
sub('<hr><small>02',"""<label>BATTERY · TICKS</label><input type=number min=1 max=2000 value=320 id=energy>
<label>ROCKS</label><select id=blocks><option>On</option><option>Off</option></select>
<label>GROUP RESPONSE</label><select id=group><option>On</option><option>Off</option></select>
<hr><small>02""")
span('function fresh','const c=',"""const models="""+json.dumps(w['models'])+';\n'+read('engine.js')+"""
function fresh(method){return createGame(layout.map(([x,y,k])=>k<5?[x,y]:null),method,Math.min(2000,Math.max(1,Math.floor(+$('energy').value))),Math.max(30,Math.min(2000,Math.floor(+$('limit').value))),$('blocks').value=='On',$('group').value=='On')}
""")
sub('g.cmd[0]','g.cmd.j')
sub('if(trail)',"""if(g.blocks)for(let [rx,ry] of rocks)label('🪨',X(rx),Y(ry)+12,34);
if(trail)""")
sub("['Home',","['Battery',g.energy],['Group',g.extra],['Home',")
sub("'Time limit reached'","(g.energy?'Time limit reached':'Battery empty')")
sub('if(a.length>32)',"if(a.some(p=>!maps[1][key(p)]))return alert('Reserved rock cell');if(a.length>32)")
sub('while(a.some','while(!maps[1][key([x,y])]||a.some')
sub("$('limit').onchange=","$('energy').onchange=$('blocks').onchange=$('group').onchange=$('limit').onchange=")
sub("['Q-learning','Greedy'","['DDQN','Q-learning','Greedy'")
sub('300 episodes','180 DDQN episodes')
sub('i*3.45','i*5.65')
sub('v*3.45','v*5.65')
sub('10,100,200,300','10,100,180')
sub('145-a.slice','120-a.slice')
sub('/10)}','/20)}')
sub('145-v','120-v/2')
sub('What did the drone learn?', 'Legacy Q-table inspector · not DDQN')
sub('scores.csv','benchmark.csv')
sub('training.csv','weights.json')
sub('Training CSV','DDQN weights + curves')
sub('400 s.','400 s · battery 320 · rocks and groups on.')
sub("g.last=dirs[action]","g.last=dirs[action];g.values=g.method=='DDQN'?opts.map(o=>forward(models[$('seed').value],o.f).toFixed(2)):null")
sub('<div id=counts>', '<p id=net></p><div id=counts>')
sub("$('counts').innerHTML=", "$('net').textContent=g.values?'DDQN · last decision: '+g.values.map((v,i)=>dirs[i]+' '+v).join('  |  '):'';$('counts').innerHTML=")
sub('<label>ROCKS', '<label>PATH ASSIST · DDQN / Q</label><select id=assist><option>On</option><option>Off</option></select><label>ROCKS')
sub("return createGame(layout","return Object.assign(createGame(layout")
sub("$('group').value=='On')}","$('group').value=='On'),{assist:$('assist').value=='On',corrections:0})}")
sub("$('energy').onchange=", "$('assist').onchange=$('energy').onchange=")
sub("['Group',g.extra]","['Fixes',g.corrections],['Group',g.extra]")
sub("rows.push([method,", "rows.push([method+(g.assist&&['DDQN','Q-learning'].includes(method)?' + assist':''),")
sub('Fixed experiment','Path assist OFF. Fixed experiment')
sub('<label>TIME LIMIT','<label>MISSION BUDGET</label><select id=budget><option>Auto · herd size</option><option>Manual</option></select><label>TIME LIMIT')
sub('function reset(){running=false;',"""function reset(){running=false;
 if($('budget').value!='Manual'){
   const budget=80*layout.filter(p=>p[2]<5).length
   $('energy').value=Math.max(320,budget);$('limit').value=Math.max(400,budget+80)
 }
 """)
sub("$('energy').onchange=$('blocks').onchange=", "$('budget').onchange=$('blocks').onchange=")
sub("$('limit').onchange=$('seed').onchange=", "$('seed').onchange=")
sub("$('start').onclick=", "$('energy').onchange=$('limit').onchange=()=>{$('budget').value='Manual';human=null;rows=[];reset()};$('start').onclick=")
sub('max=2000','max=4000')
sub('Math.min(2000','Math.min(4000')
sub('g.d=[x,y];g.path',"""if(g.blocks&&g.assist&&rocks.some(r=>r[0]==x&&r[1]==y)){$('note').textContent='Rock — move around it';return}
 g.d=[x,y];g.path""")
sub("label('FARM',1000,205", "label('HOME '+n+'/'+N,990,205")
sub('if(trail){',"""if(g.cmd?.route?.length){c.beginPath();c.strokeStyle='#fff9ad';c.lineWidth=5;c.moveTo(X(g.d[0]),Y(g.d[1]));for(let [rx,ry] of g.cmd.route)c.lineTo(X(rx),Y(ry));c.stroke()}
 if(trail){""")
sub("g.t?'Editing resets the mission. Right-click removes a starting position.'", "g.t?'Outside: '+(N-n)+' · Left: '+(g.max-g.t)+' s · Battery: '+g.energy")
sub('</style>',read('live.css')+'</style>')
sub('RL · Field simulator','<button onclick="document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()">⛶ Fullscreen</button>')
sub('<label>TRAINING SEED','<label>DDQN TARGET</label><select id=targetMode><option>Learned</option><option>Nearest</option></select><label>TRAINING SEED')
sub('<canvas id=field','<div id=meters><progress id=charge></progress><progress id=progress></progress></div><canvas id=field')
sub('<script>',"""<dialog id=report><div id=summary></div><button class=primary onclick="$('report').close();reset();begin()">Replay</button> <button onclick="$('report').close();$('shuffle').click()">New mission</button> <button onclick="$('report').close();compare()">Compare</button> <button onclick="$('report').close()">Close</button></dialog><script>const logs="""+json.dumps(w['logs'])+',ranks='+json.dumps(w['ranks'])+';')
sub('return Object.assign(createGame','return configure(Object.assign(createGame')
sub('corrections:0})}', 'corrections:0}))}')
sub('if(done(g)&&g.method','updateUI(g,N,n);if(done(g)&&g.method')
sub('<button onclick="finish()">','<button id=finish onclick="finish()">')
sub('<option value=10>', '<option selected value=10>')
sub('<option selected value=25>','<option value=25>')
span('let b=$(\'field\').getBoundingClientRect()', 'if(x<1||x>17',"""if(running)return;let b=$('field').getBoundingClientRect(),z=Math.min(b.width/23,b.height/15),x=Math.floor((e.clientX-b.left-b.width/2)/z+11.5),y=Math.floor((e.clientY-b.top-b.height/2)/z+7.5);""")
sub('g.path.forEach','g.path.slice(-36).forEach')
sub("rect(x+u-6,y+v-1,12,2,'#bceced')","c.save();c.translate(x+u,y+v);c.rotate(g.t*1.2);rect(-7,-1,14,2,'#bceced');c.restore()")
span('<p>Training return','<h2>Held-out','<div id=plots></div>')
span("let ctx=$('graph')","$('bench').innerHTML",'')
sub('Path assist OFF.', 'Smart = learned target + assist. NearestAssist = nearest + assist. Other rows: assist off.')
sub('reset();loop()',read('live.js')+';reset()')
sub("if(i==2)inspectQ();","document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',i==j));")
sub("if(i)running=false","if(i)running=false")
Path('index.html').write_text(s,encoding='utf8')
import extend
import upgrade
