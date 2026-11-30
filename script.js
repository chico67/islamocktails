/* ============================================================
   PRODUCT DATA
   ------------------------------------------------------------
   Edit prices/copy any time. heroImg = big image on the home screen,
   img = small image used in the ingredients panel / cart.
   ============================================================ */
const PRODUCTS = [
  {
    id: "isla-sol",
    lines: ["Isla", "Sol"],
    headline: ["SUNNY MANGO TASTE", "WITH A ZESTY LEMON TWIST", "IN EVERY CUP"],
    desc: "A sunny blend of fresh mango and zesty lemon, bringing sunshine to every sip",
    calloutLeft: "FRESH MANGO<br>WITH ZESTY LEMON",
    ingredients: ["Mango", "Lemon"],
    img: "assets/hero-isla-sol.webp",
    heroImg: "assets/hero-isla-sol.webp",
    price: 70,
    bg1: "#FBD087", bg2: "#F3963A", glow: "#FFE1A3"
  },
  {
    id: "veranda-splitz",
    lines: ["Veranda", "Splitz"],
    headline: ["BREEZY MELON TASTE", "WITH A SWEET DALANDAN TWIST", "IN EVERY CUP"],
    desc: "A fruity mix of juicy melon and sweet dalandan with a bright citrusy finish.",
    calloutLeft: "JUICY MELON<br>WITH SWEET DALANDAN",
    ingredients: ["Melon", "Dalandan"],
    img: "assets/hero-veranda-splitz.webp",
    heroImg: "assets/hero-veranda-splitz.webp",
    price: 65,
    bg1: "#D9E9A0", bg2: "#7CB349", glow: "#E7F3B8"
  },
  {
    id: "cala-verde",
    lines: ["Cala", "Verde"],
    headline: ["COOL CUCUMBER TASTE", "WITH A TANGY CALAMANSI TWIST", "IN EVERY CUP"],
    desc: "A crisp combination of cool cucumber and tangy calamansi for a perfect refreshing sip.",
    calloutLeft: "COOL CUCUMBER<br>WITH TANGY CALAMANSI",
    ingredients: ["Cucumber", "Calamansi"],
    img: "assets/hero-cala-verde.webp",
    heroImg: "assets/hero-cala-verde.webp",
    price: 55,
    bg1: "#D9E9A0", bg2: "#8DBF5A", glow: "#E7F3B8"
  },
  {
    id: "santorini-sunset",
    lines: ["Santorini", "Sunset"],
    headline: ["SUNSET WATERMELON TASTE", "WITH A FRESH ORANGE TWIST", "IN EVERY CUP"],
    desc: "A vibrant combination of fresh watermelon and orange inspired by tropical sunsets.",
    calloutLeft: "FRESH WATERMELON<br>WITH ORANGE",
    ingredients: ["Watermelon", "Orange"],
    img: "assets/hero-santorini-sunset.webp",
    heroImg: "assets/hero-santorini-sunset.webp",
    price: 60,
    bg1: "#FFA98F", bg2: "#D8446E", glow: "#FFC9B0"
  }
];

const PESO = n => "₱" + n.toLocaleString("en-PH");

/* ============================================================
   GOOGLE SHEETS CONFIG
   ------------------------------------------------------------
   1. Create a Google Sheet with columns: Timestamp | Name | Phone | Items | Total
   2. Extensions -> Apps Script, paste a doPost(e) function that
      reads e.parameter and appends a row to the sheet.
   3. Deploy -> New deployment -> Web app -> Execute as: Me,
      Who has access: Anyone. Copy the /exec URL below.
   ============================================================ */
const CONFIG = {
  GOOGLE_SHEETS_URL: "https://script.google.com/macros/s/AKfycbwqaIPQcLJ81gJPwXyPvxx5wtvDBprOfCsB_kvDwL1kenQ0oDObRF8KdL54zWBXNBJg/exec" // <-- paste your Apps Script Web App URL here
};

