const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 36;
const GRID_SIZE = 15;
const MAX_FLOORS = 30;

let floor = 1;
let map = [];
let tileDecor = [];
let discovered = [];
let enemies = [];
let items = [];
let traps = [];
let particles = [];
let floatingTexts = [];
let exitPos = { x: 0, y: 0 };
let turnCount = 0;
let shakeAmount = 0;
let globalAnimTimer = 0;
let killCombo = 0;
let isSelectingRelic = false;
let currentRelicChoices = [];

// Çift Basma (Double-Tap) Takip Değişkenleri
let lastKey = null;
let lastKeyTime = 0;
const DOUBLE_TAP_DELAY = 260; // milisaniye cinsinden çift tıklama penceresi

const relics = {
    dashDistance: 2,
    visionRadius: 3.8,
    fireSlash: false
};

// Web Audio API
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    if (type === 'step') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.05);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
    } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
    } else if (type === 'heal') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.2);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
    } else if (type === 'pickup') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(1040, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
    } else if (type === 'dash') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.18);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
    } else if (type === 'win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.setValueAtTime(440, now + 0.1);
        osc.frequency.setValueAtTime(660, now + 0.2);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
    }
}

const player = {
    x: 1,
    y: 1,
    lastDx: 0,
    lastDy: 1,
    hp: 5,
    maxHp: 5,
    hasKey: false,
    score: 0,
    dashCooldown: 0,
    maxDashCooldown: 3
};

function getBiomeTheme() {
    if (floor <= 10) {
        return { name: 'Kadim Mahzen', wall: '#26262e', wallBorder: '#3b3b47', floor: '#16161b', floorAccent: '#1f1f26', accentColor: '#38bdf8' };
    } else if (floor <= 20) {
        return { name: 'Yosunlu Mağara', wall: '#1c2826', wallBorder: '#2d3f3c', floor: '#111a18', floorAccent: '#172421', accentColor: '#34d399' };
    } else {
        return { name: 'Obsidyen Cehennem', wall: '#2b1b1b', wallBorder: '#422a2a', floor: '#170e0e', floorAccent: '#241414', accentColor: '#f97316' };
    }
}

function addFloatingText(x, y, text, color) {
    floatingTexts.push({
        x: x * TILE_SIZE + TILE_SIZE / 2,
        y: y * TILE_SIZE,
        text: text,
        color: color,
        life: 1.0
    });
}

function createExplosion(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x * TILE_SIZE + TILE_SIZE / 2,
            y: y * TILE_SIZE + TILE_SIZE / 2,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 1.0,
            color: color,
            size: Math.random() * 4 + 2
        });
    }
}

function generateDungeon() {
    map = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(1));
    discovered = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
    tileDecor = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
    particles = [];
    floatingTexts = [];
    traps = [];

    let currentX = 1;
    let currentY = 1;
    map[currentY][currentX] = 0;
    player.x = currentX;
    player.y = currentY;
    player.lastDx = 0;
    player.lastDy = 1;

    const targetFloorTiles = Math.floor((GRID_SIZE - 2) * (GRID_SIZE - 2) * 0.52);
    let carvedTiles = 1;

    const directions = [{ dx: 0, dy: -1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }];

    while (carvedTiles < targetFloorTiles) {
        const dir = directions[Math.floor(Math.random() * directions.length)];
        const nextX = currentX + dir.dx;
        const nextY = currentY + dir.dy;

        if (nextX >= 1 && nextX < GRID_SIZE - 1 && nextY >= 1 && nextY < GRID_SIZE - 1) {
            currentX = nextX;
            currentY = nextY;
            if (map[currentY][currentX] === 1) {
                map[currentY][currentX] = 0;
                tileDecor[currentY][currentX] = Math.floor(Math.random() * 4);
                carvedTiles++;
            }
        }
    }

    exitPos = findFurthestEmptyTile(player.x, player.y);
    map[exitPos.y][exitPos.x] = 2;

    items = [];
    const isBossFloor = (floor % 10 === 0);

    if (!isBossFloor) {
        const keyTile = getRandomEmptyTile();
        items.push({ type: 'key', x: keyTile.x, y: keyTile.y });
    }

    const potionTile1 = getRandomEmptyTile();
    items.push({ type: 'potion_small', x: potionTile1.x, y: potionTile1.y });

    if (Math.random() < 0.6) {
        const potionTile2 = getRandomEmptyTile();
        items.push({ type: 'potion_big', x: potionTile2.x, y: potionTile2.y });
    }

    if (floor % 3 === 0 && !isBossFloor) {
        const chestTile = getRandomEmptyTile();
        items.push({ type: 'chest', x: chestTile.x, y: chestTile.y });
    }

    const trapCount = Math.floor(Math.random() * 3) + 2;
    for (let i = 0; i < trapCount; i++) {
        const t = getRandomEmptyTile();
        traps.push({ x: t.x, y: t.y, active: false });
    }

    spawnEnemies(isBossFloor);
    player.hasKey = false;
    player.dashCooldown = 0;
    turnCount = 0;
    killCombo = 0;
    updateVisibility();
}

