
// ======================================
// 1. GET HTML ELEMENTS
// ======================================
const menuBtn = document.getElementById("menuBtn");
const dropdownMenu = document.getElementById("dropdownMenu");

const optionsMenuBtn = document.getElementById("optionsMenuBtn");
const historyMenuBtn = document.getElementById("historyMenuBtn");

const optionsModal = document.getElementById("optionsModal");
const closeOptionsBtn = document.getElementById("closeOptionsBtn");

const wheel = document.getElementById("wheel");
const optionsInput = document.getElementById("optionsInput");

const updateBtn = document.getElementById("updateBtn");
const spinBtn = document.getElementById("spinBtn");

const resultModal = document.getElementById("resultModal");
const resultText = document.getElementById("resultText");

const hideBtn = document.getElementById("hideBtn");
const doneBtn = document.getElementById("doneBtn");

const historyBtn = document.getElementById("historyBtn");
const historyModal = document.getElementById("historyModal");
const historyList = document.getElementById("historyList");
const closeHistoryBtn = document.getElementById("closeHistoryBtn");


// ======================================
// 2. APPLICATION DATA
// ======================================

let options = optionsInput.value
    .split("\n")
    .map(option => option.trim())
    .filter(option => option !== "");

let history = [];

let currentRotation = 0;
let isSpinning = false;

let selectedIndex = null;

const colors = [
    "#ff6384", "#36a2eb", "#ffcd56", "#4bc0c0",
    "#9966ff", "#ff9f40", "#e84393", "#00b894",
    "#6c5ce7", "#fdcb6e", "#0984e3", "#e17055",
    "#00cec9", "#a29bfe", "#fab1a0", "#55efc4",
    "#74b9ff", "#fd79a8", "#81ecec", "#dfe6e9",
    "#e056fd", "#badc58", "#f6e58d", "#7ed6df"
];


// ======================================
// 3. CREATE THE WHEEL
// ======================================

function createWheel() {

    const totalOptions = options.length;

    if (totalOptions === 0) {
        alert("Please add at least one option!");
        return;
    }

    const angle = 360 / totalOptions;

    const gradient = options.map((option, index) => {

        const start = index * angle;
        const end = (index + 1) * angle;

        const color = colors[index % colors.length];

        return `${color} ${start}deg ${end}deg`;

    });

    wheel.style.background =
        `conic-gradient(${gradient.join(",")})`;

    // Remove old labels

    document.querySelectorAll(".wheel-label").forEach(label => {
        label.remove();
    });

    // Generate new labels

    options.forEach((option, index) => {

        const label = document.createElement("div");

        label.className = "wheel-label";
        label.textContent = option;

        const middleAngle = (index + 0.5) * angle;

        const radius = 190;

        // Adjust text size according to length

        if (option.length > 16) {
            label.style.fontSize = "9px";
        } else if (option.length > 10) {
            label.style.fontSize = "10px";
        } else {
            label.style.fontSize = "12px";
        }

        label.style.transform = `
            translate(-50%, -50%)
            rotate(${middleAngle}deg)
            translateY(-${radius}px)
            rotate(90deg)
        `;

        wheel.appendChild(label);

    });

}


// ======================================
// 4. UPDATE OPTIONS
// ======================================

updateBtn.addEventListener("click", () => {

    if (isSpinning) return;

    const newOptions = optionsInput.value
        .split("\n")
        .map(option => option.trim())
        .filter(option => option !== "");

    if (newOptions.length < 2) {
        alert("Please enter at least 2 options!");
        return;
    }

    options = newOptions;

    currentRotation = 0;
    wheel.style.transition = "none";
    wheel.style.transform = "rotate(0deg)";

    createWheel();

    // Restore animation after resetting

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            wheel.style.transition =
                "transform 5s cubic-bezier(0.15, 0, 0.15, 1)";
        });
    });

});


// ======================================
// 5. SPIN THE WHEEL
// ======================================

