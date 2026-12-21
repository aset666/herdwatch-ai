import json,csv
from pathlib import Path
from farm import SEEDS,run
def build(m=1000001):
    tables={s:json.loads(Path(f'q{s}.json').read_text()) for s in SEEDS}
    curves={}
    with open('training.csv') as f:
        for row in csv.DictReader(f):
            curves.setdefault(row['seed'],[]).append(float(row['reward']))
    demo=run(m,'Greedy',record=True)[1][0][1]
    source=Path('studio.html.in').read_text(encoding='utf8')
    Path('index.html').write_text(source.replace('PAYLOAD',json.dumps([tables,curves,demo,m])),encoding='utf8')
if __name__=='__main__':
    build()
