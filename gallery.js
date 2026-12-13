/* =========================================================
   나눔 — 2026 후원내역보고 카드뉴스 (가로 슬라이드 + 라이트박스)
   ========================================================= */
(function () {
  'use strict';

  var gallery = document.getElementById('shareGallery');
  var lb = document.getElementById('cdxLightbox');
  if (!gallery || !lb) return;

  var cards = Array.prototype.slice.call(gallery.querySelectorAll('.cdx-card'));
  if (!cards.length) return;

  var track = document.getElementById('cdxTrack');
  var prevBtn = gallery.querySelector('[data-cdx="prev"]');
  var nextBtn = gallery.querySelector('[data-cdx="next"]');
  var dotsWrap = gallery.querySelector('.cdx-dots');
  var lbImg = document.getElementById('cdxLightboxImg');
  var lbCap = document.getElementById('cdxLightboxCap');
  var lbCount = document.getElementById('cdxLightboxCount');
  var lbPrev = lb.querySelector('[data-lb="prev"]');
  var lbNext = lb.querySelector('[data-lb="next"]');
  var dots = [];
  var current = 0;
  var lastFocus = null;
  var ticking = false;

  function caption(card) {
    var label = card.getAttribute('aria-label') || '';
    var parts = label.split(' — ');
    return parts.length > 1 ? parts[parts.length - 1] : label;
  }

  function step() {
    if (cards.length > 1) return cards[1].offsetLeft - cards[0].offsetLeft;
    return cards[0].offsetWidth;
  }

  function activeIndex() {
    var i = Math.round(track.scrollLeft / (step() || 1));
    return Math.max(0, Math.min(cards.length - 1, i));
  }

  function paint(i) {
    dots.forEach(function (d, n) {
      if (n === i) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  }

  function sync() {
    paint(activeIndex());
    var max = track.scrollWidth - track.clientWidth;
    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = track.scrollLeft >= max - 4;
  }

  function scrollToCard(i) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    if (track.scrollTo) {
      track.scrollTo({ left: i * step(), behavior: 'smooth' });
    } else {
      track.scrollLeft = i * step();
    }
    paint(i);
  }

  /* ---- dots ---- */
  cards.forEach(function (card, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', (i + 1) + '장 보기');
    b.addEventListener('click', function () { scrollToCard(i); });
    dotsWrap.appendChild(b);
    dots.push(b);

    card.addEventListener('click', function () { openLb(i); });
  });

  prevBtn.addEventListener('click', function () { scrollToCard(activeIndex() - 1); });
  nextBtn.addEventListener('click', function () { scrollToCard(activeIndex() + 1); });

  track.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      sync();
      ticking = false;
    });
  }, { passive: true });

  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToCard(activeIndex() + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToCard(activeIndex() - 1);
    }
  });

  window.addEventListener('resize', sync);

  /* ---- lightbox ---- */
  function showLb(i) {
    current = (i + cards.length) % cards.length;
    var img = cards[current].querySelector('img');
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.alt || '';
    lbCap.textContent = caption(cards[current]);
    lbCount.textContent = (current + 1) + ' / ' + cards.length;
  }

  function openLb(i) {
    lastFocus = document.activeElement;
    showLb(i);
    lb.hidden = false;
    document.documentElement.classList.add('modal-open');
    lbPrev.focus();
  }

  function closeLb() {
    lb.hidden = true;
    lbImg.removeAttribute('src');
    document.documentElement.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  function goLb(delta) {
    showLb(current + delta);
    (delta > 0 ? lbNext : lbPrev).focus();
  }

  lbPrev.addEventListener('click', function () { goLb(-1); });
  lbNext.addEventListener('click', function () { goLb(1); });
  Array.prototype.forEach.call(lb.querySelectorAll('[data-lb-close]'), function (el) {
    el.addEventListener('click', closeLb);
  });

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLb();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goLb(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goLb(-1);
    }
  });

  /* mobile swipe */
  var touchX = null;
  lb.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    touchX = e.touches[0].clientX;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 45) goLb(dx < 0 ? 1 : -1);
  }, { passive: true });

  lb.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = lb.querySelectorAll('button:not([disabled])');
    if (!f.length) return;
    var first = f[0];
    var last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  sync();
})();