spinBtn.addEventListener("click", () => {

    if (isSpinning) return;

    if (options.length < 2) {
        alert("Add at least 2 options to spin!");
        return;
    }

    isSpinning = true;
    spinBtn.disabled = true;
    updateBtn.disabled = true;

    // Select random option

    selectedIndex = Math.floor(
        Math.random() * options.length
    );

    const angle = 360 / options.length;

    // Calculate the center of selected slice

    const selectedAngle =
        (selectedIndex + 0.5) * angle;

    // Calculate rotation needed to bring it to pointer

    const currentAngle = currentRotation % 360;

    const requiredRotation =
        (360 - selectedAngle - currentAngle + 360) % 360;

    // Add 5 to 8 complete rotations

    const extraSpins = 360 * (5 + Math.floor(Math.random() * 4));

    currentRotation += extraSpins + requiredRotation;

    // Start spinning

    wheel.style.transform =
        `rotate(${currentRotation}deg)`;

});


// ======================================
// 6. AFTER SPINNING STOPS
// ======================================

wheel.addEventListener("transitionend", (event) => {

    if (event.target !== wheel) return;
    if (!isSpinning) return;

    isSpinning = false;

    spinBtn.disabled = false;
    updateBtn.disabled = false;

    const selectedOption = options[selectedIndex];

    // Show result

    resultText.textContent = selectedOption;

    resultModal.classList.remove("hidden");

    // Add to history

    history.push(selectedOption);

    updateHistory();

    // Celebrate!

    celebrate();

});


// ======================================
// 7. HIDE SELECTED OPTION
// ======================================

hideBtn.addEventListener("click", () => {

    if (selectedIndex === null) return;

    // Remove only the selected occurrence

    options.splice(selectedIndex, 1);

    // Update textarea

    optionsInput.value = options.join("\n");

    // Close popup

    resultModal.classList.add("hidden");

    selectedIndex = null;

    // Reset wheel

    currentRotation = 0;

    wheel.style.transition = "none";
    wheel.style.transform = "rotate(0deg)";

    createWheel();

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            wheel.style.transition =
                "transform 5s cubic-bezier(0.15, 0, 0.15, 1)";
        });
    });

});


// ======================================
// 8. DONE BUTTON
// ======================================

doneBtn.addEventListener("click", () => {

    resultModal.classList.add("hidden");

    selectedIndex = null;

});


// ======================================
// 9. HISTORY
// ======================================

function updateHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {

        const item = document.createElement("li");
        item.textContent = "No selections yet.";

        historyList.appendChild(item);

        return;
    }

    history.forEach((option, index) => {

        const item = document.createElement("li");

        item.textContent = `${index + 1}. ${option}`;

        historyList.appendChild(item);

    });

}

// Open and close three-dot menu
menuBtn.addEventListener("click", () => {
    dropdownMenu.classList.toggle("hidden");
});

// Open Your Options
optionsMenuBtn.addEventListener("click", () => {
    optionsModal.classList.remove("hidden");
    dropdownMenu.classList.add("hidden");
});

// Close Your Options
closeOptionsBtn.addEventListener("click", () => {
    optionsModal.classList.add("hidden");
});

// Open History
historyMenuBtn.addEventListener("click", () => {
    historyModal.classList.remove("hidden");
    dropdownMenu.classList.add("hidden");
});
// Close History
closeHistoryBtn.addEventListener("click", () => {
    historyModal.classList.add("hidden");
});


// ======================================
// 10. CONFETTI CELEBRATION
// ======================================

function celebrate() {

    const container = document.createElement("div");

    container.className = "confetti-container";

    document.body.appendChild(container);

    const confettiColors = [
        "#ff6384",
        "#36a2eb",
        "#ffcd56",
        "#4bc0c0",
        "#9966ff",
        "#ff9f40"
    ];

    for (let i = 0; i < 100; i++) {

        const piece = document.createElement("div");

        piece.className = "confetti-piece";

        piece.style.left = Math.random() * 100 + "vw";

        piece.style.background =
            confettiColors[
                Math.floor(Math.random() * confettiColors.length)
            ];

        piece.style.animationDuration =
            (2 + Math.random() * 3) + "s";

        piece.style.animationDelay =
            Math.random() * 0.8 + "s";

        container.appendChild(piece);

    }

    setTimeout(() => {
        container.remove();
    }, 6000);

}




// ======================================
// 11. INITIALIZE APPLICATION
// ======================================

createWheel();
updateHistory();
