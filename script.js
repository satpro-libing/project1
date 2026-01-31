class SnakeGame {
    constructor() {
        this.board = document.getElementById('game-board');
        this.scoreElement = document.getElementById('score');
        this.startBtn = document.getElementById('start-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        
        this.gridSize = 20;
        this.cellSize = 20;
        this.snake = [];
        this.food = null;
        this.direction = 'right';
        this.nextDirection = 'right';
        this.score = 0;
        this.gameSpeed = 150;
        this.gameInterval = null;
        this.gameRunning = false;
        this.gamePaused = false;
        
        this.init();
        this.setupEventListeners();
    }
    
    init() {
        this.createBoard();
        this.resetGame();
    }
    
    createBoard() {
        this.board.innerHTML = '';
        this.board.style.gridTemplateColumns = `repeat(${this.gridSize}, ${this.cellSize}px)`;
        this.board.style.gridTemplateRows = `repeat(${this.gridSize}, ${this.cellSize}px)`;
        
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.x = x;
                cell.dataset.y = y;
                this.board.appendChild(cell);
            }
        }
    }
    
    resetGame() {
        clearInterval(this.gameInterval);
        
        this.score = 0;
        this.scoreElement.textContent = this.score;
        this.direction = 'right';
        this.nextDirection = 'right';
        this.gameRunning = false;
        this.gamePaused = false;
        
        // 初始化蛇的位置
        const startX = Math.floor(this.gridSize / 2);
        const startY = Math.floor(this.gridSize / 2);
        this.snake = [
            { x: startX, y: startY },
            { x: startX - 1, y: startY },
            { x: startX - 2, y: startY }
        ];
        
        this.generateFood();
        this.render();
        
        this.startBtn.textContent = '开始游戏';
        this.pauseBtn.textContent = '暂停';
        this.pauseBtn.disabled = true;
    }
    
    generateFood() {
        let emptyCells = [];
        
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                const isSnake = this.snake.some(segment => segment.x === x && segment.y === y);
                if (!isSnake) {
                    emptyCells.push({ x, y });
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const randomIndex = Math.floor(Math.random() * emptyCells.length);
            this.food = emptyCells[randomIndex];
        }
    }
    
    startGame() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.gamePaused = false;
            this.startBtn.textContent = '游戏中';
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.gameInterval = setInterval(() => this.gameLoop(), this.gameSpeed);
        }
    }
    
    pauseGame() {
        if (this.gameRunning) {
            this.gamePaused = !this.gamePaused;
            this.pauseBtn.textContent = this.gamePaused ? '继续' : '暂停';
            
            if (this.gamePaused) {
                clearInterval(this.gameInterval);
            } else {
                this.gameInterval = setInterval(() => this.gameLoop(), this.gameSpeed);
            }
        }
    }
    
    gameLoop() {
        if (!this.gamePaused) {
            this.direction = this.nextDirection;
            this.moveSnake();
            
            if (this.checkCollision()) {
                this.gameOver();
                return;
            }
            
            if (this.checkFoodCollision()) {
                this.eatFood();
            }
            
            this.render();
        }
    }
    
    moveSnake() {
        const head = { ...this.snake[0] };
        
        switch (this.direction) {
            case 'up':
                head.y--;
                break;
            case 'down':
                head.y++;
                break;
            case 'left':
                head.x--;
                break;
            case 'right':
                head.x++;
                break;
        }
        
        this.snake.unshift(head);
        this.snake.pop();
    }
    
    checkCollision() {
        const head = this.snake[0];
        
        // 检查边界碰撞
        if (head.x < 0 || head.x >= this.gridSize || head.y < 0 || head.y >= this.gridSize) {
            return true;
        }
        
        // 检查自身碰撞
        for (let i = 1; i < this.snake.length; i++) {
            if (head.x === this.snake[i].x && head.y === this.snake[i].y) {
                return true;
            }
        }
        
        return false;
    }
    
    checkFoodCollision() {
        const head = this.snake[0];
        return this.food && head.x === this.food.x && head.y === this.food.y;
    }
    
    eatFood() {
        this.score += 10;
        this.scoreElement.textContent = this.score;
        
        // 增加蛇的长度
        const tail = { ...this.snake[this.snake.length - 1] };
        this.snake.push(tail);
        
        this.generateFood();
    }
    
    gameOver() {
        clearInterval(this.gameInterval);
        this.gameRunning = false;
        this.startBtn.textContent = '重新开始';
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        alert(`游戏结束！最终分数: ${this.score}`);
    }
    
    render() {
        // 清空游戏板
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.classList.remove('snake', 'food');
        });
        
        // 渲染蛇
        this.snake.forEach(segment => {
            const cell = document.querySelector(`[data-x="${segment.x}"][data-y="${segment.y}"]`);
            if (cell) {
                cell.classList.add('snake');
            }
        });
        
        // 渲染食物
        if (this.food) {
            const foodCell = document.querySelector(`[data-x="${this.food.x}"][data-y="${this.food.y}"]`);
            if (foodCell) {
                foodCell.classList.add('food');
            }
        }
    }
    
    handleKeyPress(e) {
        const key = e.key;
        
        switch (key) {
            case 'ArrowUp':
                if (this.direction !== 'down') {
                    this.nextDirection = 'up';
                }
                break;
            case 'ArrowDown':
                if (this.direction !== 'up') {
                    this.nextDirection = 'down';
                }
                break;
            case 'ArrowLeft':
                if (this.direction !== 'right') {
                    this.nextDirection = 'left';
                }
                break;
            case 'ArrowRight':
                if (this.direction !== 'left') {
                    this.nextDirection = 'right';
                }
                break;
        }
    }
    
    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.pauseGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});