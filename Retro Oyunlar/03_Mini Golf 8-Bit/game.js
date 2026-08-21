const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

// ----------------------------------------------------
// DOM
// ----------------------------------------------------

const levelText = document.getElementById("levelText");
const parText = document.getElementById("parText");
const strokeText = document.getElementById("strokeText");
const bestText = document.getElementById("bestText");

const message = document.getElementById("message");
const messageTitle = document.getElementById("messageTitle");
const messageText = document.getElementById("messageText");
const messageButton = document.getElementById("messageButton");

const powerBar = document.getElementById("powerBar");
const powerFill = document.getElementById("powerFill");

// ----------------------------------------------------
// CONSTANTS
// ----------------------------------------------------

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const FRICTION = 0.985;
const MAX_POWER = 15;

const BALL_RADIUS = 9;
const HOLE_RADIUS = 13;

// ----------------------------------------------------
// GAME STATE
// ----------------------------------------------------

let currentLevel = 0;
let strokes = 0;

let gameWon = false;
let gameOver = false;

let mouseX = 0;
let mouseY = 0;

let isMoving = false;

let bestScores = JSON.parse(
    localStorage.getItem("miniGolfBestScores") || "{}"
);

// ----------------------------------------------------
// LEVELS
// ----------------------------------------------------

const levels = [

    {
        par: 3,

        start: {
            x: 120,
            y: 300
        },

        hole: {
            x: 850,
            y: 300
        },

        walls: [

            {
                x: 40,
                y: 40,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 535,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 935,
                y: 40,
                width: 25,
                height: 520
            }

        ],

        sand: [],

        water: [],

        obstacles: []
    },

    // LEVEL 2
    {
        par: 3,

        start: {
            x: 130,
            y: 470
        },

        hole: {
            x: 850,
            y: 120
        },

        walls: [

            {
                x: 40,
                y: 40,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 535,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 935,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 300,
                y: 180,
                width: 25,
                height: 250
            },

            {
                x: 650,
                y: 170,
                width: 25,
                height: 250
            }

        ],

        sand: [

            {
                x: 360,
                y: 80,
                width: 200,
                height: 130
            }

        ],

        water: [],

        obstacles: []
    },

    // LEVEL 3
    {
        par: 4,

        start: {
            x: 120,
            y: 300
        },

        hole: {
            x: 860,
            y: 300
        },

        walls: [

            {
                x: 40,
                y: 40,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 535,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 935,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 250,
                y: 40,
                width: 25,
                height: 170
            },

            {
                x: 250,
                y: 390,
                width: 25,
                height: 170
            },

            {
                x: 700,
                y: 40,
                width: 25,
                height: 170
            },

            {
                x: 700,
                y: 390,
                width: 25,
                height: 170
            }

        ],

        sand: [

            {
                x: 300,
                y: 250,
                width: 150,
                height: 100
            }

        ],

        water: [

            {
                x: 480,
                y: 180,
                width: 160,
                height: 240
            }

        ],

        obstacles: []
    },

    // LEVEL 4
    {
        par: 4,

        start: {
            x: 130,
            y: 480
        },

        hole: {
            x: 850,
            y: 120
        },

        walls: [

            {
                x: 40,
                y: 40,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 535,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 935,
                y: 40,
                width: 25,
                height: 520
            }

        ],

        sand: [],

        water: [

            {
                x: 350,
                y: 180,
                width: 300,
                height: 80
            }

        ],

        obstacles: [

            {
                x: 500,
                y: 300,
                width: 160,
                height: 12,
                angle: 0,
                speed: 0.025
            }

        ]
    },

    // LEVEL 5
    {
        par: 5,

        start: {
            x: 110,
            y: 500
        },

        hole: {
            x: 870,
            y: 100
        },

        walls: [

            {
                x: 40,
                y: 40,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 535,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 935,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 280,
                y: 200,
                width: 25,
                height: 250
            },

            {
                x: 690,
                y: 150,
                width: 25,
                height: 250
            }

        ],

        sand: [

            {
                x: 320,
                y: 80,
                width: 200,
                height: 120
            },

            {
                x: 400,
                y: 400,
                width: 180,
                height: 100
            }

        ],

        water: [

            {
                x: 480,
                y: 250,
                width: 180,
                height: 100
            }

        ],

        obstacles: [

            {
                x: 520,
                y: 180,
                width: 140,
                height: 10,
                angle: 0,
                speed: 0.035
            }

        ]
    },

    // LEVEL 6
    {
        par: 4,

        start: {
            x: 120,
            y: 300
        },

        hole: {
            x: 850,
            y: 300
        },

        walls: [

            {
                x: 40,
                y: 40,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 535,
                width: 920,
                height: 25
            },

            {
                x: 40,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 935,
                y: 40,
                width: 25,
                height: 520
            },

            {
                x: 200,
                y: 100,
                width: 25,
                height: 150
            },

            {
                x: 200,
                y: 350,
                width: 25,
                height: 150
            },

            {
                x: 780,
                y: 100,
                width: 25,
                height: 150
            },

            {
                x: 780,
                y: 350,
                width: 25,
                height: 150
            }

        ],

        sand: [

            {
                x: 300,
                y: 80,
                width: 180,
                height: 100
            },

            {
                x: 500,
                y: 420,
                width: 180,
                height: 90
            }

        ],

        water: [

            {
                x: 350,
                y: 250,
                width: 300,
                height: 100
            }

        ],

        obstacles: [

            {
                x: 500,
                y: 300,
                width: 200,
                height: 12,
                angle: 0,
                speed: 0.04
            },

            {
                x: 600,
                y: 170,
                width: 100,
                height: 12,
                angle: 0,
                speed: -0.03
            }

        ]
    }

];

