document.addEventListener("DOMContentLoaded", () => {
  // Элементы
  const setupSection = document.getElementById("setup-section");
  const namesSection = document.getElementById("names-section");
  const goalSection = document.getElementById("goal-section");
  const gameSection = document.getElementById("game-section");
  const winnerSection = document.getElementById("winner-section");
  const resetBtn = document.getElementById("reset-game");
  const playAgainBtn = document.getElementById("play-again");

  const playerCountButtons = document.querySelectorAll(".player-count-buttons button");
  const namesInputsContainer = document.getElementById("names-inputs");
  const confirmNamesBtn = document.getElementById("confirm-names");

  const goalButtons = document.querySelectorAll(".goal-buttons button");
  const playersContainer = document.getElementById("players-container");
  const roundDisplay = document.getElementById("round-display");

  // === Состояние игры ===
  let players = [];
  let currentRound = 1;
  let gameGoal = 100;
  let gameActive = true;
  let lastWinnerIndex = null;

  // === 1. Выбор количества игроков ===
  playerCountButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const count = parseInt(btn.dataset.count);
      setupSection.classList.add("hidden");
      namesSection.classList.remove("hidden");

      namesInputsContainer.innerHTML = "";
      for (let i = 0; i < count; i++) {
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = `Игрок ${i + 1}`;
        input.className = "player-name-input";
        input.dataset.index = i;
        namesInputsContainer.appendChild(input);
      }
    });
  });

  // === 2. Ввод имён ===
  confirmNamesBtn.addEventListener("click", () => {
    const inputs = document.querySelectorAll(".player-name-input");
    players = [];

    for (const input of inputs) {
      const name = input.value.trim();
      if (!name) {
        alert("Введите имя всех игроков.");
        return;
      }
      players.push({
        name,
        score: 0,
        roundAdds: 0,
      });
    }

    namesSection.classList.add("hidden");
    goalSection.classList.remove("hidden");
  });

  // === 3. Выбор цели ===
  goalButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      gameGoal = parseInt(btn.dataset.goal);
      goalSection.classList.add("hidden");
      gameSection.classList.remove("hidden");
      resetBtn.classList.remove("hidden");
      renderGame();
    });
  });

  // === 4. Отрисовка игроков ===
  function renderGame() {
    if (!gameActive) return;

    roundDisplay.textContent = `Раунд ${currentRound}`;
    playersContainer.innerHTML = "";

    players.forEach((player, index) => {
      const playerDiv = document.createElement("div");
      playerDiv.className = "player";

      const nameEl = document.createElement("div");
      nameEl.className = "player-name";
      if (index === lastWinnerIndex && currentRound > 1) {
        nameEl.classList.add("winner");
      }
      nameEl.textContent = player.name;

      const scoreEl = document.createElement("div");
      scoreEl.className = "player-score";
      scoreEl.id = `score-${index}`;
      scoreEl.textContent = player.score;

      const controls = document.createElement("div");
      controls.className = "score-controls";

      const addButton = document.createElement("button");
      addButton.textContent = "+5";
      addButton.className = "btn-add";
      addButton.addEventListener("click", () => {
        if (!gameActive) return;
        player.score += 5;
        player.roundAdds += 1;
        scoreEl.textContent = player.score;
        checkWin(player);
      });

      const undoButton = document.createElement("button");
      undoButton.textContent = "Отмена";
      undoButton.className = "btn-undo";
      undoButton.addEventListener("click", () => {
        if (!gameActive || player.roundAdds <= 0) return;
        player.score -= 5;
        player.roundAdds -= 1;
        scoreEl.textContent = player.score;
      });

      controls.appendChild(addButton);
      controls.appendChild(undoButton);

      // === Контейнер для "Победитель" и поля ввода ===
      const winnerContainer = document.createElement("div");
      winnerContainer.className = "winner-container";

      const winnerBtn = document.createElement("button");
      winnerBtn.textContent = "Победитель";
      winnerBtn.className = "winner-btn";
      winnerBtn.dataset.index = index;

      const winnerControls = document.createElement("div");
      winnerControls.className = "winner-controls hidden";

      const pointsInput = document.createElement("input");
      pointsInput.type = "number";
      pointsInput.placeholder = "Очки";
      pointsInput.min = "0";
      pointsInput.dataset.index = index;

      const confirmBtn = document.createElement("button");
      confirmBtn.textContent = "✓";
      confirmBtn.className = "btn-confirm";
      confirmBtn.dataset.index = index;

      winnerControls.appendChild(pointsInput);
      winnerControls.appendChild(confirmBtn);

      // При нажатии на "Победитель"
      winnerBtn.addEventListener("click", (e) => {
        e.stopPropagation(); // Предотвращаем всплытие события
        if (!gameActive) return;

        // Скрываем все другие кнопки "Победитель"
        document.querySelectorAll(".winner-btn").forEach((btn) => {
          if (btn !== winnerBtn) {
            btn.classList.remove("hidden");
          }
        });
        
        // Скрываем все другие контролы
        document.querySelectorAll(".winner-controls").forEach((ctrl) => {
          ctrl.classList.add("hidden");
        });

        // Скрываем текущую кнопку и показываем контролы
        winnerBtn.classList.add("hidden");
        winnerControls.classList.remove("hidden");
        pointsInput.focus();
      });

      // Подтверждение: победитель получает очки
      confirmBtn.addEventListener("click", () => {
        if (!gameActive) return;

        const points = parseInt(pointsInput.value) || 0;

        // Победитель получает очки
        player.score += points;
        player.roundAdds += Math.ceil(points / 5);
        scoreEl.textContent = player.score;

        // Проверяем победу
        checkWin(player);

        // Скрываем контролы и показываем кнопку
        winnerControls.classList.add("hidden");
        winnerBtn.classList.remove("hidden");

        // Анимация перехода
        const overlay = document.createElement("div");
        overlay.className = "round-transition";
        overlay.textContent = `Раунд ${currentRound + 1}`;
        document.body.appendChild(overlay);

        setTimeout(() => {
          document.body.removeChild(overlay);
          currentRound++;
          renderGame();
        }, 1500);
      });

      // Добавляем обработчик для отмены (ESC или клик вне поля)
      const handleCancel = (e) => {
        if (e.key === 'Escape') {
          winnerControls.classList.add("hidden");
          winnerBtn.classList.remove("hidden");
          document.removeEventListener('click', handleCancel);
          return;
        }
        
        // Если кликнули вне контейнера, скрываем контролы
        if (!winnerContainer.contains(e.target)) {
          winnerControls.classList.add("hidden");
          winnerBtn.classList.remove("hidden");
          document.removeEventListener('click', handleCancel);
        }
      };

      // Закрываем контролы при клике вне области
      document.addEventListener('click', handleCancel);

      winnerContainer.appendChild(winnerBtn);
      winnerContainer.appendChild(winnerControls);

      playerDiv.appendChild(nameEl);
      playerDiv.appendChild(scoreEl);
      playerDiv.appendChild(controls);
      playerDiv.appendChild(winnerContainer);

      playersContainer.appendChild(playerDiv);
    });
  }

  // === 5. Проверка победы ===
  function checkWin(player) {
    if (gameActive && player.score >= gameGoal) {
      endGame(player);
    }
  }

  // === 6. Конец игры ===
  function endGame(winner) {
    gameActive = false;

    gameSection.classList.add("hidden");
    winnerSection.classList.remove("hidden");

    document.getElementById("winner-name").textContent = winner.name;

    let statsHTML = `<p>Игра завершена на <strong>Раунде ${currentRound}</strong>.</p>`;
    statsHTML += "<p>Финальные счёты:</p><ul>";

    players.forEach((p) => {
      const isWinner = p.score >= gameGoal;
      statsHTML += `<li><strong>${p.name}</strong>: ${p.score} очков ${isWinner ? "(🎯)" : ""}</li>`;
    });

    statsHTML += "</ul>";
    document.getElementById("game-stats").innerHTML = statsHTML;
  }

  // === 7. Сброс игры ===
  function resetGame() {
    if (!confirm("Начать заново? Все данные будут потеряны.")) return;

    currentRound = 1;
    gameActive = true;
    lastWinnerIndex = null;
    players = [];

    setupSection.classList.remove("hidden");
    [namesSection, goalSection, gameSection, winnerSection].forEach((s) =>
      s.classList.add("hidden")
    );
    resetBtn.classList.add("hidden");

    const overlay = document.querySelector(".round-transition");
    if (overlay) document.body.removeChild(overlay);
  }

  resetBtn.addEventListener("click", resetGame);
  playAgainBtn.addEventListener("click", resetGame);
});