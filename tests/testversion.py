"""Baut die Testversionen aus workmax: eigener Speicher, keine Geschenk-Seiten.
python3 tests/testversion.py            nur test/taramax
python3 tests/testversion.py alle       nur test/taramax-alle (zum Weitergeben an alle)
python3 tests/testversion.py zwei       nur test/taramax-2 (fuer eine zweite Testperson; bleibt stehen, waehrend an der ersten gebaut wird)"""
import glob,re,shutil,os,sys
ZIEL,KURZ=('taramax-2','tmzwei') if 'zwei' in sys.argv[1:] else ('taramax-alle','tmalle') if 'alle' in sys.argv[1:] else ('taramax','tmtest')
ORT='test/'+ZIEL
shutil.rmtree(ORT,ignore_errors=True);shutil.copytree('workmax',ORT,ignore=shutil.ignore_patterns('freundin','bruder'));os.chdir(ORT)
for f in glob.glob('teile/*.js')+['sw.js']:
    t=open(f,encoding='utf-8').read().replace('"homework.','"%s.'%KURZ).replace('"workmax.','"%s.'%KURZ)
    t=re.sub(r'"workmax-(v\d+|daten-1|ohr|ton|airmy:|)"',r'"%s-\1"'%KURZ,t).replace('indexedDB.open("workmax-','indexedDB.open("%s-'%KURZ)
    if f=='sw.js': t=re.sub(r', "(freundin|bruder)/[^"]*"','',t.replace('"/workmax/"','"/%s/"'%ORT))
    t=re.sub(r'Atze(?:s)?(?:, \d+\.\d+\.\d{4})?:? ?','',t)          # keine Namen in oeffentlichen Kopien (stehen nur in Kommentaren)
    open(f,'w',encoding='utf-8').write(t)
h=open('index.html',encoding='utf-8').read().replace('<title>TARAMAX</title>','<title>TARAMAX Test</title><meta name="robots" content="noindex">').replace('title" content="TARAMAX"','title" content="TARAMAX Test"');open('index.html','w',encoding='utf-8').write(h)
m=open('manifest.webmanifest',encoding='utf-8').read().replace('"name": "TARAMAX", "short_name": "TARAMAX"','"name": "TARAMAX Test", "short_name": "TARAMAX Test"').replace('"/workmax/"','"/%s/"'%ORT);open('manifest.webmanifest','w',encoding='utf-8').write(m)
if ZIEL=='taramax-alle':          # die Fassung zum Weitergeben heisst einfach TARAMAX
    for f in ['index.html','manifest.webmanifest']:
        t=open(f,encoding='utf-8').read().replace('TARAMAX Test','TARAMAX');open(f,'w',encoding='utf-8').write(t)
