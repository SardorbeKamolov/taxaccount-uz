(function () {
  'use strict';

  /* ---------- Til boʻyicha matnlar ---------- */
  var TEXTS = {
    uz: {
      menuOpen: 'Menyuni ochish',
      menuClose: 'Menyuni yopish',
      sending: 'Yuborilmoqda…',
      failed: 'Murojaatni yuborib boʻlmadi. Iltimos, birozdan soʻng qayta urinib koʻring yoki quyidagi telefon raqamlariga qoʻngʻiroq qiling.'
    },
    ru: {
      menuOpen: 'Открыть меню',
      menuClose: 'Закрыть меню',
      sending: 'Отправка…',
      failed: 'Не удалось отправить заявку. Пожалуйста, попробуйте ещё раз чуть позже или позвоните по номерам ниже.'
    }
  };
  var lang = document.documentElement.lang === 'ru' ? 'ru' : 'uz';
  var t = TEXTS[lang];

  var header = document.querySelector('.header');
  var nav = document.getElementById('nav');
  var burger = document.querySelector('.burger');

  /* ---------- Header: aylantirilganda pastki chiziq ---------- */
  function onScroll() {
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobil menyu ---------- */
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? t.menuClose : t.menuOpen);
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* ---------- Boʻlimlar koʻringanda paydo boʻlishi ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Menyuda joriy boʻlimni belgilash ---------- */
  var spyItems = [];
  document.querySelectorAll('.nav__link').forEach(function (a) {
    var section = document.getElementById(a.getAttribute('href').slice(1));
    if (section) spyItems.push({ link: a, section: section });
  });
  function updateSpy() {
    var mark = window.innerHeight * 0.4;
    var current = null;
    spyItems.forEach(function (item) {
      if (item.section.getBoundingClientRect().top <= mark) current = item;
    });
    spyItems.forEach(function (item) {
      item.link.classList.toggle('is-active', item === current);
    });
  }
  updateSpy();
  window.addEventListener('scroll', updateSpy, { passive: true });
  window.addEventListener('resize', updateSpy);

  /* ---------- Mobil pastki tugma ---------- */
  var mobileCta = document.getElementById('mobile-cta');
  var leadPanel = document.getElementById('murojaat');
  function updateMobileCta() {
    if (!mobileCta || !leadPanel) return;
    var rect = leadPanel.getBoundingClientRect();
    var formInView = rect.top < window.innerHeight * 0.85 && rect.bottom > 0;
    var pastForm = rect.bottom <= 0;
    mobileCta.classList.toggle('is-visible', window.scrollY > 480 && !formInView && !pastForm);
  }
  updateMobileCta();
  window.addEventListener('scroll', updateMobileCta, { passive: true });
  window.addEventListener('resize', updateMobileCta);

  /* ---------- Murojaat formasi ---------- */
  var form = document.getElementById('lead-form');
  if (form) {
    var nameInput = form.elements.name;
    var phoneInput = form.elements.phone;
    var serviceSelect = form.elements.service;
    var statusBox = document.getElementById('lead-status');
    var doneBox = document.getElementById('lead-done');
    var againBtn = document.getElementById('lead-again');
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn.querySelector('[data-label]');
    var submitText = submitLabel.textContent;

    /* Xizmat kartasidan kelganda xizmatni oldindan tanlash */
    document.querySelectorAll('[data-service]').forEach(function (link) {
      link.addEventListener('click', function () {
        var wanted = link.getAttribute('data-service');
        for (var i = 0; i < serviceSelect.options.length; i++) {
          if (serviceSelect.options[i].text === wanted) { serviceSelect.selectedIndex = i; break; }
        }
        showForm();
      });
    });

    /* Telefon: +998 XX XXX XX XX koʻrinishiga keltirish */
    function phoneDigits(value) {
      var d = value.replace(/\D/g, '');
      if ('998'.indexOf(d) === 0) return '998';
      if (d.indexOf('998') !== 0) d = '998' + d.replace(/^0+/, '');
      return d.slice(0, 12);
    }
    function formatPhone(value) {
      var p = phoneDigits(value).slice(3);
      var out = '+998';
      if (p.length) out += ' ' + p.slice(0, 2);
      if (p.length > 2) out += ' ' + p.slice(2, 5);
      if (p.length > 5) out += ' ' + p.slice(5, 7);
      if (p.length > 7) out += ' ' + p.slice(7, 9);
      return out;
    }
    phoneInput.addEventListener('focus', function () {
      if (!phoneInput.value) phoneInput.value = '+998 ';
    });
    phoneInput.addEventListener('input', function () {
      phoneInput.value = formatPhone(phoneInput.value);
      setInvalid(phoneInput, false);
    });
    phoneInput.addEventListener('blur', function () {
      if (phoneDigits(phoneInput.value) === '998') phoneInput.value = '';
    });
    nameInput.addEventListener('input', function () { setInvalid(nameInput, false); });

    function setInvalid(input, invalid) {
      input.closest('.field').classList.toggle('is-invalid', invalid);
      input.setAttribute('aria-invalid', String(invalid));
    }
    function showStatus(text) {
      statusBox.textContent = text || '';
      statusBox.classList.toggle('is-shown', Boolean(text));
    }
    function setBusy(busy) {
      submitBtn.disabled = busy;
      submitLabel.textContent = busy ? t.sending : submitText;
    }
    function showForm() {
      form.hidden = false;
      doneBox.classList.remove('is-shown');
    }

    againBtn.addEventListener('click', function () {
      showForm();
      nameInput.focus();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      showStatus('');

      var name = nameInput.value.trim();
      var digits = phoneDigits(phoneInput.value);
      var nameOk = name.length >= 2;
      var phoneOk = digits.length === 12;
      setInvalid(nameInput, !nameOk);
      setInvalid(phoneInput, !phoneOk);
      if (!nameOk) { nameInput.focus(); return; }
      if (!phoneOk) { phoneInput.focus(); return; }

      var payload = {
        name: name,
        phone: '+' + digits,
        service: serviceSelect.value,
        message: form.elements.message.value.trim(),
        website: form.elements.website.value,
        lang: lang,
        page: location.pathname
      };

      setBusy(true);
      fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error('http ' + res.status);
          return res.json();
        })
        .then(function (data) {
          if (!data || !data.ok) throw new Error('rejected');
          form.reset();
          form.hidden = true;
          doneBox.classList.add('is-shown');
          doneBox.focus();
        })
        .catch(function () {
          showStatus(t.failed);
        })
        .then(function () { setBusy(false); });
    });
  }

  /* ---------- Sertifikatlarni kattalashtirish ---------- */
  var lightbox = document.getElementById('lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    var lbImg = document.getElementById('lightbox-img');
    var lbCap = document.getElementById('lightbox-cap');

    document.querySelectorAll('[data-cert]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var title = link.querySelector('.cert__title');
        var who = link.querySelector('.cert__who');
        var caption = link.getAttribute('data-cert-title') ||
          (title ? title.textContent : '') + (who ? ' — ' + who.textContent : '');
        lbImg.src = link.getAttribute('href');
        lbImg.alt = caption;
        lbCap.textContent = caption;
        lightbox.showModal();
      });
    });

    document.getElementById('lightbox-close').addEventListener('click', function () { lightbox.close(); });
    // Rasm tashqarisiga bosilsa yopiladi
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('close', function () { lbImg.removeAttribute('src'); });
  }

  /* ---------- Xodim rezyumesi ---------- */
  document.querySelectorAll('[data-resume]').forEach(function (btn) {
    var dialog = document.getElementById(btn.getAttribute('data-resume'));
    if (!dialog || typeof dialog.showModal !== 'function') { btn.hidden = true; return; }
    btn.addEventListener('click', function () { dialog.showModal(); });
  });
  document.querySelectorAll('dialog.resume').forEach(function (dialog) {
    dialog.querySelector('[data-resume-close]').addEventListener('click', function () { dialog.close(); });
    // Oyna tashqarisiga bosilsa yopiladi
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  });

  /* ---------- Footer yili ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
