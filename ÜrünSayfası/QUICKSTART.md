# NANPROTEX Hızlı Başlangıç Kılavuzu

## 📂 Dosya Yapısı

```
NANPROTEX/
├── ÜrünSayfası/
│   ├── Index.html          ← Ürün Detay Sayfası
│   ├── home.html           ← Anasayfa
│   ├── products.html       ← Ürün Listesi
│   ├── cart.html           ← Alışveriş Sepeti
│   ├── contact.html        ← İletişim
│   ├── account.html        ← Hesabım / Giriş
│   ├── admin.html          ← Admin Paneli
│   ├── styles.css          ← Ortak Stil (tüm sayfalar)
│   └── README.md           ← Bu dokümantasyon
```

---

## 🎯 Sayfalar Özeti

| Sayfa | URL | Açıklama |
|-------|-----|---------|
| **Anasayfa** | `home.html` | Hero banner, kategoriler, öne çıkan ürünler, hizmetler |
| **Ürün Listesi** | `products.html` | Tüm ürünler, filtreleme, sıralama, grid görünüm |
| **Ürün Detay** | `Index.html` | Ürün galerisi, fiyat, seçenekler, incelemeler |
| **Sepet** | `cart.html` | Sepet yönetimi, fiyat hesaplama, promo kodlar |
| **İletişim** | `contact.html` | Form, şirket bilgileri, SSS, harita |
| **Hesabım** | `account.html` | Giriş, kayıt, gösterge paneli, siparişler |
| **Admin** | `admin.html` | Yönetim paneli, ürün/sipariş/müşteri yönetimi |

---

## 🎨 Renk Sistemi

```css
--primary: #f1681a;       /* Turuncu */
--primary-700: #d35400;   /* Koyu Turuncu */
--accent: #ff9b58;        /* Açık Turuncu */
--dark: #1f1f1f;          /* Siyah */
--muted: #7f8c8d;         /* Gri */
--border: #e0e0e0;        /* Açık Gri */
--bg: #faf7f5;            /* Krem */
```

---

## 🧪 Test Verileri

### Promo Kodları
- `WELCOME10` → 10₺ İndirim
- `SUMMER20` → 20₺ İndirim
- `VIP50` → 50₺ İndirim

### Test Kullanıcıları
- E-posta: `test@example.com`
- Şifre: (herhangi bir şifre geçerli - demo sisteminde)

### Ürünler (8 adet)
- 4 erkek ürünü
- 2 kadın ürünü
- 2 çocuk ürünü
- Fiyat: 79.99₺ - 249.99₺

---

## 💾 localStorage Keys

```javascript
// Sepet
JSON.parse(localStorage.getItem('cart'));

// Giriş yapan kullanıcı
JSON.parse(localStorage.getItem('currentUser'));

// İletişim mesajları
JSON.parse(localStorage.getItem('contactMessages'));

// Admin ürünleri
JSON.parse(localStorage.getItem('adminProducts'));

// Promo indirim
localStorage.getItem('promoDiscount');
```

---

## 🔧 Önemli Fonksiyonlar

### Sepet Yönetimi
```javascript
// Sepete ekle
addToCart(id, name, price);

// Sepet badge güncelle
updateCartBadge();
```

### Form Gönderme
```javascript
// Giriş
handleLogin(event);

// Kayıt
handleRegister(event);

// Çıkış
handleLogout();
```

### Admin İşlemleri
```javascript
// Ürün ekle
addProduct(event);

// Ürün sil
deleteProduct(id);

// Section değiştir
switchSection('products');
```

---

## 🚀 Başlangıç Adımları

1. **Anasayfaya Git**
   - `home.html` açın
   - Kategorilere tıklayın
   - Öne çıkan ürünleri göz atın

2. **Ürünleri Keşfet**
   - `products.html` açın
   - Kategori/Fiyat/Beden filtreleyin
   - Farklı sıralama seçeneklerini deneyin

