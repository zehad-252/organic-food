/* ==========================================================
   script.js: the buttons, filters, search and cart
   1 product list · 2 page parts · 3 show products · 4 filters and search
   5 cart · 6 mobile menu · 7 3D stage · 8 newsletter and start
   ========================================================== */

// 1. PRODUCTS: edit this list to change what the shop sells.
//    category must be "Fruits", "Vegetables" or "Meat". price is in dollars.
const products = [
  { id: 1, name: "Ripe mango", category: "Fruits", price: 3.49, unit: "/ kg", image: "images/mango.jpg", badge: "New" },
  { id: 2, name: "Hass avocado", category: "Fruits", price: 2.5, unit: "each", image: "images/avocado.webp" },
  { id: 3, name: "Sweet pineapple", category: "Fruits", price: 3.2, unit: "each", image: "images/pineapple.jpg" },
  { id: 4, name: "Dragon fruit", category: "Fruits", price: 4.9, unit: "each", image: "images/dragonfruit.jpg" },
  { id: 5, name: "Red apples", category: "Fruits", price: 3.99, unit: "/ kg", image: "images/apple.jpg" },
  { id: 6, name: "Watermelon", category: "Fruits", price: 6.5, unit: "each", image: "images/watermelon.webp" },
  { id: 7, name: "Broccoli crowns", category: "Vegetables", price: 1.99, unit: "each", image: "images/broccoli.jpg" },
  { id: 8, name: "Vine tomatoes", category: "Vegetables", price: 2.49, unit: "/ kg", image: "images/tomato.jpg" },
  { id: 9, name: "Green beans", category: "Vegetables", price: 2.75, unit: "/ 500 g", image: "images/green-beans.jpg" },
  { id: 10, name: "Cucumbers", category: "Vegetables", price: 1.2, unit: "each", image: "images/cucumber.jpg" },
  { id: 11, name: "Fresh okra", category: "Vegetables", price: 2.1, unit: "/ 500 g", image: "images/okra.jpg" },
  { id: 12, name: "Organic goat meat", category: "Meat", price: 13.5, unit: "/ kg", image: "images/goat.jpg" },
];

// 2. PAGE PARTS: look them up once so the rest of the code stays short
const $ = (id) => document.getElementById(id);   // $("cart") means document.getElementById("cart")
const grid = $("product-grid");
const noResults = $("no-results");
const chips = document.querySelectorAll(".chip");
const cartDialog = $("cart");
const cartItems = $("cart-items");
const cartEmpty = $("cart-empty");
const cartTotal = $("cart-total");
const cartCount = $("cart-count");
const money = (n) => "$" + n.toFixed(2);   // 3.5 becomes "$3.50"

// 3. STATE: what the shopper has picked. cart looks like { 3: 2 }, meaning product 3 twice
let activeCategory = "All";
let searchText = "";
const cart = {};

// 3b. SHOW PRODUCTS: draws the cards that match the category and the search
function renderProducts() {
  const term = searchText.trim().toLowerCase();
  const matches = products.filter((p) =>
    (activeCategory === "All" || p.category === activeCategory) &&
    p.name.toLowerCase().includes(term)
  );
  // One card per product. Each "Add" button stores the product id in data-id
  grid.innerHTML = matches.map((p) => `
    <article class="product-card">
      <div class="product-media">
        ${p.badge ? `<span class="tag">${p.badge}</span>` : ""}
        <img class="product-img" src="${p.image}" alt="${p.name}" loading="lazy">
      </div>
      <h3>${p.name}</h3>
      <p class="product-meta">${p.category}</p>
      <div class="product-foot">
        <span class="price">${money(p.price)} <small>${p.unit}</small></span>
        <button class="add-btn" type="button" data-id="${p.id}">Add</button>
      </div>
    </article>`).join("");
  noResults.hidden = matches.length > 0;
}

// 4. FILTERS AND SEARCH
function setCategory(category) {
  activeCategory = category;
  chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.filter === category)));
  renderProducts();
}
chips.forEach((chip) => chip.addEventListener("click", () => setCategory(chip.dataset.filter)));