function findFurthestEmptyTile(startX, startY) {
    let maxDist = -1;
    let furthest = { x: startX, y: startY };
    for (let r = 1; r < GRID_SIZE - 1; r++) {
        for (let c = 1; c < GRID_SIZE - 1; c++) {
            if (map[r][c] === 0) {
                const dist = Math.abs(startX - c) + Math.abs(startY - r);
                if (dist > maxDist) {
                    maxDist = dist;
                    furthest = { x: c, y: r };
                }
            }
        }
    }
    return furthest;
}

function getRandomEmptyTile() {
    let x, y;
    while (true) {
        x = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        y = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
        const isPlayer = (x === player.x && y === player.y);
        const isExit = (x === exitPos.x && y === exitPos.y);
        const hasItem = items.some(item => item.x === x && item.y === y);
        const hasTrap = traps.some(trap => trap.x === x && trap.y === y);
        if (map[y][x] === 0 && !isPlayer && !isExit && !hasItem && !hasTrap) return { x, y };
    }
}

function spawnEnemies(isBossFloor) {
    enemies = [];
    if (isBossFloor) {
        const bTile = getRandomEmptyTile();
        enemies.push({
            id: 999,
            x: bTile.x,
            y: bTile.y,
            type: 'boss',
            hp: 4,
            maxHp: 4
        });
        addFloatingText(bTile.x, bTile.y, '⚠️ BOSS ODAYA GİRDİ!', '#f43f5e');
    } else {
        const enemyCount = Math.min(2 + Math.floor(floor / 4), 6);
        for (let i = 0; i < enemyCount; i++) {
            const tile = getRandomEmptyTile();
            const isFast = (floor >= 5 && Math.random() < 0.35);
            enemies.push({
                id: i,
                x: tile.x,
                y: tile.y,
                type: isFast ? 'fast' : 'normal',
                hp: 1
            });
        }
    }
}

function updateVisibility() {
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const dist = Math.hypot(player.x - c, player.y - r);
            if (dist <= relics.visionRadius) discovered[r][c] = true;
        }
    }
}

function isVisible(x, y) {
    return Math.hypot(player.x - x, player.y - y) <= relics.visionRadius;
}

function triggerScreenShake(intensity = 6) {
    shakeAmount = intensity;
}

function openRelicChoice() {
    isSelectingRelic = true;
    currentRelicChoices = [
        { id: 1, title: '1. GÖLGE PELERİNİ', desc: 'Dash mesafesi 3 kareye çıkar.', apply: () => relics.dashDistance = 3 },
        { id: 2, title: '2. FENER KRİSTALİ', desc: 'Görüş mesafesi %30 genişler.', apply: () => { relics.visionRadius = 4.8; updateVisibility(); } },
        { id: 3, title: '3. ATEŞ PALASI', desc: 'Düşman kesince çevresine patlama saçar.', apply: () => relics.fireSlash = true }
    ];
}

