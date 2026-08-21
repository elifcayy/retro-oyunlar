const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;


// =====================================================
// DOM
// =====================================================

const scoreText = document.getElementById("scoreText");
const robotText = document.getElementById("robotText");
const bestText = document.getElementById("bestText");

const message = document.getElementById("message");
const messageTitle = document.getElementById("messageTitle");
const messageText = document.getElementById("messageText");
const messageButton = document.getElementById("messageButton");


// =====================================================
// GAME
// =====================================================

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const START_SPEED = 2.5;
const MAX_SPEED = 9;

const MAIN_Y = 285;
const SORT_X = 430;

let gameState = "menu";

let score = 0;
let processedRobots = 0;

let speed = START_SPEED;

let spawnTimer = 0;

let bestScore = Number(
    localStorage.getItem("robotFactoryBest") || 0
);


// =====================================================
// ROBOT TYPES
// =====================================================

const robotTypes = [
    {
        id: "red",
        name: "RED",
        color: "#ff3b30",
        lane: 0
    },

    {
        id: "blue",
        name: "BLUE",
        color: "#2196f3",
        lane: 1
    },

    {
        id: "green",
        name: "GREEN",
        color: "#4caf50",
        lane: 2
    }
];


// =====================================================
// LANES
// =====================================================

const lanes = [

    {
        id: 0,
        type: "red",
        name: "LINE A",
        color: "#ff3b30",
        y: 100
    },

    {
        id: 1,
        type: "blue",
        name: "LINE B",
        color: "#2196f3",
        y: 265
    },

    {
        id: 2,
        type: "green",
        name: "LINE C",
        color: "#4caf50",
        y: 430
    }

];


// =====================================================
// SELECTOR
// =====================================================

let selectedLane = 1;


function moveSelectorUp() {

    if (selectedLane > 0) {
        selectedLane--;
    }
}


function moveSelectorDown() {

    if (selectedLane < 2) {
        selectedLane++;
    }
}


// =====================================================
// ROBOTS
// =====================================================

let robots = [];


// =====================================================
// CREATE ROBOT
// =====================================================

function createRobot() {

    const type =
        robotTypes[
            Math.floor(
                Math.random() * robotTypes.length
            )
        ];

    robots.push({

        type: type.id,

        name: type.name,

        color: type.color,

        correctLane: type.lane,

        x: 100,

        y: MAIN_Y,

        width: 52,

        height: 52,

        speed: speed,

        sorting: false,

        targetLane: null,

        failed: false

    });
}


// =====================================================
// PARTICLES
// =====================================================

let particles = [];