// ----------------------------------------------------
// BALL
// ----------------------------------------------------

const ball = {

    x: 0,
    y: 0,

    vx: 0,
    vy: 0,

    radius: BALL_RADIUS,

    reset() {

        const level = levels[currentLevel];

        this.x = level.start.x;
        this.y = level.start.y;

        this.vx = 0;
        this.vy = 0;

        isMoving = false;
    },

    update() {

        if (!isMoving) {
            return;
        }

        this.x += this.vx;
        this.y += this.vy;

        this.vx *= FRICTION;
        this.vy *= FRICTION;

        const level = levels[currentLevel];

        // Kum alanı
        if (isInsideSand(this.x, this.y)) {

            this.vx *= 0.965;
            this.vy *= 0.965;

        }

        // Su
        if (isInsideWater(this.x, this.y)) {

            waterPenalty();

            return;
        }

        // Duvar çarpışmaları
        checkWallCollisions();

        // Hareketli engeller
        checkObstacleCollisions();

        // Delik
        checkHole();

        // Top durdu mu?
        const speed = Math.sqrt(
            this.vx * this.vx +
            this.vy * this.vy
        );

        if (speed < 0.08) {

            this.vx = 0;
            this.vy = 0;

            isMoving = false;
        }
    },

    draw() {

        // Gölge
        ctx.fillStyle = "rgba(0,0,0,0.3)";

        ctx.beginPath();

        ctx.arc(
            this.x + 3,
            this.y + 4,
            this.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Top
        ctx.fillStyle = "#fff";

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Pixel highlight
        ctx.fillStyle = "#d9d9d9";

        ctx.fillRect(
            this.x - 4,
            this.y - 4,
            3,
            3
        );
    }

};

// ----------------------------------------------------
// AIM SYSTEM
// ----------------------------------------------------

function drawAim() {

    if (isMoving || gameWon || gameOver) {
        return;
    }

    const dx = ball.x - mouseX;
    const dy = ball.y - mouseY;

    const distance = Math.sqrt(
        dx * dx +
        dy * dy
    );

    if (distance < 10) {
        return;
    }

    const power = Math.min(
        distance / 100,
        1
    );

    const angle = Math.atan2(
        dy,
        dx
    );

    const lineLength = 70 + power * 100;

    const endX =
        ball.x +
        Math.cos(angle) *
        lineLength;

    const endY =
        ball.y +
        Math.sin(angle) *
        lineLength;

    // Aim çizgisi
    ctx.strokeStyle = "#ffe66d";
    ctx.lineWidth = 3;

    ctx.setLineDash([8, 6]);

    ctx.beginPath();

    ctx.moveTo(
        ball.x,
        ball.y
    );

    ctx.lineTo(
        endX,
        endY
    );

    ctx.stroke();

    ctx.setLineDash([]);

    // Güç oku
    ctx.fillStyle = "#ffe66d";

    ctx.beginPath();

    ctx.arc(
        endX,
        endY,
        5,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Power bar
    powerBar.style.display = "block";

    powerFill.style.width =
        `${power * 100}%`;
}

// ----------------------------------------------------
// SHOOT
// ----------------------------------------------------

function shoot() {

    if (
        isMoving ||
        gameWon ||
        gameOver
    ) {
        return;
    }

    const dx = ball.x - mouseX;
    const dy = ball.y - mouseY;

    const distance = Math.sqrt(
        dx * dx +
        dy * dy
    );

    if (distance < 10) {
        return;
    }

    const power = Math.min(
        distance / 100,
        1
    );

    const angle = Math.atan2(
        dy,
        dx
    );

    ball.vx =
        Math.cos(angle) *
        power *
        MAX_POWER;

    ball.vy =
        Math.sin(angle) *
        power *
        MAX_POWER;

    strokes++;

    updateHUD();

    isMoving = true;

    powerBar.style.display = "none";
}

// ----------------------------------------------------
// COLLISION
// ----------------------------------------------------

function checkWallCollisions() {

    const level = levels[currentLevel];

    for (const wall of level.walls) {

        const closestX = Math.max(
            wall.x,
            Math.min(
                ball.x,
                wall.x + wall.width
            )
        );

        const closestY = Math.max(
            wall.y,
            Math.min(
                ball.y,
                wall.y + wall.height
            )
        );

        const dx =
            ball.x - closestX;

        const dy =
            ball.y - closestY;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );

        if (distance < ball.radius) {

            if (
                Math.abs(dx) >
                Math.abs(dy)
            ) {

                ball.vx *= -0.8;

                if (dx > 0) {
                    ball.x =
                        wall.x +
                        wall.width +
                        ball.radius;
                } else {
                    ball.x =
                        wall.x -
                        ball.radius;
                }

            } else {

                ball.vy *= -0.8;

                if (dy > 0) {
                    ball.y =
                        wall.y +
                        wall.height +
                        ball.radius;
                } else {
                    ball.y =
                        wall.y -
                        ball.radius;
                }
            }
        }
    }
}

// ----------------------------------------------------
// MOVING OBSTACLES
// ----------------------------------------------------

function updateObstacles() {

    const level = levels[currentLevel];

    for (const obstacle of level.obstacles) {

        obstacle.angle += obstacle.speed;
    }
}

function checkObstacleCollisions() {

    const level = levels[currentLevel];

    for (const obstacle of level.obstacles) {

        const dx =
            ball.x -
            obstacle.x;

        const dy =
            ball.y -
            obstacle.y;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );

        const radius =
            obstacle.width / 2;

        if (
            distance <
            radius + ball.radius
        ) {

            const angle =
                Math.atan2(dy, dx);

            const force = 5;

            ball.vx =
                Math.cos(angle) *
                force;

            ball.vy =
                Math.sin(angle) *
                force;
        }
    }
}

