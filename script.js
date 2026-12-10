var ORDER_URL = 'https://oneonestore.myeasyorders.com/';
var DEFAULT_IMG = 'images/bags.jpeg';
var SUB_IMG_DELAY = 3000;

var OFFERS = [
  {
    title: 'على الشنط',
    text: 'اختاري شنطتك المفضلة بأسعار نهاية العام',
    badge: 'خصم نهاية العام',
    imgs: ['images/bags.jpeg', 'images/bagss.jpeg']
  },
  {
    title: 'على العطور',
    text: 'عطورك المفضلة بأسعار نهاية العام',
    badge: 'خصم نهاية العام',
    imgs: ['images/perfumes.jpg', 'images/perfumess.avif']
  },
  {
    title: 'على الإكسسوارات',
    text: 'سلاسل وإكسسوارات بأسعار نهاية العام',
    badge: 'خصم نهاية العام',
    imgs: ['images/accessories.jpg', 'images/accessoriess.png']
  }
];

var PRODUCTS = [
  { name: 'شنط',     en: 'Bags',      imgs: ['images/bags.jpeg', 'images/bagss.jpeg'] },
  { name: 'ميك أب',  en: 'Makeup',    imgs: ['images/maukeb.jpg', 'images/maukebb.jpg'] },
  { name: 'سلاسل',   en: 'Necklaces', imgs: ['images/accessories.jpg', 'images/accessoriess.png'] },
  { name: 'كوزمتكس', en: 'Cosmetics', imgs: ['images/skin.webp', 'images/skinn.webp'] },
  { name: 'عطور',    en: 'Perfumes',  imgs: ['images/perfumes.jpg', 'images/perfumess.avif'] }
];

