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

