const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;


// =====================================================
// DOM
// =====================================================

const scoreText =
    document.getElementById("scoreText");

const speedText =
    document.getElementById("speedText");

const bestText =
    document.getElementById("bestText");

const message =
    document.getElementById("message");

const messageTitle =
    document.getElementById("messageTitle");

const messageText =
    document.getElementById("messageText");

const messageButton =
    document.getElementById("messageButton");

const shieldUI =
    document.getElementById("shieldUI");

const boostUI =
    document.getElementById("boostUI");


// =====================================================
// CONSTANTS
// =====================================================

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const GROUND_Y = 500;

const GRAVITY = 0.85;

const JUMP_FORCE = -16;

const PLAYER_X = 180;

const BASE_SPEED = 6;

const MAX_SPEED = 16;


// =====================================================
// GAME STATE
// =====================================================

let gameState = "menu";

let score = 0;

let distance = 0;

let gameSpeed = BASE_SPEED;

let spawnTimer = 0;

let powerupTimer = 0;

let cityOffset = 0;

let shake = 0;

let bestScore =
    Number(
        localStorage.getItem(
            "cyberRunnerBest"
        ) || 0
    );

bestText.textContent = bestScore;


// =====================================================
// PLAYER
// =====================================================

const player = {

    x: PLAYER_X,

    y: GROUND_Y - 80,

    width: 42,

    height: 80,

    velocityY: 0,

    grounded: true,

    sliding: false,

    shield: false,

    boostTimer: 0,

    jump() {

        if (
            this.grounded &&
            gameState === "playing"
        ) {

            this.velocityY =
                JUMP_FORCE;

            this.grounded = false;
        }
    },

    update() {

        this.velocityY += GRAVITY;

        this.y += this.velocityY;

        if (
            this.y + this.height >=
            GROUND_Y
        ) {

            this.y =
                GROUND_Y -
                this.height;

            this.velocityY = 0;

            this.grounded = true;
        }

        if (
            this.boostTimer > 0
        ) {

            this.boostTimer--;

        }
    },

    getHeight() {

        return this.sliding
            ? 42
            : 80;
    },

    getY() {

        return this.sliding
            ? GROUND_Y - 42
            : this.y;
    },

    draw() {

        const h =
            this.getHeight();

        const y =
            this.getY();

        ctx.save();

        // Shield
        if (this.shield) {

            ctx.strokeStyle =
                "#ffe66d";

            ctx.lineWidth = 4;

            ctx.shadowColor =
                "#ffe66d";

            ctx.shadowBlur = 15;

            ctx.beginPath();

            ctx.arc(
                this.x + this.width / 2,
                y + h / 2,
                48,
                0,
                Math.PI * 2
            );

            ctx.stroke();
        }


        // Neon glow
        ctx.shadowColor =
            "#00f5ff";

        ctx.shadowBlur = 15;


        // Body
        ctx.fillStyle =
            "#00f5ff";

        ctx.fillRect(
            this.x,
            y + 22,
            this.width,
            h - 22
        );


        // Head
        ctx.fillStyle =
            "#e8ffff";

        ctx.fillRect(
            this.x + 8,
            y,
            26,
            25
        );


        // Visor
        ctx.fillStyle =
            "#ff2bd6";

        ctx.fillRect(
            this.x + 10,
            y + 7,
            22,
            6
        );


        // Jacket
        ctx.fillStyle =
            "#15152e";

        ctx.fillRect(
            this.x + 6,
            y + 30,
            30,
            28
        );


        // Neon chest line
        ctx.fillStyle =
            "#ff2bd6";

        ctx.fillRect(
            this.x + 9,
            y + 37,
            24,
            4
        );


        // Legs
        if (!this.sliding) {

            ctx.fillStyle =
                "#00f5ff";

            ctx.fillRect(
                this.x + 5,
                y + h - 20,
                12,
                20
            );

            ctx.fillRect(
                this.x + 25,
                y + h - 20,
                12,
                20
            );
        }


        ctx.restore();
    }
};


// =====================================================
// OBSTACLES
// =====================================================

let obstacles = [];


// Laser
function createLaser() {

    obstacles.push({

        type: "laser",

        x: WIDTH + 50,

        y: GROUND_Y - 55,

        width: 18,

        height: 55,

        passed: false
    });
}


