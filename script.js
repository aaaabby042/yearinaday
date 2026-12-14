


// 01 — CANVAS AND GRID

const canvas = document.getElementById("mosaic");
const ctx = canvas.getContext("2d");

const columns = 32;
const rows = 22;
const size = 30;
const gap = 2;

let testHour = null;

const cells = [];
const leaves = [];
const fallingLeaves = [];

let previousHour = null;
let previousSeason = null;
let lastFrame = 0;


// 02 — INTERACTION SETTINGS

const bloomDuration = 4500;
const fallDuration = 6500;

const bloomRadius = 2.5;
const fallRadius = 2;

const interactiveFlowers = new Map();
const interactiveLeaves = new Map();

let lastInteraction = -Infinity;
let lastTarget = null;
let discoveredSeason = null;


// 03 — COLOR PALETTES

const bark = [
    "#73503B",
    "#886047",
    "#9C7555",
    "#654735"
];

const spring = [
    "#83A66A",
    "#B5CE82",
    "#A4C477",
    "#D8E3AA"
];

const flowers = [
    "#E7A7B9",
    "#F2C8D4",
    "#F7E0E5",
    "#D990AA"
];

const summer = [
    "#285A40",
    "#4B814C",
    "#568C4F",
    "#86A958",
    "#A7BD70"
];

const sunlight = [
    "#D4CD77",
    "#F2DF91",
    "#E6CB65"
];

const autumn = [
    "#EAC35C",
    "#D9A43D",
    "#CB7D38",
    "#B75C39",
    "#A94C36"
];

const snow = [
    "#D8E2EC",
    "#F0F1F4",
    "#FFFCF5"
];

const ground = [
    "#B3A48A",
    "#C4B59C",
    "#A59B85",
    "#D0C2A9"
];


// 04 — SKY COLORS THROUGHOUT THE DAY

const skyTimes = [

    {
        hour: 0,
        colors: [
            "#303E59",
            "#4D607E",
            "#7B8DA6",
            "#A6AEC2"
        ]
    },

    {
        hour: 6,
        colors: [
            "#747F9D",
            "#A7A6BD",
            "#D5B5C0",
            "#F0C8AD"
        ]
    },

    {
        hour: 9,
        colors: [
            "#9ABCD2",
            "#B4CEDD",
            "#D7DCE1",
            "#F1D9CE"
        ]
    },

    {
        hour: 15,
        colors: [
            "#5594BE",
            "#77B1D1",
            "#A1CDE1",
            "#D0E3E6"
        ]
    },

    {
        hour: 19,
        colors: [
            "#817C9F",
            "#B09AB4",
            "#D4A5A6",
            "#EBC39F"
        ]
    },

    {
        hour: 24,
        colors: [
            "#303E59",
            "#4D607E",
            "#7B8DA6",
            "#A6AEC2"
        ]
    }

];


// 05 — FIXED BUILDINGS

const buildings = [

    { x: 0, w: 3, h: 8, color: "#666B7D" },
    { x: 3, w: 4, h: 13, color: "#777D8C" },
    { x: 7, w: 3, h: 10, color: "#A68D82" },
    { x: 10, w: 4, h: 6, color: "#9A969E" },

    { x: 18, w: 4, h: 7, color: "#A68D82" },
    { x: 22, w: 3, h: 11, color: "#9B7566" },
    { x: 25, w: 4, h: 15, color: "#666B7D" },
    { x: 29, w: 3, h: 9, color: "#9A969E" }

];


// 06 — FIXED TREE STRUCTURE

const tree = [

    "................................",
    "................................",
    "..........B.....B.....B.........",
    ".....B....B....BB....B....B.....",
    "......B...BB...BB...BB...B......",
    "......BB...B...BB...B...BB......",
    "........B..BB..BB..BB..B........",
    "....BB...B..B..BB..B..B...BB....",
    "......BB.BB.BB.BB.BB.BB.BB......",
    "........BBB..BBBBBB..BBB........",
    "..........BBB.BBBB.BBB..........",
    "............BBBBBBBB............",
    ".............BBBBBB.............",
    "..............BBBB..............",
    "..............BBBB..............",
    "..............BBBB..............",
    "..............BBBB..............",
    "..............BBBB..............",
    ".............BBBBBB.............",
    "............BBBBBBBB............",
    "................................",
    "................................"

];

