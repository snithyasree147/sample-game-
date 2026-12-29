(() => {
  const viewport = document.getElementById("gameViewport");
  const introOverlay = document.getElementById("introOverlay");
  const startBtn = document.getElementById("startBtn");
  const nextPairBtn = document.getElementById("nextPairBtn");
  const resetBtn = document.getElementById("resetBtn");
  const phaseLabel = document.getElementById("phaseLabel");
  const distancePill = document.getElementById("distancePill");
  const distanceValue = document.getElementById("distanceValue");
  const lanePill = document.getElementById("lanePill");
  const laneValue = document.getElementById("laneValue");
  const gatePrompt = document.getElementById("gatePrompt");
  const controlsHint = document.getElementById("controlsHint");
  const player = document.getElementById("player");
  const gateLeft = document.getElementById("gateLeft");
  const gateRight = document.getElementById("gateRight");
  const gateLeftText = document.getElementById("gateLeftText");
  const gateRightText = document.getElementById("gateRightText");

  const SENTENCE_PAIRS = [
    {
      correct: "She goes to school.",
      incorrect: "She go to school.",
    },
    {
      correct: "I ate an apple.",
      incorrect: "I ate a apple.",
    },
    {
      correct: "They are playing outside.",
      incorrect: "They is playing outside.",
    },
    {
      correct: "He has two dogs.",
      incorrect: "He have two dogs.",
    },
    {
      correct: "We went to the park.",
      incorrect: "We goed to the park.",
    },
    {
      correct: "The cat sleeps on the bed.",
      incorrect: "The cat sleep on the bed.",
    },
  ];

  let pairIndex = 0;
  let correctSide = "left";

  function loadSentencePair(index) {
    const pair = SENTENCE_PAIRS[index % SENTENCE_PAIRS.length];
    const putCorrectOnLeft = Math.random() < 0.5;
    correctSide = putCorrectOnLeft ? "left" : "right";

    const leftSentence = putCorrectOnLeft ? pair.correct : pair.incorrect;
    const rightSentence = putCorrectOnLeft ? pair.incorrect : pair.correct;

    gateLeftText.textContent = leftSentence;
    gateRightText.textContent = rightSentence;
    gateLeft.dataset.correct = String(putCorrectOnLeft);
    gateRight.dataset.correct = String(!putCorrectOnLeft);
    gateLeft.setAttribute("aria-label", `Left grammar gate: ${leftSentence}`);
    gateRight.setAttribute("aria-label", `Right grammar gate: ${rightSentence}`);
  }

  function showNextPair() {
    pairIndex = (pairIndex + 1) % SENTENCE_PAIRS.length;
    loadSentencePair(pairIndex);
  }

  const MIN_X = 24;
  const MAX_X = 76;
  const CENTER_X = 50;
  const MOVE_SPEED = 62; // percent of track width per second
  const RUN_SPEED = 8.5; // meters per second

  let started = false;
  let playerX = CENTER_X;
  let targetX = null;
  let distance = 0;
  let lastFrameTime = 0;
  let rafId = null;

  const keys = {
    left: false,
    right: false,
  };

  function getLaneName(x) {
    if (x < 43) return "Left";
    if (x > 57) return "Right";
    return "Center";
  }

  function renderPlayer(tiltDeg = 0) {
    player.style.left = `${playerX.toFixed(2)}%`;
    player.style.transform = `translateX(-50%) rotate(${tiltDeg.toFixed(1)}deg)`;

    const lane = getLaneName(playerX);
    laneValue.textContent = lane;
    gateLeft.classList.toggle("is-selected", lane === "Left");
    gateRight.classList.toggle("is-selected", lane === "Right");
  }

  function gameLoop(timestamp) {
    if (!started) return;

    if (!lastFrameTime) lastFrameTime = timestamp;
    const dt = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
    lastFrameTime = timestamp;

    // Continuous forward running distance
    distance += RUN_SPEED * dt;
    distanceValue.textContent = `${Math.floor(distance)} m`;

    // Horizontal player movement
    let direction = 0;
    if (keys.left && !keys.right) {
      direction = -1;
      targetX = null;
    } else if (keys.right && !keys.left) {
      direction = 1;
      targetX = null;
    } else if (targetX !== null) {
      const diff = targetX - playerX;
      if (Math.abs(diff) <= 0.6) {
        playerX = targetX;
        targetX = null;
      } else {
        direction = Math.sign(diff);
      }
    }

    if (direction !== 0) {
      playerX = Math.max(MIN_X, Math.min(MAX_X, playerX + direction * MOVE_SPEED * dt));
    }

    renderPlayer(direction * 7);
    rafId = window.requestAnimationFrame(gameLoop);
  }

  function startGame() {
    if (started) return;
    started = true;
    playerX = CENTER_X;
    targetX = null;
    distance = 0;
    lastFrameTime = 0;
    keys.left = false;
    keys.right = false;

    viewport.classList.add("is-running");
    introOverlay.classList.add("is-hidden");
    nextPairBtn.hidden = false;
    resetBtn.hidden = false;
    distancePill.hidden = false;
    lanePill.hidden = false;
    gatePrompt.hidden = false;
    controlsHint.hidden = false;
    phaseLabel.textContent = "Phase 3 · Grammar Gates";
    distanceValue.textContent = "0 m";

    loadSentencePair(pairIndex);
    renderPlayer(0);
    rafId = window.requestAnimationFrame(gameLoop);
  }

  function resetToIntro() {
    started = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    keys.left = false;
    keys.right = false;
    playerX = CENTER_X;
    targetX = null;
    distance = 0;

    viewport.classList.remove("is-running");
    introOverlay.classList.remove("is-hidden");
    nextPairBtn.hidden = true;
    resetBtn.hidden = true;
    distancePill.hidden = true;
    lanePill.hidden = true;
    gatePrompt.hidden = true;
    controlsHint.hidden = true;
    phaseLabel.textContent = "Phase 3 · Grammar Gates";
    renderPlayer(0);
  }

  startBtn.addEventListener("click", startGame);
  nextPairBtn.addEventListener("click", showNextPair);
  resetBtn.addEventListener("click", resetToIntro);

  gateLeft.addEventListener("click", () => {
    if (started) targetX = 32;
  });

  gateRight.addEventListener("click", () => {
    if (started) targetX = 68;
  });

  gateLeft.addEventListener("keydown", (event) => {
    if (started && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      targetX = 32;
    }
  });

  gateRight.addEventListener("keydown", (event) => {
    if (started && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      targetX = 68;
    }
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    if (!started) {
      if (key === "enter" || key === " ") {
        event.preventDefault();
        startGame();
      }
      return;
    }

    if (event.key === "ArrowLeft" || key === "a") {
      event.preventDefault();
      keys.left = true;
    } else if (event.key === "ArrowRight" || key === "d") {
      event.preventDefault();
      keys.right = true;
    } else if (event.key === "ArrowDown" || key === "s") {
      event.preventDefault();
      targetX = CENTER_X;
    }
  });

  window.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    if (event.key === "ArrowLeft" || key === "a") {
      keys.left = false;
    } else if (event.key === "ArrowRight" || key === "d") {
      keys.right = false;
    }
  });

  window.addEventListener("blur", () => {
    keys.left = false;
    keys.right = false;
  });
})();
