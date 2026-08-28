// ============================================
// UNTRUSTED
// ============================================

const menu = document.getElementById("menu");
const game = document.getElementById("game");
const buttonLevel = document.getElementById("buttonLevel");
const final = document.getElementById("final");

const player = document.getElementById("player");
const blueCrystal = document.getElementById("blueCrystal");
const redCrystal = document.getElementById("redCrystal");

const messageBox = document.getElementById("messageBox");
const messageTitle = document.getElementById("messageTitle");
const messageText = document.getElementById("messageText");

let playerX = 120;
let velocityY = 0;
let jumping = false;

let level = 1;
let blueCollected = false;

let playerSpeed = 7;

// The game watches how you behave.
let actions = {
    moves: 0,
    jumps: 0,
    redTouches: 0,
    buttonPresses: 0,
    restarts: 0
};


// ============================================
// START
// ============================================

document.getElementById("startBtn").onclick = startGame;

function startGame() {

    menu.classList.add("hidden");
    game.classList.remove("hidden");

    resetLevel();

    document.getElementById("learning").textContent =
        "Learning...";

    document.getElementById("adjusting").textContent =
        "Adjusting...";

    setTimeout(() => {

        document.getElementById("learning").textContent =
            "Player detected.";

    }, 1500);

    setTimeout(() => {

        document.getElementById("adjusting").textContent =
            "Behavior recorded.";

    }, 3000);
}


// ============================================
// PLAYER MOVEMENT
// ============================================

const keys = {};

document.addEventListener("keydown", e => {

    keys[e.key.toLowerCase()] = true;

    if (e.key.toLowerCase() === "r") {
        actions.restarts++;
        resetLevel();
    }

    if (e.code === "Space") {
        interact();
    }
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});


function gameLoop() {

    if (!game.classList.contains("hidden")) {

        if (keys["arrowleft"] || keys["a"]) {

            playerX -= playerSpeed;
            actions.moves++;

        }

        if (keys["arrowright"] || keys["d"]) {

            playerX += playerSpeed;
            actions.moves++;

        }

        playerX =
            Math.max(
                10,
                Math.min(
                    window.innerWidth - 70,
                    playerX
                )
            );

        player.style.left = playerX + "px";


        // Jump physics

        if (
            (keys["arrowup"] || keys["w"]) &&
            !jumping
        ) {

            jumping = true;
            velocityY = 15;

            actions.jumps++;
        }

        if (jumping) {

            let bottom =
                parseFloat(
                    player.style.bottom
                ) || 38;

            bottom += velocityY;

            velocityY -= 0.8;

            if (bottom <= 38) {

                bottom = 38;
                jumping = false;
                velocityY = 0;
            }

            player.style.bottom =
                bottom + "px";
        }


        checkCollisions();
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();


// ============================================
// COLLISIONS
// ============================================

function checkCollisions() {

    const p =
        player.getBoundingClientRect();

    const blue =
        blueCrystal.getBoundingClientRect();

    const red =
        redCrystal.getBoundingClientRect();

    if (
        !blueCollected &&
        collision(p, blue)
    ) {

        blueCollected = true;

        blueCrystal.style.display =
            "none";

        showMessage(
            "CRYSTAL ACQUIRED",
            "Good. You followed the instructions.",
            false
        );
    }


    if (collision(p, red)) {

        actions.redTouches++;

        // The game notices curiosity.
        document.getElementById(
            "learning"
        ).textContent =
            "Curiosity detected.";

        showMessage(
            "SYSTEM ERROR",
            "You were never supposed to touch that.",
            true
        );
    }
}


function collision(a, b) {

    return !(
        a.right < b.left ||
        a.left > b.right ||
        a.bottom < b.top ||
        a.top > b.bottom
    );
}


// ============================================
// INTERACT
// ============================================

function interact() {

    if (!blueCollected) {

        showMessage(
            "NOT YET",
            "Maybe you should collect the crystal first.",
            false
        );

        return;
    }

    if (playerX > window.innerWidth - 150) {

        level++;

        if (level === 2) {

            showMessage(
                "LEVEL 02",
                "The instructions have changed.",
                false
            );

            document.getElementById(
                "instruction"
            ).innerHTML =
                `Reach the door.<br>
                 <span class="red">Do NOT look behind you.</span>`;

            // Make the game suspicious.
            setTimeout(() => {

                redCrystal.style.display =
                    "block";

                redCrystal.style.left =
                    "20%";

            }, 1000);

        } else {

            showMessage(
                "SYSTEM",
                "You are learning faster than expected.",
                false
            );
        }
    }
}


// ============================================
// MESSAGE
// ============================================

function showMessage(title, text, error) {

    messageTitle.textContent = title;
    messageText.textContent = text;

    messageBox.classList.remove("hidden");

    if (error) {

        document.body.style.filter =
            "hue-rotate(100deg)";

        setTimeout(() => {

            document.body.style.filter =
                "none";

        }, 500);
    }
}


document.getElementById("continueBtn").onclick = () => {

    messageBox.classList.add("hidden");

    // After the player gets enough experience,
    // the game reveals the forbidden room.

    if (
        level >= 2 &&
        actions.redTouches >= 1
    ) {

        setTimeout(() => {

            game.classList.add("hidden");
            buttonLevel.classList.remove("hidden");

        }, 500);
    }
};


// ============================================
// RESET
// ============================================

function resetLevel() {

    playerX = 120;

    player.style.left =
        playerX + "px";

    player.style.bottom =
        "38px";

    jumping = false;

    blueCollected = false;

    blueCrystal.style.display =
        "block";

    redCrystal.style.display =
        "block";

    messageBox.classList.add("hidden");
}


// ============================================
// DO NOT PRESS
// ============================================

document.getElementById("redButton").onclick = () => {

    actions.buttonPresses++;

    const buttonMessage =
        document.getElementById("buttonMessage");

    buttonMessage.textContent =
        "...you pressed it.";

    buttonMessage.style.color =
        "red";

    document.body.style.animation =
        "shake .1s infinite";

    setTimeout(() => {

        document.body.style.animation =
            "none";

        buttonLevel.classList.add("hidden");
        final.classList.remove("hidden");

    }, 1800);
};


// ============================================
// FINAL CHOICE
// ============================================

document.getElementById("doorA").onclick = () => {

    document.getElementById("ending").innerHTML = `
        <span style="color:#00eaff">
        You chose Door A.<br><br>
        The system sighs.<br>
        "You still don't trust me."
        </span>
    `;
};


document.getElementById("doorB").onclick = () => {

    document.getElementById("ending").innerHTML = `
        <span style="color:#62ff42">
        You chose Door B.<br><br>
        You finally trusted me.<br><br>
        I knew you would.
        <br><br>
        <strong>SECRET ENDING UNLOCKED.</strong>
        </span>
    `;

    createGlitch();
};


// ============================================
// GLITCH EFFECT
// ============================================

function createGlitch() {

    for (let i = 0; i < 20; i++) {

        const glitch =
            document.createElement("div");

        glitch.style.position = "fixed";
        glitch.style.left =
            Math.random() * 100 + "%";
        glitch.style.top =
            Math.random() * 100 + "%";

        glitch.style.width =
            Math.random() * 150 + "px";

        glitch.style.height =
            Math.random() * 8 + "px";

        glitch.style.background =
            Math.random() > .5
                ? "#00eaff"
                : "#ff00aa";

        glitch.style.zIndex = 1000;

        document.body.appendChild(glitch);

        setTimeout(() => {
            glitch.remove();
        }, 300 + Math.random() * 1000);
    }
}
