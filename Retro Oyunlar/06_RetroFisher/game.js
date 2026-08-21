const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;


// =====================================================
// DOM
// =====================================================

const moneyText = document.getElementById("moneyText");
const rodText = document.getElementById("rodText");
const depthText = document.getElementById("depthText");
const fishText = document.getElementById("fishText");

const message = document.getElementById("message");
const messageTitle = document.getElementById("messageTitle");
const messageText = document.getElementById("messageText");
const messageButton = document.getElementById("messageButton");


// =====================================================
// CONSTANTS
// =====================================================

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const WATER_TOP = 190;

const FINAL_DEPTH = 100;

const MAX_ROD_LEVEL = 6;


// =====================================================
// GAME STATE
// =====================================================

let gameState = "menu";

let money = 0;

let fishCaught = 0;

let rodLevel = 1;

let depth = 10;

let casting = false;

let waitingForFish = false;

let fishBiting = false;

let currentFish = null;

let biteTimer = 0;

let catchWindow = 0;

let waterOffset = 0;

let particles = [];


// =====================================================
// ROD SYSTEM
// =====================================================

const rods = [

    {
        level: 1,
        name: "WOODEN ROD",
        cost: 0,
        depth: 10
    },

    {
        level: 2,
        name: "COPPER ROD",
        cost: 100,
        depth: 25
    },

    {
        level: 3,
        name: "STEEL ROD",
        cost: 300,
        depth: 40
    },

    {
        level: 4,
        name: "DEEP ROD",
        cost: 650,
        depth: 60
    },

    {
        level: 5,
        name: "ABYSS ROD",
        cost: 1200,
        depth: 80
    },

    {
        level: 6,
        name: "LEGENDARY ROD",
        cost: 2500,
        depth: 100
    }

];


// =====================================================
// FISH SYSTEM
// =====================================================

const fishTypes = [

    {
        name: "SMALL FISH",
        color: "#eeeeee",
        minDepth: 0,
        value: 10,
        rarity: 0.55
    },

    {
        name: "BLUE FISH",
        color: "#42a5f5",
        minDepth: 10,
        value: 25,
        rarity: 0.30
    },

    {
        name: "GOLDEN FISH",
        color: "#ffd54f",
        minDepth: 25,
        value: 60,
        rarity: 0.15
    },

    {
        name: "DEEP FISH",
        color: "#ab47bc",
        minDepth: 40,
        value: 100,
        rarity: 0.10
    },

    {
        name: "ANCIENT FISH",
        color: "#ff7043",
        minDepth: 60,
        value: 180,
        rarity: 0.07
    },

    {
        name: "PHANTOM FISH",
        color: "#80cbc4",
        minDepth: 80,
        value: 300,
        rarity: 0.04
    }

];


// =====================================================
// REGULAR FISH
// =====================================================

function chooseFish() {

    const availableFish =
        fishTypes.filter(
            fish => depth >= fish.minDepth
        );

    let totalRarity = 0;

    for (const fish of availableFish) {

        totalRarity += fish.rarity;
    }

    let random =
        Math.random() * totalRarity;

    for (const fish of availableFish) {

        random -= fish.rarity;

        if (random <= 0) {

            return fish;
        }
    }

    return availableFish[0];
}


// =====================================================
// CURRENT ROD
// =====================================================

function getCurrentRod() {

    return rods[rodLevel - 1];
}


// =====================================================
// NEXT ROD
// =====================================================

function getNextRod() {

    if (
        rodLevel >= MAX_ROD_LEVEL
    ) {

        return null;
    }

    return rods[rodLevel];
}


// =====================================================
// REGION
// =====================================================

function getRegion() {

    if (depth < 25) {

        return "SHALLOW SEA";
    }

    if (depth < 40) {

        return "CORAL ZONE";
    }

    if (depth < 60) {

        return "DEEP SEA";
    }

    if (depth < 80) {

        return "ABYSS";
    }

    if (depth < 100) {

        return "DARK ABYSS";
    }

    return "LEGENDARY ZONE";
}


// =====================================================
// UPGRADE
// =====================================================

