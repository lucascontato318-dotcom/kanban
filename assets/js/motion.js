'use strict';

const sweeperArt=document.getElementById('littleSweeper').innerHTML;
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function emptyScene(filtered,index){
  if(filtered)return icon('search')+'<p>Nenhum resultado</p>';
  const lag=(index%4)*.86;
  return `<div class="dino-scene dino-tone-${index%4}" style="--offset:-${lag}s">${sweeperArt}<p>Nenhuma tarefa</p></div>`;
}

let lastProgress=null;
function updateCompletion(percent,id,scopeName,count){
  const track=$('stats'), meter=$('completion');
  const changed=lastProgress?.percent!==percent;
  const sameBoard=lastProgress?.id===id && lastProgress?.scope===scopeName;
  const celebration=sameBoard && changed && percent===100 && count>0;
  const animated=state.priorityMotion!==false&&!reduceMotion.matches;
  const value=percent+'%';
  meter.value=percent;
  $('percentage').textContent=value;
  track.classList.toggle('complete',percent===100);
  track.classList.toggle('at-zero',percent===0);
  track.style.setProperty('--progress',value);
  if(animated && changed && sameBoard){
    $('percentage').animate([
      {transform:'scale(1)'},{transform:'scale(1.16)',offset:.45},{transform:'scale(1)'}
    ],{duration:520,easing:'ease-out'});
    if(celebration)celebrate();
  }
  if(animated && lastProgress && !sameBoard){
    document.querySelector('.hero-copy').animate([
      {opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}
    ],{duration:350,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  lastProgress={id,scope:scopeName,percent};
}

function celebrate(){
  const colors=['#7cefc8','#6acbff','#ffca68','#d6bcff','#ff94ae'];
  const root=document.querySelector('.meter');
  for(let i=0;i<16;i++){
    const bit=document.createElement('i');
    bit.className='celebration';
    bit.style.backgroundColor=colors[i%colors.length];
    root.append(bit);
    const x=Math.sin(i*2.4)*(29+i*2.9),y=-23-i*3.9;
    const burst=bit.animate([
      {transform:'translate(0,0) scale(.4)',opacity:0},
      {transform:'translate('+x+'px,'+y+'px) rotate('+i*63+'deg)',opacity:1,offset:.44},
      {transform:'translate('+x*1.6+'px,22px) rotate('+i*124+'deg)',opacity:0}
    ],{duration:880+i*17,easing:'ease-out',delay:180+i*9});
    burst.onfinish=burst.oncancel=()=>bit.remove();
  }
}

function applyMotionPreference(){
  const stopped=document.body.classList.contains('priority-still') || reduceMotion.matches;
  if(stopped){
    document.querySelector('.hero').style.removeProperty('--drift');
    for(const item of document.querySelector('.hero').getAnimations({subtree:true})){
      if(!item.animationName)item.cancel();
    }
  }
}
reduceMotion.addEventListener('change',applyMotionPreference);
