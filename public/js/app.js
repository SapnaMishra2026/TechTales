const api = "http://localhost:5000/api/products";
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
let recent = JSON.parse(localStorage.getItem("recent")) || [];
let allProducts = []; 


async function loadProducts() {
  try {
    const res = await fetch(api);
    allProducts = await res.json(); 
    displayProducts(allProducts);
    displayRecent();
  } catch (error) { console.log("Backend error:", error); }
}

function displayProducts(productsToDisplay) {
    const container = document.getElementById("products");
    if(!container) return;
    container.innerHTML = "";
    const userRole = localStorage.getItem("userRole"); 

    if (productsToDisplay.length === 0) {
        container.innerHTML = "<p style='color:white; text-align:center; width:100%;'>No products found in this category!</p>"; return;
    }

    productsToDisplay.forEach(p => {
        let adminBtn = userRole === "admin" ? `<button class="admin-delete" onclick="deleteProduct('${p._id}')">🗑️ Delete Product</button>` : "";
        
        
        let stockMessage = "";
        let buttonState = ""; 
        let buttonStyle = "background-color: #38bdf8; color: #0f172a;"; 

        if (p.stock <= 0) {
            stockMessage = `<span style="color: #ef4444; font-weight: bold; font-size: 0.9rem;">❌ Out of Stock</span>`;
            buttonState = "disabled"; // Button lock kar diya
            buttonStyle = "background-color: #475569; color: #94a3b8; cursor: not-allowed;"; 
        } else if (p.stock <= 3) {
            stockMessage = `<span style="color: #f59e0b; font-weight: bold; font-size: 0.9rem;">⚠️ Only ${p.stock} left!</span>`;
        } else {
            stockMessage = `<span style="color: #22c55e; font-weight: 500; font-size: 0.9rem;">✅ In Stock (${p.stock})</span>`;
        }

        container.innerHTML += `
            <div class="card" onmouseenter="trackRecent('${p.name}', '${p.image}', '${p.price}')">
                <img src="http://localhost:5000/uploads/${p.image || 'default.png'}" alt="${p.name}">
                
                <div class="card-content">
                    <h3>${p.name}</h3>
                    <div style="display:flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                        <p class="desc" style="margin:0;">${p.category || "General"}</p>
                        ${stockMessage} </div>
                    
                    <div class="card-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top:10px;">
                        <p class="price" style="margin: 0;">₹${p.price}</p>
                        
                        <div style="display: flex; gap: 10px; align-items: center;">
                            <button class="wishlist-icon" onclick="toggleWishlist('${p._id}')" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; transition: transform 0.2s;">❤️</button>

                            <button class="btn-add" data-name="${p.name}" data-price="${p.price}" data-image="${p.image}" onclick="addToCartSafe(this)" ${buttonState} style="${buttonStyle} border: none; padding: 8px 15px; border-radius: 5px; font-weight: bold;">
                                🛒 Add
                            </button>
                        </div>
                    </div>
                    ${adminBtn}
                </div>
            </div>
        `;
    });
}


function addToCartSafe(button) {
  const name = button.getAttribute("data-name");
  const price = button.getAttribute("data-price");
  const image = button.getAttribute("data-image");

  let existingItem = cart.find(item => item.name === name);
  
  if (existingItem) {
    existingItem.quantity = (existingItem.quantity || 1) + 1;
  } else {
    cart.push({ name: name, price: price, quantity: 1, image: image }); 
  }
  
  localStorage.setItem("cart", JSON.stringify(cart));
  alert(name + " added to Cart successfully! 🛒");
}

//  Smart Gift Finder
function findGifts() {
  const relation = document.getElementById("gift-relation").value;
  const age = document.getElementById("gift-age").value;
  if (!relation || !age) { alert("Select both options!"); return; }

  let rec = [];
  if (relation === "child-baby") rec = ["Children Book", "Story Book", "Art"];
  else if (relation === "parents") rec = ["Self Help Book", "Non Fiction", "Electronic"];
  else rec = ["Mobile", "Electronic", "Fiction"];

  displayProducts(allProducts.filter(p => p.category && rec.includes(p.category)));
}

