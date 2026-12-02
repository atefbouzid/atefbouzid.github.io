/* Atef Bouzid portfolio: theme, navigation, animations, contact form */
(function () {
    'use strict';

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ---------- Theme toggle ---------- */
    var themeBtn = document.getElementById('themeToggle');
    var themeMeta = document.querySelector('meta[name="theme-color"]');

    function syncThemeMeta() {
        if (themeMeta) themeMeta.setAttribute('content', root.getAttribute('data-theme') === 'light' ? '#F6F5F1' : '#0B0D10');
    }
    syncThemeMeta();

    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            root.setAttribute('data-theme', next);
            try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
            syncThemeMeta();
        });
    }

    /* ---------- Mobile menu ---------- */
    var menuBtn = document.getElementById('menuBtn');
    var navLinksEl = document.getElementById('navLinks');

    function setMenu(open) {
        if (!menuBtn || !navLinksEl) return;
        navLinksEl.classList.toggle('open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (menuBtn) {
        menuBtn.addEventListener('click', function () {
            setMenu(!navLinksEl.classList.contains('open'));
        });
    }
    if (navLinksEl) {
        navLinksEl.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setMenu(false);
    });

    /* ---------- Active nav link ---------- */
    var navLinkEls = document.querySelectorAll('.nav-link[href^="#"]');
    var sectionEls = Array.prototype.slice.call(navLinkEls).map(function (a) {
        return document.querySelector(a.getAttribute('href'));
    }).filter(Boolean);

    if ('IntersectionObserver' in window && sectionEls.length) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var id = '#' + entry.target.id;
                navLinkEls.forEach(function (a) {
                    // The call-to-action link keeps its own style, never the underline
                    if (a.classList.contains('nav-cta')) return;
                    a.classList.toggle('active', a.getAttribute('href') === id);
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sectionEls.forEach(function (s) { spy.observe(s); });
    }

    /* ---------- Scroll reveal ---------- */
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        var revealObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    var target = entry.target;
                    target.classList.add('in');
                    revealObs.unobserve(target);
                    // Drop the stagger delay afterwards so hover effects stay instant
                    setTimeout(function () { target.style.transitionDelay = ''; }, 900);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(function (el, i) {
            // Light stagger for siblings in the same grid
            el.style.transitionDelay = (i % 3) * 70 + 'ms';
            revealObs.observe(el);
        });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------- Hero evaluation terminal ---------- */
    var term = document.getElementById('term');
    var termState = document.getElementById('termState');

    function countUp(el, duration) {
        var target = parseFloat(el.getAttribute('data-count'));
        var start = null;
        function frame(ts) {
            if (start === null) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = (target * eased).toFixed(1);
            if (p < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    }

    if (term && !reduceMotion) {
        var lines = Array.prototype.slice.call(term.querySelectorAll('.tl'));
        if (termState) termState.textContent = 'running';
        lines.forEach(function (line, i) {
            setTimeout(function () {
                line.classList.add('on');
                var counter = line.querySelector('[data-count]');
                if (counter) countUp(counter, 1200);
                if (i === lines.length - 1 && termState) {
                    setTimeout(function () { termState.textContent = 'complete'; }, 1200);
                }
            }, 500 + i * 420);
        });
    } else if (term) {
        term.querySelectorAll('.tl').forEach(function (l) { l.classList.add('on'); });
    }

    /* ---------- Pointer effects (desktop only) ---------- */
    if (finePointer && !reduceMotion) {
        var ticking = false;
        document.addEventListener('mousemove', function (e) {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(function () {
                root.style.setProperty('--mx', e.clientX + 'px');
                root.style.setProperty('--my', e.clientY + 'px');
                ticking = false;
            });
        }, { passive: true });

        document.querySelectorAll('.card').forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                var r = card.getBoundingClientRect();
                card.style.setProperty('--x', (e.clientX - r.left) + 'px');
                card.style.setProperty('--y', (e.clientY - r.top) + 'px');
            });
        });
    }

    /* ---------- Live Paris time in the availability badge ---------- */
    var parisEl = document.getElementById('parisTime');
    function updateParisTime() {
        if (!parisEl) return;
        try {
            var t = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' });
            // Atef's own clock, shown without naming the city: "· 14:32 for me"
            parisEl.textContent = '· ' + t + ' for me';
        } catch (e) {
            parisEl.textContent = ''; // Time zones unsupported: badge still reads "Available for work · Paris & remote"
        }
    }
    updateParisTime();
    setInterval(updateParisTime, 30000);

    /* ---------- Footer year ---------- */
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- Contact form (EmailJS) ---------- */
    var CONTACT_EMAIL = 'aatefbouzid@gmail.com';
    var form = document.getElementById('contactForm');
    var statusEl = document.getElementById('form-status');

    function setStatus(kind, text) {
        statusEl.className = 'form-status ' + kind;
        statusEl.textContent = text;
    }

    var emailReady = typeof emailjs !== 'undefined' &&
        typeof EMAILJS_CONFIG !== 'undefined' &&
        EMAILJS_CONFIG.PUBLIC_KEY && EMAILJS_CONFIG.SERVICE_ID && EMAILJS_CONFIG.TEMPLATE_ID;

    if (emailReady) emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            if (!emailReady) {
                setStatus('error', 'The form is unavailable right now. Please email me directly at ' + CONTACT_EMAIL + '.');
                return;
            }

            var button = form.querySelector('button[type="submit"]');
            button.disabled = true;
            setStatus('sending', 'Sending message...');

            emailjs.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, {
                from_name: form.elements.from_name.value,
                from_email: form.elements.from_email.value,
                subject: form.elements.subject.value,
                message: form.elements.message.value,
                to_email: CONTACT_EMAIL
            }).then(function () {
                setStatus('success', 'Message sent. I will get back to you soon.');
                form.reset();
            }).catch(function (err) {
                console.error('EmailJS error:', err);
                setStatus('error', 'Sending failed. Please try again or email me at ' + CONTACT_EMAIL + '.');
            }).then(function () {
                button.disabled = false;
            });
        });
    }
})();
