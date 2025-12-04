# SEO Meta Tags & Structured Data Guide

## Overview
Bu belge, NANPROTEX e-commerce sitesinin tüm sayfalarına eklenecek SEO meta tag'lerini ve structured data'yı belgeler.

## 1. Meta Tags Şablonu (Tüm Sayfalara Eklenecek)

```html
<!-- Temel Meta Tags -->
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="language" content="Turkish" />
<meta name="description" content="[SAYFA AÇIKLAMASI]" />
<meta name="keywords" content="[ANAHTAR KELİMELER]" />
<meta name="author" content="NANPROTEX" />
<meta name="robots" content="index, follow" />
<meta name="revisit-after" content="7 days" />

<!-- Open Graph Meta Tags (Sosyal Medya) -->
<meta property="og:type" content="[website|product|article]" />
<meta property="og:site_name" content="NANPROTEX" />
<meta property="og:title" content="[SAYFA BAŞLIĞI]" />
<meta property="og:description" content="[SAYFA AÇIKLAMASI]" />
<meta property="og:image" content="[OG_IMAGE_URL]" />
<meta property="og:url" content="[SAYFA_URL]" />
<meta property="og:locale" content="tr_TR" />

<!-- Twitter Card Meta Tags -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="[SAYFA BAŞLIĞI]" />
<meta name="twitter:description" content="[SAYFA AÇIKLAMASI]" />
<meta name="twitter:image" content="[TWITTER_IMAGE_URL]" />
<meta name="twitter:site" content="@nanprotex" />

<!-- Canonical URL -->
<link rel="canonical" href="[CANONICAL_URL]" />

<!-- Alternate Hreflang (Çoklu Dil İçin) -->
<link rel="alternate" hreflang="tr" href="https://nanprotex.com/[PAGE]" />
<link rel="alternate" hreflang="en" href="https://en.nanprotex.com/[PAGE]" />
<link rel="alternate" hreflang="x-default" href="https://nanprotex.com/[PAGE]" />

<!-- Additional SEO -->
<meta name="theme-color" content="#f1681a" />
<link rel="icon" type="image/png" href="/favicon.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
```

---

## 2. Sayfa Spesifik Meta Tags

### home.html - Anasayfa

```html
<title>NANPROTEX - Güvenilir Tekstil Ürünleri Online Alışveriş</title>
<meta name="description" content="NANPROTEX'te kaliteli ve dayanıklı tekstil ürünleri keşfedin. 30 yıldır müşteri memnuniyetini ön planda tutuyoruz. Hızlı kargo, güvenli ödeme, kolay iade." />
<meta name="keywords" content="tekstil ürünleri, giyim, tişört, spor kıyafet, online alışveriş, Turkish textiles" />

<meta property="og:type" content="website" />
<meta property="og:title" content="NANPROTEX - Güvenilir Tekstil Ürünleri Online Alışveriş" />
<meta property="og:description" content="Kaliteli tekstil ürünleri en iyi fiyatlarla. Anasayfamızda yeni ürünler, indirimler ve özel teklifler keşfedin." />
<meta property="og:image" content="https://nanprotex.com/images/og-home.jpg" />
<meta property="og:url" content="https://nanprotex.com/home.html" />

<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="NANPROTEX - Online Tekstil Alışveriş" />
<meta name="twitter:description" content="Güvenilir ve kaliteli tekstil ürünleri. 30 yıllık tecrübe." />
```

### products.html - Ürün Listesi

```html
<title>Ürünler - NANPROTEX | Giyim ve Tekstil Ürünleri Kataloğu</title>
<meta name="description" content="NANPROTEX'in geniş ürün kataloğunu keşfedin. Erkek, kadın ve çocuk giyim, tişörtler, şortlar ve daha fazlası. Filtrele, karşılaştır ve satın al." />
<meta name="keywords" content="ürünler, giyim, tekstil, erkek giyim, kadın giyim, çocuk giyim, tişört, şort, çorap" />

<meta property="og:type" content="website" />
<meta property="og:title" content="Ürünler - NANPROTEX Kataloğu" />
<meta property="og:description" content="Geniş ürün yelpazesinden seçim yapın. Tüm kategorilerde indirimli ürünler mevcut." />
<meta property="og:image" content="https://nanprotex.com/images/og-products.jpg" />
<meta property="og:url" content="https://nanprotex.com/products.html" />
```

### Index.html - Ürün Detay Sayfası

