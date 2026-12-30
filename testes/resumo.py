import json,statistics,pathlib
root=pathlib.Path(__file__).parent
for path in sorted(root.glob('*.jsonl')):
 rows=[json.loads(l) for l in path.read_text().splitlines() if l.endswith('}')]
 useful=[r for r in rows if not r.get('skip')]
 print(path.name,len(useful),'amostras',len(set(r['i'] for r in useful)),'trechos')
 print('quadros',sum(r.get('frames',r.get('total',0)) for r in useful),'erros',sum(len(r.get('errors',[])) for r in rows),'falhas',sum(r.get('collisions',r.get('invalid',0)) for r in useful))
 if useful and 'p95' in useful[0]:
  print('mediana do p95 por trecho',round(statistics.median(r['p95'] for r in useful),2),'ms')
  print('perdas de contexto',sum(r['loss'] for r in useful),'tempo',rows[-1]['elapsed'])
for path in sorted(root.glob('contato*.json')):
 rows=json.loads(path.read_text())
 print(path.name,len(rows),sum(r['failed'] for r in rows),'falhas')
 for k in ('outer','inner','wheel'):
  print(k,'mm, mediana das medianas',statistics.median(r['metric'][k][1] for r in rows),'pior',max(r['metric'][k][2] for r in rows))
