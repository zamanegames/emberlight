# builds talents.js from the design data (tree.js, the same file as in ideas/004-talents-and-builds/) plus the rules in talents-rules.js
s=open('tree.js').read()
i=s.index('const NEED=11');j=s.index('const N={},E=[]');sides=s[i:j].replace('const SIDES=','const TSIDE=').replace('const NEED=','const TNEED=')
geo=s[j:s.index('/* the two great talents of a side')]
geo=geo.replace('SIDES','TSIDE').replace('const N={},E=[];const link','const TN={},TE=[];const tlink').replace('const add=','const tadd=').replace('const P=(a,r)','const TP=(a,r)').replace(',D=Math.PI',',TD=Math.PI')
import re
geo=re.sub(r'\bN\[','TN[',geo);geo=re.sub(r'\bE\.push','TE.push',geo);geo=re.sub(r'(?<![\w.])link\(','tlink(',geo);geo=re.sub(r'(?<![\w.])add\(','tadd(',geo);geo=re.sub(r'(?<![\w.])P\(','TP(',geo);geo=re.sub(r'\*D\b','*TD',geo)
open('talents.js','w').write(open('talents-head.txt').read()+sides+'{\n}\n'.replace('{\n}\n','')+geo+open('talents-rules.js').read())
