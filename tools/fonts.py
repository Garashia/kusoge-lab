"""Subset the three OFL fonts to the characters this site actually uses.
usage: python tools/fonts.py <directory with the original TTFs from github.com/google/fonts>"""
import sys
from pathlib import Path
from fontTools import subset
root, src = Path(__file__).parent.parent, Path(sys.argv[1])
text = ''.join(p.read_text() for d in ('engine', 'scenes', 'assets') for p in (root / d).glob('*.js')) + (root / 'ARUARU.md').read_text() + (root / 'build.py').read_text()
kana = ''.join(map(chr, [*range(0x20, 0x7f), *range(0x3041, 0x3097), *range(0x30a1, 0x30fd), *range(0xff01, 0xff5f)])) + '、。・「」『』【】（）！？…ー〜▶▼▲◀●○◎★☆♪→←↑↓×÷％　'
for ttf, out in (('DotGothic16-Regular', 'DotGothic16'), ('DelaGothicOne-Regular', 'DelaGothicOne'), ('YuseiMagic-Regular', 'YuseiMagic')):
    opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['kern', 'palt']; opt.hinting = False
    font = subset.load_font(str(next(src.glob('*' + ttf + '.ttf'))), opt); s = subset.Subsetter(opt); s.populate(text=text + kana); s.subset(font)
    path = root / 'assets/fonts' / (out + '.woff2'); subset.save_font(font, str(path), opt); print(path.name, path.stat().st_size)
