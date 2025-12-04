/**
 * NANPROTEX Cookie Consent Manager
 * Handles cookie consent, preferences, and user choices
 */

class CookieConsentManager {
  constructor() {
    this.CONSENT_KEY = 'nanprotex_cookie_consent';
    this.PREFERENCES_KEY = 'nanprotex_cookie_preferences';
    this.BANNER_SHOWN_KEY = 'nanprotex_banner_shown';

    // Default consent status
    this.defaultConsent = {
      necessary: true, // Always required
      analytics: false,
      marketing: false,
      preferences: false,
    };

    this.init();
  }

  /**
   * Initialize cookie consent system
   */
  init() {
    // Check if user already made a choice
    const storedConsent = localStorage.getItem(this.CONSENT_KEY);

    if (!storedConsent) {
      // Show banner if no consent given
      this.showBanner();
    } else {
      // Apply stored consent
      const consent = JSON.parse(storedConsent);
      this.applyConsent(consent);
    }
  }

  /**
   * Create and display cookie consent banner
   */
  showBanner() {
    // Prevent duplicate banners
    if (document.getElementById('cookie-consent-banner')) {
      return;
    }

    const banner = document.createElement('div');
    banner.id = 'cookie-consent-banner';
    banner.className = 'cookie-consent-banner';
    banner.innerHTML = `
      <div class="cookie-consent-content">
        <div class="cookie-consent-text">
          <h3>🍪 Cookie Kullanımı</h3>
          <p>
            NANPROTEX, deneyimi iyileştirmek ve hizmet sunmak için çerezleri kullanır. 
            <a href="cookies.html" target="_blank">Cookie Politikası</a>'mızı okuyun.
          </p>
        </div>
        
        <div class="cookie-consent-preferences">
          <label class="cookie-checkbox">
            <input type="checkbox" name="necessary" checked disabled />
            <span>Gerekli (Zorunlu)</span>
            <small>Site işlevselliği için</small>
          </label>
          
          <label class="cookie-checkbox">
            <input type="checkbox" name="analytics" />
            <span>Analitik</span>
            <small>Kullanım istatistikleri</small>
          </label>
          
          <label class="cookie-checkbox">
            <input type="checkbox" name="marketing" />
            <span>Pazarlama</span>
            <small>İlgili reklamlar</small>
          </label>
          
          <label class="cookie-checkbox">
            <input type="checkbox" name="preferences" />
            <span>Tercihler</span>
            <small>Kişiselleştirme</small>
          </label>
        </div>

        <div class="cookie-consent-buttons">
          <button class="btn btn-secondary" id="cookie-reject">Reddet</button>
          <button class="btn btn-primary" id="cookie-accept-all">Tümünü Kabul Et</button>
          <button class="btn btn-tertiary" id="cookie-save-preferences">Tercihlerimi Kaydet</button>
        </div>
      </div>
    `;

    // Add banner styles
    this.injectBannerStyles();

    // Add banner to page
    document.body.appendChild(banner);

    // Attach event listeners
    this.attachBannerListeners();

    // Mark banner as shown
    localStorage.setItem(this.BANNER_SHOWN_KEY, 'true');
  }