function upgradeRod() {

    if (
        gameState !== "playing"
    ) {

        return;
    }


    const nextRod =
        getNextRod();


    if (!nextRod) {

        showMessage(
            "MAXIMUM DEPTH",
            `
            Legendary Rod'a sahipsin.<br><br>

            <strong>100 METRE</strong> derinliğe
            ulaşabilirsin.<br><br>

            Şimdi denizin son sırrını keşfet.
            `,
            "CLOSE"
        );

        return;
    }


    if (
        money < nextRod.cost
    ) {

        showMessage(
            "NOT ENOUGH MONEY",
            `
            <strong>${nextRod.name}</strong><br><br>

            Gerekli para:
            <strong>$${nextRod.cost}</strong><br><br>

            Paran:
            <strong>$${money}</strong>
            `,
            "CLOSE"
        );

        return;
    }


    money -= nextRod.cost;

    rodLevel =
        nextRod.level;

    depth =
        nextRod.depth;


    createParticles(
        500,
        130,
        "#ffd54f",
        35
    );


    updateUI();
}


// =====================================================
// CAST LINE
// =====================================================

function castLine() {

    if (
        gameState !== "playing"
    ) {

        return;
    }


    if (
        casting
    ) {

        reelLine();

        return;
    }


    casting = true;

    waitingForFish = true;

    fishBiting = false;

    currentFish = null;


    /*
     * Legendary Zone'a gelindiyse
     * özel final karşılaşması başlar.
     */

    if (
        depth >= FINAL_DEPTH
    ) {

        startLegendaryEncounter();

        return;
    }


    /*
     * Daha iyi olta daha hızlı balık bulur.
     */

    biteTimer =
        110 -
        rodLevel * 10;


    if (
        biteTimer < 35
    ) {

        biteTimer = 35;
    }
}


// =====================================================
// REEL
// =====================================================

function reelLine() {

    if (
        !casting
    ) {

        return;
    }


    /*
     * Legendary Fish
     */

    if (
        gameState === "legendary"
    ) {

        legendaryReel();

        return;
    }


    /*
     * Normal balık
     */

    if (
        fishBiting
    ) {

        catchFish();

        return;
    }


    /*
     * Erken çekildi.
     */

    casting = false;

    waitingForFish = false;

    fishBiting = false;

    currentFish = null;


    createParticles(
        500,
        250,
        "#4fc3f7",
        8
    );
}


// =====================================================
// NORMAL FISH BITE
// =====================================================

function fishBite() {

    waitingForFish = false;

    fishBiting = true;

    currentFish =
        chooseFish();


    catchWindow =
        90 +
        rodLevel * 10;
}


// =====================================================
// CATCH NORMAL FISH
// =====================================================

function catchFish() {

    if (
        !currentFish
    ) {

        return;
    }


    let value =
        currentFish.value;


    /*
     * Derinlik bonusu
     */

    value +=
        Math.floor(
            depth / 20
        ) * 5;


    money += value;

    fishCaught++;


    createParticles(
        500,
        250,
        currentFish.color,
        30
    );


    casting = false;

    waitingForFish = false;

    fishBiting = false;

    currentFish = null;


    updateUI();
}


// =====================================================
// FISH ESCAPED
// =====================================================

function fishEscaped() {

    casting = false;

    waitingForFish = false;

    fishBiting = false;

    currentFish = null;


    createParticles(
        500,
        250,
        "#777777",
        12
    );
}


// =====================================================
// LEGENDARY FISH SYSTEM
// =====================================================

let legendaryHealth = 0;

let legendaryMaxHealth = 100;

let legendaryTension = 0;

let legendaryTimer = 0;

let legendaryDirection = 1;

let legendaryReeling = false;


// =====================================================
// START LEGENDARY
// =====================================================

function startLegendaryEncounter() {

    gameState = "legendary";

    casting = true;

    waitingForFish = false;

    fishBiting = true;

    currentFish = {

        name: "LEGENDARY FISH",

        color: "#ff5252",

        value: 1000

    };


    legendaryHealth =
        legendaryMaxHealth;

    legendaryTension = 35;

    legendaryTimer = 0;

    legendaryDirection = 1;

    legendaryReeling = false;
}


