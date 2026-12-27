from pathlib import Path
import re,json,html
root=Path(__file__).parent
raw=(root/'ARUARU.md').read_text()
cats=['動作停止・永続化','物理・衝突・3D','操作・視点・入力','難易度・戦闘・経済','AI・NPC・クエスト','UI・テンポ・品質','性能・描画・通信','開発・QA・仕様']
rows=[]
for line in raw.splitlines():
 if re.match(r'^\| \d{3} ',line):
  idslug,kind,title,trigger,dev,source=[x.strip() for x in line.split('|')[1:-1]]
  id,slug=idslug.split()
  typ,priority=kind.split()
  row=dict(id=id,slug=slug,kind=typ,priority=priority,title=title,trigger=trigger,dev=dev,source=source,cat=(int(id)-1)//10,play=priority=='P0')
  rows.append(row)
(root/'assets/data.js').write_text('window.CATALOG='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\nwindow.CATEGORIES='+json.dumps(cats,ensure_ascii=False)+';')
def doc(title,path,body):
 return f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#10151b"><title>{html.escape(title)} | KUSOGE LAB</title><link rel="stylesheet" href="{path}assets/style.css?v=3"></head><body>{body}<script src="{path}assets/data.js"></script><script src="{path}assets/site.js?v=3"></script></body></html>'''
(root/'index.html').write_text(doc('クソゲー観測研究所','', '<main id="app" data-root="./"></main>'))
for r in rows:
 p=root/'lab'/r['slug'];p.mkdir(parents=True,exist_ok=True)
 (p/'index.html').write_text(doc(r['title'],'../../',f'<main id="app" data-root="../../" data-case="{r["id"]}"></main><script src="../../assets/controls.js?v=3" defer></script><script src="../../assets/game.js?v=3" defer></script>'))
(root/'.nojekyll').write_text('')
print('built',len(rows),'pages')