const canopy = [

    "................................",
    "............LLLLLLLL............",
    ".........LLLLLLLLLLLLLL.........",
    "......LLLLLLLLLLLLLLLLLLLL......",
    ".....LLLLLLLLLLLLLLLLLLLLLL.....",
    "....LLLLLLLLLLLLLLLLLLLLLLLL....",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLL...",
    "...LLLLLLLLLLLLLLLLLLLLLLLLLL...",
    "....LLLLLLLLLLLLLLLLLLLLLLLL....",
    ".....LLLLLLLLLLLLLLLLLLLLLL.....",
    ".......LLLLLLLLLLLLLLLLLL.......",
    ".........LLLLLLLLLLLLLL.........",
    "...........LLL....LLL..........."

];


// 07 — HELPER FUNCTIONS

function randomNumber(i) {

    return ((i * 7919 + 104729) % 1009) / 1009;

}

function pick(colors, i) {

    return colors[
        Math.floor(randomNumber(i) * colors.length)
    ];

}

function clamp(value) {

    return Math.max(0, Math.min(1, value));

}

function colorToRGB(color) {

    if (color.startsWith("#")) {

        const number = parseInt(color.slice(1), 16);

        return [
            number >> 16,
            (number >> 8) & 255,
            number & 255
        ];

    }

    return color.match(/\d+/g).map(Number);

}

function mixColor(a, b, amount) {

    const colorA = colorToRGB(a);
    const colorB = colorToRGB(b);

    const r = Math.round(
        colorA[0] + (colorB[0] - colorA[0]) * amount
    );

    const g = Math.round(
        colorA[1] + (colorB[1] - colorA[1]) * amount
    );

    const blue = Math.round(
        colorA[2] + (colorB[2] - colorA[2]) * amount
    );

    return `rgb(${r}, ${g}, ${blue})`;

}


// 08 — GENERATE FIXED MOSAIC CELLS

for (let y = 0; y < rows; y++) {

    for (let x = 0; x < columns; x++) {

        const i = y * columns + x;

        const branch =
            tree[y]?.[x] === "B";

        const leaf =
            canopy[y]?.[x] === "L" && !branch;

        const building = buildings.find(function(b) {

            return x >= b.x &&
                   x < b.x + b.w &&
                   y >= 20 - b.h &&
                   y < 20;

        });

        const cell = {

            x: x,
            y: y,
            index: i,
            random: randomNumber(i),
            branch: branch,
            leaf: leaf,
            building: building

        };

        cells.push(cell);

        if (leaf) {

            leaves.push(cell);

        }

    }

}


// 09 — READ REAL TIME

function getHour() {

    if (testHour !== null) {

        return testHour;

    }

    const now = new Date();

    return now.getHours()
        + now.getMinutes() / 60
        + now.getSeconds() / 3600
        + now.getMilliseconds() / 3600000;

}

function getSeason(hour) {

    if (hour < 7) return "winter";
    if (hour < 13) return "spring";
    if (hour < 19) return "summer";

    return "autumn";

}


// 10 — GRADUALLY CHANGE THE SKY

function getSkyColor(hour, y) {

    const layer =
        Math.min(3, Math.floor(y / 5));

    for (let i = 0; i < skyTimes.length - 1; i++) {

        const a = skyTimes[i];
        const b = skyTimes[i + 1];

        if (hour >= a.hour && hour < b.hour) {

            const progress =
                (hour - a.hour) / (b.hour - a.hour);

            return mixColor(
                a.colors[layer],
                b.colors[layer],
                progress
            );

        }

    }

    return skyTimes[0].colors[layer];

}


// 11 — FIXED CITY LANDSCAPE

function getBackground(cell, hour) {

    const { x, y, index, building } = cell;

    if (y >= 20) {

        return pick(ground, index);

    }

    // Building spire

    if (x === 26 && y >= 1 && y < 5) {

        return "#777D8C";

    }

    // Buildings and windows

    if (building) {

        if (
            y > 20 - building.h &&
            y % 2 === 0 &&
            (x - building.x) % 2 === 1
        ) {

            return pick([
                "#E8C88D",
                "#D9B67E",
                "#F0DDB1"
            ], index);

        }

        return building.color;

    }

    return getSkyColor(hour, y);

}


// 12 — SPRING: BLOOMING FLOWERS