function createParticles(x, y, color) {

    for (let i = 0; i < 20; i++) {

        particles.push({

            x: x,

            y: y,

            vx:
                (Math.random() - 0.5) * 5,

            vy:
                (Math.random() - 0.5) * 5,

            life:
                25 + Math.random() * 25,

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

        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        p.vy += 0.08;

        p.life--;

        if (p.life <= 0) {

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
// UPDATE ROBOTS
// =====================================================

function updateRobots() {

    for (
        let i = robots.length - 1;
        i >= 0;
        i--
    ) {

        const robot = robots[i];


        // =================================================
        // ROBOT MAIN BELTTE
        // =================================================

        if (!robot.sorting) {

            robot.x += robot.speed;


            /*
             * Robot SORT noktasına ulaştı.
             *
             * O ANDAKİ seçili hat hedef olarak alınır.
             */

            if (
                robot.x >= SORT_X
            ) {

                const selected =
                    lanes[selectedLane];


                // =========================================
                // DOĞRU HAT
                // =========================================

                if (
                    robot.correctLane ===
                    selected.id
                ) {

                    robot.sorting = true;

                    robot.targetLane =
                        selected.id;

                    score += 100;

                    processedRobots++;

                    // Her başarılı robot sonrası hızlan
                    speed += 0.15;

                    if (speed > MAX_SPEED) {
                        speed = MAX_SPEED;
                    }

                    createParticles(
                        robot.x,
                        robot.y + 25,
                        robot.color
                    );

                }


                // =========================================
                // YANLIŞ HAT
                // =========================================

                else {

                    gameOver();

                    return;
                }
            }
        }


        // =================================================
        // DOĞRU HATTA GİDİYOR
        // =================================================

        else {

            const target =
                lanes[robot.targetLane];


            /*
             * Robot seçilen hatta
             * yumuşak şekilde hareket eder.
             */

            robot.y +=
                (
                    target.y -
                    robot.y
                ) * 0.12;


            robot.x +=
                robot.speed * 1.3;


            // Ekrandan çıktı
            if (
                robot.x >
                WIDTH + 100
            ) {

                robots.splice(i, 1);
            }
        }
    }
}


// =====================================================
// SPAWN
// =====================================================

function updateSpawner() {

    spawnTimer--;

    if (spawnTimer <= 0) {

        createRobot();


        /*
         * Hız arttıkça robotların
         * geliş aralığı azalır.
         */

        spawnTimer =
            105 -
            (
                speed / MAX_SPEED
            ) * 45;


        if (spawnTimer < 45) {
            spawnTimer = 45;
        }
    }
}


// =====================================================
// SCORE
// =====================================================

function updateUI() {

    scoreText.textContent =
        score;

    robotText.textContent =
        processedRobots;

    bestText.textContent =
        bestScore;
}


// =====================================================
// BACKGROUND
// =====================================================

function drawBackground() {

    ctx.fillStyle =
        "#10131a";

    ctx.fillRect(
        0,
        0,
        WIDTH,
        HEIGHT
    );


    // Factory wall

    ctx.fillStyle =
        "#181c24";

    ctx.fillRect(
        0,
        60,
        WIDTH,
        480
    );


    // Ceiling

    ctx.fillStyle =
        "#080a0e";

    ctx.fillRect(
        0,
        0,
        WIDTH,
        60
    );


    // Pipes

    ctx.strokeStyle =
        "#343b47";

    ctx.lineWidth = 7;

    for (
        let x = 40;
        x < WIDTH;
        x += 170
    ) {

        ctx.beginPath();

        ctx.moveTo(
            x,
            60
        );

        ctx.lineTo(
            x,
            100
        );

        ctx.lineTo(
            x + 70,
            100
        );

        ctx.stroke();
    }


    // Lights

    for (
        let x = 50;
        x < WIDTH;
        x += 120
    ) {

        ctx.fillStyle =
            "#f0a500";

        ctx.fillRect(
            x,
            20,
            35,
            7
        );
    }


    // Title

    ctx.fillStyle =
        "#f0a500";

    ctx.font =
        "bold 22px Courier New";

    ctx.fillText(
        "ROBOT SORTING FACILITY",
        355,
        45
    );
}


// =====================================================
// MAIN BELT
// =====================================================

let beltOffset = 0;


function drawMainBelt() {

    ctx.fillStyle =
        "#252b35";

    ctx.fillRect(
        60,
        MAIN_Y,
        840,
        75
    );


    ctx.strokeStyle =
        "#f0a500";

    ctx.lineWidth = 3;

    ctx.strokeRect(
        60,
        MAIN_Y,
        840,
        75
    );


    ctx.fillStyle =
        "#11151b";

    ctx.fillRect(
        60,
        MAIN_Y + 55,
        840,
        20
    );


    // Moving belt

    for (
        let x =
            beltOffset - 60;

        x < WIDTH;

        x += 60
    ) {

        ctx.fillStyle =
            "#4b5360";

        ctx.fillRect(
            x,
            MAIN_Y + 60,
            30,
            8
        );
    }


    ctx.fillStyle =
        "#aaa";

    ctx.font =
        "bold 13px Courier New";

    ctx.fillText(
        "ROBOT INPUT",
        65,
        MAIN_Y - 12
    );


    // Sort line

    ctx.strokeStyle =
        "#f0a500";

    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(
        SORT_X,
        MAIN_Y - 50
    );

    ctx.lineTo(
        SORT_X,
        MAIN_Y + 110
    );

    ctx.stroke();


    ctx.fillStyle =
        "#f0a500";

    ctx.fillText(
        "SORT",
        SORT_X - 15,
        MAIN_Y - 60
    );
}


// =====================================================
// PRODUCTION LANES
// =====================================================

function drawLanes() {

    for (const lane of lanes) {

        // Belt

        ctx.fillStyle =
            "#252b35";

        ctx.fillRect(
            500,
            lane.y,
            400,
            70
        );


        // Border

        ctx.strokeStyle =
            lane.color;

        ctx.lineWidth = 3;

        ctx.strokeRect(
            500,
            lane.y,
            400,
            70
        );


        // Conveyor

        ctx.fillStyle =
            "#11151b";

        ctx.fillRect(
            500,
            lane.y + 52,
            400,
            18
        );


        // Label

        ctx.fillStyle =
            lane.color;

        ctx.font =
            "bold 20px Courier New";

        ctx.fillText(
            lane.name,
            515,
            lane.y + 30
        );


        ctx.font =
            "bold 12px Courier New";

        ctx.fillText(
            lane.type.toUpperCase(),
            515,
            lane.y + 49
        );
    }
}


// =====================================================
// SELECTOR
// =====================================================

function drawSelector() {

    const lane =
        lanes[selectedLane];


    // Highlight selected lane

    ctx.strokeStyle =
        "#ffffff";

    ctx.lineWidth = 4;

    ctx.strokeRect(
        495,
        lane.y - 5,
        410,
        80
    );


    // Arrow

    ctx.fillStyle =
        lane.color;

    ctx.beginPath();

    ctx.moveTo(
        455,
        lane.y + 35
    );

    ctx.lineTo(
        485,
        lane.y + 17
    );

    ctx.lineTo(
        485,
        lane.y + 53
    );

    ctx.closePath();

    ctx.fill();


    // SELECTED

    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "bold 12px Courier New";

    ctx.fillText(
        "SELECTED",
        420,
        lane.y - 15
    );
}


// =====================================================
// ROBOT
// =====================================================

function drawRobot(robot) {

    ctx.save();

    ctx.shadowColor =
        robot.color;

    ctx.shadowBlur = 15;


    // Body

    ctx.fillStyle =
        "#343b48";

    ctx.fillRect(
        robot.x,
        robot.y,
        robot.width,
        robot.height
    );


    // Head

    ctx.fillStyle =
        "#596273";

    ctx.fillRect(
        robot.x + 5,
        robot.y + 5,
        42,
        28
    );


    // Eyes

    ctx.fillStyle =
        robot.color;

    ctx.fillRect(
        robot.x + 12,
        robot.y + 14,
        7,
        6
    );

    ctx.fillRect(
        robot.x + 33,
        robot.y + 14,
        7,
        6
    );


    // Chest

    ctx.fillRect(
        robot.x + 12,
        robot.y + 38,
        28,
        7
    );


    // Robot name

    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "bold 9px Courier New";

    ctx.fillText(
        robot.name,
        robot.x + 7,
        robot.y + 58
    );


    ctx.restore();
}


// =====================================================
// ROBOTS DRAW
// =====================================================

function drawRobots() {

    for (const robot of robots) {

        drawRobot(robot);
    }
}


// =====================================================
// GAME OVER
// =====================================================

function gameOver() {

    gameState =
        "gameover";


    if (
        score >
        bestScore
    ) {

        bestScore =
            score;

        localStorage.setItem(
            "robotFactoryBest",
            bestScore
        );
    }


    updateUI();


    messageTitle.textContent =
        "FACTORY ERROR";


    messageText.innerHTML =
        `
        Yanlış üretim hattı!<br><br>

        SKOR:
        <strong>${score}</strong><br><br>

        ROBOTLAR:
        <strong>${processedRobots}</strong><br><br>

        🏆 BEST:
        <strong>${bestScore}</strong>
        `;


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

    processedRobots = 0;

    speed =
        START_SPEED;

    spawnTimer =
        30;

    beltOffset =
        0;

    selectedLane =
        1;

    robots = [];

    particles = [];

    message.style.display =
        "none";

    updateUI();
}


// =====================================================
// KEYBOARD
// =====================================================

document.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key ===
            "ArrowUp"
        ) {

            event.preventDefault();

            if (
                gameState ===
                "playing"
            ) {

                moveSelectorUp();
            }
        }


        if (
            event.key ===
            "ArrowDown"
        ) {

            event.preventDefault();

            if (
                gameState ===
                "playing"
            ) {

                moveSelectorDown();
            }
        }


        if (
            event.key.toLowerCase() ===
            "p"
        ) {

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
            }

            else if (
                gameState ===
                "paused"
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
// BUTTON
// =====================================================

messageButton.addEventListener(
    "click",
    function() {

        if (
            gameState ===
            "menu" ||
            gameState ===
            "gameover"
        ) {

            startGame();

        }

        else if (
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


    updateSpawner();

    updateRobots();

    updateParticles();


    beltOffset -=
        speed;


    if (
        beltOffset < -60
    ) {

        beltOffset = 0;
    }


    updateUI();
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

    drawLanes();

    drawMainBelt();

    drawSelector();

    drawRobots();

    drawParticles();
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

messageTitle.textContent =
    "ROBOT FACTORY";

messageText.innerHTML =
    `
    Robotları doğru üretim hattına gönder!<br><br>

    🔴 RED → LINE A<br>
    🔵 BLUE → LINE B<br>
    🟢 GREEN → LINE C<br><br>

    <strong>↑ ↓</strong> ile hattı seç.<br><br>

    Her doğru robot:
    <strong>+100</strong>
    `;

messageButton.textContent =
    "START";

message.style.display =
    "block";


// =====================================================
// START LOOP
// =====================================================

gameLoop();