// ----------------------------------------------------
// HOLE
// ----------------------------------------------------

function checkHole() {

    const level =
        levels[currentLevel];

    const dx =
        ball.x -
        level.hole.x;

    const dy =
        ball.y -
        level.hole.y;

    const distance =
        Math.sqrt(
            dx * dx +
            dy * dy
        );

    if (
        distance <
        HOLE_RADIUS
    ) {

        ball.vx = 0;
        ball.vy = 0;

        isMoving = false;

        gameWon = true;

        finishLevel();
    }
}

// ----------------------------------------------------
// WATER
// ----------------------------------------------------

function waterPenalty() {

    isMoving = false;

    strokes++;

    ball.reset();

    updateHUD();

    showTemporaryMessage(
        "WATER!",
        "Top suya girdi. +1 vuruş cezası."
    );
}

// ----------------------------------------------------
// AREA CHECKS
// ----------------------------------------------------

function isInsideSand(x, y) {

    const level = levels[currentLevel];

    return level.sand.some(area => {

        return (
            x > area.x &&
            x < area.x + area.width &&
            y > area.y &&
            y < area.y + area.height
        );
    });
}

function isInsideWater(x, y) {

    const level = levels[currentLevel];

    return level.water.some(area => {

        return (
            x > area.x &&
            x < area.x + area.width &&
            y > area.y &&
            y < area.y + area.height
        );
    });
}

