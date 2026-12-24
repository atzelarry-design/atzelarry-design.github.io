"""Baut die beiden Geschenk-Seiten (workmax/freundin, workmax/bruder) neu aus workmax/index.html.
So laden sie immer genau dieselben Teile wie die Hauptseite. Eigene Farbe, eigener Speicher, Auspacken am Anfang.
python3 tests/geschenk.py"""
import re
h=open('workmax/index.html',encoding='utf-8').read()
for name,farbe in (('freundin','#ff9d85'),('bruder','#8cc8ff')):
    t=h.replace('href="schrift.css"','href="../schrift.css"').replace('href="aussehen.css"','href="../aussehen.css"').replace('src="teile/','src="../teile/').replace('href="datenschutz.html"','href="../datenschutz.html"')
    t=t.replace('<body>\n','<body>\n<script>window.WM = {variante: "%s", basis: "../", farbe: "%s", geschenk: true};</script>\n'%(name,farbe),1)
    assert 'window.WM' in t and t.count('src="../teile/')==h.count('src="teile/')
    open('workmax/%s/index.html'%name,'w',encoding='utf-8').write(t)
    print(name,t.count('<script src='),'Teile')