/* ============================================================
   STATE
   ============================================================ */
const cart = {};
let activeIndex = 0;
/* ============================================================
   SHOWCASE (text / theme / cart)
   ============================================================ */
const els = {
  bg: document.getElementById("hsBg"),
  glow: document.getElementById("hsGlow"),
  headline: document.getElementById("hsHeadline"),
  calloutLeft: document.getElementById("calloutLeft"),
  price: document.getElementById("hsPrice"),
  addBtn: document.getElementById("hsAddBtn"),
  switcher: document.getElementById("hsSwitcher"),
  heroImg: document.getElementById("hsImg"),
  ingTabs: document.getElementById("ingTabs"),
  ingImg: document.getElementById("ingImg"),
  ingName: document.getElementById("ingName"),
  ingDesc: document.getElementById("ingDesc"),
  ingList: document.getElementById("ingList"),
  ingPrice: document.getElementById("ingPrice"),
  ingAddBtn: document.getElementById("ingAddBtn")
};

function renderIngTabs(){
  els.ingTabs.innerHTML = PRODUCTS.map((p, i) => `
    <button type="button" class="ing-tab ${i === activeIndex ? "is-active" : ""}" data-index="${i}">${p.lines.join(" ")}</button>
  `).join("");
  els.ingTabs.querySelectorAll(".ing-tab").forEach(btn => {
    btn.addEventListener("click", () => setActive(parseInt(btn.dataset.index, 10)));
  });
}

function updateIngredientsPanel(p){
  els.ingImg.style.transition = "opacity .25s ease, transform .25s ease";
  els.ingImg.style.opacity = "0";
  els.ingImg.style.transform = "scale(.92)";
  setTimeout(() => {
    els.ingImg.src = p.img;
    els.ingImg.alt = `${p.lines.join(" ")} mocktail`;
    els.ingImg.style.opacity = "1";
    els.ingImg.style.transform = "scale(1)";
  }, 200);
  els.ingName.textContent = p.lines.join(" ");
  els.ingDesc.textContent = p.desc;
  els.ingList.innerHTML = p.ingredients.map(i => `<span>${i}</span>`).join("");
  els.ingPrice.innerHTML = `${PESO(p.price)}<small>per cup</small>`;
  els.ingTabs.querySelectorAll(".ing-tab").forEach((btn, i) => btn.classList.toggle("is-active", i === activeIndex));
  updateIngAddButton();
}

function updateIngAddButton(){
  const p = PRODUCTS[activeIndex];
  const inCart = !!cart[p.id];
  els.ingAddBtn.classList.toggle("is-added", inCart);
  els.ingAddBtn.querySelector("span").textContent = inCart ? "Added to order" : "Add to order";
}
els.ingAddBtn.addEventListener("click", () => {
  const p = PRODUCTS[activeIndex];
  if (cart[p.id]) delete cart[p.id];
  else cart[p.id] = 1;
  updateAddButton();
  updateIngAddButton();
  syncCartUI();
});

function renderSwitcher(){
  els.switcher.innerHTML = `<div class="switcher-indicator" id="switcherIndicator"></div>` + PRODUCTS.map((p, i) => `
    <button type="button" class="flavor-thumb ${i === activeIndex ? "is-active" : ""}" data-index="${i}">
      ${p.lines.join(" ")}
    </button>
  `).join("");
  els.switcher.querySelectorAll(".flavor-thumb").forEach(btn => {
    btn.addEventListener("click", () => setActive(parseInt(btn.dataset.index, 10)));
  });
  requestAnimationFrame(moveSwitcherIndicator);
}

function moveSwitcherIndicator(){
  const indicator = document.getElementById("switcherIndicator");
  const activeBtn = els.switcher.querySelector(".flavor-thumb.is-active");
  if (!indicator || !activeBtn) return;
  indicator.style.width = activeBtn.offsetWidth + "px";
  indicator.style.transform = `translateX(${activeBtn.offsetLeft - 6}px)`;
}
window.addEventListener("resize", () => requestAnimationFrame(moveSwitcherIndicator));

