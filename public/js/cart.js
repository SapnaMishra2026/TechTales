try {
  cart = JSON.parse(localStorage.getItem("cart")) || [];
} catch (e) {
  cart = [];
}

function loadCart() {
  const mainArea = document.getElementById("cart-main-area");
  const countDisplay = document.getElementById("cart-count");

  if (!mainArea) return;

  let total = 0;
  let totalItems = 0;

  cart.forEach(item => {
    total += (Number(item.price) || 0) * (item.quantity || 1);
    totalItems += (item.quantity || 1);
  });

  if (countDisplay) countDisplay.innerText = `${totalItems} items in your cart`;

  // EMPTY STATE UI (Jab cart khali ho)
  if (cart.length === 0) {
    mainArea.innerHTML = `
      <div class="empty-cart-state" style="text-align:center; padding: 80px 20px;">
        <div class="icon" style="font-size: 60px; margin-bottom: 15px;">🛍️</div>
        <p style="color: #9ca3af; margin-bottom: 20px;">Your cart is empty</p>
        <button onclick="window.location.href='index.html'" style="background: #06b6d4; color: black; padding: 12px 30px; border-radius: 50px; border: none; font-weight: bold; cursor: pointer;">Start Shopping</button>
      </div>
    `;
    return;
  }

  // FILLED CART UI (2-Columns with Order Summary)
  let itemsHTML = '';
  cart.forEach((item, index) => {
    const itemQty = item.quantity || 1;
    const itemPrice = Number(item.price) || 0;
    const itemTotal = itemPrice * itemQty;

    // Nayi Image handle karne ka code
    const imageSrc = item.image && item.image !== "null" && item.image !== "undefined"
      ? `http://localhost:5000/uploads/${item.image}`
      : "https://via.placeholder.com/90?text=No+Image";

    itemsHTML += `
      <div style="background: #000; border: 1px solid #1f2937; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 20px; margin-bottom: 15px;">
        <img src="${imageSrc}" alt="${item.name}" style="width: 90px; height: 90px; object-fit: contain; background: #fff; border-radius: 8px; padding: 5px;">
        
        <div style="flex: 1; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; justify-content: space-between;">
            <h3 style="color: #fff; margin:0; font-size: 18px;">${item.name}</h3>
            <p style="color: #fff; margin:0; font-weight: bold; font-size: 18px;">₹${itemTotal}</p>
          </div>
          
          <div style="display: flex; align-items: center; gap: 20px;">
            <div style="display: flex; align-items: center; background: #111827; border: 1px solid #374151; border-radius: 50px; padding: 5px 15px; gap: 15px;">
              <button onclick="updateQty(${index}, -1)" style="background:none; border:none; color:#9ca3af; font-size:18px; cursor:pointer;">−</button>
              <span style="color:#fff; font-weight:bold;">${itemQty}</span>
              <button onclick="updateQty(${index}, 1)" style="background:none; border:none; color:#9ca3af; font-size:18px; cursor:pointer;">+</button>
            </div>
            <button onclick="removeItem(${index})" style="background:none; border:none; color:#ef4444; font-size:18px; cursor:pointer;">🗑️</button>
          </div>
        </div>
      </div>
    `;
  });

  mainArea.innerHTML = `
    <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 30px; align-items: start;">
      <div>
        ${itemsHTML}
        <a onclick="clearCart()" style="color: #ef4444; cursor: pointer; display: inline-block; margin-top: 10px; font-size: 14px;">Clear Cart</a>
      </div>
      
      <div style="background: #000; border: 1px solid #1f2937; border-radius: 12px; padding: 25px;">
        <h3 style="color: #fff; margin-bottom: 20px;">Order Summary</h3>
        <div style="display: flex; justify-content: space-between; color: #9ca3af; margin-bottom: 15px;"><span>Subtotal</span><span>₹${total}</span></div>
        <div style="display: flex; justify-content: space-between; color: #9ca3af; margin-bottom: 15px;"><span>Shipping</span><span style="color: #10b981;">Free</span></div>
        <div style="display: flex; justify-content: space-between; color: #fff; font-size: 18px; font-weight: bold; border-top: 1px solid #374151; padding-top: 15px; margin-top: 5px;"><span>Total</span><span>₹${total}</span></div>
        
        <button onclick="placeOrder()" style="background: #3b82f6; color: white; border: none; padding: 14px; border-radius: 50px; font-weight: bold; width: 100%; cursor: pointer; margin-top: 20px;">Proceed to Checkout</button>
        <button onclick="window.location.href='index.html'" style="background: transparent; color: white; border: 1px solid #374151; padding: 14px; border-radius: 50px; font-weight: bold; width: 100%; cursor: pointer; margin-top: 15px;">Continue Shopping</button>
      </div>
    </div>
  `;
}

function updateQty(index, change) {
  if (!cart[index].quantity) cart[index].quantity = 1;
  cart[index].quantity += change;
  if (cart[index].quantity <= 0) removeItem(index);
  else { localStorage.setItem("cart", JSON.stringify(cart)); loadCart(); }
}

function removeItem(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

function clearCart() {
  cart = [];
  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

async function placeOrder() {
  if (cart.length === 0) return;
  let total = 0;
  cart.forEach(item => total += (Number(item.price) || 0) * (item.quantity || 1));
  const userName = localStorage.getItem("userName") || "Guest";

  try {
    const res = await fetch("http://localhost:5000/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerName: userName, products: cart, total: total })
    });
    if (res.ok) { clearCart(); alert("Order Placed Successfully!"); location.href = "orders.html"; }
  } catch (error) { alert("Server error."); }
}

setTimeout(loadCart, 100);