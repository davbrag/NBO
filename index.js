document.body.classList.add('js-enabled');

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const canvas = document.querySelector('.starfield');
const context = canvas.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let stars = [];
let width = 0;
let height = 0;
let pointer = { x: -1000, y: -1000 };
let animationFrame;

function resizeStarfield() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(110, Math.round(width * height / 12500)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.25 + 0.35,
        phase: Math.random() * Math.PI * 2
    }));
    drawStarfield(0);
}

function drawStarfield(time) {
    context.clearRect(0, 0, width, height);
    stars.forEach((star) => {
        const distance = Math.hypot(pointer.x - star.x, pointer.y - star.y);
        const proximity = Math.max(0, 1 - distance / 145);
        const shimmer = reducedMotion.matches ? 0.62 : 0.4 + (Math.sin(time / 900 + star.phase) + 1) * 0.2;
        const opacity = Math.min(0.95, shimmer + proximity * 0.5);

        context.beginPath();
        context.arc(star.x, star.y, star.radius + proximity * 1.5, 0, Math.PI * 2);
        context.fillStyle = `rgba(214, 228, 255, ${opacity})`;
        context.fill();
    });

    if (!reducedMotion.matches) {
        animationFrame = window.requestAnimationFrame(drawStarfield);
    }
}

window.addEventListener('pointermove', (event) => {
    pointer = { x: event.clientX, y: event.clientY };
}, { passive: true });

window.addEventListener('pointerleave', () => {
    pointer = { x: -1000, y: -1000 };
});

window.addEventListener('resize', () => {
    window.cancelAnimationFrame(animationFrame);
    resizeStarfield();
});

reducedMotion.addEventListener('change', () => {
    window.cancelAnimationFrame(animationFrame);
    drawStarfield(0);
});

resizeStarfield();

document.getElementById("stars").innerHTML=
'<i class="fa-solid fa-star"></i>'.repeat(5);
