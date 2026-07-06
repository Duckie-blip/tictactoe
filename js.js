function Player(name, marker) {
  return { name, marker };
}

const Gameboard = (() => {
  const size = 3;
  const board = [];

  for (let i = 0; i < size; i++) {
    board[i] = [];
    for (let j = 0; j < size; j++) {
      board[i].push(Cell());
    }
  }

  const getBoard = () => board;

  const placeMark = (row, column, marker) => {
    return board[row][column].addToken(marker);
  };

  const reset = () => {
    board.forEach(row => row.forEach(cell => cell.reset()));
  };

  const printBoard = () => {
    const printableBoard = board.map(row => row.map(cell => cell.getValue()));
    console.log(printableBoard);
  };

  return { getBoard, placeMark, reset, printBoard };
})();

function Cell() {
    let value = ""

    const addToken = (marker) => {
        if (value !== "") return false;
        value = marker;
        return true;
    };
    const getValue = () => value;
    

    const reset = () => {
        value = "";
    };
    return {addToken, getValue, reset   
    };
}

const GameEngine = (() => {
    const players = [Player("Player 1", "X"), Player("Player 2", "O")];
    let currentPlayerIndex = 0
    let gameOver = false
  const winningCombos = [
    [[0, 0], [0, 1], [0, 2]],
    [[1, 0], [1, 1], [1, 2]],
    [[2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1]],
    [[0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 1], [2, 2]],
    [[0, 2], [1, 1], [2, 0]],
  ];
  const getActivePlayer = () => players[currentPlayerIndex];


  const checkWin = () => {
    const board = Gameboard.getBoard();
    
    return winningCombos.some((combo) => {

        const [[r1, c1], [r2, c2], [r3, c3]] = combo;
        const a = board[r1][c1].getValue();
        const b = board[r2][c2].getValue();
        const c = board[r3][c3].getValue();

        return a !== "" && a === b && b === c;
    });
  };
  
  const checkTie = () => {
    const board = Gameboard.getBoard();
    return board.every((row) => row.every((cell) => cell.getValue() !== ""));
  };
  const switchPlayerTurn = () => {
    currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
    };

    const playRound = (row, column) => {
        if (gameOver) return "Game is over"
        const player = getActivePlayer()
        const success = Gameboard.placeMark(row, column, player.marker)
        if (!success) return "Cell already taken";
        if (checkWin()) {
            gameOver = true;
            return `${player.name} wins!`;
        }
        if (checkTie()) {
            gameOver = true;
            return `Its a tie!`
        }
        switchPlayerTurn()
        return `Next turn: ${getActivePlayer().name}`;
    }
    const restart = () => {
        Gameboard.reset()
        currentPlayerIndex = 0;
        gameOver = false;
        }
    const isGameOver = () => gameOver;
    return {playRound, restart, getActivePlayer, isGameOver};
})();

const drawDisplay = (() => {
    const divBoard = document.querySelector(".board")
    const playerTurnDiv = document.querySelector(".turn")
    const updateScreen = () => {
        divBoard.textContent = ""
        const board = Gameboard.getBoard()
        const activePlayer = GameEngine.getActivePlayer()
        if (GameEngine.isGameOver()) {
            playerTurnDiv.textContent = `Game Over - ${activePlayer.name}' win!`;
            GameEngine.restart()
        } else {
            playerTurnDiv.textContent = `${activePlayer.name}'s turn...`;
        }
        board.forEach((row, rowIndex) => {
            row.forEach((cell, columnIndex) => {
                const cellButton = document.createElement("button");
                cellButton.classList.add("cell");
                cellButton.dataset.row = rowIndex
                cellButton.dataset.column = columnIndex
                cellButton.textContent = cell.getValue()
                divBoard.appendChild(cellButton)
            })
        })
    }

    function clickHandlerBoard(e) {
        const button = e.target.closest(".cell");
        if (!button) return;

        const selectedRow = Number(button.dataset.row);
        const selectedColumn = Number(button.dataset.column);

        GameEngine.playRound(selectedRow, selectedColumn);
        updateScreen();
    }

    divBoard.addEventListener("click", clickHandlerBoard);
    updateScreen();

    return { updateScreen };
})

drawDisplay()