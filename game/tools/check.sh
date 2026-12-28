#!/bin/bash
# One-command version check. Usage: bash check.sh quick | full | class <warrior|ranger|mage>
# quick (about 1 min, no game is played: the director, 28 Dec): after every change and before every publish. full (about 10 min, ONLY when the director asks for it; since v0.64 it also plays Cinder and the Twin 10 turns with each class: fightthru): the version test, at the start of a run and on the final build.
# Runs two lanes at a time (2 cores), writes every log to out/<mode>/, prints one summary. Start it with nohup ... & and read out/<mode>/SUMMARY.txt.
cd "$(dirname "$0")"; M=${1:-quick}; O=out/$M; rm -rf $O; mkdir -p $O
r(){ n=$1; shift; s=$(date +%s); "$@" > $O/$n.txt 2>&1; c=$?; echo "$n exit $c $(( $(date +%s)-s ))s" >> $O/times.txt; }
r syntax node --check game.js
case $M in
quick) (r views python3 viewcheck.py $O/views; r menus python3 menus.py menus --walk; r places python3 placecheck.py)& ;;
full)  (r sim node sim.js 24; for c in warrior ranger mage; do r sim_$c node sim.js 24 $c; done; r slow node sim.js 10 slow; r vslow node sim.js 6 vslow; r nobuild node sim.js 12 nobuild; r gentle node sim.js 6 gentle; r nightmare node sim.js 6 nightmare; r fights node fights.js 10)&
       (r views python3 viewcheck.py $O/views; r menus python3 menus.py menus --walk; r firstplay python3 firstplay.py; r smoke python3 smoke.py; r places python3 placecheck.py; r fightthru python3 arena50.py . $O/arena cinder,twin 10)& ;;
class) r sim_$2 node sim.js 24 $2; ;;
esac
wait
{ echo "CHECK $M  $(grep -oh 'rototype version [0-9.]*' game.js | head -1)"; cat $O/times.txt
  for f in $O/sim*.txt $O/slow.txt $O/vslow.txt $O/nobuild.txt $O/gentle.txt $O/nightmare.txt; do [ -f $f ] && { echo "-- $(basename $f .txt)"; head -1 $f | grep -o '^{[^}]*}\|topStir [0-9.]*\|deaths [0-9.]*' | tr '\n' ' '; echo; grep -E '^  (warrior|ranger|mage)|fell to|stuck' $f; }; done
  [ -f $O/fights.txt ] && { echo "-- boss: health left, turns, tries for wins"; awk '/fights/{print $1, $8, $10, $3"/"$5}' $O/fights.txt | paste -sd';'; }
  [ -f $O/firstplay.txt ] && grep -H 'ERRORS' $O/firstplay.txt
  [ -f $O/smoke.txt ] && grep -hE 'ERRORS|FOLD CHECK' $O/smoke.txt | sort -u | cut -c1-400
  grep -hE '^FAIL|VIEWS PASS' $O/views.txt 2>/dev/null
  grep -hA9 '^MENUS' $O/menus.txt 2>/dev/null
  grep -hE '^PLACES|^FAIL' $O/places.txt 2>/dev/null
  grep -h '^FIGHTTHRU' $O/fightthru.txt 2>/dev/null
  # one verdict line
  B=""; grep -q 'exit [1-9]' $O/times.txt && B="$B $(grep 'exit [1-9]' $O/times.txt | cut -d' ' -f1 | paste -sd,)"
  for f in firstplay smoke; do [ -f $O/$f.txt ] && ! grep -q 'ERRORS: none' $O/$f.txt && B="$B $f"; done
  grep -q 'FOLD CHECK.*FAIL' $O/smoke.txt 2>/dev/null && B="$B fold"
  [ -f $O/fightthru.txt ] && ! grep -q '^FIGHTTHRU PASS' $O/fightthru.txt && B="$B fightthru"
  [ -z "$B" ] && echo "VERDICT PASS (now judge the numbers against the targets and LOOK at views.png)" || echo "VERDICT FAIL:$B"; } > $O/SUMMARY.txt
cat $O/SUMMARY.txt
