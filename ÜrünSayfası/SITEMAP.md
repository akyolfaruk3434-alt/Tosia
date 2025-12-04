# 🗺️ NANPROTEX Site Haritası

```
NANPROTEX E-COMMERCE PLATFORM
│
├─ 🏠 ANASAYFA (home.html)
│  ├─ Hero Banner
│  ├─ Kategori Kartları
│  │  ├─ Erkek → products.html?category=erkek
│  │  ├─ Kadın → products.html?category=kadin
│  │  ├─ Çocuk → products.html?category=cocuk
│  │  └─ Tümü → products.html
│  ├─ Öne Çıkan Ürünler Grid
│  ├─ Newsletter Signup
│  ├─ Hizmetler (3 Kart)
│  └─ Footer Links
│
├─ 📦 ÜRÜN LİSTESİ (products.html)
│  ├─ Sidebar Filtreler
│  │  ├─ Kategori (Erkek, Kadın, Çocuk)
│  │  ├─ Fiyat Aralığı (Min-Max)
│  │  └─ Beden (XS, S, M, L, XL)
│  ├─ Sıralama Seçenekleri
│  │  ├─ Popüler
│  │  ├─ Yeni Ürünler
│  │  ├─ Fiyat: Düşük → Yüksek
│  │  ├─ Fiyat: Yüksek → Düşük
│  │  └─ En Yüksek Puan
│  ├─ Ürün Grid (3x N)
│  │  └─ Her Ürün Kartı
│  │     ├─ Görsel (Emoji)
│  │     ├─ Ad
│  │     ├─ Fiyatlar
│  │     ├─ Puan/İnceleme
│  │     └─ Sepete Ekle Butonu
│  └─ Pagination
│
├─ 🛒 ÜRÜN DETAY (Index.html)
│  ├─ Ürün Galerisi
│  │  ├─ Ana Görsel
│  │  └─ Thumbnail (4x)
│  ├─ Ürün Bilgileri
│  │  ├─ Adı/Markaı
│  │  ├─ Puan (Yıldız)
│  │  └─ Fiyat (Orijinal + İndirimli)
│  ├─ Seçenekler
│  │  ├─ Renk (5 Buton)
│  │  ├─ Beden (6 Buton: XS-XXL)
│  │  └─ Miktar Seçimi
│  ├─ Aksiyon Butonları
│  │  ├─ Sepete Ekle
│  │  └─ İstek Listesine Ekle
│  ├─ Bilgi Kartları
│  │  ├─ Kargo
│  │  ├─ İade
│  │  └─ Güvenlik
│  ├─ Ürün Özellikleri (Tablo)
│  │  ├─ Material
│  │  ├─ Ağırlık
│  │  ├─ Bedenler
│  │  └─ Bakım
│  └─ Müşteri İncelemeler (3x)
│
├─ 🛍️ SEPET (cart.html)
│  ├─ Sepet Boşsa
│  │  └─ Boş Mesaj + Alışverişe Devam Butonu
│  └─ Sepet Dolu İse
│     ├─ Sepet Tablosu
│     │  ├─ Ürün Listesi
│     │  │  ├─ Görsel
│     │  │  ├─ Ad
│     │  │  ├─ Fiyat
│     │  │  ├─ Miktar Kontrolleri
│     │  │  └─ Kaldır Butonu
│     │  └─ Topla: X Ürün
│     │
│     └─ Sipariş Özeti (Sticky)
│        ├─ Ara Toplam
│        ├─ Vergi (%10)
│        ├─ Kargo (49.99₺)
│        ├─ İndirim (Promo Uygulanırsa)
│        ├─ TOPLAM
│        ├─ Promo Kod Giriş
│        ├─ Ödemeye Devam Butonu
│        └─ Alışverişe Devam Butonu
│
├─ 👤 HESABIM (account.html)
│  ├─ Giriş Değil İse
│  │  ├─ Giriş Formu
│  │  │  ├─ E-posta
│  │  │  ├─ Şifre
│  │  │  ├─ Beni Hatırla
│  │  │  └─ Giriş Yap Butonu
│  │  │
│  │  └─ Kayıt Formu
│  │     ├─ Ad Soyadı
│  │     ├─ E-posta
│  │     ├─ Şifre
│  │     ├─ Telefon
│  │     ├─ Hükümleri Kabul
│  │     └─ Hesap Oluştur Butonu
│  │
│  └─ Giriş Yapılan İse
│     ├─ Hesap Header
│     │  ├─ Hoşgeldin Mesajı
│     │  ├─ E-posta
│     │  └─ Çıkış Yap Butonu
│     │
│     ├─ İstatistikler (3x)
│     │  ├─ Toplam Sipariş
│     │  ├─ İstek Listesi
│     │  └─ Loyalti Puanları
│     │
│     ├─ Son Siparişler
│     │  └─ Sipariş Kartları
│     │     ├─ No
│     │     ├─ Tarih/Tutar
│     │     └─ Durum Badge
│     │
│     ├─ Kayıtlı Adresler
│     │  └─ Adres Kartları
│     │     ├─ Tip Badge (Ev/İş)
│     │     └─ Adres
│     │
│     └─ Hesap Ayarları (4 Buton)
│        ├─ Profili Düzenle
│        ├─ Şifre Değiştir
│        ├─ Bildirimler
│        └─ Verilerimi İndir
│
├─ 📞 İLETİŞİM (contact.html)
│  ├─ İletişim Formu
│  │  ├─ Ad
│  │  ├─ E-posta
│  │  ├─ Telefon
│  │  ├─ Konu (Dropdown)
│  │  ├─ Mesaj
│  │  └─ Gönder/Temizle Butonları
│  │
│  ├─ Şirket Bilgileri (4 Kart)
│  │  ├─ Adres
│  │  ├─ Telefon (2 Numara)
│  │  ├─ E-posta (2 Adres)
│  │  └─ Çalışma Saatleri
│  │
│  ├─ Harita Placeholder
│  │
│  └─ SSS Accordion (6x)
│     ├─ Kargo Süresi
│     ├─ İade Politikası
│     ├─ Ödeme Yöntemleri
│     ├─ Orijinallik
│     ├─ Toplu Siparişler
│     └─ Gizlilik Politikası
│
└─ 🎛️ ADMIN PANELİ (admin.html)
   ├─ Sidebar Menüsü (Solda)
   │  ├─ Logo
   │  ├─ Siteye Dön
   │  ├─ Gösterge Paneli (📈)
   │  ├─ Ürünler (📦)
   │  ├─ Siparişler (🛒)
   │  ├─ Müşteriler (👥)
   │  ├─ Mesajlar (💬)
   │  └─ Analitikler (📊)
   │
   ├─ 📈 GÖSTERGE PANELİ
   │  ├─ 4 Stat Card
   │  │  ├─ Günlük Satış
   │  │  ├─ Aylık Satış
   │  │  ├─ Toplam Siparişler
   │  │  └─ Toplam Müşteriler
   │  │
   │  └─ Son Siparişler Tablosu
   │     ├─ Sipariş #
   │     ├─ Müşteri
   │     ├─ Tarih
   │     ├─ Tutar
   │     └─ Durum
   │
   ├─ 📦 ÜRÜN YÖNETİMİ
   │  ├─ Yeni Ürün Ekleme Formu
   │  │  ├─ Ürün Adı
   │  │  ├─ Kategori
   │  │  ├─ SKU
   │  │  ├─ Açıklama
   │  │  ├─ Fiyatlar (Orijinal + Satış)
   │  │  ├─ Stok
   │  │  ├─ Puan
   │  │  └─ Ekle/Temizle Butonları
   │  │
   │  └─ Ürün Listesi Tablosu
   │     ├─ Ürün Adı
   │     ├─ Kategori
   │     ├─ Fiyat
   │     ├─ Stok
   │     └─ Düzenle/Sil Butonları
   │
   ├─ 🛒 SİPARİŞ YÖNETİMİ
   │  └─ Siparişler Tablosu
   │     ├─ Sipariş No
   │     ├─ Müşteri
   │     ├─ E-posta
   │     ├─ Tutar
   │     ├─ Durum Badge
   │     ├─ Tarih
   │     └─ Düzenle Butonu
   │
   ├─ 👥 MÜŞTERİ YÖNETİMİ
   │  └─ Müşteri Listesi Tablosu
   │     ├─ Ad
   │     ├─ E-posta
   │     ├─ Telefon
   │     ├─ Sipariş Sayısı
   │     ├─ Toplam Harcama
   │     └─ Kayıt Tarihi
   │
   ├─ 💬 MESAJ YÖNETİMİ
   │  └─ Gelen Mesajlar
   │     ├─ Gönderici Adı
   │     ├─ Konu
   │     ├─ E-posta
   │     ├─ Tarih
   │     └─ Mesaj İçeriği
   │
   └─ 📊 ANALİTİKLER
      ├─ 4 Stat Card
      │  ├─ Aylık Ziyaretçi
      │  ├─ Dönüşüm Oranı
      │  ├─ Ortalama Sipariş Tutarı
      │  └─ Müşteri Memnuniyeti
      │
      └─ En Popüler Ürünler Tablosu
         ├─ Ürün
         ├─ Satış Sayısı
         ├─ Gelir
         └─ Puan
```

