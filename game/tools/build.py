# Builds game.js and index.html from the source modules in this folder.
# v0.34 (answer 78): the game code goes into game.js; index.html is the short page shell that loads it.
import os
d=os.path.dirname(os.path.abspath(__file__))+'/'
js=''.join(open(d+f).read()+'\n' for f in ['head.js','mapdata.js','arenas.js','lands.js','art.js','art2.js','logic.js','art25.js','talents.js','gear55.js','art26.js','people.js','foes.js','oruun.js','finds.js','place-art.js','places.js','echoes.js','bosses.js','lands-art.js','classes.js','foecard.js','unpick.js','spells.js','pins.js','stride.js','journal.js','menus.js','ui11.js','world.js'])
px=open(d+'px.js').read()  # the pixel-art surface view lives in its own file and slots into world.js
assert js.count('/*@PX*/\n')==1
js=js.replace('/*@PX*/\n',px)
open(d+'game.js','w').write(js)
shell=open(d+'shell.html').read().replace('/*@MENUS*/',open(d+'menus.css').read())  # menus.css goes into the page
assert 'src="art-load.js"' in shell
open(d+'index.html','w').write(shell)
print('built',len(js),'bytes of game code; index.html',len(shell),'bytes')