function chooseRelic(index) {
    if (!isSelectingRelic) return;
    currentRelicChoices[index].apply();
    isSelectingRelic = false;
    playSound('heal');
    addFloatingText(player.x, player.y, 'GÜÇLENDİRME ALINDI!', '#facc15');
}

function nextFloor() {
    playSound('win');
    createExplosion(exitPos.x, exitPos.y, '#10b981', 30);

    if (player.hp < player.maxHp) {
        player.hp++;
        addFloatingText(player.x, player.y, '+1 CAN (Kat Bonusu)', '#4ade80');
    }

    if (floor >= MAX_FLOORS) {
        alert(`🏆 TEBRİKLER! 30 Katın tamamını ve tüm Bossları geçerek Zindan Fatihi oldun!\nToplam Skor: ${player.score + 1000}`);
        floor = 1;
        player.hp = 5;
        player.score = 0;
        generateDungeon();
        draw();
        return;
    }

    floor += 1;
    player.score += 100;
    setTimeout(() => {
        generateDungeon();
        draw();
    }, 250);
}

function gameOver() {
    playSound('hit');
    triggerScreenShake(12);
    alert(`Oyun Bitti! Ulaştığın Kat: ${floor}/${MAX_FLOORS} | Skor: ${player.score}`);
    floor = 1;
    player.hp = 5;
    player.score = 0;
    relics.dashDistance = 2;
    relics.visionRadius = 3.8;
    relics.fireSlash = false;
    generateDungeon();
    draw();
}

function drawTile(x, y, type, visible) {
    const px = x * TILE_SIZE;
    const py = y * TILE_SIZE;
    const theme = getBiomeTheme();
    const decor = tileDecor[y][x];

    if (type === 1) {
        ctx.fillStyle = visible ? theme.wall : '#0d0d12';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = visible ? theme.wallBorder : '#17171f';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        ctx.beginPath();
        ctx.moveTo(px, py + 18); ctx.lineTo(px + TILE_SIZE, py + 18);
        ctx.stroke();
    } else {
        ctx.fillStyle = visible ? theme.floor : '#08080b';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

        if (visible) {
            ctx.strokeStyle = theme.floorAccent;
            ctx.lineWidth = 1;
            ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);

            if (decor === 1) {
                ctx.fillStyle = theme.floorAccent;
                ctx.fillRect(px + 8, py + 8, 4, 4);
                ctx.fillRect(px + 20, py + 22, 5, 3);
            } else if (decor === 2) {
                ctx.strokeStyle = theme.floorAccent;
                ctx.beginPath();
                ctx.moveTo(px + 12, py + 10);
                ctx.lineTo(px + 18, py + 18);
                ctx.lineTo(px + 24, py + 16);
                ctx.stroke();
            } else if (decor === 3) {
                ctx.fillStyle = theme.floorAccent;
                ctx.fillRect(px + 6, py + 18, 6, 6);
            }
        }
    }
}

function drawTraps() {
    traps.forEach(trap => {
        if (!isVisible(trap.x, trap.y)) return;
        const px = trap.x * TILE_SIZE;
        const py = trap.y * TILE_SIZE;

        if (trap.active) {
            ctx.fillStyle = '#ef4444';
            for (let i = 6; i <= 24; i += 8) {
                ctx.beginPath();
                ctx.moveTo(px + i, py + 28);
                ctx.lineTo(px + i + 4, py + 8);
                ctx.lineTo(px + i + 8, py + 28);
                ctx.fill();
            }
        } else {
            ctx.fillStyle = '#3f3f46';
            ctx.fillRect(px + 8, py + 8, 6, 6);
            ctx.fillRect(px + 22, py + 8, 6, 6);
            ctx.fillRect(px + 8, py + 22, 6, 6);
            ctx.fillRect(px + 22, py + 22, 6, 6);
        }
    });
}

