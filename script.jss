/* Crumella - toko. Butuh data.js (IMG, ITEMS, fmt, DELIV, LARGE, unit) dimuat lebih dulu. */
const $ = s => document.querySelector(s);

const vis = i => `<img src="${i.img}" alt="${i.n}" loading="lazy">`;

const CATS = ['Semua','Cake','Cheesecake','Pastry','Cookies','Minuman'];
const POP = [8,1,13,17,25];

let cat = 'Semua', cart = [], user = null, toastT;

try {
  cart = JSON.parse(localStorage.getItem('crumella-cart') || '[]');
  user = localStorage.getItem('crumella-user');
} catch(e) {}

const save = () => {
  try { localStorage.setItem('crumella-cart',JSON.stringify(cart)); } catch(e) {}
};

const toast = m => {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'),2600);
};

const price = l => unit(ITEMS.find(x => x.id == l.id), l.size) * l.qty;
const sub = () => cart.reduce((s,l) => s + price(l),0);

/* Hero dan langkah */
document.querySelectorAll('[data-img]').forEach(e => e.src = IMG[e.dataset.img]);

$('.belt div').innerHTML = [
  'Red velvet','Cheesecake','Choco croissant','Strawberry roll',
  'Macaron','Cloudy choco melt','Matcha cake','Cream puff',
  'Caramel frappe','Affogato'
].map(t => `<span>${t}</span><span>✦</span>`).join('').repeat(2);

/* Ilustrasi orang untuk "Cara pesan" */
const FACE = (c = '#2a0f10') => `<circle cx="73" cy="60" r="1.8" fill="${c}"/><circle cx="87" cy="60" r="1.8" fill="${c}"/><path d="M74 68q6 5 12 0" stroke="${c}" fill="none" stroke-width="2" stroke-linecap="round"/>`;
const BODY = c => `<path d="M34 130c0-30 20-44 46-44s46 14 46 44z" fill="${c}"/>`;
const HEAD = s => `<circle cx="80" cy="60" r="22" fill="${s}"/>`;
const PEOPLE = [
  // 1. berjilbab, memilih dessert lewat HP
  `<path d="M54 64c0-28 14-40 26-40s26 12 26 40c0 10-4 16-4 22H58c0-6-4-12-4-22z" fill="#b98a7a"/>${BODY('#5c161b')}<ellipse cx="80" cy="62" rx="16" ry="18" fill="#e8b48f"/>${FACE()}
   <rect x="96" y="78" width="26" height="42" rx="5" fill="#fff" stroke="#5c161b" stroke-width="3"/><circle cx="109" cy="92" r="6" fill="#e86a7a"/><rect x="101" y="103" width="16" height="3" rx="1.5" fill="#b98a7a"/>`,
  // 2. mengatur ukuran dan jumlah
  `${BODY('#b98a7a')}${HEAD('#c98f6b')}<path d="M57 56c0-16 10-26 23-26s23 10 23 26c-8-9-38-9-46 0z" fill="#2a0f10"/>${FACE()}
   <rect x="92" y="84" width="50" height="26" rx="13" fill="#fff"/><text x="117" y="102" text-anchor="middle" font-size="14" font-weight="600" fill="#5c161b" font-family="Jost,sans-serif">− 2 +</text>`,
  // 3. checkout
  `${BODY('#650a04')}${HEAD('#f0c4a0')}<path d="M56 62c-4-26 8-36 24-36s28 10 24 36c-2-14-10-20-24-20s-22 6-24 20z" fill="#7a3335"/>${FACE()}
   <rect x="92" y="86" width="44" height="28" rx="5" fill="#5c161b"/><rect x="92" y="94" width="44" height="6" fill="#f5d5b8"/>`,
  // 4. menerima pesanan
  `${BODY('#8e4a47')}${HEAD('#a8704f')}<path d="M58 52c0-14 10-22 22-22s22 8 22 22c-6-5-38-5-44 0z" fill="#2a0f10"/>${FACE()}
   <rect x="94" y="84" width="40" height="32" rx="4" fill="#fff"/><path d="M94 96h40M114 84v32" stroke="#e86a7a" stroke-width="4"/>`
];
const fig = k => `<svg viewBox="0 0 160 130" role="img" aria-label="Ilustrasi langkah ${k+1}"><circle cx="80" cy="68" r="60" fill="#f5d5b8"/>${PEOPLE[k]}</svg>`;

