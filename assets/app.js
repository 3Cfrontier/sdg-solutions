/* ==========================================================================
   SDG Solutions — 홈페이지 시안
   파일: assets/app.js
   ① 헤더 그림자 ② 모바일 메뉴 ③ 스크롤 등장 모션 ④ 숫자 카운트업
   ⑤ Core Area 순환 하이라이트 ⑥ 질문형 아코디언 ⑦ 문의 폼 검증·확인 안내
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     ① 헤더 — 스크롤 시 옅은 그림자
     ------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 6);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------
     ② 모바일 메뉴 토글
     ------------------------------------------------------------------ */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    var setNav = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setNav(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setNav(false); }
    });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') !== 'true') { return; }
      if (!nav.contains(e.target) && !toggle.contains(e.target)) { setNav(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        toggle.focus();
      }
    });
    var mq = window.matchMedia('(min-width: 981px)');
    var onMq = function () { if (mq.matches) { setNav(false); } };
    if (mq.addEventListener) { mq.addEventListener('change', onMq); }
    else if (mq.addListener) { mq.addListener(onMq); }
  }

  var supportsIO = 'IntersectionObserver' in window;

  /* ------------------------------------------------------------------
     ③ 스크롤 등장 모션
     ------------------------------------------------------------------ */
  var revealTargets = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (revealTargets.length) {
    if (!supportsIO || reduceMotion) {
      revealTargets.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealIO.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      revealTargets.forEach(function (el) { revealIO.observe(el); });
    }
  }

  /* ------------------------------------------------------------------
     ④ 숫자 카운트업 (20종 / 40곳+ / 20곳+)
     ------------------------------------------------------------------ */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (counters.length) {
    var runCount = function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      var suffix = el.getAttribute('data-suffix') || '';
      if (isNaN(target)) { return; }
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var start = null;
      var dur = 1250;
      var step = function (now) {
        if (start === null) { start = now; }
        var p = Math.min((now - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) { requestAnimationFrame(step); }
        else { el.textContent = target + suffix; }
      };
      requestAnimationFrame(step);
    };

    if (!supportsIO) {
      counters.forEach(runCount);
    } else {
      var countIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCount(entry.target);
            countIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      counters.forEach(function (el) { countIO.observe(el); });
    }
  }

  /* ------------------------------------------------------------------
     ⑤ 히어로 우측 보드 — Core Area 순환 하이라이트
     ------------------------------------------------------------------ */
  var scope = document.querySelector('[data-scope]');
  if (scope) {
    var items = Array.prototype.slice.call(scope.querySelectorAll('.scope-list li'));
    if (items.length) {
      var idx = 0;
      var timer = null;
      var paused = false;

      if (reduceMotion) { items[0].classList.add('is-active'); }

      var advance = function () {
        items[idx].classList.remove('is-active');
        idx = (idx + 1) % items.length;
        items[idx].classList.add('is-active');
      };
      var start = function () {
        if (reduceMotion || timer) { return; }
        timer = window.setInterval(function () {
          if (!paused && !document.hidden) { advance(); }
        }, 2800);
      };
      var stop = function () { if (timer) { window.clearInterval(timer); timer = null; } };

      scope.addEventListener('mouseenter', function () { paused = true; });
      scope.addEventListener('mouseleave', function () { paused = false; });
      scope.addEventListener('focusin', function () { paused = true; });
      scope.addEventListener('focusout', function () { paused = false; });

      if (supportsIO) {
        var scopeIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { items[idx].classList.add('is-active'); start(); }
            else { stop(); }
          });
        }, { threshold: 0.25 });
        scopeIO.observe(scope);
      } else if (!reduceMotion) {
        items[0].classList.add('is-active');
        start();
      }
    }
  }

  /* ------------------------------------------------------------------
     ⑥ 질문형 아코디언 (규격별 구축 모델)
     ------------------------------------------------------------------ */
  var accordions = Array.prototype.slice.call(document.querySelectorAll('[data-accordion]'));
  if (accordions.length) {
    var setOpen = function (model, open) {
      var btn = model.querySelector('.model-toggle');
      model.classList.toggle('is-open', open);
      if (btn) { btn.setAttribute('aria-expanded', String(open)); }
    };

    accordions.forEach(function (model) {
      var btn = model.querySelector('.model-toggle');
      if (!btn) { return; }
      btn.addEventListener('click', function () {
        var willOpen = !model.classList.contains('is-open');
        accordions.forEach(function (other) { if (other !== model) { setOpen(other, false); } });
        setOpen(model, willOpen);
      });
    });

    // 인덱스 링크·해시로 들어오면 해당 모델을 펼친다
    var openFromHash = function (hash) {
      if (!hash) { return false; }
      var target = document.getElementById(hash);
      if (target && target.hasAttribute('data-accordion')) {
        accordions.forEach(function (other) { if (other !== target) { setOpen(other, false); } });
        setOpen(target, true);
        return true;
      }
      return false;
    };

    if (!openFromHash(window.location.hash.replace('#', ''))) {
      // 기본은 첫 모델만 펼침
      accordions.forEach(function (model, i) { setOpen(model, i === 0); });
    }

    window.addEventListener('hashchange', function () {
      openFromHash(window.location.hash.replace('#', ''));
    });

    // 인덱스 링크 클릭 시 부드럽게 이동 + 펼침
    document.querySelectorAll('[data-open-model]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('data-open-model');
        var target = document.getElementById(id);
        if (!target) { return; }
        e.preventDefault();
        openFromHash(id);
        var top = target.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 84) - 12;
        window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
        if (history.replaceState) { history.replaceState(null, '', '#' + id); }
      });
    });
  }

  /* ------------------------------------------------------------------
     ⑦ 상담·문의 — 정적 시안용 검증 + 확인 안내
     ------------------------------------------------------------------ */
  var form = document.querySelector('[data-contact-form]');
  var dialog = document.getElementById('review-dialog');

  if (form) {
    var FIELD_LABELS = {
      company: '회사명',
      name: '담당자',
      phone: '전화',
      email: '이메일',
      industry: '업종',
      size: '임직원 수',
      message: '문의 내용'
    };

    var showError = function (field, message) {
      if (!field) { return; }
      var box = form.querySelector('.field-error[data-for="' + field.id + '"]');
      if (box) { box.textContent = message || ''; }
      if (message) { field.setAttribute('aria-invalid', 'true'); }
      else { field.removeAttribute('aria-invalid'); }
    };

    var validate = function () {
      var firstInvalid = null;
      var fail = function (field, message) {
        showError(field, message);
        if (!firstInvalid) { firstInvalid = field; }
      };

      ['company', 'name'].forEach(function (id) {
        var field = form.elements[id];
        if (!field) { return; }
        if (!(field.value || '').trim()) { fail(field, '필수 입력 항목입니다.'); }
        else { showError(field, ''); }
      });

      // 전화 또는 이메일 중 하나는 필수
      var phone = form.elements['phone'];
      var email = form.elements['email'];
      var phoneVal = phone ? (phone.value || '').trim() : '';
      var emailVal = email ? (email.value || '').trim() : '';

      if (!phoneVal && !emailVal) {
        fail(phone, '전화 또는 이메일 중 하나는 입력해 주세요.');
        fail(email, '전화 또는 이메일 중 하나는 입력해 주세요.');
      } else {
        if (phoneVal && phoneVal.replace(/[^0-9]/g, '').length < 9) {
          fail(phone, '연락처를 정확히 입력해 주세요.');
        } else { showError(phone, ''); }

        if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
          fail(email, '이메일 형식을 확인해 주세요.');
        } else { showError(email, ''); }
      }

      var consent = form.elements['consent'];
      var consentError = form.querySelector('[data-consent-error]');
      if (consent && !consent.checked) {
        if (consentError) { consentError.textContent = '개인정보 수집 및 이용에 동의해 주세요.'; }
        if (!firstInvalid) { firstInvalid = consent; }
      } else if (consentError) {
        consentError.textContent = '';
      }

      return firstInvalid;
    };

    var collect = function () {
      var rows = [];
      Object.keys(FIELD_LABELS).forEach(function (key) {
        var field = form.elements[key];
        if (!field) { return; }
        var value = (field.value || '').trim();
        if (key === 'size' && value) { value = field.options[field.selectedIndex].text; }
        rows.push([FIELD_LABELS[key], value]);
      });

      var interests = Array.prototype.slice
        .call(form.querySelectorAll('input[name="interest"]:checked'))
        .map(function (input) { return input.value; });
      rows.push(['관심 분야', interests.join(', ')]);

      return rows.map(function (row) {
        return [row[0], row[1] || '미입력'];
      });
    };

    var phoneEl = form.elements['phone'];
    var emailEl = form.elements['email'];
    [phoneEl, emailEl].forEach(function (el) {
      if (!el) { return; }
      el.addEventListener('input', function () {
        if ((phoneEl.value || '').trim() || (emailEl.value || '').trim()) {
          showError(phoneEl, '');
          showError(emailEl, '');
        }
      });
    });

    // 확인 안내창의 '문의 내용 복사하기'가 사용할 제목·본문
    var inquirySubject = '';
    var inquiryBody = '';
    var MAIL_TO = 'jkandrew@naver.com';

    var buildCopyText = function () {
      return '받는 사람: ' + MAIL_TO + '\n'
        + '메일 제목: ' + inquirySubject + '\n\n'
        + inquiryBody + '\n\n'
        + '※ 홈페이지 문의 폼에서 작성한 내용입니다.';
    };

    var submitHandler = function (e) {
      e.preventDefault();
      var invalid = validate();
      if (invalid) {
        invalid.focus();
        return;
      }
      if (!dialog || typeof dialog.showModal !== 'function') {
        window.alert('메일 앱에서 보내기를 눌러야 문의가 접수됩니다.\n메일 앱이 열리지 않으면 전화 010-8890-8543으로 문의해 주세요.');
        return;
      }

      var rows = collect();
      var reviewList = dialog.querySelector('[data-review-list]');
      var mailLink = dialog.querySelector('[data-mail-link]');
      reviewList.innerHTML = '';
      rows.forEach(function (row) {
        var wrap = document.createElement('div');
        var dt = document.createElement('dt');
        var dd = document.createElement('dd');
        dt.textContent = row[0];
        dd.textContent = row[1];
        wrap.appendChild(dt);
        wrap.appendChild(dd);
        reviewList.appendChild(wrap);
      });

      inquirySubject = '[상담 문의] ' + (form.elements['company'].value || '').trim();
      inquiryBody = rows.map(function (row) { return row[0] + ': ' + row[1]; }).join('\n');

      if (mailLink) {
        mailLink.setAttribute(
          'href',
          'mailto:' + MAIL_TO + '?subject=' + encodeURIComponent(inquirySubject) +
          '&body=' + encodeURIComponent(inquiryBody + '\n\n※ 홈페이지 문의 폼에서 작성한 내용입니다.')
        );
      }

      if (!dialog.__lastFocus) { dialog.__lastFocus = document.activeElement; }
      else { dialog.__lastFocus = document.activeElement; }
      dialog.showModal();
    };

    form.addEventListener('submit', submitHandler);

    /* --- 문의 내용 복사 (메일 앱이 없는 환경 대비) ------------------------- */
    var copyBtn = dialog ? dialog.querySelector('[data-copy-inquiry]') : null;
    var copyStatus = dialog ? dialog.querySelector('[data-copy-status]') : null;
    var copyFallback = dialog ? dialog.querySelector('[data-copy-fallback]') : null;
    var copyResetTimer = null;
    var COPY_LABEL = '문의 내용 복사하기';

    var setCopyStatus = function (message, state) {
      if (!copyStatus) { return; }
      copyStatus.textContent = message || '';
      if (state) { copyStatus.setAttribute('data-state', state); }
      else { copyStatus.removeAttribute('data-state'); }
    };

    // textarea select + execCommand 복사 (구형 브라우저·권한 거부 대비)
    var legacyCopy = function (text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      var ok = false;
      try {
        ta.focus();
        ta.select();
        if (ta.setSelectionRange) { ta.setSelectionRange(0, ta.value.length); }
        ok = document.execCommand('copy');
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      return ok;
    };

    var copyToClipboard = function (text) {
      return new Promise(function (resolve) {
        var tryLegacy = function () { resolve(legacyCopy(text)); };
        if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(function () {
            resolve(true);
          }).catch(tryLegacy);
        } else {
          tryLegacy();
        }
      });
    };

    var resetCopyFeedback = function () {
      if (copyResetTimer) { window.clearTimeout(copyResetTimer); copyResetTimer = null; }
      if (copyBtn) {
        copyBtn.textContent = COPY_LABEL;
        copyBtn.classList.remove('is-done');
      }
      setCopyStatus('');
      if (copyFallback) {
        copyFallback.hidden = true;
        copyFallback.value = '';
      }
    };

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!inquiryBody) { return; }
        var text = buildCopyText();
        copyToClipboard(text).then(function (ok) {
          if (ok) {
            if (copyFallback) {
              copyFallback.hidden = true;
              copyFallback.value = '';
            }
            setCopyStatus('복사되었습니다. 웹메일(Gmail·네이버 메일 등) 본문에 붙여넣어 보내 주세요. 받는 사람: ' + MAIL_TO, 'ok');
            copyBtn.textContent = '복사되었습니다';
            copyBtn.classList.add('is-done');
            if (copyResetTimer) { window.clearTimeout(copyResetTimer); }
            copyResetTimer = window.setTimeout(function () {
              copyBtn.textContent = COPY_LABEL;
              copyBtn.classList.remove('is-done');
            }, 4000);
          } else {
            if (copyResetTimer) { window.clearTimeout(copyResetTimer); copyResetTimer = null; }
            copyBtn.textContent = COPY_LABEL;
            copyBtn.classList.remove('is-done');
            setCopyStatus('자동 복사가 되지 않았습니다. 아래 내용을 직접 선택해 복사(Ctrl+C)해 주세요.', 'error');
            if (copyFallback) {
              copyFallback.value = text;
              copyFallback.hidden = false;
              copyFallback.focus();
              copyFallback.select();
              copyFallback.scrollTop = 0;
            }
          }
        });
      });
    }

    if (dialog && typeof dialog.showModal === 'function') {
      Array.prototype.forEach.call(dialog.querySelectorAll('[data-close]'), function (btn) {
        btn.addEventListener('click', function () { dialog.close(); });
      });
      dialog.addEventListener('close', function () {
        var last = dialog.__lastFocus;
        resetCopyFeedback();
        if (last && last.focus) { last.focus(); }
      });
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) { dialog.close(); }
      });
    }
  }
})();