function drawPortal() {
    const px = exitPos.x * TILE_SIZE;
    const py = exitPos.y * TILE_SIZE;
    const pulse = (Math.sin(globalAnimTimer * 0.09) + 1) / 2;

    ctx.fillStyle = player.hasKey ? `rgba(16, 185, 129, ${0.4 + pulse * 0.4})` : `rgba(129, 140, 248, ${0.4 + pulse * 0.4})`;
    ctx.beginPath();
    ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE * 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = player.hasKey ? '#065f46' : '#312e81';
    ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);

    ctx.strokeStyle = player.hasKey ? '#34d399' : '#a5b4fc';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);

    ctx.fillStyle = player.hasKey ? '#a7f3d0' : '#e0e7ff';
    ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, 3);
    ctx.fillRect(px + 10, py + 15, TILE_SIZE - 20, 3);
    ctx.fillRect(px + 12, py + 22, TILE_SIZE - 24, 3);
}

function drawPlayer(x, y) {
    const px = x * TILE_SIZE + 4;
    const py = y * TILE_SIZE + 4;
    const size = TILE_SIZE - 8;

    ctx.fillStyle = '#10b981';
    ctx.fillRect(px + 4, py + 10, size - 8, size - 10);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 6, py + 2, size - 12, 10);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 8, py + 6, size - 16, 3);

    ctx.fillStyle = relics.fireSlash ? '#f97316' : '#38bdf8';
    if (player.lastDx === 1) ctx.fillRect(px + size - 3, py + 8, 3, 10);
    else if (player.lastDx === -1) ctx.fillRect(px, py + 8, 3, 10);
    else if (player.lastDy === -1) ctx.fillRect(px + 8, py, 10, 3);
    else ctx.fillRect(px + 8, py + size - 3, 10, 3);
}

function drawEnemy(enemy) {
    const px = enemy.x * TILE_SIZE + 4;
    const py = enemy.y * TILE_SIZE + 4;
    const size = TILE_SIZE - 8;

    if (enemy.type === 'boss') {
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(px, py + 4, size, size - 4);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(px + 2, py, size - 4, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(px + 6, py + 10, 5, 5);
        ctx.fillRect(px + size - 11, py + 10, 5, 5);

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px, py - 6, size, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(px, py - 6, (size / enemy.maxHp) * enemy.hp, 4);
    } else if (enemy.type === 'fast') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(px + size / 2, py + size / 2, size / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(px, py + 4, 4, 8);
        ctx.fillRect(px + size - 4, py + 4, 4, 8);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(px + 6, py + 6, 3, 3);
        ctx.fillRect(px + size - 9, py + 6, 3, 3);
    } else {
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.arc(px + size / 2, py + size / 2 + 2, size / 2 - 1, Math.PI, 0);
        ctx.lineTo(px + size, py + size);
        ctx.lineTo(px, py + size);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + 6, py + 8, 4, 4);
        ctx.fillRect(px + size - 10, py + 8, 4, 4);
        ctx.fillStyle = '#1e1e24';
        ctx.fillRect(px + 8, py + 9, 2, 2);
        ctx.fillRect(px + size - 8, py + 9, 2, 2);
    }
}

function drawItem(item) {
    const px = item.x * TILE_SIZE + TILE_SIZE / 2;
    const py = item.y * TILE_SIZE + TILE_SIZE / 2;

    if (item.type === 'key') {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(px - 4, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(px - 1, py - 2, 8, 4);
        ctx.fillRect(px + 4, py, 3, 4);
    } else if (item.type === 'potion_small') {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(px, py + 2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px - 2, py - 5, 4, 3);
    } else if (item.type === 'potion_big') {
        ctx.fillStyle = '#ec4899';
        ctx.beginPath();
        ctx.moveTo(px, py - 7);
        ctx.lineTo(px + 6, py);
        ctx.lineTo(px, py + 7);
        ctx.lineTo(px - 6, py);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fbcfe8';
        ctx.fillRect(px - 2, py - 2, 4, 4);
    } else if (item.type === 'chest') {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(px - 9, py - 6, 18, 14);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(px - 9, py - 6, 18, 5);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px - 2, py, 4, 4);
    }
}