function updateAddButton(){
  const p = PRODUCTS[activeIndex];
  const inCart = !!cart[p.id];
  els.addBtn.classList.toggle("is-added", inCart);
  els.addBtn.querySelector("span").textContent = inCart ? "Added to order" : "Add to order";
  updateQtyUI();
}

/* ---- quantity (how many cups of the selected mocktail) ---- */
const MAX_QTY = 99;
function updateQtyUI(){
  const q = cart[PRODUCTS[activeIndex].id] || 0;
  document.querySelectorAll("[data-qty-val]").forEach(el => { el.textContent = q; });
  document.querySelectorAll("[data-qty-wrap] [data-qty-act='-1']").forEach(b => { b.disabled = q <= 0; });
  document.querySelectorAll("[data-qty-wrap] [data-qty-act='1']").forEach(b => { b.disabled = q >= MAX_QTY; });
}
function changeQty(id, delta){
  const next = Math.min(MAX_QTY, Math.max(0, (cart[id] || 0) + delta));
  if (next === 0) delete cart[id]; else cart[id] = next;
  updateAddButton();
  updateIngAddButton();
  syncCartUI();
  if (overlay.classList.contains("open")) renderModalItems();
}
document.querySelectorAll("[data-qty-wrap]").forEach(wrap => {
  wrap.addEventListener("click", (e) => {
    const b = e.target.closest("[data-qty-act]");
    if (!b) return;
    changeQty(PRODUCTS[activeIndex].id, parseInt(b.dataset.qtyAct, 10));
  });
});

function setActive(index){
  activeIndex = ((index % PRODUCTS.length) + PRODUCTS.length) % PRODUCTS.length;
  const p = PRODUCTS[activeIndex];

  document.documentElement.style.setProperty("--prod-1", p.bg1);
  document.documentElement.style.setProperty("--prod-2", p.bg2);
  document.documentElement.style.setProperty("--prod-glow", p.glow);

  els.headline.innerHTML = p.headline.map(line => `<span>${line}</span>`).join("");
  els.calloutLeft.querySelector("span").innerHTML = p.calloutLeft;
  els.price.innerHTML = `${PESO(p.price)}<small>per cup</small>`;
  updateAddButton();

  if (els.heroImg) {
    els.heroImg.classList.add("swap");
    clearTimeout(setActive._t);
    setActive._t = setTimeout(() => {
      els.heroImg.src = p.heroImg;
      els.heroImg.alt = `${p.lines.join(" ")} mocktail`;
      els.heroImg.classList.remove("swap");
    }, 260);
  }

  els.switcher.querySelectorAll(".flavor-thumb").forEach((btn, i) => btn.classList.toggle("is-active", i === activeIndex));
  requestAnimationFrame(moveSwitcherIndicator);
  updateIngredientsPanel(p);
}

els.addBtn.addEventListener("click", () => {
  const p = PRODUCTS[activeIndex];
  if (cart[p.id]) delete cart[p.id];
  else cart[p.id] = 1;
  updateAddButton();
  updateIngAddButton();
  syncCartUI();
});

/* ============================================================
   CART
   ============================================================ */
function cartCount(){ return Object.values(cart).reduce((a, b) => a + b, 0); }
function cartItems(){ return Object.entries(cart).map(([id, qty]) => ({ product: PRODUCTS.find(p => p.id === id), qty })); }
function cartTotal(){ return cartItems().reduce((sum, i) => sum + i.product.price * i.qty, 0); }

