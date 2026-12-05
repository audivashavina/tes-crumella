/* Crumella Admin. Data pesanan & menu dibaca dari localStorage yang sama dengan toko. */
const $ = s => document.querySelector(s);
const PASS = 'crumella123';            // ganti sesuai kebutuhan (hanya penjaga demo, bukan keamanan sungguhan)
const STATUS = ['Baru', 'Dipanggang', 'Dikirim', 'Selesai', 'Dibatalkan'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const getOrders = () => LS('crumella-orders', []);
let filter = 'Semua', toastT;

const toast = m => {
  const t = $('#toast'); t.textContent = m; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
};
const when = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/* ---------- masuk ---------- */
function masuk() { $('#gate').hidden = true; $('#app').hidden = false; render(); }
if (sessionStorage.getItem('crumella-admin') == '1') masuk();
$('#gateForm').onsubmit = e => {
  e.preventDefault();
  if ($('#pass').value == PASS) { try { sessionStorage.setItem('crumella-admin', '1'); } catch (x) {} masuk(); }
  else { $('#gateErr').hidden = false; $('#pass').select(); }
};
$('#logout').onclick = () => { try { sessionStorage.removeItem('crumella-admin'); } catch (x) {} location.reload(); };

/* ---------- tab ---------- */
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x == b));
  ['ring', 'pes', 'menu'].forEach(t => $('#tab-' + t).hidden = t != b.dataset.tab);
});

/* ---------- ringkasan ---------- */
function ringkasan(o) {
  const aktif = o.filter(x => x.status != 'Dibatalkan');
  const omzet = aktif.reduce((s, x) => s + x.total, 0);
  const baru = o.filter(x => x.status == 'Baru').length;
  const proses = o.filter(x => ['Dipanggang', 'Dikirim'].includes(x.status)).length;
  $('#stats').innerHTML = [
    ['Total pesanan', o.length], ['Pesanan baru', baru], ['Sedang diproses', proses], ['Pendapatan', fmt(omzet)]
  ].map(s => `<div class="stat"><small>${s[0]}</small><b>${s[1]}</b></div>`).join('');

  const tally = {};
  aktif.forEach(x => x.items.forEach(i => tally[i.n] = (tally[i.n] || 0) + i.qty));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 5);
  $('#top').innerHTML = top.length ? top.map(t => `<div class="row"><span>${esc(t[0])}</span><span>${t[1]} terjual</span></div>`).join('') : '<p class="empty">Belum ada data.</p>';
  $('#recent').innerHTML = o.length ? o.slice(0, 5).map(x => `<div class="row"><span>${x.id} · ${esc(x.nama)}</span><span>${fmt(x.total)}</span></div>`).join('') : '<p class="empty">Belum ada pesanan.</p>';
}

