"use strict";

/* =========================================================
   1. 데이터 (나중에 데이터베이스로 옮길 부분)
   ========================================================= */

// 상품 분류
const CATEGORIES = ["콘서트", "뮤지컬·연극", "스포츠", "페스티벌"];

// 상품 — price: 판매가, originalPrice: 정가, stock: 처음 남은 수량, date: 공연·경기 시작 시각
const PRODUCTS = [
  { id: 1, name: "블루아워 밴드 겨울 콘서트 〈새벽 세 시〉", category: "콘서트", price: 88000, stock: 4, originalPrice: 110000, date: "2027-01-16T19:00", place: "물결아트홀", seat: "R석 1층 B구역 7열", image: "img/product-1.jpg", alt: "보름달 같은 시계 아래 옥상에서 연주하는 밴드 그림", desc: "눈 내리는 새벽을 주제로 한 겨울 단독 공연입니다. 무대가 정면으로 보이는 1층 자리가 취소로 나왔습니다." },
  { id: 2, name: "모노레인 단독 콘서트 〈우산 없이〉", category: "콘서트", price: 66000, stock: 6, originalPrice: 77000, date: "2027-02-06T18:00", place: "정거장 라이브홀", seat: "스탠딩 A구역", image: "img/product-2.jpg", alt: "빗속에서 마이크를 잡은 가수와 뒤집힌 우산 그림", desc: "싱어송라이터 모노레인이 빗소리를 배경으로 들려주는 어쿠스틱 무대입니다. 무대와 가까운 스탠딩 구역입니다." },
  { id: 3, name: "뮤지컬 〈달빛 세탁소〉", category: "뮤지컬·연극", price: 96000, stock: 3, originalPrice: 120000, date: "2027-01-23T14:00", place: "은하수극장 대극장", seat: "VIP석 1층 C구역 5열", image: "img/product-3.jpg", alt: "세탁기 안에서 달이 돌아가는 그림", desc: "지우고 싶은 기억을 빨아 주는 세탁소의 하룻밤 이야기입니다. 배우의 표정까지 보이는 앞쪽 자리입니다." },
  { id: 4, name: "연극 〈막차 대합실〉", category: "뮤지컬·연극", price: 32000, stock: 8, originalPrice: 40000, date: "2027-01-29T20:00", place: "골목소극장", seat: "전석 3열부터 6열", image: "img/product-4.jpg", alt: "밤 기차역 대합실 의자에 앉아 기다리는 여행자 그림", desc: "마지막 기차를 기다리는 낯선 두 사람의 90분입니다. 객석이 가까운 소극장 공연입니다." },
  { id: 5, name: "농구 〈서울 웨이브 : 부산 하버스〉", category: "스포츠", price: 27000, stock: 12, originalPrice: 30000, date: "2027-02-13T17:00", place: "서울 파도체육관", seat: "1층 테이블석 뒤 3열", image: "img/product-5.jpg", alt: "골대를 향해 농구공을 던지는 선수 그림", desc: "정규 리그 주말 경기입니다. 코트 옆 1층이라 선수들의 움직임이 가까이 보입니다." },
  { id: 6, name: "축구 〈인천 스톰 : 대전 오르빗〉", category: "스포츠", price: 22000, stock: 15, originalPrice: 25000, date: "2027-03-14T14:00", place: "인천 스톰파크", seat: "서측 지정석 E구역", image: "img/product-6.jpg", alt: "위에서 내려다본 축구장과 축구공 그림", desc: "봄 시즌 홈 개막전입니다. 경기장 전체가 한눈에 들어오는 서측 지정석입니다." },
  { id: 7, name: "노을강변 뮤직 페스티벌 1일권", category: "페스티벌", price: 79000, stock: 10, originalPrice: 99000, date: "2027-05-22T13:00", place: "노을강변공원", seat: "1일 입장권 (자유석)", image: "img/product-7.jpg", alt: "노을 진 강변 무대 위로 열기구가 떠 있는 그림", desc: "해 질 무렵 강변에서 열리는 야외 음악 축제입니다. 돗자리 구역과 스탠딩 구역을 모두 이용할 수 있습니다." }
];

// 회원 등급 4단계 — minSpent: 누적 결제 금액 기준(원), rate: 적립률(%)
const GRADES = [
  { id: 1, name: "웰컴", minSpent: 0, rate: 1 },
  { id: 2, name: "실버", minSpent: 100000, rate: 3 },
  { id: 3, name: "골드", minSpent: 300000, rate: 5 },
  { id: 4, name: "VIP", minSpent: 600000, rate: 7 }
];

// 가입 축하 포인트
const SIGNUP_POINT = 2000;

