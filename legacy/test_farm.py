import unittest, random, json
from pathlib import Path
from farm import run, state, distance

class TestFarm(unittest.TestCase):
    def test_replay(self):
        self.assertEqual(run(5,'Random',rng=random.Random(4)),run(5,'Random',rng=random.Random(4)))
    def test_pressure(self):
        metrics,frames=run(42,'Greedy',record=True)
        self.assertEqual(metrics[0],5)
        for old,new in zip(frames,frames[1:]):
            for a,b in zip(old[1],new[1]):
                if a!=b:
                    self.assertEqual(tuple(2*v-u for v,u in zip(a,new[0])),b or (18,7))
        self.assertEqual(metrics[2],sum(distance(a[0],b[0]) for a,b in zip(frames,frames[1:])))
    def test_saved(self):
        q=json.loads(Path('q11.json').read_text())
        self.assertEqual(run(1000001,'Q',q)[0][0],5)
    def test_limit(self):
        self.assertLessEqual(run(3,'Random',rng=random.Random(1))[0][1],400)
