/* ---------- v0.1.02 (the director, 29 Dec 2026): THE FOE CARD ----------
   The fight screen shows the picture, the health bars, the buttons and the last two lines of the log; nothing else.
   Tap the foe's name bar (or the foe itself) and its card opens where the buttons were: its next move (and, for a Mage,
   the one after, as before), how it fights, what its body is made of and what you have learned about it, the arena's
   one rule, and the states on it and on you. "Back to the fight" closes it. Opening it costs no turn.
   It shows only what the fight screen used to show: no new rule, no new knowledge. */
var FCARD={};
function foeCard(){
  const c=S.c,e=EN[c.key],F=FCARD||{};
  const seen=S.best&&S.best[c.key]?S.best[c.key]:{},wk=Object.keys(seen).filter(t=>seen[t]==='w'),rs=Object.keys(seen).filter(t=>seen[t]==='r');
  const learnt=wk.length||rs.length?`${wk.length?' Weak spot: <i class="good">'+wk.join(', ')+'</i>.':''}${rs.length?' Resists: <i class="bad">'+rs.join(', ')+'</i>.':''}`:' <i>Strike it to learn what hurts it.</i>';
  const chips=(F.chips||[]).length?`<p class="fcs">${F.chips.map(([t,k])=>`<i class="fc ${k}">${t}</i>`).join('')}</p>`:'';
  return `<div class="panel fcard"><div class="fhead"><h3>${c.name} <small class="dim num">${c.hp}/${c.maxHp}</small></h3><button data-a="foecard" class="fback" aria-label="Back to the fight">Back</button></div>
   <div class="fi">${F.next||''}</div>${chips}
   ${F.akey?`<p class="tip key">${F.akey}</p>`:''}
   ${e.tell?`<p>${e.tell}</p>`:''}
   <p class="dim">${bodyLine(c.key)}${learnt}</p></div>`;}
/* the name bar's small mark: gold when the next move is ordinary, red when it is a signature move */
function foeMark(){const c=S.c;if(!c)return '';let sig=false;try{sig=!!intent().sig;}catch(err){}return `<i class="fmark${sig?' sig':''}" aria-label="Open its card">${sig?'!':'i'}</i>`;}
{const oa=act;act=function(a,v){
  if(S.screen==='combat'&&S.c){
    if(a==='cmove'){const [x,z]=String(v).split(',').map(Number);if(x===S.c.fx&&z===S.c.fz)a='foecard';}
    if(a==='foecard'){if(busy)return;S.c.card=!S.c.card;S.c.bag=false;sfx('ui');render();return;}
    if(S.c.card)S.c.card=false;}
  return oa(a,v);};}
