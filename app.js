const key = 'life-empowerment-coach-v1';
const fresh = () => ({matched:[], receipts:[], reviewed:false});
let state;
try { state = JSON.parse(localStorage.getItem(key)) || fresh(); } catch { state = fresh(); }
const workspace = document.querySelector('#workspace');
const notice = document.querySelector('#status');
const money = cents => (cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const escapeText = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const grantName = 'North Lawndale art therapy';
const categories = ['Program services','Management and general','Fundraising'];
const seed = [
 ['Nov 02','Art therapy grant received',200000,'Income','Restricted grant'],
 ['Nov 05','Workshop facilitator',50000,categories[0],grantName],
 ['Nov 09','Workshop materials',15000,categories[0],grantName],
 ['Nov 14','Office administration',12500,categories[1],'General fund'],
 ['Nov 18','Stripe gifts',50000,'Income','General fund'],
 ['Nov 18','Stripe processing fee',1500,categories[2],'General fund'],
 ['Nov 23','Zeffy gifts',30000,'Income','General fund']
];
const deposits = [{name:'Stripe',gross:50000,fee:1500,date:'Nov 18'},{name:'Zeffy',gross:30000,fee:0,date:'Nov 23'}];
const records = () => [...seed,...state.receipts.map(r=>['Nov '+r.day,r.memo,r.cents,r.category,r.fund])];
const sum = rows => rows.reduce((a,r)=>a+r[2],0);
const grantRows = () => records().filter(r=>r[4]===grantName);
const row = (label,value) => '<div class="row"><span>'+label+'</span><strong>'+value+'</strong></div>';
const detail = (label,rows) => '<details><summary><span>'+label+' &nbsp; ▾</span><span>'+money(sum(rows))+'</span></summary>'+lines(rows)+'</details>';
function lines(rows){return rows.map(r=>row(escapeText(r[0]+' · '+r[1])+'<br><small>'+escapeText(r[3]+' / '+r[4])+'</small>',money(r[2]))).join('') || '<p>No entries this month.</p>';}
function save(message){try{localStorage.setItem(key,JSON.stringify(state));}catch{message+=' Browser storage unavailable.';}render();notice.textContent=message;}
function overview(){
 const used=sum(grantRows());
 const tasks=[['Match processor deposits',state.matched.length===2,'reconcile'],['Record a program receipt',state.receipts.some(r=>r.fund===grantName),'receipts'],['Review the monthly report pack',state.reviewed,'reports']];
 return '<div class="grid"><article class="hero"><small>RESTRICTED GRANT</small><h2>North Lawndale art therapy</h2><div class="amount">'+money(200000-used)+'</div><p>Available from the $2,000 award</p><div class="bar"><span style="width:'+Math.min(100,used/2000)+'%"></span></div><p>'+money(used)+' spent to date</p><a class="action" href="#receipts">Record a receipt</a></article><article class="card"><small>MONTHLY ROUTINE</small><h2>Close checklist</h2><p>'+tasks.filter(t=>t[1]).length+' of 3 steps complete</p>'+tasks.map(t=>row('<a href="#'+t[2]+'">'+t[0]+'</a>',t[1]?'✓ Done':'Open')).join('')+'</article></div>';
}
function reconcile(){return '<h2>Match processor deposits</h2><p>Compare recorded gifts and fees with the bank statement. Select the deposit that matches each payout.</p><div class="grid">'+deposits.map(d=>{const done=state.matched.includes(d.name);return '<form data-processor="'+d.name+'"><small>'+d.date.toUpperCase()+' PAYOUT</small><h3>'+d.name+'</h3>'+row('Gross gifts',money(d.gross))+row('Processing fees',money(d.fee))+row('Expected deposit',money(d.gross-d.fee))+'<label>Bank statement entry<select required '+(done?'disabled':'')+'><option value="">Choose deposit</option>'+deposits.map(b=>'<option '+(done&&b.name===d.name?'selected':'')+' value="'+b.name+'">'+b.date+' · '+money(b.gross-b.fee)+'</option>').join('')+'</select></label><button '+(done?'disabled':'')+'>'+ (done?'Matched ✓':'Confirm match')+'</button></form>';}).join('')+'</div>';}
function receipts(){return '<h2>Record a receipt</h2><p>Practice with the $150 art-supply purchase below, or enter another November expense.</p><form id="receipt"><div class="grid"><div><label>Description<input name="memo" required maxlength="90" value="Art supplies for November workshop"></label><label>Amount ($)<input name="amount" type="number" min=".01" max="999999" step=".01" required value="150"></label><label>Receipt date<input name="date" type="date" min="2026-11-01" max="2026-11-30" required value="2026-11-24"></label></div><div><label>Expense function<select name="category">'+categories.map(c=>'<option>'+c+'</option>').join('')+'</select></label><label>Funding source<select name="fund"><option>'+grantName+'</option><option>General fund</option></select></label></div></div><button>Save receipt</button></form><h3>Receipts added this session</h3>'+lines(records().slice(seed.length));}
function reports(){
 const all=records(), income=all.filter(r=>r[3]==='Income'), expense=all.filter(r=>r[3]!=='Income'), budgets=[120000,20000,5000];
 return '<div class="row"><h2>Monthly report pack</h2><button id="print">Print reports</button></div><p>November 2026 · Select a report line to inspect the underlying entries.</p><section class="card"><h3>Income statement</h3>'+detail('Income',income)+detail('Expenses',expense)+row('Change in net assets',money(sum(income)-sum(expense)))+'</section><section class="card"><h3>Expense budget vs. actual</h3>'+categories.map((c,i)=>{const rows=expense.filter(r=>r[3]===c),diff=budgets[i]-sum(rows);return detail(c+' · '+money(budgets[i])+' budget · '+money(Math.abs(diff))+(diff>=0?' under':' over'),rows);}).join('')+'</section><section class="card"><h3>Restricted grant spending</h3>'+row('Art therapy award',money(200000))+detail('Expenses charged to grant',grantRows())+row('Remaining award',money(200000-sum(grantRows())))+'</section><button id="review" '+(state.reviewed?'disabled':'')+'>'+(state.reviewed?'Reports reviewed ✓':'Mark reports reviewed')+'</button>';
}
function render(){const pages={overview,reconcile,receipts,reports};let page=location.hash.slice(1);if(!Object.hasOwn(pages,page))page='overview';workspace.innerHTML=pages[page]();document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}
workspace.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 if(f.dataset.processor){const name=f.dataset.processor;if(f.querySelector('select').value!==name){notice.textContent='The bank amount differs from the expected payout. Compare the net amount and date.';return;}if(!state.matched.includes(name))state.matched.push(name);save(name+' payout matched.');return;}
 const data=new FormData(f),memo=data.get('memo').trim(),category=data.get('category'),fund=data.get('fund');if(!memo){notice.textContent='Enter a receipt description.';return;}
 if(fund===grantName&&category!==categories[0]){notice.textContent='This sample award covers program services. Change the expense function or select General fund.';return;}
 state.receipts.push({memo,cents:Math.round(Number(data.get('amount'))*100),day:data.get('date').slice(-2),category,fund});state.reviewed=false;save('Receipt recorded. Art therapy grant balance: '+money(200000-sum(grantRows()))+'.');});
workspace.addEventListener('click',e=>{if(e.target.id==='review'){state.reviewed=true;save('November reports marked reviewed.');}if(e.target.id==='print'){const collapsed=[...document.querySelectorAll('details:not([open])')];collapsed.forEach(d=>d.open=true);window.addEventListener('afterprint',()=>collapsed.forEach(d=>d.open=false),{once:true});window.print();}});
document.querySelector('#reset').onclick=()=>{if(confirm('Restore the fictional starting records and clear your practice entries?')){state=fresh();save('Demo restored.');}};
window.addEventListener('hashchange',()=>{notice.textContent='';render();});render();
