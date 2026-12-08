let cart = JSON.parse(localStorage.getItem("dhruvCart") || "[]");

function saveCart() {
  localStorage.setItem("dhruvCart", JSON.stringify(cart));
  updateCart();
}

function addToCart(name, price) {
  const item = cart.find(entry => entry.name === name);
  if (item) item.quantity += 1;
  else cart.push({ name, price, quantity: 1 });
  saveCart();
  showToast(`${name} added to cart!`);
}

function updateCart() {
  const items = document.getElementById("cartItems");
  const total = document.getElementById("cartTotal");
  if (!items || !total) return;

  if (cart.length === 0) {
    items.innerHTML = '<div class="empty-cart">Your cart is empty ☕</div>';
  } else {
    items.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <div class="cart-item-top"><div><h4>${item.name}</h4><p>₹${item.price} each</p></div><button class="remove-item" type="button" onclick="removeItem(${index})">Remove</button></div>
        <div class="quantity"><button type="button" onclick="changeQuantity(${index},-1)">−</button><strong>${item.quantity}</strong><button type="button" onclick="changeQuantity(${index},1)">+</button><span>₹${item.price * item.quantity}</span></div>
      </div>
    `).join("");
  }

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const price = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelectorAll(".cart-count").forEach(element => element.textContent = count);
  total.textContent = price;
}

function changeQuantity(index, amount) {
  cart[index].quantity += amount;
  if (cart[index].quantity <= 0) cart.splice(index, 1);
  saveCart();
}

function removeItem(index) {
  const name = cart[index].name;
  cart.splice(index, 1);
  saveCart();
  showToast(`${name} removed.`);
}

function openCart() {
  document.getElementById("cartOverlay").classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  document.getElementById("cartOverlay").classList.remove("show");
  document.body.style.overflow = "";
}

function closeCartOutside(event) {
  if (event.target.id === "cartOverlay") closeCart();
}

function checkout() {
  if (cart.length === 0) {
    showToast("Your cart is empty!");
    return;
  }
  let text = "Your Dhruv's Cafe order:%0A%0A";
  cart.forEach(item => text += `${item.name} x ${item.quantity} = ₹${item.price * item.quantity}%0A`);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  text += `%0ATotal: ₹${total}`;
  window.open(`https://wa.me/919876543210?text=${text}`, "_blank");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("show");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
}

const themeToggle = document.querySelector(".theme-toggle");
if (themeToggle) {
  const savedTheme = localStorage.getItem("dhruvTheme") || "light";
  document.body.dataset.theme = savedTheme;
  themeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";
  themeToggle.addEventListener("click", () => {
    const dark = document.body.dataset.theme !== "dark";
    document.body.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("dhruvTheme", dark ? "dark" : "light");
    themeToggle.textContent = dark ? "☀️" : "🌙";
  });
}

const menuCards = document.querySelectorAll(".menu-card");
const menuSearch = document.getElementById("menuSearch");
let activeCategory = "all";

const navSearch = document.getElementById("navSearch");
if (navSearch) {
  navSearch.addEventListener("submit", event => {
    event.preventDefault();
    const query = new FormData(navSearch).get("search").trim();
    if (query) window.location.href = `menu.html?search=${encodeURIComponent(query)}`;
  });
}

function filterMenu() {
  const query = menuSearch ? menuSearch.value.trim().toLowerCase() : "";
  let visible = 0;
  menuCards.forEach(card => {
    const categoryMatch = activeCategory === "all" || card.dataset.category === activeCategory;
    const searchMatch = !query || card.dataset.name.toLowerCase().includes(query);
    const show = categoryMatch && searchMatch;
    card.style.display = show ? "block" : "none";
    if (show) visible += 1;
  });
  const status = document.getElementById("menuStatus");
  if (status) status.textContent = query ? `${visible} menu item${visible === 1 ? "" : "s"} found.` : "";
}

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    activeCategory = tab.dataset.category;
    document.querySelectorAll(".tab").forEach(button => button.classList.remove("active"));
    tab.classList.add("active");
    filterMenu();
  });
});
if (menuSearch) menuSearch.addEventListener("input", filterMenu);

if (menuSearch) {
  const initialQuery = new URLSearchParams(window.location.search).get("search");
  if (initialQuery) {
    menuSearch.value = initialQuery;
    filterMenu();
  }
}

const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = new FormData(contactForm).get("name");
    showToast(`Thanks ${name}! Your message is ready (demo only).`);
    contactForm.reset();
  });
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});

updateCart();