function drawMinimap() {
    const mmSize = 75;
    const mmX = canvas.width - mmSize - 10;
    const mmY = 46;
    const scale = mmSize / GRID_SIZE;

    ctx.fillStyle = 'rgba(10, 10, 14, 0.85)';
    ctx.fillRect(mmX - 2, mmY - 2, mmSize + 4, mmSize + 4);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mmX - 2, mmY - 2, mmSize + 4, mmSize + 4);

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            if (discovered[r][c]) {
                ctx.fillStyle = map[r][c] === 1 ? '#27272a' : '#52525b';
                ctx.fillRect(mmX + c * scale, mmY + r * scale, scale, scale);
            }
        }
    }

    ctx.fillStyle = player.hasKey ? '#34d399' : '#818cf8';
    ctx.fillRect(mmX + exitPos.x * scale, mmY + exitPos.y * scale, scale, scale);

    items.forEach(item => {
        if (item.type === 'key' && discovered[item.y][item.x]) {
            ctx.fillStyle = '#facc15';
            ctx.fillRect(mmX + item.x * scale, mmY + item.y * scale, scale, scale);
        }
    });

    enemies.forEach(e => {
        if (isVisible(e.x, e.y)) {
            ctx.fillStyle = e.type === 'boss' ? '#a855f7' : '#ef4444';
            ctx.fillRect(mmX + e.x * scale, mmY + e.y * scale, scale, scale);
        }
    });

    ctx.fillStyle = '#4ade80';
    ctx.fillRect(mmX + player.x * scale, mmY + player.y * scale, scale, scale);
}

function drawUI() {
    ctx.fillStyle = 'rgba(10, 10, 14, 0.90)';
    ctx.fillRect(0, 0, canvas.width, 38);

    const theme = getBiomeTheme();
    ctx.fillStyle = theme.accentColor;
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`${floor}/${MAX_FLOORS}`, 10, 24);

    let hearts = '❤️'.repeat(player.hp) + '🖤'.repeat(player.maxHp - player.hp);
    ctx.fillText(hearts, 60, 23);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(`ANAHTAR: ${player.hasKey ? '🔑' : '❌'}`, 185, 24);
    
    const dashReady = player.dashCooldown === 0;
    ctx.fillStyle = dashReady ? '#38bdf8' : '#71717a';
    ctx.fillText(dashReady ? '⚡ DASH: Çift Tuş / Space' : `⏳ DASH (${player.dashCooldown})`, 270, 24);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(`SKOR: ${player.score}`, 470, 24);
}

function drawRelicModal() {
    ctx.fillStyle = 'rgba(5, 5, 8, 0.9)';
    ctx.fillRect(40, 100, canvas.width - 80, 320);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 100, canvas.width - 80, 320);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('✨ GÜÇLENDİRME SEÇİMİ ✨', 130, 140);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Seçmek için klavyeden [1], [2] veya [3] bas:', 90, 170);

    currentRelicChoices.forEach((c, idx) => {
        const cardY = 200 + idx * 65;
        ctx.fillStyle = '#1e1e24';
        ctx.fillRect(60, cardY, canvas.width - 120, 50);
        ctx.strokeStyle = '#38bdf8';
        ctx.strokeRect(60, cardY, canvas.width - 120, 50);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(c.title, 75, cardY + 20);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px monospace';
        ctx.fillText(c.desc, 75, cardY + 38);
    });
}

