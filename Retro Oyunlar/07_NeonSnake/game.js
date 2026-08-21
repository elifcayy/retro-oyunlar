const canvas =
    document.getElementById("gameCanvas");

const ctx =
    canvas.getContext("2d");


// =====================================================
// GAME SETTINGS
// =====================================================

const GRID_SIZE = 30;

const CELL_SIZE =
    canvas.width / GRID_SIZE;


// =====================================================
// UI
// =====================================================

const scoreText =
    document.getElementById("score");

const levelText =
    document.getElementById("level");

const highScoreText =
    document.getElementById("highScore");

const message =
    document.getElementById("message");

const messageTitle =
    document.getElementById("messageTitle");

const messageText =
    document.getElementById("messageText");

const messageButton =
    document.getElementById("messageButton");


// =====================================================
// GAME STATE
// =====================================================

let gameState = "menu";

let snake = [];

let food = null;

let obstacles = [];

let direction = {
    x: 1,
    y: 0
};

let nextDirection = {
    x: 1,
    y: 0
};

let score = 0;

let level = 1;

let highScore =
    Number(
        localStorage.getItem(
            "neonSnakeHighScore"
        )
    ) || 0;


let gameSpeed = 140;

let lastMove = 0;

let particles = [];

let screenFlash = 0;


// =====================================================
// LEVEL DATA
// =====================================================

const levelData = [

    {
        level: 1,
        speed: 140,
        obstacles: 0
    },

    {
        level: 2,
        speed: 125,
        obstacles: 4
    },

    {
        level: 3,
        speed: 110,
        obstacles: 7
    },

    {
        level: 4,
        speed: 95,
        obstacles: 10
    },

    {
        level: 5,
        speed: 82,
        obstacles: 14
    },

    {
        level: 6,
        speed: 70,
        obstacles: 18
    },

    {
        level: 7,
        speed: 60,
        obstacles: 22
    },

    {
        level: 8,
        speed: 52,
        obstacles: 26
    }

];


// =====================================================
// START GAME
// =====================================================

function startGame() {

    gameState = "playing";

    score = 0;

    level = 1;

    gameSpeed = 140;

    lastMove = 0;

    particles = [];

    screenFlash = 0;


    snake = [

        {
            x: 15,
            y: 15
        },

        {
            x: 14,
            y: 15
        },

        {
            x: 13,
            y: 15
        },

        {
            x: 12,
            y: 15
        }

    ];


    direction = {
        x: 1,
        y: 0
    };


    nextDirection = {
        x: 1,
        y: 0
    };


    generateLevel();

    updateUI();

    hideMessage();
}


// =====================================================
// GENERATE LEVEL
// =====================================================

function generateLevel() {

    const data =
        levelData[
            Math.min(
                level - 1,
                levelData.length - 1
            )
        ];


    gameSpeed =
        data.speed;


    obstacles = [];


    let attempts = 0;


    while (
        obstacles.length <
        data.obstacles &&
        attempts < 3000
    ) {

        attempts++;


        const obstacle = {

            x:
                Math.floor(
                    Math.random() *
                    GRID_SIZE
                ),

            y:
                Math.floor(
                    Math.random() *
                    GRID_SIZE
                )

        };


        if (
            isPositionFree(
                obstacle.x,
                obstacle.y
            )
        ) {

            obstacles.push(
                obstacle
            );
        }
    }


    spawnFood();
}


// =====================================================
// POSITION CHECK
// =====================================================

function isPositionFree(
    x,
    y
) {

    /*
     * Duvar
     */

    if (
        x < 1 ||
        x >= GRID_SIZE - 1 ||
        y < 1 ||
        y >= GRID_SIZE - 1
    ) {

        return false;
    }


    /*
     * Snake
     */

    for (
        const segment of snake
    ) {

        if (
            segment.x === x &&
            segment.y === y
        ) {

            return false;
        }
    }


    /*
     * Obstacles
     */

    for (
        const obstacle of obstacles
    ) {

        if (
            obstacle.x === x &&
            obstacle.y === y
        ) {

            return false;
        }
    }


    return true;
}


// =====================================================
// SPAWN FOOD
// =====================================================

function spawnFood() {

    let attempts = 0;


    while (
        attempts < 2000
    ) {

        attempts++;


        const x =
            Math.floor(
                Math.random() *
                (GRID_SIZE - 2)
            ) + 1;


        const y =
            Math.floor(
                Math.random() *
                (GRID_SIZE - 2)
            ) + 1;


        if (
            isPositionFree(
                x,
                y
            )
        ) {

            food = {
                x: x,
                y: y
            };

            return;
        }
    }


    food = {
        x: 5,
        y: 5
    };
}


