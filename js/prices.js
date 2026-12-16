/* Prices. This is the file to edit when the price list changes.
   PACKAGES each package in RM. Each one has its own page: rm1500.html, rm3000.html, rm6000.html.
   BUDGET   the package being worked out. A package page sets it with data-package on its <html> tag.
            The home page has none, starts on the smallest package and lets the merchant switch.
            The order target is BUDGET / per, rounded down.
   price    the order value each target is based on
   per      what the merchant pays for one paid order, ads included
   cost     an EXAMPLE of the merchant's own cost. They replace it with theirs.
   up       the higher tier to suggest when a merchant's price outgrows this one
   Everything here is public. Keep ad-cost and margin figures out of this repository. */
const PACKAGES = [1500, 3000, 6000];
let BUDGET = Number(document.documentElement.dataset.package) || PACKAGES[0];
const WHATSAPP = '60107648227';
const PRICE_LIMIT = 1.5;   // above 1.5x the reference price the target no longer applies
const THIN = 0.1;          // below 10% of the selling price, call the merchant's profit thin

const GROUPS = [
  {bm:'Fesyen', en:'Fashion', items:['tudung','muslimah']},
  {bm:'Makanan', en:'Food', items:['coklat','coklat-premium','cookies','makanan','kek']},
  {bm:'Beauty', en:'Beauty', items:['skincare','kosmetik','perfume']},
  {bm:'Bunga & hadiah', en:'Flowers & gifts', items:['bunga','jambangan-premium','kotak-hadiah']},
  {bm:'Baby & pet', en:'Baby & pets', items:['baby','pet']},
  {bm:'Kereta & rumah', en:'Car & home', items:['aksesori-kereta','elektrik-rumah']},
  {bm:'Produk digital', en:'Digital products', items:['ebook','ebook-premium','template','kursus']},
];
const OFFERS = {
  'ebook':{price:47,per:23,cost:5,up:'ebook-premium',bm:'E-book',en:'E-book',
    tip:{bm:'Bagi satu bab percuma sebagai sample, lepas tu kira berapa yang betul-betul beli.',en:'Give away one chapter as a sample, then count how many people go on to buy.'}},
  'ebook-premium':{price:79,per:27,cost:8,bm:'E-book premium',en:'Premium e-book',
    tip:{bm:'Tambah workbook atau tajuk kedua. Banding sales setiap klik dengan e-book biasa, lepas tolak refund.',en:'Add a workbook or a second title. Compare sales per click with the single e-book, after refunds.'}},
  'template':{price:59,per:23,cost:6,bm:'Template digital',en:'Digital templates',
    tip:{bm:'Tunjuk fail tu tengah diedit. Bagitahu software apa yang perlu sebelum orang bayar.',en:'Show the files being edited. Say which software they need before people pay.'}},
  'kursus':{price:199,per:65,cost:20,bm:'Kursus online',en:'Online course',
    tip:{bm:'Harga tinggi, orang ambil masa nak decide. Bagi satu kelas preview, dan jangan kira pendaftaran percuma sebagai order.',en:'At a higher price people take longer to decide. Offer one preview lesson, and do not count free sign-ups as orders.'}},
  'coklat':{price:89,per:33,cost:45,up:'coklat-premium',bm:'Set coklat',en:'Chocolate bundle',
    tip:{bm:'Gabung beberapa bar dalam satu set supaya kos pos terbahagi. Jangan lupa pembungkusan tahan panas.',en:'Put several bars in one set to spread the postage. Remember packaging that survives the heat.'}},
  'coklat-premium':{price:129,per:39,cost:65,bm:'Coklat premium',en:'Premium chocolate',
    tip:{bm:'Kotak hadiah boleh naikkan nilai order. Tolak kos kotak dulu sebelum kira untung.',en:'A gift box can lift the order value. Take off the cost of the box before you count profit.'}},
  'cookies':{price:79,per:34,cost:40,bm:'Set cookies',en:'Cookies bundle',
    tip:{bm:'Cuba set campur berbanding balang satu-satu. Kira sekali yang pecah dan subsidi pos.',en:'Try a mixed pack against single jars. Count breakage and any postage you absorb.'}},
  'makanan':{price:99,per:36,cost:50,bm:'Makanan pek',en:'Packaged food',
    tip:{bm:'Cuba set stok dapur. Tengok dulu pembeli baru okay tak dengan kuantiti tu, jangan kira repeat order lagi.',en:'Try a pantry multipack. Check that new buyers accept the quantity before you count on repeat orders.'}},
  'kek':{price:129,per:49,cost:65,bm:'Kek',en:'Cakes',
    tip:{bm:'Pasang ads ikut tarikh kosong dan kawasan hantar je. Tolak order yang batal atau gagal hantar.',en:'Only advertise for dates you have free and areas you deliver to. Take off cancelled and failed deliveries.'}},
  'bunga':{price:159,per:59,cost:80,up:'jambangan-premium',bm:'Bunga',en:'Flowers',
    tip:{bm:'Fokus satu jambangan signature dan semak poskod. Kira minggu konvo dan musim perayaan asing daripada minggu biasa.',en:'Lead with one signature bouquet and a postcode check. Count graduation and holiday weeks apart from normal ones.'}},
  'jambangan-premium':{price:249,per:75,cost:125,bm:'Jambangan premium',en:'Premium bouquets',
    tip:{bm:'Uji jambangan besar berasingan. Pastikan kos bunga dan slot penghantaran cukup untuk hari puncak.',en:'Test the larger arrangement on its own. Make sure stem costs and delivery slots hold up on peak days.'}},
  'kotak-hadiah':{price:149,per:53,cost:75,bm:'Kotak hadiah',en:'Gift boxes',
    tip:{bm:'Tetapkan isi kotak dan sertakan kad. Order korporat yang banyak, kira asing.',en:'Fix the contents and include a card. Count bulk corporate orders separately.'}},
  'perfume':{price:129,per:44,cost:65,bm:'Perfume',en:'Perfume',
    tip:{bm:'Banding botol penuh dengan set discovery. Jangan campur order sample dalam kiraan botol penuh.',en:'Compare a full bottle with a discovery set. Keep sample orders out of the full-bottle count.'}},
  'skincare':{price:159,per:53,cost:80,bm:'Set skincare',en:'Skincare bundle',
    tip:{bm:'Banding set starter dengan satu produk. Kira nilai order lepas tolak diskaun pembeli baru.',en:'Compare a starter set with a single item. Work out order value after new-customer discounts.'}},
  'kosmetik':{price:99,per:44,cost:50,bm:'Kosmetik',en:'Cosmetics',
    tip:{bm:'Jual set yang dah dipadankan dan tunjuk shade sebenar. Tolak pertukaran dan pembatalan sebelum kira sales.',en:'Sell a matched set and show the real shades. Take off exchanges and cancellations before you count sales.'}},
  'tudung':{price:119,per:42,cost:60,bm:'Set tudung',en:'Tudung bundle',
    tip:{bm:'Tawarkan sepasang warna dan semak stok ikut warna. Tengok berapa ramai yang tukar beli sehelai je.',en:'Offer a pair of colours and check stock by colour. Watch how many buyers switch to a single piece.'}},
  'muslimah':{price:189,per:67,cost:95,bm:'Baju muslimah',en:'Muslimah fashion',
    tip:{bm:'Cuba satu set lengkap dengan panduan saiz. Masukkan kos tukar saiz, dan kira musim raya asing.',en:'Try one complete outfit with a size guide. Include the cost of size exchanges and count festive weeks separately.'}},
  'baby':{price:149,per:53,cost:75,bm:'Barang baby',en:'Baby products',
    tip:{bm:'Susun set ikut umur atau saiz. Semak nilai order lepas tukar barang dan diskaun order pertama.',en:'Group items by age or size. Check order value after swaps and first-order discounts.'}},
  'pet':{price:119,per:45,cost:60,bm:'Barang pet',en:'Pet products',
    tip:{bm:'Cuba set refill. Timbang parcel dan tolak subsidi pos sebelum kira untung.',en:'Try a refill bundle. Weigh the parcel and take off any postage you absorb before counting profit.'}},
  'aksesori-kereta':{price:199,per:65,cost:100,bm:'Aksesori kereta',en:'Car accessories',
    tip:{bm:'Tapis ikut model kereta sebelum checkout. Caj pemasangan, kira asing.',en:'Filter by car model before checkout. Count installation charges separately.'}},
  'elektrik-rumah':{price:399,per:114,cost:260,bm:'Barang elektrik rumah',en:'Home appliances',
    tip:{bm:'Mula dengan satu produk dan terma waranti yang jelas. Masukkan kos hantar barang besar dan return.',en:'Start with one product and clear warranty terms. Include bulky delivery and returns in your cost.'}},
};
