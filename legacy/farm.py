"""HerdWatch: macro-actions for a single drone. Python 3.10+."""
import random, math, json, csv, statistics, sys, webbrowser
from pathlib import Path
from collections import defaultdict

GATE = (18, 7)
D = [(1,0),(-1,0),(0,1),(0,-1)]
KINDS = ['Cattle','Sheep','Horse','Goat','Camel']
SEEDS = [11,22,33,44,55]
LIMIT = 400

def distance(a,b=GATE):
    return sum(abs(x-y) for x,y in zip(a,b))

def state(p):
    return str((min(2,18-p[0]),max(-2,min(2,7-p[1]))))

def best(q,s):
    return max(range(4),key=q.get(s,[0]*4).__getitem__)

def run(seed, policy, q=None, rng=None, eps=0, record=False, cost=.05):
    layout=random.Random(seed)
    animals=layout.sample([(x,y) for x in range(2,14) for y in range(2,13)],5)
    drone=(18,6)
    ticks=travel=blocked=0
    total=0
    frames=[]
    def snap():
        if record:
            frames.append([drone,animals.copy(),ticks,travel,round(total,2)])
    snap()
    while any(animals) and ticks<LIMIT:
        i=min((j for j,p in enumerate(animals) if p),key=lambda j:distance(drone,animals[j]))
        p=animals[i]
        s=state(p)
        if policy=='Random' or (policy=='Train' and rng.random()<eps):
            a=rng.randrange(4)
        elif policy=='Greedy':
            a=0 if p[0]<17 or p[1]==7 else (2 if p[1]<7 else 3)
        else:
            a=best(q,s)
        dx,dy=D[a]
        # Fly above the field; only emit pressure at the selected position.
        tx,ty=p[0]-dx,p[1]-dy
        start=ticks
        while drone!=(tx,ty) and ticks<LIMIT:
            x,y=drone
            drone=(x+(tx>x)-(tx<x),y) if x!=tx else (x,y+(ty>y)-(ty<y))
            ticks+=1
            travel+=1
            snap()
        reward=-cost*(ticks-start)
        if ticks<LIMIT:
            ticks+=1
            reward-=cost
            dest=p[0]+dx,p[1]+dy
            if dest==GATE:
                animals[i]=None
                reward+=12
            elif 1<=dest[0]<=17 and 1<=dest[1]<=13:
                animals[i]=dest
                reward+=distance(p)-distance(dest)
            else:
                blocked+=1
                reward-=2
        total+=reward
        snap()
        if policy=='Train':
            # Each animal is a local subtask; delivery ends its return.
            target=reward
            if animals[i] and ticks<LIMIT:
                target+=0.92*max(q[state(animals[i])])
            q[s][a]+=0.15*(target-q[s][a])
    return [animals.count(None),ticks,travel,blocked,round(total,3)],frames

def experiment():
    rows=[]
    history=[]
    for seed in SEEDS:
        q=defaultdict(lambda:[0.]*4)
        rng=random.Random(seed)
        for ep in range(300):
            metrics,_=run(rng.randrange(1000000),'Train',q,rng,max(.03,.7*(1-ep/250)))
            history.append([seed,ep+1,*metrics])
        Path(f'q{seed}.json').write_text(json.dumps(q,indent=2))
        for method in ['Random','Greedy','Q']:
            for m in range(1000000,1000050):
                stats,_=run(m,method,q,random.Random(seed*10000000+m))
                rows.append([method,seed,m,*stats])
    for name,header,data in [('training','seed episode',history),('scores','policy seed map',rows)]:
        with open(name+'.csv','w',newline='') as f:
            w=csv.writer(f)
            w.writerow((header+' returned ticks meters blocked reward').split())
            w.writerows(data)
    lines=['|Policy|Returned /5|Success %|Ticks incl. failures|Meters|Blocked|Reward|','|---|---|---|---|---|---|---|']
    for method in ['Random','Greedy','Q']:
        groups=[[r[3:] for r in rows if r[:2]==[method,k]] for k in SEEDS]
        values=[]
        for j in [0,-1,1,2,3,4]:
            means=[statistics.mean(100*(r[0]==5) if j==-1 else r[j] for r in g) for g in groups]
            values.append(f'{statistics.mean(means):.2f} ± {statistics.stdev(means):.2f}')
        lines.append('|'+method+'|'+'|'.join(values)+'|')
    print(*lines,sep='\n')
    Path('results.md').write_text('\n'.join(lines),encoding='utf8')

def demo(m=1000001,seed=11):
    q=json.loads(Path(f'q{seed}.json').read_text())
    data={k:run(m,k,q,random.Random(seed*10000000+m),record=True)[1] for k in ['Q','Greedy','Random']}
    from build import build
    build(m)
    return data

if __name__=='__main__':
    if 'train' in sys.argv:
        experiment()
    else:
        demo(int(sys.argv[1]) if len(sys.argv)>1 else 1000001)
        webbrowser.open(Path('index.html').resolve().as_uri())