// 첫 화면 슬라이드 (index.html 사진 순서와 같습니다)
const SLIDE_CATEGORIES = ["콘서트", "뮤지컬·연극", "스포츠", "페스티벌"];
const SLIDE_SECONDS = 6;

/* =========================================================
   2. 저장소 (지금은 브라우저, 다음 단계에서 데이터베이스)
      users     : { id, name, email, salt, passwordHash, point, createdAt }
      orders    : { id, userId, items, total, usedPoint, paid, rate, earnedPoint, ... }
      pointLogs : { id, userId, amount, reason, createdAt }
      carts     : { 회원번호 또는 guest : [{ productId, qty }] }
      sold      : { 상품번호 : 팔린 수량 }
   ========================================================= */
const memory = {}; // 브라우저 저장이 막혀 있을 때 대신 쓰는 공간

function load(table, fallback) {
  try {
    const text = localStorage.getItem("ticketjava_" + table);
    if (text !== null) return JSON.parse(text);
  } catch (e) { /* 아래에서 memory 를 사용 */ }
  return table in memory ? JSON.parse(memory[table]) : fallback;
}

function save(table, value) {
  const text = JSON.stringify(value);
  memory[table] = text;
  try { localStorage.setItem("ticketjava_" + table, text); } catch (e) { /* memory 에만 저장 */ }
}

/* =========================================================
   3. 공통 도구
   ========================================================= */
const $ = (selector) => document.querySelector(selector);
const won = (n) => n.toLocaleString("ko-KR") + "원";
const points = (n) => n.toLocaleString("ko-KR") + "P";

// 입력값에 태그가 섞여 있어도 글자로만 보이게 합니다
function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// 〈작품 이름〉이 줄 중간에서 끊기지 않게 묶어 줍니다
const title = (name) => esc(name).replace(/〈[^〉]*〉/, (part) => `<span class="keep">${part}</span>`);

