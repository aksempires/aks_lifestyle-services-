/* SAFAR — 3-Page Booking Flow, Auto-Sliders, Automatic Fare Engine & CMS (v3) */
(function () {
  'use strict';

  var STORAGE_KEY = 'safar_cms_data_v1';
  var currentLang = 'en';
  var currentTrip = 'oneway';
  var activeCabCategory = 'All';
  var appliedPromo = null;
  var selectedCar = null;
  var selectedCarrier = false;
  var selectedPayMode = 'part'; /* 'zero' | 'part' | 'full' */
  var isEventCheckout = false;
  var activeSliders = [];

  var I18N = {
    en: {
      navBook: 'Book Cab', navOffers: 'Offers & Promos', navTours: 'Darshan & Tours',
      navWedding: 'Wedding VIP', navReviews: 'Reviews', navSupport: '24×7 Help',
      tabOneWay: 'ONE WAY', subOneWay: 'Drop-off only',
      tabRound: 'ROUND TRIP', subRound: 'Return with same cab',
      tabLocal: 'LOCAL', subLocal: 'Hourly packages',
      tabAirport: 'AIRPORT', subAirport: 'Pickup / Drop',
      lblFrom: 'FROM', lblTo: 'TO', lblLocalPkg: 'LOCAL PACKAGE',
      lblEstDist: 'Estimated Distance:', lblStart: 'TRIP START',
      lblReturn: 'RETURN DATE', btnExplore: 'EXPLORE CABS'
    },
    hi: {
      navBook: 'कैब बुक करें', navOffers: 'ऑफ़र व प्रोमो', navTours: 'दर्शन व टूर',
      navWedding: 'शादी VIP कार', navReviews: 'रिव्यूज़', navSupport: '24×7 सहायता',
      tabOneWay: 'वन-वे', subOneWay: 'सिर्फ ड्रॉप',
      tabRound: 'राउंड ट्रिप', subRound: 'आना-जाना साथ',
      tabLocal: 'लोकल', subLocal: 'घंटे के पैकेज',
      tabAirport: 'एयरपोर्ट', subAirport: 'पिकअप / ड्रॉप',
      lblFrom: 'कहाँ से', lblTo: 'कहाँ तक', lblLocalPkg: 'लोकल पैकेज चुनें',
      lblEstDist: 'अनुमानित दूरी:', lblStart: 'यात्रा शुरू',
      lblReturn: 'वापसी की तारीख', btnExplore: 'कैब्स देखें'
    }
  };

  function carSvg(type) {
    if (type === 'Hatchback' || type === 'Sedan') {
      return '<svg viewBox="0 0 260 100" role="img" aria-label="Car">'
        + '<ellipse cx="130" cy="86" rx="95" ry="7" fill="rgba(15,23,42,0.14)"/>'
        + '<path d="M32 68 L44 50 L82 32 L162 32 L206 50 L228 56 L232 70 L28 70 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>'
        + '<path d="M88 37 L154 37 L186 50 L72 50 Z" fill="#1e293b"/>'
        + '<circle cx="72" cy="72" r="14" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/><circle cx="72" cy="72" r="5" fill="#e2e8f0"/>'
        + '<circle cx="192" cy="72" r="14" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/><circle cx="192" cy="72" r="5" fill="#e2e8f0"/>'
        + '</svg>';
    }
    return '<svg viewBox="0 0 260 105" role="img" aria-label="SUV">'
      + '<ellipse cx="130" cy="90" rx="98" ry="7" fill="rgba(15,23,42,0.14)"/>'
      + '<path d="M26 72 L34 44 L56 26 L166 26 L196 46 L232 52 L236 74 L24 74 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>'
      + '<path d="M60 32 L106 32 L106 49 L44 49 Z M114 32 L162 32 L184 49 L114 49 Z" fill="#1e293b"/>'
      + '<circle cx="68" cy="75" r="15" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/><circle cx="68" cy="75" r="5.5" fill="#e2e8f0"/>'
      + '<circle cx="194" cy="75" r="15" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/><circle cx="194" cy="75" r="5.5" fill="#e2e8f0"/>'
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
      { tag: 'CELEBRATING', title: '6 YEARS OF SAFAR', subtitle: 'AKS Lifestyle & Services • AKS Empire', code: '', btnText: '', theme: 'celebrate' },
      { tag: 'OFFER', title: 'Up to 10% OFF', subtitle: 'On all outstation & round-trip rides — Code SAFAR10', code: 'SAFAR10', btnText: 'Apply SAFAR10', theme: 'offer' },
      { tag: 'FIRST RIDE', title: 'Flat ₹100 OFF', subtitle: 'Instant discount on your booking — Code AKS100', code: 'AKS100', btnText: 'Apply AKS100', theme: 'offer' },
      { tag: 'TRUSTED DRIVERS', title: '100% Verified Chauffeurs', subtitle: 'Polite highway drivers, clean AC cabs & 24×7 support', code: '', btnText: '', theme: 'trust' }
    ],
    fleet: [
      { id: 'swift', name: 'Swift', subtitle: 'or similar', category: 'Hatchback', badge: 'Lowest Price', badgeColor: 'yellow', fuel: 'CNG / Diesel', rating: '4.6', discountPct: 12, rateKm: 12, oneWayMult: 1.54, local2h: 599, local4h: 899, local6h: 1199, local8h: 1499, local12h: 1999, seats: 4, bags: 1, ac: 'AC', extraKm: 15, image: '' },
      { id: 'verna', name: 'Hyundai Verna', subtitle: 'exact model', category: 'Sedan', badge: 'Comfort Sedan', badgeColor: 'blue', fuel: 'Petrol / Diesel', rating: '4.8', discountPct: 12, rateKm: 14, oneWayMult: 1.43, local2h: 749, local4h: 1099, local6h: 1399, local8h: 1799, local12h: 2399, seats: 4, bags: 2, ac: 'AC', extraKm: 16, image: '' },
      { id: 'ertiga', name: 'Maruti Ertiga', subtitle: 'or similar', category: 'SUV', badge: 'Family MPV', badgeColor: 'blue', fuel: 'CNG / Petrol', rating: '4.7', discountPct: 12, rateKm: 15, oneWayMult: 1.48, local2h: 799, local4h: 1199, local6h: 1499, local8h: 1899, local12h: 2499, seats: 6, bags: 3, ac: 'AC', extraKm: 17, image: '' },
      { id: 'bolero', name: 'Mahindra Bolero', subtitle: 'exact model', category: 'SUV', badge: 'All-Terrain SUV', badgeColor: 'blue', fuel: 'Diesel', rating: '4.7', discountPct: 10, rateKm: 16, oneWayMult: 1.45, local2h: 849, local4h: 1249, local6h: 1599, local8h: 1999, local12h: 2599, seats: 7, bags: 3, ac: 'AC', extraKm: 18, image: '' },
      { id: 'scorpio', name: 'Scorpio Classic', subtitle: 'exact model', category: 'SUV', badge: 'Signature SUV', badgeColor: 'navy', fuel: 'Diesel', rating: '4.9', discountPct: 10, rateKm: 17, oneWayMult: 1.46, local2h: 899, local4h: 1349, local6h: 1699, local8h: 2149, local12h: 2799, seats: 7, bags: 3, ac: 'AC', extraKm: 19, image: '' },
      { id: 'scorpion', name: 'Scorpio N', subtitle: 'exact model', category: 'Premium', badge: 'Premium SUV', badgeColor: 'navy', fuel: 'Diesel', rating: '4.9', discountPct: 10, rateKm: 18, oneWayMult: 1.48, local2h: 999, local4h: 1499, local6h: 1899, local8h: 2399, local12h: 3149, seats: 7, bags: 3, ac: 'AC', extraKm: 20, image: '' },
      { id: 'crysta', name: 'Innova Crysta', subtitle: 'exact model', category: 'Premium', badge: 'Executive VIP', badgeColor: 'navy', fuel: 'Diesel', rating: '4.9', discountPct: 10, rateKm: 20, oneWayMult: 1.45, local2h: 1149, local4h: 1699, local6h: 2099, local8h: 2699, local12h: 3499, seats: 7, bags: 4, ac: 'AC', extraKm: 22, image: '' }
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
      { tag: 'DARSHAN', title: 'Maihar Devi', from: 'Rewa, Madhya Pradesh', to: 'Maihar Devi, Madhya Pradesh', tripType: 'roundtrip', km: 239, price: 3685 },
      { tag: 'DARSHAN', title: 'Chitrakoot Dham', from: 'Rewa, Madhya Pradesh', to: 'Chitrakoot Dham, Uttar Pradesh', tripType: 'roundtrip', km: 259, price: 3885 },
      { tag: 'SANGAM', title: 'Prayagraj Sangam', from: 'Rewa, Madhya Pradesh', to: 'Prayagraj, Uttar Pradesh', tripType: 'roundtrip', km: 299, price: 4485 },
      { tag: 'KASHI', title: 'Varanasi Kashi', from: 'Rewa, Madhya Pradesh', to: 'Varanasi, Uttar Pradesh', tripType: 'roundtrip', km: 459, price: 5999 },
      { tag: 'DARSHAN', title: 'Ayodhya Ram Mandir', from: 'Rewa, Madhya Pradesh', to: 'Ayodhya Dham, Uttar Pradesh', tripType: 'roundtrip', km: 599, price: 7499 }
    ],
    promos: [
      { code: 'AKS100', type: 'flat', value: 100, maxDiscount: 100, label: 'Flat ₹100 OFF' },
      { code: 'SAFAR10', type: 'percent', value: 10, maxDiscount: 500, label: '10% OFF' }
    ],
    wedding: {
      badge: 'WEDDING & VIP FLEET',
      title: 'Scorpio N • Innova Crysta • Verna',
      description: 'Decorated cars & bulk Baraat bookings in Rewa & Vindhya',
      chips: ['Flower Decoration', 'Bulk Baraat Convoy', 'VIP Drivers']
    },
    reviews: [
      { name: 'Rahul Tiwari', route: 'Rewa to Prayagraj', stars: 5, quote: 'Clean Scorpio Classic, polite driver, aur bilkul time par pickup mila.' },
      { name: 'Prashant Mishra', route: 'Chitrakoot Dham Round Trip', stars: 5, quote: 'Family darshan ke liye Innova Crysta book ki thi. Bilkul comfortable ride rahi.' },
      { name: 'Anjali Singh', route: 'Rewa to Varanasi Airport', stars: 5, quote: 'Subah 5 baje ka pickup tha, driver time se pehle pahunch gaye. Best taxi service.' },
      { name: 'Vikas Dwivedi', route: 'Rewa to Jabalpur', stars: 5, quote: 'Zero hidden charges, jo fare website par dikha wahi pay kiya. Great experience.' }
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
      upiId: 'Q149182012@ybl',
      driverAllowance: 500,
      gstPercent: 5,
      carrierCharge: 149,
      prepayDiscount: 220,
      extraHourCharge: 150,
      nightAllowance: 300,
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

  function formatDisplayDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return p.length === 3 ? (p[2] + '-' + p[1] + '-' + p[0]) : iso;
  }

  function formatDisplayTime(t24) {
    if (!t24) return '09:00 AM';
    var parts = t24.split(':');
    var h = parseInt(parts[0], 10);
    var m = parts[1] || '00';
    var ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return (h < 10 ? '0' + h : h) + ':' + m + ' ' + ampm;
  }

  function attachLogoFallback(imgEl) {
    if (!imgEl || imgEl.dataset.fbBound) return;
    imgEl.dataset.fbBound = '1';
    imgEl.addEventListener('error', function () {
      var cur = imgEl.getAttribute('src') || '';
      if (cur.indexOf('assets/') === 0) imgEl.src = cur.replace('assets/', '');
    });
  }

  function hasFirebase() {
    var cfg = window.SAFAR_FIREBASE_CONFIG;
    return !!(cfg && cfg.apiKey && cfg.projectId && typeof firebase !== 'undefined');
  }

  function mergeDefaults(inc) {
    var base = JSON.parse(JSON.stringify(DEFAULT_DATA));
    if (!inc || typeof inc !== 'object') return base;
    Object.keys(base).forEach(function (k) {
      if (inc[k] !== undefined) {
        if (Array.isArray(base[k])) base[k] = Array.isArray(inc[k]) ? inc[k] : base[k];
        else if (base[k] && typeof base[k] === 'object') base[k] = Object.assign({}, base[k], inc[k]);
        else base[k] = inc[k];
      }
    });
    return base;
  }

  /* =========================================================
     SMOOTH INFINITE AUTO-SLIDER ENGINE (Touch & Hover Aware)
     ========================================================= */
  function stopAllSliders() {
    activeSliders.forEach(function (s) {
      if (s.raf) cancelAnimationFrame(s.raf);
    });
    activeSliders = [];
  }

  function startAutoSlider(containerId, speed) {
    var box = document.getElementById(containerId);
    if (!box) return;
    var track = box.firstElementChild;
    if (!track || !track.children.length) return;

    /* Duplicate once for seamless infinite loop */
    var origHtml = track.innerHTML;
    track.innerHTML = origHtml + origHtml;

    var state = { paused: false, resumeTimer: null, raf: null, pos: 0 };
    var spd = speed || 0.5;

    function pause() {
      state.paused = true;
      clearTimeout(state.resumeTimer);
    }
    function resumeDelayed() {
      clearTimeout(state.resumeTimer);
      state.resumeTimer = setTimeout(function () {
        state.pos = box.scrollLeft;
        state.paused = false;
      }, 2200);
    }

    box.addEventListener('touchstart', pause, { passive: true });
    box.addEventListener('touchend', resumeDelayed, { passive: true });
    box.addEventListener('pointerdown', pause);
    box.addEventListener('pointerup', resumeDelayed);
    box.addEventListener('mouseenter', pause);
    box.addEventListener('mouseleave', resumeDelayed);

    function step() {
      if (!state.paused && document.getElementById('viewHome').classList.contains('active')) {
        var half = track.scrollWidth / 2;
        if (half > 0) {
          state.pos += spd;
          if (state.pos >= half) state.pos = 0;
          box.scrollLeft = state.pos;
        }
      }
      state.raf = requestAnimationFrame(step);
    }
    state.raf = requestAnimationFrame(step);
    activeSliders.push(state);
  }

  /* =========================================================
     3-PAGE NAVIGATION CONTROLLER
     ========================================================= */
  function showPage(pageId) {
    ['viewHome', 'viewCabs', 'viewCheckout'].forEach(function (id) {
      document.getElementById(id).classList.toggle('active', id === pageId);
    });
    document.body.classList.toggle('light-mode-bg', pageId !== 'viewHome');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* =========================================================
     AUTOMATIC FARE ENGINE (Matches Breakup Screenshot Logic)
     ========================================================= */
  function findRouteDistance(fromStr, toStr) {
    var f = String(fromStr || '').trim().toLowerCase();
    var t = String(toStr || '').trim().toLowerCase();
    if (!f || !t || f === t) return null;
    for (var i = 0; i < siteData.routes.length; i++) {
      var r = siteData.routes[i];
      var rf = (r.from || '').toLowerCase();
      var rt = (r.to || '').toLowerCase();
      if ((rf.indexOf(f) !== -1 || f.indexOf(rf.split(',')[0]) !== -1) &&
          (rt.indexOf(t) !== -1 || t.indexOf(rt.split(',')[0]) !== -1)) return Number(r.km) || 149;
      if ((rt.indexOf(f) !== -1 || f.indexOf(rt.split(',')[0]) !== -1) &&
          (rf.indexOf(t) !== -1 || t.indexOf(rf.split(',')[0]) !== -1)) return Number(r.km) || 149;
    }
    return null;
  }

  function calculateFareDetails(car, includeCarrier, payMode) {
    var c = siteData.contact || {};
    var km = Math.max(10, Number(document.getElementById('customKm').value) || 149);
    var extraStops = document.querySelectorAll('.stop-input').length;
    var driverAllowance = Number(c.driverAllowance) || 500;
    var gstPct = Number(c.gstPercent) || 5;
    var carrierFee = includeCarrier ? (Number(c.carrierCharge) || 149) : 0;
    var baseFare = 0;
    var includedLabel = '';

    if (currentTrip === 'local') {
      var pkg = document.getElementById('localPackage').value;
      driverAllowance = 0;
      if (pkg === '2h20') { baseFare = Number(car.local2h) || 599; includedLabel = '2 Hrs • 20 kms'; }
      else if (pkg === '4h40') { baseFare = Number(car.local4h) || 899; includedLabel = '4 Hrs • 40 kms'; }
      else if (pkg === '6h60') { baseFare = Number(car.local6h) || 1199; includedLabel = '6 Hrs • 60 kms'; }
      else if (pkg === '12h120') { baseFare = Number(car.local12h) || 1999; includedLabel = '12 Hrs • 120 kms'; }
      else { baseFare = Number(car.local8h) || 1499; includedLabel = '8 Hrs • 80 kms'; }
    } else if (currentTrip === 'roundtrip') {
      var d1 = new Date(document.getElementById('tripDate').value || Date.now());
      var d2 = new Date(document.getElementById('returnDate').value || d1.getTime() + 86400000);
      var days = Math.max(1, Math.round((d2 - d1) / 86400000) + 1);
      var totalKm = Math.max(days * 250, km * 2);
      baseFare = Math.round(totalKm * Number(car.rateKm)) + (extraStops * 250);
      driverAllowance = days * (Number(c.driverAllowance) || 500);
      includedLabel = totalKm + ' kms included';
    } else if (currentTrip === 'airport') {
      var airKm = Math.max(15, km);
      baseFare = Math.max(Number(car.local4h) || 899, Math.round(airKm * Number(car.rateKm) * 1.45));
      driverAllowance = airKm > 60 ? (Number(c.driverAllowance) || 500) : 250;
      includedLabel = airKm + ' kms included';
    } else {
      /* One Way */
      var oneKm = Math.max(50, km);
      var mult = Number(car.oneWayMult) || 1.48;
      baseFare = Math.round(oneKm * Number(car.rateKm) * mult) + (extraStops * 250);
      includedLabel = oneKm + ' kms included';
    }

    baseFare += carrierFee;
    var discPct = Number(car.discountPct) || 12;
    var strikeFare = Math.round(baseFare / (1 - discPct / 100));
    var gstAmt = Math.round((baseFare + driverAllowance) * (gstPct / 100));
    var taxesTotal = driverAllowance + gstAmt;
    var grossTotal = baseFare + taxesTotal;

    /* Prepay Benefit (applies on Pay 25% or Pay 100%) */
    var prepayBenefit = (payMode === 'part' || payMode === 'full')
      ? Math.min(Number(c.prepayDiscount) || 220, Math.round(grossTotal * 0.08))
      : 0;

    /* Promo Discount */
    var promoDiscount = 0;
    if (appliedPromo) {
      if (appliedPromo.type === 'percent') {
        promoDiscount = Math.min(Number(appliedPromo.maxDiscount) || 500, Math.round(grossTotal * (Number(appliedPromo.value) / 100)));
      } else {
        promoDiscount = Math.min(Math.round(grossTotal * 0.3), Number(appliedPromo.value) || 0);
      }
    }

    var totalSavings = prepayBenefit + promoDiscount;
    var finalTotal = Math.max(399, grossTotal - totalSavings);
    var payPart = Math.round(finalTotal * 0.25);
    var restDriver = finalTotal - payPart;

    return {
      baseFare: baseFare,
      strikeFare: strikeFare,
      discPct: discPct,
      carrierFee: carrierFee,
      driverAllowance: driverAllowance,
      gstAmt: gstAmt,
      gstPct: gstPct,
      taxesTotal: taxesTotal,
      grossTotal: grossTotal,
      prepayBenefit: prepayBenefit,
      promoDiscount: promoDiscount,
      totalSavings: totalSavings,
      finalTotal: finalTotal,
      payPart: payPart,
      restDriver: restDriver,
      includedLabel: includedLabel
    };
  }

  /* =========================================================
     RENDER PAGE 1 (HOME + 3 AUTO-SLIDING CAROUSELS)
     ========================================================= */
  function renderHome() {
    stopAllSliders();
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
    document.getElementById('cityList').innerHTML = Object.keys(citySet).map(function (city) {
      return '<option value="' + esc(city) + '">';
    }).join('');

    /* Carousel 1: Banners (SAFAR, Promos, Trusted Drivers) */
    var bTrack = document.getElementById('bannerTrack');
    bTrack.innerHTML = (siteData.banners || []).map(function (bn) {
      var cls = bn.theme === 'offer' ? ' blue-offer' : (bn.theme === 'trust' ? ' trust-slide' : '');
      var leftBox = bn.theme === 'celebrate'
        ? '<div class="offer-logo-sq"><img class="banner-logo-img" src="' + esc(logoPath) + '" alt="SAFAR"></div>'
        : '<div class="offer-ico-sq">' + (bn.theme === 'trust' ? '✓' : '★') + '</div>';
      var btnHtml = bn.code
        ? '<button class="offer-apply-btn" type="button" data-code="' + esc(bn.code) + '">' + esc(bn.btnText || ('Apply ' + bn.code)) + '</button>'
        : '';
      return '<div class="offer-slide' + cls + '">'
        + leftBox
        + '<div class="offer-body">'
        + '<span class="offer-tag' + (bn.theme === 'offer' ? ' pill-y' : '') + '">' + esc(bn.tag || '') + '</span>'
        + '<h3>' + esc(bn.title || '') + '</h3>'
        + '<p>' + esc(bn.subtitle || '') + '</p>'
        + btnHtml
        + '</div></div>';
    }).join('');

    /* Carousel 2: Darshan & Tour Packages */
    var pTrack = document.getElementById('packagesTrack');
    pTrack.innerHTML = (siteData.packages || []).map(function (pkg, idx) {
      var isBlue = (pkg.tag || '').toUpperCase() === 'SANGAM' || (pkg.tag || '').toUpperCase() === 'KASHI';
      return '<article class="pkg-slide" data-pkg-idx="' + idx + '">'
        + '<span class="pkg-pill' + (isBlue ? ' blue-pill' : '') + '">' + esc(pkg.tag || 'DARSHAN') + '</span>'
        + '<h3>' + esc(pkg.title) + '</h3>'
        + '<div class="pkg-km">' + esc(pkg.km) + ' km ' + (pkg.tripType === 'roundtrip' ? 'Round Trip' : 'One Way') + '</div>'
        + '<div class="pkg-price">From ' + formatINR(pkg.price) + '</div>'
        + '</article>';
    }).join('');

    /* Carousel 3: Customer Reviews */
    var rTrack = document.getElementById('reviewsTrack');
    rTrack.innerHTML = (siteData.reviews || []).map(function (rv) {
      var st = '';
      for (var i = 0; i < (Number(rv.stars) || 5); i++) st += '★';
      return '<article class="rev-slide">'
        + '<div class="rev-head"><div><h4>' + esc(rv.name) + '</h4><div class="rev-route">' + esc(rv.route) + '</div></div>'
        + '<div class="rev-stars">' + st + '</div></div>'
        + '<p class="rev-quote">"' + esc(rv.quote) + '"</p>'
        + '</article>';
    }).join('');

    /* Start Smooth Infinite Auto-Sliders (and rebind click listeners on cloned cards!) */
    startAutoSlider('bannerSlider', 0.55);
    startAutoSlider('packageSlider', 0.5);
    startAutoSlider('reviewSlider', 0.45);

    document.querySelectorAll('#bannerTrack .banner-logo-img').forEach(attachLogoFallback);
    document.querySelectorAll('#bannerTrack [data-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyPromoCode(btn.getAttribute('data-code'));
        openCabsPage();
      });
    });
    document.querySelectorAll('#packagesTrack .pkg-slide').forEach(function (card) {
      card.addEventListener('click', function () {
        var pkg = siteData.packages[Number(card.getAttribute('data-pkg-idx'))];
        if (!pkg) return;
        setTripMode(pkg.tripType || 'roundtrip');
        document.getElementById('pickupCity').value = pkg.from || 'Rewa, Madhya Pradesh';
        document.getElementById('dropCity').value = pkg.to || pkg.title;
        document.getElementById('customKm').value = pkg.tripType === 'roundtrip' ? Math.round(Number(pkg.km) / 2) : Number(pkg.km);
        openCabsPage();
      });
    });

    /* Wedding Banner */
    var w = siteData.wedding || {};
    document.getElementById('weddingBadge').textContent = w.badge || 'WEDDING & VIP FLEET';
    document.getElementById('weddingTitle').textContent = w.title || 'Scorpio N • Innova Crysta • Verna';
    document.getElementById('weddingDesc').textContent = w.description || '';
    document.getElementById('weddingChips').innerHTML = (w.chips || []).map(function (ch) {
      return '<span>' + esc(ch) + '</span>';
    }).join('');

    /* Our Units */
    document.getElementById('unitsGrid').innerHTML = (siteData.units || []).map(function (u) {
      return '<a class="unit-btn" href="' + esc(safeUrl(u.link)) + '" target="_blank" rel="noopener">' + esc(u.name) + '</a>';
    }).join('');

    /* Contact & Footer */
    var waNum = String(c.whatsapp || '919630115035').replace(/\D/g, '') || '919630115035';
    var cleanTel = String(c.phoneDisplay || '+91 96301 15035').replace(/[^\d+]/g, '');
    document.getElementById('drawerCallLink').href = 'tel:' + cleanTel;
    document.getElementById('drawerCallLink').textContent = 'Call 24×7: ' + (c.phoneDisplay || '+91 96301 15035');
    document.getElementById('drawerWaLink').href = 'https://wa.me/' + waNum;
    document.getElementById('expertCallBtn').href = 'tel:' + cleanTel;
    document.getElementById('p2CallBtn').href = 'tel:' + cleanTel;
    document.getElementById('expertWaBtn').href = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent('Hello SAFAR Travel Expert, I need help planning a trip.');
    document.getElementById('footerPhone').href = 'tel:' + cleanTel;
    document.getElementById('footerPhone').textContent = c.phoneDisplay || '+91 96301 15035';
    document.getElementById('footerEmail').href = 'mailto:' + (c.email || 'contact@aksempire.com');
    document.getElementById('footerEmail').textContent = c.email || 'contact@aksempire.com';
    document.getElementById('footerAddress').textContent = c.office || 'Govindgarh, District Rewa (M.P.)';
    document.getElementById('footerAbout').textContent = c.footerAbout || '';
    document.getElementById('footerCopyright').textContent = c.footerCopyright || '';
  }

  /* =========================================================
     RENDER PAGE 2 (EXPLORE CABS — AUTO CALCULATED, NO /KM SHOWN)
     ========================================================= */
  function openCabsPage() {
    isEventCheckout = false;
    activeCabCategory = 'All';
    document.querySelectorAll('#cabCatStrip .cat-pill').forEach(function (p) {
      p.classList.toggle('active', p.getAttribute('data-cat') === 'All');
    });

    var fromCity = document.getElementById('pickupCity').value.trim() || 'Rewa, Madhya Pradesh';
    var toCity = document.getElementById('dropCity').value.trim() || 'Prayagraj, Uttar Pradesh';
    var dStr = formatDisplayDate(document.getElementById('tripDate').value);
    var tStr = formatDisplayTime(document.getElementById('tripTime').value);
    var modeLabel = currentTrip === 'roundtrip' ? 'ROUND TRIP' : (currentTrip === 'local' ? 'LOCAL RENTAL' : (currentTrip === 'airport' ? 'AIRPORT' : 'ONE WAY'));

    document.getElementById('p2TripType').textContent = modeLabel;
    document.getElementById('p2RouteTitle').textContent = currentTrip === 'local' ? fromCity : (fromCity + ' - ' + toCity);
    document.getElementById('p2RouteMeta').textContent = dStr + ' | ' + tStr;

    var noteEl = document.getElementById('p2TripNote').querySelector('span:last-child');
    if (currentTrip === 'oneway') noteEl.textContent = 'Note: One-way trip rates differ from standard round-trip fares.';
    else if (currentTrip === 'roundtrip') noteEl.textContent = 'Note: Round-trip fare includes return journey with the same cab & chauffeur.';
    else if (currentTrip === 'local') noteEl.textContent = 'Note: Local package covers city travel within selected hours & distance limit.';
    else noteEl.textContent = 'Note: Punctual airport pickup/drop with flight tracking support.';

    renderCabsList();
    showPage('viewCabs');
  }

  function renderCabsList() {
    var list = document.getElementById('cabsList');
    var carrierFee = Number((siteData.contact && siteData.contact.carrierCharge) || 149);

    /* Always sort lowest-to-highest automatically calculated fare */
    var sorted = (siteData.fleet || []).map(function (car) {
      return { car: car, calc: calculateFareDetails(car, false, 'zero') };
    }).sort(function (a, b) {
      return a.calc.baseFare - b.calc.baseFare;
    });

    var filtered = sorted.filter(function (entry) {
      return activeCabCategory === 'All' || (entry.car.category || '').toLowerCase() === activeCabCategory.toLowerCase();
    });

    if (!filtered.length) {
      list.innerHTML = '<div class="cab-result-card"><p style="text-align:center;color:#64748b;font-weight:700;">No cabs in this category. Tap "All" to view full fleet.</p></div>';
      return;
    }

    list.innerHTML = filtered.map(function (entry) {
      var car = entry.car;
      var calc = entry.calc;
      var mediaHtml = car.image
        ? '<img src="' + esc(safeUrl(car.image)) + '" alt="' + esc(car.name) + '" loading="lazy">'
        : carSvg(car.category || 'SUV');
      var badgeCol = car.badgeColor || 'blue';

      return '<article class="cab-result-card" data-car-id="' + esc(car.id) + '">'
        + '<div class="crc-badges">'
        + '<span class="crc-tag ' + esc(badgeCol) + '">' + esc(car.badge || car.category) + '</span>'
        + '<span class="crc-off">' + esc(calc.discPct) + '% OFF</span>'
        + '</div>'
        + '<div class="crc-main">'
        + '<div class="crc-img-col">'
        + '<div class="crc-img-box">' + mediaHtml + '</div>'
        + '<span class="fuel-tag">' + esc(car.fuel || 'Diesel / Petrol') + '</span>'
        + '</div>'
        + '<div class="crc-info">'
        + '<h3>' + esc(car.name) + '</h3>'
        + '<div class="crc-sim-row"><span>' + esc(car.subtitle || 'or similar') + '</span><span class="star-pill">★ ' + esc(car.rating || '4.8') + '</span></div>'
        + '<div class="crc-kms">' + esc(calc.includedLabel) + '</div>'
        + '</div>'
        + '<div class="crc-price">'
        + '<span class="crc-strike" data-strike="' + esc(car.id) + '">' + formatINR(calc.strikeFare) + '</span>'
        + '<strong class="crc-fare" data-fare="' + esc(car.id) + '">' + formatINR(calc.baseFare) + '</strong>'
        + '<small class="crc-tax" data-tax="' + esc(car.id) + '">+ ' + formatINR(calc.taxesTotal) + ' (Taxes &amp; Charges)</small>'
        + '</div>'
        + '</div>'
        + '<div class="crc-action-row">'
        + '<div class="crc-specs">'
        + '<span>👤 ' + esc(car.seats || 4) + '</span>'
        + '<span>🧳 ' + esc(car.bags || 2) + '</span>'
        + '<span>❄ ' + esc(car.ac || 'AC') + '</span>'
        + '</div>'
        + '<button class="btn-orange select-cab-btn" type="button" data-select-id="' + esc(car.id) + '">SELECT CAB</button>'
        + '</div>'
        + '<label class="carrier-row">'
        + '<span>✨ Cab with Luggage Carrier @ ' + formatINR(carrierFee) + '</span>'
        + '<input type="checkbox" class="carrier-chk" data-carrier-id="' + esc(car.id) + '">'
        + '</label>'
        + '</article>';
    }).join('');

    /* Carrier checkbox updates card fare live */
    list.querySelectorAll('.carrier-chk').forEach(function (chk) {
      chk.addEventListener('change', function () {
        var cid = chk.getAttribute('data-carrier-id');
        var car = findCarById(cid);
        if (!car) return;
        var calc = calculateFareDetails(car, chk.checked, 'zero');
        var fEl = list.querySelector('[data-fare="' + cid + '"]');
        var sEl = list.querySelector('[data-strike="' + cid + '"]');
        var tEl = list.querySelector('[data-tax="' + cid + '"]');
        if (fEl) fEl.textContent = formatINR(calc.baseFare);
        if (sEl) sEl.textContent = formatINR(calc.strikeFare);
        if (tEl) tEl.textContent = '+ ' + formatINR(calc.taxesTotal) + ' (Taxes & Charges)';
      });
    });

    /* Select Cab opens Page 3 */
    list.querySelectorAll('.select-cab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-select-id');
        var car = findCarById(cid);
        var chk = list.querySelector('[data-carrier-id="' + cid + '"]');
        selectedCar = car;
        selectedCarrier = !!(chk && chk.checked);
        selectedPayMode = 'part';
        openCheckoutPage();
      });
    });
  }

  function findCarById(id) {
    for (var i = 0; i < (siteData.fleet || []).length; i++) {
      if (siteData.fleet[i].id === id) return siteData.fleet[i];
    }
    return siteData.fleet[0];
  }

  /* =========================================================
     RENDER PAGE 3 (CHECKOUT + CONTACT + PAYMENT DOCK + BREAKUP)
     ========================================================= */
  function openCheckoutPage() {
    var fromCity = document.getElementById('pickupCity').value.trim() || 'Rewa, Madhya Pradesh';
    var toCity = document.getElementById('dropCity').value.trim() || 'Prayagraj, Uttar Pradesh';
    var dStr = formatDisplayDate(document.getElementById('tripDate').value);
    var tStr = formatDisplayTime(document.getElementById('tripTime').value);
    var modeLabel = isEventCheckout ? 'Wedding / VIP Event' : (currentTrip === 'roundtrip' ? 'Round Trip' : (currentTrip === 'local' ? 'Local Rental' : (currentTrip === 'airport' ? 'Airport' : 'One Way')));

    document.getElementById('p3RouteTitle').textContent = isEventCheckout
      ? 'Wedding & VIP Convoy Booking'
      : (currentTrip === 'local' ? fromCity : (fromCity + ' - ' + toCity));
    document.getElementById('p3RouteMeta').textContent = dStr + ' | ' + tStr + ' • ' + modeLabel;

    renderCheckoutSummary();
    showPage('viewCheckout');
  }

  function renderCheckoutSummary() {
    /* Render Promo Chips on Page 3 */
    var chipsBox = document.getElementById('p3PromoChips');
    chipsBox.innerHTML = (siteData.promos || []).map(function (p) {
      var act = appliedPromo && appliedPromo.code === p.code;
      return '<button class="pc-chip' + (act ? ' applied' : '') + '" type="button" data-p3code="' + esc(p.code) + '">' + esc(p.code) + '</button>';
    }).join('');
    chipsBox.querySelectorAll('.pc-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyPromoCode(btn.getAttribute('data-p3code'));
        renderCheckoutSummary();
      });
    });

    if (isEventCheckout || !selectedCar) {
      document.getElementById('p3CarImgBox').innerHTML = carSvg('SUV');
      document.getElementById('p3CarName').textContent = siteData.wedding.title || 'Scorpio N • Innova Crysta • Verna';
      document.getElementById('p3CarMeta').textContent = 'Decorated Wedding & Bulk Baraat Fleet';
      document.getElementById('p3CarFuel').textContent = 'VIP Chauffeur Driven';
      document.getElementById('p3BaseFare').textContent = 'Custom Quote';
      document.getElementById('p3TaxesLine').textContent = 'Direct dispatch desk confirmation';
      document.getElementById('p3SpecsRow').innerHTML = '<span>★ Decorated Cars</span><span>★ Convoy Available</span>';
      document.getElementById('p3TripDesc').textContent = 'Event & Baraat Pickup';
      document.getElementById('p3SavingsPill').classList.add('hidden-el');
      document.getElementById('p3ReserveText').textContent = 'Book wedding fleet directly on WhatsApp';
      document.getElementById('dockCtaTop').textContent = 'SEND ENQUIRY';
      document.getElementById('dockCtaAmt').textContent = 'WhatsApp';
      return;
    }

    var car = selectedCar;
    var calcPart = calculateFareDetails(car, selectedCarrier, 'part');
    var calcFull = calculateFareDetails(car, selectedCarrier, 'full');
    var calcZero = calculateFareDetails(car, selectedCarrier, 'zero');
    var calcActive = selectedPayMode === 'zero' ? calcZero : (selectedPayMode === 'full' ? calcFull : calcPart);

    document.getElementById('p3CarImgBox').innerHTML = car.image
      ? '<img src="' + esc(safeUrl(car.image)) + '" alt="' + esc(car.name) + '">'
      : carSvg(car.category || 'SUV');
    document.getElementById('p3CarName').textContent = car.name;
    document.getElementById('p3CarMeta').textContent = (car.subtitle || 'or similar') + ' • ' + (car.category || 'SUV');
    document.getElementById('p3CarFuel').textContent = car.fuel || 'Diesel / Petrol';
    document.getElementById('p3BaseFare').textContent = formatINR(calcActive.baseFare);
    document.getElementById('p3TaxesLine').textContent = '+ ' + formatINR(calcActive.taxesTotal) + ' (Taxes & Charges)';
    document.getElementById('p3SpecsRow').innerHTML =
      '<span>👤 ' + esc(car.seats || 4) + '</span>' +
      '<span>🧳 ' + esc(car.bags || 2) + '</span>' +
      '<span>❄ ' + esc(car.ac || 'AC') + '</span>' +
      '<span>🛣 ' + esc(calcActive.includedLabel.replace(' included', '')) + '</span>';
    document.getElementById('p3TripDesc').textContent = currentTrip === 'roundtrip' ? 'Pickup, return & drop' : (currentTrip === 'local' ? 'Local hourly rental' : '1 pickup, 1 drop');

    /* Update Dock Payment Pills */
    document.querySelectorAll('.pay-opt').forEach(function (opt) {
      opt.classList.toggle('active', opt.getAttribute('data-paymode') === selectedPayMode);
    });
    document.getElementById('saveMiniPart').textContent = 'Save ' + formatINR(calcPart.totalSavings);
    document.getElementById('saveMiniFull').textContent = 'Save ' + formatINR(calcFull.totalSavings);
    document.getElementById('payPartAmt').textContent = formatINR(calcPart.payPart);
    document.getElementById('payFullAmt').textContent = formatINR(calcFull.finalTotal);

    var savPill = document.getElementById('p3SavingsPill');
    if (calcActive.totalSavings > 0) {
      savPill.textContent = '🎉 You saved ' + formatINR(calcActive.totalSavings) + ' on this booking';
      savPill.classList.remove('hidden-el');
    } else {
      savPill.classList.add('hidden-el');
    }

    if (selectedPayMode === 'zero') {
      document.getElementById('p3ReserveText').textContent = 'Pay ₹0 now, pay ' + formatINR(calcZero.finalTotal) + ' directly to driver';
      document.getElementById('dockCtaTop').textContent = 'BOOK NOW';
      document.getElementById('dockCtaAmt').textContent = '₹0';
    } else if (selectedPayMode === 'full') {
      document.getElementById('p3ReserveText').textContent = 'Pay full ' + formatINR(calcFull.finalTotal) + ' now & save ' + formatINR(calcFull.totalSavings);
      document.getElementById('dockCtaTop').textContent = 'PAY NOW';
      document.getElementById('dockCtaAmt').textContent = formatINR(calcFull.finalTotal);
    } else {
      document.getElementById('p3ReserveText').textContent = 'Pay ' + formatINR(calcPart.payPart) + ' now to reserve, rest ' + formatINR(calcPart.restDriver) + ' to the driver';
      document.getElementById('dockCtaTop').textContent = 'PAY NOW';
      document.getElementById('dockCtaAmt').textContent = formatINR(calcPart.payPart);
    }
  }

  function openFareBreakup() {
    if (!selectedCar || isEventCheckout) return;
    var c = siteData.contact || {};
    var calc = calculateFareDetails(selectedCar, selectedCarrier, selectedPayMode);
    var box = document.getElementById('breakupContent');

    box.innerHTML =
      '<div class="fb-section">' +
        '<div class="fb-row bold"><span>Base Fare</span><strong>' + formatINR(calc.baseFare) + '</strong></div>' +
        '<div class="fb-row"><span>Cab Charges (Includes fuel, cab)</span><span class="inc">Included</span></div>' +
        '<div class="fb-row"><span>State Tax</span><span class="inc">Included</span></div>' +
        '<div class="fb-row"><span>Toll Charges</span><span class="inc">Included</span></div>' +
        '<div class="fb-row"><span>' + esc(calc.includedLabel.replace(' included', '')) + '</span><span class="inc">Included</span></div>' +
        (calc.carrierFee ? '<div class="fb-row"><span>Luggage Carrier Add-on</span><strong>' + formatINR(calc.carrierFee) + '</strong></div>' : '') +
      '</div>' +
      '<div class="fb-section">' +
        '<div class="fb-row bold"><span>Taxes &amp; Charges</span><strong>' + formatINR(calc.taxesTotal) + '</strong></div>' +
        '<div class="fb-row"><span>Driver allowance &amp; charges</span><strong>' + formatINR(calc.driverAllowance) + '</strong></div>' +
        '<div class="fb-row"><span>GST (' + esc(calc.gstPct) + '%)</span><strong>' + formatINR(calc.gstAmt) + '</strong></div>' +
      '</div>' +
      (calc.totalSavings > 0
        ? '<div class="fb-section">' +
            '<div class="fb-row bold"><span>Total Savings</span><span></span></div>' +
            (calc.prepayBenefit > 0 ? '<div class="fb-row"><span>Instant Discount (Prepay Benefit)</span><span class="sav">- ' + formatINR(calc.prepayBenefit) + '</span></div>' : '') +
            (calc.promoDiscount > 0 ? '<div class="fb-row"><span>Promo Code (' + esc(appliedPromo.code) + ')</span><span class="sav">- ' + formatINR(calc.promoDiscount) + '</span></div>' : '') +
          '</div>'
        : '') +
      '<div class="fb-total-row"><span>Total</span><strong>' + formatINR(calc.finalTotal) + '</strong></div>' +
      '<div class="fb-policy-box">' +
        '<h4>Extra Charges &amp; Night Policy</h4>' +
        '<div class="fb-row"><span>Extra KM (after included limit)</span><strong>' + formatINR(selectedCar.extraKm || selectedCar.rateKm) + '/km</strong></div>' +
        '<div class="fb-row"><span>Extra Hour / Waiting Charge</span><strong>' + formatINR(c.extraHourCharge || 150) + '/hr</strong></div>' +
        '<div class="fb-row"><span>Night Allowance (10 PM – 6 AM)</span><strong>' + formatINR(c.nightAllowance || 300) + '/night</strong></div>' +
        '<p>Parking charges (if any) are payable as actual. Free cancellation till 1 hr before pickup.</p>' +
      '</div>';

    document.getElementById('breakupModal').classList.add('open');
    document.getElementById('breakupModal').setAttribute('aria-hidden', 'false');
  }

  function closeFareBreakup() {
    document.getElementById('breakupModal').classList.remove('open');
    document.getElementById('breakupModal').setAttribute('aria-hidden', 'true');
  }

  function applyPromoCode(codeStr) {
    var inp = document.getElementById('p3PromoInput');
    var fb = document.getElementById('p3PromoFeedback');
    var clean = String(codeStr || (inp ? inp.value : '') || '').trim().toUpperCase();
    if (inp) inp.value = clean;

    if (!clean) {
      appliedPromo = null;
      if (fb) fb.textContent = '';
      return;
    }
    var found = null;
    for (var i = 0; i < (siteData.promos || []).length; i++) {
      if ((siteData.promos[i].code || '').toUpperCase() === clean) { found = siteData.promos[i]; break; }
    }
    if (found) {
      appliedPromo = found;
      if (fb) { fb.className = 'pc-feedback'; fb.textContent = 'Promo ' + found.code + ' applied (' + (found.label || 'Discount active') + ')!'; }
    } else {
      appliedPromo = null;
      if (fb) { fb.className = 'pc-feedback err'; fb.textContent = 'Invalid promo code. Try AKS100 or SAFAR10.'; }
    }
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

  function submitBookingFinal() {
    var name = document.getElementById('coName').value.trim();
    var phone = document.getElementById('coPhone').value.trim();
    var addr = document.getElementById('coPickupAddr').value.trim();
    var email = document.getElementById('coEmail').value.trim();
    var note = document.getElementById('coNote').value.trim();

    if (!name || !phone || !addr) {
      document.getElementById('checkoutForm').reportValidity();
      return;
    }

    var c = siteData.contact || {};
    var waNum = String(c.whatsapp || '919630115035').replace(/\D/g, '');
    var slipId = 'SFR-' + Math.floor(100000 + Math.random() * 900000);
    var dStr = formatDisplayDate(document.getElementById('tripDate').value);
    var tStr = formatDisplayTime(document.getElementById('tripTime').value);
    var fromVal = document.getElementById('pickupCity').value.trim();
    var toVal = document.getElementById('dropCity').value.trim();
    var stops = Array.prototype.map.call(document.querySelectorAll('.stop-input'), function (el) { return el.value.trim(); }).filter(Boolean);

    var lines = [
      '*SAFAR — DIGITAL BOOKING SLIP*',
      '*Booking ID:* ' + slipId,
      '*Customer:* ' + name + ' (+91 ' + phone + ')',
      '*Pickup Address:* ' + addr
    ];
    if (email) lines.push('*Email:* ' + email);

    if (isEventCheckout || !selectedCar) {
      lines.push('*Service:* Wedding & VIP Fleet Booking');
      lines.push('*Event Date:* ' + dStr + ' | ' + tStr);
      lines.push('*City:* ' + fromVal);
    } else {
      var calc = calculateFareDetails(selectedCar, selectedCarrier, selectedPayMode);
      var payAmt = selectedPayMode === 'zero' ? 0 : (selectedPayMode === 'full' ? calc.finalTotal : calc.payPart);
      var payText = selectedPayMode === 'zero' ? 'Book at ₹0 (Pay to Driver)' : (selectedPayMode === 'full' ? 'Pay 100% (' + formatINR(calc.finalTotal) + ')' : 'Pay 25% Reserve (' + formatINR(calc.payPart) + ', Rest ' + formatINR(calc.restDriver) + ')');

      lines.push('*Cab Selected:* ' + selectedCar.name + ' (' + selectedCar.category + ')');
      lines.push('*Trip Type:* ' + currentTrip.toUpperCase() + ' (' + calc.includedLabel + ')');
      lines.push('*Route:* ' + (currentTrip === 'local' ? fromVal : fromVal + (stops.length ? ' via ' + stops.join(', ') : '') + ' to ' + toVal));
      lines.push('*Pickup Time:* ' + dStr + ' | ' + tStr);
      if (selectedCarrier) lines.push('*Add-on:* Luggage Carrier (' + formatINR(calc.carrierFee) + ')');
      if (appliedPromo && calc.promoDiscount) lines.push('*Promo Code:* ' + appliedPromo.code + ' (-' + formatINR(calc.promoDiscount) + ')');
      lines.push('*Total Payable:* ' + formatINR(calc.finalTotal));
      lines.push('*Payment Mode:* ' + payText);

      if (payAmt > 0 && c.upiId) {
        lines.push('*UPI ID:* ' + c.upiId + ' (Token: ' + formatINR(payAmt) + ')');
      }
    }
    if (note) lines.push('*Note:* ' + note);

    window.open('https://wa.me/' + waNum + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  }

  function loadCmsData() {
    var localObj = null;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) { localObj = mergeDefaults(JSON.parse(raw)); siteData = localObj; }
    } catch (e) {}

    renderHome();

    if (hasFirebase()) {
      try {
        if (!firebase.apps.length) firebase.initializeApp(window.SAFAR_FIREBASE_CONFIG);
        firebase.firestore().collection('siteContent').doc('safar').get().then(function (doc) {
          if (doc.exists) {
            siteData = mergeDefaults(doc.data());
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData)); } catch (e) {}
            renderHome();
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
          if (!localObj || fts >= lts) { siteData = mergeDefaults(j); renderHome(); }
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

  /* Listeners: Page 1 */
  var menuBtn = document.getElementById('menuToggle');
  var drawer = document.getElementById('quickDrawer');
  menuBtn.addEventListener('click', function () {
    var open = drawer.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
  });
  drawer.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { drawer.classList.remove('open'); });
  });

  document.getElementById('langToggle').addEventListener('click', function () {
    applyLanguage(currentLang === 'en' ? 'hi' : 'en');
  });

  document.querySelectorAll('.seg-tab, .bnav-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTripMode(btn.getAttribute('data-trip'));
      if (btn.classList.contains('bnav-btn')) document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.getElementById('swapBtn').addEventListener('click', function () {
    var p = document.getElementById('pickupCity');
    var d = document.getElementById('dropCity');
    var tmp = p.value; p.value = d.value; d.value = tmp;
  });

  ['pickupCity', 'dropCity'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', function () {
      var km = findRouteDistance(document.getElementById('pickupCity').value, document.getElementById('dropCity').value);
      if (km) document.getElementById('customKm').value = km;
    });
  });

  document.getElementById('addStopBtn').addEventListener('click', function () {
    var wrap = document.getElementById('stopsContainer');
    if (wrap.children.length >= 3) return;
    var row = document.createElement('div');
    row.className = 'stop-item';
    row.innerHTML = '<div class="soft-field"><div class="field-body full-w"><label>EXTRA STOP</label><input class="stop-input" type="text" list="cityList" placeholder="Enter via city or stop"></div></div>'
      + '<button class="stop-remove" type="button" aria-label="Remove Stop">×</button>';
    row.querySelector('.stop-remove').addEventListener('click', function () { row.remove(); });
    wrap.appendChild(row);
  });

  document.getElementById('bookingForm').addEventListener('submit', function (e) {
    e.preventDefault();
    openCabsPage();
  });

  document.getElementById('bookEventBtn').addEventListener('click', function () {
    isEventCheckout = true;
    selectedCar = null;
    openCheckoutPage();
  });

  /* Listeners: Page 2 */
  document.getElementById('cabsBackBtn').addEventListener('click', function () { showPage('viewHome'); });
  document.getElementById('modifySearchBtn').addEventListener('click', function () { showPage('viewHome'); });
  document.querySelectorAll('#cabCatStrip .cat-pill').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeCabCategory = btn.getAttribute('data-cat');
      document.querySelectorAll('#cabCatStrip .cat-pill').forEach(function (x) { x.classList.remove('active'); });
      btn.classList.add('active');
      renderCabsList();
    });
  });

  /* Listeners: Page 3 & Fare Breakup */
  document.getElementById('checkoutBackBtn').addEventListener('click', function () {
    showPage(isEventCheckout ? 'viewHome' : 'viewCabs');
  });
  document.getElementById('p3ApplyPromoBtn').addEventListener('click', function () {
    applyPromoCode(document.getElementById('p3PromoInput').value);
    renderCheckoutSummary();
  });
  document.querySelectorAll('.pay-opt').forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedPayMode = btn.getAttribute('data-paymode');
      renderCheckoutSummary();
    });
  });
  document.getElementById('openBreakupTop').addEventListener('click', openFareBreakup);
  document.getElementById('openBreakupBottom').addEventListener('click', openFareBreakup);
  document.getElementById('closeBreakupBtn').addEventListener('click', closeFareBreakup);
  document.getElementById('breakupModal').addEventListener('click', function (e) {
    if (e.target === this) closeFareBreakup();
  });
  document.getElementById('confirmCheckoutBtn').addEventListener('click', submitBookingFinal);

  loadCmsData();
})();
