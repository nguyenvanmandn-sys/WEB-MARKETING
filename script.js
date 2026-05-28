/* ============================================
   SHOP TÁO — JAVASCRIPT
   Mobile menu · Form · Smooth UX
   ============================================ */

(function() {
  'use strict';

  // ===== Mobile menu =====
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
    // Close menu when clicking links
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => mobileMenu.classList.remove('open'));
    });
  }

  // ===== Feature tabs =====
  const tabs = document.querySelectorAll('.feature-tab');
  if (tabs.length) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.tab;
        document.querySelectorAll('[data-tab-pane]').forEach(pane => {
          pane.style.display = pane.dataset.tabPane === target ? '' : 'none';
        });
      });
    });
  }

  // ===== Category chips =====
  const chips = document.querySelectorAll('.cat-chip');
  if (chips.length) {
    chips.forEach(chip => {
      chip.addEventListener('click', (e) => {
        if (chip.tagName === 'A' && chip.getAttribute('href') && chip.getAttribute('href') !== '#') return;
        e.preventDefault();
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });
  }

  // ===== Form submission — gửi data về Lark Base qua /api/submit =====
  document.querySelectorAll('form[data-shop-form]').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());

      // Disable nút submit + đổi text loading
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
        submitBtn.style.cursor = 'wait';
        submitBtn.innerHTML = '⏳ Đang gửi...';
      }

      // Detect trang hiện tại để biết Nguồn
      const pagePath = location.pathname.split('/').pop() || 'index.html';
      let pageName = 'Trang chủ';
      if (pagePath.includes('san-pham')) pageName = 'Sản phẩm';
      else if (pagePath.includes('dich-vu')) pageName = 'Dịch vụ';

      // Map fields theo loại form. Gửi form_type để server route đúng bảng Lark.
      let payload;
      if (form.classList.contains('offer-form')) {
        payload = {
          form_type: 'gift',
          name: data.name || '',
          email: data.email || '',
        };
      } else {
        payload = {
          form_type: 'tuvan',
          name: data.name || '',
          phone: data.phone || '',
          need: data.need || '',
          note: data.note || '',
          source: `Form Tư vấn · ${pageName} · nguyenvanman.com`,
        };
      }

      // Gọi API. Nếu fail vẫn show success cho khách, log lỗi vào console.
      try {
        const res = await fetch('/api/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errText = await res.text();
          console.warn('[submit] Server non-OK:', res.status, errText);
        }
      } catch (err) {
        console.warn('[submit] Network error:', err);
      }

      // Show success
      const card = form.closest('.form-card') || form;
      const successHTML = `
        <div style="text-align:center; padding:30px 10px;">
          <div style="width:64px; height:64px; border-radius:50%; background:#2E7D32; color:#fff;
                      display:grid; place-items:center; font-size:32px; margin:0 auto 16px;">✓</div>
          <h3 style="color:#1A1A1F; margin-bottom:10px;">Cảm ơn ${data.name || 'anh/chị'}!</h3>
          <p style="color:#5A5A66; font-size:15px; margin-bottom:6px;">
            Shop Táo đã nhận yêu cầu của anh/chị.
          </p>
          <p style="color:#A37D45; font-weight:700; font-size:15px;">
            Sẽ gọi lại trong 30 giây.
          </p>
        </div>`;
      card.innerHTML = successHTML;
    });
  });

  // ===== Smooth scroll for in-page anchors =====
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href.length <= 1) return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top, behavior: 'smooth' });
        if (mobileMenu) mobileMenu.classList.remove('open');
      }
    });
  });

  // ===== Live countdown for offer (simulate) =====
  const counter = document.querySelector('[data-counter]');
  if (counter) {
    let n = parseInt(counter.dataset.counter, 10) || 7;
    counter.querySelector('.num').textContent = n;
  }

  // ===== Slot counter chậm rãi (FOMO) =====
  // Khi user cuộn đến slot-counter, đếm ngược từ start → end với delay dài
  const slotCounters = document.querySelectorAll('.slot-counter[data-countdown-start]');
  if (slotCounters.length && 'IntersectionObserver' in window) {
    const slotObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !entry.target.dataset.slotRan) {
          entry.target.dataset.slotRan = 'true';
          const numEl = entry.target.querySelector('.slot-num');
          const start = parseInt(entry.target.dataset.countdownStart, 10) || 8;
          const end = parseInt(entry.target.dataset.countdownEnd, 10) || 6;
          let current = start;
          numEl.textContent = current;
          // 5 giây sau ticker giảm 1
          const tickInterval = setInterval(() => {
            if (current <= end) {
              clearInterval(tickInterval);
              return;
            }
            current -= 1;
            numEl.textContent = current;
            numEl.classList.add('tick');
            setTimeout(() => numEl.classList.remove('tick'), 700);
          }, 5500);
          slotObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    slotCounters.forEach((c) => slotObserver.observe(c));
  }

  // ===== Estimate tool (san-pham trade-in) =====
  const estimateForm = document.getElementById('estimate-tool');
  if (estimateForm) {
    estimateForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const model = estimateForm.querySelector('[name="model"]').value;
      const condition = estimateForm.querySelector('[name="condition"]').value;
      // Demo logic
      const base = {
        'iphone-15-pro-max': 22000000,
        'iphone-15-pro': 18000000,
        'iphone-14-pro-max': 15500000,
        'iphone-14-pro': 13000000,
        'iphone-13-pro-max': 12000000,
        'iphone-13': 8500000,
        'iphone-12': 6500000,
        'macbook-air-m2': 16000000,
        'macbook-pro-m3': 28000000,
        'ipad-pro-m2': 14000000
      };
      const factor = { perfect: 1, good: 0.85, normal: 0.7, low: 0.55 }[condition] || 0.7;
      const value = Math.round((base[model] || 5000000) * factor / 100000) * 100000;
      const result = document.getElementById('estimate-result');
      result.style.display = 'block';
      result.innerHTML = `
        <div style="background:#FBF9F4; border:2px solid #C9A86A; border-radius:14px; padding:24px; margin-top:20px;">
          <div style="font-size:13px; color:#5A5A66; letter-spacing:0.06em; text-transform:uppercase;">Mức ước tính</div>
          <div style="font-size:32px; font-weight:800; color:#A37D45; margin:8px 0;">
            ${value.toLocaleString('vi-VN')}đ
          </div>
          <p style="font-size:14px; color:#5A5A66;">
            Đây là mức tham khảo. Giá thu chính xác sẽ được Shop Táo báo sau khi kiểm tra trực tiếp 9 hạng mục.
          </p>
          <a href="#tu-van" class="btn btn-primary" style="margin-top:14px;">Để Mẫn báo giá chính xác →</a>
        </div>`;
    });
  }

  // ===== FAQ accordion (if exists) =====
  document.querySelectorAll('[data-faq-q]').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      item.classList.toggle('open');
    });
  });

  // ===== Update active nav based on current page =====
  const currentPath = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-main a, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === currentPath || (currentPath === '' && href === 'index.html'))) {
      link.classList.add('active');
    }
  });

  // ===== Magnetic button effect (premium hover) =====
  document.querySelectorAll('.btn-primary, .btn-lg').forEach(btn => {
    // Bỏ qua nút trong form (đã có press-down effect riêng)
    if (btn.closest('.offer-form') || btn.closest('.form-card')) return;
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  // ===== Subtle parallax for hero portrait =====
  const heroPortrait = document.querySelector('.hero-portrait');
  if (heroPortrait && window.matchMedia('(min-width: 961px)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scroll = window.scrollY;
          if (scroll < 900) {
            heroPortrait.style.transform = `translateY(${scroll * -0.08}px)`;
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ===== Cursor follow glow on dark sections (subtle) =====
  document.querySelectorAll('.section-dark, .hero, .cta-section, .story, .man-quote').forEach(sec => {
    sec.addEventListener('mousemove', (e) => {
      const rect = sec.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      sec.style.setProperty('--mouse-x', x + '%');
      sec.style.setProperty('--mouse-y', y + '%');
    });
  });

  // ===== Scroll reveal — fade in sections =====
  const revealEls = document.querySelectorAll(
    '.section .container > *, .hero-grid, .commit-card, .feature-card, .situation-card, .consequence-card, .cause-card, .review-card, .proof-stat, .process-step, .symptom-card, .day-item'
  );
  if (revealEls.length && 'IntersectionObserver' in window) {
    revealEls.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)';
    });
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }, i * 50);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  }

  // ===== Count-up animation when scrolling into view =====
  const counters = document.querySelectorAll('[data-count-to]');
  if (counters.length && 'IntersectionObserver' in window) {
    const formatNumber = (value, decimals) => {
      if (decimals > 0) {
        return value.toFixed(decimals).replace('.', ',');
      }
      // Integer with Vietnamese thousand separator (dot)
      return Math.floor(value).toLocaleString('vi-VN');
    };

    const animateCount = (el) => {
      const target = parseFloat(el.dataset.countTo);
      const suffix = el.dataset.suffix || '';
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const duration = 1800;
      const startTime = performance.now();

      // Set initial value
      el.textContent = formatNumber(0, decimals) + suffix;

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // ease-out cubic for natural deceleration
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = eased * target;
        el.textContent = formatNumber(value, decimals) + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = formatNumber(target, decimals) + suffix;
        }
      };
      requestAnimationFrame(step);
    };

    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = 'true';
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4, rootMargin: '0px 0px -50px 0px' });

    counters.forEach(c => countObserver.observe(c));
  }

})();
