/* Six-transfer presentation. Requirement tables and arithmetic remain in local script.js. */
(() => {
 'use strict';
 const icon=(name,alt='')=>`<img src="../assets/hexa/icon_${name}.png" class="res-icon" alt="${alt}">`;
 const number=value=>Number(value).toLocaleString('en-US',{maximumFractionDigits:2});
 function renderCores(container,cores) {
  const options=Array.from({length:31},(_,lv)=>`<option value="${lv}">Lv. ${lv}</option>`).join('');
  // Keep unavailable controls for saved settings, but omit them from the visible grid.
  const familyOrder=['skill','mastery','enhance','common'];
  const renderCard=core=>{
   const enabled=core.mandatory||core.default;
   const shortLabel=core.id==='sk1'?'Origin':core.label.replace(/\s*Core\s*/g,' ').trim();
   const caption=core.mandatory?`<span title="${core.label}">${shortLabel}</span>`:
    `<label for="cb-${core.id}" title="${core.label}"><input type="checkbox" id="cb-${core.id}" aria-label="Include ${core.label}" onchange="toggleCoreProg('${core.id}')" ${enabled?'checked':''}>${shortLabel}</label>`;
   return `<div class="prog-item${enabled?'':' is-unselected'}" id="item-${core.id}"${core.hidden?' hidden':''}${core.wideOnly?' data-wide-only':''}>
    <div class="prog-core-caption">${caption}</div>
    <select id="sel-${core.id}" aria-label="${core.label} current level" ${enabled?'':'disabled'}>${options}</select>
   </div>`;
  };
  const rows=familyOrder.map(type=>{
   const family=cores.filter(core=>core.type===type);
   const visibleCount=family.filter(core=>!core.hidden).length;
   return `<div class="core-row" data-core-family="${type}" data-visible-count="${visibleCount}">${family.map(renderCard).join('')}</div>`;
  }).join('');
  container.innerHTML=`<div class="prog-core-groups">${rows}</div>`;
 }
 function dateAfter(days) {
  const date=new Date();date.setDate(date.getDate()+Math.ceil(days));
  return `${date.getFullYear()}/${String(date.getMonth()+1).padStart(2,'0')}/${String(date.getDate()).padStart(2,'0')}`;
 }
 function timeDetail(name,days,hours,material) {
  const missing=!Number.isFinite(days),complete=days<=0;
  return `<div class="prog-time-detail prog-resource-${material}">
   <h3>${icon(material==='sol'?'靈魂艾爾達斯':'靈魂艾爾達斯碎片')}${name}</h3>
   <strong>${missing?'Rate needed':complete?'Inventory is enough':`About ${number(Math.ceil(days))} days`}</strong>
   <span>${missing?'Enter the gain rate for this material':complete?'Included cores can be completed':`Estimated ${dateAfter(days)}`}</span>
   ${missing||complete?'':`<small>Total AFK ${number(Math.ceil(hours))} hrs</small>`}
  </div>`;
 }
 function resource(material,{total,invested,bag,remaining,shortfall,pct,energy}) {
  const credited=Math.min(bag,remaining),attainable=invested+credited;
  const fraction=pct.toFixed(1),bar=document.getElementById('prog-bar-'+material),track=bar.parentElement;
  bar.style.width=fraction+'%';bar.textContent='';
  track.setAttribute('aria-valuenow',fraction);
  track.setAttribute('aria-valuetext',`${fraction}%, invested plus inventory ${number(attainable)}, required ${number(total)}`);
  document.getElementById('prog-percent-'+material).textContent=fraction+'%';
  document.getElementById('prog-txt-'+material).innerHTML=`
   <p class="prog-resource-total">Total required <b>${number(total)}</b></p>
   <dl class="prog-resource-stats site-stat-grid">
    <div><dt>Invested</dt><dd class="site-stat-value">${number(invested)}</dd></div>
    <div><dt>From inventory</dt><dd class="site-stat-value">${number(credited)}</dd></div>
    <div><dt>Needed</dt><dd class="site-stat-value">${number(shortfall)}</dd></div>
   </dl>
   ${energy?`<p class="prog-resource-note">Needed equals ${number(energy)} Energy</p>`:''}`;
 }
 function renderResults(data) {
  const {totalBigNeeded,totalSmallNeeded,investedBig,investedSmall,currentBagEnergy,invFrag,remainingEnergy,remainingFrag,shortfallEnergy,shortfallFrag,solPct,fragPct,daysEnergy,daysFrag,grindHoursEnergy,grindHoursFrag}=data;
  resource('sol',{total:totalBigNeeded,invested:investedBig,bag:currentBagEnergy/1000,remaining:remainingEnergy/1000,shortfall:shortfallEnergy/1000,pct:solPct,energy:shortfallEnergy});
  resource('frag',{total:totalSmallNeeded,invested:investedSmall,bag:invFrag,remaining:remainingFrag,shortfall:shortfallFrag,pct:fragPct});
  const days=Math.max(daysEnergy,daysFrag),missing=!Number.isFinite(days),complete=days<=0;
  const names=[];if(daysEnergy===days&&daysEnergy>0)names.push('Sol Erda');if(daysFrag===days&&daysFrag>0)names.push('Fragment');
  let headline=missing?'Gain rate needed':complete?'Inventory is enough':`<b>${number(Math.ceil(days))}</b><span>days</span>`;
  let description=missing?'The gain rate for a missing material is not filled in, so the completion date cannot be estimated yet.':complete?'Your inventory already covers the Lv.30 requirements for all included cores.':`Estimated completion ${dateAfter(days)}`;
  const box=document.getElementById('prog-time-result');
  if(totalBigNeeded===0&&totalSmallNeeded===0){headline='No cores included';description='Select the cores you want to level first.';}
  box.innerHTML=`<div class="prog-overall-summary">
   <div><h2>Overall Estimated Completion</h2><div class="prog-overall-value${missing||complete?' is-status':''}">${headline}</div><p>${description}</p></div>
   ${names.length?`<div class="prog-limiting"><span>${missing?'Rate needed':'Bottleneck'}</span><strong>${names.join(', ')}</strong></div>`:''}
  </div><div class="prog-time-details">${timeDetail('Sol Erda',daysEnergy,grindHoursEnergy,'sol')}${timeDetail('Sol Erda Fragment',daysFrag,grindHoursFrag,'frag')}</div>`;
 }
 window.GMSMHexaProgress=Object.freeze({renderCores,renderResults});
})();
