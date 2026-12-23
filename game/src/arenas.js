/* ---------- v0.19: boss arenas. A demigod, a crowned champion or Oruun fights you in its own place, not on the map tiles around it.
   Each arena is its own small layer (MAPS.A_<key>), padded to the map size with empty void, so the renderer, line of sight,
   movement and the bot all work on it as on any layer. Walk up to the boss on the map, the fight loads its arena; when the
   fight ends you are back on the map where you stood. Ordinary monsters still fight on the map tiles.
   Layout characters: '.' ',' ':' three floors, '=' a raised ledge (high ground: ranged and magic +20% from it), '#' wall,
   '~' deep water, 'r' reeds (marsh), 'b' planks, props (solid): o rock, c column, i idol, t tree, p pine, g grave, x bramble,
   f fence, M mill, K kiln, C crystal, m mushroom. Markers (floor underneath): H hero, B boss, L lamp, P pool, k coals, R high rock, e ember shard, E echo pillar (v0.25).
   look: what each floor and prop is drawn as. lt: light (no day and night inside), sky: background and fog, lamp: the hero's lantern radius.
   Markers added since: N a reed bed on Corve's isle (v0.26), T a thorn wall (v0.27), Y a bell rope (v0.28), Q a storm cairn (v0.29), D a well shaft of daylight (v0.30), F a flagstone of the old road (v0.31), W an old standard (v0.32), G a glass pane (v0.33). */