/* ---------- pesanan ---------- */
function pesanan(o) {
  $('#fil').innerHTML = ['Semua', ...STATUS].map(s => `<button class="chip" aria-pressed="${s == filter}" data-f="${s}">${s}</button>`).join('');
  const list = o.filter(x => filter == 'Semua' || x.status == filter);
  $('#orders').innerHTML = list.length ? list.map(x => `
    <article class="order" data-id="${x.id}">
      <div class="o-top">
        <div><b>${x.id}</b> <span class="st st-${x.status}">${x.status}</span><small>${when(x.t)}</small></div>
        <b>${fmt(x.total)}</b>
      </div>
      <div class="o-body">
        <div class="o-items"><h4>Pesanan</h4>
          ${x.items.map(i => `<div class="row"><span>${i.qty}× ${esc(i.n)} (${i.size})</span><span>${fmt(i.harga * i.qty)}</span></div>`).join('')}
          <div class="row"><span>Delivery</span><span>${fmt(x.ongkir)}</span></div>
        </div>
        <div><h4>Penerima</h4><p><b>${esc(x.nama)}</b><br>${esc(x.alamat)}</p><h4 style="margin-top:10px">Pembayaran</h4><p>${esc(x.bayar)}</p></div>
      </div>
      <div class="o-act">
        <select data-st aria-label="Ubah status ${x.id}">${STATUS.map(s => `<option${s == x.status ? ' selected' : ''}>${s}</option>`).join('')}</select>
        ${STATUS.indexOf(x.status) < 3 ? `<button class="btn sm" data-next>Lanjut ke ${STATUS[STATUS.indexOf(x.status) + 1]} →</button>` : ''}
        <button class="del" data-del>Hapus</button>
      </div>
    </article>`).join('') : `<p class="empty">Belum ada pesanan${filter == 'Semua' ? '. Pesanan dari toko akan muncul di sini.' : ' dengan status ini.'}</p>`;
  const n = o.filter(x => x.status == 'Baru').length;
  const b = $('#nBaru'); b.textContent = n || ''; b.dataset.n = n;
}
$('#fil').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; render(); } };
$('#orders').onclick = e => {
  const card = e.target.closest('.order'); if (!card) return;
  const o = getOrders(), x = o.find(z => z.id == card.dataset.id); if (!x) return;
  if (e.target.closest('[data-next]')) { x.status = STATUS[STATUS.indexOf(x.status) + 1]; }
  else if (e.target.closest('[data-del]')) { if (!confirm('Hapus pesanan ' + x.id + '?')) return; o.splice(o.indexOf(x), 1); }
  else return;
  save('crumella-orders', o); render();
};
$('#orders').onchange = e => {
  if (!e.target.matches('[data-st]')) return;
  const o = getOrders(), x = o.find(z => z.id == e.target.closest('.order').dataset.id);
  if (x) { x.status = e.target.value; save('crumella-orders', o); render(); toast('Status diperbarui'); }
};
$('#demo').onclick = () => {
  const pick = [ITEMS[0], ITEMS[7], ITEMS[24]], ukuran = ['Reguler', 'Large', 'Large'];
  const items = pick.map((i, k) => ({ n: i.n, size: ukuran[k], qty: k + 1, harga: unit(i, ukuran[k]) }));
  const sub = items.reduce((s, i) => s + i.harga * i.qty, 0);
  const o = getOrders();
  o.unshift({ id: 'CR-' + String(Date.now()).slice(-6), t: Date.now(), nama: 'Pelanggan Contoh', alamat: 'Jl. Contoh No. 1, Langsa', bayar: 'E-wallet', items, sub, ongkir: DELIV, total: sub + DELIV, status: 'Baru' });
  save('crumella-orders', o); render(); toast('Pesanan contoh ditambahkan');
};

/* ---------- menu & harga ---------- */
function menu() {
  const ov = LS('crumella-menu', {});
  $('#menuTbl').innerHTML = `<thead><tr><th>Menu</th><th>Reguler</th><th>Large</th><th>Stok</th></tr></thead><tbody>` +
    ITEMS.map(i => `<tr data-id="${i.id}" class="${i.off ? 'off' : ''}">
      <td><div style="display:flex;gap:12px;align-items:center"><img src="${i.img}" alt=""><div><b>${esc(i.n)}</b><small>${i.c}</small></div></div></td>
      <td><input class="num" type="number" min="1000" step="500" data-f="p" value="${i.p}" aria-label="Harga reguler ${esc(i.n)}"></td>
      <td><input class="num" type="number" min="1000" step="500" data-f="pl" value="${ov[i.id] && ov[i.id].pl ? ov[i.id].pl : ''}" placeholder="${i.p + LARGE}" aria-label="Harga large ${esc(i.n)}"></td>
      <td><label class="sw"><input type="checkbox" data-f="off"${i.off ? ' checked' : ''}> Habis</label></td>
    </tr>`).join('') + '</tbody>';
}
$('#menuTbl').onchange = e => {
  const f = e.target.dataset.f; if (!f) return;
  const tr = e.target.closest('tr'), id = tr.dataset.id, ov = LS('crumella-menu', {});
  const r = ov[id] = ov[id] || {};
  if (f == 'off') r.off = e.target.checked; else r[f] = e.target.value ? +e.target.value : 0;
  save('crumella-menu', ov);
  const it = ITEMS.find(x => x.id == id);
  if (f == 'p' && e.target.value) { it.p = +e.target.value; tr.querySelector('[data-f=pl]').placeholder = it.p + LARGE; }
  if (f == 'off') tr.classList.toggle('off', e.target.checked);
  toast('Tersimpan');
};
$('#resetMenu').onclick = () => {
  if (!confirm('Kembalikan semua harga & stok ke awal?')) return;
  try { localStorage.removeItem('crumella-menu'); } catch (e) {} location.reload();
};

/* ---------- render ---------- */
function render() { const o = getOrders(); ringkasan(o); pesanan(o); }
menu();
addEventListener('storage', e => { if (e.key == 'crumella-orders' && !$('#app').hidden) render(); });
