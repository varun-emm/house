# Joins src/ into one index.html. Run: python3 build.py
import re
s = 'src/'
js = '\n'.join(open(s + f).read() for f in ['1_sim.js', '2_ravens.js', '3_models.js', '4_view.js', '5_ui.js', '6_main.js'])
sig = '<svg class="sig s-blostron" viewBox="0 0 100 100" aria-hidden="true"><use href="#s-blostron"/></svg>'
h = open(s + 'index.html').read()
h = re.sub(r'<meta name="claude:search" content="([^"]*)">', r'<meta name="description" content="\1">', h)
h = h.replace('<link rel="stylesheet" href="https://fonts', """<meta name="theme-color" content="#312b85">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Blostron">
<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" type="image/png" href="icon-180.png"><link rel="manifest" href="manifest.webmanifest">
<script>window.SITE=1</script>
<link rel="stylesheet" href="https://fonts""", 1)
h = h.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js', 'three.min.js')
h = h.replace('__SVG__', open(s + 'icons.svg').read()).replace('__SIG__', sig).replace('__JS__', js)
open('index.html', 'w').write(h)
print('index.html', len(h))
