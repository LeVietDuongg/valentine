// ==================== GLOBALS ====================
let spinsLeft = 3;
let currentRotation = 0;
let wonCoupons = [];
let isSpinning = false;
let noClickCount = 0;

const segments = [
    { label: 'Ôm miễn phí', color: '#fff0f3', textColor: '#e91e63', icon: '🤗' },
    { label: 'Thử lại :(', color: '#b71c1c', textColor: '#ffffff', icon: '😢' },
    { label: 'Hôn miễn phí', color: '#fff0f3', textColor: '#e91e63', icon: '😘' },
    { label: 'Thử lại :(', color: '#b71c1c', textColor: '#ffffff', icon: '😢' },
    { label: 'Âu yếm miễn phí', color: '#fff0f3', textColor: '#e91e63', icon: '🥰' },
    { label: 'Thử lại :(', color: '#b71c1c', textColor: '#ffffff', icon: '😢' },
];

const couponIcons = {
    'Ôm miễn phí': '💕',
    'Hôn miễn phí': '💋',
    'Âu yếm miễn phí': '💗',
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    createFloatingHearts();
    createDreamyParticles();
    drawWheel();
    initSecurity();

    // Auto-advance from splash screen
    setTimeout(() => {
        switchScreen('screen-splash', 'screen-question');
    }, 3000);
});

// ==================== SECURITY ====================
function initSecurity() {
    // Block right-click everywhere
    document.addEventListener('contextmenu', (e) => e.preventDefault());

    // Block drag
    document.addEventListener('dragstart', (e) => e.preventDefault());

    // Block keyboard shortcuts for save/copy
    document.addEventListener('keydown', (e) => {
        // Ctrl+S, Ctrl+U (view source), Ctrl+Shift+I (devtools)
        if (e.ctrlKey && (e.key === 's' || e.key === 'u' || e.key === 'S' || e.key === 'U')) {
            e.preventDefault();
        }
        // F12 devtools
        if (e.key === 'F12') {
            e.preventDefault();
        }
    });

    // Block long-press on mobile (for image save)
    document.addEventListener('touchstart', (e) => {
        if (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO') {
            e.target.style.pointerEvents = 'none';
            setTimeout(() => { e.target.style.pointerEvents = ''; }, 300);
        }
    }, { passive: false });
}

// ==================== FLOATING HEARTS ====================
function createFloatingHearts() {
    const container = document.getElementById('hearts-container');
    const hearts = ['💕', '💖', '💗', '💓', '💝', '❤️', '🩷', '♥️'];

    function addHeart() {
        const heart = document.createElement('div');
        heart.className = 'floating-heart';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = Math.random() * 100 + '%';
        heart.style.fontSize = (12 + Math.random() * 20) + 'px';
        heart.style.animationDuration = (8 + Math.random() * 12) + 's';
        heart.style.animationDelay = Math.random() * 2 + 's';
        container.appendChild(heart);

        setTimeout(() => heart.remove(), 22000);
    }

    for (let i = 0; i < 15; i++) {
        setTimeout(addHeart, i * 300);
    }

    setInterval(addHeart, 1500);
}

// ==================== DREAMY PARTICLES ====================
function createDreamyParticles() {
    const container = document.getElementById('particles-container');

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = 20 + Math.random() * 80;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDuration = (4 + Math.random() * 8) + 's';
        particle.style.animationDelay = Math.random() * 5 + 's';
        container.appendChild(particle);
    }
}

// ==================== SCREEN MANAGEMENT ====================
function switchScreen(fromId, toId) {
    const fromScreen = document.getElementById(fromId);
    const toScreen = document.getElementById(toId);

    fromScreen.classList.add('screen-exit');

    setTimeout(() => {
        fromScreen.classList.remove('active', 'screen-exit');
        toScreen.classList.add('active');

        toScreen.scrollTop = 0;
        const scrollWrapper = toScreen.querySelector('.letter-scroll-wrapper');
        if (scrollWrapper) scrollWrapper.scrollTop = 0;

        if (toId === 'screen-letter') {
            triggerLetterAnimation();
        }
    }, 400);
}

function triggerLetterAnimation() {
    const letterContent = document.getElementById('letterContent');
    if (!letterContent) return;

    letterContent.classList.remove('letter-revealed');
    void letterContent.offsetWidth;

    setTimeout(() => {
        letterContent.classList.add('letter-revealed');
    }, 100);
}

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
    createConfettiInElement(modal.querySelector('.modal-card'));
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
}

// ==================== QUESTION HANDLERS ====================
function handleYes() {
    createHeartBurst();
    switchScreen('screen-question', 'screen-yes');
    createConfettiInElement(document.querySelector('#screen-yes .modal-card'));
}