//  Recently Viewed Logic
function trackRecent(name, image, price) {
  if (!recent.find(r => r.name === name)) {
    recent.unshift({ name, image, price });
    if (recent.length > 5) recent.pop(); 
    localStorage.setItem("recent", JSON.stringify(recent));
    displayRecent();
  }
}

function displayRecent() {
  const container = document.getElementById("recently-viewed");
  if(!container) return;
  container.innerHTML = "";
  recent.forEach(r => {
    container.innerHTML += `
      <div class="card" style="min-width: 200px; padding: 15px !important; background: #0b0f19 !important;">
        <img src="http://localhost:5000/uploads/${r.image}" style="height: 120px !important; padding: 5px !important; border-radius: 8px !important;">
        <h4 style="font-size: 14px; color: #fff; text-align: center; margin-top: 10px;">${r.name}</h4>
      </div>`;
  });
}

//  Delete Product & Search
async function deleteProduct(id) {
  if(confirm("Delete this product?")) { await fetch(api+"/"+id, { method: 'DELETE' }); loadProducts(); }
}

function searchProduct() {
  const text = document.getElementById("search").value.toLowerCase();
  displayProducts(allProducts.filter(p => p.name.toLowerCase().includes(text)));
}

function initializeSidebar() {
  const role = localStorage.getItem("userRole"); const name = localStorage.getItem("userName");
  const authSection = document.getElementById("nav-links");
  const sidebarLinks = document.getElementById("sidebar-links");
  if(!sidebarLinks || !authSection) return;

  sidebarLinks.innerHTML = `<a href="index.html">🏠 Home</a><a href="cart.html">🛒 Cart</a><a href="orders.html">📦 Orders</a>` + 
                           (role === "admin" ? `<a href="admin.html">🛠 Admin</a>` : `<a href="wishlist.html">❤️ Wishlist</a>`);
  authSection.innerHTML = role ? `<span style="color:#cbd5e1; margin-right:15px; font-weight: 500;">Hi, ${name}</span><a href="#" onclick="logout()" style="color: #06b6d4; text-decoration: none;">Logout</a>` : 
                                 `<a href="login.html" style="color:#fff; margin-right: 15px; text-decoration: none;">Login</a><a href="register.html" style="background: #06b6d4; color: #000; padding: 8px 15px; border-radius: 50px; text-decoration: none; font-weight: bold;">Sign Up</a>`;
}

function toggleSidebar() { document.getElementById("sidebar").classList.toggle("active"); }
function logout() { localStorage.clear(); location.href = "login.html"; }

window.onload = function() { initializeSidebar(); loadProducts(); };

async function toggleWishlist(productId) {
    const userId = localStorage.getItem("userId"); 
    
    if (!userId) {
        alert("Please login first to add items to your wishlist!");
        return;
    }

    try {
        const response = await fetch('http://localhost:5000/api/wishlist/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: userId, productId: productId })
        });
        
        const data = await response.json();
        
        if (data.status === "added") {
            alert("❤️ Product added to your favorites!");
        } else if (data.status === "removed") {
            alert("❌ Product removed from your wishlist!");
        }
    } catch (err) {
        console.error("Error updating wishlist:", err);
        alert("Something went wrong!");
    }
}
function filterCategory(categoryName) {
    if (categoryName === 'All') {
        displayProducts(allProducts);
    } else {
        const filtered = allProducts.filter(p => {
            if (!p.category) return false;

            const dbCategory = p.category.trim().toLowerCase();
            const selectedCategory = categoryName.trim().toLowerCase();

            if (selectedCategory === 'books') {
                const bookSubCategories = [
                    'children book', 
                    'story book', 
                    'school book', 
                    'fiction', 
                    'self help book', 
                    'non fiction',
                    'books' 
                ];
                
               
                return bookSubCategories.includes(dbCategory);
            }

        
            return dbCategory === selectedCategory;
        });
        
        displayProducts(filtered);
    }
}