// =====================================================
// LEGENDARY UPDATE
// =====================================================

function updateLegendary() {

    if (
        gameState !== "legendary"
    ) {

        return;
    }


    legendaryTimer++;


    /*
     * Balık sürekli çekiyor.
     */

    legendaryTension +=
        0.08;


    /*
     * Tension yükselirse
     * misina kopmaya yaklaşır.
     */

    if (
        legendaryTension > 100
    ) {

        legendaryFail();

        return;
    }


    /*
     * Oyuncu çektiğinde
     * balığın canı azalır.
     */

    if (
        legendaryReeling
    ) {

        legendaryHealth -= 0.8;

        legendaryTension -= 0.7;

        if (
            legendaryTension < 0
        ) {

            legendaryTension = 0;
        }


        /*
         * Balık ara sıra
         * oyuncuya karşı koyuyor.
         */

        if (
            legendaryTimer % 40 === 0
        ) {

            legendaryDirection *= -1;
        }
    }


    /*
     * Her birkaç saniyede
     * balık daha güçlü çekiyor.
     */

    if (
        legendaryTimer % 90 === 0
    ) {

        legendaryTension += 8;
    }


    if (
        legendaryHealth <= 0
    ) {

        legendarySuccess();
    }
}


// =====================================================
// LEGENDARY REEL
// =====================================================

function legendaryReel() {

    if (
        gameState !== "legendary"
    ) {

        return;
    }


    legendaryReeling =
        !legendaryReeling;


    if (
        legendaryReeling
    ) {

        createParticles(
            500,
            300,
            "#ffd54f",
            5
        );
    }
}


// =====================================================
// LEGENDARY SUCCESS
// =====================================================

function legendarySuccess() {

    gameState =
        "victory";


    casting = false;

    fishBiting = false;


    money += 1000;

    fishCaught++;


    createParticles(
        500,
        280,
        "#ffd54f",
        80
    );


    updateUI();


    showMessage(
        "YOU CONQUERED THE DEEP",

        `
        🐋 <strong>LEGENDARY FISH</strong><br><br>

        Denizlerin en derin noktasındaki
        efsanevi balığı yakaladın!<br><br>

        ÖDÜL:
        <strong>$1000</strong><br><br>

        TOPLAM PARA:
        <strong>$${money}</strong><br><br>

        BALIK:
        <strong>${fishCaught}</strong><br><br>

        <strong>THE END</strong>
        `,

        "PLAY AGAIN"
    );
}


// =====================================================
// LEGENDARY FAIL
// =====================================================

function legendaryFail() {

    gameState =
        "playing";


    casting = false;

    fishBiting = false;

    legendaryReeling = false;


    currentFish = null;


    showMessage(
        "THE FISH ESCAPED",

        `
        🐋 Legendary Fish misinayı kopardı!<br><br>

        Pes etme.<br>
        Tekrar 100 metreye inip
        onu yeniden deneyebilirsin.
        `,

        "CLOSE"
    );
}


// =====================================================
// UPDATE FISHING
// =====================================================

function updateFishing() {

    if (
        gameState === "legendary"
    ) {

        updateLegendary();

        return;
    }


    if (
        !casting
    ) {

        return;
    }


    if (
        waitingForFish
    ) {

        biteTimer--;


        if (
            biteTimer <= 0
        ) {

            fishBite();
        }
    }


    if (
        fishBiting
    ) {

        catchWindow--;


        if (
            catchWindow <= 0
        ) {

            fishEscaped();
        }
    }
}


// =====================================================
// PARTICLES
// =====================================================

function createParticles(
    x,
    y,
    color,
    amount
) {

    for (
        let i = 0;
        i < amount;
        i++
    ) {

        particles.push({

            x: x,

            y: y,

            vx:
                (Math.random() - 0.5) * 6,

            vy:
                (Math.random() - 0.5) * 6,

            life:
                20 +
                Math.random() * 30,

            color: color

        });
    }
}