// Robot
function createRobot() {

    obstacles.push({

        type: "robot",

        x: WIDTH + 50,

        y: GROUND_Y - 65,

        width: 50,

        height: 65,

        passed: false
    });
}


// Gap
function createGap() {

    obstacles.push({

        type: "gap",

        x: WIDTH + 50,

        y: GROUND_Y,

        width: 100,

        height: 100,

        passed: false
    });
}


// High laser
function createHighLaser() {

    obstacles.push({

        type: "highLaser",

        x: WIDTH + 50,

        y: GROUND_Y - 115,

        width: 100,

        height: 14,

        passed: false
    });
}


// =====================================================
// POWERUPS
// =====================================================

let powerups = [];

function createPowerup() {

    const types = [
        "shield",
        "boost"
    ];

    const type =
        types[
            Math.floor(
                Math.random() *
                types.length
            )
        ];

    powerups.push({

        type,

        x: WIDTH + 50,

        y:
            GROUND_Y -
            100 -
            Math.random() * 120,

        width: 30,

        height: 30
    });
}


// =====================================================
// COINS
// =====================================================

let coins = [];

function createCoin() {

    coins.push({

        x: WIDTH + 50,

        y:
            GROUND_Y -
            70 -
            Math.random() * 180,

        radius: 9
    });
}


// =====================================================
// PARTICLES
// =====================================================

let particles = [];