function draw() {
    globalAnimTimer++;
    ctx.save();
    
    if (shakeAmount > 0) {
        const sx = (Math.random() - 0.5) * shakeAmount;
        const sy = (Math.random() - 0.5) * shakeAmount;
        ctx.translate(sx, sy);
        shakeAmount *= 0.85;
        if (shakeAmount < 0.5) shakeAmount = 0;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const visible = isVisible(c, r);
            const seen = discovered[r][c];

            if (!seen) {
                ctx.fillStyle = '#060608';
                ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                continue;
            }

            drawTile(c, r, map[r][c], visible);
        }
    }

    drawTraps();
    drawPortal();

    items.forEach(item => {
        if (isVisible(item.x, item.y)) drawItem(item);
    });

    enemies.forEach(enemy => {
        if (isVisible(enemy.x, enemy.y)) drawEnemy(enemy);
    });

    drawPlayer(player.x, player.y);

    const pCenterX = player.x * TILE_SIZE + TILE_SIZE / 2;
    const pCenterY = player.y * TILE_SIZE + TILE_SIZE / 2;
    const exitCenterX = exitPos.x * TILE_SIZE + TILE_SIZE / 2;
    const exitCenterY = exitPos.y * TILE_SIZE + TILE_SIZE / 2;

    const darkCanvas = document.createElement('canvas');
    darkCanvas.width = canvas.width;
    darkCanvas.height = canvas.height;
    const darkCtx = darkCanvas.getContext('2d');

    darkCtx.fillStyle = 'rgba(6, 6, 8, 0.94)';
    darkCtx.fillRect(0, 0, darkCanvas.width, darkCanvas.height);
    darkCtx.globalCompositeOperation = 'destination-out';

    const pGrad = darkCtx.createRadialGradient(
        pCenterX, pCenterY, TILE_SIZE * 0.6,
        pCenterX, pCenterY, relics.visionRadius * TILE_SIZE
    );
    pGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    pGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.6)');
    pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    darkCtx.fillStyle = pGrad;
    darkCtx.beginPath();
    darkCtx.arc(pCenterX, pCenterY, relics.visionRadius * TILE_SIZE, 0, Math.PI * 2);
    darkCtx.fill();

    const doorGrad = darkCtx.createRadialGradient(
        exitCenterX, exitCenterY, TILE_SIZE * 0.4,
        exitCenterX, exitCenterY, TILE_SIZE * 2.2
    );
    doorGrad.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
    doorGrad.addColorStop(0.6, 'rgba(0, 0, 0, 0.5)');
    doorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    darkCtx.fillStyle = doorGrad;
    darkCtx.beginPath();
    darkCtx.arc(exitCenterX, exitCenterY, TILE_SIZE * 2.2, 0, Math.PI * 2);
    darkCtx.fill();

    ctx.drawImage(darkCanvas, 0, 0);

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.04;
        if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
        }
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        ctx.globalAlpha = 1.0;
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 0.7;
        ft.life -= 0.03;
        if (ft.life <= 0) {
            floatingTexts.splice(i, 1);
            continue;
        }
        ctx.fillStyle = ft.color;
        ctx.font = 'bold 12px monospace';
        ctx.globalAlpha = ft.life;
        ctx.fillText(ft.text, ft.x - 10, ft.y);
        ctx.globalAlpha = 1.0;
    }

    ctx.restore();
    drawUI();
    drawMinimap();

    if (isSelectingRelic) {
        drawRelicModal();
    }
}

function gameLoop() {
    draw();
    requestAnimationFrame(gameLoop);
}