function formatDate(text, withTime = true) {
  const d = new Date(text);
  const day = "일월화수목금토"[d.getDay()];
  const time = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${day})` + (withTime ? " " + time : "");
}

let toastTimer;
function toast(message, link) {
  const box = $("#toast");
  box.innerHTML = esc(message) + (link ? `<a href="${link.href}">${esc(link.text)}</a>` : "");
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 3500);
}

function go(path) {
  if (location.hash === "#" + path) render();
  else location.hash = path;
}

function setError(id, message) {
  $("#" + id + "Error").textContent = message;
  const input = $("#" + id);
  input.setAttribute("aria-invalid", message ? "true" : "false");
  input.setAttribute("aria-describedby", id + "Error");
  return !message;
}

function clearErrors(form) {
  form.querySelectorAll(".error").forEach((p) => { p.textContent = ""; });
  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
}

/* =========================================================
   4. 상품 · 재고
   ========================================================= */
const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
const stockLeft = (product) => Math.max(0, product.stock - (load("sold", {})[product.id] || 0));

function stockLabel(product) {
  const left = stockLeft(product);
  if (left === 0) return `<span class="stock">매진</span>`;
  return `<span class="stock${left <= 3 ? " low" : ""}">남은 티켓 ${left}장</span>`;
}

function cardHtml(product) {
  return `<li>
    <article class="card${stockLeft(product) === 0 ? " sold-out" : ""}">
      <div class="card-poster"><img src="${product.image}" alt="${esc(product.alt)}" width="720" height="960" loading="lazy"></div>
      <div class="card-body">
        <h3><a href="#/product/${product.id}">${title(product.name)}</a></h3>
        <p class="card-meta">${formatDate(product.date)}<br>${esc(product.place)}</p>
        <div class="card-price">
          <p class="origin">정가 <s>${won(product.originalPrice)}</s></p>
          <p class="price">${won(product.price)}</p>
          ${stockLabel(product)}
        </div>
      </div>
    </article>
  </li>`;
}

/* =========================================================
   5. 회원 · 등급 · 포인트
   ========================================================= */
function currentUser() {
  const id = load("session", null);
  return id ? load("users", []).find((u) => u.id === id) || null : null;
}

// 비밀번호는 그대로 저장하지 않고 알아볼 수 없는 값으로 바꿔 저장합니다
async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(salt + password);
  if (window.crypto && crypto.subtle) {
    const buffer = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 2166136261; // 보안 연결이 아닌 곳에서만 쓰는 간단한 방식
  bytes.forEach((b) => { h = Math.imul(h ^ b, 16777619) >>> 0; });
  return "simple-" + h.toString(16);
}

const userOrders = (userId) => load("orders", []).filter((o) => o.userId === userId);
const totalSpent = (userId) => userOrders(userId).reduce((sum, o) => sum + o.paid, 0);

function gradeOf(spent) {
  return GRADES.filter((g) => spent >= g.minSpent).pop();
}

function changePoint(userId, amount, reason) {
  if (amount === 0) return;
  const users = load("users", []);
  users.find((u) => u.id === userId).point += amount;
  save("users", users);
  const logs = load("pointLogs", []);
  logs.push({ id: logs.length + 1, userId, amount, reason, createdAt: new Date().toISOString() });
  save("pointLogs", logs);
}

// 로그인하면 로그인 전에 담은 티켓을 회원 장바구니로 옮깁니다
function startSession(userId) {
  const guestItems = load("carts", {}).guest || [];
  save("session", userId);
  const cart = getCart();
  guestItems.forEach((item) => {
    const mine = cart.find((c) => c.productId === item.productId);
    if (mine) mine.qty += item.qty;
    else cart.push(item);
  });
  saveCart(cart);
  const carts = load("carts", {});
  delete carts.guest;
  save("carts", carts);
  fitCartToStock();
}

/* =========================================================
   6. 장바구니
   ========================================================= */
const cartKey = () => { const user = currentUser(); return user ? user.id : "guest"; };
const getCart = () => (load("carts", {})[cartKey()] || []).filter((c) => findProduct(c.productId));

function saveCart(items) {
  const carts = load("carts", {});
  carts[cartKey()] = items;
  save("carts", carts);
}

// 담아 둔 사이 남은 수량이 줄었으면 맞춰 줍니다. 바뀌었으면 true
function fitCartToStock() {
  const cart = getCart();
  const fitted = cart
    .map((c) => ({ productId: c.productId, qty: Math.min(c.qty, stockLeft(findProduct(c.productId))) }))
    .filter((c) => c.qty > 0);
  const changed = JSON.stringify(cart) !== JSON.stringify(fitted);
  if (changed) saveCart(fitted);
  return changed;
}

function addToCart(productId, qty) {
  const left = stockLeft(findProduct(productId));
  const cart = getCart();
  const item = cart.find((c) => c.productId === productId);
  const already = item ? item.qty : 0;
  if (already + qty > left) {
    toast(already ? `남은 티켓이 ${left}장이고 이미 ${already}장을 담았습니다.` : `남은 티켓은 ${left}장입니다.`, { href: "#/cart", text: "장바구니 보기" });
    return;
  }
  if (item) item.qty += qty;
  else cart.push({ productId, qty });
  saveCart(cart);
  renderHeader();
  toast("장바구니에 담았습니다.", { href: "#/cart", text: "장바구니 보기" });
}

const withProduct = (items) => items.map((c) => ({ product: findProduct(c.productId), qty: c.qty }));
const sumItems = (items) => items.reduce((sum, i) => sum + i.product.price * i.qty, 0);

/* =========================================================
   7. 화면 그리기
   ========================================================= */
function renderHeader() {
  const { path, params } = readRoute();
  const now = path === "/products" ? params.get("cat") || "전체" : "";
  const navLink = (label, href, on) => `<a href="${href}"${on ? ' aria-current="page"' : ""}>${label}</a>`;
  $("#mainNav").innerHTML = navLink("전체", "#/products", now === "전체" && !params.get("q"))
    + CATEGORIES.map((c) => navLink(c, "#/products?cat=" + encodeURIComponent(c), now === c)).join("");

  const count = getCart().reduce((n, c) => n + c.qty, 0);
  $("#userNav").innerHTML = (currentUser()
    ? `<a href="#/mypage">마이페이지</a>`
    : `<a href="#/login">로그인</a><a href="#/signup">회원가입</a>`)
    + `<a href="#/cart">장바구니 <b>${count}</b></a>`;
}

function renderHome() {
  const soon = PRODUCTS.filter((p) => stockLeft(p) > 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  $("#soonList").innerHTML = soon.map(cardHtml).join("");
  $("#gradeLead").textContent = `가입하면 ${points(SIGNUP_POINT)}를 바로 드립니다. 결제할 때마다 등급에 맞춰 쌓이고, 다음 결제에서 1P를 1원처럼 쓸 수 있습니다.`;
  $("#gradeList").innerHTML = GRADES.map((g) => `<li>
    <p class="grade-name">${g.name}</p>
    <p class="grade-rate">${g.rate}%</p>
    <p class="grade-cond">${g.minSpent ? `누적 결제 ${g.minSpent / 10000}만 원부터` : "가입하면 바로"}</p>
  </li>`).join("");
  showSlide(slideIndex);
}

function renderProducts(params) {
  const cat = CATEGORIES.includes(params.get("cat")) ? params.get("cat") : "";
  const q = (params.get("q") || "").trim();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = PRODUCTS.filter((p) => {
    const text = [p.name, p.category, p.place, p.seat].join(" ").toLowerCase();
    return (!cat || p.category === cat) && words.every((w) => text.includes(w));
  });

  const link = (c) => {
    const next = new URLSearchParams();
    if (c) next.set("cat", c);
    if (q) next.set("q", q);
    return "#/products" + (next.toString() ? "?" + next : "");
  };
  $("#listTitle").textContent = q ? `'${q}' 검색 결과` : cat ? cat + " 티켓" : "전체 티켓";
  $("#filters").innerHTML = ["", ...CATEGORIES].map((c) =>
    `<a href="${esc(link(c))}"${c === cat ? ' aria-current="true"' : ""}>${c || "전체"}</a>`).join("");
  $("#resultCount").textContent = `취소표 ${list.length}종`;
  $("#productList").innerHTML = list.map(cardHtml).join("");
  $("#productEmpty").hidden = list.length > 0;
  $("#searchInput").value = q;
}

let detailQty = 1;
function renderProduct(id) {
  const p = findProduct(id);
  if (!p) return false;
  const left = stockLeft(p);
  const user = currentUser();
  const grade = gradeOf(user ? totalSpent(user.id) : 0);
  detailQty = 1;
  const off = Math.round((1 - p.price / p.originalPrice) * 100);

  $("#productDetail").innerHTML = `<div class="detail">
    <div class="detail-poster"><img src="${p.image}" alt="${esc(p.alt)}" width="720" height="960"></div>
    <div>
      <a href="#/products?cat=${encodeURIComponent(p.category)}">${p.category}</a>
      <h1>${title(p.name)}</h1>
      <p class="desc">${esc(p.desc)}</p>
      <dl class="info">
        <dt>일시</dt><dd>${formatDate(p.date)}</dd>
        <dt>장소</dt><dd>${esc(p.place)}</dd>
        <dt>좌석</dt><dd>${esc(p.seat)}</dd>
      </dl>
      <div class="buy-price">
        <span class="price" id="detailPrice">${won(p.price)}</span>
        <span class="origin">정가 <s>${won(p.originalPrice)}</s>보다 ${off}% 낮은 가격</span>
      </div>
      <div class="buy-row">
        ${left ? `<div class="stepper" role="group" aria-label="수량">
          <button type="button" data-detail-step="-1" aria-label="수량 줄이기">−</button>
          <output id="detailQty" aria-live="polite">1</output>
          <button type="button" data-detail-step="1" aria-label="수량 늘리기">+</button>
        </div>` : ""}
        ${stockLabel(p)}
      </div>
      <div class="buy-actions">
        ${left ? `<button class="btn btn-line" type="button" data-add="${p.id}">장바구니 담기</button>
        <button class="btn btn-primary" type="button" data-buy="${p.id}">바로 구매</button>`
        : `<button class="btn" type="button" disabled>매진</button>`}
      </div>
      ${left ? `<p class="earn" id="detailEarn" data-rate="${grade.rate}" data-grade="${user ? grade.name + " 등급" : "회원가입 후 " + grade.name + " 등급"}"></p>` : ""}
    </div>
  </div>`;
  if (left) updateDetailQty(p, 0);
  return true;
}

function updateDetailQty(p, step) {
  const left = stockLeft(p);
  detailQty = Math.min(left, Math.max(1, detailQty + step));
  $("#detailQty").textContent = detailQty;
  $("#detailPrice").textContent = won(p.price * detailQty);
  $('[data-detail-step="-1"]').disabled = detailQty <= 1;
  $('[data-detail-step="1"]').disabled = detailQty >= left;
  const earn = $("#detailEarn");
  earn.textContent = `${earn.dataset.grade} 기준 ${points(Math.floor(p.price * detailQty * earn.dataset.rate / 100))} 적립 (${earn.dataset.rate}%)`;
}

function renderCart() {
  if (fitCartToStock()) toast("남은 티켓 수에 맞춰 장바구니 수량을 바꿨습니다.");
  const items = withProduct(getCart());
  if (!items.length) {
    $("#cartArea").innerHTML = `<div class="empty" style="margin-top:24px"><p>담은 티켓이 없습니다. 취소표는 남은 수량이 적으니 먼저 둘러보세요.</p><a class="btn btn-primary" href="#/products">전체 티켓 보기</a></div>`;
    return;
  }
  const total = sumItems(items);
  $("#cartArea").innerHTML = `<div class="two-col">
    <ul>${items.map(({ product: p, qty }) => `<li class="cart-item">
      <img src="${p.image}" alt="" width="720" height="960">
      <div>
        <h2><a href="#/product/${p.id}">${title(p.name)}</a></h2>
        <p class="card-meta">${formatDate(p.date)}<br>${esc(p.seat)}, 1장 ${won(p.price)}</p>
      </div>
      <p class="line-price">${won(p.price * qty)}</p>
      <div class="cart-controls">
        <div class="stepper" role="group" aria-label="${esc(p.name)} 수량">
          <button type="button" data-cart-step="-1" data-id="${p.id}" aria-label="수량 줄이기"${qty <= 1 ? " disabled" : ""}>−</button>
          <output>${qty}</output>
          <button type="button" data-cart-step="1" data-id="${p.id}" aria-label="수량 늘리기"${qty >= stockLeft(p) ? " disabled" : ""}>+</button>
        </div>
        ${stockLabel(p)}
        <button class="text-btn" type="button" data-cart-remove="${p.id}" aria-label="${esc(p.name)} 삭제">삭제</button>
      </div>
    </li>`).join("")}</ul>
    <aside class="summary" aria-label="장바구니 합계">
      <h2>합계</h2>
      <dl class="amounts">
        <dt>티켓 수</dt><dd>${items.reduce((n, i) => n + i.qty, 0)}장</dd>
        <dt class="total">총 금액</dt><dd class="total" id="cartTotal">${won(total)}</dd>
      </dl>
      <a class="btn btn-primary btn-wide" href="#/checkout">체험 결제하러 가기</a>
    </aside>
  </div>`;
}

/* ---------- 체험 결제 ---------- */
let checkout = null; // { items, total, fromCart }

function renderCheckout(params) {
  const user = currentUser();
  if (!user) {
    toast("로그인하면 이어서 결제할 수 있습니다.");
    location.replace("#/login?next=" + encodeURIComponent(location.hash.slice(1)));
    return;
  }
  // "바로 구매"는 주소에 상품 번호와 수량이 있고, 없으면 장바구니를 결제합니다
  const direct = findProduct(params.get("id"));
  let items;
  if (params.has("id")) {
    const qty = Math.floor(Number(params.get("qty")));
    items = direct && qty >= 1 ? withProduct([{ productId: direct.id, qty: Math.min(qty, stockLeft(direct)) }]).filter((i) => i.qty > 0) : [];
  } else {
    if (fitCartToStock()) toast("남은 티켓 수에 맞춰 장바구니 수량을 바꿨습니다.");
    items = withProduct(getCart());
  }
  if (!items.length) { location.replace("#/cart"); return; }

  checkout = { items, total: sumItems(items), fromCart: !params.has("id") };
  const form = $("#checkoutForm");
  form.reset();
  clearErrors(form);
  $("#receiver").value = user.name;
  $("#pointBalance").textContent = `(보유 ${points(user.point)})`;
  $("#checkoutItems").innerHTML = items.map((i) => `<li><span>${title(i.product.name)} ${i.qty}장</span><span>${won(i.product.price * i.qty)}</span></li>`).join("");
  updateAmounts();
}

function readUsePoint() {
  const text = $("#usePoint").value.replace(/[,\s]/g, "");
  return text === "" ? 0 : /^\d+$/.test(text) ? Number(text) : NaN;
}

function updateAmounts() {
  const user = currentUser();
  const grade = gradeOf(totalSpent(user.id));
  const max = Math.min(user.point, checkout.total);
  const use = readUsePoint();
  const ok = setError("usePoint", Number.isNaN(use) ? "숫자만 입력하세요." : use > max ? `이번 주문에는 ${points(max)}까지 쓸 수 있습니다.` : "");
  const used = ok ? use : 0;
  const paid = checkout.total - used;
  $("#checkoutAmounts").innerHTML = `
    <dt>티켓 금액</dt><dd>${won(checkout.total)}</dd>
    <dt>포인트 사용</dt><dd>${used ? "-" : ""}${points(used)}</dd>
    <dt class="total">결제 금액</dt><dd class="total" id="payTotal">${won(paid)}</dd>
    <dt>${grade.name} 등급 ${grade.rate}% 적립</dt><dd id="payEarn">${points(Math.floor(paid * grade.rate / 100))}</dd>`;
  return { ok, used, paid, rate: grade.rate };
}

function submitCheckout(event) {
  event.preventDefault();
  const user = currentUser();
  if (!user || !checkout) { render(); return; }
  const receiver = $("#receiver").value.trim();
  const phone = $("#phone").value.trim();
  const amounts = updateAmounts();
  const checks = [
    setError("receiver", receiver ? "" : "예매자 이름을 입력하세요."),
    setError("phone", /^01\d-?\d{3,4}-?\d{4}$/.test(phone) ? "" : "휴대폰 번호를 010-0000-0000 형태로 입력하세요."),
    amounts.ok,
    setError("agree", $("#agree").checked ? "" : "체험 결제임을 확인하고 체크해 주세요.")
  ];
  if (checks.includes(false)) {
    event.target.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  // 결제 직전에 남은 수량을 한 번 더 확인합니다
  if (checkout.items.some((i) => i.qty > stockLeft(i.product))) {
    toast("그 사이 남은 티켓 수가 바뀌었습니다. 수량을 다시 확인해 주세요.");
    render();
    return;
  }

  const now = new Date();
  const orders = load("orders", []);
  const ymd = now.getFullYear() + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0");
  const order = {
    id: `TJ${ymd}-${String(orders.length + 1).padStart(4, "0")}`,
    userId: user.id,
    createdAt: now.toISOString(),
    items: checkout.items.map((i) => ({ productId: i.product.id, name: i.product.name, price: i.product.price, qty: i.qty })),
    total: checkout.total,
    usedPoint: amounts.used,
    paid: amounts.paid,
    rate: amounts.rate,
    earnedPoint: Math.floor(amounts.paid * amounts.rate / 100),
    receiver, phone,
    delivery: event.target.elements.delivery.value,
    payMethod: event.target.elements.payMethod.value
  };
  orders.push(order);
  save("orders", orders);

  const sold = load("sold", {});
  order.items.forEach((i) => { sold[i.productId] = (sold[i.productId] || 0) + i.qty; });
  save("sold", sold);

  changePoint(user.id, -order.usedPoint, "포인트 사용 " + order.id);
  changePoint(user.id, order.earnedPoint, `구매 적립 ${order.rate}% ${order.id}`);
  if (checkout.fromCart) saveCart([]);
  checkout = null;
  location.replace("#/order/" + order.id + "?done=1");
}

function renderOrder(id, params) {
  const user = currentUser();
  const order = user && userOrders(user.id).find((o) => o.id === id);
  if (!order) return false;
  $("#orderDetail").innerHTML = `
    <h1>${params.get("done") ? "체험 결제를 마쳤습니다" : "주문 상세"}</h1>
    <p class="lead">주문번호 ${order.id}, ${formatDate(order.createdAt)}</p>
    <div class="order-box">
      <ul>${order.items.map((i) => {
        const p = findProduct(i.productId);
        return `<li class="order-item">
          ${p ? `<img src="${p.image}" alt="" width="720" height="960">` : "<span></span>"}
          <div><h3>${title(i.name)}</h3>
          <p class="card-meta">${p ? `${formatDate(p.date)}, ${esc(p.place)}<br>${esc(p.seat)}<br>` : ""}${won(i.price)} × ${i.qty}장</p></div>
        </li>`;
      }).join("")}</ul>
      <dl class="info">
        <dt>예매자</dt><dd>${esc(order.receiver)}, ${esc(order.phone)}</dd>
        <dt>받는 방법</dt><dd>${esc(order.delivery)}</dd>
        <dt>결제 방법</dt><dd>${esc(order.payMethod)} (실제 결제 없음)</dd>
      </dl>
      <dl class="amounts" style="border:0;padding-top:4px;margin-bottom:0">
        <dt>티켓 금액</dt><dd>${won(order.total)}</dd>
        <dt>포인트 사용</dt><dd>${order.usedPoint ? "-" : ""}${points(order.usedPoint)}</dd>
        <dt class="total">결제 금액</dt><dd class="total">${won(order.paid)}</dd>
        <dt>적립 포인트 (${order.rate}%)</dt><dd>${points(order.earnedPoint)}</dd>
      </dl>
    </div>
    <div class="actions">
      <a class="btn btn-primary" href="#/mypage">마이페이지</a>
      <a class="btn btn-line" href="#/products">티켓 더 보기</a>
    </div>`;
  return true;
}

function renderMypage() {
  const user = currentUser();
  if (!user) { location.replace("#/login?next=" + encodeURIComponent("/mypage")); return; }
  const spent = totalSpent(user.id);
  const grade = gradeOf(spent);
  const next = GRADES.find((g) => g.minSpent > spent);
  const orders = userOrders(user.id).reverse();
  const logs = load("pointLogs", []).filter((l) => l.userId === user.id).reverse();

  $("#mypageArea").innerHTML = `
    <div class="member">
      <div class="member-main">
        <h2>${esc(user.name)}님은 ${grade.name} 등급입니다</h2>
        <p>${esc(user.email)}</p>
        ${next ? `<progress value="${spent - grade.minSpent}" max="${next.minSpent - grade.minSpent}" aria-label="다음 등급까지 진행 정도"></progress>
        <p class="member-next">${won(next.minSpent - spent)}을 더 결제하면 ${next.name} 등급이 되어 ${next.rate}%씩 쌓입니다.</p>`
        : `<p class="member-next">가장 높은 등급입니다.</p>`}
      </div>
      <div class="member-stub">
        <p>보유 포인트</p>
        <p class="member-point" id="myPoint">${points(user.point)}</p>
        <p>결제 금액의 ${grade.rate}% 적립</p>
        <p>누적 결제 ${won(spent)}</p>
      </div>
    </div>
    <div class="my-cols">
      <section aria-labelledby="myOrders">
        <h2 id="myOrders">주문 내역</h2>
        ${orders.length ? `<ul>${orders.map((o) => `<li class="row">
          <div><a href="#/order/${o.id}">${title(o.items[0].name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}건` : ""}</a>
          <small>${formatDate(o.createdAt, false)}, <span class="keep">${o.id}</span></small></div>
          <strong>${won(o.paid)}</strong></li>`).join("")}</ul>`
        : `<p>아직 주문한 티켓이 없습니다. <a href="#/products">전체 티켓 보기</a></p>`}
      </section>
      <section aria-labelledby="myPoints">
        <h2 id="myPoints">포인트 내역</h2>
        <ul>${logs.map((l) => `<li class="row"><div>${esc(l.reason)}<small>${formatDate(l.createdAt, false)}</small></div>
          <strong>${l.amount > 0 ? "+" : ""}${points(l.amount)}</strong></li>`).join("")}</ul>
      </section>
    </div>
    <div class="actions"><button class="btn btn-line" type="button" data-logout style="flex:none">로그아웃</button></div>`;
}

