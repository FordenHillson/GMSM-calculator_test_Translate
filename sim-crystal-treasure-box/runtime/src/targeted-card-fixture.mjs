// Manual row selection only. This module never imports or calls an RNG.
export function targetedFixtureKeys(entries, selectedKey, representative=false) {
  if(entries.length!==134||!entries.some(e=>e.officialSourceRowKey===selectedKey))throw Error('TARGET_ROW_NOT_IN_SELECTED_POOL');
  const keys=[selectedKey];
  if(representative){
    for(const grade of ['Unique','Legendary','Mythic','Ancient','Chaos']){
      const row=entries.find(e=>e.officialGrade===grade&&e.clientIdentity?.identityVerdict==='EXACT_CLIENT_IDENTITY')??entries.find(e=>e.officialGrade===grade);if(row)keys.push(row.officialSourceRowKey);
    }
    if(entries[0].pool==='NORMAL')for(const id of [55827,55387,55614]){
      const row=entries.find(e=>e.clientIdentity?.verifiedClientItemId===id);if(row)keys.push(row.officialSourceRowKey);
    }
  }
  const unique=[...new Set(keys)];return Array.from({length:11},(_,i)=>unique[i%unique.length]);
}

export function mountTargetedFixture({mode,host,pools,display,replay,autoOpen=true}) {
  if(mode!=='engineering')return null;
  const panel=document.createElement('section');panel.id='r6-targeted';
  panel.innerHTML=`<h3>R6 Targeted Reward · MANUAL_FIXTURE_ONLY</h3>
    <p>Display only; does not draw, charge gauge, or consume quota. Slot 1 is the selected card.</p>
    <label>Pool <select id="r6-pool"><option>NORMAL</option><option>FEVER</option></select></label>
    <label>Row / Item <select id="r6-row" style="max-width:100%"></select></label>
    <button id="r6-show" type="button">Show Selected Card ×11</button>
    <button id="r6-samples" type="button">Show 11 Representative Cards</button>
    <button id="r6-replay" type="button">Reset Same Cards to Face-Down</button>
    <p id="r6-status"></p><pre id="r6-receipt" style="max-height:160px;overflow:auto"></pre>`;
  host.prepend(panel);if(autoOpen)host.open=true;
  const $=id=>panel.querySelector('#'+id);
  const populate=()=>{const entries=pools[$('r6-pool').value];$('r6-row').replaceChildren(...entries.map(row=>{
    const o=document.createElement('option');o.value=row.officialSourceRowKey;
    o.textContent=`Row ${row.officialSourceRow}/Excel ${row.oddsSource.excelRow} · ${row.officialGrade??'Non-grade'} · ${row.announcementName} · ID ${row.clientIdentity?.verifiedClientItemId??'Ambiguous'}`;return o;
  }));};
  $('r6-pool').onchange=populate;populate();
  const run=async representative=>{try{
    const pool=$('r6-pool').value,keys=targetedFixtureKeys(pools[pool],$('r6-row').value,representative);
    $('r6-status').textContent='Loading original card faces…';await display(pool,keys);host.open=false;$('r6-status').textContent='Displayed; use card flip / Open All / Confirm on stage.';
  }catch(e){$('r6-status').textContent=String(e);}};
  $('r6-show').onclick=()=>run(false);$('r6-samples').onclick=()=>run(true);$('r6-replay').onclick=()=>{
    const accepted=replay();if(accepted)host.open=false;
    $('r6-status').textContent=accepted?'Same run and card order reset to face-down.':'Display a targeted card first; no redraw or flow override.';
  };
  return panel;
}
