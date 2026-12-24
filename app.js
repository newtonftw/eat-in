const state = {
  view: 'All',
  bowl: { Base: '', Protein: '', Sauce: '', Toppings: '' },
  cart: [],
  empId: '',
  settings: { autoPrint: true, serviceCharge: false, upi: true, counter: true, dark: true }
};
function showToast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 1800); }
function addToCart(name, price, desc = '') { const ex = state.cart.find(i => i.name === name && i.desc === desc); if (ex) ex.qty++; else state.cart.push({ name, price, desc, qty: 1 }); updateBadge(); showToast(`Added ${name}`); }
function updateBadge() { document.getElementById('cart-badge').textContent = state.cart.reduce((s, i) => s + i.qty, 0); }
function bowlTotal() { let total = 0; const parts = []; for (const cat of ['Base', 'Protein', 'Sauce', 'Toppings']) { const sel = state.bowl[cat]; if (!sel) continue; const item = window.EATIN_DATA.bowl[cat].find(x => x.name === sel); if (item) { total += item.price; parts.push(item.name); } } return { total, parts }; }
function renderSidebar() {
  const nav = document.getElementById('nav-list');
  nav.innerHTML = window.EATIN_DATA.categories.map(cat => `<button class="nav-item ${state.view === cat ? 'active' : ''}" data-cat="${cat}"><span>${cat}</span>${cat === 'Make a Bowl' ? '<span>›</span>' : ''}</button>`).join('');
  nav.querySelectorAll('.nav-item').forEach(btn => { btn.onclick = () => { state.view = btn.dataset.cat; render(); }; });
  document.getElementById('settings-btn').classList.toggle('active', state.view === 'EmployeeID' || state.view === 'Settings');
}
function renderMenu(cat) {
  const items = window.EATIN_DATA.menu[cat] || [];
  return `<div class="page-header"><div><h1 class="page-title">${cat === 'All' ? 'Indian Menu' : cat}</h1><p class="page-sub">${items.length} freshly prepared dishes</p></div></div>
  <div class="menu-grid">${items.map((item, idx) => `<div class="card"><div class="dish-photo">${item.name}</div><div class="card-title-row"><span class="dot ${item.veg ? 'veg' : 'nonveg'}"></span><span class="card-title">${item.name}</span></div><p class="card-desc">${item.desc}</p><div class="card-bottom"><span class="price">₹${item.price}</span><button class="btn btn-primary" data-add="${idx}">+ Add</button></div></div>`).join('')}</div>`;
}
function renderBowl() {
  const { total, parts } = bowlTotal();
  return `<div class="page-header"><div><h1 class="page-title">Build your bowl</h1><p class="page-sub">Click a selected pill again to remove it</p></div></div>
  <div class="bowl-stage"><div class="bowl-preview">${parts.length ? parts.join(' • ') : 'Empty Bowl'}</div></div>
  <div class="builder-rows">${['Base', 'Protein', 'Sauce', 'Toppings'].map(cat => `<div class="builder-row"><span class="builder-label">${cat}</span>${window.EATIN_DATA.bowl[cat].map(opt => `<button class="pill ${state.bowl[cat] === opt.name ? 'selected' : ''}" data-bcat="${cat}" data-bname="${opt.name}">${opt.name} (₹${opt.price})</button>`).join('')}</div>`).join('')}</div>
  <div class="summary-bar"><div><div style="font-size:14px;color:var(--color-text-muted)">Payment total</div><div class="summary-total">${total ? '₹' + total : '—'}</div><div class="summary-items">${parts.length ? parts.join(' + ') : 'Select ingredients to see your total.'}</div></div><div style="display:flex;gap:12px;"><button class="btn btn-secondary" id="add-bowl-btn" ${!total ? 'disabled' : ''}>Add to Cart</button><button class="btn btn-primary btn-lg" id="bowl-pay-btn" ${!total ? 'disabled' : ''}>Pay</button></div></div>`;
}
function renderCart() {
  const sub = state.cart.reduce((s, i) => s + i.price * i.qty, 0); const gst = Math.round(sub * 0.05); const total = sub + gst;
  return `<div class="page-header"><div><h1 class="page-title">Your Cart</h1><p class="page-sub">${state.cart.length} item line(s) ready for checkout</p></div><button class="btn btn-secondary" id="clear-cart">Clear All</button></div>
  ${state.cart.length === 0 ? `<div class="panel"><p style="color:var(--color-text-muted)">Your cart is empty.</p></div>` : state.cart.map((item, idx) => `<div class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:16px;"><div><div style="font-size:19px;font-weight:700">${item.name}</div><div style="font-size:13px;color:var(--color-text-muted)">${item.desc || '₹' + item.price + ' each'}</div></div><div style="display:flex;align-items:center;gap:20px;"><div class="stepper"><button data-dec="${idx}">−</button><span>${item.qty}</span><button data-inc="${idx}" style="color:var(--color-brand-accent)">+</button></div><span class="price">₹${item.price * item.qty}</span></div></div>`).join('')}
  <div class="panel"><div class="panel-title">Bill Summary</div><div class="panel-row"><span>Subtotal</span><span>₹${sub}</span></div><div class="panel-row"><span>GST (5%)</span><span>₹${gst}</span></div><div class="panel-row total"><span>Total Payable</span><span>₹${total}</span></div></div>
  <div style="display:flex;gap:16px;"><button class="btn btn-secondary" style="flex:1" id="back-menu">Add More Items</button><button class="btn btn-primary btn-lg" style="flex:1" id="go-pay">Proceed to Payment</button></div>`;
}
function renderPayment() {
  const sub = state.cart.reduce((s, i) => s + i.price * i.qty, 0) || bowlTotal().total; const gst = Math.round(sub * 0.05); const total = sub + gst;
  return `<div class="page-header"><div><h1 class="page-title">Payment</h1><p class="page-sub">Choose how you'd like to pay</p></div></div>
  <div class="panel"><div class="panel-title">Order Summary</div><div class="panel-row"><span>Subtotal</span><span>₹${sub}</span></div><div class="panel-row"><span>GST (5%)</span><span>₹${gst}</span></div><div class="panel-row total"><span>Total Payable</span><span>₹${total}</span></div></div>
  <div class="panel"><div class="panel-title">Pay with UPI</div><div class="upi-grid">${['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'].map(u => `<button class="upi-btn" data-upi="${u}">${u}</button>`).join('')}</div><div class="qr-row"><div class="qr-box">UPI QR</div><div><div style="font-weight:700;font-size:18px;margin-bottom:4px">Scan QR to Pay</div><div style="color:var(--color-text-muted);font-size:14px">Open any UPI app and scan to complete payment.</div><div style="color:var(--color-brand-accent);font-weight:700;margin-top:6px;font-size:14px">UPI ID: eatin.pos@upi</div></div></div></div>
  <div class="panel" style="display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:20px;font-weight:700">Pay at Counter</div><div style="color:var(--color-text-muted);font-size:14px">Pay with cash or card at the billing desk</div></div><button class="btn btn-primary btn-lg" id="pay-counter">Pay at Counter</button></div>`;
}
function renderEmployeeID() {
  return `<div class="keypad-wrap"><div style="color:var(--color-brand-accent);font-size:12px;font-weight:800;letter-spacing:1.5px;margin-bottom:10px">STAFF ACCESS ONLY</div><h1 class="page-title" style="font-size:36px">Enter Employee ID</h1><p class="page-sub">Verify your staff ID to open Settings</p><div class="id-display">${state.empId ? 'EMP - ' + state.empId : 'EMP - _ _ _ _'}</div><div class="keypad">${['1','2','3','4','5','6','7','8','9','Clear','0','⌫'].map(k => `<button class="key" data-key="${k}">${k}</button>`).join('')}</div><button class="btn btn-primary btn-lg" style="width:100%" id="unlock-btn">Unlock Settings</button></div>`;
}
function renderSettings() {
  const toggleRow = (key, label, sub) => `<div class="panel-row"><div><div style="font-weight:600">${label}</div><div style="font-size:13px;color:var(--color-text-muted)">${sub}</div></div><button class="toggle ${state.settings[key] ? 'on' : 'off'}" data-tog="${key}">${state.settings[key] ? 'ON' : 'OFF'}</button></div>`;
  return `<div class="page-header"><div><h1 class="page-title">Settings</h1><p class="page-sub">Store, order & payment preferences</p></div><button class="btn btn-secondary" id="lock-btn">Lock</button></div>
  <div class="panel"><div class="panel-title" style="color:var(--color-brand-accent)">Store Profile</div><div class="panel-row"><span>Branch Name</span><span style="color:var(--color-text-muted)">EatIn · Koramangala</span></div><div class="panel-row"><span>GSTIN</span><span style="color:var(--color-text-muted)">29ABCDE1234F1Z5</span></div></div>
  <div class="panel"><div class="panel-title" style="color:var(--color-brand-accent)">Order & Payments</div>${toggleRow('autoPrint', 'Auto-print Kitchen Ticket', 'Send order to kitchen printer')}${toggleRow('serviceCharge', 'Service Charge', 'Optional dine-in fee')}${toggleRow('upi', 'UPI Payments', 'GPay, PhonePe, Paytm, BHIM')}${toggleRow('counter', 'Pay at Counter', 'Allow cash or card at desk')}</div>`;
}
function render() {
  renderSidebar();
  const main = document.getElementById('main');
  if (state.view === 'Make a Bowl') {
    main.innerHTML = renderBowl();
    main.querySelectorAll('[data-bcat]').forEach(btn => { btn.onclick = () => { const { bcat, bname } = btn.dataset; state.bowl[bcat] = state.bowl[bcat] === bname ? '' : bname; render(); }; });
    const addB = document.getElementById('add-bowl-btn'); if (addB) addB.onclick = () => { const { total, parts } = bowlTotal(); if (total) addToCart('Custom Bowl', total, parts.join(' + ')); };
    const payB = document.getElementById('bowl-pay-btn'); if (payB) payB.onclick = () => { const { total, parts } = bowlTotal(); if (total) { addToCart('Custom Bowl', total, parts.join(' + ')); state.view = 'Payment'; render(); } };
  } else if (state.view === 'Cart') {
    main.innerHTML = renderCart();
    main.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => { state.cart[b.dataset.inc].qty++; updateBadge(); render(); });
    main.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { const idx = +b.dataset.dec; state.cart[idx].qty--; if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1); updateBadge(); render(); });
    document.getElementById('clear-cart').onclick = () => { state.cart = []; updateBadge(); render(); };
    document.getElementById('back-menu').onclick = () => { state.view = 'All'; render(); };
    document.getElementById('go-pay').onclick = () => { state.view = 'Payment'; render(); };
  } else if (state.view === 'Payment') {
    main.innerHTML = renderPayment();
    main.querySelectorAll('[data-upi]').forEach(b => b.onclick = () => showToast(`Payment initiated via ${b.dataset.upi}`));
    document.getElementById('pay-counter').onclick = () => { state.cart = []; updateBadge(); showToast('Order placed — pay at counter!'); state.view = 'All'; render(); };
  } else if (state.view === 'EmployeeID') {
    main.innerHTML = renderEmployeeID();
    main.querySelectorAll('[data-key]').forEach(b => b.onclick = () => { const k = b.dataset.key; if (k === 'Clear') state.empId = ''; else if (k === '⌫') state.empId = state.empId.slice(0, -1); else if (state.empId.length < 4) state.empId += k; render(); });
    document.getElementById('unlock-btn').onclick = () => { state.view = 'Settings'; render(); };
  } else if (state.view === 'Settings') {
    main.innerHTML = renderSettings();
    document.getElementById('lock-btn').onclick = () => { state.empId = ''; state.view = 'EmployeeID'; render(); };
    main.querySelectorAll('[data-tog]').forEach(b => b.onclick = () => { const k = b.dataset.tog; state.settings[k] = !state.settings[k]; render(); });
  } else {
    main.innerHTML = renderMenu(state.view);
    main.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const item = window.EATIN_DATA.menu[state.view][b.dataset.add]; addToCart(item.name, item.price); });
  }
}
document.getElementById('cart-btn').onclick = () => { state.view = 'Cart'; render(); };
document.getElementById('settings-btn').onclick = () => { state.view = 'EmployeeID'; render(); };
render();
