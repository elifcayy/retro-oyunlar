const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 32;
const MAP_COLS = 25;
const MAP_ROWS = 70;

const TILES = {
    FLOOR: 0,
    STONE: 1,
    COAL: 2,
    IRON: 3,
    COPPER: 4,
    SILVER: 5,
    GOLD: 6,
    CRYSTAL: 7,
    DIAMOND: 8,
    RUBY: 9,
    EMERALD: 10,
    HARD_ROCK: 11,
    LADDER_UP: 99
};

const ORE_DATA = {
    [TILES.STONE]: { name: 'Taş', price: 1, hardness: 4, color: '#52525b', icon: '🪨' },
    [TILES.COAL]: { name: 'Kömür', price: 5, hardness: 6, color: '#18181b', icon: '⚫' },
    [TILES.IRON]: { name: 'Demir', price: 10, hardness: 8, color: '#94a3b8', icon: '🔩' },
    [TILES.COPPER]: { name: 'Bakır', price: 18, hardness: 10, color: '#b45309', icon: '🟤' },
    [TILES.SILVER]: { name: 'Gümüş', price: 30, hardness: 12, color: '#cbd5e1', icon: '⚪' },
    [TILES.GOLD]: { name: 'Altın', price: 55, hardness: 15, color: '#eab308', icon: '🟨' },
    [TILES.CRYSTAL]: { name: 'Kristal', price: 100, hardness: 20, color: '#c084fc', icon: '🔮' },
    [TILES.DIAMOND]: { name: 'Elmas', price: 250, hardness: 26, color: '#38bdf8', icon: '💎' },
    [TILES.RUBY]: { name: 'Yakut', price: 400, hardness: 32, color: '#ef4444', icon: '🔴' },
    [TILES.EMERALD]: { name: 'Zümrüt', price: 600, hardness: 40, color: '#10b981', icon: '🟢' },
    [TILES.HARD_ROCK]: { name: 'Obsidyen', price: 0, hardness: 100, color: '#0f172a', icon: '⬛' }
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

    if (type === 'mine') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.06);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.06);
        osc.start(now);
        osc.stop(now + 0.06);
    } else if (type === 'break') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.12);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
    } else if (type === 'gem') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(1040, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
    } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
    }
}

let gameState = 'TOWN';

const player = {
    x: 9,
    y: 7,
    dx: 0,
    dy: 1,
    hp: 5,
    maxHp: 5,
    money: 0,
    battery: 100,
    maxBattery: 100,
    inventory: {},
    cargoCount: 0,
    pickaxeLevel: 1,
    backpackLevel: 1,
    backpackCap: 25,
    lanternLevel: 1,
    lanternRadius: 3.5,
    armorLevel: 1
};

let map = [];
let enemies = [];
let particles = [];
let floatingTexts = [];
let cameraX = 0;
let cameraY = 0;
let miningProgress = 0;
let miningTarget = null;
let bossDefeated = false;

// Kasaba Binaları & Alanları
const townBuildings = [
    { id: 'mine', name: 'MADEN GİRİŞİ', icon: '⛏️', x: 8, y: 2, w: 4, h: 3, roof: '#475569', wall: '#1e293b', action: 'enter_mine' },
    { id: 'market', name: 'MADEN PAZARI', icon: '⚖️', x: 1, y: 5, w: 4, h: 3, roof: '#15803d', wall: '#14532d', action: 'sell_market' },
    { id: 'forge', name: 'DEMİRCİ USTASI', icon: '🔨', x: 15, y: 5, w: 4, h: 3, roof: '#b91c1c', wall: '#7f1d1d', action: 'upgrade_forge' },
    { id: 'lantern', name: 'FENER & ÇANTA', icon: '🔦', x: 8, y: 9, w: 4, h: 3, roof: '#b45309', wall: '#78350f', action: 'upgrade_lantern' }
];