function handleNo() {
    noClickCount++;

    const btnNo = document.getElementById('btn-no');
    const btnYes = document.getElementById('btn-yes');

    if (noClickCount < 5) {
        const scale = Math.max(0.3, 1 - noClickCount * 0.15);
        const yesScale = 1 + noClickCount * 0.1;
        btnYes.style.transform = `scale(${yesScale})`;

        const randomX = (Math.random() - 0.5) * 100;
        const randomY = (Math.random() - 0.5) * 30;
        btnNo.style.transform = `scale(${scale}) translate(${randomX}px, ${randomY}px)`;
        btnNo.style.opacity = scale;
    } else {
        switchScreen('screen-question', 'screen-no');
    }
}

function handleYesFromNo() {
    createHeartBurst();
    switchScreen('screen-no', 'screen-no-yes');
    createConfettiInElement(document.querySelector('#screen-no-yes .modal-card'));
}

function goToSpinWheel() {
    const currentActive = document.querySelector('.screen.active');
    switchScreen(currentActive.id, 'screen-spin');
}

// ==================== SPIN WHEEL ====================
function drawWheel() {
    const canvas = document.getElementById('wheelCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - 5;
    const segmentAngle = (2 * Math.PI) / segments.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    segments.forEach((seg, i) => {
        const startAngle = i * segmentAngle;
        const endAngle = startAngle + segmentAngle;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();

        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        if (seg.color === '#b71c1c') {
            gradient.addColorStop(0, '#c62828');
            gradient.addColorStop(1, '#7f0000');
        } else {
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(1, '#fff0f3');
        }
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.strokeStyle = '#f8bbd0';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + segmentAngle / 2);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = seg.textColor;

        const textRadius = radius * 0.62;
        const words = seg.label.split(' ');

        if (words.length > 1) {
            ctx.font = 'bold 13px Quicksand';
            words.forEach((word, wi) => {
                const offset = (wi - (words.length - 1) / 2) * 16;
                ctx.fillText(word, textRadius, offset);
            });
        } else {
            ctx.font = 'bold 14px Quicksand';
            ctx.fillText(seg.label, textRadius, 0);
        }

        ctx.restore();
    });
}

function spinWheel() {
    if (isSpinning || spinsLeft <= 0) return;

    isSpinning = true;
    const btnSpin = document.getElementById('btn-spin');
    btnSpin.disabled = true;

    let winIndex;
    const prizeIndices = [0, 2, 4];
    const availablePrizes = prizeIndices.filter(idx =>
        !wonCoupons.includes(segments[idx].label)
    );

    if (availablePrizes.length > 0) {
        winIndex = availablePrizes[Math.floor(Math.random() * availablePrizes.length)];
    } else {
        winIndex = prizeIndices[Math.floor(Math.random() * prizeIndices.length)];
    }

    const segmentAngle = 360 / segments.length;
    const targetAngle = 360 - (winIndex * segmentAngle + segmentAngle / 2);
    const extraSpins = 5 + Math.floor(Math.random() * 3);
    const totalRotation = extraSpins * 360 + targetAngle;

    const canvas = document.getElementById('wheelCanvas');
    currentRotation += totalRotation;
    canvas.style.transform = `rotate(${currentRotation}deg)`;

    setTimeout(() => {
        spinsLeft--;
        const prize = segments[winIndex].label;

        if (!wonCoupons.includes(prize)) {
            wonCoupons.push(prize);
        }

        updateSpinSubtitle();

        const resultText = document.getElementById('spin-result-text');
        resultText.textContent = `Bạn đã nhận được ${prize}!`;
        showModal('modal-spin-result');

        isSpinning = false;
        btnSpin.disabled = false;
    }, 4500);
}

function updateSpinSubtitle() {
    const subtitle = document.getElementById('spin-subtitle');
    const btnSpin = document.getElementById('btn-spin');

    if (spinsLeft === 3) {
        subtitle.textContent = 'Bạn có 3 lượt quay! Tin vào linh cảm nhé!';
    } else if (spinsLeft === 2) {
        subtitle.textContent = 'Bạn còn 2 lượt quay!';
    } else if (spinsLeft === 1) {
        subtitle.textContent = 'Bạn còn 1 lượt quay! Cố lên nào!';
        btnSpin.style.background = 'linear-gradient(135deg, #f06292 0%, #ec407a 100%)';
    } else {
        subtitle.textContent = 'Hết lượt quay rồi!';
        btnSpin.disabled = true;
    }
}

function closeSpinResult() {
    hideModal('modal-spin-result');

    if (spinsLeft <= 0) {
        setTimeout(() => {
            const couponsText = document.getElementById('coupons-won-text');
            couponsText.textContent = `Bạn đã nhận được ${wonCoupons.length} phiếu quà!`;
            showModal('modal-all-coupons');
        }, 500);
    }
}

function goToCoupons() {
    hideModal('modal-all-coupons');
    setTimeout(() => {
        renderCoupons();
        switchScreen('screen-spin', 'screen-coupons');
    }, 300);
}