```html
<title>Premium Pamuk Tişört - NANPROTEX</title>
<meta name="description" content="Premium Pamuk Tişört - %100 organik pamuk, konforlu tasarım. 248 müşteri yorumu ile 4.8/5 yıldız. Şimdi satın al, 30 gün içinde ücretsiz iade." />
<meta name="keywords" content="pamuk tişört, premium giyim, erkek tişörtü, kaliteli tekstil, organik pamuk" />

<meta property="og:type" content="product" />
<meta property="og:title" content="Premium Pamuk Tişört - NANPROTEX" />
<meta property="og:description" content="Kaliteli pamuk tişört. Uygun fiyata, hızlı kargo. 248 müşteri tarafından 4.8/5 oranında beğenilmiş." />
<meta property="og:image" content="https://nanprotex.com/images/products/tshirt-premium.jpg" />
<meta property="og:url" content="https://nanprotex.com/Index.html" />

<!-- Product Structured Data -->
<script type="application/ld+json">
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "Premium Pamuk Tişört",
  "image": "https://nanprotex.com/images/products/tshirt-premium.jpg",
  "description": "Yüksek kaliteli %100 pamuktan üretilen premium tişört",
  "brand": {
    "@type": "Brand",
    "name": "NANPROTEX"
  },
  "offers": {
    "@type": "Offer",
    "url": "https://nanprotex.com/Index.html",
    "priceCurrency": "TRY",
    "price": "199.99",
    "priceCurrencyExchange": "33",
    "availability": "https://schema.org/InStock"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "248"
  }
}
</script>
```

### cart.html - Alışveriş Sepeti

```html
<title>Alışveriş Sepeti - NANPROTEX</title>
<meta name="description" content="NANPROTEX alışveriş sepetiniz. Ürünleri görüntüleyin, miktarı değiştirin, promo kodu uygulayın ve ödemeye geçin." />
<meta name="keywords" content="sepet, alışveriş, ödeme, kargo, promo kodu" />
<meta name="robots" content="noindex, follow" />

<meta property="og:type" content="website" />
<meta property="og:title" content="Alışveriş Sepeti - NANPROTEX" />
<meta property="og:description" content="Sepetimdeki ürünleri incele ve ödemeye geç." />
```

### contact.html - İletişim Sayfası

```html
<title>İletişim - NANPROTEX | Bize Ulaşın</title>
<meta name="description" content="NANPROTEX ile iletişime geçin. Adresimiz, telefon numaramız, email adresimiz. Sorularınızı yanıtlamak için hazırız. 7/24 müşteri desteği." />
<meta name="keywords" content="iletişim, müşteri desteği, adres, telefon, email, sorular" />

<meta property="og:type" content="website" />
<meta property="og:title" content="İletişim - NANPROTEX" />
<meta property="og:description" content="Bizimle iletişim kurun. Sorularınız, önerileriniz ve şikayetleriniz için." />
```

### account.html - Hesap Sayfası

```html
<title>Hesabım - NANPROTEX | Giriş & Kayıt</title>
<meta name="description" content="NANPROTEX hesabınıza giriş yapın. Siparişlerinizi takip edin, adreslerinizi yönetin ve kişisel bilgilerinizi güncelleyin." />
<meta name="keywords" content="hesap, giriş, kayıt, siparişler, adres yönetimi" />
<meta name="robots" content="noindex, follow" />

<meta property="og:type" content="website" />
<meta property="og:title" content="Hesabım - NANPROTEX" />
```

### privacy.html - Gizlilik Politikası

```html
<title>Gizlilik Politikası - NANPROTEX</title>
<meta name="description" content="NANPROTEX Gizlilik Politikası. Verilerinizin nasıl korunduğunu ve kullanıldığını öğrenin. KVKK uyumlu." />
<meta name="keywords" content="gizlilik, veri koruması, KVKK, veri güvenliği" />

<meta property="og:type" content="website" />
<meta property="og:title" content="Gizlilik Politikası - NANPROTEX" />
```

### terms.html - Kullanım Koşulları

```html
<title>Kullanım Koşulları - NANPROTEX</title>
<meta name="description" content="NANPROTEX Kullanım Koşulları. Alışveriş şartları, ödeme kuralları, kargo ve iade politikası." />
<meta name="keywords" content="kullanım koşulları, şartlar, iade, kargo, ödeme" />

<meta property="og:type" content="website" />
<meta property="og:title" content="Kullanım Koşulları - NANPROTEX" />
```

### cookies.html - Cookie Politikası

```html
<title>Cookie Politikası - NANPROTEX</title>
<meta name="description" content="NANPROTEX Cookie Politikası. Çerezlerin nasıl kullanıldığını, seçimleri nasıl yönettiğinizi öğrenin." />
<meta name="keywords" content="cookies, çerezler, gizlilik, tercihler" />

<meta property="og:type" content="website" />
<meta property="og:title" content="Cookie Politikası - NANPROTEX" />
```

