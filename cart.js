(function(){
  function qs(sel, root=document){ return root.querySelector(sel); }
  function qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

  function getCart(){
    try{ return JSON.parse(localStorage.getItem('ebook_cart')||'[]'); }catch(e){ return []; }
  }
  function saveCart(cart){ localStorage.setItem('ebook_cart', JSON.stringify(cart)); }
  function formatINR(n){ return '₹' + Number(n).toLocaleString('en-IN'); }

  function findItem(cart,id){ return cart.find(i=>i.id===id); }

  function addToCart(item){
    const cart = getCart();
    const existing = findItem(cart,item.id);
    if(existing){ existing.qty = (existing.qty||1) + 1; }
    else{ item.qty = 1; cart.push(item); }
    saveCart(cart);
  }

  function renderCartItems(){
    const container = qs('.cart-items');
    const summary = qs('.summary p');
    if(!container) return;
    const cart = getCart();
    if(cart.length===0){
      container.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
      if(summary) summary.textContent = 'Total: ₹0';
      qsa('.checkout-btn').forEach(b=>{ b.disabled = true; b.style.opacity = '0.6'; b.style.pointerEvents = 'none'; });
      return;
    }
    // enable checkout buttons when items exist
    qsa('.checkout-btn').forEach(b=>{ b.disabled = false; b.style.opacity = '1'; b.style.pointerEvents = 'auto'; });

    container.innerHTML = '';
    let total = 0;
    cart.forEach(item=>{
      const itemTotal = item.price * (item.qty||1);
      total += itemTotal;
      const div = document.createElement('div');
      div.className = 'item';
      div.innerHTML = `
        <img src="${item.img||''}" alt="${item.title}">
        <div class="item-info">
          <h3>${item.title}</h3>
          <p>Author: ${item.author||''}</p>
          <div class="quantity">
            <label>Qty</label>
            <input type="number" min="1" value="${item.qty||1}" data-id="${item.id}">
          </div>
        </div>
        <div class="item-price"><strong>${formatINR(item.price * (item.qty||1))}</strong></div>
        <button class="remove-btn" data-id="${item.id}">Remove</button>
      `;
      container.appendChild(div);
    });
    if(summary) summary.textContent = 'Total: ' + formatINR(total);

    qsa('.remove-btn').forEach(btn=> btn.addEventListener('click', e=>{
      const id = btn.dataset.id;
      let cart = getCart();
      cart = cart.filter(i=>i.id!==id);
      saveCart(cart);
      renderCartItems();
    }));

    qsa('.quantity input').forEach(inp=> inp.addEventListener('change', e=>{
      const id = inp.dataset.id; const v = Math.max(1, parseInt(inp.value)||1);
      const cart = getCart();
      const it = findItem(cart,id);
      if(it){ it.qty = v; saveCart(cart); renderCartItems(); }
    }));
  }

  document.addEventListener('click', function(e){
    const btn = e.target.closest && e.target.closest('.add-button');
    if(!btn) return;
    const card = btn.closest('.book-card') || btn.closest('article');
    if(!card) return;
    const title = (card.querySelector('.book-title')||{}).textContent || (card.querySelector('h3')||{}).textContent || 'Untitled';
    const meta = (card.querySelector('.book-meta')||{}).textContent || '';
    const author = (meta.split('•')[0]||'').replace('Author:','').trim();
    const priceText = (card.querySelector('.price')||{}).textContent || '';
    const price = parseInt((priceText||'').replace(/[^0-9]/g,'')) || 0;
    const img = (card.querySelector('img')||{}).src || '';
    const id = (title||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
    addToCart({id,title,author,price,img});
    btn.textContent = 'Added';
    setTimeout(()=> btn.textContent = 'Add to Cart',800);
  });

  document.addEventListener('DOMContentLoaded', function(){
    renderCartItems();
  });

})();