function updateTrapsAndEnemies() {
    turnCount++;
    if (player.dashCooldown > 0) player.dashCooldown--;

    traps.forEach(t => t.active = (turnCount % 2 === 0));

    const standingTrap = traps.find(t => t.x === player.x && t.y === player.y && t.active);
    if (standingTrap) {
        player.hp -= 1;
        playSound('hit');
        triggerScreenShake(7);
        addFloatingText(player.x, player.y, 'TUZAK! -1 CAN', '#ef4444');
        if (player.hp <= 0) {
            gameOver();
            return;
        }
    }

    const shouldMoveSlow = (turnCount % 2 === 0);

    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        if (enemy.type === 'normal' && !shouldMoveSlow) continue;

        let dx = 0;
        let dy = 0;

        if (Math.abs(player.x - enemy.x) > Math.abs(player.y - enemy.y)) {
            dx = player.x > enemy.x ? 1 : -1;
        } else {
            dy = player.y > enemy.y ? 1 : -1;
        }

        const nextX = enemy.x + dx;
        const nextY = enemy.y + dy;

        if (nextX === player.x && nextY === player.y) {
            player.hp -= 1;
            killCombo = 0;
            playSound('hit');
            triggerScreenShake(8);
            addFloatingText(player.x, player.y, '-1 CAN', '#ef4444');
            createExplosion(enemy.x, enemy.y, '#f87171', 14);
            if (enemy.type !== 'boss') enemies.splice(i, 1);
            if (player.hp <= 0) {
                gameOver();
                return;
            }
        } else if (map[nextY][nextX] === 0) {
            const isOccupied = enemies.some(e => e.x === nextX && e.y === nextY);
            if (!isOccupied) {
                enemy.x = nextX;
                enemy.y = nextY;

                const enemyTrap = traps.find(t => t.x === enemy.x && t.y === enemy.y && t.active);
                if (enemyTrap) {
                    enemy.hp -= 1;
                    createExplosion(enemy.x, enemy.y, '#ef4444', 8);
                    addFloatingText(enemy.x, enemy.y, 'TUZAK!', '#ef4444');
                    if (enemy.hp <= 0) {
                        onEnemyKilled(enemy, enemy.x, enemy.y);
                        enemies.splice(i, 1);
                    }
                }
            }
        }
    }
}

function onEnemyKilled(enemy, x, y) {
    killCombo++;
    player.score += (enemy.type === 'boss' ? 250 : 25);
    player.dashCooldown = 0;

    if (enemy.type === 'boss') {
        player.hasKey = true;
        addFloatingText(x, y, '👑 BOSS YIKILDI! +ANAHTAR', '#facc15');
        items.push({ type: 'potion_big', x: x, y: y });
    }

    if (relics.fireSlash) {
        createExplosion(x, y, '#f97316', 22);
        enemies.forEach((otherEnemy) => {
            if (Math.hypot(otherEnemy.x - x, otherEnemy.y - y) <= 1.5) {
                otherEnemy.hp -= 1;
                addFloatingText(otherEnemy.x, otherEnemy.y, 'YANMA!', '#f97316');
            }
        });
    }

    if (killCombo >= 3) {
        killCombo = 0;
        if (player.hp < player.maxHp) {
            player.hp++;
            playSound('heal');
            addFloatingText(player.x, player.y, 'KOMBO! +1 CAN', '#ec4899');
        }
    }
}

// Belirtilen yönde Dash atar (Double Tap desteği için dx/dy parametresi eklendi)
function performDash(customDx = null, customDy = null) {
    if (player.dashCooldown > 0 || isSelectingRelic) return false;

    const dirX = customDx !== null ? customDx : player.lastDx;
    const dirY = customDy !== null ? customDy : player.lastDy;

    player.lastDx = dirX;
    player.lastDy = dirY;

    let steps = relics.dashDistance;
    if (map[player.y + dirY]?.[player.x + dirX] === 1) return false;
    if (map[player.y + dirY * steps]?.[player.x + dirX * steps] === 1) steps = 1;

    let killedCount = 0;

    for (let s = 1; s <= steps; s++) {
        const checkX = player.x + (dirX * s);
        const checkY = player.y + (dirY * s);

        for (let i = enemies.length - 1; i >= 0; i--) {
            if (enemies[i].x === checkX && enemies[i].y === checkY) {
                const enemy = enemies[i];
                enemy.hp -= 1;
                createExplosion(enemy.x, enemy.y, '#38bdf8', 16);
                if (enemy.hp <= 0) {
                    enemies.splice(i, 1);
                    onEnemyKilled(enemy, checkX, checkY);
                    killedCount++;
                }
            }
        }
    }

    player.x = player.x + (dirX * steps);
    player.y = player.y + (dirY * steps);

    playSound('dash');
    triggerScreenShake(6);
    createExplosion(player.x, player.y, '#38bdf8', 14);

    if (killedCount > 0) {
        addFloatingText(player.x, player.y, `SLASH x${killedCount}!`, '#38bdf8');
    } else {
        addFloatingText(player.x, player.y, 'DASH!', '#38bdf8');
        player.dashCooldown = player.maxDashCooldown;
    }

    checkItemPickup();
    updateTrapsAndEnemies();
    updateVisibility();
    return true;
}

