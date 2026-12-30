/* Grabbit Duo website: reveals, sticky download bar, video play/pause, App Store links. */
(function () {
  var APP_ID = '6847041001';
  // App Store Connect campaign tracking: provider token, so App Store Connect shows which ad sent people.
  var PROVIDER_TOKEN = '129990708';

  var params = new URLSearchParams(location.search);
  var variant = (params.get('v') === 'iphone' || location.hash === '#iphone') ? 'iphone' : 'duo';

  // App Store links with campaign tracking. The source comes from the link (ct / utm_campaign)
  // or, for ad clicks, from the in-app browser the visitor arrived in.
  var href = 'https://apps.apple.com/app/id' + APP_ID;
  var ua = navigator.userAgent || '';
  var source = /musical_ly|bytedance|tiktok/i.test(ua) ? 'tiktok'
    : /instagram/i.test(ua) ? 'instagram'
    : /FBAN|FBAV|FB_IAB|FBIOS/.test(ua) ? 'facebook'
    : (document.referrer ? 'web-referral' : 'web-direct');
  var ct = params.get('ct') || params.get('utm_campaign') || (source + '-' + variant);
  if (PROVIDER_TOKEN && ct) {
    href = 'https://apps.apple.com/app/apple-store/id' + APP_ID +
      '?pt=' + encodeURIComponent(PROVIDER_TOKEN) + '&ct=' + encodeURIComponent(ct.slice(0, 100)) + '&mt=8';
  }
  document.querySelectorAll('[data-store]').forEach(function (a) { a.href = href; });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal on scroll
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Videos: play only while on screen (saves battery and data)
  var vids = Array.prototype.filter.call(document.querySelectorAll('video[data-auto]'), function (v) {
    return v.offsetParent !== null || getComputedStyle(v).display !== 'none';
  });
  vids.forEach(function (v) { v.muted = true; v.setAttribute('muted', ''); v.playsInline = true; });
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (getComputedStyle(v).display === 'none') return;
        if (e.isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  // Sticky download bar: shows once the hero button has scrolled away, hides at the final download section
  var sticky = document.getElementById('sticky');
  var heroBadge = document.querySelector('.hero .badge');
  var finalSec = document.getElementById('get');
  if (sticky && heroBadge && 'IntersectionObserver' in window) {
    var heroGone = false, finalIn = false;
    var update = function () {
      var show = heroGone && !finalIn;
      sticky.classList.toggle('show', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      sticky.querySelectorAll('a').forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    };
    new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; update(); }).observe(heroBadge);
    if (finalSec) new IntersectionObserver(function (es) { finalIn = es[0].isIntersecting; update(); }, { threshold: 0.2 }).observe(finalSec);
  }

  // Gentle parallax on the floating capsules
  if (!reduce) {
    var caps = document.querySelectorAll('.hero .capsule');
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          caps.forEach(function (c, i) { c.style.translate = '0 ' + (y * (0.08 + i * 0.05)).toFixed(1) + 'px'; });
        }
        ticking = false;
      });
    }, { passive: true });
  }

  // Duplicate marquee items so the loop is seamless
  var track = document.querySelector('.marquee-track');
  if (track) {
    Array.prototype.slice.call(track.children).forEach(function (n) {
      var c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('img').forEach(function (i) { i.alt = ''; });
      track.appendChild(c);
    });
  }

  document.documentElement.classList.add('js');
  document.documentElement.classList.remove('no-js');
  document.documentElement.dataset.variant = variant;
})();