/* ---------- 로그인 · 회원가입 ---------- */
// 로그인 뒤에 돌아갈 화면 (이 쇼핑몰 안의 주소만 허용)
function nextPath() {
  const next = readRoute().params.get("next") || "";
  return next.startsWith("/") ? next : "";
}

function renderAuth(form) {
  if (currentUser()) { location.replace("#/mypage"); return; } // 이미 로그인한 회원
  form.reset();
  clearErrors(form);
  const next = nextPath();
  const query = next ? "?next=" + encodeURIComponent(next) : "";
  $("#toSignup").href = "#/signup" + query;
  $("#toLogin").href = "#/login" + query;
}

async function submitSignup(event) {
  event.preventDefault();
  const name = $("#joinName").value.trim();
  const email = $("#joinEmail").value.trim().toLowerCase();
  const password = $("#joinPassword").value;
  const taken = () => load("users", []).some((u) => u.email === email);
  const checks = [
    setError("joinName", name ? "" : "이름을 입력하세요."),
    setError("joinEmail", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "이메일을 name@example.com 형태로 입력하세요." : taken() ? "이미 가입한 이메일입니다. 로그인해 주세요." : ""),
    setError("joinPassword", password.length >= 8 ? "" : "비밀번호를 8자 이상 입력하세요."),
    setError("joinPassword2", password && password === $("#joinPassword2").value ? "" : "위에 입력한 비밀번호와 똑같이 입력하세요.")
  ];
  if (checks.includes(false)) {
    event.target.querySelector('[aria-invalid="true"]').focus();
    return;
  }
  const salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const passwordHash = await hashPassword(password, salt);
  if (taken()) return; // 버튼을 두 번 눌러도 한 번만 가입됩니다
  const users = load("users", []);
  const user = { id: users.length + 1, name, email, salt, passwordHash, point: 0, createdAt: new Date().toISOString() };
  users.push(user);
  save("users", users);
  changePoint(user.id, SIGNUP_POINT, "가입 축하");
  const next = nextPath();
  startSession(user.id);
  toast(`가입을 마쳤습니다. ${points(SIGNUP_POINT)}를 드렸습니다.`);
  go(next || "/mypage");
}

