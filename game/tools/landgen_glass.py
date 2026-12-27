# draws the two maps of the Glass Fields and prints them as rows for lands.js
import random,math,json,heapq
random.seed(7)
C0,R0,N=-8,-8,48
g={(c,r):' ' for r in range(R0,R0+N) for c in range(C0,C0+N)}
E=[(16,32,13,6),(31,27,7,7),(3,23,9,8),(16,13,13,8),(32,10,6,7),(-1,7,6,6),(16,0,9,5)]
for (c,r) in g:
    for x,y,a,b in E:
        w=math.sin(c*.8+r*.3)*.07+math.cos(r*.9-c*.4)*.07
        if ((c-x)/a)**2+((r-y)/b)**2<1+w:g[c,r]='.'
def put(c,r,t):
    if (c,r) in g:g[c,r]=t
for r in range(-7,-3):
    for c in range(C0,C0+N):put(c,r,' ')
# the chasm in the middle and the glass bridges over it
for r in (22,23,24,25):
    for c in range(11,24):put(c,r,' ')
for r in range(21,27):put(16,r,'y');put(17,r,'y')
for (c,r) in list(g):
    if g[c,r]=='.' and ((c-31)/4.6)**2+((r-27)/4.2)**2<1:g[c,r]='~'
    if g[c,r]=='.' and ((c+1)/2.6)**2+((r-6)/2.4)**2<1:g[c,r]='~'
DOOR=(16,-3);IN=(16,37)
for c in range(11,22):
    if c!=16:put(c,-3,'X')
put(*DOOR,'v');put(*IN,'^');put(15,37,'.');put(17,37,'.');put(16,36,'.')
def path(a,b,wide=1):
    q=[(0,a)];D={a:0};P={}
    while q:
        d,k=heapq.heappop(q)
        if k==b:break
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            n=(k[0]+dx,k[1]+dy)
            if g.get(n,' ') in ' ~X':continue
            e=d+(1 if g[n] in ':y' else 1.6+1.4*abs(math.sin(n[0]*.7+n[1]*.5)))
            if e<D.get(n,1e9):D[n]=e;P[n]=k;heapq.heappush(q,(e,n))
    k=b
    while k!=a:
        if g[k]=='.':g[k]=':'
        n=(k[0]+1,k[1])
        if wide and g.get(n)=='.':g[n]=':'
        k=P[k]
path((16,36),(16,27));path((16,20),(16,-1));path((16,-1),(16,-2));path((12,33),(3,24));path((3,24),(6,14));path((6,14),(16,11));path((22,31),(26,31),0);path((16,11),(31,10));path((3,20),(-1,10),0)
def near(c,r,ch,d=1):return any(g.get((c+x,r+y)) in ch for x in range(-d,d+1) for y in range(-d,d+1) if (x,y)!=(0,0))
depth=lambda r:1-(r+4)/41
for (c,r) in sorted(g,key=lambda k:(k[1],k[0])):
    if g[c,r]!='.' or near(c,r,':yv^'):continue
    p=random.random();d=depth(r)
    if p<.05+.13*d and not near(c,r,'k'):g[c,r]='k'
    elif p>.985-.04*(1-d):g[c,r]='p' if r>16 else 'k'
    elif p>.95:g[c,r]='o'
for r in (0,3,6):
    for c in (13,20):put(c,r,'c')
# everything open can be reached
S={IN};q=[IN]
while q:
    c,r=q.pop()
    for d in((1,0),(-1,0),(0,1),(0,-1)):
        n=(c+d[0],r+d[1])
        if n not in S and g.get(n,' ') not in ' ~koptcX':S.add(n);q.append(n)
for k in g:
    if g[k] in '.:y' and k not in S:g[k]='o' if g[k]=='.' else ' '
assert DOOR in S
F=[''.join(g[c,r] for c in range(C0,C0+N)) for r in range(R0,R0+N)]
# the cathedral: nave, two aisles, broken floor, the choir where she stands
h=[]
for r in range(31):
    row=''
    for c in range(21):
        x=abs(c-10);half=9 if 8<=r<=27 else 6 if r<8 else 3
        t='.' if x<=half and 2<=r<=29 else ' '
        if t=='.' and (x==half and r not in(28,29) or r==2):t='#'
        if t=='.' and x==5 and 9<=r<=26 and (r-9)%3==0:t='c'
        if t=='.' and x<=1 and r>=9:t=':'
        if t=='.' and x in(7,) and (r-9)%6==3 and 9<=r<=26:t='k'
        if r==29:t='^' if c==10 else (' ' if x<3 else ' ')
        if r==28 and x>=2:t='#' if x<=3 else ' '
        if r==8 and 6<x<9 or r==28 and 3<x<9:t='#'
        row+=t
    h.append(row)
for (c,r) in [(3,13),(4,13),(3,14),(16,20),(17,20),(17,21),(4,24)]:
    h[r]=h[r][:c]+' '+h[r][c+1:]
print(json.dumps({'fields':F,'church':h}))
if __name__=='__main__':
    import sys
    sys.stderr.write('\n'.join(F)+'\n\n'+'\n'.join(h)+'\n')
