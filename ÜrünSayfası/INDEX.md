# 📚 NANPROTEX E-Commerce Platform - Dosya İndeksi

## 🎯 Proje Özet
**NANPROTEX** - Tam kapsamlı, profesyonel HTML/CSS/JavaScript e-ticaret platformu  
**Durum:** ✅ Tamamlandı (Production Ready)  
**Tarih:** 2025-01-07  
**Versiyon:** 1.0  

---

## 📂 Dosya Yapısı (14 Dosya)

### 🌐 HTML Sayfaları (7)

```
SAYFA                  | DOSYA           | AÇIKLAMA
-----------------------+----------------+----------------------------------------
Anasayfa               | home.html       | Hero banner, kategoriler, öne çıkanlar
Ürün Listesi           | products.html   | Filtreleme, sıralama, grid görünümü
Ürün Detay             | Index.html      | Galerisi, seçenekler, incelemeler
Alışveriş Sepeti       | cart.html       | Yönetim, fiyatlandırma, promo kodlar
İletişim               | contact.html    | Form, bilgiler, SSS, harita
Hesabım/Giriş          | account.html    | Giriş/Kayıt, gösterge paneli
Yönetim Paneli         | admin.html      | Ürün, sipariş, müşteri, analitik
```

### 🎨 Stil Dosyası (1)

```
DOSYA       | AÇIKLAMA
-----------+------------------------------------------------
styles.css  | Ortak CSS (tüm sayfalar)
            | - Turuncu profesyonel renk paleti
            | - Responsive grid/flexbox layout
            | - Hamburger menu CSS
            | - Header/Footer styling
```

### 📖 Dokümantasyon (5)

```
DOSYA           | AÇIKLAMA
---------------+-------------------------------------------------------
README.md       | Tam proje dokümantasyonu (Özellikleri, API, Kurulum)
QUICKSTART.md   | Hızlı başlangıç kılavuzu (30 dakikalık tutorial)
COMPLETE.md     | Tamamlama özeti (İstatistikler, Özellikler)
SITEMAP.md      | Site haritası (Sayfa hiyerarşisi, Data Flow)
CHECKLIST.md    | Tamamlama kontrol listesi (✅ Doğrulama)
```

---

## 🚀 Başlamak İçin

### 1️⃣ **Anasayfayı Açın**
```
➜ home.html
```
Ziyaretçi giriş noktası, kategori seçimi, öne çıkan ürünler

### 2️⃣ **Ürünleri Keşfedin**
```
➜ products.html
```
Filtreleme, sıralama, grid view (8 örnek ürün)

### 3️⃣ **Sepeti Yönetin**
```
➜ cart.html
```
Miktar, indirim, promo kodlar (WELCOME10, SUMMER20, VIP50)

### 4️⃣ **Giriş/Kayıt Yapın**
```
➜ account.html
```
Hesap oluştur veya test hesabı ile giriş yap

### 5️⃣ **Admin Paneline Girin**
```
➜ admin.html
```
Ürün, sipariş, müşteri ve analitik yönetimi

### 6️⃣ **Dokümantasyonu Okuyun**
```
➜ README.md (Detaylı)
➜ QUICKSTART.md (Hızlı)
➜ SITEMAP.md (Harita)
➜ CHECKLIST.md (Kontrol)
```

---

## 📊 Sayfa Detayları

### 🏠 **home.html** (Anasayfa)
**Görünüm:** Hero Banner → Kategoriler → Ürünler → Newsletter → Footer  
**Özellikler:**
- Dinamik ürün yükleme (4 adet)
- Kategori kartları (4 adet)
- Hizmetler tanıtımı
- Newsletter signup formu
- Responsive hamburger menu

**Fonksiyonlar:**
```javascript
loadFeaturedProducts()    // Ürün yüklemesi
addToCart()               // Sepete ekleme
updateCartBadge()         // Badge güncelleme
subscribeNewsletter()     // Bülten
```

---

### 🔍 **products.html** (Ürün Listesi)
**Görünüm:** Sidebar Filtreler | Ürün Grid  
**Özellikler:**
- Kategori filtresi (Erkek, Kadın, Çocuk, Tümü)
- Fiyat aralığı filtresi (Min-Max)
- Beden filtresi (XS-XXL)
- 5 sıralama seçeneği
- 3x4 responsive grid
- 8 örnek ürün

**Fonksiyonlar:**
```javascript
filterProducts()          // Filtreleme & Sıralama
displayProducts()         // Grid gösterimi
clearFilters()            // Filtreleri sıfırla
```

**Ürünler:**
- Erkek: Tişört, Şort, Çorap, Forma
- Kadın: Reggae, Crop Top
- Çocuk: Tişört, Şort

---

### 👕 **Index.html** (Ürün Detay)
**Görünüm:** Galerisi | Detaylar | Seçenekler | İncelemeler  
**Özellikler:**
- Ürün galerisi (Thumbnail + Main)
- Fiyat ve İndirim %
- 5 Renk seçeneği
- 6 Beden seçeneği (XS-XXL)
- Miktar seçimi
- Sepete Ekle / İstek Listesine Ekle
- Ürün özellikleri (Tablo)
- 3 Müşteri incelemesi