---

## 🔀 Navigasyon Akışları

### Müşteri Akışı
```
home.html
  ↓ (Kategoriye Tıkla)
products.html
  ↓ (Ürüne Tıkla - Manual URL)
Index.html
  ↓ (Sepete Ekle)
cart.html
  ↓ (Ödemeye Devam)
account.html (Giriş)
  ↓ (Başarılı Giriş)
account.html (Gösterge Paneli)
```

### Admin Akışı
```
admin.html
  ├─ Gösterge Paneli → Sidebar menüsü
  ├─ Ürün Yönetimi → Ürün CRUD
  ├─ Siparişler → Sipariş Listesi
  ├─ Müşteriler → Müşteri Listesi
  ├─ Mesajlar → Gelen Mesajlar
  └─ Analitikler → İstatistikler
```

### İletişim Akışı
```
Herhangi Sayfa → contact.html (Footer link)
  ↓ (Form Doldur)
contact.html (Mesaj Gönder)
  ↓ (localStorage Kayıt)
admin.html → Mesajlar bölümü
```

---

## 📊 Data Flow (localStorage)

```
ANASAYFA
  ├─ cart (Okuma)
  └─ cartBadge (Güncelleme)

ÜRÜN LİSTESİ
  └─ cart (Yazma: Sepete Ekle)

ÜRÜN DETAY
  ├─ productData (Okuma)
  ├─ productColors (Okuma)
  ├─ productSizes (Okuma)
  └─ cart (Yazma: Sepete Ekle)

SEPET
  ├─ cart (Okuma/Yazma)
  └─ promoDiscount (Yazma: Promo Kod)

HESABIM
  ├─ currentUser (Yazma: Giriş/Kayıt)
  ├─ currentUser (Okuma: Gösterge Paneli)
  └─ cart (Okuma: Sepet Badge)

İLETİŞİM
  └─ contactMessages (Yazma: Form Gönder)

ADMIN PANEL
  ├─ adminProducts (CRUD)
  ├─ contactMessages (Okuma)
  ├─ currentUser (Okuma)
  └─ cart (Okuma)
```