function springColor(cell, hour) {

    const progress =
        clamp((hour - 7) / 6);

    const growth =
        clamp(progress * 3);

    if (cell.random > growth) {

        return getBackground(cell, hour);

    }

    if (
        randomNumber(cell.index + 200) > 0.45 &&
        cell.random < progress
    ) {

        return pick(flowers, cell.index);

    }

    return pick(spring, cell.index);

}


// INTERACTIVE SPRING FLOWERS

function interactiveSpringColor(cell, hour, timestamp) {

    const originalColor =
        springColor(cell, hour);

    const flower =
        interactiveFlowers.get(cell.index);

    if (!flower) {

        return originalColor;

    }

    if (timestamp >= flower.end) {

        interactiveFlowers.delete(cell.index);

        return originalColor;

    }

    if (timestamp < flower.start) {

        return originalColor;

    }

    const fadeIn = clamp(
        (timestamp - flower.start) / 350
    );

    const fadeOut = clamp(
        (flower.end - timestamp) / 500
    );

    const progress =
        Math.min(fadeIn, fadeOut);

    return mixColor(
        originalColor,
        pick(flowers, cell.index),
        progress
    );

}


// 13 — SUMMER: MOVING SUNLIGHT

function summerColor(cell, seconds, hour) {

    const progress =
        clamp(hour - 13);

    const color =
        pick(summer, cell.index);

    if (cell.random > progress) {

        return springColor(cell, 12.99);

    }

    const lightPosition =
        (seconds * 2.5) % 50 - 10;

    const distance = Math.abs(
        cell.x + cell.y * 0.45 - lightPosition
    );

    if (distance < 4) {

        const strength =
            (1 - distance / 4) * 0.9;

        return mixColor(
            color,
            pick(sunlight, cell.index),
            strength
        );

    }

    return color;

}


// 14 — AUTUMN: COLOR AND FALLING LEAVES

function getFallProgress(hour) {

    const progress =
        clamp((hour - 19) / 5);

    return clamp(
        (progress - 0.2) / 0.8
    );

}

function autumnColor(cell, hour) {

    const progress =
        clamp((hour - 19) / 5);

    const colorProgress =
        clamp(progress * 3);

    const fallProgress =
        getFallProgress(hour);

    if (cell.random < fallProgress) {

        return getBackground(cell, hour);

    }

    if (cell.random < colorProgress) {

        return pick(autumn, cell.index);

    }

    return pick(summer, cell.index);

}


// INTERACTIVE AUTUMN LEAVES

function interactiveAutumnColor(cell, hour, timestamp) {

    const endTime =
        interactiveLeaves.get(cell.index);

    if (endTime !== undefined) {

        if (timestamp < endTime) {

            return getBackground(cell, hour);

        }

        interactiveLeaves.delete(cell.index);

    }

    return autumnColor(cell, hour);

}


// FALLING LEAF ANIMATION

function addFallingLeaf(cell, color) {

    fallingLeaves.push({

        x: cell.x * size,
        y: cell.y * size,

        startX: cell.x * size,
        startY: cell.y * size,

        age: 0,

        color: color || pick(autumn, cell.index),

        rotation: 0

    });

}

function updateFallingLeaves(delta) {

    for (let i = fallingLeaves.length - 1; i >= 0; i--) {

        const leaf = fallingLeaves[i];

        leaf.age += delta;

        leaf.y += delta * 90;

        leaf.x =
            leaf.startX +
            Math.sin(leaf.age * 2.5) * 30;

        leaf.rotation += delta * 0.9;

        ctx.save();

        ctx.translate(
            leaf.x + size / 2,
            leaf.y + size / 2
        );

        ctx.rotate(leaf.rotation);

        ctx.globalAlpha = clamp(
            (canvas.height - leaf.y) / 90
        );

        ctx.fillStyle = leaf.color;

        ctx.fillRect(
            -size / 2,
            -size / 2,
            size - gap,
            size - gap
        );

        ctx.restore();

        if (leaf.y > canvas.height) {

            fallingLeaves.splice(i, 1);

        }

    }

}


// 15 — WINTER: SNOW COVERAGE