document.addEventListener('DOMContentLoaded', function () {
  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanImg(src) {
    return (src && String(src).trim()) || DEFAULT_IMG;
  }

  function getItemImages(item) {
    if (Array.isArray(item.imgs) && item.imgs.length) {
      return item.imgs.map(cleanImg);
    }
    return [cleanImg(item.img)];
  }

  var subRotators = [];

  function registerRotator(container, list) {
    var imgEl = container.querySelector('img.sub-rotator');
    if (!imgEl || !list || list.length <= 1) return;

    imgEl.addEventListener('error', function () {
      if (imgEl.src && !imgEl.src.endsWith(list[0])) {
        imgEl.src = list[0];
      }
      imgEl.style.opacity = '1';
    });

    subRotators.push({
      imgEl: imgEl,
      list: list.slice(),
      idx: 0
    });
  }

  var offersTrack = document.querySelector('#offers .track');
  var productsTrack = document.querySelector('#products .track');

  if (offersTrack) {
    var offerLists = OFFERS.map(getItemImages);
    offersTrack.innerHTML = '<div class="slides-row">' + OFFERS.map(function (o, i) {
      var list = offerLists[i];
      return '<article class="offer has-img">' +
        (o.badge ? '<span class="badge-sale">' + esc(o.badge) + '</span>' : '') +
        '<div class="txt"><h2>' + esc(o.title) + '</h2><p>' + esc(o.text || '') + '</p>' +
        '<a class="btn-sm" href="' + esc(o.url || ORDER_URL) + '">اطلبي الآن</a></div>' +
        '<div class="sub-frame offer-sub">' +
          '<img class="offer-img sub-rotator" src="' + esc(list[0]) + '" alt="' + esc(o.title) + '" draggable="false">' +
        '</div>' +
        '</article>';
    }).join('') + '</div>';

    var offerEls = offersTrack.querySelectorAll('.offer');
    offerEls.forEach(function (el, i) {
      registerRotator(el, offerLists[i]);
    });
  }

  if (productsTrack) {
    var productLists = PRODUCTS.map(getItemImages);
    productsTrack.innerHTML = '<div class="slides-row">' + PRODUCTS.map(function (p, i) {
      var list = productLists[i];
      return '<a class="card has-img" draggable="false" href="' + esc(p.url || ORDER_URL) + '">' +
        '<div class="sub-frame card-sub">' +
          '<img class="sub-rotator" src="' + esc(list[0]) + '" alt="' + esc(p.name) + '" draggable="false">' +
        '</div>' +
        '<b>' + esc(p.name) + '</b><small>' + esc(p.en || '') + '</small></a>';
    }).join('') + '</div>';

    var cardEls = productsTrack.querySelectorAll('.card');
    cardEls.forEach(function (el, i) {
      registerRotator(el, productLists[i]);
    });
  }

  if (subRotators.length) {
    setInterval(function () {
      if (document.hidden) return;
      subRotators.forEach(function (item) {
        if (!item.list || item.list.length <= 1) return;
        var nextIdx = (item.idx + 1) % item.list.length;
        var nextSrc = item.list[nextIdx];

        var probe = new Image();
        probe.onload = function () {
          item.idx = nextIdx;
          item.imgEl.style.opacity = '0.25';
          setTimeout(function () {
            item.imgEl.src = nextSrc;
            item.imgEl.style.opacity = '1';
          }, 180);
        };
        probe.onerror = function () {
          item.list.splice(nextIdx, 1);
          if (item.idx >= item.list.length) {
            item.idx = 0;
          }
        };
        probe.src = nextSrc;
      });
    }, SUB_IMG_DELAY);
  }

  function initSlider(root, delay) {
    if (!root) return;
    var track = root.querySelector('.track');
    var row = track && track.querySelector('.slides-row');
    if (!track || !row) return;
    var items = row.children;
    if (!items.length) return;

    var dotsBox = root.querySelector('.dots');
    var dots = [];
    var index = 0;
    var pausedUntil = 0;
    var startX = 0;
    var dragging = false;

    function getStep() {
      var first = items[0];
      if (!first) return track.clientWidth;
      var gap = parseFloat(getComputedStyle(row).gap) || 12;
      return first.getBoundingClientRect().width + gap;
    }

    function maxIndex() {
      var step = getStep() || 1;
      var visibleCount = Math.max(1, Math.floor(track.clientWidth / step));
      return Math.max(0, items.length - visibleCount);
    }

    function applyTransform() {
      var maxIdx = maxIndex();
      if (index > maxIdx) index = maxIdx;
      if (index < 0) index = 0;
      var offset = Math.min(Math.max(0, row.scrollWidth - track.clientWidth), index * getStep());
      row.style.transform = 'translateX(' + offset + 'px)';
      dots.forEach(function (d, i) {
        if (i === index) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }

    function hold() {
      pausedUntil = Date.now() + 6000;
    }

    if (dotsBox) {
      dotsBox.innerHTML = '';
      for (var i = 0; i < items.length; i++) {
        (function (n) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('aria-label', 'الشريحة ' + (n + 1));
          btn.addEventListener('click', function () {
            hold();
            index = Math.min(n, maxIndex());
            applyTransform();
          });
          dotsBox.appendChild(btn);
          dots.push(btn);
        })(i);
      }
    }

    var prevBtn = root.querySelector('.nav.r');
    var nextBtn = root.querySelector('.nav.l');

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        hold();
        index = index <= 0 ? maxIndex() : index - 1;
        applyTransform();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        hold();
        var maxIdx = maxIndex();
        index = index >= maxIdx ? 0 : index + 1;
        applyTransform();
      });
    }

    track.addEventListener('pointerdown', function (e) {
      startX = e.clientX;
      dragging = true;
      row.classList.add('no-anim');
    });

    window.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      row.classList.remove('no-anim');
      var diff = e.clientX - startX;
      if (Math.abs(diff) > 35) {
        hold();
        if (diff > 0) index = index <= 0 ? maxIndex() : index - 1;
        else {
          var maxIdx = maxIndex();
          index = index >= maxIdx ? 0 : index + 1;
        }
        applyTransform();
      }
    });

    window.addEventListener('resize', applyTransform);
    applyTransform();

    setInterval(function () {
      if (document.hidden || Date.now() < pausedUntil) return;
      var maxIdx = maxIndex();
      index = index >= maxIdx ? 0 : index + 1;
      applyTransform();
    }, delay);
  }

  initSlider(document.getElementById('offers'), 5500);
  initSlider(document.getElementById('products'), 4500);

  function copyTextSafe(text, onSuccess, onFail) {
    if (!text) {
      if (onFail) onFail();
      return;
    }

    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        if (fallbackExecCopy(text)) onSuccess();
        else if (onFail) onFail();
      });
    } else if (fallbackExecCopy(text)) {
      onSuccess();
    } else if (onFail) {
      onFail();
    }
  }

  function fallbackExecCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0.01';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  document.addEventListener('click', function (e) {
    var copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      var originalLabel = copyBtn.getAttribute('data-label') || copyBtn.textContent.trim();
      copyBtn.setAttribute('data-label', originalLabel);

      var phoneNum = (copyBtn.getAttribute('data-copy') || '').trim();
      var boxId = copyBtn.getAttribute('data-code-target');
      var fullCode = '*9*7*' + phoneNum + '#';

      var cardEl = copyBtn.closest('.pm');
      var dialBtn = cardEl
        ? cardEl.querySelector('.voda-direct-btn, .voda-dial-btn')
        : null;

      if (boxId) {
        var box = document.getElementById(boxId);
        if (box) {
          box.classList.add('is-open');
          var ussdEl = box.querySelector('#voda-ussd');
          var copyCodeBtn = box.querySelector('[data-copy-code]');
          if (!dialBtn) {
            dialBtn = box.querySelector('.voda-direct-btn, .voda-dial-btn');
          }

          if (ussdEl) ussdEl.textContent = fullCode;
          if (copyCodeBtn) copyCodeBtn.setAttribute('data-copy-code', fullCode);
        }
      }

      if (dialBtn) {
        dialBtn.setAttribute('href', 'tel:' + encodeURIComponent(fullCode));
      }

      copyTextSafe(
        phoneNum,
        function () {
          copyBtn.textContent = 'تم النسخ ✓';
          setTimeout(function () {
            copyBtn.textContent = originalLabel;
          }, 2200);
        },
        function () {
          copyBtn.textContent = 'انسخ الرقم يدويًا';
          setTimeout(function () {
            copyBtn.textContent = originalLabel;
          }, 2200);
        }
      );
      return;
    }

    var codeBtn = e.target.closest('[data-copy-code]');
    if (codeBtn) {
      var codeLabel = codeBtn.getAttribute('data-label') || codeBtn.textContent.trim();
      codeBtn.setAttribute('data-label', codeLabel);
      var codeVal = (codeBtn.getAttribute('data-copy-code') || '').trim();

      copyTextSafe(
        codeVal,
        function () {
          codeBtn.textContent = 'تم نسخ الكود ✓';
          setTimeout(function () {
            codeBtn.textContent = codeLabel;
          }, 2200);
        },
        function () {
          codeBtn.textContent = 'انسخ الكود يدويًا';
          setTimeout(function () {
            codeBtn.textContent = codeLabel;
          }, 2200);
        }
      );
    }
  });

  window.copyText = function (text, btnElement) {
    var originalText = btnElement ? btnElement.textContent : '';
    copyTextSafe(text, function () {
      if (btnElement) {
        btnElement.textContent = 'تم النسخ ✓';
        setTimeout(function () {
          btnElement.textContent = originalText;
        }, 2000);
      }
    });
  };
});