---

## 🎯 URL Yapısı

| Sayfa | URL | Açıklama |
|-------|-----|---------|
| Anasayfa | `home.html` | Ziyaretçi giriş noktası |
| Ürünler (Tümü) | `products.html` | Tüm ürünler |
| Ürünler (Erkek) | `products.html?category=erkek` | Erkek kategorisi |
| Ürünler (Kadın) | `products.html?category=kadin` | Kadın kategorisi |
| Ürünler (Çocuk) | `products.html?category=cocuk` | Çocuk kategorisi |
| Ürün Detay | `Index.html` | Ürün detayları |
| Sepet | `cart.html` | Alışveriş sepeti |
| Hesabım | `account.html` | Giriş/Kayıt/Gösterge paneli |
| İletişim | `contact.html` | İletişim formu |
| Admin | `admin.html` | Yönetim paneli |

---

## 📱 Responsive Breakpoints

```
Desktop:  1024px+
  ├─ 3 kolon product grid
  ├─ Sidebar visible
  ├─ Full search bar
  └─ Horizontal nav

Tablet:   620px - 1023px
  ├─ 2 kolon product grid
  ├─ Sidebar hidden (mobile'da gösterilir)
  ├─ Search bar visible
  └─ Horizontal nav

Mobile:   < 620px
  ├─ 1 kolon product grid
  ├─ Hamburger menu
  ├─ Search bar hidden
  └─ Full-width elements
```

---

## ✅ Tamamlama Kontrol Listesi

- ✅ 7 Ana Sayfa Oluşturuldu
- ✅ Header/Footer Ortak Tasarımı
- ✅ Responsive Tasarım (3 Breakpoint)
- ✅ Hamburger Mobile Menu
- ✅ localStorage Veri Saklama
- ✅ Ürün Filtreleme/Sıralama
- ✅ Sepet Yönetimi
- ✅ Promo Kod Sistemi
- ✅ Giriş/Kayıt Sistemi
- ✅ İletişim Formu
- ✅ Admin Paneli (CRUD)
- ✅ Analitikler Paneli
- ✅ Tüm Linkler Çalışıyor
- ✅ Form Validasyonu
- ✅ Hata Mesajları

---

**Başarılar! NANPROTEX tam olarak çalışır! 🚀**
