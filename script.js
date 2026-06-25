function Gameboard() {
    const gridLength = 9;
    const board = [];

    for (let i = 0; i < gridLength; i++)
        board.push(Box());

    const getBoard = () => board;

    const dropMarker = (index, player) => {
        if (board[index].getValue() !== 0)
            return false;

        board[index].addMarker(player);
        return true;
    };

    return { getBoard, dropMarker };
}



function Box() {
    let value = 0;

    const addMarker = (player) => {
        value = player;
    };

    const getValue = () => value;

    return { addMarker, getValue };
}



function GameController(
    playerOne = 'Player 1',
    playerTwo = 'Player 2'
) {
    const board = Gameboard();

    const players = [
        {
            name: playerOne,
            marker: 'X',
        },
        {
            name: playerTwo,
            marker: 'O',
        },
    ];

    let activePlayer = players[0];

    const switchPlayerTurn = () => {
        activePlayer = activePlayer === players[0] ? players[1] : players[0];
    };

    const getActivePlayer = () => activePlayer;

    const winningCombination = [
        [0,1,2],
        [3,4,5],
        [6,7,8],
        [0,3,6],
        [1,4,7],
        [2,5,8],
        [0,4,8],
        [2,4,6]
    ];

    const checkWin = () => {
        const boardValues = board.getBoard().map(box => box.getValue());

        for (const combo of winningCombination) {
            const [a, b, c] = combo;

            if (boardValues[a] && boardValues[a] === boardValues[b] && boardValues[a] === boardValues[c])
                return true;
        }

        return false;
    }

    const checkTie = () => {
        const boardValues = board.getBoard().map(box => box.getValue());

        for (const box of boardValues)
            if (box === 0)
                return false;

        return true;
    };

    let gameStatus = 'ongoing';
    const getGameStatus = () => gameStatus;

    const playRound = (index) => {
        const isValidMove = board.dropMarker(index, getActivePlayer().marker);

        if (!isValidMove) {
            printNewRound();
            return;
        }

        const didWin = checkWin();
        const isTie = checkTie();

        if (didWin) {
            gameStatus = 'win';
            return;
        }

        if (isTie) {
            gameStatus = 'tie';
            return;
        }

        switchPlayerTurn();
    };

    return { getActivePlayer, playRound, getBoard: board.getBoard, getGameStatus };
}

function ScreenController() {
    let game;

    const toggleBtn = document.getElementById("theme-toggle");

    const startScreen = document.getElementById("start-screen");
    const playerOneInput = document.getElementById("player-one-input");
    const playerTwoInput = document.getElementById("player-two-input");
    const startBtn = document.getElementById("start-btn");

    const gameScreen = document.getElementById("game-screen");
    const playerOneBox = document.getElementById("player-one-box");
    const playerTwoBox = document.getElementById("player-two-box");
    const boardDiv = document.getElementById("board");
    const resetBtn = document.getElementById("reset-btn");
    const messageDiv = document.getElementById("message");

    toggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
        toggleBtn.textContent = isDark ? '🌙' : '☀️';
    });

    startBtn.addEventListener("click", () => {
        const playerOneName =
            playerOneInput.value.trim() || "Player 1";

        const playerTwoName =
            playerTwoInput.value.trim() || "Player 2";

        game = GameController(playerOneName, playerTwoName);

        playerOneBox.textContent = playerOneName;
        playerTwoBox.textContent = playerTwoName;

        startScreen.style.display = "none";
        gameScreen.style.display = "block";

        updateScreen();
    });

    const updateScreen = () => {
        boardDiv.textContent = "";
        const board = game.getBoard();
        const activePlayer = game.getActivePlayer();

        if (activePlayer.marker === 'X') {
            playerOneBox.style.backgroundColor = 'var(--box-dark)';
            playerTwoBox.style.backgroundColor = 'var(--box)';
        }

        else {
            playerTwoBox.style.backgroundColor = 'var(--box-dark)';
            playerOneBox.style.backgroundColor = 'var(--box)';
        }

        // playerTurnDiv.textContent = `● ${activePlayer.name}'s Turn`;
        messageDiv.textContent = `● ${activePlayer.name}'s Turn`;

        board.forEach((box, index) => {
            const boxDiv = document.createElement("div");
            boxDiv.classList.add("box");
            boxDiv.textContent = box.getValue() || "";
            boxDiv.dataset.index = index;
            boardDiv.appendChild(boxDiv);
        });

        const gameStatus = game.getGameStatus();

        if (gameStatus === 'win')
            messageDiv.textContent = `🏆 ${activePlayer.name} Wins!`;

        if (gameStatus === 'tie')
            messageDiv.textContent = "🤝 It's a tie!";
    };

    function clickHandlerBoard(e) {
        const selectedBox = e.target.dataset.index;

        if (selectedBox === undefined) return;

        if (game.getGameStatus() === 'win' || game.getGameStatus() === 'tie')
            return;

        game.playRound(parseInt(selectedBox));
        updateScreen();
    }

    boardDiv.addEventListener("click", clickHandlerBoard);

    resetBtn.addEventListener("click", () => {
        game = GameController(
            playerOneBox.textContent,
            playerTwoBox.textContent
        );
        updateScreen();
    });
}

ScreenController();