function generateMine() {
    map = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(TILES.STONE));
    enemies = [];

    for (let r = 0; r < 4; r++) {
        for (let c = 10; c < 15; c++) {
            map[r][c] = TILES.FLOOR;
        }
    }
    map[1][12] = TILES.LADDER_UP;

    for (let r = 4; r < MAP_ROWS - 5; r++) {
        const depth = r * 8;

        for (let c = 1; c < MAP_COLS - 1; c++) {
            const rand = Math.random();

            if (rand < 0.28) {
                map[r][c] = TILES.FLOOR;
                if (depth > 50 && Math.random() < 0.04) {
                    enemies.push({
                        x: c,
                        y: r,
                        type: depth > 150 ? 'spider' : 'bat',
                        hp: depth > 150 ? 3 : 2,
                        speedTimer: 0
                    });
                }
                continue;
            }

            if (depth >= 300) {
                if (rand < 0.35) map[r][c] = TILES.HARD_ROCK;
                else if (rand < 0.42) map[r][c] = TILES.EMERALD;
                else if (rand < 0.50) map[r][c] = TILES.RUBY;
                else if (rand < 0.65) map[r][c] = TILES.DIAMOND;
                else map[r][c] = TILES.GOLD;
            } else if (depth >= 150) {
                if (rand < 0.38) map[r][c] = TILES.RUBY;
                else if (rand < 0.48) map[r][c] = TILES.DIAMOND;
                else if (rand < 0.60) map[r][c] = TILES.CRYSTAL;
                else if (rand < 0.75) map[r][c] = TILES.GOLD;
                else map[r][c] = TILES.SILVER;
            } else if (depth >= 50) {
                if (rand < 0.40) map[r][c] = TILES.GOLD;
                else if (rand < 0.55) map[r][c] = TILES.SILVER;
                else if (rand < 0.70) map[r][c] = TILES.COPPER;
                else map[r][c] = TILES.IRON;
            } else {
                if (rand < 0.45) map[r][c] = TILES.IRON;
                else if (rand < 0.70) map[r][c] = TILES.COAL;
                else map[r][c] = TILES.STONE;
            }
        }
    }

    for (let r = MAP_ROWS - 6; r < MAP_ROWS - 1; r++) {
        for (let c = 5; c < MAP_COLS - 5; c++) {
            map[r][c] = TILES.FLOOR;
        }
    }

    if (!bossDefeated) {
        enemies.push({
            x: 12,
            y: MAP_ROWS - 4,
            type: 'boss',
            name: 'Ancient Golem',
            hp: 15,
            maxHp: 15,
            speedTimer: 0
        });
    }

    player.x = 12;
    player.y = 2;
}

function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 1.0 });
}

function createSparks(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x * TILE_SIZE + 16,
            y: y * TILE_SIZE + 16,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            life: 1.0,
            color,
            size: Math.random() * 3 + 2
        });
    }
}

function returnToTown(isDead = false) {
    gameState = 'TOWN';
    player.battery = player.maxBattery;
    player.x = 9;
    player.y = 6;

    if (isDead) {
        player.inventory = {};
        player.cargoCount = 0;
        player.hp = player.maxHp;
        alert('💀 Madende canın bitti! Tüm kaynaklarını kaybettin.');
    } else {
        player.hp = player.maxHp;
    }
}

function sellAllOres() {
    let total = 0;
    for (let tile in player.inventory) {
        total += player.inventory[tile] * ORE_DATA[tile].price;
    }

    if (total > 0) {
        player.money += total;
        player.inventory = {};
        player.cargoCount = 0;
        playSound('gem');
        addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, `+$${total} SATILDI!`, '#4ade80');
    } else {
        addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, 'Çantan Boş!', '#94a3b8');
    }
}

function upgradeForge() {
    const pickaxeCost = player.pickaxeLevel * 120;
    const armorCost = player.armorLevel * 150;

    if (player.money >= pickaxeCost && player.pickaxeLevel < 4) {
        player.money -= pickaxeCost;
        player.pickaxeLevel++;
        playSound('break');
        addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, `⛏️ Kazma Lv.${player.pickaxeLevel}!`, '#facc15');
    } else if (player.money >= armorCost && player.armorLevel < 3) {
        player.money -= armorCost;
        player.armorLevel++;
        player.maxHp += 2;
        player.hp = player.maxHp;
        playSound('break');
        addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, `🛡️ Zırh Lv.${player.armorLevel}!`, '#38bdf8');
    } else {
        addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, 'Yetersiz Para!', '#ef4444');
    }
}