function syncCartUI(){
  const count = cartCount();
  document.getElementById("navCartCount").textContent = count;

  const tray = document.getElementById("orderTray");
  const chips = document.getElementById("trayChips");
  const trayCount = document.getElementById("trayCount");
  const trayTotal = document.getElementById("trayTotal");

  if (count > 0){
    tray.classList.add("visible");
    chips.innerHTML = cartItems().map(i => `<img class="chip-thumb" src="${i.product.img}" alt="${i.product.lines.join(' ')}">`).join("");
    trayCount.textContent = `${count} drink${count > 1 ? "s" : ""} selected`;
    trayTotal.textContent = PESO(cartTotal());
  } else {
    tray.classList.remove("visible");
  }
}

/* ============================================================
   MODAL / CHECKOUT
   ============================================================ */
const overlay = document.getElementById("modalOverlay");
const orderList = document.getElementById("orderList");
const orderTotalRow = document.getElementById("orderTotal");
const checkoutForm = document.getElementById("checkoutForm");
const emptyCartMsg = document.getElementById("emptyCartMsg");
const successState = document.getElementById("successState");

function renderModalItems(){
  const items = cartItems();
  if (items.length === 0){
    orderList.style.display = "none";
    orderTotalRow.style.display = "none";
    checkoutForm.style.display = "none";
    emptyCartMsg.style.display = "block";
  } else {
    orderList.style.display = "flex";
    orderTotalRow.style.display = "flex";
    checkoutForm.style.display = "block";
    emptyCartMsg.style.display = "none";
    orderList.innerHTML = items.map(i => `
      <div class="order-row">
        <img src="${i.product.img}" alt="${i.product.lines.join(' ')}">
        <div class="info"><strong>${i.product.lines.join(' ')}</strong><span>${PESO(i.product.price)} each</span></div>
        <div class="qty qty-sm" data-row-id="${i.product.id}">
          <button type="button" class="qty-btn" data-row-act="-1" aria-label="Decrease quantity">−</button>
          <span class="qty-val">${i.qty}</span>
          <button type="button" class="qty-btn" data-row-act="1" aria-label="Increase quantity"${i.qty >= MAX_QTY ? " disabled" : ""}>+</button>
        </div>
        <div class="line-price">${PESO(i.product.price * i.qty)}</div>
      </div>
    `).join("");
    document.getElementById("orderTotalPrice").textContent = PESO(cartTotal());
  }
}
orderList.addEventListener("click", (e) => {
  const b = e.target.closest("[data-row-act]");
  if (!b) return;
  const row = b.closest("[data-row-id]");
  if (row) changeQty(row.dataset.rowId, parseInt(b.dataset.rowAct, 10));
});