3. **Sepet Test Et**
   - Ürün sepete ekleyin
   - `cart.html` açın
   - Promo kod uygulayın (WELCOME10)
   - Ödemeye devam butonu test edin

4. **Giriş/Kayıt**
   - `account.html` açın
   - Yeni hesap oluşturun
   - Gösterge paneli açılacak

5. **İletişim Formu**
   - `contact.html` açın
   - Formu doldurun ve gönderin
   - Admin'de `contactMessages` olarak görülecek

6. **Admin Paneli**
   - `admin.html` açın
   - Sidebar menüsünden seçim yapın
   - Ürün ekleyin/silin
   - Siparişleri ve müşterileri görün

---

## 📱 Responsive Kesme Noktaları

```css
/* Desktop */
@media (min-width: 1024px) { }

/* Tablet */
@media (max-width: 1024px) { }

/* Mobile */
@media (max-width: 620px) { }
```

---

## 🎯 Her Sayfada Ortak Öğeler

1. **Header**
   - Logo (home.html'e link)
   - Search bar
   - Nav menüsü (mobile'da hamburger)
   - Account ve Cart linkleri
   - Dinamik badge sayacı

2. **Footer**
   - 4 kolon (Hakkımızda, Müşteri Hizmetleri, Bilgi, Sosyal)
   - Copyright
   - Responsive layout

3. **Stil**
   - Orange color scheme
   - Consistent spacing
   - Smooth transitions
   - Box shadows

---

## 🔍 Debugging Tips

### Browser Console
```javascript
// Sepeti kontrol et
console.log(JSON.parse(localStorage.getItem('cart')));

// Kullanıcıyı kontrol et
console.log(JSON.parse(localStorage.getItem('currentUser')));

// Storage temizle
localStorage.clear();
```

### Network
- Tüm kaynaklar local (styles.css)
- İnternet bağlantısı gerekli değil (emoji'ler için)

### Performance
- Hafif ve hızlı (JavaScript yok, sadece CSS animasyonlar)
- Mobile-first responsive design
- Optimized images (emoji'ler)

---

## 📋 Kontrol Listesi

- ✅ Anasayfa görünüyor
- ✅ Ürün listesi filtrelenebilir
- ✅ Sepete ürün eklenebilir
- ✅ Promo kodlar çalışıyor
- ✅ Giriş/kayıt formu çalışıyor
- ✅ Admin paneli açılıyor
- ✅ Tüm sayfalar responsive
- ✅ Header/Footer ortak
- ✅ Navigasyon çalışıyor
- ✅ localStorage veri kaydediyor

---

## 🆘 Sık Sorulan Sorunlar

**P: Sepet badge'ı güncellenmez mi?**
A: Sayfayı yeniledikten sonra güncellenir. `updateCartBadge()` her sayfanın `load` olayında çalışır.

**P: Admin'de ürün ekledim ama product page'de göremiyorum?**
A: Product page, `productData` localStorage key'ine bakıyor. Admin `adminProducts`'a kaydediyor. İkisi bağımsız.

**P: Promo kodu çalışmır?**
A: Kod büyük harfle yazmalı: `WELCOME10`, `SUMMER20`, `VIP50`

**P: Giriş bilgisini unuttum?**
A: Test hesabı: test@example.com (herhangi bir şifre)

**P: Responsive çalışmıyor?**
A: Browser dev tools'da mobile view'a geçin (F12 → responsive)

---

## 📞 Destek

- 📧 info@nanprotex.com
- ☎️ +90 (212) 123 45 67
- 💬 contact.html'deki forma yazın

---

## 📚 Kaynaklar

- [MDN Web Docs](https://developer.mozilla.org)
- [CSS Tricks](https://css-tricks.com)
- [JavaScript.info](https://javascript.info)

---

**Başarılar! 🚀 NANPROTEX'i keşfetmeye başla!**