function upgradeLanternAndBag() {
    const bagCost = player.backpackLevel * 90;
    const lanternCost = player.lanternLevel * 110;

    if (player.money >= bagCost && player.backpackLevel < 4) {
        player.money -= bagCost;
        player.backpackLevel++;
        player.backpackCap += 20;
        playSound('gem');
        addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, `🎒 Çanta Kapasitesi: ${player.backpackCap}!`, '#a855f7');
    } else if (player.money >= lanternCost && player.lanternLevel < 4) {
        player.money -= lanternCost;
        player.lanternLevel++;
        player.lanternRadius += 1.0;
        player.maxBattery += 30;
        player.battery = player.maxBattery;
        playSound('gem');
        addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, `🔦 Fener Gücü Lv.${player.lanternLevel}!`, '#facc15');
    } else {
        addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, 'Yetersiz Para!', '#ef4444');
    }
}

function movePlayer(dx, dy) {
    player.dx = dx;
    player.dy = dy;

    if (gameState === 'TOWN') {
        const nx = player.x + dx;
        const ny = player.y + dy;

        // Kasaba sınırları ve bina duvarı çarpışması
        let isBuildingWall = townBuildings.some(b => 
            nx >= b.x && nx < b.x + b.w && ny >= b.y && ny < b.y + b.h - 1 // Kapı alt satırda açık
        );

        if (nx >= 0 && nx < 20 && ny >= 1 && ny < 14 && !isBuildingWall) {
            player.x = nx;
            player.y = ny;
        }
        return;
    }

    const targetX = player.x + dx;
    const targetY = player.y + dy;

    if (targetX < 0 || targetX >= MAP_COLS || targetY < 0 || targetY >= MAP_ROWS) return;

    const tile = map[targetY][targetX];

    if (tile === TILES.LADDER_UP) {
        returnToTown(false);
        return;
    }

    if (tile === TILES.FLOOR) {
        player.x = targetX;
        player.y = targetY;
        player.battery = Math.max(0, player.battery - 0.15);

        enemies.forEach(enemy => {
            if (enemy.x === player.x && enemy.y === player.y) {
                player.hp -= 1;
                playSound('hit');
                addFloatingText(player.x * TILE_SIZE, player.y * TILE_SIZE, '-1 CAN', '#ef4444');
                if (player.hp <= 0) returnToTown(true);
            }
        });
    }
}

