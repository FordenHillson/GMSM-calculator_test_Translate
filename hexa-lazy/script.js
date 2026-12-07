let currentSort = { col: 'winRate', asc: false };

function generateLazyTable() {
    const trialsOccur = 100000;
    let occurrences = {};

    for (let i = 0; i < trialsOccur; i++) {
        let a = 0, b = 0, c = 0;
        for (let r = 0; r < 10; r++) {
            if (Math.random() < getHexaProb(a) && a < 10) {
                a++;
            } else {
                if (Math.random() < 0.5) { 
                    if (b < 10) b++; else c++; 
                } else { 
                    if (c < 10) c++; else b++; 
                }
            }
        }
        let maxSub = Math.max(b, c);
        let minSub = Math.min(b, c);
        let key = `${a}_${maxSub}_${minSub}`;
        occurrences[key] = (occurrences[key] || 0) + 1;
    }

    let results = [];
    const trialsWin = 15000;

    for (let key in occurrences) {
        let occProb = (occurrences[key] / trialsOccur) * 100;
        if (occProb > 0.05) {
            let parts = key.split('_');
            let startA = parseInt(parts[0]);
            let startB = parseInt(parts[1]);
            let startC = parseInt(parts[2]);
            let success = 0;
            
            for (let i = 0; i < trialsWin; i++) {
                let a = startA, b = startB, c = startC;
                for (let r = 0; r < 10; r++) {
                    if (Math.random() < getHexaProb(a) && a < 10) {
                        a++;
                    } else {
                        if (Math.random() < 0.5) { 
                            if (b < 10) b++; else c++; 
                        } else { 
                            if (c < 10) c++; else b++; 
                        }
                    }
                }
                if (a >= 8 || b === 10 || c === 10) success++;
            }
            let winRate = (success / trialsWin) * 100;
            if (winRate > 5.0) {
                results.push({ 
                    a: startA, 
                    maxSub: startB, 
                    minSub: startC, 
                    winRate: winRate, 
                    occProb: occProb 
                });
            }
        }
    }

    results.sort((x, y) => {
        let diff = x[currentSort.col] - y[currentSort.col];
        return currentSort.asc ? diff : -diff;
    });

    renderTable(results);
}

let cleanupLazyTableRules = () => {};
function renderTable(results) {
    let arrow = currentSort.asc ? " ▲" : " ▼";
    let html = `
        <table class="lazy-table site-data-table site-table-hover site-table-rules site-table-framed">
            <thead>
                <tr>
                    <th onclick="sortTable('a')" style="cursor:pointer;">Main Stat${currentSort.col === 'a' ? arrow : ''}</th>
                    <th>Higher Sub</th>
                    <th>Lower Sub</th>
                    <th onclick="sortTable('occProb')" style="cursor:pointer;">Occurrence Rate${currentSort.col === 'occProb' ? arrow : ''}</th>
                    <th onclick="sortTable('winRate')" style="cursor:pointer;">Completion Rate${currentSort.col === 'winRate' ? arrow : ''}</th>
                    <th>Suggested Decision</th>
                </tr>
            </thead>
            <tbody>
    `;

    results.forEach(r => {
        let tagHtml = "";
        if (r.winRate > 50) {
            tagHtml = `<span class="tag tag-green">Excellent<span class="desktop-space"> </span><br class="mobile-br">(Keep)</span>`;
        } else if (r.winRate > 35) {
            tagHtml = `<span class="tag tag-green">Average<span class="desktop-space"> </span><br class="mobile-br">(Keep)</span>`;
        } else if (r.winRate > 15) {
            tagHtml = `<span class="tag tag-yellow">Weak<span class="desktop-space"> </span><br class="mobile-br">(Reset recommended)</span>`;
        } else {
            tagHtml = `<span class="tag tag-red">Unreachable<span class="desktop-space"> </span><br class="mobile-br">(Reset immediately)</span>`;
        }

        html += `<tr>
            <td><strong>${r.a}</strong></td>
            <td>${r.maxSub}</td>
            <td>${r.minSub}</td>
            <td style="color:#7f8c8d;">${r.occProb.toFixed(2)}%</td>
            <td><strong>${r.winRate.toFixed(1)}%</strong></td>
            <td>${tagHtml}</td>
        </tr>`;
    });
    
    html += `</tbody></table>`;
    cleanupLazyTableRules();
    const wrapper = document.getElementById('lazy-table-wrapper');
    wrapper.innerHTML = html;
    cleanupLazyTableRules = window.GMSMToolShell?.tableRules(wrapper) || (() => {});
}

function sortTable(col) {
    if (currentSort.col === col) {
        currentSort.asc = !currentSort.asc;
    } else {
        currentSort.col = col;
        currentSort.asc = false;
    }
    generateLazyTable();
}

document.addEventListener('DOMContentLoaded',()=>{
 decorateLazyPage();
 generateLazyTable();
 window.GMSMAnalytics?.viewMain('hexa-lazy');
});