function drawSnow(cell, hour) {

    const progress =
        clamp(hour / 5);

    if (cell.random > progress) return;

    const roof =
        cell.building &&
        cell.y === 20 - cell.building.h;

    const branchBelow =
        tree[cell.y + 1]?.[cell.x] === "B";

    const branchSnow =
        !cell.branch &&
        branchBelow &&
        cell.y < 13;

    if (cell.y >= 20 || roof || branchSnow) {

        drawTile(
            cell.x,
            cell.y,
            pick(snow, cell.index)
        );

    }

}

function drawSnowflakes(seconds) {

    for (let i = 0; i < 24; i++) {

        const x =
            (i * 137) % canvas.width +
            Math.sin(seconds + i) * 15;

        const y =
            (seconds * (22 + i % 5) + i * 73)
            % (canvas.height + 30) - 15;

        ctx.fillStyle = pick(snow, i);

        ctx.fillRect(
            x,
            y,
            6 + i % 4,
            6 + i % 4
        );

    }

}


// 16 — DRAW ONE MOSAIC TILE

function drawTile(x, y, color) {

    ctx.fillStyle = color;

    ctx.fillRect(
        x * size + gap / 2,
        y * size + gap / 2,
        size - gap,
        size - gap
    );

}


// 17 — FIND THE POINTER POSITION

function getPointerCell(event) {

    const rect =
        canvas.getBoundingClientRect();

    const style =
        getComputedStyle(canvas);

    const borderX =
        parseFloat(style.borderLeftWidth) || 0;

    const borderY =
        parseFloat(style.borderTopWidth) || 0;

    const width =
        canvas.clientWidth;

    const height =
        canvas.clientHeight;

    const x = Math.floor(
        (event.clientX - rect.left - borderX)
        / width * columns
    );

    const y = Math.floor(
        (event.clientY - rect.top - borderY)
        / height * rows
    );

    if (
        x < 0 ||
        x >= columns ||
        y < 0 ||
        y >= rows
    ) {

        return null;

    }

    const cell =
        cells[y * columns + x];

    if (
        cell.leaf ||
        (cell.branch && cell.y < 13)
    ) {

        return cell;

    }

    return null;

}


// FIND NEARBY LEAVES

function getNearbyLeaves(target, radius) {

    return leaves.filter(function(cell) {

        const distance = Math.hypot(
            cell.x - target.x,
            cell.y - target.y
        );

        return distance <= radius;

    });

}


// 18 — SPRING INTERACTION

function bloomFlowers(target) {

    const nearby =
        getNearbyLeaves(target, bloomRadius);

    const now = performance.now();

    nearby.forEach(function(cell) {

        const existing =
            interactiveFlowers.get(cell.index);

        if (existing && existing.end > now) {

            existing.end = now + bloomDuration;

            return;

        }

        const distance = Math.hypot(
            cell.x - target.x,
            cell.y - target.y
        );

        const delay = distance * 120;

        interactiveFlowers.set(cell.index, {

            start: now + delay,

            end: now + delay + bloomDuration

        });

    });

    return nearby.length > 0;

}


// 19 — AUTUMN INTERACTION

function releaseLeaves(target) {

    const hour = getHour();

    const fallProgress =
        getFallProgress(hour);

    const now =
        performance.now();

    const nearby =
        getNearbyLeaves(target, fallRadius)

        .filter(function(cell) {

            const endTime =
                interactiveLeaves.get(cell.index);

            return cell.random >= fallProgress &&
                (endTime === undefined || endTime <= now);

        })

        .sort(function(a, b) {

            return Math.hypot(
                a.x - target.x,
                a.y - target.y
            ) - Math.hypot(
                b.x - target.x,
                b.y - target.y
            );

        });

    const selected =
        nearby.slice(0, 3);

    selected.forEach(function(cell) {

        interactiveLeaves.set(
            cell.index,
            now + fallDuration
        );

        addFallingLeaf(
            cell,
            autumnColor(cell, hour)
        );

    });

    return selected.length > 0;

}


// 20 — TRIGGER SEASONAL INTERACTION

function interact(event, force = false) {

    const season =
        getSeason(getHour());

    if (
        season !== "spring" &&
        season !== "autumn"
    ) {

        canvas.style.cursor = "default";

        return;

    }

    const target =
        getPointerCell(event);

    if (!target) {

        canvas.style.cursor = "default";

        lastTarget = null;

        return;

    }

    canvas.style.cursor = "pointer";

    const now =
        performance.now();

    const cooldown =
        season === "spring" ? 250 : 700;

    if (!force) {

        if (target.index === lastTarget) {

            return;

        }

        if (now - lastInteraction < cooldown) {

            return;

        }

    }

    let changed = false;

    if (season === "spring") {

        changed = bloomFlowers(target);

    }

    if (season === "autumn") {

        changed = releaseLeaves(target);

    }

    if (changed) {

        lastInteraction = now;

        lastTarget = target.index;

        discoveredSeason = season;

    }

}