// =====================================================
// INPUT
// =====================================================

document.addEventListener(
    "keydown",
    function(event) {

        const key =
            event.key.toLowerCase();


        /*
         * Pause
         */

        if (
            key === "p"
        ) {

            togglePause();

            return;
        }


        /*
         * Movement
         */

        if (
            gameState !== "playing"
        ) {

            return;
        }


        if (
            key === "arrowup"
        ) {

            changeDirection(
                0,
                -1
            );
        }


        if (
            key === "arrowdown"
        ) {

            changeDirection(
                0,
                1
            );
        }


        if (
            key === "arrowleft"
        ) {

            changeDirection(
                -1,
                0
            );
        }


        if (
            key === "arrowright"
        ) {

            changeDirection(
                1,
                0
            );
        }
    }
);


// =====================================================
// CHANGE DIRECTION
// =====================================================

function changeDirection(
    x,
    y
) {

    /*
     * 180 derece dönmeyi
     * engelle.
     */

    if (
        x === -direction.x &&
        y === -direction.y
    ) {

        return;
    }


    nextDirection = {
        x: x,
        y: y
    };
}


// =====================================================
// UPDATE
// =====================================================

function update(
    timestamp
) {

    if (
        gameState !== "playing"
    ) {

        return;
    }


    if (
        timestamp - lastMove >=
        gameSpeed
    ) {

        lastMove =
            timestamp;

        moveSnake();
    }
}


// =====================================================
// MOVE SNAKE
// =====================================================

function moveSnake() {

    direction =
        nextDirection;


    const head =
        snake[0];


    const newHead = {

        x:
            head.x +
            direction.x,

        y:
            head.y +
            direction.y

    };


    /*
     * Duvar çarpışması
     */

    if (
        newHead.x <= 0 ||
        newHead.x >= GRID_SIZE - 1 ||
        newHead.y <= 0 ||
        newHead.y >= GRID_SIZE - 1
    ) {

        gameOver();

        return;
    }


    /*
     * Engel çarpışması
     */

    if (
        obstacles.some(
            obstacle =>
                obstacle.x === newHead.x &&
                obstacle.y === newHead.y
        )
    ) {

        gameOver();

        return;
    }


    /*
     * Kendi gövdesine çarpma
     */

    if (
        snake.some(
            segment =>
                segment.x === newHead.x &&
                segment.y === newHead.y
        )
    ) {

        gameOver();

        return;
    }


    snake.unshift(
        newHead
    );


    /*
     * Yem yendi
     */

    if (
        food &&
        newHead.x === food.x &&
        newHead.y === food.y
    ) {

        eatFood();

    } else {

        snake.pop();
    }
}


// =====================================================
// EAT FOOD
// =====================================================

function eatFood() {

    score += 10 * level;


    /*
     * Parçacık efekti
     */

    createParticles(
        food.x * CELL_SIZE +
        CELL_SIZE / 2,

        food.y * CELL_SIZE +
        CELL_SIZE / 2,

        "#00ffff",

        20
    );


    screenFlash = 5;


    /*
     * Her 5 yem bir level
     */

    const newLevel =
        Math.floor(score / 50) + 1;


    if (
        newLevel > level
    ) {

        levelUp(
            newLevel
        );
    }


    spawnFood();

    updateUI();
}


// =====================================================
// LEVEL UP
// =====================================================

function levelUp(
    newLevel
) {

    level =
        Math.min(
            newLevel,
            8
        );


    /*
     * Eğer maksimum level'e
     * geldiysek daha da hızlan.
     */

    if (
        level > levelData.length
    ) {

        gameSpeed = 45;

    } else {

        gameSpeed =
            levelData[
                level - 1
            ].speed;
    }


    generateLevel();


    createParticles(
        canvas.width / 2,
        canvas.height / 2,
        "#ff00ff",
        50
    );


    showTemporaryLevelMessage();
}


// =====================================================
// LEVEL MESSAGE
// =====================================================

let temporaryMessageTimer = 0;

function showTemporaryLevelMessage() {

    temporaryMessageTimer = 60;
}


// =====================================================
// GAME OVER
// =====================================================

