const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const SAVE='oruun-save-v23',OLDSAVES=['oruun-save-v22','oruun-save-v21','oruun-save-v20','oruun-save-v19','oruun-save-v18','oruun-save-v17','oruun-save-v16','oruun-save-v15','oruun-save-v14','oruun-save-v13']; // v0.14: older saves still load (fixSave upgrades them). v0.19: look, name, bestiary. v0.20: one Stir, talent web, village stores. v0.21: Emberfall's buildings (S.bld), tonics become potions. v0.22: guards on the watch (S.guards). v0.31: guards can die (S.flags.fallen, S.flags.empty)
const loadSave=()=>{for(const k of [SAVE].concat(OLDSAVES)){try{const d=JSON.parse(localStorage.getItem(k));if(d&&d.dream)return d;}catch(e){}}return null;};

/* ---------- sound: everything is synthesised, there are no audio files ---------- */
const audio=(()=>{
  let ctx=null,master,music,an,nbuf,on=true,mode='calm',stir=.2,nextT=0,beat=0;
  try{on=localStorage.getItem('oruun-sound')!=='off';}catch(e){}
  function unlock(){
    if(ctx){if(ctx.state==='suspended')ctx.resume();return;}
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      ctx=new AC();master=ctx.createGain();master.gain.value=on?.7:0;an=ctx.createAnalyser();an.fftSize=1024;master.connect(an);an.connect(ctx.destination);
      music=ctx.createGain();music.gain.value=.5;music.connect(master);
      nbuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      nextT=ctx.currentTime+.15;setInterval(schedule,110);
    }catch(e){ctx=null;}
  }
  function tone(f,t,dur,type,vol,to,dest,att){
    const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(att||.008));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+dur+.05);
  }
  function noise(t,dur,vol,f0,f1,q,type,dest){
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=nbuf;s.loop=true;
    f.type=type||'bandpass';f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q||1;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(dest||master);s.start(t,Math.random()*.5);s.stop(t+dur+.05);
  }
  const SFX={
    ui(t){tone(660,t,.06,'triangle',.12);},
    step(t){noise(t,.05,.1,500+Math.random()*300,200,1.5);},
    // v0.10: footsteps that sound like the ground: soft grass, crunching path, rustling barley, splashing water, clicking stone, hollow planks
    st_grass(t){noise(t,.07,.09,380+Math.random()*120,160,1.2,'lowpass');noise(t+.01,.04,.03,2600,1800,2);},
    st_path(t){noise(t,.06,.12,1400+Math.random()*500,600,1.4);noise(t+.025,.04,.06,2400+Math.random()*600,0,3);},
    st_barley(t){for(let i=0;i<3;i++)noise(t+i*.022,.05,.05,3200+Math.random()*1800,0,2.5);noise(t,.07,.05,500,250,1.2,'lowpass');},
    st_water(t){noise(t,.16,.13,900+Math.random()*300,2600,2.5);tone(420+Math.random()*120,t+.02,.09,'sine',.05,900);},
    st_marsh(t){noise(t,.12,.12,300,700,2,'lowpass');tone(160,t+.03,.1,'sine',.06,260);},
    st_stone(t){noise(t,.03,.12,2600+Math.random()*700,1500,3);tone(1900+Math.random()*300,t,.03,'triangle',.03);},
    st_planks(t){tone(190+Math.random()*30,t,.09,'triangle',.12,140);noise(t,.04,.06,900,400,2);},
    wipe(t){noise(t,.32,.18,300,3200,.9);tone(80,t,.3,'sine',.2,160);}, // v0.11: fight intros
    intro(t){[0,.09,.18].forEach((d,i)=>tone([196,247,294][i],t+d,.35,'square',.05));noise(t,.5,.12,800,5000,.7,'highpass');},
    vs(t){noise(t,.05,.6,5000,2000,1);tone(70,t,.7,'sine',.8,30);noise(t+.02,.5,.35,900,80,.7,'lowpass');tone(392,t+.05,.9,'triangle',.08);tone(587,t+.05,.9,'triangle',.06);},
    fall(t){tone(196,t,1.1,'triangle',.18,49);tone(294,t+.05,1,'sine',.08,73);noise(t+.42,.3,.5,600,60,.7,'lowpass');tone(62,t+.42,.5,'sine',.55,30); // v0.10: the hero falls
      [880,698,587,440].forEach((f,i)=>tone(f,t+.75+i*.16,.7,'sine',.035));},
    lunge(t){noise(t,.12,.14,400,1800,1);},
    w_melee(t){noise(t,.17,.16,260,2600,1.3);tone(2400,t+.12,.06,'triangle',.05);}, // v0.09: wind-ups per weapon and the foe's tell
    w_ranged(t){tone(170,t,.17,'sawtooth',.045,260);noise(t,.15,.05,1100,1900,6);tone(1320,t+.16,.05,'triangle',.07,440);},
    w_magic(t){tone(523,t,.2,'sine',.08,1046);tone(784,t+.02,.2,'triangle',.05,1568);noise(t,.18,.05,3000,6000,4);},
    tell(t){tone(988,t,.07,'square',.035);tone(110,t,.3,'sawtooth',.08,72);noise(t,.28,.14,320,160,2,'lowpass');},
    hit(t){noise(t,.025,.55,4200,1800,1.2);noise(t,.16,.5,1200,160,.8);tone(140,t,.2,'sine',.65,40);tone(70,t,.12,'square',.08,40);},
    crit(t){noise(t,.04,.6,6000,2500,1);tone(95,t,.42,'sine',.75,28);noise(t+.02,.35,.35,700,70,.7,'lowpass');tone(1760,t,.12,'triangle',.06,880);},
    coins(t){for(let i=0;i<5;i++){const u=t+.35+i*.07;tone(1568+i*90,u,.09,'square',.035);tone(2093+i*120,u+.02,.12,'sine',.05);}},
    lvlup(t){[523.25,659.25,783.99,1046.5].forEach((f,i)=>{tone(f,t+i*.09,.5,'triangle',.13);tone(f*2,t+i*.09,.25,'sine',.04);});[1046.5,1318.5,1568].forEach(f=>tone(f,t+.4,1.1,'sine',.07,0,undefined,.05));},
    block(t){tone(880,t,.12,'triangle',.3,620);noise(t,.07,.25,3000,1500,2);},
    miss(t){noise(t,.22,.22,300,2400,1.2);},
    guard(t){tone(520,t,.2,'triangle',.22);tone(780,t+.04,.22,'triangle',.18);},
    heal(t){[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.06,.25,'sine',.16));},
    dust(t){noise(t,.6,.22,1800,500,.6,'lowpass');},
    thorns(t){for(let i=0;i<5;i++)tone(900+i*260,t+i*.03,.07,'sawtooth',.1,300);},
    tide(t){noise(t,.6,.3,200,1400,1.5,'lowpass');tone(180,t,.5,'sine',.2,90);},
    sleep(t){tone(660,t,.9,'sine',.2,220);tone(663,t,.9,'sine',.15,222);},
    stir(t){tone(233,t,.5,'sine',.12);tone(247,t,.5,'sine',.12);},
    bellup(t){tone(196,t,.5,'sine',.2,262);noise(t,.3,.08,600,1200,2);},
    bell(t){[1,2.76,5.4,8.93].forEach((m,i)=>tone(196*m,t+.24,2.2/(i+1),'sine',.34/(i+1)));tone(55,t+.24,.5,'sine',.6,30);noise(t+.24,.2,.4,800,150,.7);},
    storm(t){noise(t,.09,.7,6000,2000,.5,'highpass');noise(t+.05,.9,.45,400,60,.7,'lowpass');},
    kindle(t){for(let i=0;i<7;i++)noise(t+i*.05+Math.random()*.02,.04,.2,2500+Math.random()*2500,0,3);tone(140,t,.4,'sawtooth',.08,70);},
    burn(t){for(let i=0;i<4;i++)noise(t+i*.04,.04,.18,3000+Math.random()*2000,0,3);},
    boom(t){noise(t,.7,.7,900,60,.6,'lowpass');tone(90,t,.6,'sine',.6,30);},
    stun(t){[1320,1100,1320,1100].forEach((f,i)=>tone(f,t+i*.07,.08,'square',.06));},
    echo(t){[0,.14,.28].forEach((d,i)=>tone(740,t+d,.14,'sine',.2/(i+1)));},
    die(t){noise(t,.05,.5,3000,800,1);tone(220,t,.5,'square',.06,40);tone(330,t,.8,'triangle',.25,55);noise(t,.7,.3,1400,90,.8,'lowpass');},
    chest(t){[392,494,587,784].forEach((f,i)=>tone(f,t+i*.08,.3,'triangle',.18));},
    crack(t){noise(t,.05,.45,3800,1600,2);[2200,1700,2600].forEach((f,i)=>tone(f+Math.random()*200,t+.02+i*.035,.05,'triangle',.07));noise(t+.04,.18,.2,600,180,1,'lowpass');}, // v0.13: a shell plate breaks
    frenzy(t){tone(1250,t,.32,'sawtooth',.07,1900);tone(1310,t+.02,.3,'square',.04,2100);noise(t,.35,.2,1500,3800,2);tone(90,t,.4,'sawtooth',.12,60);}, // v0.13: a frenzied one turns savage
    h_crush(t){tone(90,t,.28,'sine',.5,40);noise(t,.22,.4,700,120,.8,'lowpass');noise(t+.03,.1,.12,2400,900,2);}, // v0.18: each damage type lands with its own sound
    h_water(t){noise(t,.25,.22,1400,3800,2.2);tone(620,t+.02,.12,'sine',.07,1240);tone(880,t+.07,.1,'sine',.05,1760);noise(t+.08,.18,.08,5000,2400,3,'highpass');},
    stagger(t){tone(330,t,.12,'triangle',.08,220);tone(262,t+.1,.16,'triangle',.07,175);noise(t,.1,.08,900,400,1.5);},
    combo(t){tone(587,t,.16,'triangle',.1,880);tone(880,t+.07,.22,'triangle',.09,1320);noise(t,.2,.18,1200,4200,1.2);tone(1760,t+.12,.25,'sine',.05);}, // v0.17: a hybrid combo rings two notes
    opening(t){tone(1568,t,.08,'square',.05);tone(2093,t+.05,.25,'sine',.07,2637);noise(t,.16,.18,5200,2200,3,'highpass');}, // v0.23: the four bonuses each ring their own way
    high(t){[784,1175].forEach((f,i)=>tone(f,t+i*.06,.3,'triangle',.06));noise(t,.3,.1,2200,5200,2,'highpass');},
    charge(t){tone(110,t,.25,'sawtooth',.12,220);noise(t,.2,.3,600,2400,1.1);tone(660,t+.08,.18,'square',.04,880);},
    deadeye(t){tone(2637,t,.08,'sine',.08);noise(t,.18,.14,5000,1800,3,'highpass');tone(1318,t+.05,.2,'triangle',.06,1975);},
    rally(t){tone(73,t,.5,'sawtooth',.14,110);noise(t,.4,.2,300,1200,1,'lowpass');[392,494,587,784].forEach((f,i)=>tone(f,t+.12+i*.07,.4,'square',.035));},
    // v0.20: the talent web's rules each ring their own way
    backstab(t){noise(t,.06,.4,4200,1800,2);tone(150,t+.02,.25,'sawtooth',.12,60);tone(1175,t+.05,.12,'triangle',.07,1568);},
    sigil(t){[1318,1760,2349].forEach((f,i)=>tone(f,t+i*.05,.3,'sine',.06));noise(t,.25,.08,6000,3000,4,'highpass');},
    spellbound(t){tone(1320,t,.14,'triangle',.07,440);tone(660,t+.04,.3,'sine',.08,1320);noise(t,.2,.1,3000,6000,3);},
    forge(t){tone(98,t,.35,'sawtooth',.1,130);noise(t,.3,.18,800,2600,1.2);[784,988].forEach((f,i)=>tone(f,t+.1+i*.08,.3,'triangle',.05));},
    shadowstep(t){noise(t,.25,.2,3000,400,1.5);tone(440,t,.25,'sine',.05,220);tone(330,t+.08,.3,'sine',.04,165);},
    learn(t){[392,523,659].forEach((f,i)=>tone(f,t+i*.06,.4,'triangle',.08));tone(1046,t+.2,.6,'sine',.05);},
    tsel(t){tone(880,t,.05,'triangle',.08);tone(1320,t+.03,.06,'sine',.04);},
    stepup(t){[220,277,330].forEach((f,i)=>tone(f,t+i*.12,.9,'sawtooth',.045,f*.98));tone(55,t,1.2,'sine',.4,41);noise(t,.9,.2,300,90,.8,'lowpass');}, // the Stir climbs a step
    stepdown(t){[659,523,440].forEach((f,i)=>tone(f,t+i*.1,.6,'sine',.06));},
    dawn(t){[523,659,784].forEach((f,i)=>tone(f,t+i*.14,.8,'sine',.05));},
    raid(t){for(let i=0;i<7;i++)noise(t+i*.055,.05,.07,1800+Math.random()*900,700,2.2);tone(196,t+.42,.5,'triangle',.07,174);tone(233,t+.42,.5,'sine',.04,207);}, // v0.75: a flight of moths lifts at dusk (an effect, not music)
    spoil(t){noise(t,.09,.14,320,120,1.4,'lowpass');noise(t+.08,.6,.05,4200,2400,1.2);tone(147,t+.05,.4,'sine',.06,110);}, // v0.75: a sack of flour spoiled
    held(t){[523,659].forEach((f,i)=>tone(f,t+i*.14,.5,'sine',.045));tone(116,t+.3,1.1,'sine',.14,98);tone(123,t+.3,1.1,'sine',.08,104);}, // v0.74: dawn comes, but the broken seals hold the Stir
    night(t){tone(147,t,1.2,'sine',.1,110);tone(156,t,1.2,'sine',.06,117);},
    cart(t){for(let i=0;i<4;i++)tone(180+i*20,t+i*.12,.1,'triangle',.08,140);noise(t,.5,.08,900,300,1);},
    build(t){[0,.15,.3].forEach(d=>{noise(t+d,.05,.35,1800,600,2);tone(150,t+d,.12,'triangle',.2,90);});[523,659,784].forEach((f,i)=>tone(f,t+.5+i*.08,.45,'triangle',.06));}, // v0.21: something goes up in Emberfall
    clash(t){noise(t,.03,.4,5200,2600,3);tone(1480,t,.18,'triangle',.07,1320);tone(2210,t+.01,.12,'sine',.04);noise(t+.02,.12,.12,900,300,1.2);}, // v0.22: a guard's spear meets a Nightmare
    guardfall(t){noise(t,.06,.35,1400,400,1.2);tone(220,t,.5,'sine',.22,110);[392,330,262].forEach((f,i)=>tone(f,t+.25+i*.22,.5,'triangle',.05));}, // v0.31: a guard of the watch falls (an effect, not music)
    stonehold(t){noise(t,.05,.5,600,200,1);tone(98,t,.4,'sine',.4,70);tone(1320,t+.06,.25,'triangle',.05,1250);noise(t+.1,.25,.12,3000,1500,2,'bandpass');}, // v0.31: the old stone takes Gorm's quake
    aim(t){tone(330,t,.35,'triangle',.06,520);noise(t,.3,.05,1800,3200,4,'bandpass');tone(1046,t+.3,.08,'sine',.05);}, // v0.32: the Ranger draws a bead (a bow creaks taut)
    plant(t){noise(t,.04,.3,700,300,1);tone(110,t,.2,'sine',.25,80);}, // v0.32: the Warrior plants his feet
    stand(t){noise(t,.03,.4,4200,2200,3);tone(196,t,.18,'square',.08,150);noise(t+.05,.08,.3,900,400,1.5);tone(880,t+.02,.15,'triangle',.06,820);}, // v0.32: stand fast: haft meets blade, and an answer
    foresee(t){[784,988,1318].forEach((f,i)=>tone(f,t+i*.06,.5,'sine',.035,f*.98));tone(196,t,.6,'sine',.05,185);}, // v0.32: the Mage hears a big move coming
    colours(t){noise(t,.4,.12,600,1400,1.2,'bandpass');[523,659].forEach((f,i)=>tone(f,t+.15+i*.12,.4,'triangle',.06));}, // v0.32: cloth in the wind; he checks his blade
    cut(t){noise(t,.04,.5,5000,2500,3);noise(t+.05,.35,.12,700,250,1.2);tone(147,t+.1,.3,'sine',.15,90);}, // v0.32: he cuts a standard down
    shield(t){noise(t,.03,.3,3000,1500,3);tone(330,t,.25,'triangle',.07,300);}, // v0.32: the Rust Knight's shield comes up
    bark(t){tone(392,t,.09,'sine',.035,440);tone(494,t+.09,.12,'sine',.03,466);}, // v0.32: a villager says something as you pass
    rootdrag(t){noise(t,.4,.22,500,180,1.5);tone(130,t,.45,'sawtooth',.06,70);noise(t+.25,.1,.18,2200,900,2,'bandpass');}, // v0.31: roots drag you off the stone
    horn(t){[[147,0,.42],[196,.36,.75]].forEach(([f,d,l])=>{tone(f,t+d,l,'sawtooth',.05,f*.99);tone(f*2,t+d,l*.8,'triangle',.03,f*2);});noise(t,.05,.08,700,300,1.2);}, // v0.37 (answer 74): the watchtower's horn as a Nightmare comes in (an effect, not music)
    spear(t){noise(t,.05,.45,3000,900,1.5);tone(160,t,.25,'sine',.35,60);[784,988,1175].forEach((f,i)=>tone(f,t+.12+i*.07,.3,'triangle',.05));}, // v0.22: a guard brings one down
    gutter(t){tone(330,t,.25,'sine',.06,220);noise(t,.5,.12,1200,300,1.5,'lowpass');tone(311,t+.18,.4,'sine',.05,180);}, // v0.25: an Emberlight gutters
    snuff(t){noise(t,.6,.3,2400,200,1,'lowpass');tone(196,t,.9,'triangle',.1,98);tone(185,t+.05,.9,'sine',.06,92);}, // v0.25: an Emberlight goes out
    echoed(t){[1,2.4,4.1].forEach((m,i)=>tone(147*m,t,1.2/(i+1),'sine',.22/(i+1)));noise(t+.02,.3,.4,2600,500,1.5);noise(t+.08,.2,.25,900,200,1,'lowpass');}, // v0.25: the echo rings in the pillar
    douse(t){noise(t,.5,.35,3000,600,1,'highpass');noise(t+.05,.4,.18,900,300,1.2,'lowpass');tone(1200,t,.3,'sine',.03,400);}, // v0.24: water on a live coal
    epic(t){[523,659,784,988].forEach((f,i)=>tone(f,t+i*.07,.5,'triangle',.07));tone(1976,t+.3,.7,'sine',.04);noise(t,.3,.06,4000,8000,3,'highpass');}, // v0.24: an Epic find
    keep(t){tone(196,t,1.2,'sine',.12,0,undefined,.05);[587,740,880,1175].forEach((f,i)=>tone(f,t+.12+i*.09,.6,'triangle',.07));tone(2349,t+.5,.9,'sine',.035);noise(t+.45,.5,.05,5000,9000,3,'highpass');}, // v0.76: a keepsake: a low bell under a bright rising chime (an effect, not music)
    legend(t){[392,523,659,784,1046].forEach((f,i)=>tone(f,t+i*.08,.7,'triangle',.08));[1046,1318,1568].forEach(f=>tone(f,t+.45,1.4,'sine',.05,0,undefined,.08));noise(t+.4,.8,.08,3000,9000,2,'highpass');}, // v0.24: a Legendary find
    goal(t){[784,988,1175].forEach((f,i)=>tone(f,t+i*.11,.5,'sine',.06));}, // v0.13: the next goal is marked
    talk_bram(t){[0,.13,.3].forEach((d,i)=>tone([131,117,124][i],t+d,.14,'triangle',.13,105));}, // v0.27: people speak: low, plain, quick
    talk_hild(t){[0,.2].forEach((d,i)=>tone([294,247][i],t+d,.22,'sine',.09,[262,220][i]));},
    talk_tobit(t){[0,.12,.3].forEach((d,i)=>tone([262,233,247][i],t+d,.12,'triangle',.07,[250,225,240][i]));noise(t+.42,.05,.06,3200,1500,1.5);}, // v0.94: a thin voice and a snip
    talk_orrin(t){[0,.18].forEach((d,i)=>tone([196,175][i],t+d,.26,'triangle',.08,[185,165][i]));noise(t+.05,.2,.05,1800,600,1.2);}, // v0.37: Orrin's low hum and the kiln's crackle (an effect, not music)
    talk_pell(t){[0,.08,.16,.28].forEach((d,i)=>tone([392,440,415,494][i],t+d,.09,'triangle',.07));},
    hedgefire(t){noise(t,.9,.4,1800,300,1,'lowpass');for(let i=0;i<7;i++)noise(t+.06+i*.09,.03,.3,3500,1500,3);tone(110,t,.7,'sine',.18,55);}, // v0.27: a thorn wall goes up
    hedgetear(t){noise(t,.25,.5,2600,400,1.4);tone(90,t,.3,'triangle',.25,50);[.08,.16,.22].forEach(d=>noise(t+d,.04,.3,4200,1200,3));},
    bare(t){tone(196,t,.18,'triangle',.1,165);tone(147,t+.16,.3,'triangle',.1,110);},
    held(t){noise(t,.12,.12,900,300,2,'lowpass');tone(98,t+.05,.35,'triangle',.12,82);}, // v0.28: a rope stilled under a hand (an effect, not music)
    shatter(t){noise(t,.08,.5,6000,3000,1.5,'highpass');[2093,2637,3136,2349,2794].forEach((f,i)=>tone(f,t+.02+i*.045,.35-i*.04,'triangle',.05));noise(t+.1,.35,.18,5200,2400,1.2,'bandpass');tone(196,t,.3,'sine',.12,98);}, // v0.33: a pane of old glass bursts (an effect, not music)
    mirror(t){[1318,1046,880].forEach((f,i)=>tone(f,t+i*.06,.4,'sine',.06,f*1.02));noise(t,.3,.08,7000,9000,2,'highpass');}, // v0.33: Nhal's prism catches your weapon / throws it back
    glass(t){[1568,2093].forEach((f,i)=>tone(f,t+i*.05,.3,'triangle',.05));}, // v0.33: a blow goes through by the burst pane
    darts(t){noise(t,.18,.25,900,3200,1.2,'bandpass');tone(523,t+.02,.12,'triangle',.05,784);}, // v0.33: a Swift one darts off after it bites
    woven(t){noise(t,.25,.16,3200,1400,1.2,'bandpass');[0,.07,.14,.21].forEach((d,i)=>noise(t+.12+d,.05,.1,1800+i*200,900,2,'bandpass'));tone(523,t,.5,'sine',.06,392);}, // v0.30: a hiss of thread in daylight, then quick spinning (an effect, not music)
    perch(t){noise(t,.7,.22,700,2400,.8,'bandpass');noise(t+.1,.5,.18,500,1800,.8,'bandpass');[0,.09].forEach(d=>noise(t+d,.06,.25,1800,600,2));}, // v0.29: wings and a gust as Skarn takes a ledge (an effect, not music)
    hint(t){tone(1047,t,.12,'triangle',.07);tone(1568,t+.08,.18,'sine',.05);},
    bees(t){[0,.09,.2,.31].forEach((d,i)=>noise(t+d,.16,.05,220+i*30,180,6,'bandpass'));tone(523.25,t+.38,.22,'triangle',.05,659.25);}, // v0.38: a comb from the old skeps: a hum, then a sweet note (an effect, not music)
    hurt(t){tone(330,t,.16,'triangle',.06,247);tone(262,t+.14,.2,'triangle',.05,196);}, // v0.38: a monster badly hurt sags and whimpers (an effect, not music)
    flees(t){[0,.06,.12,.18,.24].forEach((d,i)=>noise(t+d,.04,.18,1400+i*120,700,2.5,'bandpass'));tone(392,t,.18,'triangle',.06,523);}, // v0.34: a hurt monster scrabbles off for its brood (an effect, not music)
    calls(t){tone(330,t,.5,'sawtooth',.05,520);tone(392,t+.02,.5,'triangle',.06,660);noise(t+.1,.4,.08,1200,600,1.5,'bandpass');tone(440,t+.55,.35,'triangle',.035,700);}, // v0.35: a hurt monster throws back its head and calls (an effect, not music)
    arrives(t){[0,.09,.18].forEach((d,i)=>noise(t+d,.05,.22,500+i*90,220,2,'lowpass'));tone(196,t+.05,.3,'sawtooth',.05,147);}, // v0.35: the one it called is here, footfalls and a snarl
    cornered(t){noise(t,.15,.3,700,200,1.5,'lowpass');tone(147,t,.25,'sawtooth',.06,196);}, // v0.34: it turns, with nowhere to run
    ropecut(t){noise(t,.05,.45,3600,900,2.5);noise(t+.07,.05,.35,3000,800,2.5);tone(110,t+.1,.6,'triangle',.12,82);noise(t+.2,.5,.12,1200,400,1,'lowpass');}, // v0.34: an axe into a bell rope, and the timbers groan
    reedwarn(t){noise(t,.12,.3,1800,4200,3);for(let i=0;i<6;i++)noise(t+.12+i*.07,.03,.22,3200,2400,6);}, // v0.60: a pitch arrow catches and crackles
    reedfire(t){noise(t,.9,.45,500,2600,1,'bandpass');for(let i=0;i<9;i++)noise(t+.1+i*.08,.03,.25,2800,1800,6);},
    coalhiss(t){noise(t,.8,.32,5200,2600,2);tone(180,t,.7,'triangle',.1,320);},
    pillarcrack(t){noise(t,.05,.5,2400,900,3);noise(t+.18,.05,.4,2000,800,3);noise(t+.25,.7,.35,260,140,1,'lowpass');tone(70,t+.2,.7,'sawtooth',.08,52);},
    pillarfall(t){noise(t,.7,.7,700,90,1,'lowpass');for(let i=0;i<5;i++)noise(t+.15+i*.09,.06,.35,900,400,2);},
    pooldry(t){tone(420,t,.7,'sine',.2,90);noise(t,.8,.28,1400,250,2);tone(160,t+.55,.25,'sine',.2,60);},
    floodrise(t){noise(t,1,.4,200,900,1,'lowpass');for(let i=0;i<5;i++)tone(220+i*70,t+.1+i*.12,.16,'sine',.12,330+i*90);}, // v0.61: Hob's water comes up
    bellfall(t){noise(t,.25,.12,600,2600,1,'bandpass');[1,1.48,2.01,2.63].forEach((m,i)=>tone(73*m,t+.24,1.4/(i+1),'sine',.34/(i+1)));noise(t+.24,.3,.5,900,200,1,'lowpass');}, // v0.34: a bell drops and strikes stone
    shields(t){[0,.1].forEach((d,i)=>noise(t+d,.06,.28,420-i*80,180,2,'lowpass'));noise(t+.16,.22,.12,2600,1200,1.5,'bandpass');tone(262,t+.18,.22,'square',.03,196);}, // v0.36: a brood-mate steps in front of the hurt one: footfalls and a scrape (an effect, not music)
    clear(t){tone(523,t,.1,'triangle',.07);tone(784,t+.07,.16,'triangle',.06);}, // v0.34: you were out of the way
    shimmer(t){[1319,1568,1760].forEach((f,i)=>tone(f,t+i*.07,.35,'sine',.025));noise(t,.4,.03,6000,8000,1,'highpass');}, // v0.35: something hidden is near (an effect, not music)
    hush(t){noise(t,1.8,.09,2600,140,.7,'lowpass');tone(110,t+.2,1.6,'sine',.03,82);}, // v0.69: everything goes quiet (an effect, not music)
    cup(t){tone(1175,t,.9,'sine',.035);tone(1762,t+.05,.7,'sine',.018);}, // v0.69: a finger on a stone cup
    pl_water(t){noise(t,2.6,.022,900,1300,.6,'bandpass');noise(t+.2,2.2,.012,2600,2000,.8,'bandpass');}, // v0.69: small sounds that belong to a place
    pl_wind(t){noise(t,3.4,.026,260,520,.8,'bandpass');noise(t+.8,2.4,.014,600,340,1.2,'bandpass');},
    pl_creak(t){tone(96+Math.random()*20,t,.5,'triangle',.022,84);noise(t+.05,.35,.012,420,260,4);},
    pl_stone(t){noise(t,3,.013,380,240,1.4,'bandpass');},
    pl_crickets(t){for(let k=0;k<3;k++)for(let i=0;i<4;i++)tone(4300+k*120,t+k*.55+i*.045,.03,'sine',.008);},
    secret(t){[784,988,1175,1568].forEach((f,i)=>tone(f,t+i*.09,.4,'sine',.06));noise(t,.3,.06,5000,7000,1.5,'highpass');}, // v0.34: a secret found (an effect, not music)
    heavyup(t){tone(70,t,.42,'sawtooth',.16,140,null,.3);noise(t,.4,.18,180,900,1.2,'lowpass');tone(140,t+.28,.12,'triangle',.08,180);}, // v0.40: the Warrior's Heavy winds up: a rising growl
    heavy(t){noise(t,.05,.7,5000,1800,1);tone(62,t,.6,'sine',.9,24);noise(t+.02,.5,.5,900,50,.7,'lowpass');tone(110,t+.05,.35,'square',.08,40);}, // v0.40: Heavy lands: a deep crack and a ground thump
    pinup(t){tone(520,t,.22,'triangle',.05,760);noise(t,.2,.06,2400,4200,3,'bandpass');}, // v0.50: the Ranger draws for a pinning shot: a creaking string
    burstup(t){tone(220,t,.34,'sine',.09,880,null,.2);noise(t,.34,.1,600,5200,2,'bandpass');}, // v0.56: the Mage gathers a Spellburst: a rising rush
    burst(t){noise(t,.04,.6,6000,1500,1);tone(120,t,.5,'sine',.5,40);noise(t+.02,.45,.35,2600,120,.8,'lowpass');[880,1320,1760].forEach((f,i)=>tone(f,t+.06+i*.05,.3,'triangle',.04,f*.7));}, // v0.56: it bursts: a deep thump and falling sparks
    pinned(t){noise(t,.03,.5,3800,1200,2);tone(180,t+.01,.16,'square',.1,90);tone(660,t+.03,.25,'triangle',.05,640);}, // v0.50: the pin bites: a hard thunk into the ground and a twang
    reels(t){tone(240,t,.14,'triangle',.08,170);tone(200,t+.12,.18,'triangle',.07,140);},
    offbal(t){tone(330,t,.18,'square',.05,200);tone(220,t+.08,.2,'triangle',.07,150);noise(t,.12,.1,600,250,1.2);},
    warden(t){tone(1318,t,.35,'triangle',.07);tone(988,t+.06,.45,'sine',.06);noise(t,.02,.25,5200,3000,4);}, // v0.39: the warden's ring wakes: a small iron chime
    gong(t){[1,1.5,2.02,2.7].forEach((m,i)=>tone(98*m,t,1.6/(i+1),'sine',.3/(i+1)));}
  };
  function sfx(name){if(!ctx||!on||!SFX[name])return;try{SFX[name](ctx.currentTime+.005);}catch(e){}}
  // a slow modal loop: pad chords, sparse plucks; in a fight a bass pulse and ticks; a dissonant drone grows with Stir
  const CH=[[146.83,220,293.66,349.23],[116.54,174.61,233.08,293.66],[174.61,261.63,349.23,440],[130.81,196,261.63,329.63]];
  const PENT=[293.66,349.23,392,440,523.25,587.33,698.46];
  function schedule(){
    if(!ctx||ctx.state!=='running')return;
    if(nextT<ctx.currentTime)nextT=ctx.currentTime+.05;
    while(nextT<ctx.currentTime+.35){
      const fight=mode==='fight',unit=fight?.26:.55,bar=Math.floor(beat/8)%4,st=beat%8,t=nextT,c=CH[bar];
      if(st===0){c.forEach(f=>{tone(f,t,unit*8.5,'triangle',.05,0,music,unit*2);tone(f*1.004,t,unit*8.5,'sine',.04,0,music,unit*2);});
        if(stir>.35){tone(c[0]*1.0595,t,unit*8,'sine',.06*stir,0,music,unit*3);tone(c[0]*2.83,t,unit*8,'sine',.03*stir,0,music,unit*3);}}
      if(fight){tone(c[0]/2,t,unit*.9,'triangle',st%4===0?.2:.11,0,music);if(st%2===1)noise(t,.03,.05,6000,0,2,'highpass',music);if(st%4===2)noise(t,.08,.08,1800,400,1,'bandpass',music);}
      if(Math.random()<(fight?.45:.3))tone(PENT[Math.floor(Math.random()*PENT.length)]*(fight&&Math.random()<.3?2:1),t,fight?.5:1.2,'sine',.07,0,music);
      nextT+=unit;beat++;
    }
  }
  function hush(sec){if(!ctx||!on)return;try{const t=ctx.currentTime,g=master.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(.0001,t+.5);g.setValueAtTime(.0001,t+sec);g.linearRampToValueAtTime(on?.7:0,t+sec+1.2);}catch(e){}} // v0.69: everything goes silent for a moment, music too, then comes back
  return {unlock,sfx,hush,isOn:()=>on,setMode:m=>{mode=m;},setStir:k=>{stir=k;},
    toggle(){on=!on;if(master){master.gain.cancelScheduledValues(0);master.gain.value=on?.7:0;}try{localStorage.setItem('oruun-sound',on?'on':'off');}catch(e){}},
    level(){if(!an)return -1;const d=new Float32Array(an.fftSize);an.getFloatTimeDomainData(d);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));return m;},
    state:()=>ctx?ctx.state:'none'};
})();
const sfx=n=>audio.sfx(n);


/* ---------- the valley: two layers, the surface and the deep ---------- */
/* v0.67: the surface is 65 x 65. The old valley (33 x 33) is its middle and keeps its own numbers, 0 to 32; the land round it (ChatGPT, batch 16)
   has numbers from LO (-16) up to HI-1 (48). So no place, quest or saved game had to move. A tile's place in a list or string is kAt(c,r). */
const MAPS={s:["#################################################################",
 "#..........po................p.~~o..p.........p#................#",
 "#.......o..p.p...p..p.........~~......po..o.oo.#..~~~~~~~~~~~~~.#",
 "#.oo.o......p..........o....o.~~o....o.........#..~~~~~~~~~~~~~.#",
 "#.p..............po...........~~...............#..~~~~~~~~~~~~~.#",
 "#....................:..o::::..~~......v..o....#..~~~~~~~~~~~~~.#",
 "#....oo...........o..:..:::::::~~::.o..:......:#..~~~~~~~~~~~~~.#",
 "#.......::.....p...:.:.::::::::~~::..o.::::.:::#..~~~~~~~~~~~~~.#",
 "#o.o.....::::...:::::::::...p::bb::::.oo:::::::#...:::::::::::..#",
 "#.....:::::::::::::::::......::bb:::::::::::::.#...:::::::::::..#",
 "#........o:::::::::.:::......:.~~:::::::::::...#....o...:...o...#",
 "#.poo...:....:::....:::......:.~~~:..::::::....#........:.......#",
 "#.....:::o.......p..:::o.....o.~~~.o....:::p.p.#....o...:...o...#",
 "#####################SS#########~########==#############G########",
 "#....:::.....op.....:::..o.....~~~....p.:::...p..pp.....::::....#",
 "#...p:::::..p..po...:::pp....p.~~~..p...:::p....p...p...::::p...#",
 "#....o::::..t.tt####:::#################:::######.p.....:::.....#",
 "########SS#######.........#.....:.....#..o.#....########SS#######",
 "#....t::::......#..c...c..#..~~.:..o..#.o.o#....#.......:::o....#",
 "#t.t...:::o.....#.........#.~~~.:.....#....#....#p.....:::op....#",
 "#.tt.t.::::::::::.gg.:.gg.:.~~~.:.....:.....:####.....o:::.p.p.p#",
 "#...o..::::::::::.g..:..g.:::::::::::::o...o:...::::::::::.....p#",
 "#.tt...::::::::::..c.:.c..#...o.:.....#...:::...::::::::::...ooo#",
 "#o......:::tt...#.v.g:g...#.o...:.o...#...:..o..::::::::::...o.o#",
 "#.......:::.tt..#.p..:p...#.....:.....#.o.:....o#.....:::......o#",
 "#........:::..o.#....:....######:######...:.....#....:::....o...#",
 "#........:::.oo.#####::####t....:.....####::#####....:::.oqqqo..#",
 "#........:::..o.#....:..r.#..o..:...p.#qqqq:qqvq#....:::oqqqqqo.#",
 "#........:::....#.v.r:rr..#....t:..o..::::::qqqq#....:::.qqqqqo.#",
 "#o......:::.o...#r:..:.~~r#.....:::::::qqqqqqqqq#....p:::qqqqqo.#",
 "#....o.:::::....#.~~r:rr.r#~~~~~bb~~~~####:######.....::::qqqo.p#",
 "#....~.:::::t...#t:..:...r:.....:.....#pp..pu...#o~~~.::::::....#",
 "#~~~~~~~bb~~..~~#.:::::::::::::::..t..:.....u...#~~~~~~~bb~~..~~#",
 "#~..~~~~bb~~~~~~#.~.r:rrr.#.....::::::::::::.uuu#~...~~~bb~~~~~~#",
 "#~~~~~~~::::~~..#r.:::r..r#..:..:...p.#....:...p#....p::::::~~..#",
 "#~...~~~::::...t#rK:.:.~~.#.o:..:o....#....:....#.pp..::::::.p..#",
 "#~...FFF::.....t#.rrr:..rr#..:..:..t..#....:....#...ppp.:::.....#",
 "#~...~~~::......#####:#######:#::##########:#####po......:::...o#",
 "#~...~~~::.....t#....:....#\"\":\"\":\"\"\"\".#p...:....#....p...:::....#",
 "#~~~~~~~:::::::::..a.a.at.#\".:\"\":\"\"\".\"#.p.p:..p.#........:::....#",
 "#~~~~~~~:::::::::.a..:..a.#\"\"\"\"\":\"\"\"\"\"#..p.:.p.p#pp.p....:::....#",
 "#..t..:::::::::::..a.:.a..:::M\"\":\"\"\"\"\"#pp..:....:::::::::::.....#",
 "#.....::::.....t#....:::::::::::::::::::::::::..:::::::::.......#",
 "#.....::::...ot.#~~~~~~...:\"\"\"\"\":::\"\"\":.ttp..:p.::::::::.:......#",
 "#.t....:::.ttt.t#~...~~...#\"\".\"\":::::\"#pp..p.:..#p.....:.::.....#",
 "#......:::.t....#~...FF...#\"\"\"\".::::::#..ptp.vpp#......:........#",
 "########==#######~...~~...#\"\"\"\"\":\":::.#....t.t..########==#######",
 "#.o.oo..:::..t..#~~~~~~...#f\"\"\".:\"\":\"f#p.......t#.....::::....p.#",
 "#..::::::::..o..#######:::######::######:::######..p..::::......#",
 "#......................:::..a....~......:::..........:::::....pp#",
 "#....o..a.....a....i...:::...p...~...aaa:::.....o.o..:::::......#",
 "#######....t.....:::::::::.....#~########SS#############SS#######",
 "#...o............:.....:.......~~~....a.:::.a........:::::......#",
 "#..o.........h...:.....:.......~~~.t.::::::...........::::......#",
 "#............::::::::::::::.....~~::::::::::..........:::.....p.#",
 "#................:.:t..........:~~:t::::::::::aa......:::.......#",
 "#...........h....:.:...........:bb:::...:::::::::....:::::......#",
 "#...............::.:..h...\"\"...:bb::....:::.::::::::::::::......#",
 "#..o..::::::::::::::::::::::::::~~::o.........::::::::::....p...#",
 "#..o.......:...::::::.....\"\"...:~~::..........o..::::........p..#",
 "#..o..a....:...::::::..........ao~~.......aoo........p....p.pppp#",
 "#..a.....h.:...................ao~~..aa...a.....o..pp....p.pp...#",
 "#......a...:.......\"\"\"\".h.....p.~~....o.o......................o#",
 "#..................\"\"\"\".....M...~~.a...........o.op.........o...#",
 "#################################################################"],
 d:["#################################", "#################################", "#######################.........#", "#..c..c..##############.o.......#", "#........##############.........#", "#........##############.........#", "#........##############.........#", "#.^......##############...o.o...#", "#........##############.......:.#", "#..c:.c..#####################:##", "####:::::::::::::::::::::#####:##", "####:###################:#####^##", "#.^.:.....##.C.....C.###:########", "#.........##.........###:########", "#........::R.........###:########", "#.........##C.......C###:########", "#WWWWW######.........R:::########", "#.........##.........###:########", "#......~~~##.........###:########", "#......~~~##.C.....C.###:########", "#......~~~######R#######:########", "################:#######:########", "############:::::######.:.......#", "############:##########..m....m.#", "###########.:.#########.........#", "###########...#########m........#", "###########.^:::::::::::........#", "###########...#########........m#", "#######################.........#", "#######################.m....^..#", "#######################.....m...#", "#################################", "#################################"]};
/* where the art of batch 16 stands, in valley numbers: [c, r, piece]. "cross" pieces are drawn once from their top left tile. */
const RING={"cross": [[15, -8, "stone-ew"], [16, 40, "wood-ew"], [-8, 16, "wood-ns"], [40, 16, "stone-ns"], [5, -3, "stair-2"], [25, -3, "ramp-2"], [-8, 35, "stair-2"], [25, 35, "stair-2"], [40, 35, "stair-2"], [-8, 1, "stair-2"], [40, 1, "stair-2"], [-8, 30, "ramp-2"], [40, 30, "ramp-2"], [-14, 14, "quay"], [16, 14, "river-span"]], "road": [[-15, 13, "lamp"], [-11, 14, "wall"], [45, 6, "wall"], [46, 6, "wall"], [47, 6, "wall"], [47, 7, "wall"], [47, 8, "wall"], [42, 11, "lamp"], [12, 38, "wall"], [13, 38, "wall"], [14, 38, "wall"]], "scenic": [[13, -4, "rock-64x64"], [19, -4, "rock-64x64"], [13, -1, "pine"], [20, -1, "pine"], [45, 7, "statue"], [13, 36, "red"], [19, 37, "gold"], [19, 39, "red"]], "drops": [{"fall": [16, -3], "rapids": [16, -1], "seed": 0}, {"fall": [16, 35], "rapids": [16, 37], "seed": 0.5}]};
const SHGT=["000000000000000000000000000000000", "022222222203333333333302222244440", "022222222203333333333302222244440", "022222222203333333333302222244440", "022222222203333333333302222232220", "022222222203333333333302222222220", "022222222203333333333302222222220", "022222222203333333333302222222220", "022222222203333333333302222222220", "022222222200000020000002222222220", "000001100001111111111100000200000", "011111111101111111111102222222220", "011111111101111111111112222222220", "011111111101111111111102222222220", "011111111101111111111101111111110", "011111111111111111111101111111110", "011111111111111111111111111111110", "011111111101111111111111111111110", "011111111101111111111101111111110", "011111111101111111111101111111110", "011111111101111111111101111111110", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000", "000000000000000000000000000000000"];
const PLACE={"0": ["s", 1, 41], "1": ["s", 19, 29], "2": ["s", 5, 15], "3": ["s", 27, 18], "4": ["s", 5, 3], "5": ["s", 5, -11], "6": ["s", -13, 32], "8": ["s", -13, 20], "10": ["s", 25, 5], "13": ["s", 40, -8], "14": ["s", 6, 24], "15": ["s", 16, 11], "16": ["s", 13, 18], "7": ["s", 43, 12], "9": ["s", -10, -7], "11": ["s", 42, 28], "12": ["L_nhal2", 16, 5]};
const FRAGS=[["s", 30, 15], ["s", 4, 30], ["s", 31, 1], ["d", 7, 4], ["d", 19, 18], ["d", 31, 2]];
const CHESTS=[["s", 1, 11], ["s", 9, 31], ["s", 31, 22], ["s", 23, 20], ["s", 1, 1], ["d", 1, 20], ["d", 9, 12], ["d", 31, 30]];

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

/* v0.82: lands of their own (the director, 27 Dec: "you enter something and it shows a completely new map"). A land is a layer beside 's' and 'd',
   named L_..., drawn by the same flat view. Only the land you stand in is painted, so any number of them costs no more memory than one.
   LANDS: what a land is. DOORS: from (L,c,r) into another, arriving at `at`. Everything below landGround is looks only. */
const LANDS={
 L_nhal:{name:'The Glass Fields',line:'Every blade of grass rings when you step on it.',z:'nhal',off:[-8,-8],rows:[
  "                                                ",
  "                                                ",
  "                                                ",
  "                                                ",
  "                                                ",
  "                 .kXXXXXvXXXXX.k                ",
  "                ....k.k.::.k.....               ",
  "                ...o....::........              ",
  "                ..k..c..::..c.....              ",
  "        ..      ...k....::.k.k...               ",
  "     ......     ........::.k....k               ",
  "   ook..k...     k...c..::..c..o        k       ",
  "  oooo~~~..k       ...o.::....        .....     ",
  "  ooo~~~~~...         k.:           ...k.k..    ",
  "  koo~~~~~...     .k.c..::..c       k.....o.k   ",
  "  ooo~~~~~k..   ........::...k...  ....k....o.  ",
  "  oko.~~~..........k....::.......o ...........  ",
  "  k........k.o..........::....................k ",
  "  .....:::...........k..:::::::::::::::::..k... ",
  "   ......:::::....k.....::..................... ",
  "    ......  .:..........::.....k.k.k........o.  ",
  "     o..    .:..........::.k...........k...kk.  ",
  "           k.:::::::::::::...k...........k...   ",
  "          ....::........::.....k...........k.   ",
  "        ......::....k.k.::..........  ....ko    ",
  "      .....k.:::..k.....::..........            ",
  "    .op..p...::.........::..k.k.k...            ",
  "   .........:::..p...k..::........              ",
  "   ........:::...k...........          ..       ",
  "   k.....k.::.......   .yy..        .p.....     ",
  "   ..k.....::..k...     yy         .........    ",
  "  p....p...::......     yy        ..o.~~~....   ",
  "  ...k.....:::.....     yy       k..~~~~~~~...  ",
  "  ....p.....::..k..     yy      ...~~~~~~~~~..  ",
  "   ..p......::......  k.yy      ...~~~~~~~~~..  ",
  "    k.......:::::.p.....::.........~~~~~~~~~p.  ",
  "     ..........::.......::........k~~~~~~~~~op  ",
  "      .........:::::..p.::...k.....~~~~~~~~~k.  ",
  "       ...p.......::....::..........~~~~~~~...  ",
  "            k.....::....::.....::::...~~~.....  ",
  "            ..k...::::..::.p...........p..k..   ",
  "            ............::.k........p.....      ",
  "            .p.....p....::.p.k.....p....        ",
  "             ok.....k...::.p.p.....k            ",
  "               ..............k...               ",
  "                  ......^.p....                 ",
  "                           .                    ",
  "                                                "]},
 L_nhal2:{name:'The Glass Cathedral',line:'You see yourself in the floor, a moment too late.',z:'',hall:1,off:[6,0],rows:[
  "                     ",
  "                     ",
  "    #############    ",
  "    #...........#    ",
  "    #...........#    ",
  "    #...........#    ",
  "    #...........#    ",
  "    #...........#    ",
  " ###.............### ",
  " #...c...:::...c...# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  " #.k.c...:::...c.k.# ",
  " #.  ....:::.......# ",
  " #. .....:::.......# ",
  " #...c...:::...c...# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  " #.k.c...:::...c.k.# ",
  " #.......:::.......# ",
  " #.......:::....  .# ",
  " #...c...:::...c. .# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  " #.k c...:::...c.k.# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  " #.......:::.......# ",
  "  #######:::#######  ",
  "          ^          ",
  "                     "]}
};
const DOORS=[
 {L:'s',c:23,r:-11,to:'L_nhal',at:[16,36],look:'glassgate'},{L:'L_nhal',c:16,r:37,to:'s',at:[23,-10],look:'glassgate'},
 {L:'L_nhal',c:16,r:-3,to:'L_nhal2',at:[16,28],look:'cathedral'},{L:'L_nhal2',c:16,r:29,to:'L_nhal',at:[16,-2],look:'light'}
];
const LANDMOBS=[['silkling','L_nhal',9,30],['stonekin','L_nhal',22,29],['stonekin','L_nhal',4,20],['silkling','L_nhal',4,12],['ghoul','L_nhal',20,17],['stonekin','L_nhal',29,11],['silkling','L_nhal',12,9],['ghoul','L_nhal',21,4],
 ['silkling','L_nhal2',12,23],['ghoul','L_nhal2',20,16],['silkling','L_nhal2',13,12]];
const landDot=t=>({' ':'#0a1a22','X':'#0a1a22','~':'#1c2c60','#':'#12303c',':':'#a6dfe8','y':'#e8ffff','k':'#7fd6e6','v':'#ffd84a','^':'#ffd84a'})[t]||'#3a7f88'; // the small map
const isLand=L=>!!L&&L[0]==='L'&&L[1]==='_';
const doorAt=(L,c,r)=>DOORS.find(d=>d.L===L&&d.c===c&&d.r===r);
const doorNear=(c,r,n)=>DOORS.find(d=>d.L===S.L&&mdist(d.c,d.r,c,r)<=n);
function buildLands(){for(const L in LANDS){const A=LANDS[L],[oc,or]=A.off,g=[];for(let r=LO;r<HI;r++){let row='';for(let c=LO;c<HI;c++)row+=(A.rows[r-or]||'')[c-oc]||' ';g.push(row);}MAPS[L]=g;}}
/* the first door on the way from one layer to another, or null */
function doorTo(a,b){if(a===b)return null;const q=[[a,null]],was={[a]:1};while(q.length){const [L,f]=q.shift();for(const d of DOORS){if(d.L!==L||was[d.to])continue;was[d.to]=1;const g=f||d;if(d.to===b)return g;q.push([d.to,g]);}}return null;}
function throughDoor(D){S.L=D.to;S.px=D.at[0];S.pz=D.at[1];S.prev=D.at.slice();if(!S.seen[D.to])S.seen[D.to]='0'.repeat(W*HH);reveal();S.pendingWorld=true;}
function enterDoor(D){{const z=typeof document!=='undefined'&&document.getElementById&&document.getElementById('zban');if(z)z.className='';}if(typeof window==='undefined'||window.NOFX||typeof document==='undefined'||!document.getElementById('view')){throughDoor(D);S.pendingWorld=false;worldTurn();return;}
  busy=true;clearInterval(walk);walking=false;sfx('gong');const A=LANDS[D.to],e=landCard(A?A.name:'The Valley',A?A.line:'The air is warm again, and nothing rings.',D.to);
  requestAnimationFrame(()=>e.className='on');
  setTimeout(()=>{throughDoor(D);busy=false;S.screen='map';S.pendingWorld=false;render();},420);
  setTimeout(()=>{e.className='';worldTurn();},LANDLOAD);}
let LANDLOAD=2300;
function landCard(name,line,L){let e=document.getElementById('landload');if(!e){e=document.createElement('div');e.id='landload';document.getElementById('view').appendChild(e);}
  const two=ART2&&LANDS[L],q=two?2:1;e.innerHTML='<canvas width="'+216*q+'" height="'+360*q+'"></canvas><div'+(two?' style="bottom:0;padding:9px 20px 11px"':'')+'><b'+(two?' style="font-size:23px;letter-spacing:2px"':'')+'></b><span></span></div>';e.querySelector('b').textContent=name;e.querySelector('span').textContent=line;{const x=e.firstChild.getContext('2d');if(two)ART2.spr(x,LANDS[L].hall?'paint/glass-cathedral':'paint/glass-fields',0,0,0,true);else landPaint(x,L);}return e;}
/* ---------- drawing, in code until the art department's pieces come ---------- */
const GL=['#123440','#2a7488','#5cc4d8','#b4f2fa','#f4ffff'];
/* one spire of glass: foot at (x,y), w wide, h tall, leaning; lit from the left */
function spire(g,x,y,w,h,lean,P){P=P||GL;const tip=Math.min(h*.45,w*1.6);for(let j=0;j<h;j++){const k=j<h-tip?1:Math.max(0,(h-j)/tip),ww=Math.max(1,Math.round(w*k*(.82+.18*(1-j/h)))),X=Math.round(x+lean*j/h-ww/2),Y=Math.round(y-j-1);
  g.fillStyle=P[0];g.fillRect(X-1,Y,ww+2,1);const a=Math.max(1,Math.round(ww*.28)),b=Math.max(1,Math.round(ww*.4));g.fillStyle=P[2];g.fillRect(X,Y,ww,1);g.fillStyle=P[3];g.fillRect(X,Y,a,1);g.fillStyle=P[1];g.fillRect(X+ww-b,Y,b,1);
  if(j%13===5){g.fillStyle=P[4];g.fillRect(X+a,Y,Math.max(1,Math.round(ww*.2)),1);}}
  g.fillStyle=P[4];g.fillRect(Math.round(x+lean*.55-w*.3),Math.round(y-h*.62),1,Math.round(h*.22));}
const LTC={};function landCached(k,w,h,f){if(LTC[k])return LTC[k];const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return LTC[k]=c;}
const CRYS=[[[0,17,92,4],[-13,11,52,-6],[13,10,40,7],[-4,8,30,-3]],[[-4,14,64,-7],[9,11,46,8],[1,8,26,0]],[[2,20,118,3],[-15,13,70,-9],[16,12,58,10],[8,9,34,6],[-8,8,28,-6]],[[0,11,40,4],[-9,8,26,-5],[8,7,20,5]]];
function cathedralArt(){return landCached('cath',384,352,g=>{const X=192,Y=346,W2=['#0e2a36','#1e5666','#3f98ac','#8fdcea','#e8ffff'];
  // wings and buttresses, then towers, then the front with its rose window and door
  for(const s of [-1,1]){for(const [d,w,h] of [[168,18,96],[146,22,150],[120,26,206]])spire(g,X+s*d,Y,w,h,s*6,W2);
    g.fillStyle='#123a48';g.fillRect(X+(s<0?-112:44),Y-150,68,150);g.fillStyle='#2b7486';g.fillRect(X+(s<0?-108:48),Y-146,60,146);
    for(let i=0;i<3;i++){const x=X+s*(58+i*20)-5;g.fillStyle='#08202a';g.fillRect(x-1,Y-122,12,84);g.fillStyle=['#8a6ae0','#e07ab8','#e8c060'][i];g.fillRect(x,Y-120,10,80);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x+1,Y-118,2,74);g.fillStyle='#08202a';for(let q=0;q<4;q++)g.fillRect(x,Y-104+q*20,10,2);}
    spire(g,X+s*78,Y-146,36,120,0,W2);spire(g,X+s*44,Y,26,262,0);}
  g.fillStyle='#0e2a36';g.fillRect(X-36,Y-212,72,212);g.fillStyle='#4aa6ba';g.fillRect(X-33,Y-209,66,209);g.fillStyle='#8fdcea';g.fillRect(X-33,Y-209,5,209);
  for(let j=0;j<78;j++){const w=Math.round(72*(1-j/78));g.fillStyle='#0e2a36';g.fillRect(X-w/2-1,Y-212-j,w+2,1);g.fillStyle='#5cc4d8';g.fillRect(X-w/2,Y-212-j,w,1);g.fillStyle='#d8ffff';g.fillRect(X-w/2,Y-212-j,3,1);}
  spire(g,X,Y-272,14,72,0);
  for(let r=26;r>0;r--){g.fillStyle=r>24?'#08202a':r%6<1?'#08202a':['#e8c060','#e07ab8','#8a6ae0','#5cc4d8'][Math.floor(r/6)%4];for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(r*r-y*y));g.fillRect(X-w,Y-160+y,w*2,1);}}
  g.fillStyle='#08202a';for(let i=0;i<4;i++){const a=i*Math.PI/4;for(let d=-24;d<=24;d++)g.fillRect(Math.round(X+Math.cos(a)*d),Math.round(Y-160+Math.sin(a)*d),2,2);}
  for(let j=0;j<92;j++){const w=j<60?44:Math.max(0,Math.round(44*Math.sqrt(1-((j-60)/32)**2)));g.fillStyle='#08202a';g.fillRect(X-w/2-3,Y-j,w+6,1);g.fillStyle=j<60?'#dff8ff':'#b8ecf8';g.fillRect(X-w/2,Y-j,w,1);}
  g.fillStyle='#fffbe8';g.fillRect(X-13,Y-58,26,58);
});}
function gateArt(){return landCached('gate',128,144,g=>{for(const s of [-1,1]){spire(g,64+s*50,140,14,58,s*7);spire(g,64+s*36,142,22,122,-s*24);spire(g,64+s*26,142,10,36,s*3);}});}
/* things as tall as houses. (x,y): the middle of the foot */
function landThing(g,p,x,y,t){const k=p.k,pu=.5+.5*Math.sin(t*1.6+p.h*20);
  if(ART2&&land2(g,p,x,y,pu))return; // topic 002: drawn pieces
  if(k==='crystal'){const n=Math.floor(p.h*4),V=CRYS[n];g.fillStyle='rgba(6,20,28,.4)';g.beginPath();g.ellipse(x,y+2,24,6,0,0,7);g.fill();g.drawImage(landCached('cr'+n,80,136,q=>V.slice().sort((a,b)=>b[2]-a[2]).forEach(([a,w,h,l])=>spire(q,40+a,132-(h>60?4:0),w,h,l))),x-40,y-128);
    if(pu>.9){const h=V[0][2]*.7;g.fillStyle='#fff';g.fillRect(x-1,Math.round(y-h)-3,1,7);g.fillRect(x-4,Math.round(y-h),7,1);}return;}
  if(k==='glassgate'){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const q=(t*.35+i/4)%1;g.fillStyle='rgba(120,226,255,'+(.3*(1-q)).toFixed(3)+')';g.beginPath();g.ellipse(x,y-44,6+q*24,10+q*38,0,0,7);g.fill();}g.restore();g.drawImage(gateArt(),x-64,y-138);
    for(let i=0;i<5;i++){const q=(t*.3+i*.21+p.h)%1;g.fillStyle='rgba(230,255,255,'+(1-q).toFixed(2)+')';g.fillRect(Math.round(x+Math.sin(i*2.4+q*3)*20),Math.round(y-6-q*92),2,2);}return;}
  if(k==='cathedral'){g.drawImage(cathedralArt(),x-192,y-342);g.save();g.globalCompositeOperation='lighter';const G=g.createRadialGradient(x,y-30,0,x,y-30,90);G.addColorStop(0,'rgba(255,246,214,'+(.4+.15*pu).toFixed(2)+')');G.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=G;g.fillRect(x-90,y-120,180,180);g.restore();return;}
  if(k==='pillar'){g.fillStyle='rgba(4,12,20,.45)';g.beginPath();g.ellipse(x,y+1,18,6,0,0,7);g.fill();g.drawImage(landCached('pil',48,160,q=>{spire(q,24,158,22,150,0);q.fillStyle='#0e2a36';q.fillRect(6,146,36,12);q.fillStyle='#3f98ac';q.fillRect(8,147,32,10);q.fillStyle='#d8ffff';q.fillRect(8,147,32,2);}),x-24,y-156);return;}
  if(k==='light'){g.save();g.globalCompositeOperation='lighter';const G=g.createLinearGradient(0,y-70,0,y+8);G.addColorStop(0,'rgba(255,248,220,0)');G.addColorStop(1,'rgba(255,248,220,'+(.5+.15*pu).toFixed(2)+')');g.fillStyle=G;g.fillRect(x-40,y-70,80,78);g.restore();}}
/* the ground of a land, painted over the plain one: colour by how deep you are, the drop at its edges, bridges and floors of glass */
function landGround(x,T,h){const TS=32,A=LANDS[Object.keys(LANDS).find(L=>landIs(L,T))],R=(c,X,Y,w,q)=>{x.fillStyle=c;x.fillRect(X,Y,w,q);};
  const open=t=>t!==' '&&t!=='X';
  for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){const t=T(c,r),X=c*TS,Y=r*TS,q=h(c,r,140);
    if(!open(t)){const d=A.hall?['#050912','#070d18']:['#0a2430','#0c2a38'];R(d[(c+r)&1],X,Y,TS,TS);for(let i=0;i<3;i++)if(h(c,r,150+i)<.3)R(A.hall?'#16283a':['#2c6a7a','#4a98a8','#1a4654'][i],X+Math.floor(h(c,r,160+i)*30),Y+Math.floor(h(c,r,170+i)*30),i?1:2,i?1:2);continue;}
    if(A.hall){if(t==='#')continue;const m=(c+r)&1;R(m?'#1c3848':'#254a5c',X,Y,TS,TS);R(m?'#28505f':'#34647a',X+1,Y+1,TS-2,1);R(m?'#28505f':'#34647a',X+1,Y+1,1,TS-2);R('#122634',X,Y+31,TS,1);R('#122634',X+31,Y,1,TS);
      R('rgba(190,240,255,.10)',X+6+Math.floor(q*10),Y+4,3,24);if(t===':'){R(m?'#5a2a5e':'#6a3470',X,Y,TS,TS);R('rgba(255,220,250,.10)',X,Y+(r&1)*16,TS,3);if(T(c-1,r)!==':')R('#e0b860',X+1,Y,3,TS);if(T(c+1,r)!==':')R('#e0b860',X+28,Y,3,TS);}
      if(q>.86){x.strokeStyle='rgba(200,246,255,.5)';x.lineWidth=1;x.beginPath();x.moveTo(X+4,Y+6);x.lineTo(X+14,Y+13);x.lineTo(X+12,Y+22);x.moveTo(X+14,Y+13);x.lineTo(X+27,Y+17);x.stroke();}continue;}
    if(t==='y'){R('#0c2a38',X,Y,TS,TS);R('rgba(120,214,236,.55)',X,Y,TS,TS);R('rgba(232,255,255,.75)',X,Y+3,TS,2);R('rgba(20,70,90,.6)',X,Y+28,TS,4);R('rgba(255,255,255,.35)',X+5+(r&3)*3,Y+8,2,16);if(T(c-1,r)!=='y')R('#e8ffff',X,Y,3,TS);if(T(c+1,r)!=='y')R('#e8ffff',X+29,Y,3,TS);continue;}
    if(t==='~'){R('#16305c',X,Y,TS,TS);R('#1d3e72',X,Y,TS,14);for(let i=0;i<3;i++){const w=6+Math.floor(h(c,r,230+i)*16);R(['rgba(150,220,255,.30)','rgba(220,190,255,.22)','rgba(240,255,255,.35)'][i],X+Math.floor(h(c,r,240+i)*(TS-w)),Y+4+i*10+Math.floor(h(c,r,250+i)*4),w,1);}
      if(T(c,r-1)!=='~'){R('#e4ffff',X,Y,TS,2);R('#4aa8c0',X,Y+2,TS,5);R('#0e2248',X,Y+7,TS,2);}if(T(c-1,r)!=='~')R('#a8ecf6',X,Y,3,TS);if(T(c+1,r)!=='~')R('#a8ecf6',X+29,Y,3,TS);if(T(c,r+1)!=='~')R('#e4ffff',X,Y+29,TS,3);continue;}
    const k=Math.max(0,Math.min(1,1-(r+4)/40));if(ART2&&t!==':'){const w=Math.max(0,Math.min(1,(7-r)/5));ART2.ground(x,[['fields',1]],c,r,X,Y);R('rgba(20,40,92,'+(.12+.22*k).toFixed(2)+')',X,Y,TS,TS);if(h(c,r,304)<.14)ART2.spr(x,'detail/'+(h(c,r,305)<w?'front':'fields')+'/'+Math.floor(h(c,r,306)*3),X,Y,0,true);}else{x.save();x.globalCompositeOperation='color';R('rgba('+[Math.round((ART2?130:96)+k*(ART2?36:70)),Math.round((ART2?196:176)+k*(ART2?10:30)),Math.round((ART2?216:168)+k*(ART2?22:70))].join(',')+',.92)',X,Y,TS,TS);x.restore();}
    if(t===':'){x.save();x.globalCompositeOperation='screen';R('rgba(110,200,226,'+(.22+.22*k).toFixed(2)+')',X,Y,TS,TS);x.restore();R('rgba(240,255,255,.35)',X+Math.floor(q*24),Y+Math.floor(h(c,r,141)*24),5,1);}
    else{if(!ART2){x.save();x.globalCompositeOperation='screen';R('rgba(150,220,240,'+(.05+.2*k).toFixed(2)+')',X,Y,TS,TS);x.restore();}
      for(let i=0;i<4;i++)if(h(c,r,180+i)<(ART2?.12+k*.14:.35+k*.4)){const a=X+Math.floor(h(c,r,190+i)*28),b=Y+6+Math.floor(h(c,r,200+i)*22),q2=3+Math.floor(h(c,r,210+i)*5);R('#1c5866',a,b-q2,2,q2+1);R(i&1?'#a8f0fa':'#66ccdc',a,b-q2,1,q2);}}
    if(q>.9-.12*k){x.strokeStyle='rgba(216,250,255,.6)';x.lineWidth=1;x.beginPath();x.moveTo(X+2,Y+9);x.lineTo(X+11,Y+14);x.lineTo(X+9,Y+25);x.moveTo(X+11,Y+14);x.lineTo(X+22,Y+11);x.lineTo(X+30,Y+19);x.stroke();}}
  // the edges: a lit rim, and a face of broken glass falling into the dark
  for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){const t=T(c,r),X=c*TS,Y=r*TS;if(A.hall&&t==='#'){const face=open(T(c,r+1))&&T(c,r+1)!=='#';R('#0a1822',X,Y,TS,TS);R('#173444',X+1,Y+1,TS-2,face?12:TS-2);
        if(face){R('#20485a',X,Y+13,TS,19);if(ART2&&r===2){R('#2f6478',X,Y+13,TS,2);continue;}R('#0a1822',X+9,Y+14,14,18);const q=['#8a6ae0','#e07ab8','#5cc4d8','#e8c060'][((c%4)+4)%4];R(q,X+10,Y+15,12,17);R('rgba(255,255,255,.35)',X+11,Y+16,2,15);R('#0a1822',X+15,Y+15,2,17);R('#0a1822',X+10,Y+22,12,2);}continue;}
    if(!open(t)||t==='y'||t==='#')continue;
    if(!open(T(c,r-1)))R('rgba(226,255,255,.8)',X,Y,TS,2);if(!open(T(c-1,r)))R('rgba(226,255,255,.65)',X,Y,2,TS);if(!open(T(c+1,r)))R('rgba(20,70,86,.8)',X+30,Y,2,TS);
    if(!open(T(c,r+1))&&T(c,r+1)!=='X'){R('rgba(226,255,255,.7)',X,Y+30,TS,2);for(let i=0;i<8;i++){const q=20+Math.floor(h(c*8+i,r,220)*42);R(A.hall?['#1c3848','#2b5468','#122634'][i%3]:['#3f98ac','#7fd6e6','#1e5666','#5cb8cc'][(i+Math.floor(h(c,r,221)*4))%4],X+i*4,Y+32,4,q);R('#0c2a38',X+i*4+3,Y+32,1,q);R('rgba(6,18,26,.45)',X+i*4,Y+32+Math.floor(q*.55),4,Math.ceil(q*.45));}}}
}
const landIs=(L,T)=>{for(let r=LO;r<HI;r+=5)for(let c=LO;c<HI;c+=5)if(T(c,r)!==mapAt(L,c,r))return false;return true;};
/* light from the glass itself: it wakes as the day goes */
function landLight(lg,glow,props,camX,camY,BW,BH,t,nk){const A=LANDS[S.L];if(!A)return;if(A.hall){lg.globalCompositeOperation='source-over';lg.fillStyle='rgb(104,122,158)';lg.fillRect(0,0,BW,BH);lg.globalCompositeOperation='lighter';glow(S.px*32+16-camX,S.pz*32-camY,130,'255,214,170',.7);
    const n=NODES.find(n=>n.enemy==='nhal');glow(n.c*32+16-camX,n.r*32-30-camY,230,'190,240,255',.75);glow(16*32+16-camX,29*32-camY,150,'255,244,210',.8);if(ART2){glow(16*32+16-camX,-30-camY,210,'214,170,255',.6);glow(16*32+16-camX,-30-camY,110,'255,226,180',.5);}
    for(let r=9;r<27;r+=3)for(const [c,q] of [[8,'150,110,235'],[24,'235,130,190']]){const x=c*32+16-camX,y=r*32-camY;if(x>-90&&x<BW+90&&y>-90&&y<BH+90)glow(x,y,76,q,.5);}return;}
  for(const p of props)if(p.f==='land'){const x=p.c*32+16-camX,y=p.y-camY;if(x<-200||x>BW+200||y<-40||y>BH+300)continue;if(p.k==='crystal')glow(x,y-40,70,'120,220,245',.18+.55*Math.min(1,nk));else if(p.k==='cathedral')glow(x,y-120,240,'230,240,255',.35+.6*Math.min(1,nk));else if(p.k==='glassgate')glow(x,y-50,90,'150,235,255',.4);}}
/* what hangs in the air: slow glints, and in the cathedral, shafts of coloured light */
function landAir(g,camX,camY,BW,BH,t){const A=LANDS[S.L];if(!A)return;g.save();g.globalCompositeOperation='lighter';
  if(A.hall)for(let i=0;i<6;i++){const y=(10+i*3)*32-camY,l=i&1,x=(l?24:8)*32+16-camX;if(y<-120||y>BH+60)continue;g.fillStyle=['rgba(150,110,235,.10)','rgba(235,130,190,.10)','rgba(110,210,235,.10)'][i%3];g.beginPath();g.moveTo(x,y-46);g.lineTo(x+(l?-1:1)*150,y+54);g.lineTo(x+(l?-1:1)*110,y+92);g.lineTo(x,y-14);g.fill();}
  for(let i=0;i<34;i++){const x=((i*97.3+t*(4+i%5))-camX*.9)%BW,y=((i*61.7-t*(5+i%4)*1.3)-camY*.9)%BH,X=Math.round(x<0?x+BW:x),Y=Math.round(y<0?y+BH:y),p=Math.sin(t*2+i*1.7);if(p<.1)continue;g.fillStyle='rgba(206,248,255,'+(p*.75).toFixed(2)+')';g.fillRect(X,Y,i%7?1:2,i%7?1:2);if(i%7===0&&p>.8){g.fillRect(X-2,Y,6,1);g.fillRect(X,Y-2,1,6);}}
  g.restore();}
/* the painting shown while a land is made ready */
function landPaint(g,L){const W2=216,H2=360,hall=L==='L_nhal2',home=!LANDS[L],h=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q);};
  const S1=home?[[26,22,48],[120,60,64],[226,140,72]]:hall?[[6,8,22],[26,30,70],[96,70,130]]:[[8,20,48],[30,92,122],[164,226,226]];
  for(let y=0;y<H2;y+=2){const k=y/H2*1.6,i=k<1?0:1,q=Math.min(1,k-i),c=S1[i].map((v,n)=>Math.round(v+(S1[i+1][n]-v)*q));g.fillStyle='rgb('+c+')';g.fillRect(0,y,W2,2);}
  for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.2+.7*h(i,3)).toFixed(2)+')';g.fillRect(Math.floor(h(i,1)*W2),Math.floor(h(i,2)*170),1,1);}
  if(home){for(let j=0;j<3;j++){g.fillStyle=['#4a3448','#34283a','#1c1a22'][j];for(let x=0;x<W2;x++){const y=210+j*34+Math.sin(x*.05+j*2)*10+Math.sin(x*.13+j)*4;g.fillRect(x,Math.round(y),1,H2);}}for(let i=0;i<16;i++)spire(g,h(i,5)*W2,300+h(i,6)*50,16,60+h(i,7)*40,0,['#0c1014','#14202a','#1a2a32','#24363c','#2e4448']);return;}
  g.globalCompositeOperation='lighter';for(let b=0;b<3;b++)for(let x=0;x<W2;x++){const y=70+b*22+Math.sin(x*.03+b*1.7)*18+Math.sin(x*.08+b)*6;g.fillStyle=['rgba(90,240,210,.07)','rgba(150,120,250,.07)','rgba(240,130,200,.05)'][b];g.fillRect(x,Math.round(y),1,46);}g.globalCompositeOperation='source-over';
  if(hall){for(let i=5;i>=0;i--){const k=1-i/6,d=26+k*92,yb=236+k*110;for(const s of [-1,1])spire(g,108+s*d,yb,8+k*20,130+k*250,-s*k*12,i>3?['#0a1826','#16324a','#22506a','#3a7890','#5ca0b4']:undefined);}
    const G=g.createRadialGradient(108,196,0,108,196,90);G.addColorStop(0,'rgba(240,255,255,.95)');G.addColorStop(1,'rgba(150,230,255,0)');g.fillStyle=G;g.fillRect(0,90,W2,220);g.fillStyle='#0d1e2e';for(let j=0;j<130;j++)g.fillRect(108-(10+j*.9),232+j,(10+j*.9)*2,1);g.fillStyle='rgba(180,240,255,.25)';for(let j=0;j<130;j+=9)g.fillRect(108-(8+j*.8),234+j,(8+j*.8)*2,2);}
  else{const far=['#1c4a5e','#28647a','#357c90','#4c96a8','#70b4c0'];for(let i=0;i<22;i++)spire(g,h(i,11)*W2,232,6+h(i,12)*8,30+h(i,13)*70,(h(i,14)-.5)*10,far);const c=cathedralArt();g.imageSmoothingEnabled=true;g.drawImage(c,108-74,236-136,148,136);g.imageSmoothingEnabled=false;
    for(let j=0;j<3;j++){g.fillStyle=['#2f8294','#1e5c70','#0e3040'][j];for(let x=0;x<W2;x++)g.fillRect(x,Math.round(230+j*36+Math.sin(x*.045+j*2.2)*7),1,H2);}g.fillStyle='rgba(214,252,255,.75)';for(let j=0;j<120;j++){const w=2+j*.26;g.fillRect(Math.round(108+Math.sin(j*.045)*16-w/2),234+j,Math.round(w),1);}
    for(let i=0;i<9;i++){const s=i&1?1:-1;spire(g,108+s*(58+h(i,21)*56),268+i*12,12+i*2,60+i*17,s*(4+i));}}
  g.fillStyle='#0a0c12';g.fillRect(105,300,7,14);g.fillRect(106,294,5,6);g.fillRect(103,303,2,8);g.fillStyle='#ffcf80';g.fillRect(113,306,2,3);}

/* ---------- pixel art: 16x16 drawings (left half, mirrored), smoothed up to 32x32, then shaded and detailed ---------- */
const K='#1a1410';
const PAL={k:K,G:'#4a8f32',L:'#6ab044',g:'#2f6a24',b:'#5a3a1e',B:'#7a5230',S:'#a8a49c',s:'#8a8680',W:'#f4f0e0',d:'#5c5852',
 R:'#a84a32',r:'#c86a4a',w:'#d8c8a0',Y:'#f0d060',H:'#b8bcc4',h:'#8a8e98',f:'#e8b890',O:'#d8782a',C:'#3a6ab8',P:'#7a48b0',p:'#4a2a70',
 M:'#ff8af0',o:'#c89a3a',m:'#5a4a6a',e:'#f0e060',T:'#4aa890',t:'#2a7a6a',D:'#1a5a50',v:'#3a5a2a',N:'#8a6a3a',n:'#6a4a2a',E:'#e04a3a',
 x:'#3a2a1a',l:'#d8b84a',q:'#5a4a3a'};
const E8='........';
const SPR={
 hero:{rows:[E8,'.....kkk','....kHHH','....kHhh','....kfff','....kfkf','...kkOOO','..kCkOOO','..kCCkOO','..kCCCkk','..kfCCCC','...kkCCl','....kCCC','....kqqk','....kxxk','....kkkk']},
 vessa:{rows:[E8,'..kk....','.kWWk..k','kWWWWk.k','kWoWWWkm','kWWWWWke','.kWWWWkm','.kwWWWkm','kwwwWkkm','kwowwk.m','kwwwwk.m','.kwwk..k','..kk....',E8,E8,E8]},
 hob:{rows:[E8,'....vkkk','...kkTTT','..kTTTTT','..kTTeTT','..kTTTTT','.kTTTTkk','.kTtTTTT','kTTtTTTT','kTttTTTT','kTttTTTt','kttkTTtt','.kk.kttt','....kttk','...kDDDk','...kkkkk']},
 brakka:{rows:['.k...k..','kGk.kGk.','kGkkkGkk','.kNNNNNN','kkNNNNNN','GkNENNNN','kkNNNNNN','.kNNkkkk','kkNNNNNN','GknNNNNN','kknnNNNN','.knnnNNn','.knnknnn','.knk.knn','.kkk.kkk',E8]},
 aldous:{rows:['....YYYY','...Y....','...Ykkkk','...kSSSS','..kSSkkk','..kSkkkk','..kSkkek','..kSSkkk','.kSSSSSS','.kSsSSSS','kSSsSSSS','kSssSSSS','kSssSSSS','kSsssSSS','kkssssss','.kkkkkkk']},
 oruun:{rows:['...kkkkk','..kPPPPP','.kPPPPPP','kPPkkkkk','kPkWWWMM','kPkWWMMk','kPPkkkkk','kPPPPPPP','.kPPpPPP','kkPppPPP','kPPppPPP','kPpkpPPP','kPpkpppP','kkpkpppp','..kkpkkp','...kkkkk']},
 stray:{rows:[E8,E8,E8,E8,'....kkkk','...kpppp','..kppppp','..kpMppp','..kppppp','.kpppppk','.kppkppp','.kpk.kpp','..k...kk',E8,E8,E8]},
 wisp:{rows:[E8,'.....kkk','....kMMM','...kMMWW','...kMWWW','...kMWWW','...kMMWW','....kMMM','.....kMM','......kM','.......k',E8,E8,E8,E8,E8]},
 tree:{rows:['....kkkk','..kkGLLG','.kGLLLLG','kGLLLGGG','kGLLGGGG','kGLGGGGG','kGGGGGGg','kgGGGGgG','.kgGGggG','..kggggg','...kkkbB','......bB','......bB','.....kbB','....kbbB','.....kkk'],shade:{G:'g',L:'G',B:'b'}},
 pine:{rows:['.......k','......kG','.....kGL','......kG','.....kGL','....kGLG','.....kGG','....kGLG','...kGLGG','..kGLGGG','...kkGGG','..kGLGGG','.kGGGGGG','..kkkkbB','......bB','......kk'],shade:{G:'g',L:'G',B:'b'}},
 rock:{rows:[E8,E8,E8,E8,E8,'.....kkk','...kkSSS','..kSSWSS','.kSSWSSS','.kSSSSSs','kSSSSsss','kSSsssss','kssssssd','.kdddddd','..kkkkkk',E8],shade:{S:'s',s:'d',W:'S'}},
 house:{rows:[E8,'.......k','......kR','.....kRr','....kRrR','...kRrRR','..kRrRRR','.kRrRRRR','kkkkkkkk','.kwwwwww','.kwYYwwb','.kwYYwwb','.kwwwwwb','.kwwwwwb','.kkkkkkk',E8],shade:{r:'R',w:'o'}},
 column:{rows:[E8,E8,'.....kkk','....kSSS','....kkSS','.....kSs','.....kSs','.....kSs','.....kSs','.....kSs','.....kSs','.....kSs','....kkSs','....kSSS','....kkkk',E8],shade:{S:'s',s:'d'}},
 grave:{rows:[E8,E8,E8,E8,E8,E8,'......kk','.....kSS','....kSSS','....kSSd','....kSdd','....kSSd','....kSSS','...kkSSS','...kgggg','....kkkk'],shade:{S:'s'}},
 bramble:{rows:[E8,E8,E8,E8,E8,'..k...k.','.kgk.kGk','kgGgkGgG','.kgGGgEg','kgGgGGgG','kGgEgGgg','.kgGggGg','kgGgGgEg','.kgggggg','..kkkkkk',E8]},
 fence:{rows:[E8,E8,E8,E8,E8,E8,E8,'.kk...kk','.kBk..kB','kBBBBBBB','kbbbbbbb','.kBk..kB','kBBBBBBB','kbbbbbbb','.kBk..kB','.kkk..kk']},
 well:{rows:[E8,'...kkkkk','..kRRRRR','.kRrrrrr','.kkkkkkk','...kb...','...kb..k','...kb..k','..kkkkkk','.kSSsSSs','.kSsSSsS','.kSSsSSs','.kSsSSsS','.kkkkkkk',E8,E8]},
 mill:{rows:[E8,E8,E8,'......kk','.....kRR','....kRRR','....kkkk','....kwww','....kwww','....kwwY','...kwwww','...kwwww','...kwwwb','...kwwwb','...kkkkk',E8],shade:{w:'o'}},
 idol:{rows:[E8,E8,E8,E8,'.....kkk','....kSSS','...kSSkk','...kSkMM','...kSSkk','....kSSS','.....kSS','.....kSs','....kkSs','...kSSSS','...kkkkk',E8],shade:{S:'s'}},
 tuft:{rows:[E8,E8,E8,E8,E8,E8,E8,E8,E8,E8,'..k...k.','.kLk.kLk','.kGLkLGk','kGLGLLGL','.kGGLGGL','..kkkkkk']},
 flowers:{rows:[E8,E8,E8,E8,E8,E8,E8,E8,E8,'..W...Y.','.WYW.YEY','..W...Y.','..G..MG.','.GG.MWMG','..G..MG.',E8]},
 bell:{rows:[E8,'.......k','......kY','.....kYY','....kYYY','....kYYY','....kYYY','...kYYYY','...kYYYY','..kYYYYY','..kYYYYY','.kkkkkkk','......kY','......kk',E8,E8],shade:{Y:'o'}},
 i_shield:{rows:[E8,'.kkkkkkk','.kCCCCCW','.kCCCCCW','.kCCCCCW','.kCCCCCW','.kCCCCCW','.kCCCCCW','..kCCCCW','..kCCCCW','...kCCCW','....kCCW','.....kCW','......kk',E8,E8],shade:{C:'p'}},
 i_potion:{rows:[E8,'.....kkk','.....kBB','......kk','......kW','......kW','.....kEE','....kEEE','...kEEEE','...kEEEE','...kEEEE','...kEEEE','....kEEE','.....kkk',E8,E8],shade:{E:'R'}},
 skarn:{rows:['...k....','..kmk.kk','..kmmkmm','...kmmmm','..kmmemm','..kmmmmY','...kmmYY','.kkmmmkY','kmmCmmmm','kmCCmmmm','kmCmmmmm','kCCmkmmm','kCmk.kmm','.kk..kYk','.....kYk','......kk']},
 cinder:{rows:['...E..E.','..EOE.EO','..kOOEOO','.kOOYOOO','.kOYkfff','..kOkfkf','..kOkfff','...kkfff','..kkRRRR','.kRRRwww','.kfRRwww','.kkRRwww','..kRRRww','..kRRRRR','..kkRRRR','...kkkkk']},
 twin:{rows:[E8,'..kkkkk.','.kSSSSSk','.kSkSSSk','.kSSSSSk','.kSSkkSk','..kSSSSk','...kkkkk','..kssssS','.ksSssSS','.ksSssSS','.kssSssS','..ksssss','..kssksk','..kkk.kk',E8],shade:{S:'s',s:'d'}},
 chest:{rows:[E8,E8,E8,E8,E8,E8,E8,'..kkkkkk','.kBBBBBB','.kBBBBBY','.kkkkkkY','.kbbbbbY','.kbbbbbb','.kbbbbbb','.kkkkkkk',E8]},
 thicket:{rows:[E8,E8,E8,E8,E8,'..k...k.','.kLk.kGk','kLGgkGLG','.kLGGgLg','kLGgGGLG','kGgLgGgL','.kLGLgGg','kLGgGLLg','.kgLgggg','..kkkkkk',E8]},
 i_bolt:{rows:[]},i_flame:{rows:[]},i_echo:{rows:[]},
 i_sword:{rows:[]},i_back:{rows:[]},i_veil:{rows:[]},i_wave:{rows:[]},i_thorn:{rows:[]},i_moon:{rows:[]}
};
SPR.apple=SPR.tree;
SPR.oruun.pal={P:'#2a1e5c',p:'#181036'}; // visuals live 21 Dec: Oruun is made of night sky
SPR.house2={rows:SPR.house.rows,shade:{r:'R',w:'o'},pal:{R:'#4a5a7a',r:'#6a7a9a'}};
const DETAIL={
 hero(p){p('#fff',12,10);p('#fff',18,10);p('#f0d060',15,22,2,2);p(K,24,9,1,18);p('#7a5230',25,10,2,17);p(K,22,6,8,1);p(K,21,7,1,6);p(K,30,7,1,6);p('#c8ccd4',22,7,8,5);p('#8a8e98',22,12,8,1);p('#eef0f4',23,8,5,1);},
 vessa(p){p(K,13,2,1,4);p(K,18,2,1,4);p('#f0e060',12,1,2,2);p('#f0e060',18,1,2,2);p('#c89a3a',5,7,3,3);p('#c89a3a',24,7,3,3);p(K,6,8);p(K,25,8);},
 hob(p){p(K,13,13,6,1);p(K,11,9);p(K,20,9);p('#7fd8c8',6,27,1,3);p('#7fd8c8',24,24,1,3);p('#7fd8c8',10,30,1,2);},
 brakka(p){p('#f4f0e0',11,14,2,4);p('#f4f0e0',19,14,2,4);p('#fff',11,10);p('#fff',21,10);},
 aldous(p){p(K,12,21,8,1);p('#f0d060',13,22,6,5);p('#c89a3a',13,26,6,1);p('#f8e890',14,22,1,4);p(K,15,27,2,2);},
 oruun(p){p(K,15,8,2,4);p('#fff',13,8,1,1);p('#ff8af0',15,13,2,2);p('#ff8af0',15,16,2,1);[[9,18],[21,20],[12,25],[19,27],[7,23],[24,15],[15,22]].forEach(([i,j],n)=>p(n%3?'#c8b0ff':'#fff',i,j));},
 wisp(p){p('#fff',14,8,2,2);},
 apple(p){[[8,6],[21,8],[12,14],[22,15],[6,13],[16,4],[15,10]].forEach(([x,y])=>{p('#e04a3a',x,y,2,2);p('#ff9a8a',x,y);});},
 mill(p,x,frame){
  x.save();x.translate(16,11);x.rotate(frame?Math.PI/4:0);
  for(let a=0;a<4;a++){x.rotate(Math.PI/2);x.fillStyle=K;x.fillRect(-2,-1,15,5);x.fillStyle='#e8dcc0';x.fillRect(-1,0,13,3);x.fillStyle='#b8a888';x.fillRect(2,2,10,1);}
  x.restore();p(K,14,9,4,4);p('#7a5230',15,10,2,2);},
 i_sword(p){for(let i=0;i<17;i++){p('#eef0f4',25-i,4+i,2,2);p('#8a8e98',26-i,6+i);}for(let j=0;j<8;j++)p('#e8c25a',5+j,17+j,2,2);p('#7a5230',5,24,3,3);p('#7a5230',3,26,3,3);p(K,2,28,2,2);},
 i_back(p){p('#e8dfc8',9,14,17,4);for(let j=0;j<8;j++)p('#e8dfc8',4+j,15-j,1,2+2*j);},
 i_veil(p){[[7,9,6],[16,6,7],[22,14,5],[11,18,7],[20,22,4],[5,21,3]].forEach(([x,y,s])=>{p('#d8c8a0',x,y,s,s);p('#f4f0e0',x,y,s-2,1);});},
 i_wave(p){for(let x=2;x<30;x++){const y=9+Math.round(3*Math.sin(x/3));p('#5a96cc',x,y,1,3);p('#cfe4f0',x,y);p('#7fc8d8',x,y+10,1,3);}},
 i_thorn(p){p('#4a8f32',15,3,2,26);[[10,7],[17,12],[10,17],[17,22]].forEach(([x,y])=>{p('#6ab044',x,y,5,2);p(K,x===10?9:22,y);});p('#e04a3a',14,2,4,3);},
 skarn(p){p('#fff',11,8);p('#fff',21,8);p('#f8e890',15,10,2,1);},
 cinder(p){p('#fff8c0',15,2,2,3);p(K,13,12,6,1);},
 twin(p){p('#dc84e6',6,6);p('#dc84e6',24,6);},
 chest(p){p('#f8e890',15,19,2,3);p('#fff',15,19);},
 i_bolt(p){for(let y=2;y<15;y++)p('#f0d060',Math.round(19-(y-2)*.55),y,6,1);p('#f0d060',9,13,15,3);for(let y=15;y<30;y++)p('#f0d060',Math.round(19-(y-15)*.75),y,Math.max(1,5-Math.floor((y-15)/4)),1);for(let y=3;y<13;y++)p('#fff6c0',Math.round(20-(y-2)*.55),y);},
 i_flame(p){for(let y=3;y<30;y++)for(let x=4;x<28;x++){const w=y<18?(y-2)*.55:Math.sqrt(Math.max(0,90-(y-20)**2));if(Math.abs(x-16)<w)p(y<9?'#e04a3a':'#d8782a',x,y);}for(let y=14;y<29;y++)for(let x=9;x<23;x++)if((x-16)**2+(y-22)**2<30)p('#f0d060',x,y);},
 i_echo(p){for(let y=2;y<30;y++)for(let x=2;x<30;x++){const d=Math.hypot(x-16,y-16);if(Math.abs(d-6)<1.1)p('#e8f4ff',x,y);else if(Math.abs(d-12)<1.1)p('#7fc8d8',x,y);}p('#fff',15,15,2,2);},
 i_moon(p){for(let y=4;y<28;y++)for(let x=4;x<28;x++){const a=(x-16)**2+(y-16)**2<121,b=(x-21)**2+(y-13)**2<90;if(a&&!b)p('#dc84e6',x,y);}}
};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mul=(h,f)=>{const c=hex(h).map(v=>Math.max(0,Math.min(255,Math.round(v*f))));return `rgb(${c})`;};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const sprCache={};
function spr(name,frame){ // 32x32 canvas
  if(window.B4&&B4.npc[name])return B4.npc[name];
  const B=window.ART;if(B&&B.map[name]){const k='art|'+name;if(sprCache[k])return sprCache[k];const i=B.img[B.map[name]];
    if(i){const s=Math.max(i.width,i.height),c=document.createElement('canvas');c.width=c.height=s;c.getContext('2d').drawImage(i,(s-i.width)/2,s-i.height);c.art=B.size[name]||0;if(name==='mothling')c.frames=B.img['mothling-flutter']||null;c.anim=B.anim&&B.anim[name]||null;return sprCache[k]=c;}}
  const key=name+'|'+(frame||0);if(sprCache[key])return sprCache[key];
  const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');
  const p=(c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(i,j,w,h);};
  if(name==='reeds'){
    const rng=mulberry(7);
    for(let c=1;c<31;c+=2){const h=12+Math.floor(rng()*14),o=frame&&h>18?1:0;p(rng()<.5?'#6ab044':'#4a8f32',c,32-h,1,h);p('#3a6224',c+1,32-h+4,1,h-4);p('#8a5a2a',c+o,32-h-3,2,4);}
    return sprCache[key]=cv;
  }
  if(name==='blob'){const g=x.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return sprCache[key]=cv;}
  if(name==='ring'){x.strokeStyle='#f0d060';x.lineWidth=3;x.beginPath();x.arc(16,16,11,0,7);x.stroke();return sprCache[key]=cv;}
  if(name==='puff'){const g=x.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return sprCache[key]=cv;}
  const sp=SPR[name],pal=sp.pal?{...PAL,...sp.pal}:PAL,g16=[];
  for(let j=0;j<16;j++){const l=(sp.rows[j]||E8).padEnd(8,'.').slice(0,8),row=[];
    for(let i=0;i<16;i++){let ch=i<8?l[i]:l[15-i];if(ch==='.'){row.push(null);continue;}if(i>=8&&sp.shade&&sp.shade[ch])ch=sp.shade[ch];row.push(pal[ch]||'#ff00ff');}
    g16.push(row);}
  const at=(i,j)=>(g16[j]&&g16[j][i]!==undefined)?g16[j][i]:null,g=[];
  for(let j=0;j<32;j++)g.push(new Array(32).fill(null));
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){ // Scale2x
    const P=at(i,j),A=at(i,j-1),B=at(i+1,j),C=at(i-1,j),D=at(i,j+1);
    g[2*j][2*i]=(C===A&&C!==D&&A!==B)?A:P;g[2*j][2*i+1]=(A===B&&A!==C&&B!==D)?B:P;
    g[2*j+1][2*i]=(D===C&&D!==B&&C!==A)?C:P;g[2*j+1][2*i+1]=(B===D&&B!==A&&D!==C)?D:P;
  }
  const edge=c=>!c||c===K,sway=frame&&(name==='tree'||name==='pine'||name==='apple'),walk=frame&&name.startsWith('hero');
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const c=g[j][i];if(!c)continue;
    let f=1;if(c!==K){if(edge(g[j-1]&&g[j-1][i]))f=1.17;else if(edge(g[j+1]&&g[j+1][i]))f=.8;else if(edge(g[j][i+1]))f=.88;else if((i*7+j*13)%11===0)f=.94;}
    let xi=i,yj=j;if(sway&&j<16)xi=i+1;if(walk&&j>=26)yj=i<16?j-2:j;
    p(c===K?K:mul(c,f),xi,yj);
  }
  if(DETAIL[name])DETAIL[name](p,x,frame||0);
  return sprCache[key]=cv;
}
const urls={};
function url(name,bg){if(name&&name.slice(0,5)==='mv25:'){const [,m,old]=name.split(':');return icon25('move/'+m,old);} if(name&&name.slice(0,3)==='b4:'){const [,m,f]=name.split(':');return window.B4?B4.icon(m):url(f,bg);} if(name&&name.slice(0,3)==='wi_')return window.ART_SRC?ART_SRC('weapon-icon/'+name.slice(3),'px/'+name+'.png'):'px/'+name+'.png'; // visuals live (22 Dec): ChatGPT's weapon icons are files, one per weapon
 const k=name+(bg||'');if(urls[k])return urls[k];try{const src=spr(name),n=src.npc?64:window.ART&&ART.map[name]?Math.max(32,src.width):32,cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,n,n);}x.drawImage(src,0,0,n,n);return urls[k]=cv.toDataURL();}catch(e){return '';}}
const portrait=name=>url(name,'#221d2a');

/* ---------- ground textures, 32x32, with ragged borders where two kinds of ground meet ---------- */
const BASE={grass:['#4a7a2c','#44722a','#518233'],barley:['#6f5f26','#665722','#786829'],marsh:['#3a5f3a','#34563a','#2f5048'],path:['#8a6a42','#7e603b','#95744c'],shore:['#b8a070','#a89060','#c4ac7c'],rim:['#9a968e','#a8a49c'],shade:['rgba(4,8,30,.4)']};
const PRI={grass:5,barley:4,marsh:3,path:2};
function tileCanvas(type,variant,nb,frame){
  const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),rng=mulberry(type.length*977+variant*131+type.charCodeAt(0)*7);
  const p=(c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(i,j,w,h);},R=n=>Math.floor(rng()*n);
  const ground=(cols,n)=>{p(cols[0],0,0,32,32);for(let k=0;k<n;k++)p(cols[1+R(cols.length-1)],R(31),R(31),1+R(2),1+R(2));};
  frame=frame||0;
  if(type==='grass'){ground(BASE.grass,110);for(let n=0;n<30;n++){const i=R(30),j=1+R(28);p('#6aa042',i,j,1,3);p('#3a6224',i+1,j+2);}
    if(variant===3)[[7,9,'#f0e060'],[22,20,'#f4f0e0'],[15,27,'#f0e060'],[26,6,'#ff8af0']].forEach(([i,j,c])=>{p(c,i-1,j,3,1);p(c,i,j-1,1,3);p('#d8782a',i,j);});}
  else if(type==='path'){ground(BASE.path,120);for(let n=0;n<3;n++)p('#735735',R(20),4+R(26),8+R(6),1);for(let n=0;n<6;n++){const i=R(28),j=R(28);p('#b09570',i,j,3,2);p('#c8b088',i,j);p('#6a5030',i,j+2,3,1);}}
  else if(type==='barley'){ground(BASE.barley,80);for(let i=1;i<31;i+=3){const j=R(6),h=14+R(10),o=frame&&i%2?1:0;p('#b89632',i,j+5,1,h);p('#8a6f24',i+1,j+7,1,h-3);p('#e8cc60',i+o-1,j,3,5);p('#f8e488',i+o,j,1,3);}}
  else if(type==='marsh'){ground(BASE.marsh,100);for(let n=0;n<4;n++){const i=R(22),j=R(27);p('#2a4a6a',i,j,8,3);p('#2a4a6a',i+1,j-1,6,5);p('#4a78a0',i+2,j,3,1);}for(let n=0;n<14;n++){const i=R(30),j=R(28);p('#5a8a4a',i,j,1,3);}}
  else if(type==='starfloor'||type==='starvein'){ // visuals live 21 Dec: Oruun's Bed, black glass with stars in it and pink seams of dream
    const v=type==='starvein';ground(['#17122a','#1d1733','#130f22','#221a3a'],150);p('#2e2548',0,0,32,1);p('#2e2548',0,0,1,32);p('#0c0918',0,31,32,1);p('#0c0918',31,0,1,32);
    if(variant)p('#2a2244',16,1,1,30);
    for(let n=0;n<10;n++){const i=R(30)+1,j=R(30)+1;p(R(3)?'#8a78c8':'#ffffff',i,j);}
    for(let k=0;k<(v?3:1);k++){let i=R(28)+2,j=0;for(let n=0;n<34;n++){p(v?'#ff8af0':'#6a3a8a',i,j);if(v&&n%4===0)p('#ffd8ff',i,j);j+=1;i+=R(3)-1;if(j>31)break;}}
    if(frame&&v)for(let n=0;n<4;n++)p('#ffe8ff',R(31),R(31));}
  else if(type==='water'||type==='god'){const g=type==='god';ground(g?['#4a2a70','#52307c','#44266a']:['#2a5a8a','#265280','#2e6092'],70);
    for(let n=0;n<9;n++){const w=5+R(5),i=(R(32)+frame*4)%32,j=1+R(29),hi=g?'#b868dc':'#5a96cc',lo=g?'#341c52':'#1f4670';
      p(hi,i,j,w,1);p(hi,i-32,j,w,1);p(lo,i+2,j+1,w,1);p(lo,i-30,j+1,w,1);if(n<3){p(g?'#f0c0ff':'#cfe4f0',i+1,j,2,1);}}
    if(g)for(let n=0;n<7;n++){const a=(n*7+frame*3)%5;p(a?'#c8a8ff':'#ffffff',R(31),R(31));}}
  else if(type==='stone'){ground(['#7a7670','#6e6a64','#86827c'],140);for(let k=0;k<2;k++){let i=4+R(22),j=R(6);for(let n=0;n<16;n++){p('#4e4c48',i,j);p('#8e8a84',i+1,j);j+=1+R(2);i+=R(3)-1;}}for(let n=0;n<5;n++)p('#7a8a5a',R(29),R(30),2+R(2),1);}
  else if(type==='cliff'){for(let c=0;c<4;c++){const y=c*8,o=c%2?8:0;for(let b=-1;b<2;b++){const bx=b*16+o,col=['#625e57','#5a564f','#6a665e'][R(3)];p(col,bx,y,16,8);p('#7e7a72',bx,y,16,1);p('#35332f',bx,y+7,16,1);p('#35332f',bx,y,1,8);for(let n=0;n<7;n++)p(n%2?'#55514a':'#706c64',bx+1+R(14),y+1+R(6),1+R(2),1);}}
    for(let n=0;n<5;n++)p('#4a6a3a',R(30),R(31),2,1+R(2));}
  else if(type==='earth'){ground(['#5a4630','#52402c','#644e36'],130);for(let n=0;n<3;n++)p('#4a3826',0,8+n*8+R(3),32,1);for(let n=0;n<6;n++){const i=R(28),j=6+R(24);p('#7a6a52',i,j,3,2);p('#948468',i,j);}p('#3f6a27',0,0,32,4);for(let i=0;i<32;i++)p('#33561f',i,4,1,1+R(3));}
  else if(type==='planks'){for(let b=0;b<4;b++){const y=b*8;p(b%2?'#8a6238':'#94693c',0,y,32,7);p('#5a3a1e',0,y+7,32,1);p('#a87c48',0,y,32,1);for(let n=0;n<5;n++)p('#7a5430',R(26),y+2+R(4),5,1);p('#3a2a1a',2,y+3);p('#3a2a1a',29,y+3);}}
  else if(type==='stairs'){for(let b=0;b<4;b++){const y=b*8;p('#8a8680',0,y,32,8);p('#a8a49c',0,y,32,2);p('#5c5852',0,y+6,32,2);for(let n=0;n<6;n++)p('#7a7670',R(30),y+2+R(4),2,1);}}
  if(nb)nb.forEach((v,dir)=>{
    if(!v)return;const cols=BASE[v],foam=v==='shore',lo=v==='rim'?2:foam?2:3,hi=v==='rim'?3:foam?5:8;let d=lo+R(hi-lo+1);
    for(let i=0;i<32;i++){
      if(i%2===0)d=Math.max(lo,Math.min(hi,d+R(3)-1));
      for(let j=0;j<=d;j++){const c=j===d?(foam?'#cfe4f0':v==='rim'||v==='shade'?null:cols[1]):cols[R(cols.length)];if(!c)continue;
        const [px,py]=dir===0?[i,j]:dir===1?[31-j,i]:dir===2?[i,31-j]:[j,i];p(c,px,py);}
    }
  });
  return cv;
}


/* ---------- v0.02 art: monsters, new demigods, the deep, gate and icons ---------- */
Object.assign(PAL,{V:'#8ad0f0',Z:'#c86a2a',z:'#8a4a1a',u:'#4a4058',U:'#6a5a80'});
Object.assign(SPR,{
 mothling:{rows:[E8,E8,E8,E8,E8,'...k....','..kwk..k','.kwWwk.k','.kwowkkm','.kwwwkem','..kwwkkm','.kwowk.k','..kwk...','...k....',E8,E8]},
 bogspawn:{rows:[E8,E8,E8,E8,E8,E8,'.....kkk','....kTTT','...kTTTT','..kTTeTT','..kTTTTT','.kTTtTTT','.kTttTTT','kTtttttT','kkkkkkkk',E8]},
 stonekin:{rows:[E8,E8,E8,'....kkkk','...kSSSS','...kSkkS','...kSekS','...kSSSS','.kkkSSSS','kSSkSsSS','kSsksSSS','kSsksSSS','.kk.kSSS','...kSSkS','...kSSkS','...kkk.k'],shade:{S:'s',s:'d'}},
 thornling:{rows:[E8,E8,E8,E8,'...k.k..','..kGkGk.','.kGLGLGk','.kGeGLGG','kGLGGGLG','kGGLGEGG','.kGGGGGG','..kGLGGk','...kbkbk','...kb.kb','...kk.kk',E8],shade:{G:'g',L:'G'}},
 ghoul:{rows:[E8,E8,E8,'....kkkk','...kWWWW','...kWkkW','...kWekW','....kWWW','..kkqqqq','.kWkqqqq','.kWkqqqq','..kkqqqq','...kqqkq','...kWkkW','...kWk.k','...kk...']},
 silkling:{rows:[E8,E8,E8,E8,E8,'k..k....','.k..k.kk','..k.kkxx','kkkkxxex','..k.kxxx','.k..kxxx','k..k.kkx','.......k',E8,E8,E8]},
 corve:{rows:['.....kkk','....kvvv','...kvvvv','...kvkff','...kvfkf','...kvfff','..kkvvvv','.kNkvvvv','.kNkvvNv','.kNkkvvv','..kfkvvv','...kkvvN','....kvvv','....kNNk','....kxxk','....kkkk']},
 silk:{rows:[E8,'k......k','.k...kkk','..k.kmmm','kk.kmmmm','..kkmeMm','.k.kmmmm','k..kkmmm','...k.kmm','..k.kxxx','.k..kxxx','k..kxxxx','...k.kxx','..k...kk',E8,E8]},
 rust:{rows:['....kkkk','...kHHHH','...kHkkk','...kHkkO','...kHHHH','..kkkHHH','.kOHkHHH','.kHHkOHH','.kHOkHHH','.kkkkHHH','...kHHHH','...kHhkH','...kHhkH','...kOh.k','...kkk..',E8],shade:{H:'h'}},
 gorm:{rows:['.Y..Y..Y','.YkkYkkY','..kYYYYY','..knnnnn','.knNeNNN','.knNNNNN','.knnNkkN','kknnnNNN','knNnnnnN','knNNnnnn','.knNnNnn','.kn.knNn','kn..kn.n','k..kn..n','..kn...n','..k....k']},
 nhal:{rows:['.......k','......kW','.....kWV','....kWVV','....kVWV','...kVVkk','...kVkek','...kVVkk','..kVVWVV','..kWVVVW','.kVVWVVV','.kVWVVVW','kVVVWVVV','kWVVVVWV','kkkkkkkk',E8]},
 wdoor:{rows:[E8,'.......k','......kZ','......kW','.......k','..kkkkkk','..kZZZZZ','..kSssss','..kSsZss','..kSssss','..kZZZZZ','..kSssss','..kSszss','..kSssss','..kSssss','..kkkkkk']}, // v0.39: the Gate-warden's cell door in the deep's west walk, his lamp still kept above it (finds.js)
 wdoor2:{rows:[E8,'.......k','......kZ','......kW','.......k','..kkkkkk','..kZZZZZ','..kSkkkk','..kSkkkk','..kSkkkk','..kSkkkk','..kSkkkb','..kSkkbb','..kSkkkk','..kSkkkk','..kkkkkk']}, // v0.39: the same door, opened
 skep:{rows:[E8,E8,E8,E8,E8,'......kk','.....kll','....klol','...kNNNN','...kllol','..klollo','..kNNNNN','..kllolx','.kBBBBBB','.kbkkkbk',E8]}, // v0.38: the old skeps in the orchard (finds.js)
 kiln:{rows:[E8,E8,E8,'.....kkk','....kRRR','...kRrRR','..kRrRRR','..kRRRRR','.kRRRRkk','.kRRRkOO','.kRRkOYY','.kRRkOYY','.kRRkkkk','kkkkkkkk',E8,E8],shade:{r:'R'}},
 rubble:{rows:[E8,E8,E8,E8,E8,E8,E8,'....kkk.','..kkSSSk','.kSSsSSS','kSSSskkk','kSsSkSSS','kssskSss','.kkkkkkk',E8,E8],shade:{S:'s',s:'d'}},
 mushroom:{rows:[E8,E8,E8,E8,E8,E8,'......kk','.....kMM','....kMMW','....kMMM','.....kkk','......kW','..kk..kW','.kMMk.kW','.kkkk.kk',E8]},
 crystal:{rows:[E8,'.......k','......kV','......kV','.....kVW','..k..kVW','.kVk.kVV','.kVWkVVV','.kVVkVVW','kVVWkVVV','kVVVkVVV','kkkkkkkk',E8,E8,E8,E8]},
 frag:{rows:[E8,E8,'.......k','......kM','......kW','.....kMW','.....kMM','....kMMW','....kMMM','.....kMM','......kM','.......k',E8,E8,E8,E8]},
 gate:{rows:['...kkkkk','..kSSSSS','.kSSkkkk','.kSkYYYY','kSSkYkkk','kSkYkk..','kSkYk...','kSkYk...','kSkYk...','kSkYk...','kSkYk...','kSkYk...','kSkYk...','kSSkk...','kkkkk...',E8],shade:{S:'s'}},
 herob:{rows:SPR.hero.rows},heror:{rows:SPR.hero.rows},
 beacon:{rows:[E8,E8,E8,E8,E8,E8,'.kkkkkkk','.kSSSSSS','..kSSSSS','...kkkkk','.....kSS','.....kSs','.....kSs','.....kSs','....kkSs','...kSSSS'],shade:{S:'s',s:'d'}},
 i_bow:{rows:[]},i_wand:{rows:[]},i_scroll:{rows:[]},i_riposte:{rows:[]},i_snare:{rows:[]},i_quake:{rows:[]},i_boots:{rows:[]},i_maul:{rows:[]},i_longbow:{rows:[]},i_staff:{rows:[]},i_turn:{rows:[]},i_seal:{rows:[]},web:{rows:[]}
});
Object.assign(DETAIL,{
 mothling(p){p('#f0e060',14,8,1,2);p('#f0e060',17,8,1,2);},
 bogspawn(p){p('#fff',10,18);p('#fff',21,18);p(K,13,24,6,1);},
 stonekin(p){p('#f0d060',10,12,2,2);p('#f0d060',20,12,2,2);},
 thornling(p){p('#e04a3a',9,14,2,2);p('#e04a3a',21,14,2,2);},
 ghoul(p){p('#7fd8c8',9,12,2,2);p('#7fd8c8',21,12,2,2);},
 silkling(p){p('#e04a3a',13,16);p('#e04a3a',18,16);},
 corve(p){for(let i=0;i<20;i++)p('#8a5a2a',27+Math.round(Math.sin(i/6.3*Math.PI)*3),6+i);p('#d8d8c8',27,6,1,20);},
 silk(p){p('#e04a3a',11,10);p('#e04a3a',20,10);p('#e04a3a',13,12);p('#e04a3a',18,12);},
 rust(p){p('#f0d060',10,6,3,1);p('#f0d060',19,6,3,1);for(let i=0;i<14;i++)p('#c8ccd4',28,8+i);p('#8a8e98',29,9,1,13);p('#d8b84a',26,21,5,1);},
 gorm(p){p('#7fd860',10,8);p('#7fd860',21,8);},
 nhal(p){p('#fff',12,12);p('#fff',19,12);},
 kiln(p,x,f){p(f?'#f0d060':'#d8782a',13,20,6,3);},
 mushroom(p){p('#fff',12,15);},
 herob(p){p('#fff',12,10);p('#fff',18,10);p('#f0d060',15,22,2,2);for(let i=0;i<18;i++)p('#8a5a2a',27+Math.round(Math.sin(i/17*Math.PI)*3),8+i,1,1);p('#e8e0d0',27,8,1,18);},
 heror(p){p('#fff',12,10);p('#fff',18,10);p('#f0d060',15,22,2,2);p('#7a5230',26,10,2,17);p('#f0d060',25,6,4,4);p('#d8782a',26,7,2,2);p('#fff6c0',26,6,1,1);},
 beacon(p,x,f){if(!f){p('#5c5852',6,13,20,2);p('#8a3a2a',13,13,3,1);return;}
   const h=f===2?1:0;for(let y=0;y<13;y++){const w=Math.round((y<5?y*1.2:6-(y-5)*.15)*(1+.08*h));if(w<=0)continue;const yy=13-y-1+h;p(y<4?'#e04a3a':'#d8782a',16-w,yy,w*2,1);}
   for(let y=3;y<10;y++){const w=Math.max(1,Math.round(3-(y-3)*.35));p('#f0d060',16-w,13-y+h,w*2,1);}p('#fff6c0',15,9+h,2,3);},
 crystal(p){p('#fff',14,6,1,3);},
 gate(p){for(let i=0;i<12;i++)p('#dc84e6',8+(i%6)*3,12+Math.floor(i/6)*4,2,2);},
 web(p){const c='rgba(240,240,232,.92)';for(let a=0;a<8;a++){const an=a*Math.PI/4;for(let r=0;r<15;r++)p(c,Math.round(16+Math.cos(an)*r),Math.round(16+Math.sin(an)*r));}
   for(const R of [5,9,13])for(let a=0;a<48;a++){const an=a/48*Math.PI*2;p(c,Math.round(16+Math.cos(an)*R),Math.round(16+Math.sin(an)*R));}},
 i_bow(p){for(let y=3;y<29;y++){const x=Math.round(9+Math.sin((y-3)/26*Math.PI)*10);p('#8a5a2a',x,y,2,1);}p('#e8e0d0',9,4,1,24);for(let x=6;x<27;x++)p('#c8ccd4',x,16);p('#e04a3a',24,15,3,3);},
 i_wand(p){for(let i=0;i<18;i++)p('#7a5230',6+i,25-i,2,2);for(let y=2;y<12;y++)for(let x=20;x<30;x++)if((x-25)**2+(y-7)**2<20)p((x+y)%3?'#d8782a':'#f0d060',x,y);p('#fff6c0',24,6,2,2);},
 i_scroll(p){p('#d8c8a0',7,6,18,20);p('#b8a880',5,4,22,3);p('#b8a880',5,25,22,3);for(let i=0;i<5;i++)p('#7a6a52',9,10+i*3,13-(i%2)*4,1);},
 i_riposte(p){for(let i=0;i<20;i++){p('#c8ccd4',6+i,6+i,2,2);p('#c8ccd4',26-i,6+i,2,2);}p('#d8b84a',5,24,6,2);p('#d8b84a',21,24,6,2);},
 i_snare(p){DETAIL.web(p);},
 i_quake(p){p('#7a6a52',2,18,28,10);let x=16;for(let y=18;y<28;y++){x+=(y%3)-1;p(K,x,y,2,1);}p('#a89878',2,18,28,2);for(let i=0;i<5;i++)p('#c8b088',4+i*6,12-i%2*3,3,3);},
 i_boots(p){p('#7a5230',9,6,8,16);p('#7a5230',9,20,16,6);p('#5a3a1e',9,25,17,2);p('#d8b84a',9,10,8,2);},
 i_maul(p){for(let i=0;i<18;i++)p('#7a5230',6+i,26-i,2,2);p('#4a8f32',16,3,13,10);p('#2f6a24',16,10,13,3);p('#e04a3a',19,5,2,2);},
 i_longbow(p){DETAIL.i_bow(p);p('#d8b84a',17,14,3,5);},
 i_staff(p){for(let i=0;i<20;i++)p('#c8ccd4',8+i*.5|0,29-i,2,1);for(let y=2;y<12;y++)for(let x=12;x<24;x++)if(Math.abs(x-18)+Math.abs(y-7)<6)p(['#8ad0f0','#dc84e6','#f0d060'][(x+y)%3],x,y);},
 i_turn(p){for(let y=4;y<28;y++){const w=Math.abs(16-y)*.7+1;p('#d8c8a0',16-w|0,y,w*2|0,1);}p('#7a5230',8,3,16,2);p('#7a5230',8,27,16,2);p('#e8c25a',14,20,4,6);},
 i_seal(p){for(let y=4;y<28;y++)for(let x=4;x<28;x++)if((x-16)**2+(y-16)**2<130)p((x-16)**2+(y-16)**2<70?'#dc84e6':'#7a48b0',x,y);p('#fff',14,10,4,12);}
});
SPR.web.rows=[];
/* v0.06 stillroom icons */
SPR.i_candle={rows:[]};SPR.i_still={rows:[]};
Object.assign(DETAIL,{
 i_candle(p){p('#4a4058',8,26,16,3);p('#6a5a80',9,26,14,1);p('#c8bca8',12,12,8,14);p('#e8dfc8',12,12,2,14);p('#8a8070',19,12,1,14);p(K,15,9,2,3);
   for(let y=1;y<10;y++){const w=Math.max(1,Math.round(3-Math.abs(y-6)*.5));p(y<4?'#dc84e6':'#f0d060',16-w,y,w*2,1);}p('#fff6c0',15,6,2,2);},
 i_still(p){for(let y=10;y<29;y++)for(let x=4;x<28;x++)if((x-16)**2+((y-20)*1.2)**2<100)p((x+y)%5?'#7a5230':'#5a3a1e',x,y);
   p('#c89a3a',13,4,6,7);p(K,12,3,8,1);for(let i=0;i<9;i++)p('#c8ccd4',19+i,5+i);p('#7fd8c8',26,15,2,3);p('#d8782a',9,25,14,2);}
});
/* v0.05 gear icons */
Object.assign(SPR,{i_ring:{rows:[]},i_cloak:{rows:[]},i_mail:{rows:[]},i_tali:{rows:[]},i_eye:{rows:[]}});
Object.assign(DETAIL,{
 i_ring(p){for(let y=6;y<30;y++)for(let x=4;x<28;x++){const d=Math.hypot(x-16,y-19);if(d<9.5&&d>5.5)p(d<7?'#a8862a':'#e8c25a',x,y);}
   for(let y=2;y<11;y++)for(let x=11;x<22;x++)if(Math.abs(x-16)+Math.abs(y-6)<5)p((x+y)%3?'#e04a3a':'#ff9a8a',x,y);p('#fff',15,4);},
 i_cloak(p){for(let y=4;y<30;y++){const w=Math.round(4+(y-4)*.42);p(y<8?'#5a3a70':'#7a48b0',16-w,y,w*2,1);p('#4a2a60',16-w,y,2,1);p('#9a68c8',16+w-3,y,2,1);}
   p(K,10,4,12,2);p('#e8c25a',14,6,4,3);},
 i_mail(p){for(let y=5;y<29;y++){const w=y<10?6+(y-5):11-(y>22?y-22:0);p('#8a8e98',16-w,y,w*2,1);}
   for(let y=6;y<28;y+=2)for(let x=6;x<27;x+=3)p('#c8ccd4',x+(y%4?1:0),y);p(K,13,5,6,3);},
 i_tali(p){p('#c89a3a',15,2,2,8);for(let y=9;y<29;y++)for(let x=6;x<27;x++){const d=Math.hypot(x-16,y-19);if(d<9)p(d<5?'#f0d060':'#d8782a',x,y);}p('#fff6c0',13,15,2,2);},
 i_eye(p){for(let y=8;y<25;y++)for(let x=3;x<30;x++){const a=Math.abs(x-16)/13,h=8*(1-a*a);if(Math.abs(y-16)<h)p('#e8dfc8',x,y);}
   for(let y=10;y<23;y++)for(let x=10;x<23;x++)if((x-16)**2+(y-16)**2<30)p('#dc84e6',x,y);p(K,14,14,4,4);p('#fff',18,12,2,2);}
});
const _tile=tileCanvas;
tileCanvas=function(type,variant,nb,frame){
  if(!['cave','cavewall','cavetop','quarry','down'].includes(type))return _tile(type,variant,nb,frame);
  const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'),rng=mulberry(type.length*577+variant*97+7);
  const p=(c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(i,j,w,h);},R=n=>Math.floor(rng()*n);
  const ground=(cols,n)=>{p(cols[0],0,0,32,32);for(let k=0;k<n;k++)p(cols[1+R(cols.length-1)],R(31),R(31),1+R(2),1+R(2));};
  if(type==='cave'){ground(['#5e5650','#554e49','#665e57'],140);for(let k=0;k<3;k++){const i=R(24),j=R(24);p('#3a3431',i,j,8,1);p('#3a3431',i,j,1,6);}for(let n=0;n<4;n++)p('#6a625a',R(30),R(30),2,1);if(variant===3){for(let n=0;n<7;n++){const i=1+R(25),j=1+R(26);p('#2a6a5a',i,j,6,3);p('#4ab89a',i+1,j,4,2);p('#8af0d0',i+2,j,2,1);}for(let n=0;n<16;n++)p(['#5ad0b0','#b8fff0'][R(2)],R(31),R(31),1,1);}} // v0.36: glow-moss
  else if(type==='cavewall'){for(let c=0;c<4;c++){const y=c*8,o=c%2?6:0;for(let b=-1;b<3;b++){const bx=b*13+o;p(['#3a3532','#34302d','#403a36'][R(3)],bx,y,13,8);p('#4a4440',bx,y,13,1);p('#221e1c',bx,y+7,13,1);p('#221e1c',bx,y,1,8);}}for(let n=0;n<3;n++)p('#5a4a7a',R(30),R(30),2,2);}
  else if(type==='cavetop'){ground(['#2a2624','#24211f','#302b28'],120);}
  else if(type==='quarry'){ground(['#a09a8c','#958f82','#aaa496'],160);for(let k=0;k<4;k++)p('#7e786c',0,4+k*8+R(3),32,1);for(let n=0;n<6;n++)p('#c8c2b4',R(29),R(29),3,1);}
  else if(type==='down'){p('#2a2624',0,0,32,32);for(let b=0;b<5;b++){const y=b*6,s=b*3;p('#6a625a',s,y,32-2*s,5);p('#8a827a',s,y,32-2*s,1);}p('#0c0a0a',12,26,8,6);}
  if(nb)nb.forEach((v,dir)=>{
    if(!v||!BASE[v])return;const cols=BASE[v];let d=2+R(3);
    for(let i=0;i<32;i++){if(i%2===0)d=Math.max(2,Math.min(5,d+R(3)-1));
      for(let j=0;j<=d;j++){const c=cols[R(cols.length)];const [px,py]=dir===0?[i,j]:dir===1?[31-j,i]:dir===2?[i,31-j]:[j,i];p(c,px,py);}}
  });
  return cv;
};
/* v0.07 crowned champions: their brood's shape in darker, older colours, with a crown */
Object.assign(SPR,{
 c_moth:{rows:SPR.mothling.rows,pal:{W:'#d0d0dc',w:'#8a8a9e',o:'#e04a3a',m:'#3a3448',e:'#f0e060'}},
 c_bog:{rows:SPR.bogspawn.rows,pal:{T:'#6a7a2a',t:'#44521c',e:'#f0d060'}},
 c_stone:{rows:SPR.stonekin.rows,shade:SPR.stonekin.shade,pal:{S:'#5e5a6e',s:'#47445a',d:'#302e3c',e:'#ff8a3a'}},
 c_thorn:{rows:SPR.thornling.rows,shade:SPR.thornling.shade,pal:{G:'#a8582a',L:'#d8883a',g:'#6e3418',e:'#f0e060',E:'#f0e060'}},
 c_ghoul:{rows:SPR.ghoul.rows,pal:{W:'#cfc6a4',q:'#2e2e40',e:'#ff8a3a'}},
 c_silk:{rows:SPR.silkling.rows,pal:{x:'#6a2244',e:'#f0e060'}}
});
function crown(p,name){ // a small gold crown just above the sprite's head
  const rows=SPR[name].rows;let top=0;while(top<rows.length&&!/[^.]/.test(rows[top]||''))top++;
  const y=Math.max(0,top*2-6);
  p(K,10,y+1,12,6);p('#e8c25a',11,y+3,10,3);p('#f8e890',11,y+3,10,1);
  [[11,y],[15,y-1],[19,y]].forEach(([x,yy])=>{p(K,x-1,Math.max(0,yy),4,4);p('#e8c25a',x,Math.max(0,yy+1),2,3);});
  p('#e04a3a',15,y+4,2,1);
}
['c_moth','c_bog','c_stone','c_thorn','c_ghoul','c_silk'].forEach(n=>{const base={c_moth:'mothling',c_bog:'bogspawn',c_stone:'stonekin',c_thorn:'thornling',c_ghoul:'ghoul',c_silk:'silkling'}[n];
  DETAIL[n]=(p,x,f)=>{if(DETAIL[base])DETAIL[base](p,x,f);crown(p,n);};});
/* v0.08 spoils icons: a stack of coins and a star of experience */
SPR.i_coin={rows:[]};SPR.i_xp={rows:[]};
Object.assign(DETAIL,{
 i_coin(p){[[6,20],[14,22],[10,12]].forEach(([x,y],i)=>{for(let j=0;j<3;j++){p(K,x-1,y+j*2-1,14,4);p('#c89a3a',x,y+j*2,12,3);p('#f0d060',x,y+j*2,12,1);}
   p(K,x-1,y-5,14,6);p('#e8c25a',x,y-4,12,4);p('#fff6c0',x+2,y-4,5,1);p('#a8862a',x+5,y-3,2,2);});},
 i_xp(p){for(let y=2;y<30;y++)for(let x=2;x<30;x++){const dx=x-16,dy=y-17,a=Math.atan2(dy,dx),r=Math.hypot(dx,dy),R=6+7*Math.pow(Math.abs(Math.cos(a*2.5)),3);
   if(r<R+1.2)p(r<R?(r<R*.5?'#fff6c0':'#f0d060'):K,x,y);}p('#ffffff',13,12,2,2);}
});
/* v0.12 the three paths: the hero in each class's colours, with a mark of the path (warrior helm crest, ranger hood feather, mage hat) */
/* v0.19: who you are, drawn: a woman or a man, a skin tone and a hair colour over the class's clothes. The look is part of the sprite name,
   so every place that draws the hero (map, fights, intros, the create screen) shows it. Women wear their hair to the shoulder; men wear a beard in their hair colour. */
const LOOK={sex:{f:'Woman',m:'Man'},skin:[['#f4d2ae','Pale'],['#e8b890','Fair'],['#c8946a','Olive'],['#9a6a48','Brown'],['#6a4632','Dark']],
 hair:[['#2a1e16','#160e08','Black'],['#6a4224','#45280f','Brown'],['#a8562a','#7a3a1a','Auburn'],['#dcc070','#ad8f3e','Fair'],['#c8c4bc','#8e8a82','Grey'],['#9a2e2a','#661a18','Red']]};
const HROWS={f:SPR.hero.rows.map((r,j)=>j===3?'...kAHhh':j===4?'..kAAfff':j===5?'..kAAfkf':j===6?'..kAkfff':j===7?'..kCAkOO':r),
 m:SPR.hero.rows.map((r,j)=>j===4?'....kAff':r)};
const lookKey=lk=>lk?(lk.sex==='f'?'f':'m')+(lk.skin|0)+(lk.hair|0):'';
const heroName=(style,cls,lk)=>{const b=(style==='ranged'?'herob':style==='magic'?'heror':'hero'),n0=b+(cls?'_'+cls:'');
  lk=lk||(typeof S!=='undefined'&&S&&S.look)||null;if(!cls||!lk||!SPR[n0])return n0;
  const n=n0+'_'+lookKey(lk);if(!SPR[n]){const sk=LOOK.skin[lk.skin|0]||LOOK.skin[1],hr=LOOK.hair[lk.hair|0]||LOOK.hair[1];
    SPR[n]={rows:HROWS[lk.sex==='f'?'f':'m'],pal:{...SPR[n0].pal,f:sk[0],A:hr[0],a:hr[1],O:lk.sex==='f'?(SPR[n0].pal.C||PAL.C):hr[0]}};DETAIL[n]=DETAIL[n0];}
  return n;};
/* v0.52: a painted hero (art list, or the male Warrior's own sheet) is shown standing, facing you, wherever the hero's picture is: the create
   screen, the path cards and the fight intro. A hero without painted sheets keeps the drawn sprite. Painted sheets have their own skin and hair. */
const heroPic=(style,cls,attrs,lk)=>{lk=lk||(typeof S!=='undefined'&&S&&S.look)||null;const sex=lk&&lk.sex==='f'?'f':'m';
  const e=typeof window!=='undefined'&&window.ART_SLOT&&window.ART_SLOT('hero/'+cls+'/'+sex+'/walk');
  const f=e?'px/slots/'+e.file:cls==='warrior'&&sex==='m'&&typeof window!=='undefined'&&window.ART_SRC?window.ART_SRC('b6/warrior-m-walk','px/b6/warrior-m-walk-v06.png'):'';
  return f?`<svg ${attrs} viewBox="8 134 48 54" role="img" aria-label="${cls}" style="image-rendering:pixelated"><image href="${f}" width="576" height="256"/></svg>`
    :`<img ${attrs} alt="${cls}" src="${url(heroName(style,cls,lk),attrs.includes('me')?undefined:'#221d2a')}">`;};
['warrior','ranger','mage'].forEach(cls=>{
  const pal={warrior:{C:'#a84a32',O:'#d8782a'},ranger:{C:'#3a6a2a',O:'#8a6a3a',H:'#6a5a3a',h:'#4a3a22'},mage:{C:'#5a3a8a',O:'#d8d8d0',H:'#4a2a70',h:'#341c52'}}[cls];
  const mark={warrior:p=>{p(K,14,0,4,4);p('#e04a3a',15,0,2,4);},
   ranger:p=>{p(K,19,1,2,6);p('#e8e0d0',20,1,1,5);p('#e04a3a',20,1);},
   mage:p=>{for(let y=0;y<6;y++){const w=y+1;p(K,16-w-1,y,w*2+2,1);p('#5a3a8a',16-w,y,w*2,1);}p('#f0d060',15,1,2,2);p(K,9,5,14,1);p('#7a48b0',10,4,12,1);}}[cls];
  ['hero','herob','heror'].forEach(b=>{const n=b+'_'+cls;SPR[n]={rows:SPR.hero.rows,pal};DETAIL[n]=(p,x,f)=>{DETAIL[b](p,x,f);mark(p);};});
});
/* v0.15: arena features and the hybrid talent icon */
SPR.eshard={rows:SPR.crystal.rows,pal:{V:'#e8823a',W:'#fff0a0'}};
SPR.i_combo={rows:[]};SPR.coals={rows:[]};
DETAIL.eshard=p=>{p('#fff8d0',14,6,1,3);p('#ffd060',9,14,1,1);};
DETAIL.i_combo=p=>{for(let i=0;i<18;i++){p('#eef0f4',6+i,6+i,2,2);p('#8a8e98',7+i,8+i);}p('#e8c25a',20,22,5,2);p('#e8c25a',22,20,2,5);p('#7a5230',24,24,3,3);
 for(let i=0;i<16;i++)p('#7a5230',24-i,8+i,2,2);for(let y=2;y<10;y++)for(let x=23;x<31;x++)if((x-27)**2+(y-6)**2<12)p((x+y)%3?'#b868dc':'#f0c0ff',x,y);p('#fff',26,5,2,2);};
DETAIL.coals=(p,x,f)=>{const R=mulberry(11+(f||0));for(let n=0;n<26;n++){const a=R()*6.28,d=Math.sqrt(R())*13,cx=16+Math.cos(a)*d,cy=16+Math.sin(a)*d*.8,s=2+Math.floor(R()*3);
 p('#2a1a14',cx-1,cy-1,s+2,s+1);p(R()<.5?'#c84a1a':'#e8782a',cx,cy,s,s-1);if(R()<.45)p('#ffd060',cx+1,cy,1,1);}};
/* v0.16: a demigod's own ground: Vessa's lamp posts and Hob's pools */
SPR.lamp={rows:[]};SPR.pool={rows:[]};
DETAIL.lamp=(p,x,f)=>{p(K,14,9,4,23);p('#3a3a44',15,10,2,21);p('#5a5a66',15,10,1,21);p(K,11,28,10,4);p('#4a4a54',12,29,8,2); // the post
 p(K,10,2,12,10);p(K,12,0,8,2);p('#2a2a32',13,1,6,1);p('#ffd860',11,3,10,8);p('#fff4c0',13,4,6,5);p('#fffbe8',15,5,2,3);p(K,15,3,2,8);p(K,11,6,10,1);p('#c89a3a',10,11,12,1);
 p('#f4f0e0',f?4:23,f?6:4,2,1);p('#f4f0e0',f?26:6,f?3:8,2,1);}; // two moths at the light
DETAIL.pool=(p,x,f)=>{const R=mulberry(5);for(let y=0;y<32;y++)for(let i=0;i<32;i++){const d=((i-16)/14.5)**2+((y-16)/12.5)**2+Math.sin(i*.7+y*.4)*.05;
 if(d<1)p(d>.84?'#9ae8f0':d>.7?'#3a9ac0':d>.4?'#2a78b0':'#1d5a98',i,y);}
 for(let k=0;k<3;k++){const rr=3+((f*2+k*4)%9),cx=13+k*3,cy=14+k%2*3;for(let a=0;a<24;a++){const t=a/24*6.28,px=Math.round(cx+Math.cos(t)*rr),py=Math.round(cy+Math.sin(t)*rr*.7);if(((px-16)/14)**2+((py-16)/12)**2<.8)p(rr>8?'#5ab0d8':'#cff4ff',px,py);}}
 [[7,10],[22,20],[9,21]].forEach(([i,y],n)=>{p('#2a6a24',i-2,y-1,6,4);p('#4aa03a',i-1,y-1,4,3);p('#1a4a1a',i+1,y,1,2);if(n===1){p('#ff9ad8',i,y-2,2,2);p('#fff',i,y-2);}});};
/* v0.18: smith weapons and the Lamplighter's set */
Object.assign(SPR,{i_hammer:{rows:[]},i_sling:{rows:[]},i_rwand:{rows:[]},i_lantern:{rows:[]},i_lcoat:{rows:[]}});
Object.assign(DETAIL,{
 i_hammer(p){for(let i=0;i<19;i++)p('#7a5230',6+i,27-i,2,2);p('#6a6660',14,3,16,10);p('#8a8680',14,3,16,3);p('#4a4640',14,11,16,2);p('#c8c4bc',15,4,2,7);p(K,13,3,1,10);p(K,30,3,1,10);},
 i_sling(p){for(let t=0;t<=20;t++){const a=t/20*Math.PI;p('#8a5a2a',Math.round(6+t),Math.round(6+Math.sin(a)*14),2,1);}p('#c8a878',12,16,9,5);p('#8a6a42',12,20,9,1);
   for(let y=13;y<20;y++)for(let x=13;x<20;x++)if((x-16.5)**2+(y-16.5)**2<10)p((x+y)%3?'#8a8680':'#c8c4bc',x,y);p('#e8e0d0',4,5,3,3);p('#e8e0d0',26,5,3,3);},
 i_rwand(p){for(let i=0;i<18;i++)p('#5a6a7a',6+i,25-i,2,2);for(let y=1;y<13;y++)for(let x=19;x<31;x++){const d=Math.abs(x-25)+Math.abs(y-7);if(d<6)p(d<3?'#cfe4f0':(x+y)%2?'#5a96cc':'#7fc8d8',x,y);}
   p('#ffffff',24,4,2,2);p('#7fc8d8',27,15,2,3);p('#5a96cc',22,17,2,2);},
 i_lantern(p){p('#4a4038',11,3,10,2);p('#3a3028',15,1,2,3);for(let y=5;y<26;y++){const w=y<8||y>22?6:7;p('#5a4a38',16-w,y,2,1);p('#5a4a38',14+w,y,2,1);}
   for(let y=8;y<23;y++)for(let x=11;x<21;x++)p(Math.hypot(x-15.5,y-16)<4?'#fff6c0':Math.hypot(x-15.5,y-16)<6?'#f0d060':'#d8782a',x,y);p('#4a4038',9,25,14,3);p('#5a4a38',15,8,2,15);},
 i_lcoat(p){for(let y=4;y<30;y++){const w=Math.round(6+(y-4)*.3);p(y<9?'#6a4a2a':'#8a5a32',16-w,y,w*2,1);p('#5a3a1e',16-w,y,2,1);}
   p('#d8782a',15,9,2,20);for(const yy of [12,17,22])p('#f0d060',14,yy,4,2);p('#3a2a1a',10,4,12,3);p('#f0d060',8,8,3,3);}
});
/* v0.20: the village's two stores. Provisions: a grain sack with a loaf. Salvage: timber and an iron bar, tied */
Object.assign(SPR,{i_prov:{rows:[]},i_salv:{rows:[]}});
Object.assign(DETAIL,{
 i_prov(p){for(let y=8;y<29;y++){const w=Math.round(7+Math.sin((y-8)/21*Math.PI)*4);p(K,15-w,y,w*2+2,1);p(y<12?'#a8865a':'#c8a878',16-w,y,w*2,1);p('#8a6a42',16-w,y,2,1);}
   p('#6a4a2a',11,9,10,2);p('#e8d8a0',13,5,6,4);p('#f0e0b0',14,4,2,1);for(const [x,y] of [[13,16],[18,19],[14,23]])p('#8a6a42',x,y,2,1);
   p(K,19,21,11,8);p('#c87a3a',20,22,9,6);p('#e89a4a',21,22,6,2);p('#8a4a1e',22,25,1,2);p('#8a4a1e',25,25,1,2);},
 i_salv(p){for(let i=0;i<3;i++){const y=8+i*7;p(K,3,y-1,24,6);p(i===1?'#9a6a3a':'#b07a42',4,y,22,4);p('#7a5230',4,y+3,22,1);p('#d8a868',6,y,8,1);}
   p(K,7,4,20,5);p('#6a6660',8,5,18,3);p('#a8a49c',8,5,18,1);p('#4a4640',8,7,18,1);
   p('#3a2a1a',10,4,2,26);p('#3a2a1a',22,4,2,26);p('#c8c4bc',26,22,3,3);p('#e8c25a',27,23,1,1);}
});
/* v0.21: Emberfall's buildings: a watchtower, a granary, palisade stakes and a stone wall (the map props and the Hearth icons) */
Object.assign(SPR,{tower:{rows:[]},granary:{rows:[]},stakes:{rows:[]},stonewall:{rows:[]},i_tower:{rows:[]},i_granary:{rows:[]},i_wall:{rows:[]}});
Object.assign(DETAIL,{
 tower(p,x,f){
  p(K,8,13,3,19);p(K,21,13,3,19);p('#8a5a32',9,13,1,19);p('#7a5230',22,13,1,19); // legs
  for(let i=0;i<10;i++){p('#5a3a1e',10+i,19+i,2,1);p('#5a3a1e',20-i,19+i,2,1);} // braces
  p(K,5,11,22,3);p('#a87c48',6,11,20,1);p('#8a6238',6,12,20,1); // platform
  p(K,7,5,18,7);p('#94693c',8,6,16,5);p('#6a4a2a',8,10,16,1); // the watch hut
  p(K,13,6,6,4);p(f?'#ffe890':'#ffd060',14,7,4,2); // its lit window
  for(let y=0;y<6;y++){const w=4+y*2;p(K,16-w-1,y,w*2+2,1);p(y%2?'#a84a32':'#c86a4a',16-w,y,w*2,1);} // roof
  p('#e8c25a',15,0,2,1);},
 granary(p){
  p(K,6,14,20,17);p('#b8875a',7,15,18,15);for(let y=17;y<30;y+=3)p('#946a40',7,y,18,1); // timber walls
  p(K,13,21,6,9);p('#5a3a1e',14,22,4,8);p('#e8c25a',17,25,1,1); // door
  p(K,4,29,24,3);p('#8a8680',5,29,22,2); // stone footing
  for(let y=2;y<15;y++){const w=Math.round(3+(y-2)*.95);p(K,16-w-1,y,w*2+2,1);p(y%3?'#d8b84a':'#b8943a',16-w,y,w*2,1);} // thatch
  p('#f0d878',14,3,4,1);p(K,22,25,6,6);p('#d8c8a0',23,26,4,4);p('#b8a880',23,26,4,1);}, // a sack by the door
 stakes(p){p(K,0,19,32,1);p('#5a3a1e',0,20,32,2);
  for(let i=0;i<6;i++){const x=1+i*5,h=15+(i%2)*3;p(K,x,32-h-2,5,h+2);p('#8a6238',x+1,32-h,3,h);p('#a87c48',x+1,32-h,1,h);p('#c89a62',x+2,32-h-2,1,2);}},
 stonewall(p){for(let row=0;row<4;row++){const y=14+row*4,o=row%2?4:0;for(let b=-1;b<4;b++){const x=b*9+o;p(K,x,y,9,4);p(['#8a8680','#7a7670','#9a968e'][(b+row+3)%3],x+1,y+1,7,2);}}p(K,0,30,32,2);
  for(let i=0;i<4;i++){p(K,2+i*8,10,5,4);p('#9a968e',3+i*8,11,3,2);}}
});
DETAIL.i_tower=DETAIL.tower;DETAIL.i_granary=DETAIL.granary;DETAIL.i_wall=DETAIL.stakes;
/* v0.22: a guard of the Emberfall watch: kettle helm, an ember-orange tabard with the village's flame, a spear and a lantern */
SPR.guard={rows:[]};
DETAIL.guard=(p,x,f)=>{
 p(K,23,1,3,31);p('#8a5a2a',24,5,1,26);p(K,22,0,5,6);p('#d8dce4',23,1,3,4);p('#ffffff',23,1,1,3); // the spear
 const s=f?1:0;p(K,11,25,4,7);p(K,17,25,4,7);p('#5a3a1e',12,25+s,2,5-s);p('#5a3a1e',18,26-s,2,4+s);p('#3a2a1a',11,30,4,2);p('#3a2a1a',17,30,4,2); // legs and boots
 p(K,10,13,12,13);p('#d8782a',11,14,10,11);p('#b85a1e',11,23,10,2);p('#f0d060',15,16,2,4);p('#fff0a0',15,16,1,2); // tabard and its flame
 p(K,8,14,3,9);p('#a8a49c',9,15,1,7);p(K,21,13,3,9);p('#a8a49c',22,14,1,7);p('#e8b890',22,20,2,3); // arms, the spear hand
 p(K,12,7,8,7);p('#e8b890',13,8,6,5);p(K,14,10,1,1);p(K,17,10,1,1); // face
 p(K,9,4,14,5);p('#8a8e98',10,5,12,3);p('#c8ccd4',11,5,8,1);p(K,12,2,8,3);p('#8a8e98',13,3,6,2); // kettle helm
 p(K,4,20,7,9);p('#3a3028',5,21,5,1);p(f?'#fff6c0':'#ffd860',5,22,5,5);p('#fffbe8',7,23,1,3);p('#3a3028',5,27,5,1);p(K,7,18,1,3);}; // the lantern
/* v0.23: the village you can see. A home with dark windows (the Stir is Rising), two villagers who walk the square, and the cart that
   comes back full after a seal breaks */
SPR.housedark={rows:SPR.house.rows,shade:{r:'R',w:'o'},pal:{Y:'#2a2420',w:'#a89878',o:'#8a7a5e'}};
Object.assign(SPR,{villager:{rows:[]},villager2:{rows:[]},cart:{rows:[]}});
const villagerArt=(col,hair,extra)=>(p,x,f)=>{
 const s=f?1:0;p(K,11,25,4,7);p(K,17,25,4,7);p('#5a3a1e',12,25+s,2,5-s);p('#5a3a1e',18,26-s,2,4+s);p('#3a2a1a',11,30,4,2);p('#3a2a1a',17,30,4,2); // legs
 p(K,9,13,14,14);p(col[0],10,14,12,12);p(col[1],10,23,12,3);p('#e8dfc8',13,16,6,8);p('#c8bca0',13,22,6,2); // smock and apron
 p(K,7,15,3,8);p(col[0],8,16,1,6);p(K,22,15,3,8);p(col[0],23,16,1,6);p('#e8b890',8,21,2,2);p('#e8b890',22,21,2,2); // arms
 p(K,12,6,8,8);p('#e8b890',13,7,6,6);p(K,14,9,1,1);p(K,17,9,1,1);p('#c86a4a',15,11,2,1); // face
 p(K,11,3,10,5);p(hair,12,4,8,3);p(hair,12,7,1,3);p(hair,19,7,1,3);extra(p);};
DETAIL.villager=villagerArt(['#5a7a9a','#3a5a7a'],'#a8562a',p=>{p(K,22,19,8,7);p('#c89a3a',23,20,6,5);p('#e04a3a',24,20,2,2);p('#7ac25a',26,20,2,2);}); // a basket of apples
DETAIL.villager2=villagerArt(['#7a6a3a','#5a4a2a'],'#2a1e16',p=>{p(K,9,2,14,3);p('#b8943a',10,2,12,2);p(K,12,0,8,3);p('#d8b84a',13,0,6,2);}); // a straw hat
// v0.29: Tam, the woodcutter's boy: small, a green smock, a hatchet over his shoulder (drawn as a card a size smaller than the grown-ups)
SPR.tam={rows:[]};DETAIL.tam=villagerArt(['#5a8a3a','#3a6a2a'],'#d89a3a',p=>{p(K,22,6,3,14);p('#7a5230',23,7,1,12);p(K,20,3,8,5);p('#c8c4bc',21,4,6,3);p('#e8e4dc',21,4,6,1);});
DETAIL.cart=(p,x,f)=>{
 p(K,3,14,26,10);p('#8a6238',4,15,24,8);p('#6a4a2a',4,19,24,1);p('#a87c48',4,15,24,1); // the bed
 p(K,5,8,9,7);p('#b07a42',6,9,7,5);p('#d8a868',6,9,7,1); // timber
 p(K,15,6,11,9);p('#c8a878',16,7,9,7);p('#a8865a',16,11,9,1);p('#8a6a42',20,7,1,7); // a grain sack
 p(K,26,10,2,2);p('#a8a49c',22,10,4,1); // iron bar
 for(const cx of [9,23]){for(let y=-5;y<=5;y++)for(let xx=-5;xx<=5;xx++){const d=Math.hypot(xx,y);if(d<5.6&&d>4)p(K,cx+xx,26+y);else if(d<=4&&d>3)p('#7a5230',cx+xx,26+y);}p(K,cx-1+(f?1:0),25,2,2);} // wheels
 p(K,28,18,4,2);p('#5a3a1e',28,18,3,1);}; // the shaft
/* v0.24: landmarks raised from seal relics. The Thorn hedge, the Bell tower, and a plinth for each of the other demigods' relics */
Object.assign(SPR,{hedge:{rows:[]},belltower:{rows:[]},mark_cinder:{rows:[]},mark_skarn:{rows:[]},mark_rust:{rows:[]},mark_corve:{rows:[]},mark_twin:{rows:[]},mark_silk:{rows:[]},mark_gorm:{rows:[]},mark_nhal:{rows:[]}});
const plinth=p=>{p(K,6,25,20,7);p('#8a8680',7,26,18,5);p('#a8a49c',7,26,18,1);p('#5c5852',7,30,18,1);p(K,9,22,14,4);p('#9a968e',10,23,12,2);};
Object.assign(DETAIL,{
 hedge(p,x,f){for(let i=0;i<5;i++){const cx=4+i*6,h=12+(i%2)*4;for(let y=0;y<h;y++){const w=Math.round(Math.sin((y+1)/h*Math.PI)*4)+1;p(y%3?'#3a7a2a':'#2f6a24',cx-w,31-y,w*2,1);}}
   p(K,0,31,32,1);[[6,22],[13,18],[19,21],[26,19],[9,26],[23,25]].forEach(([a,b])=>{p('#e04a3a',a,b,2,2);p('#ffb0a0',a,b);});for(let i=0;i<8;i++)p('#d8c8a0',3+i*4,24-(i%3)*3,1,2);},
 belltower(p,x,f){p(K,7,6,3,26);p(K,22,6,3,26);p('#8a6238',8,6,1,26);p('#7a5230',23,6,1,26);for(let i=0;i<9;i++){p('#5a3a1e',10+i,22+i,2,1);p('#5a3a1e',21-i,22+i,2,1);}
   for(let y=0;y<6;y++){const w=4+y*2;p(K,16-w-1,y,w*2+2,1);p(y%2?'#a84a32':'#c86a4a',16-w,y,w*2,1);}p(K,9,6,14,2);p('#8a6238',10,6,12,1);
   const s=f?1:0;for(let y=0;y<9;y++){const w=Math.round(2+y*.5);p(y>6?'#c89a3a':'#e8c25a',16-w+s,9+y,w*2,1);}p('#fff0a0',14+s,10,2,4);p(K,15+s,18,2,2);},
 mark_cinder(p){plinth(p);for(let y=10;y<22;y++)for(let x=10;x<22;x++){const d=Math.hypot(x-16,y-17);if(d<5.5)p(d<2.5?'#fff6c0':d<4?'#f0d060':'#d8782a',x,y);}p('#e04a3a',12,8,2,3);p('#f0d060',17,6,2,4);p('#d8782a',20,9,2,2);},
 mark_skarn(p){plinth(p);p(K,15,2,2,21);p('#5a5a66',15,3,1,19);p(K,6,6,20,3);p('#8a8e98',7,7,18,1);p('#5a4a6a',22,4,5,7);p('#f0d060',23,5,2,2);for(let i=0;i<6;i++)p('#5a4a6a',5+i,7-(i%2),1,3);p('#f0d060',16,1,1,1);},
 mark_rust(p){plinth(p);p(K,14,12,4,11);p('#6a4a2a',15,12,2,11);p(K,9,3,14,11);p('#8a8e98',10,4,12,9);p('#b8bcc4',11,4,10,2);p('#a84a32',12,8,3,3);p('#d8782a',19,6,2,4);p(K,11,8,10,2);p('#f0d060',14,8,4,1);},
 mark_corve(p){plinth(p);for(let y=3;y<23;y++){const w=y<6?y-1:5;p(K,16-w-1,y,w*2+2,1);p(y%4?'#7a7670':'#6e6a64',16-w,y,w*2,1);}for(let y=8;y<17;y++){const w=Math.max(0,Math.round((16-y)*.5));p('#d8b84a',16-w,y,w*2+1,1);}p('#3a5a2a',11,18,10,2);},
 mark_twin(p){plinth(p);for(let y=4;y<23;y++){const w=y<7?y+2:8;p(K,16-w-1,y,w*2+2,1);p('#8a8680',16-w,y,w,1);p('#a8a49c',16,y,w,1);}p(K,15,4,2,19);p('#dc84e6',11,11,2,2);p('#dc84e6',20,11,2,2);p(K,10,16,4,1);p(K,19,16,4,1);},
 mark_silk(p){plinth(p);p(K,15,2,2,21);p('#7a5230',15,3,1,19);for(let y=8;y<18;y++){const w=Math.round(5-Math.abs(y-13)*.6);p('#d8d0e8',16-w,y,w*2,1);p('#a898c8',16-w,y,1,1);}p('#5a4a6a',12,19,8,2);for(let i=0;i<7;i++)p('rgba(240,240,232,.9)',17+i,6+i*2);},
 mark_gorm(p){plinth(p);for(let i=0;i<5;i++){const x=8+i*4;for(let y=4+(i%2)*3;y<23;y++)p(y%3?'#6a4a2a':'#5a3a1e',x+Math.round(Math.sin(y/3+i)*1),y,2,1);}p(K,8,15,17,3);p('#8a6a3a',9,15,15,2);p('#7fd860',10,5,2,2);p('#7fd860',22,7,2,2);p('#e8c25a',15,2,3,2);},
 mark_nhal(p){plinth(p);p(K,13,16,6,7);p('#cfe4f0',14,16,4,6);for(let y=6;y<17;y++){const w=Math.round(4+(y-6)*.6);if(y<9)continue;p(K,16-w-1,y,w*2+2,1);p(y<11?'#8ad0f0':'#cfe4f0',16-w,y,w*2,1);}p('#ffffff',12,10,3,1);p('#dc84e6',18,11,2,2);for(const [a,b] of [[9,4],[22,5],[16,2]])p('#e8f4ff',a,b,1,2);}
});
/* v0.25: the Lamp hall (Ysolde's guild comes back), a lamplighter with pole and lantern who stands at a guarded Emberlight, and the Twin's echo pillars */
Object.assign(SPR,{hall:{rows:[]},i_hall:{rows:[]},lamplighter:{rows:[]},echopillar:{rows:[]}});
Object.assign(DETAIL,{
 hall(p,x,f){
  p(K,4,14,24,17);p('#9a7a5a',5,15,22,15);for(let y=18;y<30;y+=4)p('#7a5a3a',5,y,22,1);p('#6a4a2a',5,15,1,15);p('#6a4a2a',26,15,1,15); // timber walls
  p(K,13,21,6,10);p('#5a3a1e',14,22,4,9);p('#e8c25a',17,26,1,1); // the door
  for(const wx of [7,21]){p(K,wx,18,4,4);p(f?'#ffe890':'#ffd060',wx+1,19,2,2);} // lit windows
  for(let y=3;y<15;y++){const w=Math.round(3+(y-3)*1.1);p(K,16-w-1,y,w*2+2,1);p(y%3?'#5a5a6e':'#6a6a80',16-w,y,w*2,1);} // slate roof
  p(K,14,0,4,5);p(f?'#fff6c0':'#ffd860',15,1,2,3); // the guild lantern on the ridge
  p(K,3,30,26,2);p('#8a8680',4,30,24,1);},
 lamplighter(p,x,f){villagerArt(['#3a4a6a','#2a3450'],'#c8c4bc',q=>{q(K,25,1,2,30);q('#7a5230',25,2,1,28);q(K,24,1,6,2);q('#5a4a38',25,1,4,1); // the pole
   q(K,27,3,5,8);q('#3a3028',28,4,3,1);q(f?'#fff6c0':'#ffd860',28,5,3,4);q('#fffbe8',29,6,1,2);})(p,x,f);}, // and its lantern
 echopillar(p){
  p(K,9,2,14,29);p('#8a8680',10,3,12,27);p('#6e6a64',18,3,4,27);p('#a8a49c',11,3,2,27); // the shaft
  for(const y of [8,16,23]){p(K,9,y,14,1);p('#5c5852',10,y+1,12,1);}
  p(K,7,0,18,3);p('#9a968e',8,1,16,1);p(K,6,29,20,3);p('#7a7670',7,30,18,1); // capital and foot
  p('#dc84e6',14,11,3,1);p('#dc84e6',15,12,1,2);p('#c8a0f0',13,19,2,2);p('#dc84e6',16,20,2,1);p('#dc84e6',14,26,4,1);p(K,19,4,1,3);p(K,12,24,1,3);} // echo runes, old cracks
});
DETAIL.i_hall=DETAIL.hall;
/* v0.29: a storm cairn on Skarn's perch: stacked flat stones, a shepherd's rag on a stick, lichen on the windward side */
SPR.stormcairn={rows:[]};
DETAIL.stormcairn=p=>{
 p(K,5,24,22,8);p('#7a7670',6,25,20,6);p('#9a968e',6,25,20,1);p('#5c5852',6,30,20,1); // the broad bottom stone
 p(K,7,17,18,8);p('#8a8680',8,18,16,6);p('#a8a49c',8,18,16,1);p('#6e6a64',20,18,4,6); // the second course
 p(K,9,11,14,7);p('#7a7670',10,12,12,5);p('#9a968e',10,12,12,1); // the third
 p(K,11,6,10,6);p('#8a8680',12,7,8,4);p('#b0aca4',12,7,8,1); // the cap stone
 p(K,15,0,2,7);p('#7a5230',15,1,1,6);p(K,17,0,8,5);p('#c8c4bc',17,1,6,3);p('#e8e4dc',17,1,6,1);p('#a8a49c',23,2,2,2); // the rag streams in the wind
 p('#7a9a5a',7,26,3,2);p('#7a9a5a',9,19,2,2);p('#8ab06a',11,13,2,1);p('#6a8a4a',13,8,1,1);}; // lichen

/* v0.30: a well shaft Mother Silk has spun shut: a hanging curtain of grey-white thread, thicker at the top, a few strands loose, a dead leaf caught in it */
SPR.silkcurtain={rows:[]};
DETAIL.silkcurtain=p=>{
 p(K,6,0,20,4);p('#d8d4e0',7,0,18,3);p('#f0eef4',7,0,18,1); // the knot at the well-mouth
 for(let x=7;x<25;x+=2){const h=18+((x*7)%9);p('#b8b4c4',x,3,1,h);p('#e0dce8',x+1,3,1,h-4);} // the hanging strands
 p('#c8c4d4',8,10,16,1);p('#c8c4d4',9,16,14,1);p('#c8c4d4',10,22,12,1); // cross threads
 p('#8a7a5a',15,12,3,2);p('#6a5a3a',16,14,1,1); // a dead leaf caught in it
 p('#a8a4b4',9,27,1,4);p('#a8a4b4',22,26,1,5);}; // loose ends

/* v0.26 (emberfall-hearth.md step 7): Benna's forge in Emberfall, and the six marks she works into your gear.
   The forge glows at night like the Emberlights do; the marks are small, flat icons so they read on a phone list. */
Object.assign(SPR,{forge:{rows:[]},i_forge:{rows:[]},i_mkeen:{rows:[]},i_mweight:{rows:[]},i_mbank:{rows:[]},i_mriv:{rows:[]},i_mquilt:{rows:[]},i_mlight:{rows:[]}});
Object.assign(DETAIL,{
 forge(p,x,f){
  p(K,3,15,26,17);p('#6e6660',4,16,24,15);for(let y=19;y<31;y+=4)p('#565048',4,y,24,1); // the stone shed
  p('#4a443e',4,16,1,15);p('#4a443e',27,16,1,15);
  p(K,11,19,10,12);p('#2a1c14',12,20,8,11); // the mouth of the forge
  const g=f?'#ffd060':'#ff8c2a';p(g,13,24,6,6);p(f?'#fff0b0':'#ffc060',14,26,4,4);p('#fff6dc',15,28,2,2); // the coals, brighter at night
  for(let i=0;i<4;i++)p(f?'#ffb040':'#e8762a',13+i*2,22-(i%2),1,1); // sparks over the fire
  p(K,6,8,6,8);p('#5a5450',7,9,4,7);p('#8a8680',7,9,4,1); // the anvil block
  p(K,4,6,11,3);p('#a8a49c',5,7,9,1);p('#8a8680',5,8,9,1);p('#c8c4bc',12,7,2,1); // the anvil
  for(let y=2;y<15;y++){const w=Math.round(2+(y-2)*.9);p(K,22-w,y,w*2+2,1);p(y%3?'#5a5a6e':'#6a6a80',23-w,y,w*2,1);} // the roof over the fire
  p(K,21,0,5,4);p('#4a4640',22,0,3,4);for(let i=0;i<3;i++)p(f?'#8a8498':'#6e6a74',22+(i%2),0-i,2,1); // chimney and smoke
  p(K,2,31,28,1);},
 i_mkeen(p){p(K,5,24,8,6);p('#6a4a2a',6,25,6,4); // a bright edge, taken back three times
  for(let i=0;i<20;i++){p(K,10+i,22-i,5,4);p(i>13?'#fffbe8':'#c8c4bc',11+i,22-i,3,2);}
  p('#fff6dc',27,3,3,3);p('#ffe070',26,6,2,2);},
 i_mweight(p){p(K,13,6,6,22);p('#6a4a2a',14,7,4,20); // a heavy lead head on a short haft
  p(K,5,3,22,12);p('#4a4640',6,4,20,10);p('#6e6a64',6,4,20,3);p('#8a8680',7,5,6,1);p('#2e2a26',6,12,20,2);
  p('#a8a49c',8,8,3,3);},
 i_mbank(p){p(K,10,4,12,24);p('#5a3a1e',11,5,10,22); // a haft with a coal alive inside it
  p(K,12,12,8,10);p('#ff8c2a',13,13,6,8);p('#ffd060',14,15,4,5);p('#fff6dc',15,17,2,2);
  for(const [a,b] of [[9,8],[22,10],[16,1],[24,20]])p('#ffb040',a,b,2,2);},
 i_mriv(p){p(K,6,4,20,25);p('#6e6a64',7,5,18,23);p('#8a8680',7,5,18,2);p('#4a4640',7,26,18,2); // plates and rivet heads
  for(const y of [9,15,21])for(const xx of [9,15,21]){p(K,xx,y,4,4);p('#c8c4bc',xx+1,y+1,2,2);}
  p('#2e2a26',15,5,2,23);},
 i_mquilt(p){p(K,4,6,24,21);p('#8a6a42',5,7,22,19); // quilted squares, soft and deep
  for(let i=0;i<4;i++)p('#6a4a2a',5,10+i*5,22,1);for(let i=0;i<4;i++)p('#6a4a2a',9+i*5,7,1,19);
  for(let y=0;y<4;y++)for(let xx=0;xx<4;xx++)p('#a8865a',6+xx*5,8+y*5,3,3);
  p('#c8a878',6,8,3,3);},
 i_mlight(p){p(K,9,3,14,9);p('#9a7a5a',10,4,12,7);p('#c8a878',10,4,12,2); // a cut-down coat and a quick boot
  p(K,6,12,20,6);p('#8a6a42',7,13,18,4);
  p(K,8,20,16,10);p('#5a3a1e',9,21,14,8);p('#3a2a1a',9,27,14,2);p('#c8c4bc',20,22,3,2);
  for(const [a,b] of [[3,16],[1,21],[4,25]])p('#9ad8ff',a,b,4,1);}
});
DETAIL.i_forge=DETAIL.forge;

/* v0.26 (ROADMAP D, answer 4): Corve's isle. A stand of reed you can step into, and the flattened stand left after he poles round for the angle. */
Object.assign(SPR,{reedbed:{rows:[]},reedtrod:{rows:[]}});
Object.assign(DETAIL,{
 reedbed(p,x,f){
  const G1=f?'#4a5a3a':'#6a7a46',G2=f?'#3a4a2e':'#55683a',H='#8a7a4a';
  for(let i=0;i<13;i++){const bx=3+i*2+((i*7)%2),h=16+((i*5)%11),lean=((i%3)-1);
    p(K,bx-1,31-h,3,h);p(i%2?G1:G2,bx,31-h,1,h);
    if(lean)p(i%2?G1:G2,bx+lean,31-h-2,1,3);
    p(H,bx,31-h-3,1,3);p(K,bx-1,31-h-4,3,2);p(f?'#6a5a38':'#a89050',bx,31-h-3,1,1);}
  p(K,1,29,30,3);p(f?'#2a3a30':'#3e5244',2,29,28,2);},
 reedtrod(p,x,f){
  const G1=f?'#3a4a2e':'#55683a';
  for(let i=0;i<9;i++){const y=22+(i%5)*2,w=7+((i*5)%9);p(K,3+((i*7)%14),y-1,w+2,3);p(i%2?G1:'#6a7a46',4+((i*7)%14),y,w,1);}
  p(K,1,29,30,3);p(f?'#2a3a30':'#3e5244',2,29,28,2);}
});

/* v0.27: the people of Emberfall on the map, the thorn walls of Brakka's hedge, and what is left when one burns */
Object.assign(SPR,{p_bram:{rows:[]},p_hild:{rows:[]},p_pell:{rows:[]},thornwall:{rows:[]},thornash:{rows:[]}});
DETAIL.p_bram=villagerArt(['#a84a32','#7a3020'],'#d8d4cc',p=>{p('#d8d4cc',12,10,8,3);p('#d8d4cc',13,13,6,4);p('#b8b4ac',14,15,4,3);p('#c86a4a',15,11,2,1); // a long white beard
 p(K,25,8,3,22);p('#7a5230',26,9,1,20);p(K,23,6,8,7);p('#b8bcc4',24,7,6,5);p('#eef0f4',28,7,2,5);p(K,26,18,3,3);p('#e04a3a',26,18,2,2);}); // the axe, a red rag round it
DETAIL.p_hild=villagerArt(['#3a5a3a','#28402a'],'#3a5a3a',p=>{p(K,9,2,14,3);p(K,9,3,3,12);p(K,20,3,3,12);p('#4a7048',10,3,12,3);p('#3a5a3a',10,5,2,9);p('#3a5a3a',20,5,2,9);p('#6a4a2a',13,6,6,1); // a green hood
 p(K,3,6,2,20);p('#8a5a2a',3,8,1,16);p('#8a5a2a',4,6,2,2);p('#8a5a2a',4,24,2,2);p('#e8e0d0',6,8,1,16);}); // an unstrung bow
DETAIL.p_pell=villagerArt(['#d8d0c0','#b0a890'],'#8a4a22',p=>{p(K,10,0,12,5);p('#f4f0e6',11,0,10,4);p('#d8d0c0',11,3,10,1); // a baker's cap
 p(K,20,18,11,7);p('#c88a42',21,19,9,5);p('#e8b870',22,19,7,2);p('#8a5a2a',23,21,1,2);p('#8a5a2a',26,21,1,2);p('#f4f0e6',12,12,2,1);}); // a loaf, flour on her chin
// v0.37 (answer 70): Master Orrin at his kiln: grey hair, a scorched leather apron, long tongs
SPR.p_orrin={rows:[]};DETAIL.p_orrin=villagerArt(['#6a4a32','#4a3222'],'#b8b4ac',p=>{p('#8a5a3a',13,16,6,8);p('#3a2418',14,18,1,1);p('#3a2418',17,21,1,1);p('#b8b4ac',11,6,2,5);p('#b8b4ac',19,6,2,5); // apron, scorch marks, grey hair to the ears
 p(K,24,4,2,22);p('#8a8e96',24,5,1,20);p(K,27,4,2,22);p('#8a8e96',28,5,1,20);p(K,23,2,7,3);p('#ff9a3a',25,2,3,2);p('#ffe070',26,2,1,1);}); // tongs holding a coal
DETAIL.thornwall=p=>{ // a thick wall of thorn, taller than a man
 for(let y=4;y<32;y++){const w=y<8?9+y-4:14+((y*5)%3);p(K,16-w-1,y,w*2+2,1);p(y%4?'#2f5a22':'#24481c',16-w,y,w*2,1);}
 for(let i=0;i<46;i++){const a=3+(i*11)%26,b=6+(i*17)%24;p(i%3?'#447a30':'#5c9a3e',a,b,2,1);}
 for(let i=0;i<14;i++){const a=2+(i*13)%27,b=5+(i*7)%25;p('#e8dcb8',a,b,1,2);p('#e8dcb8',a+1,b-1,1,1);}
 for(const [a,b] of [[7,10],[21,8],[13,17],[24,20],[6,24],[17,27]]){p('#8a1e1e',a,b,2,2);p('#e04a3a',a,b);}
 for(const x of [4,9,14,19,24,28])p(K,x,2+(x%3),1,4);p(K,1,31,30,1);};
DETAIL.thornash=(p,x,f)=>{for(let i=0;i<9;i++)p(i%2?'#2a2420':'#453a32',3+(i*7)%22,24+(i*3)%7,5,2);for(const [a,b] of [[6,16],[14,19],[22,15]]){p(K,a,b,2,15);p('#3a2e26',a,b,1,14);}for(const [a,b] of [[8,27],[18,25],[24,29]])p(f?'#ff7a2a':'#ffb040',a,b,2,1);};

/* v0.28 (review 2, plan item 4): Aldous's belfry. Bell ropes hanging from the dark, each with a striped grip (a sally), and what is left once one is pulled through. */
Object.assign(SPR,{bellrope:{rows:[]},ropecut:{rows:[]}});
DETAIL.bellrope=(p,x,f)=>{const R=f?'#8a7048':'#b89a62',D=f?'#6a5434':'#8a7048';
 p(K,14,0,4,27);p(R,15,0,2,26);for(let y=1;y<26;y+=3)p(D,15,y,1,1);for(let y=2;y<26;y+=3)p(D,16,y,1,1); // the rope, twisted
 p(K,12,12,8,10);for(let y=13;y<21;y++)p(['#c03a32','#f0e8d8','#3a5a9a'][((y-13)/3|0)%3],13,y,6,1);p('#ffffff',13,13,1,7); // the sally, red white and blue wool
 p(K,11,26,10,4);p(R,12,27,8,2);p(D,13,28,6,1);p(K,9,29,14,2);p(f?'#3a3028':'#4a3e30',10,29,12,1);}; // the tail, coiled on the floor
DETAIL.ropecut=(p,x,f)=>{const R=f?'#8a7048':'#b89a62';
 p(K,8,24,16,6);p(R,9,25,14,4);p('#8a7048',10,26,12,1);p('#8a7048',11,28,10,1); // a coil of rope that came down
 p(K,14,20,4,5);p(R,15,20,2,4);p('#f0e8d8',14,19,1,2);p('#f0e8d8',17,19,1,2);p('#f0e8d8',16,18,1,2); // the frayed end
 p(K,12,26,8,3);p('#c03a32',13,27,2,1);p('#f0e8d8',15,27,2,1);p('#3a5a9a',17,27,2,1);};

/* v0.32 (review 2, plan item 4): the Rust Knight's last watch. An old standard on a leaning pole: tattered colours, rust-red and faded gold,
   a broken spear-point on top. And what is left once he has cut one down: the pole snapped, the cloth in the mud. */
Object.assign(SPR,{standard:{rows:[]},standardcut:{rows:[]}});
DETAIL.standard=(p,x,f)=>{const P='#6a5a44',Pd='#4a3e30',R=f?'#8a2a22':'#a8382c',Rd='#6a1e1a',G='#c8a050';
 p(K,14,2,4,28);p(P,15,3,2,27);p(Pd,16,4,1,25); // the pole
 p(K,13,0,6,4);p('#8a8e98',14,1,4,2);p('#c0c4cc',15,0,2,1); // a broken spear-point, rusted
 p(K,17,5,13,13);for(let y=6;y<17;y++){const w=11-((y*3+(f?1:0))%4)-(y>13?(y-13)*2:0);p(y%3?R:Rd,18,y,Math.max(2,w),1);} // the cloth, torn along its edge
 p(G,19,8,6,1);p(G,19,12,5,1);p(G,21,9,2,3); // the faded device: a gold tower
 for(const [a,b] of [[27,7],[25,15],[23,16]])p(K,a,b,1,1); // holes
 p(K,11,29,10,2);p('#3a3026',12,29,8,1);}; // the foot, sunk in mud
DETAIL.standardcut=(p,x,f)=>{const P='#6a5a44',R='#8a2a22';
 p(K,14,20,4,11);p(P,15,21,2,9);p('#e8dcb8',15,20,2,1); // the stump, cut clean
 p(K,4,26,14,4);p(R,5,27,12,2);p('#c8a050',8,27,3,1); // the colours in the mud
 p(K,18,27,11,3);p(P,19,28,9,1);}; // the rest of the pole

/* v0.33 (review 2, plan item 4): Nhal's Glass Cathedral. A tall pane of old glass in a lead frame on a stone foot, pointed like a chapel window,
   its cells pale blue, violet, rose and green (they shift a little between frames); and what is left once one has burst: the foot and a spray of glints. */
Object.assign(SPR,{glasspane:{rows:[]},glassburst:{rows:[]}});
DETAIL.glasspane=(p,x,f)=>{const Ld='#2e2838',Lt='#5a5070',C=f?['#b8c8f0','#e0c0e8','#b8ecdc','#a8d0f0']:['#a8d0f0','#c8b8f0','#f0c8dc','#b8ecdc'];
 p(K,14,0,4,1);p(K,12,1,8,1);p(K,10,2,12,1);p(K,9,3,14,24); // the pointed outline
 p(Ld,15,1,2,1);p(Ld,13,2,6,1);p(Ld,10,3,12,23); // lead
 p(C[0],14,2,4,1);p(C[1],12,3,8,2); // the point
 for(let r=0;r<4;r++)for(let q=0;q<2;q++)p(C[(r+q+(f?1:0))%4],11+q*5,5+r*5,4,4); // the cells
 p(Lt,16,3,1,23);p('#ffffff',12,6,1,2);p('#ffffff',13,8,1,1);p('#ffffff',17,11,1,2);p('#ffffff',18,13,1,1);p('#ffffff',12,17,1,2); // a light caught in the glass
 p(K,7,26,18,5);p('#6a6478',8,27,16,3);p('#8a84a0',8,27,16,1);p('#4a4458',8,29,16,1);}; // the stone foot
DETAIL.glassburst=(p,x,f)=>{const C=['#a8d0f0','#c8b8f0','#f0c8dc','#b8ecdc','#ffffff'];
 p(K,7,26,18,5);p('#6a6478',8,27,16,3);p('#8a84a0',8,27,16,1); // the foot, empty
 p(K,9,22,3,5);p('#2e2838',10,23,1,4);p(K,20,21,3,6);p('#2e2838',21,22,1,5); // two stubs of lead
 for(let i=0;i<14;i++){const a=3+(i*7)%26,b=24+(i*5)%7;p(C[i%5],a,b,(i%3)?1:2,1);} // glints on the floor
 p(C[f?1:0],12,23,2,1);p(C[f?3:2],18,24,1,2);};

/* ---------- places ---------- */
const CORE=33,LO=-16,HI=49,W=HI-LO,HH=W; // v0.67: every layer is held 65 x 65; the old valley and the deep are 0..32 of it (mapdata.js)
const kAt=(c,r)=>(r-LO)*W+(c-LO),kC=k=>k%W+LO,kR=k=>Math.floor(k/W)+LO; // a tile's key in seen, dream and path lists, and back
const inMap=(c,r)=>c>=LO&&r>=LO&&c<HI&&r<HI,inCore=(c,r)=>c>=0&&r>=0&&c<CORE&&r<CORE;
{const v=' '.repeat(-LO),e=' '.repeat(W),p=Array(-LO).fill(e);MAPS.d=[...p,...MAPS.d.map(r=>v+r+v),...p];}
const mapAt=(L,c,r)=>{const q=MAPS[L][r-LO];return q&&q[c-LO];}; // undefined outside
const hAt=(c,r)=>{const lim=n=>Math.max(1,Math.min(CORE-2,n)),x=lim(c),y=lim(r);if(x===c&&y===r)return +SHGT[r][c];return +SHGT[y][x]||+SHGT[y][x-1]||+SHGT[y][x+1]||0;}; // the new land lies level with the edge of the valley beside it
const NODES=[
 {id:0,name:'Emberfall'},
 {id:1,name:'Mill Road',enemy:'vessa'},
 {id:2,name:'Reed Marsh',enemy:'hob'},
 {id:3,name:'Thornwood',enemy:'brakka'},
 {id:4,name:'Sunken Chapel',enemy:'aldous'},
 {id:5,name:"Stormcrow's Perch",enemy:'skarn'},
 {id:6,name:'The Ashlands',enemy:'cinder'},
 {id:7,name:'Echo Quarry',enemy:'twin'},
 {id:8,name:"The Huntsman's Mere",enemy:'corve'},
 {id:9,name:'The Webwood',enemy:'silk'},
 {id:10,name:'The Rustfield',enemy:'rust'},
 {id:11,name:'The Rootwood',enemy:'gorm'},
 {id:12,name:'The Glass Fields',enemy:'nhal'},
 {id:13,name:"Oruun's Shore",enemy:'oruun',boss:true},
 {id:14,name:'Old Orchard',event:'walkers'},
 {id:15,name:"Pilgrim's Stair",event:'whisper'},
 {id:16,name:'Dream Spring',event:'spring'}
];
NODES.forEach(n=>{const p=PLACE[n.id];n.L=p[0];n.c=p[1];n.r=p[2];});
const SITE={s:{},d:{}};for(const L in LANDS)SITE[L]={};NODES.forEach(n=>SITE[n.L][kAt(n.c,n.r)]=n.id);
const START=[1,43],GATE=[40,-3],DOOR=[30,11],SEALS=[1,2,3,4,5,6,7,8,9,10,11,12],VILLAGE=[1,41];
const BEACONS=[[16,19],[39,0],[7,11],[6,5],[24,7],[26,16],[8,22],[25,23]];
const BEACON_SAFE=3,VILLAGE_SAFE=2;
const SOLID='#~tpoahcgxfwMiKCm kX';
buildArenas();buildLands();
const tileAt=(L,c,r)=>{const t=mapAt(L,c,r);return t===undefined||t===' '&&L==='d'?'#':t;};
const RINGPLACE=[[14,-4,'Pinefall'],[-13,14,'The Empty Landing'],[46,8,'The Broken Court'],[14,37,'Orchard Spring']]; // v0.67: four quiet, beautiful places in the new land
const ZONE=[[1, 41, 8, "Emberfall"], [18, 27, 7, "Mill Road"], [43, 12, 6, "Echo Quarry"], [27, 18, 5, "Thornwood"], [40, -9, 9, "Oruun's Shore"], [5, -11, 6, "Stormcrow's Perch"], [23, -11, 6, "The Glass Fields"], [-10, -8, 6, "The Webwood"], [-12, 20, 5, "The Huntsman's Mere"], [-12, 32, 4, "The Ashlands"], [42, 28, 7, "The Rootwood"]];
function regionName(L,c,r){
  if(isArenaL(L))return arenaOfL(L).name; // v0.19
  if(isLand(L))return LANDS[L].name; // v0.82
  if(L==='d'){
    if(c<=9&&r<=10)return 'The Crypt';if(c<=9&&r<=20)return 'Silk Hollows';if(c>=23&&r<=9)return 'Echo Quarry';
    if(c>=12&&c<=20&&r>=12&&r<=19)return 'Glass Cathedral';if(c>=23&&r>=22)return 'Root Halls';if(c<=13&&r>=22)return 'Under the Well';return 'The Deep Ways';}
  for(const [x,z,q,n] of ZONE)if((c-x)**2+(r-z)**2<=q*q)return n;
  if(!inCore(c,r)){for(const [x,z,n] of RINGPLACE)if(Math.max(Math.abs(c-x),Math.abs(r-z))<=4)return n;return r<0?'The High Pines':r>=CORE?'The Far Orchards':c<0?'The West Road':'The East Road';} // v0.67
  if(r<=9){if(c<=10)return 'Sunken Chapel';if(c<=22)return r===9?'The Gate':"Oruun's Shore";return c>=28&&r<=4?"Stormcrow's Perch":'The Rustfield';}
  if(r<=21){if(c<=4&&r>=18)return 'The Old Kiln';if(c<=10)return 'Reed Marsh';if(c<=22)return 'The Crossing';return r<=13?'Old Quarry':'Thornwood';}
  if(c<=10)return 'Orchard and Mere';if(c<=22)return 'Emberfall';return 'Pinewood';
}

/* ---------- the triangle: melee beats ranged, ranged beats magic, magic beats melee ---------- */
const BEATS={melee:'ranged',ranged:'magic',magic:'melee'};
const STYLE={melee:{name:'Melee',icon:'i_sword'},ranged:{name:'Ranged',icon:'i_bow'},magic:{name:'Magic',icon:'i_wand'}};
const tri=(a,b)=>BEATS[a]===b?1.25:BEATS[b]===a?.75:1;
const BODY={
 wing:{name:'Winged',weak:['arrow','fire'],res:['crush','earth']},
 fluid:{name:'Fluid',weak:['air','fire'],res:['crush','arrow','water']},
 stone:{name:'Stone',weak:['crush','water'],res:['slash','arrow','fire']},
 plant:{name:'Thorn and wood',weak:['slash','fire'],res:['arrow','water','earth']},
 bone:{name:'Bone and cloth',weak:['crush','air'],res:['arrow','slash']},
 ember:{short:'Ember-touched: its blows set you alight.',name:'Ash and ember',weak:['water','crush'],res:['fire','arrow']},
 flesh:{name:'Flesh and leather',weak:['slash','arrow'],res:[]},
 chitin:{name:'Chitin',weak:['crush','fire'],res:['slash','arrow']},
 iron:{name:'Iron',weak:['water','air'],res:['slash','arrow','fire']},
 root:{name:'Root and soil',weak:['slash','fire'],res:['water','earth','crush']},
 glass:{name:'Glass',weak:['crush','earth'],res:['fire','air','water']},
 dream:{name:'Dream',weak:[],res:[]}
};
const ELEM=['fire','water','air','earth'];
const bodyMult=(type,body)=>!type?1:BODY[body].weak.includes(type)?1.5:BODY[body].res.includes(type)?.5:1;
const WPN={
 axe:{name:"Woodcutter's axe",style:'melee',type:'slash',pow:0,icon:'i_sword',desc:'Slash.'},
 bow:{name:'Hunting bow',style:'ranged',type:'arrow',pow:0,icon:'i_bow',desc:'Arrow.'},
 wand:{name:'Kiln-ember rod',style:'magic',type:'fire',pow:0,icon:'i_wand',desc:'Fire.'},
 maul:{name:'Thornhide Maul',style:'melee',type:'crush',pow:2,snare:true,icon:'i_maul',desc:'Crush, +2 attack. Every blow snares: hits on a snared foe deal +3, and a Toll stuns it.'},
 longbow:{name:"Corve's Longbow",style:'ranged',type:'arrow',pow:3,pierce:true,icon:'i_longbow',desc:'Arrow, +3 attack. Shots ignore bracing.'},
 staff:{name:'Prism Staff',style:'magic',type:'prism',pow:1,icon:'i_staff',desc:'+1 attack. Always casts whichever element the foe is weakest to.'},
 // v0.14: class quest weapons, one per path
 felling:{name:"Bram's felling axe",style:'melee',type:'slash',pow:2,icon:'i_sword',desc:'Slash, +2 attack. Thirty winters of Thornwood oak are in the haft.'},
 recurve:{name:"Aske's recurve",style:'ranged',type:'arrow',pow:2,icon:'i_bow',desc:'Arrow, +2 attack. Horn and yew, strung for moths that fly at night.'},
 kilnrod:{name:'Kiln-heart rod',style:'magic',type:'fire',pow:2,icon:'i_wand',desc:'Fire, +2 attack. A coal from the old kiln, still burning inside the iron.'},
 // v0.18: a second damage type for every style, each with its own rule, at the smith. Swap weapons for free in a fight to find the weak spot
 hammer:{name:'Quarry hammer',style:'melee',type:'crush',pow:0,breaker:true,price:35,icon:'i_hammer',desc:'Crush. Breaker: goes through a raised guard and smashes it, and cracks two shell plates at once.'},
 sling:{name:"Fowler's sling",style:'ranged',type:'crush',pow:0,stagger:true,price:30,icon:'i_sling',desc:'Stone (crush). Stagger: a foe you hit moves 1 tile less on its next turn.'},
 rainwand:{name:'Rain-glass wand',style:'magic',type:'water',pow:0,soak:true,price:35,icon:'i_rwand',desc:'Water. Every hit soaks the foe: lightning on it does double, and fire on it goes out.'}
};
const WSMITH=['hammer','sling','rainwand']; // v0.18
// ChatGPT's weapon art: a weapon listed here uses its own icon (px/wi_<id>.png) everywhere. One added later keeps its code-drawn icon until its art arrives.
for(const k of ['axe','felling','hammer','maul','bow','recurve','sling','longbow','wand','kilnrod','rainwand','staff'])if(WPN[k])WPN[k].icon='wi_'+k;
if(window.ART_LIST)for(const e of window.ART_LIST){const k=e.slot.split('/');if(k[0]==='weapon-icon'&&WPN[k[1]])WPN[k[1]].icon='wi_'+k[1];}
/* ---------- equipment: armour, talisman, back and two rings ---------- */
const GSLOT={armour:{name:'Armour',icon:'i_shield'},talisman:{name:'Talisman',icon:'i_tali'},back:{name:'Back',icon:'i_cloak'},ring1:{name:'Ring',icon:'i_ring'},ring2:{name:'Ring',icon:'i_ring'}};
const ITEM={
 jerkin:{slot:'armour',name:'Quilted jerkin',icon:'i_shield',def:1,price:30,from:'the Emberfall smith',desc:'+1 defense.'},
 barkhide:{slot:'armour',name:'Barkhide vest',icon:'i_shield',def:1,hp:8,from:'Brakka Thornhide',desc:'+1 defense, +8 max health.'},
 mail:{slot:'armour',name:"Rust Knight's mail",icon:'i_mail',def:2,take:{melee:.7,air:1.5},from:'The Rust Knight',desc:'+2 defense. Melee blows on you lose 30%. Iron draws lightning: air hits you 50% harder.'},
 silkvest:{slot:'armour',name:'Silkweave vest',icon:'i_shield',def:1,take:{ranged:.75},from:'a chest under the Silk Hollows',desc:'+1 defense. Arrows and spit lose 25% in the silk.'},
 glass:{slot:'armour',name:'Mirror-glass plate',icon:'i_mail',def:1,take:{magic:.7,crush:1.3},from:'Nhal, the Glass Saint',desc:'+1 defense. Spells on you lose 30%. Glass hates weight: crushing blows hit 30% harder.'},
 lullaby:{slot:'talisman',name:"Aldous's lullaby bell",icon:'bell',calm:true,from:'Saint Aldous',desc:'While you wear it, every night raises the Stir 1 less: the saint\'s bell still rings him back to sleep.'},
 emberheart:{slot:'talisman',name:'Ember heart',icon:'i_flame',from:'Maudie Cinder',desc:'Dream ground costs you 1 step instead of 2, and the dream cannot gnaw at you.'},
 wardstone:{slot:'talisman',name:'Hearth wardstone',icon:'idol',price:55,from:'the Emberfall smith',desc:'While you wear it, Emberfall\'s Hearth holds back 2 more Stir every dawn.'},
 wakeeye:{slot:'talisman',name:'Waking eye',icon:'i_eye',from:'a pilgrim\'s purse',desc:'Your skills hit 20% harder. But the eye is his: every fight you start raises the Stir by 1.'},
 dustcloak:{slot:'back',name:'Moth-dust cloak',icon:'i_cloak',from:'Vessa, the Moth-Mother',desc:'The first attack against you in every fight passes through dust and misses.'},
 stormmantle:{slot:'back',name:"Stormcrow's mantle",icon:'i_cloak',from:'Skarn Stormcrow',desc:'In a fight you move 4 tiles a turn instead of 3.'},
 huntcloak:{slot:'back',name:"Huntsman's hood",icon:'i_cloak',set:'hunt',from:'Corve the Huntsman',desc:'Monsters on the map notice you 2 tiles later.'},
 bogwrap:{slot:'back',name:'Bog-wrap',icon:'i_cloak',drop:'bogspawn',from:'Bog-spawn (sometimes)',desc:'Out in the valley you mend 1 health every hour.'},
 travcloak:{slot:'back',name:"Traveller's cloak",icon:'i_cloak',hp:6,price:35,from:'the Emberfall smith',desc:'+6 max health.'},
 r_flint:{slot:'ring',name:'Flint ring',icon:'i_ring',ring:'melee',price:40,from:'the Emberfall smith',desc:'Melee strikes +2.'},
 r_feather:{slot:'ring',name:'Feather ring',icon:'i_ring',ring:'ranged',price:40,from:'the Emberfall smith',desc:'Ranged strikes +2.'},
 r_coal:{slot:'ring',name:'Coal ring',icon:'i_ring',ring:'magic',price:40,from:'the Emberfall smith',desc:'Magic strikes +2.'},
 r_tide:{slot:'ring',name:'Drowned ring',icon:'i_ring',from:'Hob Mire',desc:'Potions heal 10 more.'},
 r_bone:{slot:'ring',name:"Sexton's ring",icon:'i_ring',from:'the sexton\'s widow (quest)',desc:'After every fight you win, mend 5 health.'},
 r_thorn:{slot:'ring',name:'Thorn ring',icon:'i_ring',drop:'thornling',from:'Thornlings (sometimes)',desc:'Anything that hits you in melee takes 2.'},
 r_stone:{slot:'ring',name:'Echo stone ring',icon:'i_ring',def:1,from:'The Twin in the Quarry',desc:'+1 defense.'},
 r_root:{slot:'ring',name:'Root-crown ring',icon:'i_ring',hp:10,from:'Gorm the Root-King',desc:'+10 max health.'},
 /* v0.07 champion trophies */
 r_grey:{slot:'ring',name:'Greywing ring',icon:'i_ring',ring:'ranged',set:'hunt',from:'Old Greywing (champion)',desc:'Ranged strikes +2, and +3 more at night: moths see best in the dark.'},
 boghide:{slot:'armour',name:'Bog-hide coat',icon:'i_shield',hp:12,take:{water:.7,fire:.7},from:'The Bloated One (champion)',desc:'+12 max health. Water and fire hit you 30% softer.'},
 cairnplate:{slot:'armour',name:'Cairnstone plate',icon:'i_mail',def:3,heavy:true,from:'Old Cairn (champion)',desc:'+3 defense. Heavy: in a fight you move one tile less each turn.'},
 r_bramble:{slot:'ring',name:'Bramble ring',icon:'i_ring',ring:'melee',from:'Bramblejack (champion)',desc:'Melee strikes +2, and anything that hits you in melee takes 2.'},
 gravelamp:{slot:'talisman',name:"Gravedigger's lamp",icon:'i_candle',from:'The Gravedigger (champion)',desc:'Once in every fight, a blow that would drop you leaves you on 1 health instead. Each time it saves you, The Stir rises by 3.'},
 /* v0.12 build gear: pieces that push one style, or mix two */
 robe:{slot:'armour',name:'Hedge-witch robe',icon:'i_cloak',bonus:{magic:2},price:45,from:'the Emberfall smith',desc:'Magic strikes +2. No defense.'},
 leathers:{slot:'armour',name:"Ranger's leathers",icon:'i_shield',def:1,bonus:{ranged:1},price:40,from:'the Emberfall smith',desc:'+1 defense, ranged strikes +1.'},
 brigandine:{slot:'armour',name:'Riveted brigandine',icon:'i_mail',def:2,hp:4,price:60,from:'the Emberfall smith',desc:'+2 defense, +4 max health.'},
 quiver:{slot:'back',name:'Deep quiver',icon:'i_bow',bonus:{ranged:2},price:40,from:'the Emberfall smith',desc:'Ranged strikes +2.'},
 ashmantle:{slot:'back',name:'Ash-grey mantle',icon:'i_cloak',bonus:{magic:1},take:{magic:.85},price:45,from:'the Emberfall smith',desc:'Magic strikes +1. Spells on you lose 15%.'},
 focus:{slot:'talisman',name:'Ember focus',icon:'i_wand',pot:.15,price:50,from:'the Emberfall smith',desc:'Your skills hit 15% harder.'},
 r_iron:{slot:'ring',name:'Iron band',icon:'i_ring',def:1,hp:4,price:35,from:'the Emberfall smith',desc:'+1 defense, +4 max health.'},
 r_moth:{slot:'ring',name:'Moth-wing ring',icon:'i_ring',bonus:{magic:1,ranged:1},drop:'mothling',from:'Mothlings (sometimes)',desc:'Magic and ranged strikes +1.'},
 r_grit:{slot:'ring',name:'Grit ring',icon:'i_ring',def:1,bonus:{melee:1},drop:'stonekin',from:'Stonekin (sometimes)',desc:'+1 defense, melee strikes +1.'},
 r_salt:{slot:'ring',name:'Salt ring',icon:'i_ring',hp:6,bonus:{magic:1},drop:'ghoul',from:'Ghouls (sometimes)',desc:'+6 max health, magic strikes +1.'},
 /* v0.17 bridge gear (v0.20: named for its bridge class, sold with the rest). cb: the switch notable it sharpens */
 runemail:{slot:'armour',name:'Runed hauberk',icon:'i_mail',def:1,bonus:{melee:1,magic:1},cb:{wrath1n:.15},rar:'rare',price:70,from:'the Emberfall smith',desc:'+1 defense, melee and magic strikes +1. Battlemage gear: your Flame cut hits 15% harder.'},
 warcloak:{slot:'back',name:"Rogue's cloak",icon:'i_cloak',hp:4,bonus:{melee:1,ranged:1},cb:{guile1n:.15},rar:'rare',price:70,from:'the Emberfall smith',desc:'+4 max health, melee and ranged strikes +1. Rogue gear: your Vanish hits 15% harder.'},
 r_star:{slot:'ring',name:'Starglass ring',icon:'i_ring',bonus:{ranged:1,magic:1},cb:{vigil1n:.15},rar:'rare',price:65,from:'the Emberfall smith',desc:'Ranged and magic strikes +1. Sentinel gear: your Three seals hit 15% harder.'},
 /* v0.18: Ysolde's lantern. v0.89 (answer 131): the Lamplighter's set is gone; the lantern alone carries the flame once her quest is done, for every class */
 lantern:{slot:'talisman',name:"Ysolde's lantern",icon:'i_lantern',any:true,pot:.1,bonus:{magic:1},rar:'legendary',from:'Ysolde the lamplighter (quest)',desc:'Skills hit 10% harder, magic strikes +1. Once you have lit three Emberlights for Ysolde, your first blow in every fight sets the foe on fire, whatever your class.'},
 // v0.26: the Master forge's own two pieces (answers 6, 9, 26: Epic stock worth saving gold for)
 emberplate:{slot:'armour',name:'Ember-welded plate',icon:'i_mail',def:3,hp:8,rar:'epic',price:150,from:'the Emberfall forge',desc:'+3 defense, +8 max health. Nothing that burns can make it any hotter: fire on you loses 30%.',take:{fire:.7}},
 mothglass:{slot:'talisman',name:'Mothglass lens',icon:'i_tali',pot:.2,rar:'epic',price:140,from:'the Emberfall forge',desc:'Your skills hit 20% harder, and a foe\'s veil of dust never hides it from you.'},
 weavershawl:{slot:'back',name:"Weaver's shawl",icon:'i_cloak',from:'The Weaver (champion)',desc:'Webs and pinning shots cannot hold you: your skills stay free and you can always change style.'}
};
const GEARDROP={vessa:'dustcloak',hob:'r_tide',cinder:'emberheart',brakka:'barkhide',aldous:'lullaby',skarn:'stormmantle',rust:'mail',corve:'huntcloak',twin:'r_stone',gorm:'r_root',nhal:'glass'};
const SMITH=['jerkin','leathers','robe','brigandine','travcloak','quiver','ashmantle','wardstone','focus','r_flint','r_feather','r_coal','r_iron','runemail','warcloak','r_star'];
const SMITH3=['emberplate','mothglass']; // v0.26: on the shelf only once the Master forge stands
const smithList=()=>SMITH.concat(bld('forge')>=3?SMITH3:[]);
const gearPrice=k=>{const I=ITEM[k];return I.cb&&bld('forge')>=2?Math.round(I.price*2/3):I.price;}; // v0.26: the Great forge's rare shelf
/* v0.17: rarity. Common smith basics, Fine build gear, Rare finds (drops, chests, quests, hybrid pieces), Relics from demigods and champions */
const RAR={common:{name:'Common'},fine:{name:'Fine'},rare:{name:'Rare'},epic:{name:'Epic'},legendary:{name:'Legendary'},relic:{name:'Relic'}}; // v0.24 (answers 9, 26): Epic for champion trophies, Legendary for the Lamplighter's set
const rarOf=k=>{const I=ITEM[k];if(!I)return 'common';if(I.rar)return I.rar;if(Object.values(GEARDROP).includes(k))return 'relic';if(/champion/.test(I.from))return 'epic';if(I.price)return I.bonus||I.pot||I.ring?'fine':'common';return 'rare';};
const wrarOf=k=>{const w=WPN[k];return !w?'common':w.price?'fine':!w.pow?'common':['felling','recurve','kilnrod'].includes(k)?'rare':'relic';};
const rarTag=r=>'<i class="rar r-'+r+'">'+RAR[r].name+'</i>';
const statsOf=k=>{const I=ITEM[k]||{},o={def:I.def||0,hp:I.hp||0,melee:0,ranged:0,magic:0,pot:Math.round((I.pot||0)*100)};if(I.ring)o[I.ring]+=2;for(const st in I.bonus||{})o[st]+=I.bonus[st];return o;};
const STATNAME={melee:'melee',ranged:'ranged',magic:'magic',def:'defense',hp:'health',pot:'skills %'};
function cmpLine(k,kit){ // v0.17: what putting this on would change, against what that slot holds now
  if(worn(k))return '';const s=slotFor(k),old=S.gear[s];if(!old)return '<span class="good">Slot free: '+(kit?'tap to wear it.':'it goes straight on.')+'</span>';
  const a=statsOf(k),b=statsOf(old),parts=Object.keys(STATNAME).filter(x=>a[x]!==b[x]).map(x=>{const d=a[x]-b[x];return '<span class="'+(d>0?'good':'bad')+'">'+STATNAME[x]+' '+(d>0?'+':'−')+Math.abs(d)+'</span>';});
  return '<span class="cmp">Instead of '+ITEM[old].name+': '+(parts.length?parts.join(', '):'a different effect')+'.</span>';
}
/* ---------- v0.06: monster materials and Wenna's stillroom ---------- */
const MAT={dust:{name:'Moth dust',from:'mothling',icon:'i_veil'},jelly:{name:'Bog jelly',from:'bogspawn',icon:'i_wave'},grit:{name:'Quarry grit',from:'stonekin',icon:'rubble'},
 barb:{name:'Thorn barb',from:'thornling',icon:'i_thorn'},salt:{name:'Grave salt',from:'ghoul',icon:'grave'},thread:{name:'Silk thread',from:'silkling',icon:'web'},ash:{name:'Dream ash',from:'nightmare',icon:'frag'}};
const MATOF=k=>Object.keys(MAT).find(m=>MAT[m].from===k);
const BREWMAX=3;
const BREW={
 flask:{name:'Fire flask',icon:'i_flame',need:{dust:1,barb:1},range:4,fight:true,desc:'Throw it up to 4 tiles: 10 fire damage that ignores defense, and it burns for 2 turns. Does not stir Oruun.'},
 net:{name:'Silk net',icon:'i_snare',need:{thread:2},range:5,fight:true,desc:'Throw it up to 5 tiles: the foe cannot move for 2 turns, and it is snared (hits +3).'},
 grit:{name:'Blinding grit',icon:'rubble',need:{grit:2},range:2,fight:true,desc:'Throw it up to 2 tiles: its next attack misses (not a quake).'},
 potion:{name:'Potion',icon:'i_potion',need:{salt:1,jelly:1},drink:true,desc:'Wenna bottles grave salt and bog jelly. One kind of drink: a potion heals, puts out fire on you and shakes off silk and pins.'},
 candle:{name:'Ash candle',icon:'i_candle',need:{ash:2},fight:false,desc:'Burn it from your Kit: The Stir falls by 6, and the dream around you burns back.'}
};
const flaskDmg=()=>S.c?Math.max(1,Math.round(10*bodyMult('fire',fbody()))):10;
const canBrew=b=>{const B=BREW[b];return !!B&&(B.drink?S.potions<BREWMAX:(S.brews[b]||0)<BREWMAX)&&Object.keys(B.need).every(m=>(S.mats[m]||0)>=B.need[m]);};
const needTxt=b=>Object.keys(BREW[b].need).map(m=>BREW[b].need[m]+' '+MAT[m].name.toLowerCase()).join(' + ');
const brewCount=()=>Object.values(S.brews||{}).reduce((a,n)=>a+n,0);
const worn=k=>!!S.gear&&Object.values(S.gear).includes(k);
/* ---------- v0.12: who you are. A path chosen at the start, and talents that grow with every level ---------- */
const CLASS={
 warrior:{name:'Warrior',style:'melee',hp:46,atk:6,def:1,move:5,potions:2,kit:'jerkin',talent:'might0',pal:{C:'#a84a32',O:'#d8782a',H:'#b8bcc4',h:'#8a8e98'},
  way:{name:'Stand fast',icon:'i_shield',line:'Guard with the axe up close: a blow that lands gets an answer.'}, // v0.32 (answer 64): each class uses its kit its own way
  blurb:'A woodcutter who swings first. Strongest up close, takes a beating, slow to learn tricks.',start:'46 health, the axe in hand, a quilted jerkin (+1 defense).'},
 ranger:{name:'Ranger',style:'ranged',hp:55,atk:6,def:1,move:6,potions:2,kit:'travcloak',talent:'craft0',pal:{C:'#3a6a2a',O:'#8a6a3a',H:'#6a5a3a',h:'#4a3a22'},
  way:{name:'Aim',icon:'i_bow',line:'Guard with the bow, out of arm\'s reach: your next shot is an Opening.'},
  blurb:'A hunter from the high pines. Walks further, shoots first, keeps out of reach.',start:'55 health, walks 6 tiles a turn, the bow in hand, a traveller\'s cloak.'},
 mage:{name:'Mage',style:'magic',hp:40,atk:7,def:0,move:5,potions:3,kit:null,talent:'arcana0',pal:{C:'#5a3a8a',O:'#d8d8d0',H:'#4a2a70',h:'#341c52'},
  way:{name:'Hears the dream',icon:'i_moon',line:'You hear what a foe will do after its next move.'},
  blurb:'A kiln-keeper\'s apprentice who hears the dream. Hits hardest, guards worst.',start:'40 health, +1 attack, the rod in hand, 3 potions.'}
};
/* v0.14: how hard the valley is, chosen on the "Who are you?" screen. Standard is the tuned game; the bot tests all three. */
/* v0.25 (review 1, cleanup 7 step 2): Standard foes x1.4 health (was x1.45) and +3 attack (was +2): difficulty from harder blows and the choices
   that answer them (guard, ground, pillars), not from longer fights. Nightmare keeps +3 attack and x1.75 health so it stays clearly harder. */
const DIFF={
 gentle:{name:'Gentle',hp:.85,atk:-1,potions:0,tide:.75,lose:.5,icon:'i_potion',blurb:'For the story. Softer monsters and a slower Stir. Loot and rules are the same.'},
 standard:{name:'Standard',hp:1.4,mobHp:1.25,atk:3,grow:true,potions:0,tide:1,lose:.5,icon:'i_sword',blurb:'The valley as it is meant to be. Expect to fall a few times.'},
 nightmare:{name:'Nightmare',hp:1.75,atk:3,potions:-1,tide:1.2,lose:.5,icon:'i_moon',blurb:'Monsters last longer and hit harder, the Stir climbs fast, one potion fewer.'}
};
/* v0.27 (review 2, plan item 6): grow: the attack bonus starts at 0 and rises by 1 with each of the first seals, up to atk. */
const dif=()=>DIFF[S.diff]||DIFF.standard;
const PATHS={might:{name:'Might',style:'melee',icon:'b4:melee:i_sword'},craft:{name:'Craft',style:'ranged',icon:'b4:ranged:i_bow'},arcana:{name:'Arcana',style:'magic',icon:'b4:magic:i_wand'}};
/* the talent tree lives in talents.js (topic 004) */
const styleBonus=st=>{let n=ringBonus(st);if(S.gear)for(const k of Object.values(S.gear)){const b=k&&ITEM[k].bonus;if(b&&b[st])n+=b[st];}for(const k of S.tal||[]){const b=TALENT[k].bonus;if(b&&b[st])n+=b[st];}return n;};
const potBonus=()=>{let n=0;if(S.gear)for(const k of Object.values(S.gear))if(k&&ITEM[k].pot)n+=ITEM[k].pot;for(const k of S.tal||[])n+=TALENT[k].pot||0;return n;};
/* v0.23 (weekly review 1, cleanup 5, step 1): four damage bonuses on screen, each with its own tag and sound: high ground, combo, charge and the Opening.
   An Opening (+50%) has three ways in: your first strike with a first-blow talent, a blow out of dust or a Shadowstep, or a Deadeye shot from 4+ tiles.
   For now two ways in on the same blow still multiply (the numbers are v0.22's); step 2 folds them once the pure Ranger is retuned. */
const OPEN=1.5,openMult=st=>{const c=S.c;if(!c||!opening(st))return 1;return c.prey>0?PIN.prey:OPEN;}; /* v0.24 (review 1, cleanup 5, step 2): ONE Opening, +50%. Its ways in (a first-blow talent, a blow out of dust or a Shadowstep) never stack. Deadeye is a keystone rule of its own, like Unbroken's rally: shots from 4+ tiles land +50% more */
const opening=st=>{const c=S.c;if(!c)return '';if(c.prey>0)return 'prey';if(c.ambush)return 'dust';if(st==='melee'&&c.fol)return 'follow';if(st==='magic'&&c.burn>0&&!c.kdl&&hasT('arcana1n'))return 'kindling';if(st==='ranged'&&(c.osa||hasT('vigil3n')&&c.came))return 'step';if(st==='ranged'&&!c.fin&&c.hp<c.maxHp/2&&hasT('craft4n'))return 'finish';if(st&&!c.struck&&wmarkOf(S.wield[st])==='banked')return 'banked';if(st==='ranged'&&c.aim>0)return 'aim';return '';} /* v0.27 (review 2 cleanup 1): a Banked mark is one more way into the one Opening */;
const OPENWHY={dust:'out of the dust',follow:'follow through',kindling:'the fire opens it',step:'it took one more step',finish:'finish it',banked:'the coal in the haft wakes',range:'from range',aim:'you took aim',prey:'it is pinned'}; // v0.32: the Ranger's Aim is one more way into the one Opening
/* v0.32 (answer 64): each class uses its Guard in its own way. Warrior: Stand fast (guard up close with the axe: a melee blow that lands is answered).
   Ranger: Aim (guard with the bow out of arm's reach: the next shot is an Opening, instead of the +4). Mage: hears the dream (sees the move after next). */
const guardWay=()=>{const c=S.c;if(!c)return '';if(S.cls==='warrior'&&S.style==='melee'&&S.wield.melee)return 'stand';if(S.cls==='ranger'&&S.style==='ranged'&&S.wield.ranged&&dist()>1)return 'aim';return '';}; // v0.34 (answer 76): Aim is the Ranger's alone; the Huntsman's set only makes it stronger
const standDmg=()=>Math.max(2,Math.round((S.atk+((WPN[S.wield.melee]||{}).pow||0))*.35))+wardStand(); // v0.39: the warden's axe-ring (finds.js)
const THENN={hit:'attack',heavy:'heavy blow',brace:'brace',veil:'dust veil',briar:'thorns',charge:'charge',sleep:'dream',riposte:'riposte',prism:'prism',undertow:'undertow',toll:'toll',storm:'storm',kindle:'kindle',pin:'pin',web:'web',quake:'quake',echo:'echo'};
const BIGNEXT=['heavy','toll','storm','quake','undertow','charge','sleep','echo'];
const thenMove=()=>{const c=S.c;if(!c||S.cls!=='mage')return '';const p=pattern(c);return p[(c.i+1)%p.length];}; // the mage hears the move after next
const highGround=style=>{const C=S.c;return !!C&&(featAt(C.hx,C.hz)==='rock'||style!=='melee'&&tileH(S.L,C.hx,C.hz)>=tileH(S.L,C.fx,C.fz)+.5);};
const STARTW={melee:'axe',ranged:'bow',magic:'wand'};
function pickClass(k){const C=CLASS[k];if(!C)return;S.cls=k;S.hp=S.maxHp=C.hp;S.atk=C.atk;S.def=C.def;S.move=C.move;S.potions=Math.max(0,C.potions+dif().potions);S.style=C.style;S.weapons=[STARTW[C.style]];S.wield={melee:null,ranged:null,magic:null,[C.style]:STARTW[C.style]}; /* v0.27 (answer 44): one weapon in total */
  S.tal=[];S.tp=0;learn(C.talent,true);S.mv=TCLS[k];S.tree=2;if(C.kit)gainItem(C.kit);const q=myQuest();if(q&&S.quests[q])S.quests[q].st=1;}
const ownItem=k=>!!S.items&&S.items.includes(k);
const ringBonus=st=>{let n=0;if(S.gear)for(const s of ['ring1','ring2']){const k=S.gear[s];if(k&&ITEM[k].ring===st)n+=2;}return n;};
const gearTake=(style,type)=>{let m=1;const ts=(S.gear?Object.values(S.gear).map(k=>k&&ITEM[k].take):[]).concat((S.tal||[]).map(k=>TALENT[k].take));for(const t of ts){if(!t)continue;if(t[style])m*=t[style];if(type&&t[type])m*=t[type];}return m;};
const HITTYPE={storm:'air',undertow:'water',kindle:'fire',quake:'earth',toll:'crush',heavy:'crush'};
function wear(k,on){const I=ITEM[k];const s=on?1:-1;S.def+=s*(I.def||0);S.maxHp+=s*(I.hp||0);if(on)S.hp+=I.hp||0;S.hp=Math.max(1,Math.min(S.hp,S.maxHp));}
function slotFor(k){const I=ITEM[k];if(I.slot!=='ring')return I.slot;return !S.gear.ring1?'ring1':!S.gear.ring2?'ring2':'ring1';}
function equipItem(k){
  if(!ownItem(k))return false;
  const at=Object.keys(S.gear).find(s=>S.gear[s]===k);
  if(at){wear(k,false);S.gear[at]=null;return true;}
  const s=slotFor(k),old=S.gear[s];if(old)wear(old,false);S.gear[s]=k;wear(k,true);return true;
}
function gainWeapon(k,say){ // v0.14: a weapon from a quest goes straight into your hand
  const w=WPN[k];if(!w||S.weapons.includes(k))return '';S.weapons.push(k);S.wield[w.style]=k;
  return '<img class="ic" alt="" style="width:40px;height:40px;float:left;margin:0 10px 4px 0" src="'+url(w.icon)+'"><span class="gold">You take '+w.name+'</span>. '+w.desc+' It is in your hands now. <span class="calm">'+say+'</span><br>';
}
const myQuest=()=>Object.keys(QUESTS).find(k=>QUESTS[k].cls&&QUESTS[k].cls===S.cls);
const questOn=id=>!QUESTS[id].cls||QUESTS[id].cls===S.cls;
function gainItem(k,autoWear){ // returns a line for the notice, or ''
  if(!ITEM[k]||ownItem(k))return '';S.items.push(k);const I=ITEM[k],s=slotFor(k),free=!S.gear[s];
  if(free&&autoWear!==false)equipItem(k);
  const rr=rarOf(k);if(rr==='epic'||rr==='legendary')S.flags.lootfx=rr; /* v0.24: a loot moment */
  return '<img class="ic" alt="" style="width:40px;height:40px;float:left;margin:0 10px 4px 0" src="'+url(I.icon)+'">'+rarTag(rr)+'<span class="gold">You find '+I.name+'</span> ('+GSLOT[s].name.toLowerCase()+'). '+I.desc+' '+(free&&autoWear!==false?'You put it on.':'It is in your Kit.')+(I.set?setLine(k):'')+'<br>';
}
const wtype=(w,body)=>w.type!=='prism'?w.type:(ELEM.find(t=>BODY[body].weak.includes(t))||ELEM.find(t=>!BODY[body].res.includes(t))||'fire');

/* ---------- demigods, the god, and their broods ---------- */
const EN={
 vessa:{name:'Vessa, the Moth-Mother',kind:'Demigod of lamplight',spr:'vessa',style:'magic',body:'wing',hp:46,atk:7,def:0,pat:['hit','veil','heavy','veil'],xp:12,gold:14,gift:'veil',
  say:['"Every lamp in Emberfall is mine, little thing. You have walked by my light your whole life."','"Put out your hand. See if you can find me."'],
  tell:'She fights with dust and light: magic. Her dust swallows one blow at a time.',fall:'"Keep it, then. The dust was always going to settle on someone."'},
 hob:{name:'Hob Mire, the Drowned Son',kind:'Demigod of the marsh',spr:'hob',style:'ranged',ms:{undertow:'magic'},body:'fluid',hp:52,atk:7,def:1,pat:['undertow','hit','hit','heavy'],xp:16,gold:16,gift:'undertow',
  say:['"Father sleeps and I am so hungry. The marsh only sends me frogs."','"You look warm. Come under. I will give some of it back."'],
  tell:'He spits from a distance, then pulls with something that is not his hands.',fall:'"Oh. It is cold when it goes the other way."'},
 cinder:{name:'Maudie Cinder',kind:'Demigod of the hearth',spr:'cinder',style:'magic',ms:{hit:'melee',heavy:'melee'},body:'ember',hp:60,atk:7,def:2,pat:['kindle','hit','heavy'],xp:16,gold:22,gift:'kindle',
  say:['"The kiln has been cold forty years and I have kept one coal alive the whole time."','"Come closer, love. You look like you would burn beautifully."'],
  tell:'She throws fire, then swings the poker.',fall:'"Mind the coal. Feed it and it will feed you. It burns thorns and webs alike."'},
 brakka:{name:'Brakka Thornhide',kind:'Demigod of the hedge',spr:'brakka',style:'melee',body:'plant',hp:64,atk:8,def:3,pat:['briar','heavy','hit'],xp:20,gold:20,weapon:'maul',
  say:['"A hedge is a wall that grew itself. I am the gate in it, and the gate is shut."','"Push if you like. Everything that pushes me bleeds."'],
  tell:'His hide is a hedge. Whatever touches him is torn. Things that do not touch him are not, and a hedge burns.',fall:'"Hnh. Gate is open. Take the big branch. It is yours now."'},
 aldous:{name:'Saint Aldous the Hollow',kind:'Demigod of the last bell',spr:'aldous',style:'melee',body:'bone',hp:80,atk:9,def:2,pat:['hit','charge','toll','hit'],xp:24,gold:35,gift:'toll',
  say:['"I rang for every burial in this valley. Then for the valley. Now I ring for visitors."','"Kneel. It is easier if you are already kneeling."'],
  tell:'Old bone under old cloth, and a bell the size of a door. When it comes down, a raised shield will barely slow it.',fall:'"At last. Someone else can carry the hour."'},
 skarn:{name:'Skarn Stormcrow',kind:'Demigod of the high wind',spr:'skarn',style:'ranged',ms:{storm:'magic'},body:'wing',hp:50,atk:7,def:1,pat:['hit','storm','hit','storm'],xp:20,gold:24,gift:'storm',
  say:['"Nobody climbs up here. You must be lost, or greedy."','"Good. I like greedy. Hold your shield up nice and high for me."'],
  tell:'He throws feathers like knives, then calls lightning. Lightning goes through steel, but it cannot strike what it cannot find.',fall:'"Ha! Take the sky, then. See how long you can hold it."'},
 rust:{name:'The Rust Knight',kind:'Demigod of the last war',spr:'rust',style:'melee',body:'iron',hp:96,atk:14,def:3,pat:['hit','riposte','heavy','riposte'],xp:24,gold:30,gift:'riposte',
  say:['Rust flakes off him with every breath. He has been standing guard on this field since the war ended, and nobody told him.','"Strike, then. I have answered every blade this valley ever raised."'],
  tell:'When he settles his guard, he answers any blade that touches him, twice over, and his shield turns arrows and spells.',fall:'"Relieved. At last. Take the answer. I am tired of giving it."'},
 corve:{name:'Corve the Huntsman',kind:'Demigod of the chase',spr:'corve',style:'ranged',body:'flesh',hp:66,atk:9,def:1,pat:['pin','hit','heavy','pin'],xp:24,gold:30,weapon:'longbow',
  say:['A hooded man on an island nobody can reach, stringing a bow taller than he is.','"You crossed the water. Good. Prey that swims is prey that thinks."'],
  tell:'His pinning shots nail you in place: you cannot change how you fight for a turn. Get close and he is only leather.',fall:'"Fair hunt. Take the bow. Aim lower than you think."'},
 twin:{name:'The Twin in the Quarry',kind:'Demigod of echoes',spr:'twin',style:'melee',body:'stone',hp:62,atk:9,def:2,pat:['heavy','echo','hit','echo'],xp:22,gold:26,gift:'echo',
  say:['"You found the way in." "The way in."','"Whatever you do here, you do twice." "Twice."'],
  tell:'Solid quarry stone. Whatever one face does, the other does again, harder.',fall:'"Quiet now." "...quiet."'},
 silk:{name:'Mother Silk',kind:'Demigod of the deep wells',spr:'silk',style:'ranged',body:'chitin',hp:84,atk:10,def:2,pat:['web','hit','heavy','web'],xp:26,gold:32,gift:'snare',
  say:['Something very large has been knitting in the dark for a very long time.','"Every well in Emberfall ends in my lap, sweetling. I hear all their wishes."'],
  tell:'Her webs bind your gifts: for a turn you can only strike, guard or use fire.',fall:'"Keep the thread. Pull it tight and anything stays where you put it."'},
 gorm:{name:'Gorm the Root-King',kind:'Demigod of the under-soil',spr:'gorm',style:'magic',ms:{hit:'melee'},body:'root',hp:76,atk:10,def:2,pat:['quake','hit','brace','hit'],xp:28,gold:34,gift:'quake',
  say:['The roots of every tree in the valley meet here, in a crown.','"Above, they cut. Below, I hold. Stand still while the ground decides about you."'],
  tell:'When he quakes, the ground comes up under you: dust will not save you from that, but a raised guard will.',fall:'"The ground will listen to you now. Not forever. Long enough."'},
 nhal:{name:'Nhal, the Glass Saint',kind:'Demigod of reflections',spr:'nhal',style:'magic',body:'glass',hp:74,atk:10,def:2,pat:['prism','hit','heavy','prism'],xp:28,gold:40,weapon:'staff',
  say:['A cathedral grown out of crystal, and in it something that shows you yourself, slightly wrong.','"Cast at me. Please. I love to see a spell from the inside."'],
  tell:'Her prism catches whatever you strike with and throws it back at you for two turns.',fall:'"Look at that. A crack all the way through. Take the light; it was only borrowed."'},
 oruun:{name:'Oruun, the Sleeper',kind:'God of dreams',spr:'oruun',style:'magic',body:'dream',hp:320,atk:12,def:3,boss:true,gift:'dream',
  say:['The lake stands up. It has a face, and the face is asleep, and it is turned toward you anyway.','"Whose dream are you?"'],
  tell:'He dreams at you first. Then he wakes into his children: first the ones that fight up close, then the ones that fight from afar, then the ones that fight with spells. Each time he weaves their tricks into one of his own. You learned every one of them already; he does them all at once.',fall:''},
 mothling:{name:'Mothling',kind:'Brood of the Moth-Mother',spr:'mothling',style:'magic',body:'wing',hp:16,atk:4,def:0,pat:['hit','hit','heavy'],xp:4,gold:4,mob:true,spd:4,sense:5},
 bogspawn:{name:'Bog-spawn',kind:'Brood of the Drowned Son',spr:'bogspawn',style:'ranged',body:'fluid',hp:22,atk:5,def:0,pat:['hit','heavy','hit'],xp:5,gold:5,mob:true,spd:2,sense:4},
 stonekin:{name:'Stone-kin',kind:'Brood of the Quarry',spr:'stonekin',style:'melee',body:'stone',hp:30,atk:6,def:2,pat:['hit','hit','heavy'],xp:7,gold:8,mob:true,spd:2,sense:4},
 thornling:{name:'Thornling',kind:'Brood of the Hedge',spr:'thornling',style:'melee',body:'plant',hp:26,atk:6,def:1,pat:['hit','heavy','hit'],xp:6,gold:6,mob:true,spd:3,sense:4},
 ghoul:{name:'Crypt Ghoul',kind:'Brood of the Last Bell',spr:'ghoul',style:'melee',body:'bone',hp:30,atk:7,def:1,pat:['hit','hit','heavy'],xp:8,gold:8,mob:true,spd:3,sense:5},
 silkling:{name:'Silkling',kind:'Brood of Mother Silk',spr:'silkling',style:'ranged',body:'chitin',hp:26,atk:6,def:1,pat:['hit','heavy','hit'],xp:8,gold:8,mob:true,spd:4,sense:5},
 nightmare:{name:'Nightmare',kind:'A piece of the dream, walking',spr:'stray',style:'magic',body:'dream',hp:24,atk:7,def:0,pat:['hit','heavy','hit'],xp:6,gold:5,mob:true,spd:3,sense:6,leash:40},
 /* v0.07: the crowned champions. One per brood, each holding a corner of the valley. They do not wander and never come back. */
 greywing:{name:'Old Greywing',kind:'Crowned champion of the moth brood',spr:'c_moth',style:'magic',body:'wing',hp:74,atk:9,def:1,pat:['hit','veil','heavy','veil'],xp:18,gold:26,mob:true,champ:'mothling',spd:3,sense:3,leash:2,lvl:4,loot:'r_grey',
  tell:'The oldest moth in the valley, big as a sheepdog. She hides in her own dust.',where:'roosts in the far pines past the mill'},
 bloated:{name:'The Bloated One',kind:'Crowned champion of the bog brood',spr:'c_bog',style:'ranged',ms:{undertow:'magic'},body:'fluid',hp:66,atk:8,def:1,pat:['undertow','hit','heavy','hit'],xp:20,gold:26,mob:true,champ:'bogspawn',spd:2,sense:3,leash:2,lvl:5,loot:'boghide',
  tell:'It spits, then pulls you under and drinks what it takes.',where:'wallows in the reeds at the top of the marsh'},
 cairn:{name:'Old Cairn',kind:'Crowned champion of the quarry brood',spr:'c_stone',style:'melee',body:'stone',hp:132,atk:18,def:3,pat:['brace','heavy','riposte','heavy'],xp:24,gold:30,mob:true,champ:'stonekin',spd:2,sense:3,leash:2,lvl:8,loot:'cairnplate',
  tell:'A heap of quarry stone that learned to stand. It braces, then waits for your blade and answers it.',where:'stands guard in the deep quarry, under Echo Quarry'},
 bramblejack:{name:'Bramblejack',kind:'Crowned champion of the hedge brood',spr:'c_thorn',style:'melee',body:'plant',hp:90,atk:11,def:2,pat:['briar','hit','heavy'],xp:22,gold:28,mob:true,champ:'thornling',spd:3,sense:3,leash:2,lvl:6,loot:'r_bramble',
  tell:'A walking autumn hedge. Touch him and you bleed.',where:'keeps the far edge of the Thornwood, by a glowing shard'},
 gravedigger:{name:'The Gravedigger',kind:'Crowned champion of the crypt brood',spr:'c_ghoul',style:'melee',body:'bone',hp:90,atk:12,def:2,pat:['hit','charge','toll','hit'],xp:24,gold:32,mob:true,champ:'ghoul',spd:3,sense:3,leash:2,lvl:7,loot:'gravelamp',
  words:{charge:'He raises his spade high. Something heavy is coming',chargeLog:'He raises his spade over his head.',toll:' brings the spade down for '},
  tell:'He dug every grave in the chapel yard and has started on yours. When the spade goes up, guard or get out of reach.',where:'digs in the far corner of the chapel yard'},
 weaver:{name:'The Weaver',kind:'Crowned champion of the silk brood',spr:'c_silk',style:'ranged',body:'chitin',hp:114,atk:17,def:2,pat:['web','hit','pin','heavy'],xp:24,gold:32,mob:true,champ:'silkling',spd:3,sense:3,leash:2,lvl:8,loot:'weavershawl',
  tell:'Mother Silk\'s eldest. She binds your gifts with web and pins you in place.',where:'spins in the deep wells, west of the Silk Hollows'}
};
const CHAMPS=['greywing','bloated','bramblejack','cairn','gravedigger','weaver'];
const SPAWN=[
 ['mothling','s',14,28],['mothling','s',20,24],['mothling','s',25,26],['mothling','s',29,25],
 ['bogspawn','s',3,13],['bogspawn','s',7,15],['bogspawn','s',2,17],['bogspawn','s',7,20],
 ['stonekin','s',24,12],['stonekin','s',28,13],['stonekin','s',31,12],['stonekin','s',25,11],['stonekin','d',25,6],['stonekin','d',29,5],
 ['thornling','s',24,16],['thornling','s',30,19],['thornling','s',25,20],['thornling','d',29,26],['thornling','d',25,28],
 ['ghoul','s',2,2],['ghoul','s',8,8],['ghoul','d',5,5],['ghoul','d',3,8],['ghoul','d',16,10],
 ['silkling','d',3,13],['silkling','d',7,13],['silkling','d',5,15],['silkling','d',8,15],
 ['stonekin','s',2,-8],['stonekin','s',8,-8],['silkling','s',-7,-10],['silkling','s',-12,-6],['silkling','s',-5,-5],['ghoul','s',20,-8],['ghoul','s',26,-9],['stonekin','s',40,14],['stonekin','s',45,15],['thornling','s',39,29],['thornling','s',45,26],['thornling','s',40,24],['mothling','s',-10,32],['mothling','s',-14,27],['bogspawn','s',-6,22],['bogspawn','s',-5,18],['ghoul','s',36,0],['ghoul','s',44,-2], // the new lands (v0.81)
 ['greywing','s',30,30],['bloated','s',1,13],['bramblejack','s',31,16],['gravedigger','s',9,1],['cairn','d',31,8],['weaver','d',1,17],...LANDMOBS
];
/* v0.13: tempers. Brood monsters are not all alike: a Swift one closes fast and strikes first, a Hulking one braces and hits like a cart,
   a Frenzied one turns savage when hurt, a Shelled one sheds armour with every hit, an Ember-touched one sets you alight, and one left alone
   long enough grows Grizzled. The temper shows in its name, its size and colour on the map, and the spoils. */
const TEMPER={
 swift:{short:'Swift: strikes first, then darts off.',name:'Swift',line:'Swift: it moves 2 further, strikes first, and darts off after it bites.',hp:.85,atk:0,spd:2,rew:1.25,tint:[.8,1,1.25],size:.9},
 hulking:{short:'Hulking: braces, then hits like a cart.',name:'Hulking',line:'Hulking: huge and slow. It braces, then hits like a cart. Keep your distance and wear it down.',hp:1.6,atk:1,spd:-1,rew:1.6,tint:[1.05,.95,.85],size:1.35,pat:['brace','heavy','hit']},
 frenzied:{short:'Frenzied: turns savage below half.',name:'Frenzied',line:'Frenzied: hurt it past half and it turns savage (+3 attack). Finish it fast, or guard when it snaps.',hp:1,atk:0,spd:0,rew:1.3,tint:[1.3,.75,.7],size:1.05},
 shelled:{short:'Shelled: every hit cracks a plate off.',name:'Shelled',line:'Shelled: +3 defense, but every blow that lands cracks one plate off. Many small hits beat one big one.',hp:1.05,atk:0,spd:0,rew:1.3,tint:[.8,.9,1.05],size:1.1,def:3},
 ember:{name:'Ember-touched',line:'Ember-touched: its blows set you burning. Kill it quickly, or a potion puts the fire out.',hp:1,atk:0,spd:0,rew:1.3,tint:[1.35,.95,.6],size:1},
 grizzled:{short:'Grizzled: old, mean, and carries more.',name:'Grizzled',line:'Grizzled: left alone, it grew old and mean (+35% health, +1 attack). It carries more, too.',hp:1.35,atk:1,spd:0,rew:1.6,tint:[.95,.95,.85],size:1.2}
};
const TEMPERS=['swift','hulking','frenzied','shelled','ember'];
const rollTemper=m=>{m.born=S.turn||1;m.tr=EN[m.k].champ||m.k==='nightmare'||Math.random()<.45?'':TEMPERS[Math.floor(Math.random()*TEMPERS.length)];};
const tempOf=m=>m&&m.tr?TEMPER[m.tr]:null;
const mobName=m=>(m.tr?TEMPER[m.tr].name+' ':'')+EN[m.k].name;
const mobSpd=m=>Math.max(1,EN[m.k].spd+(m.tr==='swift'?1:m.tr==='hulking'?-1:0)); // on the map; in fights a Swift one moves 2 further
const SIG={veil:1,undertow:1,briar:1,charge:1,toll:1,sleep:1,storm:1,kindle:1,echo:1,riposte:1,pin:1,web:1,quake:1,prism:1};
const POW={
 veil:{icon:'i_veil',name:'Dust Veil',style:'ranged',stir:1,cd:3,from:'Vessa',short:'Dodge the next attack',desc:'The next attack against you misses. Your next blow from inside the dust is an Opening: +50%.',combo:'If the foe is burning, the dust ignites.'},
 undertow:{icon:'i_wave',name:'Undertow',style:'magic',type:'water',stir:1,cd:2,from:'Hob Mire',short:'heal for most of it',desc:'Water. Strike, and heal for 60% of the damage you deal. Leaves the foe soaked. Out in the world, it parts fords.',combo:'Stormcall deals double to a soaked foe.'},
 kindle:{icon:'i_flame',name:'Kindle',style:'magic',type:'fire',stir:1,cd:3,from:'Maudie Cinder',short:'Burns for three turns',desc:'Fire. Set the foe burning for three turns; the burn ignores defense. Out in the world, it burns thickets and webs.',combo:'Dust Veil ignites a burning foe for a burst.'},
 toll:{icon:'bell',name:'Toll',style:'melee',type:'crush',stir:2,cd:3,from:'Saint Aldous',short:'falls with your next move',desc:'Crush. Raise the bell this turn. It falls with your next move, in any style, for massive damage that cannot miss.',combo:'Stuns a snared foe: it loses its next move.'},
 storm:{icon:'i_bolt',name:'Stormcall',style:'magic',type:'air',stir:2,cd:2,from:'Skarn',short:'cannot miss',desc:'Air. Lightning cannot miss and ignores bracing.',combo:'Double damage to a soaked foe.'},
 riposte:{icon:'i_riposte',name:'Riposte',style:'melee',stir:1,cd:3,from:'The Rust Knight',short:'Block the next attack and answer it',desc:'The next attack against you is blocked completely, and you answer it with a double melee blow.',combo:'The answer counts as a melee hit: it snares with the Maul.'},
 echo:{icon:'i_echo',name:'Echo',stir:1,cd:2,from:'The Twin',short:'Repeat your last skill',desc:'Works in any style. Use the last skill you used again, straight away, whatever its cooldown.',combo:'Doubles up any other skill.'},
 snare:{icon:'i_snare',name:'Silk Snare',style:'ranged',stir:1,cd:2,from:'Mother Silk',short:'Snare it and strip its defenses',desc:'The foe is snared for three turns (every hit +3) and loses any veil or bracing.',combo:'A Toll on a snared foe stuns it.'},
 quake:{icon:'i_quake',name:'Quake',style:'magic',type:'earth',stir:2,cd:3,from:'Gorm',short:'breaks guards',desc:'Earth. Heavy damage that tears down bracing and thorns, doubled against a braced foe. Out in the world, it breaks rubble.',combo:'Doubled against a braced foe.'},
 dream:{icon:'i_moon',name:'Dream',desc:'Put a foe to sleep and act twice.'}
};
const SLOTS=4;
const FRAGTXT=[
 ['A shard of dream, caught in the thorns','A child\'s voice, from very far down: <i>"Sleep, little lake..."</i> The thorns were planted to keep this one in. Someone did not want it found.'],
 ['A shard of dream, on the Huntsman\'s isle','<i>"...you were Anath, before you were Oruun..."</i> So his name is not his name. The huntsman guarded this the way you guard a grave.'],
 ['A shard of dream, on the Stormcrow\'s ledge','<i>"...and the valley was yours to keep..."</i> From up here you can see how the whole valley curls around the lake like something asleep on its side.'],
 ['A shard of dream, among the coffins','<i>"...so we rang the bell and you lay down..."</i> The saint was ringing to keep him asleep. Not for the dead. For him.'],
 ['A shard of dream, in the glass','<i>"...and we gave you a smaller name, to fit a smaller sleep."</i> Oruun is a lullaby name. A name for a sleeper. Anath is the name of something awake.'],
 ['A shard of dream, where the echoes start','<i>"...sleep, Anath. Sleep while we keep you."</i> If you said that name to him, he would have to hear it. He would have to be what it names, even for a moment.']
];
const LOOT=[
 {text:'Under the reeds at the marsh\'s edge: a whetstone shard, still wet. +2 attack.',run(){S.atk+=2;}},
 {text:'A smuggler\'s box in the barley stubble. 40 gold.',run(){S.gold+=40;}},
 {text:'In a hollow log in the pinewood: a woodsman\'s flask, still corked, and his day\'s pay in a twist of cloth. +1 potion, 20 gold.',run(){S.potions++;S.gold+=20;}}, // v0.29 (review cleanup 6): no second pair of plain +1 move boots
 {text:'Wedged in a fallen hedge: a heartstone, warm as a hand. +10 max health.',run(){S.maxHp+=10;S.hp+=10;}},
 {text:'Behind the chapel, half buried: two potions, corked and cool.',run(){S.potions+=2;}},
 {text:'Under Mother Silk\'s dripping roof: a vest woven from her old thread.',run(){return gainItem('silkvest');}},
 {text:'A pilgrim\'s purse, long abandoned. 60 gold, and a glass bead with a pupil in it that follows you.',run(){S.gold+=60;return gainItem('wakeeye',false);}},
 {text:'Among the roots: a sliver of root-iron that takes an edge. +2 attack.',run(){S.atk+=2;}}
];
const QUESTS={
 moths:{name:'Moths at the mill',giver:'The miller',text:'"They come at dusk, straight for the flour, a few at a time. Be near Emberfall when it gets dark and stop three before they reach the mill. Every sack you save, I pay for."',mob:'raid',icon:'mothling',need:3,protect:1,pay:'up to 25 gold and flour for Emberfall',line:q=>q.st===1?'At dusk (18:00) stop 3 moths before they reach Emberfall: '+(q.n||0)+' stopped, '+(3-(q.lost||0))+' of 3 sacks left':'Protect the mill from the moths at dusk'}, // v0.75 (review 4 plan item 6): no longer "kill three": a protect (people.js millTurn)
 // v0.30 (review 2, plan item 3): no longer "kill three". Find: three glints in the reeds by the marsh road; search them, and the ring is in the second.
 bog:{name:'The washerwoman\'s ring',giver:'Greta the washerwoman',text:'"Something spat on my sheets on the marsh road and they blew into the reeds. My mother\'s ring was pinned in the corner of one. I cannot go in there, # . You can."',
  find:{spots:[[4,12],[7,17],[3,20]],where:'in the reeds of the marsh, a long walk north of Emberfall',step:'Search the reeds where her sheets blew'},need:2,pay:'2 potions and 15 gold',reward(){S.potions+=2;S.gold+=15;}},
 // v0.29 (review 2, plan item 3; review cleanup 6): no longer "kill three". Bring someone home: find Tam in the Thornwood and walk him back to Emberfall.
 // The old boots (+1 move) are now one of three things the woodcutter offers, and you choose. If you fall on the way, Tam runs back to his hiding place.
 thorn:{name:'The woodcutter\'s boy',giver:'The woodcutter',text:'"My boy Tam took the handcart into the Thornwood for kindling the night the hedge-things woke. He is alive: he shouts at them. He will not come out for me. He might for you."',
  home:{at:[30,18],who:'Tam',where:'deep in the Thornwood, far to the north-east',steps:['Find Tam in the Thornwood','Walk him home to Emberfall']},need:1,pay:'your choice: his old boots, the kindling, or his purse'},
 ghoul:{name:'The crypt will not stay shut',giver:'The sexton\'s widow',text:'"Something in the crypt under the chapel keeps knocking. Put three of them back down."',mob:'ghoul',need:3,choice:'widow',pay:'her husband\'s ring, or something else',line:q=>q.st===2?'The third one is waiting for your answer':'Put 3 Crypt ghouls back down'+(q.st===1?': '+q.n+' of 3':'')}, // v0.75 (review 4 plan item 6): the third one asks you to choose (people.js EVENTS.widow)
 silk:{name:'Webs in the wells',giver:'The innkeeper',text:'"Our well comes up full of thread. Something under it is breeding. Three, and I\'ll pay well."',mob:'silkling',need:3,pay:'45 gold',reward(){S.gold+=45;}},
 champ:{name:'The crowned ones',giver:'Old Teodor the trapper',text:'"Every brood has a crowned one: older, bigger, meaner. They hold the far corners and they never come back once they fall. Put down three and I\'ll give you my best."',mob:'champ',need:3,pay:'60 gold and 2 potions',reward(){S.gold+=60;S.potions+=2;}},
 // v0.14: one quest per class, taken from the start. Each tells a little of who you were before the dream came.
 bram:{cls:'warrior',name:'Thirty winters',giver:'Old Bram, who taught you the axe',text:'"The hedge-things walked out of the Thornwood and took my felling axe with them. I am too old to go after it. Put down three of them, north-east of here, and the axe is yours. It always liked you better."',mob:'thornling',need:3,pay:"Bram's felling axe (+2 melee)",
  reward(){return gainWeapon('felling','Old Bram ties a red rag round the haft. "Bring it back sharp."');}},
 hild:{cls:'ranger',name:'Aske\'s bow',giver:'Hild, the huntsman\'s widow',text:'"Aske went out after the moths that eat the lamplight and the moths came back without him. Three of them, for him. Then take his bow; it should not hang on a nail."',mob:'mothling',need:3,pay:"Aske's recurve (+2 ranged)",
  reward(){return gainWeapon('recurve','Hild does not watch you string it. "He would have liked you. He liked anyone who walked quietly."');}},
 orrin:{cls:'mage',name:'The cold kiln',giver:'Master Orrin at the kiln',text:'"Marsh water came up the drain the night the dream started and put my kiln out. Thirty years it never went out. Something in the reeds east of here is pushing the water. Kill three and I will fire you a proper rod."',mob:'bogspawn',need:3,pay:'the Kiln-heart rod (+2 magic)',
  reward(){return gainWeapon('kilnrod','The kiln breathes again. Orrin hands you the rod with tongs. "Do not hold it by that end."');}},
 // v0.18: Ysolde and the Emberlights. Everyone has it from the start; every Emberlight you light counts
 lamp:{all:true,name:'The last lamplighter',giver:'Ysolde, the last of the lamplighters',text:'"Forty years I lit those braziers, every dusk, lake shore to quarry. We were the Moth-Mother\'s once, before she turned: she gave us the coals. The night the god lay down they all went cold at once, and the guild went with them. I am too old for the hills. Light them again. Bring the first one back and you carry my lantern. Three, and its old flame is yours as well. It knows the way."',mob:'light',need:3,pay:"Ysolde's lantern, then the flame in it",
  mid:{at:1,run(){return gainItem('lantern',true)+' Ysolde\'s lantern comes with a boy from Emberfall at a run: "She says you\'re one of them now. Mind the wick."';}},
  reward(){return 'Ysolde breathes on the wick of your lantern, once, and it changes colour. "There. That is the old flame. It does not like the things out there any more than I do." <span class="gold">While you wear her lantern, your first blow in every fight sets the foe on fire.</span>'+(worn('lantern')?'':' Put it on in your Kit.');}},
 quarry:{name:'The quarrymen stopped coming home',giver:'A quarryman\'s daughter',text:'"Six of them went up to the old quarry. We hear them some nights, all saying the same thing a moment apart."',road:true,need:4,mob:'stonekin',
  steps:['Hear of it','Thin its brood: break 4 Stone-kin on the quarry terraces','Open its lair: take the chisel to the sealed slab at the top of the quarry','Face what is in the quarry']}
};
const EVENTS={
 walkers:{title:'Sleepwalkers in the orchard',text:'A dozen villagers shuffle between the apple trees, eyes shut, all walking toward the lake. Whatever Oruun is dreaming, they are in it.',
  opts:[
   {label:'Turn them around and walk them home',sub:'The Stir falls by 8. You lose 6 health.',cls:'w',run(){addStir(-8);S.hp=Math.max(1,S.hp-6);gainXp(6);return 'It takes half the night. The last of them wakes at her own door and asks why you look so tired.';}},
   {label:'Follow them and see what they are after',sub:'Find 25 gold. The Stir rises by 8.',cls:'k',run(){addStir(8);S.gold+=25;gainXp(6);return 'They stop at a dry well and start digging. There are old offerings down there. You take them before the dream notices.';}}]},
 whisper:{title:'The pilgrim on the stair',text:'A man kneels on the stair below the Gate, whispering one word over and over at the lake. Each time he says it, the water shivers.',
  opts:[
   {label:'Put a hand over his mouth',sub:'The Stir falls by 6.',cls:'w',run(){addStir(-6);gainXp(6);return 'He stops. He does not seem to know how long he has been there. The lake goes flat again. "There are twelve locks on that gate," he says. "One for each of his children."';}},
   {label:'Kneel beside him and learn the word',sub:'+2 attack for good. The Stir rises by 12.',cls:'k',run(){addStir(12);S.atk+=2;gainXp(6);return 'It is a short word. Saying it makes your teeth hum and your arm feel twice as strong. Something under the lake turns over.';}}]},
 spring:{title:'The dream spring',text:'Water runs uphill here, out of the stream and into a stone basin. It glows faintly. This is the god leaking.',
  opts:[
   {label:'Drink from the basin',sub:'Full heal and +5 max health. The Stir rises by 10.',cls:'k',run(){addStir(10);S.maxHp+=5;S.hp=S.maxHp;gainXp(6);return 'It tastes like a memory that belongs to someone much larger than you. Every ache is gone.';}},
   {label:'Pile stones over the spring',sub:'The Stir falls by 10.',cls:'w',run(){addStir(-10);gainXp(10);return 'The glow dims under the cairn. The water finds its way back down to the lake, where it belongs.';}}]}
};

let S={screen:'title'};
function fresh(){
  const s={screen:'map',hp:40,maxHp:40,atk:6,def:1,lvl:1,xp:0,gold:0,potions:2,stir:STIRR.start,prov:10,salv:0,bld:{wall:0,tower:0,granary:0,hall:0,forge:0},posts:[],guards:[],wmark:{},amark:'',homes:0,relics:{},marks:{},woke:false,move:5,turn:1,
  cls:null,diff:'standard',name:'',look:{sex:'f',skin:1,hair:1},aret:null,tal:[],tp:0,powers:[],equip:[],items:[],mats:{},brews:{},gear:{armour:null,talisman:null,back:null,ring1:null,ring2:null},weapons:['axe','bow','wand'],wield:{melee:'axe',ranged:'bow',magic:'wand'},style:'melee',
  loot:{},frags:{},flags:{nw:2},quests:{},kills:0,seen:{s:'0'.repeat(W*HH),d:'0'.repeat(W*HH)},
  mobs:SPAWN.map(([k,L,c,r],i)=>({k,L,c,r,hc:c,hr:r,alive:true,dead:0,once:!!EN[k].champ,born:1,tr:EN[k].champ?'':i===0?'':i===1?'swift':i===2?'hulking':['','shelled','frenzied','ember','','swift','hulking',''][(i*5+3)%8]})),
  L:'s',px:START[0],pz:START[1],prev:START.slice(),cleared:{0:true},lit:{},folk:{},dream:initDream(),c:null,notice:null,ev:null,scene:null,back:'map',end:null,wins:0,msg:''};
  Object.keys(QUESTS).forEach(k=>s.quests[k]={st:QUESTS[k].all?1:0,n:0});
  return s;
}
/* v0.67: a save from before the big map holds 33 x 33 tiles of what you have seen. Lay them into the middle of the new map; everything else keeps its numbers. */
function growSeen(d){if(!d||!d.seen)return;for(const L in d.seen){const a=d.seen[L];if(typeof a!=='string'||a.length===W*HH)continue;
  if(isArenaL(L)){d.seen[L]='1'.repeat(W*HH);continue;}const b=new Array(W*HH).fill('0');if(a.length===CORE*CORE)for(let k=0;k<a.length;k++)if(a[k]==='1')b[kAt(k%CORE,(k/CORE)|0)]='1';d.seen[L]=b.join('');}
  if(d.dream&&d.dream.length!==W*HH)d.dream='0'.repeat(W*HH); // refreshDream draws it again
  if(!d.c&&d.L==='s'&&SOLID.includes(tileAt('s',d.px,d.pz))){d.px=START[0];d.pz=START[1];d.prev=START.slice();}}
/* v0.81: a save from before the new world. What you did stays; you wake at the inn, monsters left standing in a wall or a lake are gone, and the new lands get theirs. */
function moveSave(d){if(!d||d.hp===undefined||!d.flags||d.flags.nw>=2)return;const was=d.flags.nw;d.flags.nw=2;if(d.mobs)SPAWN.forEach(([k,L,c,r])=>{if(isLand(L)&&!d.mobs.some(m=>m.L===L&&m.hc===c&&m.hr===r))d.mobs.push({k,L,c,r,hc:c,hr:r,alive:true,dead:0,once:false,born:1,tr:''});});if(was)return;if(!d.c){d.L='s';d.px=START[0];d.pz=START[1];d.prev=START.slice();d.aret=null;}
  if(d.guards)d.guards.forEach(g=>{g.c=VILLAGE[0];g.r=VILLAGE[1];});
  if(d.mobs){d.mobs=d.mobs.filter(m=>m.L!=='s'||!SOLID.includes(tileAt('s',m.c,m.r))&&siteAt('s',m.c,m.r)===undefined);SPAWN.forEach(([k,L,c,r])=>{if(L==='s'&&!inCore(c,r)&&!d.mobs.some(m=>m.L===L&&m.hc===c&&m.hr===r))d.mobs.push({k,L,c,r,hc:c,hr:r,alive:true,dead:0,once:false,born:1,tr:''});});}}
function fixSave(d){growSeen(d);moveSave(d);if(d&&d.hp!==undefined){if(!d.cls){d.cls='warrior';d.tal=['m1'];d.tp=Math.max(0,(d.lvl||1)-1);}if(!d.items)d.items=[];if(!d.gear)d.gear={armour:null,talisman:null,back:null,ring1:null,ring2:null};if(!d.mats)d.mats={};if(!d.brews)d.brews={};if(!d.diff)d.diff='standard';if(d.quests)Object.keys(QUESTS).forEach(k=>{if(!d.quests[k])d.quests[k]={st:QUESTS[k].all||QUESTS[k].cls&&QUESTS[k].cls===d.cls?1:0,n:QUESTS[k].all?Math.min(QUESTS[k].need-1,Object.keys(d.lit||{}).length):0};});if(d.quests&&d.quests.lamp&&d.quests.lamp.n>=1&&!d.items.includes('lantern'))d.items.push('lantern');(d.mobs||[]).forEach(m=>{if(m.tr===undefined){m.tr='';m.born=d.turn||1;}});
  if(d.ward!==undefined||d.tideAcc!==undefined){ // v0.20: the dream tide and the ward merge into the one Stir. Old seals now count against it, a worn ward adds to it
    const sl=SEALS.filter(i=>d.cleared&&d.cleared[i]).length;d.stir=Math.max(5,Math.min(90,Math.round(STIRR.start+sl*STIRR.seal+Math.max(0,100-(d.ward??100))*.5+Math.max(0,(d.stir||20)-20)*.3)));
    delete d.ward;delete d.tideAcc;if(d.prov===undefined){d.prov=10+sl*20;d.salv=sl*40;}if(d.woke)d.woke=false;}
  if(d.prov===undefined){d.prov=10;d.salv=0;}
  if(!d.bld)d.bld={wall:0,tower:0,granary:0}; // v0.21: Emberfall's buildings
  if(d.bld.hall===undefined)d.bld.hall=0;
  if(d.bld.forge===undefined){ // v0.26 (review cleanup 6): the plain whetstone, coat and boots are gone. Take their effect back off, hand the gold back, and leave the forge to be built
    d.bld.forge=0;const paidW=[0,30,80,160][d.wpn||0]||0,paidA=[0,25,70,140][d.arm||0]||0,paidB=(d.flags&&d.flags.boots)?60:0;
    d.atk-=2*(d.wpn||0);d.def-=(d.arm||0);if(d.flags&&d.flags.boots){d.move--;delete d.flags.boots;}
    d.gold=(d.gold||0)+paidW+paidA+paidB;delete d.wpn;delete d.arm;
    d.atk=Math.max(1,d.atk);d.def=Math.max(0,d.def);d.move=Math.max(3,d.move);}
  if(!d.wmark)d.wmark={};if(d.amark===undefined)d.amark='';if(!d.posts)d.posts=[];if(d.flags&&!d.flags.everlit){d.flags.everlit={};for(const k in d.lit||{})d.flags.everlit[k]=1;} // v0.25: the Lamp hall, lamplighters, lights lit once
  if(!d.folk)d.folk={}; // v0.27: the people on the map
  if(d.homes===undefined)d.homes=0; // v0.23: families come home
  if(!d.relics){d.relics={};SEALS.forEach(i=>{if(d.cleared&&d.cleared[i])d.relics[NODES[i].enemy]=true;});}if(!d.marks)d.marks={}; // v0.24: demigods already beaten leave their relics
  if(!d.guards){d.guards=[];for(let i=0;i<((d.bld&&d.bld.tower)||0);i++)d.guards.push({nm:GUARDN[i],c:VILLAGE[0],r:VILLAGE[1],up:true,w:0,kills:0});} // v0.22: the watch walks
  d.guards.forEach(g=>{if(!g.up){g.up=true;g.w=1;}else g.w=Math.min(g.w||0,1);}); // v0.31: a guard carried home in an older save is back on the watch with one wound
  if(d.brews&&d.brews.tonic){d.potions=(d.potions||0)+d.brews.tonic;delete d.brews.tonic;} // v0.21: tonics are potions now
  if(d.items&&d.items.includes('lampcoat')){ // v0.89 (answer 131): the Lamplighter's coat is gone: its effect comes off, 40 gold for it
    if(d.gear)for(const s in d.gear)if(d.gear[s]==='lampcoat'){d.gear[s]=null;d.def-=1;d.maxHp-=6;d.hp=Math.max(1,Math.min(d.hp,d.maxHp));}
    d.items=d.items.filter(k=>k!=='lampcoat');d.gold=(d.gold||0)+40;}
  if(d.flags){delete d.flags.wk;delete d.flags.worn;} // v0.89: lent weapons no longer wear in; a mark already won stays
  treeSave(d); // the great tree: old talents come off, every point comes back
  {const o=S;S=d;try{refreshDream();}catch(e){}S=o;}
  if(!d.look)d.look={sex:'m',skin:1,hair:1};if(d.name===undefined)d.name=''; // v0.19: heroes from older saves get a default look
  if(d.flags)delete d.flags.scar; // v0.19: bosses always start fresh
  if(!d.c&&(d.aret||isArenaL(d.L))){const a=d.aret||{L:'s',px:NODES[0].c,pz:NODES[0].r};if(d.seen)for(const k in d.seen)if(isArenaL(k))delete d.seen[k];d.L=a.L;d.px=a.px;d.pz=a.pz;d.prev=[a.px,a.pz];d.aret=null;}}return d;}
/* ---------- v0.20 (the director, 28 Nov, answer 40): ONE clock, the Stir. How far the Nightmare has come, how close Oruun is to waking.
   0 to 100 in five named steps. Broken seals, every night, Nightmares at Emberfall's fences and unlit Emberlights raise it; Emberfall's
   Hearth pushes it back every dawn. At 100 Emberfall falls asleep. The old dream tide and the ward are gone: the dream on the map is
   simply where the Stir has reached (dreamReach), and every other effect hangs off the steps (STEPS). Design: emberfall-hearth.md. */
const STIRR={snuff:2,start:10,seal:6,night:5,nightUnlit:3,nightStep:2,fence:1,hearth:1,perLight:.25,wardstone:2,firstNm:20,every:[16,12,9,7,5],cap:[1,2,3,4,5]};
const STEPS=[{name:'Quiet',col:'#7fc8d8',say:'Oruun sleeps deep. The Nightmares are few.'},{name:'Restless',col:'#b8a0e0',say:'He turns in his sleep. More Nightmares climb out of the dream.'},
 {name:'Waking',col:'#dc84e6',say:'His children grow bolder: tougher broods, Nightmares more often.'},{name:'Rising',col:'#f06ab0',say:'The dream runs fast. Broods and demigods hit hard; Nightmares come every few hours.'},
 {name:'Oruun stirs',col:'#ff5a6a',say:'He is nearly awake. At 100 Emberfall falls asleep for good.'}];
const stepOf=v=>Math.max(0,Math.min(4,Math.floor((v===undefined?S.stir:v)/20)));
const band=()=>[0,0,1,1,2][stepOf()]; // what his children gain: nothing while Quiet or Restless, more from Waking and Rising on
function initDream(){const a=new Array(W*HH).fill('0');for(let r=-14;r<=-4;r++)for(let c=33;c<=47;c++){const t=mapAt('s',c,r);if(t!=='#'&&t!=='~')a[kAt(c,r)]='1';}return a.join('');}
const dreamAt=(c,r)=>!!S.dream&&S.dream[kAt(c,r)]==='1';
const dreamCount=()=>S.dream?S.dream.split('1').length-1:0;
const stepCost=(L,c,r)=>L==='s'&&dreamAt(c,r)&&!worn('emberheart')?2:1;
function safeTile(c,r){
  if((c-VILLAGE[0])**2+(r-VILLAGE[1])**2<=VILLAGE_SAFE*VILLAGE_SAFE+1)return true;
  return BEACONS.some(([bc,br],i)=>S.lit[i]&&(c-bc)**2+(r-br)**2<=beaconR(i)*beaconR(i)+1); // v0.25: a lamplighter's light reaches 1 tile further
}
const dreamable=(c,r)=>{const t=mapAt('s',c,r);return inMap(c,r)&&!!t&&t!=='#'&&t!=='~'&&t!=='F'&&!safeTile(c,r);};
let DD=null; // steps from the lake to every surface tile, walking over open ground (the dream's road toward Emberfall)
function dreamDist(){if(DD)return DD;DD=new Int16Array(W*HH).fill(999);const a=initDream(),q=[];
  for(let k=0;k<W*HH;k++)if(a[k]==='1'){DD[k]=0;q.push(k);}
  while(q.length){const k=q.shift(),c=kC(k),r=kR(k);for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){const cc=c+x,rr=r+y,n=kAt(cc,rr);if(!inMap(cc,rr)||DD[n]<999)continue;const t=mapAt('s',cc,rr);if(t==='#'||t==='~'||t==='F')continue;DD[n]=DD[k]+1;q.push(n);}}
  return DD;}
const dreamReach=()=>Math.round(Math.min(100,S.stir)/100*(dreamDist()[kAt(VILLAGE[0],VILLAGE[1])]-VILLAGE_SAFE)); // at 100 the dream is at the fences
function refreshDream(){if(!S||!S.lit)return;const D=dreamDist(),R=dreamReach(),a=initDream().split('');
  for(let k=0;k<W*HH;k++){if(a[k]==='1')continue;const c=kC(k),r=kR(k);if(D[k]<=R&&dreamable(c,r))a[k]='1';}S.dream=a.join('');}
const villageThreat=()=>{const n=S.mobs.filter(m=>m.alive&&m.k==='nightmare'&&m.L==='s'&&Math.abs(m.c-VILLAGE[0])+Math.abs(m.r-VILLAGE[1])<=3).length;return {d:0,n};};
const unlit=()=>BEACONS.length-Object.keys(S.lit||{}).length;
// Emberfall's Hearth: how much Stir the village pushes back every dawn (a strength, not a second clock). Buildings add to it from the next step
const hearthParts=()=>{const p=[['Emberfall',STIRR.hearth]],l=Object.keys(S.lit||{}).length;for(const k in BUILD){const b=bld(k);if(b&&(k!=='tower'||manned()))p.push([k==='tower'?'The watch':BUILD[k].names[b-1],(k==='tower'?onWatch().length:b)*BUILD[k].hearth]);} /* v0.22: each guard on the watch adds 1 */if(l)p.push(['Lit Emberlights',Math.floor(l*STIRR.perLight)]);if(homes()>=4)p.push([homesLit()?'Lit homes':'Dark homes',homes()>>2]); /* v0.29 (answer 56): from Rising the windows go dark, but the homes still hold the Stir back */if(marksUp()>=MARKHEARTH)p.push(['Landmarks',Math.floor(marksUp()/MARKHEARTH)]);if(hasMark('cinder'))p.push(["Maudie's hearthstone",1]); /* v0.31 */if(worn('wardstone'))p.push(['Hearth wardstone',STIRR.wardstone]);return p.filter(x=>x[1]>0);}; // v0.24: each landmark adds 1
const hearth=()=>hearthParts().reduce((n,p)=>n+p[1],0);
const nightRise=()=>Math.max(1,Math.round(dif().tide*(STIRR.night+Math.floor(unlit()/STIRR.nightUnlit)+Math.floor(stepOf()/STIRR.nightStep)))-(worn('lullaby')?1:0)-(hasMark('skarn')?1:0)); // v0.31: the Stormcrow vane
const STIRLOG={};
function addStir(n,out,why){if(!n||S.end)return;const was=S.stir;if(window.NOFX)STIRLOG[why||'other']=(STIRLOG[why||'other']||0)+n;const ws=stepOf();S.stir=Math.max(0,Math.min(100,S.stir+n));refreshDream();const ns=stepOf();
  if(ns!==ws&&out){out.push('<b style="color:'+STEPS[ns].col+'">The Stir is '+STEPS[ns].name+'.</b> '+STEPS[ns].say);sfx(ns>ws?'stepup':'stepdown');S.flags&&(S.flags.stepAt=S.turn);}
  else if(ns!==ws)sfx(ns>ws?'stepup':'stepdown');
  if(S.stir>=100&&!S.end)S.end='fallen';}
function stirTurn(out){ // one hour of the Nightmare pressing on the valley
  const st=stepOf(),live=S.mobs.filter(m=>m.alive&&m.k==='nightmare').length;
  if(S.turn>=STIRR.firstNm&&S.turn%STIRR.every[st]===0&&live<STIRR.cap[st]){ // Nightmares climb out of the edge of the dream: more, more often, with every step
    const edge=[];for(let k=0;k<W*HH;k++){if(S.dream[k]!=='1')continue;const c=kC(k),r=kR(k);if(c>=32&&r<=-3||!passable('s',c,r)||mobAt('s',c,r)>=0||siteAt('s',c,r)!==undefined)continue;if(S.L==='s'&&Math.abs(c-S.px)+Math.abs(r-S.pz)<5)continue;
      if(!dreamAt(c-1,r)||!dreamAt(c+1,r)||!dreamAt(c,r-1)||!dreamAt(c,r+1))edge.push([c,r]);}
    if(edge.length){const [c,r]=edge[Math.floor(Math.random()*edge.length)];const tg=stepOf()>=2&&Math.random()<LIGHTSHARE?lightTarget(c,r):-1; /* v0.37 (answer 74): most march on Emberfall itself */S.mobs.push({k:'nightmare',L:'s',c,r,hc:c,hr:r,alive:true,dead:0,once:true,tgt:tg});out.push(tg>=0?'A Nightmare climbs out of the dream and turns toward the Emberlight at '+lightName(tg)+'.':'A Nightmare climbs out of the dream and turns toward Emberfall.');}
  }
  guardTurn(out); // v0.22: the watch walks the fields and fights
  hedgeTurn(out); // v0.24
  snuffTurn(out); // v0.25
  const th=villageThreat();
  if(th.n){const raw=Math.max(1,Math.round(th.n*STIRR.fence*dif().tide)),n=Math.max(0,raw-bld('wall')-(hasMark('gorm')?1:0));if(!n)out.push('A Nightmare claws at the '+(bld('wall')?BUILD.wall.names[bld('wall')-1].toLowerCase():'fences')+'. '+(hasMark('gorm')?'The roots hold.':'It holds.')); /* v0.31: the Root throne */else{addStir(n,out,'fence');out.push('<b>'+(th.n>1?th.n+' Nightmares are':'A Nightmare is')+' at Emberfall\'s fences: the Stir rises '+n+'.</b>');}}
  const h=hour();
  if(h===21){const n=nightRise();addStir(n,out,'night');out.push('<span class="stir">Night falls: the Stir rises '+n+'.</span>'+(hasMark('skarn')?' <span class="dim">The vane turned first (−1).</span>':''));sfx('night');}
  if(h===7){const l=Object.keys(S.lit||{}).length,gr=2*bld('granary')+(hasMark('hob')?3:0);if(l||gr)S.prov=(S.prov||0)+2*l+gr; /* v0.24: the Drowned well */
    guardDawn(out);postDawn(out);homeDawn(out); /* v0.25: the lamplighters eat */ // v0.23: then a family may come home. v0.22: the fields send food, the hurt are patched up, the watch eats, then the Hearth (with every guard back on the watch) pushes
    const fl=stirHeld(),hh=hearth(),n=Math.max(0,Math.min(hh,S.stir-fl));addStir(-n,out,'dawn');
    out.push('<span class="calm">Dawn: Emberfall holds back '+n+' Stir.</span>'+(n<hh?' <span class="stir">The broken seals hold it at '+fl+'.</span>':'')+(l||gr?' <span class="gold">'+(l?'The fields by your '+l+' Emberlight'+(l>1?'s':'')+' send':'Emberfall\'s stores take in')+' +'+(2*l+gr)+' Provisions.</span>':''));sfx(n<hh?'held':'dawn');}
}
function lightBeacon(i){
  if(S.lit[i])return false;const again=!!(S.flags.everlit||{})[i];(S.flags.everlit=S.flags.everlit||{})[i]=1;S.lit[i]=true;refreshDream();const [c,r]=BEACONS[i];deed('light',regionName('s',c,r));
  const healed=S.maxHp-S.hp;S.hp=S.maxHp;sfx('chest');
  const ql=[];if(!again)questKill('light',ql); // v0.25: a snuffed light lit again does not count twice
  notice(again?'The Emberlight again':'An Emberlight',(again?'The Nightmare left the brazier cold, but a spark still lives under the ash. You blow on it and it takes.':'You find the old brazier cold, and the coal at its heart still warm. It takes at the first breath.')+' The dream pulls back from the light like a hand from a stove, and it will not come within '+BEACON_SAFE+' tiles of it again.'+(healed?' The warmth mends you: full health.':'')+' Nightmares keep out of its light; the ones marching on Emberfall only skirt its edge.<br><br><span class="gold">Emberlights lit: '+Object.keys(S.lit).length+' of '+BEACONS.length+'.</span> <span class="calm">Emberfall now holds back '+hearth()+' Stir each dawn, and the fields here can be farmed again: +2 Provisions every dawn.</span>'+(ql.length?'<br><br>'+ql.join('<br>'):''),'map');
  return true;
}
const beaconAt=(L,c,r)=>L==='s'?BEACONS.findIndex(b=>b[0]===c&&b[1]===r):-1;
// v0.20: the village's two stores (emberfall-hearth.md). Beating things pays Emberfall in Provisions (food) and Salvage (timber, iron and stone)
function haul(p,s,chips){if(!p&&!s)return;S.prov=(S.prov||0)+p;S.salv=(S.salv||0)+s;if(chips){if(s)chips.push(['i_salv','+'+s+' Salvage',S.salv+' in Emberfall','v']);if(p)chips.push(['i_prov','+'+p+' Provisions',S.prov+' in Emberfall','v']);}}
/* v0.21 (emberfall-hearth.md step 2): Emberfall's buildings. Salvage and Provisions raise them in the Hearth panel; each level adds
   to the Hearth (the Stir pushed back every dawn) and does one job you can see on the map. Palisade: a Nightmare at the fences raises
   the Stir 1 less an hour per level. Watchtower: the watch shoots Nightmares that come within 4 tiles (3 hits per level an hour
   brings one down) and eats 1 Provision per level each dawn (unfed, it stands empty). Granary: +2 Provisions each dawn per level. */
const BUILD={
 wall:{names:['Palisade','Stone wall'],icon:'i_wall',hearth:1,cost:[[30,0],[70,10]],desc:['Stakes round the fields. A Nightmare at the fences raises the Stir 1 less each hour.','Quarry stone over the stakes. Nightmares at the fences raise the Stir 2 less each hour.']},
 tower:{names:['Watchtower','Watchtower II','Watchtower III'],icon:'i_tower',hearth:1,cost:[[35,5],[55,10],[85,15]],desc:['One guard walks the fields with a spear and a lantern, and goes for Nightmares near Emberfall. Militia: 2 wounds and they fall. Eats 1 Provision a dawn.','A second guard, and the watch train as Spearmen: 3 wounds each. Two eat 2 Provisions a dawn.','A third guard, and the watch are Wardens: 4 wounds each. Three eat 3 Provisions a dawn.']},
 granary:{names:['Granary','Great granary'],icon:'i_granary',hearth:1,cost:[[20,10],[50,20]],desc:['People come back to the fields: +2 Provisions every dawn.','The barns are full again: +4 Provisions every dawn.']},
 // v0.25 (emberfall-hearth.md step 6): Ysolde's guild comes back. Post a lamplighter at a lit Emberlight: Nightmares cannot snuff it, and its light reaches a tile further
 hall:{names:['Lamp hall','Great lamp hall'],icon:'i_hall',hearth:1,cost:[[40,15],[70,25]],desc:['Ysolde\'s guild comes back. Post lamplighters at 2 lit Emberlights: Nightmares cannot snuff them, and their light reaches 1 tile further. Each eats 1 Provision a dawn.','Four lamplighters out at the Emberlights.']},
 // v0.26 (emberfall-hearth.md step 7, review cleanup 6): the forge. It takes over from the old flat whetstone, coat and boots: Benna works marks you choose (paid in gold since v0.29), and her stock grows with it
 forge:{names:['Forge','Great forge','Master forge'],icon:'i_forge',hearth:1,cost:[[25,5],[70,20],[115,30]],desc:['Benna gets her own fire back. She will work a mark into any weapon you carry and one into your armour: your choice of three each, for Salvage, changed whenever you like.','Her rare shelf opens: the bridge-class gear at two thirds the gold.','Benna\'s best: two Epic pieces on the shelf, and every mark costs half the gold.']}
};
const BLDAT={"tower": [[3, 33]], "granary": [[-8, 40]], "wall": [[-1, 35], [13, 43], [-7, 47], [9, 47]], "hall": [[-7, 39]], "forge": [[9, 39]]}; // where each building stands on the map (solid once built)
const bld=k=>(S.bld&&S.bld[k])||0;
/* v0.23 (emberfall-hearth.md step 4): the village you can see. Families come home. At dawn, if Emberfall is safe enough for one more
   household (1, +2 per granary level, +1 per wall and tower level, at most 8) and the stores hold 12 Provisions, a family comes back:
   a house goes up round the fields, its windows lit at night. Every four lit homes add 1 to the Hearth. When the Stir is Rising or worse
   the windows go dark: dark homes add nothing, and the square empties. Villagers walk the square by day; a cart stands by the gate for a
   day after each seal breaks. S.homes is how many families are back. */
const HOMEAT=[[5, 36], [10, 36], [12, 40], [-3, 46], [1, 47], [-7, 37], [-1, 33], [11, 44]]; // checked: no house ever cuts a path
const FAMILY=[['The Ferrows','by the west fence'],['Old Mother Quill','by the granary'],['The Ashbys','under the mill road'],['The Tamms','by the east stakes'],['The Lantry twins','at the top of the lane'],['Pell\'s cousins','by the old stair'],['The Brewers','at the barley edge'],['The Hollins','at the far corner']];
const HOMECOST=12;
const homes=()=>S.homes||0;
const homeCap=()=>Math.min(HOMEAT.length,1+2*bld('granary')+bld('wall')+bld('tower'));
const homesLit=()=>stepOf()<3;
const homeBlock=(c,r)=>{for(let i=0;i<homes();i++)if(HOMEAT[i][0]===c&&HOMEAT[i][1]===r)return true;return false;};
function homeDawn(out){if(homes()>=homeCap()||(S.prov||0)<HOMECOST||!homesLit())return;
  const i=homes(),[c,r]=HOMEAT[i];if(S.L==='s'&&S.px===c&&S.pz===r)return;if(S.mobs.some(m=>m.alive&&m.L==='s'&&m.c===c&&m.r===r))return;
  S.prov-=HOMECOST;S.homes=i+1;deed('home',FAMILY[i][0]);sfx('build');
  out.push('<span class="gold">'+FAMILY[i][0]+(/^(The|Pell)/.test(FAMILY[i][0])?' come':' comes')+' home to a house '+FAMILY[i][1]+' (−'+HOMECOST+' Provisions).</span>');}
/* v0.26 (emberfall-hearth.md step 7, review cleanup 6): FORGE MARKS. The plain +1 whetstone, coat and boots are gone. In their place
   Benna works a mark into a weapon (one each, your choice of three) and one into your armour, paid in gold (v0.29), changeable whenever you
   like. Each mark is a real choice, not a step on a ladder: Keen is the biggest number, Weighted and Banked trade a point of attack for
   a rule you can play around. S.wmark {weaponKey:markKey}; S.amark the one armour mark. Every mark shows a tag in the fight and a sound. */
const WMARK={
 keen:{name:'Keen',icon:'i_mkeen',atk:4,desc:'+4 attack with this weapon.',say:'A long edge, taken back three times.'},
 weighted:{name:'Weighted',icon:'i_mweight',atk:2,desc:'+2 attack, and every hit staggers: the foe moves 1 tile less on its next turn.',say:'Lead run into the head. It lands like a dropped anvil.'},
 banked:{name:'Banked',icon:'i_mbank',atk:2,desc:'+2 attack, and your first blow in every fight is an Opening (+50%).',say:'A coal of her forge sits in the haft, and wakes once a fight.'}
};
const AMARK={
 riveted:{name:'Riveted',icon:'i_mriv',def:3,desc:'+3 defense.',say:'Plates over the weak places, hammered cold.'},
 quilted:{name:'Quilted',icon:'i_mquilt',hp:15,desc:'+15 max health.',say:'Wool and horsehair, quilted in. You can take one more.'},
 light:{name:'Light',icon:'i_mlight',def:1,move:1,desc:'+1 defense, and you walk 1 tile further every turn.',say:'Everything heavy cut away. You move like a courier again.'}
};
const MARKGOLD=()=>bld('forge')>=3?15:30; // v0.29 (answer 54): forge marks are paid in GOLD; Salvage is for the village only. The Master forge halves the price
const marksOn=()=>Object.keys(S.wmark||{}).filter(k=>S.weapons.includes(k)&&WMARK[(S.wmark||{})[k]]).length+(AMARK[S.amark]?1:0);
const wmarkOf=k=>(S.wmark||{})[k]||'';
const wmAtk=w=>{const m=WMARK[wmarkOf(keyOfWpn(w))];return m?m.atk:0;};
const keyOfWpn=w=>Object.keys(WPN).find(k=>WPN[k]===w)||'';
function setWMark(k,m){ // mark a weapon you carry
  if(!bld('forge')||!S.weapons.includes(k)||!WMARK[m])return false;
  const cost=MARKGOLD();if(wmarkOf(k)===m||S.gold<cost)return false;
  S.gold-=cost;S.wmark=S.wmark||{};S.wmark[k]=m;return true;}
function setAMark(m){ // one mark on what you wear
  if(!bld('forge')||!AMARK[m]||S.amark===m)return false;
  const cost=MARKGOLD();if(S.gold<cost)return false;
  S.gold-=cost;const o=AMARK[S.amark];if(o){S.def-=o.def||0;S.maxHp-=o.hp||0;S.hp=Math.max(1,Math.min(S.hp,S.maxHp));S.move-=o.move||0;}
  const N=AMARK[m];S.amark=m;S.def+=N.def||0;if(N.hp){S.maxHp+=N.hp;S.hp+=N.hp;}S.move+=N.move||0;return true;}
const shrineCost=()=>20+10*((S.flags&&S.flags.offer)||0); // v0.21: the lake asks more each time, so gold cannot buy the village's race
/* v0.22 (emberfall-hearth.md step 3): the watch walks. Every Watchtower level posts one guard, an Emberfall local with a spear and a
   lantern, who walks a ring round the fields. A guard goes for the nearest Nightmare within 6 tiles of Emberfall (2 tiles an hour),
   strikes it once an hour from beside it (three blows bring one down) and may be wounded back (three wounds and the guard is carried
   home). At dawn Wenna patches the hurt up for 3 Provisions each, then every guard on the watch eats 1. No food: the watch goes home.
   Each guard on the watch adds 1 to the Hearth. S.guards [{nm,c,r,up,w,kills,p}]; S.gfx passes the clashes to the map for sparks. */
const GUARD={reach:6,step:2,hits:3,bite:.3,recruit:5}; // v0.31: hp and mend gone (tiers and dawn dressing replace them)
/* v0.31 (answers 52, 65): guards can die. The Watchtower's level is the watch's tier: a guard takes 1 + tier wounds before falling for good
   (2, 3, 4; the old knight's post adds one). Wenna dresses one wound each dawn (Mother Silk's spindle: all of them). A fallen guard's post
   stands empty until you pay GUARD.recruit Provisions in the Hearth panel; someone from the village takes up the spear at once. */
const GTIER=['','Militia','Spearmen','Wardens'];
const gTier=()=>Math.min(3,bld('tower'));
const gHp=()=>1+gTier()+(hasMark('rust')?1:0);
const GUARDN=['Tamsin','Dunn','Oswy','Mara','Pip','Hale','Nell','Corin','Wil','Brannoc','Ada','Fen'];
const GUARDW={Tamsin:'the miller\'s girl, who swore she would pay the moths back',Dunn:'a quarryman who came home alone',Oswy:'Pell\'s eldest, who eats on duty',
 Mara:'a washerwoman with a heron\'s patience',Pip:'the smallest one, who sees furthest',Hale:'an old soldier who knows the spear too well',Nell:'Hild\'s niece, who walks very quietly',Corin:'a boy from the ford farms who will not sleep',
 Wil:'the cooper\'s son, who whistles so the Nightmares know where he is',Brannoc:'a shepherd who counts everything twice',Ada:'Pell\'s youngest, who wanted this more than anyone',Fen:'a reed-cutter with long arms and no patience'}; // v0.31: new hands for empty posts
let GRING=null;
const gring=()=>{if(GRING)return GRING;const [vc,vr]=VILLAGE,o=[];for(let r=vr-3;r<=vr+3;r++)for(let c=vc-3;c<=vc+3;c++){if(Math.max(Math.abs(c-vc),Math.abs(r-vr))!==3)continue;const t=tileAt('s',c,r);if(SOLID.includes(t)||'vG^'.includes(t))continue;o.push([c,r]);}
  o.sort((a,b)=>Math.atan2(a[1]-vr,a[0]-vc)-Math.atan2(b[1]-vr,b[0]-vc));return GRING=o;};
const guards=()=>S.guards||[];
const onWatch=()=>guards().filter(g=>g.up);
const manned=()=>bld('tower')>0&&!(S.flags&&S.flags.unfed)&&onWatch().length>0;
const newGuard=()=>{const fell=(S.flags&&S.flags.fallen)||[],nm=GUARDN.find(n=>!S.guards.some(g=>g.nm===n)&&!fell.includes(n))||GUARDN.find(n=>!S.guards.some(g=>g.nm===n))||'Guard';S.guards.push({nm,c:VILLAGE[0],r:VILLAGE[1],up:true,w:0,kills:0});return nm;};
function postGuards(){S.guards=S.guards||[];while(S.guards.length+emptyPosts()<bld('tower'))newGuard();} // v0.31: a fallen guard's post stays empty until you pay for a new one
const emptyPosts=()=>(S.flags&&S.flags.empty)||0;
const canRecruit=()=>emptyPosts()>0&&(S.prov||0)>=GUARD.recruit;
function recruit(){if(!canRecruit())return false;S.prov-=GUARD.recruit;S.flags.empty--;const nm=newGuard();deed('recruit',nm);return nm;}
function gstep(g,tc,tr,steps,occ,adj){ // walk a guard up to `steps` tiles toward (tc,tr), or to beside it, keeping near Emberfall
  const ok=(c,r)=>mdist(c,r,VILLAGE[0],VILLAGE[1])<=GUARD.reach+1&&passable('s',c,r)&&!'vG^'.includes(tileAt('s',c,r))&&siteAt('s',c,r)===undefined&&!occ.has(kAt(c,r));
  const st=kAt(g.c,g.r),prev={},q=[st];prev[st]=-1;let goal=-1;
  while(q.length){const k=q.shift(),c=kC(k),r=kR(k);if(adj?mdist(c,r,tc,tr)===1:(c===tc&&r===tr)){goal=k;break;}
    for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in prev||!ok(cc,rr))continue;prev[n]=k;q.push(n);}}
  if(goal<0||goal===st)return;const path=[];for(let k=goal;k!==st;k=prev[k])path.unshift(k);const k=path[Math.min(steps,path.length)-1];g.c=kC(k);g.r=kR(k);}
function guardTurn(out){
  if(!manned())return;
  const nms=S.mobs.filter(m=>m.alive&&m.k==='nightmare'&&m.L==='s'&&mdist(m.c,m.r,VILLAGE[0],VILLAGE[1])<=GUARD.reach);
  watchCall(nms,out); // v0.37 (answer 74)
  const occ=new Set(S.mobs.filter(m=>m.alive&&m.L==='s').map(m=>kAt(m.c,m.r)));if(S.L==='s')occ.add(kAt(S.px,S.pz));onWatch().forEach(g=>occ.add(kAt(g.c,g.r)));
  onWatch().forEach((g,i)=>{
    let t=null,bd=99;nms.forEach(m=>{if(!m.alive)return;const d=mdist(g.c,g.r,m.c,m.r);if(d<bd){bd=d;t=m;}});
    occ.delete(kAt(g.c,g.r));
    if(t&&bd>1){gstep(g,t.c,t.r,GUARD.step,occ,1);bd=mdist(g.c,g.r,t.c,t.r);}
    else if(!t){const R=gring();if(R.length){if(g.p===undefined)g.p=(i*Math.floor(R.length/3))%R.length;if(g.c===R[g.p][0]&&g.r===R[g.p][1])g.p=(g.p+1)%R.length;gstep(g,R[g.p][0],R[g.p][1],1,occ,0);}}
    occ.add(kAt(g.c,g.r));
    if(!t||bd!==1)return;
    t.wh=(t.wh||0)+(hasMark('aldous')&&night()?2:1);const kill=t.wh>=guardHits(); /* v0.24: the Moth lantern and the Bell tower */(S.gfx=S.gfx||[]).push({k:kill?'kill':'clash',c:g.c,r:g.r,tc:t.c,tr:t.r,gi:S.guards.indexOf(g)});
    if(kill){t.alive=false;t.dead=S.turn;g.kills=(g.kills||0)+1;S.flags.watchKills=(S.flags.watchKills||0)+1;deed('watch',g.nm);const d=dirFrom(t.c,t.r);out.push('<span class="gold">'+g.nm+' of the watch spears a Nightmare'+(d?' in the '+d+' fields':' at the fences')+'.</span>');}
    else if(Math.random()<GUARD.bite){g.w=(g.w||0)+1;(S.gfx=S.gfx||[]).push({k:g.w>=gHp()?'fell':'wound',c:g.c,r:g.r,tc:t.c,tr:t.r,gi:S.guards.indexOf(g),nm:g.nm});
      if(g.w>=gHp()){g.dead=true;S.flags.fallen=(S.flags.fallen||[]).concat(g.nm);S.flags.empty=emptyPosts()+1;S.flags.guardsLost=(S.flags.guardsLost||0)+1;deed('guardfell',g.nm);out.push('<b class="bad">'+g.nm+' of the watch falls to a Nightmare.</b> The post stands empty: post a new guard in Emberfall ('+GUARD.recruit+' Provisions).');sfx('guardfall');}
      else out.push('<span class="bad">'+g.nm+' is wounded ('+g.w+' of '+gHp()+').</span>');}
  });
  S.guards=S.guards.filter(g=>!g.dead);
}
/* v0.25 (emberfall-hearth.md step 6): lamplighters and snuffed lights. From Waking on, half the Nightmares that climb out of the dream go for the
   nearest lit Emberlight nobody guards. One standing at the edge of its light makes it gutter (shown on the map, a warning in the log and on
   the Emberfall pill); after two hours of guttering it goes out: the Stir rises 2, the dream comes back, and you can light it again by walking
   to it. The Lamp hall lets you post lamplighters at lit Emberlights (2 per level, chosen in the Hearth panel): a guarded light cannot be
   snuffed and keeps Nightmares one tile further off. Each lamplighter eats 1 Provision a dawn; unfed, they come home. S.posts: beacon indexes. */
const SNUFFR=(BEACON_SAFE+1)**2+1,GUTTER=2;
const LIGHTN=['the Crossing','the Gate road','Reed Marsh','Sunken Chapel','the Rustfield','Thornwood','the Orchard','Pinewood'],lightName=i=>LIGHTN[i]||regionName('s',BEACONS[i][0],BEACONS[i][1]); // v0.25: every Emberlight has its own name
const postCap=()=>2*bld('hall');
const posted=i=>!!S.posts&&S.posts.includes(i)&&!!S.lit&&!!S.lit[i]&&bld('hall')>0&&!(S.flags&&S.flags.pUnfed);
const beaconR=i=>BEACON_SAFE+(posted(i)?1:0);
const lightTarget=(c,r)=>{let b=-1,bd=1e9;BEACONS.forEach(([bc,br],i)=>{if(!S.lit[i]||posted(i))return;const d=Math.abs(bc-c)+Math.abs(br-r);if(d<bd){bd=d;b=i;}});return b;};
function togglePost(i){S.posts=S.posts||[];const j=S.posts.indexOf(i);if(j>=0){S.posts.splice(j,1);return true;}if(!S.lit[i]||!bld('hall')||S.posts.filter(k=>S.lit[k]).length>=postCap())return false;S.posts=S.posts.filter(k=>S.lit[k]);S.posts.push(i);deed('post',lightName(i));return true;}
function snuffTurn(out){S.gutter=S.gutter||{};
  BEACONS.forEach(([bc,br],i)=>{if(!S.lit[i]||posted(i)||stepOf()<2){delete S.gutter[i];return;}
    const sn=S.mobs.find(m=>m.alive&&m.k==='nightmare'&&m.L==='s'&&m.tgt===i&&(m.c-bc)**2+(m.r-br)**2<=SNUFFR); /* v0.37: only the one sent for this light snuffs it; marchers pass by */if(!sn){delete S.gutter[i];return;}
    const where=lightName(i);S.gutter[i]=(S.gutter[i]||0)+1;
    if(S.gutter[i]<=GUTTER+(hasMark('twin')?1:0)){ /* v0.31: the Echo stone calls the lamplighters */if(S.gutter[i]===1){out.push('<span class="bad">The Emberlight at '+where+' gutters: a Nightmare is at the edge of its light.</span>'+(hasMark('twin')?' <span class="dim">The echo stone buys it an hour.</span>':''));sfx('gutter');}return;}
    delete S.gutter[i];delete S.lit[i];sn.alive=false;sn.dead=S.turn;refreshDream(); /* it drinks the light and is gone */deed('snuff',where);S.flags.snuffed=(S.flags.snuffed||0)+1;addStir(STIRR.snuff,out,'snuff');
    out.push('<b class="bad">A Nightmare drinks the Emberlight at '+where+' and is gone: the Stir rises '+STIRR.snuff+'.</b> Walk there to light it again.');sfx('snuff');});}
function postDawn(out){const n=(S.posts||[]).filter(i=>S.lit[i]).length;if(!n||!bld('hall'))return;const was=!!S.flags.pUnfed;
  if((S.prov||0)>=n){S.prov-=n;S.flags.pUnfed=false;if(was)out.push('<span class="gold">The lamplighters are fed and back at their lights.</span>');}
  else{S.flags.pUnfed=true;out.push('<span class="bad">No Provisions for the lamplighters: they come home, and the lights stand unguarded.</span>');}}
function guardDawn(out){const t=bld('tower');if(!t)return;postGuards();
  const hurt=S.guards.filter(g=>g.w>0);hurt.forEach(g=>{g.w=hasMark('silk')?0:g.w-1;g.up=true;}); // v0.31: Wenna dresses one wound a night; the Silk spindle's weavers bind them all
  if(hurt.length)out.push('<span class="gold">Wenna dresses '+hurt.map(g=>g.nm).join(' and ')+(hasMark('silk')?': the weavers\' bandages close every wound.':': one wound each.')+'</span>');
  const n=onWatch().length,was=!!S.flags.unfed;
  if(!n)return;if((S.prov||0)>=n){S.prov-=n;S.flags.unfed=false;if(was)out.push('<span class="gold">The watch is fed and back in the fields.</span>');}
  else{S.flags.unfed=true;out.push('<span class="bad">No Provisions for the watch: the guards stay home today.</span>');}}
/* v0.24 (emberfall-hearth.md step 5): seal relics and landmarks; the full rules are in emberfall-hearth.md and the game bible. */
const MARK={
 vessa:{relic:"Vessa's last lamp",name:'Moth lantern',spr:'lamp',at:[-1, 40],job:'Its light finds Nightmares at the fences: the watch brings one down in 2 blows, not 3.',lore:'Before she turned, Vessa gave the lamplighters their coals. The lantern still lights itself at dusk, and the moths keep a polite distance.'},
 hob:{relic:"Hob's well-stone",name:'Drowned well',spr:'well',at:[4, 41],job:'Clean water for the fields: +3 Provisions every dawn.',lore:'Hob dug the first well in Emberfall, the story goes, then fell in and decided he liked it down there. The water tastes faintly of apology.'},
 brakka:{relic:"Brakka's heart-thorn",name:'Thorn hedge',spr:'hedge',at:[-4, 44],job:'A Nightmare at the fences is torn by the hedge every hour: three tears bring it down.',lore:'Brakka planted the first hedges round these fields, when wolves were the worst thing in the valley. The new one grew overnight and will not let the goat through.'},
 aldous:{relic:"Aldous's clapper",name:'Bell tower',spr:'belltower',at:[-1, 37],job:'At night every guard on the watch strikes twice.',lore:'Aldous rang for weddings once, before he rang for the god. The children ring the new bell every dusk, badly, and the watch walks out to it.'},
 cinder:{relic:"Cinder's first coal",name:"Maudie's hearthstone",spr:'mark_cinder',at:[5, 45],job:'Warm ovens all night: Emberfall holds back 1 more Stir every dawn.',lore:'Maudie Cinder kept every oven in Emberfall lit for a hundred winters. The bakers leave a crust on her stone, and it is always gone by morning.'},
 skarn:{relic:'A storm feather',name:'Stormcrow vane',spr:'mark_skarn',at:[12, 36],job:'It turns before the dark does: the Stir rises 1 less at nightfall.',lore:'Skarn used to tell the farmers when to cut the hay. The vane still turns before the rain does, and nobody argues with it.'},
 rust:{relic:"The Rust Knight's helm",name:"The old knight's post",spr:'mark_rust',at:[-2, 37],job:'The watch touch the helm: every guard takes 1 more wound before falling.',lore:'He stood guard for a war nobody remembers. The watch touch the helm on their way out, and on their way back.'},
 corve:{relic:"Corve's arrowhead",name:"Huntsman's stone",spr:'mark_corve',at:[5, 39],job:'The hunters follow you out: +1 Provisions for every brood monster you bring down.',lore:'Corve taught Emberfall to hunt, and then when to stop. The stone marks how far into the fields the deer may come.'},
 twin:{relic:'An echo stone',name:'Echo stone',spr:'mark_twin',at:[5, 43],job:'It calls the lamplighters: a guttering Emberlight holds 1 hour longer.',lore:'Speak to the stone and it answers a moment late, in your own voice. The children ask it whether # will come home. It always says yes.'},
 silk:{relic:"Mother Silk's spindle",name:'Silk spindle',spr:'mark_silk',at:[-2, 39],job:'The weavers bandage the watch: every wound closes at dawn, not just one.',lore:'Every shawl in the valley started on her spindle, long before the wells. The weavers touch it for luck and then wash their hands.'},
 gorm:{relic:'A root-crown shard',name:'Root throne',spr:'mark_gorm',at:[-6, 40],job:'Roots hold the fences: a Nightmare there raises the Stir 1 less.',lore:'Gorm held the soil together through the flood year. The old men sit on his throne in the evenings and argue about it.'},
 nhal:{relic:'A glass tear',name:'Glass font',spr:'mark_nhal',at:[2, 39],job:'Wenna fills your flasks at the font: potions heal 5 more.',lore:'Nhal showed people their faces before there were mirrors. The font still does, slightly wrong, and everyone looks kinder in it.'}
};
const MARKCOST=[20,15],MARKHEARTH=2; // every two landmarks add 1 to the Hearth
const hasMark=k=>!!(S.marks&&S.marks[k]);
const marksUp=()=>Object.keys(MARK).filter(hasMark).length;
const markLore=k=>MARK[k].lore.replace('#',S.name||'the one with the lantern');
const canRaise=k=>!!MARK[k]&&!!S.relics&&S.relics[k]&&!hasMark(k)&&(S.salv||0)>=MARKCOST[0]&&(S.prov||0)>=MARKCOST[1];
function raiseMark(k){if(!canRaise(k))return false;S.salv-=MARKCOST[0];S.prov-=MARKCOST[1];S.marks=S.marks||{};S.marks[k]=true;deed('mark',k);return true;}
const guardHits=()=>hasMark('vessa')?GUARD.hits-1:GUARD.hits;
function hedgeTurn(out){if(!hasMark('brakka'))return; // v0.24: the Thorn hedge tears at Nightmares by the fences
  S.mobs.forEach(t=>{if(!t.alive||t.k!=='nightmare'||t.L!=='s'||mdist(t.c,t.r,VILLAGE[0],VILLAGE[1])>3)return;t.wh=(t.wh||0)+1;const kill=t.wh>=GUARD.hits;(S.gfx=S.gfx||[]).push({k:kill?'kill':'clash',c:t.c,r:t.r,tc:t.c,tr:t.r,gi:-1,hedge:1});
    if(kill){t.alive=false;t.dead=S.turn;S.flags.watchKills=(S.flags.watchKills||0)+1;out.push('<span class="gold">The thorn hedge tears a Nightmare apart at the fences.</span>');}});}
const bldCost=k=>BUILD[k].cost[bld(k)]||null;
const canBuild=k=>{const c=BUILD[k]&&bldCost(k);return !!c&&(S.salv||0)>=c[0]&&(S.prov||0)>=c[1];};
function buildIt(k){if(!canBuild(k))return false;const c=bldCost(k);S.salv-=c[0];S.prov-=c[1];S.bld=S.bld||{};S.bld[k]=bld(k)+1;if(k==='tower')postGuards();deed('build',BUILD[k].names[bld(k)-1]);return true;}
const bldBlock=(c,r)=>{if(!S.bld)return false;for(const k in BLDAT)if(S.bld[k]&&BLDAT[k].some(p=>p[0]===c&&p[1]===r))return true;return false;};
const need=()=>8+6*S.lvl;
const has=p=>S.powers.includes(p);
const pot=()=>(1+.08*(stepOf()+1))*(worn('wakeeye')?1.2:1)*(1+potBonus());
const potHeal=()=>(worn('r_tide')?30:20)+gx('potion')+(hasMark('nhal')?5:0); // v0.31: the Glass font
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const sealsDone=()=>SEALS.filter(i=>S.cleared[i]).length;
const fragsFound=()=>Object.keys(S.frags||{}).length;
function gainXp(n){S.xp+=n;while(S.xp>=need()){S.xp-=need();S.lvl++;S.maxHp+=4;if(S.lvl%2)S.atk+=1;S.hp=S.maxHp;S.tp=(S.tp||0)+1;}} // v0.12: talents carry part of the growth
function notice(title,body,then){S.notice={title,body,then};S.screen='notice';}

/* ---------- time: every move you make is one hour, and then the world takes its turn ---------- */
const hour=()=>(7+S.turn)%24;
const night=()=>{const h=hour();return h>=21||h<5;};
const dayPart=()=>{const h=hour();return h<5?'Night':h<7?'Dawn':h<12?'Morning':h<17?'Afternoon':h<21?'Evening':'Night';};
const dayNum=()=>1+Math.floor((7+S.turn)/24);
const light=()=>{const h=hour();if(h>=8&&h<=17)return 1;if(h>=21||h<=4)return .45;return h<8?.45+.55*(h-4)/4:1-.55*(h-17)/4;};

/* ---------- combat ---------- */
let FXQ=[],fxT=0,busy=false;
const fx=(type,who,val)=>FXQ.push({t:fxT,type,who,val,hp:S.hp,fhp:S.c?S.c.hp:0,fmax:S.c?S.c.maxHp:1});
const PHASE=[null,{style:'magic',pat:['hit','sleep','heavy','hit']},{style:'melee',pat:['briar','heavy','riposte','charge','toll','echo']},
 {style:'ranged',pat:['pin','undertow','storm','web','hit']},{style:'magic',pat:['veil','kindle','quake','prism','heavy']}];
const PHASENAME=['','','his children of the blade','his children of the bow and the spit','his children of the spell'];
function startFight(key,node,mob,charge){
  if(S.mobs)S.mobs.forEach(m=>{if(m.kid)m.alive=false;}); // v0.60's lake children, gone since v0.61
  const e=EN[key],bonus=e.boss?0:e.mob?[0,1,2][band()]:[0,2,3][band()];
  const grow=e.boss||(e.mob&&!e.champ)?0:sealsDone();
  // v0.08: demigods hit harder (+1 for the first, up to +3 from the third) and grow faster with every broken seal
  let hp=e.boss?e.hp:Math.round(e.hp*[1,1.15,1.3][band()]*(1+(e.champ?.07:.22)*grow)),atk=e.atk+bonus+(e.mob||e.boss?0:Math.min(3,1+grow))+Math.round(grow*(e.champ?.45:1.35));
  if(e.boss){hp+=30*stepOf();atk+=stepOf();}
  const m=mob!==undefined&&mob>=0?S.mobs[mob]:null,site=m?null:NODES[node];
  const fed=m&&m.L==='s'&&dreamAt(m.c,m.r)&&m.k!=='nightmare';if(fed)atk+=2;
  const over=e.champ&&e.lvl?Math.max(0,S.lvl-e.lvl-1):0;if(over){hp=Math.round(hp*(1+.12*over));atk+=Math.round(over*.8);} // v0.16: a crowned champion rises to meet a hero who comes late
  const T=tempOf(m);if(T){hp=Math.round(hp*T.hp);atk+=T.atk;} // v0.13: tempers
  if(key==='hob'&&(S.cls==='ranger'||S.cls==='mage')){hp=Math.round(hp*.85);atk-=1;} // v0.19 (the director, 28 Nov): Hob is softer on Rangers and Mages, whose arrows and fire he shrugs off
  {const D=dif();hp=Math.max(1,Math.round(hp*(e.mob&&D.mobHp?D.mobHp:D.hp))); /* v0.35 (review 3 cut 6, answer 51): monsters and champions x1.35 now that they run and call; v0.36: x1.3 now that they also shield a hurt friend; v0.38: x1.25 (the targets held two runs); demigods keep x1.4 (answer 50) */atk=Math.max(1,atk+(D.grow?Math.min(D.atk,sealsDone()):D.atk));} /* v0.27 (review 2): Standard's +3 starts at 0 and grows 1 with each broken seal */ // v0.14: difficulty
  S.c={hx:m?S.px:S.prev[0],hz:m?S.pz:S.prev[1],fx:m?m.c:site.c,fz:m?m.r:site.r,key,node,mob:m?mob:-1,name:m?mobName(m):e.name,tr:m?m.tr:'',hp,maxHp:hp,atk,def:e.def+(T&&T.def||0),shell:T&&T.def||0,pat:T&&T.pat,i:0,phase:1,thorn:6,
    brace:0,veil:false,briar:0,soaked:0,snared:0,burn:0,burnDmg:0,stun:false,lastT:null,riposte:false,prism:0,
    guard:false,poise:false,pveil:false,ambush:false,bell:false,pburn:0,pinned:0,webbed:0,pripo:false,rooted:0,bag:false,last:null,cd:{},named:false,
    charge:charge==='hero',foeCharge:charge==='foe'||(!!T&&m.tr==='swift'&&charge!=='hero'),ap:cMove(),ar:4,
    log:[charge==='hero'?'You charge the '+(m?mobName(m):e.name)+'. Your first blow lands harder.':charge==='foe'?'The '+(m?mobName(m):e.name)+' charges you. Its first blow lands harder.':e.boss?'The Stir is '+STEPS[stepOf()].name+'. He has noticed you.':e.mob?e.name+' will not let you pass.':'']}; /* v0.35 (review 3 cut 2): a demigod's opener is its intro and its card, not a log line */
  if(hurtOf(m)){S.c.hp=Math.max(1,S.c.hp-m.hurt);m.hurt=0;S.c.log.push('<span class="gold">Your burst marked it:</span> it starts hurt.');} // v0.56: the Mage's Spellburst
  if(bonus)S.c.log.push('<span style="color:'+STEPS[stepOf()].col+'">The Stir is '+STEPS[stepOf()].name+'.</span> His children are tougher and hit harder.');
  if(fed)S.c.log.push('It stands in the dream, and the dream feeds it: +2 attack.');
  if(e.champ)S.c.log.push('A crowned champion. '+e.tell.split('. ')[0].replace(/\.?$/,'.')+(over?' <span class="bad">It has grown while it waited for you.</span>':''));
  if(T)S.c.log.push('<span class="gold">'+T.short+'</span>'+ksFight(m)); // v0.22: one short line (the full one is on the map)
  if(worn('dustcloak')){S.c.pveil=true;S.c.log.push('Your cloak sheds a haze of moth-dust around you.');}
  if(worn('wakeeye')){addStir(1,null,'skill');}
  if(grow&&e.champ)S.c.log.push('Every broken seal has spilled power into the broods. It is stronger for all '+grow+'.');
  else if(grow)S.c.log.push(grow+' of '+(grow>1?'its siblings have':'its siblings has')+' fallen. It has taken their strength.');
  S.c.ax=Math.round((S.c.hx+S.c.fx)/2);S.c.az=Math.round((S.c.hz+S.c.fz)/2);
  if(!e.mob||e.champ)enterArena();
  placeFeats();gearStart();
  if(hasT('guile4n')&&m&&!e.champ&&charge!=='foe'){S.c.stun=true;S.c.log.push('<span class="gold">From the dark:</span> it has not seen you yet. It loses its first turn.');}
  treeStart();S.scene=null;S.screen='combat';S.pendingWorld=false;
}
/* v0.19: a boss fight loads the boss's own arena (arenas.js). c.ret is where you stood on the map; S.aret takes you back there
   when the notice after the fight is closed, so the last blow, the fall and the spoils all play out in the arena. */
function enterArena(){const C=S.c,A=ARENAS[arenaKey(C.key)];C.arena=A.L;C.retL=isArenaL(S.L)?'s':S.L;C.ret=[C.hx,C.hz];C.hx=A.hero[0];C.hz=A.hero[1];C.fx=A.boss[0];C.fz=A.boss[1];C.ax=A.ax;C.az=A.az;C.ar=A.ar;
  S.seen[A.L]='1'.repeat(W*HH);S.L=A.L;S.px=C.hx;S.pz=C.hz;} // the arena's name is on the scene screen and in the status bar
function arenaOut(L,px,pz){S.aret={L,px,pz};} // where the closing notice will put you
function leaveArena(){const a=S.aret;if(!a||S.c)return;for(const k in S.seen)if(isArenaL(k))delete S.seen[k];S.L=a.L;S.px=a.px;S.pz=a.pz;S.prev=[a.px,a.pz];S.aret=null;}
/* v0.15: the ground you fight on. Brood and champion fights put a few features in the arena: coals that burn whoever ends a turn on them,
   a high rock that adds 25% to every blow from it, and an ember shard to pick up. Water and marsh put out fire and soak a foe. */
const FEAT={
 coals:{name:'Burning coals',tip:'<b>Coals</b> burn at turn end.'},
 rock:{name:'High rock',tip:'<b>High rock</b>: high ground, blows +25%.'},
 shard:{name:'Ember shard',tip:'<b>Shard</b>: +6 health, next blow +3.'},
 // v0.16: demigods fight on their own ground
 lamp:{name:'Lit lamp',tip:'<b>Lamps</b>: by one, hers or yours, dust cannot hide her.'},
 pool:{name:'Marsh pool',tip:'<b>Pools</b>: he drinks, +2 a round. Stand in one to stop him.'},
 // v0.25: the Twin's quarry. An echo pillar is solid and blocks sight; stand beside one and it takes the Twin's echo, then cracks
 pillar:{name:'Echo pillar',tip:'<b>Pillars</b> take its echo if you stand beside one.'},rubble:{name:'Cracked pillar',tip:''},
 // v0.26: Corve's isle. Stand in a reed bed and his shot loses you; he poles round for the angle, and that bed is trodden flat after
 hedge:{name:'Thorn wall',tip:''},ash:{name:'Burnt hedge',tip:''}, // v0.27: Brakka's hedge
 reeds:{name:'Reed bed',tip:'<b>Reeds</b>: no pin, or an Opening.'},trodden:{name:'Trodden reeds',tip:''},burning:{name:'Burning reeds',tip:''},burnt:{name:'Burnt reeds',tip:''},pooldry:{name:'Dry pool',tip:''}, // v0.60

 rope:{name:'Bell rope',tip:''},rope0:{name:'Pulled rope',tip:''}, // v0.28: Aldous's belfry
 cairn:{name:'Storm cairn',tip:''}, // v0.29: Skarn's perch: solid, hides you unless one of you is on a ledge
 shaft:{name:'Well shaft',tip:''},shaft0:{name:'Woven well',tip:''}, // v0.30: Mother Silk's well-bottom: daylight burns her web once, then she spins it shut
 flag:{name:'Old flagstone',tip:''}, // v0.31
 colours:{name:'Old standard',tip:''},colours0:{name:'Cut standard',tip:''},pane:{name:'Glass pane',tip:''},pane0:{name:'Burst pane',tip:''} // v0.32: the Rust Knight's last watch: he will not cut at his own colours, once: Gorm's root crown: his quake lands at half on cut stone, until his roots learn to drag you off it
};
const FEATKEY={nhal:{all:'<b>Her prism</b> throws back what you just struck with. A <b>pane</b> beside you takes it once.'},brakka:{all:'<b>Thorn walls</b> feed his coat. Burn them, or let his heavy blow hit one.'},cinder:{all:'<b>Coals</b> feed her. Soak her on one to douse it.'},twin:{all:'<b>Pillars</b> take its echo if you stand beside one.'},aldous:{all:'<b>Bell ropes</b> answer his toll if you stand beside one.'},skarn:{all:'<b>Cairns</b> hide you. From a <b>ledge</b> he sees over them.'},silk:{all:'<b>Daylight</b> burns her web. Once each.'},gorm:{all:'<b>Old stone</b> holds when he quakes.'},rust:{all:'<b>His colours</b>: strike from under one while he waits for your blade.'}}; // v0.24: one short line, so Strike stays on screen
const reedsIn=()=>{const C=S.c;return C&&C.feat?C.feat.find(f=>f.k==='reeds'&&f.c===C.hx&&f.r===C.hz)||null:null;}; // v0.26
const hedgeBy=(x,z)=>{const C=S.c;return C&&C.feat&&C.key==='brakka'?C.feat.find(f=>f.k==='hedge'&&Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1)||null:null;}; // v0.27: a thorn wall beside (x,z)
function burnHedge(){const c=S.c;if(!c||c.key!=='brakka'||!c.feat||c.hp<=0)return;const L=c.feat.filter(f=>f.k==='hedge'&&Math.max(Math.abs(f.c-c.fx),Math.abs(f.r-c.fz))<=1);if(!L.length)return; // v0.27: fire on Brakka takes the hedge he stands in
  L.forEach(f=>{f.k='ash';});const d=3*L.length;c.briar=0;c.hp=Math.max(0,c.hp-d);c.log.push('<span class="gold">The hedge beside him goes up</span> for '+d+', and his thorns with it.');fxT+=160;fx('hedgefire','foe',L.map(f=>[f.c,f.r]));fx('burn','foe',d);}
const colourIn=()=>{const C=S.c;return C&&C.feat&&C.key==='rust'?C.feat.find(f=>f.k==='colours'&&f.c===C.hx&&f.r===C.hz)||null:null;}; // v0.32: an old standard you stand under
const paneBy=(x,z)=>{const C=S.c;if(!C||!C.feat||C.key!=='nhal')return null;if(x===undefined){x=C.hx;z=C.hz;}return C.feat.find(f=>f.k==='pane'&&Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1)||null;}; // v0.33: a glass pane beside you in Nhal's cathedral
const prismReads=()=>{const C=S.c;return !!C&&C.key==='nhal'&&!!C.arena;}; // v0.33 (answer 50): in her own cathedral her prism catches any style, not only spells
const prismSt=()=>{const C=S.c;return C.prism>0?C.prismSt||'magic':S.style;}; // the style she has caught, or (before she raises it) the one in your hand, which is what she will catch
const mirrorDmg=()=>{const C=S.c;return prismReads()?Math.round((C.lastBlow||0)*.5):0;}; // v0.33: half of what you dealt her this round comes back as she raises the prism (0 if you did not strike)
const prismHits=st=>{const C=S.c;return !!C&&C.prism>0&&!!st&&(prismReads()?st===(C.prismSt||'magic'):st==='magic');}; // would a blow in this style be thrown back now?
const flagIn=()=>{const C=S.c;return C&&C.feat&&C.key==='gorm'?C.feat.find(f=>f.k==='flag'&&f.c===C.hx&&f.r===C.hz)||null:null;}; // v0.31: an old flagstone you stand on
function dragTo(){const C=S.c;let b=null,bd=99;for(const [a,z] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=C.hx+a,y=C.hz+z;if(!inArena(x,y)||(x===C.fx&&y===C.fz)||featAt(x,y)==='flag')continue;const d=mdist(x,y,C.fx,C.fz);if(d<bd){bd=d;b=[x,y];}}return b;} // v0.31: the tile his roots pull you to: off the stone, toward him
const shaftIn=()=>{const C=S.c;return C&&C.feat&&C.key==='silk'?C.feat.find(f=>f.k==='shaft'&&f.c===C.hx&&f.r===C.hz)||null:null;}; // v0.30: a shaft of daylight you stand in
const ropeBy=()=>{const C=S.c;return C&&C.feat&&C.key==='aldous'?C.feat.find(f=>f.k==='rope'&&Math.max(Math.abs(f.c-C.hx),Math.abs(f.r-C.hz))<=1)||null:null;}; // v0.28: a bell rope beside you
const ropeAt=(x,z)=>{const C=S.c;return !!C&&!!C.feat&&C.key==='aldous'&&C.feat.some(f=>f.k==='rope'&&Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1);}; // the bot's test: a bell rope beside (x,z)
const tollFar=()=>{const C=S.c;return !!C&&C.key==='aldous'&&!!C.arena;}; // v0.28: in his belfry the toll carries two tiles
const pillarBy=()=>{const C=S.c;return C&&C.feat?C.feat.find(f=>f.k==='pillar'&&!(C.omen&&C.omen.c===f.c&&C.omen.r===f.r)&&Math.max(Math.abs(f.c-C.hx),Math.abs(f.r-C.hz))<=1)||null:null;}; // v0.25
const lampLit=()=>{const C=S.c;return !!C&&!!C.feat&&C.feat.some(f=>f.k==='lamp'&&(Math.max(Math.abs(f.c-C.hx),Math.abs(f.r-C.hz))<=1||byLamp(f,C.fx,C.fz)));}; // v0.27: or if SHE is beside one
const byLamp=(f,x,z)=>Math.max(Math.abs(f.c-x),Math.abs(f.r-z))<=1;
const featAt=(c,r)=>{const C=S.c;if(!C||!C.feat)return '';const f=C.feat.find(f=>f.c===c&&f.r===r&&!f.used);return f?f.k:'';};
const wetAt=(c,r)=>{if(featAt(c,r)==='pool')return true;const g=groundOf(S.L,c,r);return g==='water'||g==='marsh';};
const ARENATXT={ // v0.36 (review 3 cut 3): one short line per arena rule on the boss card
 vessa:['Beside a lamp, you or she, her dust cannot hide her.'],
 hob:['He drinks from his pools, +2 a round. Stand in one: he drains it dry.','The dry hummock is high ground for bow and spell.'],
 cinder:['She walks into her coals to feed, +2 a round.','Water puts a coal out: soak her in one, or use the butts.','A coal that glows white is raked at you: leave the red tiles.'],
 brakka:['Fire on him burns the hedge walls beside him.','By a wall when he swings hard: it takes half, and he tears it out.','Not while he grows thorns: then they lash.'],
 aldous:['His toll carries two tiles in here.','Beside a rope when it falls: the tower answers, and he is rung.','Once rung he goes for your rope. He cuts ropes: red tiles, then the bell.'],
 skarn:['Behind a cairn his lightning cannot find you, nor your shots him.','From a ledge you see over the cairns. So does he.'],
 rust:['Under a standard when he settles, your blade goes in unanswered.','Then he cuts down any standard you run to.','His shield turns arrows and spells while he waits.'],
 corve:['A reed stand hides you once: no pin, and a blow out of it is an Opening.','He sets stands alight: leave the red tiles.'],
 silk:['In daylight her web binds nothing and lands softer.','Then she spins that well shut.'],
 gorm:['On a flagstone his quake lands at half.','Then his roots drag you off the stone, toward him.'],
 nhal:['She catches the weapon you strike with: for two turns it comes back.','Change weapons, or stand by a pane: it takes it once and bursts.'],
 twin:['Its second blow strikes a pillar beside you instead, and cracks it.','A pillar that shines will break first: use another.','The ledges are high ground for bow and spell.']}; // v0.24
const FEED={hob:'pool',cinder:'coals'}; // v0.24: the ground a demigod feeds on
const ARENA={ // v0.16: a demigod's own ground. Vessa keeps two lamps lit; Hob keeps two pools to drink from
 vessa:(take,between)=>{take('lamp',t=>t[2]>=3&&t[3]>=2&&between(t))||take('lamp',t=>t[2]>=2&&t[3]>=2);take('lamp',t=>t[2]>=2&&t[3]>=2);},
 hob:(take)=>{take('pool',t=>t[3]>=1&&t[3]<=3&&t[2]>=2);take('pool',t=>t[3]>=2&&t[3]<=4&&t[2]>=2);}
};
function placeFeats(){
  const C=S.c,e=EN[C.key];C.feat=[];if(C.arena){C.feat=arenaOfL(C.arena).feat.map(f=>({...f}));return;}if(!e.mob&&!ARENA[C.key])return; // v0.19: an arena brings its own lamps, pools, coals and rocks
  const cand=[];for(let r=C.az-C.ar;r<=C.az+C.ar;r++)for(let c=C.ax-C.ar;c<=C.ax+C.ar;c++){if(!inArena(c,r)||(c===C.hx&&r===C.hz)||(c===C.fx&&r===C.fz))continue;cand.push([c,r,mdist(c,r,C.hx,C.hz),mdist(c,r,C.fx,C.fz)]);}
  const take=(k,ok)=>{const L=cand.filter(t=>ok(t)&&!C.feat.some(f=>mdist(f.c,f.r,t[0],t[1])<2));if(!L.length)return;const t=L[Math.floor(Math.random()*L.length)];C.feat.push({k,c:t[0],r:t[1]});return true;};
  const between=t=>t[2]+t[3]<=mdist(C.hx,C.hz,C.fx,C.fz)+3;
  if(!e.mob){ARENA[C.key](take,between);return;}
  take('coals',t=>t[2]>=2&&t[3]>=1&&between(t)&&!wetAt(t[0],t[1]));
  if(cand.length>30)take('coals',t=>t[2]>=2&&t[3]>=1&&!wetAt(t[0],t[1]));
  if(Math.random()<.7)take('rock',t=>t[2]>=1&&t[2]<=3&&t[3]>=2&&!wetAt(t[0],t[1]));
  if(Math.random()<.5)take('shard',t=>t[2]>=2&&t[2]<=4&&t[3]>=2);
}
function arrive(){ // v0.15: stepping onto a feature
  treeStep();
  const C=S.c,f=C.feat&&C.feat.find(f=>f.c===C.hx&&f.r===C.hz&&!f.used);if(!f)return;
  if(f.k==='shard'){f.used=true;const h=Math.min(6,S.maxHp-S.hp);S.hp+=h;C.shardB=3;C.log.push('<span class="gold">You take up the ember shard'+(h?': +'+h+' health, and':'. Its warmth runs into your hands:')+' your next blow +3.</span>');sfx('goal');}
  else if(f.k==='rock'){C.log.push('You climb the high rock. Your blows land 25% harder from here.');}
  else if(f.k==='coals'){C.log.push('<span class="bad">You stand in the coals. They will burn you if you end the turn here.</span>');}
}
function groundTurn(){ // v0.15: what the ground does at the end of a round
  const C=S.c;
  if(featAt(C.hx,C.hz)==='coals'&&S.hp>0){const b=burnOnYou();S.hp-=b;C.log.push('The coals burn you for '+b+'.');fx('burn','hero',b);fxT+=200;}
  else if(wetAt(C.hx,C.hz)&&C.pburn>0){C.pburn=0;C.log.push('The water puts out the fire on you.');}
  fireTurn(); // v0.60
  if(C.hp<=0)return;
  if(featAt(C.fx,C.fz)==='coals'&&C.key==='cinder'){if(C.hp<C.maxHp){const h=Math.min(2,C.maxHp-C.hp);C.hp+=h;C.log.push('<span class="bad">Cinder stands in her coals and they feed her: +'+h+'.</span>');fx('kindle','foe');fx('heal','foe',h);fxT+=200;}} // v0.24: her own coals do not burn her, they feed her
  else if(featAt(C.fx,C.fz)==='coals'){const b=Math.max(3,burnOnYou());C.hp=Math.max(0,C.hp-b);C.log.push(C.name+' is in the coals and burns for '+b+'.');fx('burn','foe',b);fxT+=200;}
  if(featAt(C.fx,C.fz)==='pool'&&C.key==='hob'&&C.hp<C.maxHp){const h=Math.min(2,C.maxHp-C.hp);C.hp+=h;C.log.push('<span class="bad">Hob sinks into the pool and drinks: +'+h+'.</span>');fx('tide','foe');fx('heal','foe',h);fxT+=200;}
  if(wetAt(C.fx,C.fz)){if(C.burn>0){C.burn=0;C.log.push('The water puts out its fire.');}if(!C.wet)C.log.push(C.name+' stands in water: soaked. Lightning hits it twice as hard.');C.wet=true;C.soaked=Math.max(C.soaked,1);}else C.wet=false;
}
/* v0.15: first-time tips. Each shows once, the first time you meet the thing it explains: in a fight as a line in the panel, on the map as a toast. */
const dreamNear=()=>{for(let r=S.pz-3;r<=S.pz+3;r++)for(let c=S.px-3;c<=S.px+3;c++)if(inMap(c,r)&&dreamAt(c,r))return true;return false;};
const TIPS={
 read:{on:'combat',when:()=>EN[S.c.key].mob&&!EN[S.c.key].champ,text:()=>'<b>Read it:</b> what hurts it goes in your <b>Bestiary</b>.'},
 swap:{on:'combat',when:()=>S.weapons.filter(k=>WPN[k].style===S.style).length>1,text:()=>'Two '+STYLE[S.style].name.toLowerCase()+' weapons: tap <b>'+STYLE[S.style].name+'</b> again to swap. Free.'},
 arena:{on:'combat',when:()=>S.c.feat&&S.c.feat.length,text:()=>FEATKEY[S.c.key]?FEATKEY[S.c.key].all:'The ground fights: '+[...new Set(S.c.feat.map(f=>f.k))].map(k=>FEAT[k].tip).join(' ')},
 bossarena:{on:'combat',when:()=>!!S.c.arena,text:()=>'<b>Its own place.</b> You return after.'},
 opening:{on:'combat',when:()=>!!opening(S.style),text:()=>'<b>Opening:</b> this blow lands +'+Math.round((openMult(S.style)-1)*100)+'%. High ground and a charge add to it.'}, // v0.23. v0.24: Openings never stack
 burning:{on:'combat',when:()=>S.c.pburn>0,text:()=>'On fire: step into <b>water</b>, or drink a potion.'},
 hunt:{on:'combat',when:()=>S.c.hunt>0,text:()=>'<b>Hunted:</b> keep away and it comes faster, harder.'},
 satchel:{on:'combat',when:()=>brewCount()>0,text:()=>'A brew is in your <b>Satchel</b>. Using it takes your turn.'},
 talent:{on:'map',when:()=>S.tp>0,text:()=>'You have a <b>talent point</b>. Tap <b>Kit</b>, then Talents.'},
 seal:{on:'map',when:()=>sealsDone()>=1,text:()=>'A seal is broken and its skill is yours: see it in the <b>Kit</b>. Every demigod skill opens new ground too.'},
 dream:{on:'map',when:()=>S.L==='s'&&dreamNear(),text:()=>'Purple ground is <b>Oruun\'s dream</b>. Monsters in it hit harder and it gnaws at you. Lit Emberlights push it back.'},
 mats:{on:'map',when:()=>Object.values(S.mats||{}).reduce((a,n)=>a+n,0)>=3,text:()=>'You carry what monsters leave. <b>Wenna</b> in Emberfall brews it into flasks, nets and potions.'},
 night:{on:'map',when:()=>night(),text:()=>'<b>Night.</b> Monsters see further in the dark. Lit Emberlights keep you safe.'}
};
function nextTip(on){if(!S.flags)return null;for(const k in TIPS){const T=TIPS[k];if(T.on!==on||S.flags['tip_'+k])continue;let ok=false;try{ok=!!T.when();}catch(e){}if(ok){S.flags['tip_'+k]=1;const text=T.text();(S.flags.tipt=S.flags.tipt||{})[k]=text;return {k,text};}}return null;} // v0.19: every tip seen is kept for the Journal
const MULT={hit:1,heavy:1.8,undertow:1,toll:3,storm:2,kindle:.6,pin:1.2,web:.5,quake:2.2};
const burnOnYou=()=>3+band();
const pattern=c=>EN[c.key].boss?PHASE[c.phase].pat:c.pat||EN[c.key].pat;
function intent(){
  const c=S.c,e=EN[c.key],p=pattern(c),raw=p[c.i%p.length],echo=raw==='echo',t=echo?(c.lastT||'hit'):raw,m=echo?(c.key==='twin'&&c.arena?2:1.5):1; // v0.25: in its own quarry the echo comes back twice as loud, unless a pillar takes it
  const style=e.boss?PHASE[c.phase].style:((e.ms&&e.ms[t])||e.style);
  const ch=(c.foeCharge&&MULT[t]?1.5:1)*(1+.2*(c.hunt||0));
  const D=Math.max(1,Math.round(c.atk*(MULT[t]||0)*m*ch*tri(style,S.style)*gearTake(style,HITTYPE[t]))-S.def);
  let dmg=MULT[t]?D:0,label;
  if(t==='brace')label='Bracing: +4 defense until the next move';
  else if(t==='veil')label='Dust Veil: your next blow misses'+(c.feat&&c.feat.some(f=>f.k==='lamp')?', but not by a lamp':'');
  else if(t==='briar'&&c.key==='brakka')label=c.feat&&c.feat.some(f=>f.k==='hedge')?'Goes to his hedge for thorns: melee costs you 6'+(hedgeBy(c.hx,c.hz)?' <span class="bad">· the wall by you will lash</span>':''):'Reaches for a hedge: none left';
  else if(t==='briar')label='Briar Coat: melee blows on him cost you 6 health until it wears off';
  else if(t==='charge')label=e.words?e.words.charge:'Raises the bell. Something heavy is coming';
  else if(t==='sleep')label='Dream: you fall asleep and he acts twice';
  else if(t==='riposte')label='Riposte: if you strike him in melee, he answers twice as hard'+(c.key==='rust'&&c.arena?(colourIn()?(c.colourwise?' <span class="bad">· he will cut your standard down</span>':' <span class="good">· not under his colours</span>'):(S.style!=='melee'?' · <span class="bad">shield up, +4, then he comes on</span>':' · shield up, +4')):''); // v0.32
  else if(t==='prism'){label=prismReads()?'Mirror: half your blow back, and your <b>'+STYLE[prismSt()].name.toLowerCase()+'</b> caught'+(paneBy()?' <span class="good">· glass takes it</span>':' · Guard: none back'):'Prism: your magic will be thrown back at you for two turns';if(prismReads()&&!paneBy())dmg=Math.max(1,Math.round((strikeBase()+1)*.5));}
  else if(t==='undertow')label='Undertow for '+D+', and he heals half as much again';
  else if(t==='toll')label=(e.words?'The spade falls for ':'Toll for ')+D+(tollFar()?(ropeBy()?(byLamp(ropeBy(),c.fx,c.fz)?'. <span class="bad">He holds the rope by you</span>':c.rung?'. <span class="gold">Rope by you: he will go for it</span>':'. <span class="good">The rope by you answers it</span>'):'. It carries 2 tiles here'):'. A guard barely slows it');
  else if(t==='storm')label='Stormcall for '+D+(hasT('arcana3n')?'. <span class="good">Your spell shield holds it: guard</span>':'. It goes straight through a guard');
  else if(t==='kindle')label='Kindle for '+D+', and you burn for '+burnOnYou()+' a turn';
  else if(t==='pin')label='Pinning shot for '+D+': no style change next turn'+(reedsIn()&&S.c.key==='corve'?' <span class="good">· reeds hide you</span>':''); // v0.26
  else if(t==='web')label='Web for '+D+(shaftIn()?' <span class="good">· the daylight burns it</span>':': your skills are bound next turn, all but fire'); // v0.30
  else if(t==='quake')label='Quake for '+D+'. Dust will not save you; a guard will'+(flagIn()?(S.c.rootwise?' <span class="bad">· his roots reach round the stone</span>':' <span class="good">· the stone holds</span>'):''); // v0.31
  else if(t==='heavy')label='Heavy blow for '+D+(hedgeBy(c.hx,c.hz)?' <span class="good">· the hedge takes half</span>':'');
  else label='Attack for '+D;
  if(echo)label='Echo: '+label.charAt(0).toLowerCase()+label.slice(1)+', again and harder';
  if(echo&&c.key==='twin'&&c.feat&&c.feat.some(f=>f.k==='pillar'))label+=pillarBy()?'. <span class="good">The pillar beside you takes it</span>':'. A pillar would take it'; // v0.25
  if(ch>1)label+=' (charging)';
  return {t,raw,dmg,label,style,sig:!!SIG[raw]};
}
/* ---------- fighting on the tiles: range, sight, high ground, movement ---------- */
const RANGE={melee:[1,1],ranged:[1,5],magic:[1,4]};
const SKRANGE={undertow:4,kindle:4,storm:5,snare:5,quake:3};
const BLOCKS_SIGHT='#tpahcMKoGx';
const tileH=(L,c,r)=>(typeof HG!=='undefined'&&HG[L])?HG[L][kAt(c,r)]:0;
const mdist=(a,b,c2,d)=>Math.abs(a-c2)+Math.abs(b-d);
function sight(L,x0,y0,x1,y1){ // Bresenham line; the two end tiles never block
  let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx+dy,x=x0,y=y0;
  for(let n=0;n<64;n++){const e2=2*err;if(e2>=dy){err+=dy;x+=sx;}if(e2<=dx){err+=dx;y+=sy;}if(x===x1&&y===y1)return true;const f=featAt(x,y);if(BLOCKS_SIGHT.includes(tileAt(L,x,y))||f==='pillar'||f==='hedge'||f==='cairn'&&tileAt(L,x0,y0)!=='='&&tileAt(L,x1,y1)!=='=')return false;} // v0.29: from a ledge you see over a storm cairn
  return true;
}
const cMove=()=>3+(worn('stormmantle')?1:0)-(worn('cairnplate')?1:0)-(hasT('mightk1')?1:0)+gearLegs();
const foeSpd=()=>{const e=EN[S.c.key],h=(S.c.hunt||0)-(S.c.slow>0?1:0)-(S.c.soaked>0&&hasT('arcana2n')?1:0);if(e.mob)return Math.max(1,e.spd+(S.c.tr?TEMPER[S.c.tr].spd:0)+h);const st=e.boss?PHASE[S.c.phase].style:e.style;return Math.max(1,(st==='melee'?4:e.boss?2:3)+h);}; // v0.18: a sling stagger costs it a tile
const hunts=()=>!!EN[S.c.key].champ; // v0.16: crowned champions will not be kited (v0.19: champions only; demigods fight in their own way)
const dist=()=>mdist(S.c.hx,S.c.hz,S.c.fx,S.c.fz);
function inArena(c,r){
  const C=S.c,L=S.L;if(Math.max(Math.abs(c-C.ax),Math.abs(r-C.az))>C.ar||!passable(L,c,r)||'v^'.includes(tileAt(L,c,r)))return false;
  const id=siteAt(L,c,r);if(id!==undefined&&id>0&&!S.cleared[id]&&id!==C.node)return false;
  if(C.feat&&C.feat.some(f=>(f.k==='lamp'||f.k==='pillar'||f.k==='hedge'||f.k==='rope'||f.k==='cairn'||f.k==='pane')&&f.c===c&&f.r===r))return false; // v0.16: a lamp post stands in the way (v0.25: and an echo pillar)
  return !S.mobs.some((m,i)=>m.alive&&m.L===L&&m.c===c&&m.r===r&&i!==C.mob);
}
function cReach(){ // tiles you can step to this turn in a fight
  const C=S.c,L=S.L,d={},prev={},st=kAt(C.hx,C.hz),bk=[[st]];d[st]=0;
  for(let cost=0;cost<bk.length;cost++){const b=bk[cost];if(!b)continue;
    for(const k of b){if(d[k]!==cost)continue;const c=kC(k),r=kR(k);
      for(const [a,bb] of DIRS4){const cc=c+a,rr=r+bb,n=kAt(cc,rr);if((cc===C.fx&&rr===C.fz)||!inArena(cc,rr))continue;
        const nc=cost+stepCost(L,cc,rr);if(nc>C.ap||(n in d&&d[n]<=nc))continue;d[n]=nc;prev[n]=k;(bk[nc]||(bk[nc]=[])).push(n);}}}
  return {d,prev};
}
function approachTile(kind){ // v0.09: the nearest tile you can step to this turn from which you can strike (archers avoid point-blank)
  const C=S.c;if(!C||!canHit(kind))return -1;const R=cReach(),rng=weapon().style==='ranged';let best=-1,bc=1e9;
  for(const k in R.d){const c=kC(k),r=kR(k);if(canHit(kind,c,r))continue;const fk=featAt(c,r),cost=R.d[k]+(rng&&mdist(c,r,C.fx,C.fz)<=1?10:0)-(rng?mdist(c,r,C.fx,C.fz)*.01:0)+(fk==='coals'?8:fk==='rock'?-1.5:fk==='shard'?-1.5:0);if(cost<bc){bc=cost;best=+k;}}
  return best;
}
function stepIn(){ // walk to the nearest striking tile before a Strike that is out of reach
  const C=S.c;if(!C||!canHit('strike'))return true;const k=approachTile('strike');if(k<0)return false;
  C.ap-=cReach().d[k];C.hx=kC(k);C.hz=kR(k);sfx('st_'+groundOf(S.L,C.hx,C.hz));fx('hmove','hero',[C.hx,C.hz]);fxT+=280;arrive();return true;
}
function canHit(kind,hx,hz){ // '' if you can use this from (hx,hz), otherwise why not
  const C=S.c;hx=hx??C.hx;hz=hz??C.hz;const d=mdist(hx,hz,C.fx,C.fz);let hi;
  if(kind==='strike'&&weapon().style==='ranged'&&hasT('vigilk0')&&mvd(hx,hz))return 'Overwatch: no shot on a turn you moved';
  if(kind==='strike')hi=RANGE[weapon().style][1];else if(SKRANGE[kind])hi=SKRANGE[kind];else if(BREW[kind]&&BREW[kind].range)hi=BREW[kind].range;else return '';
  if(d>hi)return 'Out of range: '+d+' tiles away, reach '+hi;
  if(d>1&&!sight(S.L,hx,hz,C.fx,C.fz))return 'Something blocks your line of sight';
  return '';
}
const posMult=style=>{const C=S.c;if(!C)return 1;let m=1;if(style==='ranged'&&dist()<=1)m*=.5;if(style!=='melee'&&tileH(S.L,C.hx,C.hz)>=tileH(S.L,C.fx,C.fz)+.5)m*=1.2;if(featAt(C.hx,C.hz)==='rock')m*=1.25;return m;}; // v0.23: shown as one bonus, high ground (numbers as v0.22)
const needsRange=t=>!!MULT[t]||t==='sleep';
const foeReach=st=>st==='melee'?1:st==='ranged'?5:4;
const foeCanHit=(st,fx,fz)=>{const C=S.c,d=mdist(fx,fz,C.hx,C.hz);return d>=1&&d<=foeReach(st)&&(d<=1||sight(S.L,fx,fz,C.hx,C.hz));};
function dartOff(){ // v0.33: a Swift one bites and darts up to two tiles off, away from you. A net or a snare holds it
  const C=S.c,d={},q=[[C.fx,C.fz]];d[kAt(C.fx,C.fz)]=0;
  while(q.length){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>=2)continue;for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||(cc===C.hx&&rr===C.hz)||!inArena(cc,rr))continue;d[n]=d[k]+1;q.push([cc,rr]);}}
  let best=null,bd=1;for(const k in d){const c=kC(k),r=kR(k),dd=mdist(c,r,C.hx,C.hz)-(featAt(c,r)==='coals'?5:0);if(dd>bd){bd=dd;best=+k;}}
  if(best===null)return false;fxT+=160;C.fx=kC(best);C.fz=kR(best);fx('fmove','foe',[C.fx,C.fz]);fxT+=300;fx('mark','foe','darts');C.log.push('It darts off out of reach.');return true;}
function foeMove(it){ // brutes close in; archers and casters keep a few tiles away
  const C=S.c,L=S.L,st=it.style,pref=st==='melee'?1:3,cur=mdist(C.fx,C.fz,C.hx,C.hz);
  const feed=FEED[C.key],wantPool=!!feed&&C.hp<C.maxHp&&featAt(C.fx,C.fz)!==feed&&C.feat&&C.feat.some(f=>f.k===feed&&!f.used&&!(f.c===C.hx&&f.r===C.hz)&&mdist(f.c,f.r,C.fx,C.fz)<=foeSpd()); // v0.16: Hob goes for his pools. v0.24: Cinder for her coals
  const coat=C.key==='brakka'&&it.t==='briar'&&C.feat&&C.feat.some(f=>f.k==='hedge');if(coat&&hedgeBy(C.fx,C.fz))return false; // v0.27: Brakka goes back to his hedge for every new coat
  const lampW=C.key==='vessa'&&it.t!=='veil'&&C.feat&&C.feat.some(f=>f.k==='lamp'),atLamp=(c,r)=>C.feat.some(f=>f.k==='lamp'&&byLamp(f,c,r)); // v0.27: a moth goes to the light: Vessa drifts back to a lamp to strike
  const perch=C.key==='skarn'&&!!C.arena; // v0.29 (answer 50): in his perch Skarn takes a ledge to see over the cairns
  const hold=C.key==='aldous'&&it.t==='toll'&&C.arena&&C.rung?ropeBy():null,far2=it.t==='toll'&&tollFar(); // v0.28 (answer 50): once a rope has rung him, Aldous goes to put a hand on the rope beside you
  if((foeCanHit(st,C.fx,C.fz)||far2&&cur<=2)&&(st==='melee'||cur>=2)&&!wantPool&&!coat&&!(lampW&&!atLamp(C.fx,C.fz))&&!(hold&&!byLamp(hold,C.fx,C.fz)))return false;
  if(C.rooted>0)return false;
  const d={},q=[[C.fx,C.fz]];d[kAt(C.fx,C.fz)]=0;
  while(q.length){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>=foeSpd())continue;
    for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||(cc===C.hx&&rr===C.hz)||!inArena(cc,rr))continue;d[n]=d[k]+1;q.push([cc,rr]);}}
  let best=null,bs=1e9;const pd=pathFrom(); // v0.34 (answer 69): walk round walls, not into them
  for(const k in d){const c=kC(k),r=kR(k),dd=mdist(c,r,C.hx,C.hz),hit=foeCanHit(st,c,r)||far2&&dd<=2;
    const score=(featAt(c,r)==='coals'&&feed!=='coals'?40:0)+(wantPool&&featAt(c,r)===feed?-6:0)+(lampW&&!atLamp(c,r)?9:0)+(coat&&hedgeBy(c,r)?-5000+d[k]*20:0)+(hold&&!byLamp(hold,c,r)?30:0)+(perch&&hit&&tileAt(L,c,r)==='='?-8:0)+(hit?(st!=='melee'&&dd<2?50:0)+d[k]*2+Math.abs(dd-pref):1000+(pd[k]??dd+30)*10+d[k]);
    if(score<bs){bs=score;best=+k;}}
  if(best===null||best===kAt(C.fx,C.fz))return false;
  const was=tileAt(L,C.fx,C.fz);C.fx=kC(best);C.fz=kR(best);fx('fmove','foe',[C.fx,C.fz]);fxT+=340;
  if(perch&&was!=='='&&tileAt(L,C.fx,C.fz)==='='){C.log.push('<span class="bad">He takes the high ledge.</span> From up there he sees over the cairns.');fx('mark','foe','perch');fxT+=200;}
  return true;
}
const foeStyle=()=>intent().style;
const weapon=()=>WPN[S.wield[S.style]];
const fbody=()=>EN[S.c.key].body;
const mult=(style,type)=>tri(style,foeStyle())*bodyMult(type,fbody())*posMult(style);
const nightRing=st=>st==='ranged'&&worn('r_grey')&&(night()||S.L==='d')?3:0;
// v0.20: the web's rules on a strike. Ember edge (b3) and Spellbound arrows (s4) pick the better damage type; Spell arrow (x3) pierces
const strikeType=w=>{const b=fbody();let ty=wtype(w,b);const alt=w.style==='melee'&&hasT('wrath1n')?'fire':w.style==='ranged'&&hasT('vigil1n')&&S.wield.magic?WPN[S.wield.magic].type:null;
  if(alt&&bodyMult(alt,b)>bodyMult(ty,b))ty=alt;return ty;};
const strikeBase=()=>{const c=S.c,w=weapon();return Math.max(1,S.atk+w.pow+wmAtk(w)+styleBonus(w.style)+nightRing(w.style)+(c.poise?4:0)+(c.shardB||0)-(c.def+(w.pierce||w.breaker||w.style==='ranged'&&hasT('craft1n')&&dist()>=4?0:c.brace)));};
const strikeEst=()=>{const c=S.c,w=weapon();return Math.max(1,Math.round((strikeBase()+1)*mult(w.style,strikeType(w))*crackM(w.style,strikeType(w))*(c.charge?1.5:1)*(opening(w.style)?openMult(w.style):1)*capMult(w.style)*treeMult(w.style,strikeType(w))))+(c.snared>0?3:0);};
const capMult=st=>S.c&&S.c.rally?2:1; /* v0.24: the two keystone rules: Unbroken's rally, Deadeye's range */ // v0.17: Unbroken's rally (a keystone rule of the web). v0.23: Deadeye is an Opening now
const bellDmg=()=>Math.max(1,Math.round((S.atk*2+8)*pot()*bodyMult('crush',fbody())));
const tideDmg=()=>Math.max(1,Math.round(((S.atk+4)*pot()-(S.c.def+S.c.brace))*mult('magic','water')*treeMult('magic','water')));
const stormDmg=()=>Math.max(1,Math.round(((S.atk+6)*pot()-S.c.def)*mult('magic','air')*treeMult('magic','air')))*(S.c.soaked>0?2:1);
const quakeDmg=()=>Math.max(1,Math.round(((S.atk+8)*pot()-S.c.def)*mult('magic','earth')*treeMult('magic','earth')))*(S.c.brace?2:1);
const burnDmg=()=>Math.max(1,Math.round(4*pot()*bodyMult('fire',fbody())))+tcnt('fire');
const boomDmg=()=>Math.max(1,Math.round(12*pot()*bodyMult('fire',fbody())));
const riposteDmg=()=>{const w=WPN[S.wield.melee];return Math.max(1,Math.round(Math.max(1,S.atk+w.pow+styleBonus('melee')-S.c.def)*2*tri('melee',foeStyle())*bodyMult(w.type,fbody())));};
function douse(){const c=S.c;if(!c||c.key!=='cinder'||!c.feat)return;const f=c.feat.find(f=>f.k==='coals'&&!f.used&&f.c===c.fx&&f.r===c.fz);if(!f)return; // v0.24: water on Cinder while she stands in a coal puts that coal out
  f.used=true;c.log.push('<span class="gold">Steam bursts up round her feet: that coal is out.</span>');fx('douse','foe');}
function wpnRule(w,braced){ // v0.18: what each smith weapon does beyond its damage type
  const c=S.c;
  if(w.breaker){if(braced){c.log.push('<span class="gold">Breaker:</span> the hammer goes through its guard and smashes it.');fx('guardbreak','foe');fxT+=200;}
    if(c.shell>0){c.shell--;c.def--;c.log.push('<span class="gold">Breaker:</span> a second plate goes. '+(c.shell?c.shell+' left.':'Its shell is gone.'));fx('crack','foe',c.shell);fxT+=200;}}
  if((w.stagger||wmarkOf(keyOfWpn(w))==='weighted')&&!(c.slow>0)){c.slow=1;c.log.push('<span class="gold">'+(w.stagger?'Stagger:':'Weighted:')+'</span> it reels and will move 1 tile less.');fx('stagger','foe');} // v0.26: a Weighted mark staggers too
  if(w.soak)douse();
  if(w.soak){c.soaked=Math.max(c.soaked,2);if(c.burn>0){c.burn=0;c.log.push('Steam hisses off it: the fire on it goes out.');}else c.log.push('<span class="calm">It is soaked: lightning does double.</span>');}
}
const SETS={
 hunt:{name:"Huntsman's set",pieces:['huntcloak','r_grey'],text:'Still hunter (Ranger only): when you Aim, you also mend 3.'}}; // v0.33 (answer 7): a second set, from a demigod (Corve) and a champion (Old Greywing); armour stays free
const oldFlame=()=>worn('lantern')&&!!S.quests&&!!S.quests.lamp&&S.quests.lamp.st===9; // v0.89
const setOn=k=>SETS[k].pieces.every(worn);
const setLine=k=>{const I=ITEM[k],X=I&&I.set&&SETS[I.set];if(!X)return '';const n=X.pieces.filter(worn).length;return ' <span class="setl'+(n===X.pieces.length?' on':'')+'">'+X.name+' ('+n+' of '+X.pieces.length+' worn): '+X.text+'</span>';};
function strikeFoe(d,msg,o){
  const c=S.c;o=o||{};
  if(!o.ranged){fx('lunge','hero');if(o.touch)fx('slash','foe',wtype(weapon(),fbody()));}
  {const hs=o.magic?'magic':o.touch?'melee':o.ranged&&!o.sure?'ranged':''; // v0.33: what style this blow is, for her prism
   if(prismHits(hs)){const pn=paneBy();
    if(pn){pn.k='pane0';o.tag=o.tag||'glass';c.log.push('<span class="gold">The pane beside you catches the light</span> and bursts. Your blow goes through.');fx('shatter','hero',[pn.c,pn.r]);fxT+=260;}
    else{d=Math.max(1,Math.round(d/(c.xtra||1)));/* v0.85: a mirror gives back an ordinary shot, never the pin's or the prey's doubling */S.hp-=d;c.log.push('The glass throws it back at you for '+d+'.');if(prismReads())fx('mark','foe','mirror');fx('hit','hero',d);return;}}}
  if(c.veil&&!o.sure&&lampLit()){c.veil=false;c.log.push('<span class="gold">Lamplight burns her dust away. Your blow finds her.</span>');o.tag=o.tag||'lamplight';}
  c.veilMiss=false;
  if(c.veil&&!o.sure){c.veil=false;c.veilMiss=true;c.log.push('Your blow passes through a cloud of wing-dust.');fx('miss','foe');}
  else{
    let tag=o.tag||'';
    if(c.ambush){c.ambush=false;if(!o.opened){d=Math.round(d*OPEN);c.log.push('<span class="gold">Opening: +50%</span>, out of the dust.');tag='opening';}} // v0.23: a skill can spend the Opening too
    if(c.snared>0)d+=3;
    c.hp=Math.max(0,c.hp-d);c.lastBlow=(c.lastBlow||0)+d/(c.xtra||1);c.log.push(msg.replace('#',d));fx(o.fx||'hit','foe',d);if(tag)FXQ[FXQ.length-1].tag=tag;
    gearHit();
    if(c.shell>0&&c.hp>0){c.shell--;c.def--;c.log.push(c.shell?'A plate cracks off its shell: '+c.shell+' left.':'The last plate falls. Its shell is gone.');fxT+=320;fx('crack','foe',c.shell);}
  }
  if(c.briar>0&&o.touch){S.hp-=c.thorn;c.log.push('The thorns tear you for '+c.thorn+'.');fx('hit','hero',c.thorn);}
}
function gift(g){
  const c=S.c;
  if(g==='veil'){c.pveil=true;c.ambush=true;c.log.push('You shake out a veil of wing-dust.');fx('dust','hero');
    if(c.burn>0){c.burn=0;fxT+=200;strikeFoe(boomDmg(),'The dust catches. The fire goes up all at once for #.',{sure:true,ranged:true,fx:'boom'});}}
  else if(g==='toll'){c.bell=true;c.log.push('You raise the bell over your head.');fx('bellup','hero');}
  else if(g==='undertow'){fx('shoot','hero','water');fxT+=230;const before=c.hp;strikeFoe(tideDmg(),'You drag the life out of it for #.',{ranged:true,magic:true});const dealt=before-c.hp,h=Math.min(Math.ceil(dealt*.6),S.maxHp-S.hp);
    if(dealt>0){c.soaked=3;fx('tide','hero');douse();}if(h>0){S.hp+=h;c.log.push('You recover '+h+'. It is soaked.');fx('heal','hero',h);}}
  else if(g==='storm'){const wet=c.soaked>0,d=stormDmg();if(wet&&!c.prism){c.soaked=0;c.log.push('The water on it carries the charge.');}
    strikeFoe(d,'Lightning finds it for #.',{sure:true,ranged:true,magic:true,fx:'storm'});}
  else if(g==='kindle'){fx('shoot','hero','fire');fxT+=230;if(c.prism>0){strikeFoe(burnDmg()*2,'',{ranged:true,magic:true});}else{c.burn=3;c.burnDmg=burnDmg();c.log.push('You set it burning.');fx('kindle','foe');}}
  else if(g==='riposte'){c.pripo=true;c.log.push('You settle into a counter-guard.');fx('guard','hero');}
  else if(g==='snare'){fx('shoot','hero','silk');fxT+=230;c.snared=3;c.veil=false;c.brace=0;c.log.push('Silk lashes round it. It is snared, and stripped of any guard.');fx('web','foe');}
  else if(g==='quake'){const d=quakeDmg();c.brace=0;c.briar=0;strikeFoe(d,'The ground comes up under it for #.',{sure:true,ranged:true,magic:true,fx:'boom'});}
}
function playerAct(a,v){
  const c=S.c;if(!c)return;if(!c.t0)treeStart();fxT=0;c.hv=c.pn=c.bt=0;if(isMove(a)&&(!ownsMove(a)||moveWhy(a)))return;if(a==='heavy'){if(!heavyOk())return;c.hv=1;a='strike';}else if(a==='pin'){if(!pinOk())return;c.pn=1;a='strike';}else if(a==='burst'){if(!burstOk())return;c.bt=1;a='strike';} // v0.40: the Warrior's Heavy (classes.js)
  if(a==='retreat'){
    if(S.woke||EN[c.key].boss)return;
    const it=intent(),hit=it.dmg&&foeCanHit(it.style,c.fx,c.fz)?it.dmg:0;S.hp-=hit;S.c=null;
    if(c.arena){S.px=c.hx;S.pz=c.hz;arenaOut(c.retL,c.ret[0],c.ret[1]);}else if(c.mob<0){S.px=S.prev[0];S.pz=S.prev[1];}else{S.px=c.hx;S.pz=c.hz;const m=S.mobs[c.mob];m.c=c.fx;m.r=c.fz;}
    if(S.hp<=0)return defeat();
    return notice('You back away',hit?'You are caught for '+hit+' as you go.':'You get clear.','map');}
  if(a==='potion'&&(S.potions<1||S.hp>=S.maxHp&&!(c.pburn>0||c.webbed>0||c.pinned>0)))return; // v0.21: a potion also puts out fire and shakes off silk
  if(a==='name'){if(c.named||fragsFound()<6||!EN[c.key].boss)return;}
  const P=POW[a];
  if(P){if(silkHolds(a)||!S.equip.includes(a)||c.cd[a]>0||(a==='toll'&&c.bell)||(P.style&&P.style!==S.style))return;
    if(a==='echo'&&(!c.last||(c.last==='toll'&&c.bell)))return;}
  else if(a==='brew'){const B=BREW[v];if(!B||!B.fight||!(S.brews[v]>0)||(B.range&&canHit(v)))return;}
  else if(!['strike','guard','potion','name'].includes(a)&&!isMove(a))return;
  if((a==='strike'||SKRANGE[a])&&canHit(a))return;
  c.bag=false;
  if(c.bell&&a!=='toll'&&!(a==='echo'&&c.last==='toll')){
    c.bell=false;fx('bell','foe');fxT+=260;
    strikeFoe(bellDmg(),'The bell falls for #.',{sure:true,ranged:true});
    if(c.snared>0&&c.hp>0){c.stun=true;c.log.push('Snared, it cannot get clear. It is stunned.');fx('stun','foe');}
    if(c.hp<=0)return win();fxT+=420;}
  if(isMove(a))doMove(a);
  else if(a==='strike'){const w=weapon(),ty=strikeType(w),m=mult(w.style,ty)*crackM(w.style,ty),braced=c.brace>0,wm=treeMult(w.style,ty),bs=w.style==='melee'&&hasT('guile1n')&&held(),sg=w.style==='magic'&&c.sigil,sb=w.style==='ranged'&&hasT('vigil1n')&&ty!==wtype(w,fbody()),was={burn:c.burn>0,hv:c.hv,pn:c.pn,bt:c.bt,op:opening(w.style)};
    if(c.hv)heavyUp();if(c.pn)pinUp();if(c.bt)burstUp();fx('windup','hero',w.style);fxT+=170; // v0.09: a beat of anticipation: the axe goes back, the bow draws, the rod gathers light
    { // v0.26: a reed bed on Corve's isle hides you once, either way round: his shot loses you, or you shoot out of it and he never saw you coming
      const rb=c.key==='corve'?reedsIn():null;
      if(rb&&!c.ambush){rb.k='trodden';c.ambush=true;c.log.push('<span class="gold">Out of the reeds.</span> He is watching the water; you come at him from somewhere else.');fx('mark','hero','opening');} }
    if(w.style==='melee'&&c.riposte&&c.key==='rust'&&!c.colourwise&&colourIn()){const cl=colourIn();c.riposte=false;c.brace=0;c.colourwise=true;cl.k='colours0'; // v0.32: he will not cut at his own colours, once
      c.log.push('<span class="gold">He sees his own colours over you</span> and checks his blade. Yours goes in. Then he looks closer, and cuts the standard down.');fx('mark','foe','colours');fxT+=320;}
    if(w.style==='melee'&&c.riposte){const back=Math.round(Math.max(1,S.atk+w.pow-S.def)*1.5);c.riposte=false;S.hp-=back;fx('lunge','hero');fxT+=200;fx('block','foe');fx('hit','hero',back);
      c.log.push('He catches your blade and answers it: '+back+' damage to you.');}
    else{
      if(w.style!=='melee'){fx('shoot','hero',w.style==='ranged'?(ty==='crush'?'stone':'arrow'):ty);fxT+=230;}
      learnBody(c.key,ty);const op=opening(w.style),om=op?openMult(w.style):1,hg=highGround(w.style),ra=c.rally,de=w.style==='ranged'&&hasT('craftk0')&&dist()>=4;let d=Math.max(1,Math.round((strikeBase()+rnd(0,2))*m*(c.charge?1.5:1)*om*capMult(w.style)*wm*heavyM()));c.burstD=d;const tag=c.hv?'heavy':ra?'rally':op?'opening':de?'deadeye':c.charge?'charge':hg?'high':bs?'backstab':sg?'sigil':sb?'spellbound':m>=1.5?'weak':m<=.6?'resist':'';/* v0.23: the four bonuses tag first */c.charge=false;c.struck=true;c.shardB=0;c.lastSt=w.style;if(ra)c.rally=false;
      const how=(c.hv?' <span class="gold">Heavy: ×'+HEAVY.mult+'.</span>':'')+(bs?' <span class="gold">Backstab: +50%.</span>':'')+(sg?' <span class="gold">Sigil: +30%.</span>':'')+(sb?' <span class="gold">Spell arrow: it carries '+ty+'.</span>':'')+(op?' <span class="gold">Opening: +'+Math.round((om-1)*100)+'%, '+OPENWHY[op]+'.</span>':'')+(c.charge?' <span class="gold">Charge: +50%.</span>':'')+(ra?' <span class="gold">Unbroken: double.</span>':'')+(de?' <span class="gold">Deadeye: +50%.</span>':'')+(m>=1.5?' It is weak to '+ty+'.':m<=.6?' It barely notices.':'')+(w.style==='ranged'&&dist()<=1?' Point-blank: half power.':'')+(hg?' <span class="gold">High ground.</span>':'');
      if(w.style==='ranged'){if(op==='aim')c.waim=1;c.aim=0;}if(op==='prey')c.prey=0;c.xtra=(c.pn?PIN.mult:1)*(op==='prey'?PIN.prey:1);strikeFoe(d,(c.poise?'You strike from your guard for #.':w.style==='ranged'?'Your shot lands for #.':w.style==='magic'?'Your '+ty+' lands for #.':'You strike for #.')+how,{touch:w.style==='melee',ranged:w.style!=='melee',magic:w.style==='magic',tag,opened:!!op});c.xtra=1;c.poise=false;heavyAfter();pinAfter();burstAfter();treeStruck(w,ty,w.style==='ranged',was);
      if(w.snare&&c.hp>0)c.snared=Math.max(c.snared,2);
      if(!c.veilMiss&&c.hp>0){wpnRule(w,braced);if(c.waim)wardAim();}c.waim=0; // v0.39: the warden's bow-ring
      if(!c.veilMiss&&c.hp>0&&ty==='fire')burnHedge();
      if(!c.veilMiss&&c.hp>0&&w.style==='ranged'&&hasT('vigil2n')&&!c.sigil){c.sigil=true;c.log.push('<span class="gold">First seal:</span> a sigil burns on it. Your magic on it lands 30% harder.');fx('mark','foe','sigil');}
      if(!c.veilMiss&&c.hp>0&&sb){if(ty==='fire'){c.burn=Math.max(c.burn,2);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());fx('kindle','foe');}else if(ty==='water')c.soaked=Math.max(c.soaked,2);}
      if(!c.veilMiss&&c.hp>0&&oldFlame()&&!c.kindled){c.kindled=true;c.burn=Math.max(c.burn,2);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());c.log.push('<span class="gold">Ysolde\'s lantern:</span> the old flame catches on it.');fx('kindle','foe');}
    }}
  else if(a==='guard'){c.lastSt=null;c.guard=true;if(c.heat){c.heat=0;c.log.push('Your blade cools while you guard.');}const gw=guardWay();
    if(gw==='aim'){c.aim=2;c.log.push('You raise your guard and draw a bead. Your next shot is an Opening.');fx('guard','hero');fx('mark','hero','aim');
      if(S.cls==='ranger'&&setOn('hunt')){const h=Math.min(3,S.maxHp-S.hp);if(h>0){S.hp+=h;c.log.push('<span class="gold">Still hunter:</span> you breathe, and mend '+h+'.');fx('heal','hero',h);}}} // v0.32: the Ranger aims. v0.33: the Huntsman's set
    else{c.poise=true;c.stand=gw==='stand';c.log.push(gw==='stand'?'You plant your feet, axe up. A blow that lands gets an answer; your next strike +4.':'You raise your guard. Your next strike gains +4.');fx('guard','hero');if(gw==='stand')fx('mark','hero','plant');}}
  else if(a==='potion'){c.lastSt=null;S.potions--;const h=Math.min(Math.round(potHeal()*(hasT('mightk0')?.5:1)),S.maxHp-S.hp);S.hp+=h;const cl=c.pburn>0||c.webbed>0||c.pinned>0;c.pburn=0;c.webbed=0;c.pinned=0;if(gx('potward'))c.gpot=1;c.log.push('You drink a potion and recover '+h+'.'+(cl?' Everything burning or clinging to you lets go.':''));fx('heal','hero',h);}
  else if(a==='brew'){c.lastSt=null;S.brews[v]--;
    {fx('shoot','hero',v==='flask'?'fire':v==='net'?'silk':'earth');fxT+=230;
      if(v==='flask'){const d=flaskDmg();c.hp=Math.max(0,c.hp-d);c.burn=Math.max(c.burn,2);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());fx('kindle','foe');fx('hit','foe',d);c.log.push('The flask bursts over it for '+d+'. It is burning.');}
      else if(v==='net'){c.rooted=2;c.snared=Math.max(c.snared,3);c.veil=false;fx('web','foe');c.log.push('The net wraps it. It cannot move for 2 turns, and every hit lands +3.');}
      else{c.blind=true;fx('dust','foe');c.log.push('Grit in its eyes. Its next attack will miss.');}}
    sfx('chest');}
  else if(a==='name'){c.named=true;fx('sleep','foe');
    const next=c.phase<4?Math.floor(c.maxHp*(1-c.phase*.25)):c.hp-Math.round(c.maxHp*.15);
    const d=Math.max(1,c.hp-Math.max(next,0));c.hp=Math.max(0,c.hp-d);fx('hit','foe',d);c.stun=true;
    c.log.push('"Anath." He hears it. For a moment he has to be what it names, and it costs him '+d+'. He loses his next move.');}
  else{
    if(a==='echo'){c.log.push('Echo.');fx('echo','hero');fxT+=180;gift(c.last);}
    else{gift(a);c.last=a;if(P.style)c.lastSt=P.style;}
    fx('stir','hero');c.cd[a]=P.cd+1;treeSkill(a);
  }
  if(S.hp<=0){defeat();if(!S.c)return;} // the grave lamp can keep you in the fight
  if(c.hp<=0)return win();
  fxT+=400;enemyAct(false);
}
function enemyAct(again){
  const c=S.c,e=EN[c.key];
  if(c.burn>0){burnHedge();if(c.hp<=0)return win();const b=c.burnDmg;c.burn--;c.hp=Math.max(0,c.hp-b);c.log.push('It burns for '+b+'.');fx('burn','foe',b);if(hasT('arcanak0'))c.burn++;else if(gx('longburn')){if(c.burn===0&&!c.glong){c.glong=1;c.burn=1;}else if(c.burn===0)c.glong=0;}if(c.hp<=0)return win();fxT+=200;}
  if(!again&&treeFoe())return win();
  if(c.bellAt){bellFall();if(S.hp<=0){defeat();if(!S.c)return;}if(c.hp<=0)return win();} // v0.34 (answer 79): the bell he cut comes down
  if(c.omen){omenFall();if(S.hp<=0){defeat();if(!S.c)return;}} // v0.60: what it warned you of
  if(phaseCheck())return endTurn();
  if(c.tr==='frenzied'&&!c.frenzy&&c.hp<=c.maxHp/2){c.frenzy=true;c.atk+=3;c.log.push('<span class="bad">It shrieks and turns savage: +3 attack.</span>');fx('frenzy','foe');fxT+=420;}
  if(c.stun){c.stun=false;c.log.push(c.name+' reels and loses its move.');fx('stun','foe');return endTurn();}
  if(shieldTurn()||fleeTurn()||callTurn())return; // v0.34: a hurt brood monster runs for home; v0.35: or calls its brood; v0.36: or a brood-mate steps in front of it
  const it=intent(),t=it.t;c.brace=0;c.riposte=false;if(c.briar>0)c.briar--;if(c.prism>0)c.prism--;
  {const w0=dist();foeMove(it);if(treeCame(w0))return win();}
  const far=t==='toll'&&tollFar()&&dist()<=2; // v0.28: his toll carries in the belfry
  if(needsRange(t)&&!far&&!foeCanHit(it.style,c.fx,c.fz)&&hunts()&&c.rooted<=0&&(c.hunt||0)<3){c.hunt=(c.hunt||0)+1;c.log.push('<span class="bad">'+c.name+' will not be kept at arm\'s length. It comes on faster and harder: +'+c.hunt+' move, next blow +'+(20*c.hunt)+'%.</span>');fx('frenzy','foe');fxT+=300;c.i--;return endTurn();}
  if(needsRange(t)&&!far&&!foeCanHit(it.style,c.fx,c.fz)){c.log.push(c.name+(c.rooted>0?(c.pinF?' tears at the pin in its foot and stays where it is. Its attack is still coming.':' strains against the net. It cannot reach you.'):dist()>1?' moves to reach you. Its attack is still coming.':' circles you.'));c.i--;return endTurn();}
  if(it.raw==='echo')fx('echo','foe');
  if(t==='brace'){c.brace=4;c.log.push(c.name+' braces.');fx('guard','foe');}
  else if(t==='veil'){c.veil=true;c.log.push(e.boss?'He breathes out dust, the way she did.':'She beats her wings and vanishes in dust.');fx('dust','foe');}
  else if(t==='briar'&&c.key==='brakka'&&!hedgeBy(c.fx,c.fz)){c.log.push('<span class="gold">He reaches for the hedge and there is none.</span> No thorns.');fx('mark','foe','bare');}
  else if(t==='briar'){c.briar=3;c.thorn=6;c.log.push('Thorns stand up all over him.');fx('thorns','foe');
    const lash=hedgeBy(c.hx,c.hz);if(lash){const d=Math.max(1,7+band()-S.def);S.hp-=d;fxT+=260;fx('hedgelash','hero',[[lash.c,lash.r]]);fx('hit','hero',d);c.log.push('<span class="bad">The wall beside you lashes out for '+d+'.</span>');}} // v0.27: his walls are no place to stand while he grows a coat
  else if(t==='charge'){c.log.push(e.words?e.words.chargeLog:'He lifts the bell. It blots out the light.');fx('bellup','foe');}
  else if(t==='riposte'){c.riposte=true;c.log.push(e.boss?'He settles into the Rust Knight\'s guard.':'He settles his guard and waits for your blade.');fx('guard','foe');
    if(c.key==='rust'&&c.arena){c.brace=4;fx('mark','foe','shield'); // v0.32 (answer 50): his shield turns arrows and spells while he waits
      if(S.style!=='melee'){c.foeCharge=true;c.log.push('<span class="bad">No blade comes. He comes on behind the shield:</span> his next blow is charged.');} // and if no blade comes, he stops waiting
      const cl=colourIn();if(cl&&c.colourwise){cl.k='colours0';c.log.push('<span class="bad">He knows that trick now.</span> He cuts the standard over you down first.');fxT+=260;fx('mark','foe','cut');}}}
  else if(t==='prism'){c.prism=3;if(prismReads()){c.prism=2;c.prismSt=c.lastSt||S.style;const mb=mirrorDmg(),pn=mb>0?paneBy():null; // v0.33 (answer 50): she reads you. She shows you your own blow, and catches the weapon you struck with
      if(pn){pn.k='pane0';c.log.push('<span class="gold">The pane beside you takes the light she throws</span>, and bursts.');fx('shatter','hero',[pn.c,pn.r]);fxT+=320;}
      else if(mb>0){S.hp-=mb;c.log.push('<span class="bad">She shows you your own blow</span>: '+mb+' to you.');fx('mark','foe','mirror');fxT+=200;fx('hit','hero',mb);fxT+=200;}
      c.log.push('Light bends around her. <span class="bad">She has caught your '+(WPN[S.wield[c.prismSt]]||{name:STYLE[c.prismSt].name}).name.toLowerCase()+'</span>: it will come back at you.');fx('echo','foe');}
    else{c.prismSt='magic';c.log.push('Light bends around '+(e.boss?'him':'her')+'. Spells will come back to you.');fx('echo','foe');}}
  else if(t==='sleep'&&!again){c.log.push('Your eyes close. You cannot stop them.');fx('sleep','hero');fxT+=620;c.lastT='sleep';c.i++;return enemyAct(true);}
  else if(t==='sleep'){c.log.push('He hums.');}
  else if(t==='toll'&&ropeBy()&&!byLamp(ropeBy(),c.fx,c.fz)){const rp=ropeBy(),d=6+2*band();rp.k='rope0';c.rung=true;c.hp=Math.max(0,c.hp-d);c.foeCharge=false;c.hunt=0; // v0.28: the tower answers his bell
    fx('bellup','foe');fxT+=260;fx('ropebell','foe',[rp.c,rp.r]);fxT+=360;fx('hit','foe',d);
    c.log.push('<span class="gold">You haul on the rope. The great bell answers his</span> and rings him like a cup: '+d+'. His own bell never falls. The rope comes down.');if(c.hp<=0){c.lastT=t;return win();}}
  else{
    let d=it.dmg;c.foeCharge=false;c.hunt=0;
    if(t==='toll'&&ropeBy()){c.log.push('<span class="bad">He has a hand on the rope beside you.</span> It will not ring.');fx('mark','foe','held');fxT+=300;} // v0.28 (answer 50): Aldous holds the rope by you
    fx('windup','foe',it.style);fxT+=300; // v0.09: the foe rears back and glows red before it strikes
    if(t==='toll'){fx('bell','hero');fxT+=260;}else if(t==='storm'){fx('storm','hero');}else if(t==='quake'){fx('boom','hero');}
    else if(it.style!=='melee'||dist()>1){fx('shoot','foe',t==='kindle'?'fire':t==='undertow'?'water':t==='web'?'silk':it.style==='ranged'?'arrow':'dream');fxT+=230;}else fx('lunge','foe');
    const pl=it.raw==='echo'&&c.key==='twin'?pillarBy():null; // v0.25: the stone beside you takes the echo
    if(pl){pl.k='rubble';c.log.push('<span class="gold">The echo slams into the pillar beside you instead.</span> It rings, and cracks.');fx('echoed','hero',[pl.c,pl.r]);fxT+=200;}
    else if(c.blind&&t!=='quake'){c.blind=false;c.mis=1;c.log.push(c.name+' swings blind and misses.');fx('miss','hero');}
    else if(c.pveil&&t!=='quake'){c.pveil=false;c.mis=1;c.log.push('The blow goes through dust where you were standing.');fx('miss','hero');}
    else if((c.slip||hasT('guile3n')&&!c.shadow)&&t!=='quake'){if(c.slip)c.slip=0;else c.shadow=true;c.mis=1;c.log.push('<span class="gold">'+(hasT('guilek0')?'Shadowstep':'First miss')+':</span> you slip aside and the blow finds nothing.');fx('miss','hero');fx('mark','hero','shadowstep');}
    else if(c.pripo){c.pripo=false;const back=riposteDmg();c.hp=Math.max(0,c.hp-back);fx('block','hero',0);fxT+=180;fx('lunge','hero');fx('hit','foe',back);
      c.log.push('You turn the blow aside and answer it for '+back+'.');if(WPN[S.wield.melee].snare)c.snared=Math.max(c.snared,2);}
    else{
      const blocked=c.guard&&(t!=='storm'||hasT('arcana3n'))&&!(c.noG>0);
      if(blocked)d=Math.ceil(d*((t==='toll'?.8:.4)-.04*tcnt('guard'))*wardBlock(t)); // v0.39: the warden's eye-ring
      const rb=c.key==='corve'&&(t==='pin'||it.style==='ranged')?reedsIn():null; // v0.26: the reeds on his isle
      if(rb){d=Math.round(d*.6);rb.k='trodden';c.log.push('<span class="gold">The reeds take it.</span> He shoots at a shape that is mostly reed, and poles round for the angle: that stand is trodden flat.');fx('miss','hero');sfx('st_marsh');}
      const hb=c.key==='brakka'&&t==='heavy'?hedgeBy(c.hx,c.hz):null; // v0.27: his heavy swing catches in his own hedge
      if(hb){d=Math.ceil(d*.5);hb.k='ash';c.log.push('<span class="gold">His swing tears the thorn wall out</span> and lands at half.');fx('hedgetear','hero',[[hb.c,hb.r]]);}
      const sh=c.key==='silk'&&t==='web'?shaftIn():null; // v0.30: daylight burns her thread, then she spins that well shut (answer 50)
      if(sh){d=Math.ceil(d*.6);sh.k='shaft0';c.log.push('<span class="gold">The daylight burns her thread</span> before it can hold. She looks up, and spins the well-mouth shut.');fx('woven','hero',[sh.c,sh.r]);fxT+=320;}
      const fl=c.key==='gorm'&&t==='quake'&&c.arena?flagIn():null; // v0.31: the old stone holds once; then his roots drag you off it (answer 50)
      if(fl&&!c.rootwise){d=Math.ceil(d*.5);c.rootwise=true;c.log.push('<span class="gold">The old stone holds.</span> The ground heaves all round it, and his roots break on cut stone. He goes very still, and thinks about it.');fx('stonehold','hero',[fl.c,fl.r]);fxT+=320;}
      else if(fl){const to=dragTo();d=Math.ceil(d*.75);if(to){c.hx=to[0];c.hz=to[1];fx('rootdrag','hero',[fl.c,fl.r,to[0],to[1]]);fxT+=200;fx('hmove','hero',to);fxT+=300;}c.log.push('<span class="bad">His roots come up round the stone</span> and drag you off it, toward him.');}
      d=gearTaken(offbHit(d),it);S.hp-=d;fx(blocked?'block':'hit','hero',d);gearHurt(it,blocked);
      const sf=blocked&&(c.stand&&dist()<=1||hasT('might1n')&&!!S.wield.melee)&&S.hp>0&&c.hp>0; // v0.32: the Warrior stands fast and answers
      c.log.push(c.name+(t==='heavy'?' lands a heavy blow for ':t==='toll'?(e.words?e.words.toll:' brings the bell down for '):t==='undertow'?' pulls you under for ':t==='storm'?' calls lightning down for ':t==='kindle'?' throws a coal for ':t==='pin'?' pins you with a shot for ':t==='web'?' throws a web over you for ':t==='quake'?' shakes the ground for ':' hits you for ')+d+(blocked?' through your guard.':'.'));
      if(sf){const back=standDmg();c.hp=Math.max(0,c.hp-back);fxT+=160;fx('lunge','hero');fx('mark','hero','stand');fx('hit','foe',back);c.log.push('<span class="gold">Stand fast:</span> you take it on the haft and answer for '+back+'.');if(c.hp<=0){c.lastT=t;return win();}}
      if(c.hp<=0){c.lastT=t;return win();}
      if((worn('r_thorn')||worn('r_bramble'))&&it.style==='melee'&&dist()<=1&&c.hp>0){c.hp=Math.max(0,c.hp-2);c.log.push('Your '+(worn('r_thorn')?'thorn':'bramble')+' ring bites back for 2.');fx('hit','foe',2);if(c.hp<=0){c.lastT=t;return win();}}
      if(c.tr==='swift'&&dist()<=1&&S.hp>0&&c.hp>0&&!(c.rooted>0)&&!(c.snared>0))dartOff(); // v0.33 (review 2 Fix: tempers, second pass): a Swift one bites and darts off
      if(t==='undertow'){const h=Math.min(c.maxHp-c.hp,Math.round(d*1.5));if(h>0){c.hp+=h;c.log.push('He swells with what he took: +'+h+'.');fx('tide','foe');fx('heal','foe',h);}}
      if(hasT('wrath4n')&&it.style==='melee'&&dist()<=1&&c.hp>0){c.log.push('<span class="gold">Do not touch:</span> it catches fire.');setBurn(2);}
      if(t==='kindle'){c.pburn=3;c.log.push('You are burning.');fx('kindle','hero');}
      else if(c.tr==='ember'&&!worn('emberheart')){c.pburn=Math.max(c.pburn,2);c.log.push('Embers cling to you: you burn for 2 turns.');fx('kindle','hero');}
      if((t==='pin'||t==='web')&&treeFirm())c.log.push('<span class="gold">Juggernaut:</span> nothing holds you.');
      else if((t==='pin'||t==='web')&&worn('weavershawl'))c.log.push('It slides off the Weaver\'s shawl. Nothing holds you.');
      else if(t==='pin'&&rb){c.log.push('Nothing pins you: the shot is in the reeds.');}
      else if(t==='pin'){c.pinned=2;c.log.push('You are pinned: you cannot change style next turn.');}
      else if(t==='web'&&sh){}
      else if(t==='web'){c.webbed=2;c.log.push('Silk binds your skills for a turn. Only fire gets through it.');fx('web','hero');}
    }
  }
  if(it.raw!=='echo')omenSet(t); // v0.60
  if(t==='hit')bellCut(); // v0.34 (answer 79): after a plain blow in his belfry, Aldous cuts a rope near you
  if(it.raw!=='echo')c.lastT=t;
  endTurn();
}
function phaseCheck(){ // Oruun wakes into his children at 75%, 50% and 25%
  const c=S.c;if(!EN[c.key].boss||c.hp<=0)return false;
  const want=c.hp<=c.maxHp*.25?4:c.hp<=c.maxHp*.5?3:c.hp<=c.maxHp*.75?2:1;
  if(want<=c.phase)return false;
  c.atk+=WAKEATK*(want-c.phase);c.phase=want;c.i=0;c.brace=0;c.veil=false;c.briar=0;c.riposte=false;c.prism=0;fxT+=200;fx('roar','foe');
  c.log.push('He wakes a little further, into '+PHASENAME[want]+'. He fights '+STYLE[PHASE[want].style].name.toLowerCase()+' now.');
  return true;
}
function endTurn(){
  const c=S.c;
  godTurn(); // v0.61 (oruun.js)
  c.guard=false;c.stand=false;c.hv=0;c.pn=0;c.offb=0;c.lastBlow=0;if(c.aim>0)c.aim--;if(c.prey>0)c.prey--;c.i++;if(hasT('might3n')||treeFirm())c.legs=0;c.ap=Math.max(1,cMove()-(c.legs||0));c.legs=0;if(c.burn<=0)c.kdl=0;if(c.noG>0)c.noG--;c.opp=false;c.rounds=(c.rounds||0)+1;if(S.cls==='mage'&&BIGNEXT.includes(thenMove())&&c.hp>0)fx('mark','hero','foresee'); // v0.32: the Mage hears a big move coming two turns out // v0.30: rounds fought, so first-time tips can step aside
  for(const k in c.cd)if(c.cd[k]>0)c.cd[k]--;
  if(c.soaked>0)c.soaked--;if(c.slow>0)c.slow--;if(c.snared>0&&!nwo('snared'))c.snared--;if(c.pinned>0)c.pinned--;if(c.webbed>0)c.webbed--;if(c.rooted>0&&!nwo('rooted')&&!--c.rooted)c.pinF=0;
  groundTurn();if(c.hp<=0)return win();
  if(c.pburn>0&&S.hp>0){const b=burnOnYou();c.pburn--;if(gx('douse'))c.pburn=0;S.hp-=b;c.log.push('You burn for '+b+'.');fxT+=200;fx('burn','hero',b);}
  if(S.hp<=0){defeat();if(!S.c)return;}
  if(c.hp<=0)return win();
  treeStart(); // where you and it stand as your turn begins
}
function questKill(kind,lines){
  for(const id in QUESTS){const Q=QUESTS[id],q=S.quests[id];
    if(!q||!questOn(id)||Q.mob!==kind||q.st!==1||q.n>=Q.need)continue;
    q.n++;
    if(q.n<Q.need){lines.push('<span class="calm">'+Q.name+': '+q.n+' of '+Q.need+'.</span>'+(Q.mid&&q.n===Q.mid.at?'<br>'+Q.mid.run():''));continue;}
    if(Q.road){q.st=2;lines.push('<span class="gold">'+Q.name+':</span> the last Stone-kin falls apart around a quarryman\'s chisel. Someone carried this up here. Take it to the sealed slab at the top of the quarry.');}
    else if(Q.choice){q.st=2;lines.push('<span class="gold">'+Q.name+':</span> '+EVENTS[Q.choice].hint);} // v0.75: a choice waits on the map (people.js questEv)
    else{const ch=typeof CHAIN!=='undefined'&&CHAIN[id];q.st=ch?2:9;const extra=Q.reward()||''; // v0.28: a class quest goes on to steps 2 and 3
      lines.push('<span class="gold">'+(ch?Q.name+', step 1 of 3 done.':'Quest done: '+Q.name+'.')+'</span> '+Q.giver+' sends '+Q.pay+'.'+(extra?'<br>'+extra:'')+(ch?'<br><span class="calm">'+herName(ch.next)+'</span>':''));}
  }
}
function win(){
  const c=S.c,e=EN[c.key];c.hp=0;fx('die','foe');S.c=null;S.wins++;S.px=c.hx;S.pz=c.hz;if(c.arena)arenaOut(c.retL,c.ret[0],c.ret[1]);
  if(e.boss){S.powers.push('dream');S.end='win';S.screen='ending';return;}
  const T=TEMPER[c.tr]||null,rew=T?T.rew:1,xpG=Math.round(e.xp*rew);
  const ksC=ksWin(c,e,e.mob?S.mobs[c.mob]:null); // v0.76: a keepsake gets its own beat at the top (classes.js)
  const gold=Math.round(e.gold*[1,1.5,2][band()]*rew);
  const lines=[],chips=[];fxT+=380;fx('coins','foe',gold);Object.assign(FXQ[FXQ.length-1],{fhp:0,fmax:c.maxHp});
  if(e.fall)lines.push('<i>'+e.fall+'</i><br>');
  const cards=[],card=(ic,tag,name,desc,foot,cl,sh)=>cards.push(giftCard(ic,tag,name,desc,foot,cl,sh)); // v0.14: a demigod's gifts as cards; v0.38: folded (foes.js giftCard)
  if(e.gift&&!has(e.gift)){S.powers.push(e.gift);const eq=S.equip.length<SLOTS,P=POW[e.gift];if(eq)S.equip.push(e.gift);
    card(P.icon,'New skill · '+(P.style?STYLE[P.style].name:'any style'),P.name,P.desc,eq?'Ready in your fight panel.':'Skill slots full: swap it in from your Kit.');}
  if(e.weapon&&!S.weapons.includes(e.weapon)){const w=WPN[e.weapon];S.weapons.push(e.weapon);S.wield[w.style]=e.weapon;
    card(w.icon,'New weapon · '+STYLE[w.style].name,w.name,w.desc,'In your hands now.');}
  if(MARK[c.key]&&!(S.relics||{})[c.key]){(S.relics=S.relics||{})[c.key]=true;const M=MARK[c.key];card(M.spr,'Seal relic · for Emberfall',M.relic,(M.job?M.job+' ':'')+'Every two landmarks add 1 to the Hearth.','Raise it in the Hearth panel: '+MARKCOST[0]+' Salvage, '+MARKCOST[1]+' Provisions.','','Raise it in Emberfall as the '+M.name+'.');} // v0.24: seal relics
  if(GEARDROP[c.key]){const k=GEARDROP[c.key],had=ownItem(k);gainItem(k);if(!had&&ITEM[k]){const I=ITEM[k];card(I.icon,'New gear · '+GSLOT[slotFor(k)].name,rarTag(rarOf(k))+I.name,I.desc,worn(k)?'You put it on.':'In your Kit.','relic');}}
  if(e.champ){const mk=MATOF(e.champ);S.mats[mk]=(S.mats[mk]||0)+3;lines.push('<span class="gold">A crowned champion is gone for good.</span> <span class="calm">You take 3 pieces of '+MAT[mk].name.toLowerCase()+'</span> ('+S.mats[mk]+' carried).<br>');if(e.loot&&!ownItem(e.loot)){gainItem(e.loot);const I=ITEM[e.loot],r=rarOf(e.loot);card(I.icon,rarTag(r)+'Trophy · '+GSLOT[slotFor(e.loot)].name,I.name,I.desc,worn(e.loot)?'You put it on.':'In your Kit.','r-'+r);}} // v0.24: a champion's trophy is an Epic card
  if(e.mob&&!e.champ){const mk=MATOF(c.key);if(mk){const n=c.key==='nightmare'?1:(Math.random()<.35?2:1)+(c.tr==='grizzled'||c.tr==='hulking'?1:0);S.mats[mk]=(S.mats[mk]||0)+n;chips.push([MAT[mk].icon,MAT[mk].name+' ×'+n,S.mats[mk]+' carried']);if(!S.flags.mathint){S.flags.mathint=true;lines.push('<span class="calm">Every monster leaves something.</span> Wenna in Emberfall brews it into flasks, nets and potions.');}}}
  if(e.mob){const dk=Object.keys(ITEM).find(k=>ITEM[k].drop===c.key&&!ownItem(k));if(dk&&Math.random()<(c.tr==='grizzled'?.6:c.tr?.35:.25))lines.push(gainItem(dk));}
  gearWin(c,e,e.mob?S.mobs[c.mob]:null,lines,card);thWin(c,card);
  chips.unshift(['i_coin','+'+gold+' gold',S.gold+gold+' in your purse'],['i_xp','+'+xpG+' experience','']);
  if(!e.mob)haul(20,40,chips);else if(e.champ)haul(10,16,chips);else if(c.key!=='nightmare'){const m0=S.mobs[c.mob];haul(hasMark('corve')?1:0,rnd(1,3)+(m0&&m0.nest?3:0),chips);} /* v0.31: the Huntsman's stone */ // v0.20: beating things pays the village
  if(c.tr==='grizzled')lines.push('<span class="calm">Emberfall will be telling this one for a week: the old '+EN[c.key].name+' is gone.</span>');
  if(T)lines.unshift('<span class="gold">'+T.name+' spoils:</span> more gold and experience than a plain one'+(c.tr==='grizzled'||c.tr==='hulking'?', and an extra '+(MAT[MATOF(c.key)]||{name:'piece'}).name.toLowerCase():'')+'.');
  if(worn('r_bone')&&S.hp<S.maxHp){const h=Math.min(5,S.maxHp-S.hp);S.hp+=h;lines.push('Your sexton\'s ring mends '+h+'.');}
  {const b=S.flags.bounty;if(b&&!b.done&&c.mob===b.i&&c.key===b.k){b.done=true;b.name=mobName(S.mobs[c.mob]||{k:c.key,tr:c.tr});lines.push('<span class="gold">Hild\'s bounty is down.</span> Walk up to her in Emberfall to be paid: <span class="gold">'+b.gold+' gold</span>, Salvage, and whatever else is in Aske\'s book.');}} // v0.16; v0.30 (plan item 5): Hild pays it, in Emberfall
  if(!e.mob||e.champ||c.tr==='grizzled')deed(!e.mob?'seal':e.champ?'champ':'grizzled',!e.mob?e.name.split(',')[0]:e.name);
  const lvl=S.lvl;S.gold+=gold;gainXp(xpG);
  chips[1][2]=S.xp+' of '+need()+' to level '+(S.lvl+1);
  const up=S.lvl>lvl?'<div class="lvlup"><b>Level '+S.lvl+'!</b><small>+'+4*(S.lvl-lvl)+' max health'+(Math.ceil(S.lvl/2)-Math.ceil(lvl/2)>0?', +'+(Math.ceil((S.lvl)/2)-Math.ceil(lvl/2))+' attack':'')+', fully healed. <span class="gold">+'+(S.lvl-lvl)+' talent point'+(S.lvl-lvl>1?'s':'')+': open your Kit.</span></small></div>':'';
  if(up){fxT+=420;fx('lvlup','hero',S.lvl);Object.assign(FXQ[FXQ.length-1],{fhp:0,fmax:c.maxHp});}
  if(e.mob){const m=S.mobs[c.mob];m.alive=false;m.dead=S.turn;S.kills++;(S.flags.kk=S.flags.kk||{})[c.key]=S.turn;if(m.nest)nestBreak(m,c.key,lines);if(m.raid)raidWin(m,lines);questKill(e.champ?'champ':c.key,lines);if(e.qb)chainWin(c.key,lines);helpWin(c,lines);shieldWin(c,lines);const lh=lendHint();if(lh)lines.push(lh);}
  else{S.cleared[c.node]=true;S.tp=(S.tp||0)+1;lines.push('<span class="gold">+1 talent point</span> for the seal.');const n=sealsDone(),sr=sealRise(n),so=[];addStir(sr,so,'seal');if(n===HELD.from)so.push('<b>He is close now.</b> Dawn can push the Stir no lower than '+stirHeld()+'.');
    if(c.key==='hob')hobFell(lines); // v0.78: the marsh lets go (echoes.js)
    S.flags.cart=S.turn; // v0.23: the cart stands by the gate for a day
    lines.push('<span class="stir">The seal breaks: the Stir rises '+sr+'.</span> '+so.join(' ')+' <span class="gold">Emberfall\'s carts come back full.</span>'); /* v0.38: shorter, so the folded win screen reaches Continue sooner */sfx('cart');
    lines.unshift('<div class="sealbar"><b>Seal '+n+' of 12 broken</b><span>'+Array.from({length:12},(_,i)=>'<i class="'+(i<n?'on':'')+(i===n-1?' new':'')+'"></i>').join('')+'</span></div>');
    {const h=lendHint();if(h)lines.push(h);}
    if(LANDTIP[sealsDone()])lines.push('<span class="calm">'+LANDTIP[sealsDone()]+'</span>');
    if(sealsDone()===12)lines.push('<span class="gold">The last seal breaks. The Gate below the lake stands open.</span>');
    if(c.key==='twin'&&S.quests.quarry.st<9){S.quests.quarry.st=9;S.gold+=30;lines.push('<span class="gold">Quest done: '+QUESTS.quarry.name+'.</span> The village sends 30 gold, and asks you not to say what you found.');}}
  if(!e.mob){const q=lines.indexOf(e.fall?'<i>'+e.fall+'</i><br>':'');if(e.fall&&q>=0){lines.splice(q,1);lines.push('<p class="quote">'+e.fall+'</p>');}
    lines.splice(1,0,cards.join(''));}
  else if(cards.length)lines.push(cards.join(''));
  const chipH='<div class="spoils">'+chips.map(([ic,t,sub,v])=>'<span class="chip'+(v?' v':'')+'"><img alt="" src="'+url(ic)+'"><span><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></span>').join('')+'</div>';
  notice(c.name+' falls',e.mob?ksC+up+chipH+lines.join(' '):lines.slice(0,2).join('')+up+chipH+lines.slice(2).join(' '),'map');
}
function defeat(){
  if(treeLast())return;
  if(S.c&&worn('gravelamp')&&!S.c.lamp){S.c.lamp=true;S.hp=1;addStir(3);S.c.log.push('The Gravedigger\'s lamp flares. You stay on your feet with 1 health. The Stir rises by 3.');fx('heal','hero',0);return;}
  if(S.c)deed('fell',(EN[S.c.key].mob&&!EN[S.c.key].champ?'A '+EN[S.c.key].name:EN[S.c.key].name.split(',')[0]));
  fxT+=200;fx('die','hero');fxT+=600;const boss=S.c&&EN[S.c.key].boss,ac=S.c&&S.c.arena?S.c:null;S.c=null; // v0.10: let the killing blow land, then a slow fall before the notice
  if(S.woke){S.end='collapse';S.screen='ending';return;}
  S.hp=S.maxHp;const lost=Math.ceil(S.gold*dif().lose);S.gold-=lost;S.L='s';S.px=NODES[0].c;S.pz=NODES[0].r;if(ac){arenaOut('s',S.px,S.pz);S.L=ac.arena;S.px=ac.hx;S.pz=ac.hz;}
  for(let i=0;i<8;i++){S.turn++;stirTurn([]);if(S.end)break;}
  const tam=homeQ()&&homeQ().st===2;if(tam)homeQ().st=1; // v0.29: fall while walking Tam home and he runs back
  notice('You fall','You wake in Emberfall the next morning. Someone carried you back and helped themselves to '+lost+' gold for the trouble. '+(tam?'<span class="bad">Tam ran back into the Thornwood when you went down.</span> ':'')+(boss?'He has gone back under, for now.':'Look at what beat you: how it fought, what its body shrugs off, and what you carried.'),'village');
}

/* v0.13: the next goal. Vessa first; after her, the nearest unbroken seal you can walk to; Oruun once all twelve are broken.
   Shown as a pillar of light on the map, a pill at the top of the view (tap it to walk that way) and a gold dot on the minimap. */
let goalKey='',goalVal=null;
function nextGoal(){
  if(S.px===undefined||S.screen==='title')return null;
  const done=sealsDone(),key=S.L+S.px+','+S.pz+'|'+done+'|'+Object.keys(S.cleared).length+'|'+(S.powers||[]).join('')+pinKey();
  if(key===goalKey)return goalVal;goalKey=key;
  {const pg=pinGoal();if(pg)return goalVal=pg;} // v0.77: a pinned quest leads (pins.js)
  const far=bfs(999).d,cand=[];
  NODES.forEach(n=>{if(!n.enemy||S.cleared[n.id])return;if(n.boss&&done<12)return;const w=n.L===S.L?n:doorTo(S.L,n.L);if(!w)return;
    let best=1e9;for(const [a,b] of DIRS4){const k=kAt(w.c+a,w.r+b);if(k in far)best=Math.min(best,far[k]+1);}
    if(mdist(w.c,w.r,S.px,S.pz)===0)best=0;if(best<1e9)cand.push([n,best,w]);});
  cand.sort((x,y)=>(x[0].id===1?-1e6:0)+x[1]-((y[0].id===1?-1e6:0)+y[1]));
  if(!cand.length)return goalVal=null;
  const [n,d,w]=cand[0],e=EN[n.enemy],dx=w.c-S.px,dz=w.r-S.pz;
  const dir=(dz<-1?'N':dz>1?'S':'')+(dx>1?'E':dx<-1?'W':'');
  return goalVal={id:n.id,c:w.c,r:w.r,L:S.L,name:e.name.split(',')[0].replace(/^The /,'the '),where:n.name,d,dir};
}
/* ---------- walking the world, a few tiles at a time ---------- */
const DIRS4=[[0,-1],[1,0],[0,1],[-1,0]];
function passable(L,c,r){
  const t=tileAt(L,c,r);
  if(SOLID.includes(t))return false;
  if((t==='u'||t==='W')&&!has('kindle')&&!gapOpen(L,c,r))return false; // v0.35: the burners' gap (finds.js)
  if(t==='F'&&!has('undertow'))return false;
  if(t==='R'&&!has('quake'))return false;
  if(t==='G'&&sealsDone()<12)return false;
  if(L==='s'&&r>=21&&(bldBlock(c,r)||homeBlock(c,r)))return false; // v0.21: what Emberfall has built stands in the way (v0.23: and the homes)
  if(L==='s'&&c===DOOR[0]&&r===DOOR[1]&&!S.flags.quarry)return false;
  if(L==='s'&&PEOPLE.orrin.kiln[0]===c&&PEOPLE.orrin.kiln[1]===r)return false; // v0.37: Orrin's kiln
  return true;
}
const gateWhy=(L,c,r)=>{const t=tileAt(L,c,r);
  if(t==='u')return 'A wall of living thorns. Fire would clear it.';
  if(t==='W')return 'Webs as thick as rope. Fire would clear them.';
  if(t==='F')return 'Deep, fast water. Something that commands water could part it.';
  if(t==='R')return 'Fallen rubble. The ground itself would have to move it.';
  if(t==='G')return 'The Gate. '+sealsDone()+' of its 12 seals are broken.';
  if(L==='s'&&c===DOOR[0]&&r===DOOR[1])return 'A sealed slab of quarry stone. You cannot shift it by hand.';
  return '';};
const siteAt=(L,c,r)=>(SITE[L]||{})[kAt(c,r)];
const blocksSite=(L,c,r)=>{const id=siteAt(L,c,r);return id!==undefined&&id>0&&!S.cleared[id];};
const mobAt=(L,c,r)=>S.mobs.findIndex(m=>m.alive&&m.L===L&&m.c===c&&m.r===r);
const fragAt=(L,c,r)=>FRAGS.findIndex(f=>f[0]===L&&f[1]===c&&f[2]===r);
const chestAt=(L,c,r)=>CHESTS.findIndex(f=>f[0]===L&&f[1]===c&&f[2]===r);
function bfs(maxD){ // tiles you can reach this turn; dream ground costs 2; you cannot walk through monsters or past an unbeaten demigod
  const L=S.L,d={},prev={},start=kAt(S.px,S.pz),bk=[[start]];d[start]=0;
  const occ=new Set(S.mobs.filter(m=>m.alive&&m.L===L).map(m=>kAt(m.c,m.r)));
  for(let cost=0;cost<bk.length;cost++){const b=bk[cost];if(!b)continue;
    for(const k of b){if(d[k]!==cost||cost>=maxD)continue;const c=kC(k),r=kR(k);
      if(k!==start&&(blocksSite(L,c,r)||'v^'.includes(tileAt(L,c,r))))continue;
      for(const [a,bb] of DIRS4){const cc=c+a,rr=r+bb,n=kAt(cc,rr);
        if(!inMap(cc,rr)||!passable(L,cc,rr)||occ.has(n))continue;
        const nc=cost+stepCost(L,cc,rr);if(nc>maxD||(n in d&&d[n]<=nc))continue;d[n]=nc;prev[n]=k;(bk[nc]||(bk[nc]=[])).push(n);}}}
  return {d,prev};
}
function budget(path){const out=[];let used=0;for(const p of path){used+=stepCost(S.L,p[0],p[1]);if(used>walkN())break;out.push(p);}return out;}
function trace(prev,k){const out=[];while(k in prev){out.unshift([kC(k),kR(k)]);k=prev[k];}return out;}
function reachable(){return bfs(walkN()).d;}
let walk=null,zoomed=false,worldBusy=false;
function plan(c,r){ // returns {path, charge} for a tap on (c,r)
  const L=S.L,mi=mobAt(L,c,r);
  if(mi>=0){
    const {d,prev}=bfs(walkN());let best=null;
    for(const [a,b] of DIRS4){const k=kAt(c+a,r+b);if(k in d&&(best===null||d[k]<d[best]))best=k;}
    if(best!==null&&!blocksSite(L,kC(best),kR(best)))return {path:trace(prev,best),charge:mi};
    const far=bfs(999);let b2=null;for(const [a,b] of DIRS4){const k=kAt(c+a,r+b);if(k in far.d&&(b2===null||far.d[k]<far.d[b2]))b2=k;}
    return b2===null?null:{path:budget(trace(far.prev,b2))};
  }
  if(!passable(L,c,r))return null;
  const all=bfs(999),k=kAt(c,r);if(!(k in all.d))return null;
  return {path:budget(trace(all.prev,k))};
}
function planTo(c,r){const all=bfs(999);let b=null;for(const [x,y] of DIRS4){const k=kAt(c+x,r+y);if(k in all.d&&siteAt(S.L,c+x,r+y)===undefined&&(b===null||all.d[k]<all.d[b]))b=k;}return b===null?null:{path:budget(trace(all.prev,b))};} // v0.27: up to someone, not onto them
function tapTile(c,r,on){ // on: the trip this walk belongs to (stride.js)
  if(S.screen!=='map'||worldBusy||busy||walking){tripHalt();return false;}
  if(!on)trip=null;
  const L=S.L,mi=mobAt(L,c,r),pid=mi<0?personAt(L,c,r):'';
  const plk=mi<0&&!pid?placeTap(L,c,r):'';if(plk&&near1(c,r)){openPlace(plk);render();return true;} // v0.69: touch the thing itself (places.js)
  if(pid&&mdist(c,r,S.px,S.pz)<=1){talkTo(pid);render();return true;} // v0.27: walk up to someone and talk
  if(c===S.px&&r===S.pz){if(siteAt(L,c,r)===0){enter(0);render();return true;}if('v^'.includes(tileAt(L,c,r))&&step(c,r,true))return true;return false;} // v0.25: tap the stairs you stand on to take them (the bot stood on them for ever) // v0.21: tap Emberfall while you stand on it to go in (the bot got stuck here too)
  if(L==='s'&&c===DOOR[0]&&r===DOOR[1]&&mdist(c,r,S.px,S.pz)===1&&openSlab())return true;
  const p=pid||plk?planTo(c,r):plan(c,r),fin=()=>{if(plk&&near1(c,r)){trip=null;openPlace(plk);render();}else if(pid&&mdist(c,r,S.px,S.pz)===1){trip=null;S.pendingWorld=true;talkTo(pid);render();}else{if(trip)trip.go=true;finishMove(p.charge);}};
  if(!p){const why=gateWhy(L,c,r);S.msg=why||'You cannot get there from here.';if(world)world.status();return false;}
  if(!p.path.length&&p.charge===undefined)return false;
  if(on){if(p.charge!==undefined)return false;p.path=tripSafe(p.path);if(!p.path.length)return false;}else if(p.charge===undefined)tripStart(c,r);
  if(mi>=0&&p.charge===undefined){const m=S.mobs[mi],e=EN[m.k],T=tempOf(m);S.msg=mobName(m)+': moves '+mobSpd(m)+', hunts within '+senseOf(e)+'. Too far to charge this turn.'+(T?' '+T.line.split(': ')[1].split('.')[0]+'.':'');}
  else S.msg='';
  clearInterval(walk);
  const path=p.path.slice();
  if(!path.length){fin();return true;}
  if(window.NOFX){while(path.length){const n=path.shift();if(step(n[0],n[1],!path.length)){trip=null;return true;}}fin();return true;}
  walking=true;
  walk=setInterval(()=>{
    if(S.screen!=='map'){clearInterval(walk);walking=false;trip=null;return;}
    const n=path.shift();
    if(step(n[0],n[1],!path.length)){clearInterval(walk);walking=false;trip=null;return;}
    if(!path.length){clearInterval(walk);walking=false;fin();}
  },on?80:110);
  return true;
}
const senseOf=e=>Math.max(1,e.sense+(night()?2:0)-(worn('huntcloak')?2:0)-(S.tal||[]).reduce((n,k)=>n+(TALENT[k].quiet||0),0));
function dreamBite(){if(S.L==='s'&&dreamAt(S.px,S.pz)&&S.hp>1&&!worn('emberheart')){const d=Math.min(S.hp-1,3);S.hp-=d;return 'The dream gnaws at you: -'+d+' health. ';}return '';}
function finishMove(charge){
  if(charge!==undefined&&charge>=0&&S.mobs[charge].alive){const m=S.mobs[charge];startFight(m.k,-1,charge,'hero');render();return;}
  worldTurn(dreamBite());
}
function reveal(){
  const rad=S.L==='d'?4:night()?4:6,a=S.seen[S.L].split('');
  for(let r=S.pz-rad;r<=S.pz+rad;r++)for(let c=S.px-rad;c<=S.px+rad;c++)if(inMap(c,r)&&(c-S.px)**2+(r-S.pz)**2<=rad*rad+1)a[kAt(c,r)]='1';
  S.seen[S.L]=a.join('');
}
function openSlab(){
  const q=S.quests.quarry;if(S.flags.quarry||q.st!==2)return false;
  S.flags.quarry=true;q.st=3;sfx('boom');S.pendingWorld=true;notice('The sealed slab','You set the chisel in the seam the roots have started and lean on it. The slab splits along a line someone scored long ago, from the inside. Behind it, steps go down, and your footsteps come back to you a moment late.','map');render();return true;
}
function standTriggers(){ // a fight can end with you standing on a shard, chest or Emberlight, or beside the slab: those still count
  if(questEv())return true;const L=S.L,c=S.px,r=S.pz;
  const fi=fragAt(L,c,r);
  if(fi>=0&&!S.frags[fi]){S.frags[fi]=true;sfx('chest');S.pendingWorld=true;
    const n=fragsFound();notice(FRAGTXT[fi][0],FRAGTXT[fi][1]+'<br><br><span class="stir">Dream shards: '+n+' of 6.</span>'+(n===6?' <span class="gold">You know his true name now. In the last fight, you can speak it.</span>':''),'map');return true;}
  const bi=beaconAt(L,c,r);
  if(bi>=0&&!S.lit[bi]){S.pendingWorld=true;lightBeacon(bi);return true;}
  const ci=chestAt(L,c,r);
  if(ci>=0&&!S.loot[ci]){S.loot[ci]=true;const extra=LOOT[ci].run()||'';sfx('chest');S.pendingWorld=true;notice('A chest',LOOT[ci].text+(extra?'<br><br>'+extra:''),'map');return true;}
  {const k=chainAt(L,c,r);if(k){S.pendingWorld=true;chainFind(k);return true;}} // v0.28
  if(tamAt(L,c,r)){S.pendingWorld=true;tamFound();return true;} // v0.29
  {const i=findAt(L,c,r);if(i>=0){S.pendingWorld=true;searchSpot(i);return true;}} // v0.30
  if(tamHome(L,c,r)){S.pendingWorld=true;tamArrive();return true;}
  if(L==='s'&&mdist(c,r,DOOR[0],DOOR[1])===1&&!S.flags.quarry&&S.quests.quarry.st===2){S.flags.quarry=true;S.quests.quarry.st=3;sfx('boom');S.pendingWorld=true;notice('The sealed slab','You set the chisel in the seam the roots have started and lean on it. The slab splits along a line someone scored long ago, from the inside. Behind it, steps go down, and your footsteps come back to you a moment late.','map');return true;}
  return false;
}
const STEPK={grass:'grass',path:'path',barley:'barley',water:'water',god:'water',marsh:'marsh',stone:'stone',quarry:'stone',stairs:'stone',cave:'stone',down:'stone',planks:'planks'};
function groundOf(L,c,r){const t=tileAt(L,c,r);try{return STEPK[look(L,t,c,r).top]||'path';}catch(e){return 'path';}} // v0.10: what the hero is standing on, for footsteps and dust
function step(c,r,last){
  S.prev=[S.px,S.pz];S.px=c;S.pz=r;sfx('st_'+groundOf(S.L,c,r));reveal();
  const L=S.L,t=tileAt(L,c,r),id=siteAt(L,c,r);
  if(id!==undefined&&(id===0?last:!S.cleared[id])){S.pendingWorld=true;enter(id);render();return true;}
  const fi=fragAt(L,c,r);
  if(fi>=0&&!S.frags[fi]){S.frags[fi]=true;sfx('chest');S.pendingWorld=true;
    const n=fragsFound();notice(FRAGTXT[fi][0],FRAGTXT[fi][1]+'<br><br><span class="stir">Dream shards: '+n+' of 6.</span>'+(n===6?' <span class="gold">You know his true name now. In the last fight, you can speak it.</span>':''),'map');render();return true;}
  const bi=beaconAt(L,c,r);
  if(bi>=0&&!S.lit[bi]){S.pendingWorld=true;lightBeacon(bi);render();return true;}
  const ci=chestAt(L,c,r);
  if(ci>=0&&!S.loot[ci]){S.loot[ci]=true;const extra=LOOT[ci].run()||'';sfx('chest');S.pendingWorld=true;notice('A chest',LOOT[ci].text+(extra?'<br><br>'+extra:''),'map');render();return true;}
  {const k=chainAt(L,c,r);if(k){S.pendingWorld=true;chainFind(k);render();return true;}} // v0.28: step 2 of your class quest
  if(tamAt(L,c,r)){S.pendingWorld=true;tamFound();render();return true;} // v0.29: the woodcutter's boy
  {const i=findAt(L,c,r);if(i>=0){S.pendingWorld=true;searchSpot(i);render();return true;}} // v0.30: the washerwoman's ring
  {const x=secretNear(L,c,r);if(x){S.pendingWorld=true;findSecret(x);render();return true;}} // v0.34: secrets (finds.js)
  if(last){const x=placeStep(L,c,r);if(x){openPlace(x);render();return true;}} // v0.69: something new at one of the quiet places
  if(tamHome(L,c,r)){S.pendingWorld=true;tamArrive();render();return true;}
  {const D=doorAt(L,c,r);if(D){enterDoor(D);return true;}} // v0.82: a land of its own (lands.js)
  if(t==='v'||t==='^'){S.L=t==='v'?'d':'s';sfx('gong');reveal();S.pendingWorld=true;
    notice(t==='v'?'Down into the deep':'Back to the surface',t==='v'?'The air goes cold and close. Your lantern makes a small room of light. Below the valley, everything runs into everything else.':'Daylight, or what passes for it. You climb out into '+regionName('s',c,r)+'.','map');render();return true;}
  if(L==='s'&&!S.flags.quarry&&Math.abs(c-DOOR[0])+Math.abs(r-DOOR[1])===1){
    const q=S.quests.quarry;
    if(q.st===2)return openSlab();
  }
  if(last&&L==='s'&&Math.abs(c-GATE[0])+Math.abs(r-GATE[1])<=1&&r>GATE[1]){S.pendingWorld=true;S.back='map';S.screen='seals';render();return true;}
  if(world)world.status();
  return false;
}
/* v0.13: the valley keeps living while you are away. At dawn, a brood monster left alone for two days or more may grow Grizzled,
   and Emberfall talks about it. Kill it and the village hears that too. */
function ageBroods(){
  const old=S.mobs.filter(m=>m.alive&&!EN[m.k].champ&&m.k!=='nightmare'&&m.tr!=='grizzled'&&S.turn-(m.born||1)>=48&&Math.random()<.3);
  if(!old.length)return '';
  old.forEach(m=>{m.tr='grizzled';});const m=old[0];S.flags.grizzled=(S.flags.grizzled||0)+old.length;
  return '<span class="gold">Word from Emberfall:</span> the '+EN[m.k].name+' '+(m.L==='d'?'down in ':isLand(m.L)?'out in ':'out by ')+regionName(m.L,m.c,m.r)+' has grown old and grizzled'+(old.length>1?', and '+(old.length-1)+' more like it':'')+'. Grizzled ones hit harder and carry more.'+ksAge(old);
}
/* v0.19: broods spread. At dawn, a brood with three or more alive that nobody has hunted for two days may send out a nest: a new monster
   a few tiles further toward Emberfall, marked on the map by a ring of twigs. Break the nest (kill it) and it never comes back. At most five at a time. */
const BROODS=['mothling','bogspawn','stonekin','thornling','ghoul','silkling'];
function spreadBroods(){
  S.flags.kk=S.flags.kk||{};if(S.mobs.filter(m=>m.nest&&m.alive).length>=5)return '';
  const ks=BROODS.filter(k=>S.mobs.filter(m=>m.alive&&m.k===k).length>=3&&S.turn-(S.flags.kk[k]||0)>=48);if(!ks.length||Math.random()>.45)return '';
  const k=ks[Math.floor(Math.random()*ks.length)],par=S.mobs.filter(m=>m.alive&&m.k===k&&!m.nest),p=par[Math.floor(Math.random()*par.length)];if(!p)return '';
  const occ=new Set(S.mobs.filter(m=>m.alive).map(m=>m.L+(kAt(m.c,m.r)))),L=p.L,vd=(c,r)=>L==='s'?Math.abs(c-VILLAGE[0])+Math.abs(r-VILLAGE[1]):0,cand=[];
  for(let r=1;r<CORE-1;r++)for(let c=1;c<CORE-1;c++){const d=Math.abs(c-p.hc)+Math.abs(r-p.hr);if(d<4||d>7||!passable(L,c,r)||'v^suWFRGbh'.includes(tileAt(L,c,r))||occ.has(L+(kAt(c,r)))||siteAt(L,c,r)!==undefined||fragAt(L,c,r)>=0||chestAt(L,c,r)>=0||beaconAt(L,c,r)>=0)continue;
    if(L==='s'&&(vd(c,r)<=VILLAGE_SAFE+3||BEACONS.some(([bc,br],i)=>S.lit[i]&&(c-bc)**2+(r-br)**2<=(BEACON_SAFE+1)**2)))continue;if(L===S.L&&Math.abs(c-S.px)+Math.abs(r-S.pz)<4)continue;cand.push([c,r,vd(c,r)]);}
  if(!cand.length)return '';cand.sort((a,b)=>a[2]-b[2]);const [c,r]=cand[Math.floor(Math.random()*Math.min(4,cand.length))];
  const m={k,L,c,r,hc:c,hr:r,alive:true,dead:0,once:true,born:S.turn,tr:'',nest:true};rollTemper(m);S.mobs.push(m);S.flags.nests=(S.flags.nests||0)+1;sfx('tell');
  return '<span class="gold">Word from Emberfall:</span> nobody has thinned the '+EN[k].name+'s, and they have spread. A new nest '+(L==='d'?'down in ':isLand(L)?'in ':'by ')+regionName(L,c,r)+', closer to the village.';
}
function worldTurn(pre){ // the world takes its turn: time passes, the dream spreads, monsters move, things come back
  S.pendingWorld=false;S.turn++;
  const out=pre?[pre]:[];{const h=honeyAt()||springAt();if(h)out.push(h);} // v0.38: the old skeps (finds.js)
  if(worn('bogwrap')&&S.hp<S.maxHp)S.hp++;
  stirTurn(out);millTurn(out);
  if(S.end==='fallen'){S.screen='ending';render();return;}
  const wasNight=night();
  S.mobs.forEach(m=>{if(!m.alive&&!m.once&&S.turn-m.dead>=40&&(m.L!==S.L||Math.abs(m.hc-S.px)+Math.abs(m.hr-S.pz)>7)){m.alive=true;m.hurt=0;m.c=m.hc;m.r=m.hr;rollTemper(m);}});
  // plan every monster's move
  const occ=new Set(S.mobs.filter(m=>m.alive).map(m=>m.L+kAt(m.c,m.r)));
  const moves=[];
  S.mobs.forEach((m,i)=>{
    if(!m.alive)return;const e=EN[m.k],L=m.L;
    const free=(c,r)=>passable(L,c,r)&&!'v^uWFRG'.includes(tileAt(L,c,r))&&siteAt(L,c,r)===undefined&&fragAt(L,c,r)<0&&chestAt(L,c,r)<0&&beaconAt(L,c,r)<0&&!personAt(L,c,r)&&(m.raid||Math.abs(c-m.hc)+Math.abs(r-m.hr)<=(e.leash||6))&&!occ.has(L+(kAt(c,r)))&&!(L===S.L&&c===S.px&&r===S.pz)&&!(m.k==='nightmare'&&(lightBars(m,c,r)||!inCore(c,r))); // v0.37 (answer 74): foes.js lightBars
    const dist=Math.abs(m.c-S.px)+Math.abs(m.r-S.pz),hunting=L===S.L&&dist<=senseOf(e);
    if(hunting&&dist===1){moves.push({i,path:[],hunt:true});return;}
    let path=[];
    if(hunting){ // shortest way to any tile next to you
      const d={},prev={},q=[[m.c,m.r]];d[kAt(m.c,m.r)]=0;let goal=null;
      while(q.length&&goal===null){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>12)break;
        for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!free(cc,rr))continue;d[n]=d[k]+1;prev[n]=k;
          if(Math.abs(cc-S.px)+Math.abs(rr-S.pz)===1){goal=n;break;}q.push([cc,rr]);}}
      if(goal!==null){let k=goal;while(k in prev){path.unshift([kC(k),kR(k)]);k=prev[k];}path=path.slice(0,mobSpd(m));}
    }else if(m.raid){path=raidPath(m,free); // v0.75: the miller's moths fly for the mill (people.js)
    }else if(m.k==='nightmare'){ // not hunting you: march on Emberfall. v0.25: from Waking, some go to snuff an unguarded Emberlight instead
      if(m.tgt>=0&&!(S.lit[m.tgt]&&!posted(m.tgt)))m.tgt=-1;
      const TB=m.tgt>=0?BEACONS[m.tgt]:null,there=(c,r)=>TB?(c-TB[0])**2+(r-TB[1])**2<=SNUFFR:Math.abs(c-VILLAGE[0])+Math.abs(r-VILLAGE[1])<=3;
      if(!there(m.c,m.r)){
        const d={},prev={},q=[[m.c,m.r]];d[kAt(m.c,m.r)]=0;let goal=null;
        while(q.length&&goal===null){const [c,r]=q.shift(),k=kAt(c,r);
          for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!free(cc,rr))continue;d[n]=d[k]+1;prev[n]=k;
            if(there(cc,rr)){goal=n;break;}q.push([cc,rr]);}}
        if(goal!==null){let k=goal;while(k in prev){path.unshift([kC(k),kR(k)]);k=prev[k];}path=path.slice(0,e.spd);}
      }
    }else if(!e.champ&&Math.random()<.5){let c=m.c,r=m.r;for(let s=0;s<Math.min(2,e.spd);s++){const o=DIRS4.map(([a,b])=>[c+a,r+b]).filter(([a,b])=>free(a,b));if(!o.length)break;[c,r]=o[Math.floor(Math.random()*o.length)];path.push([c,r]);}}
    if(path.length){occ.delete(L+(kAt(m.c,m.r)));const e2=path[path.length-1];occ.add(L+(kAt(e2[0],e2[1])));}
    moves.push({i,path,hunt:hunting});
  });
  if(!wasNight&&night())out.push('Night falls. Things hunt further in the dark.');
  if(S.L==='s'&&dreamAt(S.px,S.pz)&&!pre)out.push('You are standing in the dream.');
  if(hour()===7){out.push('Day '+dayNum()+' begins.');const news=ageBroods();if(news)out.push(news);const md=marshDawn();if(md)out.push(md);const nest=spreadBroods();if(nest)out.push(nest);nestDawn(out);} // v0.38: nests lay and hatch (foes.js)
  S.msg=out.join(' ');
  const maxLen=Math.max(0,...moves.map(m=>m.path.length));
  const done=()=>{
    worldBusy=false;
    const atk=moves.find(mv=>{const m=S.mobs[mv.i];return mv.hunt&&m.alive&&m.L===S.L&&Math.abs(m.c-S.px)+Math.abs(m.r-S.pz)===1;});
    if(atk){trip=null;const m=S.mobs[atk.i];S.prev=[S.px,S.pz];startFight(m.k,-1,atk.i,'foe');render();return;}
    if(S.stir>=100){trip=null;render();return;}
    save();if(world)world.sync();else render();tripOn();
  };
  if(!maxLen||window.NOFX){moves.forEach(mv=>{const p=mv.path[mv.path.length-1];if(p){S.mobs[mv.i].c=p[0];S.mobs[mv.i].r=p[1];}});done();return;}
  worldBusy=true;let s=0;
  const tick=setInterval(()=>{
    moves.forEach(mv=>{const p=mv.path[s];if(p){S.mobs[mv.i].c=p[0];S.mobs[mv.i].r=p[1];}});
    s++;if(s>=maxLen){clearInterval(tick);done();}
  },120);
  if(world)world.status();
}
function place(){if(world)world.status();}
/* v0.65 (code review 001, finding 004): a save that fails says so on screen until one works again; the game itself goes on */
let unsaved=false;
function save(){let ok=true;try{localStorage.setItem(SAVE,JSON.stringify(S));}catch(e){ok=false;}if(ok===unsaved){unsaved=!ok;const u=$('unsaved');if(u)u.hidden=ok;if(S.screen==='combat'&&typeof fitFight==='function')fitFight();}return ok;}

/* ---------- actions ---------- */
function enter(id){
  const n=NODES[id];
  if(id===0)S.screen='village';
  else if(n.event){S.ev={key:n.event,node:id};S.screen='event';}
  else{S.scene=id;S.screen='scene';}
}
function backToMap(){S.screen='map';if(S.pendingWorld&&world&&!window.NOFX){render();setTimeout(()=>{if(S.screen==='map'&&!busy&&!worldBusy)worldTurn();},250);return true;}
  if(S.pendingWorld){render();worldTurn();return true;}return false;}
function act(a,v){
  if(a==='goal'){const g=nextGoal();if(g&&S.screen==='map'){if(g.c!==undefined)tapTile(g.c,g.r);else{S.back='map';S.screen='quests';S.jsec='q:'+g.pin;render();}}return;}
  if(a==='qpin'){pinTap(v);render();return;}
  if(a==='pill'){const p=pillInfo();if(p&&!busy&&!worldBusy){audio.unlock();tapTile(p.c,p.r);}return;} // v0.25
  if(a==='hildpay'){if(S.flags.bounty&&S.flags.bounty.done){const p=PEOPLE.hild.at;S.screen='map';tapTile(p[0],p[1]);}return;} // v0.30: walk to Hild to be paid
  if(a==='bounty'){const m=bountyMob();if(m&&S.screen==='village'){S.screen='map';tapTile(m.c,m.r);}return;} // v0.16
  if(busy||worldBusy)return;audio.unlock();
  const was=S.screen==='combat';FXQ=[];fxT=0;
  if(a==='sound'){audio.toggle();render();return;}
  if(a==='zoom'){zoomed=!zoomed;sfx('ui');return;}
  if(a==='style'){if(STYLE[v]&&S.style===v&&S.c){const own=S.weapons.filter(k=>WPN[k].style===v);if(own.length>1){S.wield[v]=own[(own.indexOf(S.wield[v])+1)%own.length];sfx('w_'+v);render();}return;} // v0.18: tap your style again to swap weapons, free
    if(STYLE[v]&&S.wield[v]&&S.style!==v&&!(S.c&&S.c.pinned>0)){S.style=v;sfx('ui');render();}return;}
  if(a==='cmove'){if(S.screen!=='combat')return;const [c,r]=String(v).split(',').map(Number),R=cReach(),k=kAt(c,r);if(!(k in R.d)||k===kAt(S.c.hx,S.c.hz))return;
    const C=S.c,it=intent(),oppo=dist()===1&&!C.stun&&!C.opp&&it.style==='melee';
    C.ap-=R.d[k];C.hx=c;C.hz=r;sfx('st_'+groundOf(S.L,c,r));arrive();
    if(oppo){C.opp=true;const d=Math.max(1,Math.round(C.atk*.6*tri('melee',S.style))-S.def);S.hp-=d;C.log.push('You pull away and '+C.name+' strikes at your back for '+d+'.');sfx('hit');
      if(S.hp<=0){FXQ=[];defeat();render();return;}}
    render();return;}
  if(a==='bag'){if(S.screen==='combat'&&S.c){S.c.bag=!S.c.bag;sfx('ui');render();}return;}
  if(a==='wait'){trip=null;if(S.screen==='map'&&!walk_active()){sfx('ui');if(placeWait()){render();return;}worldTurn(dreamBite());}return;}
  if(!was)sfx('ui');
  if(S.screen==='create'&&typeof document!=='undefined'){const i=document.getElementById('hname');if(i&&typeof i.value==='string')S.name=i.value.replace(/[<>&"]/g,'').trim().slice(0,14);}
  if(a==='new'){S=fresh();reveal();S.screen='create';}
  else if(a==='look'){if(S.screen!=='create')return;const [k,x]=String(v).split(':');if(k==='sex'&&LOOK.sex[x])S.look.sex=x;else if((k==='skin'||k==='hair')&&LOOK[k][+x])S.look[k]=+x;else return;sfx('ui');} // v0.19
  else if(a==='looksok'){if(S.screen!=='create')return;S.screen='path';}
  else if(a==='diff'){if(!['create','path'].includes(S.screen)||!DIFF[v])return;S.diff=v;sfx(v==='nightmare'?'tell':'ui');}
  else if(a==='pick'){if(!['create','path'].includes(S.screen)||!CLASS[v])return;pickClass(v);sfx('lvlup');notice('Emberlight',(S.name?'<span class="gold">'+S.name+', '+CLASS[v].name.toLowerCase()+' of Emberfall.</span> ':'')+'Gods sleep in this country. Their children do not. Twelve demigods keep the twelve seals on the Gate below the lake where Oruun lies. Break all twelve and you can face him.<br><br><span class="stir">He is already reaching for the valley.</span> The bar at the top is <b>the Stir</b>: how close the Nightmare is to waking him. It rises every night, and every seal you break makes it surge. Nightmares climb out of his dream and march on Emberfall. Emberfall pushes the Stir back every dawn, and the stronger the village, the harder it pushes. <b>At 100, Emberfall falls asleep for good.</b> Light the old Emberlights, and bring home what you take from the demigods: the village grows on it.','intro2');}
  else if(a==='intro2'){notice('How a turn works','<span class="gold">Each turn you walk up to '+S.move+' tiles. Then the world takes its turn:</span> an hour passes, and every monster moves too. Tap further away and you walk on for up to '+STRIDE+' turns, until something is near. Tap again to stop. Monsters that reach you charge. Charge them first and you strike harder.<br><br>You carry one weapon, the '+WPN[S.wield[S.style]].name.toLowerCase()+'. Beat three monsters and someone in Emberfall will lend you a second. <span class="gold">Melee beats ranged, ranged beats magic, magic beats melee.</span> Watch what a thing is made of.<br><br>Some places are shut until you hold the right gift. Some of the valley is underground. The notice board in Emberfall has work, and the crowned champions of each brood wait in the far corners for when you are stronger.'+(myQuest()?'<br><br><span class="gold">Before you go:</span> '+QUESTS[myQuest()].giver+' has asked you for something. It is the first job in your Journal.':''),'map');}
  else if(a==='continue'){try{const d=loadSave();if(d&&d.screen&&d.dream)S=fixSave(d);}catch(e){}}
  else if(a==='choose'){
    const ev=EVENTS[S.ev.key],o=ev.opts[+v],txt=o.run();
    if(S.ev.node!==undefined)S.cleared[S.ev.node]=true;S.ev=null;notice(ev.title,herName(txt)+(o.sub?'<br><br><span class="gold">'+o.sub+'.</span>':''),'map');
  }
  else if(a==='ok'){const t=S.notice.then;S.notice=null;leaveArena();
    if(t==='intro2'){act('intro2');return;}
    if(t==='wake'){const n=NODES[13];S.L='s';S.px=n.c;S.pz=n.r+1;S.prev=[S.px,S.pz];startFight('oruun',13);}
    else if(t==='map'){if(helpFight()||shieldFight()){render();return;}if(S.c===null&&standTriggers()){render();return;}if(backToMap())return;}
    else S.screen=t;}
  else if(a==='fight'){const n=NODES[S.scene];startFight(n.enemy,n.id);sfx('gong');}
  else if(a==='leave'){S.scene=null;S.px=S.prev[0];S.pz=S.prev[1];if(backToMap())return;}
  else if(a==='stir'){if(S.screen!=='map')return;S.back='map';S.screen='quests';S.jsec='stir';jumpTo='stirp';sfx('hint');}
  else if(a==='gifts'||a==='quests'||a==='seals'){if(!['gifts','quests','seals','talents'].includes(S.screen))S.back=['smith','bforge','still'].includes(S.screen)?'village':S.screen;else if(S.screen!==a&&S.back==='village'&&a!=='quests')S.back='map';S.screen=a;}
  else if(a==='back'){const b=S.back||'map';if(b==='map'){if(backToMap())return;}else S.screen=b;}
  else if(a==='equip'){if(!has(v))return;const i=S.equip.indexOf(v);if(i>=0)S.equip.splice(i,1);else if(S.equip.length<SLOTS)S.equip.push(v);else return;}
  else if(a==='wear'){if(!equipItem(v))return;}
  else if(a==='talents'){S.screen='talents';}
  else if(a==='learn'){if(!learn(v))return;sfx('learn');}
  else if(a==='tsel'){S.tsel=v;}
  else if(a==='pchoose'||a==='plend'||a==='pbounty'||a==='pworn'||a==='thtake'||a==='thgive'||a==='unpgo'||a==='unpall'){if(!personAct(a,v))return;} // v0.27 (v0.30: Hild pays bounties)
  else if(a==='vsel'){if(S.screen!=='village')return;S.vsel=S.vsel===v?'-':v;}
  else if(a==='jsec'){if(S.screen!=='quests')return;S.jsec=S.jsec===v?'':v;sfx('ui');} // v0.37: open one Journal line
  else if(a==='smith'){S.screen='smith';}
  else if(a==='mtab'){const [g,t]=v.split(':');(S.mt=S.mt||{})[g]=t;S.mo='';if(g==='shop')S.screen='smith';sfx('ui');} // v0.63 (menus.js)
  else if(a==='mopen'){S.mo=S.mo===v?'':v;sfx('ui');}
  else if(a==='still'){S.screen='still';}
  else if(a==='brewmake'){const B=BREW[v];if(!B||!canBrew(v))return;for(const m in B.need)S.mats[m]-=B.need[m];if(B.drink)S.potions++;else S.brews[v]=(S.brews[v]||0)+1;sfx('chest');}
  else if(a==='candle'){if(!(S.brews.candle>0)||S.screen!=='gifts'||S.back!=='map'&&S.back!=='village')return;S.brews.candle--;addStir(-6);sfx('heal');
    notice('Ash candle','It burns with a small violet flame that smells of other people\'s sleep. The Stir falls by 6'+(S.L==='s'?', and the dream around you curls back from it':'')+'.','gifts');}
  else if(a==='village'){S.screen='village';}
  else if(a==='buyw'){const w=WPN[v];if(!w||!w.price||S.weapons.includes(v)||S.gold<w.price)return;S.gold-=w.price;S.weapons.push(v);S.wield[w.style]=v;sfx('chest');S.flags.wbought=v;} // v0.18: smith weapons
  else if(a==='build'){if(S.screen!=='village'||!buildIt(v))return;sfx('build');}
  else if(a==='recruit'){if(S.screen!=='village')return;const nm=recruit();if(!nm){sfx('ui');return;}sfx('build');S.msg=nm+' takes up the spear and walks out to the fences.';} // v0.31: fill an empty post
  else if(a==='post'){if(S.screen!=='village'||!togglePost(+v))return;sfx((S.posts||[]).includes(+v)?'kindle':'ui');} // v0.25 // v0.21: Emberfall's Hearth
  else if(a==='raise'){if(S.screen!=='village'||!raiseMark(v))return;sfx('build');setTimeout(()=>sfx(v==='aldous'?'bell':'goal'),600);} // v0.24: a landmark goes up
  else if(a==='forge'){const I=ITEM[v];if(!I||!I.price||ownItem(v)||S.gold<gearPrice(v))return;S.gold-=gearPrice(v);gainItem(v);sfx(I.rar==='epic'?'epic':'chest');}
  else if(a==='wield'){const w=WPN[v];if(!w||!S.weapons.includes(v))return;S.wield[w.style]=v;}
  else if(a==='take'){const q=S.quests[v];if(!q||q.st!==0)return;q.st=1;q.n=0;}
  else if(a==='map'){if(backToMap())return;}
  else if(a==='rest'){S.hp=S.maxHp;const h=hour(),n=((31-h)%24)||24,s0=S.stir,ro=[];for(let i=0;i<n;i++){S.turn++;stirTurn(ro);if(S.end)break;}
    S.mobs.forEach(m=>{m.hurt=0;if(!m.alive&&!m.once){m.alive=true;m.c=m.hc;m.r=m.hr;rollTemper(m);}});S.msg='You sleep until morning. The monsters are back. The Stir went '+(S.stir>=s0?'up '+(S.stir-s0):'down '+(s0-S.stir))+' in the night: '+S.stir+', '+STEPS[stepOf()].name+'.';
    if(S.end==='fallen'){S.screen='ending';render();return;}}
  else if(a==='shrine'){const g=shrineCost();if(S.gold<g)return;S.gold-=g;S.flags.offer=(S.flags.offer||0)+1;addStir(-10,null,'shrine');sfx('stepdown');}
  else if(a==='stirup'){addStir(10);sfx('stir');}
  else if(a==='bforge'){if(!bld('forge'))return;S.screen='smith';(S.mt=S.mt||{}).shop='forge';} // v0.26: Benna's forge (the old wpn, arm and boots upgrades are gone, review cleanup 6)
  else if(a==='mark'){const [k,m]=String(v).split(':');if(!(k==='armour'?setAMark(m):setWMark(k,m)))return;sfx('forge');setTimeout(()=>sfx('build'),260);}
  else if(a==='buy'){if(S.gold<12)return;S.gold-=12;S.potions++;}
  else if(a==='title'){S={screen:'title'};}
  else if(was){if((a==='strike'||a==='heavy'||a==='pin'||a==='burst')&&!stepIn()){render();return;}playerAct(a,v);}
  if(was&&FXQ.length&&!window.NOFX){
    const q=FXQ;
    if(world)world.play(q);else q.forEach(f=>setTimeout(()=>applyFx(f),f.t));
    busy=true;$('main').classList.add('wait');
    setTimeout(()=>{busy=false;$('main').classList.remove('wait');render();},fxT+(S.screen!=='combat'?950:430));
    return;
  }
  render();
}
let walking=false;const walk_active=()=>walking;
function applyFx(f){ // sound and health bars, in step with the animation
  sfx(f.type);
  const h=$('hpt'),hb=$('hpb'),ft=$('fht'),fb=$('fhb');
  if(h){h.textContent=Math.max(0,f.hp)+'/'+S.maxHp;hb.style.width=Math.max(0,f.hp)/S.maxHp*100+'%';}
  if(ft){ft.textContent=f.fhp+'/'+f.fmax;fb.style.width=f.fhp/f.fmax*100+'%';}
}

/* ---------- views ---------- */
function eye(){
  const st=S.stir??20,o=st/100,up=30-62*o,dn=30+40*o;
  const lid=`M10 30 Q100 ${up} 190 30 Q100 ${dn} 10 30Z`;
  return `<svg viewBox="0 0 200 60" role="img" aria-label="Oruun's eye, ${st} percent open"><defs><clipPath id="lid"><path d="${lid}"/></clipPath></defs>
  <g class="breathe"><g clip-path="url(#lid)"><rect width="200" height="60" fill="#241433"/><circle cx="100" cy="30" r="17" fill="var(--stir)"/><circle cx="100" cy="30" r="7" fill="#17140f"/></g>
  <path d="${lid}" fill="none" stroke="var(--mist)" stroke-width="3"/>
  <path d="M10 30 Q100 ${30+40*Math.max(o,.18)} 190 30" fill="none" stroke="var(--mist)" stroke-width="3"/></g></svg>`;
}
/* v0.28 (review 2 cleanup 5): the Stir's own card in the Journal. Five steps in their colours, the one you are in lit, and what moves it, as chips */
let jumpTo='';
function stirCard(){const k=stepOf(),P=STEPS[k],lit=Object.keys(S.lit).length;
  return `<div class="panel stirc" id="stirp"><h3>The Stir: <span style="color:${P.col}">${P.name}</span> <small class="dim">${S.stir} of 100</small></h3>
  <div class="ssteps">${STEPS.map((q,i)=>`<span class="${i===k?'now':i<k?'past':''}" style="--c:${q.col}"><b>${q.name}</b><small>${i*20}</small></span>`).join('')}<span class="end"><b>Asleep</b><small>100</small></span></div>
  <p class="dim">${P.say}</p>
  <div class="schips"><span class="up"><img class="ic" alt="" src="${url('i_moon')}">Each night <b>+${nightRise()}</b></span><span class="dn"><img class="ic" alt="" src="${url('i_flame')}">${stirHeld()?`Dawn <b>−${hearth()} to ${stirHeld()}</b>`:`Each dawn <b>−${hearth()}</b>`}</span><span><img class="ic" alt="" src="${url('i_seal')}">A seal <b>+${sealRise(sealsDone()+1)}</b></span><span><img class="ic" alt="" src="${url('b4:lantern:i_flame')}">Emberlights <b>${lit}/${BEACONS.length}</b></span><span class="sk"><img class="ic" alt="" src="${url(POW.storm.icon)}">Your skills <b>×${pot().toFixed(2)}</b></span></div><p class="dim sm">The higher the Stir, the harder your demigod skills land.</p></div>`;} /* v0.34 (review 3 cut 1): skills ×N lives here, not on the Stir bar */
function head(){ // v0.20: one clock. The Stir in five named steps, the step you are in lit, and what it does to your skills
  const st=S.stir??STIRR.start,k=stepOf(st),P=STEPS[k];
  {const g=$('god'),tap=S.screen==='map';if(g.dataset&&g.classList){if(tap)g.dataset.a='stir';else delete g.dataset.a;g.classList.toggle('tap',tap);}} // v0.28 (review 2 cleanup 5): the one place the Stir shows on the map; tap it for the Journal's Stir card
  $('god').innerHTML=eye()+`<div class="meta"><div class="row"><span>Stir <b class="stirstep" style="color:${P.col}">${P.name}</b></span><span class="val num" style="color:${P.col}">${st}<small class="dim">/100</small>${S.screen==='map'?'<i class="gtap">›</i>':''}</span></div><div class="stirbar" aria-label="The Stir: ${st} of 100, ${P.name}">${STEPS.map((q,i)=>`<i class="${i===k?'now':''}"><b style="width:${Math.max(0,Math.min(100,(st-i*20)*5))}%;background:${q.col}"></b>${heldBar(i)}</i>`).join('')}</div></div>`;
  const show=!['title','ending','create','path'].includes(S.screen);
  $('stats').style.display=show?'flex':'none';
  if(show){const ic=n=>'<img alt="" src="px/b11/icon-'+n+'.png">'; // v0.63: one slim line; attack, defense and level live in the Kit
    $('stats').innerHTML=`<div class="hp">${ic('heart')}<div class="bar h"><i id="hpb" style="width:${Math.max(0,S.hp)/S.maxHp*100}%"></i><span class="num" id="hpt" aria-label="Health">${Math.max(0,S.hp)}/${S.maxHp}</span></div></div><span class="g num u11-gold" aria-label="Gold">${ic('coin')}${S.gold}</span><span class="num u11-pot" aria-label="Potions">${ic('pot')}${S.potions}</span>${S.screen==='combat'?'':`<span class="stir num u11-seals" aria-label="Seals broken">${ic('seal')}${sealsDone()}/12</span>`}`;}
}
const btn=(a,v,title,sub,cls,dis,ic)=>`<button data-a="${a}"${v!==''&&v!==undefined?` data-v="${v}"`:''} class="${cls||''}"${dis?' disabled':''}>${ic?`<img class="ic" alt="" src="${url(ic)}">`:''}<span class="tx"><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;
const soundBtn=()=>btn('sound','',audio.isOn()?'Sound: on':'Sound: off','','');
const list=a=>a.length?a.join(', '):'nothing';
/* v0.19: the game no longer says which style or type is best. You see a body and a stance; what you learn by hitting goes in the Bestiary. */
const BODYLOOK={wing:'Thin wings of dust, quick in the air.',fluid:'A sloshing body that closes over wounds.',stone:'Heavy stone. Blades skid; it might crack.',
 plant:'Woody limbs and thorn, dry in places.',bone:'Bone and grave cloth, held by habit.',ember:'Ash and live ember; it hisses.',flesh:'Hide and muscle, nothing strange.',
 chitin:'Hard plates over soft joints.',iron:'Old iron, rusted at the seams.',root:'Root and soil; cut, it bleeds sap.',glass:'Glass, ringing, brittle at the edges.',dream:'Not quite there. No body you know.'};
const STANCE={melee:'It wants to close in.',ranged:'It keeps its distance.',magic:'It hangs back, gathering light.'};
const known=(k,ty)=>S.best&&S.best[k]?S.best[k][ty]||'':'';
function learnBody(k,ty){if(!ty||!EN[k])return;const m=bodyMult(ty,EN[k].body),v=m>1?'w':m<1?'r':'n',B=S.best=S.best||{},b=B[k]=B[k]||{};if(b[ty]===v)return;b[ty]=v;if(S.c&&v!=='n')S.c.log.push('<span class="calm">Bestiary: '+(v==='w'?cap(ty)+' finds a weak spot':cap(ty)+' is shrugged off')+'.</span>');}
const foundLine=k=>{const b=(S.best||{})[k]||{},w=Object.keys(b).filter(t=>b[t]==='w'),r=Object.keys(b).filter(t=>b[t]==='r');return w.length||r.length?'You found: '+(w.length?list(w)+' hurt'+(w.length>1?'':'s')+' it':'')+(w.length&&r.length?'; ':'')+(r.length?list(r)+' barely '+(r.length>1?'mark':'marks')+' it':'')+'.':'';};
const bodyLine=(k,st)=>{const e=EN[k];if(st==='-')return BODYLOOK[e.body];return BODYLOOK[e.body]+' '+(STANCE[st||e.style]||'')+(foundLine(k)?' <span class="gold">'+foundLine(k)+'</span>':'');};
const champMob=k=>S.mobs.find(m=>m.k===k);
const champsDown=()=>CHAMPS.filter(k=>{const m=champMob(k);return m&&!m.alive;}).length;
const champRows=()=>`<div class="seals">${CHAMPS.map(k=>{const e=EN[k],m=champMob(k),down=m&&!m.alive;
  return `<div class="seal${down?' done':''}"><img alt="" src="${url(e.spr)}"><span><b>${e.name}${down?': gone':''}</b><small>${down?'Left you '+ITEM[e.loot].name+'.':cap(e.where)+'. Best met at level '+e.lvl+' or so.'}</small></span></div>`;}).join('')}</div>`;
const questOpen=()=>Object.values(S.quests).filter(q=>q.st>0&&q.st<9).length;
const where=id=>{const n=NODES[id];return regionName(n.L,n.c,n.r)+(n.L==='d'?', below':'');};

/* v0.16: your build at a glance, at the top of the Kit: paths, what each style hits for, your hybrid and what opens the next one */
const strikePow=st=>!S.wield[st]?0:S.atk+WPN[S.wield[st]].pow+wmAtk(WPN[S.wield[st]])+styleBonus(st); // v0.26: a forge mark counts
function bestiary(){ // v0.19: what you have learned by hitting things
  const ks=Object.keys(S.best||{}).filter(k=>EN[k]);
  return `<div class="panel bst"><h3>Bestiary</h3>${ks.length?ks.map(k=>`<div class="brow"><img alt="" src="${url(EN[k].spr)}"><p><b>${EN[k].name}</b> <span class="dim">${window.B4&&({wing:1,fluid:1,stone:1,plant:1,bone:1,chitin:1,dream:1})[EN[k].body]?`<img class="b4i" alt="" src="${B4.icon({wing:'wings',plant:'thorn'}[EN[k].body]||EN[k].body,24)}">`:''}${BODYLOOK[EN[k].body]}</span>${foundLine(k)?' <span class="gold">'+foundLine(k)+'</span>':''}</p></div>`).join(''):'<p class="dim">Nothing yet. Every monster you hit is written here: which of your blows hurt it, and which it shrugged off.</p>'}</div>`;}
function tipsPanel(){const t=S.flags&&S.flags.tipt||{},ks=Object.keys(t);return ks.length?`<div class="panel"><h3>Tips you have seen</h3>${ks.map(k=>'<p class="dim sm">'+t[k]+'</p>').join('')}</div>`:'';}
const wayRow=k=>{const C=CLASS[k],col=REGION[TALENT[C.talent].path].col;return `<span class="way" style="border-color:${col}"><img alt="" src="${url(C.way.icon)}"><span><b style="color:${col}">${C.way.name}</b><span>${C.way.line}</span></span></span>`;}; // v0.32 (answer 64)
function buildCard(){
  const sts=['melee','ranged','magic'],pw=sts.map(strikePow),top=Math.max(...pw);
  const regs=Object.keys(REGION).filter(g=>inPath(g)),paths=regs.map(g=>`<div class="bp"><b style="color:${REGION[g].col};width:96px">${REGION[g].name}</b><span class="pips">${(S.tal||[]).filter(k=>TALENT[k].path===g).map(k=>'<i class="on'+(TALENT[k].size==='keystone'?' cap':'')+'" style="background:'+REGION[g].col+';border-color:'+REGION[g].col+'"></i>').join('')}</span></div>`).join('');
  const tiles=sts.map((st,i)=>`<div class="bs${pw[i]===top?' top':''}"><small>${STYLE[st].name}</small><b>${pw[i]||'–'}</b><em>${!pw[i]?'no weapon':pw[i]===top?'strongest':WPN[S.wield[st]].name.replace(/^(The |Old )/,'')}</em>${styleNote(st)}</div>` /* v0.39: who lends the next weapon, and wear-in pips (people.js) */).join('');
  const rules=(S.tal||[]).filter(k=>TALENT[k].size!=='small'),hl=rules.length?rules.map(k=>'<span class="hy" style="color:'+REGION[TALENT[k].path].col+'">'+TALENT[k].name+'</span>').join(' · '):'<span class="dim">No rules yet: take a strong talent in the tree.</span>';
  return `<div class="panel bcard">${face25(64)}<h2>Your build</h2><p class="dim">${S.name?S.name+', ':''}<b style="color:${REGION[titleOf()].col}">${titleName()}</b> · level ${S.lvl} · ${dif().name}</p>
  ${S.cls&&CLASS[S.cls]?wayRow(S.cls):''}<div class="bpaths">${paths}</div><div class="bstyles">${tiles}</div><p class="bhy">${hl}</p>
  <p class="dim">Health ${S.maxHp} · Defense ${S.def} · Walk ${walkN()} · Skills ×${pot().toFixed(2)}</p></div>`;
}

/* v0.16: the living valley talks. Emberfall reacts to what you last did, and posts a bounty on a monster that has grown out there.
   S.flags.deed {k,name,day} is set by win, defeat and lightBeacon; S.flags.bounty {i,k,tr,gold,by} is a live mob with a temper. */
const DEEDTXT={
 seal:[n=>`Pell has put a ${n} shaped out of bread in her window. "So the others know we saw it fall," she says.`,n=>`The children are playing at ${n} in the square. Nobody wants to be the one who loses.`,n=>`Old Bram raises his cup to you across the square. "${n}. I would not have believed it."`],
 champ:[n=>`Old Teodor has nailed a notch into the notice board for ${n}. "Crowned ones do not come back," he says. "That one is done."`,n=>`The smith wants to see what was left of ${n}. "Bring me a piece next time. I'll make something of it."`],
 grizzled:[n=>`They are still talking about the old ${n} you brought down. It gets bigger with every telling.`],
 ring:[()=>`Greta is washing on the marsh road again, with her mother's ring on. She sings while she does it, badly, and very loud, so the reeds know she is there.`,()=>`Greta tells anyone at the well that ${S.name||'somebody'} went into the reeds for her ring and came out with it, "and all their fingers".`], // v0.30
 bounty:[n=>`Hild has crossed ${n} out of Aske's book with a coal from the fire. The children want to see the page.`,n=>`Old Teodor says ${n} was his, really, and he was only letting ${S.name||'you'} have it. Nobody argues. It is Teodor.`], // v0.30
 fell:[n=>`Wenna checks your eyes without asking. "${n} put you down. Look at how it fought, love, then go back."`,n=>`Hild says she carried you in herself. "${n} is still out there. So are you. That is the important part."`],
 light:[n=>`You can see the Emberlight at ${n} from the square tonight. People keep stopping to look.`],
 build:[n=>`The new ${n.charAt(0).toLowerCase()+n.slice(1)} went up overnight. "${S.name||'You'} hauled the timber; we only had to stand it up," says the smith.`,n=>`Children keep climbing the new ${n.charAt(0).toLowerCase()+n.slice(1)}. Nobody has the heart to stop them. "Ask ${S.name||'the one who brought the salvage'}," they say.`],
 home:[n=>`${n} are back in Emberfall. Their youngest keeps asking if ${S.name||'the one with the lantern'} is real.`,n=>`${n} came home with a cart of pots and one goat. The goat has already been in the granary.`,n=>`Smoke from ${n.replace(/^The /,'the ')}'s chimney this morning. People stop to look at it, the way they look at the Emberlights.`],
 tam:[()=>`Tam has told the whole square how he held the Thornwood for three days with a hatchet. By tonight it will be four days and two hatchets.`,()=>`The woodcutter has started back into the Thornwood, with Tam carrying the lantern. "Not too far," says Tam, very loudly.`], // v0.29
 watch:[n=>`${n} speared a Nightmare at the fences last night and has not stopped talking about it. "Tell ${S.name||'our hero'} it was a clean one."`,n=>`"It came right up to the stakes," says ${n}. "Then it didn't." ${n} has told it nine times today.`,n=>`There is a new notch on ${n}'s spear. The children count it every morning.`],
 mark:[k=>`The ${MARK[k].name.replace(/^The /,'').toLowerCase()} stands in the square now. ${markLore(k)}`,k=>`People keep stopping by the ${MARK[k].name.replace(/^The /,'').toLowerCase()}. ${markLore(k)}`],
 snuff:[n=>`Nobody can see the Emberlight at ${n} from the square tonight. People keep looking anyway. "${S.name||'Someone'} will light it again," says Pell.`,n=>`Ysolde heard about ${n}. "A light nobody watches is a light the dark can reach," she says, and looks at the Lamp hall.`],
 post:[n=>`One of Ysolde's lamplighters walked out to ${n} at dusk with a pole and a bag of coal. "Tell ${S.name||'them'} it will not go out on my watch."`,n=>`The lamplighter at ${n} sent a boy back with a message: "Quiet out here. Too quiet. Send bread."`],
 guardfell:[n=>`Nobody walks ${n}'s stretch of fence tonight. ${n}'s lantern hangs on its hook in the square, lit, and nobody will put it out.`,n=>`They buried ${n} under the big oak with the spear. "Tell ${S.name||'our hero'} we held," Wenna says. "Tell them ${n} held."`],
 recruit:[n=>`${n} has taken up the spear. It is too long for them, and they will not hear a word about it.`,n=>`${n} walks the fence for the first time tonight, very straight, very slowly. "${S.name||'Our hero'} can sleep," ${n} says, to nobody.`],
};
function deed(k,name){if(S.flags)S.flags.deed={k,name,day:dayNum()};}
function bountyMob(){const b=S.flags.bounty;if(!b||b.done)return null;const m=S.mobs[b.i];return m&&m.alive&&m.k===b.k&&m.tr===b.tr?m:null;}
function postBounty(){ // a villager names the nearest grown monster on the surface
  if(bountyMob()||S.flags.bounty&&S.flags.bounty.done)return;S.flags.bounty=null; // v0.30: a bounty that is down waits for Hild to pay it
  const [vc,vr]=[NODES[0].c,NODES[0].r];let best=-1,bd=1e9;
  S.mobs.forEach((m,i)=>{if(!m.alive||!m.tr||m.L!=='s'||EN[m.k].champ||m.k==='nightmare')return;const d=mdist(m.c,m.r,vc,vr)+(m.tr==='grizzled'?-4:0);if(d<bd){bd=d;best=i;}});
  if(best<0)return;const m=S.mobs[best],e=EN[m.k];
  S.flags.bounty={i:best,k:m.k,tr:m.tr,gold:Math.round(e.gold*(m.tr==='grizzled'?2.5:1.8))+4*sealsDone(),by:'Hild'}; // v0.30 (plan item 5): Hild keeps Aske's bounty book
}
function dirFrom(c,r){const dx=c-NODES[0].c,dz=r-NODES[0].r;return (dz<-1?'north':dz>1?'south':'')+(dx>1?'-east':dx<-1?'-west':'').replace(/^-/,'');}
function bldCard(k){ // v0.21: one card per building: what it is now, what the next level does, and what it costs
  const B=BUILD[k],l=bld(k),c=bldCost(k),ok=canBuild(k),max=!c,chip=(ic,n,have)=>`<i class="cst${have<n?' short':''}"><img alt="" src="${url(ic)}">${n}</i>`;
  const pips=B.names.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('');
  return `<button data-a="build" data-v="${k}" class="bld${l?' has':''}${ok?' ok':''}"${!ok&&!max?' aria-disabled="true"':''}><img class="ic" alt="" src="${url(B.icon)}"><span class="tx"><b>${max?B.names[l-1]:(l?'Raise: ':'Build: ')+B.names[l]}</b><small>${max?B.desc[l-1]:B.desc[l]}</small>
   <span class="brow2"><span class="pips">${pips}</span>${max?'<i class="cst done">Complete</i>':chip('i_salv',c[0],S.salv||0)+(c[1]?chip('i_prov',c[1],S.prov||0):'')}${l&&k==='tower'&&S.flags.unfed?'<i class="cst short">Unfed</i>':''}</span></span></button>`;} // v0.31: who is on the watch moved to guardRow()
function guardRow(){if(!bld('tower'))return ''; // v0.31 (answers 52, 65): the watch, its tier, every guard's wounds, the fallen, and an empty post to fill
  const hp=gHp(),gd=g=>`<i class="gd${g.w?' hurt':''}"><img alt="" src="${url('guard')}"><b>${g.nm}</b><span class="wp">${Array.from({length:hp},(_,i)=>`<i class="${i<hp-(g.w||0)?'on':''}"></i>`).join('')}</span>${g.kills?'<small>✦'+g.kills+'</small>':''}</i>`;
  const fell=((S.flags&&S.flags.fallen)||[]).slice(-3),ok=canRecruit();
  return `<h3 class="sm">The watch <span class="dim">· ${GTIER[gTier()]} · ${hp} wounds each</span></h3><div class="gds">${guards().map(gd).join('')}${Array.from({length:emptyPosts()},()=>`<button data-a="recruit" class="gd empty${ok?' ok':''}"${ok?'':' aria-disabled="true"'}><img alt="" src="${url('i_prov')}"><b>Post a guard</b><small>${GUARD.recruit} Provisions</small></button>`).join('')}</div>${fell.length?`<p class="dim sm fell">Fallen: ${fell.join(', ')}. Their lanterns stay lit in the square.</p>`:''}`;}
function markCard(k){ // v0.24, v0.27: one seal relic or landmark, opened from its tile
  const M=MARK[k];if(!M)return '';const chip=(ic,n,have)=>`<i class="cst${have<n?' short':''}"><img alt="" src="${url(ic)}">${n}</i>`;
  if(hasMark(k))return `<p class="mlore"><img alt="" src="${url(M.spr)}"><span><b>${M.name}</b>${M.job?' <span class="good">'+M.job+'</span>':''} <span class="dim">${markLore(k)}</span></span></p>`;
  const ok=canRaise(k);return `<button data-a="raise" data-v="${k}" class="bld mk${ok?' ok':''}"${ok?'':' aria-disabled="true"'}><img class="ic" alt="" src="${url(M.spr)}"><span class="tx"><b>Raise: ${M.name}</b><small>${M.relic}.${M.job?' '+M.job:''} ${(marksUp()+1)%MARKHEARTH?'':'<span class="gold">+1 Hearth.</span>'}</small><span class="brow2">${chip('i_salv',MARKCOST[0],S.salv||0)}${chip('i_prov',MARKCOST[1],S.prov||0)}</span></span></button>`;}
// v0.25: lamplighters at the Emberlights, chosen in the Hearth panel under the Lamp hall
function postRow(){if(!bld('hall'))return '';const n=(S.posts||[]).filter(i=>posted(i)).length;
  return `<h3 class="sm">Lamplighters <span class="dim">${n} of ${postCap()} posted${S.flags.pUnfed?' · <span class="bad">unfed</span>':''}</span></h3><div class="psts">${BEACONS.map(([c,r],i)=>{const on=(S.posts||[]).includes(i)&&S.lit[i],g=S.gutter&&S.gutter[i];
    return `<button data-a="post" data-v="${i}" class="pst${on?' on':''}${g?' bad':''}"${S.lit[i]?'':' disabled'}><img alt="" src="${url(on?'lamplighter':S.lit[i]?'b4:lantern:i_flame':'beacon')}"><span><b>${cap(lightName(i).replace(/^the /,''))}</b><small>${!S.lit[i]?'dark':on?'guarded':g?'guttering!':'tap to post'}</small></span></button>`;}).join('')}</div>`;}
// v0.25: the Emberfall pill on the map. One thing at a time: a light guttering (go and save it), a relic waiting, or something to build
let pillKey='';
function pillInfo(){if(!S||S.screen!=='map'||S.L!=='s'||!S.flags)return null;
  const g=Object.keys(S.gutter||{}).map(Number).find(i=>S.lit[i]);if(g!==undefined){const [c,r]=BEACONS[g];return {k:'g'+g,ic:'b4:lantern:i_flame',cls:'bad',t:'Emberlight guttering',s:cap(lightName(g))+' · Nightmare at its edge',c,r};}
  const mk=Object.keys(MARK).find(canRaise);if(mk)return {k:'m'+mk,ic:MARK[mk].spr,t:'Relic waiting',s:'Raise '+(/^(The |\w+'s )/.test(MARK[mk].name)?'':'the ')+MARK[mk].name.replace(/^The /,'the '),c:VILLAGE[0],r:VILLAGE[1]};
  const bk=['tower','wall','granary','hall','forge'].find(canBuild);if(bk)return {k:'b'+bk,ic:BUILD[bk].icon,t:'Emberfall can build',s:BUILD[bk].names[bld(bk)],c:VILLAGE[0],r:VILLAGE[1]};
  return null;}
function talkHtml(){
  postBounty();const out=[],d=S.flags.deed;
  if(d&&DEEDTXT[d.k]&&dayNum()-d.day<=2){const L=DEEDTXT[d.k];out.push('<p class="say">'+L[(d.day+d.name.length)%L.length](d.name)+'</p>');}
  else if(onWatch().length&&dayNum()%3===1){const g=onWatch()[dayNum()%onWatch().length];out.push('<p class="say">'+g.nm+', '+GUARDW[g.nm]+', walks the fields with the lantern tonight'+(g.kills?' ('+g.kills+' Nightmare'+(g.kills>1?'s':'')+' so far)':'')+'. '+(S.name?'"Sleep, '+S.name+'. We have the fences."':'"Sleep. We have the fences."')+'</p>');}
  else if(dayNum()%2===0&&Object.keys(S.folk||{}).length){const fk=Object.keys(S.folk),id=fk[dayNum()%fk.length];out.push('<p class="say">'+PEOPLE[id].name+': '+herName(PEOPLE[id].after[S.folk[id]])+'</p>');} // v0.27: the square remembers what you told them
  else{const mood=[['Pell is trying a new loaf. It has raisins in it, which people have opinions about.','Old Bram is sharpening something he will never use again.'],['Somebody tied bells to the well rope so nobody sleeps by it.','Master Orrin is counting the lamps again.'],['People talk quietly, as if the lake could hear.','Wenna has moved her bed into the stillroom.']][band()];out.push('<p class="say">'+mood[dayNum()%2]+'</p>');}
  const b=S.flags.bounty,m=bountyMob();
  if(b&&b.done)out.push(`<button class="bounty" data-a="hildpay" data-v=""><img alt="" src="${portrait('p_hild')}"><div><small>Bounty · paid by Hild</small><b>${b.name||'The bounty'} is down</b><span>Hild has your money: <span class="gold">+${b.gold} gold</span> and more. <u>Tap to walk to her.</u></span></div></button>`); // v0.30
  if(m){const e=EN[m.k],far=mdist(m.c,m.r,NODES[0].c,NODES[0].r);out.push(`<button class="bounty" data-a="bounty" data-v=""><img alt="" src="${portrait(e.spr)}"><div><small>Bounty · ${b.by}</small><b>${mobName(m)}</b><span>${m.tr==='grizzled'?'Grown old and grizzled':TEMPER[m.tr].name} out by ${regionName('s',m.c,m.r)}, ${far} tiles ${dirFrom(m.c,m.r)||'away'}. Bring it down: <span class="gold">+${b.gold} gold</span>. <u>Tap to head out.</u></span></div></button>`);}
  return `<div class="panel talk"><h3>Talk of the square</h3>${out.join('')}</div>`;
}

const V={
 // title screen 'Emberfall at Dusk' (art and layout by ChatGPT, v0.49). v0.56: the Mage's Spellburst, walnut menus. v0.75: a protect and a choice. v0.76: keepsakes. Prototype version 0.94.
 title(){const saved=!!loadSave();return `<section class="efStart"><img class="vale" alt="" src="px/title/emberfall.png"><h1><img src="px/title/oruun.svg" alt="Oruun Sleeps — Emberlight" style="display:block;width:100%;height:auto"></h1><i style="left:16%;top:64%;animation-delay:-0s"></i><i style="left:24%;top:60%;animation-delay:-0.63s"></i><i style="left:51%;top:56%;animation-delay:-1.26s"></i><i style="left:72%;top:52%;animation-delay:-1.8900000000000001s"></i><i style="left:80%;top:64%;animation-delay:-2.52s"></i><i style="left:31%;top:60%;animation-delay:-3.15s"></i><i style="left:55%;top:56%;animation-delay:-3.7800000000000002s"></i><i style="left:46%;top:52%;animation-delay:-4.41s"></i><nav aria-label="Main menu">${saved?btn('continue','','Continue','','go'):''}${btn('new','',saved?'New Game':'Begin','','')}${soundBtn()}</nav></section>`;},
 create(){ // v0.19: who you are: name, woman or man, skin and hair. Shown in all three paths' clothes
  const lk=S.look||{sex:'f',skin:1,hair:1},sw=(k,i,col,lab)=>`<button data-a="look" data-v="${k}:${i}" class="sw${lk[k]===i?' on':''}" aria-label="${lab}" aria-pressed="${lk[k]===i}" style="--sw:${col}"></button>`;
  const plain=typeof window==='undefined'||!window.ART_SLOT||Object.keys(CLASS).some(k=>!window.ART_SLOT('hero/'+k+'/'+lk.sex+'/walk')); // v0.57: a painted hero has its own skin and hair, so the two rows show only while one is still the small drawing
  return `<div class="panel"><h2>Who are you?</h2><p class="dim">How Emberfall will know you. Your path comes next.</p></div>
  <div class="panel looks"><div class="lkpre">${Object.keys(CLASS).map(k=>`<figure class="lkf">${heroPic(CLASS[k].style,k,'class="hp"',lk)}<figcaption>${CLASS[k].name}</figcaption></figure>`).join('')}</div>
  <label class="lkname">Name <input id="hname" maxlength="14" autocomplete="off" spellcheck="false" placeholder="Your name" value="${S.name||''}"></label>
  <div class="lkrow"><span>Body</span>${Object.keys(LOOK.sex).map(k=>`<button data-a="look" data-v="sex:${k}" class="lks${lk.sex===k?' on':''}" aria-pressed="${lk.sex===k}">${LOOK.sex[k]}</button>`).join('')}</div>
  ${plain?`<div class="lkrow"><span>Skin</span>${LOOK.skin.map((c,i)=>sw('skin',i,c[0],c[1])).join('')}</div>
  <div class="lkrow"><span>Hair</span>${LOOK.hair.map((c,i)=>sw('hair',i,c[0],c[2])).join('')}</div>`:''}</div>
  <div class="stack">${btn('looksok','','Next: choose your path','','go')}</div>`;},
 path(){ // v0.12: choose your path
  return `<div class="panel"><h2>${S.name?S.name+', what':'What'} are you best at?</h2><p class="dim">Emberfall has three kinds of stubborn. Pick one. You start with its one weapon and earn the other two.</p></div>
  <div class="diffs" role="radiogroup" aria-label="Difficulty">${Object.keys(DIFF).map(k=>{const D=DIFF[k],on=(S.diff||'standard')===k;return `<button data-a="diff" data-v="${k}" role="radio" aria-checked="${on}" class="df df-${k}${on?' on':''}"><img alt="" src="${url(D.icon)}"><b>${D.name}</b></button>`;}).join('')}</div>
  <p class="dblurb"><b>${dif().name}:</b> ${dif().blurb}</p>
  <div class="stack">${Object.keys(CLASS).map(k=>{const C=CLASS[k];return `<button data-a="pick" data-v="${k}" class="cls cls-${k}">${heroPic(C.style,k,'class="cp"')}<span class="tx"><b>${C.name}</b><small class="st">${STYLE[C.style].name} · ${PATHS[TALENT[C.talent].path].name} talents</small><small>${C.blurb}</small><small class="gold">${C.start}</small>${wayRow(k)}</span></button>`;}).join('')}</div>`;}, // v0.32: the class's own way with its kit, instead of the first talent's line
 notice(){const n=S.notice;return `<div class="panel"><h2>${n.title}</h2><div>${n.body}</div></div>${btn('ok','','Continue','','go')}`;},
 map(){return '';},
 scene(){ // v0.33 (interface): the card before a boss fight, folded: what it says, then three icon rows and your kit as chips, and Fight above the fold
  const n=NODES[S.scene],e=EN[n.enemy],A=ARENAS[arenaKey(n.enemy)],st=e.style||'magic';
  const name=e.boss&&fragsFound()===6?'<p class="gold">You know his true name. You can speak it once, in the fight.</p>':e.boss?'<p class="dim sm">Dream shards found: '+fragsFound()+' of 6.</p>':'';
  const row=(ic,html,cls)=>`<div class="srow${cls?' '+cls:''}"><img alt="" src="${url(ic)}"><p>${html}</p></div>`;
  const kit=stylesOwned().map(s=>`<i class="kchip"><img alt="" src="${url(WPN[S.wield[s]].icon)}">${WPN[S.wield[s]].name}</i>`).join('')+S.equip.map(p=>`<i class="kchip k"><img alt="" src="${url(POW[p].icon)}">${POW[p].name}</i>`).join('');
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait(e.spr)}"><div><h2>${e.name}</h2><span class="dim">${e.kind}</span></div></div>
  <div class="panel says">${e.say.map(l=>`<p>${l}</p>`).join('')}</div>
  <div class="panel scard">${row(STYLE[st].icon,e.tell)}${row('i_eye',bodyLine(n.enemy),'calm')}${row('i_seal','<b>'+A.name+'</b>'+(ARENATXT[n.enemy]?ARENATXT[n.enemy].map(l=>'<span class="rl">'+l+'</span>').join(''):' '+A.line),'arn')}${name}
  <p class="kchips"><span class="dim sm">You hold</span>${kit}</p></div>
  <div class="stack">${btn('fight','','Fight','','go',false,'i_sword')}</div>
  <div class="grid">${btn('gifts','','Change kit','Weapons, gear, skills','',false,'i_echo')}${S.woke?'':btn('leave','','Walk away','','',false,'i_back')}</div>`;},
 seals(){
  const rows=SEALS.map(id=>{const n=NODES[id],e=EN[n.enemy],done=S.cleared[id];
    return `<div class="seal ${done?'done':''}"><img alt="" src="${url(done?'i_seal':e.spr)}"><span><b>${done?e.name:'Unbroken seal'}</b><small>${done?'Broken. You took '+(e.gift?POW[e.gift].name:WPN[e.weapon].name)+'.':e.kind+'. '+where(id)+'.'}</small></span></div>`;}).join('');
  const open=sealsDone()===12;
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait('gate')}"><div><h2>The Gate</h2><p>${open?'All twelve seals are broken. The Gate stands open. Oruun\'s shore is beyond.':'Twelve seals, one for each of his children. '+sealsDone()+' broken.'}</p></div></div>
  <div class="seals">${rows}</div>${btn('back','','Done','','go')}`;},
 gifts(){
  const wp=['melee','ranged','magic'].map(s=>{const own=S.weapons.filter(w=>WPN[w].style===s);
    return own.map(w=>{const on=S.wield[s]===w,X=WPN[w];const r=wrarOf(w);return btn('wield',w,rarTag(r)+(on?'In hand: ':'')+X.name+suitPill(X),STYLE[s].name+'. '+X.desc,(on?'w ':'')+'r-'+r,on||own.length<2,X.icon);}).join('');}).join('');
  const rows=S.powers.filter(p=>POW[p].cd!==undefined).map(p=>{const P=POW[p],on=S.equip.includes(p);
    return btn('equip',p,(on?'Carried: ':'')+P.name+suitPill(P),(P.style?STYLE[P.style].name+' skill. ':'Any style. ')+P.desc+' <span class="calm">'+P.combo+'</span> Taken from '+P.from+'.',on?'k':'',!on&&S.equip.length>=SLOTS,P.icon);}).join('');
  return `${buildCard()}<p class="dim kitnote">One weapon in hand per style (swap free, even in a fight), five gear slots, ${SLOTS} skills. A skill works only in its own style, and opens ground in the world carried or not.</p>
  ${btn('talents','',(S.tp?'Talents: '+S.tp+' point'+(S.tp>1?'s':'')+' to spend':'Talents'),titleName()+': '+(S.tal||[]).length+' talents',S.tp?'go':'',false,'i_xp')}
  <h3>Weapons</h3><div class="stack">${wp}</div>
  <h3>Worn</h3><div class="seals">${Object.keys(GSLOT).map(s=>{const k=S.gear[s],I=k&&ITEM[k];return `<div class="seal ${k?'done r-'+rarOf(k):''}"><img alt="" src="${url(I?I.icon:GSLOT[s].icon)}"><span><b>${GSLOT[s].name}</b><small>${I?I.name:'Empty'}</small></span></div>`;}).join('')}</div>
  <h3>Gear: ${S.items.length} found</h3><div class="stack">${S.items.slice().sort((a,b)=>worn(b)-worn(a)).map(k=>{const I=ITEM[k],on=worn(k),sl=I.slot==='ring'?'Ring':GSLOT[I.slot].name;
const r=rarOf(k);
    return btn('wear',k,rarTag(r)+(on?'Worn: ':'')+I.name+suitPill(I),sl+'. '+I.desc+(on?' Tap to take it off.':' '+cmpLine(k,1))+setLine(k),(on?'w ':'')+'r-'+r,false,I.icon);}).join('')||'<p class="dim">Nothing yet. Demigods, some monsters, chests, quests and the Emberfall smith have gear.</p>'}</div>
  <h3>Satchel: ${brewCount()} brew${brewCount()===1?'':'s'}</h3><div class="stack">${Object.keys(BREW).filter(b=>S.brews[b]>0).map(b=>{const B=BREW[b],burn=b==='candle'&&(S.back==='map'||S.back==='village');
    return btn(burn?'candle':'brew_info',b,B.name+' ×'+S.brews[b],(burn?'Tap to burn it now: The Stir falls by 6, and the dream around you burns back.':(B.fight?'Use it in a fight. ':'')+B.desc),burn?'w':'',false,B.icon);}).join('')||'<p class="dim">Empty. Wenna in Emberfall brews from monster materials ('+Object.values(S.mats).reduce((a,n)=>a+n,0)+' carried).</p>'}</div>
  <h3>Skills: ${S.equip.length} of ${SLOTS} carried</h3><div class="stack">${rows||'<p class="dim">None yet. Demigods carry them.</p>'}${btn('back','','Done','','go')}</div>`;},
 quests(){return journalView();}, // v0.37 (review 3 cut 4): the Journal folds to about two phone screens; journal.js
 village(){
  const mood=['Lamps are lit. Someone is baking. Nobody here has had a bad dream in weeks.','People are sleeping in shifts. The baker has stopped making anything shaped like a face.','Half the houses are shuttered. The lake has started to steam.'][band()];
  const nw=Object.values(S.quests).filter(q=>q.st===0).length;
  const th=villageThreat(),siege=th.n;
  // v0.27 (review 2 cleanup 4): folded to about two phone screens. Buildings and landmarks are tiles; tap one to read, build or raise it
  const ks=Object.keys(BUILD),Rl=S.relics||{},mk=Object.keys(MARK).filter(x=>Rl[x]||hasMark(x));
  const ok=x=>x==='-'||(x&&(x[0]==='b'?BUILD[x.slice(2)]:mk.includes(x.slice(2)))),sel=ok(S.vsel)?S.vsel:(x=>x?'b:'+x:mk.find(canRaise)?'m:'+mk.find(canRaise):'')(ks.find(canBuild));
  const tile=(v,ic,nm,cl,foot)=>`<button data-a="vsel" data-v="${v}" class="vt ${cl}${sel===v?' on':''}" aria-label="${nm}"><img alt="" src="${url(ic)}"><b>${nm}</b>${foot}</button>`;
  const bt=ks.map(x=>{const B=BUILD[x],l=bld(x);return tile('b:'+x,B.icon,['wall','tower','granary','hall','forge'].includes(x)?{wall:'Wall',tower:'Watch',granary:'Granary',hall:'Lamps',forge:'Forge'}[x]:B.names[0],(l?'has':'')+(canBuild(x)?' ok':''),`<span class="pips">${B.names.map((_,n)=>`<i class="${n<l?'on':''}"></i>`).join('')}</span>`);}).join('');
  const mt=mk.length?`<div class="vtiles mk">${mk.map(x=>tile('m:'+x,MARK[x].spr,MARK[x].name,hasMark(x)?'has':canRaise(x)?'ok':'',''  )).join('')}</div>`:'';
  const det=!sel||sel==='-'?'':sel[0]==='b'?bldCard(sel.slice(2))+(sel==='b:hall'?postRow():sel==='b:tower'?guardRow():''):markCard(sel.slice(2));
  return `<div class="panel hearth"><div class="trow"><h2>Emberfall</h2><span class="dim">Day ${dayNum()}, ${dayPart().toLowerCase()}</span></div><p class="dim sm">${siege?'<span class="bad">Nightmares are at the fences.</span>':mood}</p>
   <p>Each dawn it holds back <b class="gold">${hearth()} Stir</b>. <span class="dim">Tonight: +${nightRise()}.</span></p>
   <div class="stores"><span class="store"><img alt="" src="${url('i_prov')}"><b>${S.prov||0}</b> Provisions</span><span class="store"><img alt="" src="${url('i_salv')}"><b>${S.salv||0}</b> Salvage</span></div>
   <div class="homes" aria-label="Homes: ${homes()} of ${HOMEAT.length}">${HOMEAT.map((_,i)=>`<img alt="" class="${i<homes()?(homesLit()?'lit':'dark'):i<homeCap()?'room':'no'}" src="${url(i<homes()&&!homesLit()?'housedark':'house')}">`).join('')}<small>${homes()&&!homesLit()?'<span class="bad">dark: the Stir is Rising</span> · still holding':homes()<homeCap()?'next family: '+HOMECOST+' Provisions':homes()<HOMEAT.length?'build to make room':''}</small></div>
   <div class="vtiles">${bt}</div>${mt}<div class="blds">${det}</div></div>
  ${talkHtml()}
  <div class="vacts">
  ${btn('quests','','Notice board',nw?nw+' new job'+(nw>1?'s':''):questOpen()+' in progress','',false,'i_scroll')}
  ${btn('rest','','Sleep','Full health. A night passes','k',false,'i_moon')}
  ${btn('smith','','The smith',S.gold+' gold',bld('forge')?'':'',false,'i_ring')}
  ${btn('still','','Stillroom',Object.values(S.mats).reduce((a,n)=>a+n,0)+' materials','',false,'i_still')}
  ${btn('buy','','Potion','12 gold · '+S.potions+' held','',S.gold<12,'i_potion')}
  ${btn('gifts','','Your kit',S.tp?'<span class="gold">'+S.tp+' talent point'+(S.tp>1?'s':'')+'</span>':'Gear and skills','',false,'i_echo')}
  ${btn('shrine','','Offering',shrineCost()+' gold: Stir −10','w',S.gold<shrineCost()||S.stir<=0,'idol')}
  ${btn('stirup','','Waking word','Stir +10. At 100 we fall','k',S.stir>=80,'idol')}
  </div><div class="stack">${btn('map','','Back to the valley','','go',false,'hero')}</div>`;},
 smith(){
    const nm=marksOn(); // v0.26 (cleanup 6): the flat whetstone, coat and boots are gone; Benna's forge does the work (v0.29, answer 54: paid in gold)
  const work=bld('forge')?btn('bforge','','Benna\'s forge',nm?nm+' mark'+(nm>1?'s':'')+' worked. Change them, or mark something else, for '+MARKGOLD()+' gold.':'Work a mark into a weapon or your armour: your choice of three, for '+MARKGOLD()+' gold.','go',false,'i_forge')
   :`<p class="tip"><b>No forge yet.</b> Benna works other people's iron on a borrowed fire. Build the <b>Forge</b> in Emberfall's Hearth and she will mark your own.</p>`;
  const forOf=k=>{const I=ITEM[k],b=Object.keys(I.bonus||{}).concat(I.ring?[I.ring]:[]);return I.cb?'any':b.length===1?b[0]:I.pot?'magic':'any';}; // v0.12: gear sorted by the build it serves
  const rows=[['melee','For the Warrior'],['ranged','For the Ranger'],['magic','For the Mage'],['any','For anyone, and the bridges']].map(([g,t])=>{const ks=smithList().filter(k=>forOf(k)===g);if(!ks.length)return '';
    return `<h3 class="sm${g==='hybrid'?' hyb':''}">${t}</h3>`+ks.map(k=>{const I=ITEM[k],own=ownItem(k),r=rarOf(k),x=I.cb&&TALENT[Object.keys(I.cb)[0]];
    return btn('forge',k,rarTag(r)+(own?'Yours: '+I.name:I.name+' · '+gearPrice(k)+' gold'+(gearPrice(k)<I.price?' <span class="good">(forge price)</span>':''))+suitPill(I),(I.slot==='ring'?'Ring':GSLOT[I.slot].name)+'. '+I.desc+(x&&!knowsMove(x.path)?' <span class="dim">Needs the move '+TSIDE.find(q=>q.k===x.path).move[0]+'.</span>':'')+(own?'':' '+cmpLine(k)),'r-'+r,own||S.gold<gearPrice(k),I.icon);}).join('');}).join('');
  const wrow=`<h3 class="sm">Weapons: a second damage type for each style</h3><p class="dim sm">Keep both: in a fight, tap the style again to swap. Free.</p>`+WSMITH.map(k=>{const X=WPN[k],own=S.weapons.includes(k),r=wrarOf(k),cur=WPN[S.wield[X.style]];
    return btn('buyw',k,rarTag(r)+(own?'Yours: '+X.name:X.name+' · '+X.price+' gold')+suitPill(X),STYLE[X.style].name+'. '+X.desc+(own?'':!cur?' <span class="cmp">Your first '+STYLE[X.style].name.toLowerCase()+' weapon.</span>':' <span class="cmp">Instead of '+cur.name+': '+cap(cur.type==='prism'?'prism':cur.type)+' → '+cap(X.type)+(X.pow===cur.pow?', same attack':', attack '+(X.pow>cur.pow?'+':'−')+Math.abs(X.pow-cur.pow))+'.</span>') /* v0.39 (answer 62): the swap hint once, above the cards */,'r-'+r,own||S.gold<X.price,X.icon);}).join('');
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait(window.B4&&B4.npc.p_benna?'p_benna':'i_ring')}"><div><h2>The smith</h2><p>Old Benna works by the light of the one forge in Emberfall that never went out. "Bring me gold, I'll bring you something that keeps you breathing."</p><p class="dim">You have ${S.gold} gold. New gear goes on if its slot is free.${bld('forge')>1?' <span class="gold">Her rare shelf is open: bridge gear at two thirds.</span>':''}</p></div></div>
  <h3>Work on what you have</h3><div class="stack">${work}</div>
  <div class="stack">${wrow}</div>
  <h3>Gear for sale</h3><div class="stack">${rows}${btn('village','','Back to the square','','go')}</div>`;},
 // v0.26 (emberfall-hearth.md step 7): Benna's forge. One mark per weapon, one on your armour, paid in gold (v0.29, answer 54), changed whenever you like
 bforge(){
  const lv=bld('forge'),cost=MARKGOLD(),poor=S.gold<cost;
  const wsec=S.weapons.map(k=>{const X=WPN[k],cur=wmarkOf(k);
    return `<h3 class="sm">${X.name} <span class="dim">${STYLE[X.style].name}${cur?' · '+WMARK[cur].name:''}</span></h3><div class="stack">`
    +Object.keys(WMARK).map(m=>{const M=WMARK[m],on=cur===m;
      return btn('mark',k+':'+m,(on?'Worked: ':'')+M.name,M.desc+(on?' <span class="dim">'+M.say+'</span>':''),on?'w':'',on||poor,M.icon);}).join('')+`</div>`;}).join('');
  const asec=lv?`<h3 class="sm">Your armour <span class="dim">${AMARK[S.amark]?AMARK[S.amark].name:'unmarked'}</span></h3><div class="stack">`
    +Object.keys(AMARK).map(m=>{const M=AMARK[m],on=S.amark===m;
      return btn('mark','armour:'+m,(on?'Worked: ':'')+M.name,M.desc+(on?' <span class="dim">'+M.say+'</span>':''),on?'w':'',on||poor,M.icon);}).join('')+'</div>'
    :`<p class="tip"><b>Armour marks</b> need a forge. Benna will not put a rivet in anything on a borrowed fire.</p>`;
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait(window.B4&&B4.npc.p_benna?'p_benna':'i_forge')}"><div><h2>Benna's forge</h2><p>${lv>2?'The master forge roars day and night, and half the village warms its hands at it.':lv>1?'The great forge takes two to work it. Dunn pumps, Benna hammers.':'The new forge is small and very hot. "Now then, '+(S.name||'you')+'. Bring me gold and tell me what you want it to do."'}</p>
   <p class="dim">A mark costs <b class="gold">${cost} gold</b>. You have ${S.gold}. Change a mark whenever you like; the old one goes back in the fire.</p></div></div>
  ${poor?'<p class="tip"><b>Not enough gold.</b> Every fight pays some; demigods and bounties pay most.</p>':''}
  <h3>Your weapons</h3>${wsec}
  <h3>Your armour</h3>${asec}
  <div class="stack">${btn('smith','','Back to the smith','','go')}${btn('village','','Back to the square','','go')}</div>`;},
 still(){
  const have=Object.keys(MAT).filter(m=>S.mats[m]>0).map(m=>`<div class="seal done"><img alt="" src="${url(MAT[m].icon)}"><span><b>${MAT[m].name} ×${S.mats[m]}</b><small>From ${EN[MAT[m].from].name}s</small></span></div>`).join('');
  const rows=Object.keys(BREW).map(b=>{const B=BREW[b],n=S.brews[b]||0,ok=canBrew(b);
    return btn('brewmake',b,B.name+(n?' · '+n+' carried':''),'Needs '+needTxt(b)+'. '+B.desc+(n>=BREWMAX?' You can carry '+BREWMAX+'.':''),ok?'w':'',!ok,B.icon);}).join('');
  return `<div class="panel row"><img class="portrait" alt="" src="${portrait('i_still')}"><div><h2>Wenna's stillroom</h2><p>Wenna boils what the dream leaves behind. "Moth dust burns. Silk holds. Salt wakes you up. Bring me the bits and I'll brew; no charge, I like the smell."</p><p class="dim">Every monster you kill leaves something. Brews go in your satchel: open it in a fight. Using one takes your turn.</p></div></div>
  <h3>Your materials</h3>${have?`<div class="seals">${have}</div>`:'<p class="dim">Nothing yet. Kill monsters out in the valley.</p>'}
  <h3>Brews</h3><div class="stack">${rows}${btn('village','','Back to the square','','go')}</div>`;},
 event(){const ev=EVENTS[S.ev.key];
  return `<div class="panel row">${ev.bare?'':`<img class="portrait" alt="" src="${portrait(ev.face||(S.ev.key==='tam'?'tam':'wisp'))}">`}<div><h2>${ev.title}</h2><p>${herName(ev.text)}</p></div></div><div class="stack">${ev.opts.map((o,i)=>btn('choose',i,o.label,o.sub,o.cls)).join('')}</div>`;},
 combat(){
  const c=S.c,e=EN[c.key],it=intent(),w=weapon(),fs=it.style,body=fbody();
  // v0.28 (review 2 cleanup 2): the old "Best" glow is gone; tabs show only what you have found out
  const ownW=st=>S.weapons.filter(k=>WPN[k].style===st),wsc=k=>{const v=known(c.key,wtype(WPN[k],body));return v==='w'?1.5:v==='r'?.5:1;}, // v0.19: only what you have found out
  bestW=st=>ownW(st).reduce((b,k)=>wsc(k)>wsc(b)+.01?k:b,S.wield[st]); // v0.18: the best weapon you own counts
  if(!c.tip){const t=nextTip('combat');c.tip=t?t.text:'';c.tipk=t?t.k:'';}
  const akey=c.arena&&FEATKEY[c.key]?FEATKEY[c.key].all:'',tx=c.tip&&(c.rounds||0)<(c.tipk==='read'?1:2)?c.tip:akey; // v0.30: a first-time tip shows for two turns (the Journal keeps it); v0.50 (review 5 cut 1): "Read it" for the first turn only, like the body line; a boss arena keeps its own one-line key all fight
  const tip=tx?`<p class="tip${tx===akey?' key':''}">${tx}</p>`:'';
  const mine=ownW(S.style),bw=bestW(S.style); // v0.18: swap weapons in a fight, free
  const swapTip=mine.length>1&&bw!==S.wield[S.style]&&wsc(bw)>wsc(S.wield[S.style])?`<p class="tip">Tip: tap <b>${STYLE[S.style].name}</b> again to swap to the <b>${WPN[bw].name}</b>: ${wtype(WPN[bw],body)} finds its weak spot. Free, it does not use your turn.</p>`:'';
  const tabs=['melee','ranged','magic'].map(s=>{if(!S.wield[s])return `<button class="tab none" disabled aria-label="${STYLE[s].name}: no weapon yet"><span class="tx"><b>${STYLE[s].name}</b></span></button>`; /* v0.31 (cleanup): a style with no weapon is a narrow dim tab, no "no weapon" line */const X=WPN[S.wield[s]],ty=wtype(X,body),kn=known(c.key,ty),rg=RANGE[s][1];
    return `<button data-a="style" data-v="${s}" class="tab ${S.style===s?'on':''}${prismHits(s)&&!paneBy()?' mirr':''}"${c.pinned>0&&S.style!==s?' disabled':''}>${prismHits(s)&&!paneBy()?'<i class="badge pr" title="Thrown back">↩</i>':''}<img class="ic" alt="" src="${url(X.icon)}"><span class="tx"><b>${window.B4?`<img class="b4i" alt="" src="${B4.icon(s,24)}">`:''}${STYLE[s].name} <span class="rch ${dist()<=rg?'':'bad'}" title="reach ${rg}">↔${rg}</span></b><small class="${kn==='w'?'good':kn==='r'?'bad':''}">${cap(ty)}${kn==='w'?': weak spot':kn==='r'?': resisted':kn==='n'?': plain':' · ?'}${ownW(s).length>1?`<i class="sw${S.style===s&&bestW(s)!==S.wield[s]&&wsc(bestW(s))>wsc(S.wield[s])?' go':''}" title="Tap again to swap weapon">×${ownW(s).length}</i>`:''}</small></span></button>`;}).join('');
  const pw=S.equip.filter(p=>!POW[p].style||POW[p].style===S.style).map(p=>{const P=POW[p],cd=c.cd[p]>0,up=p==='toll'&&c.bell,noecho=p==='echo'&&(!c.last||(c.last==='toll'&&c.bell));
    const what=p==='undertow'?tideDmg()+' damage, '+P.short:p==='toll'?(up?'The bell is raised':bellDmg()+' damage, '+P.short):p==='storm'?stormDmg()+' damage, '+P.short+(c.soaked>0?', doubled: soaked':''):p==='quake'?quakeDmg()+' damage, '+P.short:p==='kindle'?burnDmg()+' a turn. '+P.short:p==='echo'?(c.last?'Repeat '+POW[c.last].name:'Nothing to repeat yet'):p==='riposte'?'Answer for about '+riposteDmg():p==='veil'&&c.burn>0?'Dodge, and ignite for '+boomDmg():P.short;
    const why=canHit(p);return btn(p,'',P.name,(silkHolds(p)?'Bound by silk. ':cd?'Ready in '+c.cd[p]+'. ':why?why+'. ':'')+what+'.','k',cd||up||noecho||silkHolds(p)||!!why,P.icon);}).join('');
  const other=S.equip.filter(p=>POW[p].style&&POW[p].style!==S.style).map(p=>POW[p].name+' ('+STYLE[POW[p].style].name.toLowerCase()+')');
  // v0.31: what is on the foe and on you shows as coloured chips on the fight picture, not a sentence under it. b = good for the foe, g = good for you, n = neither
  const chips=[c.veil&&['Veiled: you miss','b'],c.briar>0&&['Thorns: melee costs '+c.thorn,'b'],c.brace&&['Braced +4','b'],c.riposte&&['Riposte: no melee','b'],c.prism>0&&['Prism: '+(prismReads()?STYLE[c.prismSt||'magic'].name.toLowerCase():'magic')+' returns','b'],c.prism>0&&prismReads()&&paneBy()&&['Glass beside you','g'],c.soaked>0&&['Soaked','g'],c.snared>0&&['Snared +3','g'],c.burn>0&&['Burning '+c.burn,'g'],c.stun&&['Stunned','g'],c.rooted>0&&[c.pinF?'Pinned: no step':'Netted','g'],c.blind&&['Blinded','g'],
    c.hunt&&['Hunting +'+c.hunt,'b'],lampLit()&&['Lamplight','g'],featAt(c.hx,c.hz)==='pool'&&['In his pool','g'],c.pveil&&['You: veiled','g'],c.shardB&&['Shard +3','g'],highGround(S.style)&&['High ground','g'],featAt(c.hx,c.hz)==='coals'&&['In coals!','b'],c.pripo&&['Counter-guard','g'],thenMove()&&!c.stun&&['Then: '+(THENN[thenMove()]||thenMove()),'m'],colourIn()&&!c.colourwise&&['Under his colours','g'],c.rally&&['Unbroken ×2','g'],opening(S.style)&&['Opening +'+Math.round((openMult(S.style)-1)*100)+'%','g'],c.charge&&['Charging ×1.5','g'],c.bell&&['Bell raised','g'],
    c.key==='skarn'&&c.arena&&dist()>1&&!sight(S.L,c.hx,c.hz,c.fx,c.fz)&&['Hidden','g'],shaftIn()&&['In daylight','g'],flagIn()&&(c.rootwise?['On stone: roots reach','n']:['On old stone','g']),c.pburn>0&&['You burn '+c.pburn,'b'],c.pinned>0&&['Pinned','b'],c.webbed>0&&['Skills bound','b'],bellChip(),omenChip(),callChip(),shieldChip(),nestChip(),c.fled===1&&['Running: catch it','b']].filter(Boolean); /* v0.34: the falling bell, a runner */
  const nm=e.boss&&fragsFound()===6&&!c.named?btn('name','','Speak his name','"Anath." Ends this stage of the fight and stuns him. Once.','go',false,'i_moon'):'';
  const reachTxt=needsRange(it.t)&&!c.stun?(foeCanHit(it.style,c.fx,c.fz)||it.t==='toll'&&tollFar()&&dist()<=2?' <span class="bad">It can reach you.</span>':' <span class="dim">It must move to reach you.</span>'):'';
  const sw=canHit('strike'),nb=brewCount(),ap=sw?approachTile('strike'):-1,apd=ap>=0?mdist(c.hx,c.hz,kC(ap),kR(ap)):0;
  const acts=c.bag?Object.keys(BREW).filter(b=>BREW[b].fight&&S.brews[b]>0).map(b=>{const B=BREW[b],why=B.range?canHit(b):'';
      return `<button data-a="brew" data-v="${b}" class="w"${why?' disabled':''}><img class="ic" alt="" src="${url(B.icon)}"><span class="tx"><b>${B.name} ×${S.brews[b]}</b><small>${why?why+'. ':''}${b==='flask'?flaskDmg()+' fire damage, burns 2 turns':b==='net'?'Holds it still 2 turns, hits +3':b==='grit'?'Its next attack misses':''}</small></span></button>`;}).join('')
     +btn('potion','','Potion',S.potions+' left. Heals '+potHeal()+', puts out fire','',S.potions<1||S.hp>=S.maxHp&&!(c.pburn>0||c.webbed>0||c.pinned>0),'i_potion')+btn('bag','','Close satchel','','go',false,'i_back')
    :`${nm}${sw&&ap>=0?btn('strike','',(w.style==='ranged'?'Step in, shoot':w.style==='magic'?'Step in, cast':'Step in, strike'),'Walk '+apd+' tile'+(apd===1?'':'s')+', then about '+strikeEst()+' damage','',false,w.icon):btn('strike','',w.style==='melee'?'Strike':w.style==='ranged'?'Shoot':'Cast',sw?sw+'.':'About '+strikeEst()+' damage'+(c.bell?'. Bell falls first':'')+(c.poise?'. From guard, +4':''),'',!!sw,w.icon)}
   ${btn('guard','',guardWay()==='aim'?'Aim':guardWay()==='stand'?'Stand fast':'Guard',guardWay()==='aim'?'Guard. Next shot: Opening':guardWay()==='stand'?'Guard. Answer up close':'Block 60%. Next strike +4','',false,guardWay()==='aim'?'b4:ranged:i_bow':'b4:guard:i_shield')}${specialBtn()}
   ${pw}
   ${btn('bag','','Satchel',S.potions+' potion'+(S.potions===1?'':'s')+(nb?', '+nb+' brew'+(nb===1?'':'s'):'')+'. Using one takes your turn','',S.potions<1&&!nb,'i_potion')}
   ${e.boss?'':btn('retreat','','Retreat',foeCanHit(it.style,c.fx,c.fz)&&it.dmg?'It gets one free hit':'Out of its reach: you get clear','',false,'i_back')}`;
  return `<div class="fi"><p class="intent ${it.sig?'sig':''}"><span class="${it.sig?'gold':'dim'}">${c.stun?'Stunned':it.sig?'Signature':'Next'}${c.stun?'':' ('+STYLE[fs].name.toLowerCase()+')'}:</span> ${c.stun?'it will lose this move':it.label}.${reachTxt}${it.sig&&(e.gift||e.weapon)&&!e.boss&&!c.stun?' <span class="dim">Win: it is yours.</span>':''}${e.boss?' <span class="dim">Stage '+c.phase+' of 4.</span>':''}</p>
   ${(c.rounds||0)<1?`<p class="dim sm">${bodyLine(c.key,'-')}</p>`:''}</div>${chips.length?`<p class="fchips">${chips.map(([t,k])=>`<i class="fc ${k}">${t}</i>`).join('')}</p>`:''}
  <div class="log" aria-live="polite">${c.log.filter(Boolean).slice(tip||swapTip?-1:-2).map(l=>`<p>${l}</p>`).join('')}</div>
  <p class="movebar"><b>${c.ap}</b>/${cMove()} moves · ${dist()} tile${dist()===1?'':'s'} apart${highGround(S.style)?' · <span class="good">high ground</span>':''}.${S.kills>=1||c.tip?'':' <span class="dim">Tap a blue tile to step.</span>'}${dist()===1&&it.style==='melee'&&!c.opp&&!c.stun?' <span class="bad">Stepping away gives it a free strike.</span>':''}</p>
  ${c.bag?'':`${swapTip||tip}<div class="tabs" style="grid-template-columns:${['melee','ranged','magic'].map(s=>S.wield[s]?'minmax(0,2fr)':'minmax(0,1fr)').join(' ')}">${tabs}</div>`}
  <div class="grid">${acts}</div>${other.length&&!c.bag?`<p class="dim sm">In other styles: ${other.join(', ')}.</p>`:''}`;},
 ending(){
  const how=S.stir<=30?'He was barely awake when you reached him. The valley will never know how close it came.':S.stir>=70?'He was almost awake when you reached him. The valley felt every blow.':'He was half awake when you reached him. Emberfall slept badly that night and did not know why.';
  const E=S.end==='fallen'?['Emberfall sleeps','The dream came over the fences in the night. Nobody screamed; they were already asleep. Every lamp in Emberfall is still lit, and everyone in the village is dreaming the same dream, and it is his.']:S.end==='collapse'
   ?['Oruun wakes','He opened his eye and found you, and you were not enough. The valley is simply what he happens to be looking at now. Emberfall is gone before he finishes his first breath.']
   :['You take Dream','Oruun folds back into the lake and does not get up. '+how+' His gift is yours now: <span class="gold">Dream</span>. Put a foe to sleep and act twice.'];
  const fe=S.end==='win'?Object.keys(PEOPLE).filter(k=>(S.folk||{})[k]).map(k=>'<p>'+PEOPLE[k].end[S.folk[k]]+'</p>').join('')+(SCARFEND[plGet().scarf]?'<p>'+SCARFEND[plGet().scarf]+'</p>':''):'';
  const qd=Object.values(S.quests||{}).filter(q=>q.st===9).length;
  return `<div class="panel"><h2>${E[0]}</h2><p>${E[1]}</p>${fe}</div>
  <div class="panel"><h3>Your run</h3><p class="num">Level ${S.lvl}. Day ${dayNum()}, turn ${S.turn}. Stir ${S.stir}/100. ${sealsDone()} of 12 seals. ${S.wins} fights won, ${S.kills||0} of them monsters. ${qd} of ${Object.keys(QUESTS).length} quests done. ${fragsFound()} of 6 dream shards. ${Object.keys(S.loot||{}).length} of ${CHESTS.length} chests. ${Object.keys(S.lit||{}).length} of ${BEACONS.length} Emberlights. Emberfall's stores: ${S.prov||0} Provisions, ${S.salv||0} Salvage.</p><p class="stir">Skills: ${list(S.powers.map(p=>POW[p].name))}. Weapons: ${list((S.weapons||[]).map(w=>WPN[w].name))}. Gear found: ${(S.items||[]).length} of ${Object.keys(ITEM).length}.</p>
  <p class="dim">${S.end==='win'?'That is the end of Emberlight.':S.end==='fallen'?'The Stir reached 100. Every seal and every night raised it; Emberlights, the Hearth and the shrine hold it back. Kill the Nightmares before they reach the fences.':'The Stir reached 100.'}</p></div>
  ${btn('title','','Play again','','go')}`;}
};

/* Batch 25 (ChatGPT, approved by the director 28 Dec 2026): the talent tree (px/b25a.png) and Rogue, Battlemage, Sentinel (px/b25b.png).
   The three lists are made by mkart25.py from art/source/batch-25/; the rest is in art25-rules.js. Do not edit art25.js by hand. */
const A25={"board":[0,0,1024,1024],"rim/small/unreachable":[0,1024,96,96],"rim/small/available":[96,1024,96,96],"rim/small/owned":[192,1024,96,96],"rim/small/closed":[288,1024,96,96],"rim/strong/unreachable":[384,1024,96,96],"rim/strong/available":[480,1024,96,96],"rim/strong/owned":[576,1024,96,96],"rim/strong/closed":[672,1024,96,96],"rim/great/unreachable":[0,1120,96,96],"rim/great/available":[96,1120,96,96],"rim/great/owned":[192,1120,96,96],"rim/great/closed":[288,1120,96,96],"rim/start/unreachable":[384,1120,96,96],"rim/start/available":[480,1120,96,96],"rim/start/owned":[576,1120,96,96],"rim/start/closed":[672,1120,96,96],"link/dark":[768,1184,64,16],"link/lit":[832,1184,64,16],"wheel/might1n":[0,1216,64,64],"wheel/might2n":[64,1216,64,64],"wheel/might3n":[128,1216,64,64],"wheel/might4n":[192,1216,64,64],"great/mightk0":[256,1216,64,64],"great/mightk1":[320,1216,64,64],"move/might":[512,1344,64,64],"wheel/wrath1n":[384,1216,64,64],"wheel/wrath2n":[448,1216,64,64],"wheel/wrath3n":[512,1216,64,64],"wheel/wrath4n":[576,1216,64,64],"great/wrathk0":[640,1216,64,64],"great/wrathk1":[704,1216,64,64],"move/wrath":[576,1344,64,64],"wheel/arcana1n":[768,1216,64,64],"wheel/arcana2n":[832,1216,64,64],"wheel/arcana3n":[0,1280,64,64],"wheel/arcana4n":[64,1280,64,64],"great/arcanak0":[128,1280,64,64],"great/arcanak1":[192,1280,64,64],"move/arcana":[640,1344,64,64],"wheel/vigil1n":[256,1280,64,64],"wheel/vigil2n":[320,1280,64,64],"wheel/vigil3n":[384,1280,64,64],"wheel/vigil4n":[448,1280,64,64],"great/vigilk0":[512,1280,64,64],"great/vigilk1":[576,1280,64,64],"move/vigil":[704,1344,64,64],"wheel/craft1n":[640,1280,64,64],"wheel/craft2n":[704,1280,64,64],"wheel/craft3n":[768,1280,64,64],"wheel/craft4n":[832,1280,64,64],"great/craftk0":[0,1344,64,64],"great/craftk1":[64,1344,64,64],"move/craft":[768,1344,64,64],"wheel/guile1n":[128,1344,64,64],"wheel/guile2n":[192,1344,64,64],"wheel/guile3n":[256,1344,64,64],"wheel/guile4n":[320,1344,64,64],"great/guilek0":[384,1344,64,64],"great/guilek1":[448,1344,64,64],"move/guile":[832,1344,64,64]};
const B25={"hero/rogue/f/walk":[0,1024],"hero/rogue/f/slash":[576,1024],"hero/rogue/f/shoot":[960,1024],"hero/rogue/f/spellcast":[1792,1024],"hero/rogue/f/hurt":[2240,1024],"portrait/rogue/f":[2624,1024],"hero/rogue/f/sig":[0,0],"hero/rogue/m/walk":[0,1280],"hero/rogue/m/slash":[576,1280],"hero/rogue/m/shoot":[960,1280],"hero/rogue/m/spellcast":[1792,1280],"hero/rogue/m/hurt":[2240,1280],"portrait/rogue/m":[2624,1280],"hero/rogue/m/sig":[1024,0],"hero/battlemage/f/walk":[0,1536],"hero/battlemage/f/slash":[576,1536],"hero/battlemage/f/shoot":[960,1536],"hero/battlemage/f/spellcast":[1792,1536],"hero/battlemage/f/hurt":[2240,1536],"portrait/battlemage/f":[2624,1536],"hero/battlemage/f/sig":[2048,0],"hero/battlemage/m/walk":[0,1792],"hero/battlemage/m/slash":[576,1792],"hero/battlemage/m/shoot":[960,1792],"hero/battlemage/m/spellcast":[1792,1792],"hero/battlemage/m/hurt":[2240,1792],"portrait/battlemage/m":[2624,1792],"hero/battlemage/m/sig":[0,512],"hero/sentinel/f/walk":[0,2048],"hero/sentinel/f/slash":[576,2048],"hero/sentinel/f/shoot":[960,2048],"hero/sentinel/f/spellcast":[1792,2048],"hero/sentinel/f/hurt":[2240,2048],"portrait/sentinel/f":[2624,2048],"hero/sentinel/f/sig":[1024,512],"hero/sentinel/m/walk":[0,2304],"hero/sentinel/m/slash":[576,2304],"hero/sentinel/m/shoot":[960,2304],"hero/sentinel/m/spellcast":[1792,2304],"hero/sentinel/m/hurt":[2240,2304],"portrait/sentinel/m":[2624,2304],"hero/sentinel/m/sig":[2048,512]};
const HANDS25={"walk":[[[43,41,1],[43,38,1],[43,38,1],[43,40,1],[43,42,1],[43,44,1],[43,42,1],[43,40,1],[43,38,1]],[[32,41,0],[26,38,0],[28,38,0],[32,40,0],[36,42,0],[38,44,0],[36,42,0],[32,40,0],[28,38,0]],[[18,43,0],[18,40,0],[18,40,0],[18,42,0],[18,44,0],[18,46,0],[18,44,0],[18,42,0],[18,40,0]],[[32,41,0],[38,38,0],[36,38,0],[32,40,0],[28,42,0],[26,44,0],[28,42,0],[32,40,0],[36,38,0]]],"slash":[[[44,35,1],[47,23,1],[43,14,1],[32,10,1],[19,23,1],[19,34,1]],[[25,35,0],[34,19,0],[21,16,0],[8,33,0],[15,44,0],[23,40,0]],[[18,37,0],[17,21,0],[22,16,0],[36,30,0],[44,40,0],[36,40,0]],[[39,35,0],[30,19,0],[43,16,0],[56,33,0],[49,44,0],[41,40,0]]],"shoot":[[[46,40,1],[47,37,1],[48,33,1],[49,29,1],[49,26,1],[49,23,1],[48,21,1],[48,20,1],[48,20,1],[49,18,1],[50,24,1],[49,30,1],[47,36,1]],[[28,40,0],[25,37,0],[22,34,0],[18,31,0],[15,29,0],[14,28,0],[13,27,0],[13,27,0],[13,27,0],[16,26,0],[16,30,0],[20,34,0],[24,38,0]],[[19,46,0],[19,43,0],[19,40,0],[19,37,0],[19,35,0],[19,34,0],[19,33,0],[19,33,0],[19,33,0],[19,32,0],[19,36,0],[19,40,0],[19,44,0]],[[36,40,0],[39,37,0],[42,34,0],[46,31,0],[49,29,0],[50,28,0],[51,27,0],[51,27,0],[51,27,0],[48,26,0],[48,30,0],[44,34,0],[40,38,0]]],"spellcast":[[[40,39,1],[45,33,1],[46,22,1],[44,12,1],[47,16,1],[50,26,1],[42,37,1]],[[24,39,0],[19,33,0],[18,22,0],[24,12,0],[17,16,0],[14,26,0],[22,37,0]],[[24,39,0],[19,33,0],[18,22,0],[24,12,0],[17,16,0],[14,26,0],[22,37,0]],[[40,39,0],[45,33,0],[46,22,0],[40,12,0],[47,16,0],[50,26,0],[42,37,0]]],"hurt":[[[21,41,0],[15,34,0],[15,39,0],[15,45,0],[18,51,0],[18,54,0]]]};
const IM25={};
function sheet25(n){if(typeof Image==='undefined')return null;let o=IM25[n];if(!o){o=IM25[n]={img:new Image(),ok:false};o.img.onload=()=>{o.ok=true;if(n==='a'&&typeof TV!=='undefined'){TV.dirty=true;TV.key='';if($('tw'))treeRun();}};o.img.src='px/b25'+n+'.png';}return o.ok?o.img:null;}
/* you look like the move you carry: Vanish a Rogue, Flame cut a Battlemage, Three seals a Sentinel; with your own class's move you look as you always did */
const LOOK25={guile:'rogue',wrath:'battlemage',vigil:'sentinel'};
const look25=()=>S.tal&&S.tal.length?LOOK25[moveNow()]||null:null;
const sex25=()=>S.look&&S.look.sex==='f'?'f':'m';
function face25(px){const l=look25();if(!l)return '';const [x,y]=B25['portrait/'+l+'/'+sex25()],k=px/128;return `<i class="p25" style="width:${px}px;height:${px}px;background:url(px/b25b.png) ${-x*k}px ${-y*k}px/${3072*k}px ${2560*k}px no-repeat"></i>`;}
/* one picture of the tree's sheet as an icon for a button; until the sheet is there, the old icon */
const ICO25={};
function icon25(slot,old){const im=sheet25('a');if(!im)return url(old);if(!ICO25[slot]){const [x,y,w,h]=A25[slot],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);try{ICO25[slot]=c.toDataURL();}catch(e){return url(old);}}return ICO25[slot];}
if(typeof Image!=='undefined'){sheet25('a');sheet25('b');} // both sheets are asked for at the start, so nothing pops in later

/* ---------- The great talent tree (topic 004, answers 128 to 130) ----------
   One wheel, six sides, 150 talents. The data (TSIDE) and the places (TN, a field of 2000 x 2000) come from the design page
   ideas/004-talents-and-builds/tree.js; mktalents.py joins them with the rules below (talents-rules.js). Do not edit talents.js by hand.
   TALENT keeps the shape the rest of the game reads: path, size, links, name, desc and the plain bonuses. */
const TNEED=11; /* talents on a side before its great talents open */
/* c = four wheels: name, icon, plain small talent, small talent with a condition, strong talent, what it does. Wheels 1 and 2 are the first fork; wheel 3 leads to the first great talent, wheel 4 to the second. */
const TSIDE=[
{k:'might',n:'Might',cls:'Warrior',col:'#e0604a',say:'stands and breaks things',move:['Heavy blow','a long wind-up, then a blow that goes through any guard and makes the foe reel'],own:1,c:[
 ['Bulwark','i_shield','+8 health','Your Guard blocks 4% more','Stand and answer','Your Guard answers every blow that lands, not only the ones up close.'],
 ['Heavy hand','i_maul','Melee +1','+8% on a reeling foe','Follow through','After a Heavy blow, your next melee strike is an Opening.'],
 ['Blood up','i_flame','+8 health','+8% melee under half health','No step back','Under half health you hit 30% harder and cannot be staggered.'],
 ['Iron stride','i_boots','+1 defense','+8% if you moved before you struck','Shoulder first','A foe you step up to reels.']],
 s:[['Unbroken','i_seal','Once a fight a killing blow leaves you at 1 health. Your Heavy blow is ready at once and hits twice as hard.','Potions heal you half.'],['Juggernaut','i_mail','Your Heavy blow breaks the ground: it hits everything around the foe. Nothing can move or stun you.','You move 1 tile less.']]},
{k:'wrath',n:'Wrath',cls:'Battlemage',col:'#f0823c',say:'sets the blade on fire',move:['Flame cut','a burning cut that flies on in a line'],c:[
 ['Burning blade','i_mkeen','Melee +1','+8% on a burning foe','Ember edge','Your blade also counts as fire: the better of the two finds the weak spot.'],
 ['Fed by fire','i_mbank','Magic +1','+8% on the strike after a skill','Overflow','Every skill makes your next melee strike 30% harder.'],
 ['Hot iron','i_hammer','Skills +6%','Burning +1 a turn','Kindled steel','Strike a burning foe and your skills come back a turn sooner.'],
 ['Ash skin','i_lcoat','+8 health','Spells hurt you 12% less','Do not touch','Whoever hits you up close catches fire.']],
 s:[['Living forge','i_forge','Each skill heats your blade, up to three times. Flame cut spends the heat: +40% for each.','Guarding cools it down.'],['Blood magic','i_potion','Flame cut and all your skills need no waiting.','Each one costs 5% of your health.']]},
{k:'arcana',n:'Arcana',cls:'Mage',col:'#b070e8',say:'bends fire, water and storm',move:['Spellburst','a spell that hits the foe and everything beside it'],own:1,c:[
 ['Fire','i_wand','Magic +1','Burning +1 a turn','Kindling','Your next spell on a burning foe is an Opening.'],
 ['Deep water','i_wave','Skills +6%','+8% on a soaked foe','Soaked through','A soaked foe moves 1 tile less and takes 15% more from every element.'],
 ['Ember rain','i_candle','+8 health','+8% on a burning foe','Spell shield','Your Guard also blocks spells, even lightning.'],
 ['Open mind','i_moon','Spells hurt you 12% less','+8% if you did not move','Quick thought','Your skills come back a turn sooner.']],
 s:[['Wildfire','i_flame','Spellburst sets all it hits on fire, and fire burns until the fight is over.','You hit 20% less on a foe that is not burning.'],['Standing storm','i_bolt','Spellburst stays: a storm stands over that place for two more turns.','Its first hit is a third weaker.']]},
{k:'vigil',n:'Vigil',cls:'Sentinel',col:'#4fa8ee',say:'holds the line and lets them come',move:['Three seals','three arrows at once, each with another element'],c:[
 ['Elements','i_rwand','Ranged +1','+8% when you change the element','Spell arrow','Your arrows carry the element of your magic weapon.'],
 ['Sigils','i_scroll','Magic +1','+8% on a marked foe','First seal','Your first arrow marks the foe: magic on it lands 30% harder.'],
 ['The line','i_tower','+8 health','+8% on a foe that just came closer','One more step','A foe that comes toward you is marked, and your next shot at it is an Opening.'],
 ['Planted','i_eye','Ranged +1','+8% if you did not move','Steady hands','If you did not move, Three seals comes back a turn sooner.']],
 s:[['Overwatch','i_tali','A foe that comes closer is shot at once, on its own turn.','You cannot move and shoot in the same turn.'],['Storm of seals','i_combo','Every third shot lets the three seals go by itself.','Plain arrows hit 15% less.']]},
{k:'craft',n:'Craft',cls:'Ranger',col:'#74c456',say:'keeps away and never misses',move:['Pinning shot','pins the foe and carries you 3 tiles back; the next shot hits twice as hard'],own:1,c:[
 ['Long shot','i_longbow','Ranged +1','+8% from 4 or more tiles','Clear line','From 4 tiles away your arrows go through bracing.'],
 ['Trapper','i_snare','+8 health','+8% on a held foe','No way out','What you pin or snare stays held a turn longer.'],
 ['Fleet foot','i_boots','+8 health','+8% if you stepped away first','Hit and gone','After a shot you may step back 1 tile.'],
 ['The hunt','i_xp','Ranged +1','+8% on a foe you have pinned','Finish it','Your first shot at a foe under half health is an Opening.']],
 s:[['Deadeye','i_echo','Shots from 4 or more tiles hit 50% harder, and your leap carries you 5 tiles.','Within 2 tiles they hit 30% less.'],['The quarry','i_bow','The foe you pin is yours for the whole fight: all you do to it is 25% stronger.','You no longer leap back.']]},
{k:'guile',n:'Guile',cls:'Rogue',col:'#e6b43a',say:'is never where you strike',move:['Vanish','step behind the foe and stab'],c:[
 ['Backstab','i_sword','Melee +1','+8% on a held foe','Between the ribs','Strikes on a staggered, snared or pinned foe hit 50% harder.'],
 ['Venom','i_thorn','Poison +1 a turn','+8% on a poisoned foe','Slow death','Your blows poison. It adds up, five times over.'],
 ['Smoke','i_veil','Monsters notice you later','+8% after a blow missed you','First miss','The first blow against you in every fight misses.'],
 ['First blood','i_mkeen','Melee +1','+8% on an unhurt foe','From the dark','A monster that has not noticed you loses its first turn.']],
 s:[['Shadowstep','i_cloak','Vanish is ready every second turn, and the next blow against you misses.','You have 15% less health.'],['Cutthroat','i_riposte','Vanish as your first blow of a fight hits three times as hard.','After that blow your Guard does nothing for one turn.']]}];
const TN={},TE=[];const tlink=(a,b)=>{TE.push([a,b]);TN[a].l.push(b);TN[b].l.push(a);};const tadd=(id,o)=>{TN[id]=Object.assign({id,l:[]},o);};
const TP=(a,r)=>[1000+Math.cos(a)*r,1000+Math.sin(a)*r],TD=Math.PI/180;
TSIDE.forEach((s,i)=>{const A=(-90+60*i)*TD,k=s.k;
 {const [x,y]=TP(A,200);tadd(k+'0',{x,y,t:'start',side:i,icon:s.c[0][1],n:s.cls,d:'The '+s.cls+' starts here.'});}
 [[A-14.5*TD,395],[A+14.5*TD,395],[A-15.5*TD,625],[A+15.5*TD,625]].forEach(([a,r],j)=>{const c=s.c[j],[cx,cy]=TP(a,r),q=k+(j+1);tadd(q+'n',{x:cx,y:cy,t:'notable',side:i,wheel:j,icon:c[1],n:c[4],d:c[5],c:c[0]});
  [180,270,0,90].forEach((g,m)=>{const b=a+g*TD;tadd(q+m,{x:cx+Math.cos(b)*66,y:cy+Math.sin(b)*66,t:'small',side:i,wheel:j,icon:c[1],n:c[0],d:c[m%2?3:2],cond:m%2});}); /* 0 inward, 1 counterclockwise, 2 outward, 3 clockwise */
  tlink(q+0,q+1);tlink(q+1,q+2);tlink(q+2,q+3);tlink(q+3,q+0);tlink(q+2,q+'n');});
 tlink(k+'0',k+'10');tlink(k+'0',k+'20');tlink(k+'13',k+'21');tlink(k+'12',k+'30');tlink(k+'22',k+'40');tlink(k+'33',k+'41');
 s.s.forEach((z,j)=>{const [x,y]=TP(A+(j?8.5:-8.5)*TD,828);tadd(k+'k'+j,{x,y,t:'key',side:i,icon:z[1],n:z[0],d:z[2],p:z[3]});tlink(k+(j?'42':'32'),k+'k'+j);});});
TSIDE.forEach((s,i)=>{const nx=TSIDE[(i+1)%6].k,A=(-90+60*i)*TD;const [x1,y1]=TP(A+20*TD,222),[x2,y2]=TP(A+40*TD,222);tadd('x'+i,{x:x1,y:y1,t:'small',side:i,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});tadd('y'+i,{x:x2,y:y2,t:'small',side:(i+1)%6,cross:1,icon:'i_xp',n:'Crossroads',d:'+3 health'});tlink(s.k+'0','x'+i);tlink('x'+i,'y'+i);tlink('y'+i,nx+'0');});
TSIDE.forEach((s,i)=>tlink(s.k+'23',TSIDE[(i+1)%6].k+'11'));
const REGION={};TSIDE.forEach(s=>{REGION[s.k]={name:s.n,cls:s.cls,col:s.col};});
REGION.guile.pair=['might','craft'];REGION.wrath.pair=['might','arcana'];REGION.vigil.pair=['craft','arcana'];
/* what the small talents do: for each side and wheel [plain, when you play for it] */
const TSMALL={
 might:[[{hp:8},{guard:1}],[{bonus:{melee:1}},{if:'reel'}],[{hp:8},{if:'half'}],[{def:1},{if:'moved'}]],
 wrath:[[{bonus:{melee:1}},{if:'burning'}],[{bonus:{magic:1}},{if:'skill'}],[{pot:.06},{fire:1}],[{hp:8},{take:{magic:.88}}]],
 arcana:[[{bonus:{magic:1}},{fire:1}],[{pot:.06},{if:'soaked'}],[{hp:8},{if:'burning'}],[{take:{magic:.88}},{if:'still'}]],
 vigil:[[{bonus:{ranged:1}},{if:'element'}],[{bonus:{magic:1}},{if:'marked'}],[{hp:8},{if:'closer'}],[{bonus:{ranged:1}},{if:'still'}]],
 craft:[[{bonus:{ranged:1}},{if:'far'}],[{hp:8},{if:'held'}],[{hp:8},{if:'away'}],[{bonus:{ranged:1}},{if:'pinned'}]],
 guile:[[{bonus:{melee:1}},{if:'held'}],[{venom:1},{if:'poisoned'}],[{quiet:1},{if:'missed'}],[{bonus:{melee:1}},{if:'unhurt'}]]};
const TSTART={might:[{melee:2},'Melee strikes +2.'],craft:[{ranged:2},'Ranged strikes +2.'],arcana:[{magic:2},'Magic strikes +2. Spells hurt you 20% less.'],wrath:[{melee:1,magic:1},'Melee and magic strikes +1.'],vigil:[{ranged:1,magic:1},'Ranged and magic strikes +1.'],guile:[{melee:1,ranged:1},'Melee and ranged strikes +1.']};
const TALENT={};
for(const k in TN){const n=TN[k],s=TSIDE[n.side],T={path:s.k,size:n.t==='key'?'keystone':n.t==='notable'?'notable':'small',at:[n.x,n.y],links:n.l,name:n.n,desc:n.d};
  if(n.t==='key'){T.price=n.p;T.desc=n.d+' The price: '+n.p.charAt(0).toLowerCase()+n.p.slice(1);T.rival=k.slice(0,-1)+(k.slice(-1)==='0'?'1':'0');}
  else if(n.t==='start'){T.start=true;T.bonus=TSTART[s.k][0];T.desc=n.d=TSTART[s.k][1];}
  else if(n.cross){T.cross=true;T.hp=3;}
  else if(n.t==='small')Object.assign(T,TSMALL[s.k][n.wheel][n.cond?1:0]);
  TALENT[k]=T;}
TALENT.arcana0.take={magic:.8};TALENT.guilek0.hpm=.85; // Shadowstep's price
const hasT=k=>!!S.tal&&S.tal.includes(k);
const tcnt=(f,v)=>(S.tal||[]).reduce((n,k)=>n+(TALENT[k]&&(v===undefined?TALENT[k][f]||0:TALENT[k][f]===v?1:0)),0);
const inPath=p=>(S.tal||[]).filter(k=>TALENT[k].path===p&&!TALENT[k].cross).length;
/* a side's own talents, starts and crossroads aside: TNEED of them open its two great ones, and only one of the two can be yours */
const sideN=(H,p)=>{let n=0;H.forEach(k=>{const T=TALENT[k];if(T.path===p&&!T.start&&!T.cross&&T.size!=='keystone')n++;});return n;};
const tFree=(H,k)=>{const T=TALENT[k];return !!T&&!H.has(k)&&(T.links.some(b=>H.has(b))||!!T.rival&&TALENT[T.rival].links.some(b=>H.has(b)))&&(!T.price||(!H.has(T.rival)&&sideN(H,T.path)>=TNEED));};
const linked=k=>TALENT[k].links.some(hasT);
const canLearn=k=>(S.tp||0)>0&&tFree(new Set(S.tal||[]),k);
const tShut=k=>{const r=TALENT[k].rival;return !!r&&hasT(r)&&!hasT(k);};
/* the shortest way to a talent in the order you learn it; for a great one also the talents its side still asks for, its own wheels first. null: closed */
function tpath(goal){const T=TALENT[goal],H=new Set(S.tal||[]);if(!T||H.has(goal))return [];if(T.rival&&H.has(T.rival))return null;const prev={},q=[...H],seen=new Set(H);
  while(q.length){const a=q.shift();if(a===goal)break;for(const b of TALENT[a].links.concat(T.rival&&TALENT[T.rival].links.includes(a)?goal:[]))if(!seen.has(b)&&(!TALENT[b].price||b===goal)){seen.add(b);prev[b]=a;q.push(b);}}
  if(!seen.has(goal))return null;const p=[];for(let x=goal;x&&!H.has(x);x=prev[x])p.unshift(x);if(!T.price)return p;p.pop();p.forEach(x=>H.add(x));const pref=goal.slice(-1)==='0'?[2,0,3,1]:[3,1,2,0];
  while(sideN(H,T.path)<TNEED){const c=Object.keys(TALENT).filter(k=>TALENT[k].path===T.path&&!TALENT[k].cross&&!TALENT[k].start&&!TALENT[k].price&&tFree(H,k));if(!c.length)return null;
    c.sort((a,b)=>pref.indexOf(TN[a].wheel)-pref.indexOf(TN[b].wheel)||(TN[b].t==='notable')-(TN[a].t==='notable'));H.add(c[0]);p.push(c[0]);}
  return p.concat([goal]);}
function learn(k,free){const T=TALENT[k];if(!T||hasT(k)||(!free&&!canLearn(k)))return false;S.tal.push(k);if(!free)S.tp--;
  S.def+=T.def||0;if(T.hp){S.maxHp+=T.hp;S.hp+=T.hp;}S.move+=T.move||0;if(T.hpm){S.hpCut=Math.round(S.maxHp*(1-T.hpm));S.maxHp-=S.hpCut;S.hp=Math.min(S.hp,S.maxHp);}return true;}
/* old saves: the 33 talents of the small web come off and every point is there to spend again (one a level, one a broken seal) */
const TOLD={m2:{def:1},m4:{hp:12},r4:{move:1},b2:{def:1},s2:{hp:8}},TCLS={warrior:'might',ranger:'craft',mage:'arcana'};
function treeSave(d){if(!d||!d.cls||d.tree===2)return;(d.tal||[]).forEach(k=>{const o=TOLD[k];if(!o)return;d.def-=o.def||0;d.move-=o.move||0;if(o.hp){d.maxHp-=o.hp;d.hp=Math.max(1,Math.min(d.hp,d.maxHp));}});
  d.tal=[TCLS[d.cls]+'0'];d.tp=Math.max(0,(d.lvl||1)-1)+SEALS.filter(i=>d.cleared&&d.cleared[i]).length;d.mv=TCLS[d.cls];d.tree=2;if(d.c)d.c.t0=null;}
/* your title follows where your points are */
function titleOf(){const n={};(S.tal||[]).forEach(k=>{const T=TALENT[k];if(!T.cross)n[T.path]=(n[T.path]||0)+(T.price?5:T.size==='notable'?2:1);});
  const b=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];return b||TCLS[S.cls]||'might';}
const titleName=()=>REGION[titleOf()].cls;
/* ---------- the move in the special button: your class's own from the start, another side's with its first strong talent ---------- */
const knowsMove=p=>TCLS[S.cls]===p||(S.tal||[]).some(k=>TALENT[k].path===p&&(TALENT[k].size==='notable'||TALENT[k].price));
const movesKnown=()=>TSIDE.filter(s=>knowsMove(s.k));
const moveNow=()=>S.mv&&knowsMove(S.mv)?S.mv:TCLS[S.cls]||'might';
const MOVEA={might:'heavy',craft:'pin',arcana:'burst',guile:'vanish',wrath:'flame',vigil:'triseal'};
const isMove=a=>['vanish','flame','triseal'].includes(a);
/* ---------- in a fight ---------- */
const comboGear=t=>{let n=gx('move');if(S.gear)for(const k of Object.values(S.gear)){const cb=k&&ITEM[k].cb;if(cb)for(const j in cb)if(TALENT[j].path===t)n+=cb[j];}return n;}; // bridge gear sharpens its side's move
const held=()=>{const c=S.c;return c.slow>0||c.snared>0||c.rooted>0;};
const mvd=(x,z)=>{const c=S.c;x=x??c.hx;z=z??c.hz;return !!c.t0&&(x!==c.t0[0]||z!==c.t0[1]);};
const CONDT={reel:c=>c.slow>0,half:(c,st)=>st==='melee'&&S.hp<S.maxHp/2,moved:c=>mvd(),burning:c=>c.burn>0,skill:c=>!!c.skl,soaked:c=>c.soaked>0,still:c=>!mvd(),element:(c,st,ty)=>!!c.lastTy&&!!ty&&ty!==c.lastTy,
  marked:c=>!!c.sigil,closer:c=>!!c.came,far:c=>dist()>=4,held:c=>held(),away:c=>!!c.t0&&dist()>c.t0[2],pinned:c=>!!c.quar||c.rooted>0&&!!c.pinF,poisoned:c=>c.poi>0,missed:c=>!!c.mis,unhurt:c=>c.hp>=c.maxHp};
const ELTY=['fire','water','air','earth'];
/* everything the tree does to one blow: the small talents' conditions add up, the rules multiply */
function treeMult(st,ty){const c=S.c;if(!c)return 1;let n=0;(S.tal||[]).forEach(k=>{const f=TALENT[k].if;if(f&&CONDT[f](c,st,ty))n++;});let m=1+.08*n;
  if(hasT('might3n')&&S.hp<S.maxHp/2)m*=1.3;if(st==='melee'&&c.over)m*=1.3;if(st==='melee'&&hasT('guile1n')&&held())m*=1.5;if(c.sigil&&st==='magic')m*=1.3;
  if(hasT('arcana2n')&&c.soaked>0&&ELTY.includes(ty))m*=1.15;
  if(hasT('craftk0')&&st==='ranged')m*=dist()>=4?1.5:dist()<=2?.7:1;if(c.quar)m*=1.25;if(hasT('arcanak0')&&!(c.burn>0))m*=.8;if(hasT('vigilk1')&&st==='ranged'&&!c.vol)m*=.85;return m*gearMult(st,ty);}
const ribs=()=>!!S.c&&S.c.held1&&hasT('guile1n');
/* one blow of a move: like a strike with this style, but worth m, and it may go through a guard */
function blow(st,ty,m,o){const c=S.c,w=WPN[S.wield[st]];if(!w)return 1;o=o||{};const op=opening(st)?openMult(st):1;
  return Math.max(1,Math.round(Math.max(1,S.atk+w.pow+wmAtk(w)+styleBonus(st)+nightRing(st)+(c.poise?4:0)-(c.def+(o.pierce?0:c.brace)))*tri(st,foeStyle())*bodyMult(ty,fbody())*(o.pos?1:posMult(st))*(c.charge?1.5:1)*op*treeMult(st,ty)*m));}
const mvStyle=want=>S.wield[want]?want:S.style;
const VANISH={cd:3,mult:1.5,r:4},FLAME={cd:3,mult:1.5,r:3,line:3},SEALS3={cd:3,mult:.5,r:5};
function behind(){const c=S.c;let b=null,bd=-1;for(const [i,j] of DIRS4){const x=c.fx+i,z=c.fz+j;if(!inArena(x,z)||x===c.hx&&z===c.hz)continue;const d=mdist(x,z,c.hx,c.hz)-(featAt(x,z)==='coals'?1.5:0);if(d>bd){bd=d;b=[x,z];}}return b;}
const vanMult=()=>VANISH.mult*(hasT('guilek1')&&!S.c.struck?3:1)*(1+comboGear('guile'));
const flaMult=()=>FLAME.mult*(1+.4*(hasT('wrathk0')?S.c.heat||0:0))*(1+comboGear('wrath'));
/* Flame cut goes with the blade or the staff, whichever burns harder in your hands */
const moveSt=a=>a==='triseal'?mvStyle('ranged'):a==='flame'&&S.wield.magic&&(!S.wield.melee||blow('magic','fire',1,{pos:true})>blow('melee','fire',1,{pos:true}))?'magic':mvStyle('melee');
const moveEst=a=>a==='vanish'?blow(moveSt(a),wtype(WPN[S.wield[moveSt(a)]],fbody()),vanMult(),{pierce:true,pos:true}):a==='flame'?blow(moveSt(a),'fire',flaMult(),{pos:true}):['fire','water','air'].reduce((n,t)=>n+blow(moveSt(a),t,SEALS3.mult*(1+comboGear('vigil'))),0);
const mvCost=a=>a==='flame'&&hasT('wrathk1')?Math.max(1,Math.round(S.maxHp*.05)):0;
function moveWhy(a){const c=S.c,d=dist();if(!S.wield[moveSt(a)])return 'No weapon for it';if(silkHolds(a))return 'Bound by silk';if(c.cd[a]>0)return 'Ready in '+c.cd[a];if(mvCost(a)&&S.hp<=mvCost(a))return 'Too little health';
  if(a==='triseal'&&hasT('vigilk0')&&mvd())return 'You moved this turn';const r={vanish:VANISH.r,flame:FLAME.r,triseal:SEALS3.r}[a];if(d>r)return 'Out of reach';if(d>1&&!sight(S.L,c.hx,c.hz,c.fx,c.fz))return 'No clear line';if(a==='vanish'&&!behind()&&d>1)return 'No room behind it';return '';}
const ownsMove=a=>MOVEA[moveNow()]===a;
function treeBtn(){const a=MOVEA[moveNow()];if(!S.c||!isMove(a))return '';const why=moveWhy(a),e=why?0:moveEst(a);
  const T={vanish:['Vanish','mv25:guile:i_cloak','About '+e+', from behind'],flame:['Flame cut','mv25:wrath:i_mkeen','About '+e+', and it burns'+(mvCost(a)?'. Costs '+mvCost(a)+' health':'')],triseal:['Three seals','mv25:vigil:i_scroll','About '+e+' in three shots']}[a];
  return btn(a,'',T[0],why||T[2],'k',!!why,T[1]);}
/* fire burns silk (answer 133): a web holds your skills for a turn, but not a fire one (Kindle, Flame cut, Spellburst from a fire wand), and any fire blow burns it off */
const fiery=a=>a==='flame'||!!POW[a]&&POW[a].type==='fire'||a==='burst'&&!!S.wield[S.style]&&strikeType(weapon())==='fire';
const silkHolds=a=>S.c.webbed>0&&!fiery(a);
function burnSilk(){const c=S.c;if(!(c.webbed>0))return;c.webbed=0;c.log.push('<span class="gold">Fire burns silk:</span> the web is gone.');fx('mark','hero','unbound');}
function setBurn(n){const c=S.c;if(c.hp<=0)return;c.kdl=0;c.burn=Math.max(c.burn,n);c.burnDmg=Math.max(c.burnDmg||0,burnDmg());fx('kindle','foe');}
function hurtNear(r,d,dead){let n=0;const c=S.c;if(c.arena)return 0;S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||Math.max(Math.abs(m.c-c.fx),Math.abs(m.r-c.fz))>r)return;if(c.behind&&c.behind.i===i)c.behind.hp=Math.max(1,c.behind.hp-d);else m.hurt=(m.hurt||0)+d;n++;});return n;}
/* the three new moves. Each ends your turn like a strike */
function doMove(a){const c=S.c,st=moveSt(a),w=WPN[S.wield[st]],cost=mvCost(a),quick=c.struck;if(moveWhy(a))return false;if(cost){S.hp-=cost;c.log.push('<span class="bad">Blood magic:</span> '+cost+' health.');fx('hit','hero',cost);fxT+=160;}
  c.cd[a]=({vanish:VANISH,flame:FLAME,triseal:SEALS3}[a].cd)+1;c.charge0=c.charge;
  if(a==='vanish'){const d=moveEst(a),to=behind();if(hasT('guilek0'))c.cd[a]=2;fx('mark','hero','vanish');fxT+=240;if(to){c.hx=to[0];c.hz=to[1];fx('hmove','hero',to);fxT+=260;}
    strikeFoe(d,'You are gone, and then you are behind it: #.'+(hasT('guilek1')&&!quick?' <span class="gold">Cutthroat: three times as hard.</span>':''),{touch:true,tag:'backstab',opened:true});
    if(hasT('guilek1')&&!quick){c.noG=2;c.log.push('<span class="bad">You are wide open:</span> your Guard does nothing next turn.');}
    if(hasT('guilek0')){c.slip=1;c.log.push('<span class="gold">Shadowstep:</span> the next blow against you misses.');}}
  else if(a==='flame'){const d=moveEst(a),dx=Math.sign(c.fx-c.hx),dz=Math.sign(c.fz-c.hz),h=c.heat||0;if(hasT('wrathk1'))c.cd[a]=0;if(hasT('wrathk0'))c.heat=0;burnSilk();fx('mark','hero','flame');fx('windup','hero','melee');fxT+=200;fx('shoot','hero','fire');fxT+=230;
    strikeFoe(d,'A burning cut flies at it for #.'+(hasT('wrathk0')&&h?' <span class="gold">The blade spends its heat: '+h+'.</span>':''),{sure:true,ranged:true,tag:'forge',opened:true});if(!c.veilMiss)setBurn(2);if(c.hp>0)burnHedge();
    if(!c.arena){let n=0;for(let i=1;i<=FLAME.line;i++){const x=c.fx+dx*i,z=c.fz+dz*i;S.mobs.forEach((m,j)=>{if(j!==c.mob&&m.alive&&m.L===S.L&&m.c===x&&m.r===z){m.hurt=(m.hurt||0)+Math.round(d*.7);n++;}});}if(n)c.log.push('<span class="gold">Flame cut:</span> it flies on and catches '+n+' more.');}}
  else volley(true);
  if(hasT('vigil4n')&&a==='triseal'&&!mvd())c.cd[a]--;c.struck=true;c.charge=false;c.poise=false;c.over=0;c.skl=0;c.mis=0;c.lastSt=st;if(c.prey>0)c.prey=0;if(c.aim>0)c.aim=0;if(a!=='triseal')c.fol=0;if(st==='melee')poisonIt();gearMove(a);return true;}
function volley(own){const c=S.c,st=mvStyle('ranged');c.vol=1;if(own){fx('mark','hero','seals');fxT+=190;}fxT+=160;let n=0;
  for(const t of ['fire','water','air']){if(c.hp<=0)break;const d=blow(st,t,SEALS3.mult*(1+comboGear('vigil')));learnBody(c.key,t);fx('shoot','hero',t);fxT+=200;strikeFoe(d,({fire:'A seal of fire: #.',water:'A seal of water: #.',air:'A seal of storm: #.'})[t],{ranged:true,sure:n>0,tag:'sigil',opened:n>0});c.ambush=false;n++;}
  c.vol=0;if(c.hp>0){c.soaked=Math.max(c.soaked,2);setBurn(2);}}
function poisonIt(){const c=S.c;if(!hasT('guile2n')||c.veilMiss||c.hp<=0)return;c.poi=Math.min(5,(c.poi||0)+1);c.poiT=3;c.log.push('<span class="gold">Poison:</span> '+c.poi+' deep.');fx('mark','foe','poison');}
/* after a plain strike or a class move has landed (logic.js playerAct) */
function treeStruck(w,ty,ranged,was){const c=S.c;if(!c)return;const st=w.style,hit=!c.veilMiss&&c.hp>0;
  if(st==='melee'){c.over=0;if(was.burn&&hit&&hasT('wrath3n')){let n=0;for(const k in c.cd)if(POW[k]&&c.cd[k]>1){c.cd[k]--;n++;}if(n)c.log.push('<span class="gold">Kindled steel:</span> your skills come back a turn sooner.');}poisonIt();}
  if(was.hv||was.pn||was.bt)gearMove(was.hv?'heavy':was.pn?'pin':'burst');
  if(ty==='fire')burnSilk();
  c.skl=0;c.mis=0;c.lastTy=ty;if(was.op==='follow')c.fol=0;if(was.op==='kindling')c.kdl=1;if(was.op==='step')c.osa=0;if(was.op==='finish')c.fin=1;
  if(was.hv&&hasT('might2n')){c.fol=1;c.log.push('<span class="gold">Follow through:</span> your next melee strike is an Opening.');}
  if(was.hv&&hasT('mightk1')&&hit){const n=hurtNear(1,c.burstD||1);fx('mark','foe','burst');if(n)c.log.push('<span class="gold">Juggernaut:</span> the ground breaks under '+n+' more.');}
  if(was.bt&&hit){if(hasT('arcanak0'))setBurn(2);if(hasT('arcanak1')){c.stm={c:c.fx,r:c.fz,n:2,d:Math.max(1,Math.round((c.burstD||1)*.5))};c.log.push('<span class="gold">Standing storm:</span> it stays over that place for two turns.');}}
  if(was.pn&&hit&&hasT('craftk1')){c.quar=1;c.log.push('<span class="gold">The quarry:</span> it is yours. All you do to it is a quarter stronger, until the fight is over.');}
  if(st==='ranged'&&hit){if(!was.pn&&hasT('vigilk1')){c.sh3=(c.sh3||0)+1;if(c.sh3>=3){c.sh3=0;c.log.push('<span class="gold">Storm of seals:</span> the third shot lets them go.');volley(false);}}
    if(c.hp>0&&!was.pn&&hasT('craft3n')&&dist()<4){const to=leapTo(1);if(to){c.hx=to[0];c.hz=to[1];fxT+=140;fx('hmove','hero',to);fxT+=220;c.log.push('<span class="gold">Hit and gone:</span> you step back.');}}}}
/* a skill was used */
function treeSkill(a){const c=S.c;gearSkill();if(fiery(a))burnSilk();c.skl=1;if(a==='kindle')c.kdl=0;if(hasT('wrath2n'))c.over=1;if(hasT('arcana4n')&&c.cd[a]>1)c.cd[a]--;if(hasT('wrathk1')){const n=Math.max(1,Math.round(S.maxHp*.05));c.cd[a]=0;S.hp=Math.max(1,S.hp-n);c.log.push('<span class="bad">Blood magic:</span> '+n+' health.');fx('hit','hero',n);}
  if(hasT('wrathk0')&&(c.heat||0)<3){c.heat=(c.heat||0)+1;c.log.push('<span class="gold">Living forge:</span> your blade is '+['','warm','hot','white-hot'][c.heat]+'.');fx('mark','hero','forge');}}
/* the hero stepped up to the foe (arrive) */
function treeStep(){const c=S.c;if(c&&hasT('might4n')&&c.t0&&c.t0[2]>1&&dist()<=1&&!(c.slow>0)&&!c.shf){c.shf=1;c.slow=1;c.log.push('<span class="gold">Shoulder first:</span> it reels.');fx('mark','foe','reels');}}
/* the foe's turn begins: poison, a standing storm. True: it fell */
function treeFoe(){const c=S.c;if(gearFoe())return true;if(c.poi>0){const d=c.poi*(1+tcnt('venom'))+gx('venom');c.hp=Math.max(0,c.hp-d);c.log.push('The poison takes '+d+'.');fx('hit','foe',d);FXQ[FXQ.length-1].tag='poison';fxT+=180;if(--c.poiT<=0)c.poi=0;if(c.hp<=0)return true;}
  if(c.stm){if(Math.max(Math.abs(c.fx-c.stm.c),Math.abs(c.fz-c.stm.r))<=1){const d=c.stm.d;c.hp=Math.max(0,c.hp-d);c.log.push('The storm still stands there: '+d+'.');fx('storm','foe',d);fx('hit','foe',d);fxT+=220;}if(--c.stm.n<=0)c.stm=null;if(c.hp<=0)return true;}
  return false;}
/* the foe has moved: did it come closer? True: it fell to Overwatch */
function treeCame(was){const c=S.c;c.came=dist()<was?1:0;if(!c.came)return false;
  if(hasT('vigil3n')){c.sigil=true;c.osa=1;c.log.push('<span class="gold">One more step:</span> it is marked. Your next shot is an Opening.');fx('mark','foe','sigil');}
  if(hasT('vigilk0')&&S.wield.ranged&&(dist()<=1||sight(S.L,c.hx,c.hz,c.fx,c.fz))){const w=WPN[S.wield.ranged],t=wtype(w,fbody());fx('shoot','hero',t==='crush'?'stone':'arrow');fxT+=220;const o=c.osa;c.osa=0;const d=blow('ranged',t,1);c.osa=o;c.log.push('<span class="gold">Overwatch:</span> it takes one step too many.');strikeFoe(d,'Your arrow is there first: #.',{ranged:true,tag:'watch',opened:true});fxT+=200;if(c.hp<=0)return true;}
  return false;}
/* a killing blow. True: you stay up */
function treeLast(){const c=S.c;if(!c||!hasT('mightk0')||c.unb)return false;c.unb=1;S.hp=1;c.cd.heavy=0;c.rally=true;c.log.push('<span class="gold">Unbroken.</span> You stay on your feet with 1 health. Heavy blow is ready, and your next strike hits twice as hard.');fx('rally','hero',0);return true;}
/* No way out: what you hold stays held one turn longer */
function nwo(f){const c=S.c;if(!hasT('craft2n')||c[f]!==1)return false;const k='nw'+f;if(c[k]){c[k]=0;return false;}c[k]=1;return true;}
const treeFirm=()=>hasT('mightk1');
const treeStart=()=>{const c=S.c;if(!c)return;c.t0=[c.hx,c.hz,dist()];c.shf=0;c.ghit=0;c.gcast=0;};
/* ---------- the screen: one canvas you can move and zoom, and a card (painted by ChatGPT, batch 25A; without its sheet the first simple look) ---------- */
const TV={x:1000,y:1000,z:.2,W:0,H:0,sel:null,rt:[],fit:0,go:null,im:{},dirty:true,cv:null,bg:null,run:false};
const TSZ={small:17,start:40,notable:31,key:42},T25={small:[60,36,'small'],notable:[86,52,'strong'],key:[112,66,'great'],start:[106,62,'start']}; // painted: cell of the rim, icon, kind
function treeBg(){const B=document.createElement('canvas');B.width=B.height=1000;const b=B.getContext('2d');let R=7;const rn=()=>{R=(R*16807)%2147483647;return R/2147483647;};b.scale(.5,.5);b.fillStyle='#0d0908';b.fillRect(0,0,2000,2000);
  TSIDE.forEach((s,i)=>{const [x,y]=TP((-90+60*i)*TD,560),G=b.createRadialGradient(x,y,0,x,y,430);G.addColorStop(0,s.col+'3a');G.addColorStop(.6,s.col+'16');G.addColorStop(1,s.col+'00');b.fillStyle=G;b.fillRect(0,0,2000,2000);});
  for(let i=0;i<2600;i++){const a=rn()*6.283,r=Math.sqrt(rn())*980;b.fillStyle=rn()<.5?'rgba(255,220,170,.035)':'rgba(0,0,0,.16)';b.fillRect(1000+Math.cos(a)*r,1000+Math.sin(a)*r,2+rn()*5,2+rn()*3);}
  for(const [r,w,c] of [[925,14,'#2b1c13'],[925,8,'#6b4a2c'],[925,2,'#c08a48'],[906,2,'#57402f'],[944,2,'#57402f'],[120,8,'#3a271a'],[120,2,'#a87a42']]){b.beginPath();b.arc(1000,1000,r,0,7);b.lineWidth=w;b.strokeStyle=c;b.stroke();}
  TSIDE.forEach((s,i)=>{for(let k=0;k<5;k++){let a=(-90+60*i+(k-2)*9)*TD,r=60,[px,py]=TP(a,r);b.lineCap='round';while(r<880){r+=26;a+=(rn()-.5)*.085;const [x,y]=TP(a,r);b.lineWidth=Math.max(1,(k===2?26:13)*(1-r/930));b.strokeStyle=k===2?'#2a1b13':'#22160f';b.beginPath();b.moveTo(px,py);b.lineTo(x,y);b.stroke();px=x;py=y;}}});return B;}
/* ChatGPT's board with the links laid along their curves; made again only when a talent is learned */
function treeBoard(art,H){const B=document.createElement('canvas');B.width=B.height=2000;const b=B.getContext('2d');b.drawImage(art,0,0,1024,1024,0,0,2000,2000);
  TSIDE.forEach((s,i)=>{const [x,y]=TP((-90+60*i)*TD,560),G=b.createRadialGradient(x,y,0,x,y,440);G.addColorStop(0,s.col+'30');G.addColorStop(.6,s.col+'12');G.addColorStop(1,s.col+'00');b.fillStyle=G;b.fillRect(0,0,2000,2000);});
  const D=A25['link/dark'],L=A25['link/lit'],tw=46,th=11.5;b.lineCap='round';
  for(const [i,j] of TE){const p=TN[i],q=TN[j],on=H.has(i)&&H.has(j),nx=!on&&(H.has(i)||H.has(j)),[x,y]=treeCurve(p,q),at=u=>[(1-u)*(1-u)*p.x+2*u*(1-u)*x+u*u*q.x,(1-u)*(1-u)*p.y+2*u*(1-u)*y+u*u*q.y];
    b.beginPath();b.moveTo(p.x,p.y);b.quadraticCurveTo(x,y,q.x,q.y);b.strokeStyle='rgba(0,0,0,.55)';b.lineWidth=15;b.stroke();if(on){b.strokeStyle=TSIDE[q.side].col+'55';b.lineWidth=24;b.stroke();}
    const pts=[at(0)];let len=0;const acc=[0];for(let k=1;k<=24;k++){const v=at(k/24),w=pts[k-1];len+=Math.hypot(v[0]-w[0],v[1]-w[1]);pts.push(v);acc.push(len);}
    const n=Math.max(1,Math.round(len/tw)),st=len/n,R=on?L:D;b.globalAlpha=on||nx?1:.72;for(let k=0;k<n*2;k++){const m=(k+.5)*st/2;let z=1;while(z<24&&acc[z]<m)z++;const u=(m-acc[z-1])/((acc[z]-acc[z-1])||1),P0=pts[z-1],P1=pts[z];b.save();b.translate(P0[0]+(P1[0]-P0[0])*u,P0[1]+(P1[1]-P0[1])*u);b.rotate(Math.atan2(P1[1]-P0[1],P1[0]-P0[0]));b.drawImage(art,R[0]+(k%2)*R[2]/2,R[1],R[2]/2,R[3],-st/4-.4,-th/2,st/2+.8,th);b.restore();}b.globalAlpha=1;}
  return B;}
/* one talent in the painted look: a dark plate, the picture, the rim of its kind and state */
function treeNode(g,art,k,n,on,sh,op,c,S1,road,lose){const [cell,q,kind]=T25[n.t],put=(slot,z)=>{const R=A25[slot];g.drawImage(art,R[0],R[1],R[2],R[3],n.x-z/2,n.y-z/2,z,z);},r=cell*.4;
  if(on||S1||road){const G=g.createRadialGradient(n.x,n.y,r*.6,n.x,n.y,r*1.75),t=S1||road?'#fff0c4':c;G.addColorStop(0,t+(S1?'cc':'99'));G.addColorStop(1,t+'00');g.fillStyle=G;g.beginPath();g.arc(n.x,n.y,r*1.75,0,7);g.fill();}
  g.fillStyle=on?'#2a1710':'#120a07';g.beginPath();g.arc(n.x,n.y,r,0,7);g.fill();
  g.globalAlpha=on?1:sh?.2:op?.95:.7;const s=n.t==='key'?'great/'+k:n.t==='start'?'move/'+TSIDE[n.side].k:n.cross?null:'wheel/'+k.slice(0,-1)+'n';
  if(s)put(s,q);else{let im=TV.im[n.icon];if(!im){im=TV.im[n.icon]=new Image();im.onload=()=>{TV.dirty=true;treeRun();};im.src=url(n.icon);}if(im.complete&&im.naturalWidth)g.drawImage(im,n.x-q/2,n.y-q/2,q,q);}
  g.globalAlpha=1;put('rim/'+kind+'/'+(on?'owned':sh?'closed':op?'available':'unreachable'),cell);
  if(lose&&!on&&!sh){g.setLineDash([7,7]);g.lineWidth=4;g.strokeStyle='#d0664e';g.beginPath();g.arc(n.x,n.y,r+13,0,7);g.stroke();g.setLineDash([]);}
  if(n.cond){g.fillStyle=on?'#ffe2a0':c;g.beginPath();g.arc(n.x+r*.8,n.y-r*.8,4.8,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#0a0605';g.stroke();}
  if(sh){const X=()=>{g.beginPath();g.moveTo(n.x-15,n.y-15);g.lineTo(n.x+15,n.y+15);g.moveTo(n.x+15,n.y-15);g.lineTo(n.x-15,n.y+15);g.stroke();};g.strokeStyle='#0a0605';g.lineWidth=10;X();g.strokeStyle='#8a4a3a';g.lineWidth=4;X();}}
function treeCurve(a,b){const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,ring=a.wheel!==undefined&&a.wheel===b.wheel&&a.side===b.side&&a.t==='small'&&b.t==='small';if(ring){const c=TN[a.id.slice(0,-1)+'n'],d=Math.hypot(mx-c.x,my-c.y)||1;return [mx+(mx-c.x)/d*20,my+(my-c.y)/d*20];}const g=Math.hypot(mx-1000,my-1000)||1,l=Math.hypot(a.x-b.x,a.y-b.y)*.06;return [mx+(mx-1000)/g*l,my+(my-1000)/g*l];}
function treeDraw(){const V=TV,cv=V.cv,g=cv.getContext('2d'),d=Math.min(2,window.devicePixelRatio||1),W=V.W,Hh=V.H,H=new Set(S.tal||[]);V.dirty=false;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(Hh*d)){cv.width=Math.round(W*d);cv.height=Math.round(Hh*d);}
  const art=sheet25('a'),key=(art?'a':'')+(S.tal||[]).join();if(V.key!==key){V.key=key;V.bg=art?treeBoard(art,H):treeBg();}
  g.setTransform(d,0,0,d,0,0);g.fillStyle=art?'#0b0504':'#0d0908';g.fillRect(0,0,W,Hh);g.translate(W/2-V.x*V.z,Hh/2-V.y*V.z);g.scale(V.z,V.z);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(V.bg,0,0,2000,2000);g.lineCap='round';
  if(!art)for(const [i,j] of TE){const a=TN[i],b=TN[j],on=H.has(i)&&H.has(j),nx=!on&&(H.has(i)||H.has(j)),[x,y]=treeCurve(a,b),p=()=>{g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(x,y,b.x,b.y);g.stroke();};
    g.strokeStyle='#0a0605';g.lineWidth=13;p();g.strokeStyle=on?'#8a5a22':'#4a3323';g.lineWidth=8;p();if(on){g.strokeStyle=TSIDE[b.side].col+'66';g.lineWidth=16;p();g.strokeStyle='#ffd27a';g.lineWidth=3.5;p();}else{g.strokeStyle=nx?'#b98a4e':'#6a4b32';g.lineWidth=2;p();}}
  if(V.rt.length){const T=new Set(H);g.save();g.strokeStyle='#fff0c4';g.lineWidth=4;g.setLineDash([2,11]);for(const k of V.rt){const a=TN[k].l.find(b=>T.has(b));T.add(k);if(!a)continue;const [x,y]=treeCurve(TN[a],TN[k]);g.beginPath();g.moveTo(TN[a].x,TN[a].y);g.quadraticCurveTo(x,y,TN[k].x,TN[k].y);g.stroke();}g.restore();}
  const RT=new Set(V.rt),wc=V.sel&&!H.has(V.sel)?TALENT[V.sel].rival:null;
  for(const k in TN){const n=TN[k],on=H.has(k),sh=tShut(k),op=!on&&!sh&&tFree(H,k),c=TSIDE[n.side].col,r=TSZ[n.t],S1=k===V.sel;g.save();if(art){treeNode(g,art,k,n,on,sh,op,c,S1,RT.has(k),k===wc);g.restore();continue;}
    const shape=q=>{g.beginPath();if(n.t==='key'){for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?q*.74:q*1.12;g[i?'lineTo':'moveTo'](n.x+Math.cos(a)*rr,n.y+Math.sin(a)*rr);}g.closePath();}else g.arc(n.x,n.y,q,0,7);};
    if(on||S1){g.fillStyle=S1?'rgba(255,255,255,.25)':c+'44';shape(r+16);g.fill();}g.fillStyle='#0a0605';shape(r+6);g.fill();
    const G=g.createRadialGradient(n.x-r*.3,n.y-r*.4,1,n.x,n.y,r*1.2);if(on){G.addColorStop(0,'#5a3a26');G.addColorStop(.55,c+'99');G.addColorStop(1,'#1d110c');}else{G.addColorStop(0,'#33231a');G.addColorStop(1,'#140d0a');}g.fillStyle=G;shape(r);g.fill();
    if(k===wc&&!sh)g.setLineDash([7,7]);g.lineWidth=n.t==='small'?3:4.5;g.strokeStyle=S1?'#fff':k===wc&&!on?'#d0664e':RT.has(k)?'#fff0c4':on?'#ffd27a':op?'#c99a58':n.t==='small'?'#6a4b32':'#8a6238';shape(r+2);g.stroke();g.setLineDash([]);
    if(n.cond){g.fillStyle=on?'#ffe2a0':c;g.beginPath();g.arc(n.x+(r+2)*.72,n.y-(r+2)*.72,4.6,0,7);g.fill();g.lineWidth=2;g.strokeStyle='#0a0605';g.stroke();}
    if(n.t!=='small'){g.lineWidth=1.5;g.strokeStyle=on?'#fff0c4':c+(op?'cc':'88');shape(r-4);g.stroke();}
    let im=V.im[n.icon];if(!im){im=V.im[n.icon]=new Image();im.onload=()=>{V.dirty=true;treeRun();};im.src=url(n.icon);}const q=n.t==='small'?22:n.t==='notable'?40:n.t==='start'?52:50;if(im.complete&&im.naturalWidth){g.imageSmoothingEnabled=false;g.globalAlpha=on?1:sh?.16:op?.85:.5;g.drawImage(im,n.x-q/2,n.y-q/2,q,q);}
    if(sh){g.globalAlpha=1;const X=()=>{g.beginPath();g.moveTo(n.x-15,n.y-15);g.lineTo(n.x+15,n.y+15);g.moveTo(n.x+15,n.y-15);g.lineTo(n.x-15,n.y+15);g.stroke();};g.strokeStyle='#0a0605';g.lineWidth=10;X();g.strokeStyle='#8a4a3a';g.lineWidth=4;X();}g.restore();}
  g.textAlign='center';TSIDE.forEach((s,i)=>{const sm=V.z<.3,[x,y]=TP((-90+60*i)*TD,sm?970:292);g.font='bold '+(sm?46:30)+'px EFHead,Georgia,serif';g.lineWidth=8;g.strokeStyle='#0d0908';const Y=y+(sm&&i===3?14:10);g.strokeText(s.n.toUpperCase(),x,Y);g.fillStyle=s.col;g.fillText(s.n.toUpperCase(),x,Y);
    const n=Math.min(TNEED,sideN(H,s.k)),A=(-90+60*i)*TD;for(let q=0;q<TNEED;q++){const [u,v]=TP(A+(q-(TNEED-1)/2)*1.55*TD,742);g.beginPath();g.arc(u,v,7,0,7);g.fillStyle='#0a0605';g.fill();g.beginPath();g.arc(u,v,4.6,0,7);g.fillStyle=q<n?s.col:'#3a291d';g.fill();}});}
function treeRun(){if(TV.run)return;TV.run=true;const f=()=>{const V=TV;if(!V.cv||!V.cv.isConnected){V.run=false;return;}if(V.go){const k=.2;V.x+=(V.go.x-V.x)*k;V.y+=(V.go.y-V.y)*k;V.z+=(V.go.z-V.z)*k;V.dirty=true;if(Math.abs(V.go.x-V.x)<.5&&Math.abs(V.go.z-V.z)<.002)V.go=null;}if(V.dirty)treeDraw();if(V.go||V.dirty)requestAnimationFrame(f);else V.run=false;};requestAnimationFrame(f);}
const treeStill=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function treeGo(x,y,z){if(treeStill())Object.assign(TV,{x,y,z,go:null});else TV.go={x,y,z};TV.dirty=true;treeRun();}
function treeWhole(){const V=TV,c=$('tcard')?$('tcard').offsetHeight:0,z=Math.min(V.W/2060,(V.H-c-54)/2060);treeGo(1000,1000+(c-46)/2/z,z);}
function treeFly(i){const [x,y]=TP((-90+60*i)*TD,500),z=Math.max(.5,Math.min(.85,TV.W/760));treeGo(x,y+50/z,z);}
function treePair(k){const a=TN[k],b=TN[TALENT[k].rival],z=Math.max(.42,Math.min(.8,TV.W/560));treeGo((a.x+b.x)/2,(a.y+b.y)/2+($('tcard').offsetHeight/2-20)/z,z);}
const tpts=n=>n+(n===1?' point':' points');
function treeCard(){const V=TV,k=V.sel,el=$('tcard');if(!el)return;const left=S.tp||0;V.rt=k&&!hasT(k)?tpath(k)||[]:[];
  if(!k){const p=moveNow(),s=TSIDE.find(s=>s.k===p),kk=['0','1'].map(q=>p+'k'+q).find(hasT),M=movesKnown();
    el.innerHTML=face25(76)+`<small style="color:${s.col}">Your move in a fight</small><b>${s.move[0]}${kk?' · '+TALENT[kk].name:''}</b><span>${kk?TN[kk].d:s.move[1].charAt(0).toUpperCase()+s.move[1].slice(1)+'.'}</span>${M.length>1?`<em>You know ${M.length} moves. Carry one; change it here, outside a fight.</em><div>${M.map(m=>`<button data-t="mv:${m.k}" class="${m.k===p?'on':''}">${m.move[0]}</button>`).join('')}</div>`:''}${unpHere()?`<em class="gold">Tobit waits. Tap a talent of yours to take it out.</em>`:''}`;return;}
  const n=TN[k],s=TSIDE[n.side],T=TALENT[k],on=hasT(k),far=V.rt.length>left,b=tShut(k)?'<button disabled>Closed</button>':on?(unpHere()?unpBtn(k):'<button disabled>Yours</button>'):V.rt.length===1&&left?`<button class="go" data-t="learn:${k}">Learn</button>`:`<button class="go" data-t="way:${k}"${far?' disabled':''}>${far?tpts(V.rt.length)+' away':'Take the way: '+tpts(V.rt.length)}</button>`;
  if(T.price){const a=k.slice(0,-1)+'0',z=k.slice(0,-1)+'1',h=Math.min(TNEED,sideN(new Set(S.tal),T.path)),box=j=>`<section data-t="sel:${j}" class="${j===k?'on':''}${tShut(j)?' no':''}"><b>${TALENT[j].name}</b><span>${TN[j].d}</span><i>Price: ${TN[j].p}</i></section>`;
    el.innerHTML=`<small style="color:${s.col}">${s.n} · one or the other, for good${hasT(a)||hasT(z)?'':' · '+h+' of '+TNEED+' talents'}</small><div class="two">${box(a)}${box(z)}</div><div>${b}<button data-t="sel:">Close</button></div>`;return;}
  el.innerHTML=`<small style="color:${s.col}">${s.n}${n.c?' · '+n.c:''}${n.cond?' · when you play for it':''}</small><b>${n.n}</b><span>${n.d}</span>${n.t==='notable'&&!on&&!knowsMove(s.k)?`<em>Also teaches you <strong style="color:${s.col}">${s.move[0]}</strong>: ${s.move[1]}.</em>`:''}<div>${b}<button data-t="sel:">Close</button></div>`;}
function treeTap(t){const [a,v]=t.split(':');if(a==='sel')TV.sel=v||null;else if(a==='mv'){S.mv=v;sfx('ui');}else if(a==='fly'){TV.sel=null;treeCard();v==='all'?treeWhole():treeFly(+v);TV.dirty=true;treeRun();return;}
  else if(a==='learn'){if(learn(v))sfx('learn');}else if(a==='way'){const p=tpath(v);if(p&&p.length<=(S.tp||0)){p.forEach(k=>learn(k));sfx('learn');}}
  else if(a==='unp'){if(unpick(v))sfx('learn');}
  if(a==='learn'||a==='way'||a==='mv'||a==='unp')save();if(typeof menuBars==='function')menuBars();treeCard();TV.dirty=true;treeRun();}
V.talents=()=>'<div id="tw"><div id="tjump"><button data-t="fly:all">Whole tree</button>'+TSIDE.map((s,i)=>`<button data-t="fly:${i}" style="color:${s.col}">${s.n}</button>`).join('')+'</div><div id="tcard"></div></div>';
function treeMount(){const el=$('tw');if(!el)return;const V=TV;if(!V.cv){V.cv=document.createElement('canvas');treeHands(V.cv);}el.prepend(V.cv);
  el.onclick=e=>{const b=e.target.closest('[data-t]');if(!b||b.disabled)return;e.stopPropagation();treeTap(b.dataset.t);};
  const r=el.getBoundingClientRect(),same=V.W===r.width&&V.H===r.height;V.W=r.width;V.H=r.height;if(S.tsel&&TALENT[S.tsel]){V.sel=S.tsel;S.tsel=null;}treeCard();if(!same||!V.fit){V.fit=1;const st=V.go;treeWhole();if(V.go)Object.assign(V,V.go,{go:st});}V.dirty=true;treeRun();}
function treeHands(cv){const PT=new Map();let mv=0,pd=0;const V=TV,zoom=(f,x,y)=>{const z=Math.max(.15,Math.min(1.6,V.z*f)),wx=V.x+(x-V.W/2)/V.z,wy=V.y+(y-V.H/2)/V.z;V.x=wx-(x-V.W/2)/z;V.y=wy-(y-V.H/2)/z;V.z=z;},at=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);PT.set(e.pointerId,at(e));mv=0;pd=0;V.go=null;};
  cv.onpointermove=e=>{const o=PT.get(e.pointerId);if(!o)return;const n=at(e),dx=n[0]-o[0],dy=n[1]-o[1];PT.set(e.pointerId,n);mv+=Math.abs(dx)+Math.abs(dy);if(PT.size===1){V.x-=dx/V.z;V.y-=dy/V.z;}else{const [a,b]=[...PT.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(q/pd,(a[0]+b[0])/2,(a[1]+b[1])/2);pd=q;}V.x=Math.max(0,Math.min(2000,V.x));V.y=Math.max(0,Math.min(2400,V.y));V.dirty=true;treeRun();};
  cv.onpointerup=cv.onpointercancel=e=>{if(e.type==='pointerup'&&PT.size===1&&mv<9){const n=at(e),x=V.x+(n[0]-V.W/2)/V.z,y=V.y+(n[1]-V.H/2)/V.z;let b=null,bd=Math.max(34,24/V.z);for(const k in TN){const q=Math.hypot(TN[k].x-x,TN[k].y-y);if(q<bd){bd=q;b=k;}}V.sel=b;sfx('tsel');treeCard();if(b&&TALENT[b].price)treePair(b);V.dirty=true;treeRun();}PT.delete(e.pointerId);pd=0;};
  cv.onwheel=e=>{e.preventDefault();V.go=null;const n=at(e);zoom(Math.exp(-e.deltaY*.0012),n[0],n[1]);V.dirty=true;treeRun();};}

/* ---------- v0.93 (the director, 28 Dec 2026, answer 136): FIFTY-FIVE NEW PIECES OF GEAR, a hundred in all ----------
   Data here, rules below. A piece may carry the old fields (def, hp, bonus, pot, take) and an fx:
     if:{condition:share}   your blows land harder while it holds (GIF below; shares of worn gear add up)
     less:{condition:x}     the foe's blow on you is multiplied by x while it holds
     heal:{condition:n}     your first blow of a turn that lands mends n
     the rest are named in the rules. side: which build it suits (the pill in the Kit), nothing else depends on it.
   Where they come from: two in every demigod's land (a chest; the second monster you beat there), one more from each champion,
   ten at the smith, three at the Master forge, one more from each brood, one from each temper. */
const G55={
 /* the lands: chest, then monster */
 millapron:['vessa',0,{slot:'armour',name:"Miller's apron",icon:'i_shield',def:1,side:'guile',fx:{if:{missed:.25}},desc:'+1 defense. After a blow has missed you, your next one hits 25% harder.'}],
 mothlamp:['vessa',1,{slot:'talisman',name:'Moth-lamp',icon:'i_lantern',side:'vigil',fx:{if:{marked:.12}},desc:'You hit 12% harder on a marked foe, with every weapon.'}],
 eelcoat:['hob',0,{slot:'armour',name:'Eel-skin coat',icon:'i_shield',def:1,side:'arcana',fx:{less:{soaked:.8}},desc:'+1 defense. A soaked foe hits you 20% weaker.'}],
 reedwhistle:['hob',1,{slot:'talisman',name:'Reed whistle',icon:'i_tali',side:'arcana',fx:{soak:3},desc:'Rain follows you: every foe starts the fight soaked.'}],
 kilncoat:['cinder',0,{slot:'armour',name:'Kiln coat',icon:'i_cloak',def:1,take:{fire:.7},side:'wrath',fx:{if:{fury:.3},fury:1},desc:'+1 defense, fire hurts you 30% less. After a spell has hit you, your next blow lands 30% harder.'}],
 r_ash:['cinder',1,{slot:'ring',name:'Ash ring',icon:'i_ring',side:'wrath',fx:{killburn:8},desc:'A foe that falls while it burns mends you 8.'}],
 briarcollar:['brakka',0,{slot:'talisman',name:'Briar collar',icon:'i_tali',side:'guile',fx:{poisonback:1},desc:'Whoever hits you up close is poisoned.'}],
 r_hook:['brakka',1,{slot:'ring',name:'Barbed hook ring',icon:'i_snare',side:'craft',fx:{bleed:3},desc:'A foe that is pinned, netted or snared bleeds for 3 every turn.'}],
 r_rope:['aldous',0,{slot:'ring',name:'Bell-rope ring',icon:'i_ring',side:'might',fx:{blockreel:1},desc:'A blow you block makes the foe reel: it moves 1 tile less.'}],
 shroud:['aldous',1,{slot:'back',name:'Burial shroud',icon:'i_cloak',fx:{less:{half:.75}},desc:'Under half health, everything hits you 25% weaker.'}],
 silksash:['silk',0,{slot:'back',name:'Spider-silk sash',icon:'i_cloak',side:'guile',fx:{movesnare:2},desc:'Your class move also snares the foe: hits on it land +3.'}],
 r_thimble:['silk',1,{slot:'ring',name:"Widow's thimble",icon:'i_ring',side:'guile',fx:{if:{held:.15}},desc:'You hit 15% harder on a foe that reels or is pinned, netted or snared.'}],
 featherm:['skarn',0,{slot:'back',name:'Feather mantle',icon:'i_cloak',side:'craft',fx:{legs1:2},desc:'On the first turn of a fight you move 2 tiles further.'}],
 stormglass:['skarn',1,{slot:'talisman',name:'Lightning glass',icon:'i_eye',side:'arcana',fx:{if:{air:.2}},desc:'Everything you do with storm hits 20% harder.'}],
 oxplate:['rust',0,{slot:'armour',name:'Oxblood plate',icon:'i_mail',def:2,side:'might',fx:{oak:3},desc:'+2 defense. Every blow that hits you hardens it: 1 less from the next, up to 3, until the fight ends.'}],
 buckle:['rust',1,{slot:'talisman',name:"Soldier's buckle",icon:'i_shield',side:'might',fx:{if:{guarded:.25}},desc:'Your strike after a guard hits 25% harder.'}],
 reedcloak:['corve',0,{slot:'back',name:'Reed cloak',icon:'i_cloak',side:'craft',fx:{less:{moved:.8}},desc:'If you moved this turn, the foe hits you 20% weaker.'}],
 r_falcon:['corve',1,{slot:'ring',name:'Falcon ring',icon:'i_ring',side:'craft',fx:{if:{firstshot:.4}},desc:'Your first shot in every fight hits 40% harder.'}],
 echobell:['twin',0,{slot:'talisman',name:'Echo bell',icon:'bell',rar:'epic',fx:{echo:1},desc:'Once in every fight your class move echoes: it is ready again at once.'}],
 r_split:['twin',1,{slot:'ring',name:'Split ring',icon:'i_ring',fx:{if:{third:.4},count:1},desc:'Every third blow you land hits 40% harder.'}],
 rootvest:['gorm',0,{slot:'armour',name:'Root-woven vest',icon:'i_shield',def:1,side:'vigil',fx:{mendstill:2},desc:'+1 defense. A turn in which you did not move mends 2.'}],
 toadstool:['gorm',1,{slot:'talisman',name:'Toadstool charm',icon:'i_tali',side:'guile',fx:{venom:3},desc:'Your poison takes 3 more every turn.'}],
 r_three:['nhal',0,{slot:'ring',name:'Three-colour ring',icon:'i_ring',side:'vigil',fx:{if:{element:.18}},desc:'Change the element from one blow to the next and it hits 18% harder.'}],
 glassrobe:['nhal',1,{slot:'armour',name:'Robe of splinters',icon:'i_cloak',bonus:{magic:1},fx:{less:{castmagic:.6}},desc:'Magic strikes +1. In a turn in which you used a skill, spells hurt you 40% less.'}],
 /* the crowned champions: a second trophy */
 mothmantle:['greywing',2,{slot:'back',name:"Moth-king's mantle",icon:'i_cloak',fx:{if:{night:.12}},desc:'At night and in the Deep you hit 12% harder.'}],
 gourd:['bloated',2,{slot:'talisman',name:'Swollen gourd',icon:'i_potion',fx:{potward:1},desc:'After you drink a potion in a fight, the next blow on you lands at half.'}],
 thorncrown:['bramblejack',2,{slot:'talisman',name:'Crown of thorns',icon:'i_tali',side:'might',fx:{thorns:4},desc:'Anything that hits you in melee takes 4.'}],
 gravecoat:['gravedigger',2,{slot:'back',name:"Gravedigger's coat",icon:'i_cloak',fx:{killpct:.1},desc:'Every foe you kill mends a tenth of your health.'}],
 keystone:['cairn',2,{slot:'talisman',name:'Keystone',icon:'idol',side:'vigil',fx:{less:{still:.8}},desc:'If you did not move this turn, the foe hits you 20% weaker.'}],
 r_weaver:['weaver',2,{slot:'ring',name:"Weaver's ring",icon:'i_ring',side:'craft',fx:{heal:{held:3}},desc:'Hitting a foe that reels or is pinned, netted or snared mends 3.'}],
 /* old Benna's shelf */
 gambeson:['smith',45,{slot:'armour',name:'Padded gambeson',icon:'i_shield',def:1,hp:8,desc:'+1 defense, +8 max health.'}],
 duelcoat:['smith',60,{slot:'armour',name:"Duelist's coat",icon:'i_shield',def:1,bonus:{melee:1},fx:{if:{first:.15}},desc:'+1 defense, melee strikes +1. Your first blow in a fight hits 15% harder.'}],
 scoutcoat:['smith',60,{slot:'armour',name:"Scout's jacket",icon:'i_shield',def:1,bonus:{ranged:1},fx:{if:{far:.1}},desc:'+1 defense, ranged strikes +1. From 4 or more tiles you hit 10% harder.'}],
 kilnrobe:['smith',60,{slot:'armour',name:"Kiln-worker's robe",icon:'i_cloak',bonus:{magic:2},fx:{if:{burning:.1}},desc:'Magic strikes +2. You hit 10% harder on a burning foe.'}],
 drovercoat:['smith',40,{slot:'back',name:"Drover's cloak",icon:'i_cloak',bonus:{melee:2},desc:'Melee strikes +2.'}],
 whetcharm:['smith',50,{slot:'talisman',name:'Whetstone charm',icon:'i_mkeen',bonus:{melee:2},desc:'Melee strikes +2.'}],
 fletchcharm:['smith',50,{slot:'talisman',name:"Fletcher's charm",icon:'i_bow',bonus:{ranged:2},desc:'Ranged strikes +2.'}],
 candlecharm:['smith',50,{slot:'talisman',name:'Candle charm',icon:'i_candle',bonus:{magic:2},desc:'Magic strikes +2.'}],
 r_runner:['smith',55,{slot:'ring',name:"Runner's ring",icon:'i_ring',fx:{legs1:1},hp:4,desc:'+4 max health. On the first turn of a fight you move 1 tile further.'}],
 r_healer:['smith',45,{slot:'ring',name:"Healer's ring",icon:'i_ring',fx:{potion:6},desc:'Potions heal 6 more.'}],
 /* the broods: a second find each */
 dustpouch:['drop','mothling',{slot:'talisman',name:'Dust pouch',icon:'i_tali',side:'guile',fx:{halfmiss:1},desc:'The first time you drop under half health in a fight, the next blow on you misses.'}],
 slimecoat:['drop','bogspawn',{slot:'armour',name:'Slime-slick coat',icon:'i_shield',hp:8,fx:{douse:1},desc:'+8 max health. Fire on you goes out after one turn.'}],
 r_gravel:['drop','stonekin',{slot:'ring',name:'Gravel ring',icon:'i_ring',side:'might',fx:{if:{crush:.15}},desc:'Everything that crushes hits 15% harder.'}],
 sapvial:['drop','thornling',{slot:'talisman',name:'Thorn-sap vial',icon:'i_potion',side:'guile',fx:{sap:2},desc:'Your first blow in every fight poisons the foe, two deep. You need no talent for it.'}],
 r_wax:['drop','ghoul',{slot:'ring',name:'Grave-wax ring',icon:'i_ring',fx:{kill:4},desc:'Every foe you kill mends 4.'}],
 r_wound:['drop','silkling',{slot:'ring',name:'Silk-wound ring',icon:'i_ring',side:'craft',fx:{reel1:1},desc:'Your first blow in every fight makes the foe reel: it moves 1 tile less.'}],
 nightpend:['drop','nightmare',{slot:'talisman',name:'Nightmare pendant',icon:'i_moon',side:'arcana',fx:{skillheal:2},desc:'Every skill you use mends 2.'}],
 /* the Master forge */
 tempermail:['forge',160,{slot:'armour',name:'Tempered mail',icon:'i_mail',def:2,rar:'epic',fx:{move:.15},desc:'+2 defense. Your class move hits 15% harder, whichever you carry.'}],
 bellows:['forge',150,{slot:'talisman',name:'Bellows charm',icon:'i_flame',rar:'epic',side:'wrath',fx:{skillmove:1},desc:'Every skill you use makes your class move ready a turn sooner.'}],
 r_butcher:['forge',140,{slot:'ring',name:"Butcher's ring",icon:'i_ring',rar:'epic',side:'might',fx:{heal:{reel:4}},desc:'Hitting a foe that reels mends 4.'}],
 /* the tempers */
 r_quick:['temper','swift',{slot:'ring',name:'Quicksilver ring',icon:'i_ring',side:'craft',fx:{legsfull:1},desc:'At full health you move 1 tile further in a fight.'}],
 gianthide:['temper','hulking',{slot:'armour',name:"Giant's hide",icon:'i_shield',hp:18,desc:'+18 max health.'}],
 redscarf:['temper','frenzied',{slot:'back',name:'Red scarf',icon:'i_cloak',side:'might',fx:{if:{half:.18}},desc:'Under half health you hit 18% harder.'}],
 plateshawl:['temper','shelled',{slot:'back',name:'Plated shawl',icon:'i_mail',def:2,desc:'+2 defense.'}],
 embercloak:['temper','ember',{slot:'back',name:'Ember-stitched cloak',icon:'i_cloak',side:'wrath',fx:{longburn:1},desc:'The fire you set burns a turn longer.'}]
};
const LANDNAME={vessa:'the Mill Road',hob:'the Reed Marsh',cinder:'the Ashlands',brakka:'the Thornwood',aldous:'the Sunken Chapel',silk:'the Webwood',skarn:"Stormcrow's Perch",rust:'the Rustfield',corve:"the Huntsman's Mere",twin:'the Echo Quarry',gorm:'the Rootwood',nhal:'the Glass Fields'};
/* the chests: quiet corners off the road, each reached on foot from the start of the game */
const CHEST55={vessa:['s',13,33,"Behind the last sheaves, where the millers ate their bread: a chest nobody came back for."],hob:['s',-1,18,"Half sunk, tied to a root with good rope. Somebody meant to come back at low water."],cinder:['s',-13,36,"Under a skin of ash, still warm on one side. The lock has melted open."],
 brakka:['s',33,14,"The thorns have grown round it and not into it. You find the way they left."],aldous:['s',8,-2,"A verger's chest. The hymn book on top has been read to pieces."],silk:['s',-15,-9,"Wrapped, and hung low. It takes a while to cut it down."],skarn:['s',1,-15,"Wedged under a cairn, out of the wind. Three black feathers keep the lid."],
 rust:['s',31,9,"A quartermaster's box. The list inside the lid is long, and every line but one is crossed out."],corve:['s',-15,15,"A hunter's cache, dry as a bone under turf and reeds."],twin:['s',46,7,"The lid falls shut behind your hand, and a moment later you hear it again."],gorm:['s',47,34,"The roots hold it up to you like a tray."],nhal:['L_nhal',37,7,"You see what is in it before you open it."]};
const LANDS55=Object.keys(CHEST55),SLOT55=Object.keys(G55),BENNA55=[];
for(const k of SLOT55){const [a,b,I]=G55[k];ITEM[k]=I;I.g55=1;
  if(a==='smith'||a==='forge'){I.price=b;I.from=a==='smith'?'the Emberfall smith':'the Emberfall forge';(a==='smith'?SMITH:SMITH3).push(k);}
  else if(a==='drop'){I.drop=b;I.from=EN[b].name+' (sometimes)';}
  else if(a==='temper'){I.temper=b;I.from='monsters that are '+({swift:'Swift',hulking:'Hulking',frenzied:'Frenzied',shelled:'Shelled',ember:'Ember-touched'})[b]+' (sometimes)';}
  else if(b===2){I.champ2=a;I.from=EN[a].name+' (champion)';}
  else{I.land=a;I.from=(b?'a monster in ':'a chest in ')+LANDNAME[a];if(b)I.guard=1;}}
for(const z of LANDS55){const [L,c,r,t]=CHEST55[z],k=SLOT55.find(k=>G55[k][0]===z&&G55[k][1]===0);CHESTS.push([L,c,r]);LOOT.push({text:t,run(){return gainItem(k);}});}

/* ---- the rules ---- */
const gx=f=>{let n=0;if(S.gear)for(const k of Object.values(S.gear)){const x=k&&ITEM[k].fx;if(x&&x[f])n+=x[f];}return n;};
const gtab=f=>S.gear?Object.values(S.gear).map(k=>k&&ITEM[k].fx&&ITEM[k].fx[f]).filter(Boolean):[];
const GIF={missed:c=>!!c.mis,marked:c=>!!c.sigil,fury:c=>!!c.gfury,held:()=>held(),reel:c=>c.slow>0,guarded:c=>!!c.poise,first:c=>!c.struck,firstshot:(c,st)=>!c.struck&&st==='ranged',third:c=>c.g3===2,night:()=>night()||S.L==='d',far:()=>dist()>=4,
  burning:c=>c.burn>0,element:(c,st,ty)=>!!c.lastTy&&!!ty&&ty!==c.lastTy,air:(c,st,ty)=>ty==='air',crush:(c,st,ty)=>ty==='crush',half:()=>S.hp<S.maxHp/2,soaked:c=>c.soaked>0,moved:()=>mvd(),still:()=>!mvd(),castmagic:(c,st)=>!!c.gcast&&st==='magic'};
/* your blow (called by treeMult, so every strike, move and skill and every "about N" on a button knows it) */
function gearMult(st,ty){const c=S.c;if(!c)return 1;let n=0;for(const t of gtab('if'))for(const k in t)if(GIF[k](c,st,ty))n+=t[k];return 1+n;}
const gmend=(n,why)=>{const h=Math.min(n,S.maxHp-S.hp);if(h<=0||S.hp<=0)return;S.hp+=h;S.c.log.push('<span class="gold">'+why+':</span> you mend '+h+'.');fx('heal','hero',h);};
const gname=f=>{const k=Object.values(S.gear||{}).find(k=>k&&ITEM[k].fx&&ITEM[k].fx[f]);return k?ITEM[k].name:'';};
/* a blow of yours has landed (strikeFoe). Once a turn, so three seals do not count as three */
function gearHit(){const c=S.c;if(!c||c.ghit)return;c.ghit=1;c.gfury=0;const first=!c.gfirst;c.gfirst=1;
  if(gx('count'))c.g3=c.g3===2?0:(c.g3||0)+1;
  for(const k of Object.values(S.gear||{})){const t=k&&ITEM[k].fx&&ITEM[k].fx.heal;if(t)for(const q in t)if(GIF[q](c))gmend(t[q],ITEM[k].name);}
  if(c.hp<=0||!first)return;
  if(gx('sap')){c.poi=Math.min(5,(c.poi||0)+gx('sap'));c.poiT=3;c.log.push('<span class="gold">Thorn-sap:</span> it is poisoned.');fx('mark','foe','poison');}
  if(gx('reel1')&&!(c.slow>0)){c.slow=1;c.log.push('<span class="gold">Silk-wound ring:</span> it reels.');fx('mark','foe','reels');}}
/* the foe's blow on you: how much gets through, and what it costs him */
function gearTaken(d,it){const c=S.c;for(const t of gtab('less'))for(const k in t)if(GIF[k](c,it.style))d*=t[k];if(c.gpot){c.gpot=0;d*=.5;c.log.push('<span class="gold">Swollen gourd:</span> the blow lands at half.');}
  return Math.max(1,Math.round(d)-(gx('oak')?c.goak||0:0));}
function gearHurt(it,blocked){const c=S.c,near=it.style==='melee'&&dist()<=1;if(gx('oak'))c.goak=Math.min(gx('oak'),(c.goak||0)+1);if(gx('fury')&&it.style==='magic')c.gfury=1;
  if(blocked&&gx('blockreel')&&c.hp>0){c.slow=Math.max(c.slow||0,2);c.log.push('<span class="gold">Bell-rope ring:</span> it reels.');fx('mark','foe','reels');}
  if(near&&gx('poisonback')&&c.hp>0){c.poi=Math.min(5,(c.poi||0)+1);c.poiT=3;c.log.push('<span class="gold">Briar collar:</span> it is poisoned.');fx('mark','foe','poison');}
  if(gx('halfmiss')&&!c.ghalf&&S.hp>0&&S.hp<S.maxHp/2){c.ghalf=1;c.slip=1;c.log.push('<span class="gold">Dust pouch:</span> it bursts. The next blow will miss.');}
  if(near&&gx('thorns')&&c.hp>0){const n=gx('thorns');c.hp=Math.max(0,c.hp-n);c.log.push('Your crown of thorns bites back for '+n+'.');fx('hit','foe',n);}}
/* the foe's turn begins. True: it fell */
function gearFoe(){const c=S.c;if(gx('mendstill')&&!mvd())gmend(gx('mendstill'),gname('mendstill'));
  if(gx('bleed')&&(c.rooted>0||c.snared>0)){const n=gx('bleed');c.hp=Math.max(0,c.hp-n);c.log.push('The hook tears at it: '+n+'.');fx('hit','foe',n);fxT+=160;return c.hp<=0;}return false;}
function gearSkill(){const c=S.c;if(!c)return;c.gcast=1;if(gx('skillheal'))gmend(gx('skillheal'),gname('skillheal'));if(gx('skillmove')){const m=MOVEA[moveNow()],k=m==='pin'?'pin':m;if(c.cd[k]>1){c.cd[k]--;c.log.push('<span class="gold">Bellows charm:</span> your move is ready a turn sooner.');}}}
/* your class move has been used and has landed */
function gearMove(a){const c=S.c;if(!c)return;if(gx('echo')&&!c.gecho){c.gecho=1;c.cd[a]=0;c.log.push('<span class="gold">Echo bell:</span> it rings back. Your move is ready again.');fx('echo','hero');}
  if(gx('movesnare')&&!c.veilMiss&&c.hp>0){c.snared=Math.max(c.snared||0,gx('movesnare'));c.log.push('<span class="gold">Spider-silk:</span> it is snared.');fx('web','foe');}}
const gearLegs=()=>{const c=S.c;return (!c||!c.rounds?gx('legs1'):0)+(gx('legsfull')&&S.hp>=S.maxHp?gx('legsfull'):0);};
function gearStart(){const c=S.c;if(gx('soak')){c.soaked=Math.max(c.soaked,gx('soak'));c.log.push('<span class="gold">Reed whistle:</span> it stands there soaked.');}}
/* the spoils: what a foe leaves of the new gear. Runs after win() has taken the foe away, c is the finished fight */
function gearWin(c,e,m,lines,card){
  if(c.burn>0&&gx('killburn')){const h=Math.min(gx('killburn'),S.maxHp-S.hp);if(h>0){S.hp+=h;lines.push('Your ash ring mends '+h+'.');}}
  {const n=gx('kill')+Math.round(S.maxHp*gx('killpct')),h=Math.min(n,S.maxHp-S.hp);if(h>0){S.hp+=h;lines.push('What you wear mends '+h+'.');}}
  const give=k=>{gainItem(k);const I=ITEM[k],r=rarOf(k);card(I.icon,rarTag(r)+'New gear · '+GSLOT[slotFor(k)].name,I.name,I.desc,worn(k)?'You put it on.':'In your Kit.','r-'+r);};
  if(e.champ){const k=SLOT55.find(k=>ITEM[k].champ2===c.key&&!ownItem(k));if(k)give(k);return;}
  if(!e.mob||!m)return;
  const L=c.retL&&c.retL!=='s'?c.retL:m.L,z=L==='s'?zoneOf(m.hc??m.c,m.hr??m.r):LANDS[L]?(LANDS[L].z||'nhal'):'',k=z&&SLOT55.find(k=>ITEM[k].land===z&&ITEM[k].guard&&!ownItem(k));
  if(k){const n=(S.flags.land55=S.flags.land55||{});n[z]=(n[z]||0)+1;if(n[z]>=2)give(k);else lines.push('<span class="calm">Something else in '+LANDNAME[z]+' carries a thing worth having.</span>');}
  const t=c.tr&&SLOT55.find(k=>ITEM[k].temper===c.tr&&!ownItem(k));if(t&&Math.random()<.35)give(t);}

/* ---------- v0.27 (weekly review 2, plan items 1 and 9; answers 34, 44): the people of Emberfall, on the map.
   Tap one and you walk up to them. Each uses the hero's name, asks ONE thing, and remembers what you said (S.folk[id]): it changes what
   they say afterwards, the talk of the square and the ending. They also keep the two weapons you did not start with: the first is lent
   after LENDKILLS monsters, the second after the first seal. '#' is the hero's name. No pill, no building, no resource. */
const LENDKILLS=3,SLINGSAY='Hild takes it off the nail by the door. "Aske\'s. Arrows skip off stone, #. A stone does not."';
const PEOPLE={
 bram:{name:'Old Bram',spr:'p_bram',at:[6,44],wpn:'axe',lend:'Ask for his spare axe',
  lendSay:'Old Bram takes it down off two nails. "Let the weight do it, #. You are only there to aim."',
  ask:'"One question, #, and I will not ask it twice. Twelve of them out there, and their father under the lake. Who are you doing it for?"',
  opts:[{k:'them',label:'"For Emberfall."',sub:'+12 Salvage for the village',run(){haul(0,12);return 'He nods, walks home, and starts taking down his own fence. "Then they will want the timber more than I do."';}},
   {k:'self',label:'"For me."',sub:'+25 gold',run(){S.gold+=25;return 'He laughs until he has to sit. Then he counts out the money he had put by for a headstone. "Honest. Buy something with an edge."';}}],
  after:{them:'"I have a very small garden now. You can see right into it. I do not mind."',self:'"Still doing it for yourself? Good. The ones who go for other people never come home."'},
  seal:{them:'"They ask me what you are like, #. I say you answered the question."',self:'"One of them down, and you did not even do it for us. Imagine if we were paying."'},
  fell:'"You went down. So did every tree I ever cut, #, and half of them grew back."',
  rise:'"I hear it at night now. Like a saw, a long way off, in wet wood."',late:'"I told them it would be you. I did not, but I tell them I did."',
  end:{them:'Old Bram never put his fence back up. He says he likes the company.',self:'Old Bram tells everyone you did it for yourself. He says it the way other people say a prayer.'}},
 hild:{name:'Hild',spr:'p_hild',at:[-3,43],wpn:'bow',lend:'Ask for the hunting bow',
  lendSay:'Hild has already strung it. "It pulls left, #. So did he."',
  ask:'"Aske hung a lamp on this post so he could find the door. I light it every night, for nobody. Tell me, #: should I stop?"',
  opts:[{k:'lit',label:'"Keep it lit. I need to find the door too."',sub:'The Stir falls by 4. Her lamp burns every night',run(){addStir(-4,null,'folk');return 'She does not say anything. She trims the wick, and then trims it again, and it did not need it the first time.';}},
   {k:'dark',label:'"Let it rest, Hild."',sub:'+2 potions',run(){S.potions+=2;return 'She takes the lamp down and the bag behind it: what he had packed for the trip after that one. "Somebody should use it."';}}],
  after:{lit:'"I saw you from a long way off. That is what it is for."',dark:'"I slept. I had forgotten that you can just do that."'},
  seal:{lit:'"You came back by the light, # . I watched you do it."',dark:'"I do not listen for the door any more. I still heard you."'},
  fell:'"I carried you in. You talk in your sleep, #. Nothing useful."',
  rise:'"The moths have gone quiet. I do not like a thing that eats light and is not hungry."',late:'"He would have walked with you. Slowly. He looked at everything."',
  end:{lit:'Hild still lights the lamp on the east road. People use it to find the door.',dark:'There is a bare hook on the east road where a lamp hung. Hild sleeps until noon.'}},
 pell:{name:'Pell the baker',spr:'p_pell',at:[5,42],wpn:'wand',lend:'Ask for the oven rod',
  lendSay:'Pell pulls it out of the oven by the wrong end, swears, and hands you the right one. "It lights first time, #. It lights when you do not want it to, as well."',
  ask:'"One sack of flour the moths have not been in. I can bake it for the square, or I can bake it for your road. I cannot do both, #, so do not be polite."',
  opts:[{k:'square',label:'"Bake it for the square."',sub:'+12 Provisions for the village',run(){haul(12,0);return 'It is gone in the time it takes to say so. A child you have never met gives you the crust, because somebody told her to.';}},
   {k:'road',label:'"Bake it for the road."',sub:'Full health, and +1 potion',run(){S.hp=S.maxHp;S.potions++;return 'You eat half of it standing up. There is a bottle of Wenna\'s baked into the other half. "So it does not roll," says Pell.';}}],
  after:{square:'"They have named the loaf after you. It is mostly air, but it stands up very straight."',road:'"You have got some colour in you now. Do not let anyone see the crumbs."'},
  seal:{square:'"I made the demigod out of bread, so the little ones could eat it. They started with the head."',road:'"See? Bread. They all think it is the sword arm."'},
  fell:'"Sit. Eat. You can be ashamed afterwards, #, it keeps."',
  rise:'"I have stopped making anything with a face on it. It kept turning round in the oven."',late:'"I am saving the good flour. You know what for. Do not say it out loud."',
  end:{square:'Pell bakes one loaf a year with your name on it. It is mostly air, and it stands up very straight.',road:'Pell tells people it was the bread. Nobody can prove that it was not.'}},
 /* v0.37 (answer 70, plan item 11): Master Orrin, on the map at his kiln west of the reeds. He lends nothing (Pell keeps the oven rod);
    he gives the Mage's story quest himself and talks a Mage through its steps. Everyone can walk up to him and answer his one question. */
 orrin:{name:'Master Orrin',spr:'p_orrin',at:[1,17],wpn:null,kiln:[1,16],
  ask:'"The marsh drowned my kiln, #, but I kept one coal alive, in a jar. It will fire one more load of bricks for Emberfall in the little side oven, or it will go with you. Which?"',
  opts:[{k:'kiln',label:'"Fire the bricks, Master."',sub:'+10 Salvage for the village',run(){haul(0,10);return 'He feeds it with his bare hand, which you have told him a hundred times not to do. By night there are bricks cooling in rows, and every one has his thumbprint in it.';}},
   {k:'coal',label:'"I will carry it."',sub:'+20 gold',run(){S.gold+=20;return 'He tips the coal into your palm. It does not burn you, and he nods as if that settles something. "Sell the jar. It is a good jar."';}}],
  after:{kiln:'"Bricks, #. Rows of them. Emberfall will still be standing when the rest of us are not."',coal:'"Is it still warm? Do not show me. I will want it back."'},
  seal:{kiln:'"I fired a brick with your name in it. It came out a little crooked. So did you."',coal:'"I feel it when you come home, #. Like a stove somebody left on."'},
  fell:'"You came back cold. Sit by the kiln. Nobody argues with a kiln, #."',
  rise:'"The fire leans toward the lake now. Thirty years, and it never leaned."',late:'"Nearly done. I have kept the last firing for you, #."',
  end:{kiln:'Master Orrin\'s kiln never goes out again. Every brick in the new Emberfall has his thumbprint in it.',coal:'Somewhere in your pack is a coal that never goes out. Master Orrin asks after it every winter.'}}
};
const herName=t=>t.replace(/\s?#\s?([.,:!?])/g,(S.name?' '+S.name:' friend')+'$1').replace(/#/g,S.name||'friend').replace(/^"\s/,'"');
const personAt=(L,c,r)=>L==='s'?Object.keys(PEOPLE).find(k=>PEOPLE[k].at[0]===c&&PEOPLE[k].at[1]===r)||'':'';
const stylesOwned=()=>['melee','ranged','magic'].filter(s=>S.wield&&S.wield[s]);
/* v0.36 (answer 68, plan item 9): the Ranger falls most to stone (Stone-kin, Old Cairn, the Twin), which shrugs off arrows. Hild lends a
   Ranger her late husband's fowler's sling (ranged, crush: what breaks stone) after the first kill, so it does not wait for 30 gold at the smith.
   (node sim.js 24 ranger: 3.5 falls a game, sling after 3 kills; 2.6, sling after 1 kill, and no Thornling falls.) */
const lendWpn=id=>id==='hild'&&S.cls==='ranger'?'sling':PEOPLE[id].wpn,slingLend=id=>!!lendWpn(id)&&lendWpn(id)!==PEOPLE[id].wpn; // v0.37: Orrin lends nothing (wpn null)
const canLend=id=>{const k=lendWpn(id),w=WPN[k];if(!S.wield||!w)return false;if(slingLend(id))return !S.weapons.includes(k)&&S.kills>=1;if(S.wield[w.style])return false;const n=stylesOwned().length;return n<2?S.kills>=LENDKILLS:sealsDone()>=1;};
const lenders=()=>Object.keys(PEOPLE).filter(id=>!lendWpn(id)?false:slingLend(id)?!S.weapons.includes('sling'):!S.wield[WPN[PEOPLE[id].wpn].style]);
const folkNews=id=>id==='tobit'?tobNews():!(S.folk&&S.folk[id])||canLend(id)||id==='hild'&&!!(S.flags.bounty&&S.flags.bounty.done)||!!(typeof chainLine==='function'&&chainLine(id)); // v0.28: or the next step of your class quest // the gold mark over a head: something to ask, or something to lend
function lendHint(){const all=lenders().filter(canLend);if(all.some(slingLend)&&!S.flags.lendsl){S.flags.lendsl=1;return '<span class="gold">First blood. Hild in Emberfall has a sling for you:</span> arrows skip off stone, and a stone does not. Walk up to her.';} /* v0.36 (answer 68) */const l=all.filter(id=>!slingLend(id));if(!l.length)return '';const key='lend'+stylesOwned().length;if(S.flags[key])return '';S.flags[key]=1;
  return '<span class="gold">'+(S.flags.lend2?'A seal is broken. ':'Three down, and Emberfall saw it. ')+l.map(id=>PEOPLE[id].name).join(' or ')+' will lend you a weapon:</span> walk up to them in Emberfall.';}
// v0.39 (interface): the build card's style tiles say where the next weapon comes from (who lends it, and how close you are).
function styleNote(st){const k=S.wield&&S.wield[st];
  if(!k){const id=['bram','hild','pell'].find(i=>!slingLend(i)&&WPN[lendWpn(i)]&&WPN[lendWpn(i)].style===st);if(!id)return '';const P=PEOPLE[id];
    if(canLend(id))return '<i class="bsn go">'+P.name.replace(/^Old |^Pell the baker$/,m=>m==='Old '?'':'Pell')+' has one: ask</i>';
    return '<i class="bsn">'+P.name.replace(/^Old |^Pell the baker$/,m=>m==='Old '?'':'Pell')+' lends one'+(stylesOwned().length<2?' · '+Math.min(LENDKILLS,S.kills)+'/'+LENDKILLS+' kills':' · after a seal')+'</i>';}
  return '';}
function talkTo(id){if(!PEOPLE[id])return;if(scarfTalk(id)){S.ev={key:'bramscarf'};S.screen='event';sfx('talk_'+id);return;} /* v0.69 */S.person=id;S.ptalk='';S.unpask=0;S.screen='person';sfx('talk_'+id);}
function personLine(id){const P=PEOPLE[id],m=(S.folk||{})[id],d=S.flags.deed;
  {const cl=chainLine(id);if(cl)return cl;} // v0.28: your class quest comes first
  if(d&&d.k==='fell'&&dayNum()-d.day<=1)return P.fell;
  if(stepOf()>=3)return P.rise;
  if(sealsDone()>=8)return P.late;
  return (sealsDone()>=1&&dayNum()%2?P.seal:P.after)[m];}
function personAct(a,v){const id=S.person,P=PEOPLE[id];if(S.screen!=='person'||!P)return false;if(id==='tobit')return tobAct(a,v);
  if(a==='pchoose'){const o=P.opts[+v];if(!o||(S.folk||{})[id])return false;(S.folk=S.folk||{})[id]=o.k;S.ptalk='<p>'+herName(o.run())+'</p><p class="gold">'+o.sub+'.</p>';sfx('goal');return true;}
  if(a==='pbounty'&&id==='hild'){const t=payBounty();if(!t)return false;S.ptalk=t;return true;} // v0.30
  if(a==='plend'){if(!canLend(id))return false;const sl=slingLend(id);S.ptalk=gainWeapon(lendWpn(id),herName(sl?SLINGSAY:P.lendSay));if(sl)S.wield.ranged='sling';sfx('chest');return true;}
  return false;}
V.person=()=>{if(S.person==='tobit')return tobitView();const id=S.person,P=PEOPLE[id],m=(S.folk||{})[id],lend=canLend(id),own=!S.ptalk&&m?personLine(id):'',qk={bram:'bram',hild:'hild',orrin:'orrin'}[id],Q=QUESTS[qk],q=Q&&Q.cls===S.cls&&S.quests[qk];
  const body=S.ptalk?S.ptalk+(m?'':'<p class="pline" style="clear:both">'+herName(P.ask)+'</p>'):'<p class="pline">'+herName(m?own:P.ask)+'</p>';
  const w=WPN[lendWpn(id)],later=w&&!slingLend(id)&&!S.wield[w.style]&&!lend?`<p class="dim sm"><img class="ic" alt="" style="width:24px;height:24px;vertical-align:middle" src="${url(w.icon)}"> ${w.name}: ${stylesOwned().length<2?'lent once you have beaten '+LENDKILLS+' monsters ('+Math.min(LENDKILLS,S.kills)+' of '+LENDKILLS+')':'lent once you have broken a seal'}.</p>`:'';
  return `<div class="person"><img class="pface" alt="" src="${portrait(P.spr)}"><h2>${P.name}</h2></div><div class="panel psay">${body}${q&&q.st===1?`<p class="calm sm">${Q.name}: ${q.n} of ${Q.need}.</p>`:q&&(q.st===2||q.st===3)?`<p class="calm sm">${Q.name}, step ${q.st} of 3: ${CHAIN[qk].steps[q.st-1]}${q.st===2?' ('+CHAIN[qk].find.where+')':''}.</p>`:''}${later}</div>
  ${id==='hild'?bountyPanel():''}
  <div class="stack">${id==='hild'&&S.flags.bounty&&S.flags.bounty.done?btn('pbounty','','Collect the bounty','She counts it out of the chimney tin','go',false,'i_coin'):''}${lend?btn('plend','',slingLend(id)?"Ask for the fowler's sling":P.lend,w.name+': '+STYLE[w.style].name.toLowerCase()+', reach '+RANGE[w.style][1]+'. Yours to keep.','go',false,w.icon):''}
  ${!m?P.opts.map((o,i)=>btn('pchoose',i,o.label,o.sub,i?'k':'w')).join(''):''}${btn('map','',m||lend?'Walk on':'Not now','',m&&!lend?'go':'')}</div>`;};

/* ---------- v0.28 (weekly review 2, plan items 2 and 11; answer 16): each class quest grows to three steps, ending in a small boss.
   Step 1 is the old "kill three" (it still pays the class weapon). Step 2: walk to a place and find out something about who you were before
   the dream came (the hero's story: why you, why now). Step 3: a small boss waits nearby, one the class's own weapon answers.
   The villager who gave it (Bram, Hild, or, since v0.37, Master Orrin at his kiln) talks you through it. q.st: 1 kill, 2 find, 3 boss, 9 done. '#' = the hero's name. */
Object.assign(EN,{
 stumpfather:{name:'The Stump-father',kind:'What grew out of the tree Bram spared',spr:(typeof window!=='undefined'&&window.ART&&ART.img['stump-father'])?'art_stump':'thornling',style:'ranged',body:'plant',hp:46,atk:6,def:1,pat:['hit','heavy','hit','heavy'],xp:20,gold:20,mob:true,qb:'bram',spd:2,sense:3,leash:1,
  tell:'A walking stump as tall as a door, rooted where it stands. It flings thorns from a distance and hates anything that comes close.'},
 lampeater:{name:'The Lamp-eater',kind:'The moth that ate Aske\'s lamp',spr:(typeof window!=='undefined'&&window.ART&&ART.img['lamp-eater'])?'art_lamp':'mothling',style:'magic',body:'wing',hp:42,atk:6,def:0,pat:['hit','veil','heavy','hit'],xp:20,gold:20,mob:true,qb:'hild',spd:3,sense:3,leash:1,
  tell:'A moth as wide as a cart, still glowing with somebody else\'s lamplight. It hides in its own dust, then comes in with its light.'},
 drainmouth:{name:'The Drain-mouth',kind:'What pushes the marsh up the kiln drain',spr:(typeof window!=='undefined'&&window.ART&&ART.img['drain-mouth'])?'art_drain':'bogspawn',style:'melee',body:'fluid',hp:50,atk:6,def:1,pat:['hit','undertow','heavy','hit'],xp:20,gold:20,mob:true,qb:'orrin',spd:2,sense:3,leash:1,
  tell:'A mouth in the reeds the size of a well, with an arm of black water. It grabs what stands beside it and pulls.'}
});
const CHAIN={
 bram:{giver:'bram',steps:['Kill three Thornlings','Find Bram\'s old hut in the Thornwood','Put down the Stump-father'],
  next:'Old Bram, when you bring the axe home: "There is a hut in the Thornwood that was mine. I left something there for you, #, the winter you were born. Go and get it before the hedge does."',
  find:{at:[25,18],name:'Bram\'s old hut',where:'in the Thornwood',title:'Bram\'s old hut',
   text:'Four walls and no roof. On the lintel, thirty notches, and under the last one a name: #. Inside, wrapped in oilcloth, a child\'s axe with a red rag on the haft.<br><br>A note, in Bram\'s square hand: <i>"The night you were born the lake breathed out, and every dog in Emberfall lay down at once. Your mother said you did not cry. You listened. I cut no tree that winter. I kept one for you to grow into."</i><br><br>Behind the hut, the tree he kept has gone wrong. It is walking.'},
  boss:{k:'stumpfather',at:[29,15]},
  say2:'"The hut, #. North-east, past the hedge-things. It will be smaller than you remember. You were smaller."',
  say3:'"That tree. I should have cut it. Go on, #. It always liked you better too."',
  done:'The stump comes down the way a good tree should, all at once. Old Bram walks out to see it on his own two feet, which he has not done in a year. "There," he says. "Now you know why it is you, #. You were listening before you could talk."'},
 hild:{giver:'hild',steps:['Kill three Mothlings','Find Aske\'s last camp, south of the mill','Put down the Lamp-eater'],
  next:'Hild, when you string the bow: "He never came home, #, but his camp is still out there, south of the mill. He wrote everything down. Read what he wrote."',
  find:{at:[8,28],name:'Aske\'s last camp',where:'south of the mill',title:'Aske\'s last camp',
   text:'A cold fire ring, a bedroll the moths have been at, and a book in a tin. Most of it is tracks and weather. The last page is in a hurry:<br><br><i>"They are not eating the lamps. They are carrying the light down to HIM, under the lake, to keep him warm while he sleeps. Only one person in Emberfall hears them when they go: the quiet one, #. Somebody must tell Hild to—"</i><br><br>Something huge and bright is coming over the barley toward the camp.'},
  boss:{k:'lampeater',at:[17,29]},
  say2:'"His camp, #. South of the mill, where the barley stops. Bring me the book if it is there."',
  say3:'"That is his light in it. I would know it anywhere. Put it out, #. Gently, if you can."',
  done:'The Lamp-eater folds up like a lantern somebody has blown out, and a small, ordinary light goes up out of it and away. Hild reads the book on her doorstep all night. In the morning she says: "He said you would hear them. That is why you, #. Nobody else was listening."'},
 orrin:{giver:'orrin',steps:['Kill three Bog-spawn','Find the flooded drain behind the reeds','Put down the Drain-mouth'],
  next:'Master Orrin, at the kiln door, not looking at you: "The rod is yours. It always was. Now: the water came up the old drain east of here, in the reeds, #. Go and read what is written on the stones. Then come back and tell me I was wrong."',
  find:{at:[6,15],name:'The flooded drain',where:'in the reeds east of Orrin\'s kiln',title:'Written on the drain',
   text:'Under the water, the drain stones are cut with kiln-marks, one for every firing for a hundred years. The newest ones are Orrin\'s. The very last is not a kiln-mark at all. It is your name, cut the day you came to him, and under it: <i>"Hears the dream. Keep near the fire."</i><br><br>He knew. He has always known what you are. The water bulges, and opens a mouth.'},
  boss:{k:'drainmouth',at:[9,12]},
  say2:'"The drain, #. East of the kiln, in the reeds, where the water bubbles. Read the stones. I cut the last one myself."',
  say3:'"You read them. Good. Something in that drain keeps pushing the marsh up my kiln, #. Shut it, and the fire will draw again."',
  done:'The Drain-mouth goes down the drain it came up, all at once, with a sound like a bath. That night the kiln draws properly for the first time since the dream began. Orrin says it to the fire, not to you: <i>"Yes, I knew. You hear him because the fire never let you sleep through it. That is why it is you, #. Keep near the fire."</i>'}
};
const chainQ=()=>{const k=myQuest();return k&&CHAIN[k]?k:'';};
const chainAt=(L,c,r)=>{const k=chainQ();if(!k||L!=='s'||S.quests[k].st!==2)return '';const [x,z]=CHAIN[k].find.at;return x===c&&z===r?k:'';};
function chainFind(k){const C=CHAIN[k],q=S.quests[k];if(q.st!==2)return;q.st=3;
  const [c,r]=C.boss.at;if(!S.mobs.some(m=>m.k===C.boss.k)){S.mobs.push({k:C.boss.k,L:'s',c,r,hc:c,hr:r,alive:true,dead:0,once:true,tr:'',qb:true});}
  sfx('chest');setTimeout(()=>sfx('tell'),700);gainXp(6);
  notice(C.find.title,herName(C.find.text)+'<br><br><span class="gold">'+QUESTS[k].name+', step 3 of 3:</span> '+C.steps[2]+'.','map');}
function chainWin(kind,lines){const k=chainQ();if(!k)return;const C=CHAIN[k],q=S.quests[k];if(q.st!==3||C.boss.k!==kind)return;q.st=9;
  S.gold+=30;S.potions++;deed('story',EN[kind].name);
  lines.push('<span class="gold">Quest done: '+QUESTS[k].name+'.</span> '+herName(C.done)+'<br><span class="calm">+30 gold, +1 potion.</span>');}
// the villager who gave your class quest walks you through steps 2 and 3
const chainLine=id=>{const k=chainQ();if(!k||CHAIN[k].giver!==id)return '';const st=S.quests[k].st;return st===1&&id==='orrin'?QUESTS[k].text:st===2?CHAIN[k].say2:st===3?CHAIN[k].say3:'';}; // v0.37 (answer 70): Orrin gives the Mage's quest himself

/* ---------- v0.29 (weekly review 2, plan item 3): a quest that is not "kill three". The woodcutter's boy, Tam, is hiding in the Thornwood.
   Take the job at the board; a gold light marks where he is. Walk up to him and he follows you; walk him back to Emberfall (2 tiles from the
   square) and the woodcutter offers a choice (EVENTS.tam: his old boots, the kindling, or his purse; review cleanup 6). Fall on the way and Tam
   runs back to his hiding place. q.st: 1 find him, 2 walking him home, 9 done. */
const homeQ=()=>{const Q=QUESTS.thorn,q=S.quests&&S.quests.thorn;return Q&&Q.home&&q?q:null;};
const tamAt=(L,c,r)=>{const q=homeQ();if(!q||q.st!==1||L!=='s')return false;const [x,z]=QUESTS.thorn.home.at;return Math.max(Math.abs(x-c),Math.abs(z-r))<=1;};
const tamHome=(L,c,r)=>{const q=homeQ();return !!q&&q.st===2&&L==='s'&&mdist(c,r,NODES[0].c,NODES[0].r)<=2;};
function tamFound(){const q=homeQ();if(!q||q.st!==1)return;q.st=2;sfx('talk_pell');setTimeout(()=>sfx('goal'),500);gainXp(6);
  notice('Tam',herName('A boy with a hatchet and a handcart full of kindling, behind a wall of his own sticks. He has been shouting at the hedge-things for three days, and they have been shouting back. "Are you #? Dad said you would come. Dad says a lot of things."<br><br>He gets behind you and stays there.')+'<br><br><span class="gold">'+QUESTS.thorn.name+':</span> walk him home to Emberfall. <span class="dim">If you fall, he runs back.</span>','map');}
EVENTS.tam={title:'Tam is home',text:'The woodcutter does not say anything for a long time. Then he cuffs Tam round the ear and holds on to him with the other arm. "Take what you want, #. The boots were always going to be yours. But take what you want."',
  opts:[
   {label:'His old boots',sub:'You walk 1 tile further every turn',cls:'w',run(){S.move++;return 'Oiled and soft, and a size too big. They stop being too big after the first mile.';}},
   {label:'The kindling, for Emberfall',sub:'+15 Salvage for the village',cls:'w',run(){haul(0,15);return 'Tam pulls the handcart round to the Hearth himself. He has decided he likes walking out of the wood with people watching.';}},
   {label:'His purse',sub:'+30 gold, and a potion',cls:'k',run(){S.gold+=30;S.potions++;return '"Thirty and a bottle. Do not tell his mother about the bottle."';}}]}; // v0.29: Tam is home. The woodcutter's reward is a choice (review cleanup 6: the boots are no longer a plain upgrade) (moved here from logic.js in v0.75)
function tamArrive(){const q=homeQ();if(!q||q.st!==2)return;q.st=9;deed('tam','Tam');sfx('chest');S.ev={key:'tam'};S.screen='event';}

/* ---------- v0.30 (weekly review 2, plan item 5; answer 17): bounties, second pass. Hild keeps Aske's old bounty book. She names a grown monster
   (postBounty, a temper or a grizzled one), and when it is down you walk up to her in Emberfall to be paid: gold, Salvage for the village,
   two pieces of what it was made of, and every second bounty something from Aske's chest (a ring for the way you fight, else a potion). */
const BOUNTYRING={melee:'r_flint',ranged:'r_feather',magic:'r_coal'};
const HILDPAY=['"Aske wrote every one of them down. I am crossing this one out myself, #."','"That one took two of Teodor\'s traps and a dog. Here. Count it if you like, #. I did."','"He kept the money in the chimney. It still smells of smoke. So do you, #."'];
function bountyPanel(){const b=S.flags.bounty;if(!b)return '';const m=bountyMob(),e=EN[b.k];if(!b.done&&!m)return '';
  const extra=(S.flags.bpaid||0)%2===1;
  return `<button class="bounty" data-a="${b.done?'pbounty':'bounty'}" data-v=""><img alt="" src="${portrait(e.spr)}"><div><small>${b.done?'Bounty done':'Aske\'s bounty book'}</small><b>${b.done?(b.name||e.name)+' is down':mobName(m)}</b><span>${b.done?'':`${m.tr==='grizzled'?'Grown old and grizzled':TEMPER[m.tr].name} out by ${regionName('s',m.c,m.r)}, ${mdist(m.c,m.r,NODES[0].c,NODES[0].r)} tiles ${dirFrom(m.c,m.r)||'away'}. `}<span class="gold">+${b.gold} gold</span>, <span class="good">+${bountySalv()} Salvage</span>, 2 ${(MAT[MATOF(b.k)]||{name:'pieces'}).name.toLowerCase()}${extra?', <span class="gold">and something from Aske\'s chest</span>':''}. ${b.done?'':'<u>Tap to head out.</u>'}</span></div></button>`;}
const bountySalv=()=>6+2*sealsDone();
function payBounty(){const b=S.flags.bounty;if(!b||!b.done)return '';const n=S.flags.bpaid=(S.flags.bpaid||0)+1,out=[];
  S.gold+=b.gold;const sv=bountySalv();haul(0,sv);const mk=MATOF(b.k);if(mk)S.mats[mk]=(S.mats[mk]||0)+2;
  out.push('<p>'+herName(HILDPAY[n%HILDPAY.length])+'</p><p class="gold">+'+b.gold+' gold. +'+sv+' Salvage for Emberfall'+(mk?'. +2 '+MAT[mk].name.toLowerCase():'')+'.</p>');
  if(n%2===0){const r=BOUNTYRING[S.style]||'r_flint',k=[r,...Object.values(BOUNTYRING)].find(k=>!ownItem(k));
    if(k)out.push('<p>She lifts a ring out of the chimney tin. "His. He would want it used."</p>'+gainItem(k));else{S.potions++;out.push('<p>"The rings are all yours now. Have one of Wenna\'s instead." <span class="gold">+1 potion.</span></p>');}}
  S.flags.bounty=null;deed('bounty',b.name||EN[b.k].name);sfx('chest');setTimeout(()=>sfx('goal'),500);return out.join('');}

/* ---------- v0.30 (weekly review 2, plan item 3): a quest that is not "kill three". Find: Greta's sheets blew into the reeds by the marsh road with her
   mother's ring pinned in one. Three glints mark where they could be; walk onto one to search it. The first holds only what is left of a sheet;
   the ring is always in the second you search, so nobody walks to all three for nothing. q.s: the spots searched. q.st: 1 searching, 9 done. */
const FINDTXT=['Her sheet, or what is left of it, trodden into the mud in a shape like something curled up asleep. No ring in the corner. Further in, the reeds are moving, and there is no wind.',
 'A knot of reeds, and caught in it the corner of a sheet with a pin through it, and on the pin a thin brass ring worn smooth on one side. Something has licked it clean.<br><br>Greta is waiting on the marsh road when you come out, as if she had never left it. She puts the ring on before she says anything. "My mother wore it to wash in. Now I will." She gives you two of Wenna\'s bottles and what was in her apron.'];
const findQ=()=>{const Q=QUESTS.bog,q=S.quests&&S.quests.bog;return Q&&Q.find&&q?q:null;};
const findAt=(L,c,r)=>{const q=findQ();if(!q||q.st!==1||L!=='s')return -1;return QUESTS.bog.find.spots.findIndex(([x,z],i)=>x===c&&z===r&&!(q.s||[]).includes(i));};
function searchSpot(i){const q=findQ();if(!q||q.st!==1)return;(q.s=q.s||[]).push(i);q.n=q.s.length;sfx('st_marsh');
  if(q.s.length<2){sfx('tell');notice('In the reeds',herName(FINDTXT[0])+'<br><br><span class="gold">'+QUESTS.bog.name+':</span> '+(QUESTS.bog.find.spots.length-q.s.length)+' more places glint in the reeds.','map');return;}
  q.st=9;const Q=QUESTS.bog;Q.reward();gainXp(8);deed('ring','Greta');sfx('chest');setTimeout(()=>sfx('goal'),500);
  notice('Greta\'s ring',herName(FINDTXT[1])+'<br><br><span class="gold">Quest done: '+Q.name+'.</span> <span class="calm">+2 potions, +15 gold.</span>','map');}

/* v0.32 (living world): Emberfall talks as you pass. A villager walking the square says one short line over their head when you come
   within 3 tiles, at most one every few turns. What they say follows the valley: what you last did, the Stir's step, the hour, your class,
   what the village has built. '#' is the hero's name, n the name of what you last did. Shown by world.js (sayBark) with a soft sound. */
const BARK={
 deed:{seal:['We saw the cart come in. #, you did that.','They say {n} went quiet. Thank you, #.','Pell made a {n} out of bread. It is not a good likeness.'],
  champ:['Teodor says {n} is done. Is it, #?','Bring the smith a piece of {n}. He keeps asking.'],light:['You can see {n} from here tonight, #.','The light at {n}! My gran cried.'],
  build:['The new {n} looks like it means it.','We all helped. Well. Some of us watched.'],home:['{n} are home. Their goat is not welcome.','More smoke from the chimneys, #. Good smoke.'],
  guardfell:['We lit a lamp for {n}.','Nobody walks {n}\'s stretch yet.'],fell:['You look terrible, #. Eat something.','Wenna says you\'ll mend. Wenna is always right.']},
 step:[['Morning, #.','Mind the geese, #.','Bread\'s late. Pell overslept again.','Hild says you walk like a hunter. She meant it kindly.'],
  ['Did you sleep, #? Nobody slept.','The well tastes of rain today.','My dog won\'t go past the lake road.'],
  ['Did you dream it too, #?','Lock your door tonight. Or don\'t. I don\'t know any more.','The moths are thick tonight, #.'],
  ['Is it nearly done, #?','We sleep in turns now.','Don\'t look at the lake, #. It looks back.'],
  ['#. Please hurry.','I can hear him breathing, #.']],
 cls:{warrior:['Bram says you swing like his brother did.','Mind that axe in the square, #.'],ranger:['Bring us a hare sometime, #.','You walk so quiet, #. Make some noise.'],
  mage:['Don\'t stare at the lamps like that, #. It worries people.','Master Orrin asked after you. Twice.']},
 eve:['Get home before dark, #.','Lamps on soon.'],
 bld:{wall:['The wall\'s good. Benna says it\'ll hold.'],tower:['The watch saw nothing last night. Nothing is good.'],granary:['Full granary, quiet village.'],hall:['Ysolde\'s lamplighters are out already.']}
};
function barkLine(last){
  const d=S.flags&&S.flags.deed,o=[];
  if(d&&d.day===dayNum()&&BARK.deed[d.k])BARK.deed[d.k].forEach(t=>o.push(t.replace('{n}',d.name||'it'),t.replace('{n}',d.name||'it')));
  (BARK.step[Math.min(4,stepOf())]||[]).forEach(t=>o.push(t));
  (BARK.cls[S.cls]||[]).forEach(t=>o.push(t));
  {const h=hour();if(h>=17&&h<21)BARK.eve.forEach(t=>o.push(t));}
  for(const k in BARK.bld)if(S.bld&&bld(k))BARK.bld[k].forEach(t=>o.push(t));
  for(const k in (BARK.finds||{}))if(S.flags&&S.flags.finds&&S.flags.finds[k])BARK.finds[k].forEach(t=>o.push(t)); // v0.35: the square talks about what you found
  const f=o.filter(t=>t!==last),pick=f.length?f[Math.floor(Math.random()*f.length)]:o[0];
  return pick?herName(pick):'';
}

/* ---------- v0.75 (weekly review 4, plan item 6): two "kill three" quests become a PROTECT and a CHOICE. No new quest.
   PROTECT, the miller's moths: once you take the job, at dusk (18:00) a flight of moths lifts out of the fields 9 to 12 tiles from Emberfall
   and flies for the mill (m.raid). A dashed line on the map runs from each to the village. Meet them (they turn on you once you are within
   their sight) and every one you put down counts. One that reaches the village edge gets into the flour: a sack is gone. Stop three and the
   miller pays 10 gold + 5 a sack and 4 Provisions a sack for Emberfall; lose all three sacks and he pays 10 gold for the trying. A flight
   only lifts while you are on the surface (in the deep you never see dusk); otherwise it comes the next dusk. q.n stopped, q.lost sacks lost. */
const MILL={at:18,near:[9,12],sp:2,sacks:3};
const millQ=()=>{const q=S.quests&&S.quests.moths;return q&&QUESTS.moths.protect&&q.st===1?q:null;};
const raiders=()=>S.mobs.filter(m=>m.alive&&m.raid);
function raidSpot(){ // a field tile 9 to 12 steps from the village by land, not near you
  const [vc,vr]=VILLAGE,d={},q=[[vc,vr]],ok=[];d[kAt(vc,vr)]=0;
  while(q.length){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>=MILL.near[1])continue;
    for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!inMap(cc,rr)||!passable('s',cc,rr)||'v^uWFRG'.includes(tileAt('s',cc,rr)))continue;d[n]=d[k]+1;q.push([cc,rr]);
      if(d[n]>=MILL.near[0]&&siteAt('s',cc,rr)===undefined&&mobAt('s',cc,rr)<0&&!personAt('s',cc,rr)&&mdist(cc,rr,S.px,S.pz)>=6)ok.push([cc,rr]);}}
  return ok.length?ok[Math.floor(Math.random()*ok.length)]:null;}
function raidPath(m,free){const [vc,vr]=VILLAGE,there=(c,r)=>mdist(c,r,vc,vr)<=3;if(there(m.c,m.r))return [];
  const d={},prev={},q=[[m.c,m.r]];d[kAt(m.c,m.r)]=0;let goal=null;
  while(q.length&&goal===null){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>30)break;
    for(const [a,b] of DIRS4){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!free(cc,rr))continue;d[n]=d[k]+1;prev[n]=k;if(there(cc,rr)){goal=n;break;}q.push([cc,rr]);}}
  const path=[];if(goal!==null){let k=goal;while(k in prev){path.unshift([kC(k),kR(k)]);k=prev[k];}}return path.slice(0,MILL.sp);}
function millDone(out){const q=S.quests.moths,left=MILL.sacks-(q.lost||0);q.st=9;raiders().forEach(m=>{m.alive=false;m.dead=S.turn;});
  if(left<=0){S.gold+=10;q.paid='The flour is gone. He paid 10 gold for the trying';out.push('<span class="stir">The last sack of flour is gone.</span> The miller pays you 10 gold anyway. "For the trying."');sfx('spoil');return;}
  const g=10+5*left,p=4*left;S.gold+=g;haul(p,0);gainXp(6);deed('mill','the miller');q.paid=left+' of 3 sacks saved: '+g+' gold and '+p+' Provisions';
  out.push('<span class="gold">Quest done: '+QUESTS.moths.name+'.</span> '+['','One sack saved.','Two sacks saved.','Every sack saved.'][left]+' The miller sends <span class="gold">'+g+' gold</span>, and <span class="good">'+p+' Provisions</span> go to Emberfall\'s stores.');sfx('chest');setTimeout(()=>sfx('goal'),500);}
function millTurn(out){const q=millQ();if(!q)return;
  for(const m of raiders())if(m.L==='s'&&mdist(m.c,m.r,VILLAGE[0],VILLAGE[1])<=3){m.alive=false;m.dead=S.turn;q.lost=(q.lost||0)+1;sfx('spoil');
    if(q.lost>=MILL.sacks){millDone(out);return;}out.push('<span class="stir">A moth gets into the mill: a sack of flour is gone</span> ('+(MILL.sacks-q.lost)+' of 3 left).');}
  if(hour()!==MILL.at||raiders().length||S.L!=='s')return;
  const n=Math.min(3,QUESTS.moths.need-(q.n||0)),fl=[];
  for(let i=0;i<n;i++){const p=raidSpot();if(!p)break;const m={k:'mothling',L:'s',c:p[0],r:p[1],hc:p[0],hr:p[1],alive:true,dead:0,once:true,born:S.turn,tr:'',raid:1};S.mobs.push(m);fl.push(p);}
  if(!fl.length)return;S.flags.raids=(S.flags.raids||0)+1;sfx('raid');
  const dirs=[...new Set(fl.map(([c,r])=>dirFrom(c,r)).filter(Boolean))];
  out.push('<span class="stir">Dusk: '+['','a moth lifts','two moths lift','three moths lift'][fl.length]+' out of the '+(dirs.length?dirs.join(' and ')+' ':'')+'fields and fl'+(fl.length>1?'y':'ies')+' for the mill.</span> Stop '+(fl.length>1?'them':'it')+' before '+(fl.length>1?'they reach':'it reaches')+' Emberfall.');}
function raidWin(m,lines){const q=millQ();if(!q)return;q.n=(q.n||0)+1;S.flags.raidKills=(S.flags.raidKills||0)+1;
  if(q.n<QUESTS.moths.need){lines.push('<span class="calm">'+QUESTS.moths.name+': '+q.n+' of '+QUESTS.moths.need+' stopped.</span>');return;}
  millDone(lines);}
/* CHOICE, the sexton's widow: the third crypt ghoul you put down is her husband. Your answer decides what you get: his ring (mend 5 after every
   fight), or you bring her down to sit with him (the Stir falls by 8, a potion, no ring). The choice waits on the map after the fight (questEv). */
EVENTS.widow={title:'The third one',face:'ghoul',hint:'the third one stops fighting and sits down against the wall. It says a name. Hers.',
 text:'This one does not knock. It sits against the crypt wall, turning a ring round and round on a finger that is mostly bone. When you stand over it, it says a name. Hers.<br><br>The sexton\'s widow is waiting at the chapel door, #. She heard it too.',
 opts:[
  {label:'Put him down, and take her the ring',sub:'Her husband\'s ring is yours: after every fight you win, mend 5',cls:'w',run(){const q=S.quests.ghoul;q.st=9;q.paid='You put him down. She gave you his ring';deed('widow','the sexton\'s widow');const x=gainItem('r_bone');sfx('chest');
   return 'He goes down quietly, like a tired man sitting on a low step. She takes the ring, looks at it for a long time, and puts it back in your hand. "He would rather it walked about than lay in a drawer."'+(x?'<br><br>'+x:'');}},
  {label:'Bring her down to sit with him',sub:'The Stir falls by 8. +1 potion. No ring',cls:'k',run(){const q=S.quests.ghoul;q.st=9;q.paid='She sat with him until he lay down himself. No ring; the dream went quiet';deed('widow','the sexton\'s widow');addStir(-8,null,'folk');S.potions++;gainXp(6);audio.hush(1.6);
   return 'She sits on the bottom step and tells him the price of candles and who has married whom, until the lamp burns low. Before dawn he lies down by himself and stays down, with the ring on.<br><br>On the way up she presses one of Wenna\'s bottles into your hand. "For the walk." The crypt is quiet. So, for a while, is the dream.';}}]};
function questEv(){for(const id in QUESTS){const Q=QUESTS[id],q=S.quests&&S.quests[id];if(Q.choice&&q&&q.st===2&&questOn(id)){S.ev={key:Q.choice};S.screen='event';sfx('tell');return true;}}return false;}
DEEDTXT.mill=[n=>`There is new bread in the square. Pell says it tastes of moth-dust. Pell says that about everything.`,n=>`The miller has chalked a moth on his door and crossed it out. "So they know," he says.`];
DEEDTXT.widow=[n=>`The sexton's widow has stopped listening at the chapel floor. She sweeps the steps now instead.`,n=>`Somebody has put fresh candles in the crypt. Nobody will say who.`];

/* ---------- v0.34 (weekly review 3, plan items 1, 3 and 10): smarter monsters, one behaviour at a time, and Aldous's falling bell ----------
   Loaded after people.js. logic.js calls these from foeMove, enemyAct and combat(); they live here so logic.js does not grow (review 3 Fix).

   1. Runs for its brood: a brood monster (not a champion, a story boss or a Nightmare) that drops to 30% health turns and runs for home,
      once a fight, instead of striking, two tiles at most. Never your very first monster (S.kills 0): the first fight teaches the basics. If you have not caught it by its next turn (beside it, or a net or snare on it), it gets away:
      the fight ends with nothing won and it is back with its brood, whole. A Frenzied one never runs; it turns savage instead.
   2. Aldous's falling bell (answer 79, picked by the director): in his belfry, after a plain blow, he hacks at the bell rope nearest you (within 2).
      The tiles round that rope glow red and the rope shudders; on his next turn its bell comes down there, so move out. It takes that rope
      away for good. This is on top of what he did already (once rung, he holds the rope beside you). */
const FLEE=.3;
const canFlee=()=>{const c=S.c,e=c&&EN[c.key];return !!e&&c.mob>=0&&!!e.mob&&!e.champ&&!e.qb&&c.key!=='nightmare'&&c.tr!=='frenzied'&&!nestOf()&&S.kills>0&&!c.fled&&c.hp>0&&c.hp<=c.maxHp*FLEE&&!(c.rooted>0)&&!(c.snared>0);};
const caught=()=>{const c=S.c;return dist()<=1||c.rooted>0||c.snared>0;}; // what keeps a running monster from getting away
function fleeHome(){ // it turns and runs for home, two tiles at most: a hero who steps in can still catch it
  const c=S.c,m=S.mobs[c.mob],home=m?[m.hc,m.hr]:[c.fx,c.fz],sp=Math.min(2,foeSpd()),d={},q=[[c.fx,c.fz]];d[kAt(c.fx,c.fz)]=0;
  while(q.length){const [x,z]=q.shift(),k=kAt(x,z);if(d[k]>=sp)continue;for(const [a,b] of DIRS4){const cc=x+a,rr=z+b,n=kAt(cc,rr);if(n in d||(cc===c.hx&&rr===c.hz)||!inArena(cc,rr))continue;d[n]=d[k]+1;q.push([cc,rr]);}}
  let best=null,bs=-1e9;for(const k in d){const x=kC(k),z=kR(k),v=mdist(x,z,c.hx,c.hz)*2-mdist(x,z,home[0],home[1])*.5-(featAt(x,z)==='coals'?6:0);if(v>bs){bs=v;best=+k;}}
  c.fled=1;S.flags.flee=(S.flags.flee||0)+1;
  fx('mark','foe','flees');fxT+=240;
  if(best!==null&&best!==kAt(c.fx,c.fz)){c.fx=kC(best);c.fz=kR(best);fx('fmove','foe',[c.fx,c.fz]);fxT+=340;}
  c.log.push('<span class="bad">Hurt, it breaks and runs for its brood.</span> Catch it now, or it gets away.');
}
function escapeHome(){ // its next turn, and you have not caught it: it is gone, back to its brood, and you win nothing
  const c=S.c,m=S.mobs[c.mob];S.c=null;S.px=c.hx;S.pz=c.hz;S.flags.fled=(S.flags.fled||0)+1;
  if(m){const home=!(m.hc===S.px&&m.hr===S.pz);m.c=home?m.hc:c.fx;m.r=home?m.hr:c.fz;}
  sfx('flees');
  notice('It gets away','<span class="bad">The '+c.name+' slips away</span> to its brood. By the time you find it again it will be whole.<br><span class="calm">A net or a snare holds a runner. So does standing beside it.</span>','map');
}
function fleeTurn(){ // called by enemyAct before the monster acts; true if its turn is over (it ran, or it got away)
  const c=S.c;
  if(c.fled===1){if(!caught()){escapeHome();return true;}c.fled=2;c.log.push('<span class="gold">Cornered.</span> It turns on you with nowhere left to run.');fx('mark','foe','cornered');fxT+=240;return false;}
  if(canFlee()){fleeHome();endTurn();return true;}
  nestStand(); // v0.38: the one on a nest stands over its eggs instead
  return false;
}
// the path a foe would walk to reach you, round walls (answer 69: a slow monster never walked round a wall, it stood still)
function pathFrom(){const c=S.c,d={},q=[[c.hx,c.hz]];d[kAt(c.hx,c.hz)]=0;
  while(q.length){const [x,z]=q.shift(),k=kAt(x,z);if(d[k]>40)continue;for(const [a,b] of DIRS4){const cc=x+a,rr=z+b,n=kAt(cc,rr);if(n in d||!(inArena(cc,rr)||(cc===c.fx&&rr===c.fz)))continue;d[n]=d[k]+1;q.push([cc,rr]);}}
  return d;}

// Aldous's falling bell
const bellZone=(x,z)=>{const c=S.c;return !!(c&&c.bellAt)&&Math.max(Math.abs(x-c.bellAt[0]),Math.abs(z-c.bellAt[1]))<=1;};
function bellCut(){
  const c=S.c;if(!c||c.key!=='aldous'||!c.arena||c.bellAt||c.hp<=0||S.hp<=0||!c.feat)return;
  const near=c.feat.filter(f=>f.k==='rope'&&Math.max(Math.abs(f.c-c.hx),Math.abs(f.r-c.hz))<=2).sort((a,b)=>mdist(a.c,a.r,c.hx,c.hz)-mdist(b.c,b.r,c.hx,c.hz))[0];if(!near)return;
  c.bellAt=[near.c,near.r];S.flags.bells=(S.flags.bells||0)+1;fxT+=240;fx('ropecut','foe',[near.c,near.r]);fxT+=380;
  c.log.push('<span class="bad">He hacks at a bell rope'+(bellZone(c.hx,c.hz)?' beside you':'')+'.</span> Its bell comes down there next turn: get clear of the red.');
}
function bellFall(){ // the start of his next turn
  const c=S.c,[x,z]=c.bellAt,f=c.feat.find(f=>f.c===x&&f.r===z);c.bellAt=null;if(f)f.k='rope0';
  fx('bellfall','hero',[x,z]);fxT+=520;
  if(Math.max(Math.abs(c.hx-x),Math.abs(c.hz-z))<=1){const d=Math.max(4,Math.round((c.atk+8)*(c.guard?.6:1))-S.def);S.hp-=d;S.flags.bellhit=(S.flags.bellhit||0)+1;fx('hit','hero',d);fxT+=200;
    c.log.push('<span class="bad">The bell comes down on you</span> for '+d+(c.guard?' through your guard.':'.')+' The rope goes with it.');}
  else{fx('mark','hero','clear');fxT+=200;c.log.push('<span class="gold">The bell comes down where you stood</span> and splits the floor. That rope is gone.');}
  if(Math.max(Math.abs(c.fx-x),Math.abs(c.fz-z))<=1&&c.hp>0){const d=Math.max(1,Math.round(c.maxHp*.08));c.hp=Math.max(0,c.hp-d);fx('hit','foe',d);c.log.push('It catches him too: '+d+'.');}
}
const bellChip=()=>{const c=S.c;return c&&c.bellAt?[bellZone(c.hx,c.hz)?'Bell falls on you next turn: move':'Bell falls by the cut rope','b']:null;};

/* ---------- v0.60 (answers 85 to 89): the arenas turn on you. Each is warned the turn before by a chip, a look, a sound and red tiles.
   c.omen={k,c,r}: what is coming at the start of its next turn. 'reeds' Corve's fire arrow, 'coal' Cinder's raked coal, 'pillar' the
   Twin breaks the pillar beside you before its echo, 'god' one of Oruun's weaves (oruun.js). c.fires: tiles that burn (k 'thorn': thorns), n rounds left. */
const cheb=(a,b,c,d)=>Math.max(Math.abs(a-c),Math.abs(b-d));
const omenHits=(o,x,z)=>o.k==='reeds'?mdist(x,z,o.c,o.r)<=1:o.k==='coal'?cheb(x,z,o.c,o.r)<=1:o.k==='god'?weaveHits(o,x,z):false;
const omenZone=(x,z)=>{const c=S.c;return !!(c&&c.omen)&&omenHits(c.omen,x,z);};
const fireAt=(x,z)=>{const c=S.c;return !!(c&&c.fires)&&c.fires.some(f=>f.c===x&&f.r===z);};
const hotZone=(x,z)=>bellZone(x,z)||omenZone(x,z)||fireAt(x,z);
const omenChip=()=>{const c=S.c;if(!c)return null;const o=c.omen;
  if(o)return o.k==='pillar'?['Pillar will break','b']:o.k==='god'?weaveChip():[(o.k==='reeds'?'Fire arrow: ':'Coal comes for you: ')+(omenHits(o,c.hx,c.hz)?'leave the red':'keep off the red'),'b'];
  const q=c.fires&&c.fires.find(f=>f.c===c.hx&&f.r===c.hz);return q?[q.k==='thorn'?'In the thorns!':'In the fire!','b']:null;};
function omenSet(t){ // after its plain blow
  const c=S.c;if(!c||c.omen||!c.arena||!c.feat||c.hp<=0||S.hp<=0||t!=='hit'&&!(t==='heavy'&&c.key==='corve'))return;
  const near=(k,d)=>c.feat.filter(f=>f.k===k&&!f.used&&mdist(f.c,f.r,c.hx,c.hz)<=d).sort((a,b)=>mdist(a.c,a.r,c.hx,c.hz)-mdist(b.c,b.r,c.hx,c.hz))[0];
  const f=c.key==='corve'?near('reeds',99):c.key==='cinder'?near('coals',4):c.key==='twin'&&c.feat.filter(f=>f.k==='pillar').length>=4?pillarBy():null;if(!f)return; // once a fight, while all four stand: the echo of his heavy blow is most of your health
  const k={corve:'reeds',cinder:'coal',twin:'pillar'}[c.key];c.omen={k,c:f.c,r:f.r};S.flags['om_'+k]=(S.flags['om_'+k]||0)+1;
  fxT+=240;fx('omen','foe',[f.c,f.r,k]);fxT+=360;
  c.log.push(k==='reeds'?'<span class="bad">He lights an arrow and sights on the reeds nearest you.</span> They burn next turn: keep off the red.':k==='coal'?'<span class="bad">The coal by you glows white and hisses.</span> She rakes it at you next turn: keep off the red.':'<span class="bad">A crack of light runs up the pillar beside you.</span> It breaks before the echo: find another, or guard.');}
function omenFall(){ // the start of its next turn
  const c=S.c,o=c.omen,f=c.feat.find(f=>f.c===o.c&&f.r===o.r);c.omen=null;
  if(o.k==='god')return weaveFall(o);if(o.k==='kid')return;
  if(o.k==='pillar'){if(f&&f.k==='pillar'){f.k='rubble';fx('omenfall','hero',[o.c,o.r,'pillar']);fxT+=420;c.log.push('<span class="bad">The pillar comes down</span> before the echo.');}return;}
  const hit=omenHits(o,c.hx,c.hz);fx('omenfall','hero',[o.c,o.r,o.k]);fxT+=420;
  c.fires=(c.fires||[]).filter(q=>!omenHits(o,q.c,q.r));
  for(let z=o.r-1;z<=o.r+1;z++)for(let x=o.c-1;x<=o.c+1;x++)if(omenHits(o,x,z)&&(inArena(x,z)||x===c.hx&&z===c.hz)&&!(o.k==='coal'&&x===o.c&&z===o.r)&&!wetFloor(x,z))c.fires.push({c:x,r:z,n:2});
  if(o.k==='reeds'&&f)f.k='burning';
  if(hit){const d=Math.max(3,Math.round((c.atk+2)*(c.guard?.6:1))-S.def);S.hp-=d;c.pburn=Math.max(c.pburn,2);c.scorch=true;S.flags.scorched=(S.flags.scorched||0)+1;fx('burn','hero',d);fxT+=200;
    c.log.push('<span class="bad">'+(o.k==='reeds'?'The reeds go up round you':'The coal bursts over you')+'</span> for '+d+(c.guard?' through your guard':'')+'. You are burning.');}
  else c.log.push('<span class="gold">'+(o.k==='reeds'?'The reeds go up':'The coal bursts')+' where you stood.</span> The ground burns for 2 turns.');}
const wetFloor=(x,z)=>featAt(x,z)==='pool'||groundOf(S.L,x,z)==='water';
function fireTurn(){ // from groundTurn: the end of the round
  const c=S.c;
  if(fireAt(c.hx,c.hz)&&S.hp>0&&!c.scorch){const b=burnOnYou(),th=c.fires.find(f=>f.c===c.hx&&f.r===c.hz).k==='thorn';S.hp-=b;if(!th)c.pburn=Math.max(c.pburn,1);c.log.push(th?'Brakka\'s thorns tear you: '+b+'.':'You stand in the fire: '+b+'.');fx(th?'hit':'burn','hero',b);fxT+=200;}
  c.scorch=false;
  if(c.fires&&c.fires.length){c.fires.forEach(f=>f.n--);c.fires=c.fires.filter(f=>f.n>0);if(!c.fires.length)c.feat.forEach(f=>{if(f.k==='burning')f.k='burnt';});}
  if(c.key==='hob'&&c.arena&&c.hp>0&&S.hp>0){const f=c.feat.find(f=>f.k==='pool'&&f.c===c.hx&&f.r===c.hz);
    if(f){f.k='pooldry';S.flags.dried=(S.flags.dried||0)+1;fx('pooldry','hero',[f.c,f.r]);fxT+=460;const h=Math.min(DRINK,c.maxHp-c.hp);if(h>0){c.hp+=h;fx('heal','foe',h);}
      c.log.push('<span class="bad">The water sinks away from under you.</span> '+(h>0?'He has drunk it from below: +'+h+'. ':'')+'That pool is dry.');}}}
const DRINK=6;


/* ---------- v0.35 (weekly review 3, plan item 1, behaviour 2): it calls its brood ----------
   A hurt brood monster (80% health or less since v0.56, 60% before: it almost always fell before help came; still above the runner's 30%) with another of its own kind within CALLR tiles spends its
   turn calling instead of striking, once a fight, never in your first fight. You see the other one get up and walk in across the tiles
   (a red count over its head); it is beside you after CALLT of the caller's turns. Kill the caller before then and the other one turns
   back for its brood. If it got to you, it fights you the moment the caller falls, no rest between, and it charges.
   v0.79 (agreed list, job 1): help really comes. Before, 5.8 calls a game brought 0.2 helpers: the caller fell to the next blow and the
   other one went home from two steps away. Now one that is near needs ONE turn, and one already beside you when the caller falls stays
   and fights, but without its charge: being quick still pays. Measured: about 1.4 helpers in 5.3 calls, falls unchanged. */
const CALLR=7,CALLAT=.8,CALLT=2,CALLNEAR=4,CALLSTAY=1; // CALLSTAY: this close to you when the caller falls, it does not turn back
// v0.79: a helper within CALLNEAR tiles is there after ONE of the caller's turns, one further off after CALLT
const callTurns=i=>{const c=S.c,m=S.mobs[i];return mdist(m.c,m.r,c.fx,c.fz)<=CALLNEAR?1:CALLT;};
function helperFor(){const c=S.c,e=c&&EN[c.key];if(!e||c.mob<0||!e.mob||e.champ||e.qb||c.key==='nightmare'||S.kills<1)return -1;
  let best=-1,bd=1e9;S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||m.k!==c.key)return;const d=mdist(m.c,m.r,c.fx,c.fz);if(d<=CALLR&&d<bd){bd=d;best=i;}});return best;}
const canCall=()=>{const c=S.c;return !!c&&c.called===undefined&&c.hp>c.maxHp*FLEE&&c.hp<=c.maxHp*CALLAT&&!c.fled&&!(c.rooted>0)&&helperFor()>=0;};
function helpStep(final){ // the one it called walks in: a share of the way each turn, beside you on the last
  const c=S.c,m=S.mobs[c.called];if(!m||!m.alive)return;const L=S.L,d={},prev={},q=[[m.c,m.r]];d[kAt(m.c,m.r)]=0;let goal=null;
  const free=(x,z)=>passable(L,x,z)&&!'v^uWFRG'.includes(tileAt(L,x,z))&&siteAt(L,x,z)===undefined&&!(x===c.hx&&z===c.hz)&&!(x===c.fx&&z===c.fz)&&!S.mobs.some((o,j)=>o.alive&&o.L===L&&o.c===x&&o.r===z&&j!==c.called);
  if(mdist(m.c,m.r,c.hx,c.hz)===1)goal=kAt(m.c,m.r);
  while(q.length&&goal===null){const [x,z]=q.shift(),k=kAt(x,z);if(d[k]>24)break;for(const [a,b] of DIRS4){const cc=x+a,rr=z+b,n=kAt(cc,rr);if(n in d||!free(cc,rr))continue;d[n]=d[k]+1;prev[n]=k;if(mdist(cc,rr,c.hx,c.hz)===1){goal=n;break;}q.push([cc,rr]);}}
  if(goal===null)return;const path=[];{let k=goal;while(k in prev){path.unshift(k);k=prev[k];}}
  const n=final?path.length:Math.ceil(path.length/(c.help+1)),to=path[Math.min(path.length,n)-1];if(to!==undefined){m.c=kC(to);m.r=kR(to);}
  c.helpPath=path.slice(Math.min(path.length,n)).map(k=>[kC(k),kR(k)]);}
function callTurn(){ // from enemyAct after fleeTurn: true if its turn is spent calling
  const c=S.c;
  if(c.called>=0&&c.help>0){c.help--;helpStep(c.help===0);const m=S.mobs[c.called];
    if(c.help===0&&m&&m.alive&&mdist(m.c,m.r,c.hx,c.hz)===1){c.helpIn=true;S.flags.helpin=(S.flags.helpin||0)+1;fx('mark','foe','arrives');fxT+=260;c.log.push('<span class="bad">The other '+EN[m.k].name+' is beside you.</span> It fights you the moment this one falls.');}
    else if(c.help===0){c.called=-1;c.log.push('The one it called cannot find a way to you.');}}
  if(!canCall())return false;
  const i=helperFor();c.called=i;c.help=callTurns(i);S.flags.calls=(S.flags.calls||0)+1;
  fx('mark','foe','calls');fxT+=380;helpStep(false);
  c.log.push('<span class="bad">It throws back its head and calls.</span> Another '+EN[S.mobs[i].k].name+' gets up '+(c.help===1?'close by: finish this one NOW, or fight both.':'and comes: finish this one in '+c.help+' turns, or fight both.'));
  endTurn();return true;}
const callChip=()=>{const c=S.c;return c&&c.called>=0?(c.helpIn||S.mobs[c.called]&&mdist(S.mobs[c.called].c,S.mobs[c.called].r,c.hx,c.hz)<=CALLSTAY?['Its brood-mate is here','b']:['Help in '+c.help+': finish it','b']):null;};
function helpWin(c,lines){ // the caller falls: the one it called turns back, or, if it got to you, fights you now
  if(!(c.called>=0))return;const m=S.mobs[c.called];if(!m||!m.alive)return;
  if(c.helpIn){S.flags.helpFight=c.called;lines.push('<span class="bad">Its brood-mate is on you before it hits the ground.</span>');}
  else if(mdist(m.c,m.r,c.hx,c.hz)<=CALLSTAY){S.flags.helpFight=c.called;S.flags.helpSoon=1;S.flags.helpin=(S.flags.helpin||0)+1;S.flags.helpnear=(S.flags.helpnear||0)+1;lines.push('<span class="bad">The one it called is already beside you.</span> You were quick, though: it has no run-up.');}
  else{m.c=m.hc;m.r=m.hr;S.flags.turned=(S.flags.turned||0)+1;lines.push('<span class="gold">The one it called sees it fall</span>, and turns back for its brood.');}}
function helpFight(){ // after the spoils: the second one charges
  const i=S.flags.helpFight;if(i===undefined)return false;delete S.flags.helpFight;const m=S.mobs[i],soon=S.flags.helpSoon;delete S.flags.helpSoon;
  if(!m||!m.alive||m.L!==S.L||S.c||mdist(m.c,m.r,S.px,S.pz)>2)return false;
  S.prev=[S.px,S.pz];startFight(m.k,-1,i,soon?'':'foe');S.c.called=-1;S.c.log.push('<span class="bad">The one it called is on you.</span> '+(soon?'You had time to turn and face it.':'No time to catch your breath.'));return true;}

/* ---------- v0.36 (weekly review 3, plan item 1, behaviour 3): it stands in front of a hurt friend ----------
   When a brood monster drops to 40% health or less and another of its own kind stands within SHIELDR tiles of you (or the one it called
   is already beside you), that one steps in front of it, once a fight, never in your first fight. The hurt one limps back behind it,
   still hurt. Its brood-mate fights you fresh; it takes this turn to step in, so you get one free blow at it. When the brood-mate
   falls, the hurt one is cornered and fights on where it stopped (no running). A net or a snare on the hurt one keeps it in front: the
   other cannot get past. A blow that takes it from above 40% to nothing leaves no time to step in. Tag, sound, chip, smoke step. */
const SHIELDAT=.4,SHIELDR=3;
function shieldFor(){const c=S.c,e=c&&EN[c.key];if(!e||c.mob<0||!e.mob||e.champ||e.qb||c.key==='nightmare'||S.kills<1)return -1;
  if(c.helpIn&&c.called>=0){const m=S.mobs[c.called];if(m&&m.alive)return c.called;}
  let best=-1,bd=1e9;S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||m.k!==c.key)return;const d=mdist(m.c,m.r,c.hx,c.hz);if(d<=SHIELDR&&d<bd){bd=d;best=i;}});return best;}
const canShield=()=>{const c=S.c;return !!c&&!c.shielded&&c.hp>0&&c.hp<=c.maxHp*SHIELDAT&&c.fled!==1&&!(c.rooted>0)&&!(c.snared>0)&&shieldFor()>=0;};
function mateStats(i){ // the brood-mate's own health and attack, as startFight would give it (brood monsters: no seal growth)
  const m=S.mobs[i],e=EN[m.k],D=dif(),T=tempOf(m);let hp=Math.round(e.hp*[1,1.15,1.3][band()]),atk=e.atk+[0,1,2][band()];
  if(m.L==='s'&&dreamAt(m.c,m.r))atk+=2;if(T){hp=Math.round(hp*T.hp);atk+=T.atk;}
  hp=Math.max(1,Math.round(hp*(D.mobHp||D.hp)));atk=Math.max(1,atk+(D.grow?Math.min(D.atk,sealsDone()):D.atk));
  return {hp,atk,def:e.def+(T&&T.def||0),shell:T&&T.def||0,pat:T&&T.pat,tr:m.tr||''};}
function shieldTurn(){ // from enemyAct, before the runner: true if its turn is spent stepping in front
  if(!canShield())return false;
  const c=S.c,j=shieldFor(),m=S.mobs[j],h=S.mobs[c.mob],st=mateStats(j),hurt={i:c.mob,hp:c.hp,name:c.name};
  fx('mark','foe','shields');fxT+=420;
  if(h){h.c=m.c;h.r=m.r;}m.c=c.fx;m.r=c.fz; // the hurt one limps back to where its brood-mate stood, and the brood-mate takes its place
  Object.assign(c,{mob:j,name:mobName(m),hp:Math.max(1,st.hp-hurtOf(m)),maxHp:st.hp,atk:st.atk,def:st.def,shell:st.shell,pat:st.pat,tr:st.tr,i:0,brace:0,veil:false,briar:0,soaked:0,snared:0,burn:0,burnDmg:0,poi:0,quar:0,stm:null,came:0,stun:false,riposte:false,rooted:0,frenzy:false,fled:0,called:-1,help:0,helpIn:false,helpPath:null,shielded:true,behind:hurt,lastBlow:0});
  if(m.hurt){m.hurt=0;c.log.push('<span class="gold">Your burst marked it:</span> it steps in hurt.');}
  S.flags.shields=(S.flags.shields||0)+1;
  c.log.push('<span class="bad">Another '+EN[c.key].name+' steps in front of the hurt one.</span> It takes the fight on, fresh. Bring it down, and the hurt one has nowhere to go.');
  endTurn();return true;}
const shieldChip=()=>{const c=S.c;return c&&c.behind?['Guards its hurt mate','b']:null;};
function shieldWin(c,lines){ // the brood-mate falls: the hurt one is next, cornered
  if(!c.behind)return;const m=S.mobs[c.behind.i];if(!m||!m.alive)return;
  S.flags.shieldFight={i:c.behind.i,hp:c.behind.hp};lines.push('<span class="bad">Behind it, the hurt one has nowhere left to run.</span>');}
function shieldFight(){ // after the spoils: finish the hurt one where you left it
  const F=S.flags.shieldFight;if(!F)return false;delete S.flags.shieldFight;const m=S.mobs[F.i];
  if(!m||!m.alive||m.L!==S.L||S.c||mdist(m.c,m.r,S.px,S.pz)>SHIELDR+1)return false;
  S.prev=[S.px,S.pz];startFight(m.k,-1,F.i,'');const c=S.c;c.hp=Math.max(1,Math.min(c.maxHp,F.hp));c.fled=2;c.called=-1;c.shielded=true;S.flags.shieldBack=(S.flags.shieldBack||0)+1;
  c.log.push('<span class="gold">The hurt one is cornered.</span> It fights on where it stopped.');return true;}
// v0.36 (interface): how many of its kind stand near this fight: small marks on the foe bar, so you know when to finish it fast
function matesNear(){const c=S.c,e=c&&EN[c.key];if(!e||c.mob<0||!e.mob||e.champ||e.qb||c.key==='nightmare')return 0;
  return S.mobs.filter((m,i)=>i!==c.mob&&m.alive&&m.L===S.L&&m.k===c.key&&mdist(m.c,m.r,c.fx,c.fz)<=CALLR).length;}
function mateRow(c,e){ // a small mark for each of its kind near (red: coming to help; grey: the hurt one behind)
  if(!c||c.mob<0||!e.mob||e.champ||e.qb||c.key==='nightmare')return '';
  const n=matesNear();if(!n)return '';const u=url(e.spr),list=[];
  S.mobs.forEach((m,i)=>{if(i===c.mob||!m.alive||m.L!==S.L||m.k!==c.key||mdist(m.c,m.r,c.fx,c.fz)>CALLR)return;list.push(c.behind&&c.behind.i===i?'hu':c.called===i?'cm':'');});
  list.sort();return '<span class="mates" title="Its kind, near">'+(n>3?'<i>'+n+'</i>':'')+list.slice(0,3).map(k=>'<img alt="" class="'+k+'" src="'+u+'">').join('')+'</span>';}

/* ---------- v0.37 (weekly review 3 plan item 13, answer 74): the watch meets the Nightmares at Emberfall itself.
   Until now nearly every Nightmare stopped at the edge of the Emberlights round the valley's middle and never reached Emberfall, so the
   watch hardly fought (0.5 kills a game) and the guards' tiers and deaths were never seen. Now:
   - only one Nightmare in four is sent to snuff an Emberlight (was one in two); the rest march on Emberfall;
   - a Nightmare marching on Emberfall keeps MARCHKEEP tiles off a lit brazier instead of the whole light, so it skirts the light's edge
     and comes in by the north road; a Nightmare sent for a light stops at the light's edge as before, and only that one snuffs it;
   - the first hour a Nightmare comes within the watch's reach (6 tiles, unchanged), a horn sounds, the log says so, and the guards go out. */
const LIGHTSHARE=.25,MARCHKEEP=BEACON_SAFE-1;
const lightKeep=(m,i)=>m.tgt>=0?beaconR(i):MARCHKEEP+(posted(i)?1:0);
const lightBars=(m,c,r)=>BEACONS.some(([bc,br],i)=>S.lit[i]&&(c-bc)**2+(r-br)**2<=lightKeep(m,i)**2+1);
function watchCall(nms,out){const fresh=nms.filter(m=>!m.met);if(!fresh.length)return;fresh.forEach(m=>m.met=1);
  const g=onWatch().length,d=dirFrom(fresh[0].c,fresh[0].r);S.flags.watchCalls=(S.flags.watchCalls||0)+1;
  (S.gfx=S.gfx||[]).push({k:'horn',c:fresh[0].c,r:fresh[0].r,tc:fresh[0].c,tr:fresh[0].r,gi:-1});
  out.push('<span class="bad">'+(fresh.length>1?fresh.length+' Nightmares come':'A Nightmare comes')+' out of the dark'+(d?' in the '+d+' fields':'')+'.</span> '+(g?'<span class="gold">A horn on the watchtower: '+(g>1?'the watch goes':'the guard goes')+' out to meet '+(fresh.length>1?'them':'it')+'.</span>':'<span class="dim">Nobody is on the watch.</span>'));}
/* ---------- v0.38 (weekly review 3 plan item 7, second pass: nests first): a nest grows ----------
   Before, a nest was one monster on a ring of twigs. Now it lays: every dawn a nest nobody has broken gains an egg (the eggs show on the
   ring on the map); at NESTEGGS eggs it hatches, a young one of its brood crawls out beside it (twice at most), and Emberfall hears of it the
   evening before ("it will hatch at dawn"). The one on the nest will not run (it stands over its eggs: a chip, a mark and a sound), and
   breaking the nest crushes the eggs: each pays one of the brood's material and NESTSALV Salvage. sim.js counts eggs, hatchings, breaks. */
const NESTEGGS=3,NESTHATCH=2,NESTSALV=2,HURTAT=.4; // HURTAT (v0.38 looks): at 40% health or less a foe looks badly hurt (world.js)
const nestOf=()=>{const c=S.c;return c&&c.mob>=0&&S.mobs[c.mob]&&S.mobs[c.mob].nest?S.mobs[c.mob]:null;};
const nestChip=()=>{const m=nestOf();return m?['On its nest'+(m.eggs?' · '+m.eggs+' egg'+(m.eggs>1?'s':''):'')+': will not run','n']:null;};
function nestStand(){ // called from fleeTurn: where another would run, the one on the nest stands over its eggs, once a fight
  const c=S.c;if(c.nestStood||!nestOf()||c.hp>c.maxHp*FLEE||c.hp<=0)return;c.nestStood=1;
  c.log.push('<span class="gold">It will not leave its nest.</span> It plants itself over the eggs.');fx('mark','foe','guards its eggs');sfx('tell');fxT+=240;}
function nestSpot(m){ // a free tile beside the nest for a young one
  const occ=new Set(S.mobs.filter(o=>o.alive).map(o=>o.L+(kAt(o.c,o.r))));
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const c=m.hc+a,r=m.hr+b;if(c<1||r<1||c>=CORE-1||r>=CORE-1||!passable(m.L,c,r)||occ.has(m.L+(kAt(c,r)))||'v^suWFRGbh'.includes(tileAt(m.L,c,r)))continue;
    if(siteAt(m.L,c,r)!==undefined||chestAt(m.L,c,r)>=0||fragAt(m.L,c,r)>=0||beaconAt(m.L,c,r)>=0||(m.L===S.L&&c===S.px&&r===S.pz))continue;return [c,r];}
  return null;}
function nestDawn(out){ // at dawn, from worldTurn: every unbroken nest lays; a full one hatches
  S.mobs.forEach(m=>{if(!m.nest||!m.alive||(S.c&&S.mobs[S.c.mob]===m))return;m.eggs=(m.eggs||0)+1;S.flags.eggs=(S.flags.eggs||0)+1;
    const where=(m.L==='d'?'down in ':isLand(m.L)?'in ':'by ')+regionName(m.L,m.hc,m.hr),nm=EN[m.k].name;
    if(m.eggs>=NESTEGGS&&(m.hatched||0)<NESTHATCH){const p=nestSpot(m);if(!p){m.eggs=NESTEGGS;return;}
      const y={k:m.k,L:m.L,c:p[0],r:p[1],hc:p[0],hr:p[1],alive:true,dead:0,once:true,born:S.turn,tr:'',young:1};rollTemper(y);S.mobs.push(y);m.eggs=0;m.hatched=(m.hatched||0)+1;S.flags.hatched=(S.flags.hatched||0)+1;
      out.push('<span class="bad">The '+nm+' nest '+where+' has hatched.</span> A young one crawls out beside it. Break the nest and it stops.');}
    else if(m.eggs===NESTEGGS-1&&(m.hatched||0)<NESTHATCH)out.push('<span class="gold">Word from Emberfall:</span> the '+nm+' nest '+where+' is full of eggs. It hatches at dawn tomorrow.');});}
function nestBreak(m,k,lines){ // from win(): the nest is broken, and its eggs with it
  const n=m.eggs||0;m.nest=false;m.eggs=0;S.flags.nestsBroken=(S.flags.nestsBroken||0)+1;let pay='';
  if(n){const mk=MATOF(k);if(mk)S.mats[mk]=(S.mats[mk]||0)+n;S.salv=(S.salv||0)+n*NESTSALV;pay=' You crush '+n+' egg'+(n>1?'s':'')+': <span class="calm">+'+n+' '+(mk?MAT[mk].name.toLowerCase():'')+', +'+n*NESTSALV+' Salvage for Emberfall.</span>';}
  lines.push('<span class="gold">The nest is broken.</span> The '+EN[k].name+'s will not spread from here.'+pay);sfx('crack');}
/* v0.38 (interface): the gift cards on a win screen fold. A demigod's win was two phone screens (skill, relic and gear each a paragraph):
   now each card is its name and one short line, and a tap opens the rest (a native <details>, so no new action). */
const firstLine=t=>{const x=String(t).replace(/<[^>]+>/g,''),i=x.search(/[.!?](\s|$)/);return i>0&&i<x.length-2?x.slice(0,i+1):x;};
function giftCard(ic,tag,name,desc,foot,cl,sh){const short=sh||firstLine(desc),more=short!==String(desc).replace(/<[^>]+>/g,'')||!!foot;
  return '<details class="gift'+(cl?' '+cl:'')+'"><summary><img alt="" src="'+url(ic)+'"><div><small>'+tag+'</small><b>'+name+'</b><span>'+short+'</span></div>'+(more?'<i class="gmore">more</i>':'')+'</summary>'
    +(more?'<div class="gfull"><span>'+desc+'</span>'+(foot?'<em>'+foot+'</em>':'')+'</div>':'')+'</details>';}

/* ---------- v0.61 (the director, 23 Dec: the demigods ARE his children): Oruun fights with everything they fought you with, woven together.
   One great move ("weave") every few turns, always warned the turn before. c.omen={k:'god',parts:[{k,t:[[x,z]..]}],quiet?} lands at the start
   of his next turn; some weaves have a second half that is warned as the first one lands.
     stage 1, the sleeper    lull   the dream closes over the whole bed; only the quiet stars are safe
     stage 2, the blade      bell   Aldous's bell on you, Brakka's thorns where it fell, then the Twin's echo of it on you again; the Rust Knight's guard while it hangs
     stage 3, bow and spit   flood  Hob's water rises, Silk's thread slows you, Skarn's lightning runs through the water; then it spills outward, and Corve sights on you
     stage 4, the spell      glass  Gorm cracks the floor through you, Nhal mirrors the cracks, Cinder's fire fills them, and Vessa's dust carries him elsewhere;
                                    then glass together with bell, then glass together with flood
   There is always at least one safe tile you can reach. */
const WEAVE={
 lull:{chip:'Lullaby',tell:'quiet!',say:'<span class="bad">The whole lake breathes in.</span> The dream closes over his bed: only the quiet stars are safe.'},
 bell:{chip:'Echoing bell',tell:'four voices!',say:'<span class="bad">Aldous\'s bell swings out of the dark over you</span>, and he waits behind the Rust Knight\'s guard. Where it lands, Brakka\'s thorns. And then the Twin says it again.'},
 echo:{chip:'The echo',tell:'...again!',say:'<span class="bad">The Twin says it back:</span> the bell is over you again.'},
 flood:{chip:'Drowned storm',tell:'the water rises!',say:'<span class="bad">Hob\'s water comes up through the stones</span> and Silk\'s thread is round your ankles: 1 move less. Skarn is already gathering. Get out of the water.'},
 spill:{chip:'The storm spills',tell:'it spreads!',say:'<span class="bad">The water spills outward</span>, and Corve has sighted on you. The ground it left is dry: go back in.'},
 glass:{chip:'Burning glass',tell:'the floor cracks!',say:'<span class="bad">Gorm\'s roots crack the floor under you</span>, Nhal shows the cracks their mirror, and Cinder\'s fire is coming up through all of them.'}};
const WEAVES=[null,['lull'],['bell'],['flood'],['glass'],['glass','bell'],['glass','flood']];
const GODEVERY=[0,3,2,2,1]; // turns between weaves, by stage
const WAKEATK=4; // he hits harder each time he wakes a little further
const godTile=(x,z)=>{const c=S.c;return inArena(x,z)||x===c.hx&&z===c.hz||x===c.fx&&z===c.fz;};
const godAll=ok=>{const c=S.c,t=[];for(let z=c.az-c.ar;z<=c.az+c.ar;z++)for(let x=c.ax-c.ar;x<=c.ax+c.ar;x++)if(godTile(x,z)&&ok(x,z))t.push([x,z]);return t;};
function godReach(){ // where you can stand when it lands: this turn's steps, less Silk's thread
  const c=S.c,mv=Math.max(1,cMove()-(c.legs||0)),d={},q=[[c.hx,c.hz]],out=[[c.hx,c.hz]];d[kAt(c.hx,c.hz)]=0;
  while(q.length){const [x,z]=q.shift(),k=kAt(x,z);if(d[k]>=mv)continue;for(const [a,b] of DIRS4){const cc=x+a,rr=z+b,n=kAt(cc,rr);if(n in d||!inArena(cc,rr)||cc===c.fx&&rr===c.fz)continue;d[n]=d[k]+1;q.push([cc,rr]);out.push([cc,rr]);}}
  return out;}
function weavePart(k,mem){const c=S.c,near=(p,r)=>godAll((x,z)=>p.some(q=>mdist(x,z,q[0],q[1])<=r)),h=[c.hx,c.hz];
  if(k==='lull'){const R=godReach().filter(p=>mdist(p[0],p[1],...h)>=2&&!fireAt(p[0],p[1])),a=R.length?R[Math.floor(Math.random()*R.length)]:h,far=godAll((x,z)=>mdist(x,z,a[0],a[1])>=5&&!(x===c.fx&&z===c.fz)),b=far.length?far[Math.floor(Math.random()*far.length)]:a;
    const quiet=near([a],0).concat(b===a?[]:near([b],1));return {k,t:godAll((x,z)=>!quiet.some(q=>q[0]===x&&q[1]===z)),quiet};}
  if(k==='bell'||k==='echo')return {k,at:h,t:godAll((x,z)=>cheb(x,z,...h)<=1)};
  if(k==='flood'){const P=[h],o=godAll((x,z)=>mdist(x,z,...h)>=3&&mdist(x,z,...h)<=5);for(let n=0;n<2&&o.length;n++){const p=o.splice(Math.floor(Math.random()*o.length),1)[0];P.push(p);}return {k,at:h,from:P,t:near(P,1)};}
  if(k==='spill'){const F=(mem&&mem.from)||[h],was=(mem&&mem.t)||[],ring=near(F,2).filter(p=>!was.some(q=>q[0]===p[0]&&q[1]===p[1])),me=near([h],1).filter(p=>!ring.some(q=>q[0]===p[0]&&q[1]===p[1])&&!was.some(q=>q[0]===p[0]&&q[1]===p[1]));return {k,at:h,t:ring.concat(me)};}
  const mx=2*c.ax-c.hx,mz=2*c.az-c.hz;return {k,at:h,t:godAll((x,z)=>x===c.hx||z===c.hz||x===mx||z===mz)};}
function weaveSet(ks,mem){const c=S.c;if(!c||c.hp<=0||S.hp<=0)return;
  if(ks.includes('flood'))c.legs=1;
  const parts=ks.map(k=>weavePart(k,mem)),hot=(x,z)=>fireAt(x,z)||parts.some(p=>p.t.some(q=>q[0]===x&&q[1]===z)),R=godReach();
  if(R.every(p=>hot(p[0],p[1]))){const L=R.filter(p=>!fireAt(p[0],p[1])),P=L.length?L:R,s=P.sort((a,b)=>mdist(b[0],b[1],c.hx,c.hz)-mdist(a[0],a[1],c.hx,c.hz))[0]; // always a way out
    parts.forEach(p=>{p.t=p.t.filter(q=>!(q[0]===s[0]&&q[1]===s[1]));});if(c.fires)c.fires=c.fires.filter(f=>!(f.c===s[0]&&f.r===s[1]));}
  c.omen={k:'god',c:c.hx,r:c.hz,parts,ks};S.flags.weaves=(S.flags.weaves||0)+1;
  if(ks.includes('bell'))c.brace=4;
  fxT+=260;fx('weave','foe',{ks,t:[].concat(...parts.map(p=>p.t))});fxT+=420;ks.forEach(k=>c.log.push(WEAVE[k].say));}
const weaveHits=(o,x,z)=>o.parts.some(p=>p.t.some(q=>q[0]===x&&q[1]===z));
function weaveFall(o){const c=S.c,hits=o.parts.filter(p=>p.t.some(q=>q[0]===c.hx&&q[1]===c.hz));let next=[],mem=null;
  c.brace=0;
  for(const p of o.parts){fx('weavefall','foe',{k:p.k,t:p.t,at:p.at,from:p.from});fxT+=p===o.parts[0]?460:260;
    if(p.k==='bell'||p.k==='glass'){const kind=p.k==='bell'?'thorn':'fire';for(const [x,z] of p.t){if(x===c.fx&&z===c.fz)continue;c.fires=(c.fires||[]).filter(f=>!(f.c===x&&f.r===z));c.fires.push({c:x,r:z,n:3,k:kind});}}
    if(p.k==='bell')next.push('echo');if(p.k==='flood'){next.push('spill');mem=p;}}
  if(hits.length){const d=Math.max(4,Math.round((c.atk+12+5*(hits.length-1))*(c.guard?.6:1))-S.def),k=hits[0].k;S.hp-=d;c.scorch=true;S.flags.woven=(S.flags.woven||0)+1;fx('hit','hero',d);fxT+=220;
    c.log.push('<span class="bad">'+({lull:'The dream closes over you',bell:'The bell comes down on you',echo:'The echo comes down on you',flood:'The lightning finds you in the water',spill:'The storm finds you',glass:'The fire comes up under you'})[k]+'</span> for '+d+(c.guard?' through your guard.':'.'));
    if(hits.some(p=>p.k==='glass')){c.pburn=Math.max(c.pburn,2);c.log.push('You are burning.');}
    if(hits.some(p=>p.k==='spill')&&!worn('weavershawl')){c.pinned=Math.max(c.pinned,2);c.log.push('Corve\'s arrow has you by the boot: no style change next turn.');}
    if(hits.some(p=>p.k==='lull')){c.legs=1;c.log.push('Half asleep: 1 move less.');}}
  else c.log.push('<span class="gold">It lands where you were not.</span>');
  if(S.hp<=0)return;
  if(o.ks.includes('glass')){const L=godAll((x,z)=>inArena(x,z)&&!fireAt(x,z)&&!(x===c.hx&&z===c.hz)&&mdist(x,z,c.hx,c.hz)>=2&&mdist(x,z,c.hx,c.hz)<=4&&mdist(x,z,c.fx,c.fz)>=3);
    if(L.length){const p=L[Math.floor(Math.random()*L.length)];fx('dust','foe');c.fx=p[0];c.fz=p[1];fxT+=260;fx('dust','foe');c.log.push('He goes out like Vessa, in a breath of dust, and steps out of it somewhere else.');}}
  if(next.length)c.nextW={ks:next,mem};}
function godTurn(){ // the end of each of his turns
  const c=S.c;if(!c||!EN[c.key].boss||!c.arena||c.hp<=0||S.hp<=0)return;
  if(c.omen)return;
  if(c.nextW){const n=c.nextW;c.nextW=null;weaveSet(n.ks,n.mem);return;}
  const ph=c.phase||1;c.gt=(c.gt||0)+1;if(c.gph!==ph){c.gph=ph;c.gt=99;}
  if(c.gt<GODEVERY[ph]||ph===1&&c.rounds<1)return;c.gt=0;
  let ks=WEAVES[ph];if(ph===4){c.g4=(c.g4||0)+1;ks=WEAVES[c.g4===1?4:c.g4%2?6:5];}
  weaveSet(ks);}
const weaveChip=()=>{const c=S.c,o=c&&c.omen;if(!o||o.k!=='god')return null;const in_=weaveHits(o,c.hx,c.hz);
  return [o.ks.map((k,i)=>i?{bell:'bell',flood:'storm'}[k]:WEAVE[k].chip).join(' + ')+': '+(o.ks[0]==='lull'?(in_?'reach a quiet star':'stay on the star'):in_?'leave the red':'keep off the red'),'b'];};

/* ---------- v0.74 (review 4 plan item 3, answer 96): the last seals. A building game kept the Stir near Waking all game and the last seals were the
   calmest part (it peaked at seals 3 to 6, then the Hearth won). From the ninth broken seal he is close to the surface: the dawn cannot push the
   Stir below 5 a seal (45, 50, 55, 60; on Gentle and Nightmare by the tide), and each seal shakes him a little harder (+6, rising to +12 at the
   last). Only the dawn is held: the shrine, a candle and the villagers' choices still lower it. Shown as hatched ground on the Stir bar. */
const HELD={from:9,per:5};
const stirHeld=()=>S&&S.cleared&&sealsDone()>=HELD.from?Math.round(sealsDone()*HELD.per*dif().tide):0;
const sealRise=n=>Math.max(1,Math.round((STIRR.seal+Math.floor(n/2))*dif().tide));
const heldBar=i=>{const h=stirHeld();return h>i*20?'<u style="width:'+Math.min(100,(h-i*20)*5)+'%'+(h<=(i+1)*20?';border-right:2px solid #fff6dc':'')+'"></u>':'';}; // the bright mark only where the held ground ends

/* ---------- v0.34 (weekly review 3, plan item 4; Missing 4, "things to find"): secrets and side paths ----------
   A secret is not on the map and not in the Journal until you find it. When you walk within a few tiles of one, the ground there gives
   itself away (world.js: reeds shiver, motes rise); walk up beside it and it is yours: a short find with a story, a living-world or a
   loot side (answer 24's rotation), and from then on a small mark on the map where it was. S.flags.finds[id] = the turn you found it.
   One a run, by plan item 4. */
const SECRETS={
 // v0.35 (living world): the charcoal-burners' gap. Found from the Thornwood path, it parts the living thorns at GAP without fire: a way
 // to the dream shard behind them before Cinder's coal. At night the burners' fire burns there, and the square knows about it.
 burners:{L:'s',at:[28,16],name:"The charcoal-burners' gap",kind:'living',title:'A gap in the thorns',
  text:'The living thorns here are not living all the way through. Someone has cut a low road under them and kept it cut: the stems are charred at the ends, the way a burner trims them, and there is a smell of old smoke. Fresh boot-marks go in. Nobody from Emberfall walks the Thornwood any more, #. Somebody does.<br><br>Behind the thorns, a cold fire-pit, a burnt pot, and, stuck in the bark of the last stem, a sliver of something that glows.',
  run(){return '<span class="calm">The burners\' road is open: you can walk through the thorns here without fire.</span>';}},
 // v0.36 (builds and loot): the lamp-miners' side room. A loose stone in the long east corridor of the deep, and behind it a room the
 // lamp-miners cut and left: one piece of their kit for each kind of hero. You take the one made for your own class (answer 64).
 miners:{L:'d',at:[25,15],name:"The lamp-miners' side room",kind:'loot',title:'A loose stone',
  text:'One stone in the corridor wall rings hollow. It comes out in your hands, #, and behind it is a room the size of a cart, cut square: three pegs, three bundles in oilcloth, and a slate with a miner\'s mark for each. <i>"Axe-hand. Bow-hand. Lamp-hand. Whoever comes down after us, take yours and leave the rest."</i><br><br>Nobody has. You take yours.',
  run(){const k=MINERKIT[S.cls]||MINERKIT.warrior;return gainItem(k)||'<span class="calm">Yours is already on your back.</span>';}},
 ferry:{L:'s',at:[9,18],name:"The ferryman's tally",kind:'story',title:'Under a flat stone',
  text:'Wrapped in eel-skin under a flat stone in the reeds: a tin box, and in it a ferryman\'s tally. Forty years of crossings to the Gate, one notch a soul, back when the Gate still opened. The last line is in a shakier hand: <i>"Took the lamp-girl over. Would not pay. Said he would settle it when he woke."</i><br><br>Under the tally, twenty old coins with a sleeping face on them, and a stoppered potion someone meant to come back for. You put the stone back the way you found it, #.',
  run(){S.gold+=20;S.potions+=1;return '<span class="calm">+20 gold, +1 potion.</span>';}},
};
const secretNear=(L,c,r)=>{const F=(S.flags&&S.flags.finds)||{};for(const id in SECRETS){const X=SECRETS[id];if(X.L===L&&!F[id]&&Math.max(Math.abs(X.at[0]-c),Math.abs(X.at[1]-r))<=1)return id;}return null;};
const secretsFound=()=>Object.keys((S.flags&&S.flags.finds)||{}).filter(k=>SECRETS[k]).length;
function findSecret(id){const X=SECRETS[id];(S.flags.finds=S.flags.finds||{})[id]=S.turn;const extra=X.run()||'';gainXp(6);sfx('secret');
  notice(X.title,herName(X.text)+'<br><br><span class="gold">A secret: '+X.name+'.</span> '+extra+' <span class="calm">Finds: '+secretsFound()+' of '+Object.keys(SECRETS).length+'. It is on your map now.</span>','map');}

// v0.35: the burners' gap: these thorn tiles are open once the burners' secret is found (passable() asks; world.js takes their props away)
const GAP={s:[[28,16],[28,15]]};
function gapOpen(L,c,r){return !!(S&&S.flags&&S.flags.finds&&S.flags.finds.burners)&&!!GAP[L]&&GAP[L].some(([x,z])=>x===c&&z===r);}
const burnersLit=()=>!!(S.flags&&S.flags.finds&&S.flags.finds.burners)&&(hour()>=19||hour()<6); // the burners' fire, at night
BARK.finds={burners:['Someone\'s burning charcoal in the Thornwood, #. At night. Who would?','There\'s charcoal on the gatepost again. Nobody knows who leaves it.','Bram says the burners never left. He says it like it\'s nothing.']};
// v0.36: the lamp-miners' kit, one piece per class, found in their side room (SECRETS.miners). Epic: a loot moment worth the walk.
Object.assign(ITEM,{
 minerharness:{slot:'back',name:"Lamp-miner's harness",icon:'i_cloak',hp:8,bonus:{melee:1},rar:'epic',from:"The lamp-miners' side room (a secret, Warrior)",desc:'+8 max health, melee strikes +1. Leather and iron rings, made to carry a pick all day.'},
 minerquiver:{slot:'back',name:"Lamp-miner's sling-bag",icon:'i_bow',def:1,bonus:{ranged:2},rar:'epic',from:"The lamp-miners' side room (a secret, Ranger)",desc:'+1 defense, ranged strikes +2. They hunted rats down here, and never missed one.'},
 minercandle:{slot:'talisman',name:"Lamp-miner's candle",icon:'i_candle',pot:.15,hp:4,rar:'epic',from:"The lamp-miners' side room (a secret, Mage)",desc:'Your skills hit 15% harder, +4 max health. It has been burning in the dark for forty years and is no shorter.'}});
const MINERKIT={warrior:'minerharness',ranger:'minerquiver',mage:'minercandle'};
// v0.38 (living world, plan item 4): the old skeps. Wenna's mother kept bees behind the far apple trees before the lamps went out, and
// nobody told the bees. Found from the orchard, they stay: by day they work the orchard (world.js), and once a day a comb mends you.
SECRETS.bees={L:'s',at:[1,23],name:'The old skeps',kind:'living',title:'Straw hives in the nettles',
 text:'Behind the last apple trees, three straw skeps sit on a plank, half sunk in nettles. They should be empty. They are humming. Wenna\'s mother kept bees here before the lamps went out, #, and nobody ever told the bees.<br><br>The comb is heavy and dark gold. You take a piece and leave the rest. They let you.',
 run(){return honeyTake();}};
const HONEY=10; // health from a comb; once a day, by walking up to the skeps
const honeyReady=()=>!!(S.flags&&S.flags.finds&&S.flags.finds.bees)&&S.flags.honey!==dayNum();
const beesOut=()=>!!(S.flags&&S.flags.finds&&S.flags.finds.bees)&&hour()>=7&&hour()<19; // they work the orchard by day
function honeyTake(){S.flags.honey=dayNum();S.flags.combs=(S.flags.combs||0)+1;const h=Math.min(HONEY,S.maxHp-S.hp);S.hp+=h;sfx('bees');
  const [c,r]=SECRETS.bees.at;(S.gfx=S.gfx||[]).push({k:'honey',c,r,tc:c,tr:r,gi:-1,h});
  return '<span class="good">A comb from the old skeps'+(h?': +'+h+' health':'')+'.</span> <span class="calm">They make more by tomorrow.</span>';}
function honeyAt(){if(S.L!=='s'||!honeyReady())return '';const [c,r]=SECRETS.bees.at;return Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=1?honeyTake():'';}
BARK.finds.bees=['The old skeps are humming again, #. Wenna cried, then she put the kettle on.','Honey on the bread today. Nobody asks where from.','Bees in the apple trees. In this valley. Imagine.'];
// v0.39 (builds and loot, plan item 4: the deep's west walks): the Gate-warden's cell. A door in the wall of the long west corridor of the
// deep, rusted shut; inside, the cell of the warden who kept the Gate's road when it still opened, and his three rings, one for each way a
// hero guards (answer 64). You take your own class's: it makes your own way stronger and never lends you another's (answer 76).
//   Warrior: Stand fast answers +3.  Ranger: an aimed shot also staggers.  Mage: a guard against a big move you heard coming blocks 80%.
SECRETS.warden={L:'d',at:[12,9],name:"The Gate-warden's cell",kind:'loot',title:'A door in the corridor wall',
 text:'Halfway down the west walk, the wall has a door in it, iron, rusted to the frame. It gives on the third shove, #. A cell: a cot, a peg, a slate of names with every name struck through but one, and his own at the bottom, not struck. <i>"Kept the road. Kept the lamp. Waited."</i><br><br>On the peg hang three rings on a cord: one scratched with an axe, one with a bow, one with an eye. You take yours. The other two you leave for whoever comes next.',
 run(){const k=WARDKIT[S.cls]||WARDKIT.warrior;return gainItem(k)||'<span class="calm">Yours is already on your hand.</span>';}};
Object.assign(ITEM,{
 r_wardw:{slot:'ring',name:"Warden's axe-ring",icon:'i_ring',style:'melee',rar:'epic',from:"The Gate-warden's cell (a secret, Warrior)",desc:'Stand fast answers 3 harder. Iron, worn smooth on the inside.'},
 r_wardr:{slot:'ring',name:"Warden's bow-ring",icon:'i_ring',style:'ranged',rar:'epic',from:"The Gate-warden's cell (a secret, Ranger)",desc:'An aimed shot also staggers: the foe moves 1 tile less next turn. Horn, with a groove for the string.'},
 r_wardm:{slot:'ring',name:"Warden's eye-ring",icon:'i_ring',style:'magic',rar:'epic',from:"The Gate-warden's cell (a secret, Mage)",desc:'Guard against a big move you heard coming and it blocks 80%, not 60%. Glass, and something moves in it.'}});
const WARDKIT={warrior:'r_wardw',ranger:'r_wardr',mage:'r_wardm'};
const wardOn=cls=>S.cls===cls&&worn(WARDKIT[cls]);
const wardStand=()=>wardOn('warrior')?3:0; // standDmg adds it
function wardAim(){const c=S.c;if(!wardOn('ranger')||c.slow>0)return;c.slow=1;c.log.push('<span class="gold">Warden\'s ring:</span> the aimed shot knocks it off its stride. It moves 1 tile less.');fx('stagger','foe');fx('mark','hero','warden');S.flags.warden=(S.flags.warden||0)+1;}
function wardBlock(t){if(!wardOn('mage')||!BIGNEXT.includes(t))return 1;const c=S.c;c.log.push('<span class="gold">Warden\'s ring:</span> you heard it coming, and you were ready.');fx('mark','hero','warden');S.flags.warden=(S.flags.warden||0)+1;return .5;}
BARK.finds.warden=['Someone opened the warden\'s door, #. My gran said it was never to be opened. She said a lot of things.','There was a warden on the Gate road once. He waited. That was the whole job.'];
// v0.40 (story and lore, weekly review 4 plan item 6: a story find in the deep): the children's wall. Halfway along the deep's long south
// walk, the lamp-miners' children drew in chalk what their parents told them about the lake: the god asleep, and the twelve who sang him
// down, hand in hand, before the dream got into them. Finding it, you hum the song under your breath: the Stir drops a little, once.
SECRETS.chalk={L:'d',at:[17,25],name:"The children's wall",kind:'story',title:'Chalk on the wall',
 text:'Low down on the wall, at the height a child would reach: chalk. A big face asleep in a lake, drawn round and round until the chalk ran out. Twelve small people round it holding hands, each with a mouth drawn open, singing. Under them, in careful letters: <i>THE TWELVE SING HIM DOWN.</i><br><br>Someone has rubbed out three of the twelve and drawn them again, crooked and with teeth. At the very edge, smaller, a thirteenth with a lamp and no face. Under that, in a grown-up\'s hand: <i>whoever comes.</i><br><br>You find you know the tune they were singing, #. You hum it on the way out.',
 run(){addStir(-3,null,'folk');return '<span class="calm">Somewhere under the lake, he sleeps a little deeper: Stir −3.</span>';}};
BARK.finds.chalk=['Do you know what the miners\' children used to sing, #? I didn\'t think I remembered it.','Somebody was humming the old lamp song in the square last night. Nobody owns up.','My gran said the twelve sang him to sleep once. Then they stopped singing.'];
// v0.68: the new land round the valley (answer 109): one secret at each of its four quiet places. No foes, no new menus, art we already have.
SECRETS.ledge={L:'s',at:[14,-4],name:'The dry ledge',kind:'loot',title:'Behind the water',
 text:'There is a mark on the big rock, #, an arrow someone cut and someone else tried to rub out. It points at the waterfall. You put your arm through the water, then the rest of you.<br><br>A dry ledge, just wide enough to sleep on. A pack hangs from a root. In it, a purse, a stoppered potion, and a note: <i>"Lake is louder tonight. Going down to tell it to be quiet. Back by supper."</i><br><br>The bread beside it is older than you are. The ledge goes on, back into the dark.',
 run(){S.gold+=30;S.potions+=1;return '<span class="calm">+30 gold, +1 potion.</span>';}};
BARK.finds.ledge=['My great-uncle went up to Pinefall once to have a word with the lake. We still set him a plate, #.','They say you can stand behind the water at Pinefall and hear yourself think. I would not risk it.'];
SECRETS.landing={L:'s',at:[-15,13],name:'The landing lamp',kind:'living',title:'A lamp nobody lights',
 text:'The ferry tied up here. There is still a groove in the post where the rope ran, and a lamp on a pole with its glass wiped clean. No oil, no wick, no boat. But no dust either, #. Somebody comes and wipes the glass.<br><br>You fill it from your own flask and strike a light. It takes at once, as if it had only been waiting to be asked.',
 run(){return (S.flags.finds.ferry?'You think of the ferryman\'s tally, and forty years of notches. ':'')+'<span class="calm">The landing lamp burns every night from now on.</span>';}};
const landingLit=()=>!!(S.flags&&S.flags.finds&&S.flags.finds.landing);
BARK.finds.landing=['There\'s a light on the west water, #. There hasn\'t been a light on the west water since my mother was small.','Bram stood at the fence last night, looking at the landing lamp. He said it was the wind in his eyes.','If the lamp\'s lit, the ferry\'s running. That\'s what we used to say. Nobody\'s said it out loud yet.'];
SECRETS.court={L:'s',at:[45,7],name:'The broken court',kind:'story',title:'Words on the stone',
 text:'The figure has no face left, but someone cut words round its feet, and moss has kept them. You clear it with your thumb. <i>"We were twelve and he was tired. We sang until he slept. None of us thought to ask what he would dream."</i><br><br>Below, twelve small cups are worn into the stone, in a ring, as if a great many people had stood here and touched each one in turn. You find you have done it too, #.',
 run(){addStir(-3,null,'folk');return '<span class="calm">Far off, under the lake, something turns over and settles: Stir −3.</span>';}};
BARK.finds.court=['Twelve cups in a ring, up at the old court. You touch every one, or none. My gran was firm about it, #.','They sang him to sleep, you know. You\'d think somebody would have written down the tune.'];
SECRETS.spring={L:'s',at:[14,37],name:'Orchard Spring',kind:'living',title:'Cold water, sweet water',
 text:'Below the little fall the pool goes still, and you can see right down to the stones. Apples from the old trees have rolled in and lie there, red as the day they dropped. A tin cup hangs from a nail in the bark. Somebody has scratched on it: <i>FOR ANYONE.</i><br><br>You are anyone, #. You drink.',
 run(){return springTake();}};
const SPRINGWATER=15; // health from the spring, once a day, by walking up to it
function springTake(){S.flags.spring=dayNum();const h=Math.min(SPRINGWATER,S.maxHp-S.hp);S.hp+=h;sfx('h_water');const [c,r]=SECRETS.spring.at;
  (S.gfx=S.gfx||[]).push({k:'honey',water:1,c,r,tc:c,tr:r,gi:-1,h});
  return '<span class="good">A cup from Orchard Spring'+(h?': +'+h+' health':'')+'.</span> <span class="calm">It is as good again tomorrow.</span>';}
function springAt(){if(S.L!=='s'||!(S.flags&&S.flags.finds&&S.flags.finds.spring)||S.flags.spring===dayNum())return '';const [c,r]=SECRETS.spring.at;if(night())return '';/* v0.69: after dark you are asked: drink or look (places.js) */return Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=1?springTake():'';}
BARK.finds.spring=['Is the cup still on its nail, down at the spring? Good. Good.','Orchard Spring never froze, #, not even the year the well did.'];

/* written by placeart.py from ChatGPT's delivery: the sheet px/b17.png and where each picture is on it. px.js (batch 17) draws them. */
const PLACEART={"w":768,"h":384,"s":{"place/pinefall/mark":{"x":256,"y":288,"w":64,"h":64},"place/pinefall/part":{"x":0,"y":288,"w":32,"h":32,"f":8,"ms":85,"still":3},"place/pinefall/room":{"x":0,"y":192,"w":176,"h":96},"place/landing/lamp":{"x":464,"y":192,"w":32,"h":64,"f":2,"ms":150,"still":0},"place/landing/post":{"x":176,"y":192,"w":32,"h":64,"f":9,"ms":160,"still":1},"place/landing/steps":{"x":656,"y":192,"w":96,"h":64},"place/landing/things":{"x":544,"y":288,"w":32,"h":32},"place/court/statue":{"x":528,"y":192,"w":64,"h":96,"f":2,"ms":150,"still":0},"place/court/cups":{"x":320,"y":288,"w":96,"h":64},"place/court/light":{"x":416,"y":288,"w":16,"h":16,"f":8,"ms":150,"still":2},"place/spring/cup":{"x":576,"y":288,"w":16,"h":16},"place/spring/night":{"x":0,"y":0,"w":96,"h":64,"f":8,"ms":180,"still":2}},"cups":[[48,8],[68,11],[82,20],[87,32],[82,44],[68,53],[48,56],[29,53],[14,44],[9,32],[14,20],[28,11],[48,32]]};

/* ---------- v0.69 (batch 17, approved by the director on 23 Dec): what waits at the four quiet places, on top of the finds of v0.68 ----------
   Pinefall: behind the water nobody can hear him; wait there at night. The Empty Landing: a red scarf, and Old Bram's brother. The Broken Court:
   a cup lights for every broken seal, and you hear the demigod from before it turned. Orchard Spring: the water shows something else after dark.
   No quests, no markers. What the save remembers: S.flags.pl = {quiet, scarf, got, seen, heard:{}, cups, night}. The pictures come from px/b17.png
   (place-art.js, written by placeart.py); px.js draws them. One thread through all four is never explained: the lamp-girl. Keep it that way. */
const pl=()=>(S.flags.pl=S.flags.pl||{}),plGet=()=>(S.flags&&S.flags.pl)||{};
const foundIt=k=>!!(S.flags&&S.flags.finds&&S.flags.finds[k]!==undefined);
const near1=(c,r)=>Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=1;
const PLACEAT={ledge:[14,-4],post:[-11,15],court:[45,7],spring:[14,37]};
const PLACETAP={'13,-4':'ledge','-11,15':'post','45,7':'court','13,36':'spring','15,36':'spring','15,37':'spring','15,38':'spring'}; // things you can touch: rock, post, statue, tree and water
const placeArt=n=>typeof PLACEART!=='undefined'&&PLACEART.s&&PLACEART.s[n]||null;
/* a picture on a card, cut out of the sheet and shown twice as large */
function placePic(n,alt){const a=placeArt(n);if(!a)return '';const W_=PLACEART.w,H_=PLACEART.h;return '<div class="ppic" role="img" aria-label="'+(alt||'')+'" style="width:100%;max-width:'+a.w*2+'px;aspect-ratio:'+a.w+'/'+a.h+';background:url(px/b17.png) '+(a.x/(W_-a.w)*100).toFixed(3)+'% '+(a.y/(H_-a.h)*100).toFixed(3)+'%/'+(W_/a.w*100).toFixed(3)+'% '+(H_/a.h*100).toFixed(3)+'%;image-rendering:pixelated;margin:0 auto 10px"></div>';}
const ROOMPIC=()=>placePic('place/pinefall/room','A small dry room behind a waterfall. Three carvings on the back wall: a lamp, a moon, a closed mouth. A smudge of soot low down.');
const placeCard=(t,b)=>notice(t,herName(b),'map');

/* -- Pinefall: the listening room -- */
const LISTENSAY=['You wait. Behind the water there is nothing at all. You had forgotten what nothing sounds like.','You wait. Nothing. Then you catch yourself listening for him, and stop.','You wait. The water holds. You can feel him through the rock now, but you cannot hear him.','You wait. The water is only just loud enough tonight.','You wait. For the first time there is something under the sound of the water. You leave before you can make out the words.'];
function ledgeCard(){const p=plGet();
  if(p.quiet!==undefined)return placeCard('Behind the water',ROOMPIC()+(night()?LISTENSAY[Math.min(4,stepOf())]:'The room is as you left it. By day it is only a dry place behind a waterfall. Someone has been sitting where you sat; or it is still your own mark in the dust.'));
  placeCard('Behind the water',ROOMPIC()+'The ledge goes further back than you thought. Somebody cut this: the marks of a lamp-miner\'s pick run along the wall, neat as knitting. A room, with nothing in it to say what it was for.<br><br>On the back wall are three carvings, worn almost flat. <i>A lamp. A moon. A closed mouth.</i><br><br>Low down beside them is a smudge of soot, where a small lamp stood. Whoever held it there was not very tall.');}
const canListen=()=>S.L==='s'&&foundIt('ledge')&&plGet().quiet===undefined&&night()&&near1(...PLACEAT.ledge);
function placeWait(){ // End turn, standing by the ledge at night: the carvings asked for exactly this
  if(!canListen())return false;if(pl().stay===S.turn)return false; // you said no a moment ago: End turn is End turn
  S.ev={key:'listen'};S.screen='event';sfx('ui');return true;}
EVENTS.listen={title:'Behind the water',bare:1,text:'The water comes down in front of you like a door. There is room on the ledge to sit.<br><br>Do you want to stay here until it gets light, #?',opts:[
 {label:'Put the lamp down and wait',sub:'',cls:'w',run(){ // the night's rise has already been added at 21:00: it is taken back once. Then the hours pass as they do when you rest in Emberfall, dawn and all
   const n=Math.min(nightRise(),S.stir),out=[];pl().quiet=S.turn;S.flags.finds.quiet=S.turn;addStir(-n,null,'folk');
   for(let i=0;i<12&&hour()!==7;i++){S.turn++;stirTurn(out);if(S.end)break;}
   audio.hush(2.6);
   return ROOMPIC()+'You put your lamp where the soot is. You keep your mouth shut. You wait.<br><br>The water is loud, and then it is even, and then you stop hearing it. And under it, where there has been something every hour of every day since the dream began, there is nothing.<br><br>You had not known how loud he was, #. The miners knew. They cut a whole room so that one person at a time could sit in it and not hear him.<br><br>When you look up, it is getting light. <span class="calm">That night the Stir did not rise: −'+n+'.</span>';}},
 {label:'Not now',sub:'',cls:'k',run(){pl().stay=S.turn+1;return 'You stay on your feet. It would be easy to sit down here and not get up for a while.';}}]};
BARK.finds.quiet=['You look rested, #. Nobody looks rested. Where did you go?','My gran used to say the miners had a room for not listening. I thought it was a thing she said to make us be quiet.'];

/* -- The Empty Landing: the scarf -- p.got: you carry it. p.scarf: 'bram' he keeps it, 'tie' you said you would take it back, 'post' it is back */
const scarfOut=()=>{const p=plGet();return foundIt('landing')&&(p.scarf==='post'||!p.got&&!p.scarf&&S.turn>=S.flags.finds.landing+10);};
const wetSteps=()=>{const h=hour(),p=plGet();if(!foundIt('landing')||S.turn<S.flags.finds.landing+10||p.scarf==='bram')return 0;return h>=21||h<7?1:h<12?(12-h)/6:0;}; // from the water to the lamp; dry by noon
Object.assign(EVENTS,{
 scarf:{title:'A red scarf',bare:1,text:'There is a red scarf on the mooring post. It was not here when you lit the lamp.<br><br>It is wet through, though it has not rained, and it is tied on with care: a double knot, the way you tie one on somebody else.',opts:[
  {label:'Take it with you',sub:'',cls:'w',run(){pl().got=S.turn;return 'It comes undone at once, as if it had been waiting for that. It smells of the river and, very faintly, of bread. Somebody in Emberfall made this, #.';}},
  {label:'Leave it where it is',sub:'',cls:'k',run(){pl().seen=S.turn;return 'It is not yours. You leave it moving in the wind.';}}]},
 bramscarf:{title:'Old Bram',face:'p_bram',get text(){const w=S.cls==='warrior'&&S.quests&&S.quests.bram&&S.quests.bram.st>=3;return '"The thing about oak, #, is that you never want to cut it in the—" He stops. He is looking at the scarf.<br><br>It is a while before he says anything. "My mother made two. Same wool. He was always cold on the water."<br><br>'+(w?'You know that red. There is a rag of it on the haft of the axe he kept for you.<br><br>':'')+'"Forty years he ran that ferry. Last night he ran it, he took a girl over, with a lamp, and the boat came back. Just the boat." He puts out a hand and does not touch it. "I can keep it. Or you can tie it back where he left it. I cannot choose, #. You do it."';},opts:[
  {label:'"Keep it, Bram."',sub:'',cls:'w',run(){pl().scarf='bram';S.flags.finds.scarfbram=S.turn;return 'He folds it very small and puts it inside his shirt. "He will be cold," he says. And then, after a time: "No. No, he won\'t, will he."';}},
  {label:'"I will tie it back."',sub:'',cls:'k',run(){pl().scarf='tie';return 'He nods, for too long. "Double knot," he says. "He never could do it himself."';}}]}});
function postCard(){const p=plGet();
  if(p.scarf==='tie'){p.scarf='post';S.flags.finds.scarfpost=S.turn;sfx('held');return placeCard('A double knot','You tie it the way it was: twice round, and a double knot, the way you do it for somebody else. The wind takes the end of it straight away.<br><br>You do not look at the water while you do it, #. It seems polite.');}
  if(p.scarf==='post')return placeCard('The mooring post',wetSteps()===1?'The scarf is wet again. The prints on the boards go up to the lamp and stop there, close together, like someone warming their hands.':'The scarf is dry. The knot is not quite the one you tied.');
  if(p.scarf==='bram'||p.got||!scarfOut())return placeCard('The mooring post','A groove runs round the post where a rope went through it for forty years. You can fit two fingers in it.');
  S.ev={key:'scarf'};S.screen='event';sfx('hint');}
BARK.finds.scarfbram=['Bram slept past sunrise, #. Bram. We went and checked.','Old Bram has a red scarf on. He dares you to mention it.'];
BARK.finds.scarfpost=['Bram was down at the west fence again last evening. He takes two cups with him.','There is something red on the old ferry post. You can see it from the west fence if you know where to look.'];
const SCARFEND={bram:'Old Bram is never seen without a red scarf. In the hard winter he lends it to nobody.',post:'The ferry lamp still burns on the west water. Every spring the scarf on the post is a new one, and Bram says he has no idea who knits them.'};
const scarfTalk=id=>id==='bram'&&!!plGet().got&&!plGet().scarf; // people.js talkTo: he sees it before he says anything else

/* -- The Broken Court: the cups. One sentence from each of the twelve, from before it turned. Order: SEALS, so cup 1 is Vessa's -- */
const CUPSAY={
 vessa:'I held the light, so the others could see his face. He looked at me last of all. I thought that was a kind of thanks.',
 hob:'I was the smallest, so I stood in the shallows and held his hand. It was too big to hold. I held a finger.',
 brakka:'I stood with my back to him, in case anything came. Nothing came. Nobody told me I could turn round.',
 aldous:'I kept the time. One, and breathe, and two. I have not been able to stop counting since.',
 skarn:'I told the wind to hush, and it did, which it never had before. I should have wondered why.',
 cinder:'I warmed the stones where he lay down. He said, that is nice, Maudie. Nobody had ever said it was nice.',
 twin:'We sang the low part. There was only one of us, then.',
 corve:'I did not sing. I watched the trees and moved my lips. I never told the others.',
 silk:'I made him a cover out of what we had. It was not long enough. You could see his feet, poor love.',
 rust:'I swore I would stand until he woke. He asked me not to swear it. I was young.',
 gorm:'I let the ground go soft under him. It has never quite gone hard again.',
 nhal:'I held up a glass, so he could see himself asleep. He smiled at it. I have been trying to get that smile back ever since.'};
const cupsLit=()=>SEALS.map(i=>!!(S.cleared&&S.cleared[i])); // px.js puts a light in each
const cupsNew=()=>SEALS.filter(i=>S.cleared[i]&&!(plGet().heard||{})[NODES[i].enemy]);
const CUPSATONCE=3; // voices in one visit, so the card never scrolls
function courtCard(){const p=pl(),H=p.heard=p.heard||{},nw=cupsNew(),lit=cupsLit().filter(x=>x).length,first=p.cups===undefined;p.cups=lit;sfx('cup');
  const nm=k=>EN[k].name.split(',')[0],say=k=>'<p><i>"'+CUPSAY[k]+'"</i><br><span class="dim sm">'+nm(k)+'</span></p>';
  let b=first?'You lay a hand on the stone. '+(lit?'In the ring of cups, '+(lit===1?'one holds':lit+' hold')+' a small, steady light.':'The twelve cups are dry.')+' There is a thirteenth hollow, hardly begun, that would not hold anything.<br><br>':'';
  if(nw.length){const t=nw.slice(0,CUPSATONCE);t.forEach(i=>{H[NODES[i].enemy]=S.turn;});b+=(first?'':'You touch the '+(t.length>1?'new lights':'new light')+'. ')+'It speaks, not loudly. It is a voice you know, but younger, and it is not angry yet.'+t.map(i=>say(NODES[i].enemy)).join('')+(nw.length>t.length?'<p class="calm">There are more. They have waited this long.</p>':'');}
  else if(lit===12&&(p.face=S.turn+1))b+='All twelve are lit. In that light the worn face can almost be made out. It is not a terrible face, #. It is an ordinary, tired one: somebody who has been up all night with children.'+say(NODES[SEALS[dayNum()%12]].enemy);
  else if(lit)b+='The lights are steady. You touch one again, for company.'+say(NODES[SEALS.filter(i=>S.cleared[i])[dayNum()%lit]].enemy);
  else b+='Nothing answers. Not yet.';
  if(lit===12&&!nw.length&&!foundIt('twelve'))S.flags.finds.twelve=S.turn;
  placeCard('The ring of cups',b);}
BARK.finds.twelve=['They say all twelve cups are lit at the old court. My gran would have cried, #, and then said she had something in her eye.'];

/* -- Orchard Spring after dark: it shows, it takes nothing and gives nothing -- */
const springMood=()=>stepOf()>=4?2:stepOf()>=2?1:0; // which row of the picture: stars, violet, awake
function springDeed(){const o=[],l=SEALS.filter(i=>S.cleared[i]),F=(S.flags&&S.flags.finds)||{};
  if(l.length)o.push('In it, small and very clear, '+EN[NODES[l[l.length-1]].enemy].name.split(',')[0]+' is singing to somebody you cannot see.');
  if(S.quests&&S.quests.thorn&&S.quests.thorn.st===9)o.push('In it a boy walks through a wood with a hatchet, one step behind you.');
  if(F.landing!==undefined)o.push('In it a lamp burns beside black water, and there is somebody under it.');
  if(Object.keys(S.lit||{}).length===0)o.push('In it the valley is quite dark. Every brazier is where it should be, and every one is cold.');
  else o.push('In it you can count the Emberlights: '+Object.keys(S.lit).length+'. He has been counting them too.');
  return o[dayNum()%o.length];}
function springCard(){
  if(!night())return placeCard('Orchard Spring',S.flags.spring===dayNum()?'Cold, clear water, and apples on the bottom. You have had your cup today. The cup is back on its nail.':'Cold, clear water, and apples on the bottom, red as the day they dropped.');
  pl().night=dayNum();S.ev={key:'springnight'};S.screen='event';sfx(springMood()===2?'hush':'shimmer');}
EVENTS.springnight={title:'The spring after dark',bare:1,get text(){return ['The water has gone still. There is light in it, and it is not the moon.','The water has gone still. It is lit from underneath.','The water has gone still. There is no light in it at all.'][springMood()];},
 get opts(){const had=(S.flags||{}).spring===dayNum();return [
  {label:'Look into the water',sub:'',cls:'w',run(){const m=springMood();
    return m===2?'There is something down there the size of the dark, and it has noticed you.':m===1?'The petals drift upstream. The light under them is violet, and it swells and sinks, slowly, like a chest.<br><br>'+springDeed():
    'There is a sky in it, but it is not tonight\'s sky. The stars turn while you watch, like something breathing in its sleep; and one of them is not a star. It is a lamp, a long way down, and it is walking.<br><br>'+springDeed();}},
  had?{label:'Leave it be',sub:'',cls:'k',run(){return 'You have had your cup today. You hang it back on its nail without a sound.';}}:
   {label:'Drink',sub:'',cls:'k',run(){return 'You take the cup down and drink without looking. It tastes of apples and cold stone, the same as by day.<br><br>'+springTake();}}];}};

/* -- touching a place: a tap on the thing itself, or (once, when there is something new) walking up to it -- */
const placeTap=(L,c,r)=>{if(L!=='s')return '';const e=echoTap(c,r);if(e)return e;const k=PLACETAP[c+','+r];return k&&foundIt(k==='post'?'landing':k)?k:'';};
function openPlace(k){S.pendingWorld=true;({ledge:ledgeCard,post:postCard,court:courtCard,spring:springCard,boots:bootsCard,scene:sceneCard,boat:boatCard})[k]();}
function placeStep(L,c,r){if(L!=='s')return '';const e=echoStep(c,r);if(e)return e;const p=plGet(),n=k=>Math.max(Math.abs(PLACEAT[k][0]-c),Math.abs(PLACEAT[k][1]-r))<=1;
  if(foundIt('landing')&&n('post')&&(p.scarf==='tie'||scarfOut()&&!p.scarf&&p.seen===undefined))return 'post';
  if(foundIt('court')&&n('court')&&S.turn>S.flags.finds.court&&cupsLit().filter(x=>x).length>(p.cups||0))return 'court';
  if(foundIt('spring')&&n('spring')&&night()&&p.night===undefined&&S.turn>S.flags.finds.spring)return 'spring';
  return '';}
/* small sounds that belong to a place (effects, not music): water at the falls, wind in the north, crickets in the far orchards at night. world.js asks now and then */
function placeSound(){if(S.L!=='s'||S.screen!=='map')return '';const c=S.px,r=S.pz;
  if(RING.drops.some(d=>Math.max(Math.abs(d.fall[0]-c),Math.abs(d.fall[1]-r))<=5))return 'pl_water';
  if(Math.max(Math.abs(-12-c),Math.abs(15-r))<=5)return Math.random()<.5?'pl_creak':'pl_water';if(Math.max(Math.abs(45-c),Math.abs(8-r))<=4)return 'pl_stone';
  if(inCore(c,r))return '';if(r>=CORE&&(night()||hour()>=19))return 'pl_crickets';if(r<0)return 'pl_wind';return c<0||c>=CORE?(Math.random()<.5?'pl_wind':''):'';}

/* ---------- v0.78 (ideas board G-1 and C-1, the director 27 Dec 2026; art: ChatGPT, batch 21): the world remembers ----------
   THE ORCHARD (G-1): the morning after the sleepwalkers, a row of work boots stands outside the inn with one pair missing. Big bare footprints lead to it.
   You walked them home: back to the orchard. You followed them: from the lake to the inn. Two scenes, worth exactly the same (ECHOPAY). S.flags.orch = {way, t, seen, got}.
   THE MARSH (C-1): when Hob falls, rib tips show in the reeds south of him; at the next dawn the marsh has sunk and an old boat stands there. S.flags.hobt = the turn
   he fell (a save from before has none: there the marsh is low at once); S.flags.boat = the turn you took the little boat.
   No quests, no markers, nothing in the Journal. No tile changes what it is: the pools stay solid, the fords stay fords. px.js draws all of it from px/b21.png. */
const B21={'boots-row':[0,0,64,32],'boots-full':[0,32,64,32],'print-side':[64,0,32,32],'print-up':[96,0,32,32],'print-turn':[128,0,32,32],'scene-orchard':[0,64,64,64],'scene-inn':[64,64,64,64],
 'wreck-hint':[0,128,128,96],wreck:[128,128,128,96],'wreck-find':[192,0,32,32],'wreck-empty':[224,0,32,32],'pool-low-long':[64,32,64,32],'pool-low-small':[128,32,32,32],'mud-1':[160,32,32,32],'mud-2':[192,32,32,32],'reeds-down':[224,32,32,32],ring:[0,224,64,32,4,180]};
const nextDawn=t=>(Math.floor(t/24)+1)*24; // the first 7:00 after turn t (hour() is (7+turn)%24)
const echo=()=>(S.flags&&S.flags.orch)||{};
/* -- the orchard -- */
const BOOTAT=[0,42],SCENEAT=[[[3,26],[4,26]],[[2,42]]];
const TRAILS=[[[-1,42],[0,42],[1,42],[2,42],[3,42],[4,42],[5,42],[6,42],[7,42],[7,41],[7,40],[7,39],[7,38],[7,37],[7,36],[7,35],[7,34],[7,33],[7,32],[7,31],[7,30],[7,29],[7,28],[7,27],[7,26],[6,26],[5,26]],[[16,33],[15,33],[14,33],[14,34],[14,35],[13,35],[12,35],[11,35],[10,35],[9,35],[8,35],[7,35],[6,35],[5,35],[4,35],[3,35],[3,36],[3,37],[3,38],[3,39],[3,40],[3,41],[3,42]]]; // walked home: inn to orchard. followed: from the lake, over the bridge, round the inn to its door
const bootsOut=()=>{const e=echo();return e.way!==undefined&&S.turn>=nextDawn(e.t)&&(e.got===undefined||S.turn<nextDawn(e.got)+48);}; // two days after they are whole again, people have gone back to wearing them
const bootsFull=()=>{const e=echo();return e.got!==undefined&&S.turn>=nextDawn(e.got);};
const trailOut=()=>{const e=echo();return bootsOut()&&e.got===undefined?e.way:-1;};
const ECHOPAY=()=>{S.potions+=1;addStir(-3,null,'folk');return '<span class="calm">+1 potion. Stir −3.</span>';}; // the same for both
{const [a,b]=EVENTS.walkers.opts;[a,b].forEach((o,i)=>{const run=o.run;o.run=()=>{(S.flags=S.flags||{}).orch={way:i,t:S.turn};return run();};});}
function bootsCard(){const e=echo();e.seen=S.turn;sfx('hint');
  placeCard('A row of boots',e.got!==undefined?'Five pairs, and a gap that will not be there tomorrow.':'Work boots, toes to the wall of the inn. In every pair the laces are tied together, left to right, with a good hard knot. You need to be awake to undo a knot like that, #. That is what it is for.<br><br>Five pairs. Where the sixth should stand there is only the mark of it in the dust, and beside the mark, a bare foot. A big one. '+(e.way===0?'Then another, walking away.':'It is pointing at the inn.'));}
function sceneCard(){const e=echo();if(e.got!==undefined)return;e.got=S.turn;(S.flags.finds=S.flags.finds||{}).boots=S.turn;sfx('secret');gainXp(6);
  placeCard(e.way===0?'Under the apple tree':'By the door',(e.way===0?
   'The missing boots. They are full to the top with apples, and the laces are still tied.<br><br>Beside them the grass is pressed flat, the length of one tall person. Nobody dropped here, #, and nobody was led. Somebody walked back to the place they were most afraid of, lay down on purpose, and slept until morning. And stayed put.<br><br>There is a bottle in with the apples, and a bit of slate: <i>"For whoever turned us round."</i>':
   'The missing boots. They are full to the top with lake sand, and the laces are still tied.<br><br>You follow the prints with your eyes, back up to the water. Somebody woke down there in the dark, #, up to the knees, with nobody to fetch them. They stopped. They turned round. They walked all the way home, by themselves, awake. Nobody has ever done that before.<br><br>On the sand lies one of the old offerings, the kind you know. There is a bottle in the other boot, and a bit of slate: <i>"Found the way back. Yours."</i>')+'<br><br>'+ECHOPAY());}
BARK.finds.boots=['Six pairs outside the inn again, #. All six. I counted twice.','I slept. All night. In my own bed. Do not tell the others, they will want to know how.','We tie our laces together at night now. It is Bram\'s knot. Nobody asks where Bram learned it.'];
/* -- the marsh -- */
const HOBN=NODES.find(n=>n.enemy==='hob').id,WRECK=[8,19],BOATAT=[8,17]; // WRECK: the foot of the picture, in tiles. One row lower and the orchard's crowns hide it
const marshStage=()=>!S||!S.cleared||!S.cleared[HOBN]?0:S.flags&&S.flags.hobt!==undefined&&S.turn<nextDawn(S.flags.hobt)?1:2; // 0 as ever, 1 the first tips, 2 sunk
const LOWPOOL=[['pool-low-long',7,13],['pool-low-long',2,14],['pool-low-small',2,17]],LOWMUD=[['mud-1',6.35,13.1],['mud-2',8.6,12.95],['mud-1',3.55,14.15],['mud-2',2.45,17.2],['reeds-down',6,13],['reeds-down',4,15],['reeds-down',1,17]];
const LOWTILE=new Set(['7,13','8,13','2,14','3,14','2,17']);
function hobFell(lines){S.flags.hobt=S.turn;lines.push('<span class="calm">Behind you the marsh lets out a long breath. Something dark is standing in the reeds that was not there before.</span>');setTimeout(()=>sfx('pooldry'),1500);}
function marshDawn(){if(marshStage()!==2||S.flags.hobt===undefined||S.flags.hobn)return '';S.flags.hobn=true;return '<span class="gold">Word from Orrin\'s kiln:</span> the marsh went down in the night. There is a boat in it.';}
function boatCard(){if(S.flags.boat!==undefined)return placeCard('The old boat','The shape of it is still there in the mud, no longer than your hand. The water has not come back for it.');
  S.flags.boat=S.turn;(S.flags.finds=S.flags.finds||{}).boat=S.turn;sfx('secret');gainXp(6);addStir(-3,null,'folk');
  placeCard('The old boat','She must have gone down before anyone in Emberfall was born. A tree has grown up through her since. A coat still hangs on its nail.<br><br>Between the ribs sits another boat, no longer than your hand, cut from a single piece of root. It has been held so much that the wood has gone round. On one side there is a groove, where a thumb went. It is a very small thumb, #.<br><br>All that water. You had thought he was keeping people out of it.<br><br>You take the little boat with you. It should be somewhere dry.<br><br><span class="calm">Somewhere under the lake, something is a little easier in its sleep: Stir −3.</span>');}
BARK.finds.boat=['The marsh has gone down, #. My washing dries now. I do not know why that makes me want to cry.','There was always a boat in that story. I thought they put it in to make it longer.'];
/* -- touching and walking up to them: places.js asks here first -- */
const near2=([c,r],x,y)=>Math.max(Math.abs(c-x),Math.abs(r-y))<=1;
function echoTap(c,r){const w=trailOut();if(w>=0){if(c===BOOTAT[0]&&r===BOOTAT[1])return 'boots';if(SCENEAT[w].some(([x,y])=>x===c&&y===r))return 'scene';}
  return marshStage()===2&&(c===BOATAT[0]&&r===BOATAT[1]||(c===7||c===8)&&r===18)?'boat':'';}
function echoStep(c,r){const w=trailOut();if(w>=0){if(SCENEAT[w].some(p=>near2(p,c,r)))return 'scene';if(echo().seen===undefined&&near2(BOOTAT,c,r))return 'boots';}
  return marshStage()===2&&S.flags.boat===undefined&&near2(BOATAT,c,r)?'boat':'';}

/* The new world: every demigod has a land of its own, with its own ground, and you feel one coming before you stand in front of it.
   ZLOOK: enemy -> [middle c, r, how far it reaches, ground colour, strength, how dark it gets near them]. Looks only; no rule reads this. */
const ZLOOK={vessa:[18,27,8,'214,168,40',.5,.45],hob:[4,15,7,'30,120,104',.62,.5],cinder:[-12,32,6,'74,40,40',.8,.55],brakka:[27,18,7,'70,104,22',.62,.45],aldous:[5,4,7,'70,110,124',.7,.5],skarn:[5,-11,7,'104,112,140',.8,.5],
 rust:[26,5,7,'176,70,30',.62,.45],corve:[-12,20,7,'30,96,72',.66,.5],twin:[43,12,7,'206,192,156',.75,.4],silk:[-10,-8,7,'168,158,178',.82,.55],gorm:[42,28,8,'104,66,28',.72,.5],nhal:[23,-11,7,'130,206,220',.75,.4],oruun:[40,-9,10,'92,54,168',.82,.6]};
const BOSSNEAR=7;
function bossNear(){if(!S||S.L!=='s'&&!isLand(S.L)||S.screen!=='map')return null;let b=null;for(const n of NODES){if(!n.enemy||n.L!==S.L||S.cleared[n.id])continue;const d=Math.hypot(n.c-S.px,n.r-S.pz);if(d<=BOSSNEAR&&(!b||d<b.d))b={n,d,k:1-Math.max(0,d-2)/(BOSSNEAR-2)};}return b;}
let bzone='',bboss=0,bT=0;
function bossBanner(big,small,cls){if(typeof document==='undefined')return;let e=document.getElementById('zban');const v=document.getElementById('view');if(!v)return;if(!e){e=document.createElement('div');e.id='zban';v.appendChild(e);}
  e.innerHTML='<b></b><span></span>';e.firstChild.textContent=big;e.lastChild.textContent=small||'';e.className='';void e.offsetWidth;e.className='on '+(cls||'');clearTimeout(bT);bT=setTimeout(()=>{e.className='';},cls?5200:2600);}
function bossTick(){if(S.screen!=='map'||S.L!=='s'&&!isLand(S.L)){if(bzone&&typeof document!=='undefined'){const e=document.getElementById('zban');if(e)e.className='';}return;}
  const b=bossNear();if(b&&bboss!==b.n.id){bboss=b.n.id;bzone=regionName('s',S.px,S.pz);const e=EN[b.n.enemy],q=(e.say||[]).find(x=>x[0]==='"')||'';bossBanner(e.name,q,'boss');sfx('gong');return;}
  if(!b)bboss=0;if(isLand(S.L)){bzone=S.L;return;}const z=regionName('s',S.px,S.pz);if(z!==bzone){bzone=z;const D=doorNear(S.px,S.pz,8);if(D){bossBanner(z,'A way in stands open.');return;}const n=NODES.find(n=>n.enemy&&n.L==='s'&&regionName('s',n.c,n.r)===z);if(n&&!b)bossBanner(z,S.cleared[n.id]?'It is quiet here now.':'Something lives here.');}}

const zoneOf=(c,r)=>{let b='',bd=1;for(const k in ZLOOK){const z=ZLOOK[k],d=Math.hypot(c-z[0],r-z[1])/(z[2]+.5);if(d<bd){bd=d;b=k;}}return b;};
/* what grows or lies in each land: [name, how often on open ground], and the colour its trees take [colour, strength] */
const ZGROW={vessa:['moth',.05],hob:['wisp',.08],cinder:['ember',.2],brakka:['thorn',.2],aldous:['candle',.12],skarn:['pole',.12],rust:['sword',.17],corve:['reed',.18],twin:['slab',.15],silk:['web',.2],gorm:['root',.2],nhal:['glass',.22],oruun:['eye',.14]};
const ZTREE={cinder:['30,20,24',.78],silk:['206,200,214',.62],nhal:['150,226,240',.62],skarn:['70,74,100',.62],oruun:['96,50,190',.62],aldous:['60,96,112',.5],rust:['150,58,26',.5],twin:['190,176,140',.55],hob:['24,96,84',.45],corve:['24,84,64',.42],gorm:['96,62,26',.4],brakka:['66,96,20',.4]};
/* px art in code: one figure at (x,y) = the middle of its foot; h = 0..1 picks a variant, t = seconds */
function zoneThing(g,k,x,y,h,t){const R=(c,a,b,w,q)=>{g.fillStyle=c;g.fillRect(Math.round(x+a),Math.round(y+b),w,q);},f=h<.5?1:-1,pu=.5+.5*Math.sin(t*2+h*20);
  g.fillStyle='rgba(12,8,14,.35)';g.fillRect(Math.round(x-9),Math.round(y-2),18,3);
  if(k==='glass'){const H=16+Math.round(h*16);for(const [a,w,q] of [[-9,5,H*.55],[-4,8,H],[5,5,H*.7]]){R('#1c4a58',a-1,-q-1,w+2,q+1);R('#7fdcea',a,-q,w,q);R('#e8ffff',a+1,-q,2,q-3);R('#3a9ab0',a+w-2,-q+3,2,q-3);}if(pu>.93)R('#ffffff',-1,-H-2,3,3);}
  else if(k==='sword'){const H=22+Math.round(h*8);R('#2a1a14',-3,-H-1,6,H);R('#b8a898',-2,-H+8,4,H-8);R('#e8dccc',-2,-H+8,1,H-8);R('#8a3a1a',-1,-H*.45,3,5);R('#5a3a20',-7,-H+6,14,3);R('#c07a3a',-7,-H+6,14,1);R('#4a2a18',-1,-H,3,6);if(h>.6){R('#8a2418',3,-H+9,8,9);R('#5e1810',3,-H+16,5,5);}}
  else if(k==='web'){R('#4a4048',-10,-22,2,22);R('#4a4048',9,-18,2,18);g.strokeStyle='rgba(240,236,248,.85)';g.lineWidth=1;g.beginPath();for(let i=0;i<5;i++){g.moveTo(x-9,y-21+i*4);g.quadraticCurveTo(x,y-12+i*3,x+10,y-17+i*3.5);}for(let i=-1;i<2;i++){g.moveTo(x+i*5,y-17);g.lineTo(x+i*5,y-3);}g.stroke();if(h>.5){R('#e6e0ee',-3,-12,7,9);R('#b4aac0',2,-11,2,8);}}
  else if(k==='ember'){R('#1a1214',-8,-9,16,9);R('#33262a',-7,-11,13,4);R('#120c0e',-3,-20-h*8,6,12+h*8);R('#ff7a2a',-5,-6,3,2);R(pu>.5?'#ffd060':'#ff6a1a',1,-8,3,3);R('#ff9a3a',4,-4,2,2);const q=(t*.5+h)%1;g.fillStyle='rgba(255,170,70,'+(1-q)+')';g.fillRect(Math.round(x+Math.sin(q*6+h*9)*5),Math.round(y-12-q*30),2,2);}
  else if(k==='pole'){const H=34+Math.round(h*10);R('#1a1c24',-2,-H,4,H);R('#6a7088',-1,-H,2,H);R('#1a1c24',-9,-H+5,18,3);for(let i=0;i<3;i++){const w=Math.round(Math.sin(t*4+i+h*9)*2);R(['#3a5aa8','#262a3e','#5a7ac8'][i],f>0?2+i*4:-6-i*4,-H+8+w,4,9-i*2);}}
  else if(k==='root'){R('#2e1a0e',-12,-6,24,6);R('#7a4a22',-11,-7,10,5);R('#8e5a2c',-2,-12-h*8,6,12+h*8);R('#5a3418',3,-11-h*8,2,11+h*8);R('#7a4a22',5,-9,7,4);R('#a87038',-10,-7,6,1);if(h>.45){R('#c8602a',-9,-13,8,4);R('#f0d8a8',-6,-9,2,4);}}
  else if(k==='thorn'){for(let i=0;i<4;i++){const a=-10+i*6,q=10+((h*37+i*5)%9);R('#1e2a0c',a-1,-q-1,4,q+1);R('#5a7a1e',a,-q,2,q);R('#d8c060',a+(i%2?2:-2),-q+3,2,1);R('#d8c060',a+(i%2?-2:2),-q+7,2,1);}}
  else if(k==='candle'){R('#3a4248',-8,-5,16,5);R('#76828a',-7,-6,14,2);for(const [a,q] of [[-6,7],[-1,12],[4,8]]){R('#d8ccb0',a,-5-q,3,q);R('#8a7e68',a+2,-5-q,1,q);R(pu>.4?'#ffd878':'#ffb048',a,-8-q,3,3);}g.fillStyle='rgba(255,200,110,.13)';g.beginPath();g.arc(x,y-16,16+pu*2,0,7);g.fill();}
  else if(k==='slab'){const H=14+Math.round(h*18);for(const a of [-9,2]){R('#4a4234',a-1,-H-1,9,H+1);R('#c8b890',a,-H,7,H);R('#ece0bc',a,-H,7,2);R('#8a7c5c',a+5,-H+2,2,H-2);}R('#ffb040',-1,-H*.6,2,3);}
  else if(k==='reed'){for(let i=0;i<5;i++){const a=-9+i*4,q=15+((h*31+i*7)%11),w=Math.round(Math.sin(t*1.5+i+h*9));R('#1c4a34',a+w,-q,2,q);if(i%2){R('#6a4222',a-1+w,-q-6,4,8);}}}
  else if(k==='wisp'){const Y=-14+Math.sin(t*1.6+h*9)*4;g.fillStyle='rgba(110,255,214,'+(.12+pu*.12)+')';g.beginPath();g.arc(x,y+Y,12,0,7);g.fill();R('#bafff0',-2,Y-2,4,4);}
  else if(k==='moth'){R('#5a3a1a',-1,-28,3,28);R('#3a2410',-6,-30,13,3);R('#2a1a10',-5,-26,10,11);R(pu>.3?'#ffd070':'#ffb848',-3,-24,6,7);g.fillStyle='rgba(255,196,90,.16)';g.beginPath();g.arc(x,y-20,20,0,7);g.fill();for(let i=0;i<2;i++){const q=t*2+i*3+h*9;R('#ffe8b0',Math.cos(q)*13,-21+Math.sin(q*1.3)*8,3,2);}}
  else if(k==='eye'){const o=Math.sin(t*.7+h*20)>-.6;R('#2a1450',-9,-10,18,10);R('#5a34a0',-8,-12,16,10);R('#7a50c8',-6,-13,12,2);if(o){R('#f0e4ff',-5,-9,10,5);R('#1a0a30',-1,-9,3,5);}else R('#2a1450',-5,-7,10,1);}}

/* Topic 002 (ChatGPT, 27 Dec 2026; approved by the director): the lands redrawn, one sheet px/lands002.png. Looks only: no rule, tile or save reads this.
   L2S: name -> [x, y, width of ONE frame, height, foot x, foot y, frames, ms, still frame]. L2P: the light, shade and air of each land.
   Drawn by px.js; until the sheet is there, everything falls back to the older drawings (bosses.js, lands.js). */
const L2S={"paint/glass-fields":[2,2,432,720,0,0],"paint/glass-cathedral":[438,2,432,720,0,0],"glass/cathedral":[874,2,384,352,192,342],"glass/windows":[1262,2,384,210,192,210],"land/vessa/ground-1":[1298,1686,32,32,0,0],"land/vessa/ground-2":[1334,1686,32,32,0,0],"land/vessa/ground-3":[1370,1686,32,32,0,0],"land/vessa/ground-4":[1406,1686,32,32,0,0],"land/vessa/ground-outer":[1410,1002,96,96,0,0],"land/vessa/ground-inner":[1070,1118,64,64,0,0],"land/vessa/landmark":[170,726,160,128,80,128],"land/vessa/tree-1":[330,870,96,112,48,112],"land/vessa/tree-2":[430,870,96,112,48,112],"land/vessa/prop-1":[1470,1626,32,48,16,48],"land/vessa/prop-2":[1506,1626,32,48,16,48],"land/vessa/prop-3":[1542,1626,32,48,16,48],"land/vessa/prop-4":[1578,1626,32,48,16,48],"land/hob/ground-1":[1442,1686,32,32,0,0],"land/hob/ground-2":[1478,1686,32,32,0,0],"land/hob/ground-3":[1514,1686,32,32,0,0],"land/hob/ground-4":[1550,1686,32,32,0,0],"land/hob/ground-outer":[1510,1002,96,96,0,0],"land/hob/ground-inner":[1138,1118,64,64,0,0],"land/hob/landmark":[334,726,160,128,80,128],"land/hob/tree-1":[530,870,96,112,48,112],"land/hob/tree-2":[630,870,96,112,48,112],"land/hob/prop-1":[1614,1626,32,48,16,48],"land/hob/prop-2":[1650,1626,32,48,16,48],"land/hob/prop-3":[1686,1626,32,48,16,48],"land/hob/prop-4":[1722,1626,32,48,16,48],"land/cinder/ground-1":[1586,1686,32,32,0,0],"land/cinder/ground-2":[1622,1686,32,32,0,0],"land/cinder/ground-3":[1658,1686,32,32,0,0],"land/cinder/ground-4":[1694,1686,32,32,0,0],"land/cinder/ground-outer":[1610,1002,96,96,0,0],"land/cinder/ground-inner":[1206,1118,64,64,0,0],"land/cinder/landmark":[498,726,160,128,80,128],"land/cinder/tree-1":[730,870,96,112,48,112],"land/cinder/tree-2":[830,870,96,112,48,112],"land/cinder/prop-1":[1758,1626,32,48,16,48],"land/cinder/prop-2":[1794,1626,32,48,16,48],"land/cinder/prop-3":[1830,1626,32,48,16,48],"land/cinder/prop-4":[1866,1626,32,48,16,48],"land/corve/ground-1":[1730,1686,32,32,0,0],"land/corve/ground-2":[1766,1686,32,32,0,0],"land/corve/ground-3":[1802,1686,32,32,0,0],"land/corve/ground-4":[1838,1686,32,32,0,0],"land/corve/ground-outer":[1710,1002,96,96,0,0],"land/corve/ground-inner":[1274,1118,64,64,0,0],"land/corve/landmark":[662,726,160,128,80,128],"land/corve/tree-1":[930,870,96,112,48,112],"land/corve/tree-2":[1030,870,96,112,48,112],"land/corve/prop-1":[1902,1626,32,48,16,48],"land/corve/prop-2":[1938,1626,32,48,16,48],"land/corve/prop-3":[1974,1626,32,48,16,48],"land/corve/prop-4":[2010,1626,32,48,16,48],"land/aldous/ground-1":[1874,1686,32,32,0,0],"land/aldous/ground-2":[1910,1686,32,32,0,0],"land/aldous/ground-3":[1946,1686,32,32,0,0],"land/aldous/ground-4":[1982,1686,32,32,0,0],"land/aldous/ground-outer":[1810,1002,96,96,0,0],"land/aldous/ground-inner":[1342,1118,64,64,0,0],"land/aldous/landmark":[826,726,160,128,80,128],"land/aldous/tree-1":[1130,870,96,112,48,112],"land/aldous/tree-2":[1230,870,96,112,48,112],"land/aldous/prop-1":[2,1686,32,48,16,48],"land/aldous/prop-2":[38,1686,32,48,16,48],"land/aldous/prop-3":[74,1686,32,48,16,48],"land/aldous/prop-4":[110,1686,32,48,16,48],"land/silk/ground-1":[2,1738,32,32,0,0],"land/silk/ground-2":[38,1738,32,32,0,0],"land/silk/ground-3":[74,1738,32,32,0,0],"land/silk/ground-4":[110,1738,32,32,0,0],"land/silk/ground-outer":[1910,1002,96,96,0,0],"land/silk/ground-inner":[1410,1118,64,64,0,0],"land/silk/landmark":[990,726,160,128,80,128],"land/silk/tree-1":[1330,870,96,112,48,112],"land/silk/tree-2":[1430,870,96,112,48,112],"land/silk/prop-1":[146,1686,32,48,16,48],"land/silk/prop-2":[182,1686,32,48,16,48],"land/silk/prop-3":[218,1686,32,48,16,48],"land/silk/prop-4":[254,1686,32,48,16,48],"land/skarn/ground-1":[146,1738,32,32,0,0],"land/skarn/ground-2":[182,1738,32,32,0,0],"land/skarn/ground-3":[218,1738,32,32,0,0],"land/skarn/ground-4":[254,1738,32,32,0,0],"land/skarn/ground-outer":[2,1118,96,96,0,0],"land/skarn/ground-inner":[1478,1118,64,64,0,0],"land/skarn/landmark":[1154,726,160,128,80,128],"land/skarn/tree-1":[1530,870,96,112,48,112],"land/skarn/tree-2":[1630,870,96,112,48,112],"land/skarn/prop-1":[290,1686,32,48,16,48],"land/skarn/prop-2":[326,1686,32,48,16,48],"land/skarn/prop-3":[362,1686,32,48,16,48],"land/skarn/prop-4":[398,1686,32,48,16,48],"land/nhal/ground-1":[290,1738,32,32,0,0],"land/nhal/ground-2":[326,1738,32,32,0,0],"land/nhal/ground-3":[362,1738,32,32,0,0],"land/nhal/ground-4":[398,1738,32,32,0,0],"land/nhal/ground-outer":[102,1118,96,96,0,0],"land/nhal/ground-inner":[1546,1118,64,64,0,0],"land/nhal/landmark":[1318,726,160,128,80,128],"land/nhal/tree-1":[1730,870,96,112,48,112],"land/nhal/tree-2":[1830,870,96,112,48,112],"land/nhal/prop-1":[434,1686,32,48,16,48],"land/nhal/prop-2":[470,1686,32,48,16,48],"land/nhal/prop-3":[506,1686,32,48,16,48],"land/nhal/prop-4":[542,1686,32,48,16,48],"land/rust/ground-1":[434,1738,32,32,0,0],"land/rust/ground-2":[470,1738,32,32,0,0],"land/rust/ground-3":[506,1738,32,32,0,0],"land/rust/ground-4":[542,1738,32,32,0,0],"land/rust/ground-outer":[202,1118,96,96,0,0],"land/rust/ground-inner":[1614,1118,64,64,0,0],"land/rust/landmark":[1482,726,160,128,80,128],"land/rust/tree-1":[1930,870,96,112,48,112],"land/rust/tree-2":[2,1002,96,112,48,112],"land/rust/prop-1":[578,1686,32,48,16,48],"land/rust/prop-2":[614,1686,32,48,16,48],"land/rust/prop-3":[650,1686,32,48,16,48],"land/rust/prop-4":[686,1686,32,48,16,48],"land/brakka/ground-1":[578,1738,32,32,0,0],"land/brakka/ground-2":[614,1738,32,32,0,0],"land/brakka/ground-3":[650,1738,32,32,0,0],"land/brakka/ground-4":[686,1738,32,32,0,0],"land/brakka/ground-outer":[302,1118,96,96,0,0],"land/brakka/ground-inner":[1682,1118,64,64,0,0],"land/brakka/landmark":[1646,726,160,128,80,128],"land/brakka/tree-1":[102,1002,96,112,48,112],"land/brakka/tree-2":[202,1002,96,112,48,112],"land/brakka/prop-1":[722,1686,32,48,16,48],"land/brakka/prop-2":[758,1686,32,48,16,48],"land/brakka/prop-3":[794,1686,32,48,16,48],"land/brakka/prop-4":[830,1686,32,48,16,48],"land/twin/ground-1":[722,1738,32,32,0,0],"land/twin/ground-2":[758,1738,32,32,0,0],"land/twin/ground-3":[794,1738,32,32,0,0],"land/twin/ground-4":[830,1738,32,32,0,0],"land/twin/ground-outer":[402,1118,96,96,0,0],"land/twin/ground-inner":[1750,1118,64,64,0,0],"land/twin/landmark":[1810,726,160,128,80,128],"land/twin/tree-1":[302,1002,96,112,48,112],"land/twin/tree-2":[402,1002,96,112,48,112],"land/twin/prop-1":[866,1686,32,48,16,48],"land/twin/prop-2":[902,1686,32,48,16,48],"land/twin/prop-3":[938,1686,32,48,16,48],"land/twin/prop-4":[974,1686,32,48,16,48],"land/gorm/ground-1":[866,1738,32,32,0,0],"land/gorm/ground-2":[902,1738,32,32,0,0],"land/gorm/ground-3":[938,1738,32,32,0,0],"land/gorm/ground-4":[974,1738,32,32,0,0],"land/gorm/ground-outer":[502,1118,96,96,0,0],"land/gorm/ground-inner":[1818,1118,64,64,0,0],"land/gorm/landmark":[2,870,160,128,80,128],"land/gorm/tree-1":[502,1002,96,112,48,112],"land/gorm/tree-2":[602,1002,96,112,48,112],"land/gorm/prop-1":[1010,1686,32,48,16,48],"land/gorm/prop-2":[1046,1686,32,48,16,48],"land/gorm/prop-3":[1082,1686,32,48,16,48],"land/gorm/prop-4":[1118,1686,32,48,16,48],"land/oruun/ground-1":[1010,1738,32,32,0,0],"land/oruun/ground-2":[1046,1738,32,32,0,0],"land/oruun/ground-3":[1082,1738,32,32,0,0],"land/oruun/ground-4":[1118,1738,32,32,0,0],"land/oruun/ground-outer":[602,1118,96,96,0,0],"land/oruun/ground-inner":[1886,1118,64,64,0,0],"land/oruun/landmark":[166,870,160,128,80,128],"land/oruun/tree-1":[702,1002,96,112,48,112],"land/oruun/tree-2":[802,1002,96,112,48,112],"land/oruun/prop-1":[1154,1686,32,48,16,48],"land/oruun/prop-2":[1190,1686,32,48,16,48],"land/oruun/prop-3":[1226,1686,32,48,16,48],"land/oruun/prop-4":[1262,1686,32,48,16,48],"air/vessa":[2,1218,64,64,32,32,8,124,3],"air/hob":[518,1218,64,64,32,32,8,190,3],"air/cinder":[1034,1218,64,64,32,32,8,115,3],"air/corve":[2,1286,64,64,32,32,8,180,3],"air/aldous":[518,1286,64,64,32,32,8,132,3],"air/silk":[1034,1286,64,64,32,32,8,195,3],"air/skarn":[2,1354,64,64,32,32,8,125,3],"air/rust":[518,1354,64,64,32,32,8,124,3],"air/brakka":[1034,1354,64,64,32,32,8,184,3],"air/twin":[2,1422,64,64,32,32,8,210,3],"air/gorm":[518,1422,64,64,32,32,8,190,3],"air/oruun":[1034,1422,64,64,32,32,8,225,3],"air/gate":[2,1490,64,64,32,32,8,164,3],"air/fields":[518,1490,64,64,32,32,8,162,3],"air/front":[1034,1490,64,64,32,32,8,200,3],"air/hall":[2,1558,64,64,32,32,8,190,3],"detail/vessa/0":[1154,1738,32,32,0,0],"detail/vessa/1":[1190,1738,32,32,0,0],"detail/vessa/2":[1226,1738,32,32,0,0],"detail/hob/0":[1262,1738,32,32,0,0],"detail/hob/1":[1298,1738,32,32,0,0],"detail/hob/2":[1334,1738,32,32,0,0],"detail/cinder/0":[1370,1738,32,32,0,0],"detail/cinder/1":[1406,1738,32,32,0,0],"detail/cinder/2":[1442,1738,32,32,0,0],"detail/corve/0":[1478,1738,32,32,0,0],"detail/corve/1":[1514,1738,32,32,0,0],"detail/corve/2":[1550,1738,32,32,0,0],"detail/aldous/0":[1586,1738,32,32,0,0],"detail/aldous/1":[1622,1738,32,32,0,0],"detail/aldous/2":[1658,1738,32,32,0,0],"detail/silk/0":[1694,1738,32,32,0,0],"detail/silk/1":[1730,1738,32,32,0,0],"detail/silk/2":[1766,1738,32,32,0,0],"detail/skarn/0":[1802,1738,32,32,0,0],"detail/skarn/1":[1838,1738,32,32,0,0],"detail/skarn/2":[1874,1738,32,32,0,0],"detail/rust/0":[1910,1738,32,32,0,0],"detail/rust/1":[1946,1738,32,32,0,0],"detail/rust/2":[1982,1738,32,32,0,0],"detail/brakka/0":[2,1774,32,32,0,0],"detail/brakka/1":[38,1774,32,32,0,0],"detail/brakka/2":[74,1774,32,32,0,0],"detail/twin/0":[110,1774,32,32,0,0],"detail/twin/1":[146,1774,32,32,0,0],"detail/twin/2":[182,1774,32,32,0,0],"detail/gorm/0":[218,1774,32,32,0,0],"detail/gorm/1":[254,1774,32,32,0,0],"detail/gorm/2":[290,1774,32,32,0,0],"detail/oruun/0":[326,1774,32,32,0,0],"detail/oruun/1":[362,1774,32,32,0,0],"detail/oruun/2":[398,1774,32,32,0,0],"detail/gate/0":[434,1774,32,32,0,0],"detail/gate/1":[470,1774,32,32,0,0],"detail/gate/2":[506,1774,32,32,0,0],"detail/fields/0":[542,1774,32,32,0,0],"detail/fields/1":[578,1774,32,32,0,0],"detail/fields/2":[614,1774,32,32,0,0],"detail/front/0":[650,1774,32,32,0,0],"detail/front/1":[686,1774,32,32,0,0],"detail/front/2":[722,1774,32,32,0,0],"detail/hall/0":[758,1774,32,32,0,0],"detail/hall/1":[794,1774,32,32,0,0],"detail/hall/2":[830,1774,32,32,0,0],"feature/vessa":[702,1118,64,92,32,88],"feature/hob":[586,1558,64,56,32,52],"feature/cinder":[902,1002,80,112,40,108],"feature/corve":[854,1118,80,76,40,72],"feature/aldous":[1134,1002,96,108,48,104],"feature/silk":[986,1002,144,112,72,108],"feature/skarn":[1334,1002,72,100,36,96],"feature/rust":[770,1118,80,84,40,80],"feature/brakka":[1354,1626,112,54,56,50],"feature/twin":[1234,1002,96,104,48,100],"feature/gorm":[938,1118,128,72,64,68],"feature/oruun":[518,1558,64,64,32,60],"glass/pillar":[1650,2,48,164,24,158],"glass/gate":[1702,2,128,148,64,142],"glass/crystal-1":[1834,2,80,140,40,132],"glass/crystal-2":[1918,2,80,140,40,132],"glass/crystal-3":[2,726,80,140,40,132],"glass/crystal-4":[86,726,80,140,40,132],"small/vessa/moth-1":[654,1558,48,56,24,52],"small/vessa/moth-2":[706,1558,48,56,24,52],"small/vessa/moth-3":[758,1558,48,56,24,52],"small/vessa/moth-4":[810,1558,48,56,24,52],"small/hob/wisp-1":[862,1558,48,56,24,52],"small/hob/wisp-2":[914,1558,48,56,24,52],"small/hob/wisp-3":[966,1558,48,56,24,52],"small/hob/wisp-4":[1018,1558,48,56,24,52],"small/cinder/ember-1":[1070,1558,48,56,24,52],"small/cinder/ember-2":[1122,1558,48,56,24,52],"small/cinder/ember-3":[1174,1558,48,56,24,52],"small/cinder/ember-4":[1226,1558,48,56,24,52],"small/brakka/thorn-1":[1278,1558,48,56,24,52],"small/brakka/thorn-2":[1330,1558,48,56,24,52],"small/brakka/thorn-3":[1382,1558,48,56,24,52],"small/brakka/thorn-4":[1434,1558,48,56,24,52],"small/aldous/candle-1":[1486,1558,48,56,24,52],"small/aldous/candle-2":[1538,1558,48,56,24,52],"small/aldous/candle-3":[1590,1558,48,56,24,52],"small/aldous/candle-4":[1642,1558,48,56,24,52],"small/skarn/pole-1":[1694,1558,48,56,24,52],"small/skarn/pole-2":[1746,1558,48,56,24,52],"small/skarn/pole-3":[1798,1558,48,56,24,52],"small/skarn/pole-4":[1850,1558,48,56,24,52],"small/rust/sword-1":[1902,1558,48,56,24,52],"small/rust/sword-2":[1954,1558,48,56,24,52],"small/rust/sword-3":[2,1626,48,56,24,52],"small/rust/sword-4":[54,1626,48,56,24,52],"small/corve/reed-1":[106,1626,48,56,24,52],"small/corve/reed-2":[158,1626,48,56,24,52],"small/corve/reed-3":[210,1626,48,56,24,52],"small/corve/reed-4":[262,1626,48,56,24,52],"small/twin/slab-1":[314,1626,48,56,24,52],"small/twin/slab-2":[366,1626,48,56,24,52],"small/twin/slab-3":[418,1626,48,56,24,52],"small/twin/slab-4":[470,1626,48,56,24,52],"small/silk/web-1":[522,1626,48,56,24,52],"small/silk/web-2":[574,1626,48,56,24,52],"small/silk/web-3":[626,1626,48,56,24,52],"small/silk/web-4":[678,1626,48,56,24,52],"small/gorm/root-1":[730,1626,48,56,24,52],"small/gorm/root-2":[782,1626,48,56,24,52],"small/gorm/root-3":[834,1626,48,56,24,52],"small/gorm/root-4":[886,1626,48,56,24,52],"small/nhal/glass-1":[938,1626,48,56,24,52],"small/nhal/glass-2":[990,1626,48,56,24,52],"small/nhal/glass-3":[1042,1626,48,56,24,52],"small/nhal/glass-4":[1094,1626,48,56,24,52],"small/oruun/eye-1":[1146,1626,48,56,24,52],"small/oruun/eye-2":[1198,1626,48,56,24,52],"small/oruun/eye-3":[1250,1626,48,56,24,52],"small/oruun/eye-4":[1302,1626,48,56,24,52]};
const L2P={"vessa":{"effect":"moths","light":"#ffce68","shade":"#9c601b","radius":43,"night_alpha":0.26},"hob":{"effect":"rings","light":"#84dac3","shade":"#16413d","radius":24,"night_alpha":0.09},"cinder":{"effect":"cinders","light":"#ff823d","shade":"#542a30","radius":27,"night_alpha":0.19},"corve":{"effect":"leaves","light":"#edba68","shade":"#484f28","radius":19,"night_alpha":0.05},"aldous":{"effect":"flames","light":"#ffc376","shade":"#414454","radius":29,"night_alpha":0.22},"silk":{"effect":"dew","light":"#f6dbff","shade":"#48314a","radius":18,"night_alpha":0.07},"skarn":{"effect":"feathers","light":"#9eb8ff","shade":"#303654","radius":21,"night_alpha":0.05},"rust":{"effect":"sparks","light":"#f4a05f","shade":"#722d21","radius":14,"night_alpha":0.07},"brakka":{"effect":"petals","light":"#db4861","shade":"#223a24","radius":16,"night_alpha":0.05},"twin":{"effect":"dust","light":"#ffe9ba","shade":"#835739","radius":19,"night_alpha":0.04},"gorm":{"effect":"spores","light":"#f7be6d","shade":"#4a291f","radius":22,"night_alpha":0.11},"oruun":{"effect":"stars","light":"#dc94ff","shade":"#291554","radius":32,"night_alpha":0.14},"gate":{"effect":"reflection","light":"#94ffff","shade":"#193852","radius":49,"night_alpha":0.21},"fields":{"effect":"glints","light":"#87eeff","shade":"#285578","radius":22,"night_alpha":0.11},"front":{"effect":"rose","light":"#fda0eb","shade":"#142650","radius":58,"night_alpha":0.26},"hall":{"effect":"reflection","light":"#ccaaff","shade":"#221745","radius":50,"night_alpha":0.18}};
let ART2=null; // set by px.js once the sheet is decoded
/* ChatGPT's helper, reviewed and fitted to the compact table. weights/ground run only while the ground is painted. */
function makeArt2(img){const clamp=x=>Math.max(0,Math.min(1,x));
  function spr(g,k,x,y,t,still,seed,op,flip){const s=L2S[k];if(!s)return false;const n=s[6]||1,i=still||n===1?s[8]||0:Math.floor((t||0)*1000/s[7]+(seed||0)*n)%n,a=g.globalAlpha,X=Math.round(x),Y=Math.round(y);
    if(op!==undefined)g.globalAlpha=a*clamp(op);if(flip){g.save();g.translate(X,0);g.scale(-1,1);g.drawImage(img,s[0]+s[2]*i,s[1],s[2],s[3],-s[4],Y-s[5],s[2],s[3]);g.restore();}else g.drawImage(img,s[0]+s[2]*i,s[1],s[2],s[3],X-s[4],Y-s[5],s[2],s[3]);g.globalAlpha=a;return true;}
  function weights(zone,c,r){const m=new Map();for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const k=zone(c+i,r+j)||'',w=(3-Math.abs(i))*(3-Math.abs(j))/81;m.set(k,(m.get(k)||0)+w);}return [...m].sort((a,b)=>b[1]-a[1]);}
  const gk=id=>id==='fields'||id==='front'||id==='gate'?'nhal':id;
  function ground(g,W,c,r,x,y){const k=(Math.imul(c,73856093)^Math.imul(r,19349663))>>>0;let sum=W.reduce((v,[id,w])=>v+(L2P[id]?0:w),0);for(const [id,w] of W)if(L2P[id]){sum+=w;spr(g,'land/'+gk(id)+'/ground-'+(1+k%4),x,y,0,true,0,w/sum);}}
  function light(g,id,x,y,t,seed,nk,still){const a=L2P[id],v=g.globalAlpha,R=a.radius;g.globalAlpha=v*a.night_alpha*(.28+.72*clamp(nk))*(still?1:.92+.08*Math.sin(2*t+seed*6.28));const G=g.createRadialGradient(x,y,0,x,y,R);G.addColorStop(0,a.light);G.addColorStop(1,a.light+'00');g.fillStyle=G;g.fillRect(x-R,y-R,2*R,2*R);g.globalAlpha=v;}
  let tint={};function air(g,id,w,h,dt,nk,snap){if(snap)tint={[id]:1};const b=1-Math.exp(-Math.max(0,dt)/.34),v=g.globalAlpha;if(!(id in tint))tint[id]=0;for(const k in tint){const q=tint[k]+=((k===id?1:0)-tint[k])*b;if(q<.001&&k!==id){delete tint[k];continue;}if(L2P[k]){g.globalAlpha=v*q*(.045+.045*clamp(nk));g.fillStyle=L2P[k].shade;g.fillRect(0,0,w,h);}}g.globalAlpha=v;}
  return {img,spr,weights,ground,light,air};}
/* which land's art a tile takes: the surface by zone (the gate of glass has its own), the lands behind doors by where you are in them */
const zoneArt=(L,c,r)=>{if(L==='s'){const z=zoneOf(c,r);return z==='nhal'?'gate':z;}if(!LANDS[L])return '';return LANDS[L].hall?'hall':r<5?'front':'fields';};
/* the large pieces, set by hand on tiles that block already or beside them, never within two tiles beside a boss or four in front.
   'c,r' (surface) -> [piece, flipped, dx in pixels] ; 0: the thing that stood there makes room for the piece beside it */
const F2={'15,31':['vessa'],'15,27':['vessa',1],'22,21':['L:vessa'],
 '1,13':['hob'],'9,13':['hob',1],'9,18':['hob'],
 '-14,28':['cinder'],'-5,28':['cinder',1],'-13,25':['cinder',1],
 '-6,21':['corve'],'-4,20':['P:land/corve/prop-3'],'-5,23':['P:land/corve/prop-2',1],'-10,15':['S:small/corve/reed-1'],'-6,18':['S:small/corve/reed-2'],'-15,25':['S:small/corve/reed-1',1],'2,8':['aldous'],'8,8':['aldous',1],
 '-4,-14':['silk'],'-5,-14':0,'-3,-14':0,'-4,-13':['S:small/silk/web-4'],'-13,-12':['silk'],'-14,-12':0,
 '1,-14':['skarn'],'-1,-9':['skarn',1],'12,-13':['skarn'],
 '19,2':['rust'],'29,7':['rust',1],'18,7':['rust'],
 '23,14':['brakka'],'30,14':['brakka',1],'23,21':['brakka',1],'31,21':['brakka'],
 '37,13':['twin'],'47,14':['twin',1],'45,7':['twin'],
 '36,24':['gorm'],'46,24':['gorm',1],'46,32':['gorm'],'36,32':['gorm',1],'40,35':['L:gorm',0,16],
 '33,-6':['oruun'],'47,-6':['oruun',1]};
const SMALL2={vessa:'moth',hob:'wisp',cinder:'ember',brakka:'thorn',aldous:'candle',skarn:'pole',rust:'sword',corve:'reed',twin:'slab',silk:'web',gorm:'root',nhal:'glass',oruun:'eye'};
const LIFT2={vessa:52,hob:18,cinder:46,corve:42,aldous:26,silk:60,skarn:66,rust:34,brakka:30,twin:20,gorm:42,oruun:30,fields:60}; // how high above the foot a piece's light and air sit
const BOSS2={};NODES.forEach(n=>{if(n.enemy&&n.L==='s')BOSS2[n.enemy]=[n.c,n.r];});BOSS2.nhal=[23,-11];
const nearBoss2=(z,c,r)=>{const b=BOSS2[z==='gate'?'nhal':z];return !!b&&Math.abs(c-b[0])<=2&&r-b[1]>=-4&&r-b[1]<=4;};
/* the glass pieces: true when drawn */
function land2(g,p,x,y,pu){const k=p.k;
  if(k==='crystal'){g.fillStyle='rgba(6,20,28,.4)';g.beginPath();g.ellipse(x,y+2,26,6,0,0,7);g.fill();ART2.spr(g,'glass/crystal-'+(1+Math.floor(p.h*4)),x,y+4,0,true,0,1,(p.c+p.r)&1);return true;}
  if(k==='glassgate'){ART2.spr(g,'glass/gate',x,y+4,0,true);return true;}
  if(k==='cathedral'){ART2.spr(g,'glass/cathedral',x,y,0,true);g.save();g.globalCompositeOperation='lighter';const G=g.createRadialGradient(x,y-34,0,x,y-34,80);G.addColorStop(0,'rgba(255,220,150,'+(.22+.1*pu).toFixed(2)+')');G.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=G;g.fillRect(x-80,y-114,160,160);g.restore();return true;}
  if(k==='pillar'){g.fillStyle='rgba(4,12,20,.45)';g.beginPath();g.ellipse(x,y+1,20,6,0,0,7);g.fill();ART2.spr(g,'glass/pillar',x,y+4,0,true);return true;}
  if(k==='windows'){ART2.spr(g,'glass/windows',x,y,0,true);return true;}
  return false;}

/* ---------- v0.35 (weekly review 3, plan item 6; answer 64): every skill, weapon and piece of gear says which class it suits ----------
   A small pill after the name in the Kit and at the smith: the class colour from the talent web, a star when it suits your own class.
   Weapons and skills go by their style (melee Warrior, ranged Ranger, magic Mage). Gear goes by the one style it strengthens; bridge gear
   (cb) names its bridge class (Rogue, Battlemage, Sentinel) and is yours when your class is one of its two corners; a set goes by its owner
   (the Huntsman's set is the Ranger's, answer 76). Gear that strengthens no one style says "Any class". Loaded after finds.js. */
const STYLECLS={melee:'warrior',ranged:'ranger',magic:'mage'},CLSREG={warrior:'might',ranger:'craft',mage:'arcana'},SETCLS={hunt:'ranger'};
function suitOf(o){if(!o||o.any)return null;
  if(o.side){const R=REGION[o.side],own=Object.keys(CLSREG).find(k=>CLSREG[k]===o.side);return own?{k:own,name:CLASS[own].name,col:R.col}:{k:o.side,name:R.cls,col:R.col,pair:R.pair};}
  if(o.cb){const t=TALENT[Object.keys(o.cb)[0]],R=t&&REGION[t.path];return R?{k:t.path,name:R.cls,col:R.col,pair:R.pair}:null;}
  let ck=o.cls||o.set&&SETCLS[o.set];
  if(!ck){let st=o.style||null;if(!st){const b=Object.keys(o.bonus||{}).concat(o.ring?[o.ring]:[]);st=b.length===1?b[0]:o.pot&&!b.length?'magic':null;}ck=st&&STYLECLS[st];}
  if(!ck)return null;const R=REGION[CLSREG[ck]];return {k:ck,name:CLASS[ck].name,col:R.col};}
const suitMine=s=>!!s&&!!S.cls&&(s.k===S.cls||(!!s.pair&&s.pair.includes(CLSREG[S.cls])));
const suitPill=o=>{const s=suitOf(o);if(!s)return ' <i class="suit any">Any class</i>';const m=suitMine(s);return ` <i class="suit${m?' mine':''}" style="--sc:${s.col}">${m?'★ ':''}${s.name}</i>`;};

/* ---------- v0.40 (the director, 22 Dec, answers 98 to 101): CLASS SPECIALS, the Warrior first: HEAVY ----------
   Each class gets its own special whatever weapon it holds, on a cooldown like the demigod skills (no new bar). The Warrior's is a heavy
   blow: a longer wind-up (a gold "heavy" tag and a rising rumble on the hero), then a strike with the weapon in hand at ×1.6 that goes
   straight through bracing and makes the foe reel (1 tile less on its next move). It carries the damage type of that weapon (answer 101).
   The price: you put everything into it, so you are off balance: the foe's next blow on you lands +25% (a red "off balance!" tag).
   Use it when its next move is small, when it is stunned or held, or from a distance it cannot close. Ready again 3 turns later.
   The Ranger's archer skills and the Mage's area spells come in the next runs (one class a run). */
const HEAVY={cls:'warrior',cd:3,mult:1.6,open:1.25};
const heavyOk=()=>{const c=S.c;return !!c&&moveNow()==='might'&&!(c.cd.heavy>0)&&!(c.webbed>0)&&!!S.wield[S.style];};
const heavyM=()=>S.c&&S.c.hv?HEAVY.mult*(1+gx('move')):S.c&&S.c.pn?PIN.mult*(1+gx('move')):S.c&&S.c.bt?BURST.mult*(hasT('arcanak1')?.67:1)*(1+gx('move')):1; // v0.50: the Ranger's pinning shot is lighter
const heavyEst=()=>{const c=S.c;if(!c)return 0;const b=c.brace;c.brace=0;const e=Math.round(strikeEst()*HEAVY.mult*(1+gx('move')));c.brace=b;return e;};
function heavyUp(){const c=S.c;c.cd.heavy=HEAVY.cd+1-(ksOn('grip')?1:0);c.offb=1;fx('mark','hero','heavyup');fxT+=380;
  if(c.brace>0){c.brace=0;c.log.push('<span class="gold">Heavy:</span> it goes straight through its guard.');}}
function heavyAfter(){const c=S.c;if(!c||!c.hv)return;c.hv=0;
  if(!c.veilMiss&&c.hp>0&&!(c.slow>0)){const y=ksOn('yoke');c.slow=y?2:1;fxT+=200;fx('mark','foe','reels');c.log.push(y?'It reels: 1 tile less on each of its next two moves.':'It reels: 1 tile less next move.');}}
function offbHit(d){const c=S.c;if(!c||!c.offb||d<=0)return d;c.offb=0;const n=Math.ceil(d*HEAVY.open);fx('mark','hero','offbal');fxT+=160;c.log.push('<span class="bad">Off balance:</span> +'+(n-d)+'.');return n;}
function heavyBtn(){const c=S.c;if(!c||moveNow()!=='might'||!S.wield[S.style])return '';const cd=c.cd.heavy>0,why=canHit('strike'),ap=why&&!cd?approachTile('strike'):-1; // out of reach, it steps in first, like Strike
  return btn('heavy','',ap>=0?'Step in, Heavy':'Heavy',c.webbed>0?'Bound by silk':cd?'Ready in '+c.cd.heavy:why&&ap<0?'Out of reach':(ap>=0?'Then a':'A')+'bout '+heavyEst()+', it reels. You: off balance','k hv',cd||(!!why&&ap<0)||c.webbed>0,window.ART&&ART.map.i_heavy?'i_heavy':'i_hammer');}

/* ---------- v0.50 (the director, 22 Dec, answers 98 to 101): CLASS SPECIALS, the Ranger: PINNING SHOT ----------
   The Ranger's way is distance: Aim, Deadeye from 4 tiles, stepping back. Its special keeps that distance: a shot (or a hooked cut, or a
   binding bolt, with whatever weapon is in hand) at its feet. A short draw (a green "pin…" tag and a creak of the string), then a
   blow (×0.8 until v0.84) in that weapon's damage type, and the foe is PINNED: it cannot take a single step on its next move. If it can already reach
   you it still swings, so the skill is in the timing: pin it while it still has to walk to you, then step back or shoot again.
   An Opening (Aim, Deadeye) adds to it as to any shot. Ready again 3 turns later. No new bar; the "Pinned" chip and the arrow in the
   ground show it in every view. */
/* v0.85 (the director, 27 Dec, 13:08): the Ranger's special was the weakest of the three. Now ×2 (was ×0.8); you spring back up to 3 tiles, so a
   pinned foe cannot reach you; your next blow on pinned prey is an Opening worth +100% instead of +50% (never on top of another Opening); and an
   arrow that pins finds the crack in stone (no halving). One button, the Ranger's alone. */
const PIN={cls:'ranger',cd:3,mult:2,leap:3,prey:2};
const crackM=(st,ty)=>S.c&&S.c.pn&&st==='ranged'&&ty==='arrow'&&fbody()==='stone'?1/bodyMult(ty,'stone'):1;
/* where the leap ends: the free tile, at most PIN.leap steps away, that is furthest from the foe but still in range of the bow or rod in hand; ground with something on it is left alone */
function leapTo(n0){const c=S.c,LP=n0||(hasT('craftk0')?5:PIN.leap),far=S.style==='melee'?99:RANGE[S.style][1];let b=null,bd=dist();const q=[[c.hx,c.hz,0]],was={[kAt(c.hx,c.hz)]:1};while(q.length){const [x,y,n]=q.shift(),d=mdist(x,y,c.fx,c.fz);if(n&&d>bd&&d<=far&&!featAt(x,y)){bd=d;b=[x,y];}if(n<LP)for(const [i,j] of DIRS4){const X=x+i,Y=y+j,k=kAt(X,Y);if(was[k]||X===c.fx&&Y===c.fz||!inArena(X,Y))continue;was[k]=1;q.push([X,Y,n+1]);}}return b;}
const pinOk=()=>{const c=S.c;return !!c&&moveNow()==='craft'&&!(c.cd.pin>0)&&!(c.webbed>0)&&!!S.wield[S.style];};
const pinEst=()=>{const c=S.c,o=c.pn;c.pn=1;const e=Math.max(1,Math.round(strikeEst()*PIN.mult*(1+gx('move'))));c.pn=o;return e;};
function pinUp(){const c=S.c;c.cd.pin=PIN.cd+1-(ksOn('fletch')?1:0);fx('mark','hero','pinup');fxT+=300;}
function pinAfter(){const c=S.c;if(!c||!c.pn)return;c.pn=0;
  if(c.veilMiss||c.hp<=0)return;const two=ksOn('line');c.rooted=Math.max(c.rooted||0,two?2:1);c.pinF=1;c.hunt=0;fxT+=220;fx('mark','foe','pinned');
  c.log.push('<span class="gold">Pinned:</span> it cannot take a step on its next '+(two?'two moves.':'move.'));
  c.prey=two?3:2;const to=hasT('craftk1')?null:leapTo();if(to){fxT+=160;c.hx=to[0];c.hz=to[1];fx('hmove','hero',to);fxT+=300;c.log.push('You spring back out of its reach. <span class="gold">It is prey now:</span> your next blow lands double.');}else c.log.push('<span class="gold">It is prey now:</span> your next blow lands double.');}
/* art slot icon/i_pin (32x32 or 64x64): the button shows the old snare drawing until it is in the art list */
function pinBtn(){const c=S.c;if(!c||moveNow()!=='craft'||!S.wield[S.style])return '';const cd=c.cd.pin>0,why=canHit('strike'),ap=why&&!cd?approachTile('strike'):-1,w=weapon();
  const t=w.style==='ranged'?'Pinning shot':w.style==='magic'?'Binding bolt':'Hamstring';
  return btn('pin','',ap>=0?'Step in, pin':t,c.webbed>0?'Bound by silk':cd?'Ready in '+c.cd.pin:why&&ap<0?'Out of reach':(ap>=0?'Then a':'A')+'bout '+pinEst()+'. Pins'+(ksOn('line')?' 2 turns':'')+(hasT('craftk1')?'':', you leap back'),'k pn',cd||(!!why&&ap<0)||c.webbed>0,window.ART&&ART.map.i_pin?'i_pin':'i_snare');}
/* ---------- v0.56 (the director, 22 Dec, answers 98 to 101): CLASS SPECIALS, the Mage: SPELLBURST ----------
   The Mage's special is an area spell: the blow lands at ×1.25 in the held weapon's damage type and bursts, so every other foe within
   BURST.r tiles of the target takes BURST.share of it. A brood-mate it catches keeps the wound: called in, stepping in front or met later,
   it starts its fight that much down (m.hurt, never below 1 health; gone when the brood wakes again). It also blows a dust veil away, so it
   never misses into one. The button says how many it will catch, and those foes wear a violet ring while it is ready. Ready again 3 turns later.
   Inside a boss's arena there is nobody else to catch; there it is the bigger blow and the end of the dust. */
const BURST={cls:'mage',cd:3,mult:1.25,share:.7,r:2};
const burstOk=()=>{const c=S.c;return !!c&&moveNow()==='arcana'&&!(c.cd.burst>0)&&!silkHolds('burst')&&!!S.wield[S.style];};
const burstEst=()=>Math.max(1,Math.round(strikeEst()*BURST.mult*(hasT('arcanak1')?.67:1)*(1+gx('move'))));
function burstHits(){const c=S.c;if(!c||c.arena)return []; // who else stands in it
  return S.mobs.map((m,i)=>i).filter(i=>{const m=S.mobs[i];return i!==c.mob&&m.alive&&m.L===S.L&&Math.max(Math.abs(m.c-c.fx),Math.abs(m.r-c.fz))<=BURST.r+(ksOn('lens')?1:0);});}
function burstUp(){const c=S.c;c.cd.burst=BURST.cd+1;fx('mark','hero','burstup');fxT+=340;
  if(c.veil){c.veil=false;c.log.push('<span class="gold">Spellburst:</span> it blows the dust away.');}}
function burstAfter(){const c=S.c;if(!c||!c.bt)return;c.bt=0;if(c.veilMiss)return;
  const hs=burstHits(),d=Math.max(1,Math.round(burstLast(c)*(ksOn('phial')?1:BURST.share))),at=[];
  for(const i of hs){const m=S.mobs[i];if(c.behind&&c.behind.i===i)c.behind.hp=Math.max(1,c.behind.hp-d);else m.hurt=(m.hurt||0)+d;at.push([m.c,m.r,d]);}
  fx('mark','foe','burst');FXQ[FXQ.length-1].at=at;fxT+=240;
  if(hs.length){S.flags.burstHit=(S.flags.burstHit||0)+hs.length;c.log.push('<span class="gold">Spellburst:</span> it catches '+(hs.length===1?'the '+mobName(S.mobs[hs[0]])+' beside it':hs.length+' more')+' for '+d+'.');}}
const burstLast=c=>c.burstD||1; // what the blow itself did (set by strikeFoe's caller)
const hurtOf=m=>m&&m.hurt>0?m.hurt:0;
/* art slot icon/i_burst (32x32 or 64x64): the button shows this class's flame until it is in the art list */
function burstBtn(){const c=S.c;if(!c||moveNow()!=='arcana'||!S.wield[S.style])return '';const cd=c.cd.burst>0,why=canHit('strike'),ap=why&&!cd?approachTile('strike'):-1,n=burstHits().length;
  return btn('burst','',ap>=0?'Step in, burst':'Spellburst',silkHolds('burst')?'Bound by silk':cd?'Ready in '+c.cd.burst:why&&ap<0?'Out of reach':(ap>=0?'Then a':'A')+'bout '+burstEst()+(n?', and '+n+' more near it':'. Hits all near it'),'k bt',cd||(!!why&&ap<0)||silkHolds('burst'),window.ART&&ART.map.i_burst?'i_burst':'i_flame');}
/* One hook for every class's special, so logic.js calls one function per place. */
function specialBtn(){return heavyBtn()+pinBtn()+burstBtn()+treeBtn();}
/* v0.50: THE FIGHT PANEL ALWAYS FITS (hard rule: every fight button on a 390x800 screen). A class special, a demigod gift or two and
   Retreat can make a fourth row of buttons; then the fight picture gives way, just enough, never below 150 px, and stays that size
   for the rest of the fight so it does not jump from turn to turn. Called by render() before the view is sized. */
function fitFight(){const v=document.getElementById('view'),m=document.getElementById('main');if(!v||!m)return;
  if(S.screen!=='combat'||v.className!=='arena'||!S.c){v.style.flexBasis='';v.style.minHeight='';return;}
  const c=S.c;if(c.fitH){v.style.flexBasis=v.style.minHeight=c.fitH+'px';}
  const bs=[...m.querySelectorAll('.grid button')];if(!bs.length)return;
  const over=Math.max(...bs.map(b=>b.getBoundingClientRect().bottom))-window.innerHeight+6;
  if(over<-20&&!c.fitH&&S.L==='A_oruun'&&(window.ART_LIST||[]).some(e=>e.slot==='arena/oruun/den')){const h=Math.round(v.getBoundingClientRect().height+Math.min(90,-over-10));c.fitH=h;v.style.flexBasis=v.style.minHeight=h+'px';return;} // the last fight has no Retreat: its picture takes the room
  if(over<-64&&!c.fitH){const h=Math.round(v.getBoundingClientRect().height+Math.min(110,-over-54));c.fitH=h;v.style.flexBasis=v.style.minHeight=h+'px';return;} // v0.63: the slim top line left room: the picture takes it, and gives it back if the text grows
  if(over<=0)return;
  const n=Math.max(150,Math.round(v.getBoundingClientRect().height-over));c.fitH=n;v.style.flexBasis=v.style.minHeight=n+'px';}
/* ---------- v0.76 (review 4 plan item 7, Missing 6): LOOT MOMENTS, the class KEEPSAKES ----------
   Six Epic keepsakes, two for each class, and each makes that class's own special better (answer 76): no new bonus, no new bar.
   They ride in your pack (S.keeps), not in a gear slot, so finding one never costs you a piece you chose. One of yours is carried by a
   grizzled monster: the first brood monster that grows old after you start carries it; it glints on the map (a gold spark over its head,
   in every light), Emberfall's news says so, and the fight opens with "Something glints on it". The other is carried by the first crowned
   champion you bring down. Each turns up once a game, only for your own class. The win screen gives it its own beat at the top: a big card
   in your class's colour, a shine and its own chime. The Kit's Gear tab shows them as rows at the top.
   The Mage's two only matter when more than one foe stands near (question 19: its boss fights are left alone). */
const KEEP={
 ks_grip:{cls:'warrior',src:'g',name:"Drover's iron grip",icon:'i_ring',fx:'grip',desc:'Worn smooth by somebody else\'s hand. Your Heavy is ready a turn sooner.'},
 ks_yoke:{cls:'warrior',src:'c',name:'Ox-hide pauldron',icon:'i_shield',fx:'yoke',desc:'Still smells of the yard. After your Heavy it reels for two moves, not one.'},
 ks_fletch:{cls:'ranger',src:'g',name:'Owl-feather fletching',icon:'i_bow',fx:'fletch',desc:'Grey, soft, silent. Your pin is ready a turn sooner.'},
 ks_line:{cls:'ranger',src:'c',name:"Trapper's barbed line",icon:'i_snare',fx:'line',desc:'A coil of wire with a knot nobody taught you. Your pin holds it two moves, not one.'},
 ks_lens:{cls:'mage',src:'g',name:'Cracked star-lens',icon:'i_eye',fx:'lens',desc:'It sees further broken. Your Spellburst reaches 3 tiles round the target, not 2.'},
 ks_phial:{cls:'mage',src:'c',name:'Kiln-glass phial',icon:'i_flame',fx:'phial',desc:'Warm, though nothing is in it. What your Spellburst catches takes the whole blow, not most of it.'}};
const hasKeep=k=>!!S.keeps&&S.keeps.includes(k);
const ksOn=f=>!!S.keeps&&S.keeps.some(k=>KEEP[k]&&KEEP[k].fx===f);
const ksFor=src=>S.cls?Object.keys(KEEP).find(k=>KEEP[k].cls===S.cls&&KEEP[k].src===src&&!hasKeep(k)):null;
const ksCarried=k=>(S.mobs||[]).some(m=>m.alive&&m.ks===k);
/* at dawn, when monsters grow grizzled (logic.js ageBroods): the first one on the map gets your keepsake, if nobody alive already has it */
function ksAge(old){const k=ksFor('g');if(!k||ksCarried(k))return '';const m=old.find(m=>m.L==='s'||m.L==='d');if(!m)return '';m.ks=k;
  return ' <span class="gold">'+(m===old[0]?'This one':'One of them')+' carries something that glints:</span> a keepsake for a '+CLASS[S.cls].name+'.';}
const ksFight=m=>m&&m.ks&&!hasKeep(m.ks)?' <span class="gold">Something glints on it.</span>':'';
/* the win screen's own beat (logic.js win): returns the card, or '' */
function ksWin(c,e,m){const k=m&&m.ks&&!hasKeep(m.ks)?m.ks:e.champ?ksFor('c'):null;if(!k)return '';if(m)m.ks=null;
  const K=KEEP[k];(S.keeps=S.keeps||[]).push(k);S.flags.lootfx='keep';S.flags.keeps=(S.flags.keeps||0)+1;deed('keep',K.name);
  const R=REGION[CLSREG[K.cls]];
  return '<div class="keep" style="--sc:'+R.col+'"><i class="kshine"></i><img alt="" src="'+url(K.icon)+'"><div><small>'+rarTag('epic')+'Keepsake · '+CLASS[K.cls].name+' ★</small><b>'+K.name+'</b><span>'+K.desc+'</span><em>It rides in your pack: no slot, always with you.</em></div></div>';}
/* the Kit's Gear tab: one row per keepsake, above the gear (menus.js) */
const ksRows=()=>(S.keeps||[]).filter(k=>KEEP[k]).map(k=>{const K=KEEP[k];return mrow('k:'+k,{ic:K.icon,name:K.name,line:K.desc,r:'epic',on:true,tag:'<i class="mtag ok">Keepsake</i>',desc:rarTag('epic')+suitPill(K)+' Keepsake: rides in your pack, no slot.<br>'+K.desc,btns:''});}).join('');
DEEDTXT.keep=[n=>`Benna turned your ${n.charAt(0).toLowerCase()+n.slice(1)} over twice and handed it back. "That was somebody's. Wear it like it still is."`,n=>`Old Teodor says he knew whoever owned that ${n.charAt(0).toLowerCase()+n.slice(1)}. He names a different person every time he tells it.`];

/* ---------- v0.94 (the director, 28 Dec 2026, answer 137): TOBIT THE UNPICKER, and taking talents back ----------
   He lives in the blue cottage in Emberfall. For gold he takes a talent out again and you get the point back. Your class's own start and the great
   talents stay for good (the director's rule: one or the other). A talent that others hang on, or that a great one needs, has to wait.
   His quest: three crowned champions each always leave a thread. Every thread he gets makes him better at it. S.thr[k]: 1 in your pack, 2 his. */
const UNP={small:10,strong:25,at:[-4,45]};
const THREAD={greywing:{name:'Moth-silver thread',from:'Old Greywing',icon:'i_veil',gives:'Half price',line:'he asks half the gold for everything',say:'"Moth-silver. It slides. I shall ask you half from now on, #, because it will take me half as long."'},
 bloated:{name:'Drowned thread',from:'The Bloated One',icon:'i_wave',gives:'All at once',line:'he can take out everything in one go',say:'"This has been under water for longer than I have been alive, and it has not rotted. With this I can open the whole coat in one pull."'},
 gravedigger:{name:'Shroud thread',from:'The Gravedigger',icon:'i_candle',gives:'One a day free',line:'the first talent of every day costs nothing',say:'"A stitch nobody was meant to undo." He is quiet for a while. "One a day, #. For nothing. I would like to keep my hand in."'}};
const THK=Object.keys(THREAD);
PEOPLE.tobit={name:'Tobit the unpicker',spr:'villager2',at:UNP.at,wpn:null,ask:'"What you have learned is only a seam, #. I can take it out again."',opts:[],after:{},seal:{},end:{}};
QUESTS.tobit={name:'Three good threads',giver:'Tobit the unpicker',text:'"I can take out what you have learned, #, but my thread is poor and my hands are slow. Three old crowned things carry better: the grey moth, the swollen one in the marsh, and the one who digs behind the chapel. Each of them has a thread on it. Bring me those."',mob:'thread',need:3,pay:'a better unpicker with every thread',
 line:q=>{const l=THK.filter(k=>!thState(k)).map(k=>THREAD[k].from),h=THK.filter(k=>thState(k)===1).length;return (h?'Bring Tobit what you carry ('+h+')'+(l.length?'. ':''):'')+(l.length?'Beat '+l.join(', ').replace(/, ([^,]*)$/,' and $1'):'')+': '+THK.filter(k=>thState(k)===2).length+' of 3 threads his';}};
/* an older game in which one of the three has already fallen: the thread was in your pack all along */
const thState=k=>{const t=(S.thr||{})[k];if(t)return t;const m=S.mobs&&S.mobs.find(m=>m.k===k);return m&&!m.alive&&m.dead!==undefined?1:0;};
const thHas=k=>(S.thr||{})[k]===2;
function thWin(c,card){if(!THREAD[c.key]||(S.thr||{})[c.key])return;(S.thr=S.thr||{})[c.key]=1;goalKey='';const T=THREAD[c.key];card(T.icon,'For Tobit in Emberfall',T.name,'It was wound round it like a ribbon. Tobit the unpicker gets better with it: '+T.line+'.','In your pack.','r-epic');}
/* ---- taking a talent out ---- */
const unpHere=()=>!!S&&!S.c&&S.L==='s'&&mdist(S.px,S.pz,UNP.at[0],UNP.at[1])<=1;
const unpFree=()=>thHas('gravedigger')&&S.flags.unpday!==dayNum();
const unpCost=k=>{const n=TALENT[k].size==='notable'?UNP.strong:UNP.small;return thHas('greywing')?Math.ceil(n/2):n;};
const unpPrice=k=>unpFree()?0:unpCost(k);
/* why a talent cannot come out now, or '' */
function unpWhy(k,H0){const T=TALENT[k],H=new Set(H0||S.tal||[]);if(!H.has(k))return 'Not yours';if(k===TCLS[S.cls]+'0')return 'Your class begins here';if(T.price)return 'This choice is for good';H.delete(k);
  const g=[...H].filter(x=>TALENT[x].price);for(const x of g)if(sideN(H,TALENT[x].path)<TNEED)return TALENT[x].name+' needs it';
  const seen=new Set([TCLS[S.cls]+'0']),q=[...seen];while(q.length){const a=q.shift();if(TALENT[a].price)continue;for(const b of H)if(!seen.has(b)&&(TALENT[b].links.includes(a)||TALENT[b].rival&&TALENT[TALENT[b].rival].links.includes(a))){seen.add(b);q.push(b);}}
  return seen.size<H.size?'Others hang on it':'';}
function unlearn(k){const T=TALENT[k];S.tal=S.tal.filter(x=>x!==k);S.tp=(S.tp||0)+1;S.def-=T.def||0;S.move-=T.move||0;if(T.hp){S.maxHp-=T.hp;S.hp=Math.max(1,Math.min(S.hp,S.maxHp));}}
function unpick(k){if(!unpHere()||unpWhy(k)||S.gold<unpPrice(k))return false;const fr=unpFree();S.gold-=unpPrice(k);if(fr)S.flags.unpday=dayNum();unlearn(k);return true;}
/* everything that can come out, from the outside in: [talents, gold] */
function unpAll(){const H=new Set(S.tal||[]),out=[];let on=true;while(on){on=false;for(const k of [...H].reverse())if(!unpWhy(k,H)){H.delete(k);out.push(k);on=true;}}return [out,out.reduce((n,k)=>n+unpCost(k),0)];}
function unpickAll(){if(!unpHere()||!thHas('bloated'))return false;const [L,g]=unpAll();if(!L.length||S.gold<g)return false;S.gold-=g;L.forEach(unlearn);return true;}
/* the button on an owned talent's card, only while you stand beside him */
function unpBtn(k){const why=unpWhy(k),p=unpPrice(k);return why?`<button disabled>${why}</button>`:S.gold<p?`<button disabled>Needs ${p} gold</button>`:`<button class="go" data-t="unp:${k}">Take it out: ${p?p+' gold':'free today'}</button>`;}
/* ---- the talk ---- */
const tobNews=()=>!S.quests||!S.quests.tobit||S.quests.tobit.st===0||S.quests.tobit.st===1&&THK.some(k=>thState(k)===1);
function tobAct(a,v){const q=S.quests.tobit;
  if(a==='thtake'&&q.st===0){q.st=1;S.ptalk='"Good. They will not give them up kindly, #. Nothing that wears a crown does."';sfx('goal');return true;}
  if(a==='thgive'&&THREAD[v]&&thState(v)===1){if(q.st===0)q.st=1;(S.thr=S.thr||{})[v]=2;q.n=THK.filter(thHas).length;goalKey='';S.ptalk=THREAD[v].say;if(q.n===3){q.st=9;q.paid='Tobit has all three threads';}sfx(q.n===3?'learn':'goal');return true;}
  if(a==='unpgo'){S.back='map';S.screen='talents';TV.sel=null;return true;}
  if(a==='unpall'){if(S.unpask!==1){S.unpask=1;return true;}S.unpask=0;const n=unpAll()[0].length;if(!unpickAll())return false;S.ptalk='He finds the one end that matters and pulls. '+n+' talents come out like a hem. "There. Now, who would you like to be, #?"';sfx('learn');return true;}
  return false;}
function tobitView(){const q=S.quests.tobit,P=PEOPLE.tobit,[L,g]=unpAll(),all=thHas('bloated'),carry=THK.filter(k=>thState(k)===1),fr=unpFree(),h=thHas('greywing');
  const say=S.ptalk||(q.st===9?'"Best thread I ever had. Sit down, #. What is it you no longer want to be?"':q.st===1?'"Still looking? The grey moth, the swollen one, the digger. Take your time. I have plenty to unpick."':P.ask);
  return `<div class="person"><img class="pface" alt="" src="${portrait(P.spr)}"><h2>${P.name}</h2></div><div class="panel psay"><p class="pline">${herName(say)}</p>
   <p class="calm sm">He takes a talent out for gold and you get the point back: ${unpCost('might0')} for a small one, ${unpCost('might1n')} for a strong one${fr?', <span class="gold">and one is free today</span>':''}. Your great choice stays for good. You have ${S.gold} gold.</p></div>
   ${q.st===0?`<div class="panel psay"><p class="pline">${herName(QUESTS.tobit.text)}</p></div>`:`<div class="thr">${THK.map(k=>{const T=THREAD[k],s=thState(k);return `<div class="${s===2?'on':s?'has':''}"><img alt="" src="${url(T.icon)}"><b>${T.gives}</b><small>${s===2?'Done':s?'In your pack':T.from}</small></div>`;}).join('')}</div>`}
   <div class="stack">${carry.map(k=>btn('thgive',k,'Give him the '+THREAD[k].name.toLowerCase(),'From now on '+THREAD[k].line,'go',false,THREAD[k].icon)).join('')}
   ${q.st===0?btn('thtake','','"I will bring you three."','Quest: '+QUESTS.tobit.name,carry.length?'':'go',false,'i_scroll'):''}
   ${btn('unpgo','','Show me the seams','Open your talents and tap the one that should come out',q.st===0||carry.length?'':'go',S.tal.length<2,'i_xp')}
   ${all?btn('unpall','',S.unpask?'Sure? Take out all '+L.length:'Take out everything',L.length?L.length+' talents, '+g+' gold'+(S.gold<g?'. You have '+S.gold:''):'Nothing can come out',S.unpask?'go':'',!L.length||S.gold<g,'i_scroll'):''}
   ${btn('map','','Walk on','')}</div>`;}

/* ---------- v0.77 (ideas board G-3, the director 27 Dec 2026): pin a quest. The gold line on the map then leads to that quest's next step instead of the
   nearest demigod. The button sits inside an OPEN quest in the Journal, so no menu grows. S.qpin is the quest's id ('pin' alone is the Ranger's shot). A step without one place ("beat three of
   them") shows its count and no direction; a tap then opens the quest. It never points at secrets or the quiet places. Done or closed: the line is the old one again. */
function pinQ(){const id=S.qpin;if(!id)return '';const q=S.quests&&S.quests[id];if(!QUESTS[id]||!q||!questOn(id)||!(q.st>0&&q.st<9)){S.qpin='';return '';}return id;}
/* steps on foot to a tile (or beside it); far away and more when there is no way there yet */
let pinFar={};
function pinWalk(c,r){if(c===S.px&&r===S.pz)return 0;let d=1e6+mdist(c,r,S.px,S.pz);for(const [a,b] of [[0,0],...DIRS4]){const k=kAt(c+a,r+b);if(k in pinFar)d=Math.min(d,pinFar[k]+(a||b?1:0));}return d;}
/* the next step's place: {L,c,r}, or null when there is no single one; t: what the line says when there is none */
function pinSpot(id){const Q=QUESTS[id],q=S.quests[id],near=a=>a.map(p=>[pinWalk(p[0],p[1]),p]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])[0],s=(p,L)=>p&&{L:L||'s',c:p[0],r:p[1]},home=()=>s([NODES[0].c,NODES[0].r]);
  if(id==='tobit')return THK.some(k=>thState(k)===1)?s(UNP.at):s(near(THK.filter(k=>!thState(k)).map(k=>S.mobs.find(m=>m.k===k)).filter(Boolean).map(m=>[m.c,m.r])));
  if(CHAIN[id]&&q.st===2)return s(CHAIN[id].find.at);
  if(CHAIN[id]&&q.st===3){const m=S.mobs.find(m=>m.alive&&m.k===CHAIN[id].boss.k);return s(m?[m.c,m.r]:CHAIN[id].boss.at,m&&m.L);}
  if(Q.home)return q.st===1?s(Q.home.at):home();
  if(Q.find)return s(near(Q.find.spots.filter(p=>!(q.s||[]).some(d=>String(d)===String(p)||d===Q.find.spots.indexOf(p)))));
  if(Q.protect)return home();
  if(Q.mob==='light')return s(near(BEACONS.filter((b,i)=>!(S.lit||{})[i]&&(b[2]===undefined||b[2]==='s')).map(b=>[b[0],b[1]])));
  if(Q.road&&q.st===2)return s(DOOR);
  if(Q.road&&q.st===3){const n=NODES.find(n=>n.enemy==='twin');return S.L==='s'?s(DOOR):n&&(pinWalk(n.c,n.r)<1e6||!pinStair())?{L:n.L,c:n.c,r:n.r}:s(DOOR);} // down the quarry's own stair; from another part of the deep, up first
  return null;}
function pinStair(to){const D=doorTo(S.L,to||'s');if(D)return [D.c,D.r];let b=null,bd=1e9;for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++)if('v^'.includes(mapAt(S.L,c,r)||'-')&&!doorAt(S.L,c,r)){const d=pinWalk(c,r);if(d<bd){bd=d;b=[c,r];}}return b;}
const PINNAME={bog:'The lost ring',thorn:'The woodcutter\'s boy',ghoul:'The knocking crypt',champ:'The crowned ones',quarry:'The quarrymen',lamp:'The lamplighter',tobit:'Three good threads'}; // the line on the map is short
function pinGoal(){const id=pinQ();if(!id)return null;pinFar=bfs(999).d;const Q=QUESTS[id],q=S.quests[id];let p=pinSpot(id),stair=false;
  const G={id:'pin',pin:id,L:S.L,name:PINNAME[id]||Q.name,where:''};
  if(!p){G.sub=q.n!==undefined&&Q.need>1&&q.n<Q.need?q.n+' of '+Q.need:'';return G;}
  if(p.L!==S.L){stair=true;const b=pinStair(p.L);if(!b){G.sub=p.L==='d'?'below':'above';return G;}p={L:S.L,c:b[0],r:b[1]};}
  let d=pinWalk(p.c,p.r);if(d>=1e6)d=mdist(p.c,p.r,S.px,S.pz);
  const dx=p.c-S.px,dz=p.r-S.pz,dir=(dz<-1?'N':dz>1?'S':'')+(dx>1?'E':dx<-1?'W':'');
  Object.assign(G,{c:p.c,r:p.r,d,dir});G.sub=(G.d?G.d+' '+(dir||'tiles'):'here')+(stair?' · stairs':'');return G;}
const pinKey=()=>{const id=S.qpin,q=id&&S.quests&&S.quests[id];return q?'|p'+id+q.st+','+(q.n||0)+','+(q.s||[]).length+','+S.turn+','+Object.keys(S.lit||{}).length:'';};
/* the button inside an open quest */
const qpinBtn=id=>{const q=S.quests[id];if(!(q.st>0&&q.st<9))return '';const on=S.qpin===id;return btn('qpin',id,on?'Take the pin out':'Pin it to the map',on?'The line on the map leads to this quest.':'The line on the map will lead you to its next step.',on?'w':'',false,'i_scroll');};
const pinTag=id=>S.qpin===id?'<i class="jpin" aria-label="Pinned"></i>':'';
function pinTap(id){const q=S.quests[id];if(!q||!(q.st>0&&q.st<9))return;S.qpin=S.qpin===id?'':id;goalKey='';sfx(S.qpin?'goal':'hint');}

/* v0.86 (the director, 27 Dec, 13:38 and 13:47): LONG STRIDES. Outside fights one tap carries the hero up to STRIDE ordinary walks (three times as
   far as before). Nothing about the clock changes: after every ordinary walk the world takes its turn and an hour passes, as if you had tapped again.
   He stops by himself: at the goal, before he steps into a monster's senses (senseOf + 1), when one has noticed him, when he loses health,
   and whenever the walk opens a card, a scene or a fight. A tap on the map while he walks stops him after the walk he is on. He never charges by himself. */
const STRIDE=3;
let trip=null;
const tripStart=(c,r)=>{trip={c,r,L:S.L,left:STRIDE-1,hp:S.hp,go:false,news:[]};};
const tripHalt=()=>{if(trip)trip.left=0;};
const sensed=(c,r)=>S.mobs.some(m=>m.alive&&m.L===S.L&&Math.abs(m.c-c)+Math.abs(m.r-r)<=senseOf(EN[m.k])+1);
/* the part of the next walk that keeps out of every monster's senses */
function tripSafe(path){const o=[];for(const p of path){if(sensed(p[0],p[1]))break;o.push(p);}return o;}
/* called when the world has taken its turn and nothing attacked */
function tripOn(){
  const t=trip;if(!t||!t.go)return;t.go=false;
  if(S.msg&&!t.news.includes(S.msg))t.news.push(S.msg);
  const say=()=>{trip=null;const m=t.news.join(' ');if(m!==S.msg&&S.screen==='map'){S.msg=m;if(world)world.status();}};
  if(t.left<=0||S.screen!=='map'||S.L!==t.L||S.hp<t.hp||S.px===t.c&&S.pz===t.r||sensed(S.px,S.pz))return say();
  const next=()=>{if(trip!==t)return;t.left--;if(S.screen!=='map'||busy||!tapTile(t.c,t.r,t))say();};
  if(window.NOFX)next();else setTimeout(next,30);
}
/* the tiles one tap can reach beyond the first walk: only while nothing has noticed you */
function farReach(){return sensed(S.px,S.pz)?{}:bfs(walkN()*STRIDE).d;}
/* v0.87 (the director, 27 Dec, 13:38 and 19:34): LASTING BONUSES. A land is completed when its demigod has fallen; secrets stay optional.
   Six completed lands: +1 tile on every walk, all twelve: +1 more. Counted from the seals, never saved, so old games have it at once.
   Only on the map: fights use cMove. Shown quietly in the Kit under You: twelve small badges that fill up. */
const LANDWALK=[6,12];
const landWalk=()=>LANDWALK.filter(n=>sealsDone()>=n).length;
const walkN=()=>S.move+landWalk();
const LANDTIP={6:'Half the valley knows your step now: you walk 1 tile further on every walk.',12:'Every land knows your step: 1 tile further again.'};
/* badges are the demigods' own small pictures until drawn ones come; a land not completed yet is a dark outline */
function landCardK(){const n=sealsDone(),nx=LANDWALK.find(k=>n<k),w=landWalk();
  return `<h3 class="sm">Lasting bonuses</h3><div class="mlands">${SEALS.map(i=>{const e=EN[NODES[i].enemy];return `<img alt="${S.cleared[i]?e.name+': land completed':'A land not completed yet'}" class="${S.cleared[i]?'done':''}" src="${url(e.spr)}">`;}).join('')}<p>${n} of 12 lands completed.${w?' <b>+'+w+' tile'+(w>1?'s':'')+' on every walk.</b>':''}${nx?' At '+(nx===6?'six':'twelve')+': +1 tile'+(w?' more':' on every walk')+'.':''}</p></div>`;}

/* ---------- v0.37 (weekly review 3, Remove or merge 4): the Journal folds from about five phone screens to two.
   Each quest is ONE line: an icon, its name and its next step. Tap a line to open it (who asked, what they said, every step); tap again
   to close it. Finished quests share one line at the bottom. Lore (the lullaby shards), the crowned champions, the Bestiary and the tips
   you have seen are four tiles; tap one to open it under them. The Stir card stays open (the top bar's Stir jumps to it). The notice
   board in Emberfall is the same screen: a job you have not taken shows a Take button on its own line. S.jsec is the open line. */
const jFull=(id,inVillage)=>{const Q=QUESTS[id],q=S.quests[id];
    let body;
    if(typeof CHAIN!=='undefined'&&CHAIN[id]&&q.st>=1){const C=CHAIN[id],at=q.st===9?3:q.st-1;body=C.steps.map((s,i)=>`<p class="${i===at?'':'dim'}">${i<at?'Done':i===at?'Now':'Later'}: ${s}${i===0&&q.st===1?' ('+q.n+' of '+Q.need+')':i===1&&q.st===2?' <small>('+C.find.where+')</small>':''}.</p>`).join('')+(q.st===9?'<p class="dim">Done. Paid '+Q.pay+', then 30 gold and a potion.</p>':'');} // v0.28: three steps
    else if(Q.home){const at=q.st===9?2:q.st-1;body=Q.home.steps.map((t,i)=>`<p class="${i===at&&q.st>=1?'':'dim'}">${q.st<1?'':i<at?'Done: ':i===at?'Now: ':'Later: '}${t}${i===0&&q.st===1?' <small>('+Q.home.where+')</small>':''}.</p>`).join('')+(q.st===9?'<p class="dim">Done. Tam is home.</p>':'<p class="dim">Pays '+Q.pay+'.</p>');} // v0.29: bring someone home
    else if(Q.find){const n=(q.s||[]).length;body=`<p class="${q.st===9?'dim':''}">${q.st===9?'Done. She has her ring. Paid '+Q.pay+'.':(q.st===1?'Now: ':'')+Q.find.step+' <small>('+Q.find.where+')</small>'+(q.st===1?': '+n+' of '+Q.find.spots.length+' searched':'')+'. Pays '+Q.pay+'.'}</p>`;} // v0.30: find
    else if(Q.line){body=`<p class="${q.st===9?'dim':''}">${q.st===9?'Done. '+(q.paid||'Paid '+Q.pay)+'.':(q.st>=1?'Now: ':'')+Q.line(q)+'. Pays '+Q.pay+'.'}</p>`;} // v0.75: a protect and a choice
    else if(Q.road){const at=q.st===9?4:q.st;body=Q.steps.map((s,i)=>`<p class="${i===at?'':'dim'}">${i<at?'Done':i===at?'Now':'Later'}: ${s}${i===1&&q.st===1?' ('+q.n+' of '+Q.need+')':''}.</p>`).join('');}
    else{const nn=Q.mob==='champ'?'crowned champions':Q.mob==='light'?'Emberlights':EN[Q.mob].name+'s',vb=Q.mob==='light'?'Light ':'Kill ';body=`<p class="${q.st===9?'dim':''}">${q.st===9?'Done. Paid '+Q.pay+'.':q.st===1?vb+Q.need+' '+nn+': '+q.n+' of '+Q.need+'. Pays '+Q.pay+'.':vb+Q.need+' '+nn+'. Pays '+Q.pay+'.'}</p>`;}
    return `<div class="panel${Q.cls&&q.st===1?' mine':''}"><h3>${Q.cls?'<small class="gold">Your own · </small>':''}${Q.name}</h3><p class="dim">${Q.giver}: ${herName(Q.text)}</p>${body}${q.st===0?(inVillage?btn('take',id,'Take the job','','go'):'<p class="calm">Take this at the notice board in Emberfall.</p>'):qpinBtn(id)}</div>`;};
const jIcon=id=>{const Q=QUESTS[id];return Q.icon&&EN[Q.icon]?EN[Q.icon].spr:Q.cls?'i_scroll':Q.home?'i_boots':Q.find?'i_ring':Q.mob==='light'?'i_lantern':Q.mob==='champ'?'i_seal':Q.mob&&EN[Q.mob]?EN[Q.mob].spr:'i_scroll';};
function jNext(id){const Q=QUESTS[id],q=S.quests[id];
  if(q.st===9)return 'Done';if(q.st===0)return Q.road?Q.steps[0]:'Not taken'+(Q.pay?'. Pays '+Q.pay:'');
  if(typeof CHAIN!=='undefined'&&CHAIN[id]){const C=CHAIN[id];return 'Step '+q.st+' of 3: '+C.steps[q.st-1]+(q.st===1?' ('+q.n+' of '+Q.need+')':q.st===2?' ('+C.find.where+')':'');}
  if(Q.home)return Q.home.steps[q.st-1]+(q.st===1?' ('+Q.home.where+')':'');
  if(Q.find)return Q.find.step+': '+(q.s||[]).length+' of '+Q.find.spots.length+' searched';
  if(Q.line)return Q.line(q);
  if(Q.road)return (Q.steps[q.st]||'')+(q.st===1?' ('+q.n+' of '+Q.need+')':'');
  const nn=Q.mob==='champ'?'crowned champions':Q.mob==='light'?'Emberlights':EN[Q.mob].name+'s';return (Q.mob==='light'?'Light ':'Kill ')+Q.need+' '+nn+': '+q.n+' of '+Q.need;}
function jLine(id,inVillage){const Q=QUESTS[id],q=S.quests[id],open=S.jsec==='q:'+id,mine=Q.cls&&q.st>=1&&q.st<9;
  return `<div class="jq${mine?' mine':''}${open?' open':''}">${btn('jsec','q:'+id,pinTag(id)+(mine?'<span class="gold">Yours · </span>':'')+Q.name,jNext(id),open?'w':'',false,jIcon(id))}${q.st===0&&inVillage?btn('take',id,'Take','','go jtake'):''}</div>${open?jFull(id,inVillage):''}`;}
const JSEC=[['shards','Lullaby shards','frag',()=>fragsFound()+' of 6'],['champs','Crowned ones','i_seal',()=>champsDown()+' of '+CHAMPS.length],['beasts','Bestiary','i_eye',()=>Object.keys(S.best||{}).filter(k=>EN[k]).length+' known'],['tips','Tips','i_scroll',()=>Object.keys(S.flags&&S.flags.tipt||{}).length+' seen']];
function jSection(k){
  if(k==='shards'){const fr=FRAGTXT.map((f,i)=>S.frags[i]?`<p>${f[1]}</p>`:'').join('');return `<div class="panel"><h3>The shards of a lullaby</h3><p class="dim">${fragsFound()} of 6 found. ${fragsFound()?'':'They glow where the dream leaks out. Some are behind thorns, water, or stone.'}</p>${fr}</div>`;}
  if(k==='champs')return `<div class="panel"><h3>The crowned champions</h3><p class="dim">Each guards a far corner and never comes back once it falls. Old Teodor says:</p>${champRows()}</div>`;
  if(k==='beasts')return bestiary();
  if(k==='tips')return tipsPanel()||'<div class="panel"><p class="dim">No tips yet. Every tip you see is kept here.</p></div>';return '';}
function journalView(){const inVillage=S.back==='village',ids=Object.keys(QUESTS).filter(id=>questOn(id)),mq=myQuest();
  const live=ids.filter(id=>S.quests[id].st<9).sort((a,b)=>(b===mq)-(a===mq)||(S.quests[b].st>0)-(S.quests[a].st>0)),done=ids.filter(id=>S.quests[id].st===9);
  const sec=JSEC.find(x=>x[0]===S.jsec);
  return `<div class="panel jhead"><h2>${inVillage?'Notice board':'Journal'}</h2><span class="dim">Day ${dayNum()} · ${S.kills} killed</span></div>
  ${live.map(id=>jLine(id,inVillage)).join('')}
  ${done.length?`<p class="dim sm jdone">Done: ${done.map(id=>QUESTS[id].name).join(' · ')}</p>`:''}
  ${btn('seals','','The Twelve Seals',sealsDone()+' of 12 broken','go',false,'i_seal')}
  ${stirCard()}
  <div class="vtiles jt">${JSEC.map(([k,nm,ic,f])=>`<button data-a="jsec" data-v="${k}" class="vt has${S.jsec===k?' on':''}" aria-label="${nm}"><img alt="" src="${url(ic)}"><b>${nm}</b><span class="dim sm">${f()}</span></button>`).join('')}</div>
  ${sec?jSection(sec[0]):''}
  ${btn('back','','Done','','go')}`;}

/* ---------- v0.63 (the director, 23 Dec: "so much clutter in game menus and navigation, fix it"): one way to move, one way to read.
   - Every menu has ONE slim line on top (#mtop: where you are and only the numbers that screen needs) and ONE fixed tab bar at the bottom
     (#mnav). Nothing has a Done or Back button at the end of a scroll any more.
       yours:   back | Kit | Talents | Journal | Seals        Emberfall: Leave | Square | Smith | Stillroom | Board
   - Long lists are rows: picture, name, one line, price. Tap a row to read it and to find its button (S.mo). Buying always takes two taps.
   - A screen with several lists has tabs on top (S.mt). A tap keeps the list where it was; only a new screen or tab starts at the top.
   Rules, prices and texts are unchanged. Loaded after journal.js, before ui11.js. */
const MT={kit:'wpn',shop:'wpn'};
const mtab=g=>g==='shop'&&S.screen==='bforge'?'forge':(S.mt&&S.mt[g])||MT[g];
const mtabs=(g,L)=>`<div class="mtabs" role="tablist">${L.map(([k,n,d])=>`<button data-a="mtab" data-v="${g}:${k}" role="tab" aria-selected="${mtab(g)===k}" class="${mtab(g)===k?'on':''}"><b>${n}</b>${d?'<i class="mdot"></i>':''}</button>`).join('')}</div>`;
function mrow(id,o){const open=S.mo===id; // o: ic, name, line, tag (html, right side), r (rarity), on (yours/worn), desc, btns
  return `<div class="mr${open?' open':''}${o.on?' own':''}${o.r?' r-'+o.r:''}${o.off?' off':''}"><button data-a="mopen" data-v="${id}" class="mrow" aria-expanded="${open}"><img class="ic" alt="" src="${url(o.ic)}"><span class="tx"><b>${o.name}</b><small>${o.line||''}</small></span>${o.tag||''}</button><div class="mrd"><p>${o.desc}</p>${o.btns||''}</div></div>`;}
const mstar=o=>{const s=suitOf(o);return s&&suitMine(s)?'<i class="mstar" style="color:'+s.col+'">★</i> ':'';};
const mprice=(n,poor)=>`<i class="mtag${poor?' short':''}"><img alt="" src="px/b11/icon-coin.png">${n}</i>`;
const mnone=t=>`<p class="mnone">${t}</p>`;

/* the slim line on top and the bar at the bottom */
const MYOURS=['gifts','talents','quests','seals'],MTOWN=['village','smith','bforge','still'];
const menuGroup=()=>MYOURS.includes(S.screen)?(S.screen==='quests'&&S.back==='village'?'town':'yours'):MTOWN.includes(S.screen)?'town':'';
function menuBars(){const top=$('mtop'),nav=$('mnav'),app=$('app');if(!top||!nav||!app.dataset)return;const g=menuGroup();
  if(!g){top.innerHTML=nav.innerHTML='';delete app.dataset.mn;return;}app.dataset.mn=g;
  const b11=n=>'px/b11/icon-'+n+'.png',num=(ic,t,c)=>`<span class="num${c?' '+c:''}"><img alt="" src="${ic}">${t}</span>`,hp=()=>num(b11('heart'),Math.max(0,S.hp)+'/'+S.maxHp),au=()=>num(b11('coin'),S.gold),po=()=>num(b11('pot'),S.potions),
    sc=S.screen,n=(S.items||[]).length;
  const T={gifts:['Kit','Level '+S.lvl,hp()+au()],talents:['Talents',(S.tp||0)+' point'+(S.tp===1?'':'s')+' to spend',''],quests:[g==='town'?'Notice board':'Journal','Day '+dayNum()+', '+dayPart().toLowerCase(),''],seals:['The Gate',sealsDone()+' of 12 seals broken',''],
    village:['Emberfall','Day '+dayNum()+', '+dayPart().toLowerCase(),hp()+au()+po()],smith:['The smith','Old Benna',au()],bforge:['The smith','Old Benna',au()],still:['Stillroom','Wenna',po()]}[sc];
  top.innerHTML=`<div><b>${T[0]}</b><small>${T[1]}</small></div><div class="mnums">${T[2]}</div>`;
  const bk=S.back||'map',it=(a,ic,t,on,dot)=>`<button data-a="${a}" class="${on?'on':''}"${on?' aria-current="page"':''}><img alt="" src="${ic}"><b>${t}</b>${dot?'<i class="mdot"></i>':''}</button>`;
  nav.innerHTML=g==='yours'?it('back',b11('back'),{map:'Map',village:'Village',scene:'Fight'}[bk]||'Back')+it('gifts',b11('kit'),'Kit',sc==='gifts')+it('talents',url('i_xp'),'Talents',sc==='talents',S.tp>0)+it('quests',b11('book'),'Journal',sc==='quests')+it('seals',b11('seal'),'Seals',sc==='seals')
    :it('map',b11('back'),'Leave')+it('village',url('house'),'Square',sc==='village')+it('smith',url('i_ring'),'Smith',sc==='smith'||sc==='bforge')+it('still',url('i_still'),'Stillroom',sc==='still')+it('quests',b11('book'),'Board',sc==='quests',Object.keys(QUESTS).some(id=>questOn(id)&&S.quests[id].st===0));}
const menuKey=()=>S.screen+'|'+JSON.stringify(S.mt||0)+'|'+(JSEC.some(x=>x[0]===S.jsec)||S.jsec==='stir'?S.jsec:''); // a tap inside the same list keeps its place

/* the Kit: Weapons, Gear, Skills, Satchel, You */
V.gifts=()=>{const k=mtab('kit'),burnOk=S.back==='map'||S.back==='village';
  const wp=['melee','ranged','magic'].map(s=>S.weapons.filter(w=>WPN[w].style===s).map(w=>{const X=WPN[w],on=S.wield[s]===w,r=wrarOf(w);
    return mrow('w:'+w,{ic:X.icon,name:mstar(X)+X.name,line:STYLE[s].name+' · '+cap(X.type),r,on,tag:on?'<i class="mtag ok">In hand</i>':'',desc:rarTag(r)+suitPill(X)+'<br>'+X.desc,btns:on?'':btn('wield',w,'Take in hand','','go')});}).join('')||`<div class="mr mempty"><img alt="" src="${url(STYLE[s].icon)}"><span><b>${STYLE[s].name}</b>${styleNote(s)||'<em>no weapon yet</em>'}</span></div>`).join('');
  const gs=S.mt&&S.mt.gs||'',gk=s=>s.replace(/\d/,''),slots=`<div class="mslots">${Object.keys(GSLOT).map(s=>{const g=S.gear[s],I=g&&ITEM[g],n=S.items.filter(k=>ITEM[k].slot===gk(s)&&!worn(k)).length;return `<button data-a="mtab" data-v="gs:${gs===gk(s)?'':gk(s)}" aria-pressed="${gs===gk(s)}" class="${g?'r-'+rarOf(g):'no'}${gs===gk(s)?' on':''}">${n&&s!=='ring2'?`<i>+${n}</i>`:''}<img alt="" src="${url(I?I.icon:GSLOT[s].icon)}"><small>${GSLOT[s].name}</small></button>`;}).join('')}</div>`+(gs?'':'<p class="mhint">Worn now. Tap a slot to see what else you have for it.</p>');
  const gear=S.items.filter(g=>gs?ITEM[g].slot===gs:worn(g)).map((g,i)=>[g,i]).sort((a,b)=>suitMine(suitOf(ITEM[b[0]]))-suitMine(suitOf(ITEM[a[0]]))||b[1]-a[1]).map(x=>x[0]).sort((a,b)=>worn(b)-worn(a)).map(g=>{const I=ITEM[g],on=worn(g),r=rarOf(g);
    return mrow('g:'+g,{ic:I.icon,name:mstar(I)+I.name,line:I.desc,r,on,tag:on?'<i class="mtag ok">Worn</i>':'',desc:rarTag(r)+suitPill(I)+' '+(I.slot==='ring'?'Ring':GSLOT[I.slot].name)+'.<br>'+I.desc+(on?'':' '+cmpLine(g,1))+setLine(g),btns:btn('wear',g,on?'Take off':'Put on','',on?'':'go')});}).join('');
  const full=S.equip.length>=SLOTS,sk=S.powers.filter(p=>POW[p].cd!==undefined).sort((a,b)=>S.equip.includes(b)-S.equip.includes(a)).map(p=>{const P=POW[p],on=S.equip.includes(p);
    return mrow('p:'+p,{ic:P.icon,name:mstar(P)+P.name,line:(P.style?STYLE[P.style].name:'Any style')+' · '+P.short,on,tag:on?'<i class="mtag ok">Carried</i>':'',desc:suitPill(P)+'<br>'+P.desc+' <span class="calm">'+P.combo+'</span> <span class="dim">Taken from '+P.from+'.</span>',btns:btn('equip',p,on?'Leave behind':full?'All '+SLOTS+' places are full':'Carry','',on||full?'':'go',!on&&full)});}).join('');
  const br=Object.keys(BREW).filter(b=>S.brews[b]>0).map(b=>{const B=BREW[b],burn=b==='candle'&&burnOk;return mrow('b:'+b,{ic:B.icon,name:B.name,line:burn?'Burn it now: the Stir falls by 6':B.desc,tag:'<i class="mtag">×'+S.brews[b]+'</i>',desc:(burn?'The Stir falls by 6, and the dream around you burns back.':B.desc)+(B.fight?' <span class="dim">Used in a fight, from your satchel.</span>':''),btns:burn?btn('candle',b,'Burn it','','go'):''});}).join('');
  const P={wpn:()=>`<p class="mhint">One in hand for each style. Swapping is free, even in a fight.</p>`+wp,gear:()=>slots+(typeof ksRows==='function'?ksRows():'')+(gear||mnone(S.items.length?'Nothing for this slot yet.':'Nothing yet. Demigods, some monsters, chests, quests and the smith have gear.')),
    skill:()=>`<p class="mhint">${S.equip.length} of ${SLOTS} carried. A skill works only in its own style.</p>`+(sk||mnone('None yet. Demigods carry them.')),
    bag:()=>mrow('b:potion',{ic:'i_potion',name:'Potion',line:'Heals '+potHeal()+', puts out fire',tag:'<i class="mtag">×'+S.potions+'</i>',desc:'Heals '+potHeal()+' and shakes off fire, silk and pins. Drink it in a fight.'})+(br||mnone('No brews. Wenna in Emberfall makes them from what monsters leave behind.')),
    you:()=>buildCard()+landCardK()};
  return mtabs('kit',[['wpn','Weapons'],['gear','Gear'],['skill','Skills'],['bag','Satchel'],['you','You']])+`<div class="mlist">${(P[k]||P.wpn)()}</div>`;};

/* the smith: Weapons, Gear, Forge */
const shopTabs=()=>mtabs('shop',[['wpn','Weapons'],['gear','Gear'],['forge','Forge marks']]);
V.smith=()=>{const k=mtab('shop');if(k==='forge')return V.bforge();
  const line=t=>`<div class="mwho"><img alt="" src="${portrait(window.B4&&B4.npc.p_benna?'p_benna':'i_ring')}"><p>${t}</p></div>`;
  if(k==='wpn')return shopTabs()+line('"Bring me gold, I\'ll bring you something that keeps you breathing."')+`<p class="mhint">Keep both: in a fight, tap the style again to swap. Free.</p><div class="mlist">${WSMITH.slice().sort((a,b)=>S.weapons.includes(a)-S.weapons.includes(b)||suitMine(suitOf(WPN[b]))-suitMine(suitOf(WPN[a]))).map(w=>{const X=WPN[w],own=S.weapons.includes(w),r=wrarOf(w),cur=WPN[S.wield[X.style]],poor=S.gold<X.price;
    return mrow('s:'+w,{ic:X.icon,name:mstar(X)+X.name,line:STYLE[X.style].name+' · '+cap(X.type),r,on:own,tag:own?'<i class="mtag ok">Yours</i>':mprice(X.price,poor),desc:rarTag(r)+suitPill(X)+'<br>'+X.desc+(own?'':!cur?' <span class="cmp">Your first '+STYLE[X.style].name.toLowerCase()+' weapon.</span>':' <span class="cmp">Instead of '+cur.name+': '+cap(cur.type)+' → '+cap(X.type)+(X.pow===cur.pow?', same attack':', attack '+(X.pow>cur.pow?'+':'−')+Math.abs(X.pow-cur.pow))+'.</span>'),btns:own?'':btn('buyw',w,poor?'Needs '+X.price+' gold':'Buy for '+X.price+' gold','',poor?'':'go',poor)});}).join('')}</div>`;
  const row=g=>{const I=ITEM[g],own=ownItem(g),r=rarOf(g),pr=gearPrice(g),poor=S.gold<pr,cb=I.cb&&Object.keys(I.cb)[0],x=cb&&TALENT[cb];
    return mrow('s:'+g,{ic:I.icon,name:mstar(I)+I.name,line:I.desc,r,on:own,tag:own?'<i class="mtag ok">Yours</i>':mprice(pr,poor),desc:rarTag(r)+suitPill(I)+' '+(I.slot==='ring'?'Ring':GSLOT[I.slot].name)+'.<br>'+I.desc+(x&&!knowsMove(x.path)?' <span class="dim">Needs the move '+TSIDE.find(q=>q.k===x.path).move[0]+'.</span>':'')+(own?'':' '+cmpLine(g)+(pr<I.price?' <span class="good">Forge price.</span>':'')),btns:own?'':btn('forge',g,poor?'Needs '+pr+' gold':'Buy for '+pr+' gold','',poor?'':'go',poor)});};
  const all=smithList().slice().sort((a,b)=>ownItem(a)-ownItem(b)),mine=all.filter(g=>{const s=suitOf(ITEM[g]);return !s||suitMine(s);}),oth=all.filter(g=>!mine.includes(g)),so=S.mt&&S.mt.oth==='1';
  return shopTabs()+line(bld('forge')>1?'"The rare shelf is open. Bridge gear at two thirds, for you."':'"It goes on by itself if you have nothing there."')+`<div class="mlist"><h3 class="sm">For you</h3>${mine.map(row).join('')}${oth.length?`<button data-a="mtab" data-v="oth:${so?0:1}" class="mmore"><b>${so?'Hide':'Show'} ${oth.length} for other paths</b></button>`+(so?oth.map(row).join(''):''):''}</div>`;};
V.bforge=()=>{const lv=bld('forge'),cost=MARKGOLD(),poor=S.gold<cost;
  if(!lv)return shopTabs()+mnone('<b class="gold">No forge yet.</b> Benna works other people\'s iron on a borrowed fire. Build the Forge on the square and she will mark your weapons and armour.');
  const mk=(id,M,on)=>mrow('m:'+id,{ic:M.icon,name:M.name,line:M.desc,on,tag:on?'<i class="mtag ok">Worked</i>':mprice(cost,poor),desc:M.desc+(on?' <span class="dim">'+M.say+'</span>':''),btns:on?'':btn('mark',id,poor?'Needs '+cost+' gold':'Work it in for '+cost+' gold','',poor?'':'go',poor)});
  return shopTabs()+`<p class="mhint">One mark for each weapon and one for your armour. Change it whenever you like.</p><div class="mlist">${S.weapons.map(w=>`<h3 class="sm">${WPN[w].name}</h3>`+Object.keys(WMARK).map(m=>mk(w+':'+m,WMARK[m],wmarkOf(w)===m)).join('')).join('')}<h3 class="sm">Your armour</h3>${Object.keys(AMARK).map(m=>mk('armour:'+m,AMARK[m],S.amark===m)).join('')}</div>`;};

/* Wenna's stillroom */
V.still=()=>{const have=Object.keys(MAT).filter(m=>S.mats[m]>0);
  return `<div class="mwho"><img alt="" src="${portrait('i_still')}"><p>"Bring me the bits and I'll brew. No charge, I like the smell."</p></div>
  <div class="mmats">${have.length?have.map(m=>`<span title="${MAT[m].name}"><img alt="" src="${url(MAT[m].icon)}"><small>${MAT[m].name}</small><b>${S.mats[m]}</b></span>`).join(''):'<p class="mnone">Every monster you kill leaves something she can use.</p>'}</div>
  <div class="mlist">${Object.keys(BREW).sort((a,b)=>canBrew(b)-canBrew(a)).map(b=>{const B=BREW[b],n=b==='potion'?S.potions:S.brews[b]||0,ok=canBrew(b);
    return mrow('n:'+b,{ic:B.icon,name:B.name,line:cap(needTxt(b)),off:!ok,tag:(n?'<i class="mtag">×'+n+'</i>':'')+(ok?'<i class="mtag ok">Ready</i>':''),desc:B.desc+(n>=BREWMAX&&b!=='potion'?' You can carry '+BREWMAX+'.':''),btns:btn('brewmake',b,ok?'Brew it':'Needs '+needTxt(b),'',ok?'go':'',!ok)});}).join('')}</div>`;};

/* the Twelve Seals */
V.seals=()=>{const open=sealsDone()===12;
  return (open?'<p class="mhint gold">All twelve are broken. The Gate stands open.</p>':'')+`<div class="mseals">${SEALS.map(id=>{const n=NODES[id],e=EN[n.enemy],done=S.cleared[id];
    return `<div class="${done?'done':''}"><img alt="" src="${url(done?'i_seal':e.spr)}"><b>${done?e.name.replace(/,.*| in the Quarry| the Huntsman| Thornhide/,''):where(id).replace(', below','')}</b><small>${done?'gave you '+(e.gift?POW[e.gift].name:WPN[e.weapon].name):cap(e.kind.replace('Demigod of ',''))+(n.L==='d'?' · below':'')}</small></div>`;}).join('')}</div>`;};

/* the Journal: Quests, Stir, Beasts, Crowned, Lore. In Emberfall it is the notice board: jobs only */
const jtabOf=()=>S.jsec==='stir'||S.jsec==='beasts'||S.jsec==='champs'?S.jsec:S.jsec==='shards'||S.jsec==='tips'?'shards':'q';
function journalMenu(){const inV=S.back==='village',ids=Object.keys(QUESTS).filter(id=>questOn(id)),mq=myQuest(),tab=inV?'q':jtabOf();
  const live=ids.filter(id=>S.quests[id].st>0&&S.quests[id].st<9).sort((a,b)=>(b===mq)-(a===mq)),jobs=ids.filter(id=>S.quests[id].st===0),done=ids.filter(id=>S.quests[id].st===9),so=inV||S.mt&&S.mt.jobs==='1';
  const tabs=inV?'':`<div class="mtabs" role="tablist">${[['q','Quests'],['stir','Stir'],['beasts','Beasts'],['champs','Crowned'],['shards','Lore']].map(([k,n])=>`<button data-a="jsec" data-v="${k==='q'?'':k}" role="tab" aria-selected="${tab===k}" class="${tab===k?'on':''}"><b>${n}</b></button>`).join('')}</div>`;
  const body=tab==='stir'?stirCard():tab==='shards'?jSection('shards')+jSection('tips'):tab!=='q'?jSection(tab):
    (inV&&jobs.length?'<h3 class="sm">New jobs</h3>'+jobs.map(id=>jLine(id,true).replace('Not taken. ','')).join('')+(live.length?'<h3 class="sm">In progress</h3>':''):'')+(live.map(id=>jLine(id,inV)).join('')||(inV?'':mnone('No quest in hand. Look at the notice board in Emberfall.')))
    +(!inV&&jobs.length?`<button data-a="mtab" data-v="jobs:${so?0:1}" class="mmore"><b>${so?'Hide':'Show'} ${jobs.length} job${jobs.length>1?'s':''} waiting in Emberfall</b></button>`+(so?jobs.map(id=>jLine(id,false)).join(''):''):'')
    +(done.length?`<p class="mhint">Done: ${done.map(id=>QUESTS[id].name).join(' · ')}</p>`:'');
  return tabs+`<div class="mlist mj">${body}</div>`;}
V.quests=()=>journalMenu();

/* the square: what you can do now, what you can build, what people say */
V.village=()=>{const th=villageThreat().n,ks=Object.keys(BUILD),Rl=S.relics||{},mk=Object.keys(MARK).filter(x=>Rl[x]||hasMark(x));
  const ok=x=>x==='-'||(x&&(x[0]==='b'?BUILD[x.slice(2)]:mk.includes(x.slice(2)))),sel=ok(S.vsel)?S.vsel:(x=>x?'b:'+x:mk.find(canRaise)?'m:'+mk.find(canRaise):'')(ks.find(canBuild));
  const tile=(v,ic,nm,cl,foot)=>`<button data-a="vsel" data-v="${v}" class="vt ${cl}${sel===v?' on':''}" aria-label="${nm}"><img alt="" src="${url(ic)}"><b>${nm}</b>${foot}</button>`;
  const bt=ks.map(x=>{const B=BUILD[x],l=bld(x);return tile('b:'+x,B.icon,{wall:'Wall',tower:'Watch',granary:'Granary',hall:'Lamps',forge:'Forge'}[x]||B.names[0],(l?'has':'')+(canBuild(x)?' ok':''),`<span class="pips">${B.names.map((_,n)=>`<i class="${n<l?'on':''}"></i>`).join('')}</span>`);}).join('');
  const mt=mk.length?`<div class="vtiles mk">${mk.map(x=>tile('m:'+x,MARK[x].spr,MARK[x].name,hasMark(x)?'has':canRaise(x)?'ok':'','')).join('')}</div>`:'';
  const det=!sel||sel==='-'?'':sel[0]==='b'?bldCard(sel.slice(2))+(sel==='b:hall'?postRow():sel==='b:tower'?guardRow():''):markCard(sel.slice(2));
  const q=(a,ic,t,s,dis)=>`<button data-a="${a}" class="mq"${dis?' disabled':''}><img alt="" src="${url(ic)}"><b>${t}</b><small>${s}</small></button>`;
  return `<div class="mqs">${q('rest','i_moon','Sleep',S.hp<S.maxHp?'full health':'a night')}${q('buy','i_potion','Potion','12 gold',S.gold<12)}${q('shrine','idol','Offering',shrineCost()+' gold · Stir −10',S.gold<shrineCost()||S.stir<=0)}${q('stirup','idol','Wake him','Stir +10',S.stir>=80)}</div>
  <div class="panel hearth"><p class="mhold">${th?'<span class="bad">Nightmares are at the fences.</span> ':''}Holds back <b class="gold">${hearth()} Stir</b> each dawn. <span class="dim">Tonight +${nightRise()}.</span></p>
   <div class="mstores"><span><img alt="" src="${url('i_prov')}"><b>${S.prov||0}</b> Provisions</span><span><img alt="" src="${url('i_salv')}"><b>${S.salv||0}</b> Salvage</span></div>
   <div class="vtiles">${bt}</div>${mt}<div class="blds">${det}</div>
   <div class="homes" aria-label="Homes: ${homes()} of ${HOMEAT.length}">${HOMEAT.map((_,i)=>`<img alt="" class="${i<homes()?(homesLit()?'lit':'dark'):i<homeCap()?'room':'no'}" src="${url(i<homes()&&!homesLit()?'housedark':'house')}">`).join('')}<small>${homes()&&!homesLit()?'<span class="bad">dark: the Stir is Rising</span>':homes()<homeCap()?'next family: '+HOMECOST+' Provisions':homes()<HOMEAT.length?'build to make room':''}</small></div></div>
  ${talkHtml().replace('<h3>Talk of the square</h3>','')}`;};

/* before a boss: the three choices sit at the bottom, always on screen; your kit is one tap away, so it is not listed again */
{const old=V.scene;V.scene=()=>{const s=old(),i=s.indexOf('<div class="stack"><button data-a="fight"');return (i<0?s:s.slice(0,i)+`<div class="mfoot">${btn('gifts','','Kit','','',false,'i_echo')}${btn('fight','','Fight','','go',false,'i_sword')}${S.woke?'':btn('leave','','Walk away','','',false,'i_back')}</div>`);};}
{const old=V.talents;V.talents=()=>{const s=old(),i=s.lastIndexOf('<button data-a="gifts"');return i<0?s:s.slice(0,i);};}

/* Batch 11 (ChatGPT, approved by the director, 22 Dec 2026): Dark Walnut and Antique Brass. Files and stylesheet: px/b11/.
   ui11() only labels what render() has just drawn; every rule in walnut.css hangs off #app[data-ui11]. No game rules here. */
const UI11={map:'map',combat:'fight',scene:'story',event:'story',notice:'story',person:'story',village:'story',smith:'shop',bforge:'shop',still:'shop',gifts:'shop',quests:'journal',seals:'journal',create:'menu',path:'menu',talents:'menu',ending:'menu'};
const ui11ic=n=>'px/b11/icon-'+n+'.png';
function ui11(){
  const app=$('app');if(!app||!app.dataset||!app.querySelectorAll)return; // the bots run without a page
  const mode=UI11[S.screen];if(mode)app.dataset.ui11=mode;else{delete app.dataset.ui11;return;}
  app.querySelectorAll('.bar').forEach(b=>{b.classList.add('u11-meter');if(b.firstElementChild)b.firstElementChild.classList.add('u11-fill');});
  if(mode!=='fight')return;
  const grid=$('main').querySelector('.grid'),q=a=>grid&&grid.querySelector('[data-a="'+a+'"]');
  const strike=q('strike'),guard=q('guard');if(strike)grid.prepend(...[strike,guard].filter(Boolean)); // Strike and Guard first, on screen and for a screen reader
  const set=(b,n)=>{const i=b&&b.querySelector('img.ic');if(i)i.src=ui11ic(n);};
  if(strike&&S.wield[S.style]==='axe')set(strike,'axe');
  if(guardWay()!=='aim')set(guard,'guard');
  if(!(window.ART&&ART.map.i_heavy))set(q('heavy'),'heavy');/* batch 19A: the Heavy has its own icon */set(q('potion'),'pot');set(grid&&grid.querySelector('[data-a="bag"]:not(.go)'),'pot');set(grid&&grid.querySelector('[data-a="bag"].go'),'back');set(q('retreat'),'back');
}

if(typeof window!=='undefined'&&window.ART&&ART.img.jerkin)ITEM.jerkin.icon='i_jerkin'; // ChatGPT art
if(typeof window!=='undefined'&&window.ART){const old=tileCanvas,I=ART.img; // ChatGPT art: ChatGPT's cave floor, wall face, wall top and stairs
  tileCanvas=function(type,v,nb,f){const im=type==='cave'&&v>=5?I['b5:glow-moss-'+(v-4)]:type==='cave'?I[v===1?'slate-b':v===4?'fracture':'slate']:type==='cavewall'?I.wall:type==='cavetop'?I['wall-top']:type==='down'?I.descent:type==='stairs'?I['b5:ascent']:null; // the way up keeps its light steps: the batch has no 'up' stairs
    if(!im)return old(type,v,nb,f);const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(im,0,0);
    if(type==='cavetop'){x.fillStyle='rgba(6,5,8,.66)';x.fillRect(0,0,32,32);} // cap drawn dark, so walls and floor stay apart
    if(type==='cave'&&v===3)for(const [i,j] of [[4,6],[19,21],[24,8]]){x.fillStyle='#2a6a5a';x.fillRect(i-1,j,6,3);x.fillStyle='#4ab89a';x.fillRect(i,j,4,2);x.fillStyle='#b8fff0';x.fillRect(i+1,j,2,1);} // the glow-moss stays
    return c;};}
// art batch 04: ChatGPT's slate edges on the cave floor. The mask is N1 E2 S4 W8 NE16 SE32 SW64 NW128 (8 columns, 6 rows in the sheet)
// art batch 05: which animation frame a figure shows now. attack and hurt play once when a lunge or a hit starts; idle loops
function animFrame(m){const im=m.userData.baseMap?m.userData.baseMap.image:m.material.map&&m.material.map.image,a=im&&im.anim;if(!a)return null;
  const u=m.userData,now=performance.now()/1000;
  const big=a.idle&&a.idle.cell>=96,atk=u.act&&u.act.k==='attack'; // batch 08: a demigod's attack starts at the wind-up and is not restarted by the lunge
  if(u.die>0){u.act=null;}else if(a.hurt&&u.white>(u.pw||0)+.2)u.act={k:'hurt',t:now};else if(a.attack&&!(big&&atk)&&(u.lunge>(u.pl||0)+.2||big&&u.wind>(u.pwd||0)+.2))u.act={k:'attack',t:now};
  u.pw=u.white;u.pl=u.lunge;u.pwd=u.wind;
  if(u.act){const s=a[u.act.k],i=Math.floor((now-u.act.t)*1000/s.ms);if(s&&i<(s.n||4))return {img:s.img,cell:s.cell,i};u.act=null;}
  const s=a.idle;return s?{img:s.img,cell:s.cell,i:Math.floor(now*1000/s.ms+m.id%4)%(s.n||4)}:null;}
const IDLE_T=[[0,.6],[1,.48],[2,.6],[1,.48],[0,.36],[3,.12],[0,.24]];
function idleCol(t){let x=t%2.88;for(const [c,d] of IDLE_T){if(x<d)return c;x-=d;}return 0;}
// wall tops: rounded outer and inner corners (sheet rows: outer, inner; columns TL TR BL BR)
function capMask(c,r){const w=(x,y)=>tileAt('d',x,y)==='#';let m=0;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([dx,dy],q)=>{const h=w(c+dx,r),v=w(c,r+dy);if(!h&&!v)m|=1<<q;else if(h&&v&&!w(c+dx,r+dy))m|=16<<q;});return m;}
function capCorners(cv,m){const A=typeof window!=='undefined'&&window.ART&&ART.img['b5:wall-cap-corners'];if(!A||!m)return cv;const x=cv.getContext('2d');
  for(let q=0;q<4;q++){const row=m&(1<<q)?0:m&(16<<q)?1:-1;if(row<0)continue;const a=(q&1)*16,b=(q>>1)*16;
    x.fillStyle='#0c0a10';x.fillRect(a,b,16,16);x.drawImage(A,q*32+a,row*32+b,16,16,a,b,16,16);x.fillStyle='rgba(6,5,8,.66)';x.fillRect(a,b,16,16);}
  return cv;}
// deep props: which drawing replaces which, and its size on screen in tiles (width, height)
const DEEPART={column:{f:'deep-column',w:1.1,h:1.7},mushroom:{f:'deep-mushrooms',w:1,h:1.15},rock:{f:'deep-rock',w:1,h:1.15},rubble:{f:'deep-rubble',w:1.2,h:1.35},web:{f:'deep-web-gate',w:1.1,h:1.25}};
const animCanvas=new Map();
const SLATE47=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,19,23,27,31,38,39,46,47,55,63,76,77,78,79,95,110,111,127,137,139,141,143,155,159,175,191,205,207,223,239,255];
function slateMask(c,r){const f=(x,y)=>!'#~ '.includes(tileAt('d',x,y));const n=f(c,r-1),e=f(c+1,r),s=f(c,r+1),w=f(c-1,r);
  return (n?1:0)|(e?2:0)|(s?4:0)|(w?8:0)|(n&&e&&f(c+1,r-1)?16:0)|(s&&e&&f(c+1,r+1)?32:0)|(s&&w&&f(c-1,r+1)?64:0)|(n&&w&&f(c-1,r-1)?128:0);}
function slateEdge(cv,m){const A=typeof window!=='undefined'&&window.ART&&ART.img.slate47,i=SLATE47.indexOf(m);if(!A||m===255||i<0)return cv;
  const x=cv.getContext('2d'),sx=32*(i%8),sy=32*Math.floor(i/8),E=6,cut=(a,b,w,h)=>x.drawImage(A,sx+a,sy+b,w,h,a,b,w,h); // only the rim is drawn; the floor's own fill stays
  if(!(m&1))cut(0,0,32,E);if(!(m&4))cut(0,32-E,32,E);if(!(m&8))cut(0,0,E,32);if(!(m&2))cut(32-E,0,E,32);
  if((m&3)===3&&!(m&16))cut(32-E,0,E,E);if((m&6)===6&&!(m&32))cut(32-E,32-E,E,E);if((m&12)===12&&!(m&64))cut(0,32-E,E,E);if((m&9)===9&&!(m&128))cut(0,0,E,E);
  return cv;}
let lastMenu='';
function render(){
  if(S.end==='fallen'&&S.screen==='map'){S.c=null;S.screen='ending';} // v0.20: at 100 Stir Emberfall falls asleep
  head();
  const map=S.screen==='map',fight=S.screen==='combat'&&!!world;
  $('view').style.display=map||fight?'block':'none';
  $('view').className=fight?'arena':'';
  $('main').style.display=map?'none':'flex';
  let html=V[S.screen]();
  if(S.screen==='combat'){
    const c=S.c,e=EN[c.key];
    if(world)$('foebar').innerHTML=`<div class="nm"><b>${c.name}</b><small class="num" id="fht">${c.hp}/${c.maxHp}</small></div><div class="bar e"><i id="fhb" style="width:${c.hp/c.maxHp*100}%"></i></div><div class="kd"><small>${e.kind}</small>${mateRow(c,e)}</div>`;
    else html=`<div class="panel row"><img class="portrait" alt="" src="${portrait(e.spr)}"><div><h2>${c.name}</h2><span class="dim num">${e.kind}. <span id="fht">${c.hp}/${c.maxHp}</span></span><div class="bar e"><i id="fhb" style="width:${c.hp/c.maxHp*100}%"></i></div></div></div>`+html;
  }else $('foebar').innerHTML='';
  const keepTop=$('main').scrollTop;$('main').innerHTML=html;$('main').classList.toggle('fight',S.screen==='combat');
  {const mb=fight?$('main').querySelector('.movebar'):null,ch=fight?$('main').querySelector('.fchips'):null,fm=$('fmove');if(fm){fm.innerHTML='';if(ch)fm.appendChild(ch);if(mb)fm.appendChild(mb);}} // v0.31: and the state chips above them // v0.29 (review 2 cleanup 3): moves and distance sit on the fight picture, so Strike and Guard move up
  {const k=menuKey();if(k!==lastMenu)$('main').scrollTop=0;else $('main').scrollTop=keepTop;lastMenu=k;}if(jumpTo){const el=document.getElementById(jumpTo);jumpTo='';if(el)el.scrollIntoView({block:'start'});} // v0.28: the Stir card
  $('snd').firstElementChild.textContent=audio.isOn()?'Sound':'Muted';if($('snd').classList)$('snd').classList.toggle('muted',!audio.isOn());{const hk=$('hkit');if(hk&&hk.classList)hk.classList.toggle('has',S.tp>0);}
  if(S.flags&&S.flags.lootfx&&S.screen==='notice'){sfx(S.flags.lootfx==='legendary'?'legend':S.flags.lootfx==='keep'?'keep':'epic');S.flags.lootfx=null;} // v0.24: a loot moment rings
  if(S.screen==='combat'&&lastScr!=='combat'&&S.c)fightIntro(S.c);lastScr=S.screen; // v0.11: every fight opens with a wipe; bosses with their own intro
  menuBars(); // v0.63
  ui11(); // batch 11: before anything is measured or drawn
  audio.setMode(S.screen==='combat'?'fight':'calm');audio.setStir((S.stir||0)/100);
  if(S.screen==='talents')treeMount();
  fitFight(); // v0.50: the picture gives way so every fight button stays on screen (classes.js)
  if(world)world.sync();
  try{
    if(S.screen==='ending'||S.screen==='title'){if(S.screen==='ending')localStorage.removeItem(SAVE);}
    else save();
  }catch(e){}
}

/* ---------- v0.11: fight intros. Every fight opens with a wipe; demigods, champions and Oruun get their own full-screen intro ---------- */
let lastScr=null;
const INTRO={ // colours, background pattern and one short line for each demigod
 vessa:{c:['#3a2a50','#f0d060','#fff6c0'],pat:'rays',line:'"Put out your hand."'},
 hob:{c:['#123a36','#4aa890','#7fd8c8'],pat:'waves',line:'"You look warm. Come under."'},
 cinder:{c:['#3a1408','#d8782a','#f0d060'],pat:'flames',line:'"You look like you would burn."'},
 brakka:{c:['#1e2a12','#4a8f32','#8a6a3a'],pat:'zig',line:'"The gate is shut."'},
 aldous:{c:['#24201a','#d8c8a0','#f0d060'],pat:'rings',line:'"Kneel. It is easier."'},
 skarn:{c:['#1a1e2e','#5a4a6a','#f0d060'],pat:'bolts',line:'"Hold your shield up nice and high."'},
 rust:{c:['#2a1a12','#a84a32','#b8bcc4'],pat:'checker',line:'"Strike, then."'},
 corve:{c:['#16241a','#3a5a2a','#d8b84a'],pat:'stripes',line:'"Prey that swims is prey."'},
 twin:{c:['#26262a','#8a8680','#d8d0c0'],pat:'mirror',line:'"Twice." "Twice."'},
 silk:{c:['#1a0e1e','#5a4a6a','#e04a3a'],pat:'web',line:'"Every well ends in my lap."'},
 gorm:{c:['#1e140a','#6a4a2a','#7fd860'],pat:'roots',line:'"Stand still while the ground decides."'},
 nhal:{c:['#102030','#8ad0f0','#dc84e6'],pat:'shards',line:'"Cast at me. Please."'},
 oruun:{c:['#14081e','#7a48b0','#ff8af0'],pat:'spiral',line:'"Whose dream are you?"'}
};
const STYLEC={melee:['#3a1410','#c8503a','#ffb0a0'],ranged:['#12261a','#4a8f32','#c8f0a0'],magic:['#1e1230','#7a48b0','#f0c0ff']};
function introBg(t,w,h){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),[a,b,c]=t.c,cx=w/2,cy=h/2,R=Math.hypot(w,h);
  x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=b;x.strokeStyle=b;const rng=mulberry(w+h+t.pat.length*31);
  const P={
   rays(){for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,i*Math.PI/12,(i+1)*Math.PI/12);x.fill();}},
   spiral(){for(let i=0;i<12;i++){x.beginPath();for(let r=0;r<R;r+=4){const an=i*Math.PI/6+r/60;x.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r);}x.lineWidth=14;x.stroke();}},
   rings(){for(let r=R;r>0;r-=36){x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=(r/36|0)%2?b:a;x.fill();}},
   waves(){for(let y=-40;y<h+40;y+=34){x.beginPath();x.moveTo(0,h);for(let i=0;i<=w;i+=8)x.lineTo(i,y+Math.sin(i/40+y)*10);x.lineTo(w,y+40);x.lineTo(0,y+40);x.closePath();x.fillStyle=(y/34|0)%2?b:a;x.fill();}},
   flames(){for(let i=0;i<w;i+=26){const hh=h*(.35+rng()*.5);x.beginPath();x.moveTo(i-6,h);x.quadraticCurveTo(i+4,h-hh*.6,i+13,h-hh);x.quadraticCurveTo(i+22,h-hh*.5,i+32,h);x.fillStyle=rng()<.5?b:c;x.globalAlpha=.75;x.fill();x.globalAlpha=1;}},
   zig(){x.lineWidth=12;for(let y=0;y<h+40;y+=40){x.beginPath();for(let i=0;i<=w;i+=20)x.lineTo(i,y+((i/20)%2?14:-14));x.stroke();}},
   bolts(){for(let i=-h;i<w;i+=46){x.beginPath();x.moveTo(i,0);x.lineTo(i+h,h);x.lineWidth=18;x.stroke();}x.strokeStyle=c;x.lineWidth=3;for(let k=0;k<5;k++){let px=rng()*w,py=0;x.beginPath();x.moveTo(px,py);while(py<h){px+=rng()*30-15;py+=20+rng()*20;x.lineTo(px,py);}x.stroke();}},
   checker(){const s=34;for(let j=0;j<h/s+1;j++)for(let i=0;i<w/s+1;i++)if((i+j)%2){x.fillRect(i*s,j*s,s,s);}},
   stripes(){x.lineWidth=16;for(let i=-h;i<w+h;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i-h*.6,h);x.stroke();}},
   mirror(){x.fillRect(0,0,w/2,h);x.fillStyle=c;for(let y=0;y<h;y+=28){x.fillRect(w/2-4,y,8,14);}},
   web(){x.lineWidth=2;x.strokeStyle=c;x.globalAlpha=.55;for(let i=0;i<16;i++){x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(i*Math.PI/8)*R,cy+Math.sin(i*Math.PI/8)*R);x.stroke();}
     for(let r=30;r<R;r+=34){x.beginPath();for(let i=0;i<=16;i++){const an=i*Math.PI/8,rr=r-(i%2)*6;x.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr);}x.stroke();}x.globalAlpha=1;},
   roots(){x.lineWidth=6;for(let k=0;k<14;k++){let px=rng()*w,py=0;x.beginPath();x.moveTo(px,py);while(py<h){px+=rng()*24-12;py+=12;x.lineTo(px,py);}x.stroke();}},
   shards(){for(let k=0;k<40;k++){const px=rng()*w,py=rng()*h,s=20+rng()*60;x.beginPath();x.moveTo(px,py);x.lineTo(px+s*(rng()-.5),py+s);x.lineTo(px+s*(rng()-.2),py+s*.3);x.closePath();x.fillStyle=rng()<.5?b:c;x.globalAlpha=.6;x.fill();}x.globalAlpha=1;},
   crown(){for(let i=0;i<24;i+=2){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,i*Math.PI/12,(i+1)*Math.PI/12);x.fill();}x.fillStyle=c;x.globalAlpha=.25;x.fillRect(0,cy-30,w,60);x.globalAlpha=1;}
  };(P[t.pat]||P.rays)();
  return cv;
}
function fightIntro(c){
  if(window.NOFX||window.NOINTRO)return;
  const e=EN[c.key];if(!e)return;const old=$('intro');if(old)old.remove();
  const big=!e.mob||e.champ||e.qb,still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const t=INTRO[c.key]||(e.champ||e.qb?{c:[...STYLEC[e.style]].map((v,i)=>i===2?'#e8c25a':v),pat:'crown',line:(e.tell||'').split('. ')[0].replace(/\.?$/,'.')}:{c:STYLEC[e.style]||STYLEC.magic,pat:'stripes'});
  const el=document.createElement('div');el.id='intro';el.className=(big?'big':'small')+(still?' still':'');el.setAttribute('role','dialog');el.setAttribute('aria-label',c.name);
  const app=$('app').getBoundingClientRect(),w=Math.round(app.width),h=Math.round(app.height);
  let bars='';for(let i=0;i<8;i++)bars+=`<i style="top:${i*12.5}%;background:${t.c[0]};animation-delay:${i*28}ms" class="${i%2?'l':'r'}"></i>`;
  if(!big){
    const who=c.charge?'You charge the '+c.name+'!':c.foeCharge?'The '+c.name+' charges!':c.name+' blocks the way!';
    el.innerHTML=`<div class="bars">${bars}</div><div class="cap" style="color:${t.c[2]}">${who}</div>`;
    document.body.appendChild(el);sfx('wipe');
    const end=()=>{el.classList.add('out');setTimeout(()=>el.remove(),200);};el.addEventListener('click',end);setTimeout(end,still?300:720);return;
  }
  const sub=e.boss?(S.woke?'He is awake':'The last fight'):e.champ?'Crowned champion':e.qb?'Your own story':'Seal '+(sealsDone()+1)+' of 12';
  const bg=introBg(t,Math.round(w*1.6),Math.round(h*1.6));bg.className='ibg '+t.pat;
  el.innerHTML=`<div class="bars">${bars}</div><div class="stage" style="--c0:${t.c[0]};--c1:${t.c[1]};--c2:${t.c[2]}">
    <div class="band top">${c.key==='oruun'&&window.B19CARD&&B19CARD()?`<img class="foe" style="height:min(240px,94%)" alt="" src="${B19CARD()}">`:`<img class="foe" alt="" src="${url(e.spr)}">`}</div>
    <div class="band bot">${look25()?face25(144).replace('p25','p25 me'):heroPic(S.style,S.cls,'class="me"')}</div>
    <div class="vs">VS</div>
    <div class="plate"><small>${sub}</small><b>${c.name}</b><span>${e.kind}</span></div>
    <div class="plate mine"><small style="color:${REGION[titleOf()].col}">${titleName()}</small><b>${S.name||'You'}</b><span>Level ${S.lvl}</span></div>
    <div class="line">${t.line||''}</div><div class="skip">Tap to fight</div></div>`;
  el.querySelector('.stage').prepend(bg);
  document.body.appendChild(el);sfx('wipe');setTimeout(()=>sfx('intro'),330);setTimeout(()=>sfx('vs'),900);
  let done=false;const end=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>el.remove(),260);};
  el.addEventListener('click',()=>{if(Date.now()-t0>250)end();});const t0=Date.now();setTimeout(end,still?1600:3000);
}

/* ---------- the 3D world: two layers of pixel-art tiles, lit per vertex, with fog of war ---------- */
const YS=0.7;
const HG={s:new Float32Array(W*HH),d:new Float32Array(W*HH)};for(const L in LANDS)HG[L]=new Float32Array(W*HH);
(function(){
  for(const L of ['s','d'])for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){
    const t=mapAt(L,c,r),n=((c*7+r*13)%3+3)%3;
    if(L==='d'){HG.d[kAt(c,r)]=t==='#'?1.15+n*.12:t==='~'?-.5:0;continue;}
    let b=hAt(c,r);
    if(t==='#'){let m=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if(inMap(cc,rr)&&mapAt('s',cc,rr)!=='#')m=Math.max(m,hAt(cc,rr));}b=m+1.6+n*.45;}
    else if(t==='~'||t==='F')b-=.5;
    HG.s[kAt(c,r)]=b;
  }
  for(const L in ARENAHG)HG[L]=ARENAHG[L]; // v0.19: boss arenas
})();
const hgt=(L,c,r)=>!inMap(c,r)?(L==='d'?1.3:-2):HG[L][kAt(c,r)];
function look(L,t,c,r){
  const h=(c*31+r*17)%4,d=(c*53+r*29+c*r*7)%23,G={top:'grass',v:h};
  if(isArenaL(L))return arenaLook(arenaOfL(L),t,c,r,h,d);
  if(L==='d'){
    const F={top:'cave',v:h%2};
    if(typeof window!=='undefined'&&window.ART&&ART.img.slate){const q=(Math.imul(c*374761+r*668265+1,2246822519)>>>13)%100;F.v=q<8?4:q<36?1:0;} // mixed floor by cell, no checkerboard
    switch(t){
      case '#':return {top:'cavetop',v:0,side:'cavewall'};
      case '~':return {top:'water',v:h%2,anim:3};
      case 'c':return {...F,up:'column',big:.12,shadow:1};
      case 'C':return {...F,up:'crystal',big:.1,light:[.7,.85,1.25]};
      case 'm':return {...F,up:'mushroom',light:[1.2,.75,1.15]};
      case 'o':return {...F,up:'rock',shadow:1};
      case 'W':return {...F,up:'web',big:.05,gated:'kindle'};
      case 'R':return {...F,up:'rubble',big:.1,gated:'quake'};
      case '^':return {top:'stairs',v:0};
      case ':':return d%4===0?{top:'cave',v:typeof window!=='undefined'&&window.ART&&ART.img['b5:glow-moss-3']?5+(c*7+r*13)%3:3,light:[.5,1.15,1.05],moss:1}:{top:'cave',v:2}; // v0.36 (looks): glow-moss along the deep's long walks lights the way on
      default:return F;
    }
  }
  switch(t){
    case '#':return {top:'stone',v:h%2,side:'cliff'};
    case '~':{const dx=(c-16)/5.5,dz=(r-3)/2;return {top:dx*dx+dz*dz<1?'god':'water',v:h%2,anim:3};}
    case 'F':return {top:'water',v:h%2,anim:3};
    case '"':return {top:'barley',v:h%2,anim:2};
    case 'r':return {top:'marsh',v:h%2,up:'reeds',sway:1};
    case 't':return {...G,up:'tree',big:.22,sway:1,shadow:1};
    case 'a':return {...G,up:'apple',big:.22,sway:1,shadow:1};
    case 'p':return {...G,up:'pine',big:.22,sway:1,shadow:1};
    case 'o':return {...G,up:'rock',shadow:1};
    case 'c':return {...G,up:'column',big:.12,shadow:1};
    case 'g':return {...G,up:'grave',shadow:1};
    case 'x':return {...G,up:'bramble',big:.1,shadow:1};
    case 'f':return {...G,up:'fence'};
    case 'M':return {...G,up:'mill',big:.5,sway:1,shadow:1};
    case 'K':return {...G,up:'kiln',big:.25,sway:1,shadow:1,smoke:1,light:[1.3,1,.7]};
    case 'h':return {top:'path',v:h%2,up:(c+r)%2?'house':'house2',big:.3,shadow:1,smoke:1,light:[1.35,1.1,.75]};
    case 'i':return {top:'path',v:h%2,up:'idol',big:.12,shadow:1};
    case 's':case 'S':return {top:'stairs',v:0};
    case 'b':return {top:'planks',v:0};
    case 'q':return {top:'quarry',v:h%2};
    case 'v':return {top:'down',v:0};
    case 'G':return {top:'stone',v:0,up:'gate',big:.9,shadow:1,gated:'gate'};
    case 'u':return {...G,up:'thicket',big:.05,gated:'kindle'};
    case '.':return {...G,up:d===0?'flowers':d<3?'tuft':null};
    default:return {top:'path',v:h%2};
  }
}
function arenaLook(A,t,c,r,h,d){ // v0.19: an arena's floors and props, in its own palette
  const fl=A.floor,F={top:fl['.'],v:h%2},side=A.side;
  const P=(up,o)=>({...F,up,shadow:1,...o});
  switch(t){
    case '#':return A.deep?{top:'cavetop',v:0,side:'cavewall'}:{top:'stone',v:h%2,side};
    case '~':return {top:A.god&&(c+r)%3?'god':'water',v:h%2,anim:3,side};
    case '=':return {top:A.deep?'cave':'stone',v:1,side:A.deep?'cavewall':'cliff'};
    case 'r':return {top:'marsh',v:h%2,up:'reeds',sway:1,side};
    case 'b':return {top:'planks',v:0,side};
    case ',':return {top:fl[','],v:fl[',']==='barley'?h%2:(h+1)%2,anim:fl[',']==='barley'?2:fl[',']==='starvein'?2:0,side};
    case ':':return {top:fl[':'],v:h%2,side};
    case 'o':return P('rock');case 'c':return P('column',{big:.12});case 'i':return P('idol',{big:.12,...(A.god?{light:[1.25,.7,1.35]}:{})});case 'g':return P('grave');
    case 't':return P('tree',{big:.22,sway:1});case 'p':return P('pine',{big:.22,sway:1});case 'x':return P('bramble',{big:.1});case 'f':return {...F,up:'fence',side};
    case 'M':return P('mill',{big:.5,sway:1});case 'K':return P('kiln',{big:.25,smoke:1,light:[1.3,1,.7]});
    case 'C':return P('crystal',{big:.1,light:[.7,.85,1.25]});case 'm':return P('mushroom',{light:[1.2,.75,1.15]});
    default:return {...F,up:fl['.']==='grass'&&d===0?'flowers':fl['.']==='grass'&&d<3?'tuft':null,side};
  }
}
let world=null;
function buildWorld(){
  const COLS=32,ROWS=32,AT=document.createElement('canvas');AT.width=1024;AT.height=1024;const ax=AT.getContext('2d');
  const cells={};let nCell=0;
  function cell(k,make){if(k in cells)return cells[k];const i=nCell++;if(i>=COLS*ROWS)throw new Error('tile atlas full');ax.drawImage(make(),(i%COLS)*32,Math.floor(i/COLS)*32);return cells[k]=i;}
  function uvOf(ci,vf){const e=.5/1024,u0=(ci%COLS)/COLS+e,u1=(ci%COLS+1)/COLS-e,v1=1-Math.floor(ci/COLS)/ROWS-e,v0=v1-(1/ROWS-2*e)*vf;return [u0,v1,u1,v1,u1,v0,u0,v0];}
  const mkTex=cv=>{const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t;};
  const scene=new THREE.Scene(),DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
  const blobMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(spr('blob')),transparent:true,depthWrite:false,opacity:.75});
  const LAY={};
  for(const L of Object.keys(MAPS)){
    const LK=MAPS[L].map((row,r)=>[...row].map((t,c)=>look(L,t,c+LO,r+LO)));
    const cls=(c,r)=>!inMap(c,r)?null:LK[r-LO][c-LO].top;
    const nbOf=(c,r)=>{const me=cls(c,r),h=hgt(L,c,r);
      return DIRS.map(([dc,dr])=>{const o=cls(c+dc,r+dr);if(!o)return '';
        if(me==='water'||me==='god')return o==='water'||o==='god'?'':(o==='stone'||o==='cavetop')?'shade':L==='d'?'':'shore';
        if(me==='stone')return hgt(L,c+dc,r+dr)<h-.3?'rim':'';
        return PRI[me]&&PRI[o]>PRI[me]&&Math.abs(hgt(L,c+dc,r+dr)-h)<.01?o:'';});};
    const anims=[],spos=[],suv=[],sidx=[],smokers=[],mossers=[],lights=[],gated=[];
    function batch(){const B={pos:[],uv:[],base:[],idx:[],tile:[]};
      B.quad=(a,b,c2,d,ci,sh,vf,tile)=>{const n=B.pos.length/3;
        B.pos.push(...a,...b,...c2,...d);B.uv.push(...uvOf(ci,vf||1));
        for(let i=0;i<4;i++){const s=typeof sh==='number'?sh:sh[i];B.base.push(s,s,s);B.tile.push(tile);}
        B.idx.push(n,n+3,n+2,n,n+2,n+1);return n/4;};return B;}
    const LAND=batch(),PROPS=batch(),quad=LAND.quad;
    function wall(p,q,top,bottom,ci,sh,tile){const T=top,g=y=>sh*(.55+.45*(y-bottom)/(T-bottom));
      while(top-bottom>.01){const h=Math.min(1,top-bottom);quad([p[0],top,p[1]],[q[0],top,q[1]],[q[0],top-h,q[1]],[p[0],top-h,p[1]],ci,[g(top),g(top),g(top-h),g(top-h)],h,tile);top-=h;}}
    const ao=(c,r,cx,cz)=>{const h=hgt(L,c,r);let n=0;[[cx-1,cz-1],[cx,cz-1],[cx-1,cz],[cx,cz]].forEach(([a,b])=>{if(hgt(L,a,b)>h+.4)n++;});return Math.max(.42,1-.2*n);};
    for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){
      if(isLand(L)||mapAt(L,c,r)===' ')continue; // v0.19: the void around an arena; v0.82: the lands are flat only
      const T=LK[r-LO][c-LO],y=hgt(L,c,r)*YS,nb=nbOf(c,r),fr=T.anim||1,cs=[],tile=kAt(c,r);
      for(let f=0;f<fr;f++){const em=L==='d'&&T.top==='cave'?slateMask(c,r):255,cm=L==='d'&&T.top==='cavetop'?capMask(c,r):0;cs.push(cell([T.top,T.v,nb,f,em,cm].join('|'),()=>capCorners(slateEdge(tileCanvas(T.top,T.v,nb,f),em),cm)));}
      const q=quad([c,y,r],[c+1,y,r],[c+1,y,r+1],[c,y,r+1],cs[0],[ao(c,r,c,r),ao(c,r,c+1,r),ao(c,r,c+1,r+1),ao(c,r,c,r+1)],1,tile);
      if(fr>1)anims.push({B:LAND,q,cells:cs,off:(c*3+r*5)%fr,slow:fr===3?1:2});
      const sk=T.side||(L==='d'?'cavewall':'earth'),sd=cell(sk,()=>tileCanvas(sk,0));
      const ys=hgt(L,c,r+1)*YS,ye=hgt(L,c+1,r)*YS,yw=hgt(L,c-1,r)*YS;
      if(ys<y)wall([c,r+1],[c+1,r+1],y,ys,sd,.86,tile);
      if(ye<y)wall([c+1,r+1],[c+1,r],y,ye,sd,.58,tile);
      if(yw<y)wall([c,r],[c,r+1],y,yw,sd,.58,tile);
      if(T.light)lights.push([c+.5,r+.5,T.light]);if(T.moss)mossers.push([c+.5,hgt(L,c,r)*YS+.06,r+.5]); // v0.36: glow-moss in the deep
    }
    for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){
      if(isLand(L)||mapAt(L,c,r)===' ')continue;const T=LK[r-LO][c-LO],y=hgt(L,c,r)*YS;if(!T.up)continue;
      const big=T.big||0,tile=kAt(c,r),D=L==='d'&&typeof window!=='undefined'&&window.ART&&DEEPART[T.up],di=D&&ART.img['b5:'+D.f];
      if(di){const nx=Math.ceil(di.width/32),ny=Math.ceil(di.height/32),ox=(nx*32-di.width)/2,oy=ny*32-di.height,x0=c+.5-D.w/2,h=D.h;
        for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const ci=cell('d'+D.f+i+j,()=>{const cv=document.createElement('canvas');cv.width=cv.height=32;cv.getContext('2d').drawImage(di,ox-i*32,oy-j*32);return cv;});
          const xa=x0+D.w*i/nx,xb=x0+D.w*(i+1)/nx,ya=y+h*(1-j/ny),yb=y+h*(1-(j+1)/ny),za=r+.75*j/ny,zb=r+.75*(j+1)/ny;
          const q=PROPS.quad([xa,ya,za],[xb,ya,za],[xb,yb,zb],[xa,yb,zb],ci,1,1,tile);if(T.gated)gated.push({q,g:T.gated,c,r});}
        if(T.shadow){const n=spos.length/3,x1=c-.1,x2=c+1.3;spos.push(x1,y+.03,r+.4,x2,y+.03,r+.4,x2,y+.03,r+1.12,x1,y+.03,r+1.12);suv.push(0,1,1,1,1,0,0,0);sidx.push(n,n+3,n+2,n,n+2,n+1);}
        continue;}
      const a=cell('s'+T.up,()=>spr(T.up,0));
      const q=PROPS.quad([c-big,y+1.15+big*2,r],[c+1+big,y+1.15+big*2,r],[c+1+big,y,r+.75],[c-big,y,r+.75],a,1,1,tile);
      if(T.sway)anims.push({B:PROPS,q,cells:[a,cell('s'+T.up+'b',()=>spr(T.up,1))],off:(c*7+r*3)%4,slow:T.up==='mill'?1:2});
      if(T.gated)gated.push({q,g:T.gated,c,r});
      if(T.shadow){const n=spos.length/3,x0=c-.1-big,x1=c+1.3+big;spos.push(x0,y+.03,r+.4,x1,y+.03,r+.4,x1,y+.03,r+1.12,x0,y+.03,r+1.12);suv.push(0,1,1,1,1,0,0,0);sidx.push(n,n+3,n+2,n,n+2,n+1);}
      if(T.smoke)smokers.push([c+.75,y+1.5,r+.2,T.up!=='kiln']);
    }
    const grp=new THREE.Group();scene.add(grp);
    function build(B,mat){const geo=new THREE.BufferGeometry();B.uvAttr=new THREE.Float32BufferAttribute(B.uv,2);B.colAttr=new THREE.Float32BufferAttribute(B.base.slice(),3);B.posAttr=new THREE.Float32BufferAttribute(B.pos,3);
      geo.setAttribute('position',B.posAttr);geo.setAttribute('uv',B.uvAttr);geo.setAttribute('color',B.colAttr);geo.setIndex(B.idx);const m=new THREE.Mesh(geo,mat);grp.add(m);return m;}
    const sgeo=new THREE.BufferGeometry();sgeo.setAttribute('position',new THREE.Float32BufferAttribute(spos,3));sgeo.setAttribute('uv',new THREE.Float32BufferAttribute(suv,2));sgeo.setIndex(sidx);grp.add(new THREE.Mesh(sgeo,blobMat));
    // static light per vertex, from lamps, kilns, crystals and mushrooms
    [LAND,PROPS].forEach(B=>{B.stat=new Float32Array(B.pos.length);for(let i=0;i<B.pos.length;i+=3){let r=0,g=0,b=0;const x=B.pos[i],z=B.pos[i+2];
      lights.forEach(([lx,lz,col])=>{const f=Math.max(0,1-Math.hypot(x-lx,z-lz)/(L!=='s'?3.2:4.5));r=Math.max(r,f*col[0]);g=Math.max(g,f*col[1]);b=Math.max(b,f*col[2]);});B.stat[i]=r;B.stat[i+1]=g;B.stat[i+2]=b;}});
    LAY[L]={grp,LAND,PROPS,anims,smokers,mossers,gated,land:null,props:null};
    LAY[L].land=build(LAND,new THREE.MeshBasicMaterial({map:null,vertexColors:true,alphaTest:.5,side:THREE.DoubleSide}));
    LAY[L].props=build(PROPS,new THREE.MeshBasicMaterial({map:null,vertexColors:true,alphaTest:.5,side:THREE.DoubleSide,transparent:true}));
  }
  const atlas=mkTex(AT);for(const L in LAY){LAY[L].land.material.map=atlas;LAY[L].props.material.map=atlas;}
  scene.fog=new THREE.Fog(0x14171c,16,44);
  const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  // visuals (21 Dec, live session): the picture is drawn to a buffer, then graded in one pass like a film: muted colour,
  // cool shadows and warm highlights, a soft S-curve, a dark edge and a little grain. GRADE (dev/README.md "Visuals") holds the numbers.
  const GRADE={sat:.6,warm:[1.02,.97,.88],cool:[.03,.045,.06],con:.55,vig:.55,grain:.05,exp:.9};
  const PP=(()=>{const sc=new THREE.Scene(),cm=new THREE.OrthographicCamera(-1,1,1,-1,0,1),U={tex:{value:null},res:{value:new THREE.Vector2(1,1)},time:{value:0},sat:{value:GRADE.sat},warm:{value:new THREE.Vector3(...GRADE.warm)},cool:{value:new THREE.Vector3(...GRADE.cool)},con:{value:GRADE.con},vig:{value:GRADE.vig},grain:{value:GRADE.grain},exp:{value:GRADE.exp}};
    const mat=new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform sampler2D tex;uniform vec2 res;uniform float time,sat,con,vig,grain,exp;uniform vec3 warm,cool;varying vec2 vU;'+
        'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
        'void main(){vec3 c=texture2D(tex,vU).rgb*exp;c=vec3(c.r*.94+c.g*.08,c.g*.86+c.r*.07+c.b*.04,c.b*.86+c.g*.06);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);'+
        'c=c*warm+cool*(1.-l)*(1.-l);vec3 s=c*c*(3.-2.*c);c=mix(c,s,con);'+
        'float d=distance(vU,vec2(.5,.48));c*=1.-vig*smoothstep(.32,.86,d);'+
        'c+=(h(floor(vU*res*.5)+fract(time*7.)*61.)-.5)*grain;gl_FragColor=vec4(clamp(c,0.,1.),1.);}'});
    sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat));const sz=new THREE.Vector2();let rt=null;
    return {draw(ms){renderer.getDrawingBufferSize(sz);if(!rt||rt.width!==sz.x||rt.height!==sz.y){if(rt)rt.dispose();rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});}
      const dk=S.L==='d'?1:S.L==='s'&&light()<.7?.65:0;U.exp.value=GRADE.exp+.24*dk;U.con.value=GRADE.con-.22*dk;U.vig.value=GRADE.vig-.12*dk; // the deep and the night keep their readability
      renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);U.tex.value=rt.texture;U.res.value.copy(sz);U.time.value=(ms||0)/1000;renderer.render(sc,cm);},U};})();
  const cam=new THREE.PerspectiveCamera(40,1,.1,160);
  const at=(L,c,r)=>new THREE.Vector3(c+.5,hgt(L,c,r)*YS,r+.62);
  // visuals pass (19 Dec): sprites share the map's light. On the surface map they take the time of day's tint, the hero's lantern,
  // lit Emberlights and Emberfall's windows (LU, set in shade() and each frame); bright warm pixels on houses and lamps (uEm) keep glowing at night.
  const LU={uOn:{value:0},uAmb:{value:new THREE.Color(1,1,1)},uLan:{value:new THREE.Vector4(0,0,0,0)},uPt:{value:Array.from({length:10},()=>new THREE.Vector4(0,0,0,0))}};
  function flashify(mat){ // v0.08: a uniform that turns the sprite pure white for a frame or two when it is hit
    const uf={value:0},ue={value:0};mat.userData.uf=uf;mat.userData.ue=ue;
    const uo={value:1};mat.userData.uo=uo;
    mat.onBeforeCompile=sh=>{sh.uniforms.uFlash=uf;sh.uniforms.uOl=uo;sh.uniforms.uEm=ue;Object.assign(sh.uniforms,LU);
      sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec3 vWP;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\n\tvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uFlash;uniform float uOl;uniform float uEm;uniform float uOn;uniform vec3 uAmb;uniform vec4 uLan;uniform vec4 uPt[10];varying vec3 vWP;\nvoid main() {').replace('#include <map_fragment>','#include <map_fragment>\n\tif(diffuseColor.a<.5&&uOl>.5){float o=0.;vec2 e=vec2(1./32.,0.);o=max(o,texture2D(map,vUv+e.xy).a);o=max(o,texture2D(map,vUv-e.xy).a);o=max(o,texture2D(map,vUv+e.yx).a);o=max(o,texture2D(map,vUv-e.yx).a);if(o>.5)diffuseColor=vec4(.07,.055,.05,1.);}\n\tif(uOn>.5){vec3 li=min(uAmb*1.4,vec3(1.));float f=pow(max(0.,1.-distance(vWP.xz,uLan.xy)/uLan.z),1.3)*uLan.w;li+=vec3(1.,.8,.5)*f;for(int i=0;i<10;i++){float g=uPt[i].w*max(0.,1.-distance(vWP.xz,uPt[i].xy)/uPt[i].z);li+=vec3(1.,.74,.42)*g;}if(uEm>1.5)li=vec3(1.);float em=min(uEm,1.)*smoothstep(.22,.42,(diffuseColor.r+diffuseColor.g)*.5-diffuseColor.b)*step(.55,diffuseColor.r);diffuseColor.rgb*=mix(min(li,vec3(1.15)),vec3(1.12),em);}\n\tdiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.0),uFlash);');};
    mat.customProgramCacheKey=()=>'flash3';}
  const grade=lt=>{ // the time of day's colour: blue moonlight at night, gold at dusk and dawn, plain by day
    const g=Math.max(0,Math.min(1,(lt-.45)/.55)),w=Math.sin(g*Math.PI)*.9,n=[lt*.62,lt*.8,lt*1.32];
    return [0,1,2].map(i=>(n[i]+(1-n[i])*g)*(1+w*[.14,.0,-.24][i]));};
  const palOf={}; // the main colours of a sprite, for the burst when it dies
  function sprPal(name){if(palOf[name])return palOf[name];const d=spr(name).getContext('2d').getImageData(0,0,32,32).data,cnt={};
    for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const r=d[i],g=d[i+1],b=d[i+2];if(r+g+b<120)continue;const k='#'+[r,g,b].map(v=>(v>>4).toString(16)+(v>>4).toString(16)).join('');cnt[k]=(cnt[k]||0)+1;}
    return palOf[name]=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,5).concat(['#ffffff']);}
  const CARDS=[]; // visuals live (22 Dec): every card, for the pixel-art view
  function card(name,size){
    const g=new THREE.PlaneGeometry(size,size);g.translate(0,size/2,0);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:mkTex(spr(name)),side:THREE.DoubleSide,alphaTest:.5}));m.rotation.x=-.6;scene.add(m);flashify(m.material);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(size*1.15,size*.6),blobMat);sh.rotation.x=-Math.PI/2;scene.add(sh);
    m.userData={base:new THREE.Vector3(),lunge:0,flash:0,die:0,size,sh,white:0,sq:0,kb:new THREE.Vector3(),spr:name,wind:0,windR:5,tell:0};CARDS.push(m);return m;
  }
  const sites=NODES.map(n=>{
    const m=card(n.id===0?'house':n.event?'wisp':EN[n.enemy].spr,!n.event&&n.id!==0&&spr(EN[n.enemy].spr).art>=96?3:n.boss?2.7:n.id===0?1.7:n.event?1.1:1.55); // batch 08 demigods: 96 px frames, three tiles
    m.userData.base.copy(at(n.L,n.c,n.r));m.userData.home=m.userData.base.clone();m.userData.kind=n.event?'wisp':n.enemy||'house';m.userData.L=n.L;return m;});
  const chests=CHESTS.map(([L,c,r])=>{const m=card('chest',1);m.userData.base.copy(at(L,c,r));m.userData.kind='house';m.userData.L=L;return m;});
  const frags=FRAGS.map(([L,c,r])=>{const m=card('frag',1);m.userData.base.copy(at(L,c,r));m.userData.kind='wisp';m.userData.L=L;return m;});
  const mobs=[];
  function ensureMobs(){while(mobs.length<S.mobs.length){const k=S.mobs[mobs.length].k,m=card(EN[k].spr,k==='nightmare'?1.3:EN[k].champ?2.3:EN[k].qb?1.75:1.2);m.userData.kind=EN[k].champ||k;mobs.push(m);}} // v0.28: a class quest's small boss stands tall
  if(S.mobs)ensureMobs();else SPAWN.forEach(([k])=>{const m=card(EN[k].spr,EN[k].champ?2.3:1.2);m.userData.kind=EN[k].champ||k;mobs.push(m);});
  // v0.14: a small badge over every monster with a temper, so you can read a fight before you take it
  const badgeTex={};
  function badgeOf(tr){if(badgeTex[tr])return badgeTex[tr];const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');
    const col={swift:'#7fd8f0',hulking:'#d8a060',frenzied:'#ff6a5a',shelled:'#b8c8e0',ember:'#ffa040',grizzled:'#f0ecd8'}[tr]||'#fff';
    x.fillStyle='#1a1410';x.beginPath();x.arc(16,16,15,0,7);x.fill();x.fillStyle='#2b2721';x.beginPath();x.arc(16,16,12.5,0,7);x.fill();
    x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.arc(16,16,13.5,0,7);x.stroke();x.fillStyle=col;x.strokeStyle=col;x.lineWidth=3;x.lineJoin='miter';
    const poly=pts=>{x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();};
    if(tr==='swift'){[[8,0],[16,0]].forEach(([o])=>{x.beginPath();x.moveTo(o,9);x.lineTo(o+6,16);x.lineTo(o,23);x.stroke();});}
    else if(tr==='hulking'){x.fillRect(9,12,14,10);x.fillRect(11,9,10,3);x.fillStyle='#2b2721';x.fillRect(14,14,4,2);}
    else if(tr==='frenzied'){poly([[16,6],[19,13],[26,11],[21,17],[25,24],[17,20],[12,26],[12,19],[6,17],[12,13]]);}
    else if(tr==='shelled'){poly([[9,8],[23,8],[23,16],[16,25],[9,16]]);x.fillStyle='#2b2721';x.fillRect(15,10,2,12);}
    else if(tr==='ember'){poly([[16,5],[22,14],[23,20],[16,26],[9,20],[10,14],[13,17]]);x.fillStyle='#ffe080';poly([[16,14],[19,20],[16,24],[13,20]]);}
    else if(tr==='grizzled'){[10,15,20].forEach(a=>{x.beginPath();x.moveTo(a,8);x.lineTo(a+3,24);x.stroke();});}
    return badgeTex[tr]=mkTex(cv);}
  // v0.19: a ring of twigs on the ground under every nest a brood has sent out
  const nestTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');const g=x.createRadialGradient(32,32,4,32,32,30);g.addColorStop(0,'rgba(255,150,60,.75)');g.addColorStop(.6,'rgba(200,90,40,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
    for(let i=0;i<26;i++){const a=i/26*6.283,r=20+(i%3)*2;x.strokeStyle=i%2?'#3a2410':'#c08040';x.lineWidth=4;x.beginPath();x.moveTo(32+Math.cos(a)*r,32+Math.sin(a)*r);x.lineTo(32+Math.cos(a+.5)*(r+5),32+Math.sin(a+.5)*(r+5));x.stroke();}return cv;})();
  const nestTexs=[0,1,2,3].map(n=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.drawImage(nestTex,0,0); // v0.38: the eggs a nest has laid show on its ring
    [[20,47],[44,47],[32,53]].slice(0,n).forEach(([ex,ey])=>{x.fillStyle='#2a1a10';x.beginPath();x.ellipse(ex,ey+1,6,8,0,0,6.283);x.fill();x.fillStyle='#f2ead2';x.beginPath();x.ellipse(ex,ey,5,7,0,0,6.283);x.fill();x.fillStyle='#b89a6a';x.fillRect(ex-2,ey-1,2,2);x.fillRect(ex+1,ey+3,2,2);x.fillStyle='#ffffff';x.fillRect(ex-2,ey-5,2,3);});return mkTex(cv);});
  const nests=[];
  function nestFor(i){while(nests.length<=i){const n=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),new THREE.MeshBasicMaterial({map:nestTexs[0],transparent:true,depthWrite:false}));n.rotation.x=-Math.PI/2;n.renderOrder=3;n.visible=false;scene.add(n);nests.push(n);}return nests[i];}
  const badges=[];
  function badgeFor(i){while(badges.length<=i){const b=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));b.scale.set(.5,.5,1);b.visible=false;b.renderOrder=7;scene.add(b);badges.push(b);}return badges[i];}
  const beaconTex=[mkTex(spr('beacon',0)),mkTex(spr('beacon',1)),mkTex(spr('beacon',2))];
  // v0.25: a lamplighter standing beside every guarded Emberlight
  const lTex=[mkTex(spr('lamplighter',0)),mkTex(spr('lamplighter',1))],lCards=BEACONS.map(([c,r])=>{const m=card('lamplighter',1.1);m.userData.base.copy(at('s',c,r));m.userData.base.x+=.62;m.userData.base.z+=.12;m.userData.kind='house';m.visible=false;return m;});
  const beacons=BEACONS.map(([c,r])=>{const m=card('beacon',1.25);m.material.map=beaconTex[0];m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';return m;});
  // v0.21: what Emberfall builds stands on the map: the watchtower, the granary, palisade stakes (stone at level 2)
  const wallTex=[mkTex(spr('stakes',0)),mkTex(spr('stonewall',0))],bldCards=[];
  for(const k in BLDAT)BLDAT[k].forEach(([c,r])=>{const m=card(k==='wall'?'stakes':k,k==='tower'?2.3:k==='granary'||k==='hall'?1.75:k==='forge'?1.6:1.15); /* v0.26: Benna's forge */ m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';m.userData.bk=k;m.userData.cr=[c,r];m.visible=false;bldCards.push(m);});
  // v0.22: the watch on the map: one card per guard, walking tile to tile, lantern lit at night; S.gfx brings their clashes here
  const guardTex=[mkTex(spr('guard',0)),mkTex(spr('guard',1))],gCards=[];
  function gCard(i){while(gCards.length<=i){const m=card('guard',1.2);m.userData.kind='guard';m.userData.face=1;m.visible=false;gCards.push(m);}return gCards[i];}
  function gfx(e){const a=at('s',e.c,e.r),b=at('s',e.tc,e.tr),mid=a.clone().lerp(b,.55);mid.y+=.55;const G=gCards[e.gi];
    if(e.k==='wound'||e.k==='fell'){const t=a.clone();t.y+=.6;emit(t,{n:e.k==='fell'?26:10,colors:['#e07a6a','#a83a30','#dc84e6'],speed:2,up:.6,life:.5,size:.1,grav:-3});sfx(e.k==='fell'?'guardfall':'clash'); // v0.31: a guard wounded, or fallen
      if(e.k==='fell'){emit(t,{n:12,colors:['#ffe8a0','#ffd060'],up:1.2,speed:.3,life:1.6,size:.08,grav:1});number({userData:{base:a.clone(),size:.7}},e.nm+' falls','#e07a6a','tag',-4);}
      else if(G){G.userData.sq=-.9;number(G,'wounded','#e07a6a','tag',-4);}return;}
    if(e.k==='honey'){const t=a.clone();t.y+=.5;emit(t,{n:18,colors:e.water?['#a8e0f0','#e8ffff','#5ab0d8']:['#f0d060','#ffb020','#fff0b0'],ring:.4,speed:1.4,up:.6,life:.8,size:.1});if(e.h)number({userData:{base:a.clone(),size:.7}},'+'+e.h+(e.water?' health':' honey'),e.water?'#a8e8ff':'#ffd060','tag',-4);return;} // v0.38: a comb from the old skeps
    if(e.k==='horn'){const t=a.clone();t.y+=.5;emit(t,{n:16,colors:['#ff6a5a','#dc84e6','#ffd060'],ring:.45,speed:2.2,life:.6,size:.12});emit(t,{n:1,colors:['#ff6a5a'],ring:.5,speed:1.2,life:.7,size:.5,grow:1.6,alpha:.6});number({userData:{base:a.clone(),size:.7}},'the watch!','#ffd060','tag',-4);sfx('horn');return;} // v0.37 (answer 74): a horn on the watchtower as a Nightmare comes in reach
    if(G){G.userData.sq=-.9;G.userData.face=b.x<a.x?-1:1;}
    emit(mid,{n:14,colors:e.hedge?['#4a8f32','#6ab044','#e04a3a']:['#ffffff','#fff0a0','#ffd060'],ring:.25,speed:2.8,life:.32,size:.1}); /* v0.24: the thorn hedge tears green */emit(mid,{n:6,colors:['#dc84e6','#ff8af0'],speed:1.4,life:.45,size:.09,grav:-3});sfx('clash');
    if(e.k==='kill'){const t=b.clone();t.y+=.5;setTimeout(()=>{emit(t,{n:30,colors:['#dc84e6','#ff8af0','#7a48b0','#ffffff'],speed:3,up:1,life:.8,size:.15,grav:-4});emit(t,{n:10,colors:['#ffffff','#f0c0ff'],ring:.4,speed:1.6,life:.5,size:.2,grow:1.3,alpha:.7});sfx('spear');if(G)number(G,'speared!','#ffd060','tag',-4);},160);}}
  let lastEmber=0;
  const mark=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(spr('ring')),transparent:true,depthWrite:false}));mark.rotation.x=-Math.PI/2;mark.visible=false;scene.add(mark);let markT=0;
  const hero=card('hero',1.15);hero.userData.base.copy(at(S.L||'s',S.px??START[0],S.pz??START[1]));
  const heroTexC={},heroTexOf=(st,cls)=>{const n=heroName(st,cls);return heroTexC[n]||(heroTexC[n]=[mkTex(spr(n,0)),mkTex(spr(n,1))]);}; // v0.12: the hero wears his path's colours
  const ringTex=new THREE.CanvasTexture(spr('ring'));
  const mkRing=col=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.05),new THREE.MeshBasicMaterial({map:ringTex,transparent:true,depthWrite:false,color:col}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=3;scene.add(m);return m;};
  const heroRing=mkRing(0xffd060),foeRing=mkRing(0xff5040);
  // v0.13: a soft pillar of light over the next goal, seen from anywhere on the layer
  const pillarTex=(()=>{const cv=document.createElement('canvas');cv.width=32;cv.height=128;const x=cv.getContext('2d'),g=x.createLinearGradient(0,0,0,128);
    g.addColorStop(0,'rgba(255,220,120,0)');g.addColorStop(.55,'rgba(255,214,110,.55)');g.addColorStop(1,'rgba(255,240,190,.95)');x.fillStyle=g;x.fillRect(0,0,32,128);
    const h=x.createLinearGradient(0,0,32,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(.5,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=h;x.fillRect(0,0,32,128);return new THREE.CanvasTexture(cv);})();
  const pillar=new THREE.Group();[0,Math.PI/2].forEach(a=>{const g=new THREE.PlaneGeometry(1.1,7);g.translate(0,3.5,0);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:pillarTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.y=a+.6;m.renderOrder=6;pillar.add(m);});
  pillar.visible=false;scene.add(pillar);let lastGoal=-1,lastGoalP=0;
  const bell=card('bell',1.3);bell.visible=false;bell.userData.sh.visible=false;let bellDrop=null;
  // v0.15: arena features: glowing coals (flat on the ground), a high rock (a raised block you stand on), an ember shard (a small standing crystal)
  const coalTex=[mkTex(spr('coals',0)),mkTex(spr('coals',1))],ROCKH=.55;
  const rockMat=[new THREE.MeshBasicMaterial({color:0x6a665e}),new THREE.MeshBasicMaterial({map:mkTex(tileCanvas('stone',2)),color:0xe8e4dc}),new THREE.MeshBasicMaterial({color:0x48443e})];
  const flagTex=[0,1].map(lit=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d'); // v0.31: a flagstone of the old road in Gorm's root crown: four cut stones, worn, moss in the joints, a carved mark that glows while it still holds
    x.fillStyle='#2e2a24';x.fillRect(1,1,30,30);[[2,2,13,12,'#8c867a'],[16,2,14,9,'#7e786c'],[2,15,10,15,'#7a7468'],[13,12,17,18,'#888276']].forEach(([a,b,w,h,c])=>{x.fillStyle=c;x.fillRect(a,b,w,h);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(a,b,w,1);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(a,b+h-1,w,1);});
    x.fillStyle='#4a6a32';[[14,13],[15,24],[12,4],[2,13],[29,11],[22,30]].forEach(([a,b])=>x.fillRect(a,b,2,1));x.fillStyle='#5a4a30';[[6,8],[24,6],[20,22],[7,24]].forEach(([a,b])=>x.fillRect(a,b,1,1));
    x.strokeStyle=lit?'rgba(255,214,120,.95)':'rgba(40,36,30,.7)';x.lineWidth=1.4;x.beginPath();x.moveTo(21,16);x.lineTo(21,26);x.moveTo(17,19);x.lineTo(25,19);x.moveTo(18,24);x.lineTo(24,24);x.stroke();return mkTex(cv);});
  const poolTex=[mkTex(spr('pool',0)),mkTex(spr('pool',1))],lampTex=[mkTex(spr('lamp',0)),mkTex(spr('lamp',1))]; // v0.16
  const glowTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,226,140,.95)');g.addColorStop(.45,'rgba(255,200,100,.45)');g.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv);})();

  // visuals live (21 Dec): Oruun's Bed is dressed. Behind the arena the god rises out of his lake, a head made of night sky with stars
  // moving in it; his eyes open stage by stage and he flashes when he is hit. A starfield sky and dream motes rising off the glass.
  const ORU=(()=>{const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
    const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hsh(xi,yi,s),b=hsh(xi+1,yi,s),c=hsh(xi,yi+1,s),d=hsh(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
    const cv=document.createElement('canvas');cv.width=150;cv.height=170;const x=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
    function draw(t,open,crack,hurt){x.clearRect(0,0,150,170);const cx=75;
      for(let y=6;y<170;y++){const head=y<118?Math.sqrt(Math.max(0,1-((y-62)/56)**2))*48:0,sh=y>118?Math.sqrt(Math.max(0,1-((y-186)/68)**2))*80:0,neck=y>96?32+(y-96)*.9:0,w=Math.round(Math.max(head,sh,Math.min(neck,80)));if(w<=0)continue;
        for(let i=-w;i<=w;i++){const n=vn((cx+i)*.12,y*.12+t*.3,41);let c=n<.35?'#1c1438':n<.7?'#261a50':'#33246a';if(i<-w+3||(y<18&&i<0))c='#3c2c7a';if(i>w-2)c='#0c0820';if(i===-w||i===w||(y<9))c='#c070ff';
          if(hsh(cx+i,y,Math.floor(t*4+i))>.985)c=hsh(cx+i,y,9)>.5?'#ffb8ff':'#ffffff';x.fillStyle=c;x.fillRect(cx+i,y,1,1);}}
      for(let k=0;k<8;k++){const sx=cx+(k<4?-46+k*4:34+(k-4)*4),len=30+Math.round(hsh(k,5,1)*30);for(let j=0;j<len;j++){x.fillStyle=j%5?'#2e2262':'#4a3a90';x.fillRect(sx+Math.round(Math.sin(j*.2+t*2+k)*1.5),26+j+(k%2)*4,1,1);}}
      const ey=60;for(const s2 of[-1,1]){const ex=cx+s2*20,hg=open>.05?Math.round(1+open*6):0;
        if(hg){for(let i=-9;i<=9;i++){const hh=Math.round(hg*Math.cos(i/9*1.5708));x.fillStyle='#08040f';x.fillRect(ex+i,ey-hh,1,hh*2+1);}x.fillStyle=hurt>.3?'#ffffff':'#ff5ad0';x.fillRect(ex-3,ey-Math.min(3,hg),7,Math.min(7,hg*2+1));x.fillStyle='#ffe8ff';x.fillRect(ex-1,ey-1,2,2);}
        for(let i=-10;i<=10;i++){x.fillStyle='#f0b0ff';x.fillRect(ex+i,ey-Math.round(hg*Math.cos(i/10*1.5708))-Math.round(i*i/40)+(hg?0:2),1,1);}}
      for(let i=-8;i<=8;i++){x.fillStyle='#c890f0';x.fillRect(cx+i,92+Math.round(Math.abs(i)/4)*(open>.5?-1:1),1,1);}
      if(crack>0){x.fillStyle='#fff0c0';let px=cx-30,py=30;for(let j=0;j<40*crack;j++){px+=hsh(j,7,2)>.5?1:0;py+=1;x.fillRect(px+Math.round(Math.sin(j*.7)*3),py,2,1);}px=cx+26;py=24;for(let j=0;j<46*crack;j++){py+=1;x.fillRect(px+Math.round(Math.sin(j*.5)*4)-(j>>3),py,2,1);}}
      if(hurt>0){x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(255,255,255,${Math.min(1,hurt).toFixed(2)})`;x.fillRect(0,0,150,170);x.globalCompositeOperation='source-over';}
      tex.needsUpdate=true;}
    const g=new THREE.Group();g.visible=false;scene.add(g);
    const head=new THREE.Mesh(new THREE.PlaneGeometry(15,17),new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.5,fog:false,depthWrite:true}));g.add(head);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xb050ff,blending:THREE.AdditiveBlending,transparent:true,opacity:.55,fog:false,depthWrite:false}));halo.scale.set(20,20,1);g.add(halo);
    const sky=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const k=c.getContext('2d'),gr=k.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#05040c');gr.addColorStop(.55,'#140c28');gr.addColorStop(1,'#2a1444');k.fillStyle=gr;k.fillRect(0,0,64,256);
      for(let n=0;n<70;n++){k.fillStyle=n%5?'rgba(200,190,240,.45)':'rgba(255,255,255,.8)';k.fillRect(Math.floor(hsh(n,1,3)*64),Math.floor(hsh(n,2,3)*200),1,1);}const t2=new THREE.CanvasTexture(c);t2.magFilter=THREE.NearestFilter;return t2;})();
    const MN2=140,mp=new Float32Array(MN2*3),mv=[];const mg=new THREE.BufferGeometry();mg.setAttribute('position',new THREE.BufferAttribute(mp,3));
    const mm=new THREE.Points(mg,new THREE.PointsMaterial({color:0xff9af0,size:.11,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(mm);
    let ax=16,az=16,frameN=0,on=false;
    for(let i=0;i<MN2;i++)mv.push([Math.random()*14-7,Math.random()*4,Math.random()*10-5,.2+Math.random()*.5,Math.random()*6]);

    return {update(t,dt,F){const A=S.L==='A_oruun'&&arena;if(!A){if(on){g.visible=false;scene.background=null;on=false;}return;}
      if(!on){on=true;g.visible=true;scene.background=sky;const B=ARENAS.oruun.boss||[16,14];ax=B[0]+.5;az=B[1]+.5;}
      const ph=(S.c&&S.c.phase)||1,open=[0,0,.45,.8,1][ph]*(.8+.2*Math.sin(t*1.3)),u=F?F.userData:{},hurt=u.white>0?.85:0;
      const P=window.__ORUP||{dz:8,y:-2.5,s:1.05};head.scale.set(P.s,P.s,1);head.position.set(ax,P.y+Math.sin(t*.6)*.25,az-P.dz);halo.position.set(ax,P.y+.6,az-P.dz-.7);halo.material.opacity=.75+.2*Math.sin(t*1.4)+(ph-1)*.06;halo.scale.set(16*P.s+2,16*P.s+2,1);
      if(frameN++%2===0)draw(t,open,ph>=3?Math.min(1,(ph-2)*.6):0,hurt);
      for(let i=0;i<MN2;i++){const o=mv[i];o[1]+=dt*o[3];if(o[1]>5)o[1]=0;mp[i*3]=ax+o[0]+Math.sin(t*.7+o[4])*.3;mp[i*3+1]=o[1]-.2;mp[i*3+2]=az+2+o[2];}mg.attributes.position.needsUpdate=true;
      mm.material.opacity=.6+.25*Math.sin(t*2);}};})();
  const featM=[];
  // v0.23: the village you can see: a house for every family come home (windows glow at night, dark when the Stir is Rising),
  // villagers who walk the square by day, and the cart by the gate for a day after a seal breaks
  const homeTex=[mkTex(spr('house',0)),mkTex(spr('housedark',0))],hCards=HOMEAT.map(([c,r],hi)=>{const m=card('house',1.55);m.material.map=homeTex[0];m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';m.userData.cr=[c,r];m.userData.hi=hi;m.visible=false;
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;gl.visible=false;scene.add(gl);m.userData.glow=gl;return m;});
  const vTex=[[mkTex(spr('villager',0)),mkTex(spr('villager',1))],[mkTex(spr('villager2',0)),mkTex(spr('villager2',1))]],vCards=[],vPos=[];let vTurn=-1;
  const sqTiles=(()=>{const o=[];for(let r=VILLAGE[1]-2;r<=VILLAGE[1]+2;r++)for(let c=VILLAGE[0]-2;c<=VILLAGE[0]+2;c++)if(!(c===VILLAGE[0]&&r===VILLAGE[1])&&!SOLID.includes(tileAt('s',c,r))&&!'vG^h'.includes(tileAt('s',c,r)))o.push([c,r]);return o;})();
  const villagersOut=()=>S.screen==='map'&&!night()&&stepOf()<4?Math.min(5,1+homes()):0;
  function vCard(i){while(vCards.length<=i){const m=card('villager',1.05);m.material.map=vTex[vCards.length%2][0];m.userData.kind='guard';m.userData.face=1;m.visible=false;vCards.push(m);}return vCards[i];}
  function walkVillagers(){const n=villagersOut();while(vPos.length<n){const t=sqTiles[Math.floor(Math.random()*sqTiles.length)];vPos.push([t[0],t[1]]);}vPos.length=Math.min(vPos.length,Math.max(n,0));
    vPos.forEach(p=>{if(Math.random()<.6){const o=sqTiles.filter(([c,r])=>Math.abs(c-p[0])+Math.abs(r-p[1])===1&&!(S.px===c&&S.pz===r));if(o.length){const t=o[Math.floor(Math.random()*o.length)];p[0]=t[0];p[1]=t[1];}}});}
  // v0.32 (living world): a villager within 3 tiles says one short line over their head, at most one every 4 turns (people.js barkLine)
  let bark=null,barkT=-99,barkLast='';
  function sayBark(){if(S.screen!=='map'||S.L!=='s'||window.NOFX||S.turn>=barkT&&S.turn-barkT<4)return;let bi=-1,bd=4;vPos.forEach((p,i)=>{const d=Math.max(Math.abs(p[0]-S.px),Math.abs(p[1]-S.pz));if(d<bd&&vCards[i]&&vCards[i].visible){bd=d;bi=i;}});if(bi<0)return;
    const t=barkLine(barkLast);if(!t)return;barkLast=t;barkT=S.turn;if(bark)bark.el.remove();const el=document.createElement('span');el.className='bark u11-talk';el.dataset.tail='';el.textContent=t;$('fxl').appendChild(el);bark={el,i:bi,until:performance.now()+3600};sfx('bark');setTimeout(()=>{if(bark&&bark.el===el){el.remove();bark=null;}},3600);}
  // v0.35 (smarter monsters, behaviour 2): the one a hurt monster called walks in with a red count over its head and a red trail ahead of it
  let callEl=null;
  function placeCall(ms){const c=S.c,i=c&&c.called>=0&&S.screen==='combat'?c.called:-1,m=i>=0?mobs[i]:null,o=i>=0?S.mobs[i]:null;
    if(!m||!o||!o.alive||o.L!==S.L){if(callEl)callEl.style.display='none';return;}
    m.visible=true;if(!callEl){callEl=document.createElement('span');callEl.className='callb';$('fxl').appendChild(callEl);}
    const v=m.userData.base.clone();v.y+=m.userData.size*1.1;v.project(cam);const vw=$('view').clientWidth,vh=$('view').clientHeight;
    callEl.textContent=c.helpIn?'!':'! '+c.help;callEl.className='callb'+(c.helpIn?' in':'');callEl.style.display='';{const fl=PX.on?PX.spot(m.userData.base):null,x=fl?fl[0]*vw:(v.x+1)/2*vw,y=fl?fl[1]*vh-50*vw/390:(1-v.y)/2*vh;callEl.style.left=Math.max(20,Math.min(vw-20,x))+'px';callEl.style.top=Math.max(fl?34:86,y)+'px';} // v0.79: in the flat view the count goes over its head, not on it
    if(!still&&!c.helpIn&&Math.random()<.35){const P=(c.helpPath||[]);if(P.length){const [x,z]=P[Math.floor(Math.random()*P.length)],p=at(S.L,x,z);emit(new THREE.Vector3(x+.5,p.y+.08,z+.5),{n:1,colors:['#ff6a5a','#c8382c'],up:.15,speed:.05,life:.8,size:.09});}}}
  function placeBark(){if(!bark)return;const m=vCards[bark.i];if(!m||!m.visible||S.screen!=='map'){bark.el.style.display='none';return;}const v=m.userData.base.clone();v.y+=m.userData.size*1.05;v.project(cam);const vw=$('view').clientWidth,vh=$('view').clientHeight;
    let x=(v.x+1)/2*vw,y=(1-v.y)/2*vh;{const h=hero.userData.base.clone();h.y+=hero.userData.size*.5;h.project(cam);const hx=(h.x+1)/2*vw,hy=(1-h.y)/2*vh,bh=bark.el.offsetHeight||50; // never cover the hero: step the bubble sideways
      if(Math.abs(x-hx)<95&&hy<y+10&&hy>y-bh-40)x=hx+(x>=hx?1:-1)*110;}
    bark.el.style.display='';const bl=Math.max(100,Math.min(vw-100,x)),bw=bark.el.offsetWidth||150;bark.el.style.left=bl+'px';bark.el.style.setProperty('--speaker-x',Math.max(20,Math.min(bw-20,x-bl+bw/2))-12+12+'px'); // the tail points at whoever speaks
    bark.el.style.top=Math.max(60,y)+'px';}
  // v0.24: landmarks raised from seal relics stand round the square; the Moth lantern glows at night
  const mCards=Object.keys(MARK).map(k=>{const [c,r]=MARK[k].at,m=card(MARK[k].spr,k==='aldous'?2.1:k==='vessa'?1.75:k==='brakka'?1.25:1.35);m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';m.userData.mk=k;m.userData.cr=[c,r];m.visible=false;
    if(k==='vessa'){const gl=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;gl.visible=false;scene.add(gl);m.userData.glow=gl;}return m;});
  // v0.27: the people of Emberfall. Tap one to walk up and talk; a gold mark means they have something for you
  const pKeys=Object.keys(PEOPLE),askTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');x.fillStyle='#1a1410';x.beginPath();x.arc(16,16,15,0,7);x.fill();x.fillStyle='#f0d060';x.beginPath();x.arc(16,16,12.5,0,7);x.fill();x.fillStyle='#1a1410';x.fillRect(14,7,4,11);x.fillRect(14,21,4,4);return mkTex(cv);})();
  const pCards=pKeys.map(k=>{const [c,r]=PEOPLE[k].at,m=card(PEOPLE[k].spr,1.2);m.userData.base.copy(at('s',c,r));m.userData.kind='house';m.userData.L='s';m.userData.pk=k;m.visible=false;
    const b=new THREE.Sprite(new THREE.SpriteMaterial({map:askTex,transparent:true,depthWrite:false}));b.scale.set(.5,.5,1);b.visible=false;b.renderOrder=7;scene.add(b);m.userData.ask=b;
    if(PEOPLE[k].kiln){const kc=card('kiln',1.25),[kx,kz]=PEOPLE[k].kiln;kc.userData.base.copy(at('s',kx,kz));kc.userData.kind='house';kc.visible=false;m.userData.kc=kc; // v0.37 (answer 70): Orrin's kiln stands behind him; its side oven glows
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5,color:0xffa050}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;gl.visible=false;scene.add(gl);m.userData.kglow=gl;}
    if(k==='hild'){const gl=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;gl.visible=false;scene.add(gl);m.userData.glow=gl;}return m;});
  // v0.28: step 2 of your class quest is marked on the map: a gold mark over the place, and a slow pillar of light you can see from afar
  const qMark=new THREE.Sprite(new THREE.SpriteMaterial({map:askTex,transparent:true,depthWrite:false}));qMark.scale.set(.6,.6,1);qMark.visible=false;qMark.renderOrder=7;scene.add(qMark);
  const qBeam=new THREE.Mesh(new THREE.PlaneGeometry(.5,3.2),new THREE.MeshBasicMaterial({color:0xf0d060,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));qBeam.visible=false;qBeam.renderOrder=6;scene.add(qBeam);
  // v0.29: Tam, the woodcutter's boy, waits in the Thornwood under a gold light; once found he walks one step behind you
  const tamCard=card('tam',1);tamCard.userData.kind='guard';tamCard.userData.face=1;tamCard.visible=false;
  const tMark=new THREE.Sprite(new THREE.SpriteMaterial({map:askTex,transparent:true,depthWrite:false}));tMark.scale.set(.5,.5,1);tMark.visible=false;tMark.renderOrder=7;scene.add(tMark);
  const tBeam=new THREE.Mesh(new THREE.PlaneGeometry(.5,3.2),new THREE.MeshBasicMaterial({color:0xf0d060,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));tBeam.visible=false;tBeam.renderOrder=6;scene.add(tBeam);
  // v0.30: the washerwoman's ring: three glints in the reeds by the marsh road while you are searching
  const glintTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');x.fillStyle='rgba(255,246,200,.95)';x.beginPath();x.moveTo(16,1);x.lineTo(19,13);x.lineTo(31,16);x.lineTo(19,19);x.lineTo(16,31);x.lineTo(13,19);x.lineTo(1,16);x.lineTo(13,13);x.closePath();x.fill();x.fillStyle='#fff';x.beginPath();x.arc(16,16,3,0,7);x.fill();const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t;})();
  const gCardsF=[0,1,2].map(()=>{const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glintTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));g.scale.set(.42,.42,1);g.visible=false;g.renderOrder=7;scene.add(g);return g;});
  const sCards={},sHint={}; // v0.34: a small stone marks each secret you have found (finds.js)
  let wdoor=null,wlamp=null,wdoorOpen=false; // v0.39: the Gate-warden's door and his lamp in the deep's west walk
  let skep=null; // v0.38: the old skeps stand in the orchard once found (finds.js SECRETS.bees)
  const cartCard=card('cart',1.3);cartCard.userData.base.copy(at('s',VILLAGE[0]+2,VILLAGE[1]+1));cartCard.userData.kind='house';cartCard.visible=false;
  function featMesh(i,k){let m=featM[i];if(m&&m.userData.k===k)return m;if(m){m.visible=false;scene.remove(m);if(m.userData.sh)scene.remove(m.userData.sh);if(m.userData.glow)scene.remove(m.userData.glow);}
    if(k==='pool'){m=new THREE.Mesh(new THREE.PlaneGeometry(1.02,1.02),new THREE.MeshBasicMaterial({map:poolTex[0],transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=3;scene.add(m);m.userData={k};return featM[i]=m;}
    if(k==='burning'||k==='burnt'||k==='pooldry'){m=card({burning:'reedbed',burnt:'reedtrod',pooldry:'thornash'}[k],k==='burning'?1.45:.5);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.60
    if(k==='pillar'){m=card('echopillar',1.9);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.25: the Twin's echo pillars
    if(k==='rubble'){m=card('rubble',1.05);m.userData.k=k;m.userData.kind='house';return featM[i]=m;}
    if(k==='hedge'||k==='ash'){m=card(k==='hedge'?'thornwall':'thornash',k==='hedge'?1.5:.8);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.27: Brakka's thorn walls
    if(k==='shaft'){m=new THREE.Mesh(new THREE.CylinderGeometry(.36,.5,6,14,1,true),new THREE.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:.16,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.renderOrder=6;scene.add(m);m.userData={k}; // v0.30: daylight down an old well shaft into Mother Silk's lap
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.6}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;scene.add(gl);m.userData.glow=gl;return featM[i]=m;}
    if(k==='flag'){m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:flagTex[1],transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=2;scene.add(m);m.userData={k}; // v0.31: Gorm's flagstones
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.3,color:0xffd890}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;scene.add(gl);m.userData.glow=gl;return featM[i]=m;}
    if(k==='pane'||k==='pane0'){m=card(k==='pane'?'glasspane':'glassburst',k==='pane'?2.1:.8);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.33: Nhal's glass panes
    if(k==='colours'||k==='colours0'){m=card(k==='colours'?'standard':'standardcut',k==='colours'?2.2:.9);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.32: the Rust Knight's standards
    if(k==='shaft0'){m=card('silkcurtain',2.3);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.30: the well she has spun shut
    if(k==='cairn'){m=card('stormcairn',1.4);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.29: the storm cairns on Skarn's perch
    if(k==='rope'||k==='rope0'){m=card(k==='rope'?'bellrope':'ropecut',k==='rope'?2.6:.8);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.28: Aldous's bell ropes
    if(k==='reeds'||k==='trodden'){m=card(k==='reeds'?'reedbed':'reedtrod',k==='reeds'?1.45:.5);m.userData.k=k;m.userData.kind='house';return featM[i]=m;} // v0.26: the reed stands on Corve's isle
    if(k==='lamp'){m=card('lamp',1.75);m.userData.k=k;const gl=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.2),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));gl.rotation.x=-Math.PI/2;gl.renderOrder=3;scene.add(gl);m.userData.glow=gl;return featM[i]=m;}
    if(k==='coals'){m=new THREE.Mesh(new THREE.PlaneGeometry(.94,.94),new THREE.MeshBasicMaterial({map:coalTex[0],transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=1;scene.add(m);m.userData={k};}
    else if(k==='rock'){const g=new THREE.BoxGeometry(.96,ROCKH,.96);g.translate(0,ROCKH/2,0);m=new THREE.Mesh(g,[rockMat[0],rockMat[0],rockMat[1],rockMat[2],rockMat[0],rockMat[0]]);scene.add(m);m.userData={k};}
    else{m=card('eshard',.75);m.userData.k=k;m.userData.kind='wisp';}
    return featM[i]=m;}
  const featY=(c,r)=>S.c&&featAt(c,r)==='rock'?ROCKH:0;
  function feats(ms){
    if(S.c&&S.c.key==='skarn'&&S.c.arena&&S.screen==='combat'&&!still&&Math.random()<.35){const z=S.c.az-4+Math.random()*9,y=.5+Math.random()*1.6; // v0.29: wind streams across Skarn's perch
      emit(new THREE.Vector3(S.c.ax-7,y,z),{n:1,colors:['#e8f0f8','#b8c8d8','#9aaabb'],to:new THREE.Vector3(S.c.ax+8,y+(Math.random()-.5)*.6,z+(Math.random()-.5)),life:1.1,size:.05});}
    const F=S.c&&S.c.feat&&S.screen==='combat'?S.c.feat.filter(f=>!f.used):[];
    featM.forEach((m,i)=>{if(i>=F.length){m.visible=false;if(m.userData.sh)m.userData.sh.visible=false;if(m.userData.glow)m.userData.glow.visible=false;}});
    F.forEach((f,i)=>{const m=featMesh(i,f.k),p=at(S.L,f.c,f.r);m.visible=true;
      if(f.k==='coals'){m.position.set(f.c+.5,p.y+.04,f.r+.5);m.material.map=coalTex[Math.floor(ms/260)%2];m.material.opacity=.85+.15*Math.sin(ms/180);
        if(!still&&Math.random()<.12)emit(new THREE.Vector3(f.c+.2+Math.random()*.6,p.y+.1,f.r+.3+Math.random()*.5),{n:1,colors:['#ffb040','#ff7a2a','#ffe080'],up:.9,speed:.15,life:.8,size:.07});}
      else if(f.k==='rock')m.position.set(f.c+.5,p.y,f.r+.5);
      else if(f.k==='pool'){m.position.set(f.c+.5,p.y+.06,f.r+.5);m.material.map=poolTex[Math.floor(ms/420)%2];if(!still&&Math.random()<.05)emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+.1,f.r+.4+Math.random()*.3),{n:1,colors:['#cff4ff','#9ae8f0'],up:.35,speed:.08,life:.6,size:.05});}
      else if(f.k==='reeds'||f.k==='trodden'||f.k==='burning'||f.k==='burnt'||f.k==='pooldry'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='reeds'&&!still)m.rotation.z=Math.sin(ms/700+f.c)*.035;} // the reeds lean in the wind off the water
      else if(f.k==='hedge'||f.k==='ash'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(!still){if(f.k==='hedge'){const near=S.c.briar>0&&Math.max(Math.abs(f.c-S.c.fx),Math.abs(f.r-S.c.fz))<=1;m.rotation.z=Math.sin(ms/(near?90:900)+f.c)*(near?.05:.015);}else if(Math.random()<.08)emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+.25,f.r+.6),{n:1,colors:['#ffb040','#ff7a2a','#8a8078'],up:.8,speed:.15,life:1,size:.07});}} // the hedge shivers when he wears it
      else if(f.k==='rope'||f.k==='rope0'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='rope'&&!still&&S.c.bellAt&&S.c.bellAt[0]===f.c&&S.c.bellAt[1]===f.r){m.rotation.z=Math.sin(ms/45)*.12;if(Math.random()<.3)emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+2.4,f.r+.5),{n:1,colors:['#8a7a68','#b8a890','#e07a6a'],up:-1.2,speed:.15,life:1,size:.07});} /* v0.34: the cut rope shudders and sheds */ else if(f.k==='rope'&&!still){const it=S.c.i!==undefined?intent():null,tl=it&&it.t==='toll';m.rotation.z=Math.sin(ms/(tl?120:1100)+f.c)*(tl?.06:.02);if(tl&&Math.random()<.05)emit(new THREE.Vector3(f.c+.5,p.y+2.2,f.r+.5),{n:1,colors:['#8a7a68','#b8a890'],up:-.6,speed:.1,life:1.2,size:.07});}} // the ropes sway; when the toll is coming they shiver and dust falls
      else if(f.k==='shaft'){m.position.set(f.c+.5,p.y+3,f.r+.5);m.material.opacity=.15+.04*Math.sin(ms/700+f.c);const gl=m.userData.glow;gl.visible=true;gl.position.set(f.c+.5,p.y+.05,f.r+.5);gl.material.opacity=.5+.08*Math.sin(ms/500+f.r); // v0.30: dust turns slowly in the light
        if(!still&&Math.random()<.1)emit(new THREE.Vector3(f.c+.2+Math.random()*.6,p.y+2.4+Math.random(),f.r+.2+Math.random()*.6),{n:1,colors:['#fff8e0','#ffe8a0'],up:-.35,speed:.05,life:2.2,size:.05});}
      else if(f.k==='flag'){const wise=!!S.c.rootwise,qk=S.c.i!==undefined&&intent().t==='quake';m.position.set(f.c+.5,p.y+.03,f.r+.5);m.material.map=flagTex[wise?0:1];const gl=m.userData.glow;gl.visible=!wise;gl.position.set(f.c+.5,p.y+.05,f.r+.5);gl.material.opacity=(qk?.42:.22)+.08*Math.sin(ms/(qk?160:600)+f.c); // v0.31: the mark glows while the stone holds, brighter when the quake is coming
        if(wise&&!still&&Math.random()<.04)emit(new THREE.Vector3(f.c+.15+Math.random()*.7,p.y+.06,f.r+.15+Math.random()*.7),{n:1,colors:['#6a4a2a','#4a6a32','#8a6a3a'],up:.3,speed:.1,life:.9,size:.06});} // once he has learned, root ends twitch at its edges
      else if(f.k==='colours'||f.k==='colours0'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='colours'&&!still){const rp=!!S.c.riposte;m.rotation.z=Math.sin(ms/(rp?260:1300)+f.c)*(rp?.05:.02);if(rp&&!S.c.colourwise&&Math.random()<.05)emit(new THREE.Vector3(f.c+.7,p.y+1.6,f.r+.5),{n:1,colors:['#c8a050','#f0d890'],up:.2,speed:.2,life:.9,size:.06});}} // v0.32: the colours stir in the wind; gold motes while he waits and the trick still works
      else if(f.k==='pane'||f.k==='pane0'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='pane'&&!still){const up=S.c.prism>0,by=Math.max(Math.abs(f.c-S.c.hx),Math.abs(f.r-S.c.hz))<=1;if(Math.random()<(up&&by?.16:up?.06:.02))emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+.6+Math.random()*1.4,f.r+.5),{n:1,colors:up&&by?['#ffffff','#c8e0ff','#f0c8dc']:['#c8e0ff','#e0c0e8','#b8ecdc'],up:.15,speed:.15,life:.8,size:.06});}} // v0.33: light moves in the glass; brighter in the pane beside you while her prism is up
      else if(f.k==='shaft0'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(!still)m.rotation.z=Math.sin(ms/1400+f.c)*.02;}
      else if(f.k==='cairn'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;const hid=S.c.hp>0&&f.c===Math.round((S.c.hx+S.c.fx)/2)&&f.r===Math.round((S.c.hz+S.c.fz)/2)&&!sight(S.L,S.c.hx,S.c.hz,S.c.fx,S.c.fz);if(!still&&Math.random()<(hid?.12:.03))emit(new THREE.Vector3(f.c+.5,p.y+.9,f.r+.5),{n:1,colors:hid?['#c8f0a0','#f0f8e0']:['#dfe8f0','#a8b8c8'],up:.2,speed:.4,life:.8,size:.06});} // the cairn between you breathes green while it hides you
      else if(f.k==='pillar'||f.k==='rubble'){m.userData.base.copy(p);upd(m,null,ms,.016);m.scale.y=1;if(f.k==='pillar'&&!still&&Math.random()<.02)emit(new THREE.Vector3(f.c+.5,p.y+1.3,f.r+.6),{n:1,colors:['#e8d8ff','#b8a0e0'],up:.25,speed:.3,life:.9,size:.06});}
      else if(f.k==='lamp'){m.position.copy(p);m.userData.sh.position.set(p.x,p.y+.02,p.z-.05);m.userData.sh.visible=true;m.material.map=lampTex[Math.floor(ms/300)%2];
        const gl=m.userData.glow;gl.visible=true;gl.position.set(f.c+.5,p.y+.05,f.r+.5);gl.material.opacity=.5+.08*Math.sin(ms/240)+.04*Math.sin(ms/97);
        if(!still&&Math.random()<.06)emit(new THREE.Vector3(f.c+.3+Math.random()*.4,p.y+1.2,f.r+.5),{n:1,colors:['#fff4c0','#ffd860'],up:.25,speed:.35,life:1,size:.06});}
      else{m.userData.base.copy(p);upd(m,null,ms,.016);if(!still&&Math.random()<.05)emit(new THREE.Vector3(f.c+.5,p.y+.5,f.r+.6),{n:1,colors:['#ffd060','#fff0a0'],up:.5,speed:.2,life:.7,size:.06});}});
  }
  // movement range and threat overlay
  [sites[0],...hCards,...beacons,...mCards,...lCards,...pCards.map(m=>m.userData.kc).filter(Boolean)].forEach(m=>{m.material.userData.ue.value=1;});[...frags,...sites.filter(m=>m.userData.kind==='wisp')].forEach(m=>{m.material.userData.ue.value=2;}); // dream shards and wisps glow on their own // visuals pass: lit windows and lamps keep their glow at night
  const ovTex=(()=>{ // visuals pass (19 Dec): tile marks are a framed pixel tile (left half) or a solid fill (right half), so the ground art shows through
    const cv=document.createElement('canvas');cv.width=64;cv.height=32;const x=cv.getContext('2d'),a=(v,i,j,w,h)=>{x.fillStyle='rgba(255,255,255,'+v+')';x.fillRect(i,j,w,h);};
    a(.13,2,2,28,28);a(.95,2,1,28,2);a(.95,2,29,28,2);a(.95,1,2,2,28);a(.95,29,2,2,28);a(.4,4,3,24,1);a(.4,4,28,24,1);a(.4,3,4,1,24);a(.4,28,4,1,24);
    [[1,1],[29,1],[1,29],[29,29]].forEach(([i,j])=>a(.55,i+(i>2?0:1),j+(j>2?0:1),1,1));a(.62,33,1,30,30);
    const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t;})();
  const ovUV=(n,solid)=>{const u=[],o=solid?.5:0;for(let q=0;q<n;q++)u.push(o,0,o+.5,0,o+.5,1,o,1);return u;};
  const ovMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false,map:ovTex});
  const ovGeo=new THREE.BufferGeometry(),ov=new THREE.Mesh(ovGeo,ovMat);ov.renderOrder=2;scene.add(ov);
  const stGeo=new THREE.BufferGeometry(),stage=new THREE.Mesh(stGeo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.66,depthWrite:false}));stage.renderOrder=2;stage.visible=false;scene.add(stage); // v0.15
  function overlay(){
    if(S.screen==='combat'&&S.c&&!busy){
      const C=S.c,L=S.L,R=cReach(),pos=[],col=[],idx=[],it=intent();
      const uv=[],add=(k,cl,i,sol)=>{const c=kC(k),r=kR(k),y=hgt(L,c,r)*YS+.05,n=pos.length/3;pos.push(c+i,y,r+i,c+1-i,y,r+i,c+1-i,y,r+1-i,c+i,y,r+1-i);for(let j=0;j<4;j++)col.push(...cl);uv.push(...ovUV(1,sol));idx.push(n,n+3,n+2,n,n+2,n+1);};
      // where the foe can strike from next turn
      const fd={},q=[[C.fx,C.fz]];fd[kAt(C.fx,C.fz)]=0;const fsp=C.rooted>0?0:foeSpd(); // v0.64: a netted (rooted) foe cannot step: red only within its reach
      while(q.length){const [c,r]=q.shift(),k=kAt(c,r);if(fd[k]>=fsp)continue;for(const [a,b] of DIRS){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in fd||!inArena(cc,rr))continue;fd[n]=fd[k]+1;q.push([cc,rr]);}}
      const danger=new Set();if(needsRange(it.t))for(const k in fd){const c=kC(k),r=kR(k),rg=foeReach(it.style);for(let dr=-rg;dr<=rg;dr++)for(let dc=-rg;dc<=rg;dc++){if(Math.abs(dc)+Math.abs(dr)>rg)continue;const cc=c+dc,rr=r+dr;if(inArena(cc,rr)&&(Math.abs(dc)+Math.abs(dr)<=1||sight(L,c,r,cc,rr)))danger.add(kAt(cc,rr));}}
      const E=C.ar+4,sp=[],sc=[],si=[]; // v0.15: the fight is a lit stage: the ground beyond the arena sinks into shadow
      const dark=(k,cl)=>{const c=kC(k),r=kR(k),y=hgt(L,c,r)*YS+.06,n=sp.length/3;sp.push(c,y,r,c+1,y,r,c+1,y,r+1,c,y,r+1);for(let j=0;j<4;j++)sc.push(...cl);si.push(n,n+3,n+2,n,n+2,n+1);};
      for(let r=C.az-E;r<=C.az+E;r++)for(let c=C.ax-E;c<=C.ax+E;c++){if(!inMap(c,r))continue;const k=kAt(c,r),o=Math.max(Math.abs(c-C.ax),Math.abs(r-C.az));
        if(!inArena(c,r)){if(!((c===C.hx&&r===C.hz)||(c===C.fx&&r===C.fz)))dark(k,o>C.ar+1?[0,0,.02]:[.05,.03,.1]);continue;}
        if(hotZone(c,r)){add(k,[1,.18,.06],.03,1);if(k in R.d&&k!==kAt(C.hx,C.hz))add(k,[.7,.92,1],.04);continue;} // v0.34: where the cut bell will fall, plain red
        if(k in R.d&&k!==kAt(C.hx,C.hz))add(k,featAt(c,r)==='coals'?[1,.4,.15]:danger.has(k)?[1,.55,.4]:[.7,.92,1],.04);else if(danger.has(k))add(k,[.85,.2,.15],.18);}
      ovGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ovGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));ovGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));ovGeo.setIndex(idx);ovGeo.computeBoundingSphere();ov.visible=true;
      stGeo.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));stGeo.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));stGeo.setIndex(si);stGeo.computeBoundingSphere();stage.visible=true;return;
    }
    if(!S.c)stage.visible=false;
    if(S.screen!=='map'||worldBusy||S.px===undefined){ov.visible=false;return;}
    const L=S.L,reach=reachable(),far=farReach(),threat=new Set();
    S.mobs.forEach(m=>{if(!m.alive||m.L!==L)return;const e=EN[m.k],dist=Math.abs(m.c-S.px)+Math.abs(m.r-S.pz);if(dist>senseOf(e)+1)return; // v0.13: only what will come for you this turn
      const d={},q=[[m.c,m.r]];d[kAt(m.c,m.r)]=0;threat.add(kAt(m.c,m.r));
      while(q.length){const [c,r]=q.shift(),k=kAt(c,r);if(d[k]>=mobSpd(m))continue;for(const [a,b] of DIRS){const cc=c+a,rr=r+b,n=kAt(cc,rr);if(n in d||!passable(L,cc,rr))continue;d[n]=d[k]+1;threat.add(n);q.push([cc,rr]);}}});
    const pos=[],col=[],idx=[];
    const add=(k,cl)=>{const c=kC(k),r=kR(k),y=hgt(L,c,r)*YS+.05,n=pos.length/3,i=.04;pos.push(c+i,y,r+i,c+1-i,y,r+i,c+1-i,y,r+1-i,c+i,y,r+1-i);for(let j=0;j<4;j++)col.push(...cl);idx.push(n,n+3,n+2,n,n+2,n+1);};
    for(const k in reach){if(+k===kAt(S.px,S.pz))continue;add(+k,threat.has(+k)?[1,.5,.35]:[.7,.92,1]);}
    threat.forEach(k=>{if(!(k in reach)&&S.seen[L][k]==='1')add(k,[.62,.2,.17]);});
    for(const k in far)if(!(k in reach)&&!threat.has(+k)&&S.seen[L][k]==='1')add(+k,[.3,.42,.5]); // v0.86: one tap walks this far (stride.js)
    ovGeo.setAttribute('uv',new THREE.Float32BufferAttribute(ovUV(pos.length/12),2));
    ovGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ovGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));ovGeo.setIndex(idx);ovGeo.computeBoundingSphere();ov.visible=true;
  }
  // particles
  const parts=[];
  for(let i=0;i<180;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));m.rotation.x=-.9;m.visible=false;m.userData={life:0,vel:new THREE.Vector3()};scene.add(m);parts.push(m);}
  function emit(p,o){
    for(let i=0;i<o.n;i++){
      const m=parts.find(q=>q.userData.life<=0);if(!m)return;const u=m.userData,a=Math.random()*Math.PI*2,sp=(o.speed||1)*(.5+Math.random()*.7);
      m.position.copy(p);if(o.ring){m.position.x+=Math.cos(a)*o.ring;m.position.y+=Math.sin(a)*o.ring*.8;}
      else{m.position.x+=(Math.random()-.5)*(o.spread||.3);m.position.y+=(Math.random()-.5)*(o.spread||.3);}
      if(o.to)u.vel.copy(o.to).sub(m.position).multiplyScalar(1/(o.life||.5));else u.vel.set(Math.cos(a)*sp,(o.up||0)+Math.sin(a)*sp*.8,Math.sin(a)*sp*.3);
      u.life=u.max=(o.life||.5)*(.7+Math.random()*.5);u.grav=o.grav||0;u.size=o.size||.14;u.grow=o.grow||0;u.alpha=o.alpha||1;m.scale.setScalar(u.size); // a new spark was one large pale square for its first picture
      m.material.color.set(o.colors[i%o.colors.length]);m.visible=true;
    }
  }
  const puff=new THREE.CanvasTexture(spr('puff')),mists=[];
  [[12,2],[16,3],[20,2],[14,4],[19,4],[16,1],[16,8],[8,10],[22,11],[12,13],[19,15],[8,18],[22,19],[15,22],[9,25],[22,27]].forEach(([c,r],i)=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(6,2.6),new THREE.MeshBasicMaterial({map:puff,transparent:true,depthWrite:false,color:i<6?0xd8c8ff:0xc890e8}));
    m.rotation.x=-Math.PI/2;m.position.set(c+.5,hgt('s',c,r)*YS+.45+(i%3)*.12,r+.5);m.userData={x:c+.5,row:i<6?-9:r,ph:i*1.7};scene.add(m);mists.push(m);});
  const AN=70,ageo=new THREE.BufferGeometry(),ap=new Float32Array(AN*3),ao2=[];
  for(let i=0;i<AN;i++)ao2.push([(Math.random()-.5)*18,Math.random()*3,(Math.random()-.5)*16,Math.random()*6.28,.3+Math.random()*.7]);
  ageo.setAttribute('position',new THREE.BufferAttribute(ap,3));
  const amb=new THREE.Points(ageo,new THREE.PointsMaterial({size:.11,color:0xfff0a0,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));amb.frustumCulled=false;scene.add(amb);
  const MN=90,mgeo=new THREE.BufferGeometry(),mp=new Float32Array(MN*3),mo=[];
  for(let i=0;i<MN;i++)mo.push([(Math.random()-.5)*16,Math.random()*5,(Math.random()-.5)*16,.2+Math.random()*.5]);
  mgeo.setAttribute('position',new THREE.BufferAttribute(mp,3));
  const motes=new THREE.Points(mgeo,new THREE.PointsMaterial({size:.14,color:0xff8af0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));motes.frustumCulled=false;scene.add(motes);
  // minimap
  const mm=$('mini'),mx=mm.getContext('2d');
  const MC={'#':'#2a2622','~':'#2a5a8a','F':'#3a7ab0','"':'#a8902e','r':'#3a6a3a','t':'#2f6a24','a':'#2f6a24','p':'#245a1c','o':'#6a665e','.':'#4a7a2c',':':'#8a6a42','q':'#9a948a','u':'#3f6a1f','W':'#c8c8c0','R':'#7a7068','G':'#dc84e6','v':'#0c0a0a','^':'#c8c0b0','b':'#94693c','h':'#a84a32','i':'#c8c0b0','S':'#a89e8e','=':'#b08a5a'};
  /* v0.67: the small map shows 33 x 33 tiles round you, so its squares stay as big as before; it slides over the 65 x 65 surface */
  function minimap(){
    if(S.px===undefined||!S.seen[S.L])return;const L=S.L,a=S.seen[L],sz=3,s=L!=='d',at=(p)=>s?Math.max(LO,Math.min(HI-CORE,p-16)):0,X=at(S.px),Y=at(S.pz);
    mx.setTransform(1,0,0,1,0,0);mx.fillStyle='#0d0c0b';mx.fillRect(0,0,99,99);mx.translate(-X*sz,-Y*sz);
    for(let r=Y;r<Y+CORE;r++)for(let c=X;c<X+CORE;c++){if(a[kAt(c,r)]!=='1')continue;const t=mapAt(L,c,r);mx.fillStyle=isLand(L)?landDot(t):L==='d'?(t==='#'?'#141210':t==='~'?'#1a3050':t==='W'?'#c8c8c0':t==='R'?'#7a7068':t==='^'?'#c8c0b0':'#4a4440'):(MC[t]||'#4a7a2c');mx.fillRect(c*sz,r*sz,sz,sz);}
    if(s&&S.dream)for(let r=Y;r<Y+CORE;r++)for(let c=X;c<X+CORE;c++)if(S.dream[kAt(c,r)]==='1'){mx.fillStyle=a[kAt(c,r)]==='1'?'rgba(170,80,220,.85)':'rgba(120,50,170,.6)';mx.fillRect(c*sz,r*sz,sz,sz);}
    if(s)BEACONS.forEach(([c,r],i)=>{if(a[kAt(c,r)]!=='1')return;mx.fillStyle=S.lit[i]?'#ffb040':'#8a8680';mx.fillRect(c*sz-1,r*sz-1,5,5);});
    NODES.forEach(n=>{if(n.L!==L||a[kAt(n.c,n.r)]!=='1'||(n.id&&S.cleared[n.id]))return;mx.fillStyle=n.event?'#dc84e6':n.id===0?'#e8c25a':'#ff5a4a';mx.fillRect(n.c*sz-1,n.r*sz-1,5,5);});
    S.mobs.forEach(m=>{if(!m.alive||m.L!==L||Math.abs(m.c-S.px)+Math.abs(m.r-S.pz)>7)return;mx.fillStyle=EN[m.k].champ||EN[m.k].qb?'#ffd84a':'#ff9a4a';mx.fillRect(m.c*sz,m.r*sz,sz,sz);});
    const g=nextGoal();if(g&&g.c!==undefined){const gc=Math.max(X+1,Math.min(X+CORE-2,g.c)),gr=Math.max(Y+1,Math.min(Y+CORE-2,g.r));mx.strokeStyle='#ffd84a';mx.lineWidth=2;mx.strokeRect(gc*sz-3,gr*sz-3,9,9);} // off the small map: held at its edge
    mx.fillStyle='#ffffff';mx.fillRect(S.px*sz-1,S.pz*sz-1,5,5);
  }
  let tipT=0; // v0.15: first-time tips on the map, one at a time
  function mapTip(){const el=$('tip');if(!el)return;
    if(S.screen!=='map'){el.classList.remove('on');return;}
    if(el.classList.contains('on')||(typeof walking!=='undefined'&&walking)||worldBusy||trip)return;
    const t=nextTip('map');if(!t)return;el.innerHTML='<b>Tip</b> '+t.text;el.classList.add('on');sfx('goal');clearTimeout(tipT);tipT=setTimeout(()=>el.classList.remove('on'),9000);
    el.onclick=()=>{el.classList.remove('on');clearTimeout(tipT);};}
  function status(){
    if(S.px===undefined)return;
    mapTip();
    const p=$('stat');p.innerHTML=`<b>${regionName(S.L,S.px,S.pz)}</b>${S.L==='s'&&dreamAt(S.px,S.pz)?' <span class="stir">(dreaming)</span>':''} · Day ${dayNum()}, ${dayPart().toLowerCase()}${S.msg?'<br><span>'+S.msg+'</span>':''}`;
    {const vp=$('vpill'),pi=pillInfo();if(vp){if(pi){vp.style.display='';vp.className=pi.cls||'';if(vp.setAttribute)vp.setAttribute('aria-label',pi.t+': '+pi.s);vp.innerHTML=`<img alt="" src="${url(pi.ic)}"><span><b>${pi.t}</b><small>${pi.s}</small></span><i>›</i>`;if(pi.k!==pillKey)sfx(pi.cls?'gutter':'hint');}else vp.style.display='none';pillKey=pi?pi.k:'';}} // v0.25: the Emberfall pill
    const gl=$('goal'),g=nextGoal();if(gl)gl.classList.toggle('pinned',!!(g&&g.pin));
    if(gl){const pb=pillInfo();if(g&&S.screen==='map'&&!(pb&&pb.cls==='bad')){gl.style.display='';gl.innerHTML=`<b>${cap(g.name)}</b><small>${g.pin?g.sub:g.d+' '+(g.dir||'tiles')}</small><span class="go">${g.c===undefined?'Open':'Go'}</span>`;}else gl.style.display='none';}
    minimap();
  }
  const focus=hero.userData.base.clone(),ray=new THREE.Raycaster(),still=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  let fpsAvg=60,zm=1.5,arena=null,shake=0,stopT=0,kick=0,last=0,lastTick=-1,lastShade='',lastSmoke=0,nextPl=4000,face=1,lastL=null,lastStepK='';
  const DUST={grass:['#6aa042','#8ac060','#c8d8a0'],path:['#e8d8b8','#f4ead4','#c8b088'],barley:['#e8cc60','#f8e488','#b89632'],water:['#cfe4f0','#7fc8d8','#ffffff'],marsh:['#5a8a4a','#7fc8d8','#3a5f3a'],stone:['#a8a49c','#d8d0c0','#7a7670'],planks:['#a87c48','#d8c8a0']};
  function kickDust(p,g){const P=DUST[g]||DUST.path,f=p.clone();f.y+=.06;f.z+=.05; // v0.10: a puff of whatever you walk on
    if(g==='water'||g==='marsh'){emit(f,{n:7,colors:P,ring:.22,speed:.5,up:1.5,grav:-6,life:.42,size:.08});}
    else if(g==='grass'||g==='barley'){emit(f,{n:6,colors:P,speed:.8,up:1.3,grav:-5,life:.42,size:.08,spread:.4});}
    else emit(f,{n:6,colors:P,speed:.45,up:.45,life:.7,size:.15,grow:1.5,alpha:.85,spread:.35});}
  const foeMesh=()=>arena?(arena.mob>=0?mobs[arena.mob]:sites[arena.node]):null;
  function fit(){const v=$('view'),w=v.clientWidth,h=v.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  function shade(){ // daylight, Stir, lamps, the hero's lantern, and fog of war, per vertex
    let L=S.L,lay=LAY[L],AR=isArenaL(L)?arenaOfL(L):null,a=AR?null:S.seen[L],k=(S.stir||0)/100,lt=AR?AR.lt:L==='d'?.42:light(),lamp=AR?AR.lamp:L==='d'?6.5:light()<.9?5:0,hx=S.px+.5,hz=S.pz+.5,dr=S.dream||'',lit=L==='s'?BEACONS.filter((b,i)=>S.lit&&S.lit[i]):[];
    const sur=L==='s'&&!AR;if(sur&&lamp)lamp=4.3;const GR=grade(lt),lanI=Math.min(1.15,(1-lt)/.5*1.15); // visuals pass
    LU.uOn.value=sur?1:0;LU.uAmb.value.setRGB(...GR);LU.uLan.value.z=lamp?lamp+.6:0;LU.uLan.value.w=lanI;
    {const P=LU.uPt.value;P.forEach(v=>v.set(0,0,1,0));let n=0;const nt=lt<.95;lit.forEach(([bx,bz])=>{if(n<10)P[n++].set(bx+.5,bz+.5,4.8,nt?1.25:.2);});
      if(nt&&homesLit()&&n<10)P[n++].set(VILLAGE[0]+.5,VILLAGE[1]+.5,5.5,.95);if(nt&&PEOPLE.orrin&&n<10)P[n++].set(PEOPLE.orrin.kiln[0]+.5,PEOPLE.orrin.kiln[1]+.5,3,1.1);}
    [lay.LAND,lay.PROPS].forEach(B=>{const col=B.colAttr.array,base=B.base,pos=B.pos,st=B.stat;
      for(let i=0,v=0;i<col.length;i+=3,v++){
        const seen=!a||a[B.tile[v]]==='1';
        let lr=lt,lg=lt,lb=L==='d'?lt*1.15:lt*(lt<1?1.12:1);
        if(sur){lr=GR[0];lg=GR[1];lb=GR[2];} // visuals pass: graded daylight on the surface map
        if(lamp&&sur){const f=Math.pow(Math.max(0,1-Math.hypot(pos[i]-hx,pos[i+2]-hz)/lamp),1.3)*lanI;lr=Math.max(lr,f*1.1);lg=Math.max(lg,f*.9);lb=Math.max(lb,f*.66);}
        else if(lamp){const f=Math.max(0,1-Math.hypot(pos[i]-hx,pos[i+2]-hz)/lamp)*(L==='d'?1.3:.95);lr=Math.max(lr,f*1.05);lg=Math.max(lg,f*.92);lb=Math.max(lb,f*.7);}
        if(lt<.95||L!=='s'){lr=Math.max(lr,st[i]);lg=Math.max(lg,st[i+1]);lb=Math.max(lb,st[i+2]);}
        for(const [bx,bz] of lit){const f=Math.max(0,1-Math.hypot(pos[i]-bx-.5,pos[i+2]-bz-.5)/4.5)*(lt<.95?1.35:.25);if(f>0){lr=Math.max(lr,lt+f*1.05);lg=Math.max(lg,lt+f*.78);lb=Math.max(lb,lt*.95+f*.45);}}
        let r=base[i]*lr,g=base[i+1]*lg,b=base[i+2]*lb;
        if(L==='s'&&dr[B.tile[v]]==='1'){r=r*.95+.06;g*=.48;b=b*1.4+.12;}
        if(!seen){r*=.1;g*=.1;b*=.12;}
        col[i]=r;col[i+1]=g;col[i+2]=b;}
      B.colAttr.needsUpdate=true;});
    const sky=AR?new THREE.Color(...AR.sky):L==='d'?new THREE.Color(.03,.03,.04):new THREE.Color((.08+.2*k)*GR[0],(.09-.03*k)*GR[1],(.11+.2*k)*Math.max(GR[2],.6));
    scene.fog.color.copy(sky);renderer.setClearColor(sky);
    mists.forEach(m=>{const c=Math.floor(m.userData.x),r=Math.floor(m.position.z);m.visible=L==='s'&&dr[kAt(c,r)]==='1';m.material.opacity=.14+.4*k;});
    motes.visible=L==='s';motes.material.opacity=.3+.7*k;mgeo.setDrawRange(0,Math.floor(6+(MN-6)*k));
  }
  function sync(){
    fit();
    if(S.px===undefined){ov.visible=false;return;}
    const L=S.L;
    for(const k in LAY)LAY[k].grp.visible=k===L;
    if(S.c)arena={hx:S.c.hx,hz:S.c.hz,fx:S.c.fx,fz:S.c.fz,node:S.c.node,mob:S.c.mob,key:S.c.key};else if(!busy)arena=null;
    if(!arena)sites.forEach(m=>{if(m.userData.home)m.userData.base.copy(m.userData.home);});
    if(!busy){
      sites.forEach((m,i)=>{m.visible=m.userData.L===L&&(i===0?!(S.px===VILLAGE[0]&&S.pz===VILLAGE[1]):!S.cleared[i]);m.userData.die=0;});
      chests.forEach((m,i)=>m.visible=m.userData.L===L&&!S.loot[i]);
      frags.forEach((m,i)=>m.visible=m.userData.L===L&&!S.frags[i]&&S.seen[L][kAt(FRAGS[i][1],FRAGS[i][2])]==='1');
      ensureMobs();
      mobs.forEach((m,i)=>{const o=S.mobs[i];m.visible=!!o&&o.alive&&o.L===L&&S.seen[L][kAt(o.c,o.r)]==='1'&&(L!=='d'||Math.abs(o.c-S.px)+Math.abs(o.r-S.pz)<=7);m.userData.die=0;});
      bldCards.forEach(m=>{const l=bld(m.userData.bk),[c,r]=m.userData.cr;m.visible=L==='s'&&(l>0||m.userData.bk==='forge'&&PX.houses)&&S.seen.s[kAt(c,r)]==='1';if(m.userData.bk==='wall')m.material.map=wallTex[l>=2?1:0];});
      {const gs=S.guards||[],on=manned();gs.forEach((g,i)=>{gCard(i).visible=L==='s'&&g.up&&on&&S.seen.s[kAt(g.c,g.r)]==='1';});for(let i=gs.length;i<gCards.length;i++)gCards[i].visible=false;}
      hCards.forEach((m,i)=>{const [c,r]=m.userData.cr;m.visible=L==='s'&&(i<homes()||PX.houses)&&S.seen.s[kAt(c,r)]==='1';m.material.map=homeTex[homesLit()?0:1];}); // v0.23
      {const nt=S.turn!==vTurn;if(nt){vTurn=S.turn;walkVillagers();}vCards.forEach((m,i)=>{if(i>=vPos.length)m.visible=false;});vPos.forEach((p,i)=>{vCard(i).visible=L==='s'&&S.seen.s[kAt(p[0],p[1])]==='1';});if(nt)sayBark();}
      mCards.forEach(m=>{const [c,r]=m.userData.cr;m.visible=L==='s'&&hasMark(m.userData.mk)&&S.seen.s[kAt(c,r)]==='1';}); // v0.24
      pCards.forEach(m=>{const [c,r]=PEOPLE[m.userData.pk].at;m.visible=L==='s'&&!arena&&S.seen.s[kAt(c,r)]==='1'&&!(S.px===c&&S.pz===r);if(m.userData.kc)m.userData.kc.visible=L==='s'&&!arena&&S.seen.s[kAt(c,r)]==='1';}); // v0.27; v0.37 Orrin's kiln
      cartCard.visible=L==='s'&&!!S.flags&&S.flags.cart!==undefined&&S.turn-S.flags.cart<24&&S.seen.s[kAt(VILLAGE[0]+2,VILLAGE[1]+1)]==='1';
      beacons.forEach((m,i)=>{m.visible=L==='s'&&S.seen.s[kAt(BEACONS[i][0],BEACONS[i][1])]==='1';m.material.map=beaconTex[S.lit&&S.lit[i]?1:0];lCards[i].visible=m.visible&&posted(i);});
      hero.userData.die=0;
      if(arena&&isArenaL(L)){const F=foeMesh();if(F)F.visible=true;} // v0.19: the boss came with you into its arena
    }
    for(const k in LAY){const lay=LAY[k];let dirty=false;lay.gated.forEach(g=>{const open=g.g==='gate'?sealsDone()===12:has(g.g)||gapOpen(k,g.c,g.r);if(open&&!g.gone){g.gone=true;dirty=true;for(let j=0;j<12;j++)lay.PROPS.posAttr.array[g.q*12+j]=-50;}});if(dirty)lay.PROPS.posAttr.needsUpdate=true;}
    const thin=arena&&!isArenaL(L);LAY[L].props.material.opacity=thin?.3:1;LAY[L].props.material.alphaTest=thin?.12:.5; // v0.19: in an arena the props are the scenery, so they stay solid
    if(!arena){bell.visible=false;bellDrop=null;}
    const p=arena?at(L,arena.hx,arena.hz):at(L,S.px,S.pz);if(hero.userData.base.distanceTo(p)>2.5||lastL!==L){hero.userData.base.copy(p);focus.copy(p);}
    lastL=L;
    if(S.gfx&&S.gfx.length){const q=S.gfx.slice(-3);S.gfx=[];if(L==='s'&&S.screen==='map'&&!still)q.forEach((e,i)=>setTimeout(()=>gfx(e),120+i*420));}
    const sk=[L,S.stir,S.turn,S.px,S.pz,S.dream,Object.keys(S.lit||{}).length].join();if(sk!==lastShade){lastShade=sk;shade();}
    overlay();status();
  }
  function number(m,text,color,cls,dy){
    const v=m.userData.base.clone();v.y+=m.userData.size*.95;v.project(cam);const vw=$('view').clientWidth,vh=$('view').clientHeight;
    const el=document.createElement('span');el.className='dmg'+(cls?' '+cls:'');el.textContent=text;el.style.color=color;
    let x=(v.x+1)/2*vw+(cls==='big'?0:(Math.random()-.5)*16);
    const o=arena?(m===hero?foeMesh():hero):null; // v0.10: never cover the other fighter: step the number sideways, away from them
    if(o&&o!==m){const w=o.userData.base.clone();w.y+=o.userData.size*.5;w.project(cam);const ox=(w.x+1)/2*vw,oy=(1-w.y)/2*vh,ny=(1-v.y)/2*vh,need=cls==='big'?62:48;
      if(Math.abs(x-ox)<need&&Math.abs(ny-oy)<o.userData.size*70){const dir=Math.abs(x-ox)>4?Math.sign(x-ox):(m===hero?-face:face);x=ox+dir*need;}}
    {const n=performance.now();if(!cls&&n-(m.userData.numT||0)<420)dy=(dy||0)-30;if(!cls)m.userData.numT=n;} // v0.27: 'miss' and a number no longer overlap
    x=Math.max(34,Math.min(vw-34,x));
    el.style.left=x+'px';el.style.top=((1-v.y)/2*$('view').clientHeight+(dy||0)-(cls==='big'?18:0))+'px';
    $('fxl').appendChild(el);setTimeout(()=>el.remove(),cls==='big'?1300:1000);
  }
  const TAG={unbound:['free!','#ffb060'],vanish:['gone!','#e8c860'],flame:['flame cut!','#ff9a50'],seals:['three seals!','#7ac8ff'],poison:['poison','#9ad05a'],watch:['overwatch!','#8ad0ff'],burstup:['burst…','#d8b0ff'],burst:['spellburst!','#c89aff'],pinup:['pin…','#c8f0a0'],pinned:['pinned!','#9ae070'],heavy:['heavy!','#ffc050'],heavyup:['heavy…','#ffd070'],reels:['it reels!','#ffc070'],offbal:['off balance!','#ff6a5a'],deadeye:['deadeye!','#c8f0a0'],opening:['opening!','#ffe070'],high:['high ground!','#9ad8ff'],weak:['weak spot!','#8ad86a'],resist:['resisted','#a8a49c'],charge:['charge!','#ff9a5a'], // v0.23: the four bonuses: opening, high ground, charge, combo
    combo:['combo!','#e0a0ff'],lamplight:['lamplight!','#ffd890'],rally:['unbroken!','#ff9a5a'],
    backstab:['backstab!','#f0c050'],sigil:['sigil!','#7ac8ff'],spellbound:['spellbound!','#8ad0ff'],forge:['living forge!','#ff9a50'],shadowstep:['shadowstep!','#d8c8ff'],bare:['no thorns!','#c8f0a0'],held:['he holds the rope!','#e07a6a'],perch:['he takes the ledge!','#9ad0ff'],woven:['she spins it shut!','#d8d0e8'],
    aim:['aim!','#c8f0a0'],warden:["warden's ring!",'#e8d8a0'],plant:['stand fast','#ffc070'],stand:['stand fast!','#ffb050'],foresee:['you hear it coming','#d0a8f0'],colours:['his colours!','#f0d070'],cut:['he cuts it down!','#e07a6a'],shield:['shield up','#b8bcc4'],mirror:['she throws it back!','#c8e0ff'],glass:['the glass takes it!','#e0d0ff'],darts:['darts off!','#9ad8ff'],flees:['runs for its brood!','#f0c070'],calls:['it calls its brood!','#ff8a6a'],arrives:['its brood-mate is here!','#ff6a5a'],cornered:['cornered!','#ff9a5a'],shields:['steps in front!','#ffb070'],clear:['clear of it!','#c8f0a0']}; // v0.34: smarter monsters, the falling bell // v0.33: Nhal's cathedral, Swift tempers // v0.32: the class ways and the last watch // v0.20: the talent web's rules // v0.17: combos and capstones get their own tag
  const TAGFX={unbound:['#ff9a50','#ffd070','#ffffff'],vanish:['#3a2a4a','#e8c860','#ffffff'],flame:['#ff9a50','#ffd070','#ffffff'],seals:['#5ab0f0','#c07ae6','#ffffff'],poison:['#6aa03a','#c8f08a','#2a3a1a'],burstup:['#d8b0ff','#a868e0','#ffffff'],burst:['#c89aff','#ffb060','#ffffff'],pinup:['#c8f0a0','#7ac25a','#ffffff'],pinned:['#9ae070','#e8e0d0','#8a5a2a'],heavy:['#ffc050','#fff0b0','#a86a2a','#ffffff'],heavyup:['#ffd070','#ffb040','#fff6c0'],reels:['#ffc070','#c89a3a','#fff0c0'],offbal:['#ff6a5a','#a8282c','#ffd0b0'],warden:['#e8d8a0','#b8a070','#ffffff'],deadeye:['#c8f0a0','#7ac25a','#ffffff'],combo:['#b868dc','#e0a0ff','#ffffff','#f0d060'],opening:['#fff6c0','#ffe070','#ffffff'],high:['#9ad8ff','#e8f4ff','#ffffff'],charge:['#ff9a5a','#ffd060','#ffffff'],rally:['#ff6a3a','#ffb040','#fff0b0'],lamplight:['#ffd890','#fff6c0'],
    backstab:['#e8b040','#fff0b0','#5a3a1e'],sigil:['#5ab0f0','#c0e8ff','#ffffff'],spellbound:['#5ab0f0','#c07ae6','#ffffff'],forge:['#f08a4a','#ffd070','#ffffff'],shadowstep:['#3a2a4a','#d8c8ff','#ffffff'],bare:['#6a4a2a','#c8f0a0','#8a6a3a'],held:['#b89a62','#e07a6a','#f0e8d8'],perch:['#dfe8f0','#9ad0ff','#ffffff'],woven:['#e8e4f0','#c8c0d8','#ffffff'],
    aim:['#c8f0a0','#7ac25a','#ffffff'],plant:['#ffc070','#b8bcc4'],stand:['#ff9a50','#ffd070','#ffffff'],foresee:['#c07ae6','#e8d0ff','#5a3a8a'],colours:['#c8a050','#f0d890','#a8382c'],cut:['#a8382c','#6a5a44','#e07a6a'],shield:['#8a8e98','#c0c4cc','#ffffff'],mirror:['#c8e0ff','#e0c0e8','#ffffff','#b8ecdc'],glass:['#a8d0f0','#c8b8f0','#f0c8dc','#ffffff'],darts:['#9ad8ff','#e8f4ff','#ffffff'],flees:['#f0c070','#c89a3a','#fff0c0'],calls:['#ff8a6a','#c8382c','#ffd0b0'],arrives:['#ff6a5a','#a8282c','#ffffff'],cornered:['#ff9a5a','#ffd060','#ffffff'],shields:['#c8ccd4','#ff9a5a','#ffffff','#8a8e98'],clear:['#c8f0a0','#7ac25a','#ffffff']};
  function impact(tgt,oth,frac,big){ // v0.08: every hit has weight: white flash, a freeze frame, knockback, squash, shake
    const u=tgt.userData;u.white=1;u.flash=1;u.sq=big?1.4:1;
    const d=u.base.clone().sub(oth?oth.userData.base:u.base);d.y=0;if(d.lengthSq()<.001)d.set(face,0,0);d.normalize();
    u.kb.copy(d).multiplyScalar(.18+Math.min(.5,frac)*1.1+(big?.15:0));
    shake=Math.max(shake,.28+Math.min(.5,frac)*2.2+(big?.3:0));stopT=Math.max(stopT,big?.12:.065);if(big)kick=1;
  }
  const slashTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');
    for(let i=0;i<14;i++){const a0=-2.3+i*.12;x.strokeStyle=`rgba(255,${246-i*4},${220-i*9},${(.15+.85*i/13).toFixed(2)})`;x.lineWidth=2+i*.55;x.beginPath();x.arc(32,32,24-i*.3,a0,a0+.2);x.stroke();}
    x.strokeStyle='#ffffff';x.lineWidth=3;x.beginPath();x.arc(32,32,22,-.9,.5);x.stroke();return new THREE.CanvasTexture(cv);})();
  const slash=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:slashTex,transparent:true,depthWrite:false,depthTest:false}));slash.renderOrder=5;slash.visible=false;slash.userData={t:1};scene.add(slash);
  let hitTy=null; // v0.18: every damage type lands differently: crush thumps the ground, water splashes, fire scatters embers, stone chips
  function typedHit(ty,tgt,mid,big){const u=tgt.userData,g=u.base.clone();g.y+=.05;
    if(ty==='crush'||ty==='stone'){emit(g,{n:ty==='crush'?22:10,colors:['#a89878','#7a6a52','#d8c8a0'],ring:ty==='crush'?.9:.5,speed:2.2,up:.4,life:.6,size:.16,grow:1.3,alpha:.85});
      emit(mid,{n:10,colors:['#8a8680','#c8c4bc','#5a5650'],speed:2.4,up:1.4,life:.55,size:.1,grav:-7});u.sq=Math.max(u.sq,ty==='crush'?1.6:1.1);if(ty==='crush')shake=Math.max(shake,.55);sfx('h_crush');}
    else if(ty==='water'){emit(mid,{n:20,colors:['#5a96cc','#7fc8d8','#cfe4f0','#ffffff'],speed:2.2,up:1.8,life:.7,size:.11,grav:-7});emit(g,{n:12,colors:['#7fc8d8','#cfe4f0'],ring:.7,speed:.9,life:.6,size:.12,alpha:.8});sfx('h_water');}
    else if(ty==='fire'){emit(mid,{n:18,colors:['#fff6c0','#f0d060','#d8782a','#e04a3a'],speed:1.6,up:2,life:.7,size:.12,spread:.5});}
    else if(ty==='air'){emit(mid,{n:12,colors:['#fff6c0','#ffffff'],ring:.6,speed:2.8,life:.3,size:.08});}
    else if(ty==='earth'){emit(g,{n:14,colors:['#a89878','#7a6a52'],ring:.8,speed:1.6,up:.6,life:.6,size:.15,grav:-5});}
    else if(ty==='arrow'){emit(mid,{n:6,colors:['#c8a878','#8a5a2a','#e8e0d0'],speed:2,life:.35,size:.07,grav:-5});}
  }
  /* ---- batch 08 (ChatGPT, 22 Dec): fight effects, px/b8/. One layer over either view (the flat one lines the 3D camera up with its picture),
     so each effect is drawn once. Where a sheet has not loaded, the older effect stays. Picture only: no rules, timing or positions. ---- */
  const FX8=(()=>{
    const DEF={'arrow-shot':[32,40],'stone-shot':[32,40],'fire-shot':[32,65],'water-shot':[32,65],'dream-shot':[32,65],slash:[64,42],'heavy-shock':[64,65],'hit-sparks':[64,35],'death-burst':[64,65],'dust-veil':[64,105],undertow:[64,65],kindle:[64,65]};
    const IMG={};if(!window.NOFX)for(const n in DEF){const i=new Image();i.onload=()=>{IMG[n]=i;};i.src='px/b8/'+n+'-v08.png';}
    const cv=document.createElement('canvas');cv.id='fx8';cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated';
    $('fxl').insertAdjacentElement('beforebegin',cv);const X=cv.getContext('2d');
    let list=[],fightRef=null,dirty=false,lit={}; // a lingering effect waits for the blow that causes it to be shown
    const has=n=>!!IMG[n]&&!V2.on;
    const shot=(val,who)=>{const k=who!=='hero'&&S.c&&S.c.key==='hob'&&val==='arrow'?'water':val,n=k+'-shot';return has(n)?n:null;};
    function add(n,m,h,o){list.push(Object.assign({n,m,h,t:0},o||{}));}
    const at_=(m,h)=>{const v=m.userData.base.clone();v.y+=m.userData.size*h;return v;};
    function ev(f,F){if(V2.on)return;const me=f.who==='hero'?hero:F,other=f.who==='hero'?F:hero;
      if(f.type==='kindle'||f.type==='dust')lit[f.type+(f.who==='hero'?'h':'f')]=true;
      if(f.type==='shoot'){const n=shot(f.val,f.who);if(n)add(n,me,.55,{to:other,th:.5,d:f.val==='arrow'||f.val==='stone'?.16:.26});}
      else if(f.type==='slash'&&f.val!=='crush'&&has('slash'))add('slash',F,.5,{flip:hero.userData.base.x>F.userData.base.x});
      else if(f.type==='hit'){if(f.val>0&&has('hit-sparks'))add('hit-sparks',me,.5);if(f.tag==='heavy'&&f.who!=='hero'&&has('heavy-shock'))add('heavy-shock',me,0);}
      else if(f.type==='die'&&f.who!=='hero'&&has('death-burst'))add('death-burst',me,.5);
      else if(f.type==='tide'&&has('undertow'))add('undertow',other,.5,{face:me});}
    function draw(dt){
      const ref=arena?S.c||fightRef:null;if(!arena||ref!==fightRef){list=[];lit={};fightRef=ref;}
      if(!list.length&&!(arena&&S.c&&!V2.on)){if(dirty){X.clearRect(0,0,cv.width,cv.height);dirty=false;}return;}
      const vw=$('view').clientWidth,vh=$('view').clientHeight,dp=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(vw*dp)||cv.height!==Math.round(vh*dp)){cv.width=Math.round(vw*dp);cv.height=Math.round(vh*dp);}
      X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,cv.width,cv.height);X.imageSmoothingEnabled=false;dirty=true;
      const P=v=>{const p=v.clone().project(cam);return [(p.x+1)/2*cv.width,(1-p.y)/2*cv.height];};
      const tile=m=>{const a=m.userData.base.clone(),b=a.clone();b.x+=1;return Math.hypot(P(b)[0]-P(a)[0],P(b)[1]-P(a)[1])/32;};
      const put=(n,x,y,i,k,rot,flip)=>{const c=DEF[n][0];X.save();X.translate(x,y);if(rot)X.rotate(rot);X.scale(flip?-k:k,k);X.drawImage(IMG[n],i*c,0,c,c,-c/2,-c/2,c,c);X.restore();};
      for(const e of list){e.t+=dt;const [c,ms]=DEF[e.n],frames=Math.round(IMG[e.n].width/c),k=tile(e.m);
        if(e.to){const u=Math.min(1,e.t/e.d),a=P(at_(e.m,e.h)),b=P(at_(e.to,e.th));put(e.n,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.floor(e.t*1000/ms)%frames,k,Math.atan2(b[1]-a[1],b[0]-a[0]));e.done=u>=1;}
        else{const i=Math.floor(e.t*1000/ms);if(i>=frames){e.done=true;continue;}const a=P(at_(e.m,e.h));let rot=0;if(e.face){const b=P(at_(e.face,e.h));rot=Math.atan2(b[1]-a[1],b[0]-a[0]);}put(e.n,a[0],a[1],i,k,rot,e.flip);}}
      list=list.filter(e=>!e.done);
      // what lingers on a fighter while the status holds
      const F=foeMesh(),C=S.c;if(C&&F&&S.screen==='combat'&&!V2.on){const t=performance.now();
        for(const [n,key,on,m] of [['dust-veil','dustf',C.veil,F],['dust-veil','dusth',C.pveil,hero],['kindle','kindlef',C.burn>0,F],['kindle','kindleh',C.pburn>0,hero]]){if(!on)lit[key]=false;else if(lit[key]&&has(n)&&m.visible){const a=P(at_(m,.5));put(n,a[0],a[1],Math.floor(t/DEF[n][1])%8,tile(m));}}}}
    return {ev,draw,has,shot};})();
  function run(f){
    if(V2.on)V2.ev(f);
    if(PX.on)PX.ev(f);
    applyFx(f);
    const F=foeMesh();if(!F)return;
    FX8.ev(f,F);
    if(f.type==='fmove'){if(arena){arena.fx=f.val[0];arena.fz=f.val[1];}return;}
    if(f.type==='hmove'){if(arena){arena.hx=f.val[0];arena.hz=f.val[1];}return;}
    if(f.type==='windup'){ // v0.09: anticipation. The hero draws back his weapon; a foe rears up, glows red and shows a "!"
      const me=f.who==='hero'?hero:F,u=me.userData,top=u.base.clone();top.y+=u.size*.8;u.wind=1;
      if(f.who==='hero'){u.windR=1/.17;sfx('w_'+f.val);
        if(f.val==='magic'){const tip=u.base.clone();tip.x+=face*.35;tip.y+=u.size*.75;emit(tip,{n:12,colors:['#fff6c0','#f0d060','#d8782a'],ring:.55,speed:0,life:.17,size:.09,to:tip});}
        else if(f.val==='melee'){const tip=u.base.clone();tip.x+=face*.3;tip.y+=u.size*.95;emit(tip,{n:3,colors:['#ffffff','#e8f4ff'],speed:.3,life:.2,size:.16});}
        else{const tip=u.base.clone();tip.x+=face*.35;tip.y+=u.size*.6;emit(tip,{n:4,colors:['#e8e0d0','#ffffff'],speed:.2,life:.2,size:.07,spread:.2});}}
      else{u.windR=1/.3;u.tell=1;sfx('tell');number(me,'!','#ff5a4a','big',-6);emit(top,{n:10,colors:['#ff5a4a','#e04a3a','#ffb0a0'],ring:.6,speed:0,life:.3,size:.1,to:top});}
      return;}
    if(f.type==='slash'){hitTy=f.val;if(f.val==='crush'||FX8.has('slash'))return;const tg=F.userData;slash.position.copy(tg.base);slash.position.y+=tg.size*.5;slash.position.z+=.25;slash.userData.t=0;slash.userData.dir=face;slash.visible=true;return;}
    if(f.type==='shoot'){const from=(f.who==='hero'?hero:F),to=(f.who==='hero'?F:hero),a=from.userData.base.clone(),b=to.userData.base.clone();a.y+=from.userData.size*.55;b.y+=to.userData.size*.5;
      if(f.who==='hero')hitTy=f.val;
      const P={stone:['#8a8680','#c8c4bc','#5a5650'],arrow:['#e8e0d0','#8a5a2a'],fire:['#f0d060','#d8782a','#e04a3a'],water:['#7fc8d8','#cfe4f0','#5a96cc'],air:['#fff6c0','#ffffff'],earth:['#a89878','#7a6a52'],silk:['#f0f0e8','#d8d8d0'],dream:['#dc84e6','#ff8af0','#7a48b0'],prism:['#8ad0f0','#dc84e6']}[f.val]||['#ffffff'];
      if(!FX8.shot(f.val,f.who)){emit(a,{n:f.val==='arrow'?3:f.val==='stone'?2:10,colors:P,to:b,life:.24,size:f.val==='arrow'?.09:f.val==='stone'?.16:.17,spread:.12});emit(a,{n:4,colors:P,to:b,life:.3,size:.07,spread:.3});}sfx(f.val==='arrow'||f.val==='stone'?'lunge':f.val==='water'?'h_water':'kindle');from.userData.lunge=.35;return;}
    const tgt=f.who==='hero'?hero:F,oth=f.who==='hero'?F:hero,u=tgt.userData,mid=u.base.clone();mid.y+=u.size*.5;mid.z-=.2;
    if(f.type==='lunge'){u.lunge=1;u.sq=-.9;}
    else if(f.type==='hit'){const frac=f.val/Math.max(1,f.who==='hero'?S.maxHp:f.fmax),big=frac>=.22||['heavy','weak','charge','opening','deadeye','high','combo','rally','lamplight','backstab','sigil','spellbound','forge'].includes(f.tag);impact(tgt,oth,frac,big);
      if(TAGFX[f.tag]){const C=TAGFX[f.tag];emit(mid,{n:26,colors:C,ring:1.1,speed:3.2,life:.5,size:.14});emit(mid,{n:10,colors:C,ring:.5,speed:0,life:.4,size:.22,to:mid});
        {const fl=$('flash'),col={heavy:'255,192,80',combo:'184,104,220',opening:'255,224,112',high:'154,216,255',charge:'255,154,90',rally:'255,140,60',lamplight:'255,216,144',backstab:'232,176,64',sigil:'90,176,240',spellbound:'90,176,240',forge:'240,138,74'}[f.tag]||'240,208,96';fl.style.background='radial-gradient(ellipse at 50% 50%,rgba('+col+',0) 40%,rgba('+col+',.85) 100%)';fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');}
        if(f.tag==='heavy'){shake=Math.max(shake,1.1);stopT=Math.max(stopT,.2);const g=u.base.clone();g.y+=.05;emit(g,{n:26,colors:['#a89878','#7a6a52','#d8c8a0','#ffc050'],ring:1.3,speed:2.6,up:.3,life:.7,size:.18,grow:1.3,alpha:.85});} // v0.40: the Warrior's Heavy lands: a long freeze, a big shake, the ground jumps
        if(f.tag==='combo'){slash.position.copy(u.base);slash.position.y+=u.size*.55;slash.position.z+=.25;slash.userData.t=0;slash.userData.dir=-face;slash.visible=true;}sfx(f.tag);}
      if(!FX8.has('hit-sparks'))emit(mid,{n:big?22:12,colors:f.who==='hero'?['#ffffff','#ff6a5a','#e04a3a']:['#ffffff','#ffe0a0','#ff9a5a'],speed:big?3.6:2.6,life:.45,size:big?.17:.13,grav:-5});
      if(big){emit(mid,{n:12,colors:['#ffffff','#fff6c0'],ring:.35,speed:2.2,life:.25,size:.1});if(f.who==='hero'){const fl=$('flash');fl.style.background='radial-gradient(ellipse at 50% 50%,rgba(255,40,30,0) 35%,rgba(220,30,20,.95) 100%)';fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');}sfx('crit');}
      if(f.who!=='hero'&&hitTy){typedHit(hitTy,tgt,mid,big);hitTy=null;}
      number(tgt,'-'+f.val,f.who==='hero'?'#ff6a5a':big?'#ffd060':'#ffffff',big?'big':'');
      if(f.tag&&TAG[f.tag])number(tgt,TAG[f.tag][0],TAG[f.tag][1],'tag',big?30:24);}
    else if(f.type==='block'){u.flash=.4;emit(mid,{n:8,colors:['#9ac8e8','#e8f4ff'],ring:.5,speed:.6,life:.4,size:.11});number(tgt,f.val?'-'+f.val:'blocked','#9ac8e8');}
    else if(f.type==='mark'){const C=TAGFX[f.val]||['#ffffff'];emit(mid,{n:20,colors:C,ring:.9,speed:1.6,up:.6,life:.6,size:.15});if(TAG[f.val])number(tgt,TAG[f.val][0],TAG[f.val][1],'tag');sfx(f.val);} // v0.20: a web rule wakes (sigil, forge, shadowstep)
    else if(f.type==='miss'){emit(mid,{n:8,colors:['#d8c8a0','#f4f0e0'],speed:1,life:.6,size:.16});number(tgt,'miss','#d8d0c0');}
    else if(f.type==='guard')emit(mid,{n:14,colors:['#9ac8e8','#e8f4ff','#5a96cc'],ring:.75,speed:.25,life:.55,size:.12});
    else if(f.type==='heal'){emit(mid,{n:9,colors:['#7ac25a','#c8f0a0'],speed:.4,up:1.4,life:.8,size:.12,spread:.8});number(tgt,'+'+f.val,'#8ad86a');}
    else if(f.type==='dust')emit(mid,{n:22,colors:['#d8c8a0','#f4f0e0','#c89a3a'],speed:1.3,life:.95,size:.2,grow:1.2,alpha:.8});
    else if(f.type==='thorns')emit(mid,{n:16,colors:['#4a8f32','#6ab044','#2f6a24'],speed:3.2,life:.4,size:.1,grav:-3});
    else if(f.type==='web')emit(mid,{n:18,colors:['#f0f0e8','#d8d8d0'],ring:.7,speed:.1,life:.9,size:.08});
    else if(f.type==='tide'){const from=oth.userData.base.clone();from.y+=oth.userData.size*.5;emit(from,{n:14,colors:['#5a96cc','#7fc8d8','#cfe4f0'],to:mid,life:.5,size:.13,spread:.7});}
    else if(f.type==='sleep'){emit(mid,{n:10,colors:['#dc84e6','#7a48b0','#f0c0ff'],speed:.3,up:.9,life:1.2,size:.16,spread:.8});number(tgt,'z z z','#dc84e6');}
    else if(f.type==='stir')emit(mid,{n:12,colors:['#ff8af0','#dc84e6'],ring:.9,speed:.2,up:.8,life:.7,size:.09});
    else if(f.type==='crack'){u.flash=.5;u.sq=.5;emit(mid,{n:14,colors:['#a8a49c','#d8d0c0','#6e6a64','#e8f4ff'],speed:2.6,up:.8,life:.55,size:.12,grav:-6});number(tgt,f.val?'crack! '+f.val+' left':'shell gone!','#cfe4f0','tag',44);}
    else if(f.type==='frenzy'){u.flash=1;u.sq=-.8;shake=Math.max(shake,.5);u.tell=1;emit(mid,{n:24,colors:['#e04a3a','#ff8a5a','#ffffff'],ring:.9,speed:1.8,life:.6,size:.13});number(tgt,'frenzy!','#ff6a4a','tag',30);}
    else if(f.type==='roar'){shake=.8;emit(mid,{n:30,colors:['#dc84e6','#ff8af0','#7a48b0','#ffffff'],ring:1.4,speed:1.5,life:1,size:.16});}
    else if(f.type==='bellup'){bell.visible=true;bellDrop=null;bell.userData.base.copy(u.base);bell.userData.base.y+=u.size+.5;}
    else if(f.type==='bell'){bell.visible=true;const from=u.base.clone();from.y+=5;bell.userData.base.copy(from);bellDrop={t:0,from,to:u.base.clone().setY(u.base.y+u.size*.6),mid};}
    else if(f.type==='burn'){u.flash=.6;emit(mid,{n:8,colors:['#f0d060','#d8782a','#e04a3a'],speed:.5,up:1.6,life:.6,size:.13,spread:.7});number(tgt,'-'+f.val,'#f0a050');}
    else if(f.type==='rally'){u.flash=1;u.sq=-1;shake=Math.max(shake,.45);emit(mid,{n:30,colors:['#ff6a3a','#ffb040','#fff0b0'],ring:1,speed:1.2,up:1.6,life:.9,size:.15});emit(mid,{n:12,colors:['#fff0b0','#ffffff'],speed:.3,up:2.4,life:1.1,size:.1,spread:.6});
      number(tgt,'Unbroken!','#ffb040','big',-6);setTimeout(()=>number(tgt,'+'+f.val,'#8ad86a','',22),260);u.rally=1;}
    else if(f.type==='stonehold'){const q=at(S.L,f.val[0],f.val[1]);q.y+=.15;emit(q,{n:28,colors:['#a89878','#7a6a52','#5a4a30'],ring:1.1,speed:2.4,up:1,life:.6,size:.14,grav:-6});emit(q,{n:14,colors:['#ffe8a0','#ffd060','#ffffff'],ring:.45,speed:0,life:.45,size:.12,to:q});shake=Math.max(shake,.7);number(hero,'the stone holds!','#ffe8a0','tag',44);sfx('stonehold');} // v0.31: the ground heaves round the stone and not through it
    else if(f.type==='rootdrag'){const a=at(S.L,f.val[0],f.val[1]),b=at(S.L,f.val[2],f.val[3]);a.y+=.1;b.y+=.1;emit(a,{n:18,colors:['#6a4a2a','#8a6a3a','#4a6a32'],to:b,life:.35,size:.12,spread:.3});emit(b,{n:16,colors:['#7a6a52','#a89878'],ring:.6,speed:1.4,up:.6,life:.5,size:.12,grav:-5});number(hero,'dragged off!','#e07a6a','tag',44);sfx('rootdrag');} // v0.31: his roots pull you off the stone
    else if(f.type==='shatter'){const q=at(S.L,f.val[0],f.val[1]);q.y+=1.1;emit(q,{n:40,colors:['#a8d0f0','#c8b8f0','#f0c8dc','#b8ecdc','#ffffff'],speed:3.2,up:1.6,life:.8,size:.11,grav:-7,spread:.5});emit(q,{n:14,colors:['#ffffff','#e8f4ff'],ring:.8,speed:1.8,life:.4,size:.16,grow:1.4,alpha:.8});shake=Math.max(shake,.45);const fl=$('flash');fl.style.background='#dfe8ff';fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');number(hero,'the glass takes it!','#e0d0ff','tag',44);sfx('shatter');} // v0.33: a pane takes her throw-back and bursts
    else if(f.type==='woven'){const q=at(S.L,f.val[0],f.val[1]);q.y+=1.2;emit(q,{n:30,colors:['#fff0c0','#ffd860','#ffffff'],speed:1.6,up:1.6,life:.6,size:.12,spread:.4});emit(q,{n:18,colors:['#e8e4f0','#c8c0d8','#a8a0b8'],speed:.6,up:-1.2,life:1.2,size:.1,spread:.6});number(tgt,'the light burns it!','#ffe8a0','tag',44);sfx('woven');} // v0.30: her thread burns in the shaft; the well is spun shut
    else if(f.type==='echoed'){const q=at(S.L,f.val[0],f.val[1]);q.y+=.8;emit(q,{n:26,colors:['#a8a49c','#d8d0c0','#6e6a64','#e8d8ff'],speed:2.8,up:1,life:.7,size:.15,grav:-6});emit(q,{n:12,colors:['#e8d8ff','#ffffff'],ring:.7,speed:1.4,life:.5,size:.18,grow:1.4,alpha:.7});shake=Math.max(shake,.5);number(tgt,'the stone takes it!','#cfe4f0','tag',44);} // v0.25
    else if(f.type==='omen'){const k=f.val[2],q=at(S.L,f.val[0],f.val[1]);q.y+=k==='pillar'?.9:.4;emit(q,{n:22,colors:k==='pillar'?['#fff0b0','#ffd860','#ffffff']:k==='kid'?['#dc84e6','#7a48b0','#f0c0ff']:['#fff0b0','#ff9a3a','#e04a2a'],speed:.7,up:1.1,life:.9,size:.1,spread:.4});shake=Math.max(shake,k==='pillar'?.4:.2); // v0.60: the warning
      number(tgt,{reeds:'fire arrow!',coal:'a coal wakes!',pillar:'the pillar cracks!'}[k],'#ffb060','tag',40);sfx({reeds:'reedwarn',coal:'coalhiss',pillar:'pillarcrack'}[k]);}
    else if(f.type==='omenfall'){const k=f.val[2],q=at(S.L,f.val[0],f.val[1]);q.y+=.3;emit(q,{n:k==='kid'?26:44,colors:k==='pillar'?['#a8a49c','#d8d0c0','#6e6a64']:k==='kid'?['#dc84e6','#7a48b0','#3a2a5a','#ffffff']:['#fff0b0','#ff9a3a','#e04a2a','#5a4038'],ring:k==='pillar'?.5:1.1,speed:2.2,up:k==='pillar'?.8:1.6,life:.8,size:.15,grav:k==='pillar'?-6:-1});shake=Math.max(shake,k==='kid'?.35:.6);
      sfx({reeds:'reedfire',coal:'boom',pillar:'pillarfall'}[k]);}
    else if(f.type==='pooldry'){const q=at(S.L,f.val[0],f.val[1]);q.y+=.1;emit(q,{n:26,colors:['#6ad0c8','#3a8a90','#c8f0ec'],ring:.8,speed:-.6,up:.1,life:.8,size:.1});number(hero,'the pool runs dry!','#8ad0d8','tag',44);sfx('pooldry');}
    else if(f.type==='weave'){u.tell=1;u.sq=-.7;shake=Math.max(shake,.4);const T=f.val.t;for(let n=0;n<Math.min(26,T.length);n++){const p=T[Math.floor(n*T.length/Math.min(26,T.length))],q=at(S.L,p[0],p[1]);q.y+=.1;emit(q,{n:2,colors:['#dc84e6','#7a48b0','#f0c0ff'],speed:.3,up:1.3,life:.9,size:.1,spread:.6});} // v0.61: Oruun weaves
      number(tgt,WEAVE[f.val.ks[f.val.ks.length-1]].tell,'#f0b0ff','big',30);f.val.ks.forEach((k,i)=>setTimeout(()=>sfx({lull:'sleep',bell:'gong',echo:'echo',flood:'floodrise',spill:'floodrise',glass:'pillarcrack'}[k]),i*180));}
    else if(f.type==='weavefall'){const k=f.val.k,T=f.val.t;shake=Math.max(shake,k==='lull'?.35:.75);
      if(k==='bell'||k==='echo'){const q=at(S.L,f.val.at[0],f.val.at[1]),from=q.clone();from.y+=6;bell.visible=true;bell.userData.base.copy(from);bellDrop={t:0,from,to:q.clone().setY(q.y+.35),mid:q.clone().setY(q.y+.3)};sfx('bellfall');}else sfx({lull:'sleep',flood:'storm',spill:'storm',glass:'reedfire'}[k]);
      const C1={lull:['#dc84e6','#7a48b0','#f0c0ff'],bell:['#8a7a68','#b8a890','#6a8a3a'],echo:['#e8d8ff','#b8a0e0','#ffffff'],flood:['#ffffff','#a8e8ff','#5ab0d0'],spill:['#ffffff','#a8e8ff','#5ab0d0'],glass:['#fff0b0','#ff9a3a','#e04a2a']}[k];
      setTimeout(()=>T.forEach((p,n)=>{if(T.length>40&&n%2)return;const q=at(S.L,p[0],p[1]);q.y+=.15;emit(q,{n:3,colors:C1,speed:1,up:1.5,life:.6,size:.13,spread:.5});}),k==='bell'||k==='echo'?220:0);}
    else if(f.type==='ropecut'){const q=at(S.L,f.val[0],f.val[1]);q.y+=2.3;u.sq=1.2;emit(q,{n:18,colors:['#b8a890','#8a7a68','#e07a6a'],speed:1.3,up:-.3,life:1,size:.08,grav:-5});emit(mid,{n:10,colors:['#e07a6a','#ffd0c0'],ring:.6,speed:1.4,life:.5,size:.12});shake=Math.max(shake,.3);number(tgt,'he cuts a rope!','#e07a6a','tag',40);sfx('ropecut');} // v0.34 (answer 79): Aldous hacks at a bell rope
    else if(f.type==='bellfall'){const q=at(S.L,f.val[0],f.val[1]),from=q.clone();from.y+=6;bell.visible=true;bell.userData.base.copy(from);bellDrop={t:0,from,to:q.clone().setY(q.y+.35),mid:q.clone().setY(q.y+.3)};sfx('bellfall');setTimeout(()=>{emit(q,{n:26,colors:['#8a7a68','#b8a890','#5a4a3a'],ring:1.4,speed:2.6,up:.5,life:.7,size:.16,grav:-5});},230);} // v0.34: its bell comes down
    else if(f.type==='ropebell'){const q=at(S.L,f.val[0],f.val[1]);q.y+=1.2;bell.visible=false;bellDrop=null;u.flash=1;u.sq=.9;shake=Math.max(shake,.7); // v0.28: the tower's bell answers his
      emit(q,{n:18,colors:['#c03a32','#f0e8d8','#3a5a9a','#b89a62'],speed:1.6,up:1.2,life:.8,size:.12,grav:-4});
      for(let k=0;k<3;k++)setTimeout(()=>emit(mid,{n:30,colors:['#f0d060','#fff6c0','#d8c8a0'],ring:.6+k*.5,speed:2.4+k,life:.55,size:.13}),k*140);
      sfx('bell');setTimeout(()=>sfx('bell'),220);number(tgt,'the bell answers!','#f0d060','tag',44);}
    else if(f.type==='hedgefire'){f.val.forEach(([c,r])=>{const q=at(S.L,c,r);q.y+=.5;emit(q,{n:34,colors:['#fff0a0','#ffb040','#ff7a2a','#e04a3a'],speed:1.2,up:2.4,life:1.1,size:.22,grow:1.1,spread:.8});emit(q,{n:12,colors:['#4a4038','#2a2420'],speed:.5,up:1.8,life:1.6,size:.3,grow:1.6,alpha:.6,spread:.7});});shake=Math.max(shake,.45);number(tgt,'hedge burns!','#ffb040','tag',44);} // v0.27
    else if(f.type==='hedgetear'){f.val.forEach(([c,r])=>{const q=at(S.L,c,r);q.y+=.6;emit(q,{n:30,colors:['#447a30','#2f5a22','#e8dcb8','#8a1e1e'],speed:3,up:1.2,life:.8,size:.15,grav:-6});});shake=Math.max(shake,.4);number(tgt,'hedge torn!','#8ad86a','tag',44);}
    else if(f.type==='hedgelash'){f.val.forEach(([c,r])=>{const q=at(S.L,c,r);q.y+=.6;emit(q,{n:16,colors:['#447a30','#2f5a22','#e8dcb8'],to:mid,life:.22,size:.16,spread:.4});});sfx('hedgetear');number(tgt,'lashed!','#e07a6a','tag',44);}
    else if(f.type==='douse'){const g=u.base.clone();g.y+=.1;emit(g,{n:22,colors:['#e8f4ff','#cfe4f0','#ffffff','#a8a49c'],speed:.6,up:2,life:1.1,size:.2,grow:1.8,alpha:.7,spread:.7});number(tgt,'coal out!','#9ad8ff','tag',44);} // v0.24: water on Cinder's coal
    else if(f.type==='kindle')emit(mid,{n:16,colors:['#f0d060','#d8782a','#e04a3a'],speed:.8,up:1.8,life:.8,size:.15,spread:.8});
    else if(f.type==='boom'){u.flash=1;shake=.7;emit(mid,{n:28,colors:['#fff6c0','#f0d060','#d8782a','#e04a3a'],speed:3.4,life:.7,size:.2,grow:1});if(f.val)number(tgt,'-'+f.val,'#ffd060');}
    else if(f.type==='storm'){u.flash=1;shake=.5;$('flash').style.background='#fff';const top=mid.clone();for(let i=0;i<7;i++){top.y=mid.y+i*.55;top.x=mid.x+(i%2?.18:-.18);emit(top,{n:2,colors:['#fff6c0','#f0d060','#ffffff'],speed:.3,life:.28,size:.2,spread:.1});}
      const fl=$('flash');fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');if(f.val)number(tgt,'-'+f.val,'#fff6a0');}
    else if(f.type==='stagger'){u.sq=.7;{const d=u.base.clone().sub(oth.userData.base);d.y=0;if(d.lengthSq()<.001)d.set(face,0,0);u.kb.copy(d.normalize().multiplyScalar(.35));}sfx('stagger');emit(mid.clone().setY(mid.y+u.size*.45),{n:10,colors:['#c8c4bc','#ffffff','#8a8680'],ring:.5,speed:.4,life:.8,size:.09});number(tgt,'staggered','#c8c4bc','tag',44);}
    else if(f.type==='guardbreak'){u.flash=.6;emit(mid,{n:16,colors:['#9ac8e8','#e8f4ff','#a8a49c','#ffffff'],speed:2.8,up:.6,life:.5,size:.12,grav:-6});number(tgt,'guard broken!','#9ac8e8','tag',44);sfx('crack');}
    else if(f.type==='stun'){emit(mid.clone().setY(mid.y+u.size*.5),{n:8,colors:['#f0d060','#ffffff'],ring:.45,speed:.2,life:.9,size:.1});number(tgt,'stunned','#f0d060');}
    else if(f.type==='echo')emit(mid,{n:14,colors:['#7fc8d8','#e8f4ff'],ring:.9,speed:.9,life:.5,size:.09});
    else if(f.type==='die'){u.die=.01;u.white=1;stopT=.18;kick=1.2;shake=Math.max(shake,.7);
      if(tgt===hero){u.fface=-(Math.sign(oth.userData.base.x-u.base.x)||face);u.landed=0;u.white=.4;stopT=.2;hero.material.transparent=true;hero.material.alphaTest=.02;hero.material.needsUpdate=true;sfx('fall');
        const fl=$('flash');fl.classList.remove('on','fall');void fl.offsetWidth;fl.classList.add('fall');setTimeout(()=>fl.classList.remove('fall'),2400);}
      if(tgt!==hero){const P=sprPal(u.spr);emit(mid,{n:34,colors:P,speed:3.4,up:1.2,life:.9,size:.16,grav:-5,spread:.5});emit(mid,{n:14,colors:['#ffffff','#e8dfc8'],ring:.45,speed:1.6,life:.6,size:.2,grow:1.4,alpha:.7});}}
    else if(f.type==='coins'){const hm=hero.userData.base.clone();hm.y+=hero.userData.size*.6;emit(mid,{n:Math.min(14,4+Math.round(f.val/2)),colors:['#f0d060','#e8c25a','#fff6c0','#c89a3a'],to:hm,life:.55,size:.12,spread:.6});
      setTimeout(()=>number(hero,'+'+f.val+' gold','#f0d060','tag',-10),420);}
    else if(f.type==='lvlup'){emit(mid,{n:26,colors:['#f0d060','#fff6c0','#e8c25a','#ffffff'],ring:.6,speed:.3,up:2.2,life:1.2,size:.13,spread:.9});number(hero,'LEVEL '+f.val+'!','#f0d060','big',-20);kick=1;}
  }
  function upd(m,oth,ms,dt){
    const u=m.userData;
    m.position.copy(u.base);m.scale.set(1,1,1);
    m.position.add(u.kb);u.kb.multiplyScalar(.8);
    if(m.material.userData.uf)m.material.userData.uf.value=u.white>0?1:0;u.white=Math.max(0,u.white-dt*11);
    if(oth&&u.lunge>.01){const d=oth.userData.base.clone().sub(u.base);d.y=0;d.normalize();m.position.addScaledVector(d,u.lunge*.6);}
    if(u.wind>0){u.wind=Math.max(0,u.wind-dt*u.windR);if(oth&&u.wind>0){const d=oth.userData.base.clone().sub(u.base);d.y=0;d.normalize();m.position.addScaledVector(d,-Math.sin((1-u.wind)*Math.PI/2)*.38);m.position.y+=Math.sin((1-u.wind)*Math.PI/2)*.16;}}
    if(u.tell>0)u.tell=Math.max(0,u.tell-dt*1.6);
    const tr=u.tell>0?u.tell*(.6+.4*Math.sin(ms/40)):0;
    if(oth&&!still){const dx=Math.sign(oth.userData.base.x-u.base.x)||face,wk=u.wind>0?Math.sin((1-u.wind)*Math.PI/2):0;m.rotation.z=-dx*(Math.min(1,u.lunge)*.5-wk*.4);}else m.rotation.z=0; // lean back into the wind-up, forward into the blow
    const base=u.baseMap||m.material.map; // art batch 05
    if(base&&base.image&&base.image.anim){const af=!PX.on&&!still&&animFrame(m);
      if(af){const k=af.img.src+af.i;let tx=animCanvas.get(k);if(!tx){const cv=document.createElement('canvas');cv.width=cv.height=af.cell;cv.getContext('2d').drawImage(af.img,af.i*af.cell,0,af.cell,af.cell,0,0,af.cell,af.cell);tx=mkTex(cv);animCanvas.set(k,tx);}
        u.baseMap=base;m.material.map=tx;}
      else if(u.baseMap){m.material.map=u.baseMap;u.baseMap=null;}}
    u.lunge*=.78;u.flash*=.86;m.material.color.setRGB(1,Math.max(0,1-.7*u.flash-.55*tr),Math.max(0,1-.7*u.flash-.65*tr));
    if(u.flash>.3)m.position.x+=Math.sin(ms/18)*.07;
    if(u.die>0&&m===hero){u.die=Math.min(1,u.die+dt*1.1);const t=u.die,k=Math.min(1,t/.42),fallA=k*k*(Math.PI/2)*(1-.12*Math.sin(Math.min(1,Math.max(0,(t-.42)/.2))*Math.PI));
      m.scale.set(u.fface,1,1);m.rotation.z=u.fface*fallA;m.position.y-=.05*k;
      if(t>.42&&!u.landed){u.landed=1;shake=Math.max(shake,.45);const f=u.base.clone();f.y+=.1;emit(f,{n:12,colors:['#b09570','#c8b088','#8a6a42'],speed:.9,up:.4,life:.6,size:.13,grow:1.2,alpha:.8,spread:.6});}
      if(t>.5){const a=Math.max(0,1-(t-.5)/.45);m.material.opacity=a;m.material.color.setRGB(.55+.45*a,.5+.5*a,.7+.3*a);
        if(!still&&Math.random()<.5){const f=u.base.clone();f.x+=(Math.random()-.5)*.8;f.y+=.15;emit(f,{n:1,colors:['#dc84e6','#ff8af0','#7a48b0'],speed:.05,up:.9,life:1,size:.08,spread:.1});}}}
    else if(u.die>0){u.die=Math.min(1,u.die+dt*1.7);m.scale.y=1-u.die*.96;}
    else if(!still&&m!==hero&&m!==bell){
      const k=u.kind,ph=u.base.x*1.3;
      if(k==='wisp'){m.position.y+=.25+Math.sin(ms/350+ph)*.12;const s=1+Math.sin(ms/220+ph)*.08;m.scale.set(s,s,1);}
      else if(k==='vessa'||k==='mothling'||k==='skarn'){m.position.y+=.2+Math.sin(ms/260+ph)*.1;if(!(base&&base.image&&base.image.anim&&base.image.anim.idle&&base.image.anim.idle.cell>=96))m.scale.set(1-.22*Math.abs(Math.sin(ms/130+ph)),1,1);}
      else if(k==='oruun')m.scale.set(1,1+Math.sin(ms/900)*.04,1);
      else if(k!=='house')m.scale.set(1,1+Math.sin(ms/480+ph)*.035,1);
    }else if(m!==hero)m.scale.y=1;
    if(m!==hero)squash(m);
    if(m===hero&&!still&&S.c&&S.c.rally&&!u.die&&Math.random()<.35){const f=u.base.clone();f.x+=(Math.random()-.5)*.6;f.y+=.1;emit(f,{n:1,colors:['#ff6a3a','#ffb040','#fff0b0'],speed:.05,up:1.3,life:.7,size:.09,spread:.1});} // v0.17: Unbroken burns round you until you strike
    u.sh.visible=m.visible&&m!==bell;u.sh.position.set(u.base.x+.1,u.base.y+.03,u.base.z+.05);
  }
  function squash(m){const u=m.userData;if(Math.abs(u.sq)>.01){m.scale.x*=1+.28*u.sq;m.scale.y*=1-.24*u.sq;}u.sq*=.8;
    if(u.wind>0){const k=Math.sin((1-u.wind)*Math.PI/2);m.scale.x*=1+.14*k;m.scale.y*=1-.12*k;} // crouch into the blow
    if(u.tell>0){const k=1+.14*u.tell;m.scale.x*=k;m.scale.y*=k;}}
  /* ---------- visuals live (21 Dec): the 2D view. A fight in Oruun's Bed is drawn as flat pixel art, the way the trailer looks:
     the god rising out of his lake behind the arena, star-glass under your feet, real pools of light, big sprites and hand-made effects.
     It reads the same fight as the 3D view (arena positions, the fx events in run(), the meshes' wind/lunge/white/tell) and sends taps
     as act('cmove'). The 3D view keeps running underneath for its timers; only its picture is skipped. ---------- */
  const V2=(()=>{
    const cv=document.createElement('canvas');cv.id='v2';cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;display:none;touch-action:none';
    $('gl').insertAdjacentElement('afterend',cv);const X=cv.getContext('2d');
    const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x];};
    const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
    const vn=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hsh(xi,yi,s),b=hsh(xi+1,yi,s),c=hsh(xi,yi+1,s),d=hsh(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
    const R=(x,c,i,j,w=1,h=1)=>{x.fillStyle=c;x.fillRect(Math.round(i),Math.round(j),w,h);};
    const glow=(x,cx,cy,r,col,a)=>{if(a<=0||r<=0)return;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);};
    const disc=(x,cx,cy,r,c)=>{x.fillStyle=c;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));x.fillRect(Math.round(cx-w),Math.round(cy+j),w*2+1,1);}};
    const BW=240,TS=16,TY=11,COLS=15,ROWS=8;let BH=280,FT=110,on=false,key='',floor=null,c0=0,r0=0,ax=16,az=16;
    const [bc,bx]=mk(BW,400),[lc,lx]=mk(BW,400),[hc,hx]=mk(150,170);
    let ps=[],nums=[],projs=[],arcs=[],shake=0,punch=0,edge=0,flashW=0,headHurt=0,lastPh=1,ring=0,banner=null,dieT=0,sleepT=0,godTell=0;
    const pos={h:[0,0],f:[0,0]};
    // the god's head, night sky with stars moving in it
    function head(t,open,crack,hurt){const x=hx;x.clearRect(0,0,150,170);const cx=75;
      for(let y=6;y<170;y++){const hd=y<118?Math.sqrt(Math.max(0,1-((y-62)/56)**2))*48:0,sh=y>118?Math.sqrt(Math.max(0,1-((y-186)/68)**2))*80:0,nk=y>96?32+(y-96)*.9:0,w=Math.round(Math.max(hd,sh,Math.min(nk,80)));if(w<=0)continue;
        for(let i=-w;i<=w;i++){const n=vn((cx+i)*.12,y*.12+t*.3,41);let c=n<.35?'#1c1438':n<.7?'#261a50':'#33246a';if(i<-w+3||(y<18&&i<0))c='#4a3890';if(i>w-2)c='#0c0820';if(i===-w||i===w||y<9)c='#c070ff';
          if(hsh(cx+i,y,Math.floor(t*4+i))>.985)c=hsh(cx+i,y,9)>.5?'#ffb8ff':'#ffffff';x.fillStyle=c;x.fillRect(cx+i,y,1,1);}}
      for(let k=0;k<8;k++){const sx=cx+(k<4?-46+k*4:34+(k-4)*4),len=30+Math.round(hsh(k,5,1)*30);for(let j=0;j<len;j++){x.fillStyle=j%5?'#2e2262':'#5a48a8';x.fillRect(sx+Math.round(Math.sin(j*.2+t*2+k)*1.5),26+j+(k%2)*4,1,1);}}
      const ey=60;for(const s2 of[-1,1]){const ex=cx+s2*20,hg=open>.05?Math.round(1+open*6):0;
        if(hg){for(let i=-9;i<=9;i++){const hh=Math.round(hg*Math.cos(i/9*1.5708));x.fillStyle='#08040f';x.fillRect(ex+i,ey-hh,1,hh*2+1);}x.fillStyle=hurt>.3?'#ffffff':godTell>0?'#ff3030':'#ff5ad0';x.fillRect(ex-3,ey-Math.min(3,hg),7,Math.min(7,hg*2+1));x.fillStyle='#ffe8ff';x.fillRect(ex-1,ey-1,2,2);}
        for(let i=-10;i<=10;i++){x.fillStyle='#f0b0ff';x.fillRect(ex+i,ey-Math.round(hg*Math.cos(i/10*1.5708))-Math.round(i*i/40)+(hg?0:2),1,1);}}
      for(let i=-8;i<=8;i++){x.fillStyle='#c890f0';x.fillRect(cx+i,92+Math.round(Math.abs(i)/4)*(open>.5?-1:1),1,1);}
      if(crack>0){x.fillStyle='#fff0c0';let px=cx-30,py=30;for(let j=0;j<40*crack;j++){px+=hsh(j,7,2)>.5?1:0;py+=1;x.fillRect(px+Math.round(Math.sin(j*.7)*3),py,2,1);}px=cx+26;py=24;for(let j=0;j<46*crack;j++){py+=1;x.fillRect(px+Math.round(Math.sin(j*.5)*4)-(j>>3),py,2,1);}}
      if(hurt>0){x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(255,255,255,${Math.min(1,hurt).toFixed(2)})`;x.fillRect(0,0,150,170);x.globalCompositeOperation='source-over';}}
    // the arena floor, painted once per fight: black glass with stars, pink seams, raised ledges
    function paint(){const L=S.L,[fc,fx]=mk(BW,ROWS*TY+8);
      for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const c=c0+i,r=r0+j,t=mapAt(L,c,r),x0=i*TS,y0=j*TY;if(t===' '||t==='~')continue;
        for(let y=0;y<TY;y++)for(let x=0;x<TS;x++){const n=vn((x0+x)*.18,(y0+y)*.18,51)*.6+hsh(x0+x,y0+y,52)*.4;R(fx,n<.33?'#151024':n<.66?'#1b1530':'#221a3c',x0+x,y0+y);}
        if(hsh(c,r,59)>.5)R(fx,'#262044',x0,y0,TS,1);R(fx,'#0d0a18',x0,y0+TY-1,TS,1);
        for(let n=0;n<3;n++)R(fx,hsh(c,r*7+n,53)>.4?'#8a78c8':'#ffffff',x0+1+Math.floor(hsh(c,r,54+n)*14),y0+1+Math.floor(hsh(c,r,57+n)*(TY-2)));
        if(t===','||hsh(c,r,60)>.72){let x=x0+2+Math.floor(hsh(c,r,61)*12),y=y0;for(let n=0;n<TY;n++){R(fx,t===','?'#ff8af0':'#7a3a9a',x,y);if(t===','&&n%4===0)R(fx,'#ffd8ff',x,y);y++;x+=Math.floor(hsh(c,r*31+n,62)*3)-1;x=Math.max(x0,Math.min(x0+TS-1,x));}}
        if(t==='='){R(fx,'#3a3060',x0,y0,TS,2);R(fx,'#0e0a1c',x0,y0+TY-3,TS,3);R(fx,'#2a2248',x0,y0+TY-4,TS,1);}}
      floor=fc;}
    function sprite(name,scale){const s=spr(name);return [s,32*scale];}
    function toB(c,r){return [(c-c0)*TS+TS/2,FT+(r-r0)*TY+TY-2];}
    function part(o){ps.push(Object.assign({vx:0,vy:0,g:0,dr:1,life:.5,age:0,s:1,c:'#fff',add:false},o));}
    function burst(x,y,n,cols,sp,o){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.8);part(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,c:cols[i%cols.length],life:.35+Math.random()*.4,s:Math.random()<.3?2:1,add:true,dr:.92},o||{}));}}
    const COLS_={arrow:['#e8e0d0','#8a5a2a'],stone:['#8a8680','#c8c4bc'],fire:['#fff0a0','#ffb040','#ff6a20','#c02a10'],water:['#7fc8d8','#cfe4f0','#5a96cc'],air:['#ffffff','#c8e8ff','#fff6c0'],earth:['#a89878','#7a6a52'],silk:['#f0f0e8','#d8d8d0'],dream:['#dc84e6','#ff8af0','#ffffff'],prism:['#8ad0f0','#dc84e6','#ffffff']};
    function ev(f){if(!on)return;const who=f.who==='hero'?'h':'f',oth=who==='h'?'f':'h';const [ax0,ay0]=pos[who],[bx0,by0]=pos[oth];
      if(f.type==='windup'&&f.who!=='hero'){godTell=.8;}
      if(f.type==='shoot'){const fx2=who==='f'?BW/2+(Math.random()<.5?-20:20):ax0,fy2=who==='f'?FT-44:ay0-16;projs.push({k:f.val,x0:fx2,y0:fy2,x1:bx0,y1:by0-(oth==='f'?20:14),t:0,d:f.val==='arrow'||f.val==='stone'?.16:who==='f'?.4:.26});}
      if(f.type==='slash'&&f.val!=='crush'){const [x,y]=pos.f;arcs.push({x,y:y-24,t:0,dir:pos.h[0]<x?1:-1});}
      if(f.type==='hit'){const [x,y]=pos[who],big=f.val/Math.max(1,f.who==='hero'?S.maxHp:f.fmax)>=.18||!!f.tag;
        nums.push({x:who==='f'?BW/2+(Math.random()-.5)*30:x,y:who==='f'?FT-24:y-36,v:f.val,tag:f.tag,age:0,big,red:who==='h'});
        if(who==='f'){headHurt=1;shake=Math.max(shake,big?5:3);if(big)punch=1;burst(BW/2,FT-50,30,['#ffffff','#ffb8ff','#c070ff'],90);burst(x,y-20,big?40:22,COLS_[S.style==='magic'?'fire':S.style==='ranged'?'arrow':'air']||['#fff'],big?110:80);}
        else{edge=1;shake=Math.max(shake,4);burst(x,y-14,18,['#ff9ae8','#ffffff','#c070ff'],70);}}
      if(f.type==='die'){if(who==='f'){dieT=.001;flashW=1;burst(pos.f[0],pos.f[1]-30,120,['#ffb8ff','#ffffff','#c8a8ff','#7a5ad0'],170,{life:1.2,g:40});}}}
    function num(){}
    function tap(e){if(!on||busy||S.screen!=='combat')return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*BW,y=(e.clientY-b.top)/b.height*BH;
      const c=c0+Math.floor(x/TS),r=r0+Math.floor((y-FT)/TY);if(y<FT)return;act('cmove',c+','+r);}
    cv.addEventListener('pointerdown',tap);
    function draw(ms,dt,hero,F){
      const t=ms/1000,vw=$('view').clientWidth,vh=$('view').clientHeight;if(!vw||!vh)return;godTell=Math.max(godTell,F&&F.userData.tell>0?.3:0);
      BH=Math.round(BW*vh/vw);if(cv.width!==BW||cv.height!==BH){cv.width=BW;cv.height=BH;X.imageSmoothingEnabled=false;}
      FT=BH-ROWS*TY-Math.round(BH*.12);
      const C=S.c||{},k2=S.L+(C.ax|0)+(C.az|0);if(k2!==key){key=k2;ax=C.ax||16;az=C.az||16;c0=ax-7;r0=az-3;paint();ps=[];nums=[];projs=[];arcs=[];dieT=0;lastPh=C.phase||1;}
      // smooth positions
      const th=toB(arena?arena.hx:C.hx,arena?arena.hz:C.hz),tf=toB(arena?arena.fx:C.fx,arena?arena.fz:C.fz);
      for(const[k,tg]of[['h',th],['f',tf]]){pos[k][0]+=(tg[0]-pos[k][0])*Math.min(1,dt*10);pos[k][1]+=(tg[1]-pos[k][1])*Math.min(1,dt*10);if(Math.abs(pos[k][0]-tg[0])>60){pos[k][0]=tg[0];pos[k][1]=tg[1];}}
      const ph=C.phase||1;if(ph!==lastPh){lastPh=ph;ring=1;flashW=.7;banner={t,txt:['','','He wakes into his children of the blade','...of the bow and the spit','...of the spell'][ph]||''};shake=8;}
      shake=Math.max(0,shake-dt*20);punch=Math.max(0,punch-dt*3);edge=Math.max(0,edge-dt*1.6);flashW=Math.max(0,flashW-dt*1.6);headHurt=Math.max(0,headHurt-dt*4);godTell=Math.max(0,godTell-dt);ring=Math.max(0,ring-dt*1.2);if(dieT>0)dieT+=dt;
      const x=bx;x.setTransform(1,0,0,1,0,0);
      // sky and stars
      const g=x.createLinearGradient(0,0,0,FT+20);g.addColorStop(0,'#05040c');g.addColorStop(.6,'#140c28');g.addColorStop(1,'#2a1444');x.fillStyle=g;x.fillRect(0,0,BW,BH);
      for(let n=0;n<70;n++){const sx=hsh(n,1,3)*BW,sy=hsh(n,2,3)*FT,v=.4+.6*Math.sin(t*1.7+n);R(x,`rgba(230,225,255,${v.toFixed(2)})`,sx,sy);}
      for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){if(i*i+j*j<=36&&(i-3)*(i-3)+(j+2)*(j+2)>30)R(x,'#ece6cc',30+i,24+j);}
      // the god rises behind the arena
      const open=dieT>0?Math.max(0,1-dieT*1.5):[0,0,.45,.8,1][ph]*(.8+.2*Math.sin(t*1.3)),sink=dieT>0?Math.min(1,dieT*.6)*120:0;
      head(t,open,ph>=3?Math.min(1,(ph-2)*.6):0,headHurt);
      x.globalCompositeOperation='lighter';glow(x,BW/2,FT-40+sink*.5,120,'170,80,230',.42+.1*Math.sin(t*1.6)+(ph-1)*.05);x.globalCompositeOperation='source-over';
      x.save();x.beginPath();x.rect(0,0,BW,FT+6);x.clip();x.drawImage(hc,BW/2-75,FT-104+Math.sin(t*.6)*2+sink);x.restore();
      // the lake: the arena's first rows and the strip behind it
      const ly0=FT-8;const lg=x.createLinearGradient(0,ly0,0,ly0+30);lg.addColorStop(0,'#2a1650');lg.addColorStop(1,'#140c28');x.fillStyle=lg;x.fillRect(0,ly0,BW,30);
      for(let n=0;n<22;n++){const yy=ly0+2+n*1.3,o=(t*(8+n)+n*37)%(BW+30)-15;R(x,'rgba(200,150,255,.3)',o,yy,5+n%4*3,1);}
      x.save();x.globalAlpha=.22;x.translate(0,2*(ly0)+4);x.scale(1,-1);x.beginPath();x.rect(0,ly0-30,BW,30);x.clip();x.drawImage(hc,BW/2-75,FT-104+sink);x.restore();
      // floor, water tiles inside the arena animate
      x.drawImage(floor,0,FT);
      for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const c=c0+i,r=r0+j,tt=mapAt(S.L,c,r);if(tt!=='~')continue;const x0=i*TS,y0=FT+j*TY;
        x.fillStyle='#24124a';x.fillRect(x0,y0,TS,TY);for(let n=0;n<4;n++){const o=((t*6+n*5+c*3)%TS);R(x,'rgba(200,140,255,.35)',x0+o,y0+1+n*3,4,1);}if(hsh(c,r,Math.floor(t*3))>.7)R(x,'#ffffff',x0+Math.floor(hsh(c,r,70)*15),y0+Math.floor(hsh(c,r,71)*10));}
      // move tiles: where you can step, where it can reach
      if(S.screen==='combat'&&!busy&&!dieT){const Rr=cReach();for(const kk in Rr.d){const k=+kk,c=kC(k),r=kR(k);if(c===(arena?arena.hx:C.hx)&&r===(arena?arena.hz:C.hz))continue;const x0=(c-c0)*TS,y0=FT+(r-r0)*TY;if(r<r0||r>=r0+ROWS)continue;x.strokeStyle='rgba(150,220,255,.55)';x.lineWidth=1;x.strokeRect(x0+1.5,y0+1.5,TS-3,TY-3);}}
      // things on the floor, back to front: columns, idols, the god's avatar, the hero
      const ents=[];
      for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const c=c0+i,r=r0+j,tt=mapAt(S.L,c,r);if(tt==='c'||tt==='i'){const [px,py]=toB(c,r);ents.push([py,tt==='c'?'column':'idol',px,py]);}}
      ents.push([pos.f[1],'F'],[pos.h[1],'H']);ents.sort((a,b)=>a[0]-b[0]);
      const hu=hero.userData,fu=F?F.userData:{};
      const lungeOff=(u,from,to)=>{const l=u.lunge>0?Math.sin(Math.min(1,u.lunge)*Math.PI)*.5:0,w=u.wind>0?-u.wind*.25:0,dx=to[0]-from[0],dy=to[1]-from[1],d=Math.hypot(dx,dy)||1;return [dx/d*(l+w)*14,dy/d*(l+w)*14];};
      for(const e of ents){
        if(e[1]==='H'){const [s]=sprite(heroName(S.style,S.cls,S.look)),[ox,oy]=lungeOff(hu,pos.h,pos.f),flip=pos.f[0]<pos.h[0]-2;
          x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(pos.h[0],pos.h[1],9,2.5,0,0,7);x.fill();
          x.save();x.translate(Math.round(pos.h[0]+ox),Math.round(pos.h[1]-31+oy));if(flip){x.scale(-1,1);}x.drawImage(s,-16,0);x.restore();
          if(hu.white>0){x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.8;x.translate(Math.round(pos.h[0]+ox),Math.round(pos.h[1]-31+oy));if(flip)x.scale(-1,1);x.drawImage(s,-16,0);x.drawImage(s,-16,0);x.restore();}}
        else if(e[1]==='F'){if(!F||dieT>1.2)continue;const [ox,oy]=lungeOff(fu,pos.f,pos.h),px=pos.f[0]+ox,py=pos.f[1]+oy,al=dieT>0?Math.max(0,1-dieT):1,red=godTell>0||fu.tell>0;
          x.globalAlpha=al;x.fillStyle=red?'#3a0818':'#12082a';x.beginPath();x.ellipse(px,py-2,14,4.5,0,0,7);x.fill();
          x.strokeStyle=red?'#ff4060':'#c070ff';x.lineWidth=1;x.beginPath();x.ellipse(px,py-2,14,4.5,0,0,7);x.stroke();
          for(let n=0;n<14;n++){const a=t*1.6+n*.45,rr=4+(n%5)*2;R(x,n%3?'#ffb8ff':'#ffffff',px+Math.cos(a)*rr*1.4,py-2+Math.sin(a)*rr*.35);}
          x.globalCompositeOperation='lighter';const gg=x.createLinearGradient(0,py-44,0,py);gg.addColorStop(0,'rgba(200,100,255,0)');gg.addColorStop(1,red?'rgba(255,60,90,.55)':'rgba(200,100,255,.5)');x.fillStyle=gg;x.fillRect(px-7,py-44,14,42);
          if(fu.white>0||headHurt>.6){x.fillStyle='rgba(255,255,255,.6)';x.fillRect(px-7,py-44,14,42);}x.globalCompositeOperation='source-over';x.globalAlpha=1;}
        else{const [s]=sprite(e[1]);x.drawImage(s,Math.round(e[2]-16),Math.round(e[3]-30));}}
      // light: dark violet night, warm lantern on the hero, pink on the god and the idols
      lx.globalCompositeOperation='source-over';lx.fillStyle='rgb(128,108,186)';lx.fillRect(0,0,BW,BH);lx.globalCompositeOperation='lighter';
      glow(lx,pos.h[0],pos.h[1]-12,62,'255,190,120',.85);glow(lx,pos.f[0],pos.f[1]-10,50,'220,120,255',.55);
      for(const e of ents)if(e[1]==='idol')glow(lx,e[2],e[3]-16,30,'255,120,240',.55);
      glow(lx,BW/2,FT-10,120,'120,80,200',.35);
      x.globalCompositeOperation='multiply';x.drawImage(lc,0,0);x.globalCompositeOperation='source-over';
      // glowing things
      x.globalCompositeOperation='lighter';for(const e of ents)if(e[1]==='idol'){R(x,'#ff8af0',e[2]-2,e[3]-24,4,2);glow(x,e[2],e[3]-23,8,'255,140,240',.6);}
      R(x,'#ffcc66',pos.h[0]+6,pos.h[1]-14,2,2);glow(x,pos.h[0]+7,pos.h[1]-13,7,'255,200,110',.5);
      for(let n=0;n<40;n++){const u=((t*.12+hsh(n,80,1))%1),mx=hsh(n,81,1)*BW+Math.sin(t+n)*4,my=FT+ROWS*TS-u*(ROWS*TS+40);R(x,`rgba(255,160,240,${(Math.sin(u*Math.PI)*.8).toFixed(2)})`,mx,my);}
      x.globalCompositeOperation='source-over';
      // projectiles, slash arcs, particles
      for(const p of projs){p.t+=dt/p.d;const u=Math.min(1,p.t),px=p.x0+(p.x1-p.x0)*u,py=p.y0+(p.y1-p.y0)*u-Math.sin(u*Math.PI)*10,cs=COLS_[p.k]||['#fff'];
        if(p.k==='arrow'||p.k==='stone'){const a=Math.atan2(p.y1-p.y0,p.x1-p.x0);x.strokeStyle=cs[0];x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px-Math.cos(a)*9,py-Math.sin(a)*9);x.stroke();x.strokeStyle='rgba(255,255,255,.4)';x.beginPath();x.moveTo(px-Math.cos(a)*9,py-Math.sin(a)*9);x.lineTo(px-Math.cos(a)*24,py-Math.sin(a)*24);x.stroke();}
        else{x.globalCompositeOperation='lighter';glow(x,px,py,12,p.k==='dream'?'255,90,210':p.k==='water'?'120,190,255':p.k==='air'?'200,230,255':'255,140,40',.9);x.globalCompositeOperation='source-over';disc(x,px,py,2,cs[0]);part({x:px,y:py,vx:(Math.random()-.5)*20,vy:-10,life:.3,c:cs[1]||cs[0],add:true});}}
      projs=projs.filter(p=>p.t<1);
      for(const a of arcs){a.t+=dt/.22;x.strokeStyle=`rgba(255,255,255,${(1-a.t).toFixed(2)})`;x.lineWidth=3;x.beginPath();x.arc(a.x-a.dir*4,a.y,20,-1.4+a.t*.6,.6+a.t*.6);x.stroke();x.strokeStyle=`rgba(255,240,180,${(1-a.t)*.6})`;x.lineWidth=1;x.beginPath();x.arc(a.x-a.dir*4,a.y,24,-1.2+a.t*.6,.4+a.t*.6);x.stroke();}
      arcs=arcs.filter(a=>a.t<1);
      for(const p of ps){p.age+=dt;p.vy+=p.g*dt;p.vx*=Math.pow(p.dr,dt*60);p.vy*=Math.pow(p.dr,dt*60);p.x+=p.vx*dt;p.y+=p.vy*dt;}ps=ps.filter(p=>p.age<p.life);
      for(const p of ps){if(p.add)x.globalCompositeOperation='lighter';x.globalAlpha=Math.max(0,1-p.age/p.life*.8);R(x,p.c,p.x,p.y,p.s,p.s);x.globalAlpha=1;x.globalCompositeOperation='source-over';}
      if(ring>0){const u=1-ring;x.strokeStyle=`rgba(255,150,240,${ring.toFixed(2)})`;x.lineWidth=2;x.beginPath();x.ellipse(pos.f[0],pos.f[1]-20,20+u*160,8+u*60,0,0,7);x.stroke();}
      // to the screen: the low-res picture scaled up crisp, with shake and the camera punch on big hits
      X.setTransform(1,0,0,1,0,0);X.fillStyle='#000';X.fillRect(0,0,BW,BH);X.save();
      const z=1+.05*punch*punch,sx=shake?(Math.random()-.5)*shake:0,sy=shake?(Math.random()-.5)*shake:0;X.translate(BW/2+sx,BH*.55+sy);X.scale(z,z);X.translate(-BW/2,-BH*.55);X.drawImage(bc,0,0,BW,BH,0,0,BW,BH);X.restore();
      // numbers and words, crisp
      X.textAlign='center';
      for(const n of nums){n.age+=dt;const y=n.y-Math.min(n.age,.3)*40,sc=n.big?(n.age<.08?1.5:1.15):1;X.globalAlpha=Math.max(0,Math.min(1,1.5-n.age));X.font=`bold ${Math.round(13*sc)}px system-ui,sans-serif`;X.lineWidth=3;X.strokeStyle='#000';X.strokeText(n.v,n.x,y);X.fillStyle=n.red?'#ff6a50':n.big?'#ffd040':'#fff';X.fillText(n.v,n.x,y);
        if(n.tag){X.font='bold 8px system-ui,sans-serif';const tg=(TAG[n.tag]||[n.tag+'!','#ffd070']);X.strokeText(tg[0],n.x,y+10);X.fillStyle=tg[1];X.fillText(tg[0],n.x,y+10);}X.globalAlpha=1;}
      nums=nums.filter(n=>n.age<1.5);
      if(banner&&t-banner.t<2.2){const a=Math.min(1,(t-banner.t)/.3,(2.2-(t-banner.t))/.4);X.globalAlpha=a;X.font='italic bold 11px Georgia,serif';X.lineWidth=3;X.strokeStyle='#000';X.strokeText(banner.txt,BW/2,FT-6);X.fillStyle='#ffb8ff';X.fillText(banner.txt,BW/2,FT-6);X.globalAlpha=1;}
      if(godTell>0){X.font='bold 22px system-ui,sans-serif';X.lineWidth=4;X.strokeStyle='#000';X.strokeText('!',BW/2,FT-74);X.fillStyle='#ff4060';X.fillText('!',BW/2,FT-74);}
      X.textAlign='left';
      if(edge>0){const v=X.createRadialGradient(BW/2,BH/2,BW*.35,BW/2,BH/2,BH*.7);v.addColorStop(0,'rgba(200,0,0,0)');v.addColorStop(1,`rgba(200,0,0,${(edge*.5).toFixed(2)})`);X.fillStyle=v;X.fillRect(0,0,BW,BH);}
      if(flashW>0){X.fillStyle=`rgba(255,240,255,${(flashW*.7).toFixed(2)})`;X.fillRect(0,0,BW,BH);}
      const vg=X.createRadialGradient(BW/2,BH*.5,BW*.3,BW/2,BH*.5,BH*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');X.fillStyle=vg;X.fillRect(0,0,BW,BH);
    }
    return {ev,draw,num,set(v){if(v===on)return;on=v;cv.style.display=v?'block':'none';$('fxl').style.visibility=v?'hidden':'visible';if(v)key='';},get on(){return on;}};
  })();
  /* ---------- visuals live (22 Dec): the pixel-art view of the surface. The director picked the "new look" prototype: real hand-drawn pixel art
     (LPC Revised by Eliza Wyatt and the LPC character generator, credits in px/CREDITS.txt) drawn flat, top-down, 32 px a tile.
     It covers the surface map and fights on the surface; the deep and the boss arenas keep the 3D view for now. It draws the same
     game: tiles from MAPS.s, every card the 3D view keeps (monsters, people, chests, buildings) at its place, the 3D particles, the
     move and danger tiles (read from the overlay mesh), fog of war, time of day. The 3D camera is set so that its projection lands on
     this picture, so numbers, barks and bubbles in #fxl stay in place. Taps go to tapTile() and act('cmove') as before. ---------- */
  const PX=(()=>{
    const TS=32,IMG={},NAMES=['terrain','trees','plants','rocks','mush','props','houses','emberfall'];
    let ready=false,on=false,nLoaded=0;
    // the art list (art-list.js): a drawing listed there takes its slot; see dropart.py for the slots
    const SRC=window.ART_SRC||((s,f)=>f),SLOT=window.ART_SLOT||(()=>null);
    if(!window.NOFX)NAMES.forEach(n=>{const i=new Image();i.onload=()=>{if(++nLoaded===NAMES.length)ready=true;};i.onerror=()=>{};i.src='px/'+n+'.png';IMG[n]=i;});
    const cv=document.createElement('canvas');cv.id='px';cv.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;display:none;touch-action:none';
    $('gl').insertAdjacentElement('afterend',cv);const X=cv.getContext('2d');
    const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x];};
    const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
    let BW=384,BH=640;let [lo,g]=mk(BW,BH),[lmc,lg]=mk(BW,BH);const [tc,tx]=mk(192,192),[fogc,fogx]=mk(W,HH);
    let ground=null,camX=0,camY=0,camOk=false,props=null;
    let PL='s';const NORING={cross:[],road:[],scenic:[],drops:[]},RG=()=>PL==='s'?RING:NORING; // v0.82: PL is the land whose ground is painted now. Only one is kept: entering another paints it anew
    const T=(c,r)=>mapAt(PL,c,r)||'#',zoneAt=(c,r)=>PL==='s'?zoneOf(c,r):LANDS[PL].z;
    const kind=t=>t===' '||t==='y'||t==='X'?'V':'~Fb'.includes(t)?'W':':hisvq"GS='.includes(t)?'D':'G';
    /* ---- batch 06 (ChatGPT, 22 Dec): male Warrior, ground, water, bridge and shore dressing, px/b6/. Anything that fails to load keeps the older drawing. ---- */
    const B6={},B6_HAND={"walk":[[[43,41,1],[43,38,1],[43,38,1],[43,40,1],[43,42,1],[43,44,1],[43,42,1],[43,40,1],[43,38,1]],[[32,41,0],[26,38,0],[28,38,0],[32,40,0],[36,42,0],[38,44,0],[36,42,0],[32,40,0],[28,38,0]],[[21,41,0],[21,38,0],[21,38,0],[21,40,0],[21,42,0],[21,44,0],[21,42,0],[21,40,0],[21,38,0]],[[32,41,0],[38,38,0],[36,38,0],[32,40,0],[28,42,0],[26,44,0],[28,42,0],[32,40,0],[36,38,0]]],"slash":[[[44,35,1],[47,23,1],[43,14,1],[32,10,1],[19,23,1],[19,34,1]],[[25,35,0],[34,19,0],[21,16,0],[8,33,0],[15,44,0],[23,40,0]],[[21,34,0],[17,21,0],[22,16,0],[36,30,0],[44,40,0],[36,40,0]],[[39,35,0],[30,19,0],[43,16,0],[56,33,0],[49,44,0],[41,40,0]]],"shoot":[[[43,40,1],[44,37,1],[45,33,1],[46,29,1],[46,26,1],[46,23,1],[45,21,1],[45,20,1],[45,20,1],[46,18,1],[47,24,1],[46,30,1],[44,36,1]],[[28,40,0],[25,37,0],[22,34,0],[18,31,0],[15,29,0],[14,28,0],[13,27,0],[13,27,0],[13,27,0],[16,26,0],[16,30,0],[20,34,0],[24,38,0]],[[22,46,0],[23,43,0],[24,40,0],[25,37,0],[26,35,0],[26,34,0],[26,33,0],[26,33,0],[26,33,0],[26,32,0],[26,36,0],[24,40,0],[23,44,0]],[[36,40,0],[39,37,0],[42,34,0],[46,31,0],[49,29,0],[50,28,0],[51,27,0],[51,27,0],[51,27,0],[48,26,0],[48,30,0],[44,34,0],[40,38,0]]],"spellcast":[[[40,39,1],[45,33,1],[46,22,1],[44,12,1],[47,16,1],[50,26,1],[42,37,1]],[[24,39,0],[19,33,0],[18,22,0],[24,12,0],[17,16,0],[14,26,0],[22,37,0]],[[24,39,0],[19,33,0],[18,22,0],[24,12,0],[17,16,0],[14,26,0],[22,37,0]],[[40,39,0],[45,33,0],[46,22,0],[40,12,0],[47,16,0],[50,26,0],[42,37,0]]]};
    const B6N=["marsh-wisp","dirt-1","dirt-2","dirt-3","dirt-4","dirt-5","dirt-6","sand-1","sand-2","sand-3","sand-4","sand-5","sand-6","grass-1","grass-2","grass-3","grass-4","grass-outer","grass-inner","river-47","lake-47","marsh-47","timber-bridge","river-current-1","river-current-2","river-current-3","lake-current-1","lake-current-2","lake-current-3","marsh-current-1","marsh-current-2","marsh-current-3","bollard","driftwood","lantern","stones","leaves","leaves-motion","lily","lily-motion","reeds","reeds-motion","sedge","sedge-motion","falling-leaf","fireflies","fish-rise","fish-shadow","foam-wake","mist-thread","star-glints","lantern-reflection","warrior-m-walk","warrior-m-slash","warrior-m-shoot","warrior-m-spellcast","warrior-m-hurt"],B6AT={"grass-outer":[0,0,96,96],"fireflies":[96,0,512,64],"star-glints":[0,96,512,64],"timber-bridge":[512,96,96,64],"grass-inner":[608,96,64,64],"lantern-reflection":[672,96,256,48],"lantern":[928,96,48,48],"fish-shadow":[0,160,512,32],"mist-thread":[512,160,512,32],"falling-leaf":[0,192,256,32],"fish-rise":[256,192,256,32],"foam-wake":[512,192,256,32],"lake-current-1":[768,192,256,32],"lake-current-2":[0,224,256,32],"lake-current-3":[256,224,256,32],"lily-motion":[512,224,256,32],"marsh-current-1":[768,224,256,32],"marsh-current-2":[0,256,256,32],"marsh-current-3":[256,256,256,32],"marsh-wisp":[512,256,256,32],"reeds-motion":[768,256,256,32],"river-current-1":[0,288,256,32],"river-current-2":[256,288,256,32],"river-current-3":[512,288,256,32],"sedge-motion":[768,288,256,32],"dirt-1":[0,320,32,32],"dirt-2":[32,320,32,32],"dirt-3":[64,320,32,32],"dirt-4":[96,320,32,32],"dirt-5":[128,320,32,32],"dirt-6":[160,320,32,32],"driftwood":[192,320,32,32],"grass-1":[224,320,32,32],"grass-2":[256,320,32,32],"grass-3":[288,320,32,32],"grass-4":[320,320,32,32],"lily":[352,320,32,32],"reeds":[384,320,32,32],"sand-1":[416,320,32,32],"sand-2":[448,320,32,32],"sand-3":[480,320,32,32],"sand-4":[512,320,32,32],"sand-5":[544,320,32,32],"sand-6":[576,320,32,32],"sedge":[608,320,32,32],"stones":[640,320,32,32],"leaves-motion":[672,320,192,24],"bollard":[864,320,24,24],"leaves":[888,320,24,24]};
    // v0.69: the small ones come from one sheet (packb6.py); a redrawn one in the art list still comes from its own file
    if(!window.NOFX){const own=n=>'px/b6/'+n+'-v06.png',one=n=>{const i=new Image();i.onload=()=>{B6[n]=i;ground=null;};i.src=SRC('b6/'+n,own(n));},small=B6N.filter(n=>B6AT[n]&&SRC('b6/'+n,own(n))===own(n));
      B6N.filter(n=>!small.includes(n)).forEach(one);const S6=new Image();S6.onload=()=>{small.forEach(n=>{const [x,y,w,h]=B6AT[n],[c,q]=mk(w,h);q.drawImage(S6,x,y,w,h,0,0,w,h);B6[n]=c;});ground=null;};S6.src='px/b6-small.png';}
    const have=(...n)=>n.every(k=>B6[k]);
    const MASKS=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,19,23,27,31,38,39,46,47,55,63,76,77,78,79,95,110,111,127,137,139,141,143,155,159,175,191,205,207,223,239,255];
    const STILL=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
    const isW=(c,r)=>kind(T(c,r))==='W';
    /* ---- batch 16 (ChatGPT, 23 Dec): the land round the valley. One sheet, px/b16.png: cliffs, stairs and ramps, bridges, buildings, rapids. Where the pieces stand: RING in mapdata.js. ---- */
    const S16={"straight-1h-1":[0,0,32,32],"outer-left-1h-1":[32,0,32,32],"outer-right-1h-1":[64,0,32,32],"inner-left-1h-1":[96,0,32,32],"inner-right-1h-1":[128,0,32,32],"end-left-1h-1":[160,0,32,32],"end-right-1h-1":[192,0,32,32],"foot-grass-1h-1":[224,0,32,32],"foot-water-1h-1":[256,0,32,32],"straight-2h-1":[0,32,32,64],"outer-left-2h-1":[32,32,32,64],"outer-right-2h-1":[64,32,32,64],"inner-left-2h-1":[96,32,32,64],"inner-right-2h-1":[128,32,32,64],"end-left-2h-1":[160,32,32,64],"end-right-2h-1":[192,32,32,64],"foot-grass-2h-1":[224,32,32,64],"foot-water-2h-1":[256,32,32,64],"straight-1h-2":[0,96,32,32],"outer-left-1h-2":[32,96,32,32],"outer-right-1h-2":[64,96,32,32],"inner-left-1h-2":[96,96,32,32],"inner-right-1h-2":[128,96,32,32],"end-left-1h-2":[160,96,32,32],"end-right-1h-2":[192,96,32,32],"foot-grass-1h-2":[224,96,32,32],"foot-water-1h-2":[256,96,32,32],"straight-2h-2":[0,128,32,64],"outer-left-2h-2":[32,128,32,64],"outer-right-2h-2":[64,128,32,64],"inner-left-2h-2":[96,128,32,64],"inner-right-2h-2":[128,128,32,64],"end-left-2h-2":[160,128,32,64],"end-right-2h-2":[192,128,32,64],"foot-grass-2h-2":[224,128,32,64],"foot-water-2h-2":[256,128,32,64],"straight-1h-3":[0,192,32,32],"outer-left-1h-3":[32,192,32,32],"outer-right-1h-3":[64,192,32,32],"inner-left-1h-3":[96,192,32,32],"inner-right-1h-3":[128,192,32,32],"end-left-1h-3":[160,192,32,32],"end-right-1h-3":[192,192,32,32],"foot-grass-1h-3":[224,192,32,32],"foot-water-1h-3":[256,192,32,32],"straight-2h-3":[0,224,32,64],"outer-left-2h-3":[32,224,32,64],"outer-right-2h-3":[64,224,32,64],"inner-left-2h-3":[96,224,32,64],"inner-right-2h-3":[128,224,32,64],"end-left-2h-3":[160,224,32,64],"end-right-2h-3":[192,224,32,64],"foot-grass-2h-3":[224,224,32,64],"foot-water-2h-3":[256,224,32,64],"stair-2":[288,0,64,32],"ramp-2":[288,32,64,32],"stair-3":[352,0,96,32],"ramp-3":[352,32,96,32],"wood-ew":[448,0,64,64],"wood-ns":[448,64,64,64],"stone-ew":[512,0,64,64],"stone-ns":[512,64,64,64],"quay":[576,0,96,64],"river-span":[576,64,64,32],"bell-terrace":[288,128,128,160],"mill":[416,128,128,128],"cottage-1":[288,288,96,96],"cottage-2":[384,288,96,96],"wall":[544,128,32,32],"lamp":[576,128,32,64],"garden":[608,128,64,64],"waterfall-top":[0,320,32,32],"waterfall-middle":[0,352,32,32],"waterfall-foot":[0,384,32,32],"rapids":[0,416,32,32]};
    let R16=null;if(!window.NOFX){const i=new Image();i.onload=()=>{R16=i;ground=null;};i.src=SRC('b16','px/b16.png');}
    const surf16=()=>!!R16;function r16(x,n,X0,Y0,f=0){const s=S16[n];x.drawImage(R16,s[0]+f*s[2],s[1],s[2],s[3],Math.round(X0),Math.round(Y0),s[2],s[3]);}
    const onRing=(c,r,n)=>{const s=S16[n],x=c*TS-camX,y=r*TS-camY;return x>-s[2]&&y>-s[3]&&x<BW&&y<BH;};
    /* a wall is a cliff where it runs east to west in the new land or along the valley's north and south edge; elsewhere it stays the old hedge */
    const isCliff=(c,r)=>PL==='s'&&!!R16&&T(c,r)==='#'&&(!inCore(c,r)||r===0||r===CORE-1)&&(mapAt('s',c-1,r)==='#'||mapAt('s',c+1,r)==='#');
    function drawCliffs(x){for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){if(!isCliff(c,r))continue;const L=T(c-1,r)==='#',Rr=T(c+1,r)==='#',v=1+Math.floor(hsh(c,r,90)*3),dn=T(c,r+1);
        r16(x,(L&&Rr?'straight':L?'end-right':'end-left')+'-1h-'+v,c*TS,r*TS);if(dn!=='#'&&r<HI-1)r16(x,(isW(c,r+1)?'foot-water':'foot-grass')+'-1h-'+v,c*TS,(r+1)*TS);}
      for(const [c,r,n] of RG().cross)if(/^(stair|ramp)/.test(n))r16(x,n,c*TS,r*TS);for(const [c,r,n] of RG().road)if(n==='wall')r16(x,n,c*TS,r*TS);}
    const CLEAR=new Set(['-15,14','-14,14','-13,14','-12,14','-14,15','-13,15','-12,15','44,8','45,8','46,8','44,9','45,9','46,9','14,37','14,36']); // no bushes or grass where the pictures of the quiet places lie
    let waters=[],shore=[],flats=[];
    function buildWater(){waters=[];shore=[];flats=[];const body={};
      for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){if(!isW(c,r)||body[kAt(c,r)])continue;const q=[[c,r]],all=[];body[kAt(c,r)]=1;
        while(q.length){const[x,y]=q.pop();all.push([x,y]);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy;if(isW(a,b)&&!body[kAt(a,b)]){body[kAt(a,b)]=1;q.push([a,b]);}}}
        const name=PL!=='s'?'lake':all.some(([x,y])=>inCore(x,y)&&y<=6)?'lake':all.some(([x,y])=>inCore(x,y)&&y>=27)?'marsh':'river';
        for(const[x,y]of all){const N=isW(x,y-1),E=isW(x+1,y),Sd=isW(x,y+1),Wt=isW(x-1,y);let m=(N?1:0)|(E?2:0)|(Sd?4:0)|(Wt?8:0);
          if(N&&E&&isW(x+1,y-1))m|=16;if(Sd&&E&&isW(x+1,y+1))m|=32;if(Sd&&Wt&&isW(x-1,y+1))m|=64;if(N&&Wt&&isW(x-1,y-1))m|=128;
          waters.push({c:x,r:y,body:name,i:Math.max(0,MASKS.indexOf(m)),m,br:T(x,y)==='b',ford:T(x,y)==='F'});}}
      const at={};for(const w of waters)at[kAt(w.c,w.r)]=w;
      // what floats on the water
      for(const w of waters){if(w.br||w.ford)continue;const h=hsh(w.c,w.r,61),open=(w.m&15)===15;
        if(open&&w.body!=='river'&&h<.07)flats.push({c:w.c,r:w.r,n:'lily'});else if(open&&h>.95)flats.push({c:w.c,r:w.r,n:'leaves'});
        if(w.body==='marsh'&&!open&&h<.22)shore.push({c:w.c,r:w.r,n:'reeds',ax:16,ay:32,y:w.r*TS+28});}
      // what stands on the bank: only plain grass tiles that have no bush or mushroom of their own
      const bridges=waters.filter(w=>w.br&&inCore(w.c,w.r)),used={};RG().road.forEach(([c,r])=>used[kAt(c,r)]=1);CLEAR.forEach(k=>{const [c,r]=k.split(',').map(Number);used[kAt(c,r)]=1;});
      const free=(c,r)=>T(c,r)==='.'&&hsh(c,r,7)>=.09;
      bridges.forEach((b,i)=>{const spots=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([dx,dy])=>[b.c+dx,b.r+dy]).filter(([c,r])=>T(c,r)!==':'&&!isW(c,r)&&T(c,r)!=='#');
        spots.slice(0,2).forEach(([c,r],j)=>{used[kAt(c,r)]=1;const n=i===0&&j===0?'lantern':'bollard';shore.push({c,r,n,ax:n==='lantern'?24:12,ay:n==='lantern'?48:24,y:r*TS+28,below:at[kAt(c,r+1)]});});});
      for(let r=LO+1;r<HI-1;r++)for(let c=LO+1;c<HI-1;c++){if(used[kAt(c,r)]||!free(c,r))continue;const near=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>at[kAt(c+dx,r+dy)]).filter(Boolean);if(!near.length)continue;
        const h=hsh(c,r,62),body=near[0].body,n=h<.14?'sedge':h<.2&&body==='river'?'stones':h<.24&&body==='river'&&near.length>1?'driftwood':null;
        if(n)shore.push({c,r,n,ax:16,ay:32,y:r*TS+28});}}
    const cellOf=(img,i,w,h,dx,dy)=>g.drawImage(img,i*w,0,w,h,Math.round(dx),Math.round(dy),w,h);
    const onScreen=(c,r)=>{const x=c*TS-camX,y=r*TS-camY;return x>-64&&y>-64&&x<BW+32&&y<BH+32;};
    /* an event at a site: plays its eight frames once, then waits. -1 while waiting. */
    const once=(t,c,r,min,spread)=>{const u=(t+hsh(c,r,70)*60)%(min+hsh(c,r,71)*spread);return !STILL&&u<1.44?Math.floor(u/.18):-1;};
    function drawWater(t){if(PL!=='s')return;const ph=STILL?0:Math.floor(t/.18)%8,h=hour(),low=S.L==='s'&&P21&&marshStage()===2; // v0.78: the marsh has sunk
      for(const w of waters){if(!onScreen(w.c,w.r)||low&&LOWTILE.has(w.c+','+w.r))continue;const x=w.c*TS-camX,y=w.r*TS-camY,sheet=bankOf(w)||B6[w.body+'-47'];if(!sheet)continue;
        g.drawImage(sheet,(w.i%8)*TS,ph*192+Math.floor(w.i/8)*TS,TS,TS,x,y,TS,TS);
        if(w.br||w.ford)continue;
        const open=w.m===255,q=hsh(w.c,w.r,63);
        if(open&&B6['fish-shadow']){const f=once(t,w.c,w.r,26,40);if(f>=0&&q<.12)cellOf(B6['fish-shadow'],f,64,32,x-16,y);}
        if(open&&q<.16){const cur=B6[w.body+'-current-'+(1+Math.floor(hsh(w.c,w.r,64)*3))];if(cur)cellOf(cur,(ph+Math.floor(q*50))%8,32,32,x,y);}
        if(open&&q>.9&&B6['fish-rise']){const f=once(t,w.c,w.r,18,30);if(f>=0)cellOf(B6['fish-rise'],f,32,32,x,y);}
        if(w.body==='lake'&&q>.75&&q<.9&&B6['star-glints']&&(h>=19||h<=5))cellOf(B6['star-glints'],(ph+Math.floor(q*90))%8,64,64,x-16,y-16);
        if(B6['mist-thread']&&h>=5&&h<=7&&q>.55&&q<.64)cellOf(B6['mist-thread'],ph,64,32,x-16,y);}
      for(const f of flats){if(!onScreen(f.c,f.r))continue;const n=STILL?f.n:f.n+'-motion',img=B6[n];if(!img)continue;const s=f.n==='lily'?32:24;
        cellOf(img,STILL?0:(ph+f.c)%8,s,s,f.c*TS+16-s/2-camX,f.r*TS+16-s/2-camY);}
      if(R16)for(const [c,r,n] of RG().cross)if(/^(wood|stone|river|quay)/.test(n)&&onRing(c,r,n))r16(g,n,c*TS-camX,r*TS-camY); // v0.67: whole bridges, each drawn once
      if(surf16())for(const D of RG().drops){const [c,r]=D.fall;if(onScreen(c,r)&&!(r<0&&partT>=0&&pa('place/pinefall/part'))){if(amb)ambDraw('cascade',c*TS-camX,r*TS-camY,t,D.seed);else r16(g,'waterfall-middle',c*TS-camX,r*TS-camY);}const [a,b]=D.rapids;if(onScreen(a,b)&&!(b>30&&springStill()))r16(g,'rapids',a*TS-camX,b*TS-camY,STILL?0:Math.floor(t/.11)%4);}
      if(B6['timber-bridge'])for(const w of waters){if(!w.br||R16||!onScreen(w.c,w.r))continue;const x=w.c*TS-camX,y=w.r*TS-camY,I=B6['timber-bridge'];
        // row 0 horizontal, row 1 vertical; a one-tile bridge is half a start and half an end
        const vert=isW(w.c-1,w.r)||isW(w.c+1,w.r);
        if(vert){g.drawImage(I,0,32,32,16,x,y,32,16);g.drawImage(I,64,48,32,16,x,y+16,32,16);}else{g.drawImage(I,0,0,16,32,x,y,16,32);g.drawImage(I,80,0,16,32,x+16,y,16,32);}
        const fw=B6['foam-wake'],fr=once(t,w.c,w.r,5,3);if(fw&&fr>=0){cellOf(fw,fr,32,32,x-30,y);cellOf(fw,(fr+3)%8,32,32,x+30,y);}}
      // the lantern's light on the water below it
      const lr=B6['lantern-reflection'];if(lr&&NK>0)for(const s of shore)if(s.n==='lantern'&&s.below)cellOf(lr,ph,32,48,s.c*TS-camX,(s.r+1)*TS-camY);}
    function drawDress(s,t){const moving=!STILL&&B6[s.n+'-motion'],img=moving||B6[s.n];if(!img)return;const w=s.ax*2,h=s.ay,x=s.c*TS+16-s.ax-camX,y=s.y-s.ay-camY;
      if(moving)cellOf(img,(Math.floor(t/.18)+s.c)%8,w,h,x,y);else g.drawImage(img,Math.round(x),Math.round(y));}
    /* ---- v0.66 (ChatGPT, batch 15 extras; the director: more life, without overloading): one sheet, px/amb15.png. Chimney smoke on some cottages, leaves under
       some autumn trees, fireflies over grass from dusk. Few at a time (AMBMAX), each with its own phase; none but smoke during a fight.
       name: [x, y, frame w, h, frames, ms]. 'cascade' waits for the first real drop of water (the 65x65 map). ---- */
    const AMB={smoke:[0,0,32,48,16,150],'fire-arrow':[512,0,32,32,8,55],cascade:[768,0,32,32,8,85],leaves:[0,48,64,64,16,120],fireflies:[0,112,64,32,16,155]},AMBMAX={leaves:4,fireflies:5};
    let amb=null;if(!window.NOFX){const i=new Image();i.onload=()=>{amb=i;window.__AMB=1;};i.src=SRC('amb15','px/amb15.png');}
    function ambDraw(n,x,y,t,seed){const A=AMB[n],i=STILL?3:(Math.floor(t*1000/A[5])+Math.floor(seed*A[4]))%A[4];g.drawImage(amb,A[0]+i*A[2],A[1],A[2],A[3],Math.round(x),Math.round(y),A[2],A[3]);}
    function chimney(cx,by,flip,seed){if(!amb||noSmoke||seed>.6||cx<-60||cx>BW+60)return;g.globalAlpha=.9-.45*NK;for(const h of STILL?[0]:[0,0,.5,.5])ambDraw('smoke',cx+(flip?-22:22)-12,by-90-45,clock,seed+h);g.globalAlpha=1;} // the puffs are faint and fade out: two half a turn apart, laid double
    function drawLife(t){if(!amb||STILL||S.screen==='combat')return;let n=0;
      for(const p of props){if(n>=AMBMAX.leaves)break;if(p.f!=='tree'||!(/^(orange|red|yellow)/.test(p.k)||/^t[ab]/.test(p.k))||hsh(p.c,p.r,81)>.4||!onScreen(p.c,p.r))continue;n++;ambDraw('leaves',p.c*TS-16-camX,p.y-46-camY,t,hsh(p.c,p.r,82));}
      if(NK<=.15)return;n=0;g.globalAlpha=Math.min(1,NK*1.2);
      for(let r=Math.max(LO,Math.floor(camY/TS));r<Math.min(HI,(camY+BH)/TS)&&n<AMBMAX.fireflies;r++)for(let c=Math.max(LO,Math.floor(camX/TS));c<Math.min(HI,(camX+BW)/TS);c++){if(n>=AMBMAX.fireflies)break;if(T(c,r)!=='.'||hsh(c,r,83)>.09)continue;n++;ambDraw('fireflies',c*TS-16-camX,r*TS-8-camY,t,hsh(c,r,84));}
      g.globalAlpha=1;}
    /* ---- batch 17 (ChatGPT): the four quiet places, one sheet px/b17.png, table PLACEART (place-art.js). Rules: places.js. A picture that is missing is simply not drawn, except the scarf and the lights in the cups, which play needs: those have a plain stand-in. ---- */
    let P17=null;if(!window.NOFX&&PLACEART.s){const i=new Image();i.onload=()=>{P17=i;};i.src=SRC('b17','px/b17.png');}
    const pa=n=>P17&&PLACEART.s[n]||null;
    function pd(n,X0,Y0,t,o={}){const a=pa(n);if(!a)return false;const N=a.f||1,i=o.f!==undefined?o.f:STILL?a.still||0:Math.floor(t*1000/(a.ms||150))%N;g.drawImage(P17,a.x+i*a.w,a.y+(o.row||0)*a.h,a.w,a.h,Math.round(X0),Math.round(Y0),a.w,a.h);return true;}
    const foot=(n,c,r)=>{const a=pa(n);return [c*TS+16-(a?a.w/2:16)-camX,(r+1)*TS-(a?a.h:32)-camY];};
    let wetC=null,partT=-1,partWas=-1; // the waterfall parts once when a card about it closes
    let faceT=-9,faceWas;const faceShows=t=>{const f=plGet().face;if(faceWas===undefined)faceWas=f||0;if(f&&f!==faceWas){faceWas=f;faceT=t;}return t-faceT<3.5;}; // the worn face can be made out for a moment, once all twelve are lit and you have touched the stone
    const nearHero=(c,r,d)=>Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=d;
    function placeGround(t){if(S.L!=='s'||!S.flags)return; // over the water and the jetty, under everything that stands
      echoGround(t);
      if(onScreen(16,-3)){const q=(plGet().quiet||0)+((S.flags.finds||{}).ledge||0);if(partWas!==q){if(partWas>=0&&q)partT=t;partWas=q;}const a=pa('place/pinefall/part');if(a&&partT>=0&&!STILL){const f=Math.floor((t-partT)*1000/(a.ms||85));if(f<(a.f||8))pd('place/pinefall/part',16*TS-camX,-3*TS-camY,t,{f});else partT=-1;}}
      const w=wetSteps();if(w>0&&onScreen(-13,14)){g.globalAlpha=w;pd('place/landing/steps',-14*TS-camX,14*TS-camY,t,{f:0});if(w===1)pd('place/landing/things',...foot('place/landing/things',-15,14),t,{f:0});g.globalAlpha=1;}
      if(onScreen(45,8)&&foundIt('court')){const X=44*TS-camX,Y=8*TS-camY;pd('place/court/cups',X,Y,t,{f:0});const C=PLACEART.cups||CUPSPOT;cupsLit().forEach((on,i)=>{if(!on)return;const [x,y]=C[i];if(!pd('place/court/light',X+x-8,Y+y-8,t+i*.37)){g.fillStyle='#ffe0a0';g.fillRect(Math.round(X+x-1),Math.round(Y+y-1),3,2);}});}
      springNight(t,1);}
    const CUPSPOT=Array.from({length:13},(_,i)=>i===12?[48,32]:[Math.round(48+38*Math.sin(i*Math.PI/6)),Math.round(32-22*Math.cos(i*Math.PI/6))]); // until the drawing says where its cups are
    const springStill=()=>night()&&foundIt('spring')&&!!pa('place/spring/night'); // the rapids rest while it shows
    function springNight(t,k){if(!springStill()||!onScreen(16,37))return;g.globalAlpha=k;pd('place/spring/night',15*TS-camX,36*TS-camY,t,{row:springMood()});if(k===1){const q=['8,24,58','40,16,78','8,6,16'][springMood()];for(let i=0;i<6;i++){g.fillStyle=`rgba(${q},${(.72-i*.12).toFixed(2)})`;g.fillRect(16*TS+4-camX,38*TS+i*5-camY,2*TS-8,5);}}g.globalAlpha=1;} // it thins out where the river goes on
    function placeLight(t){if(S.L!=='s'||!S.flags||S.screen==='combat')return;g.globalCompositeOperation='lighter';if(wetSteps()===1&&onScreen(-13,14)&&NK>0){const a=pa('place/landing/steps');if(a&&!wetC){let q;[wetC,q]=mk(a.w,a.h);q.drawImage(P17,a.x,a.y,a.w,a.h,0,0,a.w,a.h);q.globalCompositeOperation='source-in';q.fillStyle='#9cc4dc';q.fillRect(0,0,a.w,a.h);}if(wetC){g.globalAlpha=.6*NK;g.drawImage(wetC,Math.round(-14*TS-camX),Math.round(14*TS-camY));g.globalAlpha=1;}} // wet boards shine a little at night
      springNight(t,.55); // after the night has been laid over: they shine a little by themselves
      if(foundIt('court')&&onScreen(45,8)&&NK>0){const C=PLACEART.cups||CUPSPOT;cupsLit().forEach((on,i)=>{if(on)glow(g,44*TS+C[i][0]-camX,8*TS+C[i][1]-camY,9,'255,214,130',.45*NK);});}g.globalCompositeOperation='source-over';}
    /* ---- batch 21 (ChatGPT): the world remembers, one sheet px/b21.png, table B21 (echoes.js, which has the rules). On the ground: prints, sunk pools, mud, the ring. Standing: boots, scenes, the boat. ---- */
    let P21=null;if(!window.NOFX){const i=new Image();i.onload=()=>{P21=i;};i.src=SRC('b21','px/b21.png');}
    const e21=(n,x,y,f=0)=>{const a=B21[n];g.drawImage(P21,a[0]+f*a[2],a[1],a[2],a[3],Math.round(x-camX),Math.round(y-camY),a[2],a[3]);};
    let mStage=-1,ringT=-1;
    function echoGround(t){if(!P21||S.L!=='s')return;const st=marshStage();
      if(st!==mStage&&S.screen==='map'){if(mStage===0&&st===1)ringT=t;mStage=st;}
      if(st===2&&onScreen(5,16)){for(const [n,c,r] of LOWMUD)if(n!=='reeds-down')e21(n,c*TS,r*TS);for(const [n,c,r] of LOWPOOL)e21(n,c*TS,r*TS);for(const [n,c,r] of LOWMUD)if(n==='reeds-down')e21(n,c*TS,r*TS);}
      if(ringT>=0){const f=Math.floor((t-ringT)*1000/180);if(STILL||f>=8||st!==1)ringT=-1;else e21('ring',7*TS,13*TS,f%4);} // twice, once Hob's card is closed
      const w=trailOut();if(w<0)return;const P=TRAILS[w];
      P.forEach(([c,r],i)=>{if(!onScreen(c,r))return;const X=c*TS,Y=r*TS;if(i===P.length-1)return e21('print-turn',X,Y);const [a,b]=P[i+1],dx=Math.sign(a-c),dy=Math.sign(b-r),n=dx?'print-side':'print-up';
        g.save();g.translate(Math.round(X-camX)+16,Math.round(Y-camY)+16);if(dx<0)g.scale(-1,1);if(!dx&&dy>0)g.rotate(Math.PI);const s=B21[n];g.drawImage(P21,s[0],s[1],32,32,-16,-16,32,32);g.restore();});}
    function echoStand(add){if(!P21)return;
      if(bootsOut()&&onScreen(15,26)){const n=bootsFull()?'boots-full':'boots-row';add(26*TS+9,()=>e21(n,14*TS+20,26*TS-13),n,null);}
      const w=trailOut();if(w===0&&onScreen(4,26))add(27*TS-6,()=>e21('scene-orchard',3*TS,27*TS-56),'scene',null);else if(w===1&&onScreen(2,42))add(43*TS-6,()=>e21('scene-inn',2*TS-14,43*TS-62),'scene',null);
      const st=marshStage();if(st&&onScreen(8,17)){const X=WRECK[0]*TS-64,Y=WRECK[1]*TS-96,at=[WRECK[0]*TS,WRECK[1]*TS-4];
        if(st===1)add(at[1],()=>e21('wreck-hint',X,Y),'wreck1',at);else{const got=S.flags.boat!==undefined;add(at[1],()=>{e21('wreck',X,Y);e21(got?'wreck-empty':'wreck-find',X+64,Y+48);},got?'wreck3':'wreck2',at);}}}
    /* ---- batch 18 (ChatGPT): weather and light round the quiet places, one sheet px/b18.png. Looks only: no rule reads any of this. It lies on the ground, under
       everything that stands. Near a place (4 tiles: full, 9: gone) by the hour of the day; none in a fight. The Broken Court has none on purpose.
       name: [x, y, frame w, h, frames, ms]; ms 0: the frames are fixed variants, not an animation. ---- */
    const WX={'mist-0':[0,0,420,48,1,0],'mist-1':[0,48,420,48,1,0],'mist-2':[0,96,420,48,1,0],'mist-3':[0,144,420,48,1,0],rain:[0,192,8,12,4,0],ring:[32,192,16,8,6,90],leaf:[128,192,8,8,6,140],reflection:[176,192,24,48,8,155],spray:[0,208,32,24,8,105],'sun-fleck':[0,240,8,8,6,130]};
    /* topic 002 (ChatGPT): the lands, one sheet px/lands002.png (table and helper in lands-art.js) */
    if(!window.NOFX){const i=new Image();i.onload=()=>{const go=()=>{ART2=makeArt2(i);ground=null;for(const k in ZC)delete ZC[k];SHAPE.clear();};i.decode?i.decode().then(go,go):go();};i.src=SRC('lands002','px/lands002.png');}
    let P18=null;if(!window.NOFX){const i=new Image();i.onload=()=>{P18=i;};i.src=SRC('b18','px/b18.png');}
    const wx=(n,f,x,y)=>{const a=WX[n];g.drawImage(P18,a[0]+f*a[2],a[1],a[2],a[3],Math.round(x-a[2]/2),Math.round(y-a[3]/2),a[2],a[3]);}; // x, y: its middle
    const wxF=(n,t,o)=>STILL?0:Math.floor((t*1000+(o||0))/WX[n][5])%WX[n][4];
    const soft=d=>{const u=Math.max(0,Math.min(1,(d-4)/5));return 1-u*u*(3-2*u);},mod=(a,b)=>((a%b)+b)%b;
    /* how strong a place's weather is at each hour */
    const WXAT={pine:[16,-3,h=>h>=5&&h<=9?1:h>=10&&h<=16?.25:.1],spring:[15,36,h=>h>=15&&h<=18?1:h>=12&&h<=14?.6:h>=6&&h<=11?.25:0],landing:[-15,13,h=>h>=21||h<=4?1:h>=18?(h-17)/4:h===5?.4:0]};
    const WXK={pine:[0,0],spring:[0,0],landing:[0,0]};let wxSnap=true,wxSlow=.016,wet=null; // [near, hour], eased
    function wetTiles(){if(wet)return wet;const cover={};for(const [c,r,n] of RG().cross){const s=S16[n];if(s)for(let y=0;y<s[3]/32;y++)for(let x=0;x<s[2]/32;x++)cover[kAt(c+x,r+y)]=1;}
      for(const k of CLEAR){const [c,r]=k.split(',').map(Number);if(c<0)cover[kAt(c,r)]=1;}
      wet={};for(const w of waters)if(!w.br&&!w.ford&&!cover[kAt(w.c,w.r)])wet[kAt(w.c,w.r)]=(w.m&15)===15?2:1;return wet;} // open water a picture can lie on: 2 is water on all four sides
    /* a thin colour over the land round a spot, stronger in the middle, tile by tile; water is left alone unless asked */
    function wash(c,r,R,rgb,a,over){for(let y=Math.max(r-R,Math.floor(camY/TS));y<=Math.min(r+R,(camY+BH)/TS);y++)for(let x=Math.max(c-R,Math.floor(camX/TS));x<=Math.min(c+R,(camX+BW)/TS);x++){if(!inMap(x,y)||!over&&isW(x,y))continue;
        const k=a*Math.max(0,1-(Math.hypot(x-c,y-r)/R)**2);if(k<.008)continue;g.fillStyle=`rgba(${rgb},${k.toFixed(3)})`;g.fillRect(x*TS-camX,y*TS-camY,TS,TS);}}
    function weather(t,dt){if(!P18||S.L!=='s')return;const h=hour(),fight=S.screen==='combat',e=wxSnap||STILL?1:Math.min(1,dt/.2);wxSnap=false;wxSlow+=(dt-wxSlow)*.03;const few=wxSlow>.04?.5:1; // a slow phone: half the drops and leaves
      for(const n in WXK){const [c,r,f]=WXAT[n],K=WXK[n],d=Math.hypot(H.x/TS-c-.5,H.y/TS-r-.5);K[0]+=((fight?0:soft(d))-K[0])*e;K[1]+=(f(h)-K[1])*e;}
      const k=n=>{const v=WXK[n][0]*WXK[n][1];return v<.02?0:v;};
      let a=k('pine');if(a){const X=16.5*TS-camX,open=partT>=0&&!STILL; // while the falls stand open nothing drifts in front of them
        wash(16,0,8,'154,193,204',.12*a);wash(16,-7,6,'255,226,176',.08*a);
        [[-6.4,-70,0],[-.6,40,2.1],[1.5,-30,4.2]].forEach(([r,o,p],i)=>{if(open&&i<2)return;g.globalAlpha=.3*a;wx('mist-'+i,0,X+o+(STILL?0:22*Math.sin(.34*t+p)),r*TS-camY+(STILL?0:3*Math.sin(.42*t+p)));});
        if(!open&&!STILL){g.globalAlpha=.78*WXK.pine[0];wx('spray',wxF('spray',t),X,-2*TS-camY+2);}g.globalAlpha=1;}
      a=k('spring');if(a){wash(15,36,9,'255,184,92',.14*a);
        g.fillStyle=`rgba(255,214,140,${(.11*a).toFixed(3)})`; // low sun between the trees, in slanting bands on the land
        for(const [c0,r0,n] of [[9,33,4],[17,32,4],[19,38,3],[8,39,4]])for(let i=0;i<n*TS;i+=4){const x=c0*TS+n*TS-i,y=r0*TS+i,c=Math.floor(x/TS),r=Math.floor((y+2)/TS);if(inMap(c,r)&&!isW(c,r)&&!isW(Math.floor((x+18)/TS),r))g.fillRect(Math.round(x-camX),Math.round(y-camY),18,4);}
        if(!STILL){const W0=wetTiles();let n=0;
          for(let r=31;r<=41&&n<8*few;r++)for(let c=9;c<=21&&n<8*few;c++)if(W0[kAt(c,r)]&&hsh(c,r,91)<.45){n++;g.globalAlpha=.9*a;wx('sun-fleck',wxF('sun-fleck',t,hsh(c,r,92)*780),(c+.25+.5*hsh(c,r,93))*TS-camX,(r+.25+.5*hsh(c,r,94))*TS-camY);}
          for(let i=0;i<(amb?5:8)*few;i++){const u=mod(t/10.5+hsh(i,3,95),1),x=(10+hsh(i,1,95)*11)*TS,y=(31+hsh(i,2,95)*8)*TS;g.globalAlpha=a*Math.min(1,4*Math.sin(Math.PI*u));wx('leaf',wxF('leaf',t,i*170),x-62*u+6*Math.sin(t*1.7+i)-camX,y+58*u-camY);}
          g.fillStyle='#ffe690';for(let i=0;i<16*few;i++){const u=mod(t/(6+4*hsh(i,4,96))+hsh(i,5,96),1),x=(10+hsh(i,6,96)*11)*TS+9*Math.sin(t*.6+i),y=(32+hsh(i,7,96)*8)*TS-26*u;g.globalAlpha=.8*a*Math.sin(Math.PI*u);g.fillRect(Math.round(x-camX),Math.round(y-camY),1,1);}}
        g.globalAlpha=1;}
      a=k('landing');if(a){const W0=wetTiles(),lift=1+1.5*NK; // the night is laid over it afterwards: drawn stronger so that it comes out as asked
        wash(-13,14,9,'41,52,86',.1*a);
        g.globalAlpha=Math.min(1,.12*lift*a);wx('mist-3',0,-11*TS-camX+(STILL?0:14*Math.sin(.3*t)),LANDMIST*TS-camY);
        if(!STILL){const O=[];for(let r=Math.max(LO,Math.floor(camY/TS));r<Math.min(HI,(camY+BH)/TS);r++)for(let c=Math.max(LO,Math.floor(camX/TS));c<Math.min(HI,(camX+BW)/TS);c++)if(W0[kAt(c,r)]===2)O.push([c,r]);
          if(O.length)for(let i=0;i<12*few;i++){const T_=1.1+1.3*hsh(i,1,97),q=t/T_+hsh(i,2,97),n=Math.floor(q),ms=(q-n)*T_*1000;if(ms>=540)continue;const [c,r]=O[Math.floor(hsh(i,n,98)*O.length)];g.globalAlpha=Math.min(1,.48*lift*a);wx('ring',Math.floor(ms/90),(c+.2+.6*hsh(i,n,99))*TS-camX,(r+.2+.6*hsh(i,n,100))*TS-camY);}}
        g.globalAlpha=1;}
      if(landingLit()&&NK>0&&!fight&&onScreen(-15,14)){const W0=wetTiles();g.save();g.beginPath();let any=false;for(let r=14;r<=17;r++)for(let c=-16;c<=-14;c++)if(W0[kAt(c,r)]){g.rect(c*TS-camX,r*TS-camY,TS,TS);any=true;}
        if(any){g.clip();g.globalAlpha=Math.min(1,.37*2.2)*NK;wx('reflection',wxF('reflection',t),-14.5*TS-camX,LANDREF*TS-camY);}g.restore();}} // the lamp lies in the water below it, once you have lit it
    const LANDMIST=17.5,LANDREF=17;
    /* the rain falls over the night's darkness (under it, nobody saw it), and leaves the hero clear */
    function rain(t){const a=WXK.landing[0]*WXK.landing[1];if(!P18||STILL||S.screen==='combat'||a<.02)return;
      const N=Math.round(Math.min(90,Math.max(48,BW*BH/234000*75))*(wxSlow>.04?.5:1)*a),RW=BW+24,RH=BH+24,hx=H.x-camX,hy=H.y-camY;
      for(let i=0;i<N;i++){const v=87+33*hsh(i,1,101),fell=t*v,x=mod(hsh(i,4,101)*RW-.28*fell-camX,RW)-12,y=mod(hsh(i,5,101)*RH+fell-camY,RH)-12;if(Math.abs(x-hx)<20&&y>hy-54&&y<hy+8)continue;g.globalAlpha=.18+.22*hsh(i,2,101);wx('rain',Math.floor(hsh(i,3,101)*4),x,y);}g.globalAlpha=1;}
    /* ---- batch 18, "B" (the director's pick): whatever stands in front of the hero and covers them fades as a whole to a quarter, at once, and comes back in a
       tenth of a second. Tested on the drawn pixels, so an empty corner of a tree does nothing. Tall scenery only; for people, foes and low bushes the older
       faint hero over the picture stays. Shapes are read once per thing and kept. ---- */
    const RD=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;return x;};
    const MX=RD(288,240),HX=RD(96,96),SHAPE=new Map(),POSE=new Map(),FD=new Map();let fb=null,fbg=null,noSmoke=false,shapeN=0,ghostHero=false;
    const itemAt=e=>e[1]===0?[e[2].c*TS+16,e[2].y]:e[1]===4?[e[2].c*TS+16,e[2].y]:e[1]===8?e[4]:[e[2].userData.base.x*TS,e[0]];
    const isTall=e=>e[1]===0||e[1]===2||e[1]===3||e[1]===4&&e[2].n==='lantern'||e[1]===8&&!!e[3]||e[1]===1&&(e[2].userData.kind==='house'||!!(LANDMARK[e[2].userData.mk]&&B8[LANDMARK[e[2].userData.mk]]));
    const itemKey=e=>e[1]===8?e[3]:e[2];
    function inkOf(x,W_,H_,lim){const d=x.getImageData(0,0,W_,H_).data;let x0=W_,y0=H_,x1=-1,y1=-1;for(let y=0;y<H_;y++)for(let i=0;i<W_;i++)if(d[(y*W_+i)*4+3]>lim){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;y1=y;}
      if(x1<0)return null;const w=x1-x0+1,h=y1-y0+1,b=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let i=0;i<w;i++)b[y*w+i]=d[((y+y0)*W_+i+x0)*4+3]>lim?1:0;return {x:x0,y:y0,w,h,b};}
    function inBuffer(x,X0,Y0,f){const G=g;g=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,x.canvas.width,x.canvas.height);x.setTransform(1,0,0,1,-X0,-Y0);noSmoke=x!==fbg;try{f();}finally{x.setTransform(1,0,0,1,0,0);g=G;noSmoke=false;}}
    function shapeOf(e,t){const k=itemKey(e),v_=e[1]===3&&P19?homeOf(e[2])[1]:0;let s=SHAPE.get(k);if(s&&s.v===v_&&s.till>clock&&s.till-clock<60)return s;if(shapeN>=5)return s||null;shapeN++;
      const [x,y]=itemAt(e),X0=Math.round(x-camX)-144,Y0=Math.round(y-camY)-216;inBuffer(MX,X0,Y0,()=>drawItem(e,t));const m=inkOf(MX,288,240,128);
      s={till:clock+(clock<12?1:25+10*hsh(Math.round(x),Math.round(y),102)),m,v:v_};if(m){m.x-=144;m.y-=216;}SHAPE.set(k,s);return s;} // read again now and then: gates open, homes are built up
    function heroShape(t,hu){const w=weapon(S.style||'melee'),k=[look25()||S.cls,S.look&&S.look.sex,S.style,w&&w.id,H.dir,hu.die>0?Math.floor(hu.die*8):'',H.act>=0?Math.round(H.act*24):H.walkT>0?1+Math.floor(t*11)%8:0].join();let s=POSE.get(k);if(s)return s;
      inBuffer(HX,Math.round(H.x-camX)-48,Math.round(H.y-camY)-76,()=>heroDraw(t,0,hu,true));s=inkOf(HX,96,96,64);if(!s)return null;s.x-=48;s.y-=76;if(POSE.size>90)POSE.clear();if(clock>12)POSE.set(k,s);return s;}
    function covers(m,x,y,q,hx,hy){const X0=Math.max(m.x+x,q.x+hx),Y0=Math.max(m.y+y,q.y+hy),X1=Math.min(m.x+x+m.w,q.x+hx+q.w),Y1=Math.min(m.y+y+m.h,q.y+hy+q.h);if(X0>=X1||Y0>=Y1)return false;let n=0;
      for(let b=Y0;b<Y1;b++)for(let a=X0;a<X1;a++)if(m.b[(b-m.y-y)*m.w+a-m.x-x]&&q.b[(b-q.y-hy)*q.w+a-q.x-hx]&&++n>=8)return true;return false;}
    function findCovers(L,t,dt,hu){shapeN=0;ghostHero=false;const hi=L.findIndex(e=>e[1]===9),hit=new Set(),hx=Math.round(H.x-camX),hy=Math.round(H.y-camY);let q;
      for(let i=hi+1;i<L.length;i++){const e=L[i],[x,y]=e[1]===8&&!e[4]?[1e9,0]:itemAt(e);if(y-H.y>216||Math.abs(x-H.x)>170)continue;
        if(!isTall(e)){if(e[1]===1&&!ghostHero){const u=e[2].userData,im=e[2].material.map&&e[2].material.map.image,w=small19(e[2])>=0?64:im&&im.art||32*(u.size>=2.2?2:u.size>=1.45?1.5:1);if(Math.abs(x-H.x)<w*.4+8&&y-w<H.y-8)ghostHero=true;}continue;}
        if(q===undefined)q=heroShape(t,hu);if(!q){ghostHero=true;break;}
        const s=shapeOf(e,t);if(!s){if(Math.abs(x-H.x)<40&&y-H.y<70)ghostHero=true;continue;}if(!s.m||!covers(s.m,Math.round(x-camX),Math.round(y-camY),q,hx,hy))continue;if(s.m.y>-38){ghostHero=true;continue;}hit.add(itemKey(e));}
      const back=new Set();for(let i=hi+1;i<L.length;i++)if(L[i][1]!==8||L[i][3])back.add(itemKey(L[i]));
      for(const [k,a] of FD)if(!hit.has(k)){const n=a+.75*dt/.1;if(STILL||n>=1||!back.has(k))FD.delete(k);else FD.set(k,n);}
      for(const k of hit)FD.set(k,.25);if(hit.size)ghostHero=false;if(SHAPE.size>900)SHAPE.clear();}
    const drawItem=(e,t)=>{const k=e[1];if(k===8)e[2](t);else if(k===0)drawProp(e[2],t);else if(k===1)cardDraw(e[2]);else if(k===2)beaconDraw(e[3],e[2],t);else if(k===3)houseCard(e[2]);else if(k===4)drawDress(e[2],t);else if(k===5)drawDeepProp(e[2],t);};
    /* neighbours in the order that are equally faint go through one picture, so two crowns over each other do not add up */
    function drawFaint(L,i,t){const a=FD.get(itemKey(L[i]));let j=i+1;while(j<L.length&&(L[j][1]!==8||L[j][3])&&L[j][1]!==9&&FD.get(itemKey(L[j]))===a)j++;
      if(!fb||fb.width!==BW||fb.height!==BH)[fb,fbg]=mk(BW,BH);inBuffer(fbg,0,0,()=>{for(let n=i;n<j;n++)drawItem(L[n],t);});
      g.save();g.globalAlpha=a;g.drawImage(fb,0,0);g.restore();return j-1;}
    /* things that stand, sorted with the people */
    function placeStand(L){if(!S.flags||S.L!=='s')return;const add=(y,f,id,at)=>L.push([y,8,f,id,at]);echoStand(add);
      if(onScreen(13,-4))add(-4*TS+27,t=>{const [x,y]=foot('place/pinefall/mark',13,-4);pd('place/pinefall/mark',x,y-2,t,{f:0});},'mark',[13*TS+16,-3*TS]);
      if(onScreen(-11,15))add(16*TS,t=>{const out=scarfOut(),[x,y]=foot('place/landing/post',-11,15);if(pa('place/landing/post')){const a=pa('place/landing/post'),n=(a.f||9)-1;pd('place/landing/post',x,y,t,{f:out?(STILL?a.still||0:Math.floor(t*1000/(a.ms||160))%n):n});return;}
        g.fillStyle='#3a2618';g.fillRect(Math.round(x+12),Math.round(y),8,28);if(out){g.fillStyle='#b02a24';g.fillRect(Math.round(x+11),Math.round(y+6),10,4);g.fillRect(Math.round(x+20),Math.round(y+8+(STILL?0:Math.sin(t*3))),5,9);}},'post',[-11*TS+16,16*TS]);
      if(onScreen(13,36))add(37*TS+1,t=>{const a=pa('place/spring/cup');if(a)pd('place/spring/cup',13*TS+16-6+Math.sin(t*1.2+13*.7)*.6-camX,37*TS-23-camY,t,{f:0});});}
    /* over the lighting: fireflies on grassy banks at night, leaves dropping from trees by the water */
    function drawAir(t){const ph=STILL?0:Math.floor(t/.18);drawLife(t);
      const ff=B6.fireflies;if(ff&&NK>0){g.globalAlpha=Math.min(1,NK);for(const s of shore)if(s.n==='sedge'&&onScreen(s.c,s.r)&&hsh(s.c,s.r,66)<.45)cellOf(ff,(ph+s.r)%8,64,64,s.c*TS-16-camX,s.r*TS-24-camY);g.globalAlpha=1;}
      const lf=B6['falling-leaf'];if(lf)for(const p of props)if(p.f==='tree'&&onScreen(p.c,p.r)&&(isW(p.c+1,p.r)||isW(p.c-1,p.r)||isW(p.c,p.r+1))){const f=once(t,p.c,p.r,9,14);if(f>=0)cellOf(lf,f,32,32,p.c*TS-camX,p.r*TS-28+f*4-camY);}}
    /* ---- batch 07 (ChatGPT, 22 Dec): the Deep and the champions' dens in the flat view, px/b7/. Art only: layout, sight and rules stay in the game's own code. ---- */
    const B7={},B7N=["greywing-arch","greywing-den","bloated-arch","bloated-den","bramblejack-arch","bramblejack-den","cairn-arch","cairn-den","gravedigger-arch","gravedigger-den","weaver-arch","weaver-den","deep-stone","deep-wall","flame","feature-coals","feature-shard","feature-rock","deep-crystal","deep-water","deep-trim","tactics"];
    if(!window.NOFX)B7N.forEach(n=>{const i=new Image();i.onload=()=>{B7[n]=i;};i.src=SRC('b7/'+n,'px/b7/'+n+'.png');});
    const DEEPNEED=['deep-stone','deep-wall','deep-trim','deep-water','deep-crystal','tactics','feature-coals','feature-shard','feature-rock'];
    const DEEPB5=['ascent','glow-moss-1','glow-moss-2','glow-moss-3','deep-column','deep-rock','deep-mushrooms','deep-web-gate','deep-rubble'];
    /* ---- batch 08 (ChatGPT, 22 Dec): surface scenery and earned landmarks, px/b8/. Each falls back to the older drawing. ---- */
    const B8={},B8N=['gate','grave-1','grave-2','grave-3','grave-4','grave-5','statue','pine-1','pine-2','rock-64x64','rock-64x32','rock-32x32','bush-1','bush-2','bush-3','bush-4','bush-5','bush-6','reeds-1','reeds-2','crop-1','crop-2','crop-3','mushrooms-1','mushrooms-2','mushrooms-3','fence','kiln','mill','sails','lamp','well','belltower'];
    if(!window.NOFX)B8N.forEach(n=>{const i=new Image();i.onload=()=>{B8[n]=i;};i.src=SRC('b8/'+n,'px/b8/'+n+'-v08.png');});
    /* ---- batch 09 (ChatGPT, 22 Dec): flat arenas for Vessa, Hob and Cinder, and a redrawn hedge mark, px/b9/. Art only. ---- */
    const B9={},B9ARENA={vessa:['vessa-lamp'],hob:['shared-pool'],cinder:['cinder-coals','shared-pool']};
    const B9N=[...Object.keys(B9ARENA).flatMap(k=>[k+'-den',k+'-arch']),'vessa-lamp','shared-pool','cinder-coals'];
    if(!window.NOFX){B9N.forEach(n=>{const i=new Image();i.onload=()=>{B9[n]=i;};i.src=SRC('b9/'+n,'px/b9/'+n+'.png');});
      const h=new Image();h.onload=()=>{B8.hedge=h;};h.src='px/b9/hedge-v09.png';}
    const B9FEAT={lamp:['vessa-lamp',120],pool:['shared-pool',160],coals:['cinder-coals',130]};
    /* any other boss's arena goes flat as soon as its painted floor is in the art list: arena/<boss>/den (one plate, 32 px a cell of its map),
       arena/<boss>/arch (optional) and arena/<boss>/<feature> (a strip of 32 px frames). Features without a drawing: lamps, pools and coals use the
       shared ones, upright things keep their older picture; flat ones (shaft, flag, rock) need a drawing or the arena stays 3D. */
    const SA={};if(!window.NOFX)for(const e of window.ART_LIST||[])if(e.slot.slice(0,6)==='arena/'||e.slot.slice(0,9)==='fx/dream-'){const i=new Image();i.onload=()=>{SA[e.slot.replace('arena/','')]=i;};i.src='px/slots/'+e.file;}
    /* Oruun's Bed (v0.71; the director, 24 Dec: one Oruun, not a small one with a giant behind him, and the best arena in the game). His stone bed floats over a
       slowly turning whirlpool of dream; broken pieces of it drift round; a sigil in the floor wakes with him. BEDC: the colour of each stage. Needs arena/oruun/den
       (only its floor is used) and foe/oruun/idle in the art list; without them the older V2 view in world.js draws the last fight. All looks: no rule reads this. */
    let godHurt=0,godDie=0,godPh=1,godMix=0;
    const godReady=()=>!!(window.ART&&ART.anim.oruun&&ART.anim.oruun.idle);
    const BEDC=[null,[168,104,255],[255,186,84],[84,206,236],[255,84,62]],bedC_=[168,104,255]; // sleeper, blade, storm, burning glass; bedC_ eases from one to the next
    const col_=(a,k=1)=>`rgba(${bedC_.map(v=>Math.round(Math.min(255,v*k))).join(',')},${Math.max(0,Math.min(1,a)).toFixed(3)})`,rgb_=()=>bedC_.map(Math.round).join(',');
    const BR=()=>ARENAS.oruun.rows,bedAt=(c,r)=>{const q=(BR()[r]||'')[c];return !!q&&q!=='~'&&q!==' ';};
    let bedPlate=null,bedSig=null,VX=null,bedK='';
    /* ---- batch 19A (ChatGPT, 24 Dec): the twelve demigods at map size and the chapel's columns, from px/b19a.png (loaded in art-load.js). On the map only: in their arenas
       they keep the large drawings. 64 px frames, the foot at (32,60). ---- */
    const MAP19=['vessa','hob','cinder','brakka','aldous','skarn','rust','corve','twin','silk','gorm','nhal'],A19=()=>window.ART&&ART.img.b19a;
    const small19=m=>(S.L==='s'||S.L==='d'||isLand(S.L))&&m.userData.L&&A19()?MAP19.indexOf(m.userData.kind):-1;
    function smallDraw(m,n){const u=m.userData,x=Math.round(u.base.x*TS-camX),y=Math.round((u.base.z+.1)*TS-camY),i=STILL?0:(Math.floor(clock*1000/180)+n)%4;
      const Z=S.L==='s'||isLand(S.L)?2:1;if(u.sh&&u.sh.visible){g.fillStyle='rgba(16,8,12,.4)';g.beginPath();g.ellipse(x,y,20*Z,4*Z,0,0,7);g.fill();}
      if(Z>1){const l=ZLOOK[u.kind],p=.5+.2*Math.sin(clock*2);if(l){g.globalCompositeOperation='lighter';glow(g,x,y-34,120,l[3],p*.6);g.globalCompositeOperation='source-over';}}
      g.drawImage(A19(),n%3*256+i*64,Math.floor(n/3)*64,64,64,x-32*Z,y-60*Z,64*Z,64*Z);}
    /* ---- batch 19 (ChatGPT, 24 Dec): Oruun the Sleeper, drawn at his real size, px/b19.png. T19: slot -> [x, y, width, height, frames, ms a frame, columns]; die and wake wrap
       into a second row. He stands with his foot at (80,156) of a 160 px frame. A slot that is missing or out of bounds keeps the older drawing. Looks only: no rule reads any of this. ---- */
    let P19O=null;const T19={"edge":[640,0,32,48,6,0,6],"pillar":[640,48,32,64,2,0,2],"drift":[640,112,48,48,6,0,6],"wake":[0,1760,192,192,8,70,4],"card":[640,176,160,240,1,0,1],"idle-1":[0,0,160,160,4,180,4],"idle-2":[0,160,160,160,4,180,4],"idle-3":[0,320,160,160,4,180,4],"idle-4":[0,480,160,160,4,180,4],"attack":[0,640,160,160,6,90,6],"cast":[0,800,160,160,6,110,6],"hurt":[0,960,160,160,3,95,3],"die":[0,1120,160,160,10,120,5],"den":[0,1440,480,320,1,0,1],"den-4":[480,1440,480,320,1,0,1]};
    if(!window.NOFX){const i=new Image();i.onload=()=>{for(const k in T19){const [x,y,w,h,n,,c]=T19[k];if(x+w*Math.min(n,c)>i.width||y+h*Math.ceil(n/c)>i.height)delete T19[k];}P19O=i;bedPlate=null;};i.src=SRC('b19','px/b19.png');}
    const has19=(...k)=>!!P19O&&k.every(n=>T19[n]);
    const at19=(k,i)=>{const a=T19[k];return [a[0]+i%a[6]*a[2],a[1]+Math.floor(i/a[6])*a[3],a[2],a[3]];};
    const put19=(x,k,i,X,Y)=>{const [a,b,w,h]=at19(k,i);x.drawImage(P19O,a,b,w,h,Math.round(X),Math.round(Y),w,h);};
    const body19=()=>S.L==='A_oruun'&&has19('idle-1','idle-2','idle-3','idle-4','attack','cast','hurt','die');
    const HEAD19=[[80,40],[80,27],[84,38],[80,28]],CHEST19=[[81,56],[91,47],[84,58],[81,53]]; // the ring's middle; the void in his chest, by stage
    let od=null,wake19=-1,roared=false; // od: the movement he is in (attack, cast, hurt, die); none: he idles
    window.B19CARD=()=>{if(!has19('card'))return '';if(!B19CARD.u)try{const [c,x]=mk(160,240);put19(x,'card',0,0,0);B19CARD.u=c.toDataURL();}catch(e){return '';}return B19CARD.u;};
    /* one movement at a time: death over everything, an attack or a great move over a flinch. lead: ms until his blow lands, so that frame 4 is the blow */
    function move19(k,lead){if(!body19()||od&&od.k==='die'||STILL&&k!=='die'||k==='hurt'&&od&&od.k!=='hurt'||k==='cast'&&od&&od.k==='cast')return;od={k,t:clock,lead};}
    function ev19(f){if(f.type==='roar')roared=true;
      if(f.type==='die'&&f.who!=='hero')move19('die');
      else if(f.type==='windup'&&f.who!=='hero'){const h=FXQ.find(q=>q.t>=f.t&&q.who==='hero'&&['hit','block','miss'].includes(q.type));move19('attack',Math.max(200,Math.min(900,h?h.t-f.t:300)));}
      else if(f.type==='weave'||f.type==='weavefall')move19('cast');
      else if(f.type==='hit'&&f.who!=='hero')move19('hurt');}
    /* the slot and frame he shows now. His fall runs at 100 ms a frame, not 120: the ending comes 950 ms after the last blow and its timing is not changed */
    function pose19(){if(od){const e=Math.max(0,(clock-od.t)*1000);
        if(od.k==='die')return ['die',STILL?9:Math.min(9,Math.floor(e/100))];
        const i=od.k==='attack'?(e<od.lead?Math.floor(e/od.lead*4):4+Math.floor((e-od.lead)/90)):Math.floor(e/T19[od.k][5]);if(i<T19[od.k][4])return [od.k,i];od=null;}
      return ['idle-'+godPh,STILL?0:Math.floor(clock*1000/180)%4];}
    function oruunDraw(m,ghost){const [k,i]=pose19(),x=Math.round(m.position.x*TS-camX)-80,y=Math.round((m.userData.base.z+.1)*TS-camY)-156,c=m.material.color,w=m.userData.white>0;
      put19(g,k,i,x,y);if(ghost||k==='die'||!(c.g<.95||w))return;
      const [a,b]=at19(k,i),ga=g.globalAlpha;tint(P19O,a,b,160,w?'#ffffff':'#ff3020');g.globalAlpha=w?.9:Math.min(.8,1-c.g);g.drawImage(tc,0,0,160,160,x,y,160,160);g.globalAlpha=ga;}
    /* he wakes a little further: one ring of dream from his chest, coloured on a surface of its own */
    let wk19=null;function drawWake(dt){if(wake19<0)return;wake19+=dt*1000;const n=Math.floor(wake19/70);if(n>7||godDie>0){wake19=-1;return;}if(!wk19)wk19=mk(192,192);
      const [c,x]=wk19,F=fpos(),q=CHEST19[godPh-1];x.globalCompositeOperation='source-over';x.clearRect(0,0,192,192);put19(x,'wake',STILL?3:n,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(${BEDC[godPh].join(',')},.55)`;x.fillRect(0,0,192,192);
      g.globalAlpha=STILL?.35:1;g.drawImage(c,Math.round(F[0]-camX)-80+q[0]-96,Math.round(F[1]-camY)-156+q[1]-96);g.globalAlpha=1;}
    /* what blocks a tile on his bed must be seen: the new floor is bare, so a pillar stands on each of the eight solid tiles ('c' with a flame, 'i' without). Whole only where
       nothing can be fought over behind it, and none is whole in the last stage */
    function pillars19(L,t){if(!has19('pillar'))return;const R=BR(),c0=16-(R[0].length>>1),r0=16-(R.length>>1);
      R.forEach((row,r)=>[...row].forEach((q,c)=>{if(q!=='c'&&q!=='i')return;const n=q==='c'&&!bedAt(c,r-1)&&godPh<4?0:1,x=(c0+c)*TS-camX,y=(r0+r+1)*TS-camY;
        L.push([(r0+r)*TS+28,8,()=>{put19(g,'pillar',n,x,y-64);if(q==='c'){g.globalCompositeOperation='lighter';dreamFlame(x+16,y-64+(n?31:4),t,c);g.globalCompositeOperation='source-over';}}]);}));}
    function dreamFlame(X,Y,t,c){glow(g,X,Y-6,46,rgb_(),.5+.1*Math.sin(t*7+c));if(godDie>1)return;for(let i=0;i<7;i++){const h=STILL?8+(i%3)*3:Math.round((5+7*Math.abs(Math.sin(t*6+i*1.7+c)))*(1-Math.abs(i-3)/4.2)+3);g.fillStyle=col_(.75,1.1);g.fillRect(X-7+i*2,Y-h,2,h);if(i>1&&i<5){g.fillStyle='rgba(255,246,255,.8)';g.fillRect(X-7+i*2,Y-(h>>1),2,h>>1);}}}
    function buildBed(){const w=BR()[0].length*32,h=BR().length*32+48,[c,x]=mk(w,h),src=SA['oruun/den'],own=bedK!=='old';
      for(let r=0;r<BR().length;r++)for(let q=0;q<BR()[0].length;q++){if(!bedAt(q,r)||bedAt(q,r+1))continue;if(own&&has19('edge')){put19(x,'edge',Math.floor(hsh(q,r,115)*6),q*32,(r+1)*32);continue;} // the broken underside: stone columns of uneven length, darker the deeper
        for(let i=0;i<32;i+=4){const n=14+Math.floor(hsh(q*8+i/4,r,110)*22);for(let j=0;j<n;j+=2){const v=1-j/n,e=hsh(q*8+i/4,r*20+j,111);x.fillStyle=e>.93?`rgba(190,120,255,${(.75*v).toFixed(2)})`:`rgba(${Math.round(20+42*v+8*e)},${Math.round(14+28*v+6*e)},${Math.round(34+58*v+8*e)},${j>n-6?.75:1})`;x.fillRect(q*32+i,(r+1)*32+j,4,2);}}}
      if(own){put19(x,bedK,0,0,0); // batch 19: the painted bed. It has no mark for the raised tiles (high ground), so they get a quiet double chevron
        BR().forEach((row,r)=>[...row].forEach((q,k)=>{if(q!=='=')return;const X=k*32,Y=r*32;x.fillStyle='rgba(176,160,226,.16)';x.fillRect(X+3,Y+3,26,26);x.fillStyle='rgba(196,182,240,.6)';x.fillRect(X+3,Y+3,26,1);for(const d of [0,6])for(let i=0;i<7;i++){x.fillRect(X+9+i,Y+18+d-i,1,2);x.fillRect(X+22-i,Y+18+d-i,1,2);}}));}
      else for(let r=0;r<BR().length;r++)for(let q=0;q<BR()[0].length;q++)if(bedAt(q,r))x.drawImage(src,q*32,r*32,32,32,q*32,r*32,32,32);
      bedPlate=c;
      // the sigil: two rings, twelve marks (his children), a star; drawn white, coloured when used
      const [s,y]=mk(224,224);y.fillStyle='#fff';const dot=(a,R,z)=>y.fillRect(Math.round(112+Math.cos(a)*R-z/2),Math.round(112+Math.sin(a)*R-z/2),z,z);
      for(let a=0;a<6.284;a+=.005){dot(a,104,2);dot(a,88,1);dot(a,40,1);dot(a,36,1);}
      for(let n=0;n<12;n++){const a=n*Math.PI/6-Math.PI/2;for(let R=88;R<104;R+=1)dot(a,R,1);const cx=112+Math.cos(a+Math.PI/12)*96,cy=112+Math.sin(a+Math.PI/12)*96;for(let k=-4;k<=4;k++)y.fillRect(Math.round(cx-(4-Math.abs(k))/1.4),Math.round(cy+k),Math.max(1,Math.round((4-Math.abs(k))*1.4)),1);
        const b=(n+5)*Math.PI/6-Math.PI/2;for(let k=0;k<=1;k+=.004)y.fillRect(Math.round(112+(Math.cos(a)*(1-k)+Math.cos(b)*k)*87),Math.round(112+(Math.sin(a)*(1-k)+Math.sin(b)*k)*87),1,1);}
      bedSig=[s,y];}
    const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    /* the whirlpool: worked out at half size, ten times a second, in eight steps of colour */
    function whirl(x,y,t){const FW=400,FH=360;if(!VX){const A=new Float32Array(FW*FH),R=new Float32Array(FW*FH);for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const dx=(i-FW/2)*2,dy=(j-FH/2)*2*1.35,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),k=j*FW+i;
          A[k]=3*a+7.5*Math.log(r+30);R[k]=r;}
        const [c,q]=mk(FW,FH);VX={A,R,c,q,id:q.createImageData(FW,FH),at:-9,x0:0,y0:0};}
      const w=BR()[0].length*32,X0=x+w/2-FW,Y0=y+176-FH,i0=Math.max(0,Math.floor(-X0/2)),i1=Math.min(FW,Math.ceil((BW-X0)/2)),j0=Math.max(0,Math.floor(-Y0/2)),j1=Math.min(FH,Math.ceil((BH-Y0)/2));
      if(t-VX.at>=.1||t<VX.at||VX.x0!==i0||VX.y0!==j0){VX.at=t;VX.x0=i0;VX.y0=j0;const D=VX.id.data,{A,R}=VX,T_=STILL?0:t*(.55+.22*godPh),lift=1+godMix*.9-(godDie>0?Math.min(.8,godDie*.5):0),P=[];
        for(let n=0;n<8;n++){const v=n/7,h=v*v*.62*lift;P.push([Math.min(255,8+26*v+bedC_[0]*h),Math.min(255,5+14*v+bedC_[1]*h),Math.min(255,20+60*v+bedC_[2]*h)]);}
        for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const k=j*FW+i,r=R[k],a=A[k],s=.5+.5*Math.sin(a+T_),s2=.5+.5*Math.sin(a*2.37+r*.05-T_*.6),f=r<150?r/150:Math.max(.12,1-(r-150)/420);
          let n=(s*s*.75+s2*.25)*f*7.4+(BAYER[(j&3)*4+(i&3)]/16-.5);n=n<0?0:n>7?7:n|0;const p=P[n],o=k*4;D[o]=p[0];D[o+1]=p[1];D[o+2]=p[2];D[o+3]=255;}
        VX.q.putImageData(VX.id,0,0,i0,j0,Math.max(0,i1-i0),Math.max(0,j1-j0));}
      g.drawImage(VX.c,Math.round(X0),Math.round(Y0),FW*2,FH*2);}
    const DRIFT=[[-228,-70,30],[226,-92,26],[-196,96,22],[204,88,30],[-120,-150,20],[132,-152,24],[-252,20,18],[252,8,20],[-60,166,20],[92,168,16]];
    function drawBed(x,y,t,dt){const w=BR()[0].length*32,cx=x+w/2,cy=y+176,hold=busy&&!roared&&S.c&&S.c.phase>godPh&&body19(),ph=hold?godPh:Math.max(1,Math.min(4,S.c&&S.c.phase||godPh)); // batch 19: he changes when he roars, not when you tap
      if(ph!==godPh){if(ph>godPh&&has19('wake'))wake19=0;godPh=ph;godMix=1;}if(!busy||ph===(S.c&&S.c.phase))roared=false;
      const bk=has19('den','den-4')?ph===4?'den-4':'den':'old';if(!bedPlate||bk!==bedK){bedK=bk;buildBed();}godMix=Math.max(0,godMix-dt*.9);godHurt=Math.max(0,godHurt-dt*3);if(godDie>0)godDie+=dt;
      for(let i=0;i<3;i++)bedC_[i]+=(BEDC[ph][i]-bedC_[i])*(STILL?1:Math.min(1,dt*2.5));
      whirl(x,y,t);
      // sparks drawn in along the arms
      for(let n=0;n<80;n++){const u=STILL?hsh(n,1,113):mod(t*(.03+.03*hsh(n,1,112))+hsh(n,1,113),1),r=400*(1-u)+40,a=hsh(n,2,112)*6.28+(STILL?0:t*.12)+2.5*Math.log(400/(r));g.fillStyle=n%4?`rgba(236,224,255,${(.25+.6*u).toFixed(2)})`:col_(.5+.5*u,1.2);const z=n%7?1:2;g.fillRect(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r*.74),z,z);}
      const bob=STILL?0:Math.sin(t*.8);
      DRIFT.slice(0,4+ph*2-(ph===4?2:0)).forEach(([dx,dy,s],n)=>{const b=STILL?0:Math.sin(t*(.5+.1*(n%4))+n*1.9)*4-godMix*10,X=Math.round(cx+dx-s/2),Y=Math.round(cy+dy-s/2+b),q=4+n%7;if(has19('drift')){put19(g,'drift',Math.floor(hsh(n,3,116)*6),cx+dx+(n===8?-58:n===9?20:0)-24,cy+dy-24+b);return;} // batch 19: over the water only, under the bed
        for(let i=0;i<s;i+=4){const l=5+Math.floor(hsh(n,i,114)*10);g.fillStyle='#2a1c40';g.fillRect(X+i,Y+s*.62|0,4,l);g.fillStyle='rgba(20,12,32,.8)';g.fillRect(X+i,(Y+s*.62|0)+l-3,4,3);}
        g.drawImage(bedPlate,q*32+2,4*32+2,s,Math.round(s*.62),X,Y,s,Math.round(s*.62));g.fillStyle='rgba(190,150,255,.5)';g.fillRect(X,Y,s,1);});
      // the bed, with a rim of light where it breaks off
      g.globalCompositeOperation='lighter';glow(g,cx,cy+30,250,rgb_(),.3+.05*bob+godMix*.4);g.globalCompositeOperation='source-over';
      g.drawImage(bedPlate,x,y);
      g.fillStyle=col_(.55+.2*bob+godMix*.4,1.1);for(let r=0;r<BR().length;r++)for(let c=0;c<BR()[0].length;c++){if(!bedAt(c,r))continue;const X=x+c*32,Y=y+r*32;if(!bedAt(c,r-1))g.fillRect(X,Y,32,1);if(!bedAt(c,r+1))g.fillRect(X,Y+31,32,1);if(!bedAt(c-1,r))g.fillRect(X,Y,1,32);if(!bedAt(c+1,r))g.fillRect(X+31,Y,1,32);}
      // the sigil, brighter with every stage
      const [sc,sy]=bedSig;sy.globalCompositeOperation='source-in';sy.fillStyle=`rgb(${rgb_()})`;sy.fillRect(0,0,224,224);sy.globalCompositeOperation='source-over';
      g.globalCompositeOperation='lighter';g.globalAlpha=Math.max(0,Math.min(.95,(.16+.07*ph)*(1+.25*bob)+godMix*.6-(godDie>0?godDie*.5:0)));g.drawImage(sc,Math.round(cx-112),Math.round(cy-112));g.globalAlpha=1;
      // a dream flame on each of the six pillars
      if(!has19('pillar'))for(let r=0;r<BR().length;r++)for(let c=0;c<BR()[0].length;c++)if(BR()[r][c]==='c')dreamFlame(x+c*32+16,y+r*32+5,t,c);
      g.globalCompositeOperation='source-over';}
    /* light behind him and a slow ring of twelve marks round his head, one more lit with each blow he takes; under his figure, over the floor */
    let ringA=1;function drawAura(t){const F=fpos(),X=Math.round(F[0]-camX),Y=Math.round(F[1]-camY),h=foeTall(),own=body19(),fade=godDie>0?own&&STILL?0:Math.max(0,1-godDie*1.5):1;if(!fade)return;
      g.fillStyle=`rgba(6,2,14,${(.55*fade).toFixed(2)})`;g.beginPath();g.ellipse(X,Y,h*.33,h*.09,0,0,7);g.fill();
      g.globalCompositeOperation='lighter';glow(g,X,Y-h*.5,h*.85,rgb_(),(.4+.07*Math.sin(t*2)+godMix*.5+godHurt*.3)*fade);
      const hd=HEAD19[godPh-1],hx=own?hd[0]-80:foeMesh()&&foeMesh().scale.x<0?-7:7,R=own?36:h*.25,hy=own?Y-156+hd[1]:Y-h*.715,lit=S.c?Math.ceil(12*(1-S.c.hp/S.c.maxHp)):0,turn=STILL?0:t*.25,am=foeMesh(),act_=own?od:am&&am.userData.act;if(!act_)ringA=Math.min(1,ringA+.06);else ringA=Math.max(0,ringA-.2);const rf=fade*ringA; // it goes out while he lunges or reels
      for(let a=0;a<6.283;a+=.03){g.fillStyle=`rgba(214,150,84,${(.55*rf).toFixed(2)})`;g.fillRect(Math.round(X+hx+Math.cos(a)*R),Math.round(hy+Math.sin(a)*R),1,1);}
      for(let n=0;n<12;n++){const a=n*Math.PI/6+turn,on=n<lit,x=Math.round(X+hx+Math.cos(a)*(R+3)),y=Math.round(hy+Math.sin(a)*(R+3));g.fillStyle=on?col_(rf,1.3):`rgba(150,104,70,${(.8*rf).toFixed(2)})`;g.fillRect(x-1,y-1,3,3);if(on)glow(g,x,y,8,rgb_(),.6*rf);}
      glow(g,H.x-camX,H.y-22-camY,60,'255,180,110',.28);g.globalCompositeOperation='source-over';}
    const FLATK=['pool','coals','shaft','flag','rock'];
    const isDemi=k=>!!(B9ARENA[k]||SA[k+'/den']);
    function featOf(k,f){const i=SA[k+'/'+f],e=i&&SLOT('arena/'+k+'/'+f);if(i)return {i,ms:e&&e.ms||130};const a=B9FEAT[f];return a&&B9[a[0]]?{i:B9[a[0]],ms:a[1]}:null;}
    const LANDMARK={vessa:'lamp',hob:'well',brakka:'hedge',aldous:'belltower'};
    const stand=(n,x,by)=>{const i=B8[n];if(!i)return false;g.drawImage(i,Math.round(x-i.width/2),Math.round(by-i.height));return true;}; // bottom centre on the foot point
    const pick=(p,n,s)=>n+'-'+(1+Math.floor(hsh(p.c,p.r,s)*({bush:6,reeds:2,crop:3,mushrooms:3})[n]));
    function scenery(p,sx,sy,t){
      if(p.f==='tree'&&(p.k==='pine'||p.k==='pine2'))return stand(p.k==='pine'?'pine-1':'pine-2',sx+16+Math.sin(t*1.2+p.c*.7)*.6,sy+4);
      if(p.f==='img'){const s=p.s,x=sx+16;
        if(p.t==='c'&&A19()){g.drawImage(A19(),hsh(p.c,p.r,191)<.5?32:0,256,32,64,Math.round(x-16),Math.round(sy+4-64),32,64);return true;} // batch 19A: the Sunken Chapel's columns, one of the four broken
        if((p.t==='o'||p.t==='#')&&p.im==='rocks')return stand('rock-'+s[2]+'x'+s[3],x,sy+4);
        if(p.t==='g')return stand('grave-'+(1+Math.floor(hsh(p.c,p.r,7)*5)),x,sy+4);
        if(p.st&&pa('place/court/statue')){pd('place/court/statue',...foot('place/court/statue',p.c,p.r),t,{f:faceShows(t)?1:0});return true;}if(p.t==='i'||p.st)return stand('statue',x,sy+4);
        if(p.t==='r')return stand(pick(p,'reeds',31),x,sy+4);
        if(p.t==='"')return stand(pick(p,'crop',32),x+Math.round(Math.sin(t*1.6+p.c)),sy+4);
        if(p.t==='.'&&p.im==='mush')return stand(pick(p,'mushrooms',33),x,sy+4);
        if(p.t==='.'&&p.im==='plants')return stand(pick(p,'bush',34),x,sy+4);
        return false;}
      if(p.f==='bush'){if(p.gate&&gateGone(p.c,p.r))return true;if(![1,2,3,4,5,6].every(n=>B8['bush-'+n]))return false;
        for(let n=0;n<p.n;n++)stand('bush-'+(1+Math.floor(hsh(p.c,p.r,20+n)*6)),sx+10+n*(p.n>2?10:14)+hsh(p.c,p.r,n)*4,sy+2+(n%2)*3);return true;}
      if(p.f==='fence')return stand('fence',sx+16,sy+2);
      if(p.f==='kiln')return stand('kiln',sx+16,sy+4); // its fire is in the drawing
      if(p.f==='gate')return gateGone(p.c,p.r)||stand('gate',sx+16,sy+2);
      if(p.f==='mill'&&B8.mill&&B8.sails){const x=Math.round(sx+16-64),y=Math.round(sy-112);g.drawImage(B8.mill,x,y);g.save();g.translate(x+98,y+44);g.rotate(STILL?0:t*.8);g.drawImage(B8.sails,-48,-48);g.restore();return true;}
      return false;}
    /* the marsh wisp (batch 06 drawing): one patch of water north of the crossing, at night */
    function drawWisp(t){const i=B6['marsh-wisp'],c=5,r=28,seen=S.seen&&S.seen.s;
      if(!i||S.screen!=='map'||!night()||!seen||seen[kAt(c,r)]!=='1'||T(c,r)!=='~')return;cellOf(i,STILL?0:Math.floor(t/.18)%8,32,32,c*TS-camX,r*TS-camY);}
    /* is everything there for this place? 'deep', or a champion's key. If not, the game keeps the older 3D view. */
    const can=k=>k==='oruun'?!!(SA['oruun/den']&&B7.tactics&&godReady()):SA[k+'/den']?!!(B7.tactics&&ARENAS[k]&&ARENAS[k].feat.every(f=>!FLATK.includes(f.k)||featOf(k,f.k))):B9ARENA[k]?!!(B9[k+'-den']&&B9[k+'-arch']&&B7.tactics&&B9ARENA[k].every(n=>B9[n])):k==='deep'?DEEPNEED.every(n=>B7[n])&&!!window.ART&&DEEPB5.every(n=>ART.img['b5:'+n])
      :!!(B7[k+'-den']&&B7[k+'-arch']&&B7.flame&&B7.tactics&&B7['feature-coals']&&B7['feature-shard']&&B7['feature-rock']);
    const TD=(c,r)=>tileAt('d',c,r);
    const open_=(c,r)=>TD(c,r)!=='#';
    function deepGone(c,r){const lay=LAY.d;return !!(lay&&lay.gated.find(q=>q.c===c&&q.r===r&&q.gone));}
    const strip=(img,i,x,y)=>g.drawImage(img,i*32,0,32,32,Math.round(x),Math.round(y),32,32);
    /* floors, walls and water, drawn each frame (only what is on screen) */
    function drawDeepGround(t,c0,c1,r0,r1){const ph=STILL?0:Math.floor(t/.18);
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const k=TD(c,r),x=c*TS-camX,y=r*TS-camY,h=hsh(c,r,81);
        if(k==='#'){const face=open_(c,r+1);
          if(face)strip(B7['deep-wall'],h<.06?2:h<.11?3:1,x,y);
          else{strip(B7['deep-wall'],0,x,y);g.fillStyle='rgba(4,5,12,.6)';g.fillRect(x,y,TS,TS);}
          if(h>.9&&(open_(c-1,r)||open_(c+1,r)||open_(c,r-1)||face))strip(B7['deep-trim'],Math.floor(hsh(c,r,82)*4),x,y);
          continue;}
        if(k==='~'){const im=B7['deep-water'];strip(im,ph%(im.width/32),x,y);continue;}
        strip(B7['deep-stone'],h<.06?2:h<.53?0:1,x,y);
        if(k===':'&&hsh(c,r,83)<.25)g.drawImage(ART.img['b5:glow-moss-'+(1+(c*7+r*13)%3)],x,y,TS,TS);
        if(k==='^')g.drawImage(ART.img['b5:ascent'],x,y,TS,TS);}}
    const DEEPUP={c:'deep-column',o:'deep-rock',m:'deep-mushrooms',W:'deep-web-gate',R:'deep-rubble'};
    function deepProps(c0,c1,r0,r1){const L=[];for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const k=TD(c,r);
      if(k==='C'||DEEPUP[k]&&!((k==='W'||k==='R')&&deepGone(c,r)))L.push([r*TS+28,5,{c,r,k}]);}return L;}
    function drawDeepProp(p,t){const x=p.c*TS+16-camX,y=p.r*TS+32-camY;
      if(p.k==='C'){const im=B7['deep-crystal'];strip(im,STILL?0:(Math.floor(t/.18)+p.c)%(im.width/32),x-16,y-32);return;}
      const im=ART.img['b5:'+DEEPUP[p.k]];g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height));}
    /* a fight's live features: coals, the high rock, the ember shard. Spent ones are not drawn. */
    const FEATART={coals:'feature-coals',rock:'feature-rock',shard:'feature-shard'};
    /* v0.60: how a feature looks while a fight changes it: [first look, how long it plays in ms (0: until the state ends), then this look] */
    const LOOK=new WeakMap(),CRACKING=['pillar-cracking',0],LOOKS={'reeds!':['reeds-warn',0],burning:['reeds-burning',0],burnt:['reeds-burnt',0],'pillar!':CRACKING,rubble:['pillar-cracking',200,'pillar-broken'],pooldry:['pool-draining',420,'pool-dry'],'coals!':['coal-hot',0]};
    function featLook(f){const o=S.c.omen,k=f.k+(o&&o.k!=='god'&&o.c===f.c&&o.r===f.r?'!':'');let L=LOOK.get(f);if(!L||L.k!==k){L={k,t:clock*1000,n:LOOKS[k],once:k==='reeds!'};LOOK.set(f,L);}return L;}
    /* v0.65 (batch 15): one 32 px frame of a floor strip of the last fight; false when its art is missing, then the code-drawn mark shows */
    function dreamTile(n,x,y,t,seed,turn){const a=featOf('oruun',n);if(!a)return false;const k=Math.max(1,Math.floor(a.i.width/32)),i=STILL?0:(Math.floor(t*1000/a.ms)+(seed||0))%k;x=Math.round(x);y=Math.round(y);
      if(turn){g.save();g.translate(x+32,y);g.rotate(Math.PI/2);g.drawImage(a.i,i*32,0,32,32,0,0,32,32);g.restore();}else g.drawImage(a.i,i*32,0,32,32,x,y,32,32);return true;}
    function drawFeats(t){const F=S.screen==='combat'&&S.c&&S.c.feat;if(!F)return;
      const bk=S.L.slice(2);if(isDemi(bk)){for(const f of F){if(f.used)continue;const L=featLook(f),d=t*1000-L.t,a=(L.n&&L.n[0]&&(!L.n[1]||d<L.n[1])&&featOf(bk,L.n[0]))||(L.n&&L.n[2]&&featOf(bk,L.n[2]))||featOf(bk,f.k);
        if(a){const n=Math.max(1,Math.floor(a.i.width/32)),hold=L.n&&L.n[1]&&d<L.n[1],i=STILL?0:hold?Math.min(n-1,Math.floor(d/(L.n[1]/n))):L.once?Math.min(n-1,Math.floor(d/a.ms)):L.n===CRACKING?Math.floor(t*5)%3:Math.floor(t*1000/a.ms)%n;
          g.drawImage(a.i,i*32,0,32,a.i.height,Math.round(f.c*TS-camX),Math.round(f.r*TS-camY+32-a.i.height),32,a.i.height);}}
      for(const q of S.c.fires||[]){if(S.c.feat.some(f=>f.k==='burning'&&f.c===q.c&&f.r===q.r))continue;const x=q.c*TS-camX,y=q.r*TS-camY; // v0.60: ground on fire
        if(dreamTile(q.k==='thorn'?'dream-thorns':'ground-fire',x,y,t,q.c+q.r*2))continue;
        if(q.k==='thorn'){const th=featOf('brakka','hedge');if(th)g.drawImage(th.i,0,0,32,th.i.height,Math.round(x),Math.round(y+32-th.i.height),32,th.i.height);continue;}
        g.fillStyle='rgba(60,16,6,.45)';g.beginPath();g.ellipse(x+16,y+20,14,9,0,0,7);g.fill();g.globalCompositeOperation='lighter';glow(g,x+16,y+16,20,'255,110,30',.4);g.globalCompositeOperation='source-over';
        for(let i=0;i<5;i++){const fx0=x+4+i*6,ph=t*9+i*2.1+q.c*3+q.r,h=(6+4*Math.sin(ph)+(i%2?4:0))|0,by=y+(i%2?27:22);for(let j=0;j<h;j++){const w=Math.max(1,Math.round((1-j/h)*5));g.fillStyle=j<h*.35?'#ffe890':j<h*.7?'#ff9a30':'#e04820';g.fillRect(Math.round(fx0-w/2+Math.sin(ph+j*.4)),by-j,w,1);}}}
      return;}
      for(const f of F){const im=!f.used&&B7[FEATART[f.k]];if(!im)continue;strip(im,STILL?0:Math.floor(t/.14)%(im.width/32),f.c*TS-camX,f.r*TS-camY);}}
    /* the den: one painted plate 15x10 tiles at map cell 9,11, the arch over its north wall and two braziers */
    function drawDen(key,t,dt){const X=9*TS-camX,Y=11*TS-camY,fl=B7.flame;
      if(SA[key+'/den']){const A=ARENAS[key],w=A.rows[0].length,x=(16-(w>>1))*TS-camX,y=(16-(A.rows.length>>1))*TS-camY,a=SA[key+'/arch']||B9[key+'-arch'];if(key==='oruun'){drawBed(x,y,t,dt||0);return;}g.drawImage(SA[key+'/den'],x,y);if(a)g.drawImage(a,Math.round(x+w*16-a.width/2),y-32);return;}
      if(B9ARENA[key]){g.drawImage(B9[key+'-den'],X,Y);g.drawImage(B9[key+'-arch'],X+208,Y-32);return;}
      g.drawImage(B7[key+'-den'],X,Y);g.drawImage(B7[key+'-arch'],X+208,Y-32);
      for(const col of [4,10])strip(fl,STILL?0:Math.floor(t/.12)%(fl.width/32),X+col*TS,Y);}
    /* move and danger tiles as corner marks: danger first, then where you can step */
    function drawMarks(){const p=ovGeo.attributes.position.array,cl=ovGeo.attributes.color.array,im=B7.tactics;
      for(let i=0;i<p.length;i+=12){const x=Math.floor(p[i])*TS-camX,y=Math.floor(p[i+2])*TS-camY;if(x<-TS||y<-TS||x>BW||y>BH)continue;
        const G=cl[i+1],B=cl[i+2];if(G<.19&&B<.07){const pu=.5+.5*Math.sin(clock*5);g.fillStyle=`rgba(210,30,14,${(.26+.16*pu).toFixed(2)})`;g.fillRect(x+1,y+1,30,30);g.fillStyle=`rgba(255,96,60,${(.6+.4*pu).toFixed(2)})`;g.fillRect(x+1,y+1,30,1);g.fillRect(x+1,y+30,30,1);g.fillRect(x+1,y+1,1,30);g.fillRect(x+30,y+1,1,30);continue;} // v0.60: something lands here next turn, or it burns
        const move=B>.5||G>.35&&G<.6,danger=G<.6;
        if(danger){g.globalAlpha=move?1:.6;strip(im,1,x,y);g.globalAlpha=1;}if(move)strip(im,0,x,y);}}
    let lastLayer=null;
    /* ---- ground: dirt everywhere, sand in the quarry, grass and water blended over it (LPC 3x3 + inner corners) ---- */
    function autotile(c,same,ox,oy,ix,iy,isz,fills,I,J,one){I=I||IMG.terrain;J=J||I;
      for(let y=one?one[1]:LO;y<(one?one[1]+1:HI);y++)for(let x=one?one[0]:LO;x<(one?one[0]+1:HI);x++){if(!same(x,y))continue;
        const L=same(x-1,y),Rr=same(x+1,y),U=same(x,y-1),D=same(x,y+1),X0=x*TS,Y0=y*TS;
        if(L&&Rr&&U&&D){const miss=[];for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]])if(!same(x+dx,y+dy))miss.push([dx,dy]);
          if(!miss.length){const f=fills?fills[Math.floor(hsh(x,y,3)*fills.length)]:[ox+32,oy+32];c.drawImage(I,f[0],f[1],32,32,X0,Y0,32,32);continue;}
          if(miss.length===1){const[dx,dy]=miss[0];c.drawImage(J,ix+(dx<0?isz-1:0)*32,iy+(dy<0?isz-1:0)*32,32,32,X0,Y0,32,32);continue;}
          for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){const dx=qx?1:-1,dy=qy?1:-1;let sx,sy,V=I;if(!same(x+dx,y+dy)){V=J;sx=ix+(dx<0?isz-1:0)*32;sy=iy+(dy<0?isz-1:0)*32;}else{sx=ox+32;sy=oy+32;}c.drawImage(V,sx+qx*16,sy+qy*16,16,16,X0+qx*16,Y0+qy*16,16,16);}
          continue;}
        for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){const tx_=qx?(!Rr?2:!L?0:1):(!L?0:!Rr?2:1),ty_=qy?(!D?2:!U?0:1):(!U?0:!D?2:1);c.drawImage(I,ox+tx_*32+qx*16,oy+ty_*32+qy*16,16,16,X0+qx*16,Y0+qy*16,16,16);}}}
    const DIRT=[[96,96],[128,96],[160,96],[96,128],[128,128],[160,128]],SAND=[[96,160],[128,160],[160,160],[96,192],[128,192],[160,192]],GRASS=[[32,32],[32,32],[32,32],[96,32],[128,32],[160,32],[96,64],[128,64],[160,64]];
    /* the lands' own turf (topic 002): each land's ground over plain turf only, blended where two lands meet, cut to the grass's own edges beside paths and water;
       and here and there on those edges, one of the land's small details */
    function landTurf(x,G_){const [ta,xa]=mk(TS,TS),[tb,xb]=mk(TS,TS),zc={},Z=(c,r)=>{const k=kAt(c,r);if(k in zc)return zc[k];return zc[k]=!inMap(c,r)||CLEAR.has(c+','+r)?'':zoneArt('s',c,r);},ok=have('grass-outer','grass-inner');
      for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){if(!G_(c,r))continue;const W_=ART2.weights(Z,c,r);if(!W_.some(([k])=>L2P[k]))continue;let all=true;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(!G_(c+i,r+j))all=false;
        if(all||!ok)ART2.ground(x,W_,c,r,c*TS,r*TS);
        else{xa.globalCompositeOperation='source-over';xa.clearRect(0,0,TS,TS);ART2.ground(xa,W_,c,r,0,0);xb.setTransform(1,0,0,1,0,0);xb.clearRect(0,0,TS,TS);xb.setTransform(1,0,0,1,-c*TS,-r*TS);autotile(xb,G_,0,0,0,0,2,null,B6['grass-outer'],B6['grass-inner'],[c,r]);xa.globalCompositeOperation='destination-in';xa.drawImage(tb,0,0);x.drawImage(ta,c*TS,r*TS);}
        const [z,w]=W_[0];if(L2P[z]&&!all&&T(c,r)==='.'&&hsh(c,r,300)<.36)ART2.spr(x,'detail/'+z+'/'+Math.floor(hsh(c,r,301)*3),c*TS,r*TS,0,true,0,w);}}
    /* the banks take a quarter of the land beside them: only the earth of the bank changes, water and foam stay as they are */
    const BANK={};function bankOf(w){if(!ART2||w.br)return null;if(w.z2===undefined){w.z2='';for(const [i,j] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const z=zoneArt('s',w.c+i,w.r+j);if(L2P[z]){w.z2=z;break;}}}if(!w.z2)return null;const k=w.body+w.z2;if(k in BANK)return BANK[k];const s=B6[w.body+'-47'];if(!s)return null;
      const [c,x]=mk(s.width,s.height);x.drawImage(s,0,0);try{const D=x.getImageData(0,0,s.width,s.height),d=D.data,h=L2P[w.z2].shade,q=[1,3,5].map(i=>parseInt(h.substr(i,2),16)),m=(q[0]+q[1]+q[2])/3||1;for(let i=0;i<d.length;i+=4)if(d[i+3]&&d[i]>d[i+2]+6){const l=(d[i]+d[i+1]+d[i+2])/3*1.08;for(let j=0;j<3;j++)d[i+j]=d[i+j]*.45+.55*Math.min(255,q[j]/m*l);}x.putImageData(D,0,0);}catch(e){return BANK[k]=null;}return BANK[k]=c;}
    /* what moves in the air of a land: at most six pieces on screen carry light and air, three on a slow phone; none in a fight */
    let ACC=new Set(),snap2=true,slow2=.016;const accOf=p=>p.f==='two'?p.id:p.f==='land'?{crystal:'fields',glassgate:'gate',cathedral:'front',windows:'hall'}[p.k]:'';
    function pickAir(L,t){ACC=new Set();if(S.screen!=='map')return;const o=[];for(const e of L)if(e[1]===0&&accOf(e[2])&&e[2].id!=='hob'&&e[2].id!=='oruun'){const p=e[2],x=p.c*TS+16-camX,y=p.y-camY;if(x>-20&&x<BW+20&&y>-10&&y<BH+40||p.k==='cathedral'||p.k==='windows')o.push([(p.big||p.f==='land'&&p.k!=='crystal'?-300:0)+Math.hypot(x-BW/2,y-BH/2),p]);}
      o.sort((a,b)=>a[0]-b[0]);o.slice(0,(slow2>.04?3:6)-(WAIR.on||0)).forEach(e=>ACC.add(e[1]));}
    const WAIR={on:0};function waterAir(t){WAIR.on=0;if(!ART2||PL!=='s'||S.screen!=='map'||STILL)return;const low=P21&&marshStage()===2;for(const w of waters){if(w.br||w.ford||WAIR.on>=3||!onScreen(w.c,w.r))continue;if(w.a2===undefined){const z=zoneArt('s',w.c,w.r);w.a2=z==='hob'?(hsh(w.c,w.r,302)<.5?z:''):z==='oruun'&&w.m===255&&hsh(w.c,w.r,302)<.07?z:'';}if(!w.a2||w.a2==='hob'&&low)continue;
        const x=w.c*TS+16-camX,y=w.r*TS+16-camY;g.save();g.beginPath();if(w.a2==='hob')g.rect(x-12,y-12,24,24);else g.rect(x-44,y-44,88,88);g.clip();ART2.light(g,w.a2,x,y,t,hsh(w.c,w.r,70),NK,false);ART2.spr(g,'air/'+w.a2,x,y,t,false,hsh(w.c,w.r,70),.88);g.restore();WAIR.on++;}}
    function airOn(p,sx,sy,t){const id=accOf(p),s=hsh(p.c,p.r,70);if(!id||!ACC.has(p)||noSmoke)return;const A=(x,y)=>{ART2.light(g,id,x,y,t,s,NK,STILL);if(!STILL)ART2.spr(g,'air/'+id,x,y,t,false,s,.88);};
      if(id==='gate'){if(STILL)return;g.save();g.beginPath();g.ellipse(sx+1,sy-70,20,40,0,0,7);g.clip();ART2.spr(g,'air/gate',sx,sy-70+Math.sin(t*.8)*18,t,false,s,.9);g.restore();return;}
      if(id==='front'){A(sx,sy-153);return;}
      if(id==='hall'){const n=[-134,-61,-2,58,131],i=STILL?2:Math.floor(t/1.6)%5;g.save();g.beginPath();g.rect(sx+n[i]-24,sy-168,48,130);g.clip();A(sx+n[i],sy-100);g.restore();return;}
      A(sx,sy-(p.big?LIFT2[p.id]||40:p.f==='land'?52:Math.min(30,LIFT2[p.id]||24)));}
    function buildGround(){const [c,x]=mk(W*TS,HH*TS);x.translate(-LO*TS,-LO*TS);
      for(let r=LO;r<HI;r++)for(let cc=LO;cc<HI;cc++){const t=T(cc,r),f=(t==='q'?SAND:DIRT)[Math.floor(hsh(cc,r,1)*6)];x.drawImage(IMG.terrain,f[0],f[1],32,32,cc*TS,r*TS,32,32);
        const own=B6[(t==='q'?'sand-':'dirt-')+(1+Math.floor(hsh(cc,r,1)*6))];if(own)x.drawImage(own,cc*TS,r*TS);
        if(t==='"'){x.fillStyle='rgba(60,34,16,.35)';for(let j=4;j<32;j+=7)x.fillRect(cc*TS,r*TS+j,32,2);}
        if((t==='v'||t==='^')&&doorAt(PL,cc,r)){}else if(t==='v'&&window.ART&&ART.img.descent)x.drawImage(ART.img.descent,cc*TS,r*TS);else if(t==='v'){x.fillStyle='#120c0a';x.fillRect(cc*TS+4,r*TS+4,24,24);for(let j=0;j<4;j++){x.fillStyle=['#8a8276','#6e675d','#4e4840','#2e2a26'][j];x.fillRect(cc*TS+5,r*TS+6+j*5,22,4);}x.strokeStyle='#3a342c';x.strokeRect(cc*TS+4.5,r*TS+4.5,23,23);}
        if(t==='s'){for(let j=0;j<4;j++){x.fillStyle=['#a89e8e','#8a8276','#6e675d','#56504a'][j];x.fillRect(cc*TS+2,r*TS+4+j*7,28,6);}}}
      const G_=(a,b)=>kind(T(a,b))==='G';
      if(have('grass-outer','grass-inner','grass-1','grass-2','grass-3','grass-4')){autotile(x,G_,0,0,0,0,2,null,B6['grass-outer'],B6['grass-inner']);
        for(let r=LO;r<HI;r++)for(let cc=LO;cc<HI;cc++){let all=G_(cc,r);for(let dy=-1;dy<2&&all;dy++)for(let dx=-1;dx<2;dx++)if(!G_(cc+dx,r+dy))all=false;if(all)x.drawImage(B6['grass-'+(1+Math.floor(hsh(cc,r,3)*4))],cc*TS,r*TS);}}
      else autotile(x,G_,0,0,0,192,2,GRASS);
      if(PL==='s')for(const k in ZLOOK){const [zc,zr,R,col,a]=ZLOOK[k],X=(zc+.5)*TS,Y=(zr+.5)*TS,Q=(R+1.5)*TS;for(let [op,m] of [['color',1],['multiply',.6]]){const gr=x.createRadialGradient(X,Y,0,X,Y,Q);if(ART2)m=m*.42;gr.addColorStop(0,'rgba('+col+','+a*m+')');gr.addColorStop(.72,'rgba('+col+','+a*m*.9+')');gr.addColorStop(1,'rgba('+col+',0)');x.globalCompositeOperation=op;x.fillStyle=gr;x.fillRect(X-Q,Y-Q,Q*2,Q*2);}x.globalCompositeOperation='source-over';}
      if(PL==='s'&&ART2)landTurf(x,G_);
      const ownWater=have('river-47','lake-47','marsh-47');if(!ownWater)autotile(x,(a,b)=>kind(T(a,b))==='W',0,320,0,416,2,null);
      // the walls between the valley's rooms: a darker, overgrown strip
      for(let r=LO;r<HI;r++)for(let cc=LO;cc<HI;cc++)if(T(cc,r)==='#'&&!isCliff(cc,r)){x.fillStyle='rgba(40,30,12,.38)';x.fillRect(cc*TS,r*TS,TS,TS);}
      if(R16)drawCliffs(x);
      if(PL==='s'&&ART2)for(let cc=-15;cc<=-11;cc++){x.save();x.beginPath();x.rect(cc*TS,30*TS,TS,17);x.clip();ART2.ground(x,[['cinder',1]],cc,30,cc*TS,30*TS);x.restore();x.fillStyle='rgba(20,8,12,.45)';x.fillRect(cc*TS,30*TS+15,TS,3);} // the cliff behind Maudie stands lower, so its lip leaves her hood free
      // bridge planks
      for(let r=LO;r<HI;r++)for(let cc=LO;cc<HI;cc++)if(T(cc,r)==='b'&&!(ownWater&&B6['timber-bridge'])){x.fillStyle='#3a2414';x.fillRect(cc*TS+3,r*TS-4,26,40);for(let j=-4;j<36;j+=5){x.fillStyle=j%10?'#8a5a32':'#7a4c2a';x.fillRect(cc*TS+4,r*TS+j,24,4);x.fillStyle='#a8743e';x.fillRect(cc*TS+4,r*TS+j,24,1);}x.fillStyle='#5a3a20';x.fillRect(cc*TS+2,r*TS-4,2,40);x.fillRect(cc*TS+28,r*TS-4,2,40);}
      if(PL!=='s')landGround(x,T,hsh);
      return c;}
    /* ---- things standing on tiles ---- */
    const TR={orange:[128,0,96,112],orange2:[224,0,96,118],red:[128,128,96,112],red2:[224,128,96,118],yellow:[128,256,96,112],yellow2:[224,256,96,118],pine:[128,384,96,112],pine2:[224,384,96,118]};
    // Emberfall art by ChatGPT (22 Dec, Lantern Gothic, batch 1), cut to game size by Claude: px/emberfall.png
    const EF={cd:[0,34,94,94],cn:[96,34,94,94],ta:[192,29,94,99],tar:[288,29,94,99],tb:[384,22,94,106],tbg:[480,22,94,106],eb:[576,82,40,46],ef:[618,92,24,36]};let NK=0;
    const BUSH=[[0,0],[32,0],[64,0],[96,0],[128,0],[0,32],[32,32],[64,32],[96,32],[128,32]];
    const SCENIC={};RING.scenic.forEach(([c,r,n])=>SCENIC[c+','+r]=n);RING.road.forEach(([c,r,n])=>SCENIC[c+','+r]=n);
    function buildProps(){const P=[];const add=(c,r,y,f,o)=>P.push(Object.assign({c,r,y,f,t:T(c,r)},o||{}));
      for(let r=LO;r<HI;r++)for(let c=LO;c<HI;c++){const t=T(c,r),h=hsh(c,r,7),X0=c*TS,Y0=r*TS;
        const sc=PL==='s'&&SCENIC[c+','+r];if(sc){ // v0.67: the four quiet places are set by hand
          if(sc==='wall'){if(R16)continue;}else if(sc==='lamp'){if(R16){add(c,r,Y0+32,'r16',{n:'lamp'});continue;}}
          else if(sc==='statue'){add(c,r,Y0+28,'img',{im:'props',s:[96,362,32,54],st:1});continue;}else if(sc==='rock-64x64'){add(c,r,Y0+26,'img',{im:'rocks',s:[128,0,64,64]});continue;}
          else{add(c,r,Y0+28,'tree',{k:{red:'tar',gold:'tbg',pine:'pine'}[sc],fl:false});continue;}}
        if(doorAt(PL,c,r)){add(c,r,Y0+26,'land',{k:doorAt(PL,c,r).look,h});continue;}
        if(t==='k'){add(c,r,Y0+28,'land',{k:'crystal',h});continue;}
        if(PL!=='s'&&'#c'.includes(t)&&LANDS[PL].hall){if(t==='c')add(c,r,Y0+28,'land',{k:'pillar',h});continue;}
        if(ART2&&thing2(add,c,r,t,h))continue;
        switch(t){
          case 't':add(c,r,Y0+28,'tree',{k:['ta','tar','tb','tbg'][Math.floor(h*4)],fl:hsh(c,r,11)<.5,art:window.ART&&hsh(c,r,19)<.3?(hsh(c,r,20)<.5?'birch':'rowan'):null});break;
          case 'a':add(c,r,Y0+28,'tree',{k:h<.5?'tb':'ta',fl:hsh(c,r,11)<.5,apple:1});break;
          case 'p':add(c,r,Y0+28,'tree',{k:h<.5?'pine':'pine2'});break;
          case 'o':add(c,r,Y0+26,'img',{im:'rocks',s:h<.4?[128,0,64,64]:h<.7?[64,64,64,32]:[128,64,32,32]});break;
          case 'c':add(c,r,Y0+28,'img',{im:'props',s:[64,226,32,62]});break;
          case 'g':add(c,r,Y0+26,'img',{im:'props',s:[[64,96],[96,96],[128,96],[64,128],[96,128]][Math.floor(h*5)].concat([32,32])});break;
          case 'i':add(c,r,Y0+28,'img',{im:'props',s:[96,362,32,54],glow:1});break;
          case 'x':add(c,r,Y0+24,'bush',{b:[64,0],n:2});break;
          case 'u':add(c,r,Y0+26,'bush',{b:[96,32],n:3,gate:1});break;
          case 'r':add(c,r,Y0+26,'img',{im:'plants',s:h<.5?[256,32,32,32]:[288,32,32,32]});break;
          case '"':if(h<.7)add(c,r,Y0+26,'img',{im:'plants',s:[[256,32,32,32],[288,32,32,32],[320,32,32,32]][Math.floor(h*3)%3],sway:1});break;
          case 'f':add(c,r,Y0+22,'fence');break;
          case 'h':add(c,r,Y0+30,'house',{v:Math.floor(h*2)});break;
          case 'M':add(c,r,Y0+30,'mill');break;
          case 'K':add(c,r,Y0+26,'kiln');break;
          case 'G':add(c,r,Y0+30,'gate',{gate:1});break;
          case '#':{if(isCliff(c,r))break;const up=T(c,r-1),dn=T(c,r+1);
            if(dn!=='#'&&h<.55&&r>0)add(c,r,Y0+24,'tree',{k:['pine','pine2','tar','ta'][Math.floor(h*8)%4],fl:hsh(c,r,12)<.5});
            add(c,r,Y0+30,'bush',{b:BUSH[Math.floor(h*10)],n:2,wall:1});
            if(up!=='#'&&hsh(c,r,9)<.35)add(c,r,Y0+16,'img',{im:'rocks',s:[128,64,32,32]});break;}
          case '.':case 'q':if(CLEAR.has(c+','+r))break;{const z=zoneAt(c,r),l=ART2?null:ZGROW[z];if(l){const n=NODES.find(n=>n.enemy===z);if(hsh(c,r,81)<l[1]&&(z==='rust'||n.L!==PL||Math.hypot(c-n.c,r-n.r)>2)){add(c,r,Y0+26,'zone',{k:l[0],h:hsh(c,r,82)});break;}}}if(t==='q'||PL!=='s')break;if(h<.05)add(c,r,Y0+20,'img',{im:'plants',s:BUSH[Math.floor(hsh(c,r,8)*10)].concat([32,32])});else if(h<.09)add(c,r,Y0+20,'img',{im:'mush',s:[[0,96],[32,96],[64,96]][Math.floor(hsh(c,r,8)*3)].concat([32,32])});break;
        }}
      if(ART2&&LANDS[PL]&&LANDS[PL].hall)P.push({c:16,r:2,y:2*TS+8,f:'land',k:'windows',t:'#',h:0});
      return P;}
    /* topic 002: what a tile of a land shows in ChatGPT's art. true: done; false: the older drawing keeps the tile */
    function thing2(add,c,r,t,h){const Y0=r*TS,z=zoneAt(c,r),k=c+','+r;if(PL==='s'){const f=F2[k];if(f){const l=f[0].slice(0,2)==='L:',id=l?f[0].slice(2):f[0];if(id[1]===':'){const n=id.slice(2);add(c,r,Y0+27,'two',{id:zoneAt(c,r)||'corve',art:n,fl:!!f[1]});return true;}if(t==='#')add(c,r,Y0+30,'bush',{b:BUSH[Math.floor(h*10)],n:2,wall:1});add(c,r,Y0+28,'two',{id,art:l?'land/'+id+'/landmark':'feature/'+id,fl:!!f[1],dx:f[2]||0,big:1});return true;}
        if(f===0)return true;}
      if(!SMALL2[z]||LANDS[PL]&&LANDS[PL].hall)return false;const S_=SMALL2[z],low=PL==='s'&&nearBoss2(z,c,r),v=hsh(c,r,82),id=z==='nhal'?(PL==='s'?'gate2':'fields'):z,put=(n,y,o)=>{add(c,r,Y0+(y||26),'two',Object.assign({id:z==='nhal'?'fields':z,art:n,fl:hsh(c,r,83)<.5},o||{}));return true;};
      if(t==='o'){if(low){add(c,r,Y0+26,'img',{im:'rocks',s:[128,64,32,32]});return true;}if(z==='twin')return put('small/twin/slab-'+(1+Math.floor(v*4)));if(z==='nhal'&&v<.7)return put('small/nhal/glass-'+(1+Math.floor(v/.7*4)));if(z==='oruun')return put('small/oruun/eye-'+(1+Math.floor(v*4)));if(z==='gorm'&&v<.5)return put('small/gorm/root-'+(1+Math.floor(v*8)));return false;}
      if(t==='r'&&z==='hob'){if(low||v>.72)return false;return put('small/hob/wisp-'+(v<.3?2:v<.5?4:v<.62?1:3));}
      if(t!=='.'&&t!=='q'||CLEAR.has(k))return false;const l=ZGROW[z];if(hsh(c,r,81)>=l[1]*1.15||low)return false;
      let edge=false;for(const [i,j] of DIRS4)if(!passable(PL,c+i,r+j)||isW(c+i,r+j))edge=true;if(!edge&&(z==='brakka'||hsh(c,r,84)<.5))return true;
      for(const f in F2){const [a,b]=f.split(',').map(Number);if(PL==='s'&&Math.abs(a-c)<=2&&Math.abs(b-r)<=1)return true;}
      if(hsh(c,r,85)<.34)return put('land/'+z+'/prop-'+(1+Math.floor(hsh(c,r,86)*4)),26,{sm:1});return put('small/'+z+'/'+S_+'-'+(edge?1+Math.floor(v*4):v<.5?2:4));}
    const ZC={};
    function gateGone(c,r){const lay=LAY.s;return !!(lay&&lay.gated.find(q=>q.c===c&&q.r===r&&q.gone));}
    function drawProp(p,t){const sx=p.c*TS-camX,sy=p.y-camY;
      if(p.f==='land'){landThing(g,p,Math.round(sx+16),Math.round(sy),STILL?0:t);if(ART2)airOn(p,Math.round(sx+16),Math.round(sy),t);return;}
      if(p.f==='two'){const x=Math.round(sx+16+(p.dx||0)),y=Math.round(sy+2);if(p.big||p.id==='twin'||p.id==='silk'){g.fillStyle='rgba(12,8,14,.28)';g.beginPath();g.ellipse(x,y-2,p.big?L2S[p.art][2]*.32:15,p.big?6:3,0,0,7);g.fill();}ART2.spr(g,p.art,x,y,0,true,0,1,p.fl);if(!p.sm)airOn(p,x,y,t);return;}
      if(p.f==='zone'){zoneThing(g,p.k,sx+16,sy,p.h,t);return;}
      if(p.f==='tree'&&p.z===undefined)p.z=zoneAt(p.c,p.r);if(p.f==='tree'&&ART2&&SMALL2[p.z]&&!p.raw&&!p.apple){const n=p.k[0]==='p'?2:hsh(p.c,p.r,303)<.75?1:2;ART2.spr(g,'land/'+p.z+'/tree-'+n,sx+16+(STILL?0:Math.sin(t*1.2+p.c*.7)*.6),sy+4,0,true,0,1,hsh(p.c,p.r,11)<.5);return;}
      if(p.f==='tree'&&ZTREE[p.z]&&!p.raw&&B8['pine-1']&&(!p.art||window.ART&&ART.img[p.art])){const key=[p.z,p.k,p.art||'',p.fl?1:0].join();let im=ZC[key];if(!im){const [c,x]=mk(160,176),G=g,X=camX,Y=camY;g=x;camX=p.c*TS-64;camY=p.y-160;drawProp(Object.assign({},p,{raw:1,apple:0}),0);g=G;camX=X;camY=Y;const z=ZTREE[p.z];x.globalCompositeOperation='source-atop';x.fillStyle='rgba('+z[0]+','+z[1]+')';x.fillRect(0,0,160,176);im=ZC[key]=c;}g.drawImage(im,Math.round(sx-64+Math.sin(t*1.2+p.c*.7)*.6),Math.round(sy-160));return;}
      if(scenery(p,sx,sy,t))return;
      switch(p.f){
        case 'tree':{const sw=Math.sin(t*1.2+p.c*.7)*.6;const ni=p.art&&window.ART&&ART.img[p.art];if(ni){g.drawImage(ni,Math.round(sx+16-48+sw),Math.round(sy+4-112));break;}if(EF[p.k]){const e=EF[p.k];efDraw(e,sx+16+sw,sy+4,p.fl);}else{const s=TR[p.k];g.drawImage(IMG.trees,s[0],s[1],s[2],s[3],Math.round(sx+16-48+sw),Math.round(sy-s[3]+6),s[2],s[3]);}
          if(p.apple){g.fillStyle='#d8301c';for(let n=0;n<5;n++)g.fillRect(Math.round(sx+16-28+hsh(p.c,p.r,n)*56),Math.round(sy-90+hsh(p.r,p.c,n)*50),2,2);}break;}
        case 'img':{const s=p.s,sw=p.sway?Math.round(Math.sin(t*1.6+p.c)*1):0;g.drawImage(IMG[p.im],s[0],s[1],s[2],s[3],Math.round(sx+16-s[2]/2)+sw,Math.round(sy-s[3]+4),s[2],s[3]);break;}
        case 'bush':{if(p.gate&&gateGone(p.c,p.r))break;for(let n=0;n<p.n;n++){const b=p.wall?BUSH[Math.floor(hsh(p.c,p.r,20+n)*10)]:p.b;g.drawImage(IMG.plants,b[0],b[1],32,32,Math.round(sx-6+n*(p.n>2?10:14)+hsh(p.c,p.r,n)*4),Math.round(sy-30+(n%2)*3),32,32);}break;}
        case 'r16':{const s=S16[p.n];if(p.n==='lamp'&&p.c===-15&&p.r===13&&pa('place/landing/lamp')){pd('place/landing/lamp',...foot('place/landing/lamp',-15,13),t,{f:landingLit()&&NK>0?1:0});break;}if(R16)r16(g,p.n,sx+16-s[2]/2,sy-s[3]);break;}
        case 'fence':{g.fillStyle='#4a2e18';g.fillRect(sx,sy-12,32,3);g.fillRect(sx,sy-5,32,3);for(let i=2;i<32;i+=10){g.fillStyle='#3a2212';g.fillRect(sx+i,sy-16,4,16);g.fillStyle='#8a5a32';g.fillRect(sx+i,sy-16,3,14);}g.fillStyle='#a87240';g.fillRect(sx,sy-12,32,1);break;}
        case 'house':{if(P19){building(HOLD[p.c+','+p.r]||'blue',2,sx+16,sy+2,hsh(p.c,p.r,80));break;}cottage(sx+16,sy+2,p.v);chimney(sx+16,sy+2,p.v,hsh(p.c,p.r,80));break;}
        case 'mill':{g.drawImage(IMG.houses,176,0,128,112,Math.round(sx+16-64),Math.round(sy-110),128,112);const cx=sx+16+38,cy=sy-92,a=t*.8;g.strokeStyle='#3a2414';g.lineWidth=3;for(let k=0;k<4;k++){const b=a+k*Math.PI/2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(b)*30,cy+Math.sin(b)*30);g.stroke();}g.fillStyle='#d8c8a8';for(let k=0;k<4;k++){const b=a+k*Math.PI/2;g.save();g.translate(cx,cy);g.rotate(b);g.fillRect(8,-5,22,6);g.restore();}g.fillStyle='#2a1a10';g.fillRect(cx-2,cy-2,4,4);break;}
        case 'kiln':{g.drawImage(IMG.rocks,64,64,64,32,Math.round(sx-16),Math.round(sy-26),64,32);fire(sx+16,sy-6,t);break;}
        case 'gate':{if(gateGone(p.c,p.r))break;g.drawImage(IMG.props,64,226,32,62,Math.round(sx-14),Math.round(sy-60),32,62);g.drawImage(IMG.props,64,226,32,62,Math.round(sx+14),Math.round(sy-60),32,62);g.fillStyle='#2a2a30';for(let i=4;i<30;i+=5)g.fillRect(sx+i,sy-44,2,40);g.fillStyle='#5a5a66';g.fillRect(sx+2,sy-46,28,3);g.fillRect(sx+2,sy-24,28,2);break;}
      }}
    function efDraw(e,cx,by,flip){const x=Math.round(cx-e[2]/2),y=Math.round(by-e[3]);if(flip){g.save();g.translate(x+e[2],y);g.scale(-1,1);g.drawImage(IMG.emberfall,e[0],e[1],e[2],e[3],0,0,e[2],e[3]);g.restore();}else g.drawImage(IMG.emberfall,e[0],e[1],e[2],e[3],x,y,e[2],e[3]);}
    function cottage(cx,by,flip){efDraw(EF.cd,cx,by,flip);const lit=homesLit()?NK:0;if(lit>0){const a=g.globalAlpha;g.globalAlpha=a*Math.min(1,lit*1.4);efDraw(EF.cn,cx,by,flip);g.globalAlpha=a;}}
    function fire(x,y,t){const f=Math.floor(t*10+x)%5;g.drawImage(IMG.props,f*32,296,32,60,Math.round(x-16),Math.round(y-52),32,60);}
    /* ---- batch 19B (ChatGPT): Emberfall's houses, one sheet px/b19b.png, a row for each building: abandoned, under repair, restored by day, then the same three by night.
       Who lives where (no rule reads this): the five old houses belong to people the village already has; the eight plots of HOMEAT are empty houses until their family
       comes home, and the next one stands in scaffolding as soon as Emberfall has room for it (homeCap). Benna's smithy is cold until the Forge is built.
       CHIM: where the smoke leaves (null: none), LAMP: the work lantern. The watermill is in the sheet and waits for a place by the water (the director). ---- */
    let P19=null;if(!window.NOFX){const i=new Image();i.onload=()=>{P19=i;};i.src=SRC('b19b','px/b19b.png');}
    const HROW={blacksmith:0,inn:1,herbalist:2,carpenter:3,bakery:4,chapel:5,watermill:6,rose:7,thatch:8,blue:9};
    const CHIM={blacksmith:[73,6],inn:[24,9],carpenter:[23,13],bakery:[74,11],watermill:[66,15],rose:[77,3],thatch:[76,12],blue:[21,12]};
    const LAMP={blacksmith:51,inn:53,herbalist:58,carpenter:57,bakery:59,chapel:57,watermill:47,rose:58,thatch:58,blue:57};
    const HOLD={'-3,37':'chapel','-4,40':'herbalist','6,41':'bakery','-7,45':'blue','8,46':'carpenter'},HFAM=['rose','thatch','thatch','rose','blue','rose','rose','thatch']; // the village chapel, Wenna, Pell, a dwelling, Old Bram; then the families in the order they come home. The house on the square itself, where you rest, is the inn
    const hStage=i=>i<homes()?2:i<homeCap()?1:0;
    const homeOf=m=>m.userData.bk==='forge'?['blacksmith',bld('forge')?2:0]:m.userData.hi===undefined?['inn',2]:[HFAM[m.userData.hi]||'blue',hStage(m.userData.hi)];
    function building(id,st,cx,by,seed){const x=Math.round(cx-48),y=Math.round(by-96),sy=HROW[id]*96,put=k=>g.drawImage(P19,(st+k)*96,sy,96,96,x,y,96,96);put(0);
      const n=st===2&&!homesLit()?0:Math.min(1,1.4*NK);if(n>0){const a=g.globalAlpha;g.globalAlpha=a*n;put(3);g.globalAlpha=a;}
      const c=CHIM[id];if(st===2&&c&&homesLit()&&amb&&!noSmoke&&seed<=.6&&cx>-60&&cx<BW+60){const a=g.globalAlpha;g.globalAlpha=a*(.9-.45*NK);for(const h of STILL?[0]:[0,0,.5,.5])ambDraw('smoke',x+c[0]-16,y+c[1]-44,clock,seed+h);g.globalAlpha=a;}}
    /* its light on the ground at night: windows when lived in, one lantern while they build, nothing in a ruin */
    function houseGlow(id,st,cx,by,k,nk){if(st===2){if(homesLit())glow(lg,cx,by-26,66,'255,180,90',.55*Math.min(1,nk)*k);}else if(st===1)glow(lg,cx-48+LAMP[id],by-24,34,'255,180,90',.6*Math.min(1,nk)*k);}
    /* ---- the hero: LPC sheets, 64 px frames, rows up/left/down/right ---- */
    const H={x:0,y:0,dir:2,walkT:0,act:-1,hurt:0,tip:null,dust:0};window.__PXH=H; // window hook: screenshot scripts turn the hero
    const ACT={ranged:{anim:'shoot',n:13,d:.62},melee:{anim:'slash',n:6,d:.36},magic:{anim:'spellcast',n:7,d:.5}};
    const CLS={melee:'warrior',ranged:'ranger',magic:'mage'},WDEF={melee:'axe',ranged:'bow',magic:'staff'};
    const HERO_SCALE=.8; // the director: at 1.0 the hero looked too big beside the villagers and cottage doors
    const LZ={};function lz(n){let o=LZ[n];if(!o){o=LZ[n]={img:new Image(),ok:false};o.img.onload=()=>{o.ok=true;};o.img.src=SRC(n[0]==='h'?'weapon/'+n.slice(2):n[0]==='b'?'hero/'+n.slice(2).replace(/_/g,'/'):n,'px/'+n+'.png');}return o.ok?o.img:null;}
    /* where the hand is in each frame: with a drawing from the art list, with the male Warrior's own sheets, else the shared table */
    const heroSex=()=>S.look&&S.look.sex==='f'?'f':'m',heroSlot=a=>SLOT('hero/'+S.cls+'/'+heroSex()+'/'+a);
    function handsOf(a){const e=heroSlot(a);return e?e.hands||null:S.cls==='warrior'&&heroSex()==='m'&&B6['warrior-m-'+a]&&B6_HAND[a]||null;}
    /* The hero is a body sheet (px/b_<class>_<sex>_<anim>.png, 64 px frames, rows up/left/down/right) plus ONE drawing of the weapon in
       hand (px/h_<WPN id>.png, pointing straight up). The weapon is posed here in code: where the hand is in each frame, and the angle
       (degrees clockwise from straight up). A new weapon needs only its drawing; until then it borrows its style's: axe, bow, staff. */
    const mir=a=>a.map(([x,y])=>[64-x,y]);
    const SIDE=[[38,47],[34,47],[35,47],[38,47],[41,47],[44,47],[43,47],[40,47],[38,47]],
          FRONT=[[43,46],[43,46],[43,45],[43,44],[43,45],[43,46],[43,47],[43,48],[43,47]];
    const BOWL=[[39,46],[31,44],[23,43],[17,42],[15,35],[15,35],[15,35],[15,35],[15,35],[15,35],[15,35],[15,35],[17,37]],
          CASTL=[[38,46],[25,43],[23,42],[25,43],[20,40],[18,32],[24,42]],
          CASTF=[[43,46],[38,44],[36,43],[44,43],[51,36],[51,30],[44,43]];
    const HAND={walk:[FRONT,SIDE,FRONT,mir(SIDE)],
      slash:[[[43,46],[45,42],[43,42],[42,40],[51,32],[53,36]],[[38,46],[18,46],[19,45],[16,43],[12,34],[13,34]],[[43,46],[39,45],[32,45],[42,45],[51,42],[53,39]],[[26,46],[46,46],[45,45],[48,43],[52,34],[51,34]]],
      shoot:[[[43,46],[40,42],[34,36],...Array(10).fill([32,34])],BOWL,[[43,46],[38,44],[32,43],...Array(10).fill([30,43])],mir(BOWL)],
      spellcast:[CASTF,CASTL,CASTF,mir(CASTL)]};
    const REST={melee:[28,38,28,-38],ranged:[14,18,14,-18],magic:[6,14,6,-14]};
    const SWING={melee:[[10,-55,-40,0,55,85],[-10,-135,-112,-85,-38,-12],[20,-115,-155,160,112,62],[10,135,112,85,38,12]],
      ranged:[[14,60,90,90,90,90,90,90,90,90,90,90,90],Array(13).fill(0),[14,-50,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90],Array(13).fill(0)],
      magic:[[6,0,-8,14,28,14,6],[14,-8,-16,-22,-48,-12,-10],[6,-10,-14,16,34,16,6],[-14,8,16,22,48,12,10]]};
    const GRIP={axe:.8,felling:.8,hammer:.8,maul:.78,bow:.5,recurve:.5,longbow:.5,sling:.1,wand:.72,kilnrod:.72,rainwand:.72,staff:.66};
    const GLOW={wand:'255,150,60',kilnrod:'255,110,40',rainwand:'110,185,255',staff:'prism'};
    const turn=(a,b,u)=>a+(((b-a+540)%360)-180)*u;
    function weapon(st){const id=S.wield&&S.wield[st],own=id&&WPN[id]&&WPN[id].style===st?id:WDEF[st],im=lz('h_'+own);
      return im?{id:own,im}:{id:WDEF[st],im:lz('h_'+WDEF[st])};}
    /* hand and angle at animation position p (whole frames; the fraction turns the weapon smoothly between them) */
    function pose(st,anim,row,p){const hands=(handsOf(anim)||HAND[anim])[row],i=Math.max(0,Math.min(hands.length-1,p|0)),j=Math.min(hands.length-1,i+1),u=Math.max(0,Math.min(1,p-i));
      const A=anim==='walk'?null:SWING[st][row];return {x:hands[i][0],y:hands[i][1],a:A?turn(A[i],A[j],u):REST[st][row]};}
    function held(W,P,ox,oy,flip,k){const g_=GRIP[W.id]||.7,len=W.im.height,a=P.a*Math.PI/180,x=ox+P.x*k,y=oy+P.y*k;
      g.save();g.translate(x,y);g.rotate(a);g.scale(flip?-k:k,k);g.drawImage(W.im,-W.im.width/2,-len*g_);g.restore();
      return {x:x+Math.sin(a)*len*g_*k,y:y-Math.cos(a)*len*g_*k};}
    function trail(st,row,p,ox,oy,k,len){const pts=[];for(let q=Math.max(1,p-1.6);q<=p;q+=.2){const P=pose(st,'slash',row,q),a=P.a*Math.PI/180;pts.push([ox+(P.x+Math.sin(a)*len)*k,oy+(P.y-Math.cos(a)*len)*k]);}
      g.lineCap='round';for(let i=1;i<pts.length;i++){const u=i/pts.length;g.strokeStyle=`rgba(255,244,214,${(u*.7).toFixed(2)})`;g.lineWidth=1+u*3;g.beginPath();g.moveTo(pts[i-1][0],pts[i-1][1]);g.lineTo(pts[i][0],pts[i][1]);g.stroke();}g.lineWidth=1;g.lineCap='butt';}
    function nock(x,y,row){const v=[[0,-1],[-1,0],[0,1],[1,0]][row];g.fillStyle='#6b4a2a';for(let i=-4;i<9;i++)g.fillRect(Math.round(x+v[0]*i),Math.round(y+v[1]*i),1,1);
      g.fillStyle='#e8e8f0';g.fillRect(Math.round(x+v[0]*9-1),Math.round(y+v[1]*9-1),3,3);}
    /* batch 25B: Vanish, Flame cut and Three seals each have a picture sequence of their own, weapon and smoke, fire or arrows included: 8 frames of 128 x 128, played once.
       Vanish: gone at frame 3, and there again behind the foe; the other two strike at frames 4 and 5 */
    const SIG={n:null,t:0,look:null},SIGMS={vanish:82,flame:84,seals:84};
    function sigStart(n){const l=look25();if(!l||!sheet25('b')||{vanish:'rogue',flame:'battlemage',seals:'sentinel'}[n]!==l)return;SIG.n=n;SIG.t=0;SIG.look=l;H.act=-1;const F=foeMesh&&foeMesh();if(F)sigFace(F);}
    function sigFace(F){const dx=F.userData.base.x*TS-H.x,dy=(F.userData.base.z+.1)*TS-H.y;H.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:3):(dy<0?0:2);}
    function sigDraw(sx,sy,dt,hu,ghost){if(!SIG.n)return false;if(hu.die>0){SIG.n=null;return false;}const im=sheet25('b'),R=B25['hero/'+SIG.look+'/'+sex25()+'/sig'],f=Math.floor(SIG.t*1000/SIGMS[SIG.n]);if(f>7||!im||!R){SIG.n=null;H.act=-1;return false;}
      if(!ghost)SIG.t+=dt;const k=HERO_SCALE,x=Math.round(sx-64*k),y=Math.round(sy-90*k),z=Math.round(128*k);g.drawImage(im,R[0]+f*128,R[1]+H.dir*128,128,128,x,y,z,z);
      if(!ghost){if(H.hurt>0){tint(im,R[0]+f*128,R[1]+H.dir*128,128,'#ff3a2a');g.globalAlpha=Math.min(1,H.hurt*2);g.drawImage(tc,0,0,128,128,x,y,z,z);g.globalAlpha=1;}H.hurt=Math.max(0,H.hurt-dt);H.tip=null;}return true;}
    function heroDraw(t,dt,hu,ghost){const st=S.style||'melee';let sx=H.x-camX,sy=H.y-camY;if(ghost)dt=0;
      if(!ghost){g.fillStyle='rgba(16,8,12,.4)';g.beginPath();g.ellipse(sx,sy,11,4,0,0,7);g.fill();}
      if(sigDraw(sx,sy,dt,hu,ghost))return;
      const cls=['warrior','ranger','mage'].includes(S.cls)?S.cls:CLS[st],sex=S.look&&S.look.sex==='f'?'f':'m';
      let anim='walk',fr=0,p=0,row=H.dir;
      if(hu.die>0){anim='hurt';fr=Math.min(5,Math.floor(hu.die*8));row=0;}
      else if(H.act>=0){const A=ACT[st];anim=A.anim;p=Math.min(A.n-.01,H.act/A.d*A.n);fr=p|0;
        if(st==='melee'){const lunge=Math.sin(Math.PI*Math.min(1,H.act/A.d))*5,v=[[0,-1],[-1,0],[0,1],[1,0]][row];sx+=v[0]*lunge;sy+=v[1]*lunge;}
        H.act+=dt;if(H.act>=A.d&&!ghost)H.act=-1;}
      else{fr=H.walkT>0?1+Math.floor(t*11)%8:0;p=fr;
        if(!ghost&&H.walkT>0&&(H.dust-=dt)<=0){H.dust=.16;ps.push({x:H.x+(Math.random()-.5)*8,y:H.y,vx:(Math.random()-.5)*14,vy:-12,c:'#c8ac84',life:.35,age:0,s:2});}}
      const l25=look25(),mix=l25&&sheet25('b')?B25['hero/'+l25+'/'+sex+'/'+anim]:null,bx=mix?mix[0]:0,by=mix?mix[1]:0;
      const own=!mix&&cls==='warrior'&&sex==='m'&&!heroSlot(anim)&&B6['warrior-m-'+anim],hands_=mix?HANDS25[anim]:handsOf(anim);
      const body=mix?sheet25('b'):own||lz('b_'+cls+'_'+sex+'_'+anim);if(!body)return;
      const k=HERO_SCALE,ox=sx-32*k,oy=sy-58*k,W=anim==='hurt'?null:weapon(st),P=W&&W.im&&pose(st,anim,row,p);
      let behind_=row===0;if(P&&hands_){const h=hands_[row],a=h[Math.max(0,Math.min(h.length-1,p|0))];P.x=a[0];P.y=a[1];behind_=!!a[2];}
      const flip=W&&(st==='ranged'?row===3:row===1),behind=behind_;let tip=null;
      if(P&&behind)tip=held(W,P,ox,oy,flip,k);
      g.drawImage(body,bx+fr*64,by+(anim==='hurt'?0:row)*64,64,64,Math.round(ox),Math.round(oy),Math.round(64*k),Math.round(64*k));
      if(!ghost&&(hu.white>0||H.hurt>0)){tint(body,bx+fr*64,by+(anim==='hurt'?0:row)*64,64,H.hurt>0?'#ff3a2a':'#ffffff');g.globalAlpha=Math.min(1,Math.max(hu.white,H.hurt*2));g.drawImage(tc,0,0,64,64,Math.round(ox),Math.round(oy),Math.round(64*k),Math.round(64*k));g.globalAlpha=1;}
      if(P&&!behind)tip=held(W,P,ox,oy,flip,k);
      if(ghost)return;
      H.hurt=Math.max(0,H.hurt-dt);H.tip=null;
      if(anim==='slash'&&p>=1&&W.im)trail(st,row,p,ox,oy,k,W.im.height*(GRIP[W.id]||.7));
      if(anim==='shoot'&&P&&W.id!=='sling'&&fr>=4&&fr<=8)nock(ox+P.x*k,oy+P.y*k,row);
      const c=tip&&GLOW[W.id];if(c){const col=c==='prism'?['140,210,240','220,132,230','255,255,255'][Math.floor(t*3)%3]:c,cast=anim==='spellcast';
        H.tip={x:tip.x+camX,y:tip.y+camY,col};g.globalCompositeOperation='lighter';glow(g,tip.x,tip.y,(cast?16:7)+Math.sin(t*9),col,cast?.9:.55);g.globalCompositeOperation='source-over';
        if(Math.random()<dt*(cast?30:3))ps.push({x:H.tip.x,y:H.tip.y,vx:(Math.random()-.5)*26,vy:-22,c:'rgb('+col+')',life:.45,age:0,s:1});}}
    function tint(img,sx,sy,sz,col){tx.clearRect(0,0,192,192);tx.globalCompositeOperation='source-over';tx.drawImage(img,sx,sy,sz,sz,0,0,sz,sz);tx.globalCompositeOperation='source-in';tx.fillStyle=col;tx.fillRect(0,0,sz,sz);tx.globalCompositeOperation='source-over';}
    /* ---- every other figure: the 3D view's cards, drawn flat at their place ---- */
    // v0.50 (readable play): in a fight on the map, any other figure standing over the foe (Vessa's tall figure by Emberfall hid the monster you fight) is drawn faint
    function near(m,F){const a=m.userData.base,b=F.userData.base;return Math.abs(a.x-b.x)<1.6&&a.z-b.z>-.5&&a.z-b.z<2.6;}
    function cardDraw(m,yRef,ghost){const u=m.userData,im=m.material.map&&m.material.map.image;if(!im)return;const ga=g.globalAlpha;
      if(u.mk&&LANDMARK[u.mk]&&stand(LANDMARK[u.mk],u.base.x*TS-camX,(u.base.z+.1)*TS-camY))return;
      if(u.kind==='oruun'&&body19()){oruunDraw(m,ghost);return;}const n19=small19(m);if(n19>=0){smallDraw(m,n19);return;} // batches 19 and 19A
      const sz=u.size,k=sz>=2.2?2:sz>=1.45?1.5:1,w=im.art||32*k,h=w*Math.max(.04,m.scale.y),flip=m.scale.x<0; // im.art: ChatGPT art
      const x=m.position.x*TS-camX,y=(u.base.z+.1)*TS-camY,lift=Math.max(0,(m.position.y-u.base.y))*TS;
      if(!ghost&&m.userData.sh&&m.userData.sh.visible){g.fillStyle='rgba(16,8,12,.35)';g.beginPath();g.ellipse(u.base.x*TS-camX,y,w*.32,3.5,0,0,7);g.fill();}
      g.save();g.translate(Math.round(x),Math.round(y-lift));if(flip)g.scale(-1,1);if(m.rotation.z)g.rotate(-m.rotation.z*(flip?-1:1));
      if(m.material.transparent&&m.material.opacity<1)g.globalAlpha=ga*m.material.opacity;
      if(im.npc){const d=m.userData,now=clock;let mx=m.position.x-(d.lx??m.position.x),mz=m.position.z-(d.lz??m.position.z);d.lx=m.position.x;d.lz=m.position.z;
        if(Math.hypot(mx,mz)>.004){d.dir=Math.abs(mx)>Math.abs(mz)?(mx<0?1:3):(mz<0?0:2);d.mv=now+.18;}
        else if(!(d.mv>now)){const dx=H.x-u.base.x*TS,dy=H.y-(u.base.z+.1)*TS;d.dir=Math.hypot(dx,dy)<TS*1.7&&Math.hypot(dx,dy)>4?(Math.abs(dx)>Math.abs(dy)?(dx<0?1:3):(dy<0?0:2)):2;}
        const bob=d.mv>now&&Math.floor(now*7)%2?1:0;if(flip)g.scale(-1,1);
        const still_=!(d.mv>now)&&im.idle,walk_=d.mv>now&&im.walk,sheet=still_?im.idle:walk_?im.walk:im.npc,sx=still_?idleCol(now+(m.id*.377)%2.88)*64:walk_?(1+Math.floor(now/.125+m.id)%8)*64:0,sy=(d.dir??2)*64; // batch 05: each on their own beat
        g.drawImage(sheet,sx,sy,64,64,-32,-60-(walk_?0:bob),64,64);
        if(!ghost&&u.white>0){tint(sheet,sx,sy,64,'#ffffff');g.globalAlpha=.9;g.drawImage(tc,0,0,64,64,-32,-60-(walk_?0:bob),64,64);}
        g.restore();g.globalAlpha=ga;return;}
      const af=animFrame(m),strip=im.frames,src=af?af.img:strip||im,sw=af?af.cell:strip?64:im.width,sh=af?af.cell:strip?64:im.height,sx=af?af.i*af.cell:strip?(Math.floor(clock/.12+m.id%4)%4)*64:0; // 120 ms a frame, each moth on its own beat
      g.drawImage(src,sx,0,sw,sh,-w/2,-h,w,h);
      const c=m.material.color;if(!ghost&&(c.g<.95||u.white>0)){tint(src,sx,0,sw,u.white>0?'#ffffff':'#ff3020');g.globalAlpha=u.white>0?.9:Math.min(.8,1-c.g);g.drawImage(tc,0,0,sw,sh,-w/2,-h,w,h);}
      g.restore();g.globalAlpha=ga;}
    function beaconDraw(i,m,t){const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY,lit=!!(S.lit&&S.lit[i]);
      const basin=window.ART&&ART.img.basin;if(basin)g.drawImage(basin,Math.round(x-20),Math.round(y+2-46));else efDraw(EF.eb,x,y+2,false);
      if(lit){const f=Math.floor(t*9+i)%4,e=EF.ef;g.drawImage(IMG.emberfall,e[0]+f*24,e[1],24,36,Math.round(x-12),Math.round(y-36-26-(basin?12:0)),24,36);}} // ChatGPT art: foot 38 px above the base, in the bowl
    function houseCard(m){if(P19){const [id,st]=homeOf(m);building(id,st,m.position.x*TS-camX,(m.userData.base.z+.1)*TS-camY+4,hsh(Math.round(m.userData.base.x),Math.round(m.userData.base.z),80));return;}
      const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY;const fl=hsh(Math.round(m.userData.base.x),Math.round(m.userData.base.z),5)<.5;cottage(x,y+4,fl);chimney(x,y+4,fl,hsh(Math.round(m.userData.base.x),Math.round(m.userData.base.z),80));}
    /* ---- fight effects (same events as the 3D view: run(f)) ---- */
    let ps=[],projs=[],arcs=[],shake=0,flash=0,rings=[],charge=0,pinT=0; // v0.40: rings = shock rings on the ground (the Warrior's Heavy), charge = its wind-up glow
    const COL={arrow:['#e8e0d0','#8a5a2a'],stone:['#8a8680','#c8c4bc'],fire:['#fff0a0','#ffb040','#ff6a20','#c02a10'],water:['#7fc8d8','#cfe4f0','#5a96cc'],air:['#ffffff','#c8e8ff','#fff6c0'],earth:['#a89878','#7a6a52'],silk:['#f0f0e8','#d8d8d0'],dream:['#dc84e6','#ff8af0','#ffffff'],prism:['#8ad0f0','#dc84e6','#ffffff'],magic:['#fff0a0','#ffb040','#ff6a20']};
    function burst(x,y,n,cols,sp){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.8);ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,c:cols[i%cols.length],life:.3+Math.random()*.4,age:0,s:Math.random()<.3?2:1});}}
    /* ---- v0.58, batch 13 (ChatGPT): 45 drawn fight effects in one sheet, px/fx13.png (packed by tools/fxatlas.py from art/source/batch-13).
       id: [x, y, frame width, height, frames, ms a frame, anchor x, anchor y]. If the sheet does not load, the older sparks and rings stay. ---- */
    const FX13={"burst":[0,0,176,96,8,68,88,48],"storm":[0,96,64,96,8,48,32,69],"burn":[512,96,64,64,8,70,32,32],"crack":[0,192,64,64,8,70,32,32],"douse":[512,192,64,64,8,70,32,32],"echo":[0,256,64,64,8,70,32,32],"frenzy":[512,256,64,64,8,70,32,32],"rootdrag":[0,320,64,64,8,70,32,47],"shatter":[512,320,64,64,8,70,32,32],"sleep":[0,384,64,64,8,70,32,32],"stun":[512,384,64,64,8,70,32,32],"woven":[0,448,64,64,8,70,32,47],"burstup":[512,448,64,64,6,56,32,50],"heavyup":[896,448,64,64,6,62,32,50],"pinup":[0,512,64,64,6,50,32,50],"darts":[384,512,64,48,6,56,32,24],"miss":[768,512,64,48,6,56,32,24],"perch":[0,576,64,48,6,56,32,24],"shadowstep":[384,576,64,48,6,56,32,24],"stagger":[768,576,64,48,6,56,32,24],"aim":[0,624,48,48,6,75,24,24],"bare":[288,624,48,48,6,75,24,24],"block":[576,624,48,48,6,46,24,24],"burst-splash":[864,624,48,48,6,66,24,29],"colours":[0,672,48,48,6,65,24,24],"cut":[288,672,48,48,6,65,24,24],"forge":[576,672,48,48,6,75,24,24],"guard":[864,672,48,48,6,75,24,24],"guardbreak":[0,720,48,48,6,75,24,24],"heal":[288,720,48,48,6,75,24,24],"held":[576,720,48,48,6,75,24,24],"mirror":[864,720,48,48,6,75,24,24],"opening":[0,768,48,48,6,75,24,24],"plant":[288,768,48,48,6,75,24,24],"shield":[576,768,48,48,6,75,24,24],"sigil":[864,768,48,48,6,75,24,24],"stand":[0,816,48,48,6,75,24,24],"thorns":[288,816,48,48,6,75,24,24],"web":[576,816,48,48,6,75,24,24],"pinned":[864,816,64,40,6,65,32,23],"foresee":[0,864,48,32,8,90,24,16],"offbal":[384,864,56,32,5,50,28,16],"pin":[664,864,32,32,1,0,16,32],"reels":[696,864,48,24,8,85,24,12],"burst-preview":[1080,864,40,24,8,125,20,12]};
    let fx13=null,strips=[];if(!window.NOFX){const i=new Image();i.onload=()=>{fx13=i;};i.src=SRC('fx13','px/fx13.png');}
    const FLANK=['guard','block','guardbreak','heal','web','thorns','plant','stand','shield','aim','opening','mirror','sigil','forge','bare','held','cut','colours'],OVER=['reels','foresee','stun','sleep'],FEET=['heavyup','pinup','burstup','pinned','offbal','storm'];
    function strip13(id,x,y,o){if(fx13&&FX13[id])strips.push(Object.assign({id,x,y,t:0},o||{}));}
    function foeTall(){if(body19())return 160;const F=foeMesh(),im=F&&F.material.map&&F.material.map.image,z=F?F.userData.size:1;return im&&im.art||32*(z>=2.2?2:z>=1.45?1.5:1);}
    function ev13(f){const id=f.type==='mark'?f.val:f.type;if(!fx13||!FX13[id]||id==='pin'||id==='heal'&&f.val===0)return;
      const F=fpos(),me=f.who!=='foe',tall=me?52:foeTall(),x=me?H.x:F[0],y=me?H.y:F[1],side=(F[0]>=H.x?1:-1)*(me?1:-1);
      if(id==='burst'){strip13(id,F[0],F[1]-4);for(const [c,r] of f.at||[])strip13('burst-splash',(c+.5)*TS,(r+.6)*TS,{t:-.12});return;}
      if(['shatter','woven','rootdrag'].includes(id)&&Array.isArray(f.val)){strip13(id,(f.val[0]+.5)*TS,(f.val[1]+(id==='shatter'?.3:.9))*TS);return;}
      if(FLANK.includes(id))strip13(id,x+side*(me?21:Math.min(34,tall*.36)),y-tall*.62,{w:f.who});
      else if(OVER.includes(id))strip13(id,x,y-tall+(me?-4:8),{w:f.who});
      else if(FEET.includes(id))strip13(id,x,y,{w:f.who});
      else strip13(id,x,y-tall*.5,{w:f.who});}
    function draw13(dt,under){if(!fx13)return; // rings on the ground go under the figures, everything else over them
      for(const e of strips){const A=FX13[e.id],low=['burst-splash','offbal','pinned'].includes(e.id);if(low!==under)continue;e.t+=dt;if(e.t<0)continue;
        const i=Math.floor(e.t*1000/A[5]);if(i>=A[4]){e.done=true;continue;}
        g.drawImage(fx13,A[0]+i*A[2],A[1],A[2],A[3],Math.round(e.x-camX-A[6]),Math.round(e.y-camY-A[7]),A[2],A[3]);}
      if(!under)strips=strips.filter(e=>!e.done);}
    function pinMark(a){g.globalAlpha=a;const F=fpos(),x=Math.round(F[0]-camX+9),y=Math.round(F[1]-camY+2),im=window.ART&&ART.img['slot:fx/pin'];if(fx13&&!im){const A=FX13.pin;g.drawImage(fx13,A[0],A[1],A[2],A[3],x-A[6],y-A[7],A[2],A[3]);g.globalAlpha=1;return;} // art slot fx/pin (at most 32x32, foot of the shaft at the bottom middle)
      if(im){g.drawImage(im,x-(im.width>>1),y-im.height);g.globalAlpha=1;return;}
      const cx=x-9,pu=.5+.5*Math.sin(clock*8);g.strokeStyle=`rgba(154,224,112,${(.55+.45*pu).toFixed(2)})`;g.lineWidth=2;g.beginPath();g.ellipse(cx,y-1,15+pu*2,6+pu,0,0,7);g.stroke(); // a green ring round its feet: it cannot step
      g.fillStyle='rgba(20,14,8,.6)';g.beginPath();g.ellipse(x,y,7,3,0,0,7);g.fill();
      g.strokeStyle='#2a1c10';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y-22);g.stroke();g.strokeStyle='#d8b878';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y-22);g.stroke();
      g.fillStyle='#f0e8d8';g.fillRect(x+7,y-27,3,6);g.fillRect(x+11,y-26,3,6);g.fillStyle='#9ae070';g.fillRect(x+9,y-22,2,3);g.lineWidth=1;g.globalAlpha=1;}
    function fpos(){const F=foeMesh();return F?[F.userData.base.x*TS,(F.userData.base.z+.1)*TS,F.userData.size]:[H.x,H.y,1];}
    /* v0.61: Oruun's weaves on the floor. The demigods themselves are never shown here (the director, 23 Dec) */
    let bolts=[];
    function drawWeave(t,dt){const o=S.c&&S.c.omen;
      if(!o||o.k!=='god')return;
      for(const p of o.parts){const pool=(p.k==='flood'||p.k==='spill')&&featOf('hob','pool');
        if(p.k==='lull'){for(const q of p.quiet||[]){if(featOf('oruun','quiet-star')){g.globalCompositeOperation='lighter';glow(g,q[0]*TS+16-camX,q[1]*TS+16-camY,24,'255,220,130',.35);g.globalCompositeOperation='source-over';dreamTile('quiet-star',q[0]*TS-camX,q[1]*TS-camY,t,q[0]);continue;}const x=q[0]*TS+16-camX,y=q[1]*TS+17-camY,pu=.6+.4*Math.sin(t*4+q[0]);g.globalCompositeOperation='lighter';glow(g,x,y,26,'255,230,150',.5*pu+.2);g.globalCompositeOperation='source-over';g.fillStyle='#fff4c0';for(const [a,b,w,h] of [[-1,-9,2,18],[-9,-1,18,2],[-4,-4,8,8]])g.fillRect(Math.round(x+a),Math.round(y+b),w,h);}continue;}
        if((p.k==='bell'||p.k==='echo')&&featOf('oruun','bell-shadow')){for(const q of p.t)dreamTile('bell-shadow',q[0]*TS-camX,q[1]*TS-camY,t,0);continue;}
        if(p.k==='bell'||p.k==='echo'){const x=(p.at[0]+.5)*TS-camX,y=(p.at[1]+.6)*TS-camY,r=30+6*Math.sin(t*6);g.fillStyle='rgba(6,2,12,.45)';g.beginPath();g.ellipse(x,y,r,r*.55,0,0,7);g.fill();g.strokeStyle=p.k==='echo'?'rgba(232,216,255,.8)':'rgba(255,210,110,.8)';g.lineWidth=1;g.stroke();continue;}
        const gx=p.k==='glass'&&featOf('oruun','glass-crack')?[p.at[0],2*S.c.ax-p.at[0],p.at[1],2*S.c.az-p.at[1]]:null;
        for(const q of p.t){const x=q[0]*TS-camX,y=q[1]*TS-camY;
          if((p.k==='flood'||p.k==='spill')&&dreamTile('dream-water',x,y,t,q[0]+q[1]*3))continue;
          if(gx){if(q[1]===gx[2]||q[1]===gx[3])dreamTile('glass-crack',x,y,t,0);if(q[0]===gx[0]||q[0]===gx[1])dreamTile('glass-crack',x,y,t,0,true);continue;} // along the row, turned for the column
          if(pool){g.globalAlpha=.8;g.drawImage(pool.i,(STILL?0:Math.floor(t*1000/pool.ms+q[0])%Math.max(1,Math.floor(pool.i.width/32)))*32,0,32,pool.i.height,Math.round(x),Math.round(y+32-pool.i.height),32,pool.i.height);g.globalAlpha=1;
            if(!STILL&&hsh(q[0],q[1],Math.floor(t*7))>.8){g.fillStyle='#e8fbff';g.fillRect(Math.round(x+6+hsh(q[0],q[1],Math.floor(t*7)+1)*20),Math.round(y+8+hsh(q[1],q[0],Math.floor(t*7))*16),3,1);}}
          else{const pu=.55+.45*Math.sin(t*6+q[0]+q[1]);for(let i=0;i<8;i++){const a=hsh(q[0]*9+i,q[1],5)*8-4,b=hsh(q[0],q[1]*9+i,6)*8-4;g.fillStyle='#120604';g.fillRect(Math.round(x+i*4),Math.round(y+15+a),5,3);g.fillRect(Math.round(x+15+b),Math.round(y+i*4),3,5);g.fillStyle=`rgba(255,150,50,${pu.toFixed(2)})`;g.fillRect(Math.round(x+i*4),Math.round(y+16+a),4,1);g.fillRect(Math.round(x+16+b),Math.round(y+i*4),1,4);}}}}}
    /* v0.65: the ghostly bell and the lightning of the last fight, each played once with its foot on the tile. Reduced motion: one still picture */
    let onces=[];const onceArt=n=>SA['fx/'+n];
    const playOnce=(n,c,r,wait)=>{if(!onceArt(n))return false;onces.push({n,x:(c+.5)*TS,y:(r+1)*TS-5,t:-(wait||0)});return true;};
    function drawOnce(dt){for(const o of onces){o.t+=dt;const im=onceArt(o.n),e=SLOT('fx/'+o.n),h=im.height,w=64,n=Math.floor(im.width/w),ms=(e&&e.ms||80)/1000;o.end=o.t>=n*ms;if(o.t<0||o.end)continue;const i=STILL?1:Math.floor(o.t/ms);
        g.drawImage(im,i*w,0,w,h,Math.round(o.x-camX-w/2),Math.round(o.y-camY-h),w,h);}onces=onces.filter(o=>!o.end);}
    function drawBolts(dt){drawOnce(dt);if(!bolts.length)return;g.globalCompositeOperation='lighter';for(const b of bolts){b.t+=dt/.5;if(b.t<0||b.t>=1||Math.floor(b.t*9)%3===2)continue;const x=b.x-camX,y=b.y-camY;let px=x+(hsh(b.x,b.y,1)-.5)*30,py=y-170;g.strokeStyle=`rgba(190,235,255,${(1-b.t).toFixed(2)})`;g.lineWidth=3;g.beginPath();g.moveTo(px,py);for(let i=1;i<=8;i++){px=i===8?x:x+(hsh(b.x+i,b.y,Math.floor(b.t*9))-.5)*26;py=y-170+i*21.2;g.lineTo(px,py);}g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.stroke();glow(g,x,y,26,'170,225,255',(1-b.t));}
      g.globalCompositeOperation='source-over';g.lineWidth=1;bolts=bolts.filter(b=>b.t<1);}
    function ev(f){if(!on)return;const F=fpos();ev13(f);if(f.type==='mark'&&f.who==='hero'&&SIGMS[f.val])sigStart(f.val);
      if(f.type==='omenfall'&&f.val[2]==='reeds'&&amb)projs.push({k:'firearrow',x0:F[0],y0:F[1]-F[2]*20,x1:(f.val[0]+.5)*TS,y1:(f.val[1]+.5)*TS,t:0,d:.26}); // v0.66: Corve's own drawn fire arrow
      if(f.type==='weavefall'){const k=f.val.k;shake=Math.max(shake,k==='lull'?5:11);flash=Math.max(flash,k==='flood'||k==='spill'?.4:.2);if((k==='flood'||k==='spill')&&onceArt('dream-bolt'))(k==='flood'&&f.val.from||f.val.t.filter((_,i)=>i%4===0)).slice(0,6).forEach((p,i)=>playOnce('dream-bolt',p[0],p[1],i*.07));else if(k==='flood'||k==='spill')f.val.t.forEach((p,i)=>{if(i%2===0)bolts.push({x:(p[0]+.5)*TS,y:(p[1]+.6)*TS,t:-(i%5)*.12});});
        else if(k==='bell'||k==='echo'){playOnce('dream-bell',f.val.at[0],f.val.at[1]);const x=(f.val.at[0]+.5)*TS,y=(f.val.at[1]+.6)*TS;rings.push({x,y,t:-.4,d:.55,r:60,col:k==='echo'?'232,216,255':'255,210,110'});rings.push({x,y,t:-.6,d:.55,r:38,col:'255,255,255'});}
        else if(k==='lull')rings.push({x:F[0],y:F[1],t:0,d:.9,r:230,col:'220,132,230'});}
      if(f.who==='hero'&&(f.type==='windup'||f.type==='lunge')&&H.act<0){H.act=0;const dx=F[0]-H.x,dy=F[1]-H.y;H.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:3):(dy<0?0:2);}
      if(f.type==='shoot'&&!FX8.shot(f.val,f.who)){const me=f.who==='hero',a=me?[H.x,H.y-30]:[F[0],F[1]-F[2]*20],b=me?[F[0],F[1]-F[2]*18]:[H.x,H.y-26];projs.push({k:f.val,x0:a[0],y0:a[1],x1:b[0],y1:b[1],t:0,d:f.val==='arrow'||f.val==='stone'?.16:.26});}
      if(f.type==='slash'&&!FX8.has('slash')){const me=f.who==='hero';const tg=me?[F[0],F[1]-F[2]*16]:[H.x,H.y-24];arcs.push({x:tg[0],y:tg[1],t:0,dir:me?(H.x<F[0]?1:-1):(F[0]<H.x?1:-1)});}
      if(f.type==='hit'){const me=f.who==='hero';if(me){H.hurt=.35;shake=Math.max(shake,5);if(!FX8.has('hit-sparks'))burst(H.x,H.y-26,16,['#ff6a50','#ffffff','#ffb0a0'],70);}else{const big=f.val/Math.max(1,f.fmax||1)>=.18||!!f.tag;shake=Math.max(shake,big?6:3);if(!FX8.has('hit-sparks'))burst(F[0],F[1]-F[2]*16,big?34:20,COL[S.style==='magic'?'fire':S.style==='ranged'?'arrow':'air'],big?110:80);}}
      if(f.type==='mark'){const me=f.who==='hero',x=me?H.x:F[0],y=me?H.y:F[1]; // v0.40: the Warrior's Heavy, read on the pixel map
        if(f.val==='heavyup'){charge=.6;if(!fx13)for(let i=0;i<22;i++){const a=i/22*6.28;ps.push({x:x+Math.cos(a)*26,y:y-14+Math.sin(a)*12,vx:-Math.cos(a)*40,vy:-Math.sin(a)*20,c:['#ffd070','#ffb040','#fff6c0'][i%3],life:.5,age:0,s:2});}}
        else if(f.val==='pinup'){if(!fx13)for(let i=0;i<12;i++){const a=i/12*6.28;ps.push({x:x+Math.cos(a)*18,y:y-24+Math.sin(a)*10,vx:-Math.cos(a)*30,vy:-Math.sin(a)*16,c:['#c8f0a0','#7ac25a','#ffffff'][i%3],life:.4,age:0,s:2});}}
        else if(f.val==='pinned'){pinT=2.6;if(!fx13)rings.push({x,y,t:0,d:.4,r:22,col:'154,224,112'});burst(x+6,y-2,14,['#a89878','#7a6a52','#9ae070'],70);}
        else if(f.val==='burstup'){charge=.5;if(!fx13)for(let i=0;i<20;i++){const a=i/20*6.28;ps.push({x:x+Math.cos(a)*30,y:y-22+Math.sin(a)*16,vx:-Math.cos(a)*62,vy:-Math.sin(a)*32,c:['#d8b0ff','#a868e0','#ffffff'][i%3],life:.45,age:0,s:2});}}
        else if(f.val==='burst'){shake=Math.max(shake,8);flash=Math.max(flash,.2);const R=(2.5)*TS;if(!fx13)rings.push({x,y:y-4,t:0,d:.55,r:R,col:'200,154,255'});if(!fx13)rings.push({x,y:y-4,t:-.1,d:.55,r:R*.65,col:'255,200,120'});burst(x,y-10,40,['#c89aff','#ffb060','#ffffff'],150);
          for(const [cc,rr] of f.at||[]){const mx=(cc+.5)*TS,my=(rr+.6)*TS;burst(mx,my-10,18,['#c89aff','#ffffff','#ffb060'],80);if(!fx13)rings.push({x:mx,y:my,t:-.12,d:.4,r:20,col:'200,154,255'});}}
        else if(f.val==='offbal'){burst(x,y-28,14,['#ff6a5a','#ffd0b0'],60);if(!fx13)rings.push({x,y,t:0,d:.35,r:16,col:'255,90,80'});}
        else if(f.val==='reels'){if(!fx13)for(let i=0;i<3;i++)ps.push({x:x-8+i*8,y:y-F[2]*32-6,vx:(i-1)*16,vy:-18,c:'#ffe070',life:.7,age:0,s:2});}}
      if(f.type==='hit'&&f.tag==='heavy'&&f.who!=='hero'){shake=Math.max(shake,12);flash=Math.max(flash,.25);rings.push({x:F[0],y:F[1],t:0,d:.5,r:46,col:'255,200,90'});rings.push({x:F[0],y:F[1],t:-.12,d:.5,r:30,col:'255,240,200'});burst(F[0],F[1]-4,30,['#a89878','#7a6a52','#d8c8a0'],120);}
      if(S.L==='A_oruun'){ev19(f);if(f.type==='hit'&&f.who!=='hero')godHurt=1;if(f.type==='roar'){shake=Math.max(shake,9);flash=Math.max(flash,.35);}if(f.type==='die'&&f.who!=='hero')godDie=.001;}
      if(f.type==='die'&&f.who!=='hero'){flash=.5;if(!FX8.has('death-burst'))burst(F[0],F[1]-20,60,['#ffffff','#fff0c0','#c8c0b0'],140);}}
    /* ---- taps ---- */
    function tile(e){const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*BW+camX,y=(e.clientY-b.top)/b.height*BH+camY;return [Math.floor(x/TS),Math.floor(y/TS)];}
    cv.addEventListener('click',e=>{if(!on)return;const [c,r]=tile(e);
      if(S.screen==='combat'){if(!busy)act('cmove',c+','+r);return;}
      if(S.screen!=='map'||busy||worldBusy){tripHalt();return;}audio.unlock();
      if(S.L==='s'&&tileAt('s',c,r)==='G'&&Math.abs(c-S.px)+Math.abs(r-S.pz)<=1){act('seals');return;}
      if(tapTile(c,r)){tapFx={c,r,t:0};sfx('ui');}else status();});
    let tapFx=null;
    /* ---- the frame ---- */
    /* v0.57: in an arena the foe's name bar covers the top of the picture and the moves bar covers the bottom. Frame the foe's whole
       figure and the hero between them, and step back (never past 640) when they stand far apart. */
    let denY=null,denW=0,inset=[0,0],insetT=-1;
    function frameDen(vw,vh,F,hu){
      if(clock-insetT>.25||clock<insetT){insetT=clock;const v=$('view').getBoundingClientRect(),a=$('foebar').getBoundingClientRect(),b=$('fmove').getBoundingClientRect();
        inset=[a.height?Math.max(0,a.bottom-v.top):0,b.height?Math.max(0,v.bottom-b.top):0];}
      const im=F.material.map&&F.material.map.image,k=F.userData.size>=2.2?2:F.userData.size>=1.45?1.5:1,fh=body19()?158:(im&&im.art||32*k)*1.04,fy=(F.userData.base.z+.1)*TS,hy=(hu.base.z+.1)*TS;
      const top=Math.min(fy-fh,hy-54)-3,bot=Math.max(fy,hy)+7+(S.c&&(S.c.omen&&S.c.omen.k!=='pillar'||S.c.fires&&S.c.fires.length)?28:0),clear=Math.max(90,vh-inset[0]-inset[1]);
      const want=Math.max(416,Math.min(736,Math.ceil((bot-top)*vw/clear/32)*32));if(!denW||want>denW||denW-want>=64)denW=want;
      const s=denW/vw;return {nw:denW,y:(top+bot)/2-(inset[0]+clear/2)*s};}
    let lastHX=null,lastHY=null,clock=0,lastKey=null;
    function draw(ms,dt,hu,F,fight){const t=ms/1000;clock=t;const vw=$('view').clientWidth,vh=$('view').clientHeight;if(!vw||!vh||!ready)return;
      if((S.L==='s'||isLand(S.L))&&S.L!==PL){PL=S.L;ground=null;}
      if(!ground){ground=buildGround();props=buildProps();buildWater();wet=null;}
      const den=S.L.slice(0,2)==='A_',deep=S.L==='d',surf=!den&&!deep,dkey=den&&(S.c&&S.c.key||lastKey);if(dkey)lastKey=dkey;
      if(den&&!(dkey&&can(dkey)))return;
      if(S.L!==lastLayer){lastLayer=S.L;camOk=false;denY=null;denW=0;lastHX=null;ps=[];projs=[];arcs=[];rings=[];strips=[];charge=0;tapFx=null;FD.clear();wxSnap=true;snap2=true;godDie=0;godHurt=0;godPh=S.c&&S.c.phase||1;od=null;wake19=-1;roared=false;}
      const fr_=den&&fight&&F?frameDen(vw,vh,F,hu):null;
      const nw=fr_?fr_.nw:den?Math.max(480,Math.ceil(352*vw/vh)):zoomed&&!fight&&S.screen==='map'?576:384,nh=Math.round(nw*vh/vw);if(nh!==BH||nw!==BW){if(nw!==BW&&!den)camOk=false;H.bw=nw; /* v0.80: the magnifying glass shows 18 tiles across instead of 12; close up again in a fight */BW=nw;BH=nh;[lo,g]=mk(BW,BH);[lmc,lg]=mk(BW,BH);}
      if(cv.width!==vw*Math.min(2,devicePixelRatio||1)|0){cv.width=Math.round(vw*Math.min(2,devicePixelRatio||1));cv.height=Math.round(vh*Math.min(2,devicePixelRatio||1));}
      // where things are
      const tx_=hu.base.x*TS,ty_=(hu.base.z+.1)*TS;if(lastHX===null||Math.hypot(tx_-H.x,ty_-H.y)>200){H.x=tx_;H.y=ty_;}
      if(SIG.n==='vanish'&&Math.hypot(tx_-H.x,ty_-H.y)>TS*.6&&fight&&F){H.x=tx_;H.y=ty_;sigFace(F);} // he is there at once, out of the smoke
      const ox=H.x,oy=H.y;H.x+=(tx_-H.x)*Math.min(1,dt*12);H.y+=(ty_-H.y)*Math.min(1,dt*12);const mv=Math.hypot(H.x-ox,H.y-oy);
      if(mv>.15){H.walkT=.12;if(!fight)H.dir=Math.abs(H.x-ox)>Math.abs(H.y-oy)?(H.x<ox?1:3):(H.y<oy?0:2);}else H.walkT=Math.max(0,H.walkT-dt);
      if(fight&&F&&H.act<0&&H.walkT<=0){const dx=F.userData.base.x*TS-H.x,dy=(F.userData.base.z+.1)*TS-H.y;H.dir=Math.abs(dx)>Math.abs(dy)*1.2?(dx<0?1:3):(dy<0?0:2);}
      lastHX=H.x;lastHY=H.y;
      let fx_=H.x,fy_=H.y-16;if(fight&&F){fx_=(H.x+F.userData.base.x*TS)/2;fy_=(H.y+(F.userData.base.z+.1)*TS)/2-10;}
      bossTick();const BN=!fight&&surf?bossNear():null;if(BN){const p=.45*BN.k;fx_+=((BN.n.c+.5)*TS-fx_)*p;fy_+=((BN.n.r-.5)*TS-fy_)*p;}
      const m0=surf?LO:0,m1=surf?HI:CORE,tcx=Math.max(m0*TS,Math.min(m1*TS-BW,fx_-BW/2)),tcy=Math.max(m0*TS,Math.min(m1*TS-BH,fy_-BH/2));
      if(!camOk){camX=tcx;camY=tcy;camOk=true;}camX+=(tcx-camX)*Math.min(1,dt*6);camY+=(tcy-camY)*Math.min(1,dt*6);
      if(den){camX=528-BW/2;const cy=fr_?fr_.y:496-BH/2;denY=denY===null||!fr_?cy:denY+(cy-denY)*Math.min(1,dt*7);camY=denY;} // the plate and its crest, centred; in a fight, both fighters in the clear part of the picture
      const cX=Math.round(camX),cY=Math.round(camY);camX=cX;camY=cY;
      const c0=Math.max(LO,Math.floor(camX/TS)-1),c1=Math.min(HI-1,Math.ceil((camX+BW)/TS)+1),r0=Math.max(LO,Math.floor(camY/TS)-1),r1=Math.min(HI-1,Math.ceil((camY+BH)/TS)+4);
      // ground
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=den?'#0b0d1a':'#000';g.fillRect(0,0,BW,BH);
      if(den)drawDen(dkey,t,dt);else if(deep)drawDeepGround(t,c0,c1,r0,r1);else g.drawImage(ground,camX-LO*TS,camY-LO*TS,BW,BH,0,0,BW,BH);
      if(!surf)drawFeats(t);
      NK=Math.max(0,Math.min(1,(.95-light())/.5));
      if(surf&&have('river-47','lake-47','marsh-47'))drawWater(t);
      else if(surf)for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const tt=T(c,r);if(tt!=='~'&&tt!=='F')continue;const x0=c*TS-camX,y0=r*TS-camY;
        const god=tt==='~'&&((c-16)/5.5)**2+((r-3)/2)**2<1;
        for(let n=0;n<2;n++){if(Math.sin(t*2.6+c*1.3+r*2.1+n*2)>.55){g.fillStyle=god?'rgba(230,200,255,.8)':'rgba(200,235,240,.55)';g.fillRect(x0+4+Math.floor(hsh(c,r,n)*20),y0+6+n*12,4+n*2,1);}}
        if(god&&hsh(c,r,Math.floor(t*2))>.8){g.fillStyle='#fff';g.fillRect(x0+Math.floor(hsh(c,r,40)*30),y0+Math.floor(hsh(c,r,41)*30),1,1);}}
      if(surf&&ART2){waterAir(t);if(!fight&&S.screen==='map'){slow2+=(dt-slow2)*.03;const hc=Math.floor(H.x/TS),hr=Math.floor(H.y/TS);ART2.air(g,zoneArt(S.L,hc,hr),BW,BH,dt,NK,snap2||STILL);snap2=false;}else snap2=true;}
      if(surf){placeGround(t);weather(t,dt);}
      if(S.L==='s'&&!fight)drawWisp(t);
      // the dream
      if(S.L==='s'&&S.dream)for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(dreamAt(c,r)){const x0=c*TS-camX,y0=r*TS-camY;g.fillStyle='rgba(120,40,160,.28)';g.fillRect(x0,y0,TS,TS);if(hsh(c,r,Math.floor(t*1.5))>.85){g.fillStyle='rgba(255,150,240,.8)';g.fillRect(x0+Math.floor(hsh(c,r,44)*30),y0+Math.floor(hsh(c,r,45)*30),1,2);}}
      // a fight: the ground outside the arena sinks into shadow (the 3D stage mesh), then move and danger tiles (the overlay mesh)
      if(stage.visible&&stGeo.attributes.position&&S.L!=='A_oruun'){const p=stGeo.attributes.position.array,cl=stGeo.attributes.color.array;for(let i=0;i<p.length;i+=12){const x0=p[i]*TS-camX,y0=p[i+2]*TS-camY;if(x0<-TS||y0<-TS||x0>BW||y0>BH)continue;const dk=cl[i/3*3]+cl[i/3*3+1]+cl[i/3*3+2]<.05;if(den&&S.c&&S.c.feat&&S.c.feat.some(f=>f.c===Math.floor(p[i])&&f.r===Math.floor(p[i+2])))continue;g.fillStyle=den?(dk?'rgba(4,2,10,.3)':'rgba(10,6,20,.12)'):dk?'rgba(4,2,10,.72)':'rgba(10,6,20,.5)';g.fillRect(x0,y0,TS,TS);}}
      if(!surf&&ov.visible&&ovGeo.attributes.position)drawMarks();
      else if(ov.visible&&ovGeo.attributes.position){const p=ovGeo.attributes.position.array,cl=ovGeo.attributes.color.array,pulse=.75+.25*Math.sin(t*4);for(let i=0;i<p.length;i+=12){const x0=Math.round(p[i]*TS-camX),y0=Math.round(p[i+2]*TS-camY),x1=Math.round(p[i+3]*TS-camX),y2=Math.round(p[i+8]*TS-camY);if(x1<0||y2<0||x0>BW||y0>BH)continue;
        const k=i/3,rr=cl[k*3]*255|0,gg=cl[k*3+1]*255|0,bb=cl[k*3+2]*255|0;g.fillStyle=`rgba(${rr},${gg},${bb},.13)`;g.fillRect(x0+2,y0+2,x1-x0-4,y2-y0-4);g.fillStyle=`rgba(${rr},${gg},${bb},${(.8*pulse).toFixed(2)})`;const w_=x1-x0,h_=y2-y0;for(const[a,b,cw,ch]of[[2,2,6,1],[2,2,1,6],[w_-8,2,6,1],[w_-3,2,1,6],[2,h_-3,6,1],[2,h_-8,1,6],[w_-8,h_-3,6,1],[w_-3,h_-8,1,6]])g.fillRect(x0+a,y0+b,cw,ch);}}
      if(fight&&S.L==='A_oruun')drawWeave(t,dt); // v0.61
      draw13(dt,true); // v0.58: rings on the ground, under the figures
      if(tapFx){tapFx.t+=dt;const k=tapFx.t/.5;if(k>=1)tapFx=null;else{g.strokeStyle=`rgba(255,240,190,${(1-k).toFixed(2)})`;g.beginPath();g.ellipse(tapFx.c*TS+16-camX,tapFx.r*TS+20-camY,6+k*10,3+k*5,0,0,7);g.stroke();}}
      // the goal: a soft gold beam
      const goal=!fight&&S.screen==='map'?nextGoal():null;
      if(goal&&goal.L===S.L&&goal.c!==undefined){const x=goal.c*TS+16-camX,y=goal.r*TS+22-camY,gr=g.createLinearGradient(0,y-150,0,y);gr.addColorStop(0,'rgba(255,230,140,0)');gr.addColorStop(1,`rgba(255,230,140,${(.35+.1*Math.sin(t*2)).toFixed(2)})`);g.fillStyle=gr;g.fillRect(x-7,y-150,14,150);g.fillStyle='rgba(255,240,180,.5)';g.beginPath();g.ellipse(x,y,10,4,0,0,7);g.fill();}
      NK=Math.max(0,Math.min(1,(.95-light())/.5));
      if(fight&&F&&S.L==='A_oruun')drawAura(t);
      // back to front
      const L=[];
      const low21=S.L==='s'&&P21&&marshStage()===2;if(surf)for(const p of props)if(p.c>=c0-5&&p.c<=c1+5&&p.r>=r0-1&&p.r<=(p.f==='land'?r1+7:r1)&&!(low21&&p.c===8&&p.r===18))L.push([p.y,0,p]); // the birch by the south pool stood where the boat rises: its own dead tree takes its place
      for(const m of CARDS){if(!m.visible||m===hero||m!==F&&m.userData.L&&m.userData.L!==S.L)continue;
        if(!surf&&featM.indexOf(m)>=0&&(isDemi(S.L.slice(2))?LOOKS[m.userData.k]||featOf(S.L.slice(2),m.userData.k):FEATART[m.userData.k]))continue; // drawn flat by drawFeats
        const y=(m.userData.base.z+.1)*TS;if(y<camY-20||y>camY+BH+140)continue;
        const bi=beacons.indexOf(m);if(bi>=0){L.push([y,2,m,bi]);continue;}
        if(m.userData.spr==='house'&&m.userData.kind==='house'||P19&&m.userData.bk==='forge'){L.push([y,3,m]);continue;}
        L.push([y,1,m]);}
      if(deep)L.push(...deepProps(c0,c1,r0,r1+2));
      if(surf)for(const s of shore)if(s.c>=c0-1&&s.c<=c1+1&&s.r>=r0-1&&s.r<=r1)L.push([s.y,4,s]);
      if(surf)placeStand(L);if(S.L==='A_oruun')pillars19(L,t);
      L.push([H.y,9]);
      L.sort((a,b)=>a[0]-b[0]);
      if(surf&&ART2)pickAir(L,t);
      if(surf)findCovers(L,t,dt,hu);else{FD.clear();ghostHero=true;}
      for(let i=0;i<L.length;i++){const e=L[i];if(e[1]===9)heroDraw(t,dt,hu);else if(FD.size&&(e[1]!==8||e[3])&&FD.has(itemKey(e)))i=drawFaint(L,i,t);else{const o=e[1]===1&&fight&&F&&e[2]!==F&&near(e[2],F)&&!(S.c&&S.c.called>=0&&mobs[S.c.called]===e[2]);if(o)g.globalAlpha=.28;drawItem(e,t);if(o)g.globalAlpha=1;}}
      if(fight&&F&&S.L==='A_oruun'&&S.c&&S.c.omen&&ov.visible&&ovGeo.attributes.position){ // he is tall: the danger behind him shows faintly through him
        if(!fb||fb.width!==BW||fb.height!==BH)[fb,fbg]=mk(BW,BH);inBuffer(fbg,0,0,()=>drawMarks());const f=fpos(),h=foeTall();g.save();g.beginPath();g.rect(f[0]-camX-h*.45,f[1]-camY-h,h*.9,h-30);g.clip();g.globalAlpha=.5;g.drawImage(fb,0,0);g.restore();}
      if(fight&&S.L==='A_oruun'){if(F)drawWake(dt);drawBolts(dt);}
      // batch 09: a live coal hidden behind Cinder shows as a small ember on top of her
      if(S.L==='A_cinder'&&F&&S.c&&S.c.feat)for(const f of S.c.feat){const dr=Math.floor(F.userData.base.z)-f.r;if(f.k!=='coals'||f.used||f.c!==Math.floor(F.userData.base.x)||dr<0||dr>2)continue;
        const x=Math.round(f.c*TS+16-camX),y=Math.round(f.r*TS+10-camY),p=STILL?0:Math.floor(t/.2)%2;
        g.fillStyle='#1a0c08';g.fillRect(x-4,y-4,8,8);g.fillStyle='#ff7a2a';g.fillRect(x-3,y-3,6,6);g.fillStyle=p?'#ffe080':'#ffb040';g.fillRect(x-1,y-1,3,3);}
      g.globalAlpha=.38;if(ghostHero)heroDraw(t,dt,hu,true);if(fight&&F&&F.visible)cardDraw(F,0,true);g.globalAlpha=1; // seen through roofs and trees
      // temper badges and "has news" marks over heads
      for(let i=0;i<badges.length;i++){const b=badges[i],m=mobs[i];if(!b.visible||!m||!b.material.map)continue;const im=b.material.map.image,x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY-m.userData.size*32*1.1-12;g.drawImage(im,0,0,im.width,im.height,Math.round(x-8),Math.round(y),16,16);}
      for(const m of pCards){const a=m.userData.ask;if(!a||!a.visible||!m.visible)continue;const x=m.position.x*TS-camX,y=(m.userData.base.z+.1)*TS-camY-(window.B4?66:50)+Math.sin(t*3)*2;g.fillStyle='#1a0d0a';g.fillRect(Math.round(x-3),Math.round(y-1),6,12);g.fillStyle='#ffd040';g.fillRect(Math.round(x-2),Math.round(y),4,7);g.fillRect(Math.round(x-2),Math.round(y+8),4,2);}
      // v0.40 (Looks, readable play): the quest marks and finds the 3D view drew as loose sprites, now on the pixel map too: a class quest's
      // marked place and where Tam hides (a gold beam and a "?"), Greta's three glints in the reeds, and the gold star where you found a secret
      if(!fight){const ask=askTex.image,gl=glintTex.image;
        for(const [mk,bm] of [[qMark,qBeam],[tMark,tBeam]]){if(!mk.visible)continue;const x=mk.position.x*TS-camX,y=mk.position.z*TS-camY+12,gr=g.createLinearGradient(0,y-120,0,y);
          gr.addColorStop(0,'rgba(255,224,120,0)');gr.addColorStop(1,`rgba(255,224,120,${(.32+.12*Math.sin(t*2.4)).toFixed(2)})`);g.fillStyle=gr;g.fillRect(Math.round(x-6),Math.round(y-120),12,120);
          g.fillStyle='rgba(255,236,170,.45)';g.beginPath();g.ellipse(x,y,9,3.5,0,0,7);g.fill();g.drawImage(ask,0,0,ask.width,ask.height,Math.round(x-9),Math.round(y-62+Math.sin(t*3)*3),18,18);}
        g.globalCompositeOperation='lighter';
        for(const gm of gCardsF){if(!gm.visible)continue;const x=gm.position.x*TS-camX,y=gm.position.z*TS-camY,k=.6+.4*Math.abs(Math.sin(t*2.2+gm.position.x)),sz=Math.round(14*k+6);g.globalAlpha=.55+.45*k;g.drawImage(gl,0,0,gl.width,gl.height,Math.round(x-sz/2),Math.round(y-18-sz/2),sz,sz);}
        for(const id in sCards){const m=sCards[id];if(!m.visible||SECRETS[id].L!==S.L)continue;const x=m.position.x*TS-camX,y=m.position.z*TS-camY,tw=Math.sin(t*1.4+m.position.x),sz=Math.round(16+3*tw);g.globalAlpha=.8+.2*tw;glow(g,x,y-18,14,'240,208,96',.5);g.drawImage(gl,0,0,gl.width,gl.height,Math.round(x-sz/2),Math.round(y-18-sz/2),sz,sz);}
        g.globalAlpha=1;g.globalCompositeOperation='source-over';}
      // the 3D particles, flat
      const yRef=hu.base.y;
      for(const m of parts){const u=m.userData;if(u.life<=0||!m.visible)continue;const x=m.position.x*TS-camX,y=(m.position.z-(m.position.y-yRef))*TS-camY;if(x<-8||y<-8||x>BW+8||y>BH+8)continue;
        const s=Math.max(1,Math.round(m.scale.x*TS*.45));g.globalAlpha=Math.max(0,Math.min(1,m.material.opacity));g.fillStyle='#'+m.material.color.getHexString();g.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);}
      g.globalAlpha=1;
      // projectiles, arcs, sparks
      for(const p of projs){p.t+=dt/p.d;const u=Math.min(1,p.t),px=p.x0+(p.x1-p.x0)*u-camX,py=p.y0+(p.y1-p.y0)*u-Math.sin(u*Math.PI)*12-camY,cs=COL[p.k]||['#fff'];
        if(p.k==='firearrow'){const A=AMB['fire-arrow'],i=STILL?0:Math.floor(p.t*p.d*1000/A[5])%A[4];g.save();g.translate(Math.round(px),Math.round(py));g.rotate(Math.atan2(p.y1-p.y0,p.x1-p.x0));g.drawImage(amb,A[0]+i*32,A[1],32,32,-16,-16,32,32);g.restore();continue;}
        if(p.k==='arrow'||p.k==='stone'){const a=Math.atan2(p.y1-p.y0,p.x1-p.x0);g.save();g.translate(px,py);g.rotate(a);g.fillStyle='#6b4a2a';g.fillRect(-12,0,12,1);g.fillStyle='#e8e8f0';g.fillRect(0,-1,3,3);g.fillStyle='#d04030';g.fillRect(-13,-1,3,1);g.fillRect(-13,1,3,1);g.restore();}
        else{g.globalCompositeOperation='lighter';glow(g,px,py,12,p.k==='dream'?'255,90,210':p.k==='water'?'120,190,255':p.k==='air'?'200,230,255':'255,140,40',.9);g.globalCompositeOperation='source-over';g.fillStyle=cs[0];g.fillRect(Math.round(px-2),Math.round(py-2),4,4);ps.push({x:px+camX,y:py+camY,vx:(Math.random()-.5)*20,vy:-10,life:.3,age:0,c:cs[1]||cs[0],s:1});}}
      projs=projs.filter(p=>p.t<1);
      for(const a of arcs){a.t+=dt/.22;const x=a.x-camX,y=a.y-camY;g.strokeStyle=`rgba(255,255,255,${(1-a.t).toFixed(2)})`;g.lineWidth=3;g.beginPath();g.arc(x-a.dir*4,y,18,-1.4+a.t*.6,.6+a.t*.6);g.stroke();g.strokeStyle=`rgba(255,240,180,${((1-a.t)*.6).toFixed(2)})`;g.lineWidth=1;g.beginPath();g.arc(x-a.dir*4,y,22,-1.2+a.t*.6,.4+a.t*.6);g.stroke();}
      arcs=arcs.filter(a=>a.t<1);
      for(const r of rings){r.t+=dt/r.d;if(r.t<0)continue;const k=Math.min(1,r.t),x=r.x-camX,y=r.y-camY;g.strokeStyle=`rgba(${r.col},${(1-k).toFixed(2)})`;g.lineWidth=3*(1-k)+1;g.beginPath();g.ellipse(x,y,4+k*r.r,2+k*r.r*.45,0,0,7);g.stroke();}
      rings=rings.filter(r=>r.t<1);g.lineWidth=1;
      if(S.screen==='combat'&&!busy&&burstOk())for(const i of burstHits()){const m=S.mobs[i],pu=.5+.5*Math.sin(clock*5),x=Math.round((m.c+.5)*TS-camX),y=Math.round((m.r+.8)*TS-camY);if(fx13){const A=FX13['burst-preview'],i2=STILL?0:Math.floor(clock*1000/A[5])%A[4];g.drawImage(fx13,A[0]+i2*A[2],A[1],A[2],A[3],x-A[6],y-A[7],A[2],A[3]);continue;}g.strokeStyle=`rgba(200,154,255,${(.45+.4*pu).toFixed(2)})`;g.lineWidth=2;g.beginPath();g.ellipse(x,y,14+pu*2,6+pu,0,0,7);g.stroke();g.lineWidth=1;} // v0.56: who else the Mage's Spellburst will catch
      if(pinT>0&&S.screen==='combat'){pinT-=dt;pinMark(Math.min(1,pinT/.4));} // v0.50: the Ranger's pin stands in the ground at its feet through its turn
      if(charge>0){charge=Math.max(0,charge-dt);const k=charge/.6,x=H.x-camX,y=H.y-camY;g.globalCompositeOperation='lighter';glow(g,x,y-22,26+18*(1-k),'255,190,80',.75*k+.2);g.globalCompositeOperation='source-over';g.strokeStyle=`rgba(255,214,120,${(.4+.6*k).toFixed(2)})`;g.lineWidth=2;g.beginPath();g.ellipse(x,y,8+18*k,3+8*k,0,0,7);g.stroke();g.lineWidth=1;}
      const night=surf?light()<.9:!den;
      if(surf){
      // light: the time of day, the hero's lantern at dusk and night, lit Emberlights, Emberfall's windows, kilns and fires
      const lt=light(),GR=grade(lt),amb=`rgb(${GR.map(v=>Math.max(0,Math.min(255,Math.round(v*235)))).join(',')})`,unused=0;
      lg.globalCompositeOperation='source-over';lg.fillStyle=amb;lg.fillRect(0,0,BW,BH);lg.globalCompositeOperation='lighter';
      const fl=1+Math.sin(t*13)*.05+Math.sin(t*7.3)*.05,nk=Math.max(0,(.95-lt)/.5);
      if(nk>0){glow(lg,H.x-camX,H.y-20-camY,70*fl,'255,190,120',.75*Math.min(1,nk));
        if(H.tip)glow(lg,H.tip.x-camX,H.tip.y-camY,34*fl,H.tip.col,.7*Math.min(1,nk));
        if(S.L==='s')BEACONS.forEach(([c,r],i)=>{if(S.lit&&S.lit[i])glow(lg,c*TS+16-camX,r*TS+8-camY,110*fl,'255,150,70',.9*Math.min(1,nk));});
        if(homesLit())for(const p of props)if(p.f==='house'&&P19)houseGlow(HOLD[p.c+','+p.r]||'blue',2,p.c*TS+16-camX,p.y+2-camY,FD.get(p)||1,nk);else if(p.f==='house'||p.f==='mill')glow(lg,p.c*TS+16-camX,p.y-30-camY,70,'255,180,90',.6*Math.min(1,nk)*(FD.get(p)||1));
        if(P19)for(const m of CARDS)if(m.visible&&(m.userData.spr==='house'&&m.userData.kind==='house'||m.userData.bk==='forge')){const [id,st]=homeOf(m);houseGlow(id,st,m.position.x*TS-camX,(m.userData.base.z+.1)*TS+4-camY,FD.get(m)||1,nk);}
        if(S.L==='s'&&landingLit()){const [c,r]=SECRETS.landing.at;glow(lg,c*TS+16-camX,r*TS-10-camY,105*fl,'255,180,90',.95*Math.min(1,nk));} // v0.68: the landing lamp, once you have lit it
        for(const s of shore)if(s.n==='lantern'&&B6.lantern)glow(lg,s.c*TS+16-camX,s.r*TS-4-camY,60*fl,'255,180,90',.7*Math.min(1,nk));
        for(const p of props)if(p.f==='kiln'||p.f==='img'&&p.glow)glow(lg,p.c*TS+16-camX,p.y-20-camY,p.f==='kiln'?90:40,p.f==='kiln'?'255,150,70':'200,160,255',.7*Math.min(1,nk));
        for(const m of pCards)if(m.userData.kc&&m.userData.kc.visible)glow(lg,m.userData.kc.userData.base.x*TS-camX,(m.userData.kc.userData.base.z)*TS-camY,90*fl,'255,150,70',.8*Math.min(1,nk));
        if(S.L==='s'&&S.dream)for(let r=r0;r<=r1;r+=2)for(let c=c0;c<=c1;c+=2)if(dreamAt(c,r))glow(lg,c*TS+16-camX,r*TS+16-camY,40,'170,80,220',.25);}
      if(nk>0&&ART2)for(const p of ACC)if(p.f==='two'){const a=L2P[p.id],q=[1,3,5].map(i=>parseInt(a.light.substr(i,2),16)).join();glow(lg,p.c*TS+16+(p.dx||0)-camX,p.y-(p.big?LIFT2[p.id]||40:20)-camY,a.radius*2,q,Math.min(1,a.night_alpha*3)*Math.min(1,nk)*(FD.get(p)||1));} // the lands' own lamps, embers and candles light the dark
      if(isLand(S.L))landLight(lg,(x,y,r,c,a)=>glow(lg,x,y,r,c,a),props,camX,camY,BW,BH,t,nk);
      g.globalCompositeOperation='multiply';g.drawImage(lmc,0,0);g.globalCompositeOperation='lighter';
      if(S.L==='s'&&nk>0&&landingLit()){const [c,r]=SECRETS.landing.at;glow(g,c*TS+16-camX,r*TS-14-camY,22*fl,'255,170,70',.45*Math.min(1,nk));}
      if(S.L==='s'&&nk>0){BEACONS.forEach(([c,r],i)=>{if(S.lit&&S.lit[i])glow(g,c*TS+16-camX,r*TS-camY,26*fl,'255,130,40',.4*Math.min(1,nk));});
        }
      }
      else if(deep){lg.globalCompositeOperation='source-over';lg.fillStyle='rgb(112,116,156)';lg.fillRect(0,0,BW,BH);lg.globalCompositeOperation='lighter';
        glow(lg,H.x-camX,H.y-20-camY,150+Math.sin(t*9)*4,'255,190,120',.8);
        for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const k=TD(c,r);if(k==='C'||k==='m')glow(lg,c*TS+16-camX,r*TS+14-camY,56,k==='C'?'150,190,255':'200,140,235',.6);}
        g.globalCompositeOperation='multiply';g.drawImage(lmc,0,0);g.globalCompositeOperation='lighter';}
      for(const p of ps){p.age+=dt;p.vx*=.95;p.vy=p.vy*.95+40*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}ps=ps.filter(p=>p.age<p.life);
      for(const p of ps){g.globalAlpha=Math.max(0,1-p.age/p.life);g.fillStyle=p.c;g.fillRect(Math.round(p.x-camX),Math.round(p.y-camY),p.s,p.s);}g.globalAlpha=1;
      g.globalCompositeOperation='source-over';draw13(dt,false);
      if(surf){placeLight(t);drawAir(t);if(S.L==='s')rain(t);else landAir(g,camX,camY,BW,BH,STILL?0:t);}
      // v0.75 (readable play): the miller's moths fly for the mill. A dashed ember line runs from each to Emberfall, crawling toward the village, and a small red chevron over its head
      if(!fight&&S.L==='s'&&S.mobs)for(let i=0;i<S.mobs.length;i++){const o=S.mobs[i],m=mobs[i];if(!o||!o.raid||!o.alive||o.L!=='s')continue;const on=m&&m.visible;
        const x=on?m.position.x*TS-camX:(o.c+.5)*TS-camX,y=(on?(m.userData.base.z+.1)*TS:(o.r+.6)*TS)-camY-8,vx=(VILLAGE[0]+.5)*TS-camX,vy=(VILLAGE[1]+.5)*TS-camY,pl=.55+.35*Math.sin(t*4);
        g.save();g.setLineDash([7,5]);g.lineDashOffset=STILL?0:-t*24;g.lineWidth=5;g.strokeStyle='rgba(20,8,4,.7)';g.beginPath();g.moveTo(x,y);g.lineTo(vx,vy);g.stroke();
        g.lineWidth=3;g.strokeStyle=`rgba(255,${STILL?170:Math.round(150+50*pl)},80,${(.8+.2*pl).toFixed(2)})`;g.stroke();g.restore();if(!on)continue;
        const hy=Math.round(y-m.userData.size*32*1.1-10+(STILL?0:Math.sin(t*5)*2)),hx=Math.round(x);g.save();g.translate(hx,hy);g.scale(1.5,1.5);g.translate(-hx,-hy);g.fillStyle='#1a0806';g.beginPath();g.moveTo(hx-7,hy-2);g.lineTo(hx,hy+6);g.lineTo(hx+7,hy-2);g.lineTo(hx+7,hy-6);g.lineTo(hx,hy+2);g.lineTo(hx-7,hy-6);g.closePath();g.fill();
        g.fillStyle='#ff6a3a';g.beginPath();g.moveTo(hx-5,hy-3);g.lineTo(hx,hy+3);g.lineTo(hx+5,hy-3);g.lineTo(hx+5,hy-5);g.lineTo(hx,hy);g.lineTo(hx-5,hy-5);g.closePath();g.fill();g.restore();}
      // v0.76 (readable play): a grizzled monster that carries your keepsake glints: a gold four-point spark over its head, after the lighting so it reads at night
      if(!fight&&S.mobs)for(let i=0;i<S.mobs.length;i++){const o=S.mobs[i],m=mobs[i];if(!o||!o.ks||!o.alive||o.L!==S.L||!m||!m.visible)continue;
        const x=Math.round(m.position.x*TS-camX),y=Math.round((m.userData.base.z+.1)*TS-camY-8-m.userData.size*32*1.1-14+(STILL?0:Math.sin(t*3+i)*2)),k=STILL?1:.75+.35*Math.sin(t*5+i),R=12*k,r=3;
        g.save();g.translate(x,y);{const gl=g.createRadialGradient(0,0,0,0,0,22);gl.addColorStop(0,'rgba(255,220,120,.55)');gl.addColorStop(1,'rgba(255,200,90,0)');g.fillStyle=gl;g.fillRect(-22,-22,44,44);}if(!STILL)g.rotate(Math.sin(t*1.5+i)*.25);g.fillStyle='rgba(20,10,4,.75)';g.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,d=(j%2?r:R)+2;g.lineTo(Math.cos(a)*d,Math.sin(a)*d);}g.closePath();g.fill();
        g.fillStyle='#ffe28a';g.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,d=j%2?r:R;g.lineTo(Math.cos(a)*d,Math.sin(a)*d);}g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-1,-1,2,2);g.restore();
        if(!STILL&&Math.random()<dt*3)ps.push({x:x+camX+(Math.random()-.5)*16,y:y+camY+(Math.random()-.5)*10,vx:(Math.random()-.5)*10,vy:-18,age:0,life:.8,c:'#ffd76a',s:2});}
      // fog of war: what you haven't seen is dark, with soft edges
      const seen=S.seen&&S.seen[S.L];if(seen){const id=fogx.createImageData(W,HH);for(let i=0;i<W*HH;i++){id.data[i*4+3]=seen[i]==='1'?0:255;}fogx.putImageData(id,0,0);
        g.save();g.imageSmoothingEnabled=true;const fx0=Math.floor(camX/TS)-LO-2,fy0=Math.floor(camY/TS)-LO-2,fw=Math.ceil(BW/TS)+5,fh=Math.ceil(BH/TS)+5;for(const o of [-TS/2,TS/2])g.drawImage(fogc,fx0,fy0,fw,fh,(fx0+LO)*TS-camX+o,(fy0+LO)*TS-camY+o,fw*TS,fh*TS);g.restore();g.imageSmoothingEnabled=false;}
      // vignette
      const v=g.createRadialGradient(BW/2,BH/2,BH*.3,BW/2,BH/2,BH*.75);v.addColorStop(0,'rgba(8,4,10,0)');v.addColorStop(1,`rgba(8,4,10,${night?.5:.3})`);g.fillStyle=v;g.fillRect(0,0,BW,BH);
      if(flash>0){g.fillStyle=`rgba(255,250,235,${(flash*.6).toFixed(2)})`;g.fillRect(0,0,BW,BH);flash=Math.max(0,flash-dt*1.5);}
      // to the screen, crisp, with shake
      shake=Math.max(0,shake-dt*20);const k=cv.width/BW,sx=shake?(Math.random()-.5)*shake*k:0,sy=shake?(Math.random()-.5)*shake*k:0;
      X.imageSmoothingEnabled=false;X.setTransform(1,0,0,1,0,0);X.fillStyle='#000';X.fillRect(0,0,cv.width,cv.height);X.drawImage(lo,0,0,BW,BH,sx,sy,cv.width,cv.height);
      // the 3D camera lands on this picture, so numbers and bubbles in #fxl stay over the right heads
      cam.matrixWorldInverse.identity();const ax=2*TS/BW,ay=2*TS/BH;
      cam.projectionMatrix.set(ax,0,0,-2*camX/BW-1, 0,ay,-ay,1+2*camY/BH-ay*.1-ay*yRef, 0,0,0,0, 0,0,0,1);
    }
    function glow(x,cx,cy,r,col,a){if(a<=0||r<=0)return;const gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,`rgba(${col},${a})`);gr.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gr;x.fillRect(cx-r,cy-r,r*2,r*2);}
    return {draw,ev,can,spot:v=>[(v.x*TS-camX)/BW,(v.z*TS-camY)/BH],/* where a figure's feet are in the picture, 0 to 1 */get houses(){return on&&!!P19;},set(v){v=v&&ready;if(v===on)return;on=v;cv.style.display=v?'block':'none';camOk=false;lastHX=null;if(!v)cam.updateProjectionMatrix();},get on(){return on;},get ready(){return ready;}};
  })();
  function frame(ms){
    requestAnimationFrame(frame);
    const raw=ms-last,dt=Math.min(.05,raw/1000);last=ms;if(raw>0&&raw<500)fpsAvg=fpsAvg*.95+(1000/raw)*.05;
    const fight=(S.screen==='combat'||busy)&&arena,map=S.screen==='map'&&!fight;
    const bed=PX.can('oruun')&&!window.NOPX; // the painted last fight, once its art is in
    V2.set(!!fight&&S.L==='A_oruun'&&!window.NO2D&&!bed);
    PX.set(!window.NO2D&&!window.NOPX&&((!!fight||map)&&(S.L==='s'||isLand(S.L)||S.L==='d'&&PX.can('deep'))||!!fight&&(S.L==='A_den'||(arena.key!=='oruun'||bed)&&S.L==='A_'+arena.key)&&PX.can(arena.key))); // batch 07 and 09: the Deep, the dens and every demigod arena whose drawings are there are flat
    if(!fight&&!map)return;
    if(stopT>0&&!still){stopT-=raw/1000;hero.material.userData.uf.value=hero.userData.white>0?1:0;if(V2.on)V2.draw(ms,0,hero,foeMesh());else if(PX.on)PX.draw(ms,0,hero.userData,foeMesh(),fight);else PP.draw(still?0:ms);return;} // freeze frame on impact
    const L=S.L,lay=LAY[L],tick=Math.floor(ms/330);
    if(tick!==lastTick&&!still){lastTick=tick;lay.anims.forEach(a=>a.B.uvAttr.array.set(uvOf(a.cells[Math.floor((tick+a.off)/a.slow)%a.cells.length],1),a.q*8));lay.LAND.uvAttr.needsUpdate=true;lay.PROPS.uvAttr.needsUpdate=true;}
    const F=fight?foeMesh():null,hu=hero.userData,ht=fight?at(L,arena.hx,arena.hz).setY(at(L,arena.hx,arena.hz).y+featY(arena.hx,arena.hz)):at(L,S.px,S.pz),gap=hu.base.distanceTo(ht);
    if(gap>.06){const dx=ht.x-hu.base.x;if(Math.abs(dx)>.02)face=dx<0?-1:1;}
    if(fight&&F){const dx=F.userData.base.x-hu.base.x;if(Math.abs(dx)>.3)face=dx<0?-1:1;}
    { const tk=fight?S.L+arena.hx+','+arena.hz:S.L+S.px+','+S.pz; // a step was taken: kick up the ground where the foot left
      if(tk!==lastStepK){if(lastStepK&&lastStepK[0]===S.L&&!still&&gap<3)kickDust(hu.base,groundOf(S.L,fight?arena.hx:S.px,fight?arena.hz:S.pz));lastStepK=tk;} }
    hu.base.lerp(ht,.3);
    upd(hero,F,ms,dt);
    if(hu.die<=0&&hero.material.transparent){hero.material.transparent=false;hero.material.alphaTest=.5;hero.material.opacity=1;hero.material.needsUpdate=true;}
    if(hu.die<=0){hero.scale.set(face,1,1);hero.material.map=heroTexOf(S.style||'melee',S.cls)[gap>.06?Math.floor(ms/130)%2:0];if(gap>.06&&!still)hero.position.y+=Math.abs(Math.sin(ms/85))*.14;squash(hero);}
    if(fight&&F&&arena){const t=at(L,arena.fx,arena.fz);t.y+=featY(arena.fx,arena.fz);if(F.userData.base.distanceTo(t)>6)F.userData.base.copy(t);else F.userData.base.lerp(t,.2);}
    heroRing.visible=foeRing.visible=!!(fight&&F&&S.screen==='combat');
    if(heroRing.visible){heroRing.position.set(hu.base.x,hu.base.y+.06,hu.base.z-.12);foeRing.position.set(F.userData.base.x,F.userData.base.y+.06,F.userData.base.z-.12);const s=1+Math.sin(ms/300)*.06;heroRing.scale.set(s,s,1);foeRing.scale.set(s,s,1);}
    feats(ms);
    sites.forEach(m=>{if(m.visible)upd(m,m===F?hero:null,ms,dt);else m.userData.sh.visible=false;});
    chests.forEach(m=>{if(m.visible)upd(m,null,ms,dt);else m.userData.sh.visible=false;});
    frags.forEach(m=>{if(m.visible)upd(m,null,ms,dt);else m.userData.sh.visible=false;});
    bldCards.forEach(m=>{if(!m.visible){m.userData.sh.visible=false;return;}upd(m,null,ms,dt);
      if(m.userData.bk==='tower'&&map&&!still&&manned()&&light()<.9&&Math.random()<.05){const p=m.userData.base.clone();p.y+=1.75;p.x+=.1;emit(p,{n:1,colors:['#ffd860','#fff4c0'],speed:.12,up:.4,life:.8,size:.07,spread:.2});}
      if(m.userData.bk==='forge'&&map&&!still&&Math.random()<.14){const p=m.userData.base.clone();p.y+=.8;p.x+=.05;emit(p,{n:1,colors:['#ff8c2a','#ffd060','#fff6dc'],speed:.16,up:.55,life:1.1,size:.07,spread:.25});}}); // v0.26: her fire throws sparks day and night
    gCards.forEach((m,i)=>{const g=S.guards&&S.guards[i],u=m.userData;if(!m.visible||!g){u.sh.visible=false;return;}const t=at('s',g.c,g.r);
      if(u.base.distanceTo(t)>4)u.base.copy(t);else{const dx=t.x-u.base.x;if(Math.abs(dx)>.05)u.face=dx<0?-1:1;u.base.lerp(t,.1);}
      const wk=u.base.distanceTo(t)>.08;m.material.map=guardTex[wk?Math.floor(ms/150)%2:light()<.9?Math.floor(ms/400)%2:0];upd(m,null,ms,dt);m.scale.x*=u.face;if(wk&&!still)m.position.y+=Math.abs(Math.sin(ms/95))*.08;
      if(map&&!still&&light()<.9&&Math.random()<.07){const p=u.base.clone();p.x-=.3*u.face;p.y+=.45;emit(p,{n:1,colors:['#ffd860','#fff4c0'],speed:.08,up:.3,life:.7,size:.06,spread:.1});}}); // v0.22: the watch walks, lanterns lit at night
    hCards.forEach(m=>{const gl=m.userData.glow;if(!m.visible){m.userData.sh.visible=false;gl.visible=false;return;}upd(m,null,ms,dt);m.scale.y=1;
      const lit=homesLit()&&light()<.9;gl.visible=lit;if(lit){gl.position.set(m.userData.base.x,m.userData.base.y+.05,m.userData.base.z+.2);gl.material.opacity=(.9-light())*.7+.05*Math.sin(ms/300+m.userData.cr[0]);}
      if(map&&!still&&!PX.houses&&homesLit()&&Math.random()<.012){const p=m.userData.base.clone();p.x+=.35;p.y+=1.45;emit(p,{n:1,colors:['#c8c0b8','#a8a098'],speed:.1,up:.5,life:2,size:.16,grow:1.5,alpha:.5,spread:.05});}});
    placeBark();placeCall(ms);
    vCards.forEach((m,i)=>{const p=vPos[i],u=m.userData;if(!m.visible||!p){u.sh.visible=false;return;}const t=at('s',p[0],p[1]);
      if(u.base.distanceTo(t)>4)u.base.copy(t);else{const dx=t.x-u.base.x;if(Math.abs(dx)>.05)u.face=dx<0?-1:1;u.base.lerp(t,.06);}
      const wk=u.base.distanceTo(t)>.08;m.material.map=vTex[i%2][wk?Math.floor(ms/170)%2:0];upd(m,null,ms,dt);m.scale.x*=u.face;if(wk&&!still)m.position.y+=Math.abs(Math.sin(ms/110))*.06;});
    mCards.forEach(m=>{const u=m.userData,gl=u.glow;if(!m.visible){u.sh.visible=false;if(gl)gl.visible=false;return;}upd(m,null,ms,dt);m.scale.y=1; // v0.24: landmarks
      if(u.mk==='vessa'){m.material.map=lampTex[Math.floor(ms/300)%2];const lit=light()<.9;gl.visible=lit;if(lit){gl.position.set(u.base.x,u.base.y+.05,u.base.z+.2);gl.material.opacity=(.95-light())*.75+.05*Math.sin(ms/240);if(map&&!still&&Math.random()<.05){const p=u.base.clone();p.y+=1.5;emit(p,{n:1,colors:['#f4f0e0','#fff4c0'],speed:.5,up:.2,life:1.2,size:.06,spread:.6});}}}});
    {const k=chainQ(),q=k&&S.quests[k],on=!!(map&&S.L==='s'&&q&&q.st===2);qMark.visible=qBeam.visible=on; // v0.28
      if(on){const [c,r]=CHAIN[k].find.at,p=at('s',c,r);qMark.position.set(c+.5,p.y+1.25+.1*Math.sin(ms/300),r+.5);qBeam.position.set(c+.5,p.y+1.6,r+.5);qBeam.rotation.y=ms/1400;qBeam.material.opacity=.22+.1*Math.sin(ms/500);
        if(!still&&Math.random()<.06)emit(new THREE.Vector3(c+.3+Math.random()*.4,p.y+.2,r+.5),{n:1,colors:['#f0d060','#fff6c0'],up:1.4,speed:.1,life:1.4,size:.07});}}
    {const q=findQ(),on=!!(map&&S.L==='s'&&q&&q.st===1);QUESTS.bog.find.spots.forEach(([c,r],i)=>{const g=gCardsF[i],v=on&&!(q.s||[]).includes(i)&&S.seen.s[kAt(c,r)]==='1';g.visible=v; // v0.30: Greta's ring
      if(v){const p=at('s',c,r),tw=Math.sin(ms/260+i*2.1);g.position.set(c+.5,p.y+.55+.06*tw,r+.5);g.material.opacity=.55+.45*Math.max(0,tw);g.material.rotation=ms/900+i;const sc=.5+.2*Math.max(0,tw);g.scale.set(sc,sc,1);
        if(!still&&Math.random()<.03)emit(new THREE.Vector3(c+.5,p.y+.5,r+.5),{n:3,colors:['#fff6c0','#ffffff'],ring:.3,speed:.6,life:.5,size:.05});}});}
    {const B=SECRETS.bees;if(B){if(!skep){skep=card('skep',1.05);skep.userData.kind='house';skep.userData.base.copy(at('s',B.at[0],B.at[1]));skep.visible=false;} // v0.38: the old skeps, and their bees by day
      const sv=!!map&&S.L==='s'&&!!(S.flags.finds&&S.flags.finds.bees);skep.visible=sv;if(sv){upd(skep,null,ms,dt);const bp=skep.userData.base,nr=Math.abs(S.px-B.at[0])+Math.abs(S.pz-B.at[1])<=10;
        if(nr&&!still&&beesOut()&&Math.random()<.3){const a=Math.random()*6.283,d=.3+Math.random()*2.6;emit(new THREE.Vector3(bp.x+Math.cos(a)*d,bp.y+.35+Math.random()*.6,bp.z+Math.sin(a)*d*.7),{n:1,colors:['#f0d060','#ffe890','#3a2a10'],speed:.7,up:.25,life:.9,size:.06,spread:.3});}
        if(nr&&!still&&honeyReady()&&Math.random()<.06)emit(new THREE.Vector3(bp.x+(Math.random()-.5)*.5,bp.y+.55,bp.z+.1),{n:1,colors:['#ffb020','#f0d060'],speed:.05,up:-.4,life:.8,size:.07});}
      else skep.userData.sh.visible=false;}}
    {const X=SECRETS.warden;if(X){if(!wdoor){wdoor=card('wdoor',1.6);wdoor.userData.kind='house';wdoor.userData.base.copy(at('d',X.at[0],X.at[1]+1));wdoor.userData.base.z-=.08;wdoor.rotation.x=-.2;wdoor.visible=false; // v0.39: a landmark halfway down the long west walk: a door and a kept lamp
        wlamp=new THREE.Sprite(new THREE.SpriteMaterial({map:glintTex,color:0xffa040,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));wlamp.renderOrder=7;scene.add(wlamp);}
      const got=!!(S.flags.finds&&S.flags.finds.warden),v=!!map&&S.L==='d'&&S.seen.d[kAt(X.at[0],X.at[1])]==='1';wdoor.visible=v;wlamp.visible=v;
      if(got!==wdoorOpen){wdoorOpen=got;wdoor.material.map=mkTex(spr(got?'wdoor2':'wdoor'));wdoor.material.needsUpdate=true;}
      if(v){upd(wdoor,null,ms,dt);wdoor.userData.sh.visible=false;const b=wdoor.userData.base,fl=.75+.25*Math.sin(ms/170)*Math.sin(ms/53);wlamp.position.set(b.x,b.y+1.3,b.z+.1);const sc=(got?1.5:1.1)*(.85+.15*fl);wlamp.scale.set(sc,sc,1);wlamp.material.opacity=(got?.95:.7)*fl;
        if(!still&&Math.random()<.06)emit(new THREE.Vector3(b.x+(Math.random()-.5)*.2,b.y+1.3,b.z+.15),{n:1,colors:['#ffb040','#ffd890','#ff8020'],up:.5,speed:.08,life:1,size:.06});}}}
    {const F=(S.flags&&S.flags.finds)||{};for(const id in SECRETS){const X=SECRETS[id],[c,r]=X.at,p=at(X.L,c,r);let m=sCards[id];if(!m){m=sCards[id]=new THREE.Sprite(new THREE.SpriteMaterial({map:glintTex,color:0xf0d060,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.renderOrder=7;scene.add(m);} // v0.34: secrets: a small gold star where you found one
      const on=!!map&&S.L===X.L,got=!!F[id];m.visible=on&&got;if(m.visible){const tw=Math.sin(ms/700+c);m.position.set(c+.5,p.y+.95+.08*tw,r+.5);m.material.opacity=.8+.2*tw;m.material.rotation=ms/2400;m.scale.set(.85+.1*tw,.85+.1*tw,1);if(!still&&Math.random()<.05)emit(new THREE.Vector3(c+.5,p.y+.5,r+.5),{n:1,colors:['#f0d060','#fff6c0'],up:.6,speed:.1,life:1,size:.08});} // v0.35: the found star reads on a phone (was half the size, low)
      const near=on&&!got&&S.seen[X.L][kAt(c,r)]==='1'&&Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))<=4;
      if(near&&!still&&Math.random()<.22)emit(new THREE.Vector3(c+.15+Math.random()*.7,p.y+.25,r+.2+Math.random()*.6),{n:1,colors:['#e8f0d0','#fff6c0','#c8e0a0','#ffffff'],up:1,speed:.14,life:1.5,size:.09}); // v0.35: the ground gives it away more plainly
      if(near&&!sHint[id]){sHint[id]=1;sfx('shimmer');if(!still)emit(new THREE.Vector3(c+.5,p.y+.4,r+.5),{n:14,colors:['#fff6c0','#e8f0d0'],ring:.5,speed:.5,up:.5,life:.9,size:.08});}else if(!near&&sHint[id]&&Math.max(Math.abs(S.px-c),Math.abs(S.pz-r))>6)sHint[id]=0;
      if(id==='burners'&&got&&on&&burnersLit()&&!still){const fp=at('s',30,16);if(Math.random()<.4)emit(new THREE.Vector3(30.5+(Math.random()-.5)*.3,fp.y+.15,16.5),{n:1,colors:['#ff8c2a','#ffd060','#ffb040'],up:.9,speed:.12,life:.9,size:.09});if(Math.random()<.08)emit(new THREE.Vector3(30.5,fp.y+.6,16.5),{n:1,colors:['#5a5048','#3a3430'],up:1.2,speed:.08,life:2.2,size:.14});}}} // v0.35: the burners' fire at night // before it is found, the reeds give it away when you are close
    {const q=homeQ(),st=q?q.st:0,on=!!(map&&S.L==='s'&&(st===1||st===2));tamCard.visible=on;tMark.visible=tBeam.visible=on&&st===1; // v0.29: Tam
      if(on){const u=tamCard.userData,at0=st===1?QUESTS.thorn.home.at:(S.prev&&(S.prev[0]!==S.px||S.prev[1]!==S.pz)?S.prev:[S.px-1,S.pz]),t=at('s',at0[0],at0[1]);
        if(u.base.distanceTo(t)>4)u.base.copy(t);else{const dx=t.x-u.base.x;if(Math.abs(dx)>.05)u.face=dx<0?-1:1;u.base.lerp(t,.08);}
        upd(tamCard,null,ms,dt);tamCard.scale.x*=u.face;const wk=u.base.distanceTo(t)>.08;if(wk&&!still)tamCard.position.y+=Math.abs(Math.sin(ms/100))*.07;
        if(st===1){const [c,r]=at0,p=at('s',c,r);tMark.position.set(c+.5,p.y+1.05+.1*Math.sin(ms/300),r+.5);tBeam.position.set(c+.5,p.y+1.6,r+.5);tBeam.rotation.y=-ms/1400;tBeam.material.opacity=.22+.1*Math.sin(ms/500);
          if(!still&&Math.random()<.05)emit(new THREE.Vector3(c+.3+Math.random()*.4,p.y+.2,r+.5),{n:1,colors:['#f0d060','#fff6c0'],up:1.4,speed:.1,life:1.4,size:.07});}}
      else tamCard.userData.sh.visible=false;}
    pCards.forEach((m,i)=>{const u=m.userData,show=m.visible&&map;u.ask.visible=show&&!!S.cls&&folkNews(u.pk);if(u.kglow){const kv=u.kc.visible&&map;u.kglow.visible=kv;if(kv){u.kglow.position.set(u.kc.userData.base.x,u.kc.userData.base.y+.05,u.kc.userData.base.z+.3);u.kglow.material.opacity=.25+(1-light())*.55+.08*Math.sin(ms/170)+.05*Math.sin(ms/53);if(Math.random()<.04)emit(u.kc.userData.base.clone().add(new THREE.Vector3(.1,1.1,0)),{n:1,colors:['#8a8478','#6a665e'],up:.7,speed:.15,life:2.2,size:.16,grav:.4,grow:1.8,alpha:.45});}}if(u.glow){const lit=show&&S.folk&&S.folk.hild==='lit'&&light()<.95;u.glow.visible=lit;if(lit){u.glow.position.set(u.base.x+.4,u.base.y+.05,u.base.z+.2);u.glow.material.opacity=(1-light())*.9+.06*Math.sin(ms/260);}}
      if(!show){u.sh.visible=false;if(!map)m.visible=m.visible&&L==='s';return;}upd(m,null,ms,dt);m.scale.x=(hu.base.x<u.base.x?-1:1)*Math.abs(m.scale.x);if(!still)m.scale.y*=1+.02*Math.sin(ms/420+i*2);
      if(u.ask.visible)u.ask.position.set(u.base.x,u.base.y+1.3+.06*Math.sin(ms/300+i),u.base.z-.55);}); // v0.27: they turn to look at you
    if(cartCard.visible)upd(cartCard,null,ms,dt);else cartCard.userData.sh.visible=false;
    pCards.forEach(m=>{const kc=m.userData.kc;if(!kc)return;if(kc.visible)upd(kc,null,ms,dt);else kc.userData.sh.visible=false;}); // v0.37: Orrin's kiln
    beacons.forEach((m,i)=>{if(!m.visible){m.userData.sh.visible=false;return;}upd(m,null,ms,dt);
      if(S.lit&&S.lit[i]&&S.gutter&&S.gutter[i]){const k=Math.floor(ms/110+i*3)%5;m.material.map=beaconTex[k<2?0:1+(k%2)];if(!still&&map&&Math.random()<.18){const p=m.userData.base.clone();p.y+=.9;p.x+=(Math.random()-.5)*.5;emit(p,{n:1,colors:['#3a2a4a','#7a48b0','#dc84e6'],speed:.2,up:.7,life:1,size:.1,spread:.3});}} // v0.25: a guttering light flickers and smokes violet
      else if(S.lit&&S.lit[i]){m.material.map=beaconTex[1+(Math.floor(ms/160+i)%2)];if(!still&&map&&ms-lastEmber>90){lastEmber=ms;const p=m.userData.base.clone();p.y+=1.15;emit(p,{n:1,colors:['#f0d060','#d8782a','#fff6c0'],speed:.15,up:1.1,life:.9,size:.07,spread:.25});}}});
    lCards.forEach((m,i)=>{if(!m.visible){m.userData.sh.visible=false;return;}upd(m,null,ms,dt);m.material.map=lTex[light()<.9?Math.floor(ms/420+i)%2:0];m.scale.y=1;if(map&&!still&&light()<.9&&Math.random()<.05){const p=m.userData.base.clone();p.x+=.28;p.y+=1.02;emit(p,{n:1,colors:['#ffd860','#fff4c0'],speed:.08,up:.3,life:.7,size:.06,spread:.1});}}); // v0.25
    mobs.forEach((m,i)=>{const o=S.mobs[i];if(!o||!m.visible){m.userData.sh.visible=false;if(badges[i])badges[i].visible=false;return;}
      if(!(fight&&m===F)){const t=at(o.L,o.c,o.r);if(m.userData.base.distanceTo(t)>4)m.userData.base.copy(t);else m.userData.base.lerp(t,.35);}
      upd(m,m===F?hero:null,ms,dt);
      const T=o.tr&&TEMPER[o.tr],sz=T?T.size:1;if(sz!==1&&!(m.userData.die>0)){m.scale.x*=sz;m.scale.y*=sz;} // v0.13: tempers show in size and colour
      if(!(fight&&m===F&&m.userData.die>0)){const tn=S.c&&S.c.called===i?[1.25,.72+.18*Math.sin(ms/160),.66]:S.c&&S.c.behind&&S.c.behind.i===i?[.62,.6,.66]:T?T.tint:[1,1,1],fr=o.tr==='frenzied'?.12*Math.sin(ms/140):0;m.material.color.setRGB(Math.min(2,tn[0]+fr),tn[1],tn[2]);}
      const bd=badgeFor(i),show=!!T&&o.alive&&!fight&&m.visible&&!(m.userData.die>0);bd.visible=show; // v0.14: temper badge
      if(show){if(bd.material.map!==badgeOf(o.tr)){bd.material.map=badgeOf(o.tr);bd.material.needsUpdate=true;}const h=m.userData.size*sz;bd.position.set(m.userData.base.x,m.userData.base.y+h*.86+.24+.04*Math.sin(ms/400+i),m.userData.base.z-h*.56);}});
    if(fight&&F&&S.c&&S.c.hp>0&&S.c.hp<=S.c.maxHp*HURTAT&&!(F.userData.die>0)&&!still){const u=F.userData,h=u.size||1; // v0.38 (looks): a badly hurt foe sags, sways and pants: it may run, call or hide now
      F.scale.y*=.88;F.scale.x*=1.05;F.rotation.z+=Math.sin(ms/260)*.08;if(Math.random()<.09)emit(new THREE.Vector3(u.base.x+(Math.random()-.5)*.3*h,u.base.y+h*.78,u.base.z+.05),{n:1,colors:['#f4f0e0','#c8c4bc'],speed:.12,up:.55,life:.7,size:.07,grow:1.6,alpha:.7});
      if(S.c.sag!==S.c.key){S.c.sag=S.c.key;sfx('hurt');number(F,'badly hurt','#e07a6a','tag',-4);}}
    for(let i=S.mobs?S.mobs.length:0;i<badges.length;i++)badges[i].visible=false;
    {let ni=0;if(S.mobs&&!fight)S.mobs.forEach(o=>{if(!o.nest||!o.alive||o.L!==L||!S.seen[L]||S.seen[L][kAt(o.hc,o.hr)]!=='1')return;const n=nestFor(ni++),p=at(L,o.hc,o.hr);n.position.set(p.x,p.y+.04,p.z-.12);n.visible=true;const eg=Math.min(3,o.eggs||0),tx=nestTexs[eg];if(n.material.map!==tx){n.material.map=tx;n.material.needsUpdate=true;}n.rotation.z=Math.sin(ms/1400+ni)*.12;const ful=eg>=NESTEGGS-1&&(o.hatched||0)<NESTHATCH,ps=ful?1+.07*Math.sin(ms/180):1;n.scale.set(ps,ps,1);if(ful&&!still&&Math.random()<.04)emit(new THREE.Vector3(p.x,p.y+.15,p.z-.1),{n:1,colors:['#f2ead2','#ffd060'],up:.5,speed:.1,life:.7,size:.07}); /* v0.38: a full nest throbs */});for(let i=ni;i<nests.length;i++)nests[i].visible=false;}
    if(slash.visible){const su=slash.userData;su.t+=dt/.2;if(su.t>=1||!fight)slash.visible=false;else{slash.rotation.set(-.6,0,su.dir>0?.9-su.t*2.2:-(.9-su.t*2.2)+Math.PI);const s=.8+su.t*.5;slash.scale.set(s,s,1);slash.material.opacity=Math.min(1,(1-su.t)*2.2);}}
    { const g0=map?nextGoal():null,g=g0&&g0.c!==undefined?g0:null;pillar.visible=!!g; // v0.13: the goal pillar breathes
      if(g){const p=at(g.L,g.c,g.r);pillar.position.copy(p);const k=.75+.25*Math.sin(ms/500);pillar.children.forEach(m=>m.material.opacity=k);pillar.scale.set(1+.08*Math.sin(ms/330),1,1);
        if(!still&&ms-lastGoalP>160){lastGoalP=ms;const q=p.clone();q.y+=.3;emit(q,{n:1,colors:['#fff6c0','#f0d060'],speed:.1,up:1.6,life:1.1,size:.08,spread:.6});}
        if(g.id!==lastGoal){if(lastGoal!==-1)sfx('goal');lastGoal=g.id;}} }
    if(mark.visible){markT+=dt;const s=.6+markT*1.4;mark.scale.set(s,s,1);mark.material.opacity=Math.max(0,1-markT/.7);if(markT>.7)mark.visible=false;}
    if(bell.visible){
      if(bellDrop){bellDrop.t+=dt/.24;const k=Math.min(1,bellDrop.t);bell.userData.base.lerpVectors(bellDrop.from,bellDrop.to,k*k);
        if(k>=1&&!bellDrop.done){bellDrop.done=1;shake=.6;emit(bellDrop.mid,{n:18,colors:['#f0d060','#fff6c0','#c89a3a'],speed:3,life:.5,size:.14,grav:-4});}
        if(bellDrop.t>1.9){bell.visible=false;bellDrop=null;}}
      else bell.userData.base.y+=Math.sin(ms/200)*.004;
      upd(bell,null,ms,dt);
    }
    parts.forEach(m=>{const u=m.userData;if(u.life<=0)return;u.life-=dt;if(u.life<=0){m.visible=false;return;}
      m.position.addScaledVector(u.vel,dt);u.vel.y+=u.grav*dt;const a=u.life/u.max,s=u.size*(1+u.grow*(1-a));m.scale.set(s,s,1);m.material.opacity=Math.min(1,a*1.6)*u.alpha;});
    if(map&&ms>nextPl){nextPl=ms+6000+Math.random()*9000;const s=placeSound();if(s){sfx(s);if(s==='pl_water')nextPl=ms+2300;}} // v0.69: places.js
    if(map&&!still&&ms-lastSmoke>420&&lay.smokers.length){lastSmoke=ms;const s=lay.smokers[Math.floor(Math.random()*lay.smokers.length)];if(!(s[3]&&window.__AMB&&PX.on))emit(new THREE.Vector3(s[0],s[1],s[2]),{n:1,colors:L==='d'?['#8a7aa8','#6a5a80']:['#c8c0b8','#a8a098'],speed:.12,up:.55,life:2.4,size:.2,grow:1.6,alpha:.55,spread:.05});}
    if(map&&!still&&L==='s'&&!isArenaL(L)&&Math.random()<(light()<.62?.35:.08)){const c=S.px+Math.round((Math.random()-.5)*12),r=S.pz+Math.round((Math.random()-.5)*10),t=tileAt('s',c,r); // v0.37 (looks): the surface walks live: fireflies over the grass and reeds by night, seed-fluff on the wind by day; none in the dream
      if('.:r,'.includes(t)&&S.seen.s[kAt(c,r)]==='1'&&!dreamAt(c,r)&&!(c===S.px&&r===S.pz)){const p=at('s',c,r).clone();p.x+=(Math.random()-.5)*.8;p.z+=(Math.random()-.5)*.8;
        if(light()<.62){p.y+=.25+Math.random()*.5;emit(p,{n:1,colors:t==='r'?['#b8ff9a','#e0ff8a']:['#f0ff9a','#d8ff70','#fff2a0'],up:.12,speed:.22,life:2.8,size:.11,spread:.2,alpha:1});}
        else{p.y+=.35+Math.random()*.4;emit(p,{n:1,colors:['#fffbe8','#f4eed8'],up:.06,speed:.35,life:2.8,size:.045,spread:.2,grav:-.02,alpha:.8});}}}
    if(map&&!still&&L==='d'&&lay.mossers&&Math.random()<.22){const near=lay.mossers.filter(m=>Math.abs(m[0]-S.px)+Math.abs(m[2]-S.pz)<9&&S.seen.d[kAt(Math.floor(m[0]),Math.floor(m[2]))]==='1');if(near.length){const s=near[Math.floor(Math.random()*near.length)];emit(new THREE.Vector3(s[0]+(Math.random()-.5)*.6,s[1],s[2]+(Math.random()-.5)*.5),{n:2,colors:['#7af0d0','#b8fff0','#5ad0b0'],up:.4,speed:.05,life:1.8,size:.09,spread:.15});}} // v0.36: spores drift up from the glow-moss
    if(fight&&F)focus.lerp(hu.base.clone().lerp(F.userData.base,.5),.12);else focus.lerp(hu.base,.12);
    const fd=fight&&F?Math.hypot(F.userData.base.x-hu.base.x,F.userData.base.z-hu.base.z):0;kick*=.9;
    zm+=((fight?Math.min(1.02,.68+.07*fd)-.1*kick:zoomed?2.6:1.5)-zm)*(kick>.05?.3:.12);
    const fz=L==='d'?.6:1;scene.fog.near=16*Math.max(zm,1)*fz;scene.fog.far=38*Math.max(zm,1)*fz;
    shake*=.85;const sx=shake>.02?(Math.random()-.5)*shake:0,sy=shake>.02?(Math.random()-.5)*shake:0;
    const OC=fight&&L==='A_oruun'?(window.__ORUC||{h:8.5,d:10,ly:2}):null; // visuals live: Oruun's fight is framed lower, so he towers over the arena
    if(OC){cam.position.set(focus.x+sx,focus.y+OC.h*zm+sy,focus.z+OC.d*zm);cam.lookAt(focus.x+sx,focus.y+OC.ly,focus.z-.6);}else{
    cam.position.set(focus.x+sx,focus.y+12*zm+sy,focus.z+8.5*zm);cam.lookAt(focus.x+sx,focus.y+(fight?.5:0),focus.z-.6);}
    mists.forEach(m=>{m.position.x=m.userData.x+Math.sin(ms/4000+m.userData.ph)*1.6;});
    for(let i=0;i<MN;i++){const o=mo[i];o[1]=(o[1]+dt*o[3])%5;mp[i*3]=focus.x+o[0]+Math.sin(ms/1500+i)*.3;mp[i*3+1]=focus.y+.2+o[1];mp[i*3+2]=focus.z-2+o[2];}
    mgeo.attributes.position.needsUpdate=true;
    { const nt=L==='s'&&light()<.7,dd=L==='d';amb.material.color.set(dd?0x9a8ab8:nt?0xc8ff70:0xfff0b0);amb.material.size=nt?.13:.08;amb.material.opacity=dd?.45:nt?.9*(0.6+0.4*Math.sin(ms/300)):.55;
      for(let i=0;i<AN;i++){const o=ao2[i];o[3]+=dt*o[4];const x=focus.x+o[0]+Math.sin(o[3])*(nt?.6:.3),y=focus.y+.3+o[1]+(nt?Math.sin(o[3]*1.7)*.3:(o[3]*.15)%3),z=focus.z-2+o[2]+(dd?0:Math.cos(o[3]*.7)*.4);
        ap[i*3]=x;ap[i*3+1]=dd?focus.y+.2+((o[1]+o[3]*.05)%2.5):y;ap[i*3+2]=z;}ageo.attributes.position.needsUpdate=true; }
    $('vig').style.opacity=L==='d'?1:Math.min(1,.55+(1-light())*.6);
    ORU.update(ms/1000,dt,F);
    LU.uLan.value.x=hero.position.x;LU.uLan.value.y=hero.position.z-.12; // visuals pass: the lantern walks with the hero
    if(V2.on)V2.draw(ms,dt,hero,F);else if(PX.on)PX.draw(ms,dt,hero.userData,F,fight);else PP.draw(still?0:ms);
    FX8.draw(dt);
  }
  $('gl').addEventListener('click',e=>{
    if(S.screen==='combat'&&!busy){const b=$('gl').getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:-(e.clientY-b.top)/b.height*2+1},cam);
      const hit=ray.intersectObject(LAY[S.L].land)[0];if(hit){const q=hit.point.clone().addScaledVector(ray.ray.direction,.02);act('cmove',Math.floor(q.x)+','+Math.floor(q.z));}return;}
    if(S.screen!=='map'||busy||worldBusy){tripHalt();return;}audio.unlock();
    const b=$('gl').getBoundingClientRect();
    ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:-(e.clientY-b.top)/b.height*2+1},cam);
    const mh=ray.intersectObjects(mobs.filter(m=>m.visible))[0];
    let c,r;
    if(mh){const i=mobs.indexOf(mh.object);c=S.mobs[i].c;r=S.mobs[i].r;}
    else{const lay=LAY[S.L],hit=ray.intersectObjects([lay.land,lay.props])[0];if(!hit)return;
      const q=hit.point.clone().addScaledVector(ray.ray.direction,.02);c=Math.floor(q.x);r=Math.floor(q.z);}
    if(!mh){const ph=ray.intersectObjects(pCards.filter(m=>m.visible))[0];if(ph){const k=PEOPLE[ph.object.userData.pk].at;c=k[0];r=k[1];}}
    if(!mh){const bh=ray.intersectObjects(beacons.filter(m=>m.visible))[0];if(bh){const i=beacons.indexOf(bh.object);c=BEACONS[i][0];r=BEACONS[i][1];}}
    if(S.L==='s'&&tileAt('s',c,r)==='G'&&Math.abs(c-S.px)+Math.abs(r-S.pz)<=1){act('seals');return;}
    if(tapTile(c,r)){const p=at(S.L,c,r);mark.position.set(p.x,p.y+.05,r+.5);mark.visible=true;markT=0;ov.visible=false;sfx('ui');}
    else status();
  });
  window.addEventListener('resize',fit);
  requestAnimationFrame(frame);
  return {sync,status,play:q=>q.forEach(f=>setTimeout(()=>run(f),f.t)),cells:()=>nCell,fps:()=>fpsAvg};
}
document.addEventListener('keydown',e=>{
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!d||S.screen!=='map'||busy||worldBusy){tripHalt();return;}e.preventDefault();tapTile(S.px+d[0],S.pz+d[1]);
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;act(b.dataset.a,b.dataset.v);});
function start(d){if(d&&d.screen&&(d.dream||d.screen==='title'))S=fixSave(d);
  try{world=buildWorld();}catch(e){$('stat').textContent='The 3D view could not start on this device ('+e.message+').';}
  render();}
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});