async function submitLogin(event) {
  event.preventDefault();
  const email = $("#loginEmail").value.trim().toLowerCase();
  const password = $("#loginPassword").value;
  const user = load("users", []).find((u) => u.email === email);
  if (!user || user.passwordHash !== await hashPassword(password, user.salt)) {
    $("#loginError").textContent = "이메일 또는 비밀번호가 맞지 않습니다. 다시 확인해 주세요.";
    return;
  }
  const next = nextPath();
  startSession(user.id);
  toast(`${user.name}님, 로그인했습니다.`);
  go(next || "/");
}

/* =========================================================
   8. 첫 화면 슬라이드 (6초마다 교차)
   ========================================================= */
let slideIndex = 0;
let slideTimer = null;

function showSlide(index) {
  slideIndex = index;
  document.querySelectorAll(".slide").forEach((img, i) => {
    img.classList.toggle("is-active", i === index);
    img.setAttribute("aria-hidden", i === index ? "false" : "true");
  });
  document.querySelectorAll("#heroDots button").forEach((dot, i) => {
    if (i === index) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
  const category = SLIDE_CATEGORIES[index];
  $("#heroCategory").textContent = category;
  $("#heroCount").textContent = `취소표 ${PRODUCTS.filter((p) => p.category === category && stockLeft(p) > 0).length}종 판매 중`;
  $("#heroLink").textContent = category + " 취소표 보기";
  $("#heroLink").href = "#/products?cat=" + encodeURIComponent(category);
}

function playSlides() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => showSlide((slideIndex + 1) % SLIDE_CATEGORIES.length), SLIDE_SECONDS * 1000);
  $("#heroPause").textContent = "멈춤";
}