function openModal(){
  successState.classList.remove("show");
  checkoutForm.classList.remove("hide");
  document.getElementById("formStatus").textContent = "";
  renderModalItems();
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeModal(){
  overlay.classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("navCartBtn").addEventListener("click", openModal);
document.getElementById("trayCheckoutBtn").addEventListener("click", openModal);
document.getElementById("orderNowBtn").addEventListener("click", () => {
  const p = PRODUCTS[activeIndex];
  if (!cart[p.id]) { cart[p.id] = 1; updateAddButton(); syncCartUI(); }
  openModal();
});
document.getElementById("sideTabBtn").addEventListener("click", openModal);
document.getElementById("drawerOrderBtn").addEventListener("click", () => { closeDrawer(); openModal(); });
document.getElementById("modalClose").addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
document.getElementById("successCloseBtn").addEventListener("click", closeModal);

function isValidSocialLink(v){
  const t = v.trim();
  return /^(https?:\/\/)?([a-z0-9-]+\.)*(instagram\.com|instagr\.am|facebook\.com|fb\.com|fb\.me)\/\S+/i.test(t);
}

function isValidPHPhone(v){
  const cleaned = v.replace(/[\s-]/g, "");
  return /^(\+63|0)9\d{9}$/.test(cleaned);
}

checkoutForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nameField = document.getElementById("nameField");
  const phoneField = document.getElementById("phoneField");
  const nameInput = document.getElementById("custName");
  const phoneInput = document.getElementById("custPhone");
  const socialField = document.getElementById("socialField");
  const socialInput = document.getElementById("custSocial");
  const submitBtn = document.getElementById("submitBtn");
  const status = document.getElementById("formStatus");

  let valid = true;
  if (!nameInput.value.trim()){ nameField.classList.add("invalid"); valid = false; } else nameField.classList.remove("invalid");
  if (!isValidPHPhone(phoneInput.value)){ phoneField.classList.add("invalid"); valid = false; } else phoneField.classList.remove("invalid");
  if (!isValidSocialLink(socialInput.value)){ socialField.classList.add("invalid"); valid = false; } else socialField.classList.remove("invalid");
  if (!valid) return;

  submitBtn.disabled = true;
  status.textContent = "Sending your order…";

  const items = cartItems();
  const payload = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    social: socialInput.value.trim(),
    items: items.map(i => `${i.product.lines.join(' ')} x${i.qty}`).join(", "),
    total: cartTotal(),
    timestamp: new Date().toISOString()
  };

  try {
    if (CONFIG.GOOGLE_SHEETS_URL){
      const form = new URLSearchParams(payload);
      await fetch(CONFIG.GOOGLE_SHEETS_URL, { method: "POST", mode: "no-cors", body: form });
    } else {
      const saved = JSON.parse(localStorage.getItem("isla_orders") || "[]");
      saved.push(payload);
      localStorage.setItem("isla_orders", JSON.stringify(saved));
      console.info("Isla order (saved locally — add CONFIG.GOOGLE_SHEETS_URL to send to Sheets):", payload);
    }

    document.getElementById("successDetail").textContent =
      `Thanks, ${payload.name.split(" ")[0]}! We'll text ${payload.phone} shortly to confirm.`;
    checkoutForm.classList.add("hide");
    checkoutForm.style.display = "none";
    successState.classList.add("show");

    Object.keys(cart).forEach(k => delete cart[k]);
    updateAddButton();
    syncCartUI();
    nameInput.value = ""; phoneInput.value = ""; socialInput.value = "";
  } catch (err){
    status.textContent = "Something went wrong — please try again.";
    console.error(err);
  } finally {
    submitBtn.disabled = false;
  }
});

/* ============================================================
   NAV DRAWER (hamburger)
   ============================================================ */
const drawer = document.getElementById("navDrawer");
function closeDrawer(){ drawer.classList.remove("open"); }
document.getElementById("hamburgerBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  drawer.classList.toggle("open");
});
document.addEventListener("click", (e) => {
  if (drawer.classList.contains("open") && !drawer.contains(e.target)) closeDrawer();
});
drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", closeDrawer));

