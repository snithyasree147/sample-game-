(() => {
  const viewport = document.getElementById("gameViewport");
  const introOverlay = document.getElementById("introOverlay");
  const startBtn = document.getElementById("startBtn");
  const resetBtn = document.getElementById("resetBtn");
  const phaseLabel = document.getElementById("phaseLabel");
  const controlsHint = document.getElementById("controlsHint");
  const player = document.getElementById("player");
  const gateLeft = document.getElementById("gateLeft");
  const gateRight = document.getElementById("gateRight");

  let started = false;
  let currentLane = "center";

  function setLane(lane) {
    currentLane = lane;
    player.classList.remove("lane-left", "lane-center", "lane-right");
    player.classList.add(`lane-${lane}`);

    gateLeft.classList.toggle("is-selected", lane === "left");
    gateRight.classList.toggle("is-selected", lane === "right");
  }

  function startGame() {
    started = true;
    viewport.classList.add("is-running");
    introOverlay.classList.add("is-hidden");
    resetBtn.hidden = false;
    controlsHint.hidden = false;
    phaseLabel.textContent = "Phase 1 · Ready";
    setLane("center");
  }

  function resetToIntro() {
    started = false;
    viewport.classList.remove("is-running");
    introOverlay.classList.remove("is-hidden");
    resetBtn.hidden = true;
    controlsHint.hidden = true;
    phaseLabel.textContent = "Phase 1 · Intro";
    setLane("center");
  }

  startBtn.addEventListener("click", startGame);
  resetBtn.addEventListener("click", resetToIntro);

  gateLeft.addEventListener("click", () => {
    if (started) setLane("left");
  });

  gateRight.addEventListener("click", () => {
    if (started) setLane("right");
  });

  gateLeft.addEventListener("keydown", (event) => {
    if (started && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      setLane("left");
    }
  });

  gateRight.addEventListener("keydown", (event) => {
    if (started && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      setLane("right");
    }
  });

  window.addEventListener("keydown", (event) => {
    if (!started) {
      if (event.key === "Enter") startGame();
      return;
    }

    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      setLane("left");
    } else if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      setLane("right");
    } else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
      setLane("center");
    }
  });
})();
