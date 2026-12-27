"""ARUARU.md (single source of truth) -> assets/data.js, index.html, lab/<slug>/index.html"""
from pathlib import Path
import html, json, re, sys

root = Path(__file__).parent
VERSION = '10'  # bump whenever engine/, scenes/ or assets/ change, so old caches are not reused
SITE = 'https://garashia.github.io/kusoge-lab/'
FIELDS = ('kind', 'title', 'game', 'story', 'pop', 'why', 'fix', 'source')

ledger = (root / 'ARUARU.md').read_text(encoding='utf-8')
cats, rows = [], []
for line in ledger.splitlines():
    if m := re.match(r'## \d\d — (.+)', line):
        cats.append(m[1].strip())
    elif re.match(r'\| \d{3} ', line):
        head, *cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if len(cells) != len(FIELDS):
            sys.exit(f'列の数が違います: {head} ({len(cells) + 1}列)')
        id_, slug = head.split()
        rows.append(dict(id=id_, slug=slug, cat=len(cats) - 1, **dict(zip(FIELDS, cells))))
sources = {k: [n, u] for k, n, u in re.findall(r'^- \*\*([KGT]\d)\*\* \[([^\]]+)\]\(([^)]+)\)', ledger, re.M)}
if [r['id'] for r in rows] != [f'{i:03}' for i in range(1, len(rows) + 1)]:
    sys.exit('IDが連番ではありません')

dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
(root / 'assets/data.js').write_text(f'window.CATALOG={dump(rows)};\nwindow.CATEGORIES={dump(cats)};\nwindow.SOURCES={dump(sources)};\n', encoding='utf-8')


def page(title, desc, base, main, scripts, image, url):
    e = html.escape
    tags = ''.join(f'<script src="{base}{s}?v={VERSION}" defer></script>' for s in scripts)
    return f'''<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#ffdd00">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{SITE}{image}">
<meta property="og:url" content="{SITE}{url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{base}assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="{base}assets/fonts/DelaGothicOne.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{base}assets/style.css?v={VERSION}">
</head>
<body>
{main}
<noscript><p class="noscript">この試遊台はJavaScriptで動いています。ブラウザーの設定で有効にしてください。</p></noscript>
{tags}
</body>
</html>
'''


(root / 'index.html').write_text(page(
    'KUSOGE LAB｜クソゲーあるある80本 試し遊び放題',
    'フリーズ、すり抜け、終わらないチュートリアル。「クソゲーあるある」を、80本の架空のゲームで本当に体験できます。',
    '', '<div id="app" data-root="./"></div>', ['assets/data.js', 'assets/site.js'], 'assets/ogp.png', ''), encoding='utf-8')
for r in rows:
    folder = root / 'lab' / r['slug']
    folder.mkdir(parents=True, exist_ok=True)
    engine = [f'engine/{n}.js' for n in ('core', 'sound', 'art', 'r3d', 'kits')]
    (folder / 'index.html').write_text(page(
        f'{r["title"]}｜KUSOGE LAB', f'クソゲーあるある No.{r["id"]}「{r["title"]}」を、架空のゲーム『{r["game"]}』で体験できます。',
        '../../', f'<div id="app" data-root="../../" data-case="{r["id"]}"></div>',
        ['assets/data.js', *engine, f'scenes/{r["cat"] + 1}.js', 'assets/controls.js', 'assets/site.js', 'assets/play.js'],
        f'assets/thumbs/{r["slug"]}.webp', f'lab/{r["slug"]}/'), encoding='utf-8')
(root / '.nojekyll').write_text('')
print('built', len(rows), 'pages /', len(cats), 'categories /', len(sources), 'sources')
