function decorateLazyPage(){
 const root=document.getElementById('tab-hexa-lazy'),G=window.GMSMGlass;if(!root||!G)return;
 const panel=root.querySelector('.hexa-website-panel');G.decorate(panel);G.setCardRole(panel,'info');panel.classList.add('calculator-section');
 const scroll=root.querySelector('.lazy-table-container');scroll.classList.add('site-table-scroll');scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label','HEXA Quick Decision Table, horizontally scrollable');
 G.bindWebsiteInteractions(root);
}