function gameOver() {

    gameState =
        "gameover";


    if (
        score > highScore
    ) {

        highScore =
            score;


        localStorage.setItem(
            "neonSnakeHighScore",
            highScore
        );
    }


    createParticles(
        snake[0].x * CELL_SIZE +
        CELL_SIZE / 2,

        snake[0].y * CELL_SIZE +
        CELL_SIZE / 2,

        "#ff00ff",

        50
    );


    updateUI();


    showMessage(
        "GAME OVER",

        `
        SCORE:
        <strong>${score}</strong><br><br>

        LEVEL:
        <strong>${level}</strong><br><br>

        ${
            score >= highScore
                ? "🏆 NEW HIGH SCORE!"
                : `HIGH SCORE: ${highScore}`
        }
        `,

        "PLAY AGAIN"
    );
}


// =====================================================
// PAUSE
// =====================================================

function togglePause() {

    if (
        gameState === "playing"
    ) {

        gameState =
            "paused";


        showMessage(
            "PAUSED",

            "Oyuna devam etmek için aşağıdaki butona bas.",

            "RESUME"
        );

        return;
    }


    if (
        gameState === "paused"
    ) {

        gameState =
            "playing";

        hideMessage();
    }
}


// =====================================================
// DRAW
// =====================================================

function draw() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    drawBackground();

    drawGrid();

    drawBorder();

    drawObstacles();

    drawFood();

    drawSnake();

    drawParticles();

    drawLevelMessage();


    if (
        screenFlash > 0
    ) {

        ctx.fillStyle =
            "rgba(0,255,255,0.08)";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        screenFlash--;
    }
}


// =====================================================
// BACKGROUND
// =====================================================

function drawBackground() {

    ctx.fillStyle =
        "#03030a";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    /*
     * Neon horizontal bands
     */

    for (
        let y = 0;
        y < canvas.height;
        y += 60
    ) {

        ctx.fillStyle =
            "rgba(0,255,255,0.015)";

        ctx.fillRect(
            0,
            y,
            canvas.width,
            30
        );
    }
}


// =====================================================
// GRID
// =====================================================

function drawGrid() {

    ctx.strokeStyle =
        "rgba(0,255,255,0.07)";

    ctx.lineWidth = 1;


    for (
        let x = 0;
        x <= GRID_SIZE;
        x++
    ) {

        ctx.beginPath();

        ctx.moveTo(
            x * CELL_SIZE,
            0
        );

        ctx.lineTo(
            x * CELL_SIZE,
            canvas.height
        );

        ctx.stroke();
    }


    for (
        let y = 0;
        y <= GRID_SIZE;
        y++
    ) {

        ctx.beginPath();

        ctx.moveTo(
            0,
            y * CELL_SIZE
        );

        ctx.lineTo(
            canvas.width,
            y * CELL_SIZE
        );

        ctx.stroke();
    }
}


// =====================================================
// BORDER
// =====================================================

function drawBorder() {

    ctx.strokeStyle =
        "#00ffff";

    ctx.lineWidth = 4;

    ctx.shadowColor =
        "#00ffff";

    ctx.shadowBlur = 15;


    ctx.strokeRect(
        2,
        2,
        canvas.width - 4,
        canvas.height - 4
    );


    ctx.shadowBlur = 0;
}


// =====================================================
// OBSTACLES
// =====================================================

function drawObstacles() {

    for (
        const obstacle of obstacles
    ) {

        const x =
            obstacle.x *
            CELL_SIZE;

        const y =
            obstacle.y *
            CELL_SIZE;


        ctx.fillStyle =
            "#ff0066";

        ctx.shadowColor =
            "#ff0066";

        ctx.shadowBlur = 15;


        ctx.fillRect(
            x + 4,
            y + 4,
            CELL_SIZE - 8,
            CELL_SIZE - 8
        );


        /*
         * İç çizgi
         */

        ctx.strokeStyle =
            "#ff66aa";

        ctx.lineWidth = 2;

        ctx.strokeRect(
            x + 8,
            y + 8,
            CELL_SIZE - 16,
            CELL_SIZE - 16
        );


        ctx.shadowBlur = 0;
    }
}


// =====================================================
// FOOD
// =====================================================

function drawFood() {

    if (
        !food
    ) {

        return;
    }


    const centerX =
        food.x *
        CELL_SIZE +
        CELL_SIZE / 2;

    const centerY =
        food.y *
        CELL_SIZE +
        CELL_SIZE / 2;


    /*
     * Glow
     */

    ctx.shadowColor =
        "#ffff00";

    ctx.shadowBlur = 20;

    ctx.fillStyle =
        "#ffff00";


    /*
     * Pixel food
     */

    ctx.fillRect(
        centerX - 8,
        centerY - 8,
        16,
        16
    );


    ctx.shadowBlur = 0;
}