// ----------------------------------------------------
// DRAW BACKGROUND
// ----------------------------------------------------

function drawBackground() {

    // Grass
    ctx.fillStyle = "#2d6a4f";

    ctx.fillRect(
        0,
        0,
        WIDTH,
        HEIGHT
    );

    // Pixel grass pattern
    ctx.fillStyle = "#39785a";

    for (
        let x = 70;
        x < 940;
        x += 40
    ) {

        for (
            let y = 70;
            y < 535;
            y += 40
        ) {

            ctx.fillRect(
                x,
                y,
                3,
                3
            );
        }
    }
}

// ----------------------------------------------------
// DRAW WALLS
// ----------------------------------------------------

function drawWalls() {

    const level = levels[currentLevel];

    for (const wall of level.walls) {

        ctx.fillStyle = "#5c4634";

        ctx.fillRect(
            wall.x,
            wall.y,
            wall.width,
            wall.height
        );

        ctx.fillStyle = "#8a6a4b";

        ctx.fillRect(
            wall.x,
            wall.y,
            wall.width,
            4
        );
    }
}

// ----------------------------------------------------
// DRAW SAND
// ----------------------------------------------------

function drawSand() {

    const level = levels[currentLevel];

    for (const area of level.sand) {

        ctx.fillStyle = "#d8bd72";

        ctx.fillRect(
            area.x,
            area.y,
            area.width,
            area.height
        );

        ctx.fillStyle = "#c5a85d";

        for (
            let x = area.x + 8;
            x < area.x + area.width;
            x += 18
        ) {

            for (
                let y = area.y + 8;
                y < area.y + area.height;
                y += 18
            ) {

                ctx.fillRect(
                    x,
                    y,
                    2,
                    2
                );
            }
        }
    }
}

// ----------------------------------------------------
// DRAW WATER
// ----------------------------------------------------

function drawWater() {

    const level = levels[currentLevel];

    for (const area of level.water) {

        ctx.fillStyle = "#277da1";

        ctx.fillRect(
            area.x,
            area.y,
            area.width,
            area.height
        );

        ctx.strokeStyle = "#4cc9f0";

        ctx.lineWidth = 2;

        for (
            let y = area.y + 12;
            y < area.y + area.height;
            y += 20
        ) {

            ctx.beginPath();

            ctx.moveTo(
                area.x + 10,
                y
            );

            ctx.lineTo(
                area.x + area.width - 10,
                y
            );

            ctx.stroke();
        }
    }
}

// ----------------------------------------------------
// DRAW HOLE
// ----------------------------------------------------