function setupSlides() {
  $("#heroDots").innerHTML = SLIDE_CATEGORIES.map((c, i) => `<button type="button" data-slide="${i}" aria-label="${i + 1}번째 사진, ${c}"></button>`).join("");
  $("#heroDots").addEventListener("click", (e) => {
    const dot = e.target.closest("[data-slide]");
    if (!dot) return;
    showSlide(Number(dot.dataset.slide));
    if (slideTimer) playSlides(); // 직접 고른 사진도 6초 동안 보여줍니다
  });
  $("#heroPause").addEventListener("click", () => {
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
      $("#heroPause").textContent = "재생";
    } else playSlides();
  });
  playSlides();
}

/* =========================================================
   9. 화면 이동 (주소의 # 뒤를 읽어 알맞은 화면을 보여줍니다)
   ========================================================= */
function readRoute() {
  const [path, query] = (location.hash.startsWith("#/") ? location.hash.slice(1) : "/").split("?");
  return { path, params: new URLSearchParams(query || "") };
}

function render() {
  const { path, params } = readRoute();
  const [, page, id] = path.split("/");
  let view = page || "home";
  const pages = {
    home: () => renderHome(),
    products: () => renderProducts(params),
    product: () => renderProduct(id),
    cart: () => renderCart(),
    checkout: () => renderCheckout(params),
    order: () => renderOrder(id, params),
    login: () => renderAuth($("#loginForm")),
    signup: () => renderAuth($("#signupForm")),
    mypage: () => renderMypage()
  };
  if (!Object.hasOwn(pages, view) || pages[view]() === false) view = "notfound";
  if (view !== "products") $("#searchInput").value = "";
  document.querySelectorAll(".view").forEach((el) => { el.hidden = el.dataset.view !== view; });
  renderHeader();
  const heading = view === "home" ? null : document.querySelector(`[data-view="${view}"] h1`);
  document.title = heading && heading.textContent ? heading.textContent + " | TICKETJAVA" : "TICKETJAVA | 취소된 티켓을 다시 만나는 곳";
}