function createParticles(
    x,
    y,
    amount,
    color
) {

    for (
        let i = 0;
        i < amount;
        i++
    ) {

        particles.push({

            x,

            y,

            vx:
                (Math.random() - 0.5) *
                7,

            vy:
                (Math.random() - 0.5) *
                7,

            life: 30 +
                Math.random() * 30,

            color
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

        p.vy += 0.1;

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

        ctx.fillStyle =
            p.color;

        ctx.globalAlpha =
            p.life / 60;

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
// COLLISION
// =====================================================

function rectangleCollision(
    a,
    b
) {

    return (

        a.x <
        b.x + b.width &&

        a.x + a.width >
        b.x &&

        a.y <
        b.y + b.height &&

        a.y + a.height >
        b.y
    );
}


function getPlayerRect() {

    return {

        x: player.x,

        y: player.getY(),

        width: player.width,

        height: player.getHeight()
    };
}


// =====================================================
// OBSTACLE COLLISION
// =====================================================

function checkObstacleCollision() {

    const playerRect =
        getPlayerRect();

    for (
        let i = obstacles.length - 1;
        i >= 0;
        i--
    ) {

        const obstacle =
            obstacles[i];


        if (
            obstacle.type ===
            "gap"
        ) {

            const feetX =
                player.x +
                player.width / 2;

            if (
                feetX >
                    obstacle.x &&
                feetX <
                    obstacle.x +
                    obstacle.width &&
                player.grounded
            ) {

                player.grounded = false;

                player.velocityY = 3;
            }

            continue;
        }


        const obstacleRect = {

            x: obstacle.x,

            y: obstacle.y,

            width: obstacle.width,

            height: obstacle.height
        };


        if (
            rectangleCollision(
                playerRect,
                obstacleRect
            )
        ) {

            if (
                player.shield
            ) {

                player.shield =
                    false;

                createParticles(
                    player.x +
                        player.width / 2,
                    player.y +
                        player.height / 2,
                    25,
                    "#ffe66d"
                );

                shake = 10;

                obstacles.splice(i, 1);

                continue;
            }


            gameOver();

            return;
        }
    }
}


// =====================================================
// POWERUP COLLISION
// =====================================================

function checkPowerupCollision() {

    const playerRect =
        getPlayerRect();

    for (
        let i = powerups.length - 1;
        i >= 0;
        i--
    ) {

        const powerup =
            powerups[i];

        const rect = {

            x: powerup.x,

            y: powerup.y,

            width: powerup.width,

            height: powerup.height
        };


        if (
            rectangleCollision(
                playerRect,
                rect
            )
        ) {

            if (
                powerup.type ===
                "shield"
            ) {

                player.shield =
                    true;

                createParticles(
                    powerup.x,
                    powerup.y,
                    20,
                    "#ffe66d"
                );
            }


            if (
                powerup.type ===
                "boost"
            ) {

                player.boostTimer =
                    300;

                createParticles(
                    powerup.x,
                    powerup.y,
                    20,
                    "#00ff88"
                );
            }


            powerups.splice(i, 1);
        }
    }
}


// =====================================================
// COIN COLLISION
// =====================================================

function checkCoinCollision() {

    const playerRect =
        getPlayerRect();

    for (
        let i = coins.length - 1;
        i >= 0;
        i--
    ) {

        const coin =
            coins[i];

        const coinRect = {

            x:
                coin.x -
                coin.radius,

            y:
                coin.y -
                coin.radius,

            width:
                coin.radius * 2,

            height:
                coin.radius * 2
        };


        if (
            rectangleCollision(
                playerRect,
                coinRect
            )
        ) {

            score += 25;

            createParticles(
                coin.x,
                coin.y,
                12,
                "#ffe66d"
            );

            coins.splice(i, 1);
        }
    }
}


// =====================================================
// SPAWNING
// =====================================================

function spawnObjects() {

    spawnTimer--;

    if (
        spawnTimer <= 0
    ) {

        const roll =
            Math.random();

        if (
            roll < 0.28
        ) {

            createLaser();

        } else if (
            roll < 0.53
        ) {

            createRobot();

        } else if (
            roll < 0.72
        ) {

            createGap();

        } else {

            createHighLaser();
        }


        spawnTimer =
            Math.max(
                45,
                100 -
                gameSpeed * 4
            );
    }


    // Powerup
    powerupTimer--;

    if (
        powerupTimer <= 0
    ) {

        createPowerup();

        powerupTimer =
            500 +
            Math.random() * 500;
    }


    // Coin
    if (
        Math.random() < 0.025
    ) {

        createCoin();
    }
}


// =====================================================
// UPDATE OBSTACLES
// =====================================================

function updateObstacles() {

    const speed =
        player.boostTimer > 0
            ? gameSpeed * 1.5
            : gameSpeed;


    for (
        let i = obstacles.length - 1;
        i >= 0;
        i--
    ) {

        const obstacle =
            obstacles[i];

        obstacle.x -= speed;

        if (
            obstacle.x +
                obstacle.width <
            -50
        ) {

            obstacles.splice(i, 1);

            score += 10;
        }
    }
}


function updatePowerups() {

    const speed =
        gameSpeed;

    for (
        let i = powerups.length - 1;
        i >= 0;
        i--
    ) {

        powerups[i].x -= speed;

        if (
            powerups[i].x <
            -50
        ) {

            powerups.splice(i, 1);
        }
    }
}


function updateCoins() {

    for (
        let i = coins.length - 1;
        i >= 0;
        i--
    ) {

        coins[i].x -= gameSpeed;

        if (
            coins[i].x <
            -30
        ) {

            coins.splice(i, 1);
        }
    }
}


// =====================================================
// SPEED
// =====================================================

function updateSpeed() {

    gameSpeed += 0.002;

    if (
        gameSpeed >
        MAX_SPEED
    ) {

        gameSpeed =
            MAX_SPEED;
    }
}


// =====================================================
// SCORE
// =====================================================

function updateScore() {

    distance +=
        gameSpeed * 0.08;

    score =
        Math.floor(distance);

    scoreText.textContent =
        score;

    speedText.textContent =
        gameSpeed.toFixed(1);

    bestText.textContent =
        bestScore;
}


// =====================================================
// CITY BACKGROUND
// =====================================================

let buildings = [];


function generateCity() {

    buildings = [];

    let x = 0;

    while (
        x < WIDTH * 2
    ) {

        const width =
            40 +
            Math.random() * 80;

        const height =
            80 +
            Math.random() * 260;

        buildings.push({

            x,

            width,

            height,

            windows:
                Math.floor(
                    Math.random() * 5
                )
        });

        x += width + 10;
    }
}


function updateCity() {

    cityOffset -=
        gameSpeed * 0.25;

    if (
        cityOffset <
        -WIDTH
    ) {

        cityOffset = 0;
    }
}


function drawCity() {

    ctx.fillStyle =
        "#08081c";

    ctx.fillRect(
        0,
        0,
        WIDTH,
        GROUND_Y
    );


    // Moon
    ctx.fillStyle =
        "#d8ffff";

    ctx.shadowColor =
        "#00f5ff";

    ctx.shadowBlur = 20;

    ctx.beginPath();

    ctx.arc(
        800,
        100,
        40,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.shadowBlur = 0;


    // Buildings
    for (const building of buildings) {

        const x =
            building.x +
            cityOffset;

        ctx.fillStyle =
            "#11112d";

        ctx.fillRect(
            x,
            GROUND_Y -
                building.height,
            building.width,
            building.height
        );


        // Neon roof
        ctx.fillStyle =
            Math.random() >
            0.5
                ? "#ff2bd6"
                : "#00f5ff";

        ctx.fillRect(
            x,
            GROUND_Y -
                building.height,
            building.width,
            3
        );


        // Windows
        ctx.fillStyle =
            "#ffe66d";

        for (
            let wx = x + 8;
            wx <
            x + building.width - 5;
            wx += 18
        ) {

            for (
                let wy =
                    GROUND_Y -
                    building.height +
                    15;

                wy <
                    GROUND_Y - 10;

                wy += 22
            ) {

                if (
                    Math.random() >
                    0.35
                ) {

                    ctx.fillRect(
                        wx,
                        wy,
                        5,
                        8
                    );
                }
            }
        }
    }


    // Horizon neon
    ctx.fillStyle =
        "#ff2bd6";

    ctx.fillRect(
        0,
        GROUND_Y,
        WIDTH,
        4
    );
}


// =====================================================
// GROUND
// =====================================================

let roadOffset = 0;


function updateRoad() {

    roadOffset -=
        gameSpeed;

    if (
        roadOffset <
        -80
    ) {

        roadOffset = 0;
    }
}


function drawGround() {

    ctx.fillStyle =
        "#0d0d26";

    ctx.fillRect(
        0,
        GROUND_Y,
        WIDTH,
        HEIGHT -
            GROUND_Y
    );


    // Road lines
    ctx.fillStyle =
        "#00f5ff";

    for (
        let x =
            roadOffset -
            80;

        x < WIDTH;

        x += 80
    ) {

        ctx.fillRect(
            x,
            GROUND_Y + 55,
            45,
            5
        );
    }


    // Grid
    ctx.strokeStyle =
        "rgba(0,245,255,0.15)";

    ctx.lineWidth = 1;

    for (
        let y =
            GROUND_Y + 30;

        y < HEIGHT;

        y += 35
    ) {

        ctx.beginPath();

        ctx.moveTo(
            0,
            y
        );

        ctx.lineTo(
            WIDTH,
            y
        );

        ctx.stroke();
    }
}


// =====================================================
// DRAW OBSTACLES
// =====================================================

function drawObstacles() {

    for (const obstacle of obstacles) {

        if (
            obstacle.type ===
            "laser"
        ) {

            drawLaser(
                obstacle
            );

        } else if (
            obstacle.type ===
            "robot"
        ) {

            drawRobot(
                obstacle
            );

        } else if (
            obstacle.type ===
            "gap"
        ) {

            drawGap(
                obstacle
            );

        } else if (
            obstacle.type ===
            "highLaser"
        ) {

            drawHighLaser(
                obstacle
            );
        }
    }
}


// =====================================================
// LASER
// =====================================================

function drawLaser(
    obstacle
) {

    ctx.save();

    ctx.shadowColor =
        "#ff1744";

    ctx.shadowBlur = 15;

    ctx.fillStyle =
        "#ff1744";

    ctx.fillRect(
        obstacle.x,
        obstacle.y,
        obstacle.width,
        obstacle.height
    );

    ctx.fillStyle =
        "#ffffff";

    ctx.fillRect(
        obstacle.x + 5,
        obstacle.y,
        5,
        obstacle.height
    );

    ctx.restore();
}


// =====================================================
// HIGH LASER
// =====================================================

function drawHighLaser(
    obstacle
) {

    ctx.save();

    ctx.shadowColor =
        "#ff2bd6";

    ctx.shadowBlur = 15;

    ctx.fillStyle =
        "#ff2bd6";

    ctx.fillRect(
        obstacle.x,
        obstacle.y,
        obstacle.width,
        obstacle.height
    );

    ctx.fillStyle =
        "#fff";

    ctx.fillRect(
        obstacle.x,
        obstacle.y + 4,
        obstacle.width,
        4
    );

    ctx.restore();
}


// =====================================================
// ROBOT
// =====================================================

function drawRobot(
    obstacle
) {

    const x =
        obstacle.x;

    const y =
        obstacle.y;

    ctx.save();

    ctx.shadowColor =
        "#ff2bd6";

    ctx.shadowBlur = 12;


    // Body
    ctx.fillStyle =
        "#252545";

    ctx.fillRect(
        x,
        y + 20,
        obstacle.width,
        45
    );


    // Head
    ctx.fillStyle =
        "#44446a";

    ctx.fillRect(
        x + 7,
        y,
        36,
        28
    );


    // Eyes
    ctx.fillStyle =
        "#ff2bd6";

    ctx.fillRect(
        x + 13,
        y + 9,
        7,
        6
    );

    ctx.fillRect(
        x + 30,
        y + 9,
        7,
        6
    );


    // Chest
    ctx.fillStyle =
        "#00f5ff";

    ctx.fillRect(
        x + 15,
        y + 35,
        20,
        6
    );


    // Legs
    ctx.fillStyle =
        "#33335a";

    ctx.fillRect(
        x + 5,
        y + 55,
        14,
        10
    );

    ctx.fillRect(
        x + 31,
        y + 55,
        14,
        10
    );

    ctx.restore();
}


// =====================================================
// GAP
// =====================================================

function drawGap(
    obstacle
) {

    ctx.fillStyle =
        "#020207";

    ctx.fillRect(
        obstacle.x,
        GROUND_Y,
        obstacle.width,
        100
    );


    ctx.strokeStyle =
        "#ff2bd6";

    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(
        obstacle.x,
        GROUND_Y
    );

    ctx.lineTo(
        obstacle.x +
            obstacle.width,
        GROUND_Y
    );

    ctx.stroke();
}


// =====================================================
// POWERUPS DRAW
// =====================================================

function drawPowerups() {

    for (const powerup of powerups) {

        ctx.save();

        if (
            powerup.type ===
            "shield"
        ) {

            ctx.shadowColor =
                "#ffe66d";

            ctx.shadowBlur = 15;

            ctx.strokeStyle =
                "#ffe66d";

            ctx.lineWidth = 4;

            ctx.beginPath();

            ctx.arc(
                powerup.x + 15,
                powerup.y + 15,
                13,
                0,
                Math.PI * 2
            );

            ctx.stroke();

        } else {

            ctx.shadowColor =
                "#00ff88";

            ctx.shadowBlur = 15;

            ctx.fillStyle =
                "#00ff88";

            ctx.beginPath();

            ctx.moveTo(
                powerup.x + 18,
                powerup.y
            );

            ctx.lineTo(
                powerup.x + 7,
                powerup.y + 18
            );

            ctx.lineTo(
                powerup.x + 16,
                powerup.y + 18
            );

            ctx.lineTo(
                powerup.x + 11,
                powerup.y + 32
            );

            ctx.lineTo(
                powerup.x + 27,
                powerup.y + 12
            );

            ctx.lineTo(
                powerup.x + 18,
                powerup.y + 12
            );

            ctx.fill();
        }

        ctx.restore();
    }
}


// =====================================================
// COINS DRAW
// =====================================================

function drawCoins() {

    for (const coin of coins) {

        ctx.save();

        ctx.shadowColor =
            "#ffe66d";

        ctx.shadowBlur = 12;

        ctx.fillStyle =
            "#ffe66d";

        ctx.beginPath();

        ctx.arc(
            coin.x,
            coin.y,
            coin.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.fillStyle =
            "#fff";

        ctx.fillRect(
            coin.x - 2,
            coin.y - 5,
            4,
            10
        );

        ctx.restore();
    }
}


// =====================================================
// POWERUP UI
// =====================================================

function updatePowerupUI() {

    shieldUI.style.display =
        player.shield
            ? "block"
            : "none";

    boostUI.style.display =
        player.boostTimer > 0
            ? "block"
            : "none";
}


// =====================================================
// GAME OVER
// =====================================================

function gameOver() {

    gameState =
        "gameover";

    shake = 20;

    createParticles(
        player.x +
            player.width / 2,
        player.y +
            player.height / 2,
        40,
        "#ff1744"
    );


    if (
        score >
        bestScore
    ) {

        bestScore =
            score;

        localStorage.setItem(
            "cyberRunnerBest",
            bestScore
        );
    }


    bestText.textContent =
        bestScore;


    messageTitle.textContent =
        "SYSTEM FAILURE";

    messageText.innerHTML =
        `SKOR: <strong>${score}</strong><br><br>
         BEST: <strong>${bestScore}</strong>`;

    messageButton.textContent =
        "RESTART";

    message.style.display =
        "block";
}


// =====================================================
// START
// =====================================================

function startGame() {

    gameState =
        "playing";

    score = 0;

    distance = 0;

    gameSpeed =
        BASE_SPEED;

    spawnTimer = 60;

    powerupTimer = 400;

    obstacles = [];

    powerups = [];

    coins = [];

    particles = [];

    player.x =
        PLAYER_X;

    player.y =
        GROUND_Y -
        player.height;

    player.velocityY = 0;

    player.grounded =
        true;

    player.sliding =
        false;

    player.shield =
        false;

    player.boostTimer =
        0;

    message.style.display =
        "none";

    updatePowerupUI();
}


// =====================================================
// PAUSE
// =====================================================

function togglePause() {

    if (
        gameState ===
        "playing"
    ) {

        gameState =
            "paused";

        messageTitle.textContent =
            "PAUSED";

        messageText.textContent =
            "Devam etmek için P tuşuna bas.";

        messageButton.textContent =
            "RESUME";

        message.style.display =
            "block";

    } else if (
        gameState ===
        "paused"
    ) {

        gameState =
            "playing";

        message.style.display =
            "none";
    }
}


// =====================================================
// INPUT
// =====================================================

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.code ===
            "Space" ||
            event.code ===
            "ArrowUp"
        ) {

            event.preventDefault();

            if (
                gameState ===
                "playing"
            ) {

                player.jump();
            }
        }


        if (
            event.code ===
            "ArrowDown"
        ) {

            event.preventDefault();

            if (
                gameState ===
                "playing"
            ) {

                player.sliding =
                    true;
            }
        }


        if (
            event.key.toLowerCase() ===
            "p"
        ) {

            togglePause();
        }
    }
);


document.addEventListener(
    "keyup",
    (event) => {

        if (
            event.code ===
            "ArrowDown"
        ) {

            player.sliding =
                false;
        }
    }
);


// Mouse / touch ile zıplama
canvas.addEventListener(
    "mousedown",
    () => {

        if (
            gameState ===
            "playing"
        ) {

            player.jump();
        }
    }
);


canvas.addEventListener(
    "touchstart",
    (event) => {

        event.preventDefault();

        if (
            gameState ===
            "playing"
        ) {

            player.jump();
        }
    },
    {
        passive: false
    }
);


// =====================================================
// MESSAGE BUTTON
// =====================================================

messageButton.addEventListener(
    "click",
    () => {

        if (
            gameState ===
            "menu"
        ) {

            startGame();

        } else if (
            gameState ===
            "gameover"
        ) {

            startGame();

        } else if (
            gameState ===
            "paused"
        ) {

            gameState =
                "playing";

            message.style.display =
                "none";
        }
    }
);


// =====================================================
// DRAW
// =====================================================

function draw() {

    ctx.save();


    // Screen shake
    if (
        shake > 0
    ) {

        const offsetX =
            (Math.random() - 0.5) *
            shake;

        const offsetY =
            (Math.random() - 0.5) *
            shake;

        ctx.translate(
            offsetX,
            offsetY
        );

        shake *= 0.85;

        if (
            shake < 0.5
        ) {

            shake = 0;
        }
    }


    ctx.clearRect(
        -50,
        -50,
        WIDTH + 100,
        HEIGHT + 100
    );


    drawCity();

    drawGround();

    drawObstacles();

    drawPowerups();

    drawCoins();

    player.draw();

    drawParticles();


    ctx.restore();
}


// =====================================================
// UPDATE
// =====================================================

function update() {

    if (
        gameState !==
        "playing"
    ) {

        updateParticles();

        return;
    }


    player.update();

    spawnObjects();

    updateObstacles();

    updatePowerups();

    updateCoins();

    updateParticles();

    updateSpeed();

    updateScore();

    updateCity();

    updateRoad();

    checkObstacleCollision();

    checkPowerupCollision();

    checkCoinCollision();

    updatePowerupUI();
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
// INIT
// =====================================================

generateCity();

messageTitle.textContent =
    "CYBER RUNNER";

messageText.innerHTML =
    `Neon şehirde mümkün olduğunca uzun süre hayatta kal.<br><br>
     <strong>SPACE / ↑</strong> → Zıpla<br>
     <strong>↓</strong> → Eğil`;

messageButton.textContent =
    "START";

message.style.display =
    "block";

gameLoop();