function updateParticles() {

    for (
        let i = particles.length - 1;
        i >= 0;
        i--
    ) {

        const p =
            particles[i];


        p.x += p.vx;

        p.y += p.vy;

        p.vy += 0.08;

        p.life--;


        if (
            p.life <= 0
        ) {

            particles.splice(i, 1);
        }
    }
}


function drawParticles() {

    for (const p of particles) {

        ctx.globalAlpha =
            p.life / 50;

        ctx.fillStyle =
            p.color;

        ctx.fillRect(
            p.x,
            p.y,
            4,
            4
        );
    }

    ctx.globalAlpha = 1;
}


// =====================================================
// BACKGROUND
// =====================================================

function drawBackground() {

    /*
     * Sky
     */

    ctx.fillStyle =
        "#10243a";

    ctx.fillRect(
        0,
        0,
        WIDTH,
        WATER_TOP
    );


    /*
     * Sun
     */

    ctx.fillStyle =
        "#ffd54f";

    ctx.fillRect(
        760,
        55,
        60,
        60
    );


    /*
     * Clouds
     */

    ctx.fillStyle =
        "#d9f3ff";

    ctx.fillRect(
        100,
        80,
        100,
        18
    );

    ctx.fillRect(
        130,
        65,
        50,
        20
    );


    ctx.fillRect(
        280,
        100,
        120,
        18
    );

    ctx.fillRect(
        320,
        85,
        50,
        20
    );
}


// =====================================================
// WATER
// =====================================================

function drawWater() {

    /*
     * Shallow water
     */

    ctx.fillStyle =
        "#0b4058";

    ctx.fillRect(
        0,
        WATER_TOP,
        WIDTH,
        HEIGHT - WATER_TOP
    );


    /*
     * Deeper zones
     */

    if (
        depth >= 40
    ) {

        ctx.fillStyle =
            "rgba(20,0,60,0.18)";

        ctx.fillRect(
            0,
            360,
            WIDTH,
            240
        );
    }


    if (
        depth >= 80
    ) {

        ctx.fillStyle =
            "rgba(0,0,20,0.28)";

        ctx.fillRect(
            0,
            450,
            WIDTH,
            150
        );
    }


    /*
     * Water surface
     */

    ctx.fillStyle =
        "#4fc3f7";

    ctx.fillRect(
        0,
        WATER_TOP,
        WIDTH,
        5
    );


    /*
     * Water movement
     */

    for (
        let y = WATER_TOP + 25;
        y < HEIGHT;
        y += 35
    ) {

        for (
            let x =
                -100 + waterOffset;
            x < WIDTH;
            x += 130
        ) {

            ctx.fillStyle =
                "rgba(100,200,230,0.18)";

            ctx.fillRect(
                x,
                y,
                60,
                3
            );
        }
    }


    /*
     * Depth darkness
     */

    if (
        depth >= 60
    ) {

        ctx.fillStyle =
            "rgba(0,0,0,0.12)";

        ctx.fillRect(
            0,
            400,
            WIDTH,
            200
        );
    }


    if (
        depth >= 80
    ) {

        ctx.fillStyle =
            "rgba(0,0,0,0.15)";

        ctx.fillRect(
            0,
            480,
            WIDTH,
            120
        );
    }
}


// =====================================================
// BOAT
// =====================================================

function drawBoat() {

    ctx.fillStyle =
        "#8d5524";

    ctx.beginPath();

    ctx.moveTo(
        350,
        170
    );

    ctx.lineTo(
        650,
        170
    );

    ctx.lineTo(
        600,
        215
    );

    ctx.lineTo(
        400,
        215
    );

    ctx.closePath();

    ctx.fill();


    ctx.fillStyle =
        "#c68642";

    ctx.fillRect(
        390,
        155,
        220,
        20
    );


    /*
     * Fisher
     */

    ctx.fillStyle =
        "#f1c27d";

    ctx.fillRect(
        490,
        115,
        22,
        35
    );


    /*
     * Hat
     */

    ctx.fillStyle =
        "#e8b923";

    ctx.fillRect(
        480,
        105,
        45,
        10
    );

    ctx.fillRect(
        488,
        95,
        30,
        10
    );
}


// =====================================================
// ROD
// =====================================================

