const assert=require('node:assert'),html=require('fs').readFileSync('index.html','utf8')
let frame,ctx=new Proxy({},{get:()=>()=>{}}),els={}
global.requestAnimationFrame=f=>frame=f
for(let [,id] of html.matchAll(/ id=(\w+)/g))els[id]={style:{},firstElementChild:{},getContext:()=>ctx,showModal(){},value:({policy:'DDQN',budget:'Auto',speed:10,seed:11,targetMode:'Learned',group:'On',assist:'On',blocks:'On'})[id]}
global.document={getElementById:id=>els[id],querySelectorAll:()=>[]}
eval(html.split('<script>')[1].split('</script>')[0]+`
for(let n of [1,5,17,32]){
 let a=[];for(let x=1;x<=17&&a.length<n;x++)for(let y=1;y<=13&&a.length<n;y++)if(maps[1][key([x,y])])a.push([x,y,a.length%5])
 edit(a);$('start').onclick();frame(105);assert.equal(game.t,1);$('start').onclick();frame(210);assert.equal(game.t,1);$('step').onclick();assert.equal(game.t,2);$('start').onclick()
 for(let i=3;i<4000&&running;i++)frame(i*105)
 console.log(n,game.t,game.a.filter(Boolean).length);assert(done(game)&&!game.a.some(Boolean));assert(game.reported)
}
compare()
for(let id of ['metrics','training','inspect','research','matrix'])els[id]??={showModal(){}}
$('batch').value=5;panel(0)
$('terrain').value=99;$('terrain').onchange();$('roam').value='Roaming';$('policy').value='DQN';reset();finish();panel(2)
for(let name of ['Rocky Valley','Forest Farm','Riverside Farm','Green Pasture','Kazakhstan Steppe','Custom']){
 $('land').value=name;$('roam').value='Wild';$('power').value='Fast';field();finish();assert(done(game));console.log(name,game.t)
}
$('roam').value='Standard';$('power').value='Dynamic';$('policy').value='DDQN';edit([[1,1,0],[1,12,2],[7,8,1],[6,6,0]])
$('energy').value=100;$('limit').value=800;$('energy').onchange()
finish();assert(game.charges>0);console.log('charges',game.charges)
;(async()=>{for(let kind of ['DQN','DDQN']){
 let result
 await new Function('postMessage',workerCode+';return onmessage({data:{seed:11,kind:"'+kind+'",episodes:180,gamma:.85,rate:.002}})')(d=>result=d.result)
 assert.deepStrictEqual(result.net,nets[11][kind].net)
 console.log(kind,'worker weights match')
}})()
`)
