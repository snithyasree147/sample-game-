(() => {
  const viewport = document.getElementById("gameViewport");
  const introOverlay = document.getElementById("introOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const endBadge = document.getElementById("endBadge");
  const endTitle = document.getElementById("endTitle");
  const summaryText = document.getElementById("summaryText");
  const resTotalScore = document.getElementById("resTotalScore");
  const resCorrect = document.getElementById("resCorrect");
  const resIncorrect = document.getElementById("resIncorrect");
  const resAccuracy = document.getElementById("resAccuracy");
  const resBestStreak = document.getElementById("resBestStreak");
  const resDistance = document.getElementById("resDistance");
  const startBtn = document.getElementById("startBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const replayAllBtn = document.getElementById("replayAllBtn");
  const nextPairBtn = document.getElementById("nextPairBtn");
  const resetBtn = document.getElementById("resetBtn");
  const phaseLabel = document.getElementById("phaseLabel");
  const questionPill = document.getElementById("questionPill");
  const questionValue = document.getElementById("questionValue");
  const timerPill = document.getElementById("timerPill");
  const timerValue = document.getElementById("timerValue");
  const scorePill = document.getElementById("scorePill");
  const scoreValue = document.getElementById("scoreValue");
  const streakPill = document.getElementById("streakPill");
  const streakValue = document.getElementById("streakValue");
  const difficultyPill = document.getElementById("difficultyPill");
  const difficultyValue = document.getElementById("difficultyValue");
  const livesPill = document.getElementById("livesPill");
  const livesValue = document.getElementById("livesValue");
  const mistakesPill = document.getElementById("mistakesPill");
  const mistakesValue = document.getElementById("mistakesValue");
  const distancePill = document.getElementById("distancePill");
  const distanceValue = document.getElementById("distanceValue");
  const lanePill = document.getElementById("lanePill");
  const laneValue = document.getElementById("laneValue");
  const gatePrompt = document.getElementById("gatePrompt");
  const feedbackToast = document.getElementById("feedbackToast");
  const obstaclesLayer = document.getElementById("obstaclesLayer");
  const controlsHint = document.getElementById("controlsHint");
  const player = document.getElementById("player");
  const gatesRow = document.querySelector(".gates-row");
  const gateLeft = document.getElementById("gateLeft");
  const gateCenter = document.getElementById("gateCenter");
  const gateRight = document.getElementById("gateRight");
  const gateLeftText = document.getElementById("gateLeftText");
  const gateCenterText = document.getElementById("gateCenterText");
  const gateRightText = document.getElementById("gateRightText");

  const SENTENCE_PAIRS = [
    {
      question: "MIXED TENSE (Past Perfect): Choose the correct sentence.",
      options: [
        { text: "By the time we arrived, the train had already left.", correct: true },
        { text: "By the time we arrived, the train has already left.", correct: false },
        { text: "By the time we arrive, the train had already left.", correct: false },
      ],
    },
    {
      question: "CONDITIONALS: Choose the correct second conditional.",
      options: [
        { text: "If I were you, I would accept the scholarship.", correct: true },
        { text: "If I was you, I will accept the scholarship.", correct: false },
        { text: "If I were you, I will have accepted the scholarship.", correct: false },
      ],
    },
    {
      question: "ARTICLES: Choose the correct advanced article usage.",
      options: [
        { text: "She plays the violin at an European music festival.", correct: false },
        { text: "She plays the violin at a European music festival.", correct: true },
        { text: "She plays a violin at an European music festival.", correct: false },
      ],
    },
    {
      question: "PREPOSITIONS: Choose the correct phrasal preposition.",
      options: [
        { text: "The team succeeded in spite of the severe storm.", correct: true },
        { text: "The team succeeded despite of the severe storm.", correct: false },
        { text: "The team succeeded in spite from the severe storm.", correct: false },
      ],
    },
    {
      question: "SENTENCE CORRECTION (Countable): Choose the best sentence.",
      options: [
        { text: "There were fewer applicants than we expected.", correct: true },
        { text: "There were less applicants than we expected.", correct: false },
        { text: "There was fewer applicants than we expected.", correct: false },
      ],
    },
    {
      question: "SENTENCE CORRECTION (Parallelism): Choose the correct sentence.",
      options: [
        { text: "She enjoys reading, writing, and painting landscapes.", correct: true },
        { text: "She enjoys reading, to write, and painting landscapes.", correct: false },
        { text: "She enjoys to read, writing, and to paint landscapes.", correct: false },
      ],
    },
    {
      question: "TENSES (Future Perfect): Choose the correct sentence.",
      options: [
        { text: "By next June, he will have graduated from college.", correct: true },
        { text: "By next June, he will graduated from college.", correct: false },
        { text: "By next June, he has graduated from college.", correct: false },
      ],
    },
    {
      question: "PREPOSITIONS (Adjective + Preposition): Choose the correct one.",
      options: [
        { text: "The manager is responsible for reviewing all reports.", correct: true },
        { text: "The manager is responsible of reviewing all reports.", correct: false },
        { text: "The manager is responsible to reviewing all reports.", correct: false },
      ],
    },
    {
      question: "ARTICLES (Superlative & Unique): Choose the correct sentence.",
      options: [
        { text: "Honesty is the best policy in the long run.", correct: true },
        { text: "The honesty is a best policy in long run.", correct: false },
        { text: "An honesty is best policy in the long run.", correct: false },
      ],
    },
    {
      question: "SENTENCE CORRECTION (Agreement): Choose the correct sentence.",
      options: [
        { text: "Each of the participants receives a certificate.", correct: true },
        { text: "Each of the participants receive a certificate.", correct: false },
        { text: "Each of the participant receives a certificate.", correct: false },
      ],
    },
  ];

  const GATE_MAP = {
    left: { el: gateLeft, textEl: gateLeftText, x: 24 },
    center: { el: gateCenter, textEl: gateCenterText, x: 50 },
    right: { el: gateRight, textEl: gateRightText, x: 76 },
  };
  const GATE_KEYS = ["left", "center", "right"];
  const POINTS_PER_CORRECT = 25;
  const STREAK_BONUS = 5;
  const WRONG_PENALTY = 5;
  const MAX_MISTAKES = 3;

  let pairIndex = 0;
  let correctSide = "left";
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let mistakes = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let answeredCount = 0;
  let answerLocked = false;
  let feedbackTimer = null;

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function clearFeedback() {
    if (feedbackTimer !== null) {
      window.clearTimeout(feedbackTimer);
      feedbackTimer = null;
    }
    GATE_KEYS.forEach((side) => {
      GATE_MAP[side].el.classList.remove("is-correct", "is-wrong");
    });
    feedbackToast.classList.remove("is-correct", "is-wrong");
    feedbackToast.hidden = true;
    feedbackToast.textContent = "";
    answerLocked = false;
  }

  function loadSentencePair(index) {
    clearFeedback();
    const pair = SENTENCE_PAIRS[index % SENTENCE_PAIRS.length];
    const shuffled = shuffle(pair.options);

    GATE_KEYS.forEach((side, idx) => {
      const opt = shuffled[idx];
      GATE_MAP[side].textEl.textContent = opt.text;
      GATE_MAP[side].el.dataset.correct = String(opt.correct);
      GATE_MAP[side].el.setAttribute("aria-label", `${side} grammar gate: ${opt.text}`);
      if (opt.correct) correctSide = side;
    });

    gatePrompt.textContent = pair.question;
    questionTimeLeft = QUESTION_TIME;
    questionValue.textContent = `${Math.min(answeredCount + 1, SENTENCE_PAIRS.length)} / ${SENTENCE_PAIRS.length}`;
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
    targetX = GATE_MAP[side].x;

    const chosenGate = GATE_MAP[side].el;
    const correctGate = GATE_MAP[correctSide].el;
    const isCorrect = side === correctSide;

    if (isCorrect) {
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      const bonus = (streak - 1) * STREAK_BONUS;
      const earned = POINTS_PER_CORRECT + bonus;
      score += earned;
      correctCount += 1;
      scoreValue.textContent = String(score);
      streakValue.textContent = streak > 1 ? `${streak}x 🔥` : String(streak);
      chosenGate.classList.add("is-correct");
      feedbackToast.textContent =
        bonus > 0
          ? `Correct! +${earned} pts (includes +${bonus} streak bonus!)`
          : `Correct! +${earned} pts`;
      feedbackToast.className = "feedback-toast is-correct";
    } else {
      streak = 0;
      mistakes += 1;
      incorrectCount += 1;
      score = Math.max(0, score - WRONG_PENALTY);
      scoreValue.textContent = String(score);
      streakValue.textContent = "0";
      mistakesValue.textContent = `${mistakes} / ${MAX_MISTAKES}`;
      const rightSentence = GATE_MAP[correctSide].textEl.textContent;
      chosenGate.classList.add("is-wrong");
      correctGate.classList.add("is-correct");
      feedbackToast.textContent = `Wrong! -${WRONG_PENALTY} pts · Mistakes: ${mistakes}/${MAX_MISTAKES} · Correct: "${rightSentence}"`;
      feedbackToast.className = "feedback-toast is-wrong";

      if (mistakes >= MAX_MISTAKES) {
        feedbackToast.hidden = false;
        feedbackTimer = window.setTimeout(() => {
          endGame(false, "Too many mistakes!");
        }, 900);
        return;
      }
    }

    feedbackToast.hidden = false;
    feedbackTimer = window.setTimeout(() => {
      if (started) showNextPair();
    }, 1300);
  }

  const MIN_X = 24;
  const MAX_X = 76;
  const CENTER_X = 50;
  const MOVE_SPEED = 78; // crisp horizontal dodge speed
  const RUN_SPEED = 14.0; // fast running speed (meters per second)
  const ROUND_DURATION = 40; // reduced round time (seconds)
  const QUESTION_TIME = 10; // seconds allowed per gate choice
  const OBSTACLE_LANES = [32, 50, 68];
  const BASE_OBSTACLE_INTERVAL = 1.45; // faster obstacle spawning

  let started = false;
  let playerX = CENTER_X;
  let targetX = null;
  let distance = 0;
  let timeLeft = ROUND_DURATION;
  let questionTimeLeft = QUESTION_TIME;
  let difficulty = 1;
  let gatePhase = 0;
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

  function createObstacle(laneX, type) {
    const el = document.createElement("div");
    el.className = `obstacle obstacle-${type}`;
    el.style.left = `${laneX}%`;
    el.style.top = "36%";
    el.style.setProperty("--obs-scale", "0.55");
    obstaclesLayer.appendChild(el);

    const baseSpeed = type === "cone" ? 54 : type === "drifter" ? 42 : 46;
    obstacles.push({
      el,
      type,
      baseX: laneX,
      x: laneX,
      y: 36, // percent inside .world (36% near gates -> 105% off bottom)
      speed: baseSpeed * difficulty,
      driftPhase: Math.random() * Math.PI * 2,
      hit: false,
    });
  }

  function spawnObstacle() {
    const roll = Math.random();
    const laneIndex = Math.floor(Math.random() * OBSTACLE_LANES.length);
    const laneX = OBSTACLE_LANES[laneIndex];

    if (roll < 0.35) {
      createObstacle(laneX, "cone");
    } else if (roll < 0.65) {
      createObstacle(laneX, "drifter");
    } else {
      createObstacle(laneX, "barrier");
    }

    // Frequent second hazard on a different lane (always leaves at least 1 lane open)
    if (Math.random() < (difficulty >= 1.2 ? 0.6 : 0.35)) {
      const otherLanes = OBSTACLE_LANES.filter((_, idx) => idx !== laneIndex);
      const secondLane = otherLanes[Math.floor(Math.random() * otherLanes.length)];
      createObstacle(secondLane, Math.random() < 0.5 ? "cone" : "drifter");
    }
  }

  function updateObstacles(dt) {
    const currentInterval = Math.max(0.65, BASE_OBSTACLE_INTERVAL / difficulty);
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
      if (obs.type === "drifter") {
        obs.driftPhase += dt * 3.1;
        obs.x = Math.max(MIN_X, Math.min(MAX_X, obs.baseX + Math.sin(obs.driftPhase) * 11));
        obs.el.style.left = `${obs.x.toFixed(1)}%`;
      }
      const progress = Math.max(0, Math.min(1, (obs.y - 36) / 64));
      const scale = 0.55 + progress * 0.65;

      obs.el.style.top = `${obs.y.toFixed(1)}%`;
      obs.el.style.setProperty("--obs-scale", scale.toFixed(2));

      // Real sprite bounding-box collision check
      const playerRect = player.getBoundingClientRect();
      const obsRect = obs.el.getBoundingClientRect();
      const overlaps =
        playerRect.left + 18 < obsRect.right &&
        playerRect.right - 18 > obsRect.left &&
        playerRect.top + 36 < obsRect.bottom &&
        playerRect.bottom - 8 > obsRect.top;

      if (!obs.hit && hitCooldown <= 0 && overlaps) {
          obs.hit = true;
          hitCooldown = 1.0;
          lives = Math.max(0, lives - 1);
          mistakes += 1;
          livesValue.textContent = String(lives);
          mistakesValue.textContent = `${mistakes} / ${MAX_MISTAKES}`;
          player.classList.remove("is-hit");
          void player.offsetWidth;
          player.classList.add("is-hit");

          feedbackToast.textContent =
            lives > 0 && mistakes < MAX_MISTAKES
              ? `Ouch! Hazard hit! Lives: ${lives} · Mistakes: ${mistakes}/${MAX_MISTAKES}`
              : "Game Over! Too many hits!";
          feedbackToast.className = "feedback-toast is-wrong";
          feedbackToast.hidden = false;

          if (lives === 0 || mistakes >= MAX_MISTAKES) {
            endGame(false, "You ran out of lives!");
            return;
          }

          window.setTimeout(() => {
            if (started && !answerLocked) {
              feedbackToast.hidden = true;
            }
          }, 1100);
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
    gateCenter.classList.toggle("is-selected", lane === "Center");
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

    // Per-question gate choice countdown
    if (!answerLocked) {
      questionTimeLeft -= dt;
      if (questionTimeLeft <= 0) {
        questionTimeLeft = QUESTION_TIME;
        answerLocked = true;
        answeredCount += 1;
        streak = 0;
        score = Math.max(0, score - WRONG_PENALTY);
        scoreValue.textContent = String(score);
        streakValue.textContent = "0";
        feedbackToast.textContent = `Too slow! -${WRONG_PENALTY} pts`;
        feedbackToast.className = "feedback-toast is-wrong";
        feedbackToast.hidden = false;
        feedbackTimer = window.setTimeout(() => {
          if (started) showNextPair();
        }, 900);
      }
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

    // Move the grammar gates faster across the screen
    gatePhase += dt * (1.85 + (difficulty - 1) * 0.9);
    const gateOffset = Math.sin(gatePhase) * 46; // px horizontal sway
    gatesRow.style.transform = `translateX(calc(-50% + ${gateOffset.toFixed(1)}px))`;

    updateObstacles(dt);
    renderPlayer(direction * 7);
    rafId = window.requestAnimationFrame(gameLoop);
  }

  function endGame(completed = false, reason = "") {
    started = false;
    clearFeedback();
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    keys.left = false;
    keys.right = false;
    viewport.classList.remove("is-running");
    if (completed) {
      endBadge.textContent = "Congratulations! You Won!";
      endTitle.textContent = "Grammar Runner Champion!";
    } else if (reason) {
      endBadge.textContent = "Game Over";
      endTitle.textContent = reason;
    } else {
      endBadge.textContent = "Time's Up!";
      endTitle.textContent = "You Survived!";
    }
    const totalAnswered = correctCount + incorrectCount;
    const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
    const distanceBonus = Math.floor(distance / 10);
    const totalScore = score + distanceBonus;

    resTotalScore.textContent = String(totalScore);
    resCorrect.textContent = String(correctCount);
    resIncorrect.textContent = String(incorrectCount);
    resAccuracy.textContent = `${accuracy}%`;
    resBestStreak.textContent = String(bestStreak);
    resDistance.textContent = `${Math.floor(distance)} m`;

    let rank = "Keep Practicing";
    if (accuracy >= 90 && totalScore >= 200) rank = "Ultimate Champion";
    else if (accuracy >= 70) rank = "Grammar Master";
    else if (accuracy >= 50) rank = "Great Runner";

    summaryText.textContent = `Rank: ${rank} (Grammar: ${score} pts + Distance Bonus: +${distanceBonus} pts)`;
    gameOverOverlay.classList.remove("is-hidden");
  }

  function startGame() {
    if (started) return;
    started = true;
    playerX = CENTER_X;
    targetX = null;
    distance = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = 0;
    correctCount = 0;
    incorrectCount = 0;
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
    streakPill.hidden = false;
    difficultyPill.hidden = false;
    livesPill.hidden = false;
    mistakesPill.hidden = false;
    distancePill.hidden = false;
    lanePill.hidden = false;
    gatePrompt.hidden = false;
    controlsHint.hidden = false;
    phaseLabel.textContent = "Phase 20 · Game Complete";
    gatesRow.style.transform = "translateX(-50%)";
    gatePhase = 0;
    timerValue.textContent = `${ROUND_DURATION}s`;
    scoreValue.textContent = "0";
    streakValue.textContent = "0";
    difficultyValue.textContent = "1.0x";
    livesValue.textContent = "3";
    mistakesValue.textContent = `0 / ${MAX_MISTAKES}`;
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
    streakPill.hidden = true;
    difficultyPill.hidden = true;
    livesPill.hidden = true;
    mistakesPill.hidden = true;
    distancePill.hidden = true;
    lanePill.hidden = true;
    gatePrompt.hidden = true;
    controlsHint.hidden = true;
    phaseLabel.textContent = "Phase 20 · Game Complete";
    gatesRow.style.transform = "translateX(-50%)";
    gatePhase = 0;
    renderPlayer(0);
  }

  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  replayAllBtn.addEventListener("click", () => {
    resetToIntro();
    startGame();
  });
  nextPairBtn.addEventListener("click", showNextPair);
  resetBtn.addEventListener("click", resetToIntro);

  gateLeft.addEventListener("click", () => selectGate("left"));
  gateCenter.addEventListener("click", () => selectGate("center"));
  gateRight.addEventListener("click", () => selectGate("right"));

  GATE_KEYS.forEach((side) => {
    GATE_MAP[side].el.addEventListener("keydown", (event) => {
      if (started && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        selectGate(side);
      }
    });
  });

  function checkGateCollision() {
    const playerRect = player.getBoundingClientRect();
    let bestSide = null;
    let bestOverlap = 0;

    GATE_KEYS.forEach((side) => {
      const gateRect = GATE_MAP[side].el.getBoundingClientRect();
      const overlapX = Math.max(
        0,
        Math.min(playerRect.right, gateRect.right) - Math.max(playerRect.left, gateRect.left)
      );
      if (overlapX > bestOverlap) {
        bestOverlap = overlapX;
        bestSide = side;
      }
    });

    if (bestSide && bestOverlap > 12) {
      selectGate(bestSide);
    }
  }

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
    } else if (event.key === "ArrowUp" || key === "w") {
      event.preventDefault();
      checkGateCollision();
    } else if (key === "1") {
      event.preventDefault();
      selectGate("left");
    } else if (key === "2") {
      event.preventDefault();
      selectGate("center");
    } else if (key === "3") {
      event.preventDefault();
      selectGate("right");
    } else if (key === "enter" || key === " ") {
      event.preventDefault();
      checkGateCollision();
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