function drawFishingRod() {

    ctx.strokeStyle =
        "#d6b36a";

    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.moveTo(
        530,
        150
    );

    ctx.lineTo(
        570,
        90
    );

    ctx.stroke();


    /*
     * Fishing line
     */

    ctx.strokeStyle =
        "#dceff5";

    ctx.lineWidth = 1;

    ctx.beginPath();

    ctx.moveTo(
        570,
        90
    );

    ctx.lineTo(
        500,
        250
    );

    ctx.stroke();


    /*
     * Hook
     */

    ctx.strokeStyle =
        "#ffffff";

    ctx.beginPath();

    ctx.arc(
        500,
        255,
        6,
        0,
        Math.PI
    );

    ctx.stroke();


    /*
     * Bite indicator
     */

    if (
        fishBiting
    ) {

        ctx.fillStyle =
            "#ffd54f";

        ctx.font =
            "bold 20px Courier New";

        ctx.fillText(
            "!",
            520,
            240
        );
    }
}


// =====================================================
// FISH
// =====================================================

function drawFish() {

    if (
        !currentFish
    ) {

        return;
    }


    let fishX = 500;

    let fishY = 300;


    /*
     * Legendary Fish
     */

    if (
        gameState === "legendary"
    ) {

        fishX = 500;

        fishY = 330;


        ctx.shadowColor =
            "#ff5252";

        ctx.shadowBlur = 25;

        ctx.fillStyle =
            "#ff5252";


        /*
         * Large body
         */

        ctx.fillRect(
            fishX - 70,
            fishY - 30,
            140,
            60
        );


        /*
         * Tail
         */

        ctx.beginPath();

        ctx.moveTo(
            fishX - 70,
            fishY
        );

        ctx.lineTo(
            fishX - 110,
            fishY - 40
        );

        ctx.lineTo(
            fishX - 110,
            fishY + 40
        );

        ctx.closePath();

        ctx.fill();


        /*
         * Eye
         */

        ctx.fillStyle =
            "#ffffff";

        ctx.fillRect(
            fishX + 35,
            fishY - 15,
            14,
            14
        );


        ctx.fillStyle =
            "#000000";

        ctx.fillRect(
            fishX + 40,
            fishY - 10,
            6,
            6
        );


        ctx.shadowBlur = 0;


        ctx.fillStyle =
            "#ffffff";

        ctx.font =
            "bold 18px Courier New";

        ctx.fillText(
            "LEGENDARY FISH",
            415,
            fishY + 70
        );


        return;
    }


    /*
     * Normal Fish
     */

    ctx.fillStyle =
        currentFish.color;


    ctx.fillRect(
        fishX - 25,
        fishY - 10,
        50,
        20
    );


    /*
     * Tail
     */

    ctx.beginPath();

    ctx.moveTo(
        fishX - 25,
        fishY
    );

    ctx.lineTo(
        fishX - 40,
        fishY - 15
    );

    ctx.lineTo(
        fishX - 40,
        fishY + 15
    );

    ctx.closePath();

    ctx.fill();


    /*
     * Eye
     */

    ctx.fillStyle =
        "#111";

    ctx.fillRect(
        fishX + 12,
        fishY - 5,
        5,
        5
    );


    /*
     * Name
     */

    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "bold 13px Courier New";

    ctx.fillText(
        currentFish.name,
        fishX - 55,
        fishY + 35
    );
}


// =====================================================
// DEPTH INDICATOR
// =====================================================

function drawDepthIndicator() {

    const x = 40;

    const y = 230;

    const height = 270;


    ctx.strokeStyle =
        "#4fc3f7";

    ctx.lineWidth = 2;

    ctx.strokeRect(
        x,
        y,
        25,
        height
    );


    const ratio =
        depth / FINAL_DEPTH;


    const markerY =
        y +
        height -
        (
            Math.min(
                ratio,
                1
            ) *
            height
        );


    ctx.fillStyle =
        "#ffd54f";

    ctx.fillRect(
        x - 4,
        markerY,
        33,
        8
    );


    /*
     * 100m marker
     */

    ctx.fillStyle =
        "#ff5252";

    ctx.font =
        "10px Courier New";

    ctx.fillText(
        "100m",
        25,
        y - 10
    );
}


