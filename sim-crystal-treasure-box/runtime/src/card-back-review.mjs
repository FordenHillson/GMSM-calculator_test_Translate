export const BACK_REVIEW_DEFAULTS=Object.freeze({enabled:true,scale:1,x:0,y:0,opacity:1,delayMs:0});
export function backReviewTypes(choice){
  if(choice==='mixed')return Array.from({length:11},(_,i)=>i%2?'legendary':'unique');
  if(!['normal','epic','unique','legendary'].includes(choice))throw Error('UNKNOWN_BACK_TEXTURE');
  return Array(11).fill(choice);
}
export function mountBackReview({mode,host,display,configure}){
  if(mode!=='engineering')return;
  const panel=document.createElement('section');panel.id='card-back-review';
  panel.innerHTML=`<h3>Card Back Review · ENGINEERING_FIXTURE_ONLY</h3>
  <p>P32: A is legacy rejected Root1; B is standalone original GL_EffectSpecialBack_UI two-PS. Manual engineering preview only.</p>
  <select id="cb-type"><option value="legendary">Red/Green Special Back ×11</option><option value="unique">Orange Unique Back ×11</option><option value="epic">Epic Back ×11 (Source Candidate)</option><option value="normal">Normal Back ×11 (Source Candidate)</option><option value="mixed">Orange / Red-Green Mixed</option></select>
  <button id="cb-show" type="button">Show 11 Card Backs</button>
  <label>FX Compare <select id="cb-fx"><option value="off">OFF</option><option value="root1">A Legacy Root1</option><option value="backfx" selected>B Original BackFX</option></select></label>
  <button id="cb-play" type="button">Play / Restart Delay</button><button id="cb-stop" type="button">Stop FX</button>
  <label>scale <input id="cb-scale" type="number" min="0.25" max="2" step="0.05" value="1"></label>
  <label>X <input id="cb-x" type="number" min="-100" max="100" value="0"></label>
  <label>Y <input id="cb-y" type="number" min="-100" max="100" value="0"></label>
  <label>opacity <input id="cb-opacity" type="range" min="0" max="1" step="0.05" value="1"></label>
  <label>start delay ms <input id="cb-delay" type="number" min="0" max="5000" step="100" value="0"></label>
  <p id="cb-status">Confirm to leave any previous result first; does not draw or charge gauge/quota. Auto-collapses for face-down observation.</p>`;
  host.prepend(panel);host.open=true;
  const $=id=>panel.querySelector('#'+id);
  const settings=()=>({fxMode:$('cb-fx').value,scale:Number($('cb-scale').value),x:Number($('cb-x').value),y:Number($('cb-y').value),opacity:Number($('cb-opacity').value),delayMs:Number($('cb-delay').value)});
  for(const id of ['cb-scale','cb-x','cb-y','cb-opacity','cb-delay'])$(id).oninput=()=>configure(settings());
  $('cb-fx').onchange=()=>configure({...settings(),enabled:$('cb-fx').value!=='off',restart:true});
  $('cb-play').onclick=()=>configure({...settings(),enabled:true,restart:true});
  $('cb-stop').onclick=()=>configure({enabled:false});
  $('cb-show').onclick=async()=>{try{await display(backReviewTypes($('cb-type').value));host.open=false;$('cb-status').textContent='Displayed. Special back FX can be played/stopped; Confirm cleans up via normal path.';}catch(e){$('cb-status').textContent=String(e);}};
}
