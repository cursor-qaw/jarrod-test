(() => {
    const COLS = 10;
    const ROWS = 20;
    const BLOCK = 30;
    const NEXT_BLOCK = 24;

    const COLORS = {
        I: "#00f0f0",
        O: "#f0f000",
        T: "#a000f0",
        S: "#00f000",
        Z: "#f00000",
        J: "#0000f0",
        L: "#f0a000",
    };

    const SHAPES = {
        I: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
        ],
        O: [
            [1, 1],
            [1, 1],
        ],
        T: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0],
        ],
        S: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0],
        ],
        Z: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0],
        ],
        J: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0],
        ],
        L: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0],
        ],
    };

    const SHAPE_KEYS = Object.keys(SHAPES);

    const POINTS = [0, 40, 100, 300, 1200];

    const boardCanvas = document.getElementById("board");
    const boardCtx = boardCanvas.getContext("2d");
    const nextCanvas = document.getElementById("next");
    const nextCtx = nextCanvas.getContext("2d");
    const scoreEl = document.getElementById("score");
    const linesEl = document.getElementById("lines");
    const levelEl = document.getElementById("level");
    const startBtn = document.getElementById("start-btn");
    const pauseBtn = document.getElementById("pause-btn");
    const restartBtn = document.getElementById("restart-btn");
    const overlay = document.getElementById("game-over");
    const finalScoreEl = document.getElementById("final-score");

    let board;
    let current;
    let next;
    let score;
    let lines;
    let level;
    let dropInterval;
    let dropCounter;
    let lastTime;
    let running;
    let paused;
    let animationId;

    function createMatrix(rows, cols) {
        const m = [];
        for (let r = 0; r < rows; r++) {
            m.push(new Array(cols).fill(null));
        }
        return m;
    }

    function cloneShape(shape) {
        return shape.map((row) => row.slice());
    }

    function randomPiece() {
        const key = SHAPE_KEYS[Math.floor(Math.random() * SHAPE_KEYS.length)];
        return {
            type: key,
            shape: cloneShape(SHAPES[key]),
            x: Math.floor(COLS / 2) - Math.ceil(SHAPES[key][0].length / 2),
            y: 0,
        };
    }

    function rotate(matrix, dir) {
        const size = matrix.length;
        const result = createMatrix(size, size).map((row) => row.map(() => 0));
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if (dir > 0) {
                    result[x][size - 1 - y] = matrix[y][x];
                } else {
                    result[size - 1 - x][y] = matrix[y][x];
                }
            }
        }
        return result;
    }

    function collides(piece, board, offsetX = 0, offsetY = 0, shape = piece.shape) {
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (!shape[y][x]) continue;
                const nx = piece.x + x + offsetX;
                const ny = piece.y + y + offsetY;
                if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
                if (ny >= 0 && board[ny][nx]) return true;
            }
        }
        return false;
    }

    function merge(piece, board) {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const py = piece.y + y;
                    const px = piece.x + x;
                    if (py >= 0 && py < ROWS && px >= 0 && px < COLS) {
                        board[py][px] = piece.type;
                    }
                }
            }
        }
    }

    function clearLines() {
        let cleared = 0;
        for (let y = ROWS - 1; y >= 0; y--) {
            if (board[y].every((cell) => cell !== null)) {
                board.splice(y, 1);
                board.unshift(new Array(COLS).fill(null));
                cleared++;
                y++;
            }
        }
        if (cleared > 0) {
            score += POINTS[cleared] * level;
            lines += cleared;
            const newLevel = Math.floor(lines / 10) + 1;
            if (newLevel !== level) {
                level = newLevel;
                dropInterval = Math.max(100, 1000 - (level - 1) * 80);
            }
            updateStats();
        }
    }

    function spawnPiece() {
        current = next || randomPiece();
        next = randomPiece();
        if (collides(current, board)) {
            endGame();
        }
        drawNext();
    }

    function drawCell(ctx, x, y, color, size = BLOCK) {
        ctx.fillStyle = color;
        ctx.fillRect(x * size, y * size, size, size);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x * size + 0.5, y * size + 0.5, size - 1, size - 1);

        ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
        ctx.fillRect(x * size + 2, y * size + 2, size - 4, 3);
        ctx.fillRect(x * size + 2, y * size + 2, 3, size - 4);
    }

    function drawBoard() {
        boardCtx.fillStyle = "#05071a";
        boardCtx.fillRect(0, 0, boardCanvas.width, boardCanvas.height);

        boardCtx.strokeStyle = "rgba(255, 255, 255, 0.04)";
        boardCtx.lineWidth = 1;
        for (let x = 1; x < COLS; x++) {
            boardCtx.beginPath();
            boardCtx.moveTo(x * BLOCK + 0.5, 0);
            boardCtx.lineTo(x * BLOCK + 0.5, boardCanvas.height);
            boardCtx.stroke();
        }
        for (let y = 1; y < ROWS; y++) {
            boardCtx.beginPath();
            boardCtx.moveTo(0, y * BLOCK + 0.5);
            boardCtx.lineTo(boardCanvas.width, y * BLOCK + 0.5);
            boardCtx.stroke();
        }

        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                if (board[y][x]) {
                    drawCell(boardCtx, x, y, COLORS[board[y][x]]);
                }
            }
        }

        if (current) {
            const ghostY = getGhostY();
            drawPieceAt(boardCtx, current, current.x, ghostY, true);
            drawPieceAt(boardCtx, current, current.x, current.y, false);
        }
    }

    function drawPieceAt(ctx, piece, posX, posY, ghost) {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (!piece.shape[y][x]) continue;
                const dx = posX + x;
                const dy = posY + y;
                if (dy < 0) continue;
                if (ghost) {
                    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
                    ctx.fillRect(dx * BLOCK, dy * BLOCK, BLOCK, BLOCK);
                    ctx.strokeStyle = COLORS[piece.type] + "80";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(dx * BLOCK + 0.5, dy * BLOCK + 0.5, BLOCK - 1, BLOCK - 1);
                } else {
                    drawCell(ctx, dx, dy, COLORS[piece.type]);
                }
            }
        }
    }

    function getGhostY() {
        let y = current.y;
        while (!collides(current, board, 0, y - current.y + 1)) {
            y++;
        }
        return y;
    }

    function drawNext() {
        nextCtx.fillStyle = "#05071a";
        nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
        if (!next) return;
        const shape = next.shape;
        const cols = shape[0].length;
        const rows = shape.length;
        const totalW = cols * NEXT_BLOCK;
        const totalH = rows * NEXT_BLOCK;
        const offsetX = (nextCanvas.width - totalW) / 2;
        const offsetY = (nextCanvas.height - totalH) / 2;
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                if (shape[y][x]) {
                    const px = offsetX + x * NEXT_BLOCK;
                    const py = offsetY + y * NEXT_BLOCK;
                    nextCtx.fillStyle = COLORS[next.type];
                    nextCtx.fillRect(px, py, NEXT_BLOCK, NEXT_BLOCK);
                    nextCtx.strokeStyle = "rgba(0, 0, 0, 0.35)";
                    nextCtx.strokeRect(px + 0.5, py + 0.5, NEXT_BLOCK - 1, NEXT_BLOCK - 1);
                    nextCtx.fillStyle = "rgba(255, 255, 255, 0.25)";
                    nextCtx.fillRect(px + 2, py + 2, NEXT_BLOCK - 4, 2);
                    nextCtx.fillRect(px + 2, py + 2, 2, NEXT_BLOCK - 4);
                }
            }
        }
    }

    function updateStats() {
        scoreEl.textContent = score;
        linesEl.textContent = lines;
        levelEl.textContent = level;
    }

    function move(dx) {
        if (!current || paused || !running) return;
        if (!collides(current, board, dx, 0)) {
            current.x += dx;
            drawBoard();
        }
    }

    function softDrop() {
        if (!current || paused || !running) return;
        if (!collides(current, board, 0, 1)) {
            current.y++;
            score += 1;
            updateStats();
        } else {
            lockPiece();
        }
        drawBoard();
        dropCounter = 0;
    }

    function hardDrop() {
        if (!current || paused || !running) return;
        let dropped = 0;
        while (!collides(current, board, 0, 1)) {
            current.y++;
            dropped++;
        }
        score += dropped * 2;
        updateStats();
        lockPiece();
        drawBoard();
        dropCounter = 0;
    }

    function rotatePiece(dir) {
        if (!current || paused || !running) return;
        if (current.type === "O") return;
        const rotated = rotate(current.shape, dir);
        const kicks = [0, -1, 1, -2, 2];
        for (const kick of kicks) {
            if (!collides(current, board, kick, 0, rotated)) {
                current.shape = rotated;
                current.x += kick;
                drawBoard();
                return;
            }
        }
    }

    function lockPiece() {
        merge(current, board);
        clearLines();
        spawnPiece();
    }

    function tick(time = 0) {
        if (!running || paused) {
            animationId = requestAnimationFrame(tick);
            return;
        }
        const delta = time - lastTime;
        lastTime = time;
        dropCounter += delta;
        if (dropCounter >= dropInterval) {
            if (!collides(current, board, 0, 1)) {
                current.y++;
            } else {
                lockPiece();
            }
            dropCounter = 0;
            drawBoard();
        }
        animationId = requestAnimationFrame(tick);
    }

    function startGame() {
        board = createMatrix(ROWS, COLS);
        score = 0;
        lines = 0;
        level = 1;
        dropInterval = 1000;
        dropCounter = 0;
        lastTime = performance.now();
        running = true;
        paused = false;
        next = randomPiece();
        spawnPiece();
        updateStats();
        drawBoard();
        overlay.classList.add("hidden");
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.textContent = "Pause";
        if (animationId) cancelAnimationFrame(animationId);
        animationId = requestAnimationFrame((t) => {
            lastTime = t;
            tick(t);
        });
    }

    function togglePause() {
        if (!running) return;
        paused = !paused;
        pauseBtn.textContent = paused ? "Resume" : "Pause";
        if (!paused) {
            lastTime = performance.now();
        }
    }

    function endGame() {
        running = false;
        paused = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        finalScoreEl.textContent = score;
        overlay.classList.remove("hidden");
    }

    document.addEventListener("keydown", (e) => {
        if (!running) return;
        switch (e.key) {
            case "ArrowLeft":
                e.preventDefault();
                move(-1);
                break;
            case "ArrowRight":
                e.preventDefault();
                move(1);
                break;
            case "ArrowDown":
                e.preventDefault();
                softDrop();
                break;
            case "ArrowUp":
            case "x":
            case "X":
                e.preventDefault();
                rotatePiece(1);
                break;
            case "z":
            case "Z":
                e.preventDefault();
                rotatePiece(-1);
                break;
            case " ":
                e.preventDefault();
                hardDrop();
                break;
            case "p":
            case "P":
                e.preventDefault();
                togglePause();
                break;
        }
    });

    startBtn.addEventListener("click", startGame);
    pauseBtn.addEventListener("click", togglePause);
    restartBtn.addEventListener("click", startGame);

    board = createMatrix(ROWS, COLS);
    drawBoard();
    drawNext();
    updateStats();
})();
