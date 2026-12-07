(function (global) {
  'use strict';

  var PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

  function toPersianDigits(input) {
    return String(input).replace(/\d/g, function (d) {
      return PERSIAN_DIGITS[Number(d)];
    });
  }

  function formatPrice(amount) {
    return toPersianDigits(Number(amount || 0).toLocaleString('en-US'));
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var MENU_HERO_IMAGE =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCq2m0FaG6tUWL2NxcYrluXX4TgeSyazxV3_-VIEU3E0BqPDKhPOvchdsIQ56OHd2uCu5krOt_o49GvFoMt7xru1fgsV77ygIIgtL7_W6PHfK6CtFmNrw122ioyeo62yby5Jz8SCTUJzjQMGZWGEhMvlj2TjWz7Wp8hvebZ_0beYwegJnMzVZZsiOg-RaSqLPtcjbZ-6uaC83w6s5GzDruh_hOvIY2ylrZHYfYTS74';

  var TEHRAN_MAP_IMAGE =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuD2x4aaW7D2GBi5wldJ1TIO89wDH4T7P8euSgrA3zl0E-WaVC0_RKxEpG8YM740lHepmr6XVoFQFcdEYnkRBYbTd-_onkIMEMWWsyhu4a6JZ2In7HoDGMetR5nKme8z9EnvEcT9XzKXw1kHVomReXX1seK0YxpMlQgcGtLtXeGdNyDLvjvADwit-X4VsdHJR5oYiRi2HP3dpXkqrV6_8jqZPxyAa5Vq4pVpw6kxzo8';

  var ABOUT_IMAGES = {
    chefPlating:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCt5c-1jjxL-sqouRU75xo9nVtknQRZlxIH_j6jBrNzgR_o0dyg11ixI8lzbbERsYQ2I6uSluIVCtWdbcNzDuZUFWAbSanAed_8Rm5Td-hvmGqeTdrxObmmw9I4MCngSdoQbO0Z7uO5VzcFByisNVGLq3S5tacMbu4NQDw-gn0lbZPcfWuxnlM5N2S65_BrIek5_kFvJLZz2BYoubuDWc5uX4KHX5AO3HKGoEyldW4',
    techBurger:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA1cIQHo9bXzJVTixMygv_vH_WwPTGq4VaqQdBO5cW7JC1XHwlA-yFd1O1_nEL7qisnNh2Za807I9reYBEgzAbVIDs4GVNjIdy7ZNct_NlN0UtdvlZH7uaixAv-zuG-9IuOynO6bhnRy3yKUYSxON3gXPYI41DZI1Va7VwEEEy5DPwK42kQF6Mf1bW_8g_FeJNSeT0rRdtu9gAgzTDvgVqrzUwazWAy2JxklvQuo9k',
    futuristicInterior:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAtYaymaMqW0lA4k5FEMZtvSHtORhV8TCOWFsAv8WPq73oGPGuWaXwBRq7Grm40_Zl0NqBnuJw8Zkj4eURnEjsfLLXEQo4jbOJVaf94DM037heZZwcEKAeD4aWlH8raDzebchfDQSEtmFtS1NB4XwN8ToPNZZiBS7LsJZnO9bAqJDanX5h8L2rAxQ_dt5KPTx9Tik-1P6Pz9e5jxG9xFT4r8GGgaGhQQXlsorwwD_Y',
    hologramKitchen:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAMuFuqPT2g7SANltl_BmTa7AMxRNTA3OTPccT7VXNgUifM4Ty_Px0-LTr9I3eGBSJ2m0JbAcIkvo7Pr-KJPQNY5bdrH4U1h5q7mV-XxaObbfV056XnV3sHPL7ofwB1Euxp4CPZ5rJ_aYYozeOnyIsxXDwtERHdu2uyfCluPf44YB6s4HJ5jYwkoHh68vFjZrQn6wMwAbcnFf2h96lUV6m2pzBNUlzuctmqLcmkg_Q'
  };

  var GALLERY_TRUFFLE_1 =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA1nB9mNL706Ldsd0rn7NcGcvXIGEWFRRod2gTs7snS-ECqdEAv71rbU7Pg3nlD1hZTBSH9KTo-JxwcPdHsR1WfbjjT4ZBMoWtadsaErlz9qsEnJ4962_Lq3m906w1_iYoeHnoJRvFKS9r75-S2lJmIaP89uPYwcEAX-V71rgz4eOV5rzptQa81OvyFY1InNLBeJIcO8NaQhhEppaloLAoS79Dm19u4ZNi_AQwlp80';
  var GALLERY_TRUFFLE_2 =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCeMmWllSLlpvGxfgf7dbEJwdVFsdyseAlH7DnBgdGVRRCPf-Yd0IHa-cSgzoyBsN43OUSJ07EL-XpCl9JElMMx3am4fpmPQOiiq57yW7v6obiklIHc7BA_5ujK8w7-skjS3LM7wmeHI0W1EbEWDLb2YfvwCYVvLcY_mddd8VieRdqNxjdQCjs4HQ5ANS2bsA_RG6_VOWi0GDcU5DhsdybEI_WZEse3B9TZlf1sWv0';
  var GALLERY_TRUFFLE_3 =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAIxyY3pVd6bL8dnzZDksQjxjS8Ehj_v1n42QhBkag5IRtoAGsSx2jp2kRzAMsB0WCFWKAKlHPaDZfWJ8AjY07hRTk3uBdARlJihmWd5M-l9SyyASrv4hO-QZW4qyzi4vOX6xLD7QPYNhY2im6Mc_Gegp7ZnB9kR1gbXKCJVIyW6Ogm4WvNOaaMVRy6Em5i41xX_mr6cfDqTHp9EwyDUpsn2QyKrlT5P6cAZbYgalU';
  var GALLERY_TRUFFLE_4 =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCKf8xKnjyOOWPGHy8QlVtBtPtr8DYJQq2V1Rjtl6uqytaet3zo2x6SZOCozS9pOQJEboT22yIQhH1yiUyOs8zjjF27rOFauJFrwE89V_Q2mACQ5yrk0TZfGekybEN7jclbn8ASO1snIeQhxi1D8WY16d9KCy8YEmJFUvD6O4kbR1j-0Rv3J3uHBm9-J3e1GRJ8f9y0zCrcTDF6iql--OdoIFt8-hzqjPmFuwe3Tbc';

  var CATEGORIES = [
    { id: 'burgers', name: 'برگرها', subtitle: '۶ مدل برگر گورمه', icon: 'lunch_dining' },
    { id: 'pizzas', name: 'پیتزاها', subtitle: '۴ مدل ایتالیایی و ویژه', icon: 'local_pizza' },
    { id: 'sandwiches', name: 'ساندویچ‌ها', subtitle: '۴ مدل پرملات و استیک', icon: 'kebab_dining' },
    { id: 'appetizers', name: 'پیش‌غذا و سالاد', subtitle: 'سیب‌زمینی، حلقه‌پیاز و سزار', icon: 'restaurant' },
    { id: 'chicken', name: 'مرغ و استریپس', subtitle: '۴ مدل سوخاری و بال بوفالو', icon: 'set_meal' },
    { id: 'drinks', name: 'نوشیدنی‌ها', subtitle: '۴ مدل اکسیر، موهیتو و شیک', icon: 'local_bar' },
    { id: 'desserts', name: 'دسرها و شیرینی‌ها', subtitle: 'لاوا کیک، چیزکیک و براونی', icon: 'cake' },
    { id: 'combos', name: 'پیشنهادهای ویژه و کمبوها', subtitle: '۴ پکیج اقتصادی و VIP', icon: 'redeem' }
  ];

  var PRODUCTS = [
    {
      id: 'megatron-burger',
      name: 'برگر مگاترون یامزی',
      subtitle: 'گوشت گوساله، پنیر گودا، بیکن دودی',
      description: 'پرفروش‌ترین برگر سال یامزی با لایه‌های گوشت گوساله آبدار، پنیر چدار و گودای ذوب‌شده، بیکن دودی ترد و سس دست‌ساز انحصاری.',
      ingredients: 'گوشت گوساله گریل شده (۲۰۰ گرم)، پنیر گودا کهنه، بیکن دودی، کاهو فرانسوی تازه، گوجه‌فرنگی، نان بریوش کنجدی.',
      price: 285000,
      calories: 790,
      category: 'burgers',
      categoryLabel: 'برگرها',
      badge: 'پرفروش‌ترین برگر سال',
      rating: 4.9,
      reviewCount: 214,
      image: './assets/images/hero-burger.png',
      gallery: ['./assets/images/hero-burger.png', GALLERY_TRUFFLE_2, GALLERY_TRUFFLE_3],
      optionGroup: {
        label: 'انتخاب نوع نان',
        options: [
          { id: 'brioche', name: 'نان بریوش کره‌ای', priceDelta: 0 },
          { id: 'rye', name: 'نان چاودار رژیمی', priceDelta: 0 }
        ]
      },
      addons: [
        { id: 'cheddar', name: 'پنیر چدار اضافه', price: 45000 },
        { id: 'bacon', name: 'بیکن دودی اضافی', price: 65000 }
      ]
    },
    {
      id: 'golden-wagyu-burger',
      name: 'برگر گلدن واگیو',
      subtitle: 'گوشت واگیو ژاپنی، پنیر گودا کهنه، سس ترافل سیاه',
      description: 'تجربه‌ای بی‌نظیر از گوشت واگیو ژاپنی با پنیر گودا کهنه، سس ترافل دست‌ساز و نان طلایی یا زغالی غنی شده.',
      ingredients: 'گوشت واگیو ژاپنی (۲۴۰ گرم)، پنیر گودای کهنه هلندی، سس ترافل سیاه، میکروگرین ارگانیک و نان بریوش طلایی.',
      price: 485000,
      calories: 920,
      category: 'burgers',
      categoryLabel: 'برگرهای لاکچری',
      badge: 'پربازدید',
      onlineHighlight: true,
      rating: 4.9,
      reviewCount: 168,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDL7Nt2O6p29Yb-L5m_k8Pq44Igb3mfiFZlrb35DLCjpvFrsfJ-TpdzwZ-1c76e3qIPR8P_nVUUs1jJY7ZFdAnbGQ8Qa5R6BiZmUwEiCpY4kMKJ7A-s7mhoswDu0XfWXbKZU91ShDG0VPSyeJGEdhjZT6XKii88BHEFklxLJJuVK7mtAxKaaAFHVMom4vCGpUXkX2wVqzzCxGRhjsS-fPp8V78caQMPBd4Xg6IS8gY',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDL7Nt2O6p29Yb-L5m_k8Pq44Igb3mfiFZlrb35DLCjpvFrsfJ-TpdzwZ-1c76e3qIPR8P_nVUUs1jJY7ZFdAnbGQ8Qa5R6BiZmUwEiCpY4kMKJ7A-s7mhoswDu0XfWXbKZU91ShDG0VPSyeJGEdhjZT6XKii88BHEFklxLJJuVK7mtAxKaaAFHVMom4vCGpUXkX2wVqzzCxGRhjsS-fPp8V78caQMPBd4Xg6IS8gY',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBMQWyZTaADKyH_V7W1rIfbgmN2xUCTNpL49Pe7gJUUDPSzxQZPzfnrnHhsu4gsG2hCx0ixtugyQlBqLNVGLlCOfEYrlzY6_--2HiXBE0UmtqXPMjHOkarPGzBQlAVqO5_W6iEluqbwYbv_TD3KKn_T39TLZnlJV4sisO6hVZt-I7U1zdFbSvSagOBLqU-NgFVJn2RNbqW-jmREPeUEtkbElegAAO67g95o5inpjGk',
        GALLERY_TRUFFLE_4
      ],
      optionGroup: {
        label: 'انتخاب نوع نان',
        options: [
          { id: 'charcoal', name: 'نان زغالی طلایی', priceDelta: 0 },
          { id: 'brioche', name: 'نان بریوش کره‌ای', priceDelta: 0 }
        ]
      },
      addons: [
        { id: 'cheddar', name: 'پنیر چدار اضافه', price: 45000 },
        { id: 'truffle', name: 'قارچ ترافل اضافی', price: 75000 }
      ]
    },
    {
      id: 'luxury-double-truffle',
      name: 'برگر دوبل فاخر ترافل',
      subtitle: 'دوبل گوشت گوساله ارگانیک، پنیر چدار کهنه، سس اختصاصی ترافل',
      description: 'تجربه‌ای بی‌نظیر از طعم اصیل گوشت گوساله ارگانیک با عطر سس انحصاری ترافل سیاه و پنیر کهنه.',
      ingredients: 'گوشت گوساله ارگانیک (۲۲۰ گرم)، پنیر چدار کهنه انگلیسی، سس اختصاصی ترافل سیاه، نان بریوش دست‌ساز، قارچ‌های جنگلی تفت‌داده شده با کره گیاهی و سبزیجات ارگانیک تازه.',
      price: 485000,
      calories: 820,
      category: 'burgers',
      categoryLabel: 'برگرهای دوبل',
      badge: 'ویژه یامزی',
      specialOffer: true,
      rating: 4.9,
      reviewCount: 128,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAb-iTBIdXD5i5QyZKMDQ6NQ84Rf9TdKjgdS5UnsOjHaJpZ1odUwT894Hf-xqNnGRb8ffHZ-gikAKdHYldGqJZGOK_J7Wtc6ZUywJ7ti4MS943KrJH-hUL81-1bKXHeldk3X875sRew9ojJR7jVd5l6sCmwkFpjzYM5uk38k9Y1LgMVEroOLdu1coGejAkMZc9nmJ0h9fpMzGbrzawY2TDKnrziUs0MV4s-rVL_G8I',
      gallery: [GALLERY_TRUFFLE_1, GALLERY_TRUFFLE_2, GALLERY_TRUFFLE_3, GALLERY_TRUFFLE_4],
      optionGroup: {
        label: 'انتخاب نوع نان',
        options: [
          { id: 'brioche', name: 'نان بریوش کره‌ای', priceDelta: 0 },
          { id: 'rye', name: 'نان چاودار رژیمی', priceDelta: 0 }
        ]
      },
      addons: [
        { id: 'cheddar', name: 'پنیر چدار اضافه', price: 45000 },
        { id: 'truffle', name: 'قارچ ترافل اضافی', price: 75000 }
      ]
    },
    {
      id: 'special-double-burger',
      name: 'برگر دوبل مخصوص',
      subtitle: 'دوبل برگر گوشت خالص، پنیر گودا، بیکن، قارچ و سس ترابو',
      description: 'دو لایه برگر گوشت گوساله تازه با پیاز کاراملی، پنیر گودا ذوب‌شده و قارچ تفت‌داده‌شده در نان کنجدی.',
      ingredients: 'دو عدد همبرگر گوشت گوساله خالص، پنیر گودا، بیکن گوشت، قارچ تازه، پیاز کاراملی و سس ترابو.',
      price: 320000,
      calories: 860,
      category: 'burgers',
      categoryLabel: 'برگرها',
      badge: 'پرفروش',
      featured: true,
      rating: 4.8,
      reviewCount: 192,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDPzmZCqk-s87oTIQhJICCV2oeUf4eBedyJOzGMsmpy68j9jmh-95H0HXFw_NKw2yB-2Du7-o3uFXBRW5RoVAGdgYcqh9bx45eAZJN_OUTGRY_ZzX_3Oa9-AyZKIabIBE5sek60feet7bw-DCNxPohOEm-xCtL3juH1K0AvWkiOeUXrtMGEkXfshGZxiVb6PgVe4NmtjKQyLXjpBkP20LeYhluxzgMZhxsvyUfIcMc',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDPzmZCqk-s87oTIQhJICCV2oeUf4eBedyJOzGMsmpy68j9jmh-95H0HXFw_NKw2yB-2Du7-o3uFXBRW5RoVAGdgYcqh9bx45eAZJN_OUTGRY_ZzX_3Oa9-AyZKIabIBE5sek60feet7bw-DCNxPohOEm-xCtL3juH1K0AvWkiOeUXrtMGEkXfshGZxiVb6PgVe4NmtjKQyLXjpBkP20LeYhluxzgMZhxsvyUfIcMc',
        GALLERY_TRUFFLE_2,
        GALLERY_TRUFFLE_3
      ],
      optionGroup: {
        label: 'انتخاب نوع نان',
        options: [
          { id: 'sesame', name: 'نان کنجدی کلاسیک', priceDelta: 0 },
          { id: 'brioche', name: 'نان بریوش کره‌ای', priceDelta: 20000 }
        ]
      },
      addons: [
        { id: 'cheddar', name: 'پنیر گودا اضافه', price: 45000 },
        { id: 'mushroom', name: 'قارچ کاراملی اضافه', price: 35000 }
      ]
    },
    {
      id: 'chicken-burger',
      name: 'چیکن برگر',
      subtitle: 'فیله سوخاری مرغ، پنیر چدار، سس سیر و سبزیجات تازه',
      description: 'فیله مرغ سوخاری طلایی و ترد همراه با کاهو فرانسوی، سس مایونز سیر دست‌ساز و پنیر چدار ورقه‌ای.',
      ingredients: 'فیله سینه مرغ طعم‌دار شده، کاهو فرانسوی، خیارشور ترد، پنیر چدار و سس مایونز سیر اختصاصی.',
      price: 245000,
      calories: 640,
      category: 'burgers',
      categoryLabel: 'برگرها',
      badge: 'پیشنهاد سرآشپز',
      featured: true,
      rating: 4.7,
      reviewCount: 112,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAwk6lSrZbLuQfoIx3ab4NLoBDbt7TgwoWv6fU6sV-e9DG1aDtwqcEf8qBbCD2sj9NRloYPM8DDZWfaSUt2qBr3PNF5lLqsFpUN_8z1Yy6pY8VNMgyMhiDzCapv73cXeJfR0KKQI2KQ1MjuT_NXMp93frX5aq6wZHLr620jC3jdbptgX8y72UrY8_bz6wzq76ii89jfhpB_MDuz6h5u-HttWjkl6xRzFMxj8MxwmXY',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAwk6lSrZbLuQfoIx3ab4NLoBDbt7TgwoWv6fU6sV-e9DG1aDtwqcEf8qBbCD2sj9NRloYPM8DDZWfaSUt2qBr3PNF5lLqsFpUN_8z1Yy6pY8VNMgyMhiDzCapv73cXeJfR0KKQI2KQ1MjuT_NXMp93frX5aq6wZHLr620jC3jdbptgX8y72UrY8_bz6wzq76ii89jfhpB_MDuz6h5u-HttWjkl6xRzFMxj8MxwmXY',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDfXdh3fqlgMZ6TWZcJ7eGjUGHlfWePYqyJxhktq5XYKw3N9QpspQhkFEeeE16TSzhSpLav-AJOX94ZWLMBCJKdf7YO1tXpBFzerkrWuubZfJrlhBVecE846IYG31_jTyU0hr6sOyeKBxwfjwqvhMTio1N8kPrLsypJE4EFKkW5r9RLQiRQ7MkMaBONEevkSQJ2T4KgEqVJa4q2Eg0YAlYZFGY28VN9Z1ni8peF16E',
        GALLERY_TRUFFLE_3
      ],
      optionGroup: {
        label: 'میزان تندی',
        options: [
          { id: 'mild', name: 'ملایم و کلاسیک', priceDelta: 0 },
          { id: 'spicy', name: 'اسپایسی آتشین', priceDelta: 0 }
        ]
      },
      addons: [
        { id: 'cheddar', name: 'پنیر چدار اضافه', price: 45000 },
        { id: 'garlic-dip', name: 'سس سیر اضافه', price: 25000 }
      ]
    },
    {
      id: 'obsidian-smashed-burger',
      name: 'اسمَش برگر ابسیدین دبل',
      subtitle: 'دو لایه برگر اسمَش ترد، پنیر چدار آمریکایی، پیاز کاراملی و سس دودی',
      description: 'برگر اسمَش‌شده روی گریل داغ چدنی با لبه‌های کاراملی و دو لایه پنیر چدار ذوب‌شده در نان بریوش.',
      ingredients: 'دو عدد پتی اسمَش گوساله ۱۸۰ گرمی، پنیر چدار دوگانه، پیاز کاراملی، خیارشور دست‌ساز و سس یامزی.',
      price: 365000,
      calories: 840,
      category: 'burgers',
      categoryLabel: 'برگرها',
      badge: 'اسمَش داغ',
      rating: 4.9,
      reviewCount: 142,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBewGhRzjdYacm3eBf2eK0ns7nUrnXYajTbdCd6fa7MKgom-4jfRTO53ma676KSsKRENUhVStlMn7e2_ZAUWkBoovXNesXVeNBHOs6iE4S5hw5oKiPOoOF4wvwf42nLie_1KsC37_VSl5Xr4VCrQLzuh-GfgaCnsAFk_NGyVORRAf0zowSipEoDgH1su-awE20nGTLf_2FOKCz8PnXt19S2CQlo-e0R2nqgNTPMxZk',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBewGhRzjdYacm3eBf2eK0ns7nUrnXYajTbdCd6fa7MKgom-4jfRTO53ma676KSsKRENUhVStlMn7e2_ZAUWkBoovXNesXVeNBHOs6iE4S5hw5oKiPOoOF4wvwf42nLie_1KsC37_VSl5Xr4VCrQLzuh-GfgaCnsAFk_NGyVORRAf0zowSipEoDgH1su-awE20nGTLf_2FOKCz8PnXt19S2CQlo-e0R2nqgNTPMxZk'
      ],
      optionGroup: {
        label: 'انتخاب تعداد لایه گوشت',
        options: [
          { id: 'double', name: 'دبل اسمَش کلاسیک', priceDelta: 0 },
          { id: 'triple', name: 'تریپل اسمَش غول‌آسا', priceDelta: 95000 }
        ]
      },
      addons: [
        { id: 'bacon', name: 'بیکن گوساله ترد', price: 65000 },
        { id: 'jalapeno', name: 'فلفل هالوپینو کبابی', price: 25000 }
      ]
    },
    {
      id: 'neon-truffle-pizza',
      name: 'پیتزا ترافل نئون',
      subtitle: 'خمیر تخمیر ۷۲ ساعته، قارچ ترافل، پنیر موزارلا بوفالو و ورقه طلا',
      description: 'پیتزای دست‌ساز با خمیر تخمیر شده ۷۲ ساعته، قارچ ترافل سفید و سیاه، پنیر موزارلا بوفالو و روغن سیر معطر.',
      ingredients: 'خمیر ناپولیتن تخمیر ۷۲ ساعته، خمیر ترافل سیاه، قارچ وحشی، پنیر موزارلا بوفالو ایتالیایی، ریحان تازه و روغن ترافل سفید.',
      price: 590000,
      calories: 920,
      category: 'pizzas',
      categoryLabel: 'پیتزاهای نئون',
      badge: 'ویژه سرآشپز',
      onlineHighlight: true,
      rating: 4.9,
      reviewCount: 154,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAgWglEsfOGKew1ZZyjxHyn298exGJxAetZiMvy16RsH_sO-w-M11Dhl1JzwRuX4lnv53L3OmpiQn58jQVb4clgsNbeP-4D71pl-GwxKTbounygnS7tYjIpi9NODJ2z4QxKL-zO98Tgculb4kEa3ATn9Atf2bGWjLUB3U7E9P68XiPAkkEURWZ4xv5FCn5yLCRyt6Z5tOsn0GCQxV7r8kPnUE0fiQeu_9kWyWSCu00',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAgWglEsfOGKew1ZZyjxHyn298exGJxAetZiMvy16RsH_sO-w-M11Dhl1JzwRuX4lnv53L3OmpiQn58jQVb4clgsNbeP-4D71pl-GwxKTbounygnS7tYjIpi9NODJ2z4QxKL-zO98Tgculb4kEa3ATn9Atf2bGWjLUB3U7E9P68XiPAkkEURWZ4xv5FCn5yLCRyt6Z5tOsn0GCQxV7r8kPnUE0fiQeu_9kWyWSCu00',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC7wNSUWw5kDXVPlGNv7pOuYrgq15PRTrxAulfB9wnHmh6JnpRTCwhZX7T6OF6NRda4Bl6DxwwR3S8muoJyJDe0lFGSuD3v7VgEJnhyxmNJLOxI_zvdvvwMME2M5IthNBDKevX72HgjnZ5VUdIxJF3Iqu0FwzVhXL0wqOki0rAW3kvhgEmgNj2784cDBhWmjOR_hjJm-dGSgff4aym2e_lYjzlT543s-fBDa4ikkgs',
        GALLERY_TRUFFLE_4
      ],
      optionGroup: {
        label: 'انتخاب سایز پیتزا',
        options: [
          { id: 'medium', name: 'یک نفره (۲۸ سانتی‌متر)', priceDelta: 0 },
          { id: 'large', name: 'دونفره VIP (۳۶ سانتی‌متر)', priceDelta: 100000 }
        ]
      },
      addons: [
        { id: 'burrata', name: 'پنیر بوراتا تازه', price: 85000 },
        { id: 'truffle-oil', name: 'سس ترافل اضافه', price: 60000 }
      ]
    },
    {
      id: 'pepperoni-pizza',
      name: 'پیتزا پپرونی',
      subtitle: 'پپرونی تند ایتالیایی، پنیر موزارلا صد درصد، سس مارینارا',
      description: 'پیتزا پپرونی تند و خوشمزه با ورقه‌های پپرونی برشته، پنیر موزارلا کش‌دار و سس گوجه‌فرنگی مارینارا.',
      ingredients: 'خمیر ایتالیایی، پپرونی گوساله درجه یک، پنیر موزارلا صد درصد، سس مارینارا، پونه کوهی و فلفل هالوپینو.',
      price: 290000,
      calories: 880,
      category: 'pizzas',
      categoryLabel: 'پیتزاها',
      badge: 'تند و جذاب',
      featured: true,
      spicy: true,
      rating: 4.8,
      reviewCount: 245,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCFkU1-n7FWQhvxGmk9u74UG5M1nam72_j-IOQffhCA40-B7VjNmx6Rt1F0IDn6xGT-M7DMnVBcConJ-0EA0QvoGt9VJ-iywaXeftgi5HYeVdd9Jo7kbIvzhM_Oh9-e1Ra8Egoyhu-6E2bGBdxAGkj86p0JZrZPuc6uRvaNrCL08Q3syhwDJbXn6neEceiLPXSq3AVJgp2P74OOuI68Wl74euO2RiNR-Ps-Xctsji0',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCFkU1-n7FWQhvxGmk9u74UG5M1nam72_j-IOQffhCA40-B7VjNmx6Rt1F0IDn6xGT-M7DMnVBcConJ-0EA0QvoGt9VJ-iywaXeftgi5HYeVdd9Jo7kbIvzhM_Oh9-e1Ra8Egoyhu-6E2bGBdxAGkj86p0JZrZPuc6uRvaNrCL08Q3syhwDJbXn6neEceiLPXSq3AVJgp2P74OOuI68Wl74euO2RiNR-Ps-Xctsji0',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCQJcJhjkD67sGfcznVX20xU3_PL8Dwuh83KgcIDey71etOHmCCeWok8JHrQihTCCT7fB-ayqoJuO9S1NeL-FjQUFivqFTrwXg6r26u8TneYxhOV_gS2afo-Nw4ao_4rmrTF8lXzq2dz2NpEadUcTy5_FGdQbwOnkDBSyYLzet1ITpOAsUM41ekMBBwNpHepvj8wbPNIe_Ys0whf8VeV1Qi2P0vEHFj0DD2td2msG0'
      ],
      optionGroup: {
        label: 'نوع خمیر',
        options: [
          { id: 'italian', name: 'ایتالیایی نازک و ترد', priceDelta: 0 },
          { id: 'american', name: 'آمریکایی پرملات', priceDelta: 30000 }
        ]
      },
      addons: [
        { id: 'mozzarella', name: 'پنیر موزارلا اضافه', price: 45000 },
        { id: 'jalapeno', name: 'هالوپینو تازه', price: 25000 }
      ]
    },
    {
      id: 'pepperoni-light-special',
      name: 'پیتزا تخصصی پپرونی لایت',
      subtitle: 'پپرونی ممتاز گوساله، پنیر موزارلا ایتالیایی، سس گوجه‌فرنگی آتشین',
      description: 'نسخه اختصاصی پپرونی یامزی با خمیر سبوس‌دار سبک، ریحان تازه و سس آتشین دست‌ساز سرآشپز.',
      ingredients: 'خمیر سبک تخمیر شده، پپرونی گوساله کم‌چرب، پنیر موزارلا، ریحان تازه ایتالیایی و سس گوجه آتشین.',
      price: 520000,
      calories: 760,
      category: 'pizzas',
      categoryLabel: 'پیتزاهای ویژه',
      badge: 'پرفروش',
      specialOffer: true,
      spicy: true,
      rating: 4.9,
      reviewCount: 98,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCQJcJhjkD67sGfcznVX20xU3_PL8Dwuh83KgcIDey71etOHmCCeWok8JHrQihTCCT7fB-ayqoJuO9S1NeL-FjQUFivqFTrwXg6r26u8TneYxhOV_gS2afo-Nw4ao_4rmrTF8lXzq2dz2NpEadUcTy5_FGdQbwOnkDBSyYLzet1ITpOAsUM41ekMBBwNpHepvj8wbPNIe_Ys0whf8VeV1Qi2P0vEHFj0DD2td2msG0',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCQJcJhjkD67sGfcznVX20xU3_PL8Dwuh83KgcIDey71etOHmCCeWok8JHrQihTCCT7fB-ayqoJuO9S1NeL-FjQUFivqFTrwXg6r26u8TneYxhOV_gS2afo-Nw4ao_4rmrTF8lXzq2dz2NpEadUcTy5_FGdQbwOnkDBSyYLzet1ITpOAsUM41ekMBBwNpHepvj8wbPNIe_Ys0whf8VeV1Qi2P0vEHFj0DD2td2msG0',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCFkU1-n7FWQhvxGmk9u74UG5M1nam72_j-IOQffhCA40-B7VjNmx6Rt1F0IDn6xGT-M7DMnVBcConJ-0EA0QvoGt9VJ-iywaXeftgi5HYeVdd9Jo7kbIvzhM_Oh9-e1Ra8Egoyhu-6E2bGBdxAGkj86p0JZrZPuc6uRvaNrCL08Q3syhwDJbXn6neEceiLPXSq3AVJgp2P74OOuI68Wl74euO2RiNR-Ps-Xctsji0'
      ],
      optionGroup: {
        label: 'انتخاب خمیر',
        options: [
          { id: 'thin', name: 'ایتالیایی کلاسیک', priceDelta: 0 },
          { id: 'stuffed', name: 'لبه پرشده با پنیر', priceDelta: 55000 }
        ]
      },
      addons: [
        { id: 'mozzarella', name: 'پنیر موزارلا اضافه', price: 45000 },
        { id: 'basil', name: 'سس پستو ریحان', price: 35000 }
      ]
    },
    {
      id: 'four-cheese-pizza',
      name: 'پیتزا چهار پنیر',
      subtitle: 'ترکیبی از چهار پنیر اصیل، سیر و روغن زیتون فرابکر',
      description: 'هارمونی بی‌نظیر پنیرهای گودا، موزارلا، پارمزان و بلوچیز روی خمیر برشته و طلایی با عطر سیر و روغن زیتون.',
      ingredients: 'پنیر موزارلا، گودا کهنه، پارمزان ایتالیایی، بلوچیز اصیل، سیر کاراملی و روغن زیتون فرابکر.',
      price: 340000,
      calories: 910,
      category: 'pizzas',
      categoryLabel: 'پیتزاها',
      featured: true,
      rating: 4.8,
      reviewCount: 141,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuB9X6viBQxR8FH9754WjXXdo-8Gin2MbLE7F205pysGD5qxy3qjxkWgB8ZSQ4ZsPJzKcelnuUuyZcvWsbdEiahnNzq4v_HaZXmmskPq2BX9hqC9nZHgugybcmskjIv0E7cZx9mP2uOTuIlERN2u9Ph6Yv3BXyG59f12DzlG0P7CKE-TPzrH0DpPDfg-OVhj8WRmryV9gBeFKoP6QyN_tFmJimcmPd8m_2Gz9J2tpvY',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuB9X6viBQxR8FH9754WjXXdo-8Gin2MbLE7F205pysGD5qxy3qjxkWgB8ZSQ4ZsPJzKcelnuUuyZcvWsbdEiahnNzq4v_HaZXmmskPq2BX9hqC9nZHgugybcmskjIv0E7cZx9mP2uOTuIlERN2u9Ph6Yv3BXyG59f12DzlG0P7CKE-TPzrH0DpPDfg-OVhj8WRmryV9gBeFKoP6QyN_tFmJimcmPd8m_2Gz9J2tpvY'
      ],
      optionGroup: {
        label: 'انتخاب خمیر',
        options: [
          { id: 'italian', name: 'خمیر دست‌ساز ناپولیتن', priceDelta: 0 },
          { id: 'garlic', name: 'خمیر با کراست سیر', priceDelta: 25000 }
        ]
      },
      addons: [{ id: 'honey', name: 'سس عسل و فلفل چیلی', price: 30000 }]
    },
    {
      id: 'galaxy-slider-trio',
      name: 'اسلایدر سه‌گانه کهکشانی',
      subtitle: 'سه عدد مینی برگر با طعم‌های گوشت دودی، مرغ سوخاری اسپایسی و پنیر گریل',
      description: 'مجموعه سه عدد مینی برگر لوکس روی تخته اسلیت با نان‌های رنگارنگ دست‌ساز و سس‌های متنوع.',
      ingredients: 'مینی برگر واگیو دودی، مینی چیکن اسپایسی، مینی برگر پنیر هالومی گریل‌شده و سس‌های امضای یامزی.',
      price: 410000,
      calories: 780,
      category: 'sandwiches',
      categoryLabel: 'ساندویچ‌ها و اسلایدر',
      badge: 'جدید',
      specialOffer: true,
      rating: 4.8,
      reviewCount: 73,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAvNICZc9_XjfAdh7vvwQcYR-6Qq98Q6jzxY3dXMEsDj0AtMJ8vw-PtYKAGj-Mha33y8Fjt60ahoAADnr06EctpsoCg9oD43ABnHX7R2hM3ak7-qDp265LDwaFXkPhhJ4Wn8_tdbZBbkUZ9gq3IzdIZ3NfKDRYmSJpiCFSoQLF7C49m5mdSlvXx4-XgYdRyiriPTJT67-8qZHuNSkP_8NtPQdtulQWEbnVHXDZnwyc',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAvNICZc9_XjfAdh7vvwQcYR-6Qq98Q6jzxY3dXMEsDj0AtMJ8vw-PtYKAGj-Mha33y8Fjt60ahoAADnr06EctpsoCg9oD43ABnHX7R2hM3ak7-qDp265LDwaFXkPhhJ4Wn8_tdbZBbkUZ9gq3IzdIZ3NfKDRYmSJpiCFSoQLF7C49m5mdSlvXx4-XgYdRyiriPTJT67-8qZHuNSkP_8NtPQdtulQWEbnVHXDZnwyc',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD4lUnjrmUBcNAJrllNizwSWKDiXd_18CoE_ADVeMZaD3gwGunbmOg7YEpNhyd-MwPsTC7jj9xelCmYeEeaESVpHy2FgVc3I8xQBzhw0SoW_cOv_nBUsn5LLDrOQucl-nQxMv4Fi299yhxjYYoSFJmRHdix5EXohNyKVHwKlrfjicO7mKD4jVDnA3KnN4dibE0o8E7geiL3XU5Ja2Ycd05WfeS9QQBbYpt1MLAUEnM'
      ],
      addons: [{ id: 'extra-sauce', name: 'پکیج سه سس دست‌ساز', price: 45000 }]
    },
    {
      id: 'smoked-crispy-chicken-burger',
      name: 'ساندویچ مرغ سوخاری دودی',
      subtitle: 'سینه مرغ سوخاری ترد با سس دودی اختصاصی یامزی',
      description: 'سینه مرغ ارگانیک مزه‌دار شده با چاشنی دودی و روکش کریسپی طلایی همراه با کاهو و سس آیولی.',
      ingredients: 'سینه مرغ سوخاری، سس باربیکیو دودی دست‌ساز، کاهو کرانچی، پنیر گودا و نان بریوش.',
      price: 395000,
      calories: 710,
      category: 'sandwiches',
      categoryLabel: 'ساندویچ‌ها',
      badge: 'محبوب سرآشپز',
      rating: 4.8,
      reviewCount: 67,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDfXdh3fqlgMZ6TWZcJ7eGjUGHlfWePYqyJxhktq5XYKw3N9QpspQhkFEeeE16TSzhSpLav-AJOX94ZWLMBCJKdf7YO1tXpBFzerkrWuubZfJrlhBVecE846IYG31_jTyU0hr6sOyeKBxwfjwqvhMTio1N8kPrLsypJE4EFKkW5r9RLQiRQ7MkMaBONEevkSQJ2T4KgEqVJa4q2Eg0YAlYZFGY28VN9Z1ni8peF16E',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDfXdh3fqlgMZ6TWZcJ7eGjUGHlfWePYqyJxhktq5XYKw3N9QpspQhkFEeeE16TSzhSpLav-AJOX94ZWLMBCJKdf7YO1tXpBFzerkrWuubZfJrlhBVecE846IYG31_jTyU0hr6sOyeKBxwfjwqvhMTio1N8kPrLsypJE4EFKkW5r9RLQiRQ7MkMaBONEevkSQJ2T4KgEqVJa4q2Eg0YAlYZFGY28VN9Z1ni8peF16E'
      ],
      addons: [{ id: 'cheddar', name: 'پنیر چدار اضافه', price: 45000 }]
    },
    {
      id: 'philly-cheesesteak-yumzi',
      name: 'ساندویچ فیلی چیز استیک یامزی',
      subtitle: 'استیک ریب‌آی ورقه‌شده، پنیر چدار کهنه، پیاز کاراملی در نان بریوش تست‌شده',
      description: 'راسته‌گوساله آبدار گریل‌شده روی صفحه داغ همراه با پیاز کاراملی‌شده، پنیر چدار ذوب‌شده و سس خردل عسلی.',
      ingredients: '۲۲۰ گرم راسته گوساله گریل، پیاز کارملی، پنیر چدار کهنه، آویشن تازه و نان بریوش باگت.',
      price: 420000,
      calories: 780,
      category: 'sandwiches',
      categoryLabel: 'ساندویچ‌ها',
      badge: 'پرطرفدار',
      rating: 4.9,
      reviewCount: 118,
      image: './assets/images/philly_cheesesteak_sandwich_1796631656868.jpg',
      gallery: ['./assets/images/philly_cheesesteak_sandwich_1796631656868.jpg'],
      optionGroup: {
        label: 'انتخاب سس همراه',
        options: [
          { id: 'truffle-aioli', name: 'سس آیولی ترافل', priceDelta: 0 },
          { id: 'smoky-bbq', name: 'سس باربیکیو دودی', priceDelta: 0 }
        ]
      },
      addons: [
        { id: 'extra-steak', name: 'گوشت استیک اضافه', price: 110000 },
        { id: 'cheddar', name: 'پنیر چدار دوبل', price: 45000 }
      ]
    },
    {
      id: 'club-avocado-sandwich',
      name: 'کلاب ساندویچ مرغ و آووکادو',
      subtitle: 'سه طبقه نان تست بریوش، فیله مرغ گریل، بیکن ترد و آووکادو تازه',
      description: 'ساندویچ سه‌طبقه غنی و سالم با فیله مرغ مرینیت‌شده، ورقه‌های آووکادو، بیکن گوساله، کاهو و سس آیولی سیر.',
      ingredients: 'فیله مرغ گریل‌شده، آووکادو تازه، بیکن دودی، گوجه‌فرنگی، کاهو فرانسوی و سیب‌زمینی کناری.',
      price: 345000,
      calories: 690,
      category: 'sandwiches',
      categoryLabel: 'ساندویچ‌ها',
      rating: 4.8,
      reviewCount: 91,
      image: './assets/images/club_avocado_sandwich_1796631688366.jpg',
      gallery: ['./assets/images/club_avocado_sandwich_1796631688366.jpg'],
      addons: [{ id: 'extra-avocado', name: 'آووکادو اضافه', price: 50000 }]
    },
    {
      id: 'bomb-fries',
      name: 'سیب‌زمینی بمب ویژه',
      subtitle: 'سیب‌زمینی دست‌ساز، سس پنیر چدار غلیظ، بیکن و هالوپینو',
      description: 'سیب‌زمینی برشته ترد غرق در سس پنیر چدار گرم، بیکن خردشده ترد، پیازچه تازه و ادویه مخصوص یامزی.',
      ingredients: 'سیب‌زمینی دست‌چین، سس پنیر چدار ذوب‌شده، بیکن گوشت دودی، فلفل هالوپینو تازه و پیازچه.',
      price: 150000,
      calories: 560,
      category: 'appetizers',
      categoryLabel: 'سیب‌زمینی بمب',
      badge: 'بمب مزه',
      featured: true,
      specialOffer: true,
      spicy: true,
      rating: 4.9,
      reviewCount: 230,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDaEOxbaYz11D_jeooL3mRJrbMjGvgp5b37Pt_RIWv2nZGrfJ6zEDfOvA7ZvPekz9GvbPXvGPNKv-QTSmdy2XY5K4aTRhp-lVc9c672vpva7q_gNUYLMnW-Juy_s6Y8otbIVvfmOoSoeym-obIeTHjC74mwvqMh7sz5z5AO_g0qa9aoqXEMtAThpq3zC3Pw_y9mlFaLo_Yfrgk3YJgBLqWBh_lFI8Lr6SjaqO03eh0',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDaEOxbaYz11D_jeooL3mRJrbMjGvgp5b37Pt_RIWv2nZGrfJ6zEDfOvA7ZvPekz9GvbPXvGPNKv-QTSmdy2XY5K4aTRhp-lVc9c672vpva7q_gNUYLMnW-Juy_s6Y8otbIVvfmOoSoeym-obIeTHjC74mwvqMh7sz5z5AO_g0qa9aoqXEMtAThpq3zC3Pw_y9mlFaLo_Yfrgk3YJgBLqWBh_lFI8Lr6SjaqO03eh0',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuA-9vVtn3HPhDL_XQisuA1g4a5RcfxyoMLbWx72zYokpjNzyPrBQTXLsHiJ74FQrXm_WBgEabbuf9KgG5RinKonAPgF09m2To540_BiRPh7JcmxDWUrDLZMQaSGi2rTBNOhZViorzkLB4S59iw_XGx3ZW0Krr4c4TV4c0tSccW90AEaH-NLuchD4zkMzkV3HJnSIHXNCasymgzDXsX1J78cslNoJ0eJDURqn1vBMLY'
      ],
      addons: [
        { id: 'extra-cheese', name: 'دیپ پنیر چدار اضافه', price: 40000 },
        { id: 'bacon-bits', name: 'بیکن ترد اضافه', price: 50000 }
      ]
    },
    {
      id: 'truffle-parmesan-fries',
      name: 'سیب‌زمینی ترافل پارمزان',
      subtitle: 'سیب‌زمینی برشته، روغن ترافل، پنیر پارمزان کهنه و سبزیجات معطر',
      description: 'سیب‌زمینی دست‌چین ترد مزه‌دار شده با نمک ترافل سیاه، پنیر پارمزان ۲۴ ماهه ایتالیایی و دیپ آیولی سیر.',
      ingredients: 'سیب‌زمینی برشته، روغن ترافل سفید و سیاه، پنیر پارمزان رنده‌شده، رزماری تازه و سس آیولی سیر.',
      price: 195000,
      calories: 450,
      category: 'appetizers',
      categoryLabel: 'پیش‌غذا',
      badge: 'پیش‌غذا',
      onlineHighlight: true,
      rating: 4.8,
      reviewCount: 94,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCE3QDxiR8kzBMbIgGe5an5zuhXDtcLj7ivI3tS2Tmdx5upnEXMWg_n1TgkVk-TALC6T27FgjAS_3WEyCoAhnQQF7SzGhB_MoJfBOyPbBBBDKJNbu5hORZI5JI_fl-HRNGsQoMB8mpqiduNytlIbhrs3BH0RNZAVoSBfvbWmiaucm2AEHQBnH_lmdTETHLub4Te0hcLcwk8SiLGj-QKxKv-yGyPjrVjsE0QdF2DDlQ',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCE3QDxiR8kzBMbIgGe5an5zuhXDtcLj7ivI3tS2Tmdx5upnEXMWg_n1TgkVk-TALC6T27FgjAS_3WEyCoAhnQQF7SzGhB_MoJfBOyPbBBBDKJNbu5hORZI5JI_fl-HRNGsQoMB8mpqiduNytlIbhrs3BH0RNZAVoSBfvbWmiaucm2AEHQBnH_lmdTETHLub4Te0hcLcwk8SiLGj-QKxKv-yGyPjrVjsE0QdF2DDlQ',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBDEFg-u5rGH5AuMWIOby9VmKzckkEtgBs0OJxdpvCYYwUts8z0IaHzaQZiaXUYuE9LaiPbsI8CceF60ucE-c57fus-SRPeXv0uMMZbsVgByFDDC2PV9GwoiDusvu58nFkbx394g0Uc9mRb2FHth_6uFBZ-sz0LCg_pCHJiZA4gIBKJKBY0H7rfPL3BIxw1XQ8Aqr6Cw9cnhGl0tn--l5IUCZD6GwT4srctfqXswEw'
      ],
      addons: [{ id: 'aioli', name: 'سس آیولی ترافل اضافه', price: 35000 }]
    },
    {
      id: 'crispy-onion-rings',
      name: 'حلقه‌های پیاز سوخاری طلایی',
      subtitle: 'پیاز حلقه‌ای ترد با روکش ادویه مخصوص و سس دیپ چیپوتله دودی',
      description: 'حلقه‌های پیاز تازه پوشیده‌شده با خمیر کریسپی طلایی و ادویه‌های دست‌ساز، سرو شده با سس چیپوتله دودی.',
      ingredients: 'پیاز سفید شیرین، آرد تمپورای ترد، فلفل سیاه درشت و دیپ سس چیپوتله دودی.',
      price: 135000,
      calories: 410,
      category: 'appetizers',
      categoryLabel: 'پیش‌غذا',
      badge: 'ترد و داغ',
      rating: 4.8,
      reviewCount: 109,
      image: './assets/images/crispy_onion_rings_1796631657688.jpg',
      gallery: ['./assets/images/crispy_onion_rings_1796631657688.jpg'],
      addons: [{ id: 'chipotle-dip', name: 'سس چیپوتله اضافه', price: 25000 }]
    },
    {
      id: 'caesar-crispy-salad',
      name: 'سالاد سزار سوخاری گورمه',
      subtitle: 'کاهو رسمی ترد، فیله مرغ سوخاری طلایی، پنیر پارمزان ورقه‌ای و کروتان تست‌شده',
      description: 'سالاد سزار اصیل با فیله‌های مرغ سوخاری گرم، پنیر پارمزان ۲۴ ماهه، نان کروتان سیر و سس سزار دست‌ساز.',
      ingredients: 'کاهو رسمی تازه، فیله مرغ سوخاری، پنیر پارمزان کهنه، نان کروتان، سس سزار خانگی.',
      price: 265000,
      calories: 480,
      category: 'appetizers',
      categoryLabel: 'پیش‌غذا و سالاد',
      rating: 4.8,
      reviewCount: 86,
      image: './assets/images/caesar_crispy_salad_1796631688920.jpg',
      gallery: ['./assets/images/caesar_crispy_salad_1796631688920.jpg'],
      optionGroup: {
        label: 'نوع مرغ سالاد',
        options: [
          { id: 'crispy', name: 'مرغ سوخاری کریسپی', priceDelta: 0 },
          { id: 'grilled', name: 'فیله مرغ گریل رژیمی', priceDelta: 0 }
        ]
      },
      addons: [{ id: 'extra-parmesan', name: 'پنیر پارمزان اضافه', price: 40000 }]
    },
    {
      id: 'chicken-strips',
      name: 'چیکن استریپس سوخاری',
      subtitle: 'چهار قطعه فیله مرغ طعم‌دار شده، ترد و آبدار به همراه سس سیر و عسل',
      description: 'فیله‌های مرغ سوخاری طلایی و فوق‌العاده ترد همراه با سیب‌زمینی تنوری و سس هانی ماستارد دست‌ساز.',
      ingredients: '۴ تکه فیله مرغ تازه طعم‌دارشده، پودر سوخاری طلایی ژاپنی، سیب‌زمینی تنوری، سس سیر و عسل.',
      price: 270000,
      calories: 690,
      category: 'chicken',
      categoryLabel: 'مرغ و استریپس',
      badge: 'محبوب',
      featured: true,
      specialOffer: true,
      rating: 4.8,
      reviewCount: 175,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuA8fvw8TDz1lJuJ2XzzAKQO73cL4XBbhOR2Lclk4r1Q7Z9ystQoXEf4nsjOwBnX3jyYbiipOUvbyrfuVRHHr6mjHpYO75S3IzwRlDXsa7O-7z0q0wQGCceCzvcA-koDygH7o24Dqeq3DseNjB4rVqGAzUwX6nMSLMgAAkP1XqQh8PS7EuifkdOzIr5H3akg6qpmJ0Qo1MdzZhyEeK4jsBIbbrG_o-Av6C7-_2GWaEI',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuA8fvw8TDz1lJuJ2XzzAKQO73cL4XBbhOR2Lclk4r1Q7Z9ystQoXEf4nsjOwBnX3jyYbiipOUvbyrfuVRHHr6mjHpYO75S3IzwRlDXsa7O-7z0q0wQGCceCzvcA-koDygH7o24Dqeq3DseNjB4rVqGAzUwX6nMSLMgAAkP1XqQh8PS7EuifkdOzIr5H3akg6qpmJ0Qo1MdzZhyEeK4jsBIbbrG_o-Av6C7-_2GWaEI',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC2jEQWqa6KrA50-tGOV55jiqdgn0WCjRTTbrreExR1z9mZghwK7_7TJtgEsyOUS0GBZcYbT0-f0znKu4tYrSm8gVhb6o-ahlCol-NtA4QyiDtUn6a-Res9gO3D8_XnI8g5YavmInXMhvkX3YZj53_6KGyjW9SjVUU2cs5QNbAnVgR5YxrGU25YoB_Fu4tyA4QVyxjNSFKFRFGJR0KY45VEid3ATsGaF4SpvOuMRFM'
      ],
      optionGroup: {
        label: 'انتخاب طعم روکش',
        options: [
          { id: 'classic', name: 'طلایی کلاسیک', priceDelta: 0 },
          { id: 'spicy', name: 'اسپایسی مکزیکی', priceDelta: 0 }
        ]
      },
      addons: [
        { id: 'honey-mustard', name: 'سس هانی ماستارد اضافه', price: 25000 },
        { id: 'coleslaw', name: 'سالاد کلم مخصوص', price: 45000 }
      ]
    },
    {
      id: 'buffalo-honey-wings',
      name: 'بال و کتف بوفالو عسلی',
      subtitle: '۸ تکه بال و کتف مرغ سوخاری شده در سس بوفالو و عسل با کنجد برشته',
      description: 'بال و کتف مرغ آبدار با لایه کاراملی از سس بوفالوی تند و عسل طبیعی، پاشیده با کنجد برشته و سس رنچ.',
      ingredients: '۸ عدد بال و کتف مرغ تازه، سس بوفالو، عسل طبیعی، کنجد سفید، پیازچه و دیپ رنچ.',
      price: 295000,
      calories: 720,
      category: 'chicken',
      categoryLabel: 'مرغ و استریپس',
      badge: 'محبوب شب',
      spicy: true,
      rating: 4.9,
      reviewCount: 158,
      image: './assets/images/buffalo_honey_wings_1796631658532.jpg',
      gallery: ['./assets/images/buffalo_honey_wings_1796631658532.jpg'],
      optionGroup: {
        label: 'انتخاب گلیز سس',
        options: [
          { id: 'honey-buffalo', name: 'بوفالو عسلی ملایم', priceDelta: 0 },
          { id: 'extra-hot', name: 'آتشین مکزیکی', priceDelta: 0 }
        ]
      },
      addons: [{ id: 'ranch', name: 'سس رنچ دست‌ساز اضافه', price: 25000 }]
    },
    {
      id: 'golden-chicken-bucket',
      name: 'باکس مرغ سوخاری طلایی (۶ تکه)',
      subtitle: 'ران و سینه مرغ کریسپی کره‌ای با ۳ سس اختصاصی یامزی',
      description: 'مجموعه ۶ تکه مرغ سوخاری فوق‌العاده ترد و بدون روغن اضافه، همراه با سس سیر، باربیکیو و هانی ماستارد.',
      ingredients: '۶ تکه مرغ مرینیت‌شده ۲۴ ساعته، پودر سوخاری طلایی کره‌ای، کنجد و سس‌های سه‌گانه.',
      price: 445000,
      calories: 1120,
      category: 'chicken',
      categoryLabel: 'مرغ و استریپس',
      badge: 'پکیج سوخاری',
      rating: 4.9,
      reviewCount: 134,
      image: './assets/images/golden_chicken_bucket_1796631688667.jpg',
      gallery: ['./assets/images/golden_chicken_bucket_1796631688667.jpg'],
      addons: [
        { id: 'fries', name: 'سیب‌زمینی سرخ‌کرده همراه', price: 95000 },
        { id: 'coleslaw', name: 'سالاد کلم', price: 45000 }
      ]
    },
    {
      id: 'spicy-mexican-tenders',
      name: 'فیله استریپس اسپایسی مکزیکی',
      subtitle: '۵ تکه فیله تند مرغ با ادویه فلفلی مکزیکی و دیپ چدار گرم',
      description: 'فیله‌های مرغ آبدار خوابانده‌شده در مرینیت فلفل چیلی و پاپریکا دودی، مناسب دوست‌داران طعم تند.',
      ingredients: '۵ تکه فیله مرغ تازه، پاپریکا دودی، فلفل کاین، سوخاری ترد و دیپ پنیر چدار.',
      price: 285000,
      calories: 660,
      category: 'chicken',
      categoryLabel: 'مرغ و استریپس',
      spicy: true,
      rating: 4.8,
      reviewCount: 79,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC2jEQWqa6KrA50-tGOV55jiqdgn0WCjRTTbrreExR1z9mZghwK7_7TJtgEsyOUS0GBZcYbT0-f0znKu4tYrSm8gVhb6o-ahlCol-NtA4QyiDtUn6a-Res9gO3D8_XnI8g5YavmInXMhvkX3YZj53_6KGyjW9SjVUU2cs5QNbAnVgR5YxrGU25YoB_Fu4tyA4QVyxjNSFKFRFGJR0KY45VEid3ATsGaF4SpvOuMRFM',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC2jEQWqa6KrA50-tGOV55jiqdgn0WCjRTTbrreExR1z9mZghwK7_7TJtgEsyOUS0GBZcYbT0-f0znKu4tYrSm8gVhb6o-ahlCol-NtA4QyiDtUn6a-Res9gO3D8_XnI8g5YavmInXMhvkX3YZj53_6KGyjW9SjVUU2cs5QNbAnVgR5YxrGU25YoB_Fu4tyA4QVyxjNSFKFRFGJR0KY45VEid3ATsGaF4SpvOuMRFM'
      ],
      addons: [{ id: 'cheese-dip', name: 'دیپ پنیر چدار', price: 40000 }]
    },
    {
      id: 'cyber-blueberry-elixir',
      name: 'کوکتل سایبر بلوبری',
      subtitle: 'بلوبری ارگانیک، نعنای تازه، سودا و اکلیل خوراکی کهکشانی',
      description: 'نوشیدنی امضای یامزی: ترکیب بلوبری وحشی ارگانیک، گل‌های خوراکی، گاز طبیعی و عصاره شکوفه پرتقال کوهی.',
      ingredients: 'پوره بلوبری ارگانیک، نعنای تازه، سودای معدنی، عصاره بهارنارنج و اکلیل خوراکی نقره‌ای.',
      price: 175000,
      calories: 180,
      category: 'drinks',
      categoryLabel: 'نوشیدنی و اکسیر',
      badge: 'اکسیر خاص',
      onlineHighlight: true,
      rating: 4.9,
      reviewCount: 136,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDSmJI84ZZl2gKZ-zkMYFm1baPq_QiRZ1Ud6cPE0I2ecA-L-5NaHF_SWMgowc0AeQ1d9hFOuLmuSmDDuHIWih-NGaqYfi9gz2wGOPbLDHOAMEMz02dWzJSSf-JcO71F25DoBodqloj4SwwKaktD9ABkbATmf3tdFHsClaRt1amp0pgDACBiJ1AvrPYOm7MWIqe5kft-2-7bMGdGATkEuSPhwglBKCT9F0BeW5sFZBI',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDSmJI84ZZl2gKZ-zkMYFm1baPq_QiRZ1Ud6cPE0I2ecA-L-5NaHF_SWMgowc0AeQ1d9hFOuLmuSmDDuHIWih-NGaqYfi9gz2wGOPbLDHOAMEMz02dWzJSSf-JcO71F25DoBodqloj4SwwKaktD9ABkbATmf3tdFHsClaRt1amp0pgDACBiJ1AvrPYOm7MWIqe5kft-2-7bMGdGATkEuSPhwglBKCT9F0BeW5sFZBI',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCOV8eGLiUO246_6_f4jItc_1EQL5Nn28sCx8ywKtJI0MizKfp4x-ysxw7jQxeoEf42h7Cql1culIYGUkqAOmxiCHrqZ142mKe8Ll4ELJlKdluMv-8or9D3NpXYvaGwO7-Wqhjlo1aGY3QXQUwMRLGKbqLEgX4mEf8HLXnYnglWcOGVD9nuPC5Y9ujxPc2qL9x0z3RA7eH_JeSPnxodOoYriUI6k4rSd0fSx5i1JxE'
      ],
      addons: [{ id: 'chia', name: 'دانه چیا و لیمو تازه', price: 20000 }]
    },
    {
      id: 'galaxy-mint-mojito',
      name: 'موهیتو لیمو نعناع کهکشانی',
      subtitle: 'عصاره لیموترش تازه، برگ نعناع کوبیده، سودای سرد و یخ کریستالی',
      description: 'نوشیدنی خنک و باطراوت تهیه‌شده از لیموترش تازه شیراز، برگ نعنای باغی و سودای گازدار طبیعی.',
      ingredients: 'لیموترش تازه، نعناع معطر، شکر قهوه‌ای طبیعی، یخ خردشده و آب گازدار.',
      price: 145000,
      calories: 140,
      category: 'drinks',
      categoryLabel: 'نوشیدنی‌ها',
      badge: 'خنک و طبیعی',
      rating: 4.9,
      reviewCount: 162,
      image: './assets/images/galaxy_mojito_drink_1796631658287.jpg',
      gallery: ['./assets/images/galaxy_mojito_drink_1796631658287.jpg'],
      addons: [{ id: 'extra-lime', name: 'اسلایس لیمو و نعنا اضافه', price: 15000 }]
    },
    {
      id: 'saffron-mango-elixir',
      name: 'اکسیر طلایی زعفران و انبه',
      subtitle: 'دم‌نوش سرد زعفران قائنات، پوره انبه تازه، گل‌محمدی و مرکبات گازدار',
      description: 'ترکیب فاخر و ایرانی‌اصیل از عصاره زعفران مرغوب و طعم شیرین انبه استوایی با گاز ملایم و خنک.',
      ingredients: 'زعفران دم‌کرده، پوره انبه طبیعی، غنچه گل‌محمدی، پوست پرتقال و سودا.',
      price: 185000,
      calories: 165,
      category: 'drinks',
      categoryLabel: 'نوشیدنی و اکسیر',
      badge: 'اکسیر رویال',
      rating: 4.9,
      reviewCount: 95,
      image: './assets/images/saffron_mango_lemonade_1796631689362.jpg',
      gallery: ['./assets/images/saffron_mango_lemonade_1796631689362.jpg'],
      addons: [{ id: 'basil-seeds', name: 'تخم شربتی و لیمو', price: 20000 }]
    },
    {
      id: 'dark-hazelnut-shake',
      name: 'شیک شکلات تلخ و فندق برشته',
      subtitle: 'بستنی شکلات بلژیکی، پرالین فندق بو داده و خامه فرم‌گرفته',
      description: 'شیک غلیظ و کرمی تهیه‌شده با شکلات تلخ بلژیکی، کره فندق طبیعی و فندق‌های کاراملی خردشده.',
      ingredients: 'بستنی وانیل و شکلات، شکلات تلخ ۷۰٪، فندق برشته‌شده، شیر تازه و سس شکلات.',
      price: 195000,
      calories: 430,
      category: 'drinks',
      categoryLabel: 'نوشیدنی‌ها',
      rating: 4.8,
      reviewCount: 112,
      image: './assets/images/chocolate_hazelnut_shake_1796631689411.jpg',
      gallery: ['./assets/images/chocolate_hazelnut_shake_1796631689411.jpg'],
      addons: [{ id: 'espresso-shot', name: 'شات اسپرسو عربیکا', price: 35000 }]
    },
    {
      id: 'dark-velvet-lava-cake',
      name: 'کیک لاوا شکلات بلژیکی و طلا',
      subtitle: 'کیک شکلات تلخ ۷۰٪ با مغز مذاب و بستنی وانیل ماداگاسکار',
      description: 'دسر امضای یامزی: کیک گرم شکلات تلخ بلژیکی با مغز روان کارامل و فندق کاراملیزه.',
      ingredients: 'شکلات تلخ ۷۰٪ بلژیکی، کره طبیعی، وانیل ماداگاسکار، پودر طلای خوراکی و فندق برشته.',
      price: 215000,
      calories: 420,
      category: 'desserts',
      categoryLabel: 'دسرها و شیرینی‌ها',
      badge: 'دسر امضا',
      rating: 4.9,
      reviewCount: 84,
      image: './assets/images/chocolate_lava_cake_1796631658580.jpg',
      gallery: ['./assets/images/chocolate_lava_cake_1796631658580.jpg'],
      addons: [{ id: 'icecream', name: 'اسکوپ بستنی اضافه', price: 45000 }]
    },
    {
      id: 'salted-caramel-cheesecake',
      name: 'چیزکیک باسک کارامل نمکی و فندق',
      subtitle: 'چیزکیک تنوری کاراملی شده با سس سالتد کارامل گرم و فندق بوداده',
      description: 'چیزکیک اسپانیایی لطیف با بافت ابریشمی، رویه کاراملی و سس غلیظ کارامل نمکی همراه با فندق تست‌شده.',
      ingredients: 'پنیر خامه‌ای ماسکارپونه، خامه تازه، سس کارامل نمکی دریایی، فندق کاراملیزه و وانیل.',
      price: 225000,
      calories: 460,
      category: 'desserts',
      categoryLabel: 'دسرها و شیرینی‌ها',
      badge: 'تازه پخت',
      rating: 4.9,
      reviewCount: 77,
      image: './assets/images/caramel_cheesecake_dessert_1796631659249.jpg',
      gallery: ['./assets/images/caramel_cheesecake_dessert_1796631659249.jpg'],
      addons: [{ id: 'extra-caramel', name: 'سس کارامل نمکی اضافه', price: 30000 }]
    },
    {
      id: 'double-fudge-brownie',
      name: 'براونی گرم شکلاتی و بستنی وانیل',
      subtitle: 'کیک براونی خیس با تکه‌های گردو، سس فاج و اسکوپ بستنی وانیل',
      description: 'براونی گرم و غلیظ شکلاتی با لایه براق فاج داغ و بستنی سرد وانیل ماداگاسکار برای تکمیل یک وعده لوکس.',
      ingredients: 'شکلات کاکائویی خالص، کره حیوانی، گردوی تازه، سس فاج و بستنی وانیلی.',
      price: 190000,
      calories: 440,
      category: 'desserts',
      categoryLabel: 'دسرها و شیرینی‌ها',
      rating: 4.8,
      reviewCount: 64,
      image: './assets/images/chocolate_lava_cake_1796631658580.jpg',
      gallery: ['./assets/images/chocolate_lava_cake_1796631658580.jpg'],
      addons: [{ id: 'walnut', name: 'مغز گردوی برشته اضافه', price: 35000 }]
    },
    {
      id: 'royal-yumzi-combo',
      name: 'کمبو رویال یامزی',
      subtitle: 'برگر دوبل تخصصی، سیب‌زمینی سرخ‌کرده ویژه و نوشیدنی دست‌ساز طبیعی',
      description: 'پکیج کامل VIP شامل یک عدد برگر دوبل ترافل، سیب‌زمینی سرخ‌کرده پارمزان و کوکتل دست‌ساز یامزی.',
      ingredients: 'برگر دوبل گوساله با پنیر کهنه، سیب‌زمینی دست‌چین با سس مخصوص و اکسیر طبیعی بلوبری یا موهیتو.',
      price: 690000,
      calories: 1340,
      category: 'combos',
      categoryLabel: 'کمبوها',
      badge: 'کمبو VIP',
      specialOffer: true,
      rating: 5.0,
      reviewCount: 89,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBbdGqtbuJbor60mOog7-bhskm7YQBxnzUNO7lwlWKm1nNZyYBYz1es0qmpv8G0J2nMjUgPBVbASST9QSKSzKV5mRLmmvQcpEHznA4F12Nn7_ebM6nAQ3f8d9jZSls6amkifOW46pw77StSDP8xF8_rNWMQHZ1_mSXsZXt7UJP6a7JW21jjKo2tjIaGKLYxRgCvF9rU7wOgOal-wVHMQMzFAWQ43JcZtq9FEgn2ENk',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBbdGqtbuJbor60mOog7-bhskm7YQBxnzUNO7lwlWKm1nNZyYBYz1es0qmpv8G0J2nMjUgPBVbASST9QSKSzKV5mRLmmvQcpEHznA4F12Nn7_ebM6nAQ3f8d9jZSls6amkifOW46pw77StSDP8xF8_rNWMQHZ1_mSXsZXt7UJP6a7JW21jjKo2tjIaGKLYxRgCvF9rU7wOgOal-wVHMQMzFAWQ43JcZtq9FEgn2ENk'
      ],
      optionGroup: {
        label: 'انتخاب نوشیدنی کمبو',
        options: [
          { id: 'blueberry', name: 'کوکتل سایبر بلوبری', priceDelta: 0 },
          { id: 'mojito', name: 'موهیتو لیمو نعناع دست‌ساز', priceDelta: 0 }
        ]
      },
      addons: [{ id: 'upgrade-fries', name: 'ارتقا به سیب‌زمینی بمب', price: 60000 }]
    },
    {
      id: 'megatron-duo-combo',
      name: 'کمبو دونفره مگاترون',
      subtitle: '۲ عدد دبل برگر مگاترون، سیب‌زمینی ترافل، حلقه‌های پیاز سوخاری و ۲ نوشیدنی',
      description: 'پرفروش‌ترین پکیج دونفره یامزی با دو برگر دوبل کامل، دو پیش‌غذای پرطرفدار و دو نوشیدنی سرد انتخابی.',
      ingredients: '۲ عدد برگر مگاترون، سیب‌زمینی پارمزان، حلقه‌پیاز سوخاری، سس‌های دست‌ساز و ۲ عدد نوشیدنی.',
      price: 890000,
      calories: 1950,
      category: 'combos',
      categoryLabel: 'کمبوها',
      badge: 'پکیج دونفره',
      specialOffer: true,
      rating: 5.0,
      reviewCount: 121,
      image: './assets/images/megatron_duo_combo_1796631689907.jpg',
      gallery: ['./assets/images/megatron_duo_combo_1796631689907.jpg'],
      optionGroup: {
        label: 'انتخاب نوشیدنی‌های پکیج',
        options: [
          { id: 'mojito-pair', name: '۲ عدد موهیتو کهکشانی', priceDelta: 0 },
          { id: 'mix-elixir', name: 'موهیتو + اکسیر زعفران انبه', priceDelta: 30000 }
        ]
      },
      addons: [{ id: 'extra-sauce-pack', name: 'پک ۴ سس اختصاصی یامزی', price: 55000 }]
    },
    {
      id: 'crispy-chicken-feast-combo',
      name: 'کمبو سوخاری و سیب‌زمینی بمب',
      subtitle: 'باکس مرغ سوخاری طلایی، سیب‌زمینی بمب پنیری و نوشیدنی خنک',
      description: 'پکیج اقتصادی و پرحجم سوخاری شامل مرغ کریسپی طلایی، سیب‌زمینی بمب با دیپ چدار و نوشیدنی دلخواه.',
      ingredients: 'باکس ۶ تکه مرغ سوخاری، سیب‌زمینی بمب چدار، سالاد کلم و نوشیدنی موهیتو یا اکسیر.',
      price: 640000,
      calories: 1620,
      category: 'combos',
      categoryLabel: 'کمبوها',
      badge: 'به‌صرفه',
      rating: 4.9,
      reviewCount: 93,
      image: './assets/images/golden_chicken_bucket_1796631688667.jpg',
      gallery: ['./assets/images/golden_chicken_bucket_1796631688667.jpg', './assets/images/megatron_duo_combo_1796631689907.jpg'],
      addons: [{ id: 'extra-wings', name: '۴ تکه بال بوفالو اضافه', price: 145000 }]
    },
    {
      id: 'truffle-pizza-party-combo',
      name: 'کمبو پیتزا و پیش‌غذا VIP',
      subtitle: 'پیتزا ترافل نئون دونفره، سالاد سزار سوخاری، حلقه‌پیاز و ۲ کوکتل اکسیر',
      description: 'تجربه کامل ضیافت شبانه یامزی با پیتزای دست‌ساز ترافل، سالاد سزار و حلقه‌پیاز سوخاری با تخفیف ویژه پکیج.',
      ingredients: 'پیتزا ترافل ۳۶ سانتی، سالاد سزار سوخاری، پیاز سوخاری و ۲ عدد نوشیدنی اکسیر یامزی.',
      price: 980000,
      calories: 1850,
      category: 'combos',
      categoryLabel: 'کمبوها',
      badge: 'ضیافت VIP',
      rating: 4.9,
      reviewCount: 74,
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC7wNSUWw5kDXVPlGNv7pOuYrgq15PRTrxAulfB9wnHmh6JnpRTCwhZX7T6OF6NRda4Bl6DxwwR3S8muoJyJDe0lFGSuD3v7VgEJnhyxmNJLOxI_zvdvvwMME2M5IthNBDKevX72HgjnZ5VUdIxJF3Iqu0FwzVhXL0wqOki0rAW3kvhgEmgNj2784cDBhWmjOR_hjJm-dGSgff4aym2e_lYjzlT543s-fBDa4ikkgs',
      gallery: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC7wNSUWw5kDXVPlGNv7pOuYrgq15PRTrxAulfB9wnHmh6JnpRTCwhZX7T6OF6NRda4Bl6DxwwR3S8muoJyJDe0lFGSuD3v7VgEJnhyxmNJLOxI_zvdvvwMME2M5IthNBDKevX72HgjnZ5VUdIxJF3Iqu0FwzVhXL0wqOki0rAW3kvhgEmgNj2784cDBhWmjOR_hjJm-dGSgff4aym2e_lYjzlT543s-fBDa4ikkgs'
      ],
      addons: [{ id: 'lava-cake-addon', name: 'افزودن کیک لاوا شکلاتی', price: 180000 }]
    }
  ];

  var INITIAL_REVIEWS = {
    'luxury-double-truffle': [
      {
        id: 'r-1',
        author: 'سیاوش راد',
        initial: 'س',
        date: '۲ روز پیش',
        rating: 5,
        comment:
          'طعم بی‌نظیر سس ترافل با گوشت آبدار واقعاً شگفت‌زده‌ام کرد. کیفیت بسته‌بندی و ارسال هم فوق‌العاده لوکس و گرم بود. پیشنهاد می‌کنم حتماً امتحان کنید.'
      },
      {
        id: 'r-2',
        author: 'نیلوفر احمدی',
        initial: 'ن',
        date: 'یک هفته پیش',
        rating: 4,
        comment:
          'برگر بسیار باکیفیتی بود و نان بریوش هم کاملاً تازه و نرم بود. قیمت کمی بالا است ولی با توجه به استفاده از ترافل واقعی کاملاً منطقی به نظر می‌رسد.'
      }
    ]
  };

  var HOME_TESTIMONIALS = [
    {
      id: 't1',
      name: 'سارا راد',
      initial: 'س',
      role: 'مشتری وفادار',
      quote: '«برگر مگاترون واقعا بی‌نظیر بود! گوشت آبدار و تازه و بسته‌بندی خیلی شیک و لوکسی داشت. ممنون از یامزی عزیز.»'
    },
    {
      id: 't2',
      name: 'علیرضا کریمی',
      initial: 'ع',
      role: 'مشتری آنلاین',
      quote: '«سفارش از طریق ربات تلگرام خیلی راحت بود و غذا در کمتر از ۲۰ دقیقه داغ به دستم رسید. پیتزا چهار پنیر فوق‌العاده بود.»'
    },
    {
      id: 't3',
      name: 'محمد حسینی',
      initial: 'م',
      role: 'مشتری حضوری',
      quote: '«طعم استریپس و سیب‌زمینی بمب یامزی تو هیچ فست‌فودی پیدا نمیشه. پرسنل بسیار خوش‌برخورد و حرفه‌ای دارن.»'
    }
  ];

  var HOME_FAQS = [
    {
      id: 'faq1',
      question: 'چطور سفارش بدم؟',
      answer: 'شما می‌توانید به راحتی از طریق سایت، صفحه سفارش آنلاین یا ربات تلگرام یامزی منو را بررسی کرده و سفارش خود را به صورت آنلاین ثبت کنید.'
    },
    {
      id: 'faq2',
      question: 'چطور با پشتیبانی در ارتباط باشم؟',
      answer: 'تیم پشتیبانی ما به صورت ۲۴ ساعته از طریق شماره تماس‌های درج شده در صفحه تماس با ما و ربات تلگرام آماده پاسخگویی به شما عزیزان است.'
    },
    {
      id: 'faq3',
      question: 'آیا خرید از طریق تلگرام امکان‌پذیره؟',
      answer: 'بله! ربات تلگرام یامزی با قابلیت دسترسی آسان و سریع، امکان ثبت سفارش بدون نیاز به نصب اپلیکیشن و پیگیری لحظه‌ای ارسال را برای شما فراهم کرده است.'
    }
  ];

  var TEAM_MEMBERS = [
    {
      id: 'chef-1',
      name: 'آریا رستگار',
      role: 'سرآشپز ارشد و توسعه‌دهنده طعم',
      bio: 'با بیش از ۱۵ سال سابقه در آشپزخانه‌های مدرن اروپا و خاورمیانه.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC016-qiuzoIChbyBm9dD6AV3gVDb_23cHxj73akXOFY_u3C1wQZg5yo-hgiCYXJD_6dON6HS9DGls5HDWcqbr1i5DfP6FwSzjIoCI-xyeEJUOzX_sdWD0UrLeMjFShlxyxX_k6hMdvxRRwNLFAfWiNk2KupWVtw28kUwLKPKuZ5-VEexHHJ12ZUk5FcADfo32NuMrXJhMbHe_AhreY5U7AOqWIeIPRyBXc94q56QY'
    },
    {
      id: 'chef-2',
      name: 'سارا وزیری',
      role: 'مدیر نوآوری در دستورپخت',
      bio: 'متخصص در تلفیق طعم‌های سنتی ایرانی با تکنیک‌های مدرن فست‌فود.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBDQbWLOmOlsJNfX_NrFh-w-3t9w9cZr3F0y6E6j3YuDttXkSuptc3q-pXn4AfXd-gyz3NS13f1hgvRv2WZy89k3hoAk9tpsOU-4wJZYpnrwSFua0ex_67MxDS4wuXxjHk_HoFApCGLfasA0Sce1C6Z0K6akIMoTd7CAcnWdELf5_Cvhjn8Dw3a9uk-hlZ-aED_BBjushzlj4ExLEs9-NlUt2u7cBtka4c6cQe9u-E'
    },
    {
      id: 'chef-3',
      name: 'کامران مشرقی',
      role: 'سرپرست کیفیت و تکنولوژی پخت',
      bio: 'ناظر بر استانداردسازی دستگاه‌ها و کنترل دقیق کیفیت مواد اولیه.',
      image: './assets/images/chef_kamran_portrait_1796632086349.jpg'
    }
  ];

  var BRANCHES = [
    {
      id: 'fereshteh',
      name: 'شعبه مرکزی (فرشته)',
      badge: 'فعال',
      subtitle: 'آماده ارسال سریع',
      address: 'تهران، خیابان الهیه، مجتمع تجاری مدرن، طبقه پنجم',
      eta: '۱۵ تا ۲۰ دقیقه'
    },
    {
      id: 'niavaran',
      name: 'شعبه شمال (متلایو - اندرزگو)',
      badge: 'VIP',
      subtitle: 'تحویل حضوری / پیک',
      address: 'تهران، بلوار اندرزگو، نبش خیابان علوی، پلاک ۴۲',
      eta: '۲۰ تا ۲۵ دقیقه'
    }
  ];

  global.YUMZI_CATALOG = {
    toPersianDigits: toPersianDigits,
    formatPrice: formatPrice,
    escapeHtml: escapeHtml,
    MENU_HERO_IMAGE: MENU_HERO_IMAGE,
    TEHRAN_MAP_IMAGE: TEHRAN_MAP_IMAGE,
    ABOUT_IMAGES: ABOUT_IMAGES,
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    INITIAL_REVIEWS: INITIAL_REVIEWS,
    HOME_TESTIMONIALS: HOME_TESTIMONIALS,
    HOME_FAQS: HOME_FAQS,
    TEAM_MEMBERS: TEAM_MEMBERS,
    BRANCHES: BRANCHES
  };
})(window);