// =====================================================
// SNAKE
// =====================================================

function drawSnake() {

    for (
        let i = snake.length - 1;
        i >= 0;
        i--
    ) {

        const segment =
            snake[i];


        const x =
            segment.x *
            CELL_SIZE;

        const y =
            segment.y *
            CELL_SIZE;


        const isHead =
            i === 0;


        if (
            isHead
        ) {

            ctx.fillStyle =
                "#00ffff";

            ctx.shadowColor =
                "#00ffff";

            ctx.shadowBlur = 20;

        } else {

            /*
             * Gövde boyunca renk değişimi
             */

            const ratio =
                i /
                snake.length;


            ctx.fillStyle =
                ratio < 0.5
                    ? "#00e5ff"
                    : "#00aaff";

            ctx.shadowColor =
                "#00ffff";

            ctx.shadowBlur = 8;
        }


        ctx.fillRect(
            x + 3,
            y + 3,
            CELL_SIZE - 6,
            CELL_SIZE - 6
        );


        /*
         * Pixel detay
         */

        ctx.fillStyle =
            isHead
                ? "#ffffff"
                : "rgba(255,255,255,0.25)";


        ctx.fillRect(
            x + 7,
            y + 7,
            5,
            5
        );


        ctx.shadowBlur = 0;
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

        const particle =
            particles[i];


        particle.x +=
            particle.vx;

        particle.y +=
            particle.vy;


        particle.life--;


        if (
            particle.life <= 0
        ) {

            particles.splice(
                i,
                1
            );
        }
    }
}


function drawParticles() {

    for (
        const particle of particles
    ) {

        ctx.globalAlpha =
            particle.life / 50;

        ctx.fillStyle =
            particle.color;

        ctx.shadowColor =
            particle.color;

        ctx.shadowBlur = 10;


        ctx.fillRect(
            particle.x,
            particle.y,
            4,
            4
        );
    }


    ctx.globalAlpha = 1;

    ctx.shadowBlur = 0;
}


// =====================================================
// LEVEL MESSAGE
// =====================================================

function drawLevelMessage() {

    if (
        temporaryMessageTimer <= 0
    ) {

        return;
    }


    temporaryMessageTimer--;


    ctx.save();

    ctx.textAlign =
        "center";


    ctx.fillStyle =
        "#ff00ff";

    ctx.shadowColor =
        "#ff00ff";

    ctx.shadowBlur = 20;


    ctx.font =
        "bold 40px Courier New";


    ctx.fillText(
        `LEVEL ${level}`,
        canvas.width / 2,
        canvas.height / 2
    );


    ctx.restore();
}


// =====================================================
// UI
// =====================================================

function updateUI() {

    scoreText.textContent =
        score;

    levelText.textContent =
        level;

    highScoreText.textContent =
        highScore;
}


// =====================================================
// MESSAGE
// =====================================================

function showMessage(
    title,
    text,
    buttonText
) {

    messageTitle.innerHTML =
        title;

    messageText.innerHTML =
        text;

    messageButton.textContent =
        buttonText;

    message.style.display =
        "flex";
}


function hideMessage() {

    message.style.display =
        "none";
}


// =====================================================
// BUTTON
// =====================================================

messageButton.addEventListener(
    "click",
    function() {

        if (
            gameState === "menu" ||
            gameState === "gameover"
        ) {

            startGame();

            return;
        }


        if (
            gameState === "paused"
        ) {

            gameState =
                "playing";

            hideMessage();
        }
    }
);


// =====================================================
// GAME LOOP
// =====================================================

function gameLoop(
    timestamp
) {

    update(timestamp);

    draw();

    requestAnimationFrame(
        gameLoop
    );
}


// =====================================================
// INITIAL MENU
// =====================================================

updateUI();


showMessage(
    "NEON SNAKE",

    `
    Klasik Snake'in neon arcade versiyonu.<br><br>

    🐍 Yemleri topla.<br>
    ⚡ Giderek hızlan.<br>
    💥 Neon engellerden kaçın.<br>
    🏆 En yüksek skoru kır.<br><br>

    <strong>ARROW KEYS</strong> ile hareket et.
    `,

    "START"
);


requestAnimationFrame(
    gameLoop
);