/* reveal-on-scroll */
const io = new IntersectionObserver((entries) => {
  entries.forEach(en => { if (en.isIntersecting) en.target.classList.add("in"); });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* nav background solidifies once the hero scrolls away */
const navEl = document.getElementById("nav");
function syncNavBg(){ navEl.classList.toggle("scrolled", window.scrollY > 40); }
window.addEventListener("scroll", syncNavBg, { passive: true });
syncNavBg();

/* ============================================================
   AUDIO — play / pause
   ============================================================ */
const bgm = document.getElementById("bgm");
const soundBtn = document.getElementById("soundToggle");
let userPaused = false;

function tryPlay(){
  if (userPaused) return;
  const p = bgm.play();
  if (p !== undefined){
    p.then(() => soundBtn.classList.add("playing"))
     .catch(() => { soundBtn.classList.remove("playing"); });
  }
}
soundBtn.addEventListener("click", () => {
  if (bgm.paused){ userPaused = false; tryPlay(); }
  else { bgm.pause(); userPaused = true; soundBtn.classList.remove("playing"); }
});
window.addEventListener("load", tryPlay);
["click", "touchstart", "keydown"].forEach(evt => {
  window.addEventListener(evt, function onceInteract(){
    if (!userPaused && bgm.paused) tryPlay();
  }, { once: true });
});


/* ============================================================
   SPLASH — ocean waves rolling up the shore (canvas)
   ============================================================ */
let splashWaveRAF = null;
function initSplashWaves(){
  const cv = document.getElementById("splashWaves");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  let cw = 0, ch = 0, dpr = 1, horizon = 0, wet = [];
  const STEP = 8, CYCLE = 4200;
  const sparks = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * 6.28, s: .6 + Math.random() * 1.6 }));

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = cv.clientWidth; ch = cv.clientHeight;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sc = Math.max(cw / 1600, ch / 1000);
    horizon = (ch - 1000 * sc) / 2 + 340 * sc;
    wet = new Array(Math.ceil(cw / STEP) + 2).fill(0);
  }
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIO  = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function frontAt(x, t, level){
    return ch * (0.60 + 0.21 * level)
      + Math.sin(x * 0.008 + t * 1.3) * ch * 0.010
      + Math.sin(x * 0.021 - t * 0.9) * ch * 0.005
      + Math.sin(x * 0.0035 + 1.0) * ch * 0.022 * level;
  }

  let t0 = null;
  function draw(now){
    if (t0 === null) t0 = now;
    now = now - t0;
    const t = now / 1000;
    const p = (now % CYCLE) / CYCLE;
    const surge = easeOut(Math.min(p / 0.42, 1));
    const back = p > 0.42 ? easeIO((p - 0.42) / 0.58) : 0;
    const level = surge * (1 - back);
    ctx.clearRect(0, 0, cw, ch);

    const n = wet.length, pts = [], base = ch * 0.60;
    for (let i = 0; i < n; i++){
      const x = i * STEP;
      const f = frontAt(x, t, level);
      pts.push(f);
      wet[i] = Math.max(f, wet[i] - 0.35);
      if (wet[i] < base) wet[i] = base;
    }

    // wet sand left behind as the water retreats
    ctx.beginPath();
    ctx.moveTo(0, pts[0]);
    for (let i = 0; i < n; i++) ctx.lineTo(i * STEP, pts[i]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(i * STEP, wet[i] + 6);
    ctx.closePath();
    const wg = ctx.createLinearGradient(0, base, 0, ch * 0.84);
    wg.addColorStop(0, "rgba(120,92,55,.34)"); wg.addColorStop(1, "rgba(150,118,74,.10)");
    ctx.fillStyle = wg; ctx.fill();

    // sea body
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(cw, horizon);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(i * STEP, pts[i]);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, horizon, 0, ch * 0.84);
    g.addColorStop(0, "rgba(46,160,186,.96)");
    g.addColorStop(0.55, "rgba(52,184,196,.92)");
    g.addColorStop(1, "rgba(120,222,214,.72)");
    ctx.fillStyle = g; ctx.fill();

    // soft rolling swell lines
    ctx.save(); ctx.clip();
    for (let k = 0; k < 5; k++){
      const yb = horizon + (base - horizon) * (0.18 + k * 0.17) + Math.sin(t * .8 + k) * 5;
      ctx.beginPath();
      for (let x = 0; x <= cw; x += STEP){
        const y = yb + Math.sin(x * 0.012 + t * 1.2 + k * 1.7) * (3 + k * 1.2);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = `rgba(255,255,255,${0.10 + k * 0.035})`;
      ctx.lineWidth = 1.5 + k * .5; ctx.stroke();
    }
    // sparkles
    sparks.forEach(sp => {
      const a = Math.max(0, Math.sin(t * 2.2 * sp.s + sp.p));
      if (a < .05) return;
      const sx = sp.x * cw, sy = horizon + sp.y * (base - horizon);
      ctx.fillStyle = `rgba(255,255,255,${a * .8})`;
      ctx.beginPath(); ctx.arc(sx, sy, 1.2 + a * 1.4, 0, 6.283); ctx.fill();
    });
    ctx.restore();

    // shallow glow under the foam
    ctx.beginPath();
    ctx.moveTo(0, pts[0] - 34);
    for (let i = 0; i < n; i++) ctx.lineTo(i * STEP, pts[i] - 34);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(i * STEP, pts[i]);
    ctx.closePath();
    const sg = ctx.createLinearGradient(0, 0, 0, 1);
    ctx.fillStyle = "rgba(190,246,236,.30)"; ctx.fill();

    // foam band + lace
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    [[16, .22], [9, .5], [4, .95]].forEach(([w, a]) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++){
        const y = pts[i] + Math.sin(i * 0.9 + t * 3) * 1.6;
        i ? ctx.lineTo(i * STEP, y) : ctx.moveTo(i * STEP, y);
      }
      ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = w; ctx.stroke();
    });
    ctx.fillStyle = "rgba(255,255,255,.7)";
    for (let i = 0; i < n; i += 2){
      const ph = Math.sin(i * 1.7 + t * 2.4);
      if (ph > .25){
        ctx.beginPath();
        ctx.arc(i * STEP + ph * 6, pts[i] + 7 + ph * 8 * (0.4 + level), 1.4 + ph * 1.8, 0, 6.283);
        ctx.fill();
      }
    }
    // thin trailing foam line as it recedes
    if (back > 0.05){
      ctx.beginPath();
      for (let i = 0; i < n; i++){
        const y = pts[i] - 18 - back * 22 + Math.sin(i * .5 + t * 2) * 2;
        i ? ctx.lineTo(i * STEP, y) : ctx.moveTo(i * STEP, y);
      }
      ctx.strokeStyle = `rgba(255,255,255,${.35 * (1 - back)})`; ctx.lineWidth = 2.5; ctx.stroke();
    }
    splashWaveRAF = requestAnimationFrame(draw);
  }
  resize();
  window.addEventListener("resize", resize);
  splashWaveRAF = requestAnimationFrame(draw);
}
function stopSplashWaves(){
  if (splashWaveRAF) cancelAnimationFrame(splashWaveRAF);
  splashWaveRAF = null;
}


