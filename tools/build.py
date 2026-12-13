import os, shutil, json, re
import cairosvg
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(ROOT, 'src'); dist = os.path.join(ROOT, 'dist')
shutil.rmtree(dist, ignore_errors=True); os.makedirs(os.path.join(dist, 'icons'))
r = lambda f: open(os.path.join(src, f), encoding='utf-8').read()
order = ['i18n.js', 'lemma.js', 'texts.js', 'texts2.js', 'core.js', 'data.js', 'ui.js', 'ui2.js', 'session.js', 'main.js']
scripts = '\n'.join('/* ---- %s ---- */\n%s' % (f, r(f)) for f in order)
assert '</script' not in scripts.lower()
dict_txt = '\n'.join(r(f) for f in ['dict.txt', 'dict2.txt', 'dict3.txt', 'dict4.txt']); assert '</script' not in dict_txt.lower()
tpl = r('index.template.html')
CSP = ('<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; '
       'style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; connect-src \'self\'; media-src \'self\' blob: data:; '
       'font-src \'self\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'; frame-src \'none\'">')
def page(csp):
    out = tpl.replace('<!--CSP-->', CSP if csp else '')
    out = out.replace('/*STYLES*/', r('styles.css')).replace('/*DICT*/', dict_txt).replace('/*SCRIPTS*/', scripts)
    return out
open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(page(True))
shutil.copy(os.path.join(src, 'sw.js'), dist)
shutil.copy(os.path.join(src, 'manifest.webmanifest'), dist)
svg = r('icon.svg'); open(os.path.join(dist, 'icons', 'icon.svg'), 'w').write(svg)
for s in (192, 512):
    cairosvg.svg2png(bytestring=svg.encode(), write_to=os.path.join(dist, 'icons', 'icon-%d.png' % s), output_width=s, output_height=s)
mask = svg.replace('rx="112"', 'rx="0"')
cairosvg.svg2png(bytestring=mask.encode(), write_to=os.path.join(dist, 'icons', 'maskable-512.png'), output_width=512, output_height=512)
# preview page for hosted preview (no CSP meta, no service worker)
prev = page(False).replace('<link rel="manifest" href="manifest.webmanifest">', '').replace('<link rel="icon" href="icons/icon.svg" type="image/svg+xml">', '').replace('<link rel="apple-touch-icon" href="icons/icon-192.png">', '')
prev = prev.replace('<script>\n', '<script>window.EAP_NO_SW=true;\n', 1)
os.makedirs(os.path.join(ROOT, 'preview'), exist_ok=True)
open(os.path.join(ROOT, 'preview', 'index.html'), 'w', encoding='utf-8').write(prev)
print('built', os.path.getsize(os.path.join(dist, 'index.html')) // 1024, 'KB')