function drawHole() {

    const level =
        levels[currentLevel];

    ctx.fillStyle = "#111";

    ctx.beginPath();

    ctx.arc(
        level.hole.x,
        level.hole.y,
        HOLE_RADIUS,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Flag pole
    ctx.strokeStyle = "#f4e8c1";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(
        level.hole.x,
        level.hole.y
    );

    ctx.lineTo(
        level.hole.x,
        level.hole.y - 45
    );

    ctx.stroke();

    // Flag
    ctx.fillStyle = "#e85d75";

    ctx.beginPath();

    ctx.moveTo(
        level.hole.x,
        level.hole.y - 45
    );

    ctx.lineTo(
        level.hole.x + 25,
        level.hole.y - 36
    );

    ctx.lineTo(
        level.hole.x,
        level.hole.y - 27
    );

    ctx.fill();
}

// ----------------------------------------------------
// DRAW OBSTACLES
// ----------------------------------------------------

function drawObstacles() {

    const level = levels[currentLevel];

    for (const obstacle of level.obstacles) {

        ctx.save();

        ctx.translate(
            obstacle.x,
            obstacle.y
        );

        ctx.rotate(
            obstacle.angle
        );

        ctx.fillStyle = "#e85d75";

        ctx.fillRect(
            -obstacle.width / 2,
            -obstacle.height / 2,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#ffe66d";

        ctx.fillRect(
            -obstacle.width / 2,
            -obstacle.height / 2,
            10,
            obstacle.height
        );

        ctx.restore();
    }
}

// ----------------------------------------------------
// LEVEL DRAW
// ----------------------------------------------------

function drawLevel() {

    drawBackground();

    drawSand();

    drawWater();

    drawWalls();

    drawObstacles();

    drawHole();

    drawAim();

    ball.draw();
}

// ----------------------------------------------------
// HUD
// ----------------------------------------------------

function updateHUD() {

    const level =
        levels[currentLevel];

    levelText.textContent =
        currentLevel + 1;

    parText.textContent =
        level.par;

    strokeText.textContent =
        strokes;

    const best =
        bestScores[currentLevel];

    bestText.textContent =
        best ? best : "-";
}

// ----------------------------------------------------
// FINISH LEVEL
// ----------------------------------------------------

function finishLevel() {

    const level =
        levels[currentLevel];

    const par =
        level.par;

    let result = "";

    if (strokes === 1) {

        result =
            "🏆 HOLE IN ONE!";

    } else if (strokes < par) {

        result =
            "🐦 BIRDIE!";

    } else if (strokes === par) {

        result =
            "⛳ PAR!";

    } else {

        result =
            `+${strokes - par}`;
    }

    // Best score
    if (
        !bestScores[currentLevel] ||
        strokes <
        bestScores[currentLevel]
    ) {

        bestScores[currentLevel] =
            strokes;

        localStorage.setItem(
            "miniGolfBestScores",
            JSON.stringify(bestScores)
        );
    }

    messageTitle.textContent =
        "LEVEL COMPLETE!";

    messageText.innerHTML =
        `${result}<br><br>
        Vuruş: <strong>${strokes}</strong><br>
        Par: <strong>${par}</strong>`;

    if (
        currentLevel <
        levels.length - 1
    ) {

        messageButton.textContent =
            "NEXT LEVEL";

    } else {

        messageButton.textContent =
            "PLAY AGAIN";
    }

    message.style.display =
        "block";
}

// ----------------------------------------------------
// NEXT LEVEL
// ----------------------------------------------------

messageButton.addEventListener(
    "click",
    () => {

        if (
            currentLevel <
            levels.length - 1
        ) {

            currentLevel++;

        } else {

            currentLevel = 0;
        }

        message.style.display =
            "none";

        startLevel();
    }
);

// ----------------------------------------------------
// TEMP MESSAGE
// ----------------------------------------------------

let tempMessageTimeout = null;

function showTemporaryMessage(
    title,
    text
) {

    messageTitle.textContent =
        title;

    messageText.textContent =
        text;

    messageButton.textContent =
        "CONTINUE";

    message.style.display =
        "block";

    clearTimeout(
        tempMessageTimeout
    );

    tempMessageTimeout =
        setTimeout(() => {

            message.style.display =
                "none";

        }, 1000);
}

// ----------------------------------------------------
// START LEVEL
// ----------------------------------------------------

function startLevel() {

    strokes = 0;

    gameWon = false;

    gameOver = false;

    ball.reset();

    updateHUD();

    powerBar.style.display =
        "none";
}

// ----------------------------------------------------
// MOUSE POSITION
// ----------------------------------------------------

canvas.addEventListener(
    "mousemove",
    (event) => {

        const rect =
            canvas.getBoundingClientRect();

        mouseX =
            (event.clientX - rect.left) *
            (canvas.width / rect.width);

        mouseY =
            (event.clientY - rect.top) *
            (canvas.height / rect.height);
    }
);

// ----------------------------------------------------
// SHOOT EVENT
// ----------------------------------------------------

canvas.addEventListener(
    "click",
    () => {

        shoot();
    }
);

// ----------------------------------------------------
// RESTART
// ----------------------------------------------------

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key.toLowerCase() === "r"
        ) {

            message.style.display =
                "none";

            startLevel();
        }
    }
);

// ----------------------------------------------------
// GAME UPDATE
// ----------------------------------------------------

function update() {

    ball.update();

    updateObstacles();
}

// ----------------------------------------------------
// GAME DRAW
// ----------------------------------------------------

function draw() {

    ctx.clearRect(
        0,
        0,
        WIDTH,
        HEIGHT
    );

    drawLevel();
}

// ----------------------------------------------------
// GAME LOOP
// ----------------------------------------------------

function gameLoop() {

    update();

    draw();

    requestAnimationFrame(
        gameLoop
    );
}

// ----------------------------------------------------
// START
// ----------------------------------------------------

startLevel();

gameLoop();