// =====================================================
// SHOP INFO
// =====================================================

function drawShopInfo() {

    if (
        gameState !== "playing" &&
        gameState !== "legendary"
    ) {

        return;
    }


    const nextRod =
        getNextRod();


    ctx.fillStyle =
        "rgba(5,10,18,0.85)";

    ctx.fillRect(
        710,
        70,
        260,
        100
    );


    ctx.strokeStyle =
        "#ffd54f";

    ctx.strokeRect(
        710,
        70,
        260,
        100
    );


    ctx.fillStyle =
        "#ffd54f";

    ctx.font =
        "bold 14px Courier New";

    ctx.fillText(
        getRegion(),
        725,
        93
    );


    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "12px Courier New";


    if (
        nextRod
    ) {

        ctx.fillText(
            `NEXT: ${nextRod.name}`,
            725,
            118
        );

        ctx.fillText(
            `COST: $${nextRod.cost}`,
            725,
            137
        );

        ctx.fillText(
            `DEPTH: ${nextRod.depth}m`,
            725,
            156
        );

    } else {

        ctx.fillText(
            "LEGENDARY ROD",
            725,
            118
        );

        ctx.fillText(
            "FINAL DEPTH: 100m",
            725,
            137
        );

        ctx.fillStyle =
            "#ff5252";

        ctx.fillText(
            "THE FINAL FISH AWAITS",
            725,
            156
        );
    }
}


// =====================================================
// LEGENDARY UI
// =====================================================

function drawLegendaryUI() {

    if (
        gameState !== "legendary"
    ) {

        return;
    }


    /*
     * Fish health
     */

    const barX = 300;

    const barY = 80;

    const barWidth = 400;

    const barHeight = 25;


    ctx.fillStyle =
        "#111";

    ctx.fillRect(
        barX,
        barY,
        barWidth,
        barHeight
    );


    ctx.fillStyle =
        "#ff5252";

    ctx.fillRect(
        barX,
        barY,
        barWidth *
        (
            legendaryHealth /
            legendaryMaxHealth
        ),
        barHeight
    );


    ctx.strokeStyle =
        "#ffffff";

    ctx.strokeRect(
        barX,
        barY,
        barWidth,
        barHeight
    );


    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "bold 14px Courier New";

    ctx.fillText(
        "LEGENDARY FISH",
        420,
        70
    );


    /*
     * Tension
     */

    const tensionY = 115;


    ctx.fillStyle =
        "#111";

    ctx.fillRect(
        barX,
        tensionY,
        barWidth,
        15
    );


    ctx.fillStyle =
        legendaryTension > 75
            ? "#ff5252"
            : "#ffd54f";


    ctx.fillRect(
        barX,
        tensionY,
        barWidth *
        (
            legendaryTension / 100
        ),
        15
    );


    ctx.strokeStyle =
        "#ffffff";

    ctx.strokeRect(
        barX,
        tensionY,
        barWidth,
        15
    );


    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "11px Courier New";

    ctx.fillText(
        "LINE TENSION",
        300,
        145
    );


    /*
     * Instructions
     */

    ctx.fillStyle =
        "#ffd54f";

    ctx.font =
        "bold 16px Courier New";

    ctx.fillText(
        legendaryReeling
            ? "REELING... KEEP GOING!"
            : "SPACE → REEL THE LEGENDARY FISH",
        330,
        560
    );
}


// =====================================================
// UI UPDATE
// =====================================================

function updateUI() {

    moneyText.textContent =
        money;

    rodText.textContent =
        rodLevel;

    depthText.textContent =
        depth;

    fishText.textContent =
        fishCaught;
}


// =====================================================
// MESSAGE
// =====================================================

function showMessage(
    title,
    text,
    buttonText
) {

    messageTitle.textContent =
        title;

    messageText.innerHTML =
        text;

    messageButton.textContent =
        buttonText;

    message.style.display =
        "block";
}


// =====================================================
// START / RESET
// =====================================================