// HOVER INTERACTION

canvas.addEventListener(
    "pointermove",
    function(event) {

        if (event.pointerType === "mouse") {

            interact(event);

        }

    }
);


// CLICK AND TOUCH INTERACTION

canvas.addEventListener(
    "pointerdown",
    function(event) {

        interact(event, true);

    }
);


canvas.addEventListener(
    "pointerleave",
    function() {

        canvas.style.cursor = "default";

        lastTarget = null;

    }
);


// 21 — INTERACTION DISCOVERY

function findHighlightedLeaf(hour, season) {

    const visibleLeaves =
        leaves.filter(function(cell) {

            if (season === "spring") {

                const growth = clamp(
                    ((hour - 7) / 6) * 3
                );

                return cell.random <= growth;

            }

            if (season === "autumn") {

                return cell.random >=
                    getFallProgress(hour);

            }

            return false;

        });

    const preferred =
        visibleLeaves.find(function(cell) {

            return cell.x >= 19 &&
                   cell.x <= 23 &&
                   cell.y >= 4 &&
                   cell.y <= 8;

        });

    if (preferred) {

        return preferred;

    }

    if (visibleLeaves.length > 0) {

        return visibleLeaves[0];

    }

    if (season === "spring") {

        return leaves.find(function(cell) {

            return cell.x >= 19 &&
                   cell.y >= 4;

        });

    }

    return null;

}


// BREATHING CIRCLE

function drawInteractionCue(timestamp, hour, season) {

    if (
        season !== "spring" &&
        season !== "autumn"
    ) {

        return;

    }

    if (discoveredSeason === season) {

        return;

    }

    const leaf =
        findHighlightedLeaf(hour, season);

    if (!leaf) return;

    const x =
        leaf.x * size + size / 2;

    const y =
        leaf.y * size + size / 2;

    const pulse =
        (timestamp % 2400) / 2400;

    const radius =
        size * 0.4 +
        pulse * size * 0.85;

    ctx.save();

    ctx.globalAlpha =
        (1 - pulse) * 0.75;

    ctx.strokeStyle =
        season === "spring"
        ? "#F7E0E5"
        : "#F2DF91";

    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        radius,
        0,
        Math.PI * 2
    );

    ctx.stroke();

    ctx.restore();

}


// 22 — DISPLAY TIME AND SEASON

const descriptions = {

    winter: "Covering — The quietness of snow.",

    spring: "Blooming — A new beginning.",

    summer: "Illuminating — A moment of sunlight.",

    autumn: "Falling — The beauty of letting go."

};

const seasonElement =
    document.getElementById("season");

const descriptionElement =
    document.getElementById("description");

const timeElement =
    document.getElementById("time");

const slider =
    document.getElementById("timeSlider");

const liveButton =
    document.getElementById("liveButton");

const liveLabel =
    document.getElementById("liveLabel");

const interactionHint =
    document.getElementById("interactionHint");


function updateInformation(hour, season) {

    const minutes =
        Math.min(1439, Math.floor(hour * 60 + 0.000001));

    seasonElement.textContent =
        season.toUpperCase();

    descriptionElement.textContent =
        descriptions[season];

    timeElement.textContent =

        String(Math.floor(minutes / 60))
            .padStart(2, "0")

        + ":" +

        String(minutes % 60)
            .padStart(2, "0");

    slider.value = minutes;


    // LIVE TIME STATUS

    if (testHour === null) {

        liveLabel.textContent = "Live Time";

        liveButton.classList.remove("exploring");

    } else {

        liveLabel.textContent = "Return to Live";

        liveButton.classList.add("exploring");

    }


    // SEASONAL INTERACTION INSTRUCTIONS

    if (season === "spring") {

        interactionHint.textContent =
            "Click the tree to bloom.";

        interactionHint.className = "spring";

    }

    else if (season === "autumn") {

        const hasLeaves = leaves.some(cell =>
            cell.random >= getFallProgress(hour)
        );

        interactionHint.textContent =
            hasLeaves
            ? "Click the tree to let go."
            : "The last leaves have fallen.";

        interactionHint.className = "autumn";

    }

    else {

        interactionHint.textContent = "";

        interactionHint.className = "";

    }

}