**Veri Kaynağı:** localStorage (`productData`)

---

### 🛒 **cart.html** (Alışveriş Sepeti)
**Görünüm:** Sepet Tablosu | Fiyat Özeti (Sticky)  
**Özellikler:**
- Sepet boşsa mesaj + alışverişe devam linki
- Sepet dolu: Tablo + Miktar kontrolleri + Kaldır
- Fiyat hesaplaması:
  - Ara Toplam
  - Vergi (%10)
  - Kargo (₺49.99)
  - İndirim (Promo varsa)
  - TOPLAM
- Promo kod sistemi (3 kod)
- Ödemeye Devam butonu

**Promo Kodları:**
- `WELCOME10` → 10₺ İndirim
- `SUMMER20` → 20₺ İndirim
- `VIP50` → 50₺ İndirim

**Fonksiyonlar:**
```javascript
loadCart()                // Sepeti yükle
updateQuantity()          // Miktar güncelle
removeItem()              // Ürün kaldır
calculateTotals()         // Fiyat hesapla
applyPromo()              // Promo uygula
checkout()                // Ödeme
```

---

### 📞 **contact.html** (İletişim)
**Görünüm:** Form | Bilgiler | SSS | Harita  
**Özellikler:**
- İletişim formu (Ad, E-posta, Telefon, Konu, Mesaj)
- Validasyon ve hata mesajları
- 4 Bilgi kartı:
  - 📍 Adres
  - ☎️ Telefon (2 No)
  - ✉️ E-posta (2 Adres)
  - 🕐 Çalışma Saatleri
- 6 SSS Accordion
- Harita placeholder

**Fonksiyonlar:**
```javascript
submitForm()              // Form gönder
toggleFaq()               // SSS aç/kapat
```

**SSS Konuları:**
1. Kargo Süresi
2. İade Politikası
3. Ödeme Yöntemleri
4. Orijinallik Garantisi
5. Toplu Siparişler
6. Gizlilik Politikası

---

### 👤 **account.html** (Hesabım)
**Görünüm:** Giriş/Kayıt VEYA Gösterge Paneli  

**Giriş Değilse:**
- Giriş Formu (E-posta, Şifre, Beni Hatırla)
- Kayıt Formu (Ad, E-posta, Şifre, Telefon)
- Google ile Giriş Seçeneği

