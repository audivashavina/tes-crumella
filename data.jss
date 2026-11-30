/* Crumella - data bersama untuk toko (index.html) dan admin (admin.html) */
const IMG = {
  cream: 'images/image-02.png',
  word: 'images/image-03.png',
  red: 'images/image-04.png',
  lava: 'images/image-05.png',
  roll: 'images/image-06.png',
  crc: 'images/image-07.png',
  matcha: 'images/image-08.png',
  pist: 'images/image-09.png',
  choux: 'images/image-10.png',
  cheese: 'images/image-11.png',
  lotus: 'images/image-12.png',
  short: 'images/image-13.png',
  cr1: 'images/image-14.png',
  cr2: 'images/image-15.png',
  mac: 'images/image-16.png'
};

const fmt = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const DELIV = 15000;
const LARGE = 5000; // dipakai hanya jika item tidak punya harga Large (pl) sendiri

/* Tambahkan imgL:'images/xxx-large.png' pada item jika punya foto khusus ukuran Large.
   Tambahkan pl:33000 jika ingin harga Large yang berbeda dari harga + LARGE. */
const ITEMS = [
  {id:1,n:'Red Velvet Berry Slice',c:'Cake',p:28000,r:4.9,v:112,img:IMG.red,d:'Red velvet berlapis krim keju lembut, ditutup stroberi segar dan sejumput remah merah.'},
  {id:2,n:'Strawberry Velvet Roll',c:'Cake',p:26000,r:4.8,v:87,img:IMG.roll,d:'Roll cake red velvet dengan krim vanila dan stroberi, dibingkai rempel krim merah muda.'},
  {id:3,n:'Strawberry Shortcake',c:'Cake',p:27000,r:4.9,v:134,img:IMG.short,d:'Sponge vanila ringan berisi krim dan irisan stroberi, dengan pita krim di atasnya.'},
  {id:4,n:'Strawberry Cream Roll',c:'Cake',p:24000,r:4.7,v:76,img:IMG.cream,d:'Roll cake lembut dengan pusaran krim dan stroberi, ditaburi gula halus.'},
  {id:5,n:'Matcha Oreo Cake',c:'Cake',p:29000,r:4.8,v:91,img:IMG.matcha,d:'Mousse matcha berlapis remah cokelat, dihias krim dan biskuit Oreo.'},
  {id:6,n:'Biscoff Cheesecake',c:'Cheesecake',p:30000,r:4.9,v:143,img:IMG.lotus,d:'Cheesecake creamy dengan saus karamel biskuit dan remah renyah di atasnya.'},
  {id:7,n:'Berry Cheesecake',c:'Cheesecake',p:28000,r:4.8,v:98,img:IMG.cheese,d:'Cheesecake panggang yang lembut dengan saus beri, buah segar, dan gula halus.'},
  {id:8,n:'Cloudy Choco Melt',c:'Cake',p:20000,r:4.8,v:120,img:IMG.lava,d:'Dessert cokelat lembut dengan lelehan cokelat premium yang creamy. Perpaduan manis dan rich-nya cocok untuk menemani waktu santaimu.'},
  {id:9,n:'Strawberry Cloud Croissant',c:'Pastry',p:26000,r:4.7,v:69,img:IMG.crc,d:'Croissant renyah dengan krim stroberi, whipped cream, dan marshmallow mungil.'},
  {id:10,n:'Choco Drizzle Croissant',c:'Pastry',p:24000,r:4.8,v:105,img:IMG.cr1,d:'Croissant berlapis dengan siraman cokelat dan serpihan cokelat di atasnya.'},
  {id:11,n:'Molten Choco Croissant',c:'Pastry',p:25000,r:4.9,v:118,img:IMG.cr2,d:'Croissant garing dengan isian cokelat cair yang meleleh saat dibelah.'},
  {id:12,n:'Choco Cream Puff',c:'Pastry',p:22000,r:4.7,v:64,img:IMG.choux,d:'Kue sus isi krim vanila, dilapisi ganache cokelat yang mengilap.'},
  {id:13,n:'Macaron Garden',c:'Cookies',p:35000,r:4.9,v:58,img:IMG.mac,d:'Macaron warna-warni dengan isian krim, renyah di luar dan lembut di dalam.'},
  {id:14,n:'Dubay Chewy Cookie',c:'Cookies',p:23000,r:4.8,v:52,img:IMG.pist,d:'Kue cokelat berisi pistachio dan cokelat leleh, bertabur pistachio cincang.'},
  {id:15,n:'Blueberry Pie Pocket',c:'Pastry',p:18000,r:4.8,v:61,img:'images/image-17.png',d:'Pie mungil berisi blueberry juicy dengan kulit pastry renyah dan taburan gula halus.'},
  {id:16,n:'Choco Chip Cookies',c:'Cookies',p:16000,r:4.8,v:89,img:'images/image-18.png',d:'Cookies klasik dengan chocolate chips melimpah, renyah di pinggir dan chewy di tengah.'},
  {id:17,n:'Blueberry Cheesecake',c:'Cheesecake',p:32000,r:4.9,v:126,img:'images/image-19.png',d:'Cheesecake creamy dengan topping blueberry segar dan saus beri yang glossy.'},
  {id:18,n:'Chocolate Cheesecake',c:'Cheesecake',p:31000,r:4.8,v:93,img:'images/image-20.png',d:'Cheesecake lembut dengan saus cokelat pekat dan sentuhan mint.'},
  {id:19,n:'Caramel Crunch Cheesecake',c:'Cheesecake',p:33000,r:4.9,v:101,img:'images/image-21.png',d:'Cheesecake klasik dengan saus karamel, whipped cream, dan remah crunchy.'},
  {id:20,n:'Key Lime Cheesecake',c:'Cheesecake',p:30000,r:4.8,v:78,img:'images/image-22.png',d:'Cheesecake lime segar dengan krim lembut, zest lime, dan crumb buttery.'},
  {id:21,n:'Lemon Mint Iced Tea',c:'Minuman',p:18000,r:4.8,v:73,img:'images/image-23.png',d:'Teh dingin lemon dengan mint segar, citrusy dan menyegarkan.'},
  {id:22,n:'Oreo Cream Chocolate',c:'Minuman',p:25000,r:4.9,v:110,img:'images/image-24.png',d:'Minuman cokelat creamy dengan remahan Oreo, whipped cream, dan biskuit di atasnya.'},
  {id:23,n:'Caramel Nut Latte',c:'Minuman',p:26000,r:4.8,v:84,img:'images/image-25.png',d:'Latte dengan foam lembut, karamel, dan taburan kacang renyah.'},
  {id:24,n:'Pistachio Cream Shake',c:'Minuman',p:28000,r:4.9,v:97,img:'images/image-26.png',d:'Pistachio shake creamy dengan whipped cream dan pistachio cincang.'},
  {id:25,n:'Cookie Cream Caramel Frappe',c:'Minuman',p:27000,r:4.9,v:96,img:'images/image-27.png',d:'Minuman kopi dingin dengan saus karamel, krim lembut, dan taburan remah biskuit. Manis, creamy, dan menyegarkan.'},
  {id:26,n:'Caramel Affogato',c:'Minuman',p:29000,r:4.9,v:88,img:'images/image-28.png',d:'Perpaduan espresso dan es krim vanilla dengan swirl karamel yang lembut. Cocok untuk pencinta kopi dan dessert.'}
];

/* Harga final per ukuran: Large langsung berupa angka total, bukan "+5k" */
const unit = (i, size) => size == 'Large' ? (i.pl || i.p + LARGE) : i.p;

/* Terapkan perubahan harga/stok dari halaman admin */
(function () {
  try {
    const o = JSON.parse(localStorage.getItem('crumella-menu') || '{}');
    ITEMS.forEach(i => {
      const x = o[i.id];
      if (!x) return;
      if (x.p) i.p = x.p;
      if (x.pl) i.pl = x.pl;
      i.off = !!x.off;
    });
  } catch (e) {}
})();
