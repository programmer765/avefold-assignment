"use strict";
const toggle = document.querySelector('main > button[aria-pressed]');
function setDark(enabled) {
    document.body.classList.toggle('dark', enabled);
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Switch to light mode' : 'Switch to dark mode';
}
let theme = matchMedia('(prefers-color-scheme: dark)').matches;
try {
    const saved = localStorage.getItem('profile-dark');
    if (saved !== null)
        theme = saved === 'true';
}
catch { }
setDark(theme);
function switchTheme() {
    theme = !theme;
    setDark(theme);
    try {
        localStorage.setItem('profile-dark', String(theme));
    }
    catch { }
}
toggle.addEventListener('click', () => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        switchTheme();
        return;
    }
    const rect = toggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    // Reach the farthest viewport corner, even when the card is off-center.
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const style = document.documentElement.style;
    style.setProperty('--origin', `${x}px ${y}px`);
    style.setProperty('--radius', `${Math.ceil(radius)}px`);
    document.startViewTransition(switchTheme);
});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const card = document.querySelector('main');
function resetTilt() {
    card.classList.remove("tilting");
    card.style.transform = '';
}
card.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== "mouse")
        return;
    card.classList.add("tilting");
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    card.style.setProperty('--x', x * 100 + '%');
    card.style.setProperty('--y', y * 100 + '%');
    card.style.transform = `perspective(1400px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 7}deg)`;
});
card.addEventListener('pointerleave', resetTilt);
window.addEventListener('blur', resetTilt);
function startField(canvas, ctx) {
    let x = -500, y = -500, last = 0, request = 0;
    let points = [];
    function resize() {
        const scale = Math.min(devicePixelRatio, 2);
        canvas.width = innerWidth * scale;
        canvas.height = innerHeight * scale;
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        const count = Math.min(180, Math.ceil(innerWidth * innerHeight / 7800));
        points = Array.from({ length: count }, () => ({
            x: Math.random() * innerWidth, y: Math.random() * innerHeight, phase: Math.random() * Math.PI * 2,
            dx: 0, dy: 0, glow: 0
        }));
    }
    function draw(now) {
        request = requestAnimationFrame(draw);
        if (now - last < 32)
            return;
        const ease = 1 - Math.exp(-(now - last) / 135);
        last = now;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        ctx.strokeStyle = ctx.fillStyle = theme ? '#83e6db' : '#064953';
        const dots = points.map(p => {
            const a = p.x + 18 * Math.sin(now / 4300 + p.phase);
            const b = p.y + 16 * Math.cos(now / 5300 + p.phase);
            // Ease each dot back to its own drifting position after the cursor passes.
            const strength = Math.max(0, 1 - Math.hypot(x - a, y - b) / 270);
            p.dx += ((x - a) * strength * .6 - p.dx) * ease;
            p.dy += ((y - b) * strength * .6 - p.dy) * ease;
            p.glow += (strength - p.glow) * ease;
            return { a: a + p.dx, b: b + p.dy, pull: p.glow };
        });
        dots.forEach(({ a, b, pull }, i) => {
            ctx.globalAlpha = Math.min(1, (theme ? .32 : .64) + pull * .65);
            ctx.beginPath();
            ctx.arc(a, b, 1.5 + pull * 1.8, 0, Math.PI * 2);
            ctx.fill();
            for (let j = 0; j < i; j++) {
                const other = dots[j];
                const dx = other.a - a, dy = other.b - b;
                if (Math.abs(dx) > 175 || Math.abs(dy) > 175)
                    continue;
                const glow = (pull + other.pull) / 2;
                const reach = 145 + 30 * glow;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance > reach)
                    continue;
                ctx.globalAlpha = ((theme ? .21 : .46) + glow * .44) * (1 - distance / reach);
                ctx.beginPath();
                ctx.moveTo(a, b);
                ctx.lineTo(other.a, other.b);
                ctx.stroke();
            }
        });
    }
    function update() {
        cancelAnimationFrame(request);
        resetTilt();
        resize();
        if (!reduced.matches && !document.hidden)
            request = requestAnimationFrame(draw);
    }
    window.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
    function release() { x = y = -500; }
    document.addEventListener('pointerleave', release);
    window.addEventListener('blur', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('pointerup', e => { if (e.pointerType === 'touch')
        release(); });
    window.addEventListener('resize', resize);
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    update();
}
const field = document.querySelector('#field');
const context = field.getContext('2d');
if (context)
    startField(field, context);
const palette = document.querySelector('#palette');
const launcher = document.querySelector('#commands');
const query = document.querySelector('#query');
const results = document.querySelector('#results');
const emptyState = document.querySelector('#empty');
const links = Array.from(card.querySelectorAll('nav a'));
const contactLinks = links.filter(link => !link.closest('.profiles')).reverse();
const actions = [...contactLinks, ...links.filter(link => link.closest('.profiles')), toggle];
let selected = -1;
function selectResult(index, scroll = true) {
    const items = results.children;
    if (!items.length)
        return;
    items[selected]?.setAttribute('aria-selected', 'false');
    selected = (index + items.length) % items.length;
    const item = items[selected];
    item.setAttribute('aria-selected', 'true');
    query.setAttribute('aria-activedescendant', item.id);
    if (scroll)
        item.scrollIntoView({ block: 'nearest' });
}
function filterCommands() {
    const words = query.value.trim().toLowerCase().split(/\s+/);
    results.replaceChildren();
    query.removeAttribute('aria-activedescendant');
    selected = -1;
    actions.forEach((action, index) => {
        const label = action === toggle ? toggle.title :
            action.title.startsWith('mailto:') || action.title.includes('@') ? 'Email Aviprit' :
                action.title || action.textContent.trim();
        const keywords = action === toggle ? 'theme light dark mode' : 'open visit ' + action.title;
        const search = (label + ' ' + keywords).toLowerCase();
        if (!words.every(word => search.includes(word)))
            return;
        const item = document.createElement('div');
        item.id = 'command-' + index;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', 'false');
        item.append(action.querySelector('svg').cloneNode(true), label);
        item.addEventListener('pointermove', e => {
            if (e.pointerType === 'mouse')
                selectResult(Array.from(results.children).indexOf(item), false);
        });
        item.addEventListener('click', () => {
            palette.close();
            action.click();
        });
        results.append(item);
    });
    emptyState.hidden = results.childElementCount > 0;
    results.scrollTop = 0;
    selectResult(0);
}
function openPalette() {
    resetTilt();
    query.value = '';
    palette.showModal();
    filterCommands();
    query.focus();
}
launcher.addEventListener('click', openPalette);
document.querySelector('#dismiss').addEventListener('click', () => palette.close());
palette.addEventListener('click', e => {
    if (e.target !== palette)
        return;
    const r = palette.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        palette.close();
});
query.addEventListener('input', filterCommands);
query.addEventListener('keydown', e => {
    if (e.isComposing)
        return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        selectResult(selected + (e.key === 'ArrowDown' ? 1 : -1));
    }
    else if (e.key === 'Enter') {
        e.preventDefault();
        results.querySelector('[aria-selected=true]')?.click();
    }
});
document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!e.repeat)
            palette.open ? palette.close() : openPalette();
    }
});