**Giriş Yapılırsa:**
- Hesap Header (Hoşgeldin, E-posta, Çıkış)
- 3 İstatistik Kartı (Siparişler, İstek Listesi, Puanlar)
- Son Siparişler (Durum Badge'ları)
- Kayıtlı Adresler (Ev/İş Tipleri)
- Hesap Ayarları (4 Buton)

**Fonksiyonlar:**
```javascript
handleLogin()             // Giriş
handleRegister()          // Kayıt
handleLogout()            // Çıkış
updateUI()                // UI güncelle
loadUserData()            // Verisi yükle
```

---

### 🎛️ **admin.html** (Yönetim Paneli)
**Görünüm:** Sidebar (Solda) | İçerik (Sağda)  

**Bölümler:**
1. **Gösterge Paneli** 📈
   - 4 Stat Card (Günlük/Aylık Satış, Sipariş, Müşteri)
   - Son Siparişler Tablosu

2. **Ürün Yönetimi** 📦
   - Yeni Ürün Ekleme Formu
   - Ürün Listesi Tablosu
   - CRUD İşlemleri

3. **Sipariş Yönetimi** 🛒
   - Siparişler Tablosu
   - Durum Badge'ları

4. **Müşteri Yönetimi** 👥
   - Müşteri Listesi Tablosu

5. **Mesaj Yönetimi** 💬
   - Gelen Mesajlar (Contact Form'dan)

6. **Analitikler** 📊
   - 4 Stat Card
   - En Popüler Ürünler

**Fonksiyonlar:**
```javascript
switchSection()           // Bölüm değiştir
addProduct()              // Ürün ekle
loadProducts()            // Ürünleri yükle
deleteProduct()           // Ürün sil
loadOrders()              // Siparişleri yükle
loadCustomers()           // Müşterileri yükle
loadMessages()            // Mesajları yükle
```

---

## 🎨 Stil Sistemi (styles.css)

### Renk Paleti
```css
--primary: #f1681a           /* Turuncu */
--primary-700: #d35400       /* Koyu Turuncu */
--accent: #ff9b58            /* Açık Turuncu */
--dark: #1f1f1f              /* Siyah */
--muted: #7f8c8d             /* Gri */
--border: #e0e0e0            /* Açık Gri */
--bg: #faf7f5                /* Krem */
```

### Responsive Breakpoints
```css
/* Desktop */
@media (min-width: 1024px) { }     /* 3-4 Kolon */

/* Tablet */
@media (max-width: 1024px) { }     /* 2 Kolon */

/* Mobile */
@media (max-width: 620px) { }      /* 1 Kolon */
```

### Bileşenler
- Header/Footer (Tüm Sayfalar)
- Hamburger Menu (CSS-only)
- Product Grid
- Cards
- Forms
- Tables
- Badges

---

## 💾 localStorage Veri Yapıları

### Sepet (`cart`)
```javascript
[
  { id: 1, name: "Tişört", price: 199.99, quantity: 2 }
]
```

### Kullanıcı (`currentUser`)
```javascript
{
  name: "Adı Soyadı",
  email: "email@example.com",
  phone: "+90...",
  joinDate: "2025-01-07T10:00:00"
}
```

### İletişim Mesajları (`contactMessages`)
```javascript
[
  {
    name: "Ad",
    email: "email@example.com",
    phone: "+90...",
    subject: "Konu",
    message: "Mesaj İçeriği",
    date: "2025-01-07T10:00:00"
  }
]
```

### Admin Ürünleri (`adminProducts`)
```javascript
[
  {
    id: 123,
    name: "Ürün Adı",
    category: "Erkek",
    price: 199.99,
    stock: 50,
    rating: 4.5
  }
]
```

### Promo İndirimi (`promoDiscount`)
```javascript
"10"  // String olarak tutar
```

---

## 🔀 URL Haritası

| Sayfa | URL |
|-------|-----|
| Anasayfa | `home.html` |
| Ürünler (Tümü) | `products.html` |
| Ürünler (Erkek) | `products.html?category=erkek` |
| Ürünler (Kadın) | `products.html?category=kadin` |
| Ürünler (Çocuk) | `products.html?category=cocuk` |
| Ürün Detay | `Index.html` |
| Sepet | `cart.html` |
| Hesabım | `account.html` |
| İletişim | `contact.html` |
| Admin | `admin.html` |

---

## 📈 İstatistikler

| Metrik | Değer |
|--------|-------|
| HTML Sayfaları | 7 |
| CSS Dosyaları | 1 |
| Dokümantasyon | 5 |
| **Toplam Dosya** | **13** |
| Ürünler | 8 |
| Promo Kodları | 3 |
| SSS Soruları | 6 |
| Kategoriler | 4 |
| localStorage Keys | 5 |
| JavaScript Fonksiyonları | 30+ |
| Responsive Breakpoints | 3 |
| Renk Paleti | 7 Renk |

---

## ✨ Ana Özellikler

✅ **E-Ticaret**
- Ürün Listesi & Filtreleme
- Sepet Yönetimi
- Fiyatlandırma (Vergi, Kargo)
- Promo Kodlar

✅ **Kullanıcı Sistemi**
- Giriş / Kayıt
- Hesap Gösterge Paneli
- Sipariş Geçmişi
- Kayıtlı Adresler

✅ **Admin Sistemi**
- Ürün CRUD
- Sipariş Yönetimi
- Müşteri Yönetimi
- Analitikler

✅ **İletişim**
- İletişim Formu
- SSS Accordion
- Şirket Bilgileri

✅ **Tasarım**
- Responsive (Mobile-first)
- Turuncu Profesyonel Paleti
- Hamburger Menu
- Smooth Animations

✅ **Teknoloji**
- Pure HTML5/CSS3/JavaScript
- localStorage Veri Saklama
- No External Dependencies

---

## 🎯 Kontrol Listesi

- ✅ Tüm Sayfalar Oluşturuldu
- ✅ Responsive Tasarım
- ✅ Tüm Linkler Çalışıyor
- ✅ Formlar Validasyon Yapıyor
- ✅ localStorage Çalışıyor
- ✅ Promo Kodlar Çalışıyor
- ✅ Admin Paneli Fonksiyonel
- ✅ Dokümantasyon Tamamlandı

---

## 🚀 Sonraki Adımlar

Opsiyonel iyileştirmeler:

1. **Backend API** (Node.js, Python, etc.)
2. **Gerçek Database** (MongoDB, PostgreSQL)
3. **Payment Gateway** (Stripe, PayPal)
4. **Email Notifications**
5. **SMS Alerts**
6. **Image Upload**
7. **Advanced Analytics**
8. **Live Chat**
9. **Multi-language**
10. **Mobile App**

---

## 📞 Destek

Sorularınız veya sorunlarınız varsa:

- 📧 **Email:** info@nanprotex.com
- ☎️ **Telefon:** +90 (212) 123 45 67
- 💬 **Form:** contact.html

---

## 📜 Lisans & Telif

**NANPROTEX E-Commerce Platform v1.0**  
© 2025 NANPROTEX. Tüm hakları saklıdır.

---

## 🙌 Teşekkürler

NANPROTEX'i seçtiğiniz için teşekkür ederiz!

**Başarılar! 🚀**

---

**Son Güncelleme:** 2025-01-07  
**Versiyon:** 1.0  
**Durum:** ✅ Production Ready  