  /**
   * Inject CSS styles for cookie banner
   */
  injectBannerStyles() {
    if (document.getElementById('cookie-consent-styles')) {
      return;
    }

    const style = document.createElement('style');
    style.id = 'cookie-consent-styles';
    style.textContent = `
      .cookie-consent-banner {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(31, 31, 31, 0.98);
        color: #faf7f5;
        padding: 24px;
        box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
        z-index: 9999;
        animation: slideUp 0.3s ease-out;
        backdrop-filter: blur(10px);
      }

      @keyframes slideUp {
        from {
          transform: translateY(100%);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }

      .cookie-consent-content {
        max-width: 1200px;
        margin: 0 auto;
      }

      .cookie-consent-text h3 {
        margin: 0 0 8px;
        font-size: 18px;
        color: #f1681a;
      }

      .cookie-consent-text p {
        margin: 0 0 16px;
        font-size: 14px;
        line-height: 1.5;
      }

      .cookie-consent-text a {
        color: #ff9b58;
        text-decoration: none;
        border-bottom: 1px solid #ff9b58;
      }

      .cookie-consent-text a:hover {
        text-decoration: underline;
      }

      .cookie-consent-preferences {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 12px;
        margin-bottom: 16px;
      }

      .cookie-checkbox {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 12px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 6px;
        cursor: pointer;
        user-select: none;
        transition: background 0.2s;
      }

      .cookie-checkbox:hover {
        background: rgba(255, 255, 255, 0.15);
      }

      .cookie-checkbox input {
        margin: 0;
        cursor: pointer;
        width: 18px;
        height: 18px;
      }

      .cookie-checkbox span {
        font-weight: 600;
        font-size: 13px;
        color: #ff9b58;
      }

      .cookie-checkbox small {
        font-size: 12px;
        color: #b0a89a;
      }

      .cookie-consent-buttons {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }

      .cookie-consent-buttons .btn {
        padding: 10px 16px;
        font-size: 13px;
        border-radius: 6px;
        border: none;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.2s;
      }

      .btn-primary {
        background: #f1681a;
        color: #fff;
      }

      .btn-primary:hover {
        background: #d35400;
        transform: translateY(-2px);
      }

      .btn-secondary {
        background: transparent;
        color: #ff9b58;
        border: 2px solid #ff9b58;
      }

      .btn-secondary:hover {
        background: #ff9b58;
        color: #1f1f1f;
      }

      .btn-tertiary {
        background: rgba(255, 155, 88, 0.2);
        color: #ff9b58;
      }

      .btn-tertiary:hover {
        background: rgba(255, 155, 88, 0.3);
      }

      @media (max-width: 768px) {
        .cookie-consent-banner {
          padding: 16px;
        }

        .cookie-consent-preferences {
          grid-template-columns: repeat(2, 1fr);
          margin-bottom: 12px;
        }

        .cookie-consent-buttons {
          gap: 8px;
        }

        .cookie-consent-buttons .btn {
          flex: 1;
          min-width: 100px;
          padding: 12px 8px;
          font-size: 12px;
        }
      }

      @media (max-width: 480px) {
        .cookie-consent-banner {
          padding: 12px;
        }

        .cookie-consent-text p {
          font-size: 12px;
        }

        .cookie-consent-preferences {
          grid-template-columns: 1fr;
          gap: 8px;
        }

        .cookie-consent-buttons {
          flex-direction: column;
        }

        .cookie-consent-buttons .btn {
          width: 100%;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /**
   * Attach event listeners to banner buttons
   */
  attachBannerListeners() {
    const acceptAllBtn = document.getElementById('cookie-accept-all');
    const rejectBtn = document.getElementById('cookie-reject');
    const savePreferencesBtn = document.getElementById('cookie-save-preferences');

    if (acceptAllBtn) {
      acceptAllBtn.addEventListener('click', () => this.acceptAll());
    }

    if (rejectBtn) {
      rejectBtn.addEventListener('click', () => this.rejectNonEssential());
    }

    if (savePreferencesBtn) {
      savePreferencesBtn.addEventListener('click', () => this.savePreferences());
    }
  }

  /**
   * Accept all cookies
   */
  acceptAll() {
    const consent = {
      necessary: true,
      analytics: true,
      marketing: true,
      preferences: true,
      timestamp: new Date().toISOString(),
    };

    this.setConsent(consent);
    this.hideBanner();
    this.applyConsent(consent);
  }

  /**
   * Reject non-essential cookies
   */
  rejectNonEssential() {
    const consent = {
      necessary: true,
      analytics: false,
      marketing: false,
      preferences: false,
      timestamp: new Date().toISOString(),
    };

    this.setConsent(consent);
    this.hideBanner();
    this.applyConsent(consent);
  }

  /**
   * Save user preferences from checkboxes
   */
  savePreferences() {
    const checkboxes = document.querySelectorAll('.cookie-checkbox input');
    const consent = {};

    checkboxes.forEach((checkbox) => {
      consent[checkbox.name] = checkbox.checked;
    });

    consent.necessary = true; // Always required
    consent.timestamp = new Date().toISOString();

    this.setConsent(consent);
    this.hideBanner();
    this.applyConsent(consent);
  }

  /**
   * Set consent in localStorage
   */
  setConsent(consent) {
    localStorage.setItem(this.CONSENT_KEY, JSON.stringify(consent));
  }

  /**
   * Get current consent status
   */
  getConsent() {
    const stored = localStorage.getItem(this.CONSENT_KEY);
    return stored ? JSON.parse(stored) : this.defaultConsent;
  }

  /**
   * Apply consent settings (load scripts, cookies, etc.)
   */
  applyConsent(consent) {
    if (consent.analytics) {
      this.loadGoogleAnalytics();
    }

    if (consent.marketing) {
      this.loadMarketingPixels();
    }

    if (consent.preferences) {
      this.loadPreferenceScripts();
    }

    // Always load necessary (no action needed, just for logging)
    console.log('✓ Consent applied:', consent);
  }

  /**
   * Load Google Analytics
   */
  loadGoogleAnalytics() {
    if (window.gtag) {
      return; // Already loaded
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX';
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', 'G-XXXXXXXXXX');

    console.log('📊 Google Analytics loaded');
  }

  /**
   * Load marketing pixels (Facebook Pixel, etc.)
   */
  loadMarketingPixels() {
    if (window.fbq) {
      return; // Already loaded
    }

    // Facebook Pixel
    (function () {
      const f = window.fbq;
      if (!f || !f.callMethod) {
        const n = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        n.push = n;
        n.loaded = !0;
        n.version = '2.0';
        n.queue = [];
        const t = document.createElement('script');
        t.async = !0;
        t.src = 'https://connect.facebook.net/en_US/fbevents.js';
        const s = document.getElementsByTagName('script')[0];
        s.parentNode.insertBefore(t, s);
      } else {
        window.fbq = f;
      }
    })();

    window.fbq('init', 'YOUR_PIXEL_ID');
    window.fbq('track', 'PageView');

    console.log('📢 Marketing pixels loaded');
  }

  /**
   * Load preference scripts
   */
  loadPreferenceScripts() {
    console.log('🎨 Preference scripts loaded');
  }

  /**
   * Hide cookie consent banner
   */
  hideBanner() {
    const banner = document.getElementById('cookie-consent-banner');
    if (banner) {
      banner.style.animation = 'slideDown 0.3s ease-out forwards';
      setTimeout(() => banner.remove(), 300);
    }
  }

  /**
   * Show cookie management preferences
   */
  showPreferences() {
    const consent = this.getConsent();
    console.log('Cookie Preferences:', consent);
    // Could expand this to show a modal or page
  }

  /**
   * Clear all cookies (except necessary)
   */
  clearNonEssentialCookies() {
    document.cookie.split(';').forEach((c) => {
      const cookieName = c.split('=')[0].trim();
      // Don't delete necessary cookies
      if (!['sessionId', 'userId'].includes(cookieName)) {
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      }
    });
    console.log('✓ Non-essential cookies cleared');
  }

  /**
   * Reset consent (useful for testing or user request)
   */
  resetConsent() {
    localStorage.removeItem(this.CONSENT_KEY);
    localStorage.removeItem(this.PREFERENCES_KEY);
    localStorage.removeItem(this.BANNER_SHOWN_KEY);
    this.showBanner();
  }
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.cookieManager = new CookieConsentManager();
  });
} else {
  window.cookieManager = new CookieConsentManager();
}

// Export for module use if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CookieConsentManager;
}