function interactOrMine() {
    if (gameState === 'TOWN') {
        townBuildings.forEach(b => {
            // Kapı önünde veya binanın girişinde etkileşim
            if (player.x >= b.x && player.x < b.x + b.w && (player.y === b.y + b.h - 1 || player.y === b.y + b.h)) {
                if (b.action === 'enter_mine') {
                    gameState = 'MINE';
                    generateMine();
                } else if (b.action === 'sell_market') {
                    sellAllOres();
                } else if (b.action === 'upgrade_forge') {
                    upgradeForge();
                } else if (b.action === 'upgrade_lantern') {
                    upgradeLanternAndBag();
                }
            }
        });
        return;
    }

    const targetX = player.x + player.dx;
    const targetY = player.y + player.dy;

    if (targetX < 0 || targetX >= MAP_COLS || targetY < 0 || targetY >= MAP_ROWS) return;

    const enemyIdx = enemies.findIndex(e => e.x === targetX && e.y === targetY);
    if (enemyIdx !== -1) {
        const enemy = enemies[enemyIdx];
        enemy.hp -= player.pickaxeLevel * 2;
        playSound('hit');
        createSparks(targetX, targetY, '#ef4444', 8);

        if (enemy.hp <= 0) {
            if (enemy.type === 'boss') {
                bossDefeated = true;
                alert('🏆 TEBRİKLER! Ancient Golem yenildi ve Ancient Crystal kasabaya getirildi!');
                player.money += 2000;
            }
            enemies.splice(enemyIdx, 1);
            addFloatingText(targetX * TILE_SIZE, targetY * TILE_SIZE, 'YENİLDİ!', '#38bdf8');
        }
        return;
    }

    const tile = map[targetY][targetX];
    if (tile !== TILES.FLOOR && tile !== TILES.LADDER_UP) {
        const ore = ORE_DATA[tile];
        if (!ore) return;

        playSound('mine');
        createSparks(targetX, targetY, ore.color, 4);

        if (!miningTarget || miningTarget.x !== targetX || miningTarget.y !== targetY) {
            miningTarget = { x: targetX, y: targetY, progress: 0, hardness: ore.hardness };
        }

        miningTarget.progress += player.pickaxeLevel * 2;

        if (miningTarget.progress >= miningTarget.hardness) {
            playSound('break');
            createSparks(targetX, targetY, ore.color, 10);
            map[targetY][targetX] = TILES.FLOOR;

            if (player.cargoCount < player.backpackCap) {
                player.inventory[tile] = (player.inventory[tile] || 0) + 1;
                player.cargoCount++;
                addFloatingText(targetX * TILE_SIZE, targetY * TILE_SIZE, `+1 ${ore.name}`, ore.color);
            } else {
                addFloatingText(targetX * TILE_SIZE, targetY * TILE_SIZE, 'ÇANTA DOLU!', '#ef4444');
            }
            miningTarget = null;
        }
    }
}

function updateEnemies() {
    if (gameState !== 'MINE') return;

    enemies.forEach(enemy => {
        enemy.speedTimer = (enemy.speedTimer || 0) + 1;
        const rate = enemy.type === 'bat' ? 30 : (enemy.type === 'spider' ? 20 : 40);
        if (enemy.speedTimer < rate) return;
        enemy.speedTimer = 0;

        const dist = Math.hypot(player.x - enemy.x, player.y - enemy.y);
        if (dist <= 6) {
            let stepX = 0, stepY = 0;
            if (player.x > enemy.x) stepX = 1;
            else if (player.x < enemy.x) stepX = -1;
            if (player.y > enemy.y) stepY = 1;
            else if (player.y < enemy.y) stepY = -1;

            if (map[enemy.y + stepY]?.[enemy.x + stepX] === TILES.FLOOR) {
                enemy.x += stepX;
                enemy.y += stepY;
            }
        }
    });
}

// PİKSEL MADENCİ ÇİZİMİ
function drawMinerSprite(screenX, screenY) {
    // 1. Gövde & Mavi Tulum
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(screenX + 8, screenY + 14, 16, 12);

    // Kırmızı Kazak / Kollar
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(screenX + 6, screenY + 14, 3, 10);
    ctx.fillRect(screenX + 23, screenY + 14, 3, 10);

    // 2. Kafa & Yüz
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(screenX + 9, screenY + 6, 14, 9);

    // Gözler
    ctx.fillStyle = '#0f172a';
    if (player.dx === 1) {
        ctx.fillRect(screenX + 18, screenY + 9, 3, 3);
    } else if (player.dx === -1) {
        ctx.fillRect(screenX + 11, screenY + 9, 3, 3);
    } else {
        ctx.fillRect(screenX + 12, screenY + 9, 2, 2);
        ctx.fillRect(screenX + 18, screenY + 9, 2, 2);
    }

    // 3. Sarı Madenci Bareti & Işık
    ctx.fillStyle = '#eab308';
    ctx.fillRect(screenX + 7, screenY + 2, 18, 5);
    ctx.fillRect(screenX + 11, screenY, 10, 3);

    // Baret Feneri
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(screenX + 14, screenY + 3, 4, 3);

    // 4. Ayaklar / Çizmeler
    ctx.fillStyle = '#451a03';
    ctx.fillRect(screenX + 8, screenY + 26, 6, 4);
    ctx.fillRect(screenX + 18, screenY + 26, 6, 4);

    // 5. Eldeki Kazma (Baktığı yöne göre)
    ctx.fillStyle = '#94a3b8';
    const kx = screenX + 16 + player.dx * 12;
    const ky = screenY + 16 + player.dy * 12;
    ctx.fillRect(kx - 3, ky - 3, 6, 6);
}

