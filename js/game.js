const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Scale font sizes relative to 390px design base (iPhone 14 width)
function fs(base) {
    return Math.round(base * Math.min(1.15, canvas.width / 390));
}

let compliments = ['You are amazing. Try again!'];
let currentCompliment = '';

fetch('data/compliments.json')
    .then(r => r.json())
    .then(data => { compliments = data; })
    .catch(() => {});

function pickCompliment() {
    currentCompliment = compliments[Math.floor(Math.random() * compliments.length)];
}

// Wraps text onto multiple lines, returns number of lines drawn
function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    const lines = [];
    for (const word of words) {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = word;
        } else {
            line = test;
        }
    }
    if (line) lines.push(line);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
    return lines.length;
}

function resize() {
    canvas.width = Math.min(window.innerWidth, 480);
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const ANIMALS = [
    { emoji: '🦋', weight: 'light', size: 34, r: 13, speedMult: 0.38, color: '#88ddff' },
    { emoji: '🐦', weight: 'light', size: 32, r: 12, speedMult: 0.43, color: '#88ddff' },
    { emoji: '🐤', weight: 'light', size: 32, r: 12, speedMult: 0.49, color: '#aaeeff' },
    { emoji: '🐇', weight: 'light', size: 36, r: 14, speedMult: 0.55, color: '#88ddff' },
    { emoji: '🕊️', weight: 'light', size: 34, r: 13, speedMult: 0.45, color: '#aaeeff' },
    { emoji: '🐱', weight: 'light', size: 34, r: 13, speedMult: 0.52, color: '#88ddff' },
    { emoji: '🐭', weight: 'light', size: 30, r: 11, speedMult: 0.40, color: '#aaeeff' },
    { emoji: '🐹', weight: 'light', size: 30, r: 11, speedMult: 0.44, color: '#88ddff' },
    { emoji: '🦜', weight: 'light', size: 34, r: 13, speedMult: 0.47, color: '#aaeeff' },
    { emoji: '🐝', weight: 'light', size: 30, r: 11, speedMult: 0.42, color: '#88ddff' },
    { emoji: '🐘', weight: 'heavy', size: 58, r: 24, speedMult: 1.90, color: '#ff6644' },
    { emoji: '🦛', weight: 'heavy', size: 54, r: 22, speedMult: 1.70, color: '#ff5533' },
    { emoji: '🦏', weight: 'heavy', size: 52, r: 21, speedMult: 1.55, color: '#ff7755' },
    { emoji: '🐻', weight: 'heavy', size: 50, r: 20, speedMult: 1.45, color: '#ff8844' },
    { emoji: '🦍', weight: 'heavy', size: 50, r: 20, speedMult: 1.35, color: '#ff9944' },
    { emoji: '🐊', weight: 'heavy', size: 52, r: 21, speedMult: 1.60, color: '#ff6644' },
    { emoji: '🦬', weight: 'heavy', size: 54, r: 22, speedMult: 1.50, color: '#ff5533' },
    { emoji: '🐂', weight: 'heavy', size: 50, r: 20, speedMult: 1.40, color: '#ff7755' },
    { emoji: '🐋', weight: 'heavy', size: 62, r: 26, speedMult: 1.80, color: '#ff4422' },
    { emoji: '🦣', weight: 'heavy', size: 60, r: 25, speedMult: 1.75, color: '#ff5533' },
];

const BOSS_ANIMALS = [
    { emoji: '🐘', weight: 'boss', size: 114, r: 50, color: '#ff1100' },
    { emoji: '🐋', weight: 'boss', size: 120, r: 53, color: '#ff1100' },
    { emoji: '🦣', weight: 'boss', size: 116, r: 51, color: '#ff1100' },
    { emoji: '🦛', weight: 'boss', size: 112, r: 49, color: '#ff1100' },
    { emoji: '🦍', weight: 'boss', size: 112, r: 49, color: '#ff1100' },
];

const POWERUPS_DEF = [
    { emoji: '⭐', type: 'star',   label: 'SCORE ×2', duration: 6, color: '#ffd700', size: 38 },
    { emoji: '🛡️', type: 'shield', label: 'SHIELD',   duration: 10, color: '#4499ff', size: 38 },
    { emoji: '❄️', type: 'freeze', label: 'FREEZE',   duration: 5, color: '#88eeff', size: 38 },
    { emoji: '💥', type: 'blast',  label: 'BLAST',    duration: 0, color: '#ffaa33', size: 38 },
];

// --- Seasons ---
const SEASONS = [
    { name: 'Night', icon: '🌙' },
];

let season = SEASONS[0];
let seasonLabel = 0;
let stars = [];

function pickSeason() {
    season = SEASONS[Math.floor(Math.random() * SEASONS.length)];
    seasonLabel = 2.2;
    stars = [];

    if (season.name === 'Night') {
        for (let i = 0; i < 65; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height * 0.6,
                r: 0.5 + Math.random() * 1.3,
                twinkle: Math.random() * Math.PI * 2,
            });
        }
    }
}

