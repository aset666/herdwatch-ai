import farm,random,statistics,csv
from collections import defaultdict
with open('ablation.csv','w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['time_cost','seed','mean_seconds','success_rate'])
    for cost in (.05,0):
        for seed in farm.SEEDS:
            rng=random.Random(seed)
            q=defaultdict(lambda:[0.]*4)
            for ep in range(300):
                farm.run(rng.randrange(1000000),'Train',q,rng,max(.03,.7*(1-ep/250)),cost=cost)
            scores=[farm.run(m,'Q',q)[0] for m in range(1000000,1000050)]
            w.writerow([cost,seed,statistics.mean(r[1] for r in scores),statistics.mean(r[0]==5 for r in scores)])