function drawTown() {
    // 1. Taş Zemin & Yol Dokusu
    ctx.fillStyle = '#1e1e24';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < 15; r++) {
        for (let c = 0; c < 20; c++) {
            ctx.strokeStyle = '#27272a';
            ctx.strokeRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
    }

    // 2. Kasaba Binaları
    townBuildings.forEach(b => {
        const bx = b.x * TILE_SIZE;
        const by = b.y * TILE_SIZE;
        const bw = b.w * TILE_SIZE;
        const bh = b.h * TILE_SIZE;

        // Duvar Gövdesi
        ctx.fillStyle = b.wall;
        ctx.fillRect(bx, by, bw, bh);

        // Ahşap Çatı
        ctx.fillStyle = b.roof;
        ctx.fillRect(bx - 4, by - 6, bw + 8, 16);

        // Kapı Girişi
        ctx.fillStyle = '#09090b';
        ctx.fillRect(bx + bw / 2 - 12, by + bh - 24, 24, 24);

        // Tabela & İkon
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`${b.icon} ${b.name}`, bx + 4, by - 10);
    });

    // Sokak Fenerleri
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(6 * TILE_SIZE, 8 * TILE_SIZE, 6, 0, Math.PI * 2);
    ctx.arc(14 * TILE_SIZE, 8 * TILE_SIZE, 6, 0, Math.PI * 2);
    ctx.fill();

    // Madenci Karakteri
    drawMinerSprite(player.x * TILE_SIZE, player.y * TILE_SIZE);
}

function drawMine() {
    ctx.save();
    ctx.translate(-cameraX, -cameraY);

    for (let r = 0; r < MAP_ROWS; r++) {
        if ((r * TILE_SIZE) + TILE_SIZE < cameraY || (r * TILE_SIZE) > cameraY + canvas.height) continue;

        for (let c = 0; c < MAP_COLS; c++) {
            const tile = map[r][c];
            const px = c * TILE_SIZE;
            const py = r * TILE_SIZE;

            if (tile === TILES.FLOOR) {
                ctx.fillStyle = '#18181b';
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                ctx.strokeStyle = '#27272a';
                ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
            } else if (tile === TILES.LADDER_UP) {
                ctx.fillStyle = '#3b82f6';
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = '#ffffff';
                ctx.font = '16px sans-serif';
                ctx.fillText('🪜', px + 6, py + 22);
            } else if (tile in ORE_DATA) {
                ctx.fillStyle = '#27272a';
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = ORE_DATA[tile].color;
                ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
                ctx.strokeStyle = '#3f3f46';
                ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
            }

            if (miningTarget && miningTarget.x === c && miningTarget.y === r) {
                const ratio = miningTarget.progress / miningTarget.hardness;
                ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                ctx.fillRect(px, py + TILE_SIZE - 6, TILE_SIZE * ratio, 6);
            }
        }
    }

    // Düşmanlar
    enemies.forEach(e => {
        const px = e.x * TILE_SIZE;
        const py = e.y * TILE_SIZE;
        if (e.type === 'boss') {
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(px - 8, py - 8, TILE_SIZE + 16, TILE_SIZE + 16);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px monospace';
            ctx.fillText('👹 GOLEM', px - 4, py - 12);
        } else {
            ctx.font = '18px sans-serif';
            ctx.fillText(e.type === 'bat' ? '🦇' : '🕷️', px + 6, py + 22);
        }
    });

    // Madenci Karakteri
    drawMinerSprite(player.x * TILE_SIZE, player.y * TILE_SIZE);

    // Fener Aydınlatması
    const pCenterX = player.x * TILE_SIZE + 16;
    const pCenterY = player.y * TILE_SIZE + 16;
    const lightRadius = (player.lanternRadius * TILE_SIZE) * (player.battery > 0 ? (0.4 + (player.battery / player.maxBattery) * 0.6) : 0.3);

    const darkCanvas = document.createElement('canvas');
    darkCanvas.width = canvas.width;
    darkCanvas.height = canvas.height;
    const darkCtx = darkCanvas.getContext('2d');

    darkCtx.fillStyle = 'rgba(4, 5, 8, 0.96)';
    darkCtx.fillRect(0, 0, darkCanvas.width, darkCanvas.height);
    darkCtx.globalCompositeOperation = 'destination-out';

    const grad = darkCtx.createRadialGradient(
        pCenterX - cameraX, pCenterY - cameraY, TILE_SIZE * 0.5,
        pCenterX - cameraX, pCenterY - cameraY, lightRadius
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.5)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    darkCtx.fillStyle = grad;
    darkCtx.beginPath();
    darkCtx.arc(pCenterX - cameraX, pCenterY - cameraY, lightRadius, 0, Math.PI * 2);
    darkCtx.fill();

    ctx.drawImage(darkCanvas, cameraX, cameraY);
    ctx.restore();
}