$('#steps').innerHTML = [
  ['Pilih dessert','Temukan kue, pastry, dan camilan manis yang dibuat segar setiap hari.'],
  ['Atur pesanan','Pilih ukuran dan jumlah, lalu masukkan ke keranjang.'],
  ['Checkout','Isi alamat, pilih pembayaran, lalu konfirmasi.'],
  ['Pantau pesanan','Ikuti pesananmu dari dapur sampai ke depan pintu.']
].map((t,k) => `<div class="step"><div class="fig">${fig(k)}</div><b>${k+1}</b><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('');

/* Menu */
const card = i => `<button class="card${i.off?' off':''}" data-id="${i.id}" data-c="${i.c}">
  <i class="glare"></i>
  <div class="pic">${vis(i)}</div>
  <h3>${i.n}</h3>
  <span class="m">★ ${i.r} (${i.v} review) · ${i.c}</span>
  <span class="pr">${fmt(i.p)}</span>
  ${i.off ? '<span class="soldout">Habis</span>' : ''}
</button>`;

function renderMenu() {
  const q = $('#q').value.trim().toLowerCase();
  const list = ITEMS.filter(i =>
    (cat == 'Semua' || i.c == cat) && i.n.toLowerCase().includes(q)
  );

  $('#chips').innerHTML = CATS.map(c =>
    `<button class="chip" aria-pressed="${c==cat}" data-cat="${c}">${c}</button>`
  ).join('');

  $('#popWrap').hidden = !!q || cat != 'Semua';
  $('#allT').textContent = q || cat != 'Semua' ? `Hasil (${list.length})` : 'Semua menu';
  $('#pop').innerHTML = POP.map(id => card(ITEMS.find(i => i.id == id))).join('');
  $('#all').innerHTML = list.length
    ? list.map(card).join('')
    : '<p class="empty">Belum ada dessert yang cocok. Coba kata kunci atau kategori lain.</p>';
  animateCards();
}

$('#q').oninput = renderMenu;

$('#chips').onclick = e => {
  const b = e.target.closest('[data-cat]');
  if (b) {
    cat = b.dataset.cat;
    renderMenu();
  }
};

document.addEventListener('click',e => {
  const c = e.target.closest('.card');
  if (c) {
    if (c.classList.contains('off')) toast('Menu ini sedang habis');
    else openProd(+c.dataset.id);
  }

  const a = e.target.closest('[data-auth]');
  if (a) openAuth(a.dataset.auth);

  if (e.target.closest('.x')) e.target.closest('dialog').close();
  if (e.target.tagName == 'DIALOG') e.target.close();
});

/* Detail produk */
function openProd(id) {
  const i = ITEMS.find(x => x.id == id);
  let size = 'Reguler', qty = 1;
  const d = $('#dProd');

  const draw = () => {
    const src = size == 'Large' && i.imgL ? i.imgL : i.img;
    d.innerHTML = `<div class="hero-pic ph" data-size="${size}">
      <img src="${src}" alt="${i.n} ${size}"><span class="szb">${size}</span>
    </div>
    <div class="db">
      <div class="row2">
        <div>
          <h3 style="font:700 24px var(--sans)">${i.n}</h3>
          <div style="font-size:22px;margin:2px 0">${fmt(unit(i,size))}</div>
        </div>
        <button class="x" aria-label="Tutup">×</button>
      </div>
      <p style="margin:6px 0"><span style="color:#f0a500">★</span> <b>${i.r}</b> (${i.v} Review)</p>
      <p style="margin:10px 0 16px;color:var(--mute)">${i.d}</p>
      <b>Pilih ukuran</b>
      <div class="opts">
        <button class="opt" aria-pressed="${size=='Reguler'}" data-s="Reguler">Reguler<small>${fmt(unit(i,'Reguler'))}</small></button>
        <button class="opt" aria-pressed="${size=='Large'}" data-s="Large">Large<small>${fmt(unit(i,'Large'))}</small></button>
      </div>
      <div class="row2">
        <div class="qty">
          <button data-q="-1" aria-label="Kurangi">−</button>
          <span>${qty}</span>
          <button data-q="1" aria-label="Tambah">+</button>
        </div>
        <button class="btn" id="add">Tambah ke keranjang · ${fmt(unit(i,size)*qty)}</button>
      </div>
    </div>`;
  };

  d.onclick = e => {
    const s = e.target.closest('[data-s]');
    const q = e.target.closest('[data-q]');

    if (s) {
      size = s.dataset.s;
      draw();
    } else if (q) {
      qty = Math.max(1,Math.min(20,qty + +q.dataset.q));
      draw();
    } else if (e.target.closest('#add')) {
      const f = cart.find(l => l.id == id && l.size == size);
      f ? f.qty += qty : cart.push({id,size,qty});
      save();
      upd();
      d.close();
      toast(`${i.n} masuk keranjang`);
    }
  };

  draw();
  d.showModal();
}

/* Keranjang */
function upd() {
  $('#cnt').textContent = cart.reduce((s,l) => s + l.qty,0);
}

function openCart() {
  const d = $('#dCart'), s = sub();

  d.innerHTML = `<div class="dh">
    <h3>Your sweet cart</h3>
    <button class="x" aria-label="Tutup">×</button>
  </div>
  <div class="db">` + (cart.length
    ? cart.map((l,k) => {
        const i = ITEMS.find(x => x.id == l.id);
        const src = l.size == 'Large' && i.imgL ? i.imgL : i.img;
        return `<div class="item">
          <div class="t" data-size="${l.size}"><img src="${src}" alt="${i.n}" loading="lazy"></div>
          <div class="n">
            <b>${i.n}</b>
            <small>${l.size} · ${fmt(unit(i,l.size))}</small>
            <div class="qty" style="margin-top:6px">
              <button data-k="${k}" data-q="-1" aria-label="Kurangi">−</button>
              <span>${l.qty}</span>
              <button data-k="${k}" data-q="1" aria-label="Tambah">+</button>
            </div>
          </div>
          <button class="x" data-del="${k}" aria-label="Hapus ${i.n}" style="font-size:16px">🗑</button>
        </div>`;
      }).join('') +
      `<div class="tot">
        <div><span>Subtotal</span><b>${fmt(s)}</b></div>
        <div><span>Delivery</span><b>${fmt(DELIV)}</b></div>
        <div class="g"><span>Total</span><span>${fmt(s+DELIV)}</span></div>
      </div>
      <button class="btn" id="go" style="width:100%;margin-top:20px">Checkout</button>`
    : `<p class="empty" style="padding:40px 0">Keranjangmu masih kosong.<br>Pilih dessert favoritmu dulu.</p>
       <button class="btn" style="width:100%" onclick="$('#dCart').close();location.hash='menu'">Lihat menu</button>`
  ) + `</div>`;

  if (!d.open) d.showModal();
}

$('#dCart').onclick = e => {
  const q = e.target.closest('[data-q]');
  const del = e.target.closest('[data-del]');

  if (q) {
    const l = cart[+q.dataset.k];
    l.qty += +q.dataset.q;
    if (l.qty < 1) cart.splice(+q.dataset.k,1);
    save();
    upd();
    openCart();
  } else if (del) {
    cart.splice(+del.dataset.del,1);
    save();
    upd();
    openCart();
  } else if (e.target.closest('#go')) {
    $('#dCart').close();
    openOut();
  }
};

$('#cartBtn').onclick = openCart;

/* Checkout */
function openOut() {
  const d = $('#dOut'), s = sub();

  d.innerHTML = `<div class="dh">
    <h3>Checkout</h3>
    <button class="x" aria-label="Tutup">×</button>
  </div>
  <form class="db" id="fo">
    <label class="f" for="nm">Nama penerima</label>
    <input class="in" id="nm" required autocomplete="name" value="${user||''}">

    <label class="f" for="ad">Alamat pengiriman</label>
    <input class="in" id="ad" required autocomplete="street-address" placeholder="Jalan, nomor rumah, kota">

    <label class="f" style="margin-bottom:0">Metode pembayaran</label>
    <div class="opts" style="grid-template-columns:1fr;margin-top:8px">
      ${['Transfer bank','E-wallet','Bayar di tempat (COD)'].map((m,k) =>
        `<label class="opt" style="position:relative"><input type="radio" name="pay" value="${m}" ${k?'':'checked'}>${m}</label>`
      ).join('')}
    </div>

    <b>Ringkasan pesanan</b>
    <div class="tot" style="border:0;margin-top:6px">
      ${cart.map(l => `<div>
        <span>${l.qty}× ${ITEMS.find(x => x.id == l.id).n} (${l.size})</span>
        <span>${fmt(price(l))}</span>
      </div>`).join('')}
      <div><span>Delivery</span><span>${fmt(DELIV)}</span></div>
      <div class="g"><span>Total</span><span>${fmt(s+DELIV)}</span></div>
    </div>
    <button class="btn" style="width:100%;margin-top:18px">Konfirmasi pesanan</button>
  </form>`;

  d.showModal();

  $('#fo').onsubmit = e => {
    e.preventDefault();

    // simpan pesanan supaya muncul di halaman admin
    try {
      const os = JSON.parse(localStorage.getItem('crumella-orders') || '[]');
      os.unshift({
        id: 'CR' + String(Date.now()).slice(-6),
        t: Date.now(),
        s: 0,
        name: $('#nm').value,
        addr: $('#ad').value,
        pay: d.querySelector('input[name=pay]:checked').value,
        items: cart.map(l => ({ n: ITEMS.find(x => x.id == l.id).n, size: l.size, qty: l.qty, sub: price(l) })),
        total: s + DELIV
      });
      localStorage.setItem('crumella-orders', JSON.stringify(os));
    } catch(x) {}

    cart = [];
    save();
    upd();

    d.innerHTML = `<div class="dh">
      <h3>Pesanan diterima 🎉</h3>
      <button class="x" aria-label="Tutup">×</button>
    </div>
    <div class="db">
      <p style="color:var(--mute)">Terima kasih! Dapur kami mulai menyiapkan dessert-mu.</p>
      <ul class="track">
        <li>Pesanan dikonfirmasi</li>
        <li class="o">Sedang dipanggang di dapur</li>
        <li class="o">Kurir menuju alamatmu</li>
        <li class="o">Sampai, selamat menikmati</li>
      </ul>
      <button class="btn" style="width:100%" onclick="$('#dOut').close()">Kembali ke menu</button>
    </div>`;
  };
}

/* Masuk / daftar */
function openAuth(mode='in') {
  const d = $('#dAuth');

  if (user && !mode.startsWith('up')) {
    d.innerHTML = `<div class="dh">
      <h3>Hi, Sweetie ♡</h3>
      <button class="x" aria-label="Tutup">×</button>
    </div>
    <div class="db">
      <p style="margin-bottom:16px">${user}</p>
      <button class="btn ghost" id="out" style="width:100%">Log out</button>
    </div>`;

    d.showModal();

    $('#out').onclick = () => {
      user = null;
      try { localStorage.removeItem('crumella-user'); } catch(e) {}
      $('#authBtn').textContent = 'Masuk';
      d.close();
      toast('Kamu sudah keluar');
    };
    return;
  }

  const up = mode == 'up';

  d.innerHTML = `<div class="dh">
    <img src="${IMG.word}" alt="Crumella" style="height:42px;margin-right:auto">
    <button class="x" aria-label="Tutup">×</button>
  </div>
  <form class="db" id="fa">
    <div class="tabs" role="tablist">
      <button type="button" role="tab" aria-selected="${!up}" data-m="in">Log In</button>
      <button type="button" role="tab" aria-selected="${up}" data-m="up">Sign Up</button>
    </div>

    ${up ? `<label class="f" for="un">Nama</label><input class="in" id="un" required autocomplete="name">` : ''}

    <label class="f" for="em">Email atau username</label>
    <input class="in" id="em" required autocomplete="username">

    <label class="f" for="pw">Password</label>
    <input class="in" id="pw" type="password" required minlength="6" autocomplete="${up?'new':'current'}-password">

    <button class="btn" style="width:100%;margin-top:20px">${up?'Daftar':'Log In'}</button>
    <p style="text-align:center;color:var(--mute);margin-top:14px;font-size:14px">
      ${up?'Sudah punya akun?':'Belum terdaftar?'}
      <a href="#" data-m="${up?'in':'up'}" style="color:#0b4de0">${up?'Log In':'Sign Up'}</a>
    </p>
  </form>`;

  if (!d.open) d.showModal();

  d.onclick = e => {
    const m = e.target.closest('[data-m]');
    if (m) {
      e.preventDefault();
      openAuth(m.dataset.m);
    } else if (e.target.closest('.x') || e.target === d) {
      d.close();
    }
  };

  $('#fa').onsubmit = e => {
    e.preventDefault();
    user = ($('#un') ? $('#un').value : $('#em').value).trim();
    try { localStorage.setItem('crumella-user',user); } catch(x) {}
    $('#authBtn').textContent = user.split(' ')[0];
    d.close();
    toast(up ? 'Akun dibuat. Diskon pesanan pertama aktif!' : `Halo, ${user}!`);
  };
}

$('#authBtn').onclick = () => openAuth('in');

if (user) $('#authBtn').textContent = user.split(' ')[0];

/* ===== Animasi kartu menu ===== */
const cardIO = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    cardIO.unobserve(el);
    el.style.opacity = '';
    el.animate([
      { opacity: 0, transform: 'translateY(50px) scale(.85) rotate(-3deg)' },
      { opacity: 1, transform: 'translateY(-8px) scale(1.03) rotate(1deg)', offset: .65 },
      { opacity: 1, transform: 'none' }
    ], { duration: 800, delay: (+el.dataset.d || 0) * 110, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  });
}, { threshold: .12 });

function animateCards() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('#pop .card, #all .card').forEach((el, k) => {
    el.dataset.d = k % 4;
    el.style.opacity = 0;
    cardIO.observe(el);
  });
}

/* Kartu miring mengikuti kursor + kilau */
document.addEventListener('pointermove', e => {
  if (e.pointerType != 'mouse') return;
  const c = e.target.closest && e.target.closest('.card');
  if (!c) return;
  const r = c.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  c.style.setProperty('--ry', ((x - .5) * 14).toFixed(1) + 'deg');
  c.style.setProperty('--rx', ((.5 - y) * 14).toFixed(1) + 'deg');
  c.style.setProperty('--mx', (x * 100).toFixed(0) + '%');
  c.style.setProperty('--my', (y * 100).toFixed(0) + '%');
});
document.addEventListener('pointerout', e => {
  const c = e.target.closest && e.target.closest('.card');
  if (c && !c.contains(e.relatedTarget)) {
    c.style.removeProperty('--rx');
    c.style.removeProperty('--ry');
  }
});

/* Langkah cara pesan muncul saat di-scroll */
const io = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } });
}, { threshold: .15 });
document.querySelectorAll('.step').forEach(el => { el.classList.add('rv'); io.observe(el); });

upd();
renderMenu();