function checkItemPickup() {
    for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        if (player.x === item.x && player.y === item.y) {
            createExplosion(item.x, item.y, '#f43f5e', 12);

            if (item.type === 'key') {
                playSound('pickup');
                player.hasKey = true;
                addFloatingText(item.x, item.y, '+ANAHTAR', '#facc15');
            } else if (item.type === 'potion_small') {
                playSound('heal');
                if (player.hp < player.maxHp) player.hp += 1;
                addFloatingText(item.x, item.y, '+1 CAN', '#f43f5e');
            } else if (item.type === 'potion_big') {
                playSound('heal');
                player.hp = Math.min(player.hp + 2, player.maxHp);
                addFloatingText(item.x, item.y, '+2 CAN', '#ec4899');
            } else if (item.type === 'chest') {
                playSound('pickup');
                openRelicChoice();
            }
            items.splice(i, 1);
        }
    }
}

function movePlayer(dx, dy) {
    if (isSelectingRelic) return;
    player.lastDx = dx;
    player.lastDy = dy;

    const targetX = player.x + dx;
    const targetY = player.y + dy;

    if (map[targetY][targetX] === 1) return;

    const enemyIndex = enemies.findIndex(e => e.x === targetX && e.y === targetY);
    if (enemyIndex !== -1) {
        const enemy = enemies[enemyIndex];
        enemy.hp -= 1;
        playSound('hit');
        triggerScreenShake(5);
        addFloatingText(targetX, targetY, enemy.type === 'boss' ? 'VURDUN!' : '+25', '#fbbf24');
        createExplosion(enemy.x, enemy.y, enemy.type === 'fast' ? '#38bdf8' : '#f87171', 16);
        
        if (enemy.hp <= 0) {
            enemies.splice(enemyIndex, 1);
            onEnemyKilled(enemy, targetX, targetY);
        }
        
        updateTrapsAndEnemies();
        updateVisibility();
        return;
    }

    if (map[targetY][targetX] === 2) {
        if (player.hasKey) {
            nextFloor();
            return;
        } else {
            addFloatingText(targetX, targetY, 'KİLİTLİ!', '#818cf8');
        }
    }

    player.x = targetX;
    player.y = targetY;
    playSound('step');

    checkItemPickup();
    updateTrapsAndEnemies();
    updateVisibility();
}

// Çift Basma (Double Tap) ve Tuş Kontrolcüsü
window.addEventListener('keydown', (e) => {
    if (isSelectingRelic) {
        if (e.key === '1') chooseRelic(0);
        if (e.key === '2') chooseRelic(1);
        if (e.key === '3') chooseRelic(2);
        return;
    }

    if (e.key === ' ') {
        e.preventDefault();
        performDash();
        return;
    }

    const key = e.key.toLowerCase();
    const now = Date.now();
    let dx = 0, dy = 0;

    if (key === 'w' || key === 'arrowup') dy = -1;
    else if (key === 's' || key === 'arrowdown') dy = 1;
    else if (key === 'a' || key === 'arrowleft') dx = -1;
    else if (key === 'd' || key === 'arrowright') dx = 1;
    else return;

    // Aynı tuşa DOUBLE_TAP_DELAY (260ms) içinde tekrar basıldıysa Dash at
    if (lastKey === key && (now - lastKeyTime) < DOUBLE_TAP_DELAY && player.dashCooldown === 0) {
        const dashed = performDash(dx, dy);
        lastKey = null; // Dash atıldıysa sıfırla
        lastKeyTime = 0;
        if (!dashed) movePlayer(dx, dy);
    } else {
        lastKey = key;
        lastKeyTime = now;
        movePlayer(dx, dy);
    }
});

generateDungeon();
requestAnimationFrame(gameLoop);