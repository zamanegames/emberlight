/* Batch 11 (ChatGPT, approved by the director, 22 Dec 2026): Dark Walnut and Antique Brass. Files and stylesheet: px/b11/.
   ui11() only labels what render() has just drawn; every rule in walnut.css hangs off #app[data-ui11]. No game rules here. */
const UI11={map:'map',combat:'fight',scene:'story',event:'story',notice:'story',village:'story',smith:'shop',bforge:'shop',still:'shop',gifts:'shop',quests:'journal',seals:'journal',create:'menu',path:'menu',talents:'menu',ending:'menu'};
const ui11ic=n=>'px/b11/icon-'+n+'.png';
function ui11(){
  const app=$('app');if(!app||!app.dataset||!app.querySelectorAll)return; // the bots run without a page
  const mode=UI11[S.screen];if(mode)app.dataset.ui11=mode;else{delete app.dataset.ui11;return;}
  app.querySelectorAll('.bar').forEach(b=>{b.classList.add('u11-meter');if(b.firstElementChild)b.firstElementChild.classList.add('u11-fill');});
  const st=$('stats'),icon=(el,n)=>{if(el&&!el.querySelector('.u11-icon'))el.insertAdjacentHTML('afterbegin','<img class="u11-icon" alt="" src="'+ui11ic(n)+'"> ');};
  const nums=[...st.querySelectorAll(':scope>span.num')];
  for(const e of nums)if(/\bpot$/.test(e.textContent))e.classList.add('u11-pot');else if(e.classList.contains('g'))e.classList.add('u11-gold');else if(e.classList.contains('stir'))e.classList.add('u11-seals');else e.classList.add('u11-atk');
  icon(st.querySelector('#hpt'),'heart');icon(st.querySelector('.u11-gold'),'coin');icon(st.querySelector('.u11-pot'),'pot');icon(st.querySelector('.u11-seals'),'seal');
  if(mode!=='fight')return;
  const grid=$('main').querySelector('.grid'),q=a=>grid&&grid.querySelector('[data-a="'+a+'"]');
  const strike=q('strike'),guard=q('guard');if(strike)grid.prepend(...[strike,guard].filter(Boolean)); // Strike and Guard first, on screen and for a screen reader
  const set=(b,n)=>{const i=b&&b.querySelector('img.ic');if(i)i.src=ui11ic(n);};
  if(strike&&S.wield[S.style]==='axe')set(strike,'axe');
  if(guardWay()!=='aim')set(guard,'guard');
  set(q('heavy'),'heavy');set(q('potion'),'pot');set(grid&&grid.querySelector('[data-a="bag"]:not(.go)'),'pot');set(grid&&grid.querySelector('[data-a="bag"].go'),'back');set(q('retreat'),'back');
}