// ==================== COUPONS ====================
function renderCoupons() {
    const list = document.getElementById('coupon-list');
    list.innerHTML = '';

    wonCoupons.forEach((coupon, i) => {
        const card = document.createElement('div');
        card.className = 'coupon-card';
        card.style.animationDelay = `${i * 0.15}s`;

        const icon = couponIcons[coupon] || '🎁';

        card.innerHTML = `
            <div class="coupon-icon">${icon}</div>
            <div class="coupon-info">
                <h3>${coupon}</h3>
                <p>Có hiệu lực đến 31 tháng 12, 2099</p>
            </div>
        `;
        list.appendChild(card);
    });
}

// ==================== LETTER / ENVELOPE ====================
function goToLetter() {
    switchScreen('screen-coupons', 'screen-envelope');
}

function openEnvelope() {
    const envelope = document.getElementById('envelope3d');
    envelope.classList.add('opened');

    setTimeout(() => {
        switchScreen('screen-envelope', 'screen-letter');
    }, 1000);
}

function goBack(screenId) {
    const currentActive = document.querySelector('.screen.active');
    switchScreen(currentActive.id, screenId);
}

// ==================== VIDEO ====================
function toggleVideoPlay() {
    const video = document.getElementById('memoryVideo');
    if (!video) return;

    if (video.paused) {
        video.play().catch(() => {});
    } else {
        video.pause();
    }
}

// ==================== REPLAY ====================
function replay() {
    spinsLeft = 3;
    currentRotation = 0;
    wonCoupons = [];
    isSpinning = false;
    noClickCount = 0;

    const canvas = document.getElementById('wheelCanvas');
    canvas.style.transition = 'none';
    canvas.style.transform = 'rotate(0deg)';
    setTimeout(() => {
        canvas.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
    }, 100);

    const btnNo = document.getElementById('btn-no');
    const btnYes = document.getElementById('btn-yes');
    btnNo.style.transform = '';
    btnNo.style.opacity = '';
    btnYes.style.transform = '';

    const btnSpin = document.getElementById('btn-spin');
    btnSpin.disabled = false;
    btnSpin.style.background = '';

    updateSpinSubtitle();

    const envelope = document.getElementById('envelope3d');
    envelope.classList.remove('opened');

    // Pause video if playing
    const video = document.getElementById('memoryVideo');
    if (video) video.pause();

    const currentActive = document.querySelector('.screen.active');
    switchScreen(currentActive.id, 'screen-splash');

    setTimeout(() => {
        switchScreen('screen-splash', 'screen-question');
    }, 2000);
}

// ==================== EFFECTS ====================
function createHeartBurst() {
    const hearts = ['💕', '💖', '💗', '💓', '💝', '❤️', '✨', '🌟'];

    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.style.cssText = `
                position: fixed;
                left: ${50 + (Math.random() - 0.5) * 30}%;
                top: ${50 + (Math.random() - 0.5) * 30}%;
                font-size: ${20 + Math.random() * 30}px;
                pointer-events: none;
                z-index: 1000;
                animation: heartBurstAnim ${1 + Math.random()}s ease-out forwards;
            `;
            heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            document.body.appendChild(heart);

            setTimeout(() => heart.remove(), 2000);
        }, i * 50);
    }

    if (!document.getElementById('heartBurstStyle')) {
        const style = document.createElement('style');
        style.id = 'heartBurstStyle';
        style.textContent = `
            @keyframes heartBurstAnim {
                0% { transform: scale(0) translate(0, 0) rotate(0deg); opacity: 1; }
                100% {
                    transform: scale(1.5) translate(${(Math.random()-0.5)*200}px, ${-100-Math.random()*200}px) rotate(${Math.random()*360}deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function createConfettiInElement(element) {
    if (!element) return;

    const colors = ['#f48fb1', '#e91e63', '#f06292', '#fce4ec', '#ffd54f', '#ff8a80', '#ea80fc'];

    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.animationDuration = (1.5 + Math.random()) + 's';
        confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

        const shapes = ['50%', '2px', '0'];
        confetti.style.borderRadius = shapes[Math.floor(Math.random() * shapes.length)];
        confetti.style.width = (6 + Math.random() * 8) + 'px';
        confetti.style.height = (6 + Math.random() * 8) + 'px';

        element.appendChild(confetti);

        setTimeout(() => confetti.remove(), 3000);
    }
}

// ==================== TOUCH SPARKLE EFFECT ====================
document.addEventListener('click', (e) => {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.textContent = ['✨', '💫', '⭐', '💖'][Math.floor(Math.random() * 4)];
    sparkle.style.left = e.clientX + 'px';
    sparkle.style.top = e.clientY + 'px';
    sparkle.style.fontSize = (16 + Math.random() * 16) + 'px';
    sparkle.style.zIndex = '9999';
    document.body.appendChild(sparkle);

    setTimeout(() => sparkle.remove(), 600);
});
