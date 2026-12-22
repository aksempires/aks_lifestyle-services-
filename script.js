/* SAFAR — Ocean Blue Theme CMS, Fare Engine, Digital Slip & EN/HI (v2) */
(function () {
  'use strict';

  var STORAGE_KEY = 'safar_cms_data_v1';
  var currentLang = 'en';
  var currentTrip = 'oneway';
  var appliedPromo = null;
  var activeBookingCar = null;
  var customEventMode = null;

  var I18N = {
    en: {
      navBook: 'Book Cab', navFleet: 'Fleet & Fares', navTours: 'Darshan & Tours',
      navWedding: 'Wedding VIP', navAbout: 'About SAFAR', navReviews: 'Reviews', navSupport: '24×7 Help',
      tabOneWay: 'ONE WAY', subOneWay: 'Drop-off only',
      tabRound: 'ROUND TRIP', subRound: 'Return with same cab',
      tabLocal: 'LOCAL', subLocal: 'Hourly packages',
      tabAirport: 'AIRPORT', subAirport: 'Pickup / Drop',
      lblFrom: 'FROM', lblTo: 'TO', lblLocalPkg: 'LOCAL PACKAGE',
      lblEstDist: 'Estimated Distance:', lblStart: 'TRIP START',
      lblReturn: 'RETURN DATE', btnExplore: 'EXPLORE CABS',
      kickerFleet: 'AVAILABLE CABS & LIVE FARES', lblPromo: 'PROMO CODES'
    },
    hi: {
      navBook: 'कैब बुक करें', navFleet: 'गाड़ियाँ व किराया', navTours: 'दर्शन व टूर',
      navWedding: 'शादी VIP कार', navAbout: 'हमारे बारे में', navReviews: 'रिव्यूज़', navSupport: '24×7 सहायता',
      tabOneWay: 'वन-वे', subOneWay: 'सिर्फ ड्रॉप',
      tabRound: 'राउंड ट्रिप', subRound: 'आना-जाना साथ',
      tabLocal: 'लोकल', subLocal: 'घंटे के पैकेज',
      tabAirport: 'एयरपोर्ट', subAirport: 'पिकअप / ड्रॉप',
      lblFrom: 'कहाँ से', lblTo: 'कहाँ तक', lblLocalPkg: 'लोकल पैकेज चुनें',
      lblEstDist: 'अनुमानित दूरी:', lblStart: 'यात्रा शुरू',
      lblReturn: 'वापसी की तारीख', btnExplore: 'कैब्स देखें',
      kickerFleet: 'उपलब्ध कैब्स व लाइव किराया', lblPromo: 'प्रोमो कोड्स'
    }
  };

  function carSvg(type) {
    if (type === 'hatch' || type === 'sedan') {
      return '<svg viewBox="0 0 260 100" role="img" aria-label="Car">'
        + '<ellipse cx="130" cy="86" rx="95" ry="7" fill="rgba(15,23,42,0.14)"/>'
        + '<path d="M32 68 L44 50 L82 32 L162 32 L206 50 L228 56 L232 70 L28 70 Z" fill="#0088c6" stroke="#0369a1" stroke-width="2.2" stroke-linejoin="round"/>'
        + '<path d="M88 37 L154 37 L186 50 L72 50 Z" fill="#e0f2fe"/>'
        + '<circle cx="72" cy="72" r="14" fill="#0f172a" stroke="#ffffff" stroke-width="3"/><circle cx="72" cy="72" r="5" fill="#facc15"/>'
        + '<circle cx="192" cy="72" r="14" fill="#0f172a" stroke="#ffffff" stroke-width="3"/><circle cx="192" cy="72" r="5" fill="#facc15"/>'
        + '</svg>';
    }
    return '<svg viewBox="0 0 260 105" role="img" aria-label="SUV">'
      + '<ellipse cx="130" cy="90" rx="98" ry="7" fill="rgba(15,23,42,0.14)"/>'
      + '<path d="M26 72 L34 44 L56 26 L166 26 L196 46 L232 52 L236 74 L24 74 Z" fill="#0f172a" stroke="#0088c6" stroke-width="2.4" stroke-linejoin="round"/>'
      + '<path d="M60 32 L106 32 L106 49 L44 49 Z M114 32 L162 32 L184 49 L114 49 Z" fill="#bae6fd"/>'
      + '<circle cx="68" cy="75" r="15" fill="#0f172a" stroke="#ffffff" stroke-width="3"/><circle cx="68" cy="75" r="5.5" fill="#facc15"/>'
      + '<circle cx="194" cy="75" r="15" fill="#0f172a" stroke="#ffffff" stroke-width="3"/><circle cx="194" cy="75" r="5.5" fill="#facc15"/>'
      + '</svg>';
  }

  var DEFAULT_DATA = {
    updatedAt: 0,
    brand: {
      name: 'Outstation Cabs',
      subtitle: 'SAFAR • Car Rentals & Taxi',
      logo: 'assets/safar-logo.png',
      kicker: "VINDHYA'S PREMIER INTERCITY CABS",
      rating: '4.9',
      happyTrips: '2,500+'
    },
    banners: [
      {
        tag: 'CELEBRATING',
        title: '6 YEARS OF SAFAR',
        subtitle: 'AKS Lifestyle & Services • AKS Empire',
        code: 'AKS100',
        btnText: 'Apply AKS100',
        theme: 'celebrate'
      },
      {
        tag: 'OFFER',
        title: 'Up to 10% OFF',
        subtitle: 'Instant savings on all outstation & round-trip bookings — SAFAR10',
        code: 'SAFAR10',
        btnText: 'Apply',
        theme: 'offer'
      }
    ],
    fleet: [
      { id: 'crysta', name: 'Toyota Innova Crysta', badge: 'EXECUTIVE MPV', body: 'mpv', rateKm: 20, local6h: 1800, local8h: 2400, local12h: 3200, seats: '7+1 Seater', ac: 'Dual AC', bags: '4 Large Bags', image: '' },
      { id: 'scorpion', name: 'Mahindra Scorpio N', badge: 'PREMIUM SUV', body: 'suv', rateKm: 18, local6h: 1700, local8h: 2200, local12h: 3000, seats: '7 Seater', ac: 'Climate AC', bags: '3 Large Bags', image: '' },
      { id: 'scorpio', name: 'Mahindra Scorpio Classic', badge: 'POPULAR SUV', body: 'suv', rateKm: 17, local6h: 1500, local8h: 2000, local12h: 2700, seats: '7 Seater', ac: 'Rear AC', bags: '3 Bags', image: '' },
      { id: 'bolero', name: 'Mahindra Bolero', badge: 'ALL-TERRAIN SUV', body: 'suv', rateKm: 16, local6h: 1400, local8h: 1800, local12h: 2500, seats: '7 Seater', ac: 'Strong AC', bags: '3 Bags', image: '' },
      { id: 'ertiga', name: 'Maruti Ertiga', badge: 'FAMILY MPV', body: 'mpv', rateKm: 15, local6h: 1350, local8h: 1750, local12h: 2400, seats: '7 Seater', ac: 'Dual AC', bags: '3 Bags', image: '' },
      { id: 'verna', name: 'Hyundai Verna', badge: 'EXECUTIVE SEDAN', body: 'sedan', rateKm: 14, local6h: 1300, local8h: 1700, local12h: 2300, seats: '4+1 Seater', ac: 'Chilled AC', bags: '3 Bags', image: '' },
      { id: 'swift', name: 'Maruti Swift', badge: 'ECONOMY', body: 'hatch', rateKm: 12, local6h: 1100, local8h: 1450, local12h: 2000, seats: '4+1 Seater', ac: 'AC Cabin', bags: '2 Bags', image: '' }
    ],
    routes: [
      { from: 'Rewa, Madhya Pradesh', to: 'Prayagraj, Uttar Pradesh', km: 149 },
      { from: 'Rewa, Madhya Pradesh', to: 'Satna, Madhya Pradesh', km: 59 },
      { from: 'Govindgarh, Madhya Pradesh', to: 'Rewa, Madhya Pradesh', km: 19 },
      { from: 'Rewa, Madhya Pradesh', to: 'Varanasi, Uttar Pradesh', km: 229 },
      { from: 'Rewa, Madhya Pradesh', to: 'Jabalpur, Madhya Pradesh', km: 239 },
      { from: 'Rewa, Madhya Pradesh', to: 'Maihar Devi, Madhya Pradesh', km: 119 },
      { from: 'Rewa, Madhya Pradesh', to: 'Chitrakoot Dham, Uttar Pradesh', km: 129 },
      { from: 'Rewa, Madhya Pradesh', to: 'Rewa Airport (Chorhata)', km: 15 },
      { from: 'Rewa, Madhya Pradesh', to: 'Prayagraj Airport (Bamrauli)', km: 149 },
      { from: 'Rewa, Madhya Pradesh', to: 'Varanasi Airport (Babatpur)', km: 249 },
      { from: 'Rewa, Madhya Pradesh', to: 'Ayodhya Dham, Uttar Pradesh', km: 299 },
      { from: 'Rewa, Madhya Pradesh', to: 'Katni, Madhya Pradesh', km: 149 }
    ],
    packages: [
      { tag: 'DARSHAN', title: 'Maihar Devi', from: 'Rewa, Madhya Pradesh', to: 'Maihar Devi, Madhya Pradesh', tripType: 'roundtrip', km: 239, price: 3685, image: '' },
      { tag: 'DARSHAN', title: 'Chitrakoot Dham', from: 'Rewa, Madhya Pradesh', to: 'Chitrakoot Dham, Uttar Pradesh', tripType: 'roundtrip', km: 259, price: 3885, image: '' },
      { tag: 'SANGAM', title: 'Prayagraj Sangam', from: 'Rewa, Madhya Pradesh', to: 'Prayagraj, Uttar Pradesh', tripType: 'roundtrip', km: 299, price: 4485, image: '' },
      { tag: 'KASHI', title: 'Varanasi Kashi', from: 'Rewa, Madhya Pradesh', to: 'Varanasi, Uttar Pradesh', tripType: 'roundtrip', km: 459, price: 5999, image: '' }
    ],
    promos: [
      { code: 'AKS100', type: 'flat', value: 100, maxDiscount: 100, label: 'Flat ₹100 OFF' },
      { code: 'SAFAR10', type: 'percent', value: 10, maxDiscount: 500, label: '10% OFF (up to ₹500)' }
    ],
    wedding: {
      badge: 'WEDDING & VIP FLEET',
      title: 'Scorpio N • Innova Crysta • Verna',
      description: 'Decorated cars & bulk Baraat bookings in Rewa & Vindhya',
      chips: ['Flower Decoration', 'Bulk Baraat Convoy', 'VIP Drivers']
    },
    about: {
      kicker: 'ABOUT SAFAR',
      title: "Vindhya's Trusted Intercity & Local Cab Service",
      description: 'Operating under AKS Lifestyle & Services (an AKS Empire venture) from Govindgarh, Rewa, SAFAR provides clean AC SUVs and sedans, verified highway drivers, and clear per-km fares for family travel, airports, darshan trips, and weddings.',
      image: 'assets/safar-logo.png'
    },
    reviews: [
      { name: 'Rahul Tiwari', route: 'Rewa to Prayagraj', stars: 5, quote: 'Clean Scorpio Classic, polite driver, aur bilkul time par pickup mila.' },
      { name: 'Prashant Mishra', route: 'Chitrakoot Dham Round Trip', stars: 5, quote: 'Family darshan ke liye Innova Crysta book ki thi. Bilkul comfortable ride rahi.' },
      { name: 'Anjali Singh', route: 'Rewa to Varanasi Airport', stars: 5, quote: 'Subah 5 baje ka pickup tha, driver time se pehle pahunch gaye. Best taxi service.' }
    ],
    units: [
      { name: 'AKS ENTERPRISES', link: 'https://aksempires.github.io/Solvia/' },
      { name: 'AKS TECHNOLOGY', link: 'https://aksempires.github.io/Kreon/' },
      { name: 'AKS FINANCIAL SERVICES', link: 'https://aksempires.github.io/Artham/' },
      { name: 'AKS HOME CONNECT', link: 'https://aksempires.github.io/Roomzy/' }
    ],
    contact: {
      whatsapp: '919630115035',
      phoneDisplay: '+91 96301 15035',
      email: 'contact@aksempire.com',
      office: 'Govindgarh, District Rewa (M.P.)',
      upiId: '',
      advancePercent: 20,
      waitingBlockCharge: 500,
      footerAbout: 'A venture of AKS Lifestyle & Services (AKS Empire) — Govindgarh, District Rewa, Madhya Pradesh.',
      footerCopyright: 'SAFAR — AKS Empire. All Rights Reserved.'
    }
  };

  var siteData = JSON.parse(JSON.stringify(DEFAULT_DATA));

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeUrl(u) {
    var s = String(u || '').trim();
    if (!s) return '#';
    if (/^(https?:\/\/|mailto:|tel:|upi:|#|\/|assets\/|data:image\/)/i.test(s)) return s;
    return '#';
  }

  function formatINR(num) {
    return '₹' + Math.round(Number(num) || 0).toLocaleString('en-IN');
  }

  function attachLogoFallback(imgEl) {
    if (!imgEl || imgEl.dataset.fbBound) return;
    imgEl.dataset.fbBound = '1';
    imgEl.addEventListener('error', function () {
      var cur = imgEl.getAttribute('src') || '';
      if (cur.indexOf('assets/') === 0) {
        imgEl.src = cur.replace('assets/', '');
      }
    });
  }

  function hasFirebase() {
    var cfg = window.SAFAR_FIREBASE_CONFIG;
    return !!(cfg && cfg.apiKey && cfg.projectId && typeof firebase !== 'undefined');
  }

  function mergeDefaults(incoming) {
    var base = JSON.parse(JSON.stringify(DEFAULT_DATA));
    if (!incoming || typeof incoming !== 'object') return base;
    Object.keys(base).forEach(function (k) {
      if (incoming[k] !== undefined) {
        if (Array.isArray(base[k])) base[k] = Array.isArray(incoming[k]) ? incoming[k] : base[k];
        else if (base[k] && typeof base[k] === 'object') base[k] = Object.assign({}, base[k], incoming[k]);
        else base[k] = incoming[k];
      }
    });
    return base;
  }

  function findRouteDistance(fromStr, toStr) {
    var f = String(fromStr || '').trim().toLowerCase();
    var t = String(toStr || '').trim().toLowerCase();
    if (!f || !t || f === t) return null;
    for (var i = 0; i < siteData.routes.length; i++) {
      var r = siteData.routes[i];
      var rf = (r.from || '').toLowerCase();
      var rt = (r.to || '').toLowerCase();
      if ((rf.indexOf(f) !== -1 || f.indexOf(rf.split(',')[0]) !== -1) &&
          (rt.indexOf(t) !== -1 || t.indexOf(rt.split(',')[0]) !== -1)) {
        return Number(r.km) || 149;
      }
      if ((rt.indexOf(f) !== -1 || f.indexOf(rt.split(',')[0]) !== -1) &&
          (rf.indexOf(t) !== -1 || t.indexOf(rf.split(',')[0]) !== -1)) {
        return Number(r.km) || 149;
      }
    }
    return null;
  }

  function calculateCarFare(car) {
    var km = Math.max(10, Number(document.getElementById('customKm').value) || 149);
    var waitBlocks = Number(document.getElementById('waitHours').value) || 0;
    var blockCharge = Number(siteData.contact.waitingBlockCharge) || 500;
    var extraStops = document.querySelectorAll('.stop-input').length;
    var baseFare = 0;
    var subtitle = '';

    if (currentTrip === 'local') {
      var pkg = document.getElementById('localPackage').value;
      if (pkg === '6h60') {
        baseFare = Number(car.local6h) || (car.rateKm * 90);
        subtitle = '6 Hrs • 60 km Package';
      } else if (pkg === '12h120') {
        baseFare = Number(car.local12h) || (car.rateKm * 150);
        subtitle = '12 Hrs • 120 km Package';
      } else {
        baseFare = Number(car.local8h) || (car.rateKm * 115);
        subtitle = '8 Hrs • 80 km Package';
      }
    } else if (currentTrip === 'roundtrip') {
      var billKm = Math.max(250, km * 2);
      baseFare = (billKm * Number(car.rateKm)) + (waitBlocks * blockCharge) + (extraStops * 250);
      subtitle = billKm + ' km Round Trip' + (waitBlocks ? ' + Waiting' : '');
    } else if (currentTrip === 'airport') {
      var airKm = Math.max(15, km);
      baseFare = Math.max(Number(car.local6h) * 0.55, airKm * Number(car.rateKm) * 1.15);
      subtitle = airKm + ' km Airport Transfer';
    } else {
      var oneKm = Math.max(50, km);
      baseFare = (oneKm * Number(car.rateKm)) + (extraStops * 250);
      subtitle = oneKm + ' km One Way Est.';
    }

    var discount = 0;
    if (appliedPromo) {
      if (appliedPromo.type === 'percent') {
        discount = Math.min(Number(appliedPromo.maxDiscount) || 500, Math.round(baseFare * (Number(appliedPromo.value) / 100)));
      } else {
        discount = Math.min(baseFare * 0.4, Number(appliedPromo.value) || 0);
      }
    }

    var finalFare = Math.max(299, Math.round(baseFare - discount));
    return { baseFare: Math.round(baseFare), discount: Math.round(discount), finalFare: finalFare, subtitle: subtitle };
  }

  function updateTripSummaryPill() {
    var pill = document.getElementById('tripSummaryPill');
    if (!pill) return;
    var f = (document.getElementById('pickupCity').value || 'Rewa').split(',')[0];
    var t = (document.getElementById('dropCity').value || 'Prayagraj').split(',')[0];
    var km = Number(document.getElementById('customKm').value) || 149;

    if (currentTrip === 'local') {
      var sel = document.getElementById('localPackage');
      var pkgTxt = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : 'Local Rental';
      pill.textContent = 'Local • ' + f + ' • ' + pkgTxt;
    } else if (currentTrip === 'roundtrip') {
      pill.textContent = 'Round Trip • ' + f + ' to ' + t + ' • ' + (km * 2) + ' km';
    } else if (currentTrip === 'airport') {
      pill.textContent = 'Airport • ' + f + ' to ' + t + ' • ' + km + ' km';
    } else {
      pill.textContent = 'One Way • ' + f + ' to ' + t + ' • ' + km + ' km';
    }
  }

  function renderFleet() {
    var grid = document.getElementById('fleetGrid');
    if (!grid) return;
    updateTripSummaryPill();

    grid.innerHTML = (siteData.fleet || []).map(function (car, idx) {
      var calc = calculateCarFare(car);
      var mediaHtml = car.image
        ? '<img src="' + esc(safeUrl(car.image)) + '" alt="' + esc(car.name) + '" loading="lazy">'
        : carSvg(car.body || 'suv');
      var strikeHtml = calc.discount > 0 ? '<span class="strike">' + formatINR(calc.baseFare) + '</span>' : '';

      return '<article class="fleet-card">'
        + '<div class="car-stage">'
        + '<span class="car-badge">' + esc(car.badge || 'AC CAB') + '</span>'
        + mediaHtml
        + '</div>'
        + '<div class="car-head">'
        + '<h3>' + esc(car.name) + '</h3>'
        + '<span class="car-rate">₹' + esc(car.rateKm) + '/km</span>'
        + '</div>'
        + '<div class="car-specs">'
        + '<span>' + esc(car.seats || '4+1 Seater') + '</span>'
        + '<span>' + esc(car.ac || 'AC') + '</span>'
        + '<span>' + esc(car.bags || 'Luggage') + '</span>'
        + '</div>'
        + '<div class="fare-foot">'
        + '<div class="fare-price">'
        + strikeHtml + '<strong>' + formatINR(calc.finalFare) + '</strong>'
        + '<small>' + esc(calc.subtitle) + (calc.discount ? ' • Saved ' + formatINR(calc.discount) : '') + '</small>'
        + '</div>'
        + '<button class="btn-orange btn-sm book-car-btn" type="button" data-car-idx="' + idx + '">Book Now</button>'
        + '</div>'
        + '</article>';
    }).join('');

    grid.querySelectorAll('.book-car-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-car-idx'));
        openBookingModal(siteData.fleet[idx], null);
      });
    });
  }

  function renderAllSections() {
    var b = siteData.brand || {};
    var c = siteData.contact || {};
    var logoPath = safeUrl(b.logo || 'assets/safar-logo.png');

    var hLogo = document.getElementById('headerLogo');
    if (hLogo) { hLogo.src = logoPath; attachLogoFallback(hLogo); }

    document.getElementById('headerMainTitle').textContent = b.name || 'Outstation Cabs';
    document.getElementById('headerBrandSub').textContent = b.subtitle || 'SAFAR • Car Rentals & Taxi';
    document.getElementById('bookingBanner').textContent = b.kicker || "VINDHYA'S PREMIER INTERCITY CABS";
    document.getElementById('reviewsKicker').textContent = '★ ' + (b.rating || '4.9') + ' RATED IN VINDHYA';
    document.getElementById('reviewsCountPill').textContent = (b.happyTrips || '2,500+') + ' Happy Trips';

    /* City Datalist */
    var citySet = {};
    (siteData.routes || []).forEach(function (r) {
      if (r.from) citySet[r.from] = true;
      if (r.to) citySet[r.to] = true;
    });
    var dl = document.getElementById('cityList');
    if (dl) {
      dl.innerHTML = Object.keys(citySet).map(function (city) {
        return '<option value="' + esc(city) + '">';
      }).join('');
    }

    /* Celebration & Offer Banners */
    var bGrid = document.getElementById('bannerGrid');
    if (bGrid) {
      bGrid.innerHTML = (siteData.banners || []).map(function (bn) {
        var isOffer = bn.theme === 'offer';
        var leftBadge = !isOffer
          ? '<div class="offer-logo-sq"><img class="banner-logo-img" src="' + esc(logoPath) + '" alt="SAFAR"></div>'
          : '';
        var btnHtml = bn.code
          ? '<button class="offer-apply-btn" type="button" data-apply-code="' + esc(bn.code) + '">' + esc(bn.btnText || ('Apply ' + bn.code)) + '</button>'
          : '';
        return '<div class="offer-banner' + (isOffer ? ' dark-offer' : '') + '">'
          + leftBadge
          + '<div class="offer-body">'
          + '<span class="offer-tag' + (isOffer ? ' pill-y' : '') + '">' + esc(bn.tag || '') + '</span>'
          + '<h3>' + esc(bn.title || '') + '</h3>'
          + '<p>' + esc(bn.subtitle || '') + '</p>'
          + btnHtml
          + '</div>'
          + '</div>';
      }).join('');

      bGrid.querySelectorAll('.banner-logo-img').forEach(attachLogoFallback);
      bGrid.querySelectorAll('[data-apply-code]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyPromoCode(btn.getAttribute('data-apply-code'));
          document.getElementById('fleet').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    /* Promo Quick Chips */
    var pq = document.getElementById('promoQuickTags');
    if (pq) {
      pq.innerHTML = (siteData.promos || []).map(function (p) {
        var isApplied = appliedPromo && appliedPromo.code === p.code;
        return '<button class="promo-chip' + (isApplied ? ' applied' : '') + '" type="button" data-code="' + esc(p.code) + '">' + esc(p.code) + ' • ' + esc(p.label || '') + '</button>';
      }).join('');
      pq.querySelectorAll('.promo-chip').forEach(function (btn) {
        btn.addEventListener('click', function () { applyPromoCode(btn.getAttribute('data-code')); });
      });
    }

    /* Darshan & Tour Packages */
    var pGrid = document.getElementById('packagesGrid');
    if (pGrid) {
      pGrid.innerHTML = (siteData.packages || []).map(function (pkg, idx) {
        var isBlue = (pkg.tag || '').toUpperCase() === 'SANGAM' || (pkg.tag || '').toUpperCase() === 'KASHI';
        var imgHtml = pkg.image ? '<img class="pkg-img" src="' + esc(safeUrl(pkg.image)) + '" alt="' + esc(pkg.title) + '" loading="lazy">' : '';
        return '<article class="pkg-card" data-pkg-idx="' + idx + '">'
          + imgHtml
          + '<span class="pkg-pill' + (isBlue ? ' blue-pill' : '') + '">' + esc(pkg.tag || 'DARSHAN') + '</span>'
          + '<h3>' + esc(pkg.title) + '</h3>'
          + '<div class="pkg-km">' + esc(pkg.km) + ' km ' + (pkg.tripType === 'roundtrip' ? 'Round Trip' : 'One Way') + '</div>'
          + '<div class="pkg-price">From ' + formatINR(pkg.price) + '</div>'
          + '</article>';
      }).join('');

      pGrid.querySelectorAll('.pkg-card').forEach(function (card) {
        card.addEventListener('click', function () {
          var pkg = siteData.packages[Number(card.getAttribute('data-pkg-idx'))];
          if (!pkg) return;
          setTripMode(pkg.tripType || 'roundtrip');
          document.getElementById('pickupCity').value = pkg.from || 'Rewa, Madhya Pradesh';
          document.getElementById('dropCity').value = pkg.to || pkg.title;
          document.getElementById('customKm').value = pkg.tripType === 'roundtrip' ? Math.round(Number(pkg.km) / 2) : Number(pkg.km);
          renderFleet();
          document.getElementById('fleet').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    /* Wedding VIP */
    var w = siteData.wedding || {};
    document.getElementById('weddingBadge').textContent = w.badge || 'WEDDING & VIP FLEET';
    document.getElementById('weddingTitle').textContent = w.title || 'Scorpio N • Innova Crysta • Verna';
    document.getElementById('weddingDesc').textContent = w.description || '';
    var wChips = document.getElementById('weddingChips');
    if (wChips && Array.isArray(w.chips)) {
      wChips.innerHTML = w.chips.map(function (ch) { return '<span>' + esc(ch) + '</span>'; }).join('');
    }

    /* About SAFAR */
    var ab = siteData.about || {};
    var abImg = document.getElementById('aboutImage');
    if (abImg) {
      abImg.src = safeUrl(ab.image || logoPath);
      abImg.classList.toggle('cover-fit', !/logo\.png$/i.test(ab.image || logoPath));
      attachLogoFallback(abImg);
    }
    document.getElementById('aboutKicker').textContent = ab.kicker || 'ABOUT SAFAR';
    document.getElementById('aboutTitle').textContent = ab.title || "Vindhya's Trusted Intercity & Local Cab Service";
    document.getElementById('aboutDesc').textContent = ab.description || '';

    /* Reviews */
    var rGrid = document.getElementById('reviewsGrid');
    if (rGrid) {
      rGrid.innerHTML = (siteData.reviews || []).map(function (rv) {
        var st = '';
        for (var i = 0; i < (Number(rv.stars) || 5); i++) st += '★';
        return '<article class="review-card">'
          + '<div class="review-head"><div><h4>' + esc(rv.name) + '</h4><div class="review-route">' + esc(rv.route) + '</div></div>'
          + '<div class="review-stars">' + st + '</div></div>'
          + '<p class="review-quote">"' + esc(rv.quote) + '"</p>'
          + '</article>';
      }).join('');
    }

    /* Our Units */
    var uGrid = document.getElementById('unitsGrid');
    if (uGrid) {
      uGrid.innerHTML = (siteData.units || []).map(function (u) {
        return '<a class="unit-btn" href="' + esc(safeUrl(u.link)) + '" target="_blank" rel="noopener">' + esc(u.name) + '</a>';
      }).join('');
    }

    /* Contact & Footer */
    var waNum = String(c.whatsapp || '919630115035').replace(/\D/g, '') || '919630115035';
    var cleanTel = String(c.phoneDisplay || '+91 96301 15035').replace(/[^\d+]/g, '');
    document.getElementById('drawerCallLink').href = 'tel:' + cleanTel;
    document.getElementById('drawerCallLink').textContent = 'Call 24×7: ' + (c.phoneDisplay || '+91 96301 15035');
    document.getElementById('expertCallBtn').href = 'tel:' + cleanTel;
    document.getElementById('expertWaBtn').href = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent('Hello SAFAR Travel Expert, I need help with a cab booking.');
    document.getElementById('footerPhone').href = 'tel:' + cleanTel;
    document.getElementById('footerPhone').textContent = c.phoneDisplay || '+91 96301 15035';
    document.getElementById('footerEmail').href = 'mailto:' + (c.email || 'contact@aksempire.com');
    document.getElementById('footerEmail').textContent = c.email || 'contact@aksempire.com';
    document.getElementById('footerAddress').textContent = c.office || 'Govindgarh, District Rewa (M.P.)';
    document.getElementById('footerAbout').textContent = c.footerAbout || '';
    document.getElementById('footerCopyright').textContent = c.footerCopyright || 'SAFAR — AKS Empire. All Rights Reserved.';

    renderFleet();
  }

  function applyPromoCode(codeStr) {
    var input = document.getElementById('promoInput');
    var fb = document.getElementById('promoFeedback');
    var clean = String(codeStr || input.value || '').trim().toUpperCase();
    input.value = clean;

    if (!clean) {
      appliedPromo = null;
      fb.textContent = '';
      renderAllSections();
      return;
    }

    var found = null;
    for (var i = 0; i < (siteData.promos || []).length; i++) {
      if ((siteData.promos[i].code || '').toUpperCase() === clean) {
        found = siteData.promos[i];
        break;
      }
    }

    if (found) {
      appliedPromo = found;
      fb.className = 'promo-feedback';
      fb.textContent = 'Promo ' + found.code + ' applied (' + (found.label || 'Discount active') + ')!';
    } else {
      appliedPromo = null;
      fb.className = 'promo-feedback err';
      fb.textContent = 'Invalid promo code. Try AKS100 or SAFAR10.';
    }
    renderAllSections();
  }

  function setTripMode(mode) {
    currentTrip = mode;
    document.querySelectorAll('.seg-tab, .bnav-btn').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-trip') === mode);
    });

    var isLocal = mode === 'local';
    var isRound = mode === 'roundtrip';
    document.getElementById('dropFieldWrap').classList.toggle('hidden-el', isLocal);
    document.getElementById('swapBtn').classList.toggle('hidden-el', isLocal);
    document.getElementById('localPkgWrap').classList.toggle('hidden-el', !isLocal);
    document.getElementById('routeTools').classList.toggle('hidden-el', isLocal);
    document.getElementById('returnDateWrap').classList.toggle('hidden-el', !isRound);

    if (mode === 'airport') {
      document.getElementById('dropLabel').textContent = 'AIRPORT / DROP';
      var dc = document.getElementById('dropCity');
      if (dc.value.toLowerCase().indexOf('airport') === -1) {
        dc.value = 'Prayagraj Airport (Bamrauli)';
        document.getElementById('customKm').value = 149;
      }
    } else {
      document.getElementById('dropLabel').textContent = I18N[currentLang].lblTo;
    }
    renderFleet();
  }

  function openBookingModal(car, eventLabel) {
    activeBookingCar = car;
    customEventMode = eventLabel;
    var modal = document.getElementById('bookingModal');
    var sum = document.getElementById('slipSummary');
    var heading = document.getElementById('modalHeading');
    var upiBox = document.getElementById('upiPayBox');

    var dateVal = document.getElementById('tripDate').value || 'Flexible';
    var timeVal = document.getElementById('tripTime').value || '09:00';
    var fromVal = document.getElementById('pickupCity').value || 'Rewa';
    var toVal = document.getElementById('dropCity').value || 'Destination';
    var stops = Array.prototype.map.call(document.querySelectorAll('.stop-input'), function (el) { return el.value.trim(); }).filter(Boolean);

    if (eventLabel) {
      heading.textContent = 'Wedding & VIP Event Booking';
      sum.innerHTML =
        '<div class="slip-row"><span>Service</span><strong>' + esc(eventLabel) + '</strong></div>' +
        '<div class="slip-row"><span>Fleet Options</span><strong>' + esc(siteData.wedding.title || 'Scorpio N • Innova Crysta • Verna') + '</strong></div>' +
        '<div class="slip-row"><span>Event Date</span><strong>' + esc(dateVal) + ' at ' + esc(timeVal) + '</strong></div>' +
        '<div class="slip-row"><span>City / Area</span><strong>' + esc(fromVal) + '</strong></div>';
      upiBox.classList.add('hidden-el');
    } else if (car) {
      var calc = calculateCarFare(car);
      heading.textContent = 'Confirm ' + car.name;
      var routeTxt = currentTrip === 'local'
        ? fromVal + ' (' + calc.subtitle + ')'
        : fromVal + (stops.length ? ' via ' + stops.join(', ') : '') + ' to ' + toVal;

      sum.innerHTML =
        '<div class="slip-row"><span>Vehicle</span><strong>' + esc(car.name) + ' (₹' + esc(car.rateKm) + '/km)</strong></div>' +
        '<div class="slip-row"><span>Trip Mode</span><strong>' + esc(currentTrip.toUpperCase()) + '</strong></div>' +
        '<div class="slip-row"><span>Route</span><strong>' + esc(routeTxt) + '</strong></div>' +
        '<div class="slip-row"><span>Pickup</span><strong>' + esc(dateVal) + ' at ' + esc(timeVal) + '</strong></div>' +
        (calc.discount ? '<div class="slip-row"><span>Promo Discount</span><strong>- ' + formatINR(calc.discount) + ' (' + esc(appliedPromo.code) + ')</strong></div>' : '') +
        '<div class="slip-row slip-total"><span>Estimated Total</span><strong>' + formatINR(calc.finalFare) + '</strong></div>';

      var upiId = (siteData.contact && siteData.contact.upiId || '').trim();
      if (upiId) {
        var advPct = Number(siteData.contact.advancePercent) || 20;
        var advAmt = Math.max(100, Math.round(calc.finalFare * (advPct / 100)));
        document.getElementById('upiDetailText').textContent = 'Pay ' + formatINR(advAmt) + ' (' + advPct + '% token) to ' + upiId;
        document.getElementById('upiPayLink').href = 'upi://pay?pa=' + encodeURIComponent(upiId)
          + '&pn=' + encodeURIComponent('SAFAR AKS Empire')
          + '&am=' + advAmt + '&cu=INR&tn=' + encodeURIComponent('SAFAR Booking ' + car.name);
        upiBox.classList.remove('hidden-el');
      } else {
        upiBox.classList.add('hidden-el');
      }
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeBookingModal() {
    var modal = document.getElementById('bookingModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function applyLanguage(lang) {
    currentLang = lang;
    var dict = I18N[lang] || I18N.en;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });
    document.getElementById('langToggle').textContent = lang === 'en' ? 'हिं' : 'EN';
  }

  function loadCmsData() {
    var localObj = null;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        localObj = mergeDefaults(JSON.parse(raw));
        siteData = localObj;
      }
    } catch (e) {}

    renderAllSections();

    if (hasFirebase()) {
      try {
        if (!firebase.apps.length) firebase.initializeApp(window.SAFAR_FIREBASE_CONFIG);
        firebase.firestore().collection('siteContent').doc('safar').get().then(function (doc) {
          if (doc.exists) {
            siteData = mergeDefaults(doc.data());
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData)); } catch (e) {}
            renderAllSections();
          }
        }).catch(function () {});
      } catch (e) {}
    } else if (typeof fetch === 'function') {
      fetch('safar-data.json?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j) return;
          var lts = localObj && localObj.updatedAt ? Number(localObj.updatedAt) : 0;
          var fts = j.updatedAt ? Number(j.updatedAt) : 0;
          if (!localObj || fts >= lts) {
            siteData = mergeDefaults(j);
            renderAllSections();
          }
        }).catch(function () {});
    }
  }

  /* Init Dates */
  var today = new Date();
  var tomorrow = new Date(today.getTime() + 86400000);
  var fmtDate = function (d) { return d.toISOString().split('T')[0]; };
  document.getElementById('tripDate').value = fmtDate(tomorrow);
  document.getElementById('tripDate').min = fmtDate(today);
  document.getElementById('returnDate').value = fmtDate(new Date(today.getTime() + 172800000));
  document.getElementById('year').textContent = today.getFullYear();

  /* Quick Drawer Toggle */
  var menuBtn = document.getElementById('menuToggle');
  var drawer = document.getElementById('quickDrawer');
  menuBtn.addEventListener('click', function () {
    var open = drawer.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  });
  drawer.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      drawer.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  document.getElementById('langToggle').addEventListener('click', function () {
    applyLanguage(currentLang === 'en' ? 'hi' : 'en');
  });

  /* Trip Tabs & Bottom Bar Sync */
  document.querySelectorAll('.seg-tab, .bnav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTripMode(btn.getAttribute('data-trip'));
      if (btn.classList.contains('bnav-btn')) {
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  document.getElementById('swapBtn').addEventListener('click', function () {
    var p = document.getElementById('pickupCity');
    var d = document.getElementById('dropCity');
    var tmp = p.value;
    p.value = d.value;
    d.value = tmp;
    renderFleet();
  });

  ['pickupCity', 'dropCity'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', function () {
      var foundKm = findRouteDistance(document.getElementById('pickupCity').value, document.getElementById('dropCity').value);
      if (foundKm) document.getElementById('customKm').value = foundKm;
      renderFleet();
    });
  });

  ['customKm', 'localPackage', 'waitHours'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', renderFleet);
    document.getElementById(id).addEventListener('change', renderFleet);
  });

  document.getElementById('addStopBtn').addEventListener('click', function () {
    var wrap = document.getElementById('stopsContainer');
    if (wrap.children.length >= 3) return;
    var row = document.createElement('div');
    row.className = 'stop-item';
    row.innerHTML = '<div class="soft-field"><div class="field-body full-w"><label>EXTRA STOP</label><input class="stop-input" type="text" list="cityList" placeholder="Enter via city or stop"></div></div>'
      + '<button class="stop-remove" type="button" aria-label="Remove Stop">×</button>';
    row.querySelector('.stop-remove').addEventListener('click', function () {
      row.remove();
      renderFleet();
    });
    wrap.appendChild(row);
    renderFleet();
  });

  document.getElementById('bookingForm').addEventListener('submit', function (e) {
    e.preventDefault();
    renderFleet();
    document.getElementById('fleet').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('applyPromoBtn').addEventListener('click', function () {
    applyPromoCode(document.getElementById('promoInput').value);
  });

  document.getElementById('bookEventBtn').addEventListener('click', function () {
    openBookingModal(null, 'Wedding & VIP Convoy Fleet');
  });

  document.getElementById('closeModalBtn').addEventListener('click', closeBookingModal);
  document.getElementById('bookingModal').addEventListener('click', function (e) {
    if (e.target === this) closeBookingModal();
  });

  document.getElementById('confirmBookingForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var cname = document.getElementById('custName').value.trim();
    var cphone = document.getElementById('custPhone').value.trim();
    var caddr = document.getElementById('custAddress').value.trim();
    var cnote = document.getElementById('custNote').value.trim();
    if (!cname || !cphone || !caddr) return;

    var waNum = String((siteData.contact && siteData.contact.whatsapp) || '919630115035').replace(/\D/g, '');
    var slipId = 'SFR-' + Math.floor(100000 + Math.random() * 900000);
    var dateVal = document.getElementById('tripDate').value;
    var timeVal = document.getElementById('tripTime').value;
    var fromVal = document.getElementById('pickupCity').value;
    var toVal = document.getElementById('dropCity').value;
    var stops = Array.prototype.map.call(document.querySelectorAll('.stop-input'), function (el) { return el.value.trim(); }).filter(Boolean);

    var lines = [
      '*SAFAR — DIGITAL BOOKING SLIP*',
      '*Slip ID:* ' + slipId,
      '*Customer:* ' + cname + ' (' + cphone + ')',
      '*Pickup Address:* ' + caddr
    ];

    if (customEventMode) {
      lines.push('*Booking Type:* ' + customEventMode);
      lines.push('*Event Date:* ' + dateVal + ' at ' + timeVal);
      lines.push('*City:* ' + fromVal);
    } else if (activeBookingCar) {
      var calc = calculateCarFare(activeBookingCar);
      lines.push('*Vehicle:* ' + activeBookingCar.name + ' (₹' + activeBookingCar.rateKm + '/km)');
      lines.push('*Trip Mode:* ' + currentTrip.toUpperCase());
      lines.push('*Route:* ' + (currentTrip === 'local' ? fromVal + ' (' + calc.subtitle + ')' : fromVal + (stops.length ? ' via ' + stops.join(', ') : '') + ' to ' + toVal));
      lines.push('*Start:* ' + dateVal + ' at ' + timeVal);
      if (currentTrip === 'roundtrip') lines.push('*Return Date:* ' + (document.getElementById('returnDate').value || 'TBD'));
      if (appliedPromo && calc.discount) lines.push('*Promo Applied:* ' + appliedPromo.code + ' (-₹' + calc.discount + ')');
      lines.push('*Estimated Fare:* ' + formatINR(calc.finalFare));
    }
    if (cnote) lines.push('*Note:* ' + cnote);

    window.open('https://wa.me/' + waNum + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    closeBookingModal();
  });

  loadCmsData();
})();