/* ============================================================
   HOME BACKGROUND — endless rolling shore waves (canvas)
   ============================================================ */
function initHeroWaves(){
  const cv = document.getElementById("heroWaves");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const STEP = 8, CYCLE = 7000;
  let cw = 0, ch = 0, dpr = 1, wet = [], raf = null, visible = true, t0 = null;
  const sparks = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * 6.28, s: .6 + Math.random() * 1.4 }));
  const easeIO = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = cv.clientWidth; ch = cv.clientHeight;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wet = new Array(Math.ceil(cw / STEP) + 2).fill(ch);
  }
  // front y: 0 = fully receded (low), 1 = fully surged (high up the sand)
  function frontAt(x, t, level){
    return ch * (0.88 - 0.26 * level)
      + Math.sin(x * 0.008 + t * 1.3) * ch * 0.012
      + Math.sin(x * 0.021 - t * 0.9) * ch * 0.006
      + Math.sin(x * 0.0035 + 1.0) * ch * 0.026 * level;
  }
  function draw(now){
    if (!visible){ raf = null; return; }
    if (t0 === null) t0 = now;
    const el = now - t0, t = el / 1000;
    const p = (el % CYCLE) / CYCLE;
    // surge (ease in-out) up the beach, then slide back down — loops forever
    const level = p < .45 ? easeIO(p / .45) : 1 - easeIO((p - .45) / .55);
    ctx.clearRect(0, 0, cw, ch);
    const n = wet.length, pts = [], low = ch * 0.90;
    for (let i = 0; i < n; i++){
      const f = frontAt(i * STEP, t, level);
      pts.push(f);
      wet[i] = Math.min(wet[i] + 0.25, low);
      if (f < wet[i]) wet[i] = f;
    }
    // wet sand left behind
    ctx.beginPath();
    ctx.moveTo(0, wet[0]);
    for (let i = 0; i < n; i++) ctx.lineTo(i * STEP, wet[i]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(i * STEP, pts[i]);
    ctx.closePath();
    ctx.fillStyle = "rgba(70,44,18,.22)"; ctx.fill();

    // water body
    ctx.beginPath();
    ctx.moveTo(0, ch); ctx.lineTo(cw, ch);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(i * STEP, pts[i]);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, ch * 0.60, 0, ch);
    g.addColorStop(0, "rgba(126,224,214,.94)");
    g.addColorStop(0.45, "rgba(52,184,196,.96)");
    g.addColorStop(1, "rgba(38,150,184,.98)");
    ctx.fillStyle = g; ctx.fill();

    ctx.save(); ctx.clip();
    for (let k = 0; k < 4; k++){
      const yb = ch * (0.80 + k * 0.06) + Math.sin(t * .9 + k) * 5;
      ctx.beginPath();
      for (let x = 0; x <= cw; x += STEP){
        const y = yb + Math.sin(x * 0.012 + t * 1.3 + k * 1.9) * (3 + k);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = `rgba(255,255,255,${0.14 + k * 0.04})`; ctx.lineWidth = 1.5 + k * .5; ctx.stroke();
    }
    sparks.forEach(sp => {
      const a = Math.max(0, Math.sin(t * 2 * sp.s + sp.p));
      if (a < .05) return;
      ctx.fillStyle = `rgba(255,255,255,${a * .8})`;
      ctx.beginPath(); ctx.arc(sp.x * cw, ch * (0.7 + sp.y * 0.3), 1.2 + a * 1.4, 0, 6.283); ctx.fill();
    });
    ctx.restore();

    // foam at the leading edge
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    [[18, .22], [10, .5], [4.5, .95]].forEach(([w, a]) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++){
        const y = pts[i] + Math.sin(i * 0.9 + t * 3) * 1.6;
        i ? ctx.lineTo(i * STEP, y) : ctx.moveTo(i * STEP, y);
      }
      ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = w; ctx.stroke();
    });
    ctx.fillStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < n; i += 2){
      const ph = Math.sin(i * 1.7 + t * 2.4);
      if (ph > .25){
        ctx.beginPath();
        ctx.arc(i * STEP + ph * 6, pts[i] - 7 - ph * 7 * (0.4 + level), 1.4 + ph * 1.8, 0, 6.283);
        ctx.fill();
      }
    }
    raf = requestAnimationFrame(draw);
  }
  function start(){ if (!raf && visible) raf = requestAnimationFrame(draw); }
  resize();
  window.addEventListener("resize", resize);
  if ("IntersectionObserver" in window){
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(cv);
  }
  start();
}

/* ============================================================
   SPLASH INTRO — auto-plays music the moment it's allowed, and
   hides itself after ~4s (or on skip / tap).
   ============================================================ */
function hideSplash(){
  const splash = document.getElementById("splashScreen");
  if (!splash || splash.classList.contains("fade-out")) return;
  splash.classList.add("fade-out");
  soundBtn.style.pointerEvents = "auto";
  tryPlay();
  setTimeout(() => { splash.style.display = "none"; stopSplashWaves(); }, 850);
}
document.getElementById("splashSkip").addEventListener("click", hideSplash);
document.getElementById("splashScreen").addEventListener("click", (e) => {
  if (e.target.id === "splashSkip") return;
  tryPlay();
});
setTimeout(hideSplash, 4200);
try { initHeroWaves(); } catch (e) { /* background still shows without the waves */ }
try { initSplashWaves(); } catch (e) { /* intro still works without the waves */ }

/* ============================================================
   INIT
   ============================================================ */
PRODUCTS.forEach(p => { const im = new Image(); im.src = p.heroImg; });
renderSwitcher();
renderIngTabs();
setActive(0);
syncCartUI();
tryPlay();
