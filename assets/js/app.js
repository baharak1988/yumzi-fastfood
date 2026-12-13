(function (global) {
  'use strict';

  var C = global.YUMZI_CATALOG;
  if (!C) return;

  var STORAGE_CART = 'yumzi_cart_v1';
  var STORAGE_ORDERS = 'yumzi_orders_v1';
  var STORAGE_REVIEWS = 'yumzi_reviews_v1';

  var FALLBACK_FOOD_IMG =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDL7Nt2O6p29Yb-L5m_k8Pq44Igb3mfiFZlrb35DLCjpvFrsfJ-TpdzwZ-1c76e3qIPR8P_nVUUs1jJY7ZFdAnbGQ8Qa5R6BiZmUwEiCpY4kMKJ7A-s7mhoswDu0XfWXbKZU91ShDG0VPSyeJGEdhjZT6XKii88BHEFklxLJJuVK7mtAxKaaAFHVMom4vCGpUXkX2wVqzzCxGRhjsS-fPp8V78caQMPBd4Xg6IS8gY';

  var DEFAULT_CART_SEED = [
    {
      key: 'golden-wagyu-burger',
      productId: 'golden-wagyu-burger',
      name: 'برگر گلدن واگیو',
      subtitle: 'نان زغالی طلایی · پنیر گودا کهنه و سس ترافل',
      image: FALLBACK_FOOD_IMG,
      unitPrice: 485000,
      quantity: 1
    },
    {
      key: 'cyber-blueberry-elixir',
      productId: 'cyber-blueberry-elixir',
      name: 'اکسیر بلوبری یامزی',
      subtitle: '۳۵۰ میلی‌لیتر · عصاره بلوبری و شکوفه پرتقال',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDSmJI84ZZl2gKZ-zkMYFm1baPq_QiRZ1Ud6cPE0I2ecA-L-5NaHF_SWMgowc0AeQ1d9hFOuLmuSmDDuHIWih-NGaqYfi9gz2wGOPbLDHOAMEMz02dWzJSSf-JcO71F25DoBodqloj4SwwKaktD9ABkbATmf3tdFHsClaRt1amp0pgDACBiJ1AvrPYOm7MWIqe5kft-2-7bMGdGATkEuSPhwglBKCT9F0BeW5sFZBI',
      unitPrice: 175000,
      quantity: 2
    }
  ];

  function loadStorage(key, fallbackValue) {
    try {
      var raw = global.localStorage.getItem(key);
      if (raw === null) return fallbackValue;
      return JSON.parse(raw);
    } catch (e) {
      return fallbackValue;
    }
  }

  function saveStorage(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function initCart() {
    try {
      var raw = global.localStorage.getItem(STORAGE_CART);
      if (raw === null) {
        saveStorage(STORAGE_CART, DEFAULT_CART_SEED);
        return DEFAULT_CART_SEED.slice();
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return DEFAULT_CART_SEED.slice();
    }
  }

  var state = {
    cart: initCart(),
    orders: loadStorage(STORAGE_ORDERS, []),
    reviewsByProduct: loadStorage(STORAGE_REVIEWS, C.INITIAL_REVIEWS || {}),
    botMessages: [
      {
        from: 'bot',
        text: 'سلام! به ربات سفارش آنلاین یامزی خوش آمدید. چطور می‌توانیم کمکتان کنیم؟ 🍔'
      }
    ],
    mobileMenuOpen: false,
    profileOpen: false,
    telegramOpen: false,
    onCartChange: []
  };

  function getCartCount() {
    return state.cart.reduce(function (sum, item) {
      return sum + Number(item.quantity || 0);
    }, 0);
  }

  function getCartSubtotal() {
    return state.cart.reduce(function (sum, item) {
      return sum + Number(item.unitPrice || 0) * Number(item.quantity || 0);
    }, 0);
  }

  function notifyCartListeners() {
    updateCartBadges();
    state.onCartChange.forEach(function (fn) {
      try {
        fn();
      } catch (e) {
        // ignore listener failure
      }
    });
  }

  function updateCartBadges() {
    var count = getCartCount();
    var badges = document.querySelectorAll('[data-cart-badge]');
    badges.forEach(function (el) {
      if (count > 0) {
        el.textContent = C.toPersianDigits(count);
        el.classList.remove('hidden');
        el.classList.add('flex');
      } else {
        el.textContent = '';
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
    });
  }

  function addToCart(product, options) {
    if (!product) return;
    options = options || {};
    var selectedOption = options.selectedOption;
    var selectedAddons = Array.isArray(options.selectedAddons) ? options.selectedAddons : [];
    var unitPrice = options.unitPriceOverride !== undefined ? options.unitPriceOverride : product.price;

    var keyParts = [product.id, selectedOption || '', selectedAddons.join(',')].filter(Boolean);
    var key = keyParts.join('::');

    var customSubtitleParts = [];
    if (selectedOption) customSubtitleParts.push(selectedOption);
    if (selectedAddons.length > 0) customSubtitleParts.push(selectedAddons.join('، '));
    var finalSubtitle = customSubtitleParts.length > 0 ? customSubtitleParts.join(' · ') : product.subtitle;

    var existing = state.cart.find(function (item) {
      return item.key === key;
    });
    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({
        key: key,
        productId: product.id,
        name: product.name,
        subtitle: finalSubtitle,
        image: product.image,
        unitPrice: unitPrice,
        quantity: 1
      });
    }
    saveStorage(STORAGE_CART, state.cart);
    notifyCartListeners();
    showToast('«' + product.name + '» به سبد خرید اضافه شد.');
  }

  function updateCartQty(key, delta) {
    state.cart = state.cart
      .map(function (item) {
        if (item.key !== key) return item;
        return Object.assign({}, item, { quantity: item.quantity + delta });
      })
      .filter(function (item) {
        return item.quantity > 0;
      });
    saveStorage(STORAGE_CART, state.cart);
    notifyCartListeners();
  }

  function removeFromCart(key) {
    state.cart = state.cart.filter(function (item) {
      return item.key !== key;
    });
    saveStorage(STORAGE_CART, state.cart);
    notifyCartListeners();
  }

  function placeOrder(payload) {
    var orderId = 'YM-' + Math.floor(100000 + Math.random() * 900000);
    var order = {
      id: orderId,
      date: 'هم‌اکنون',
      status: 'در حال آماده‌سازی در آشپزخانه مدرن یامزی',
      items: payload.items.slice(),
      total: payload.total,
      deliveryMethod: payload.deliveryMethod,
      branch: payload.branch,
      paymentMethod: payload.paymentMethod,
      recipientName: payload.recipientName,
      recipientPhone: payload.recipientPhone,
      address: payload.address
    };
    state.orders.unshift(order);
    saveStorage(STORAGE_ORDERS, state.orders);
    state.cart = [];
    saveStorage(STORAGE_CART, state.cart);
    notifyCartListeners();
    return order;
  }

  function addProductReview(productId, review) {
    var newRev = {
      id: 'rev-' + Date.now(),
      author: review.author,
      initial: (review.author || 'ک').trim().charAt(0) || 'ک',
      date: 'لحظاتی پیش',
      rating: review.rating,
      comment: review.comment
    };
    var existing = Array.isArray(state.reviewsByProduct[productId])
      ? state.reviewsByProduct[productId]
      : (C.INITIAL_REVIEWS[productId] || []).slice();
    state.reviewsByProduct[productId] = [newRev].concat(existing);
    saveStorage(STORAGE_REVIEWS, state.reviewsByProduct);
    showToast('دیدگاه ارزشمند شما با موفقیت ثبت شد.');
    return state.reviewsByProduct[productId];
  }

  var uidCounter = 1;
  function renderBrandLogo(opts) {
    opts = opts || {};
    var size = opts.size || 'md';
    var variant = opts.variant || 'full';
    var showSubtitle = Boolean(opts.showSubtitle);
    var extraClass = opts.className || '';
    var uid = 'y' + uidCounter++;

    var iconSizes =
      size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8 sm:w-10 sm:h-10';
    var textSizes =
      size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl sm:text-2xl';

    var goldGradId = 'yumzi-gold-' + uid;
    var goldBrightId = 'yumzi-bright-' + uid;
    var darkCoreId = 'yumzi-dark-' + uid;

    var wordmarkHtml = '';
    if (variant === 'full') {
      wordmarkHtml =
        '<span class="flex flex-col leading-none text-left">' +
        '<span class="' +
        textSizes +
        ' font-extrabold tracking-[0.12em] bg-gradient-to-b from-[#fff2c6] via-[#ffd278] to-[#f0b209] bg-clip-text text-transparent" style="font-family: \'Plus Jakarta Sans\', sans-serif">YUMZI</span>' +
        (showSubtitle
          ? '<span class="block text-[10px] sm:text-[11px] font-medium tracking-normal text-[#d4c5ac]/90 mt-1 text-right" dir="rtl" style="font-family: \'Vazirmatn\', system-ui, sans-serif">فست فود یامزی</span>'
          : '') +
        '</span>';
    }

    return (
      '<span class="inline-flex items-center gap-2 sm:gap-2.5 select-none ' +
      extraClass +
      '" dir="ltr">' +
      '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" class="' +
      iconSizes +
      ' shrink-0 drop-shadow-[0_4px_14px_rgba(240,178,9,0.28)]" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' +
      goldGradId +
      '" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="#FFE8A3" />' +
      '<stop offset="42%" stop-color="#FFD278" />' +
      '<stop offset="78%" stop-color="#F0B209" />' +
      '<stop offset="100%" stop-color="#B87D00" />' +
      '</linearGradient>' +
      '<linearGradient id="' +
      goldBrightId +
      '" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="#FFF4CC" />' +
      '<stop offset="50%" stop-color="#F0B209" />' +
      '<stop offset="100%" stop-color="#C98A00" />' +
      '</linearGradient>' +
      '<linearGradient id="' +
      darkCoreId +
      '" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0%" stop-color="#1B1D1D" />' +
      '<stop offset="100%" stop-color="#090A0A" />' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="M21 5H43L59 21V43L43 59H21L5 43V21L21 5Z" fill="url(#' +
      darkCoreId +
      ')" stroke="url(#' +
      goldGradId +
      ')" stroke-width="2.4" />' +
      '<path d="M22.5 9.5H41.5L54.5 22.5V41.5L41.5 54.5H22.5L9.5 41.5V22.5L22.5 9.5Z" stroke="#F0B209" stroke-opacity="0.22" stroke-width="1" />' +
      '<path d="M21.5 21.5C24.5 16.2 39.5 16.2 42.5 21.5H21.5Z" fill="url(#' +
      goldBrightId +
      ')" />' +
      '<path d="M17.5 24.5H25.2L32 34.4L38.8 24.5H46.5L35.6 39.4V50.5H28.4V39.4L17.5 24.5Z" fill="url(#' +
      goldGradId +
      ')" />' +
      '<path d="M32 12.2L33.7 15.2H30.3L32 12.2Z" fill="#FFF2C2" />' +
      '</svg>' +
      wordmarkHtml +
      '</span>'
    );
  }

  function showToast(text, type) {
    type = type || 'success';
    var container = document.getElementById('yumzi-toast-container');
    if (!container) return;

    var el = document.createElement('div');
    el.className =
      'pointer-events-auto glass-panel-gold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm text-[#e2e2e2] border border-[#f0b209]/35 animate-fade-up';
    el.innerHTML =
      '<span class="material-symbols-outlined material-symbols-filled text-[#f0b209] text-lg shrink-0">' +
      (type === 'info' ? 'info' : 'check_circle') +
      '</span>' +
      '<span class="leading-snug">' +
      C.escapeHtml(text) +
      '</span>';
    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function renderNavbar(activePage) {
    var root = document.getElementById('yumzi-navbar');
    if (!root) return;

    var navItems = [
      { id: 'home', label: 'خانه', href: './index.html' },
      { id: 'products', label: 'منوی غذا', href: './products.html' },
      { id: 'offers', label: 'پیشنهادهای ویژه', href: './offers.html' },
      { id: 'about', label: 'درباره ما', href: './about.html' },
      { id: 'contact', label: 'تماس با ما', href: './contact.html' }
    ];

    var count = getCartCount();

    var desktopLinksHtml = navItems
      .map(function (item) {
        var isActive = activePage === item.id || (item.id === 'products' && activePage === 'product');
        return (
          '<a href="' +
          item.href +
          '" class="whitespace-nowrap shrink-0 transition-colors pb-1 border-b-2 ' +
          (isActive
            ? 'text-[#ffd278] font-bold border-[#ffd278]'
            : 'text-[#d4c5ac] border-transparent hover:text-[#e2e2e2]') +
          '">' +
          item.label +
          '</a>'
        );
      })
      .join('');

    var mobileLinksHtml = navItems
      .map(function (item) {
        var isActive = activePage === item.id || (item.id === 'products' && activePage === 'product');
        return (
          '<a href="' +
          item.href +
          '" class="w-full text-right px-4 py-3 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ' +
          (isActive
            ? 'bg-[#f0b209]/15 text-[#ffd278] font-bold border border-[#f0b209]/30'
            : 'text-[#d4c5ac] hover:bg-[#1e2020] hover:text-[#e2e2e2]') +
          '">' +
          '<span>' +
          item.label +
          '</span>' +
          '<span class="material-symbols-outlined text-base">chevron_left</span>' +
          '</a>'
        );
      })
      .join('');

    var navPositionClass =
      activePage === 'home'
        ? 'fixed top-0 left-0 right-0 bg-[#0b0d0d]/55 border-white/10'
        : 'sticky top-0 bg-[#121414]/80 border-[#504533]/25';

    root.innerHTML =
      '<header class="' +
      navPositionClass +
      ' w-full z-50 backdrop-blur-md border-b shadow-lg transition-colors duration-300">' +
      '<div class="flex justify-between items-center w-full px-4 sm:px-6 py-3 sm:py-3.5 max-w-7xl mx-auto gap-2 sm:gap-4 md:gap-8">' +
      '<a href="./index.html" aria-label="صفحه اصلی یامزی" class="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd278] rounded-xl px-1 py-0.5 hover:opacity-95 transition-opacity">' +
      renderBrandLogo({ size: 'md', variant: 'full', showSubtitle: true }) +
      '</a>' +
      '<nav class="hidden md:flex items-center gap-7 text-sm font-medium">' +
      desktopLinksHtml +
      '</nav>' +
      '<div class="flex items-center gap-1.5 sm:gap-2.5 shrink-0">' +
      '<a href="./cart.html" aria-label="سبد خرید" class="relative p-2.5 rounded-full transition-colors ' +
      (activePage === 'cart'
        ? 'text-[#ffd278] bg-[#282a2b]'
        : 'text-[#d4c5ac] hover:text-[#ffd278] hover:bg-[#1e2020]') +
      '">' +
      '<span class="material-symbols-outlined text-[22px]">shopping_bag</span>' +
      '<span data-cart-badge class="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 bg-[#f0b209] text-[#261900] text-[11px] font-bold rounded-full items-center justify-center tabular-nums shadow ' +
      (count > 0 ? 'flex' : 'hidden') +
      '">' +
      (count > 0 ? C.toPersianDigits(count) : '') +
      '</span>' +
      '</a>' +
      '<button type="button" id="yumzi-profile-btn" aria-label="حساب کاربری" class="p-2.5 rounded-full text-[#d4c5ac] hover:text-[#ffd278] hover:bg-[#1e2020] transition-colors cursor-pointer">' +
      '<span class="material-symbols-outlined text-[22px]">person</span>' +
      '</button>' +
      '<a href="./order.html" class="hidden sm:inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap shrink-0 transition-all shadow-md ' +
      (activePage === 'order'
        ? 'bg-[#ffd278] text-[#261900]'
        : 'bg-[#f0b209] text-[#402d00] hover:brightness-110') +
      '"><span>سفارش آنلاین</span></a>' +
      '<button type="button" id="yumzi-mobile-toggle" aria-label="منوی موبایل" aria-expanded="false" class="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#1e2020] border border-[#504533]/45 text-[#ffd278] hover:bg-[#282a2b] transition-colors cursor-pointer shrink-0">' +
      '<svg id="yumzi-hamburger-icon" viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>' +
      '<svg id="yumzi-close-icon" viewBox="0 0 24 24" class="w-5 h-5 hidden" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12" /></svg>' +
      '</button>' +
      '</div>' +
      '</div>' +
      '<div id="yumzi-mobile-drawer" class="hidden md:hidden border-t border-[#504533]/25 bg-[#121414]/95 backdrop-blur-xl px-6 py-4 space-y-2">' +
      mobileLinksHtml +
      '<a href="./order.html" class="w-full mt-2 py-3 px-4 rounded-xl bg-[#f0b209] text-[#261900] font-bold text-sm flex items-center justify-center gap-2">' +
      '<span class="material-symbols-outlined text-base material-symbols-filled">shopping_bag</span>' +
      '<span>سفارش آنلاین سریع</span>' +
      '</a>' +
      '</div>' +
      '</header>';

    var mobileBtn = document.getElementById('yumzi-mobile-toggle');
    var drawer = document.getElementById('yumzi-mobile-drawer');
    var hamburgerIcon = document.getElementById('yumzi-hamburger-icon');
    var closeIcon = document.getElementById('yumzi-close-icon');

    if (mobileBtn && drawer) {
      mobileBtn.addEventListener('click', function () {
        state.mobileMenuOpen = !state.mobileMenuOpen;
        drawer.classList.toggle('hidden', !state.mobileMenuOpen);
        hamburgerIcon.classList.toggle('hidden', state.mobileMenuOpen);
        closeIcon.classList.toggle('hidden', !state.mobileMenuOpen);
        mobileBtn.setAttribute('aria-expanded', state.mobileMenuOpen ? 'true' : 'false');
        mobileBtn.setAttribute('aria-label', state.mobileMenuOpen ? 'بستن منو' : 'منوی موبایل');
      });
    }

    var profileBtn = document.getElementById('yumzi-profile-btn');
    if (profileBtn) {
      profileBtn.addEventListener('click', openProfileModal);
    }
  }

  function renderFooter() {
    var root = document.getElementById('yumzi-footer');
    if (!root) return;

    root.innerHTML =
      '<footer class="w-full bg-[#0c0f0f] border-t border-[#504533]/25 mt-auto">' +
      '<div class="w-full px-4 sm:px-6 py-10 max-w-7xl mx-auto">' +
      '<div class="flex flex-col md:flex-row justify-between items-center gap-6">' +
      '<div class="flex flex-col items-center md:items-start">' +
      '<a href="./index.html" aria-label="صفحه اصلی یامزی" class="flex items-center gap-2.5 hover:opacity-95 transition-opacity">' +
      renderBrandLogo({ size: 'sm', variant: 'full' }) +
      '<span class="text-xs text-[#d4c5ac] font-normal">/ یامزی</span>' +
      '</a>' +
      '</div>' +
      '<div class="flex flex-nowrap justify-center items-center gap-3 sm:gap-6 text-[11px] sm:text-xs font-medium text-[#d4c5ac] w-full md:w-auto">' +
      '<button type="button" id="yumzi-footer-privacy" class="hover:text-[#ffd278] transition-colors cursor-pointer whitespace-nowrap">حریم خصوصی</button>' +
      '<button type="button" id="yumzi-footer-terms" class="hover:text-[#ffd278] transition-colors cursor-pointer whitespace-nowrap">قوانین و مقررات</button>' +
      '<a href="./about.html" class="hover:text-[#ffd278] transition-colors whitespace-nowrap">درباره یامزی</a>' +
      '<a href="./contact.html" class="hover:text-[#ffd278] transition-colors whitespace-nowrap">تماس با ما</a>' +
      '</div>' +
      '<div class="flex items-center gap-3 text-[#d4c5ac]">' +
      '<button type="button" id="yumzi-footer-ig" aria-label="Instagram" class="w-10 h-10 rounded-full glass-panel flex items-center justify-center hover:text-[#ffd278] hover:bg-[#38393a] transition-all cursor-pointer">' +
      '<span class="material-symbols-outlined text-base">photo_camera</span>' +
      '</button>' +
      '<button type="button" id="yumzi-footer-tg" aria-label="Telegram" class="w-10 h-10 rounded-full glass-panel flex items-center justify-center hover:text-[#ffd278] hover:bg-[#38393a] transition-all cursor-pointer">' +
      '<span class="material-symbols-outlined text-base">send</span>' +
      '</button>' +
      '<a href="./offers.html" aria-label="Special Offers" class="w-10 h-10 rounded-full glass-panel flex items-center justify-center hover:text-[#ffd278] hover:bg-[#38393a] transition-all">' +
      '<span class="material-symbols-outlined text-base">smart_display</span>' +
      '</a>' +
      '</div>' +
      '</div>' +
      '<div class="border-t border-[#504533]/20 mt-8 pt-6 text-center">' +
      '<p class="text-xs text-[#d4c5ac] leading-relaxed">© ۲۰۲۵ یامزی. تمامی حقوق محفوظ است. گاسترونومی لوکس و فناوری پخت پیشرفته.</p>' +
      '</div>' +
      '</div>' +
      '</footer>';

    var privacyBtn = document.getElementById('yumzi-footer-privacy');
    var termsBtn = document.getElementById('yumzi-footer-terms');
    var igBtn = document.getElementById('yumzi-footer-ig');
    var tgBtn = document.getElementById('yumzi-footer-tg');

    if (privacyBtn) {
      privacyBtn.addEventListener('click', function () {
        showToast('سیاست حفظ حریم خصوصی یامزی: اطلاعات شما با بالاترین استاندارد امنیتی محافظت می‌شود.', 'info');
      });
    }
    if (termsBtn) {
      termsBtn.addEventListener('click', function () {
        showToast('تمامی سفارشات یامزی مشمول ضمانت کیفیت ۱۰۰٪ و ارسال سریع هستند.', 'info');
      });
    }
    if (igBtn) {
      igBtn.addEventListener('click', function () {
        showToast('صفحه رسمی اینستاگرام یامزی: @yumzi.luxury', 'info');
      });
    }
    if (tgBtn) {
      tgBtn.addEventListener('click', openTelegramModal);
    }
  }

  function ensureOverlaysRoot() {
    var root = document.getElementById('yumzi-overlays');
    if (!root) {
      root = document.createElement('div');
      root.id = 'yumzi-overlays';
      document.body.appendChild(root);
    }

    root.innerHTML =
      '<div id="yumzi-toast-container" class="fixed bottom-6 left-6 z-[70] flex flex-col gap-2 max-w-sm pointer-events-none"></div>' +
      '<div id="yumzi-profile-modal" class="hidden fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm items-center justify-center p-4"></div>' +
      '<div id="yumzi-telegram-modal" class="hidden fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm items-center justify-center p-4"></div>';
  }

  function openProfileModal() {
    var modal = document.getElementById('yumzi-profile-modal');
    if (!modal) return;
    state.profileOpen = true;

    var orders = state.orders || [];
    var ordersHtml = '';
    if (orders.length === 0) {
      ordersHtml =
        '<div class="bg-[#1a1c1c] border border-[#504533]/25 rounded-xl p-5 text-center space-y-3">' +
        '<p class="text-sm text-[#d4c5ac]">هنوز سفارشی در این نشست ثبت نشده است.</p>' +
        '<a href="./order.html" class="inline-block px-5 py-2 rounded-full bg-[#f0b209] text-[#261900] text-xs font-bold">شروع سفارش آنلاین</a>' +
        '</div>';
    } else {
      ordersHtml =
        '<div class="space-y-2.5">' +
        orders
          .map(function (ord) {
            var count = (ord.items || []).reduce(function (s, i) {
              return s + Number(i.quantity || 0);
            }, 0);
            return (
              '<div class="bg-[#1a1c1c] border border-[#504533]/30 rounded-xl p-4 space-y-2">' +
              '<div class="flex justify-between items-center">' +
              '<span class="font-bold text-sm text-[#ffd278] tabular-nums">' +
              C.escapeHtml(ord.id) +
              '</span>' +
              '<span class="text-xs text-[#d4c5ac]">' +
              C.escapeHtml(ord.date) +
              '</span>' +
              '</div>' +
              '<p class="text-xs text-[#d4c5ac]">' +
              C.escapeHtml(ord.status) +
              '</p>' +
              '<div class="flex justify-between items-center pt-2 border-t border-[#504533]/20 text-xs">' +
              '<span class="text-[#d4c5ac]">' +
              C.toPersianDigits(count) +
              ' آیتم · ' +
              C.escapeHtml(ord.branch) +
              '</span>' +
              '<span class="font-bold text-[#e2e2e2] tabular-nums">' +
              C.formatPrice(ord.total) +
              ' تومان</span>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    }

    modal.innerHTML =
      '<div class="glass-panel-gold rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto" data-modal-card>' +
      '<div class="flex items-center justify-between border-b border-[#504533]/30 pb-4">' +
      '<div class="flex items-center gap-3">' +
      renderBrandLogo({ size: 'md', variant: 'mark' }) +
      '<div>' +
      '<h3 class="font-bold text-base text-[#e2e2e2]">حساب کاربری VIP یامزی</h3>' +
      '<span class="text-xs text-[#ffd278]">عضو طلایی باشگاه مشتریان</span>' +
      '</div>' +
      '</div>' +
      '<button type="button" data-close-profile class="p-2 rounded-lg text-[#d4c5ac] hover:text-[#e2e2e2] hover:bg-[#282a2b] cursor-pointer" aria-label="بستن">' +
      '<span class="material-symbols-outlined">close</span>' +
      '</button>' +
      '</div>' +
      '<div class="grid grid-cols-2 gap-3 text-center">' +
      '<div class="bg-[#1a1c1c] border border-[#504533]/30 rounded-xl p-3">' +
      '<div class="text-lg font-bold text-[#ffd278] tabular-nums">' +
      C.toPersianDigits(orders.length) +
      '</div>' +
      '<div class="text-xs text-[#d4c5ac]">سفارش‌های ثبت‌شده</div>' +
      '</div>' +
      '<div class="bg-[#1a1c1c] border border-[#504533]/30 rounded-xl p-3">' +
      '<div class="text-lg font-bold text-[#ffd278] tabular-nums">' +
      C.toPersianDigits(1250 + orders.length * 150) +
      '</div>' +
      '<div class="text-xs text-[#d4c5ac]">امتیاز کلاب یامزی</div>' +
      '</div>' +
      '</div>' +
      '<div class="space-y-3">' +
      '<h4 class="font-bold text-sm text-[#e2e2e2]">سفارش‌های اخیر شما</h4>' +
      ordersHtml +
      '</div>' +
      '</div>';

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    modal.onclick = function (e) {
      if (e.target === modal) closeProfileModal();
    };
    var closeBtn = modal.querySelector('[data-close-profile]');
    if (closeBtn) closeBtn.addEventListener('click', closeProfileModal);
  }

  function closeProfileModal() {
    var modal = document.getElementById('yumzi-profile-modal');
    if (!modal) return;
    state.profileOpen = false;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function renderTelegramMessages() {
    var box = document.getElementById('yumzi-tg-messages');
    if (!box) return;
    box.innerHTML = state.botMessages
      .map(function (msg) {
        return (
          '<div class="p-3 rounded-xl text-xs leading-relaxed max-w-[85%] ' +
          (msg.from === 'bot'
            ? 'bg-[#1e2020] text-[#e2e2e2] self-start'
            : 'bg-[#f0b209]/20 text-[#ffd278] mr-auto text-left') +
          '">' +
          C.escapeHtml(msg.text) +
          '</div>'
        );
      })
      .join('');
    box.scrollTop = box.scrollHeight;
  }

  function openTelegramModal() {
    var modal = document.getElementById('yumzi-telegram-modal');
    if (!modal) return;
    state.telegramOpen = true;

    modal.innerHTML =
      '<div class="glass-panel-gold rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl" data-modal-card>' +
      '<div class="flex items-center justify-between border-b border-[#504533]/30 pb-3">' +
      '<div class="flex items-center gap-3">' +
      renderBrandLogo({ size: 'md', variant: 'mark' }) +
      '<div>' +
      '<h3 class="font-bold text-sm text-[#e2e2e2]">ربات سفارش آنلاین یامزی (@yumzi_bot)</h3>' +
      '<span class="text-xs text-[#ffd278]">پاسخگویی هوشمند و آنی</span>' +
      '</div>' +
      '</div>' +
      '<button type="button" data-close-tg class="p-1.5 rounded-lg text-[#d4c5ac] hover:text-[#e2e2e2] cursor-pointer" aria-label="بستن">' +
      '<span class="material-symbols-outlined">close</span>' +
      '</button>' +
      '</div>' +
      '<div id="yumzi-tg-messages" class="bg-[#0c0f0f] rounded-xl p-4 h-64 overflow-y-auto space-y-3 border border-[#504533]/25 flex flex-col"></div>' +
      '<div class="flex flex-wrap gap-2">' +
      '<button type="button" data-tg-action="burgers" class="px-3 py-2 rounded-lg bg-[#282a2b] hover:bg-[#38393a] text-xs text-[#e2e2e2] transition-colors cursor-pointer">مشاهده منوی برگرها</button>' +
      '<button type="button" data-tg-action="offers" class="px-3 py-2 rounded-lg bg-[#282a2b] hover:bg-[#38393a] text-xs text-[#e2e2e2] transition-colors cursor-pointer">پیشنهاد ویژه امروز</button>' +
      '<button type="button" data-tg-action="track" class="px-3 py-2 rounded-lg bg-[#282a2b] hover:bg-[#38393a] text-xs text-[#e2e2e2] transition-colors cursor-pointer">پیگیری سفارش</button>' +
      '</div>' +
      '<div class="flex gap-2 pt-2 border-t border-[#504533]/25">' +
      '<button type="button" id="yumzi-tg-quick-add" class="flex-1 py-2.5 px-4 rounded-xl bg-[#f0b209] text-[#261900] font-bold text-xs cursor-pointer hover:brightness-110 transition-all">افزودن سریع برگر مگاترون</button>' +
      '<a href="./order.html" class="px-4 py-2.5 rounded-xl glass-panel text-xs text-[#ffd278] hover:bg-[#282a2b] flex items-center justify-center">ورود به سفارش آنلاین</a>' +
      '</div>' +
      '</div>';

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    renderTelegramMessages();

    modal.onclick = function (e) {
      if (e.target === modal) closeTelegramModal();
    };
    var closeBtn = modal.querySelector('[data-close-tg]');
    if (closeBtn) closeBtn.addEventListener('click', closeTelegramModal);

    modal.querySelectorAll('[data-tg-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var action = btn.getAttribute('data-tg-action');
        if (action === 'burgers') {
          state.botMessages.push({ from: 'user', text: 'مشاهده منوی برگرها' });
          state.botMessages.push({
            from: 'bot',
            text: 'محبوب‌ترین برگرهای امروز: برگر مگاترون (۲۸۵,۰۰۰ تومان) و برگر گلدن واگیو (۴۸۵,۰۰۰ تومان). می‌تونید مستقیم به سبد اضافه کنید!'
          });
        } else if (action === 'offers') {
          state.botMessages.push({ from: 'user', text: 'پیشنهاد ویژه امروز چیه؟' });
          state.botMessages.push({
            from: 'bot',
            text: 'کمبو رویال یامزی همراه با نوشیدنی اکسیر طبیعی با ۱۵٪ امتیاز باشگاه مشتریان آماده ارسال است.'
          });
        } else {
          state.botMessages.push({ from: 'user', text: 'پیگیری آخرین سفارش' });
          state.botMessages.push({
            from: 'bot',
            text:
              state.orders.length > 0
                ? 'سفارش ' + state.orders[0].id + ' هم‌اکنون در وضعیت «' + state.orders[0].status + '» قرار دارد.'
                : 'هنوز سفارشی ثبت نکرده‌اید. می‌توانید از منوی سریع همین حالا سفارش دهید.'
          });
        }
        renderTelegramMessages();
      });
    });

    var quickAddBtn = document.getElementById('yumzi-tg-quick-add');
    if (quickAddBtn) {
      quickAddBtn.addEventListener('click', function () {
        addToCart(C.PRODUCTS[0]);
      });
    }
  }

  function closeTelegramModal() {
    var modal = document.getElementById('yumzi-telegram-modal');
    if (!modal) return;
    state.telegramOpen = false;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function getProductImageTag(src, alt, imgClass) {
    return (
      '<img src="' +
      C.escapeHtml(src) +
      '" alt="' +
      C.escapeHtml(alt) +
      '" referrerpolicy="no-referrer" loading="lazy" onerror="this.onerror=null;this.src=\'' +
      FALLBACK_FOOD_IMG +
      '\'" class="' +
      (imgClass || 'w-full h-full object-cover') +
      '" />'
    );
  }

  // ===================== PAGE CONTROLLERS =====================

  function initHero3DScrollVideo() {
    var section = document.getElementById('hero-scroll-section');
    var viewport = document.getElementById('hero-sticky-viewport');
    var stage = document.getElementById('hero-3d-stage');
    var canvas = document.getElementById('hero-video-canvas');
    var poster = document.getElementById('hero-poster-frame');
    var overlay = document.getElementById('hero-overlay-content');
    var mobileScrim = document.getElementById('hero-mobile-text-scrim');
    var scrollCue = document.getElementById('hero-scroll-cue');
    if (!section || !viewport || !stage || !canvas) return;

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var TOTAL_FRAMES = 239;
    var frames = new Array(TOTAL_FRAMES);
    var ready = new Array(TOTAL_FRAMES).fill(false);
    var loading = new Array(TOTAL_FRAMES).fill(false);
    var reducedMotion =
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var targetProgress = 0;
    var renderedProgress = 0;
    var targetTiltX = 0;
    var targetTiltY = 0;
    var currentTiltX = 0;
    var currentTiltY = 0;
    var rafId = null;
    var lastDrawnSignature = '';
    var canvasW = 0;
    var canvasH = 0;

    function clamp(v, min, max) {
      return v < min ? min : v > max ? max : v;
    }

    function frameUrl(index) {
      var num = String(index + 1);
      while (num.length < 3) num = '0' + num;
      return './assets/hero-frames/frame_' + num + '.webp?v=2';
    }

    function loadSingleFrame(index) {
      if (index < 0 || index >= TOTAL_FRAMES || ready[index] || loading[index]) {
        return Promise.resolve();
      }
      loading[index] = true;
      return new Promise(function (resolve) {
        var img = new Image();
        img.decoding = 'async';
        img.src = frameUrl(index);
        frames[index] = img;

        function markReady() {
          ready[index] = true;
          scheduleRender();
          resolve();
        }

        img.onload = function () {
          if (typeof img.decode === 'function') {
            img.decode().then(markReady).catch(markReady);
          } else {
            markReady();
          }
        };
        img.onerror = function () {
          resolve();
        };
      });
    }

    function preloadAllFrames() {
      loadSingleFrame(0).then(function () {
        var coarse = [];
        for (var i = 8; i < TOTAL_FRAMES; i += 8) {
          coarse.push(i);
        }
        Promise.all(coarse.map(loadSingleFrame)).then(function () {
          var queue = [];
          for (var j = 1; j < TOTAL_FRAMES; j++) {
            if (!ready[j] && !loading[j]) queue.push(j);
          }
          var cursor = 0;
          function nextBatch() {
            if (cursor >= queue.length) return;
            var batch = queue.slice(cursor, cursor + 6);
            cursor += 6;
            Promise.all(batch.map(loadSingleFrame)).then(nextBatch);
          }
          nextBatch();
        });
      });
    }

    function resizeCanvas() {
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.floor(viewport.clientWidth * dpr));
      var h = Math.max(1, Math.floor(viewport.clientHeight * dpr));
      if (w !== canvasW || h !== canvasH) {
        canvasW = w;
        canvasH = h;
        canvas.width = w;
        canvas.height = h;
        lastDrawnSignature = '';
        scheduleRender();
      }
    }

    function drawFrameZoomedOut(img, isDesktop) {
      if (!img || !img.naturalWidth || !img.naturalHeight) return;
      var iw = img.naturalWidth;
      var ih = img.naturalHeight;
      var scale = isDesktop
        ? Math.min((canvasW * 0.76) / iw, (canvasH * 0.84) / ih)
        : Math.min((canvasW * 1.72) / iw, (canvasH * 0.58) / ih);
      var dw = iw * scale;
      var dh = ih * scale;
      var dx = isDesktop
        ? Math.round(-dw * 0.02)
        : Math.round((canvasW - dw) * 0.5);
      var dy = isDesktop ? Math.round((canvasH - dh) * 0.56) : Math.round((canvasH - dh) * 0.24);

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#010101';
      ctx.fillRect(0, 0, canvasW, canvasH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, dw, dh);

      // Ultra-soft feather into exact studio black (#010101) without dimming flames
      var rightEdge = dx + dw;
      if (rightEdge < canvasW + 8) {
        var fadeX = Math.max(80, dw * 0.11);
        var gradRight = ctx.createLinearGradient(rightEdge - fadeX, 0, rightEdge, 0);
        gradRight.addColorStop(0, 'rgba(1, 1, 1, 0)');
        gradRight.addColorStop(1, 'rgba(1, 1, 1, 1)');
        ctx.fillStyle = gradRight;
        ctx.fillRect(rightEdge - fadeX, 0, canvasW - (rightEdge - fadeX), canvasH);
      }

      if (dx > 0) {
        var fadeL = Math.max(40, dw * 0.06);
        var gradLeft = ctx.createLinearGradient(dx, 0, dx + fadeL, 0);
        gradLeft.addColorStop(0, 'rgba(1, 1, 1, 1)');
        gradLeft.addColorStop(1, 'rgba(1, 1, 1, 0)');
        ctx.fillStyle = gradLeft;
        ctx.fillRect(dx - 2, 0, fadeL + 2, canvasH);
      }

      if (dy > 0) {
        var fadeTop = Math.max(24, dh * 0.06);
        var gradTop = ctx.createLinearGradient(0, dy, 0, dy + fadeTop);
        gradTop.addColorStop(0, 'rgba(1, 1, 1, 1)');
        gradTop.addColorStop(1, 'rgba(1, 1, 1, 0)');
        ctx.fillStyle = gradTop;
        ctx.fillRect(0, dy - 2, canvasW, fadeTop + 2);
      }

      var bottomEdge = dy + dh;
      if (bottomEdge < canvasH + 8) {
        var fadeBottom = Math.max(32, dh * 0.09);
        var gradBottom = ctx.createLinearGradient(0, bottomEdge - fadeBottom, 0, bottomEdge);
        gradBottom.addColorStop(0, 'rgba(1, 1, 1, 0)');
        gradBottom.addColorStop(1, 'rgba(1, 1, 1, 1)');
        ctx.fillStyle = gradBottom;
        ctx.fillRect(0, bottomEdge - fadeBottom, canvasW, canvasH - (bottomEdge - fadeBottom));
      }
    }

    function findClosestReady(targetIdx) {
      if (ready[targetIdx]) return targetIdx;
      for (var d = 1; d < TOTAL_FRAMES; d++) {
        var prev = targetIdx - d;
        if (prev >= 0 && ready[prev]) return prev;
        var next = targetIdx + d;
        if (next < TOTAL_FRAMES && ready[next]) return next;
      }
      return -1;
    }

    function renderFrameAnd3D(p) {
      var targetIdx = Math.round(clamp(p, 0, 1) * (TOTAL_FRAMES - 1));
      var isDesktop = global.innerWidth >= 1024;
      var readyIdx = findClosestReady(targetIdx);
      var sig = readyIdx + ':' + (isDesktop ? 1 : 0);

      if (readyIdx !== -1 && sig !== lastDrawnSignature) {
        drawFrameZoomedOut(frames[readyIdx], isDesktop);
        lastDrawnSignature = sig;
        if (poster && poster.style.display !== 'none') {
          poster.style.display = 'none';
        }
      }

      if (!reducedMotion) {
        var scrollRotX = Math.sin(p * Math.PI) * 4.2 - p * 1.2;
        var scrollRotY = Math.sin(p * Math.PI * 2) * -3.0;
        var scrollScale = 1.0 + Math.sin(p * Math.PI) * 0.035;
        var scrollZ = Math.sin(p * Math.PI) * 20;
        stage.style.transform =
          'translate3d(0, 0, ' +
          scrollZ.toFixed(2) +
          'px) rotateX(' +
          (scrollRotX + currentTiltX).toFixed(2) +
          'deg) rotateY(' +
          (scrollRotY + currentTiltY).toFixed(2) +
          'deg) scale(' +
          scrollScale.toFixed(4) +
          ')';
      } else {
        stage.style.transform = 'none';
      }

      if (overlay) {
        if (isDesktop) {
          overlay.style.visibility = 'visible';
          overlay.style.opacity = '1';
          overlay.style.pointerEvents = 'auto';
          overlay.style.transform = 'none';
          if (mobileScrim) mobileScrim.style.opacity = '0';
        } else {
          var textReveal = clamp((p - 0.56) / 0.24, 0, 1);
          if (textReveal <= 0.02) {
            overlay.style.opacity = '0';
            overlay.style.visibility = 'hidden';
            overlay.style.transform = 'translate3d(0, 28px, 0)';
          } else {
            overlay.style.visibility = 'visible';
            overlay.style.opacity = textReveal.toFixed(3);
            overlay.style.transform =
              'translate3d(0, ' + ((1 - textReveal) * 28).toFixed(1) + 'px, 0)';
          }
          if (mobileScrim) {
            mobileScrim.style.opacity = textReveal.toFixed(3);
          }
        }
      }

      if (scrollCue) {
        var cueOpacity = isDesktop
          ? 1 - clamp(p / 0.05, 0, 1)
          : 1 - clamp((p - 0.44) / 0.12, 0, 1);
        scrollCue.style.opacity = String(cueOpacity);
      }
    }

    function tick() {
      rafId = null;
      if (reducedMotion) {
        renderedProgress = targetProgress;
        currentTiltX = 0;
        currentTiltY = 0;
        renderFrameAnd3D(renderedProgress);
        return;
      }

      var diffP = targetProgress - renderedProgress;
      var diffX = targetTiltX - currentTiltX;
      var diffY = targetTiltY - currentTiltY;

      renderedProgress += diffP * 0.14;
      currentTiltX += diffX * 0.1;
      currentTiltY += diffY * 0.1;

      if (Math.abs(diffP) < 0.0003) renderedProgress = targetProgress;
      if (Math.abs(diffX) < 0.005) currentTiltX = targetTiltX;
      if (Math.abs(diffY) < 0.005) currentTiltY = targetTiltY;

      renderFrameAnd3D(renderedProgress);

      if (
        renderedProgress !== targetProgress ||
        currentTiltX !== targetTiltX ||
        currentTiltY !== targetTiltY
      ) {
        rafId = global.requestAnimationFrame(tick);
      }
    }

    function scheduleRender() {
      if (rafId === null) {
        rafId = global.requestAnimationFrame(tick);
      }
    }

    function updateScrollProgress() {
      var rect = section.getBoundingClientRect();
      var maxScroll = Math.max(1, section.offsetHeight - global.innerHeight);
      targetProgress = clamp(-rect.top / maxScroll, 0, 1);
      scheduleRender();
    }

    if (!reducedMotion) {
      viewport.addEventListener(
        'pointermove',
        function (e) {
          if (e.pointerType === 'touch') return;
          targetTiltX = (e.clientY / Math.max(1, global.innerHeight) - 0.5) * -4.2;
          targetTiltY = (e.clientX / Math.max(1, global.innerWidth) - 0.5) * 5.2;
          scheduleRender();
        },
        { passive: true }
      );
      viewport.addEventListener(
        'pointerleave',
        function () {
          targetTiltX = 0;
          targetTiltY = 0;
          scheduleRender();
        },
        { passive: true }
      );
    }

    global.addEventListener('scroll', updateScrollProgress, { passive: true });
    global.addEventListener('resize', function () {
      resizeCanvas();
      updateScrollProgress();
    });

    resizeCanvas();
    updateScrollProgress();
    renderFrameAnd3D(0);
    preloadAllFrames();
  }

  function initHomePage() {
    initHero3DScrollVideo();

    var categoriesEl = document.getElementById('home-categories-grid');
    if (categoriesEl) {
      categoriesEl.innerHTML = C.CATEGORIES.map(function (cat) {
        return (
          '<a href="./products.html?cat=' +
          encodeURIComponent(cat.id) +
          '" class="glass-panel glass-panel-hover p-6 rounded-xl text-center flex flex-col items-center justify-center gap-3">' +
          '<div class="w-14 h-14 rounded-full bg-[#f0b209]/12 flex items-center justify-center text-[#f0b209]">' +
          '<span class="material-symbols-outlined text-3xl">' +
          cat.icon +
          '</span>' +
          '</div>' +
          '<h3 class="text-base font-bold text-[#e2e2e2]">' +
          C.escapeHtml(cat.name) +
          '</h3>' +
          '<span class="text-xs text-[#d4c5ac]">' +
          C.escapeHtml(cat.subtitle) +
          '</span>' +
          '</a>'
        );
      }).join('');
    }

    var featuredEl = document.getElementById('home-featured-grid');
    if (featuredEl) {
      var featured = C.PRODUCTS.filter(function (p) {
        return p.featured;
      });
      featuredEl.innerHTML = featured
        .map(function (product) {
          return (
            '<div class="glass-panel rounded-xl overflow-hidden flex flex-col justify-between group hover:border-[#ffd278]/40 transition-colors">' +
            '<div class="h-52 w-full relative overflow-hidden bg-[#1e2020]">' +
            getProductImageTag(
              product.image,
              product.name,
              'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
            ) +
            (product.badge
              ? '<span class="absolute top-3 right-3 bg-[#121414]/85 backdrop-blur-md px-3 py-1 rounded-lg text-xs text-[#f0b209] font-bold border border-[#f0b209]/25">' +
                C.escapeHtml(product.badge) +
                '</span>'
              : '') +
            '</div>' +
            '<div class="p-5 flex flex-col flex-grow justify-between gap-4">' +
            '<div>' +
            '<h3 class="text-lg font-bold text-[#e2e2e2] mb-1">' +
            C.escapeHtml(product.name) +
            '</h3>' +
            '<p class="text-xs text-[#d4c5ac] leading-relaxed">' +
            C.escapeHtml(product.subtitle) +
            '</p>' +
            '</div>' +
            '<div class="flex items-center justify-between pt-4 border-t border-[#504533]/25">' +
            '<div class="tabular-nums">' +
            '<span class="text-base font-bold text-[#f0b209]">' +
            C.formatPrice(product.price) +
            '</span>' +
            '<span class="text-xs text-[#d4c5ac] mr-1">تومان</span>' +
            '</div>' +
            '<div class="flex gap-2">' +
            '<a href="./product.html?id=' +
            encodeURIComponent(product.id) +
            '" class="px-3 py-1.5 rounded-full glass-panel text-xs text-[#e2e2e2] hover:bg-[#38393a] transition-colors whitespace-nowrap">مشاهده</a>' +
            '<button type="button" data-add-product="' +
            C.escapeHtml(product.id) +
            '" class="px-4 py-1.5 rounded-full bg-[#f0b209] text-[#402d00] text-xs font-bold hover:brightness-110 transition-all cursor-pointer whitespace-nowrap">خرید</button>' +
            '</div>' +
            '</div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      featuredEl.querySelectorAll('[data-add-product]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-add-product');
          var prod = C.PRODUCTS.find(function (p) {
            return p.id === id;
          });
          if (prod) addToCart(prod);
        });
      });
    }

    var botLogoEl = document.getElementById('home-bot-logo');
    if (botLogoEl) {
      botLogoEl.innerHTML = renderBrandLogo({ size: 'sm', variant: 'mark' });
    }

    var botPromptDisplay = document.getElementById('home-bot-prompt-display');
    document.querySelectorAll('[data-bot-prompt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (botPromptDisplay) {
          botPromptDisplay.textContent = btn.getAttribute('data-bot-prompt');
        }
      });
    });

    document.querySelectorAll('[data-open-telegram]').forEach(function (btn) {
      btn.addEventListener('click', openTelegramModal);
    });

    var testimonialsEl = document.getElementById('home-testimonials-grid');
    if (testimonialsEl) {
      testimonialsEl.innerHTML = C.HOME_TESTIMONIALS.map(function (t) {
        var stars = '';
        for (var i = 0; i < 5; i++) {
          stars += '<span class="material-symbols-outlined material-symbols-filled text-sm">star</span>';
        }
        return (
          '<div class="glass-panel p-6 rounded-xl space-y-4 flex flex-col justify-between">' +
          '<div class="space-y-3">' +
          '<div class="flex items-center gap-1 text-[#f0b209]">' +
          stars +
          '</div>' +
          '<p class="text-sm text-[#d4c5ac] leading-relaxed">' +
          C.escapeHtml(t.quote) +
          '</p>' +
          '</div>' +
          '<div class="flex items-center gap-3 pt-3 border-t border-[#504533]/25">' +
          '<div class="w-10 h-10 rounded-full bg-[#f0b209]/20 flex items-center justify-center text-[#ffd278] font-bold">' +
          C.escapeHtml(t.initial) +
          '</div>' +
          '<div>' +
          '<div class="text-sm font-bold text-[#e2e2e2]">' +
          C.escapeHtml(t.name) +
          '</div>' +
          '<div class="text-xs text-[#d4c5ac]">' +
          C.escapeHtml(t.role) +
          '</div>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      }).join('');
    }

    var faqListEl = document.getElementById('home-faq-list');
    if (faqListEl) {
      var openFaqId = 'faq1';
      var renderFaqs = function () {
        faqListEl.innerHTML = C.HOME_FAQS.map(function (faq) {
          var isOpen = openFaqId === faq.id;
          return (
            '<div class="glass-panel rounded-xl overflow-hidden">' +
            '<button type="button" data-faq-toggle="' +
            faq.id +
            '" class="w-full p-5 text-right flex justify-between items-center cursor-pointer">' +
            '<span class="text-base font-bold text-[#e2e2e2]">' +
            C.escapeHtml(faq.question) +
            '</span>' +
            '<span class="material-symbols-outlined text-[#ffd278] transition-transform duration-200 ' +
            (isOpen ? 'rotate-180' : '') +
            '">expand_more</span>' +
            '</button>' +
            (isOpen
              ? '<p class="text-sm text-[#d4c5ac] px-5 pb-5 pt-3 border-t border-[#504533]/25 leading-relaxed">' +
                C.escapeHtml(faq.answer) +
                '</p>'
              : '') +
            '</div>'
          );
        }).join('');

        faqListEl.querySelectorAll('[data-faq-toggle]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var id = btn.getAttribute('data-faq-toggle');
            openFaqId = openFaqId === id ? '' : id;
            renderFaqs();
          });
        });
      };
      renderFaqs();
    }

    var ctaCard = document.getElementById('cta-3d-card');
    var ctaTilt = document.getElementById('cta-3d-tilt');
    var reducedMotion =
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer =
      global.matchMedia && global.matchMedia('(pointer: fine)').matches;
    if (ctaCard && ctaTilt && !reducedMotion && finePointer) {
      ctaCard.addEventListener('pointermove', function (e) {
        var rect = ctaCard.getBoundingClientRect();
        var nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        var ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        ctaTilt.style.transform =
          'rotateX(' +
          (-ny * 10).toFixed(2) +
          'deg) rotateY(' +
          (nx * 12).toFixed(2) +
          'deg)';
      });
      ctaCard.addEventListener('pointerleave', function () {
        ctaTilt.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    }
  }

  var activeBannerResizeHandler = null;

  function renderCategoryRotatingBanner(rootEl, categoryId) {
    if (!rootEl) return;
    var catKey = categoryId || 'all';
    if (rootEl.getAttribute('data-active-cat') === catKey) return;

    var ALL_CURATED_IDS = [
      'megatron-burger',
      'neon-truffle-pizza',
      'philly-cheesesteak-yumzi',
      'bomb-fries',
      'cyber-blueberry-elixir',
      'dark-velvet-lava-cake'
    ];

    var items;
    if (catKey === 'all') {
      items = ALL_CURATED_IDS.map(function (id) {
        return C.PRODUCTS.find(function (p) {
          return p.id === id;
        });
      }).filter(Boolean);
      if (!items.length) items = C.PRODUCTS.slice(0, 6);
    } else {
      items = C.PRODUCTS.filter(function (p) {
        return p.category === catKey;
      });
    }
    if (!items.length) return;

    if (activeBannerResizeHandler) {
      global.removeEventListener('resize', activeBannerResizeHandler);
      activeBannerResizeHandler = null;
    }

    rootEl.setAttribute('data-active-cat', catKey);

    var CATEGORY_TAGLINES = {
      all: 'برگزیده‌های سرآشپز و امضای کلکسیون یامزی',
      burgers: 'کلکسیون تخصصی برگرهای دست‌ساز یامزی',
      pizzas: 'کلکسیون تخصصی پیتزاهای دست‌ساز یامزی',
      sandwiches: 'ساندویچ‌های پرملات، استیک گریل و اسلایدرهای یامزی',
      appetizers: 'پیش‌غذاهای ترد، سیب‌زمینی‌های بمب و سالاد گورمه',
      chicken: 'مرغ‌های سوخاری طلایی، استریپس و بال بوفالوی یامزی',
      drinks: 'اکسیرهای کهکشانی، موهیتوهای طبیعی و شیک‌های دست‌ساز',
      desserts: 'دسرهای شکلاتی گرم، چیزکیک کارامل و شیرینی‌های ویژه',
      combos: 'پکیج‌های اقتصادی، کمبوهای دونفره و ضیافت‌های VIP'
    };

    var ITEM_THEMES = {
      // Pizzas (round full-bleed pies)
      'neon-truffle-pizza': {
        shortName: 'ترافل نئون',
        gradient: 'linear-gradient(135deg, #2a1c03 0%, #7d5307 52%, #130e05 100%)',
        btnBg: 'linear-gradient(135deg, #f3c44b 0%, #c8870b 100%)',
        btnText: '#241600',
        btnBorder: 'rgba(255, 224, 140, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(200, 135, 11, 0.65)',
        accent: '#ffd278',
        roundImage: './assets/images/pizza_truffle_round_1797101621749.jpg',
        isRoundPie: true
      },
      'pepperoni-pizza': {
        shortName: 'پیتزا پپرونی',
        gradient: 'linear-gradient(135deg, #5d050c 0%, #b5121b 52%, #1c0305 100%)',
        btnBg: 'linear-gradient(135deg, #e62e39 0%, #990c14 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(255, 140, 148, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(181, 18, 27, 0.72)',
        accent: '#ff8e95',
        roundImage: './assets/images/pizza_pepperoni_round_1797101622620.jpg',
        isRoundPie: true
      },
      'pepperoni-light-special': {
        shortName: 'پپرونی لایت',
        gradient: 'linear-gradient(135deg, #681904 0%, #c63b10 52%, #1f0802 100%)',
        btnBg: 'linear-gradient(135deg, #f06024 0%, #b52d08 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(255, 168, 125, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(198, 59, 16, 0.7)',
        accent: '#ffa47a',
        roundImage: './assets/images/pizza_spicy_light_round_1797101622600.jpg',
        isRoundPie: true
      },
      'four-cheese-pizza': {
        shortName: 'چهار پنیر',
        gradient: 'linear-gradient(135deg, #6e4200 0%, #c98308 52%, #221401 100%)',
        btnBg: 'linear-gradient(135deg, #ffd147 0%, #d48906 100%)',
        btnText: '#281800',
        btnBorder: 'rgba(255, 232, 148, 0.55)',
        btnShadow: '0 12px 28px -6px rgba(201, 131, 8, 0.68)',
        accent: '#ffe07d',
        roundImage: './assets/images/pizza_four_cheese_round_1797101623055.jpg',
        isRoundPie: true
      },
      // Burgers
      'megatron-burger': {
        shortName: 'برگر مگاترون',
        gradient: 'linear-gradient(135deg, #3c2404 0%, #a86a07 52%, #140b01 100%)',
        btnBg: 'linear-gradient(135deg, #f3c44b 0%, #c8870b 100%)',
        btnText: '#241600',
        btnBorder: 'rgba(255, 224, 140, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(200, 135, 11, 0.65)',
        accent: '#ffd278',
        roundImage: './assets/images/rings/megatron-burger.webp',
        isRoundPie: true
      },
      'golden-wagyu-burger': {
        shortName: 'گلدن واگیو',
        gradient: 'linear-gradient(135deg, #2a1d03 0%, #8a610b 52%, #0f0b02 100%)',
        btnBg: 'linear-gradient(135deg, #ffd147 0%, #c98406 100%)',
        btnText: '#241600',
        btnBorder: 'rgba(255, 232, 148, 0.55)',
        btnShadow: '0 12px 28px -6px rgba(201, 132, 6, 0.68)',
        accent: '#ffe07d',
        roundImage: './assets/images/rings/golden-wagyu-burger.webp',
        isRoundPie: true
      },
      'luxury-double-truffle': {
        shortName: 'دوبل ترافل',
        gradient: 'linear-gradient(135deg, #261808 0%, #6e4418 52%, #110b04 100%)',
        btnBg: 'linear-gradient(135deg, #eab661 0%, #a86b18 100%)',
        btnText: '#231402',
        btnBorder: 'rgba(255, 214, 148, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(168, 107, 24, 0.65)',
        accent: '#f5cc86',
        roundImage: './assets/images/rings/luxury-double-truffle.webp',
        isRoundPie: true
      },
      'special-double-burger': {
        shortName: 'دوبل مخصوص',
        gradient: 'linear-gradient(135deg, #4f1308 0%, #ad3113 52%, #190502 100%)',
        btnBg: 'linear-gradient(135deg, #f05a28 0%, #b02809 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(255, 165, 130, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(176, 40, 9, 0.7)',
        accent: '#ff9d78',
        roundImage: './assets/images/rings/special-double-burger.webp',
        isRoundPie: true
      },
      'chicken-burger': {
        shortName: 'چیکن برگر',
        gradient: 'linear-gradient(135deg, #593102 0%, #bf6f09 52%, #1c0f01 100%)',
        btnBg: 'linear-gradient(135deg, #ffca4f 0%, #cf8208 100%)',
        btnText: '#261700',
        btnBorder: 'rgba(255, 222, 138, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(207, 130, 8, 0.68)',
        accent: '#ffd87a',
        roundImage: './assets/images/rings/chicken-burger.webp',
        isRoundPie: true
      },
      'obsidian-smashed-burger': {
        shortName: 'اسمَش ابسیدین',
        gradient: 'linear-gradient(135deg, #3d0a0e 0%, #8e1b22 52%, #140305 100%)',
        btnBg: 'linear-gradient(135deg, #e9444c 0%, #9b141c 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(255, 148, 154, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(155, 20, 28, 0.7)',
        accent: '#ff949a',
        roundImage: './assets/images/rings/obsidian-smashed-burger.webp',
        isRoundPie: true
      },
      // Sandwiches
      'galaxy-slider-trio': {
        shortName: 'اسلایدر سه‌گانه',
        gradient: 'linear-gradient(135deg, #281047 0%, #6a2eb8 52%, #10061c 100%)',
        btnBg: 'linear-gradient(135deg, #b88cff 0%, #7132c7 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(210, 184, 255, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(113, 50, 199, 0.7)',
        accent: '#d5bdff',
        roundImage: './assets/images/rings/galaxy-slider-trio.webp',
        isRoundPie: true
      },
      'smoked-crispy-chicken-burger': {
        shortName: 'مرغ دودی',
        gradient: 'linear-gradient(135deg, #4d1c07 0%, #b84712 52%, #170802 100%)',
        btnBg: 'linear-gradient(135deg, #ff8d4d 0%, #c2450c 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(255, 178, 138, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(194, 69, 12, 0.7)',
        accent: '#ffb28a',
        roundImage: './assets/images/rings/smoked-crispy-chicken-burger.webp',
        isRoundPie: true
      },
      'philly-cheesesteak-yumzi': {
        shortName: 'فیلی چیز استیک',
        gradient: 'linear-gradient(135deg, #4d2b02 0%, #b56c07 52%, #170d01 100%)',
        btnBg: 'linear-gradient(135deg, #ffca47 0%, #c97f06 100%)',
        btnText: '#261700',
        btnBorder: 'rgba(255, 224, 140, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(201, 127, 6, 0.68)',
        accent: '#ffd875',
        roundImage: './assets/images/rings/philly-cheesesteak-yumzi.webp',
        isRoundPie: true
      },
      'club-avocado-sandwich': {
        shortName: 'کلاب آووکادو',
        gradient: 'linear-gradient(135deg, #0d3b23 0%, #1d7a47 52%, #05170d 100%)',
        btnBg: 'linear-gradient(135deg, #6fe39e 0%, #238f52 100%)',
        btnText: '#042412',
        btnBorder: 'rgba(158, 247, 194, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(35, 143, 82, 0.68)',
        accent: '#8ef0b5',
        roundImage: './assets/images/rings/club-avocado-sandwich.webp',
        isRoundPie: true
      },
      // Appetizers
      'bomb-fries': {
        shortName: 'سیب‌زمینی بمب',
        gradient: 'linear-gradient(135deg, #5c2602 0%, #c95d06 52%, #1c0b01 100%)',
        btnBg: 'linear-gradient(135deg, #ffb238 0%, #cf6906 100%)',
        btnText: '#291400',
        btnBorder: 'rgba(255, 206, 120, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(207, 105, 6, 0.7)',
        accent: '#ffc96e',
        roundImage: './assets/images/rings/bomb-fries.webp',
        isRoundPie: true
      },
      'truffle-parmesan-fries': {
        shortName: 'سیب‌زمینی ترافل',
        gradient: 'linear-gradient(135deg, #2e220a 0%, #7a5b1d 52%, #120d03 100%)',
        btnBg: 'linear-gradient(135deg, #f5cf6e 0%, #b5841d 100%)',
        btnText: '#241902',
        btnBorder: 'rgba(255, 228, 156, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(181, 132, 29, 0.65)',
        accent: '#ffe08f',
        roundImage: './assets/images/rings/truffle-parmesan-fries.webp',
        isRoundPie: true
      },
      'crispy-onion-rings': {
        shortName: 'پیاز سوخاری',
        gradient: 'linear-gradient(135deg, #543003 0%, #ba6d0a 52%, #1a0f01 100%)',
        btnBg: 'linear-gradient(135deg, #ffc84d 0%, #c97808 100%)',
        btnText: '#261600',
        btnBorder: 'rgba(255, 219, 138, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(201, 120, 8, 0.68)',
        accent: '#ffd77a',
        roundImage: './assets/images/rings/crispy-onion-rings.webp',
        isRoundPie: true
      },
      'caesar-crispy-salad': {
        shortName: 'سالاد سزار',
        gradient: 'linear-gradient(135deg, #16381c 0%, #32733b 52%, #08170a 100%)',
        btnBg: 'linear-gradient(135deg, #8be374 0%, #3d8c37 100%)',
        btnText: '#082107',
        btnBorder: 'rgba(178, 245, 162, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(61, 140, 55, 0.68)',
        accent: '#a4f090',
        roundImage: './assets/images/rings/caesar-crispy-salad.webp',
        isRoundPie: true
      },
      // Chicken
      'chicken-strips': {
        shortName: 'چیکن استریپس',
        gradient: 'linear-gradient(135deg, #5c3802 0%, #c77e08 52%, #1c1101 100%)',
        btnBg: 'linear-gradient(135deg, #ffd152 0%, #cf8308 100%)',
        btnText: '#261700',
        btnBorder: 'rgba(255, 224, 138, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(207, 131, 8, 0.68)',
        accent: '#ffde7d',
        roundImage: './assets/images/rings/chicken-strips.webp',
        isRoundPie: true
      },
      'buffalo-honey-wings': {
        shortName: 'بال بوفالو',
        gradient: 'linear-gradient(135deg, #5c0b09 0%, #b82218 52%, #1c0302 100%)',
        btnBg: 'linear-gradient(135deg, #ff624d 0%, #ba2314 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(255, 152, 138, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(186, 35, 20, 0.72)',
        accent: '#ff9788',
        roundImage: './assets/images/rings/buffalo-honey-wings.webp',
        isRoundPie: true
      },
      'golden-chicken-bucket': {
        shortName: 'باکس سوخاری',
        gradient: 'linear-gradient(135deg, #4f2704 0%, #ad5b0a 52%, #190c01 100%)',
        btnBg: 'linear-gradient(135deg, #ffba42 0%, #c76e08 100%)',
        btnText: '#261500',
        btnBorder: 'rgba(255, 210, 130, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(199, 110, 8, 0.68)',
        accent: '#ffcc75',
        roundImage: './assets/images/rings/golden-chicken-bucket.webp',
        isRoundPie: true
      },
      'spicy-mexican-tenders': {
        shortName: 'فیله مکزیکی',
        gradient: 'linear-gradient(135deg, #661205 0%, #c4300c 52%, #1f0501 100%)',
        btnBg: 'linear-gradient(135deg, #ff6e42 0%, #c23008 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(255, 162, 130, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(194, 48, 8, 0.72)',
        accent: '#ffa282',
        roundImage: './assets/images/rings/spicy-mexican-tenders.webp',
        isRoundPie: true
      },
      // Drinks
      'cyber-blueberry-elixir': {
        shortName: 'کوکتل بلوبری',
        gradient: 'linear-gradient(135deg, #12164f 0%, #3a36a8 52%, #07081f 100%)',
        btnBg: 'linear-gradient(135deg, #8fa8ff 0%, #4b47c9 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(176, 194, 255, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(75, 71, 201, 0.72)',
        accent: '#adc0ff',
        roundImage: './assets/images/rings/cyber-blueberry-elixir.webp',
        isRoundPie: true
      },
      'galaxy-mint-mojito': {
        shortName: 'موهیتو کهکشانی',
        gradient: 'linear-gradient(135deg, #073d2c 0%, #11875f 52%, #021710 100%)',
        btnBg: 'linear-gradient(135deg, #5cf2b6 0%, #149e6a 100%)',
        btnText: '#032618',
        btnBorder: 'rgba(148, 252, 210, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(20, 158, 106, 0.68)',
        accent: '#7ef7c7',
        roundImage: './assets/images/rings/galaxy-mint-mojito.webp',
        isRoundPie: true
      },
      'saffron-mango-elixir': {
        shortName: 'زعفران و انبه',
        gradient: 'linear-gradient(135deg, #663300 0%, #d47d04 52%, #1f0f00 100%)',
        btnBg: 'linear-gradient(135deg, #ffd24d 0%, #d97b04 100%)',
        btnText: '#291600',
        btnBorder: 'rgba(255, 224, 130, 0.55)',
        btnShadow: '0 12px 28px -6px rgba(217, 123, 4, 0.7)',
        accent: '#ffde78',
        roundImage: './assets/images/rings/saffron-mango-elixir.webp',
        isRoundPie: true
      },
      'dark-hazelnut-shake': {
        shortName: 'شیک فندق',
        gradient: 'linear-gradient(135deg, #2b160c 0%, #6e391f 52%, #120804 100%)',
        btnBg: 'linear-gradient(135deg, #eab686 0%, #a66235 100%)',
        btnText: '#211005',
        btnBorder: 'rgba(247, 206, 168, 0.48)',
        btnShadow: '0 12px 28px -6px rgba(166, 98, 53, 0.65)',
        accent: '#f2c8a0',
        roundImage: './assets/images/rings/dark-hazelnut-shake.webp',
        isRoundPie: true
      },
      // Desserts
      'dark-velvet-lava-cake': {
        shortName: 'کیک لاوا طلایی',
        gradient: 'linear-gradient(135deg, #291409 0%, #6b3516 52%, #100703 100%)',
        btnBg: 'linear-gradient(135deg, #f3c44b 0%, #b8770b 100%)',
        btnText: '#241500',
        btnBorder: 'rgba(255, 224, 140, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(184, 119, 11, 0.68)',
        accent: '#ffd278',
        roundImage: './assets/images/rings/dark-velvet-lava-cake.webp',
        isRoundPie: true
      },
      'salted-caramel-cheesecake': {
        shortName: 'چیزکیک کارامل',
        gradient: 'linear-gradient(135deg, #4d2606 0%, #ab5b11 52%, #170b02 100%)',
        btnBg: 'linear-gradient(135deg, #ffbe5e 0%, #c46b10 100%)',
        btnText: '#261300',
        btnBorder: 'rgba(255, 212, 148, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(196, 107, 16, 0.68)',
        accent: '#ffd08a',
        roundImage: './assets/images/rings/salted-caramel-cheesecake.webp',
        isRoundPie: true
      },
      'double-fudge-brownie': {
        shortName: 'براونی شکلاتی',
        gradient: 'linear-gradient(135deg, #26130d 0%, #5e2f20 52%, #0f0705 100%)',
        btnBg: 'linear-gradient(135deg, #ebb082 0%, #9c5633 100%)',
        btnText: '#210e06',
        btnBorder: 'rgba(245, 198, 162, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(156, 86, 51, 0.68)',
        accent: '#f2c39e',
        roundImage: './assets/images/rings/double-fudge-brownie.webp',
        isRoundPie: true
      },
      // Combos
      'royal-yumzi-combo': {
        shortName: 'کمبو رویال',
        gradient: 'linear-gradient(135deg, #2b1d03 0%, #855a07 52%, #120c01 100%)',
        btnBg: 'linear-gradient(135deg, #f3c44b 0%, #c8870b 100%)',
        btnText: '#241600',
        btnBorder: 'rgba(255, 224, 140, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(200, 135, 11, 0.65)',
        accent: '#ffd278',
        roundImage: './assets/images/rings/royal-yumzi-combo.webp',
        isRoundPie: true
      },
      'megatron-duo-combo': {
        shortName: 'کمبو مگاترون',
        gradient: 'linear-gradient(135deg, #471408 0%, #9c3214 52%, #170602 100%)',
        btnBg: 'linear-gradient(135deg, #ff934f 0%, #bf4215 100%)',
        btnText: '#ffffff',
        btnBorder: 'rgba(255, 182, 138, 0.45)',
        btnShadow: '0 12px 28px -6px rgba(191, 66, 21, 0.7)',
        accent: '#ffb282',
        roundImage: './assets/images/rings/megatron-duo-combo.webp',
        isRoundPie: true
      },
      'crispy-chicken-feast-combo': {
        shortName: 'کمبو سوخاری',
        gradient: 'linear-gradient(135deg, #572903 0%, #bd5e08 52%, #1a0c01 100%)',
        btnBg: 'linear-gradient(135deg, #ffc542 0%, #cc7006 100%)',
        btnText: '#261400',
        btnBorder: 'rgba(255, 216, 128, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(204, 112, 6, 0.68)',
        accent: '#ffd675',
        roundImage: './assets/images/rings/crispy-chicken-feast-combo.webp',
        isRoundPie: true
      },
      'truffle-pizza-party-combo': {
        shortName: 'کمبو پیتزا VIP',
        gradient: 'linear-gradient(135deg, #2c182e 0%, #753c52 52%, #120812 100%)',
        btnBg: 'linear-gradient(135deg, #ffd278 0%, #c48018 100%)',
        btnText: '#241600',
        btnBorder: 'rgba(255, 224, 156, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(196, 128, 24, 0.65)',
        accent: '#ffd98a',
        roundImage: './assets/images/rings/truffle-pizza-party-combo.webp',
        isRoundPie: true
      }
    };

    var ITEM_INGREDIENTS = {
      // Pizzas
      'neon-truffle-pizza': [
        { src: './assets/images/ingredients/truffle_mushroom.webp', alt: 'برش قارچ کرمینی تازه' },
        { src: './assets/images/ingredients/truffle_truffle.webp', alt: 'ترافل سیاه ورقه‌ای' },
        { src: './assets/images/ingredients/truffle_basil.webp', alt: 'ریحان تازه' },
        { src: './assets/images/ingredients/fourcheese_parmesan_blue.webp', alt: 'پارمزان ورقه‌ای' }
      ],
      'pepperoni-pizza': [
        { src: './assets/images/ingredients/pepperoni_pepperoni.webp', alt: 'پپرونی ترد تنوری' },
        { src: './assets/images/ingredients/pepperoni_tomato.webp', alt: 'گوجه گیلاسی تازه' },
        { src: './assets/images/ingredients/pepperoni_chili.webp', alt: 'فلفل قرمز تازه' },
        { src: './assets/images/ingredients/pepperoni_cheese_oregano.webp', alt: 'پنیر چدار و ارگانو' }
      ],
      'pepperoni-light-special': [
        { src: './assets/images/ingredients/spicylight_jalapeno.webp', alt: 'هالوپینو تازه' },
        { src: './assets/images/ingredients/spicylight_lean_pep.webp', alt: 'پپرونی کم‌چرب ادویه‌دار' },
        { src: './assets/images/ingredients/spicylight_basil_oregano.webp', alt: 'سبزیجات معطر تازه' },
        { src: './assets/images/ingredients/spicylight_tomato_flakes.webp', alt: 'گوجه کبابی و پول‌بیبر' }
      ],
      'four-cheese-pizza': [
        { src: './assets/images/ingredients/fourcheese_cheese_wedge.webp', alt: 'پنیر چدار و امنتال' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'سیر کاراملی برشته' },
        { src: './assets/images/ingredients/fourcheese_parmesan_blue.webp', alt: 'پارمزان و بلو چیز' },
        { src: './assets/images/ingredients/fourcheese_basil.webp', alt: 'برگ‌های ریحان تازه' }
      ],
      // Burgers
      'megatron-burger': [
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پنیر گودا و پیاز کاراملی' },
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'کاهو فرانسوی و گوجه تازه' },
        { src: './assets/images/ingredients/pepperoni_cheese_oregano.webp', alt: 'چاشنی دودی و پنیر' },
        { src: './assets/images/ingredients/chicken_jalapeno_crouton.webp', alt: 'فلفل ترد و ادویه' }
      ],
      'golden-wagyu-burger': [
        { src: './assets/images/ingredients/truffle_truffle.webp', alt: 'ورقه‌های ترافل سیاه' },
        { src: './assets/images/ingredients/fourcheese_cheese_wedge.webp', alt: 'پنیر گودای کهنه' },
        { src: './assets/images/ingredients/truffle_basil.webp', alt: 'سبزیجات ارگانیک تازه' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'سیر طلایی برشته' }
      ],
      'luxury-double-truffle': [
        { src: './assets/images/ingredients/truffle_mushroom.webp', alt: 'قارچ‌های جنگلی تازه' },
        { src: './assets/images/ingredients/truffle_truffle.webp', alt: 'قارچ ترافل سیاه' },
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پنیر چدار کهنه' },
        { src: './assets/images/ingredients/truffle_basil.webp', alt: 'میکروگرین تازه' }
      ],
      'special-double-burger': [
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پیاز کاراملی و پنیر' },
        { src: './assets/images/ingredients/truffle_mushroom.webp', alt: 'قارچ تازه تفت‌داده‌شده' },
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'گوجه و کاهو تازه' },
        { src: './assets/images/ingredients/pepperoni_cheese_oregano.webp', alt: 'پنیر گودا' }
      ],
      'chicken-burger': [
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'کاهو و گوجه‌فرنگی تازه' },
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پنیر چدار ذوب‌شده' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'سیر معطر تازه' },
        { src: './assets/images/ingredients/spicylight_basil_oregano.webp', alt: 'سبزیجات معطر' }
      ],
      'obsidian-smashed-burger': [
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پنیر چدار آمریکایی و پیاز کاراملی' },
        { src: './assets/images/ingredients/spicylight_jalapeno.webp', alt: 'هالوپینو تازه' },
        { src: './assets/images/ingredients/pepperoni_chili.webp', alt: 'ادویه فلفلی دودی' },
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'گوجه و کاهوی تازه' }
      ],
      // Sandwiches
      'galaxy-slider-trio': [
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پنیر چدار و پیاز برشته' },
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'سبزیجات و گوجه تازه' },
        { src: './assets/images/ingredients/chicken_jalapeno_crouton.webp', alt: 'هالوپینو تند' },
        { src: './assets/images/ingredients/fourcheese_parmesan_blue.webp', alt: 'پنیر هالومی و پارمزان' }
      ],
      'smoked-crispy-chicken-burger': [
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'کاهو کرانچی و گوجه' },
        { src: './assets/images/ingredients/fourcheese_cheese_wedge.webp', alt: 'پنیر گودا و چدار' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'سیر دودی آیولی' },
        { src: './assets/images/ingredients/spicylight_tomato_flakes.webp', alt: 'چاشنی باربیکیو دودی' }
      ],
      'philly-cheesesteak-yumzi': [
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پیاز کاراملی و چدار کهنه' },
        { src: './assets/images/ingredients/truffle_basil.webp', alt: 'آویشن و ریحان تازه' },
        { src: './assets/images/ingredients/truffle_mushroom.webp', alt: 'قارچ گریل' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'سیر تفت‌داده‌شده' }
      ],
      'club-avocado-sandwich': [
        { src: './assets/images/ingredients/sandwich_avocado.webp', alt: 'ورقه‌های آووکادو تازه' },
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'کاهو فرانسوی و گوجه' },
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'سیب‌زمینی کناری طلایی' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'آیولی سیر دست‌ساز' }
      ],
      // Appetizers
      'bomb-fries': [
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'سیب‌زمینی برشته ترد' },
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پنیر چدار غلیظ' },
        { src: './assets/images/ingredients/spicylight_jalapeno.webp', alt: 'هالوپینو تازه' },
        { src: './assets/images/ingredients/pepperoni_chili.webp', alt: 'فلفل و ادویه یامزی' }
      ],
      'truffle-parmesan-fries': [
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'سیب‌زمینی دست‌چین برشته' },
        { src: './assets/images/ingredients/truffle_truffle.webp', alt: 'ترافل سیاه ایتالیایی' },
        { src: './assets/images/ingredients/fourcheese_parmesan_blue.webp', alt: 'پارمزان ۲۴ ماهه' },
        { src: './assets/images/ingredients/spicylight_basil_oregano.webp', alt: 'رزماری و سبزیجات معطر' }
      ],
      'crispy-onion-rings': [
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'حلقه‌های پیاز سوخاری طلایی' },
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پیاز شیرین و دیپ پنیر' },
        { src: './assets/images/ingredients/pepperoni_chili.webp', alt: 'ادویه چیپوتله دودی' },
        { src: './assets/images/ingredients/spicylight_tomato_flakes.webp', alt: 'پول‌بیبر و ادویه تند' }
      ],
      'caesar-crispy-salad': [
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'کاهو رسمی ترد' },
        { src: './assets/images/ingredients/chicken_jalapeno_crouton.webp', alt: 'نان کروتان سیر تست‌شده' },
        { src: './assets/images/ingredients/fourcheese_parmesan_blue.webp', alt: 'پنیر پارمزان ورقه‌ای' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'سیر سس سزار' }
      ],
      // Chicken
      'chicken-strips': [
        { src: './assets/images/ingredients/chicken_honey_sesame.webp', alt: 'سس عسل و کنجد' },
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'سیب‌زمینی تنوری ترد' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'سس سیر و عسل' },
        { src: './assets/images/ingredients/spicylight_basil_oregano.webp', alt: 'ادویه و سبزیجات تازه' }
      ],
      'buffalo-honey-wings': [
        { src: './assets/images/ingredients/chicken_honey_sesame.webp', alt: 'عسل طبیعی و کنجد برشته' },
        { src: './assets/images/ingredients/pepperoni_chili.webp', alt: 'فلفل چیلی بوفالو' },
        { src: './assets/images/ingredients/spicylight_jalapeno.webp', alt: 'فلفل تند مکزیکی' },
        { src: './assets/images/ingredients/spicylight_basil_oregano.webp', alt: 'پیازچه و سبزیجات معطر' }
      ],
      'golden-chicken-bucket': [
        { src: './assets/images/ingredients/chicken_honey_sesame.webp', alt: 'کنجد سفید و گلیز عسل' },
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'سیب‌زمینی سوخاری ترد' },
        { src: './assets/images/ingredients/fourcheese_garlic.webp', alt: 'سس سیر اختصاصی' },
        { src: './assets/images/ingredients/spicylight_tomato_flakes.webp', alt: 'سس باربیکیو دودی' }
      ],
      'spicy-mexican-tenders': [
        { src: './assets/images/ingredients/chicken_jalapeno_crouton.webp', alt: 'فلفل هالوپینو تازه' },
        { src: './assets/images/ingredients/pepperoni_chili.webp', alt: 'فلفل کاین و چیلی' },
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'دیپ پنیر چدار گرم' },
        { src: './assets/images/ingredients/spicylight_tomato_flakes.webp', alt: 'پاپریکا دودی' }
      ],
      // Drinks
      'cyber-blueberry-elixir': [
        { src: './assets/images/ingredients/drink_blueberries_ice.webp', alt: 'بلوبری تازه ارگانیک' },
        { src: './assets/images/ingredients/drink_mint_lime.webp', alt: 'برگ نعنای تازه و لیمو' },
        { src: './assets/images/ingredients/dessert_raspberry_mint.webp', alt: 'میوه‌های جنگلی و نعنا' },
        { src: './assets/images/ingredients/fourcheese_basil.webp', alt: 'برگ‌های معطر تازه' }
      ],
      'galaxy-mint-mojito': [
        { src: './assets/images/ingredients/drink_mint_lime.webp', alt: 'لیموترش تازه و نعنا' },
        { src: './assets/images/ingredients/drink_blueberries_ice.webp', alt: 'بلوبری خنک تازه' },
        { src: './assets/images/ingredients/truffle_basil.webp', alt: 'برگ‌های سبز معطر' },
        { src: './assets/images/ingredients/sandwich_avocado.webp', alt: 'طراوت سبز مرکبات' }
      ],
      'saffron-mango-elixir': [
        { src: './assets/images/ingredients/drink_mango_saffron.webp', alt: 'انبه تازه و زعفران قائنات' },
        { src: './assets/images/ingredients/drink_mint_lime.webp', alt: 'لیمو و نعنای خنک' },
        { src: './assets/images/ingredients/chicken_honey_sesame.webp', alt: 'شهد طبیعی طلایی' },
        { src: './assets/images/ingredients/drink_blueberries_ice.webp', alt: 'بلوبری ارگانیک' }
      ],
      'dark-hazelnut-shake': [
        { src: './assets/images/ingredients/drink_hazelnut_choco.webp', alt: 'فندق برشته و شکلات تلخ' },
        { src: './assets/images/ingredients/dessert_walnut_caramel.webp', alt: 'کارامل و مغز برشته' },
        { src: './assets/images/ingredients/dessert_raspberry_mint.webp', alt: 'تمشک و نعنای تازه' },
        { src: './assets/images/ingredients/truffle_truffle.webp', alt: 'پودر کاکائوی تیره' }
      ],
      // Desserts
      'dark-velvet-lava-cake': [
        { src: './assets/images/ingredients/drink_hazelnut_choco.webp', alt: 'شکلات تلخ ۷۰٪ بلژیکی' },
        { src: './assets/images/ingredients/dessert_raspberry_mint.webp', alt: 'تمشک تازه و نعنا' },
        { src: './assets/images/ingredients/dessert_walnut_caramel.webp', alt: 'فندق کاراملیزه و گردو' },
        { src: './assets/images/ingredients/chicken_honey_sesame.webp', alt: 'عطر طلایی کارامل' }
      ],
      'salted-caramel-cheesecake': [
        { src: './assets/images/ingredients/dessert_walnut_caramel.webp', alt: 'سالتد کارامل و مغز برشته' },
        { src: './assets/images/ingredients/drink_hazelnut_choco.webp', alt: 'فندق بو داده' },
        { src: './assets/images/ingredients/dessert_raspberry_mint.webp', alt: 'برگ نعنای تازه' },
        { src: './assets/images/ingredients/chicken_honey_sesame.webp', alt: 'شهد کاراملی' }
      ],
      'double-fudge-brownie': [
        { src: './assets/images/ingredients/dessert_walnut_caramel.webp', alt: 'مغز گردوی تازه و تافی' },
        { src: './assets/images/ingredients/drink_hazelnut_choco.webp', alt: 'شکلات کاکائویی خالص' },
        { src: './assets/images/ingredients/dessert_raspberry_mint.webp', alt: 'تمشک و نعنا' },
        { src: './assets/images/ingredients/truffle_basil.webp', alt: 'برگ تازه گارنیش' }
      ],
      // Combos
      'royal-yumzi-combo': [
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'برگر دوبل با پنیر کهنه' },
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'سیب‌زمینی دست‌چین' },
        { src: './assets/images/ingredients/drink_blueberries_ice.webp', alt: 'کوکتل طبیعی بلوبری' },
        { src: './assets/images/ingredients/truffle_truffle.webp', alt: 'عطر ترافل سیاه' }
      ],
      'megatron-duo-combo': [
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'دبل برگر مگاترون' },
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'سیب‌زمینی و حلقه‌پیاز سوخاری' },
        { src: './assets/images/ingredients/drink_mint_lime.webp', alt: 'موهیتو کهکشانی' },
        { src: './assets/images/ingredients/drink_mango_saffron.webp', alt: 'اکسیر زعفران انبه' }
      ],
      'crispy-chicken-feast-combo': [
        { src: './assets/images/ingredients/chicken_honey_sesame.webp', alt: 'مرغ سوخاری طلایی' },
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'سیب‌زمینی بمب پنیری' },
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'دیپ پنیر چدار' },
        { src: './assets/images/ingredients/drink_mint_lime.webp', alt: 'نوشیدنی خنک' }
      ],
      'truffle-pizza-party-combo': [
        { src: './assets/images/ingredients/truffle_mushroom.webp', alt: 'پیتزا ترافل ۳۶ سانتی' },
        { src: './assets/images/ingredients/appetizer_fries_rings.webp', alt: 'حلقه‌پیاز سوخاری' },
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'سالاد سزار گورمه' },
        { src: './assets/images/ingredients/drink_blueberries_ice.webp', alt: 'کوکتل اکسیر یامزی' }
      ]
    };

    function getCornerIngredientsMarkup(itemId) {
      var fallbackSet = [
        { src: './assets/images/ingredients/burger_cheddar_onion.webp', alt: 'پنیر و مواد تازه' },
        { src: './assets/images/ingredients/burger_lettuce_tomato.webp', alt: 'سبزیجات تازه' },
        { src: './assets/images/ingredients/truffle_basil.webp', alt: 'ریحان تازه' },
        { src: './assets/images/ingredients/pepperoni_chili.webp', alt: 'چاشنی دست‌ساز' }
      ];
      var cornerItems = ITEM_INGREDIENTS[itemId] || fallbackSet;
      var positions = [
        'top-[164px] sm:top-10 right-3 sm:right-14 md:right-20 lg:right-36 w-14 h-14 sm:w-28 sm:h-28 md:w-32 md:h-32 pizza-float-anim-a',
        'top-[164px] sm:top-10 left-3 sm:left-14 md:left-20 lg:left-36 w-14 h-14 sm:w-28 sm:h-28 md:w-32 md:h-32 pizza-float-anim-b',
        'bottom-3 sm:bottom-6 right-3 sm:right-14 md:right-24 w-14 h-14 sm:w-28 sm:h-28 md:w-32 md:h-32 pizza-float-anim-b',
        'bottom-3 sm:bottom-6 left-3 sm:left-14 md:left-24 w-14 h-14 sm:w-28 sm:h-28 md:w-32 md:h-32 pizza-float-anim-a'
      ];

      return cornerItems
        .map(function (item, idx) {
          var cleanSrc = item.src + (item.src.indexOf('?') === -1 ? '?v=20261213-4' : '');
          return (
            '<div class="pizza-float-slot ' +
            positions[idx] +
            '">' +
            '<img src="' +
            cleanSrc +
            '" alt="' +
            item.alt +
            '" referrerpolicy="no-referrer" loading="eager" class="pizza-float-img" />' +
            '</div>'
          );
        })
        .join('');
    }

    var slides = items.map(function (p) {
      var theme = ITEM_THEMES[p.id] || {
        shortName: p.name.split(' ').slice(0, 2).join(' '),
        gradient: 'linear-gradient(135deg, #4b2d00 0%, #b87a08 52%, #1a1204 100%)',
        btnBg: 'linear-gradient(135deg, #f3c44b 0%, #c8870b 100%)',
        btnText: '#241600',
        btnBorder: 'rgba(255, 224, 140, 0.5)',
        btnShadow: '0 12px 28px -6px rgba(200, 135, 11, 0.65)',
        accent: '#ffd278',
        roundImage: p.image,
        isRoundPie: false
      };
      return {
        product: p,
        name: p.name,
        shortName: theme.shortName || p.name,
        desc: p.description || p.subtitle,
        image: theme.roundImage || p.image,
        isRoundPie: Boolean(theme.isRoundPie),
        gradient: theme.gradient,
        btnBg: theme.btnBg,
        btnText: theme.btnText,
        btnBorder: theme.btnBorder,
        btnShadow: theme.btnShadow,
        accent: theme.accent
      };
    });

    var bannerTagline = CATEGORY_TAGLINES[catKey] || CATEGORY_TAGLINES.all;

    rootEl.innerHTML =
      '<div class="pizza-rotator-stage" dir="rtl">' +
      '<div id="pizza-bg-overlay" class="pizza-rotator-bg"></div>' +
      '<div class="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-[#0b0d0d]/70 via-transparent to-[#0b0d0d]"></div>' +
      '<div id="pizza-floating-ingredients" class="pizza-floating-stage" aria-hidden="true"></div>' +
      '<div class="relative z-10 max-w-2xl mx-auto pt-6 sm:pt-8 px-6 text-center space-y-3">' +
      '<p id="pizza-rotator-tagline" class="text-[11px] sm:text-xs font-semibold text-[#ffd278] tracking-wide transition-colors duration-500">' +
      C.escapeHtml(bannerTagline) +
      '</p>' +
      '<h1 id="pizza-rotator-title" class="text-2xl sm:text-3xl md:text-[42px] font-extrabold text-white tracking-tight leading-snug"></h1>' +
      '<p id="pizza-rotator-desc" class="text-xs sm:text-sm text-white/85 max-w-xl mx-auto leading-relaxed truncate"></p>' +
      '<div class="pt-2 flex flex-wrap items-center justify-center gap-3">' +
      '<a id="pizza-rotator-detail-link" href="./products.html?cat=' +
      encodeURIComponent(catKey) +
      '" class="px-4 sm:px-5 py-2.5 rounded-full border border-transparent text-xs sm:text-sm font-bold hover:brightness-110 transition-all duration-500 shadow-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">' +
      '<span>مشاهده و سفارش</span>' +
      '<span class="material-symbols-outlined text-base">arrow_back</span>' +
      '</a>' +
      '<button type="button" id="pizza-rotator-quick-add" class="px-4 sm:px-5 py-2.5 rounded-full glass-panel text-white text-xs sm:text-sm font-medium hover:bg-white/15 transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">' +
      '<span id="pizza-rotator-cart-icon" class="material-symbols-outlined text-base text-[#ffd278] transition-colors duration-500">add_shopping_cart</span>' +
      '<span id="pizza-rotator-price" class="tabular-nums"></span>' +
      '</button>' +
      '</div>' +
      '</div>' +
      '<div class="absolute top-[68%] md:top-[75%] inset-x-0 -translate-y-1/2 flex justify-between items-center px-3 sm:px-7 z-20 pointer-events-none" dir="ltr">' +
      '<button type="button" id="pizza-prev-btn" aria-label="آیتم قبلی" class="pointer-events-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-white/35 bg-black/25 backdrop-blur-sm text-white hover:bg-white/15 hover:border-[#ffd278] transition-all flex items-center justify-center cursor-pointer">' +
      '<span class="material-symbols-outlined text-2xl">chevron_left</span>' +
      '</button>' +
      '<button type="button" id="pizza-next-btn" aria-label="آیتم بعدی" class="pointer-events-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-white/35 bg-black/25 backdrop-blur-sm text-white hover:bg-white/15 hover:border-[#ffd278] transition-all flex items-center justify-center cursor-pointer">' +
      '<span class="material-symbols-outlined text-2xl">chevron_right</span>' +
      '</button>' +
      '</div>' +
      '<div class="pizza-rotator-circle" dir="ltr">' +
      '<div id="pizza-ring" class="pizza-rotator-ring"></div>' +
      '<div id="pizza-indicator-ring" class="pizza-rotator-indicator-ring">' +
      '<div id="pizza-indicator-dot" class="pizza-rotator-indicator-dot"></div>' +
      '</div>' +
      '</div>' +
      '<div class="pizza-rotator-hero">' +
      '<div id="pizza-pie-container" class="pizza-rotator-pie-box"></div>' +
      '</div>' +
      '</div>';

    var bgOverlay = document.getElementById('pizza-bg-overlay');
    var floatingStage = document.getElementById('pizza-floating-ingredients');
    var ring = document.getElementById('pizza-ring');
    var indicatorRing = document.getElementById('pizza-indicator-ring');
    var indicatorDot = document.getElementById('pizza-indicator-dot');
    var pieContainer = document.getElementById('pizza-pie-container');
    var taglineEl = document.getElementById('pizza-rotator-tagline');
    var titleEl = document.getElementById('pizza-rotator-title');
    var descEl = document.getElementById('pizza-rotator-desc');
    var detailLink = document.getElementById('pizza-rotator-detail-link');
    var quickAddBtn = document.getElementById('pizza-rotator-quick-add');
    var cartIconEl = document.getElementById('pizza-rotator-cart-icon');
    var priceEl = document.getElementById('pizza-rotator-price');
    var prevBtn = document.getElementById('pizza-prev-btn');
    var nextBtn = document.getElementById('pizza-next-btn');

    var currentIndex = 0;
    var currentVirtualIndex = 0;
    var totalItems = slides.length;
    var isAnimating = false;
    var isMobile = global.innerWidth < 768;

    function getLayoutConfig() {
      isMobile = global.innerWidth < 768;
      if (isMobile) {
        var stepMob = 360 / totalItems;
        return {
          isMobile: true,
          angleStep: stepMob,
          startAngle: 0,
          ringOffset: 0
        };
      }
      var maxArc = totalItems >= 6 ? 156 : 160;
      var stepDesk = Math.min(38, maxArc / Math.max(1, totalItems - 1));
      var startDesk = -((totalItems - 1) / 2) * stepDesk;
      return {
        isMobile: false,
        angleStep: stepDesk,
        startAngle: startDesk,
        ringOffset: 0
      };
    }

    function applyBackground(targetEl, slide) {
      targetEl.style.backgroundColor = '#1a1408';
      targetEl.style.backgroundImage =
        'radial-gradient(circle at 50% 72%, rgba(255, 210, 120, 0.18), transparent 56%), ' +
        slide.gradient;
    }

    function updateMeta(slide) {
      if (titleEl) titleEl.textContent = slide.name;
      if (descEl) {
        descEl.textContent = slide.desc;
        descEl.title = slide.desc;
      }
      if (detailLink) {
        detailLink.href = './product.html?id=' + encodeURIComponent(slide.product.id);
        detailLink.style.backgroundImage = slide.btnBg;
        detailLink.style.color = slide.btnText;
        detailLink.style.borderColor = slide.btnBorder;
        detailLink.style.boxShadow = slide.btnShadow;
      }
      if (taglineEl) taglineEl.style.color = slide.accent;
      if (cartIconEl) cartIconEl.style.color = slide.accent;
      if (indicatorDot) {
        indicatorDot.style.backgroundColor = slide.accent;
        indicatorDot.style.boxShadow = '0 0 14px ' + slide.accent;
      }
      if (priceEl) priceEl.textContent = C.formatPrice(slide.product.price) + ' تومان';
    }

    function renderFloatingIngredients(itemId, animated) {
      if (!floatingStage) return;
      function mountSlots(shouldAnimate) {
        floatingStage.innerHTML = '';
        var wrapper = document.createElement('div');
        wrapper.innerHTML = getCornerIngredientsMarkup(itemId);
        var newSlots = Array.prototype.slice.call(wrapper.children);
        newSlots.forEach(function (slot, i) {
          floatingStage.appendChild(slot);
          if (shouldAnimate && typeof slot.animate === 'function') {
            var enterX = i % 2 === 0 ? 32 : -32;
            slot.animate(
              [
                { opacity: 0, transform: 'scale(0.45) translate3d(' + enterX + 'px, 26px, -40px) rotate(-18deg)' },
                { opacity: 1, transform: 'scale(1) translate3d(0, 0, 28px) rotate(0deg)' }
              ],
              { duration: 520, delay: i * 45, easing: 'cubic-bezier(0.34, 1.45, 0.64, 1)', fill: 'backwards' }
            );
          }
        });
      }

      var oldSlots = Array.prototype.slice.call(floatingStage.querySelectorAll('.pizza-float-slot'));
      if (animated && oldSlots.length && typeof oldSlots[0].animate === 'function') {
        oldSlots.forEach(function (slot, i) {
          var shiftX = i % 2 === 0 ? 28 : -28;
          slot.animate(
            [
              { opacity: 1, transform: 'scale(1) translate3d(0, 0, 24px)' },
              { opacity: 0, transform: 'scale(0.55) translate3d(' + shiftX + 'px, -24px, -60px) rotate(18deg)' }
            ],
            { duration: 240, easing: 'ease-in', fill: 'forwards' }
          );
        });
        setTimeout(function () {
          mountSlots(true);
        }, 240);
      } else {
        mountSlots(false);
      }
    }

    function updateRingClasses(config) {
      var labels = ring.querySelectorAll('.pizza-rotator-label');
      labels.forEach(function (lbl, idx) {
        lbl.classList.toggle('is-active', idx === currentIndex);
        if (config.isMobile) {
          var prevIdx = (currentIndex - 1 + totalItems) % totalItems;
          var nextIdx = (currentIndex + 1) % totalItems;
          if (idx === currentIndex) {
            lbl.style.opacity = '1';
            lbl.style.pointerEvents = 'auto';
          } else if (idx === prevIdx || idx === nextIdx) {
            lbl.style.opacity = '0.55';
            lbl.style.pointerEvents = 'auto';
          } else {
            lbl.style.opacity = '0';
            lbl.style.pointerEvents = 'none';
          }
        } else {
          lbl.style.opacity = '';
          lbl.style.pointerEvents = '';
        }
      });
    }

    function createPieImg(slide) {
      var img = document.createElement('img');
      img.src = slide.image;
      img.alt = slide.name;
      img.referrerPolicy = 'no-referrer';
      img.className = slide.isRoundPie
        ? 'pizza-rotator-pie-img'
        : 'pizza-rotator-pie-img pizza-rotator-pie-img--fit';
      img.onerror = function () {
        img.onerror = null;
        img.src = slide.product.image || FALLBACK_FOOD_IMG;
      };
      return img;
    }

    function goToSlide(newIndex) {
      if (isAnimating || newIndex === currentIndex) return;
      isAnimating = true;
      var oldIndex = currentIndex;
      currentIndex = newIndex;
      var slide = slides[currentIndex];
      var config = getLayoutConfig();

      updateRingClasses(config);
      renderFloatingIngredients(slide.product.id, true);

      if (config.isMobile) {
        var ringAngle = -currentVirtualIndex * config.angleStep + config.ringOffset;
        ring.style.transform = 'rotate(' + ringAngle + 'deg)';
        if (indicatorRing) indicatorRing.style.transform = 'rotate(0deg)';
      } else {
        ring.style.transform = 'rotate(0deg)';
        var indicatorAngle = config.startAngle + currentIndex * config.angleStep;
        if (indicatorRing) indicatorRing.style.transform = 'rotate(' + indicatorAngle + 'deg)';
      }

      // Crossfade background
      var fadeLayer = document.createElement('div');
      fadeLayer.className = 'pizza-rotator-bg-layer';
      fadeLayer.style.opacity = '0';
      fadeLayer.style.transition = 'opacity 0.65s cubic-bezier(0.65, 0, 0.35, 1)';
      applyBackground(fadeLayer, slide);
      bgOverlay.appendChild(fadeLayer);
      global.requestAnimationFrame(function () {
        fadeLayer.style.opacity = '1';
      });
      setTimeout(function () {
        applyBackground(bgOverlay, slide);
        if (fadeLayer.parentNode) fadeLayer.parentNode.removeChild(fadeLayer);
      }, 680);

      // Text & CTA matched color transition
      var textTargets = [titleEl, descEl].filter(Boolean);
      textTargets.forEach(function (el) {
        el.style.transition = 'opacity 0.28s ease, transform 0.28s ease';
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
      });
      setTimeout(function () {
        updateMeta(slide);
        textTargets.forEach(function (el) {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        });
      }, 220);

      // Rotating circular food showcase transition
      var oldImg = pieContainer.querySelector('img.pizza-rotator-pie-img');
      var newImg = createPieImg(slide);
      var dir = newIndex > oldIndex ? 1 : -1;
      if (oldIndex === totalItems - 1 && newIndex === 0) dir = 1;
      if (oldIndex === 0 && newIndex === totalItems - 1) dir = -1;

      pieContainer.appendChild(newImg);

      if (typeof newImg.animate === 'function') {
        if (oldImg) {
          var outAnim = oldImg.animate(
            [
              { transform: 'rotate(0deg) scale(1)', opacity: 1 },
              { transform: 'rotate(' + -dir * 45 + 'deg) scale(0.94)', opacity: 0 }
            ],
            { duration: 600, easing: 'cubic-bezier(0.55, 0, 0.75, 0.5)', fill: 'forwards' }
          );
          outAnim.onfinish = function () {
            if (oldImg.parentNode) oldImg.parentNode.removeChild(oldImg);
          };
        }
        var inAnim = newImg.animate(
          [
            { transform: 'rotate(' + dir * 45 + 'deg) scale(0.95)', opacity: 0 },
            { transform: 'rotate(0deg) scale(1)', opacity: 1 }
          ],
          { duration: 650, easing: 'cubic-bezier(0.34, 1.4, 0.64, 1)', fill: 'forwards' }
        );
        inAnim.onfinish = function () {
          isAnimating = false;
        };
      } else {
        if (oldImg && oldImg.parentNode) oldImg.parentNode.removeChild(oldImg);
        isAnimating = false;
      }
    }

    function buildRing() {
      ring.innerHTML = '';
      var config = getLayoutConfig();
      slides.forEach(function (slide, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pizza-rotator-label';
        btn.textContent = slide.shortName;
        var angle = config.startAngle + idx * config.angleStep;
        btn.style.transform = 'rotate(' + angle + 'deg)';
        btn.addEventListener('click', function () {
          if (!isAnimating && idx !== currentIndex) {
            if (config.isMobile) {
              var diff = idx - currentIndex;
              if (diff > totalItems / 2) diff -= totalItems;
              if (diff < -totalItems / 2) diff += totalItems;
              currentVirtualIndex += diff;
            }
            goToSlide(idx);
          }
        });
        ring.appendChild(btn);
      });

      var activeSlide = slides[currentIndex];
      updateMeta(activeSlide);
      applyBackground(bgOverlay, activeSlide);
      updateRingClasses(config);
      renderFloatingIngredients(activeSlide.product.id, false);

      if (config.isMobile) {
        var ringAngle = -currentVirtualIndex * config.angleStep + config.ringOffset;
        ring.style.transform = 'rotate(' + ringAngle + 'deg)';
        if (indicatorRing) indicatorRing.style.transform = 'rotate(0deg)';
      } else {
        ring.style.transform = 'rotate(0deg)';
        var indicatorAngle = config.startAngle + currentIndex * config.angleStep;
        if (indicatorRing) indicatorRing.style.transform = 'rotate(' + indicatorAngle + 'deg)';
      }

      pieContainer.innerHTML = '';
      pieContainer.appendChild(createPieImg(activeSlide));
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (isAnimating) return;
        currentVirtualIndex--;
        var nextIdx = (currentIndex - 1 + totalItems) % totalItems;
        goToSlide(nextIdx);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (isAnimating) return;
        currentVirtualIndex++;
        var nextIdx = (currentIndex + 1) % totalItems;
        goToSlide(nextIdx);
      });
    }

    if (quickAddBtn) {
      quickAddBtn.addEventListener('click', function () {
        var active = slides[currentIndex];
        if (active && active.product) addToCart(active.product);
      });
    }

    activeBannerResizeHandler = function () {
      if (!document.body.contains(ring)) return;
      var nowMobile = global.innerWidth < 768;
      if (nowMobile !== isMobile) {
        buildRing();
      }
    };
    global.addEventListener('resize', activeBannerResizeHandler);

    buildRing();
  }

  function initProductsPage() {
    var MENU_TABS = [
      { id: 'all', label: 'همه محصولات' },
      { id: 'burgers', label: 'برگرها' },
      { id: 'pizzas', label: 'پیتزاها' },
      { id: 'sandwiches', label: 'ساندویچ‌ها' },
      { id: 'appetizers', label: 'پیش‌غذا' },
      { id: 'chicken', label: 'مرغ و استریپس' },
      { id: 'drinks', label: 'نوشیدنی‌ها' },
      { id: 'desserts', label: 'دسرها' },
      { id: 'combos', label: 'کمبوها' }
    ];

    var params = new URLSearchParams(global.location.search);
    var catParam = params.get('cat') || 'all';
    var validCat = MENU_TABS.some(function (t) {
      return t.id === catParam;
    })
      ? catParam
      : 'all';

    var localState = {
      category: validCat,
      searchQuery: '',
      showFilters: false,
      sortBy: 'popular',
      spicyOnly: false,
      maxCalories: 2500
    };

    var searchInput = document.getElementById('menu-search-input');
    var filterToggleBtn = document.getElementById('menu-filter-toggle');
    var filterPanel = document.getElementById('menu-filter-panel');
    var sortSelect = document.getElementById('menu-sort-select');
    var calRange = document.getElementById('menu-calories-range');
    var calLabel = document.getElementById('menu-calories-label');
    var spicyCheckbox = document.getElementById('menu-spicy-checkbox');
    var resetBtn = document.getElementById('menu-reset-filters');
    var tabsEl = document.getElementById('menu-category-tabs');
    var gridEl = document.getElementById('menu-products-grid');
    var pizzaBannerEl = document.getElementById('pizza-rotating-banner');
    var standardBannerEl = document.getElementById('menu-standard-banner');

    function syncCategoryBanner() {
      var showRotating = Boolean(pizzaBannerEl);
      if (pizzaBannerEl) {
        pizzaBannerEl.classList.toggle('hidden', !showRotating);
        renderCategoryRotatingBanner(pizzaBannerEl, localState.category);
      }
      if (standardBannerEl) {
        standardBannerEl.classList.toggle('hidden', showRotating);
      }
    }

    function renderTabs() {
      if (!tabsEl) return;
      tabsEl.innerHTML = MENU_TABS.map(function (tab) {
        var active = localState.category === tab.id;
        return (
          '<button type="button" data-menu-cat="' +
          tab.id +
          '" class="px-5 py-3 rounded-full text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer ' +
          (active
            ? 'bg-[#f0b209] text-[#402d00] font-bold shadow-md'
            : 'bg-[#1e2020] hover:bg-[#282a2b] text-[#e2e2e2] border border-[#504533]/25') +
          '">' +
          tab.label +
          '</button>'
        );
      }).join('');

      tabsEl.querySelectorAll('[data-menu-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          localState.category = btn.getAttribute('data-menu-cat');
          if (global.history && typeof global.history.replaceState === 'function') {
            var nextUrl =
              localState.category === 'all'
                ? global.location.pathname
                : global.location.pathname + '?cat=' + encodeURIComponent(localState.category);
            global.history.replaceState(null, '', nextUrl);
          }
          syncCategoryBanner();
          renderTabs();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      if (!gridEl) return;
      var q = localState.searchQuery.trim().toLowerCase();
      var list = C.PRODUCTS.filter(function (p) {
        if (localState.category !== 'all' && p.category !== localState.category) return false;
        if (localState.spicyOnly && !p.spicy) return false;
        if (p.calories > localState.maxCalories) return false;
        if (q) {
          var hay = (p.name + ' ' + p.subtitle + ' ' + p.description + ' ' + p.categoryLabel).toLowerCase();
          return hay.indexOf(q) !== -1;
        }
        return true;
      });

      if (localState.sortBy === 'price-asc') {
        list = list.slice().sort(function (a, b) {
          return a.price - b.price;
        });
      } else if (localState.sortBy === 'price-desc') {
        list = list.slice().sort(function (a, b) {
          return b.price - a.price;
        });
      } else if (localState.sortBy === 'calories-asc') {
        list = list.slice().sort(function (a, b) {
          return a.calories - b.calories;
        });
      }

      if (list.length === 0) {
        gridEl.className = '';
        gridEl.innerHTML =
          '<div class="glass-panel rounded-2xl p-12 text-center space-y-4">' +
          '<span class="material-symbols-outlined text-5xl text-[#9c8f79]">search_off</span>' +
          '<h3 class="text-lg font-bold text-[#e2e2e2]">محصولی با این فیلترها پیدا نشد</h3>' +
          '<p class="text-sm text-[#d4c5ac]">عبارت جستجو یا دسته‌بندی را تغییر دهید تا سایر غذاهای یامزی نمایش داده شوند.</p>' +
          '<button type="button" id="menu-empty-reset" class="px-6 py-2.5 rounded-full bg-[#f0b209] text-[#402d00] text-sm font-bold cursor-pointer">نمایش همه محصولات</button>' +
          '</div>';
        var emptyReset = document.getElementById('menu-empty-reset');
        if (emptyReset) emptyReset.addEventListener('click', resetAllFilters);
        return;
      }

      gridEl.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
      gridEl.innerHTML = list
        .map(function (product) {
          return (
            '<div class="bg-[#1e2020] border border-[#504533]/25 rounded-xl overflow-hidden shadow-lg flex flex-col justify-between transition-all hover:border-[#ffd278]">' +
            '<a href="./product.html?id=' +
            encodeURIComponent(product.id) +
            '" class="h-52 relative w-full group block text-right bg-[#1a1c1c] overflow-hidden">' +
            getProductImageTag(
              product.image,
              product.name,
              'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
            ) +
            '<span class="absolute top-3 right-3 bg-[#121414]/85 backdrop-blur-md px-3 py-1 rounded-lg text-xs text-[#ffd278] font-bold tabular-nums">' +
            C.toPersianDigits(product.calories) +
            ' کیلوکالری</span>' +
            '</a>' +
            '<div class="p-5 flex flex-col gap-4 flex-grow">' +
            '<div>' +
            '<a href="./product.html?id=' +
            encodeURIComponent(product.id) +
            '" class="text-right text-lg font-bold text-[#e2e2e2] hover:text-[#ffd278] transition-colors mb-1 block">' +
            C.escapeHtml(product.name) +
            '</a>' +
            '<p class="text-[#d4c5ac] text-xs leading-relaxed line-clamp-2">' +
            C.escapeHtml(product.subtitle) +
            '</p>' +
            '</div>' +
            '<div class="flex justify-between items-center mt-auto pt-4 border-t border-[#504533]/25 gap-2">' +
            '<span class="text-base text-[#ffd278] font-bold tabular-nums">' +
            C.formatPrice(product.price) +
            ' تومان</span>' +
            '<button type="button" data-add-product="' +
            C.escapeHtml(product.id) +
            '" class="bg-[#f0b209] text-[#402d00] px-4 py-2 rounded-full text-xs font-bold hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0">افزودن به سبد خرید</button>' +
            '</div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      gridEl.querySelectorAll('[data-add-product]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-add-product');
          var prod = C.PRODUCTS.find(function (p) {
            return p.id === id;
          });
          if (prod) addToCart(prod);
        });
      });
    }

    function resetAllFilters() {
      localState.searchQuery = '';
      localState.sortBy = 'popular';
      localState.spicyOnly = false;
      localState.maxCalories = 2500;
      localState.category = 'all';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'popular';
      if (calRange) calRange.value = '2500';
      if (calLabel) calLabel.textContent = 'سقف کالری: تا ' + C.toPersianDigits(2500) + ' کیلوکالری';
      if (spicyCheckbox) spicyCheckbox.checked = false;
      syncCategoryBanner();
      renderTabs();
      renderGrid();
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        localState.searchQuery = searchInput.value;
        renderGrid();
      });
    }

    if (filterToggleBtn && filterPanel) {
      filterToggleBtn.addEventListener('click', function () {
        localState.showFilters = !localState.showFilters;
        filterPanel.classList.toggle('hidden', !localState.showFilters);
        filterPanel.classList.toggle('grid', localState.showFilters);
        filterToggleBtn.className =
          'flex items-center justify-center gap-2 px-5 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ' +
          (localState.showFilters
            ? 'bg-[#f0b209]/20 border-[#ffd278] text-[#ffd278]'
            : 'bg-[#1e2020] border-[#504533]/40 text-[#e2e2e2] hover:border-[#ffd278]');
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        localState.sortBy = sortSelect.value;
        renderGrid();
      });
    }

    if (calRange) {
      calRange.addEventListener('input', function () {
        localState.maxCalories = Number(calRange.value);
        if (calLabel) {
          calLabel.textContent =
            'سقف کالری: تا ' + C.toPersianDigits(localState.maxCalories) + ' کیلوکالری';
        }
        renderGrid();
      });
    }

    if (spicyCheckbox) {
      spicyCheckbox.addEventListener('change', function () {
        localState.spicyOnly = spicyCheckbox.checked;
        renderGrid();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetAllFilters);
    }

    syncCategoryBanner();
    renderTabs();
    renderGrid();
  }

  function initOffersPage() {
    var OFFER_FILTERS = [
      { id: 'all', label: 'همه محصولات' },
      { id: 'double-burgers', label: 'برگرهای دوبل' },
      { id: 'special-pizzas', label: 'پیتزاهای ویژه' },
      { id: 'bomb-fries', label: 'سیب‌زمینی بمب' },
      { id: 'chicken-strips', label: 'چیکن استریپس' },
      { id: 'combos', label: 'کمبوها' }
    ];
    var OFFER_IDS = [
      'luxury-double-truffle',
      'pepperoni-light-special',
      'bomb-fries',
      'chicken-strips',
      'royal-yumzi-combo',
      'galaxy-slider-trio'
    ];
    var activeFilter = 'all';

    var filtersEl = document.getElementById('offers-filters');
    var gridEl = document.getElementById('offers-grid');

    function initHeroBanner() {
      var bannerEl = document.getElementById('offers-hero-banner');
      var parallaxEl = document.getElementById('offers-hero-parallax');
      var scrollCta = document.getElementById('offers-scroll-cta');
      var spotlightBody = document.getElementById('offers-spotlight-body');
      var prevBtn = document.getElementById('offers-spotlight-prev');
      var nextBtn = document.getElementById('offers-spotlight-next');
      var spotlightBox = document.getElementById('offers-spotlight');

      if (scrollCta && filtersEl) {
        scrollCta.addEventListener('click', function () {
          filtersEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }

      var reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var finePointer =
        window.matchMedia && window.matchMedia('(pointer: fine)').matches;

      if (bannerEl && parallaxEl && !reducedMotion && finePointer) {
        bannerEl.addEventListener('mousemove', function (e) {
          var rect = bannerEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var nx = (e.clientX - rect.left) / rect.width - 0.5;
          var ny = (e.clientY - rect.top) / rect.height - 0.5;
          var rx = (-ny * 4.5).toFixed(2);
          var ry = (nx * 5.5).toFixed(2);
          parallaxEl.style.transform =
            'perspective(1150px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) scale(1.015)';
        });

        bannerEl.addEventListener('mouseleave', function () {
          parallaxEl.style.transform = 'perspective(1150px) rotateX(0deg) rotateY(0deg) scale(1)';
        });
      }

      if (!spotlightBody) return;

      var offerProducts = C.PRODUCTS.filter(function (p) {
        return OFFER_IDS.indexOf(p.id) !== -1;
      });
      if (!offerProducts.length) return;

      var spotIdx = 0;
      var timerId = null;

      function renderSpotlight() {
        var prod = offerProducts[spotIdx];
        if (!prod) return;
        spotlightBody.innerHTML =
          '<div class="flex items-center gap-3 animate-fade-up">' +
          '<a href="./product.html?id=' +
          encodeURIComponent(prod.id) +
          '" class="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-[#ffd278]/25 bg-[#1e2020]">' +
          getProductImageTag(prod.image, prod.name, 'w-full h-full object-cover') +
          '</a>' +
          '<div class="min-w-0 flex-1 text-right">' +
          '<a href="./product.html?id=' +
          encodeURIComponent(prod.id) +
          '" class="block text-sm font-bold text-[#fff8eb] hover:text-[#ffd278] transition-colors truncate">' +
          C.escapeHtml(prod.name) +
          '</a>' +
          '<p class="text-[11px] text-[#d4c5ac] truncate mt-0.5">' +
          C.escapeHtml(prod.categoryLabel || '') +
          '</p>' +
          '<div class="flex items-center justify-between gap-2 mt-1.5">' +
          '<span class="text-xs font-bold text-[#ffd278] tabular-nums whitespace-nowrap">' +
          C.formatPrice(prod.price) +
          ' تومان</span>' +
          '<button type="button" data-spot-add="' +
          C.escapeHtml(prod.id) +
          '" class="px-2.5 py-1 rounded-md bg-[#f0b209] text-[#2b1d00] text-[11px] font-bold hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0">+ سفارش</button>' +
          '</div>' +
          '</div>' +
          '</div>';

        var addBtn = spotlightBody.querySelector('[data-spot-add]');
        if (addBtn) {
          addBtn.addEventListener('click', function () {
            addToCart(prod);
          });
        }
      }

      function stepSpotlight(delta) {
        spotIdx = (spotIdx + delta + offerProducts.length) % offerProducts.length;
        renderSpotlight();
      }

      function startTimer() {
        if (reducedMotion || timerId) return;
        timerId = window.setInterval(function () {
          stepSpotlight(1);
        }, 5200);
      }

      function stopTimer() {
        if (timerId) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          stopTimer();
          stepSpotlight(-1);
          startTimer();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          stopTimer();
          stepSpotlight(1);
          startTimer();
        });
      }
      if (spotlightBox) {
        spotlightBox.addEventListener('mouseenter', stopTimer);
        spotlightBox.addEventListener('mouseleave', startTimer);
      }

      renderSpotlight();
      startTimer();
    }

    function renderFilters() {
      if (!filtersEl) return;
      filtersEl.innerHTML = OFFER_FILTERS.map(function (f) {
        var active = activeFilter === f.id;
        return (
          '<button type="button" data-offer-filter="' +
          f.id +
          '" class="px-5 py-2.5 rounded-full text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer ' +
          (active
            ? 'bg-[#f0b209] text-[#402d00] font-bold shadow-md'
            : 'bg-[#282a2b] text-[#d4c5ac] hover:text-[#e2e2e2] border border-[#504533]/25') +
          '">' +
          f.label +
          '</button>'
        );
      }).join('');

      filtersEl.querySelectorAll('[data-offer-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeFilter = btn.getAttribute('data-offer-filter');
          renderFilters();
          renderGrid();
        });
      });
    }

    function renderGrid() {
      if (!gridEl) return;
      var items = C.PRODUCTS.filter(function (p) {
        return OFFER_IDS.indexOf(p.id) !== -1;
      }).filter(function (p) {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'double-burgers') return p.category === 'burgers';
        if (activeFilter === 'special-pizzas') return p.category === 'pizzas';
        if (activeFilter === 'bomb-fries') return p.category === 'appetizers';
        if (activeFilter === 'chicken-strips') return p.category === 'chicken';
        if (activeFilter === 'combos') return p.category === 'combos' || p.category === 'sandwiches';
        return true;
      });

      gridEl.innerHTML = items
        .map(function (product) {
          return (
            '<div class="bg-[#121414]/75 backdrop-blur-md rounded-xl border border-[#504533]/35 overflow-hidden flex flex-col group hover:border-[#ffd278]/50 transition-all duration-300 shadow-xl">' +
            '<a href="./product.html?id=' +
            encodeURIComponent(product.id) +
            '" class="relative h-56 overflow-hidden w-full block bg-[#1e2020]">' +
            getProductImageTag(
              product.image,
              product.name,
              'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
            ) +
            (product.badge
              ? '<span class="absolute top-3 right-3 bg-[#121414]/85 backdrop-blur-md text-[#ffd278] text-xs font-medium px-3 py-1 rounded-lg border border-[#ffd278]/25">' +
                C.escapeHtml(product.badge) +
                '</span>'
              : '') +
            '</a>' +
            '<div class="p-6 flex flex-col flex-grow justify-between gap-5">' +
            '<div>' +
            '<div class="flex justify-between items-start gap-2 mb-2">' +
            '<h3 class="text-lg font-bold text-[#e2e2e2]">' +
            C.escapeHtml(product.name) +
            '</h3>' +
            '<span class="text-[#ffd278] font-bold text-sm tabular-nums whitespace-nowrap">' +
            C.formatPrice(product.price) +
            ' تومان</span>' +
            '</div>' +
            '<p class="text-[#d4c5ac] text-xs leading-relaxed line-clamp-2">' +
            C.escapeHtml(product.subtitle) +
            '</p>' +
            '</div>' +
            '<div class="flex items-center justify-between pt-4 border-t border-[#504533]/25">' +
            '<a href="./product.html?id=' +
            encodeURIComponent(product.id) +
            '" class="text-[#d4c5ac] hover:text-[#ffd278] transition-colors flex items-center gap-1.5 text-xs font-medium">' +
            '<span class="material-symbols-outlined text-base">visibility</span>' +
            '<span>مشاهده جزئیات</span>' +
            '</a>' +
            '<button type="button" data-add-product="' +
            C.escapeHtml(product.id) +
            '" class="bg-[#f0b209] text-[#402d00] px-4 py-2 rounded-lg text-xs font-bold hover:brightness-110 transition-all flex items-center gap-1 cursor-pointer">' +
            '<span class="material-symbols-outlined text-sm">add</span>' +
            '<span>افزودن</span>' +
            '</button>' +
            '</div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      gridEl.querySelectorAll('[data-add-product]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-add-product');
          var prod = C.PRODUCTS.find(function (p) {
            return p.id === id;
          });
          if (prod) addToCart(prod);
        });
      });
    }

    initHeroBanner();
    renderFilters();
    renderGrid();
  }

  function initOrderPage() {
    var QUICK_CATS = [
      { id: 'all', label: 'همه محصولات', icon: 'local_fire_department' },
      { id: 'burgers', label: 'برگرها', icon: 'lunch_dining' },
      { id: 'pizzas', label: 'پیتزاها', icon: 'local_pizza' },
      { id: 'sandwiches', label: 'ساندویچ‌ها', icon: 'kebab_dining' },
      { id: 'appetizers', label: 'پیش‌غذا', icon: 'restaurant' },
      { id: 'chicken', label: 'مرغ و استریپس', icon: 'set_meal' },
      { id: 'drinks', label: 'نوشیدنی‌ها', icon: 'local_bar' },
      { id: 'desserts', label: 'دسرها', icon: 'cake' },
      { id: 'combos', label: 'کمبوها', icon: 'redeem' }
    ];

    var localState = {
      selectedCat: 'all',
      deliveryMethod: 'courier'
    };

    var catsEl = document.getElementById('order-quick-cats');
    var gridEl = document.getElementById('order-bento-grid');
    var hudCount = document.getElementById('order-hud-count');
    var hudItems = document.getElementById('order-hud-items');
    var hudSubtotal = document.getElementById('order-hud-subtotal');
    var hudShipping = document.getElementById('order-hud-shipping');
    var hudDiscount = document.getElementById('order-hud-discount');
    var hudTotal = document.getElementById('order-hud-total');
    var addressWrapper = document.getElementById('order-address-wrapper');
    var formEl = document.getElementById('order-checkout-form');
    var nameInput = document.getElementById('order-recipient-name');
    var phoneInput = document.getElementById('order-recipient-phone');
    var addressInput = document.getElementById('order-recipient-address');
    var confirmModal = document.getElementById('order-confirmed-modal');

    function renderCats() {
      if (!catsEl) return;
      catsEl.innerHTML = QUICK_CATS.map(function (cat) {
        var active = localState.selectedCat === cat.id;
        return (
          '<button type="button" data-order-cat="' +
          cat.id +
          '" class="flex items-center gap-2 px-5 py-3 rounded-full text-sm shrink-0 transition-all cursor-pointer ' +
          (active
            ? 'bg-[#f0b209] text-[#402d00] font-bold shadow-md'
            : 'glass-panel text-[#e2e2e2] hover:border-[#ffd278]') +
          '">' +
          '<span class="material-symbols-outlined text-lg">' +
          cat.icon +
          '</span>' +
          '<span>' +
          cat.label +
          '</span>' +
          '</button>'
        );
      }).join('');

      catsEl.querySelectorAll('[data-order-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          localState.selectedCat = btn.getAttribute('data-order-cat');
          renderCats();
          renderBentoGrid();
        });
      });
    }

    function renderBentoGrid() {
      if (!gridEl) return;
      var items = C.PRODUCTS.filter(function (p) {
        if (localState.selectedCat === 'all') {
          return (
            p.onlineHighlight ||
            p.id === 'megatron-burger' ||
            p.id === 'pepperoni-pizza' ||
            p.id === 'chicken-strips' ||
            p.id === 'royal-yumzi-combo'
          );
        }
        return p.category === localState.selectedCat;
      });

      gridEl.innerHTML = items
        .map(function (product) {
          return (
            '<div class="glass-panel-gold rounded-xl p-4 flex flex-col justify-between group hover:border-[#ffd278]/50 transition-all duration-300">' +
            '<a href="./product.html?id=' +
            encodeURIComponent(product.id) +
            '" class="relative h-48 rounded-lg overflow-hidden mb-4 w-full block bg-[#1a1c1c]">' +
            getProductImageTag(
              product.image,
              product.name,
              'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
            ) +
            (product.badge
              ? '<span class="absolute top-3 right-3 bg-[#121414]/85 backdrop-blur-md text-[#ffd278] px-3 py-1 rounded-lg text-xs font-medium">' +
                C.escapeHtml(product.badge) +
                '</span>'
              : '') +
            '</a>' +
            '<div class="flex flex-col gap-2">' +
            '<div class="flex justify-between items-start gap-2">' +
            '<a href="./product.html?id=' +
            encodeURIComponent(product.id) +
            '" class="text-base font-bold text-[#e2e2e2] hover:text-[#ffd278] text-right">' +
            C.escapeHtml(product.name) +
            '</a>' +
            '<span class="text-[#ffd278] font-bold text-sm tabular-nums whitespace-nowrap">' +
            C.formatPrice(product.price) +
            ' تومان</span>' +
            '</div>' +
            '<p class="text-xs text-[#d4c5ac] leading-relaxed line-clamp-2">' +
            C.escapeHtml(product.description) +
            '</p>' +
            '<div class="flex justify-between items-center mt-3 pt-3 border-t border-[#504533]/20">' +
            '<span class="text-xs text-[#9c8f79] tabular-nums">' +
            C.toPersianDigits(product.calories) +
            ' کیلوکالری</span>' +
            '<button type="button" data-add-product="' +
            C.escapeHtml(product.id) +
            '" class="bg-[#f0b209] text-[#402d00] px-4 py-2 rounded-lg text-xs font-bold hover:brightness-110 transition-all flex items-center gap-1 cursor-pointer">' +
            '<span class="material-symbols-outlined text-sm">add</span>' +
            '<span>افزودن به سبد</span>' +
            '</button>' +
            '</div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      gridEl.querySelectorAll('[data-add-product]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-add-product');
          var prod = C.PRODUCTS.find(function (p) {
            return p.id === id;
          });
          if (prod) addToCart(prod);
        });
      });
    }

    function renderHud() {
      var subtotal = getCartSubtotal();
      var count = getCartCount();
      var shippingFee = localState.deliveryMethod === 'courier' && subtotal > 0 ? 45000 : 0;
      var premiumDiscount = subtotal >= 300000 ? 60000 : 0;
      var totalPayable = Math.max(0, subtotal + shippingFee - premiumDiscount);

      if (hudCount) hudCount.textContent = C.toPersianDigits(count) + ' آیتم';
      if (hudSubtotal) hudSubtotal.textContent = C.formatPrice(subtotal) + ' تومان';
      if (hudShipping) {
        hudShipping.textContent = shippingFee > 0 ? C.formatPrice(shippingFee) + ' تومان' : 'رایگان';
      }
      if (hudDiscount) {
        hudDiscount.textContent =
          premiumDiscount > 0 ? '- ' + C.formatPrice(premiumDiscount) + ' تومان' : '۰ تومان';
      }
      if (hudTotal) hudTotal.textContent = C.formatPrice(totalPayable) + ' تومان';

      if (hudItems) {
        if (state.cart.length === 0) {
          hudItems.innerHTML =
            '<div class="text-center py-6 text-xs text-[#d4c5ac] bg-[#1a1c1c] rounded-xl border border-[#504533]/20">سبد خرید خالی است. از منوی کنار آیتم اضافه کنید.</div>';
        } else {
          hudItems.innerHTML = state.cart
            .map(function (item) {
              return (
                '<div class="flex justify-between items-center bg-[#282a2b]/60 p-3 rounded-xl border border-[#504533]/25 gap-2">' +
                '<div class="flex flex-col min-w-0">' +
                '<span class="text-sm font-medium text-[#e2e2e2] truncate">' +
                C.escapeHtml(item.name) +
                '</span>' +
                '<span class="text-[#ffd278] text-xs font-bold tabular-nums">' +
                C.formatPrice(item.unitPrice) +
                ' تومان</span>' +
                '</div>' +
                '<div class="flex items-center gap-1.5 bg-[#1e2020] rounded-lg p-1 border border-[#504533]/30 shrink-0">' +
                '<button type="button" data-qty-dec="' +
                C.escapeHtml(item.key) +
                '" class="w-6 h-6 flex items-center justify-center text-[#e2e2e2] hover:text-[#ffd278] transition-colors cursor-pointer" aria-label="کاهش تعداد">-</button>' +
                '<span class="text-xs font-bold px-1 tabular-nums">' +
                C.toPersianDigits(item.quantity) +
                '</span>' +
                '<button type="button" data-qty-inc="' +
                C.escapeHtml(item.key) +
                '" class="w-6 h-6 flex items-center justify-center text-[#e2e2e2] hover:text-[#ffd278] transition-colors cursor-pointer" aria-label="افزایش تعداد">+</button>' +
                '</div>' +
                '</div>'
              );
            })
            .join('');

          hudItems.querySelectorAll('[data-qty-dec]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              updateCartQty(btn.getAttribute('data-qty-dec'), -1);
            });
          });
          hudItems.querySelectorAll('[data-qty-inc]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              updateCartQty(btn.getAttribute('data-qty-inc'), 1);
            });
          });
        }
      }
    }

    document.querySelectorAll('[data-delivery-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.deliveryMethod = btn.getAttribute('data-delivery-btn');
        document.querySelectorAll('[data-delivery-btn]').forEach(function (b) {
          var isSelected = b.getAttribute('data-delivery-btn') === localState.deliveryMethod;
          b.className =
            'flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ' +
            (isSelected
              ? 'border-[#ffd278] bg-[#f0b209]/20 text-[#ffd278]'
              : 'border-[#504533]/40 bg-[#1e2020]/60 text-[#d4c5ac] hover:border-[#ffd278]');
        });
        if (addressWrapper) {
          addressWrapper.classList.toggle('hidden', localState.deliveryMethod !== 'courier');
        }
        renderHud();
      });
    });

    if (formEl) {
      formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        var rName = nameInput ? nameInput.value.trim() : '';
        var rPhone = phoneInput ? phoneInput.value.trim() : '';
        var rAddr = addressInput ? addressInput.value.trim() : '';

        if (state.cart.length === 0) {
          showToast('سبد خرید شما خالی است. ابتدا یک محصول اضافه کنید.', 'info');
          return;
        }
        if (!rName || !rPhone) {
          showToast('لطفاً نام و شماره تماس خود را وارد کنید.', 'info');
          return;
        }
        if (localState.deliveryMethod === 'courier' && !rAddr) {
          showToast('برای ارسال با پیک، وارد کردن آدرس دقیق ضروری است.', 'info');
          return;
        }

        var subtotal = getCartSubtotal();
        var shippingFee = localState.deliveryMethod === 'courier' && subtotal > 0 ? 45000 : 0;
        var premiumDiscount = subtotal >= 300000 ? 60000 : 0;
        var totalPayable = Math.max(0, subtotal + shippingFee - premiumDiscount);

        var order = placeOrder({
          items: state.cart,
          total: totalPayable,
          deliveryMethod: localState.deliveryMethod,
          branch:
            localState.deliveryMethod === 'courier'
              ? 'ارسال سریع پیک — هاب مرکزی'
              : 'تحویل حضوری فرشته',
          paymentMethod: 'پرداخت آنلاین امن',
          recipientName: rName,
          recipientPhone: rPhone,
          address: rAddr
        });

        showToast('سفارش ' + order.id + ' با موفقیت ثبت شد.');
        if (confirmModal) {
          confirmModal.innerHTML =
            '<div class="glass-panel-gold rounded-2xl max-w-md w-full p-6 space-y-4 text-center shadow-2xl">' +
            '<div class="w-16 h-16 rounded-full bg-[#f0b209]/20 text-[#ffd278] flex items-center justify-center mx-auto">' +
            '<span class="material-symbols-outlined material-symbols-filled text-4xl">task_alt</span>' +
            '</div>' +
            '<h3 class="text-xl font-bold text-[#e2e2e2]">سفارش شما با موفقیت ثبت شد!</h3>' +
            '<p class="text-sm text-[#d4c5ac] leading-relaxed">سفارش با کد پیگیری <strong class="text-[#ffd278]">' +
            C.escapeHtml(order.id) +
            '</strong> وارد مرحله آماده‌سازی در هاب مرکزی یامزی گردید.</p>' +
            '<div class="bg-[#1a1c1c] rounded-xl p-4 text-xs text-right space-y-2 border border-[#504533]/25">' +
            '<div class="flex justify-between"><span class="text-[#d4c5ac]">تحویل‌گیرنده:</span><span class="text-[#e2e2e2] font-medium">' +
            C.escapeHtml(order.recipientName) +
            '</span></div>' +
            '<div class="flex justify-between"><span class="text-[#d4c5ac]">نحوه ارسال:</span><span class="text-[#e2e2e2] font-medium">' +
            C.escapeHtml(order.branch) +
            '</span></div>' +
            '<div class="flex justify-between"><span class="text-[#d4c5ac]">مبلغ نهایی:</span><span class="text-[#ffd278] font-bold tabular-nums">' +
            C.formatPrice(order.total) +
            ' تومان</span></div>' +
            '</div>' +
            '<div class="flex gap-3 pt-2">' +
            '<a href="./index.html" class="flex-1 py-3 rounded-xl bg-[#f0b209] text-[#402d00] font-bold text-sm">بازگشت به خانه</a>' +
            '</div>' +
            '</div>';
          confirmModal.classList.remove('hidden');
          confirmModal.classList.add('flex');
          confirmModal.onclick = function (ev) {
            if (ev.target === confirmModal) {
              confirmModal.classList.add('hidden');
              confirmModal.classList.remove('flex');
            }
          };
        }
      });
    }

    state.onCartChange.push(renderHud);
    renderCats();
    renderBentoGrid();
    renderHud();
  }

  function initProductDetailPage() {
    var params = new URLSearchParams(global.location.search);
    var productId = params.get('id') || 'luxury-double-truffle';
    var product =
      C.PRODUCTS.find(function (p) {
        return p.id === productId;
      }) || C.PRODUCTS[2];

    document.title = product.name + ' — YUMZI / یامزی';

    var breadcrumbEl = document.getElementById('pd-breadcrumb-name');
    if (breadcrumbEl) breadcrumbEl.textContent = product.name;

    var gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
    var activeImgIdx = 0;
    var selectedOptionId =
      product.optionGroup && product.optionGroup.options[0]
        ? product.optionGroup.options[0].id
        : '';
    var selectedAddonIds = [];

    var mainImgWrap = document.getElementById('pd-main-image');
    var thumbsWrap = document.getElementById('pd-thumbnails');
    var metaEl = document.getElementById('pd-meta');
    var titleEl = document.getElementById('pd-title');
    var descEl = document.getElementById('pd-desc');
    var priceEl = document.getElementById('pd-price');
    var ingredientsEl = document.getElementById('pd-ingredients');
    var optionsWrap = document.getElementById('pd-options-wrap');
    var addonsWrap = document.getElementById('pd-addons-wrap');
    var addBtn = document.getElementById('pd-add-btn');

    function calcUnitPrice() {
      var optDelta = 0;
      if (product.optionGroup) {
        var foundOpt = product.optionGroup.options.find(function (o) {
          return o.id === selectedOptionId;
        });
        if (foundOpt) optDelta = foundOpt.priceDelta || 0;
      }
      var addonsTotal = (product.addons || [])
        .filter(function (a) {
          return selectedAddonIds.indexOf(a.id) !== -1;
        })
        .reduce(function (sum, a) {
          return sum + a.price;
        }, 0);
      return product.price + optDelta + addonsTotal;
    }

    function updatePriceUI() {
      var unit = calcUnitPrice();
      if (priceEl) {
        priceEl.innerHTML =
          C.formatPrice(unit) + ' <span class="text-sm font-normal text-[#d4c5ac]">تومان</span>';
      }
      if (addBtn) {
        addBtn.innerHTML =
          '<span class="material-symbols-outlined">shopping_bag</span>' +
          '<span>افزودن به سبد خرید - ' +
          C.formatPrice(unit) +
          ' تومان</span>';
      }
    }

    function renderGallery() {
      if (mainImgWrap) {
        mainImgWrap.innerHTML =
          getProductImageTag(
            gallery[activeImgIdx] || product.image,
            product.name,
            'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
          ) +
          '<div class="absolute top-4 right-4 bg-[#121414]/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-[#504533]/25 flex items-center gap-1.5 text-[#ffd278] text-xs font-medium tabular-nums">' +
          '<span class="material-symbols-outlined material-symbols-filled text-sm">star</span>' +
          '<span>' +
          C.toPersianDigits(product.rating) +
          ' (' +
          C.toPersianDigits(product.reviewCount) +
          ' امتیاز)</span>' +
          '</div>';
      }
      if (thumbsWrap) {
        if (gallery.length <= 1) {
          thumbsWrap.classList.add('hidden');
        } else {
          thumbsWrap.classList.remove('hidden');
          thumbsWrap.innerHTML = gallery
            .map(function (imgUrl, idx) {
              var active = idx === activeImgIdx;
              return (
                '<button type="button" data-thumb-idx="' +
                idx +
                '" class="h-24 rounded-lg overflow-hidden bg-[#1a1c1c] relative transition-all cursor-pointer ' +
                (active
                  ? 'border-2 border-[#ffd278] opacity-100'
                  : 'border border-[#504533]/35 opacity-65 hover:opacity-100') +
                '">' +
                getProductImageTag(imgUrl, product.name + ' ' + (idx + 1), 'w-full h-full object-cover') +
                '</button>'
              );
            })
            .join('');

          thumbsWrap.querySelectorAll('[data-thumb-idx]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              activeImgIdx = Number(btn.getAttribute('data-thumb-idx'));
              renderGallery();
            });
          });
        }
      }
    }

    if (metaEl) {
      metaEl.innerHTML =
        (product.badge
          ? '<span class="text-[#ffd278] font-bold">' +
            C.escapeHtml(product.badge) +
            '</span><span aria-hidden="true">·</span>'
          : '') +
        '<span>' +
        C.escapeHtml(product.categoryLabel) +
        '</span><span aria-hidden="true">·</span><span class="tabular-nums">' +
        C.toPersianDigits(product.calories) +
        ' کیلوکالری</span>';
    }
    if (titleEl) titleEl.textContent = product.name;
    if (descEl) descEl.textContent = product.description;
    if (ingredientsEl) ingredientsEl.textContent = product.ingredients;

    function renderOptions() {
      if (!optionsWrap) return;
      if (!product.optionGroup) {
        optionsWrap.classList.add('hidden');
        return;
      }
      optionsWrap.classList.remove('hidden');
      optionsWrap.innerHTML =
        '<h3 class="text-base font-bold text-[#e2e2e2]">' +
        C.escapeHtml(product.optionGroup.label) +
        '</h3>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
        product.optionGroup.options
          .map(function (opt) {
            var checked = selectedOptionId === opt.id;
            return (
              '<label class="flex items-center justify-between p-3.5 rounded-lg border cursor-pointer transition-colors ' +
              (checked
                ? 'border-[#ffd278] bg-[#f0b209]/10 text-[#e2e2e2]'
                : 'border-[#504533]/35 bg-[#1a1c1c] text-[#d4c5ac] hover:border-[#9c8f79]') +
              '">' +
              '<span class="text-sm font-medium">' +
              C.escapeHtml(opt.name) +
              '</span>' +
              '<input type="radio" name="product-option" value="' +
              C.escapeHtml(opt.id) +
              '" ' +
              (checked ? 'checked' : '') +
              ' class="accent-[#f0b209] w-4 h-4" />' +
              '</label>'
            );
          })
          .join('') +
        '</div>';

      optionsWrap.querySelectorAll('input[name="product-option"]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          selectedOptionId = inp.value;
          renderOptions();
          updatePriceUI();
        });
      });
    }

    function renderAddons() {
      if (!addonsWrap) return;
      if (!product.addons || product.addons.length === 0) {
        addonsWrap.classList.add('hidden');
        return;
      }
      addonsWrap.classList.remove('hidden');
      addonsWrap.innerHTML =
        '<h3 class="text-base font-bold text-[#e2e2e2]">افزودنی‌های اضافه</h3>' +
        '<div class="flex flex-col gap-2">' +
        product.addons
          .map(function (addon) {
            var checked = selectedAddonIds.indexOf(addon.id) !== -1;
            return (
              '<label class="flex items-center justify-between p-3.5 rounded-lg border cursor-pointer transition-colors ' +
              (checked
                ? 'border-[#ffd278] bg-[#f0b209]/10'
                : 'border-[#504533]/35 bg-[#1a1c1c] hover:border-[#9c8f79]') +
              '">' +
              '<div class="flex items-center gap-3">' +
              '<input type="checkbox" value="' +
              C.escapeHtml(addon.id) +
              '" ' +
              (checked ? 'checked' : '') +
              ' class="rounded accent-[#f0b209] w-4 h-4" />' +
              '<span class="text-sm font-medium text-[#e2e2e2]">' +
              C.escapeHtml(addon.name) +
              '</span>' +
              '</div>' +
              '<span class="text-[#ffd278] text-xs font-bold tabular-nums">+ ' +
              C.formatPrice(addon.price) +
              ' تومان</span>' +
              '</label>'
            );
          })
          .join('') +
        '</div>';

      addonsWrap.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
        cb.addEventListener('change', function () {
          var id = cb.value;
          if (cb.checked) {
            if (selectedAddonIds.indexOf(id) === -1) selectedAddonIds.push(id);
          } else {
            selectedAddonIds = selectedAddonIds.filter(function (x) {
              return x !== id;
            });
          }
          renderAddons();
          updatePriceUI();
        });
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', function () {
        var optObj = product.optionGroup
          ? product.optionGroup.options.find(function (o) {
              return o.id === selectedOptionId;
            })
          : null;
        var addonNames = (product.addons || [])
          .filter(function (a) {
            return selectedAddonIds.indexOf(a.id) !== -1;
          })
          .map(function (a) {
            return a.name;
          });
        addToCart(product, {
          selectedOption: optObj ? optObj.name : undefined,
          selectedAddons: addonNames,
          unitPriceOverride: calcUnitPrice()
        });
      });
    }

    // Reviews
    var reviewToggleBtn = document.getElementById('pd-review-toggle');
    var reviewForm = document.getElementById('pd-review-form');
    var reviewStarsWrap = document.getElementById('pd-review-stars');
    var reviewAuthorInput = document.getElementById('pd-review-author');
    var reviewCommentInput = document.getElementById('pd-review-comment');
    var reviewsListEl = document.getElementById('pd-reviews-list');

    var showReviewForm = false;
    var reviewRating = 5;

    function renderReviewStars() {
      if (!reviewStarsWrap) return;
      var html = '';
      for (var s = 1; s <= 5; s++) {
        html +=
          '<button type="button" data-star="' +
          s +
          '" class="cursor-pointer p-1" aria-label="امتیاز ' +
          s +
          '">' +
          '<span class="material-symbols-outlined text-2xl ' +
          (s <= reviewRating ? 'material-symbols-filled text-[#ffd278]' : 'text-[#504533]') +
          '">star</span>' +
          '</button>';
      }
      reviewStarsWrap.innerHTML = html;
      reviewStarsWrap.querySelectorAll('[data-star]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          reviewRating = Number(btn.getAttribute('data-star'));
          renderReviewStars();
        });
      });
    }

    function renderReviews() {
      if (!reviewsListEl) return;
      var list = state.reviewsByProduct[product.id] || [
        {
          id: 'default-rev-1',
          author: 'سیاوش راد',
          initial: 'س',
          date: '۲ روز پیش',
          rating: 5,
          comment:
            'کیفیت مواد اولیه، طعم بی‌نظیر و بسته‌بندی لوکس یامزی واقعاً شگفت‌انگیز بود. داغ و تازه به دستم رسید.'
        },
        {
          id: 'default-rev-2',
          author: 'نیلوفر احمدی',
          initial: 'ن',
          date: 'یک هفته پیش',
          rating: 4,
          comment: 'طعم بسیار حرفه‌ای و متفاوتی داشت. حتماً در سفارش بعدی هم انتخابش می‌کنم.'
        }
      ];

      reviewsListEl.innerHTML = list
        .map(function (rev) {
          var stars = '';
          for (var i = 0; i < 5; i++) {
            stars +=
              '<span class="material-symbols-outlined text-sm ' +
              (i < rev.rating ? 'material-symbols-filled' : 'opacity-35') +
              '">star</span>';
          }
          return (
            '<div class="bg-[#1a1c1c] border border-[#504533]/25 p-6 rounded-xl backdrop-blur-md flex flex-col gap-4">' +
            '<div class="flex justify-between items-center">' +
            '<div class="flex items-center gap-3">' +
            '<div class="w-10 h-10 rounded-full bg-[#f0b209] text-[#402d00] flex items-center justify-center font-bold">' +
            C.escapeHtml(rev.initial) +
            '</div>' +
            '<div>' +
            '<h4 class="text-sm font-bold text-[#e2e2e2]">' +
            C.escapeHtml(rev.author) +
            '</h4>' +
            '<span class="text-xs text-[#d4c5ac]">' +
            C.escapeHtml(rev.date) +
            '</span>' +
            '</div>' +
            '</div>' +
            '<div class="flex text-[#ffd278]">' +
            stars +
            '</div>' +
            '</div>' +
            '<p class="text-[#d4c5ac] text-sm leading-relaxed">' +
            C.escapeHtml(rev.comment) +
            '</p>' +
            '</div>'
          );
        })
        .join('');
    }

    if (reviewToggleBtn && reviewForm) {
      reviewToggleBtn.addEventListener('click', function () {
        showReviewForm = !showReviewForm;
        reviewForm.classList.toggle('hidden', !showReviewForm);
        reviewToggleBtn.textContent = showReviewForm ? 'بستن فرم نظر' : 'ثبت نظر جدید';
      });
    }

    if (reviewForm) {
      reviewForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var author = reviewAuthorInput ? reviewAuthorInput.value.trim() : '';
        var comment = reviewCommentInput ? reviewCommentInput.value.trim() : '';
        if (!author || !comment) {
          showToast('لطفاً نام و متن نظر خود را وارد کنید.', 'info');
          return;
        }
        addProductReview(product.id, { author: author, rating: reviewRating, comment: comment });
        if (reviewAuthorInput) reviewAuthorInput.value = '';
        if (reviewCommentInput) reviewCommentInput.value = '';
        reviewRating = 5;
        showReviewForm = false;
        reviewForm.classList.add('hidden');
        if (reviewToggleBtn) reviewToggleBtn.textContent = 'ثبت نظر جدید';
        renderReviewStars();
        renderReviews();
      });
    }

    // Related products
    var relatedEl = document.getElementById('pd-related-grid');
    if (relatedEl) {
      var related = C.PRODUCTS.filter(function (p) {
        return p.id !== product.id;
      }).slice(0, 3);

      relatedEl.innerHTML = related
        .map(function (rel) {
          return (
            '<div class="bg-[#1a1c1c] border border-[#504533]/25 rounded-xl overflow-hidden group hover:border-[#ffd278] transition-all flex flex-col justify-between">' +
            '<a href="./product.html?id=' +
            encodeURIComponent(rel.id) +
            '" class="h-48 relative overflow-hidden bg-[#1e2020] w-full block">' +
            getProductImageTag(
              rel.image,
              rel.name,
              'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
            ) +
            '</a>' +
            '<div class="p-4 flex flex-col gap-2">' +
            '<a href="./product.html?id=' +
            encodeURIComponent(rel.id) +
            '" class="text-right text-base font-bold text-[#e2e2e2] hover:text-[#ffd278]">' +
            C.escapeHtml(rel.name) +
            '</a>' +
            '<p class="text-[#d4c5ac] text-xs line-clamp-2">' +
            C.escapeHtml(rel.subtitle) +
            '</p>' +
            '<div class="flex justify-between items-center mt-2 pt-2 border-t border-[#504533]/20">' +
            '<span class="font-bold text-[#ffd278] text-sm tabular-nums">' +
            C.formatPrice(rel.price) +
            ' تومان</span>' +
            '<button type="button" data-add-product="' +
            C.escapeHtml(rel.id) +
            '" class="p-2 rounded-full bg-[#f0b209] text-[#402d00] hover:brightness-110 transition-all cursor-pointer" aria-label="افزودن ' +
            C.escapeHtml(rel.name) +
            '">' +
            '<span class="material-symbols-outlined text-sm">add</span>' +
            '</button>' +
            '</div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      relatedEl.querySelectorAll('[data-add-product]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-add-product');
          var prod = C.PRODUCTS.find(function (p) {
            return p.id === id;
          });
          if (prod) addToCart(prod);
        });
      });
    }

    renderGallery();
    renderOptions();
    renderAddons();
    updatePriceUI();
    renderReviewStars();
    renderReviews();
  }

  function initCartPage() {
    var selectedBranchId = C.BRANCHES[0].id;
    var paymentMethod = 'پرداخت آنلاین';

    var checkoutForm = document.getElementById('cart-checkout-form');
    var confirmationBox = document.getElementById('cart-confirmation-box');
    var cartItemsWrap = document.getElementById('cart-items-list');
    var cartCountLabel = document.getElementById('cart-items-count');
    var branchesWrap = document.getElementById('cart-branches-list');
    var paymentWrap = document.getElementById('cart-payment-methods');
    var subtotalEl = document.getElementById('cart-summary-subtotal');
    var taxEl = document.getElementById('cart-summary-tax');
    var totalEl = document.getElementById('cart-summary-total');
    var fullNameInput = document.getElementById('cart-full-name');
    var phoneInput = document.getElementById('cart-phone');
    var addressInput = document.getElementById('cart-address');

    function renderBranches() {
      if (!branchesWrap) return;
      branchesWrap.innerHTML = C.BRANCHES.map(function (branch) {
        var active = selectedBranchId === branch.id;
        return (
          '<label class="flex items-center gap-3 p-4 bg-[#1e2020] border rounded-lg cursor-pointer transition-colors ' +
          (active ? 'border-[#ffd278]' : 'border-[#504533]/35 hover:border-[#9c8f79]') +
          '">' +
          '<input type="radio" name="branch" value="' +
          C.escapeHtml(branch.id) +
          '" ' +
          (active ? 'checked' : '') +
          ' class="accent-[#f0b209]" />' +
          '<div>' +
          '<span class="font-bold text-sm text-[#e2e2e2] block">' +
          C.escapeHtml(branch.name) +
          '</span>' +
          '<span class="text-xs text-[#d4c5ac]">' +
          C.escapeHtml(branch.subtitle) +
          '</span>' +
          '</div>' +
          '</label>'
        );
      }).join('');

      branchesWrap.querySelectorAll('input[name="branch"]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          selectedBranchId = inp.value;
          renderBranches();
        });
      });
    }

    function renderPaymentMethods() {
      if (!paymentWrap) return;
      var methods = ['پرداخت آنلاین', 'کارت به کارت', 'پرداخت در محل'];
      paymentWrap.innerHTML = methods
        .map(function (m) {
          var active = paymentMethod === m;
          return (
            '<button type="button" data-pay-method="' +
            m +
            '" class="flex items-center justify-center p-3 rounded-lg border text-xs font-medium transition-all cursor-pointer ' +
            (active
              ? 'bg-[#1e2020] border-[#ffd278] text-[#ffd278] font-bold'
              : 'bg-[#1e2020] border-[#504533]/35 text-[#d4c5ac] hover:text-[#e2e2e2]') +
            '">' +
            m +
            '</button>'
          );
        })
        .join('');

      paymentWrap.querySelectorAll('[data-pay-method]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          paymentMethod = btn.getAttribute('data-pay-method');
          renderPaymentMethods();
        });
      });
    }

    function renderCartBody() {
      var subtotal = getCartSubtotal();
      var tax = Math.round(subtotal * 0.1);
      var total = subtotal + tax;
      var count = getCartCount();

      if (cartCountLabel) cartCountLabel.textContent = C.toPersianDigits(count) + ' آیتم';
      if (subtotalEl) subtotalEl.textContent = C.formatPrice(subtotal) + ' تومان';
      if (taxEl) taxEl.textContent = C.formatPrice(tax) + ' تومان';
      if (totalEl) totalEl.textContent = C.formatPrice(total) + ' تومان';

      if (!cartItemsWrap) return;
      if (state.cart.length === 0) {
        cartItemsWrap.innerHTML =
          '<div class="text-center py-10 space-y-4">' +
          '<span class="material-symbols-outlined text-5xl text-[#9c8f79]">shopping_bag</span>' +
          '<p class="text-sm text-[#d4c5ac]">سبد خرید شما در حال حاضر خالی است.</p>' +
          '<a href="./products.html" class="inline-block px-6 py-2.5 rounded-full bg-[#f0b209] text-[#402d00] text-sm font-bold">مشاهده منوی غذاها</a>' +
          '</div>';
        return;
      }

      cartItemsWrap.innerHTML =
        '<div class="flex flex-col gap-4 relative z-10">' +
        state.cart
          .map(function (item) {
            return (
              '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#1e2020]/70 border border-[#504533]/20 rounded-xl hover:border-[#ffd278]/35 transition-all">' +
              '<div class="flex items-center gap-4">' +
              '<div class="w-16 h-16 rounded-lg shrink-0 overflow-hidden bg-[#1a1c1c]">' +
              getProductImageTag(item.image, item.name, 'w-full h-full object-cover') +
              '</div>' +
              '<div>' +
              '<h3 class="text-base font-bold text-[#e2e2e2]">' +
              C.escapeHtml(item.name) +
              '</h3>' +
              '<p class="text-xs text-[#d4c5ac] mt-0.5">' +
              C.escapeHtml(item.subtitle) +
              '</p>' +
              '<span class="text-[#ffd278] font-bold text-sm mt-1 inline-block tabular-nums">' +
              C.formatPrice(item.unitPrice) +
              ' تومان</span>' +
              '</div>' +
              '</div>' +
              '<div class="flex items-center justify-between sm:justify-end gap-3">' +
              '<div class="flex items-center gap-2 bg-[#282a2b] rounded-lg p-1">' +
              '<button type="button" data-qty-dec="' +
              C.escapeHtml(item.key) +
              '" class="px-2.5 py-1 flex items-center justify-center text-[#e2e2e2] hover:bg-[#333535] rounded transition-colors text-xs font-medium cursor-pointer">' +
              (item.quantity === 1 ? 'حذف' : '-') +
              '</button>' +
              '<span class="w-6 text-center font-bold text-[#e2e2e2] text-sm tabular-nums">' +
              C.toPersianDigits(item.quantity) +
              '</span>' +
              '<button type="button" data-qty-inc="' +
              C.escapeHtml(item.key) +
              '" class="px-2.5 py-1 flex items-center justify-center text-[#e2e2e2] hover:bg-[#333535] rounded transition-colors text-xs font-medium cursor-pointer">افزودن</button>' +
              '</div>' +
              '<button type="button" data-remove-item="' +
              C.escapeHtml(item.key) +
              '" aria-label="حذف ' +
              C.escapeHtml(item.name) +
              '" class="p-2 text-[#9c8f79] hover:text-[#ffb4ab] transition-colors cursor-pointer">' +
              '<span class="material-symbols-outlined text-lg">delete</span>' +
              '</button>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';

      cartItemsWrap.querySelectorAll('[data-qty-dec]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          updateCartQty(btn.getAttribute('data-qty-dec'), -1);
        });
      });
      cartItemsWrap.querySelectorAll('[data-qty-inc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          updateCartQty(btn.getAttribute('data-qty-inc'), 1);
        });
      });
      cartItemsWrap.querySelectorAll('[data-remove-item]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          removeFromCart(btn.getAttribute('data-remove-item'));
        });
      });
    }

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var fullName = fullNameInput ? fullNameInput.value.trim() : '';
        var phone = phoneInput ? phoneInput.value.trim() : '';
        var address = addressInput ? addressInput.value.trim() : '';

        if (state.cart.length === 0) {
          showToast('سبد خرید شما خالی است. ابتدا محصولی انتخاب کنید.', 'info');
          return;
        }
        if (!fullName || !phone || !address) {
          showToast('لطفاً نام، شماره تماس و آدرس پستی را کامل وارد کنید.', 'info');
          return;
        }

        var subtotal = getCartSubtotal();
        var tax = Math.round(subtotal * 0.1);
        var totalPayable = subtotal + tax;
        var branchObj =
          C.BRANCHES.find(function (b) {
            return b.id === selectedBranchId;
          }) || C.BRANCHES[0];

        var order = placeOrder({
          items: state.cart,
          total: totalPayable,
          deliveryMethod: 'courier',
          branch: branchObj.name,
          paymentMethod: paymentMethod,
          recipientName: fullName,
          recipientPhone: phone,
          address: address
        });

        showToast('سفارش VIP شما با کد ' + order.id + ' ثبت شد.');
        if (confirmationBox && checkoutForm) {
          checkoutForm.classList.add('hidden');
          confirmationBox.classList.remove('hidden');
          confirmationBox.innerHTML =
            '<div class="glass-panel-gold rounded-2xl p-8 md:p-12 max-w-2xl mx-auto text-center space-y-6">' +
            '<div class="w-20 h-20 rounded-full bg-[#f0b209]/20 text-[#ffd278] flex items-center justify-center mx-auto">' +
            '<span class="material-symbols-outlined material-symbols-filled text-5xl">verified</span>' +
            '</div>' +
            '<h2 class="text-2xl md:text-3xl font-bold text-[#e2e2e2]">سفارش VIP شما با موفقیت ثبت شد!</h2>' +
            '<p class="text-sm text-[#d4c5ac] leading-relaxed">کد پیگیری سفارش: <strong class="text-[#ffd278] text-base">' +
            C.escapeHtml(order.id) +
            '</strong><br />وضعیت فعلی: ' +
            C.escapeHtml(order.status) +
            '</p>' +
            '<div class="bg-[#1a1c1c] border border-[#504533]/30 rounded-xl p-5 text-right space-y-3 text-sm">' +
            '<div class="flex justify-between"><span class="text-[#d4c5ac]">تحویل‌گیرنده:</span><span class="text-[#e2e2e2] font-medium">' +
            C.escapeHtml(order.recipientName) +
            '</span></div>' +
            '<div class="flex justify-between"><span class="text-[#d4c5ac]">شعبه پردازش:</span><span class="text-[#e2e2e2] font-medium">' +
            C.escapeHtml(order.branch) +
            '</span></div>' +
            '<div class="flex justify-between"><span class="text-[#d4c5ac]">روش پرداخت:</span><span class="text-[#e2e2e2] font-medium">' +
            C.escapeHtml(order.paymentMethod) +
            '</span></div>' +
            '<div class="flex justify-between pt-3 border-t border-[#504533]/25"><span class="text-[#e2e2e2] font-bold">مبلغ نهایی:</span><span class="text-[#ffd278] font-bold tabular-nums">' +
            C.formatPrice(order.total) +
            ' تومان</span></div>' +
            '</div>' +
            '<div class="flex flex-wrap justify-center gap-3 pt-2">' +
            '<a href="./products.html" class="px-6 py-3 rounded-xl bg-[#f0b209] text-[#402d00] font-bold text-sm">بازگشت به منوی غذا</a>' +
            '<a href="./index.html" class="px-6 py-3 rounded-xl glass-panel text-[#e2e2e2] text-sm">صفحه اصلی</a>' +
            '</div>' +
            '</div>';
        }
      });
    }

    state.onCartChange.push(renderCartBody);
    renderBranches();
    renderPaymentMethods();
    renderCartBody();
  }

  function initAboutPage() {
    var teamGrid = document.getElementById('about-team-grid');
    if (teamGrid) {
      teamGrid.innerHTML = C.TEAM_MEMBERS.map(function (member) {
        return (
          '<div class="bg-[#1e2020]/55 border border-[#504533]/25 rounded-xl overflow-hidden backdrop-blur-md group">' +
          '<div class="h-80 w-full relative overflow-hidden bg-[#1a1c1c]">' +
          getProductImageTag(
            member.image,
            member.name,
            'w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105'
          ) +
          '</div>' +
          '<div class="p-6">' +
          '<h3 class="text-lg font-bold text-[#e2e2e2]">' +
          C.escapeHtml(member.name) +
          '</h3>' +
          '<p class="text-xs text-[#ffd278] mb-3 mt-1">' +
          C.escapeHtml(member.role) +
          '</p>' +
          '<p class="text-xs text-[#d4c5ac] leading-relaxed">' +
          C.escapeHtml(member.bio) +
          '</p>' +
          '</div>' +
          '</div>'
        );
      }).join('');
    }
  }

  function initContactPage() {
    var activeBranchId = C.BRANCHES[0].id;
    var formEl = document.getElementById('contact-support-form');
    var nameInput = document.getElementById('contact-name');
    var phoneInput = document.getElementById('contact-phone');
    var messageInput = document.getElementById('contact-message');
    var ticketBanner = document.getElementById('contact-ticket-banner');
    var branchesWrap = document.getElementById('contact-branches-list');
    var routeNameEl = document.getElementById('contact-route-name');
    var routeAddrEl = document.getElementById('contact-route-address');
    var navBtn = document.getElementById('contact-navigate-btn');

    document.querySelectorAll('[data-open-telegram]').forEach(function (btn) {
      btn.addEventListener('click', openTelegramModal);
    });

    function renderBranches() {
      var activeBranch =
        C.BRANCHES.find(function (b) {
          return b.id === activeBranchId;
        }) || C.BRANCHES[0];

      if (routeNameEl) routeNameEl.textContent = 'مسیر انتخاب‌شده: ' + activeBranch.name;
      if (routeAddrEl) routeAddrEl.textContent = activeBranch.address;

      if (!branchesWrap) return;
      branchesWrap.innerHTML = C.BRANCHES.map(function (branch) {
        var selected = branch.id === activeBranchId;
        return (
          '<button type="button" data-branch-id="' +
          C.escapeHtml(branch.id) +
          '" class="w-full text-right p-4 rounded-lg border transition-colors cursor-pointer ' +
          (selected
            ? 'bg-[#282a2b]/80 border-[#ffd278]/50'
            : 'bg-[#1a1c1c] border-[#504533]/20 hover:border-[#ffd278]/30') +
          '">' +
          '<div class="flex justify-between items-center mb-1">' +
          '<h4 class="font-bold text-sm text-[#e2e2e2]">' +
          C.escapeHtml(branch.name) +
          '</h4>' +
          '<span class="text-xs text-[#ffd278] bg-[#ffd278]/10 px-2 py-0.5 rounded">' +
          C.escapeHtml(branch.badge) +
          '</span>' +
          '</div>' +
          '<p class="text-xs text-[#d4c5ac]">' +
          C.escapeHtml(branch.address) +
          '</p>' +
          '</button>'
        );
      }).join('');

      branchesWrap.querySelectorAll('[data-branch-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeBranchId = btn.getAttribute('data-branch-id');
          renderBranches();
        });
      });
    }

    if (navBtn) {
      navBtn.addEventListener('click', function () {
        var activeBranch =
          C.BRANCHES.find(function (b) {
            return b.id === activeBranchId;
          }) || C.BRANCHES[0];
        showToast('مسیر شعبه «' + activeBranch.name + '» برای مسیریابی آماده شد.', 'info');
      });
    }

    if (formEl) {
      formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = nameInput ? nameInput.value.trim() : '';
        var phone = phoneInput ? phoneInput.value.trim() : '';
        var message = messageInput ? messageInput.value.trim() : '';
        if (!name || !phone || !message) {
          showToast('لطفاً تمامی فیلدهای ضروری را تکمیل کنید.', 'info');
          return;
        }
        var code = 'YM-' + Math.floor(10000 + Math.random() * 89999);
        if (nameInput) nameInput.value = '';
        if (phoneInput) phoneInput.value = '';
        if (messageInput) messageInput.value = '';
        showToast('پیام شما با کد پیگیری ' + code + ' ثبت شد.');
        if (ticketBanner) {
          ticketBanner.classList.remove('hidden');
          ticketBanner.classList.add('flex');
          ticketBanner.innerHTML =
            '<div class="text-sm text-[#e2e2e2]">پیام شما با موفقیت ثبت شد. کد پیگیری: <strong class="text-[#ffd278] tabular-nums">' +
            code +
            '</strong></div>' +
            '<button type="button" id="contact-ticket-reset" class="text-xs text-[#ffd278] hover:underline cursor-pointer">ارسال پیام جدید</button>';
          var resetBtn = document.getElementById('contact-ticket-reset');
          if (resetBtn) {
            resetBtn.addEventListener('click', function () {
              ticketBanner.classList.add('hidden');
              ticketBanner.classList.remove('flex');
            });
          }
        }
      });
    }

    renderBranches();
  }

  function bootstrap() {
    var page = document.body.getAttribute('data-page') || 'home';
    ensureOverlaysRoot();
    renderNavbar(page);
    renderFooter();

    if (page === 'home') initHomePage();
    else if (page === 'products') initProductsPage();
    else if (page === 'offers') initOffersPage();
    else if (page === 'order') initOrderPage();
    else if (page === 'product') initProductDetailPage();
    else if (page === 'cart') initCartPage();
    else if (page === 'about') initAboutPage();
    else if (page === 'contact') initContactPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);