// Category cards and the promo button: pick the category, then scroll to the products
document.querySelectorAll("[data-shop]").forEach((button) => {
  button.addEventListener("click", () => {
    setCategory(button.dataset.shop);
    $("products").scrollIntoView({ behavior: "smooth" });
  });
});

// Search updates the grid as you type
$("search-input").addEventListener("input", (e) => {
  searchText = e.target.value;
  renderProducts();
});
// Pressing Search jumps to the results instead of reloading the page
$("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  $("products").scrollIntoView({ behavior: "smooth" });
});

// 5. CART: add items, change quantities and update the total
function addToCart(id, button) {
  cart[id] = (cart[id] || 0) + 1;
  updateCart();
  // Quick feedback on the button that was pressed
  button.textContent = "Added";
  button.classList.add("added");
  setTimeout(() => {
    button.textContent = "Add";
    button.classList.remove("added");
  }, 1000);
}

function changeQty(id, step) {
  cart[id] += step;
  if (cart[id] <= 0) delete cart[id];   // remove the line when it reaches zero
  updateCart();
}

// Redraws the whole cart from the cart object
function updateCart() {
  let total = 0;
  let count = 0;
  const ids = Object.keys(cart);
  cartItems.innerHTML = ids.map((id) => {
    const p = products.find((item) => item.id === Number(id));
    const qty = cart[id];
    total += p.price * qty;
    count += qty;
    return `
      <li class="cart-item">
        <img src="${p.image}" alt="">
        <div>
          <strong>${p.name}</strong>
          <small>${money(p.price)} ${p.unit}</small>
          <div class="qty">
            <button type="button" data-id="${id}" data-step="-1" aria-label="Remove one">-</button>
            <span>${qty}</span>
            <button type="button" data-id="${id}" data-step="1" aria-label="Add one">+</button>
          </div>
        </div>
        <strong>${money(p.price * qty)}</strong>
      </li>`;
  }).join("");
  cartEmpty.hidden = ids.length > 0;
  cartTotal.textContent = money(total);
  cartCount.textContent = count;
}

// One listener on the grid handles every "Add" button
grid.addEventListener("click", (e) => {
  const button = e.target.closest(".add-btn");
  if (button) addToCart(Number(button.dataset.id), button);
});
// One listener on the cart list handles every + and - button
cartItems.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-step]");
  if (button) changeQty(button.dataset.id, Number(button.dataset.step));
});

// Open, close and checkout
$("cart-open").addEventListener("click", () => cartDialog.showModal());
$("cart-close").addEventListener("click", () => cartDialog.close());
// A click outside the panel (on the dark backdrop) also closes it
cartDialog.addEventListener("click", (e) => {
  const box = cartDialog.getBoundingClientRect();
  const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
  if (outside) cartDialog.close();
});
$("checkout").addEventListener("click", () => {
  if (Object.keys(cart).length === 0) {
    alert("Your cart is empty. Add some fresh picks first.");
  } else {
    alert("Thank you for your order! Payment is not connected in this demo.");
  }
});

// 6. MOBILE MENU: open and close the navigation on phones
const menuButton = $("menu-toggle");
const nav = $("site-nav");
menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});
// Close the menu after a link is tapped
nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// 7. 3D PHOTO STAGE: the hero photos tilt toward the mouse or finger
const stage = $("stage");
const stageInner = $("stage-inner");
stage.addEventListener("pointermove", (e) => {
  const box = stage.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;   // -0.5 at the left edge, +0.5 at the right
  const y = (e.clientY - box.top) / box.height - 0.5;   // -0.5 at the top, +0.5 at the bottom
  stageInner.style.setProperty("--ry", `${x * 22}deg`);
  stageInner.style.setProperty("--rx", `${-y * 18}deg`);
});
// When the pointer leaves, the stage goes back to flat
stage.addEventListener("pointerleave", () => {
  stageInner.style.setProperty("--rx", "0deg");
  stageInner.style.setProperty("--ry", "0deg");
});

// 8. NEWSLETTER: show a message instead of reloading the page
$("newsletter").addEventListener("submit", (e) => {
  e.preventDefault();
  $("news-msg").textContent = "Thanks for subscribing!";
  e.target.reset();
});

// START: draw the products and the empty cart as soon as the page loads
renderProducts();
updateCart();
