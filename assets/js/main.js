/* 梅斯医学官网 · 交互脚本 */
(function () {
  'use strict';

  /* ---------- 移动端菜单 ---------- */
  var burger = document.getElementById('hamburger');
  var links = document.getElementById('navLinks');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.classList.toggle('open', open);
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        burger.classList.remove('open');
      }
    });
  }

  /* ---------- 滚动揭示动画 ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 数字滚动 ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var unit = el.querySelector('.u');
    var unitHTML = unit ? unit.outerHTML : '';
    var dur = 1200, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var val = Math.floor((1 - Math.pow(1 - p, 3)) * target);
      el.innerHTML = val + unitHTML;
      if (p < 1) requestAnimationFrame(step);
      else el.innerHTML = target + unitHTML;
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('.num[data-count]');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(function (el) { animateCount(el); });
  }

  /* ---------- FAQ 折叠（同一时间仅展开一条） ---------- */
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.parentElement;
      var a = item.querySelector('.faq-a');
      var isOpen = !item.classList.contains('open');
      if (isOpen) {
        document.querySelectorAll('.faq-item.open').forEach(function (other) {
          if (other === item) return;
          other.classList.remove('open');
          var oa = other.querySelector('.faq-a');
          if (oa) oa.style.maxHeight = '0';
        });
      }
      item.classList.toggle('open', isOpen);
      a.style.maxHeight = isOpen ? a.scrollHeight + 'px' : '0';
    });
  });

  /* ---------- 表单提交至 Formspark 后端 ---------- */
  var FORMSPARK_ENDPOINT = 'https://submit-form.com/YHLIrNSOG';

  function collectFormData(form) {
    var data = {};
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (!el.name || el.type === 'submit' || el.type === 'button') return;
      if (el.type === 'checkbox' || el.type === 'radio') {
        if (el.checked) {
          if (data[el.name] != null) {
            if (Array.isArray(data[el.name])) data[el.name].push(el.value);
            else data[el.name] = [data[el.name], el.value];
          } else {
            data[el.name] = el.value;
          }
        }
      } else if (el.value) {
        data[el.name] = el.value;
      }
    });
    return data;
  }

  function showError(form, msg) {
    var err = form.querySelector('.form-error');
    if (!err) {
      err = document.createElement('div');
      err.className = 'form-error';
      form.insertBefore(err, form.firstChild);
    }
    err.textContent = msg;
    err.classList.add('show');
    err.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function bindIntake(formId) {
    var form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var prevErr = form.querySelector('.form-error');
      if (prevErr) prevErr.remove();

      var required = form.querySelectorAll('[required]');
      var ok = true;
      required.forEach(function (f) {
        if (!f.value.trim()) { ok = false; f.style.borderColor = '#d9534f'; }
        else { f.style.borderColor = ''; }
      });
      var email = form.querySelector('#email');
      if (email && email.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
        ok = false; email.style.borderColor = '#d9534f';
      }
      if (!ok) return;

      var data = collectFormData(form);
      var btn = form.querySelector('button[type="submit"]');
      var btnLabel = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = '提交中…'; }

      fetch(FORMSPARK_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (res.ok) {
          var success = form.querySelector('.form-success') || document.getElementById('formSuccess');
          if (success) {
            success.classList.add('show');
            success.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          form.reset();
        } else {
          throw new Error('HTTP ' + res.status);
        }
      }).catch(function () {
        showError(form, '提交未能送达（可能被反垃圾邮件拦截或网络异常）。您填写的内容已保留，请稍后重试，或直接通过页面下方联系方式与我们沟通。');
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = btnLabel; }
      });
    });
  }
  bindIntake('contactForm');
  bindIntake('assessmentForm');

  /* ---------- 打印 / 保存为 PDF ---------- */
  var printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', function () { window.print(); });
  }

  /* ---------- 二级跳转条：当前项高亮 ---------- */
  var subnav = document.querySelector('.subnav');
  if (subnav) {
    var subLinks = Array.prototype.slice.call(subnav.querySelectorAll('a[href^="#"]'));
    var spyTargets = subLinks.map(function (link) {
      return { link: link, el: document.getElementById(link.getAttribute('href').slice(1)) };
    }).filter(function (item) { return !!item.el; });
    if (spyTargets.length) {
      var headerEl = document.querySelector('.site-header');
      var subnavWrap = subnav.closest('.subnav-wrap');
      var setActiveLink = function () {
        var headerH = headerEl ? headerEl.offsetHeight : 72;
        var wrapH = subnavWrap ? subnavWrap.offsetHeight : 0;
        var offset = headerH + wrapH + 28;
        var current = spyTargets[0];
        var bestTop = -Infinity;
        spyTargets.forEach(function (item) {
          var top = item.el.getBoundingClientRect().top;
          if (top <= offset && top >= bestTop) {
            bestTop = top;
            current = item;
          }
        });
        spyTargets.forEach(function (item) {
          item.link.classList.toggle('active', item === current);
        });
      };
      var spyTicking = false;
      var onSpyScroll = function () {
        if (spyTicking) return;
        spyTicking = true;
        requestAnimationFrame(function () {
          setActiveLink();
          spyTicking = false;
        });
      };
      window.addEventListener('scroll', onSpyScroll, { passive: true });
      window.addEventListener('resize', onSpyScroll);
      setActiveLink();
    }
  }

  /* ---------- contact.html：?topic= 预选需求类型 ---------- */
  var needSelect = document.getElementById('need');
  if (needSelect) {
    var topicMap = {
      statistics: '统计分析与结果报告',
      paper: '论文撰写与编辑支持',
      bundle: '统计分析与结果报告',
      subgroup: '亚组数据挖掘与论文发表',
      cohort: '科室专病队列包',
      specialty: '专病库建设 / 数据治理',
      rwe: '真实世界研究（RWE）',
      registry: '统计编程（SDTM / ADaM / TFL）',
      iit: '统计分析与结果报告'
    };
    var topic = '';
    try {
      topic = new URLSearchParams(window.location.search).get('topic') || '';
    } catch (e) {
      topic = '';
    }
    var wanted = topicMap[topic];
    if (wanted) {
      for (var ni = 0; ni < needSelect.options.length; ni++) {
        if (needSelect.options[ni].textContent.trim() === wanted) {
          needSelect.selectedIndex = ni;
          break;
        }
      }
    }
  }
})();