const ARENAS={
 vessa:{name:'The Lamplit Mill Yard',line:'The mill turns with no wind. Two lamps burn in the yard, and the moths will not leave them.',
  lt:.5,sky:[.16,.12,.2],lamp:0,floor:{'.':'grass',',':'barley',':':'path'},side:'earth',
  rows:[
   '   #########   ',
   '  #p.,,M,,.p#  ',
   ' #p.,,,,,,,.p# ',
   '#t..,,:B:,,..t#',
   '#..L...:...L..#',
   '#f....:::....f#',
   '#..,,..:..,,..#',
   ' #f..,.H.,..f# ',
   '  #f.......f#  ',
   '   #########   ']},
 hob:{name:'The Drowned Mere',line:'Black water to the knee. Two pools in the reeds still run clean, and he knows where they are.',
  lt:.55,sky:[.07,.13,.11],lamp:0,floor:{'.':'marsh',',':'grass',':':'planks'},side:'earth',
  rows:[
   '   ~~~~~~~~~   ',
   '  ~~rr,,,rr~~  ',
   ' ~~r..,,,..r~~ ',
   '~~r.P..B..P..~~',
   '~r....:::....r~',
   '~,..r.:=:.r..,~',
   '~r....:::....r~',
   '~~r...,H,...r~~',
   ' ~~rr,,,,,rr~~ ',
   '   ~~~~~~~~~   ']},
 // v0.24: Maudie Cinder's own yard. Coals glow across the ash; she walks into them and they feed her. Two water butts stand by the walls
 cinder:{name:"The Old Kiln Yard",line:'Ash to the ankle and two kilns gone cold. One coal has been kept alive for forty years, and it has had children.',
  lt:.46,sky:[.2,.09,.05],lamp:3,floor:{'.':'path',',':'stone',':':'planks'},side:'cliff',
  rows:[
   '   #########   ',
   '  #o..K.K..o#  ',
   ' #o.,,,k,,,.o# ',
   '#...k,:B:,k...#',
   '#.P...:::...P.#',
   '#....,,:,,....#',
   '#o..k.:::.k..o#',
   ' #....,H,....# ',
   '  #f..,,,..f#  ',
   '   #########   ']},
 // v0.25: the Twin's quarry. Cut terraces (ledges: high ground for bow and spell) and four echo pillars the quarrymen never finished.
 // Whatever the Twin does twice, the second time the pillar beside you takes it, and cracks. E marks an echo pillar.
 twin:{name:'The Echo Quarry',line:'Four pillars the quarrymen never finished, and ledges cut for stone nobody came back for. Speak here and the quarry says it back, a moment late.',
  lt:.5,sky:[.07,.07,.09],lamp:4,floor:{'.':'quarry',',':'stone',':':'path'},side:'cavewall',deep:true,
  rows:[
   '   #########   ',
   '  #o..===..o#  ',
   ' #o.=.....=.o# ',
   '#..=...B...=..#',
   '#.E..,,:,,..E.#',
   '#....,:::,....#',
   '#=..E..:..E..=#',
   ' #=...,H,...=# ',
   '  #o.......o#  ',
   '   #########   ']},
// v0.26 (answer 4, ROADMAP D): Corve's isle. Open ground, deep water all round, and four stands of reed. He shoots from the far bank, and starts 6 tiles off, not 4: he is a bow, and the whole idea of him is that he is out of reach (see the report, 7 Dec: asked the director to confirm):
 // step into a reed bed and his shot loses you (no pin, and it lands 40% softer), but he poles round for the angle and that bed is trodden after.
 corve:{name:"The Huntsman's Isle",line:'A low island in black water, four stands of reed, and a hooded man on the far bank who has already seen you.',
  lt:.62,sky:[.1,.13,.14],lamp:0,floor:{'.':'marsh',',':'grass',':':'planks'},side:'earth',
  rows:[
   '   ~~~~~~~~~   ',
   '  ~~,,,B,,,~~  ',
   ' ~~,,.....,,~~ ',
   '~~,.N.,,,.N.,~~',
   '~~,...:::...,~~',
   '~,.,,.:=:.,,.,~',
   '~~,...:::...,~~',
   '~~,.N.,H,.N.,~~',
   ' ~~,,.....,,~~ ',
   '   ~~~~~~~~~   ']},
 // v0.27 (review 2, plan item 4): Brakka's hedge. Six thorn walls (T: solid, block sight). His Briar Coat grows only beside one, and he walks back
 // to one for it. Fire on him burns the walls beside him; a heavy swing at a hero who stands by a wall tears it out and lands at half.
 brakka:{name:'The Shut Gate',line:'A round lawn no one mows, and a hedge that has been waiting to be asked to leave.',
  lt:.62,sky:[.09,.13,.07],lamp:0,floor:{'.':'grass',',':'grass',':':'path'},side:'earth',
  rows:[
   '   #########   ',
   '  #t.x,,,x.t#  ',
   ' #..T.....T..# ',
   '#t.....B.....t#',
   '#..T...:...T..#',
   '#.....:::.....#',
   '#x.T...:...T.x#',
   ' #.....H.....# ',
   '  #t.,...,.t#  ',
   '   #########   ']},
 // v0.28 (review 2, plan item 4): Aldous's belfry. The chapel sank; the tower did not. Four bell ropes (Y: solid) still hang from the great bell over his head.
 // His toll carries two tiles in here, not one. Stand beside a rope when it falls and the tower's bell answers his: he reels and loses his next move. Each rope holds once.
 aldous:{name:'The Last Belfry',line:'The chapel went down into the marsh. The tower stayed up out of spite. Four ropes still hang from the great bell, and nobody has rung it in forty years.',
  lt:.42,sky:[.12,.1,.09],lamp:3.5,floor:{'.':'stone',',':'path',':':'planks'},side:'cliff',
  rows:[
   '   #########   ',
   '  #g.c...c.g#  ',
   ' #c....:....c# ',
   '#g..Y.:B:.Y..g#',
   '#....:::::....#',
   '#c...:::::...c#',
   '#..Y..:::..Y..#',
   ' #c....H....c# ',
   '  #g.c...c.g#  ',
   '   #########   ']},
 // v0.29 (review 2, plan item 4): Skarn's perch. A bare crag top above the valley, four storm cairns and ledges cut by the wind (Q: a cairn, solid).
 // A cairn hides you: his feathers and his lightning cannot find what they cannot see. From a ledge you see over the cairns, and so does he:
 // when you hide, he takes a ledge (answer 50: smarter, not bigger). The cairn in the middle stands between you at the start.
 skarn:{name:"Stormcrow's Perch",line:'The top of the crag, where the wind lives. Five cairns the shepherds built to find their way in cloud, and ledges the weather cut, two for him and two for you.',
  lt:.62,sky:[.11,.13,.18],lamp:2,floor:{'.':'stone',',':'grass',':':'path'},side:'cliff',
  rows:[
   '   #########   ',
   '  #o..,,,..o#  ',
   ' #o.=.....=.o# ',
   '#.....:B:.....#',
   '#.Q..=,:,=..Q.#',
   '#.....:Q:.....#',
   '#..Q..,:,..Q..#',
   ' #...=,H,=...# ',
   '  #o.......o#  ',
   '   #########   ']},
 // v0.30 (review 2, plan item 4): Mother Silk's well-bottom. Every well in Emberfall ends here, and four of them still let the day down (D: a shaft of light, not solid).
 // Her web cannot hold in daylight: stand in a shaft when she throws it and the light burns the thread (no bind, and it lands softer). Then she spins that well-mouth shut (answer 50).
 silk:{name:'The Well-Bottom',line:'Every well in Emberfall ends here, in her lap. Four still let the daylight down. She has been meaning to see to those.',
  lt:.4,sky:[.05,.05,.07],lamp:3,floor:{'.':'cave',',':'cave',':':'stone'},side:'cavewall',deep:true,
  rows:[
   '   #########   ',
   '  #C..~~~..C#  ',
   ' #m.,.....,.m# ',
   '#c..D..B..D..c#',
   '#....,:::,....#',
   '#m...:::::...m#',
   '#..D..:::..D..#',
   ' #c....H....c# ',
   '  #m.......m#  ',
   '   #########   ']},
 // v0.31 (review 2, plan item 4): Gorm's root crown. Every root in the valley knots into a crown down here; five flagstones of a road older than Emberfall
 // still lie in the soil (F: a flagstone, not solid). Nothing grows through cut stone: stand on one when he quakes and it lands at half. He learns:
 // after the first, his roots come up round the stone and drag you off it, toward him (answer 50: smarter, not bigger).
 gorm:{name:'The Root Crown',line:'Every root in the valley comes down here and knots into a crown. Five flagstones of a road older than Emberfall still lie in the soil. Nothing grows through cut stone.',
  lt:.44,sky:[.07,.05,.03],lamp:3,floor:{'.':'cave',',':'quarry',':':'path'},side:'cavewall',deep:true,
  rows:[
   '   #########   ',
   '  #t..m.m..t#  ',
   ' #t.,.....,.t# ',
   '#m..F..B..F..m#',
   '#....,:::,....#',
   '#t...::F::...t#',
   '#..F..:::..F..#',
   ' #m....H....m# ',
   '  #t.......t#  ',
   '   #########   ']},
 // v0.32 (review 2, plan item 4): the Rust Knight's last watch. Mud, old stakes and graves of a war nobody remembers; three standards still stand
 // (W: an old standard, not solid). He will not cut at his own colours: under one, your blade goes in through his riposte, once. Then he looks
 // closer and cuts it down, and after that he cuts down any standard you run to (answer 50). His shield turns arrows and spells while he waits.
 rust:{name:'The Last Watch',line:'Mud, old stakes, and three standards from a war nobody remembers. He still keeps them. He will not cut at his own colours.',
  lt:.48,sky:[.13,.1,.08],lamp:2,floor:{'.':'path',',':'grass',':':'stone'},side:'cliff',
  rows:[
   '   #########   ',
   '  #f.g...g.f#  ',
   ' #f..,,:,,..f# ',
   '#g..W..B..W..g#',
   '#....,:::,....#',
   '#o...,,:,,...o#',
   '#..f...W...f..#',
   ' #g...,H,...g# ',
   '  #f.......f#  ',
   '   #########   ']},
 // v0.33 (review 2, plan item 4, the last arena): Nhal's Glass Cathedral. Crystal grown into a nave, and four tall panes of old glass (G: a pane, solid).
 // In here her prism catches whatever you strike with as she raises it, not only spells, and throws it back (answer 50: she reads you).
 // A pane beside you takes the throw-back once and bursts; your blow goes through.
 nhal:{name:'The Glass Cathedral',line:'A nave that grew out of crystal instead of being built. Four tall panes still stand in it, and every one of them shows you a little wrong.',
  lt:.56,sky:[.1,.08,.17],lamp:3,floor:{'.':'stone',',':'quarry',':':'path'},side:'cliff',
  rows:[
   '   #########   ',
   '  #C.c...c.C#  ',
   ' #C.,,,:,,,.C# ',
   '#c..G..B..G..c#',
   '#....,:::,....#',
   '#C...,,:,,...C#',
   '#..G..:::..G..#',
   ' #c....H....c# ',
   '  #C.......C#  ',
   '   #########   ']},
 oruun:{name:"Oruun's Bed",line:'The lake is his pillow. The stones here are warm, and something under them breathes.',
  lt:.6,sky:[.05,.03,.09],lamp:4,floor:{'.':'starfloor',',':'starvein',':':'starfloor'},side:'cliff',god:true,
  rows:[
   '    ~~~~~~~    ',
   '  ~~~~~~~~~~~  ',
   ' ~~c.......c~~ ',
   '~~..i..B..i..~~',
   '~...=.....=...~',
   '~c.....,.....c~',
   '~~..,,,,,,,..~~',
   ' ~~i..,H,..i~~ ',
   '  ~~~.....~~~  ',
   '    ~~~~~~~    ']},
 ring:{name:'The Standing Stones',line:'An old ring of stones on a hill nobody farms. The ground remembers older fights.',
  lt:.8,sky:[.11,.13,.18],lamp:0,floor:{'.':'grass',',':'grass',':':'path'},side:'cliff',
  rows:[
   '   #########   ',
   '  #t.c...c.t#  ',
   ' #c.........c# ',
   '#t..==.B.==..t#',
   '#.....:::.....#',
   '#c..o.:.:.o..c#',
   '#.....:::.....#',
   ' #c....H....c# ',
   '  #t.c...c.t#  ',
   '   #########   ']},
 hall:{name:'The Deep Hall',line:'A hall cut before the valley had a name. Crystal light, and your own breath loud in it.',
  lt:.42,sky:[.03,.03,.05],lamp:5,floor:{'.':'cave',',':'cave',':':'cave'},side:'cavewall',deep:true,
  rows:[
   '   #########   ',
   '  #C..c.c..C#  ',
   ' #m.........m# ',
   '#c...==B==...c#',
   '#.....,,,.....#',
   '#C..~..,..~..C#',
   '#.....,,,.....#',
   ' #m....H....m# ',
   '  #c.......c#  ',
   '   #########   ']},
 den:{name:"A champion's den",line:'Picked bones and old fires. It has been king of this corner for a long time.',
  lt:.62,sky:[.14,.1,.08],lamp:3,floor:{'.':'quarry',',':'path',':':'path'},side:'cliff',
  rows:[
   '   #########   ',
   '  #o.g...g.o#  ',
   ' #x.........x# ',
   '#o...k.B.k...o#',
   '#.....,,,.....#',
   '#g.R..,e,..R.g#',
   '#.....,,,.....#',
   ' #x....H....x# ',
   '  #o.g...g.o#  ',
   '   #########   ']}
};
// which arena each boss fights in. Bosses without their own arena yet use the arena of their kind (see ROADMAP: one more each run)
const arenaKey=key=>{const e=EN[key];if(ARENAS[key])return key;if(e.boss)return 'oruun';if(e.champ)return 'den';const n=NODES.find(n=>n.enemy===key);return n&&n.L==='d'?'hall':'ring';};
const ARENAHG={};
function buildArenas(){ // called from logic.js once W and HH exist
  for(const k in ARENAS){const A=ARENAS[k],L='A_'+k,h=A.rows.length,w=A.rows[0].length,oc=16-(w>>1),or=16-(h>>1),grid=[];
    A.L=L;A.feat=[];A.ar=Math.max(w,h);A.ax=16;A.az=16;
    for(let r=LO;r<HI;r++){let row='';for(let c=LO;c<HI;c++){const i=c-oc,j=r-or;let t=(i>=0&&j>=0&&i<w&&j<h)?A.rows[j][i]||' ':' ';
      if(t==='H'){A.hero=[c,r];t='.';}else if(t==='B'){A.boss=[c,r];t='.';}
      else if('LPkReENTYQDFWG'.includes(t)){A.feat.push({k:{L:'lamp',P:'pool',k:'coals',R:'rock',e:'shard',E:'pillar',N:'reeds',T:'hedge',Y:'rope',Q:'cairn',D:'shaft',F:'flag',W:'colours',G:'pane'}[t],c,r});t='.';} // v0.26: N a reed bed
      row+=t;}grid.push(row);}
    MAPS[L]=grid;
    const H=ARENAHG[L]=new Float32Array(W*HH);
    for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){const t=grid[r-LO][c-LO],n=(c*7+r*13)%3;H[kAt(c,r)]=t===' '?-3.2:t==='#'?1.3+n*.3:t==='~'?-.45:t==='='?.6:0;}
  }
}
const isArenaL=L=>!!L&&L[0]==='A';
const arenaOfL=L=>ARENAS[L.slice(2)];