function drawHUD() {
    ctx.fillStyle = 'rgba(10, 15, 26, 0.94)';
    ctx.fillRect(0, 0, canvas.width, 38);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, canvas.width, 38);

    ctx.font = 'bold 12px monospace';
    
    // Can
    ctx.fillStyle = '#ef4444';
    ctx.fillText(`${'❤️'.repeat(player.hp)}`, 10, 24);

    // Para
    ctx.fillStyle = '#facc15';
    ctx.fillText(`💰$${player.money}`, 130, 24);

    // Derinlik
    ctx.fillStyle = '#38bdf8';
    const depthMeters = gameState === 'MINE' ? Math.floor(player.y * 7.5) : 0;
    ctx.fillText(`⬇️${depthMeters}m`, 230, 24);

    // Çanta Kapasitesi
    ctx.fillStyle = '#c084fc';
    ctx.fillText(`🎒${player.cargoCount}/${player.backpackCap}`, 320, 24);

    // Kazma Seviyesi
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(`⛏️Lv.${player.pickaxeLevel}`, 425, 24);

    // Fener Barı
    ctx.fillStyle = '#facc15';
    ctx.fillText('🔦', 515, 24);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(535, 12, 85, 14);
    ctx.fillStyle = player.battery > 20 ? '#22c55e' : '#ef4444';
    ctx.fillRect(535, 12, (player.battery / player.maxBattery) * 85, 14);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === 'TOWN') {
        drawTown();
    } else {
        cameraX = player.x * TILE_SIZE - canvas.width / 2;
        cameraY = player.y * TILE_SIZE - canvas.height / 2;
        if (cameraX < 0) cameraX = 0;
        if (cameraY < 0) cameraY = 0;
        drawMine();
    }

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
        ctx.fillRect(p.x - (gameState === 'MINE' ? cameraX : 0), p.y - (gameState === 'MINE' ? cameraY : 0), p.size, p.size);
        ctx.globalAlpha = 1.0;
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y -= 0.7;
        ft.life -= 0.025;
        if (ft.life <= 0) {
            floatingTexts.splice(i, 1);
            continue;
        }
        ctx.fillStyle = ft.color;
        ctx.font = 'bold 12px monospace';
        ctx.globalAlpha = ft.life;
        ctx.fillText(ft.text, ft.x - (gameState === 'MINE' ? cameraX : 0), ft.y - (gameState === 'MINE' ? cameraY : 0));
        ctx.globalAlpha = 1.0;
    }

    drawHUD();
}

function gameLoop() {
    updateEnemies();
    draw();
    requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', (e) => {
    switch (e.key.toLowerCase()) {
        case 'w': case 'arrowup': movePlayer(0, -1); break;
        case 's': case 'arrowdown': movePlayer(0, 1); break;
        case 'a': case 'arrowleft': movePlayer(-1, 0); break;
        case 'd': case 'arrowright': movePlayer(1, 0); break;
        case ' ':
            e.preventDefault();
            interactOrMine();
            break;
    }
});

requestAnimationFrame(gameLoop);