// 23 — RESET TEMPORARY INTERACTIONS

function resetInteractions() {

    previousHour = null;

    fallingLeaves.length = 0;

    interactiveFlowers.clear();

    interactiveLeaves.clear();

    discoveredSeason = null;

    lastInteraction = -Infinity;

    lastTarget = null;

    canvas.style.cursor = "default";

}


// 24 — TIME NAVIGATION

function testTime(hour) {

    testHour = Math.max(
        0,
        Math.min(1439 / 60, hour)
    );

    resetInteractions();

}

function liveTime() {

    testHour = null;

    resetInteractions();

}


// EXPLORE TIME USING THE SLIDER

slider.addEventListener(
    "input",
    function() {

        testTime(Number(this.value) / 60);

    }
);


// RETURN TO REAL TIME

liveButton.addEventListener(
    "click",
    liveTime
);


// 25 — MAIN ANIMATION

function draw(timestamp) {

    const seconds =
        timestamp / 1000;

    const delta = lastFrame
        ? Math.min(
            0.05,
            (timestamp - lastFrame) / 1000
        )
        : 0;

    lastFrame = timestamp;

    const hour =
        getHour();

    const season =
        getSeason(hour);


    // RESET WHEN THE SEASON CHANGES

    if (season !== previousSeason) {

        resetInteractions();

        previousSeason = season;

    }


    // ORIGINAL MOSAIC BACKGROUND

    ctx.fillStyle = "#e6ddce";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // DRAW EVERY MOSAIC TILE

    cells.forEach(function(cell) {

        let color =
            getBackground(cell, hour);


        // PERMANENT TRUNK AND BRANCHES

        if (cell.branch) {

            color =
                pick(bark, cell.index);

        }


        // SEASONAL LEAVES

        else if (cell.leaf) {

            if (season === "spring") {

                color =
                    interactiveSpringColor(
                        cell,
                        hour,
                        timestamp
                    );

            }

            else if (season === "summer") {

                color =
                    summerColor(
                        cell,
                        seconds,
                        hour
                    );

            }

            else if (season === "autumn") {

                color =
                    interactiveAutumnColor(
                        cell,
                        hour,
                        timestamp
                    );

            }

        }


        // DRAW TILE

        drawTile(
            cell.x,
            cell.y,
            color
        );


        // SNOW IS AN ADDITIONAL LAYER

        if (season === "winter") {

            drawSnow(cell, hour);

        }

    });


    // NATURAL FALLING LEAVES DRIVEN BY TIME

    if (
        season === "autumn" &&
        previousHour !== null &&
        previousHour >= 19 &&
        hour > previousHour
    ) {

        const oldProgress =
            getFallProgress(previousHour);

        const newProgress =
            getFallProgress(hour);

        leaves.forEach(function(cell) {

            if (
                cell.random >= oldProgress &&
                cell.random < newProgress
            ) {

                const endTime =
                    interactiveLeaves.get(cell.index);

                if (
                    endTime === undefined ||
                    endTime <= timestamp
                ) {

                    addFallingLeaf(
                        cell,
                        autumnColor(cell, previousHour)
                    );

                }

            }

        });

    }


    // AUTUMN FALLING ANIMATION

    if (season === "autumn") {

        updateFallingLeaves(delta);

    }


    // WINTER SNOW ANIMATION

    if (season === "winter") {

        drawSnowflakes(seconds);

    }


    // SPRING AND AUTUMN INTERACTION CUE

    drawInteractionCue(
        timestamp,
        hour,
        season
    );


    // UPDATE THE INTERFACE

    previousHour = hour;

    updateInformation(
        hour,
        season
    );

    requestAnimationFrame(draw);

}


// 26 — OPTIONAL TEST LINKS

const params =
    new URLSearchParams(location.search);

if (params.has("hour")) {

    const value = params.get("hour");
    const hour = Number(value);

    if (
        value.trim() !== "" &&
        Number.isFinite(hour) &&
        hour >= 0 &&
        hour < 24
    ) {

        testTime(hour);

    }

}


// START THE WEBSITE

requestAnimationFrame(draw);