---

## 3. Organization Schema (Tüm Sayfalar)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "NANPROTEX",
  "url": "https://nanprotex.com",
  "logo": "https://nanprotex.com/logo.png",
  "description": "NANPROTEX - 30 yıldır kaliteli ve dayanıklı tekstil ürünleri sunan online alışveriş platformu",
  "sameAs": [
    "https://www.facebook.com/nanprotex",
    "https://www.instagram.com/nanprotex",
    "https://www.linkedin.com/company/nanprotex"
  ],
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "İnönü Caddesi, No: 123",
    "addressLocality": "İstanbul",
    "postalCode": "34000",
    "addressCountry": "TR"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+90-212-123-45-67",
    "contactType": "Customer Service",
    "email": "info@nanprotex.com"
  }
}
</script>
```

---

## 4. BreadcrumbList Schema (Ürün & Alt Sayfalar)

```html
<script type="ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Anasayfa",
      "item": "https://nanprotex.com/home.html"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Ürünler",
      "item": "https://nanprotex.com/products.html"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "Premium Pamuk Tişört",
      "item": "https://nanprotex.com/Index.html"
    }
  ]
}
</script>
```

---

## 5. Local Business Schema (İstanbul)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "NANPROTEX",
  "image": "https://nanprotex.com/logo.png",
  "description": "Tekstil ve giyim ürünleri satış ve dağıtım",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "İnönü Caddesi, No: 123",
    "addressLocality": "İstanbul",
    "addressRegion": "İstanbul",
    "postalCode": "34000",
    "addressCountry": "TR"
  },
  "telephone": "+90-212-123-45-67",
  "url": "https://nanprotex.com",
  "priceRange": "$$",
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    "opens": "09:00",
    "closes": "18:00"
  }
}
</script>
```

---

## 6. Image Alt Text Standards

```html
<!-- Ürün Görselleri -->
<img src="product.jpg" alt="Premium Pamuk Tişört - Erkek S Beden - Siyah" />

<!-- Kategori Görselleri -->
<img src="category-mens.jpg" alt="Erkek Giyim Kategorisi - Tişörtler, Şortlar ve Daha Fazlası" />

<!-- Logo -->
<img src="logo.png" alt="NANPROTEX - Güvenilir Tekstil" />
```

---

## 7. Implementation Checklist

- [ ] Meta descriptions (140-160 karakter) tüm sayfalar
- [ ] Meta keywords (5-7 anahtar kelime) tüm sayfalar
- [ ] Open Graph tags (OG) tüm sayfalar
- [ ] Twitter Card tags tüm sayfalar
- [ ] Canonical URLs tüm sayfalar
- [ ] Organization schema home.html
- [ ] Product schema products.html ve Index.html
- [ ] BreadcrumbList schema alt sayfalar
- [ ] LocalBusiness schema home.html
- [ ] Image alt text tüm görseller
- [ ] Hreflang tags (çoklu dil)
- [ ] robots.txt finalize
- [ ] sitemap.xml güncelle
- [ ] Google Search Console entegrasyonu
- [ ] Bing Webmaster Tools entegrasyonu

---

## 8. Testing Tools

- **Google Search Console**: https://search.google.com/search-console
- **Bing Webmaster Tools**: https://www.bing.com/webmaster
- **Google Mobile-Friendly Test**: https://search.google.com/test/mobile-friendly
- **SEO Meta Tags Checker**: https://www.seobility.net/en/seotester/
- **Schema.org Validator**: https://validator.schema.org/

---

## 9. Local SEO Optimizations

1. **Google My Business**
   - İşletme adı: NANPROTEX
   - Kategori: Perakende Satış (Tekstil)
   - Adres: İnönü Caddesi, No: 123, 34000 İstanbul
   - Telefon: +90-212-123-45-67
   - Website: https://nanprotex.com
   - Saatler: Pzt-Cum 09:00-18:00

2. **Yerel Anahtar Kelimeler**
   - "İstanbul tekstil satış"
   - "Online giyim alışveriş İstanbul"
   - "Türkiye tekstil ürünleri"

---

## 10. International SEO

```html
<!-- Hreflang Tags (Türkçe & İngilizce) -->
<link rel="alternate" hreflang="tr" href="https://nanprotex.com/[page]" />
<link rel="alternate" hreflang="en" href="https://en.nanprotex.com/[page]" />
<link rel="alternate" hreflang="x-default" href="https://nanprotex.com/[page]" />
```

---

**Son Güncelleme:** 2025-01-07
**Versiyon:** 1.0
**Yazar:** NANPROTEX Development Team
