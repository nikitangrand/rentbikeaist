/**
 * Electric Bike Rental Interactive Script
 */

document.addEventListener('DOMContentLoaded', function() {
    initSnowfall();
    initMobileNavigation();
    initScrollTop();
});

function initSnowfall() {
    const canvas = document.getElementById('snowCanvas');
    if (!canvas || !canvas.getContext) return;

    const motionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery && motionQuery.matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;
    let lastTime = 0;

    function createFlake(startAbove) {
        const radius = 1.4 + Math.random() * 2.6;
        return {
            x: Math.random() * width,
            y: startAbove ? -10 - Math.random() * height * 0.2 : Math.random() * height,
            r: radius,
            vy: 24 + radius * 12 + Math.random() * 14,
            vx: -8 + Math.random() * 16,
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: 0.8 + Math.random() * 1.1,
            swayAmp: 10 + Math.random() * 14,
            alpha: 0.35 + Math.random() * 0.45
        };
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = Math.min(54, Math.max(20, Math.floor(width / 25)));
        if (flakes.length < targetCount) {
            while (flakes.length < targetCount) {
                flakes.push(createFlake(false));
            }
        } else if (flakes.length > targetCount) {
            flakes.length = targetCount;
        }
    }

    function tick(now) {
        if (document.hidden) {
            lastTime = now;
            rafId = window.requestAnimationFrame(tick);
            return;
        }

        const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
        lastTime = now;

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.swayPhase += f.swaySpeed * dt;
            f.y += f.vy * dt;
            f.x += (f.vx + Math.sin(f.swayPhase) * f.swayAmp) * dt;

            if (f.y > height + 8) {
                f.y = -8;
                f.x = Math.random() * width;
            }
            if (f.x > width + 8) {
                f.x = -8;
            } else if (f.x < -8) {
                f.x = width + 8;
            }

            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, ' + Math.min(0.92, f.alpha + 0.15).toFixed(2) + ')';
            ctx.fill();
            ctx.lineWidth = 0.6;
            ctx.strokeStyle = 'rgba(186, 230, 253, ' + (f.alpha * 0.65).toFixed(2) + ')';
            ctx.stroke();
        }

        rafId = window.requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    if (motionQuery && motionQuery.addEventListener) {
        motionQuery.addEventListener('change', function(e) {
            if (e.matches && rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
                ctx.clearRect(0, 0, width, height);
            }
        });
    }
}

function initMobileNavigation() {
    const burgerBtn = document.getElementById('burgerBtn');
    const mainNav = document.getElementById('mainNav');
    const navBackdrop = document.getElementById('navBackdrop');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!burgerBtn || !mainNav) return;

    function toggleMenu(isOpen) {
        const state = typeof isOpen == 'boolean' ? isOpen : !mainNav.classList.contains('open');
        burgerBtn.classList.toggle('active', state);
        burgerBtn.setAttribute('aria-expanded', String(state));
        burgerBtn.setAttribute('aria-label', state ? 'Закрыть меню' : 'Открыть меню');
        mainNav.classList.toggle('open', state);
        if (navBackdrop) {
            navBackdrop.classList.toggle('active', state);
        }
        document.body.style.overflow = state ? 'hidden' : '';

        if (!state) {
            burgerBtn.focus();
        }
    }

    burgerBtn.addEventListener('click', function() {
        toggleMenu();
    });

    if (navBackdrop) {
        navBackdrop.addEventListener('click', function() {
            toggleMenu(false);
        });
    }

    navLinks.forEach(function(link) {
        link.addEventListener('click', function() {
            if (mainNav.classList.contains('open')) {
                toggleMenu(false);
            }
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key == 'Escape' && mainNav.classList.contains('open')) {
            toggleMenu(false);
        }
    });
}

function initScrollTop() {
    const scrollBtn = document.getElementById('scrollTopBtn');
    if (!scrollBtn) return;

    window.addEventListener('scroll', function() {
        if (window.scrollY > 350) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    }, { passive: true });

    scrollBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}