function updateSeason(dt) {
    if (seasonLabel > 0) seasonLabel = Math.max(0, seasonLabel - dt);
    if (season.name === 'Night') {
        stars.forEach(s => { s.twinkle += dt * 1.4; });
    }
}

function drawSeason() {
    const w = canvas.width;
    const h = canvas.height;

    if (season.name === 'Night') {
        // Deep blue-black sky gradient
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#04040f');
        sky.addColorStop(1, '#0a0814');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Twinkling stars
        ctx.save();
        stars.forEach(s => {
            const alpha = 0.35 + 0.45 * Math.sin(s.twinkle);
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,220,${alpha})`;
            ctx.fill();
        });
        ctx.restore();

        // Faint moon glow top-right
        const moon = ctx.createRadialGradient(w * 0.78, h * 0.10, 4, w * 0.78, h * 0.10, 70);
        moon.addColorStop(0, 'rgba(200,200,255,0.10)');
        moon.addColorStop(1, 'rgba(200,200,255,0)');
        ctx.fillStyle = moon;
        ctx.fillRect(0, 0, w, h);
    }

}

function drawSeasonLabel() {
    if (seasonLabel <= 0) return;
    const alpha = Math.min(1, seasonLabel * 2) * Math.min(1, (2.2 - seasonLabel) * 3);
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `${fs(18)}px Courier New`;
    ctx.fillText(`${season.icon}  ${season.name.toUpperCase()}`, canvas.width / 2, canvas.height * 0.15);
    ctx.restore();
}

let state = 'start';
let score = 0;
let highScore = parseInt(localStorage.getItem('dodgeHighScore') || '0');
let lastTime = 0;
let elapsed = 0;
let lives = 3;
let invincible = 0;
let hitFlash = 0;
let bossTimer = 0;
let bossAnnounce = 0;
let startFade = 0;
const BOSS_INTERVAL = 30;

const player = { x: 0, y: 0, targetX: 0, targetY: 0, r: 18, trail: [] };

let obstacles = [];
let fallingPowerups = [];
let spawnTimer = 0;
let spawnInterval = 1200;
let baseSpeed = 150;
let spawnCount = 0;
let particles = [];

const powers = { shield: 0, star: 0, freeze: 0 };
let powerupSpawnTimer = 0;
const POWERUP_INTERVAL = 9000;

const shake = { x: 0, y: 0, intensity: 0, duration: 0, maxDuration: 1 };

function triggerShake(intensity, duration) {
    shake.intensity = intensity;
    shake.duration = duration;
    shake.maxDuration = duration;
}

function initPlayer() {
    player.x = canvas.width / 2;
    player.y = canvas.height * 0.75;
    player.targetX = player.x;
    player.targetY = player.y;
    player.trail = [];
}

function spawnObstacle() {
    const def = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    const margin = def.r + 10;
    spawnCount++;
    let x;
    if (spawnCount % 3 === 0) {
        x = player.x + (Math.random() - 0.5) * 70;
        x = Math.max(margin, Math.min(canvas.width - margin, x));
    } else {
        x = margin + Math.random() * (canvas.width - margin * 2);
    }
    const homing = def.weight === 'heavy' && Math.random() < 0.3 ? 0.9 : 0;
    obstacles.push({
        ...def,
        x, y: -def.size,
        speed: baseSpeed * def.speedMult * (0.9 + Math.random() * 0.2),
        wobble: Math.random() * Math.PI * 2,
        wobbleAmp: def.weight === 'light' ? 0.6 + Math.random() * 0.8 : 0,
        homing,
    });
}

function spawnBoss() {
    const def = BOSS_ANIMALS[Math.floor(Math.random() * BOSS_ANIMALS.length)];
    const margin = def.r + 10;
    const x = margin + Math.random() * (canvas.width - margin * 2);
    obstacles.push({
        ...def,
        x, y: -def.size,
        speed: (baseSpeed * 0.65),
        wobble: 0,
        wobbleAmp: 0,
    });
    bossAnnounce = 2.5;
}

function spawnPowerup() {
    const def = POWERUPS_DEF[Math.floor(Math.random() * POWERUPS_DEF.length)];
    const margin = 24;
    const x = margin + Math.random() * (canvas.width - margin * 2);
    fallingPowerups.push({
        ...def,
        x, y: -50,
        speed: 100 + Math.random() * 30,
        phase: Math.random() * Math.PI * 2,
    });
}

function applyPowerup(pu) {
    if (pu.type === 'blast') {
        obstacles.forEach(obs => spawnParticles(obs.x, obs.y, obs.color));
        obstacles = [];
        triggerShake(8, 0.3);
    } else {
        powers[pu.type] = pu.duration;
    }
    spawnParticles(pu.x, pu.y, pu.color);
}

function spawnParticles(x, y, color) {
    for (let i = 0; i < 22; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 1 + Math.random() * 5;
        particles.push({
            x, y,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            r: 2 + Math.random() * 4,
            life: 1,
            decay: 0.02 + Math.random() * 0.03,
            color,
        });
    }
}

function checkCollision(obs) {
    const dx = player.x - obs.x;
    const dy = player.y - obs.y;
    return Math.sqrt(dx * dx + dy * dy) < player.r + obs.r - 4;
}

function checkPickup(pu) {
    const dx = player.x - pu.x;
    const dy = player.y - pu.y;
    return Math.sqrt(dx * dx + dy * dy) < player.r + 20;
}

// --- Draw ---

function drawPlayer() {
    if (powers.shield > 0) {
        const pulse = 0.6 + 0.4 * Math.sin(Date.now() / 120);
        ctx.save();
        ctx.shadowBlur = 28;
        ctx.shadowColor = '#4499ff';
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.r + 10, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(68,153,255,${pulse})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
    }

    if (invincible > 0 && Math.floor(invincible * 8) % 2 === 0) return;

    player.trail.forEach((t, i) => {
        const alpha = (i / player.trail.length) * 0.25;
        ctx.beginPath();
        ctx.arc(t.x, t.y, player.r * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(100,200,255,${alpha})`;
        ctx.fill();
    });

    ctx.save();
    const isGold = powers.star > 0;
    ctx.shadowBlur = isGold ? 30 : 20;
    ctx.shadowColor = isGold ? '#ffd700' : '#64c8ff';
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fillStyle = isGold ? '#fff8aa' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = isGold ? '#ffd700' : '#64c8ff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
}

