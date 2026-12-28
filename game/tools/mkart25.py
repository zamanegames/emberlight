# makes art25.js from ChatGPT's two lists of batch 25 (art/source/batch-25/). Usage: python3 mkart25.py FOLDER
import json,sys
d=sys.argv[1]+'/';a=json.load(open(d+'Emberlight-25A.json'));b=json.load(open(d+'Emberlight-25B.json'))
A={s['slot']:[s['x'],s['y'],s['width'],s['height']] for s in a['sprites']}
B={s['slot'].replace('flame-cut','sig').replace('three-seals','sig').replace('vanish','sig'):[s['x'],s['y']] for s in b['sprites']}
H={s['slot'].split('/')[-1]:s['hands'] for s in b['sprites'] if s.get('hands')}
j=lambda o:json.dumps(o,separators=(',',':'))
open('art25.js','w').write('/* Batch 25 (ChatGPT, approved by the director 28 Dec 2026): the talent tree (px/b25a.png) and Rogue, Battlemage, Sentinel (px/b25b.png).\n   The three lists are made by mkart25.py from art/source/batch-25/; the rest is in art25-rules.js. Do not edit art25.js by hand. */\nconst A25='+j(A)+';\nconst B25='+j(B)+';\nconst HANDS25='+j(H)+';\n'+open('art25-rules.js').read())