/* =========================================================
   10. 버튼과 입력 연결
   ========================================================= */
document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const data = button.dataset;

  if (data.detailStep) updateDetailQty(findProduct(readRoute().path.split("/")[2]), Number(data.detailStep));
  if (data.add) addToCart(Number(data.add), detailQty);
  if (data.buy) go(`/checkout?id=${data.buy}&qty=${detailQty}`);

  if (data.cartStep) {
    const cart = getCart();
    const item = cart.find((c) => c.productId === Number(data.id));
    item.qty = Math.min(stockLeft(findProduct(item.productId)), Math.max(1, item.qty + Number(data.cartStep)));
    saveCart(cart);
    renderCart();
    renderHeader();
    // 다시 그린 뒤에도 누르던 버튼에 머물게 합니다
    const same = $(`[data-cart-step="${data.cartStep}"][data-id="${data.id}"]`);
    (same.disabled ? $(`[data-cart-step="${-data.cartStep}"][data-id="${data.id}"]`) : same).focus();
  }
  if (data.cartRemove) {
    saveCart(getCart().filter((c) => c.productId !== Number(data.cartRemove)));
    renderCart();
    renderHeader();
    toast("장바구니에서 삭제했습니다.");
    $("#main").focus({ preventScroll: true });
  }
  if ("logout" in data) {
    save("session", null);
    toast("로그아웃했습니다.");
    go("/");
  }
});

$("#searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const q = $("#searchInput").value.trim();
  go("/products" + (q ? "?q=" + encodeURIComponent(q) : ""));
});
$("#signupForm").addEventListener("submit", submitSignup);
$("#loginForm").addEventListener("submit", submitLogin);
$("#checkoutForm").addEventListener("submit", submitCheckout);
$("#usePoint").addEventListener("input", updateAmounts);
$("#useAllPoint").addEventListener("click", () => {
  $("#usePoint").value = Math.min(currentUser().point, checkout.total);
  updateAmounts();
});
$(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  $("#main").focus();
});

window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
  $("#main").focus({ preventScroll: true });
});

setupSlides();
render();