function drawObstacle(obs) {
    ctx.save();

    if (obs.weight === 'boss') {
        const pulse = 0.55 + 0.45 * Math.sin(Date.now() / 200);
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, obs.r + 8, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,17,0,${pulse})`;
        ctx.lineWidth = 4;
        ctx.shadowBlur = 26;
        ctx.shadowColor = '#ff1100';
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    // Dark backing so emoji is always readable against any sky
    ctx.beginPath();
    ctx.arc(obs.x, obs.y, obs.r + 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    ctx.fill();

    if (powers.freeze > 0) ctx.globalAlpha = 0.5;

    ctx.font = `${obs.size}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(obs.emoji, obs.x, obs.y);
    ctx.restore();
}

function drawFallingPowerups() {
    const t = Date.now() / 280;
    fallingPowerups.forEach(pu => {
        const wave = Math.sin(t + pu.phase);
        ctx.save();
        ctx.shadowBlur = 14 + 10 * wave;
        ctx.shadowColor = pu.color;

        ctx.beginPath();
        ctx.arc(pu.x, pu.y, 22 + 4 * wave, 0, Math.PI * 2);
        ctx.strokeStyle = pu.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5 + 0.4 * Math.abs(wave);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        // Dark backing for visibility against sky
        ctx.beginPath();
        ctx.arc(pu.x, pu.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fill();
        ctx.font = `${pu.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pu.emoji, pu.x, pu.y);
        ctx.restore();
    });
}

function drawParticles() {
    particles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
    });
}

function drawHUD() {
    const top = 44;

    ctx.textBaseline = 'middle';
    ctx.font = `${fs(22)}px serif`;
    for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = i < lives ? 1 : 0.15;
        ctx.fillText('❤️', 18 + i * 28, top);
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${fs(32)}px Courier New`;
    ctx.fillText(Math.floor(score), canvas.width / 2, top + 6);
    ctx.fillStyle = '#444444';
    ctx.font = `${fs(12)}px Courier New`;
    ctx.fillText(`BEST ${highScore}`, canvas.width / 2, top + 22);

    const active = Object.entries(powers).filter(([, v]) => v > 0);
    if (active.length > 0) {
        const gap = 46;
        const startX = canvas.width / 2 - ((active.length - 1) * gap) / 2;
        const y = top + 46;

        active.forEach(([type, timeLeft], i) => {
            const def = POWERUPS_DEF.find(p => p.type === type);
            const x = startX + i * gap;
            ctx.save();
            ctx.font = `${fs(26)}px serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(def.emoji, x, y + 8);
            const barW = 28;
            ctx.fillStyle = 'rgba(255,255,255,0.1)';
            ctx.fillRect(x - barW / 2, y + 11, barW, 3);
            ctx.fillStyle = def.color;
            ctx.fillRect(x - barW / 2, y + 11, (timeLeft / def.duration) * barW, 3);
            ctx.restore();
        });
    }
}

function drawBossAnnounce() {
    if (bossAnnounce <= 0) return;
    const alpha = Math.min(1, bossAnnounce * 2) * Math.min(1, (2.5 - bossAnnounce) * 3);
    if (alpha <= 0) return;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.save();

    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#ff1100';

    ctx.fillStyle = '#ff1100';
    ctx.font = `bold ${fs(42)}px Courier New`;
    ctx.fillText('⚠ BOSS!', cx, cy - 18);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${fs(18)}px Courier New`;
    ctx.fillText('DODGE SIDEWAYS', cx, cy + 20);

    ctx.restore();
}

function drawStartScreen() {
    startFade = Math.min(1, startFade + 0.035);

    ctx.save();
    ctx.globalAlpha = startFade;
    ctx.fillStyle = 'rgba(0,0,0,0.94)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const h  = canvas.height;

    ctx.textAlign = 'center';

    ctx.fillStyle = '#64c8ff';
    ctx.font = `bold ${fs(46)}px Courier New`;
    ctx.fillText('DODGE &', cx, h * 0.17);
    ctx.fillText('SURVIVE', cx, h * 0.25);

    ctx.font = `${fs(44)}px serif`;
    ctx.fillText('🦋   🐘   🐋', cx, h * 0.37);

    ctx.font = `${fs(38)}px serif`;
    ctx.fillText('⭐   🛡️   ❄️   💥', cx, h * 0.48);

    ctx.fillStyle = '#888888';
    ctx.font = `${fs(13)}px Courier New`;
    ctx.fillText('Dodge animals  ·  Collect power-ups', cx, h * 0.57);

    ctx.font = `${fs(24)}px serif`;
    ctx.fillText('❤️  ❤️  ❤️', cx, h * 0.65);

    const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 380);
    ctx.globalAlpha = startFade * pulse;
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${fs(26)}px Courier New`;
    ctx.fillText('TAP ANYWHERE', cx, h * 0.80);

    if (highScore > 0) {
        ctx.globalAlpha = startFade * 0.6;
        ctx.fillStyle = '#ffd700';
        ctx.font = `${fs(13)}px Courier New`;
        ctx.fillText(`Best: ${highScore}`, cx, h * 0.89);
    }

    ctx.globalAlpha = startFade * 0.35;
    ctx.fillStyle = '#ffffff';
    ctx.font = `${fs(11)}px Courier New`;
    ctx.fillText('created by Aditya Kumar', cx, h * 0.96);

    ctx.restore();
}

function drawDeadScreen() {
    ctx.fillStyle = 'rgba(0,0,0,0.86)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const h  = canvas.height;
    const finalScore = Math.floor(score);
    const isNewBest = finalScore >= highScore && finalScore > 0;

    ctx.textAlign = 'center';

    ctx.fillStyle = '#ff4444';
    ctx.font = `bold ${fs(42)}px Courier New`;
    ctx.fillText('GAME OVER', cx, h * 0.28);

    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${fs(36)}px Courier New`;
    ctx.fillText(finalScore, cx, h * 0.39);

    ctx.fillStyle = '#555555';
    ctx.font = `${fs(13)}px Courier New`;
    ctx.fillText(`Best: ${highScore}`, cx, h * 0.46);

    if (isNewBest) {
        ctx.fillStyle = '#ffd700';
        ctx.font = `bold ${fs(16)}px Courier New`;
        ctx.fillText('NEW HIGH SCORE!', cx, h * 0.52);
    }

    // Compliment — calculate block height first, then center between dividers
    if (currentCompliment) {
        const fontSize = fs(15);
        const lineH    = fontSize * 1.6;
        const maxW     = canvas.width * 0.78;
        const pad      = 18;
        ctx.font = `italic ${fontSize}px Georgia, serif`;

        // Count lines without drawing
        const words = currentCompliment.split(' ');
        let line = '', lineCount = 1;
        for (const word of words) {
            const test = line ? line + ' ' + word : word;
            if (ctx.measureText(test).width > maxW && line) { line = word; lineCount++; }
            else line = test;
        }

        const blockH   = lineCount * lineH;
        const centerY  = h * 0.62;
        const lineTop  = centerY - blockH / 2 - pad;
        const lineBot  = centerY + blockH / 2 + pad;
        const firstY   = lineTop + pad + fontSize; // first baseline sits inside the box
        const lineW    = canvas.width * 0.72;

        // Dividers
        ctx.strokeStyle = 'rgba(255,200,150,0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx - lineW / 2, lineTop); ctx.lineTo(cx + lineW / 2, lineTop); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - lineW / 2, lineBot); ctx.lineTo(cx + lineW / 2, lineBot); ctx.stroke();

        // Text centered inside the box
        ctx.fillStyle = '#ffccaa';
        wrapText(currentCompliment, cx, firstY, maxW, lineH);
    }

    const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 380);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#64c8ff';
    ctx.font = `bold ${fs(26)}px Courier New`;
    ctx.fillText('TAP ANYWHERE', cx, h * 0.84);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = `${fs(11)}px Courier New`;
    ctx.fillText('created by aditya-kloud', cx, h * 0.96);
    ctx.restore();
}

// --- Game logic ---

function resetGame() {
    initPlayer();
    obstacles = [];
    fallingPowerups = [];
    particles = [];
    score = 0;
    elapsed = 0;
    lives = 3;
    invincible = 0;
    hitFlash = 0;
    bossTimer = 0;
    bossAnnounce = 0;
    spawnTimer = 0;
    spawnInterval = 1200;
    baseSpeed = 150;
    spawnCount = 0;
    powers.shield = 0;
    powers.star = 0;
    powers.freeze = 0;
    powerupSpawnTimer = 0;
    shake.duration = 0;
    shake.x = 0;
    shake.y = 0;
    pickSeason();
    state = 'playing';
}

function update(dt) {
    if (state !== 'playing') return;

    score += dt * 10 * (powers.star > 0 ? 2 : 1);
    elapsed += dt;

    baseSpeed = 150 + elapsed * 15;
    spawnInterval = Math.max(350, 1200 - elapsed * 18);

    if (powers.shield > 0) powers.shield = Math.max(0, powers.shield - dt);
    if (powers.star   > 0) powers.star   = Math.max(0, powers.star   - dt);
    if (powers.freeze > 0) powers.freeze = Math.max(0, powers.freeze - dt);
    if (invincible    > 0) invincible    = Math.max(0, invincible    - dt);
    if (hitFlash      > 0) hitFlash      = Math.max(0, hitFlash      - dt);
    if (bossAnnounce  > 0) bossAnnounce  = Math.max(0, bossAnnounce  - dt);
    updateSeason(dt);

    if (shake.duration > 0) {
        shake.duration = Math.max(0, shake.duration - dt);
        const mag = shake.intensity * (shake.duration / shake.maxDuration);
        shake.x = (Math.random() - 0.5) * mag * 2;
        shake.y = (Math.random() - 0.5) * mag * 2;
    } else {
        shake.x = 0; shake.y = 0;
    }

    player.trail.push({ x: player.x, y: player.y });
    if (player.trail.length > 8) player.trail.shift();
    player.x += (player.targetX - player.x) * 12 * dt;
    player.y += (player.targetY - player.y) * 12 * dt;
    player.x = Math.max(player.r, Math.min(canvas.width - player.r, player.x));
    player.y = Math.max(player.r, Math.min(canvas.height - player.r, player.y));

    spawnTimer += dt * 1000;
    if (spawnTimer >= spawnInterval) { spawnObstacle(); spawnTimer = 0; }

    bossTimer += dt;
    if (bossTimer >= BOSS_INTERVAL) { spawnBoss(); bossTimer = 0; }

    powerupSpawnTimer += dt * 1000;
    if (powerupSpawnTimer >= POWERUP_INTERVAL) { spawnPowerup(); powerupSpawnTimer = 0; }

    const freezeFactor = powers.freeze > 0 ? 0.12 : 1;

    obstacles = obstacles.filter(obs => {
        obs.y += obs.speed * freezeFactor * dt;

        if (obs.wobbleAmp > 0) {
            obs.wobble += dt * 2;
            obs.x += Math.sin(obs.wobble) * obs.wobbleAmp;
            obs.x = Math.max(obs.r, Math.min(canvas.width - obs.r, obs.x));
        }
        if (obs.homing > 0) {
            const dx = player.x - obs.x;
            obs.x += dx * obs.homing * dt;
        }

        if (checkCollision(obs)) {
            if (powers.shield > 0) {
                spawnParticles(obs.x, obs.y, '#4499ff');
                triggerShake(5, 0.2);
                return false;
            }
            if (invincible > 0) return true;

            lives--;
            invincible = 1.5;
            hitFlash = 0.35;
            triggerShake(12, 0.4);
            spawnParticles(player.x, player.y, '#ff4444');

            if (lives <= 0) {
                spawnParticles(player.x, player.y, '#64c8ff');
                const final = Math.floor(score);
                if (final > highScore) {
                    highScore = final;
                    localStorage.setItem('dodgeHighScore', highScore);
                }
                pickCompliment();
                state = 'dead';
            }
            return false;
        }
        return obs.y < canvas.height + obs.size;
    });

    fallingPowerups = fallingPowerups.filter(pu => {
        pu.y += pu.speed * dt;
        if (checkPickup(pu)) { applyPowerup(pu); return false; }
        return pu.y < canvas.height + 50;
    });

    particles = particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        return p.life > 0;
    });
}

function draw() {
    drawSeason();

    if (powers.freeze > 0) {
        ctx.fillStyle = 'rgba(100,200,255,0.07)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (hitFlash > 0) {
        ctx.fillStyle = `rgba(255,0,0,${hitFlash * 0.45})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (state === 'start') { drawStartScreen(); return; }

    ctx.save();
    ctx.translate(shake.x, shake.y);

    drawParticles();
    drawFallingPowerups();
    obstacles.forEach(drawObstacle);
    drawPlayer();
    drawBossAnnounce();
    drawSeasonLabel();

    ctx.restore();

    drawHUD();

    if (state === 'dead') drawDeadScreen();
}

function loop(ts) {
    const dt = Math.min((ts - lastTime) / 1000, 0.05);
    lastTime = ts;
    update(dt);
    draw();
    requestAnimationFrame(loop);
}

// --- Input ---

function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    if (e.touches) {
        return {
            x: (e.touches[0].clientX - rect.left) * sx,
            y: (e.touches[0].clientY - rect.top) * sy,
        };
    }
    return {
        x: (e.clientX - rect.left) * sx,
        y: (e.clientY - rect.top) * sy,
    };
}

function handleMove(e) {
    e.preventDefault();
    if (state !== 'playing') return;
    const pos = getPos(e);
    player.targetX = pos.x;
    player.targetY = pos.y;
}

function handleTap(e) {
    e.preventDefault();
    if (state === 'start' || state === 'dead') resetGame();
}

canvas.addEventListener('mousemove', handleMove);
canvas.addEventListener('touchmove', handleMove, { passive: false });
canvas.addEventListener('click', handleTap);
canvas.addEventListener('touchstart', handleTap, { passive: false });

initPlayer();
requestAnimationFrame(loop);
