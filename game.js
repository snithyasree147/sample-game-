(() => {
  const viewport = document.getElementById("gameViewport");
  const introOverlay = document.getElementById("introOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const endBadge = document.getElementById("endBadge");
  const endTitle = document.getElementById("endTitle");
  const summaryText = document.getElementById("summaryText");
  const startBtn = document.getElementById("startBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const nextPairBtn = document.getElementById("nextPairBtn");
  const resetBtn = document.getElementById("resetBtn");
  const phaseLabel = document.getElementById("phaseLabel");
  const questionPill = document.getElementById("questionPill");
  const questionValue = document.getElementById("questionValue");
  const timerPill = document.getElementById("timerPill");
  const timerValue = document.getElementById("timerValue");
  const scorePill = document.getElementById("scorePill");
  const scoreValue = document.getElementById("scoreValue");
  const difficultyPill = document.getElementById("difficultyPill");
  const difficultyValue = document.getElementById("difficultyValue");
  const livesPill = document.getElementById("livesPill");
  const livesValue = document.getElementById("livesValue");
  const distancePill = document.getElementById("distancePill");
  const distanceValue = document.getElementById("distanceValue");
  const lanePill = document.getElementById("lanePill");
  const laneValue = document.getElementById("laneValue");
  const gatePrompt = document.getElementById("gatePrompt");
  const feedbackToast = document.getElementById("feedbackToast");
  const obstaclesLayer = document.getElementById("obstaclesLayer");
  const controlsHint = document.getElementById("controlsHint");
  const player = document.getElementById("player");
  const gateLeft = document.getElementById("gateLeft");
  const gateRight = document.getElementById("gateRight");
  const gateLeftText = document.getElementById("gateLeftText");
  const gateRightText = document.getElementById("gateRightText");

  const SENTENCE_PAIRS = [
    {
      question: "Simple Present: Choose the correct sentence for 'She' + 'go'.",
      correct: "She goes to school every day.",
      incorrect: "She go to school every day.",
    },
    {
      question: "Simple Present: Choose the correct sentence for 'He' + 'play'.",
      correct: "He plays football on Sundays.",
      incorrect: "He play football on Sundays.",
    },
    {
      question: "Simple Present: Choose the correct sentence for 'They' + 'study'.",
      correct: "They study English every morning.",
      incorrect: "They studies English every morning.",
    },
    {
      question: "Simple Present: Choose the correct sentence for 'The sun' + 'rise'.",
      correct: "The sun rises in the east.",
      incorrect: "The sun rise in the east.",
    },
    {
      question: "Simple Present: Choose the correct sentence for 'Birds' + 'fly'.",
      correct: "Birds fly in the sky.",
      incorrect: "Birds flies in the sky.",
    },
    {
      question: "Simple Present: Choose the correct sentence for 'My mother' + 'cook'.",
      correct: "My mother cooks delicious food.",
      incorrect: "My mother cook delicious food.",
    },
    {
      question: "Simple Present: Choose the correct negative sentence.",
      correct: "He does not like spicy food.",
      incorrect: "He do not like spicy food.",
    },
    {
      question: "Simple Present: Choose the correct question form.",
      correct: "Do you wake up early?",
      incorrect: "Does you wake up early?",
    },
    {
      question: "Simple Present: Choose the correct sentence for 'Water' + 'boil'.",
      correct: "Water boils at 100 degrees Celsius.",
      incorrect: "Water boil at 100 degrees Celsius.",
    },
    {
      question: "Simple Present: Choose the correct sentence for 'My friends' + 'visit'.",
      correct: "My friends visit me every weekend.",
      incorrect: "My friends visits me every weekend.",
    },
  ];

  let pairIndex = 0;
  let correctSide = "left";
  let score = 0;
  let correctCount = 0;
  let answeredCount = 0;
  let answerLocked = false;
  let feedbackTimer = null;

  function clearFeedback() {
    if (feedbackTimer !== null) {
      window.clearTimeout(feedbackTimer);
      feedbackTimer = null;
    }
    gateLeft.classList.remove("is-correct", "is-wrong");
    gateRight.classList.remove("is-correct", "is-wrong");
    feedbackToast.classList.remove("is-correct", "is-wrong");
    feedbackToast.hidden = true;
    feedbackToast.textContent = "";
    answerLocked = false;
  }

  function loadSentencePair(index) {
    clearFeedback();
    const pair = SENTENCE_PAIRS[index % SENTENCE_PAIRS.length];
    const putCorrectOnLeft = Math.random() < 0.5;
    correctSide = putCorrectOnLeft ? "left" : "right";

    const leftSentence = putCorrectOnLeft ? pair.correct : pair.incorrect;
    const rightSentence = putCorrectOnLeft ? pair.incorrect : pair.correct;

    gateLeftText.textContent = leftSentence;
    gateRightText.textContent = rightSentence;
    gatePrompt.textContent = pair.question;
    questionValue.textContent = `${Math.min(answeredCount + 1, SENTENCE_PAIRS.length)} / ${SENTENCE_PAIRS.length}`;
    gateLeft.dataset.correct = String(putCorrectOnLeft);
    gateRight.dataset.correct = String(!putCorrectOnLeft);
    gateLeft.setAttribute("aria-label", `Left grammar gate: ${leftSentence}`);
    gateRight.setAttribute("aria-label", `Right grammar gate: ${rightSentence}`);
  }

  function showNextPair() {
    if (answeredCount >= SENTENCE_PAIRS.length) {
      endGame(true);
      return;
    }
    pairIndex = (pairIndex + 1) % SENTENCE_PAIRS.length;
    loadSentencePair(pairIndex);
  }

  function selectGate(side) {
    if (!started || answerLocked) return;
    answerLocked = true;
    answeredCount += 1;
    targetX = side === "left" ? 32 : 68;

    const chosenGate = side === "left" ? gateLeft : gateRight;
    const correctGate = correctSide === "left" ? gateLeft : gateRight;
    const isCorrect = side === correctSide;

    if (isCorrect) {
      score += 10;
      correctCount += 1;
      scoreValue.textContent = String(score);
      chosenGate.classList.add("is-correct");
      feedbackToast.textContent = "Correct! +10 points";
      feedbackToast.className = "feedback-toast is-correct";
    } else {
      const rightSentence =
        correctSide === "left" ? gateLeftText.textContent : gateRightText.textContent;
      chosenGate.classList.add("is-wrong");
      correctGate.classList.add("is-correct");
      feedbackToast.textContent = `Wrong! Correct sentence: "${rightSentence}"`;
      feedbackToast.className = "feedback-toast is-wrong";
    }

    feedbackToast.hidden = false;
    feedbackTimer = window.setTimeout(() => {
      if (started) showNextPair();
    }, 1200);
  }

  const MIN_X = 24;
  const MAX_X = 76;
  const CENTER_X = 50;
  const MOVE_SPEED = 68; // percent of track width per second
  const RUN_SPEED = 10.5; // slightly faster running speed (meters per second)
  const ROUND_DURATION = 60; // seconds
  const OBSTACLE_LANES = [32, 50, 68];
  const BASE_OBSTACLE_INTERVAL = 2.1; // seconds between spawns

  let started = false;
  let playerX = CENTER_X;
  let targetX = null;
  let distance = 0;
  let timeLeft = ROUND_DURATION;
  let difficulty = 1;
  let lives = 3;
  let spawnTimer = 0;
  let hitCooldown = 0;
  let obstacles = [];
  let lastFrameTime = 0;
  let rafId = null;

  function clearObstacles() {
    obstacles.forEach((obs) => obs.el.remove());
    obstacles = [];
    spawnTimer = 0;
    hitCooldown = 0;
  }

  function spawnObstacle() {
    const laneX = OBSTACLE_LANES[Math.floor(Math.random() * OBSTACLE_LANES.length)];
    const el = document.createElement("div");
    el.className = "obstacle";
    el.style.left = `${laneX}%`;
    el.style.top = "36%";
    el.style.setProperty("--obs-scale", "0.55");
    obstaclesLayer.appendChild(el);

    obstacles.push({
      el,
      x: laneX,
      y: 36, // percent inside .world (36% near gates -> 105% off bottom)
      speed: 32 * difficulty,
      hit: false,
    });
  }

  function updateObstacles(dt) {
    const currentInterval = Math.max(0.95, BASE_OBSTACLE_INTERVAL / difficulty);
    spawnTimer += dt;
    if (spawnTimer >= currentInterval) {
      spawnTimer = 0;
      spawnObstacle();
    }

    if (hitCooldown > 0) {
      hitCooldown = Math.max(0, hitCooldown - dt);
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obs = obstacles[i];
      obs.y += obs.speed * dt;
      const progress = Math.max(0, Math.min(1, (obs.y - 36) / 64));
      const scale = 0.55 + progress * 0.65;

      obs.el.style.top = `${obs.y.toFixed(1)}%`;
      obs.el.style.setProperty("--obs-scale", scale.toFixed(2));

      // Simple collision check when obstacle passes player zone
      if (!obs.hit && hitCooldown <= 0 && obs.y >= 74 && obs.y <= 90) {
        if (Math.abs(obs.x - playerX) < 10) {
          obs.hit = true;
          hitCooldown = 1.0;
          lives = Math.max(0, lives - 1);
          livesValue.textContent = String(lives);
          player.classList.remove("is-hit");
          void player.offsetWidth;
          player.classList.add("is-hit");

          feedbackToast.textContent =
            lives > 0
              ? `Ouch! Watch the obstacles! Lives left: ${lives}`
              : "Out of lives! Resetting lives to 3 — keep running!";
          feedbackToast.className = "feedback-toast is-wrong";
          feedbackToast.hidden = false;

          if (lives === 0) {
            lives = 3;
            livesValue.textContent = "3";
          }

          window.setTimeout(() => {
            if (started && !answerLocked) {
              feedbackToast.hidden = true;
            }
          }, 1100);
        }
      }

      if (obs.y > 108) {
        obs.el.remove();
        obstacles.splice(i, 1);
      }
    }
  }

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

    // Countdown timer & escalating difficulty
    timeLeft = Math.max(0, timeLeft - dt);
    const elapsed = ROUND_DURATION - timeLeft;
    difficulty = 1 + (elapsed / ROUND_DURATION) * 1.1; // 1.0x -> 2.1x over 60s

    const displaySeconds = Math.ceil(timeLeft);
    timerValue.textContent = `${displaySeconds}s`;
    timerPill.classList.toggle("is-warning", displaySeconds <= 10);
    difficultyValue.textContent = `${difficulty.toFixed(1)}x`;

    if (timeLeft <= 0) {
      endGame();
      return;
    }

    // Continuous forward running distance
    distance += RUN_SPEED * difficulty * dt;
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

    updateObstacles(dt);
    renderPlayer(direction * 7);
    rafId = window.requestAnimationFrame(gameLoop);
  }

  function endGame(completed = false) {
    started = false;
    clearFeedback();
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    keys.left = false;
    keys.right = false;
    viewport.classList.remove("is-running");
    endBadge.textContent = completed ? "Level 2 Complete!" : "Time's Up!";
    endTitle.textContent = completed ? "Awesome Job!" : "Round Complete";
    summaryText.textContent = `Final Score: ${score} · Correct: ${correctCount} / ${SENTENCE_PAIRS.length} · Distance: ${Math.floor(distance)} m · Peak Speed: ${difficulty.toFixed(1)}x`;
    gameOverOverlay.classList.remove("is-hidden");
  }

  function startGame() {
    if (started) return;
    started = true;
    playerX = CENTER_X;
    targetX = null;
    distance = 0;
    score = 0;
    correctCount = 0;
    answeredCount = 0;
    pairIndex = 0;
    timeLeft = ROUND_DURATION;
    difficulty = 1;
    lives = 3;
    clearObstacles();
    lastFrameTime = 0;
    keys.left = false;
    keys.right = false;

    viewport.classList.add("is-running");
    introOverlay.classList.add("is-hidden");
    gameOverOverlay.classList.add("is-hidden");
    nextPairBtn.hidden = false;
    resetBtn.hidden = false;
    questionPill.hidden = false;
    timerPill.hidden = false;
    timerPill.classList.remove("is-warning");
    scorePill.hidden = false;
    difficultyPill.hidden = false;
    livesPill.hidden = false;
    distancePill.hidden = false;
    lanePill.hidden = false;
    gatePrompt.hidden = false;
    controlsHint.hidden = false;
    phaseLabel.textContent = "Phase 8 · Level 2";
    timerValue.textContent = `${ROUND_DURATION}s`;
    scoreValue.textContent = "0";
    difficultyValue.textContent = "1.0x";
    livesValue.textContent = "3";
    distanceValue.textContent = "0 m";

    loadSentencePair(pairIndex);
    renderPlayer(0);
    rafId = window.requestAnimationFrame(gameLoop);
  }

  function resetToIntro() {
    started = false;
    clearFeedback();
    clearObstacles();
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    keys.left = false;
    keys.right = false;
    playerX = CENTER_X;
    targetX = null;
    distance = 0;
    score = 0;
    correctCount = 0;
    answeredCount = 0;
    pairIndex = 0;
    timeLeft = ROUND_DURATION;
    difficulty = 1;
    lives = 3;

    viewport.classList.remove("is-running");
    introOverlay.classList.remove("is-hidden");
    gameOverOverlay.classList.add("is-hidden");
    nextPairBtn.hidden = true;
    resetBtn.hidden = true;
    questionPill.hidden = true;
    timerPill.hidden = true;
    timerPill.classList.remove("is-warning");
    scorePill.hidden = true;
    difficultyPill.hidden = true;
    livesPill.hidden = true;
    distancePill.hidden = true;
    lanePill.hidden = true;
    gatePrompt.hidden = true;
    controlsHint.hidden = true;
    phaseLabel.textContent = "Phase 8 · Level 2 Complete";
    renderPlayer(0);
  }

  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  nextPairBtn.addEventListener("click", showNextPair);
  resetBtn.addEventListener("click", resetToIntro);

  gateLeft.addEventListener("click", () => selectGate("left"));
  gateRight.addEventListener("click", () => selectGate("right"));

  gateLeft.addEventListener("keydown", (event) => {
    if (started && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      selectGate("left");
    }
  });

  gateRight.addEventListener("keydown", (event) => {
    if (started && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      selectGate("right");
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
    } else if (key === "1") {
      event.preventDefault();
      selectGate("left");
    } else if (key === "2") {
      event.preventDefault();
      selectGate("right");
    } else if (key === "enter" || key === " ") {
      event.preventDefault();
      const lane = getLaneName(playerX);
      if (lane === "Left") selectGate("left");
      else if (lane === "Right") selectGate("right");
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
