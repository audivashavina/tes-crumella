const $ = s => document.querySelector(s);

/* Foto beda untuk Reguler dan Large. Isi i.imgL (foto Large asli) kalau ada;
   kalau belum, Large tampil lebih dekat/besar supaya tetap terlihat beda. */
const vis = (i, size = 'Reguler') => {
  const L = size == 'Large';
  return `<img class="${L ? 'is-l' : 'is-r'}" src="${L && i.imgL ? i.imgL : i.img}" alt="${i.n}${L ? ' (Large)' : ''}" loading="lazy">`;
};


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

$('#steps').innerHTML = [
  ['Pilih dessert','Temukan kue, pastry, dan camilan manis yang dibuat segar setiap hari.'],
  ['Atur pesanan','Pilih ukuran dan jumlah, lalu masukkan ke keranjang.'],
  ['Checkout','Isi alamat, pilih pembayaran, lalu konfirmasi.'],
  ['Pantau pesanan','Ikuti pesananmu dari dapur sampai ke depan pintu.']
].map((t,k) => `<div class="step"><b>${k+1}</b><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('');

/* Menu */
const card = i => `<button class="card${i.off ? ' habis' : ''}" data-id="${i.id}" data-c="${i.c}">
  <i class="glare"></i>${i.off ? '<span class="sold">Habis</span>' : ''}
  <div class="pic">${vis(i)}</div>
  <h3>${i.n}</h3>
  <span class="m">★ ${i.r} (${i.v} review) · ${i.c}</span>
  <span class="pr">${fmt(i.p)}</span>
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
  if (c) openProd(+c.dataset.id);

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
    d.innerHTML = `<div class="hero-pic ph sz-${size}">${vis(i,size)}<span class="szb">${size}</span></div>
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
        <button class="opt" aria-pressed="${size=='Reguler'}" data-s="Reguler">Reguler<small>${fmt(i.p)}</small></button>
        <button class="opt" aria-pressed="${size=='Large'}" data-s="Large">Large<small>${fmt(lp(i))}</small></button>
      </div>
      <div class="row2">
        <div class="qty">
          <button data-q="-1" aria-label="Kurangi">−</button>
          <span>${qty}</span>
          <button data-q="1" aria-label="Tambah">+</button>
        </div>
        <button class="btn" id="add"${i.off?' disabled':''}>${i.off?'Stok habis':'Tambah ke keranjang · '+fmt(unit(i,size)*qty)}</button>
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
    } else if (e.target.closest('#add') && !i.off) {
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
        return `<div class="item">
          <div class="t">${vis(i,l.size)}</div>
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

    /* Simpan pesanan supaya muncul di halaman admin */
    const orders = LS('crumella-orders', []);
    const oid = 'CR-' + String(Date.now()).slice(-6);
    orders.unshift({
      id: oid, t: Date.now(),
      nama: $('#nm').value.trim(), alamat: $('#ad').value.trim(),
      bayar: document.querySelector('input[name=pay]:checked').value,
      items: cart.map(l => {
        const it = ITEMS.find(x => x.id == l.id);
        return { n: it.n, size: l.size, qty: l.qty, harga: unit(it, l.size) };
      }),
      sub: s, ongkir: DELIV, total: s + DELIV, status: 'Baru'
    });
    try { localStorage.setItem('crumella-orders', JSON.stringify(orders)); } catch (x) {}

    cart = [];
    save();
    upd();

    d.innerHTML = `<div class="dh">
      <h3>Pesanan diterima 🎉</h3>
      <button class="x" aria-label="Tutup">×</button>
    </div>
    <div class="db">
      <p style="color:var(--mute)">Terima kasih! Pesanan <b>${oid}</b> sudah masuk, dapur kami mulai menyiapkan dessert-mu.</p>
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