function startGame() {

    gameState =
        "playing";


    money = 0;

    fishCaught = 0;

    rodLevel = 1;

    depth = 10;


    casting = false;

    waitingForFish = false;

    fishBiting = false;

    currentFish = null;


    legendaryHealth =
        legendaryMaxHealth;

    legendaryTension = 0;

    legendaryReeling = false;


    particles = [];


    updateUI();


    message.style.display =
        "none";
}


// =====================================================
// KEYBOARD
// =====================================================

document.addEventListener(
    "keydown",
    function(event) {

        /*
         * SPACE
         */

        if (
            event.code === "Space"
        ) {

            event.preventDefault();


            if (
                gameState === "playing"
            ) {

                castLine();

            }

            else if (
                gameState === "legendary"
            ) {

                reelLine();
            }
        }


        /*
         * UPGRADE
         */

        if (
            event.key.toLowerCase() === "u"
        ) {

            upgradeRod();
        }


        /*
         * PAUSE
         */

        if (
            event.key.toLowerCase() === "p"
        ) {

            if (
                gameState === "playing"
            ) {

                gameState =
                    "paused";


                showMessage(
                    "PAUSED",
                    "Devam etmek için P tuşuna bas.",
                    "RESUME"
                );
            }

            else if (
                gameState === "paused"
            ) {

                gameState =
                    "playing";

                message.style.display =
                    "none";
            }
        }
    }
);


// =====================================================
// MESSAGE BUTTON
// =====================================================

messageButton.addEventListener(
    "click",
    function() {

        /*
         * Start
         */

        if (
            gameState === "menu"
        ) {

            startGame();

            return;
        }


        /*
         * Victory
         */

        if (
            gameState === "victory"
        ) {

            startGame();

            return;
        }


        /*
         * Pause
         */

        if (
            gameState === "paused"
        ) {

            gameState =
                "playing";

            message.style.display =
                "none";

            return;
        }


        /*
         * Normal info message
         */

        if (
            gameState === "playing"
        ) {

            message.style.display =
                "none";
        }
    }
);


// =====================================================
// UPDATE
// =====================================================

function update() {

    if (
        gameState === "playing" ||
        gameState === "legendary"
    ) {

        updateFishing();


        waterOffset -= 0.5;


        if (
            waterOffset < -130
        ) {

            waterOffset = 0;
        }
    }


    updateParticles();
}


// =====================================================
// DRAW
// =====================================================

function draw() {

    ctx.clearRect(
        0,
        0,
        WIDTH,
        HEIGHT
    );


    drawBackground();

    drawWater();

    drawBoat();

    drawFishingRod();

    drawFish();

    drawDepthIndicator();

    drawShopInfo();

    drawLegendaryUI();

    drawParticles();


    /*
     * Normal fishing status
     */

    if (
        gameState === "playing"
    ) {

        ctx.font =
            "bold 15px Courier New";


        if (
            !casting
        ) {

            ctx.fillStyle =
                "#ffffff";

            ctx.fillText(
                "SPACE → CAST LINE",
                400,
                550
            );

        }

        else if (
            waitingForFish
        ) {

            ctx.fillStyle =
                "#4fc3f7";

            ctx.fillText(
                "WAITING FOR FISH...",
                400,
                550
            );

        }

        else if (
            fishBiting
        ) {

            ctx.fillStyle =
                "#ffd54f";

            ctx.fillText(
                "!!! REEL NOW !!!",
                400,
                550
            );
        }
    }
}


// =====================================================
// GAME LOOP
// =====================================================

function gameLoop() {

    update();

    draw();

    requestAnimationFrame(
        gameLoop
    );
}


// =====================================================
// MENU
// =====================================================

showMessage(
    "RETRO FISHER",

    `
    Denizlerin en derin noktasına ulaş
    ve efsanevi balığı yakala!<br><br>

    🎣 <strong>SPACE</strong> → Olta at / çek<br>
    💰 Balık yakala ve para kazan<br>
    ⚙️ <strong>U</strong> → Oltanı geliştir<br>
    🌊 Daha derine in<br><br>

    <strong>100 METRE</strong>'de
    Legendary Fish seni bekliyor.
    `,

    "START"
);


// =====================================================
// START LOOP
// =====================================================

gameLoop();