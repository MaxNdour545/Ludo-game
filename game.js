/**
 * Ludo Master King - Jeu de Ludo Complet
 * Version moderne et immersive du jeu de Ludo classique
 */

class LudoMasterKing {
    constructor() {
        this.currentScreen = 'start-screen';
        this.gameMode = null;
        this.players = [];
        this.currentPlayerIndex = 0;
        this.gameBoard = null;
        this.diceValue = 1;
        this.gameState = 'waiting'; // waiting, rolling, moving, ended
        this.selectedPiece = null;
        this.settings = {
            musicVolume: 50,
            sfxVolume: 70,
            animations: true,
            aiDifficulty: 'medium'
        };
        
        // Positions du plateau selon les règles officielles
        this.boardPath = this.generateBoardPath();
        this.safeCells = [8, 21, 34, 47]; // Cases sûres (étoiles)
        this.startPositions = { red: 0, blue: 13, green: 26, yellow: 39 };
        this.homeEntrances = { red: 50, blue: 11, green: 24, yellow: 37 };
        this.homePaths = {
            red: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]],
            blue: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]],
            green: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]],
            yellow: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]]
        };
        this.consecutiveSixes = 0; // Compteur pour les 6 consécutifs
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSettings();
        this.createBoard();
        this.showScreen('start-screen');
    }

    setupEventListeners() {
        // Boutons du menu principal
        document.getElementById('play-vs-ai').addEventListener('click', () => {
            this.gameMode = 'ai';
            this.showPlayerSelection();
        });

        document.getElementById('play-local').addEventListener('click', () => {
            this.gameMode = 'local';
            this.showPlayerSelection();
        });

        document.getElementById('settings-btn').addEventListener('click', () => {
            this.showScreen('settings-screen');
        });

        document.getElementById('rules-btn').addEventListener('click', () => {
            this.showScreen('rules-screen');
        });

        // Boutons de retour
        document.getElementById('settings-back').addEventListener('click', () => {
            this.showScreen('start-screen');
        });

        document.getElementById('rules-back').addEventListener('click', () => {
            this.showScreen('start-screen');
        });

        document.getElementById('back-to-menu').addEventListener('click', () => {
            this.showScreen('start-screen');
        });

        // Sélection du nombre de joueurs
        document.querySelectorAll('.player-option').forEach(option => {
            option.addEventListener('click', (e) => {
                document.querySelectorAll('.player-option').forEach(opt => opt.classList.remove('selected'));
                e.target.classList.add('selected');
                this.setupPlayers(parseInt(e.target.dataset.players));
            });
        });

        // Démarrer le jeu
        document.getElementById('start-game').addEventListener('click', () => {
            this.startGame();
        });

        // Dé
        document.getElementById('roll-btn').addEventListener('click', () => {
            this.rollDice();
        });

        // Modales
        document.getElementById('pause-btn').addEventListener('click', () => {
            this.pauseGame();
        });

        document.getElementById('resume-game').addEventListener('click', () => {
            this.resumeGame();
        });

        document.getElementById('quit-game').addEventListener('click', () => {
            this.showScreen('start-screen');
            this.hideModal('pause-modal');
        });

        document.getElementById('play-again').addEventListener('click', () => {
            this.resetGame();
            this.hideModal('game-over-modal');
        });

        document.getElementById('main-menu').addEventListener('click', () => {
            this.showScreen('start-screen');
            this.hideModal('game-over-modal');
        });

        // Toggle son
        document.getElementById('sound-toggle').addEventListener('click', () => {
            this.toggleSound();
        });

        // Paramètres
        document.getElementById('music-volume').addEventListener('input', (e) => {
            this.settings.musicVolume = e.target.value;
            this.updateAudioVolume();
        });

        document.getElementById('sfx-volume').addEventListener('input', (e) => {
            this.settings.sfxVolume = e.target.value;
        });

        document.getElementById('animations-toggle').addEventListener('change', (e) => {
            this.settings.animations = e.target.checked;
        });

        document.getElementById('ai-difficulty').addEventListener('change', (e) => {
            this.settings.aiDifficulty = e.target.value;
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
        this.currentScreen = screenId;

        if (screenId === 'game-screen') {
            document.body.style.paddingTop = '80px';
        } else {
            document.body.style.paddingTop = '0';
        }
    }

    showPlayerSelection() {
        this.showScreen('player-selection');
        // Sélectionner 4 joueurs par défaut
        document.querySelector('[data-players="4"]').click();
    }

    setupPlayers(numPlayers) {
        const playerSetup = document.getElementById('player-setup');
        playerSetup.innerHTML = '';

        const colors = ['red', 'blue', 'green', 'yellow'];
        const colorNames = ['Rouge', 'Bleu', 'Vert', 'Jaune'];

        for (let i = 0; i < numPlayers; i++) {
            const playerConfig = document.createElement('div');
            playerConfig.className = 'player-config';
            
            const isAI = this.gameMode === 'ai' && i > 0;
            
            playerConfig.innerHTML = `
                <div class="player-color ${colors[i]}"></div>
                <input type="text" class="player-name" value="${isAI ? 'IA ' + i : 'Joueur ' + (i + 1)}" ${isAI ? 'readonly' : ''}>
                <button class="player-type" data-type="${isAI ? 'ai' : 'human'}">
                    ${isAI ? 'IA' : 'Humain'}
                </button>
            `;

            if (this.gameMode === 'local') {
                const typeBtn = playerConfig.querySelector('.player-type');
                typeBtn.addEventListener('click', (e) => {
                    const currentType = e.target.dataset.type;
                    const newType = currentType === 'human' ? 'ai' : 'human';
                    e.target.dataset.type = newType;
                    e.target.textContent = newType === 'ai' ? 'IA' : 'Humain';
                    
                    const nameInput = playerConfig.querySelector('.player-name');
                    if (newType === 'ai') {
                        nameInput.value = 'IA ' + (i + 1);
                        nameInput.readOnly = true;
                    } else {
                        nameInput.value = 'Joueur ' + (i + 1);
                        nameInput.readOnly = false;
                    }
                });
            }

            playerSetup.appendChild(playerConfig);
        }
    }

    startGame() {
        // Récupérer les configurations des joueurs
        this.players = [];
        const playerConfigs = document.querySelectorAll('.player-config');
        
        playerConfigs.forEach((config, index) => {
            const color = ['red', 'blue', 'green', 'yellow'][index];
            const name = config.querySelector('.player-name').value;
            const type = config.querySelector('.player-type').dataset.type;
            
            this.players.push({
                id: index,
                name: name,
                color: color,
                type: type,
                pieces: [
                    { id: 0, position: -1, inBase: true, inHome: false },
                    { id: 1, position: -1, inBase: true, inHome: false },
                    { id: 2, position: -1, inBase: true, inHome: false },
                    { id: 3, position: -1, inBase: true, inHome: false }
                ],
                piecesHome: 0
            });
        });

        this.currentPlayerIndex = 0;
        this.gameState = 'waiting';
        this.showScreen('game-screen');
        this.initializeGame();
        this.playBackgroundMusic();
    }

    initializeGame() {
        this.createGameBoard();
        this.createPlayerPieces();
        this.updatePlayersPanel();
        this.updateCurrentPlayer();
    }

    generateBoardPath() {
        // Génère le chemin du plateau de jeu selon les règles officielles (52 cases)
        const path = [];
        
        // Chemin principal autour du plateau (sens horaire)
        // Départ Rouge (case 0) : [1, 6]
        // Côté gauche (montant)
        for (let i = 1; i <= 5; i++) path.push([i, 6]);
        path.push([6, 6]); // Case 5
        
        // Virage vers la droite
        for (let i = 7; i <= 12; i++) path.push([6, i]);
        path.push([6, 13]); // Case 12 - Départ Bleu
        
        // Côté haut (vers la droite)
        for (let i = 7; i <= 12; i++) path.push([i, 13]);
        path.push([13, 13]); // Case 25
        
        // Virage vers le bas
        for (let i = 12; i >= 7; i--) path.push([13, i]);
        path.push([13, 6]); // Case 38 - Départ Vert
        
        // Côté droit (descendant)
        for (let i = 12; i >= 7; i--) path.push([i, 6]);
        path.push([6, 6]); // Case 51
        
        return path;
    }

    createBoard() {
        const board = document.getElementById('game-board');
        board.innerHTML = '';

        // Créer la grille 15x15
        for (let row = 0; row < 15; row++) {
            for (let col = 0; col < 15; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.dataset.index = row * 15 + col;
                
                // Marquer les cases spéciales
                if (this.isSafeCell(row, col)) {
                    cell.classList.add('safe');
                }
                
                if (this.isHomePath(row, col)) {
                    cell.classList.add('home-path');
                }
                
                if (this.isHomeArea(row, col)) {
                    cell.classList.add('home-area');
                }

                board.appendChild(cell);
            }
        }

        this.createPlayerBases();
    }

    createGameBoard() {
        this.createBoard();
    }

    createPlayerBases() {
        const board = document.getElementById('game-board');
        
        // Bases des joueurs
        const bases = [
            { color: 'red', top: '10px', left: '10px' },
            { color: 'blue', top: '10px', right: '10px' },
            { color: 'green', bottom: '10px', right: '10px' },
            { color: 'yellow', bottom: '10px', left: '10px' }
        ];

        bases.forEach(base => {
            const baseElement = document.createElement('div');
            baseElement.className = `player-base ${base.color}`;
            baseElement.style.position = 'absolute';
            
            Object.keys(base).forEach(key => {
                if (key !== 'color') {
                    baseElement.style[key] = base[key];
                }
            });

            // Créer 4 slots pour les pions
            for (let i = 0; i < 4; i++) {
                const slot = document.createElement('div');
                slot.className = 'base-slot';
                slot.dataset.color = base.color;
                slot.dataset.slot = i;
                baseElement.appendChild(slot);
            }

            board.appendChild(baseElement);
        });
    }

    createPlayerPieces() {
        this.players.forEach((player, playerIndex) => {
            player.pieces.forEach((piece, pieceIndex) => {
                const pieceElement = document.createElement('div');
                pieceElement.className = `piece ${player.color}`;
                pieceElement.dataset.player = playerIndex;
                pieceElement.dataset.piece = pieceIndex;
                
                // Placer le pion dans sa base
                const baseSlot = document.querySelector(
                    `.player-base.${player.color} .base-slot[data-slot="${pieceIndex}"]`
                );
                baseSlot.appendChild(pieceElement);

                // Ajouter l'événement de clic
                pieceElement.addEventListener('click', () => {
                    this.selectPiece(playerIndex, pieceIndex);
                });
            });
        });
    }

    isSafeCell(row, col) {
        // Cases sûres (étoiles)
        const safeCells = [
            [1, 8], [6, 13], [13, 6], [8, 1], // Cases de départ
            [2, 6], [6, 12], [12, 8], [8, 2]  // Cases sûres
        ];
        return safeCells.some(cell => cell[0] === row && cell[1] === col);
    }

    isHomePath(row, col) {
        // Chemins vers les zones d'arrivée
        const homePaths = [
            // Rouge (vers le centre depuis la gauche)
            [7, 1], [7, 2], [7, 3], [7, 4], [7, 5],
            // Bleu (vers le centre depuis le haut)
            [1, 7], [2, 7], [3, 7], [4, 7], [5, 7],
            // Vert (vers le centre depuis la droite)
            [7, 13], [7, 12], [7, 11], [7, 10], [7, 9],
            // Jaune (vers le centre depuis le bas)
            [13, 7], [12, 7], [11, 7], [10, 7], [9, 7]
        ];
        return homePaths.some(cell => cell[0] === row && cell[1] === col);
    }

    isHomeArea(row, col) {
        // Zone d'arrivée centrale
        return row >= 6 && row <= 8 && col >= 6 && col <= 8 && !(row === 7 && col === 7);
    }

    updatePlayersPanel() {
        const playersInfo = document.getElementById('players-info');
        playersInfo.innerHTML = '';

        this.players.forEach((player, index) => {
            const playerInfo = document.createElement('div');
            playerInfo.className = 'player-info';
            playerInfo.dataset.player = index;
            
            if (index === this.currentPlayerIndex) {
                playerInfo.classList.add('current');
            }

            const piecesInPlay = player.pieces.filter(p => !p.inBase && !p.inHome).length;
            const piecesInHome = player.piecesHome;

            playerInfo.innerHTML = `
                <div class="player-avatar ${player.color}"></div>
                <div class="player-stats">
                    <div class="player-name">${player.name}</div>
                    <div class="pieces-home">En jeu: ${piecesInPlay} | Arrivés: ${piecesInHome}/4</div>
                </div>
            `;

            playersInfo.appendChild(playerInfo);
        });
    }

    updateCurrentPlayer() {
        document.getElementById('current-player-name').textContent = this.players[this.currentPlayerIndex].name;
        document.getElementById('current-player-name').style.color = this.getPlayerColor(this.currentPlayerIndex);
        
        // Mettre à jour le panneau des joueurs
        document.querySelectorAll('.player-info').forEach((info, index) => {
            info.classList.toggle('current', index === this.currentPlayerIndex);
        });
    }

    getPlayerColor(playerIndex) {
        const colors = ['#FF4757', '#3742FA', '#2ED573', '#FFA502'];
        return colors[playerIndex] || '#333';
    }

    rollDice() {
        if (this.gameState !== 'waiting') return;
        
        this.gameState = 'rolling';
        const rollBtn = document.getElementById('roll-btn');
        const dice = document.getElementById('dice');
        
        rollBtn.disabled = true;
        dice.classList.add('rolling');
        
        this.playSound('dice-sound');

        // Animation du dé
        let rollCount = 0;
        const rollInterval = setInterval(() => {
            this.diceValue = Math.floor(Math.random() * 6) + 1;
            this.updateDiceDisplay();
            rollCount++;
            
            if (rollCount >= 10) {
                clearInterval(rollInterval);
                dice.classList.remove('rolling');
                this.handleDiceResult();
            }
        }, 100);
    }

    updateDiceDisplay() {
        const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
        document.querySelector('.dice-face').textContent = diceFaces[this.diceValue - 1];
        document.querySelector('.dice-face').dataset.value = this.diceValue;
        document.getElementById('dice-result').textContent = `Résultat: ${this.diceValue}`;
    }

    handleDiceResult() {
        const currentPlayer = this.players[this.currentPlayerIndex];
        
        // Gestion des 6 consécutifs (règle officielle : max 3 fois)
        if (this.diceValue === 6) {
            this.consecutiveSixes++;
            if (this.consecutiveSixes >= 3) {
                // Perte du tour après 3 six consécutifs
                this.showMessage("3 six consécutifs ! Tour perdu !");
                this.consecutiveSixes = 0;
                setTimeout(() => this.nextPlayer(), 1500);
                return;
            }
        } else {
            this.consecutiveSixes = 0;
        }

        const canMove = this.getMovablePieces(currentPlayer);

        if (canMove.length === 0) {
            // Aucun mouvement possible
            this.showMessage("Aucun mouvement possible !");
            setTimeout(() => {
                if (this.diceValue !== 6) {
                    this.nextPlayer();
                } else {
                    this.gameState = 'waiting';
                    document.getElementById('roll-btn').disabled = false;
                }
            }, 1000);
        } else {
            this.gameState = 'moving';
            this.highlightMovablePieces(canMove);
            this.showValidMoves(currentPlayer, canMove);
            
            // Si c'est une IA, faire le mouvement automatiquement
            if (currentPlayer.type === 'ai') {
                setTimeout(() => {
                    this.makeAIMove(currentPlayer, canMove);
                }, 1000);
            }
        }
    }

    getMovablePieces(player) {
        const movablePieces = [];
        const playerColor = player.color;
        const homeEntrance = this.homeEntrances[playerColor];
        
        player.pieces.forEach((piece, index) => {
            if (piece.inHome) return; // Déjà arrivé
            
            if (piece.inBase) {
                // Peut sortir de la base uniquement avec un 6
                if (this.diceValue === 6) {
                    // Vérifier que la case de départ n'est pas occupée par un pion allié
                    if (!this.isStartPositionBlocked(playerColor)) {
                        movablePieces.push(index);
                    }
                }
            } else {
                // Calculer la nouvelle position
                let newPosition = piece.position + this.diceValue;
                const adjustedPosition = this.adjustPositionForPlayer(piece.position, playerColor);
                
                // Vérifier si peut entrer dans la zone d'arrivée
                if (adjustedPosition + this.diceValue >= 51) {
                    // Peut entrer dans la zone d'arrivée
                    const homeSteps = (adjustedPosition + this.diceValue) - 51;
                    if (homeSteps <= 6) { // Maximum 6 cases dans la zone d'arrivée
                        movablePieces.push(index);
                    }
                } else {
                    // Mouvement normal sur le plateau
                    movablePieces.push(index);
                }
            }
        });
        
        return movablePieces;
    }

    highlightMovablePieces(movablePieces) {
        // Supprimer les anciens highlights
        document.querySelectorAll('.piece').forEach(p => p.classList.remove('selectable'));
        
        // Highlighter les pions jouables
        movablePieces.forEach(pieceIndex => {
            const pieceElement = document.querySelector(
                `.piece[data-player="${this.currentPlayerIndex}"][data-piece="${pieceIndex}"]`
            );
            if (pieceElement) {
                pieceElement.classList.add('selectable');
            }
        });
    }

    selectPiece(playerIndex, pieceIndex) {
        if (playerIndex !== this.currentPlayerIndex) return;
        if (this.gameState !== 'moving') return;
        
        const piece = this.players[playerIndex].pieces[pieceIndex];
        if (!this.canMovePiece(piece)) return;

        this.selectedPiece = { playerIndex, pieceIndex };
        this.movePiece(playerIndex, pieceIndex);
    }

    canMovePiece(piece) {
        if (piece.inHome) return false;
        
        if (piece.inBase) {
            return this.diceValue === 6;
        }
        
        return piece.position + this.diceValue <= 51;
    }

    movePiece(playerIndex, pieceIndex) {
        const player = this.players[playerIndex];
        const piece = player.pieces[pieceIndex];
        const pieceElement = document.querySelector(
            `.piece[data-player="${playerIndex}"][data-piece="${pieceIndex}"]`
        );

        if (!pieceElement) return;

        // Supprimer les highlights
        document.querySelectorAll('.piece').forEach(p => p.classList.remove('selectable'));
        document.querySelectorAll('.cell').forEach(c => c.classList.remove('highlight', 'valid-move'));

        this.playSound('move-sound');

        if (piece.inBase && this.diceValue === 6) {
            // Sortir de la base (règle officielle : uniquement avec un 6)
            piece.inBase = false;
            piece.position = this.startPositions[player.color];
            this.checkCapture(playerIndex, piece.position);
            this.animateMovement(pieceElement, this.getPositionCoordinates(piece.position));
            this.showMessage(`${player.name} sort un pion !`);
        } else if (!piece.inBase && !piece.inHome) {
            // Mouvement normal ou entrée dans la zone d'arrivée
            const adjustedPosition = this.adjustPositionForPlayer(piece.position, player.color);
            const newAdjustedPosition = adjustedPosition + this.diceValue;
            
            if (newAdjustedPosition >= 51) {
                // Entrer dans la zone d'arrivée
                this.moveToHomePath(playerIndex, pieceIndex);
            } else {
                // Mouvement normal sur le plateau
                const newPosition = (piece.position + this.diceValue) % 52;
                piece.position = newPosition;
                
                // Vérifier capture avant d'animer
                const captured = this.checkCapture(playerIndex, newPosition);
                if (captured) {
                    this.showMessage(`${player.name} capture un pion !`);
                }
                
                this.animateMovement(pieceElement, this.getPositionCoordinates(newPosition));
            }
        }

        // Vérifier la victoire après un délai pour l'animation
        setTimeout(() => {
            if (this.checkWin(playerIndex)) {
                this.endGame(playerIndex);
            } else {
                this.finishTurn();
            }
        }, 600);
    }

    getStartPosition(color) {
        const startPositions = {
            red: 0,
            blue: 13,
            green: 26,
            yellow: 39
        };
        return startPositions[color];
    }

    getPositionCoordinates(position) {
        // Convertir la position du chemin en coordonnées de grille selon les règles officielles
        if (position < 0 || position >= 52) return null;
        
        const pathCoordinates = [
            // Chemin principal du Ludo (52 cases)
            // Départ Rouge (0) et côté gauche montant
            [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6],
            
            // Côté haut (vers la droite)
            [6, 7], [6, 8], [6, 9], [6, 10], [6, 11], [6, 12],
            [6, 13], // Case 12 - Départ Bleu
            
            // Côté haut droit
            [7, 13], [8, 13], [9, 13], [10, 13], [11, 13], [12, 13],
            [13, 13], // Case 25
            
            // Côté droit (descendant)
            [13, 12], [13, 11], [13, 10], [13, 9], [13, 8], [13, 7],
            [13, 6], // Case 38 - Départ Vert
            
            // Côté bas (vers la gauche)
            [12, 6], [11, 6], [10, 6], [9, 6], [8, 6], [7, 6],
            [6, 6], // Case 51 - retour vers départ rouge
            
            // Cases supplémentaires pour compléter le circuit
            [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0],
            [5, 0], [4, 0], [3, 0], [2, 0], [1, 0], [0, 0],
            [0, 1], [0, 2], [0, 3], [0, 4], [0, 5]
        ];
        
        return pathCoordinates[position] || null;
    }

    animateMovement(pieceElement, targetCoords) {
        if (!targetCoords || !this.settings.animations) {
            this.placePieceAtPosition(pieceElement, targetCoords);
            return;
        }

        pieceElement.classList.add('moving');
        
        setTimeout(() => {
            this.placePieceAtPosition(pieceElement, targetCoords);
            pieceElement.classList.remove('moving');
        }, 300);
    }

    placePieceAtPosition(pieceElement, coords) {
        if (!coords) return;
        
        const [row, col] = coords;
        const targetCell = document.querySelector(
            `.cell[data-row="${row}"][data-col="${col}"]`
        );
        
        if (targetCell) {
            // Supprimer le pion de sa position actuelle
            if (pieceElement.parentNode) {
                pieceElement.parentNode.removeChild(pieceElement);
            }
            
            // Placer dans la nouvelle position
            targetCell.appendChild(pieceElement);
        }
    }

    checkCapture(playerIndex, position) {
        // Vérifier si un pion adverse est capturé (selon les règles officielles)
        const coords = this.getPositionCoordinates(position);
        if (!coords) return false;
        
        const [row, col] = coords;
        const targetCell = document.querySelector(
            `.cell[data-row="${row}"][data-col="${col}"]`
        );
        
        if (!targetCell) return false;

        // Vérifier si c'est une case sûre
        if (this.isSafeCell(row, col)) {
            return false; // Pas de capture sur les cases sûres
        }

        let captured = false;
        const existingPieces = targetCell.querySelectorAll('.piece');
        
        existingPieces.forEach(existingPiece => {
            const existingPlayerIndex = parseInt(existingPiece.dataset.player);
            const existingPieceIndex = parseInt(existingPiece.dataset.piece);
            
            if (existingPlayerIndex !== playerIndex) {
                // Capturer le pion adverse (sauf sur cases sûres)
                this.capturePiece(existingPlayerIndex, existingPieceIndex);
                this.playSound('capture-sound');
                this.addCaptureEffect(targetCell);
                captured = true;
            }
        });
        
        return captured;
    }

    capturePiece(playerIndex, pieceIndex) {
        const player = this.players[playerIndex];
        const piece = player.pieces[pieceIndex];
        const pieceElement = document.querySelector(
            `.piece[data-player="${playerIndex}"][data-piece="${pieceIndex}"]`
        );

        // Remettre le pion dans sa base
        piece.inBase = true;
        piece.position = -1;

        // Animation de retour à la base
        if (pieceElement) {
            pieceElement.classList.add('shake');
            setTimeout(() => {
                const baseSlot = document.querySelector(
                    `.player-base.${player.color} .base-slot[data-slot="${pieceIndex}"]`
                );
                if (baseSlot) {
                    if (pieceElement.parentNode) {
                        pieceElement.parentNode.removeChild(pieceElement);
                    }
                    baseSlot.appendChild(pieceElement);
                }
                pieceElement.classList.remove('shake');
            }, 500);
        }
    }

    addCaptureEffect(cell) {
        // Effet visuel de capture amélioré
        const captureText = document.createElement('div');
        captureText.className = 'capture-effect';
        captureText.textContent = 'CAPTURE!';
        cell.appendChild(captureText);
        
        setTimeout(() => {
            if (captureText.parentNode) {
                captureText.parentNode.removeChild(captureText);
            }
        }, 1000);

        // Effet de particules
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle';
                sparkle.style.left = (Math.random() * 80 + 10) + '%';
                sparkle.style.top = (Math.random() * 80 + 10) + '%';
                sparkle.style.background = ['#FF4757', '#FFD700', '#FF6B6B'][Math.floor(Math.random() * 3)];
                cell.appendChild(sparkle);
                
                setTimeout(() => {
                    if (sparkle.parentNode) {
                        sparkle.parentNode.removeChild(sparkle);
                    }
                }, 1500);
            }, i * 50);
        }
    }

    moveToHome(playerIndex, pieceIndex) {
        const player = this.players[playerIndex];
        const piece = player.pieces[pieceIndex];
        
        piece.inHome = true;
        player.piecesHome++;
        
        // Animation vers la zone d'arrivée
        const pieceElement = document.querySelector(
            `.piece[data-player="${playerIndex}"][data-piece="${pieceIndex}"]`
        );
        
        if (pieceElement) {
            pieceElement.classList.add('celebrate');
            setTimeout(() => {
                // Placer dans la zone d'arrivée
                const homeCell = document.querySelector('.cell.home-area');
                if (homeCell && pieceElement.parentNode) {
                    pieceElement.parentNode.removeChild(pieceElement);
                    homeCell.appendChild(pieceElement);
                }
                pieceElement.classList.remove('celebrate');
            }, 1000);
        }
    }

    checkWin(playerIndex) {
        return this.players[playerIndex].piecesHome === 4;
    }

    endGame(winnerIndex) {
        this.gameState = 'ended';
        this.playSound('win-sound');
        
        document.getElementById('winner-text').textContent = 
            `${this.players[winnerIndex].name} a gagné! 🎉`;
        
        this.showModal('game-over-modal');
        
        // Effet de célébration
        this.addCelebrationEffect();
    }

    addCelebrationEffect() {
        const board = document.getElementById('game-board');
        
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle';
                sparkle.style.position = 'absolute';
                sparkle.style.left = Math.random() * 100 + '%';
                sparkle.style.top = Math.random() * 100 + '%';
                sparkle.style.zIndex = '1000';
                board.appendChild(sparkle);
                
                setTimeout(() => {
                    if (sparkle.parentNode) {
                        sparkle.parentNode.removeChild(sparkle);
                    }
                }, 1500);
            }, i * 100);
        }
    }

    finishTurn() {
        this.updatePlayersPanel();
        
        if (this.diceValue === 6) {
            // Rejouer si 6
            this.gameState = 'waiting';
            document.getElementById('roll-btn').disabled = false;
        } else {
            this.nextPlayer();
        }
    }

    nextPlayer() {
        this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
        this.updateCurrentPlayer();
        this.gameState = 'waiting';
        
        const rollBtn = document.getElementById('roll-btn');
        rollBtn.disabled = false;

        // Si c'est une IA, lancer automatiquement
        if (this.players[this.currentPlayerIndex].type === 'ai') {
            setTimeout(() => {
                this.rollDice();
            }, 1000);
        }
    }

    makeAIMove(player, movablePieces) {
        // IA intelligente avec stratégies différenciées
        let bestMove = movablePieces[0];
        
        switch (this.settings.aiDifficulty) {
            case 'easy':
                // IA facile : mouvements aléatoires avec légère préférence pour sortir
                if (movablePieces.some(i => player.pieces[i].inBase) && Math.random() > 0.3) {
                    bestMove = movablePieces.find(i => player.pieces[i].inBase);
                } else {
                    bestMove = movablePieces[Math.floor(Math.random() * movablePieces.length)];
                }
                break;
                
            case 'medium':
                // IA moyenne : stratégie équilibrée
                bestMove = this.findBestMove(player, movablePieces, 'medium');
                break;
                
            case 'hard':
                // IA difficile : stratégie optimale avec anticipation
                bestMove = this.findBestMove(player, movablePieces, 'hard');
                break;
        }
        
        // Ajouter un délai réaliste pour l'IA
        setTimeout(() => {
            this.selectPiece(this.currentPlayerIndex, bestMove);
        }, 500 + Math.random() * 1000);
    }

    findBestMove(player, movablePieces, difficulty) {
        let bestMove = movablePieces[0];
        let bestScore = -1;
        
        movablePieces.forEach(pieceIndex => {
            const piece = player.pieces[pieceIndex];
            let score = 0;
            
            if (piece.inBase && this.diceValue === 6) {
                score = 20; // Haute priorité pour sortir de la base
            } else if (!piece.inBase && !piece.inHome) {
                const newPosition = piece.position + this.diceValue;
                const adjustedPos = this.adjustPositionForPlayer(piece.position, player.color);
                
                // Priorité maximale : entrer dans la zone d'arrivée
                if (adjustedPos + this.diceValue >= 51) {
                    score += 50;
                }
                
                // Capturer un pion adverse
                if (this.wouldCapture(newPosition, this.currentPlayerIndex)) {
                    score += 30;
                }
                
                // Avancer vers l'arrivée
                score += adjustedPos * 0.5;
                
                // Sortir d'une zone dangereuse
                if (this.isInDanger(piece.position, this.currentPlayerIndex)) {
                    score += 10;
                }
                
                if (difficulty === 'hard') {
                    // Stratégies avancées pour IA difficile
                    
                    // Éviter les cases dangereuses
                    if (this.isDangerous(newPosition, this.currentPlayerIndex)) {
                        score -= 8;
                    }
                    
                    // Bloquer les adversaires
                    if (this.wouldBlockOpponent(newPosition)) {
                        score += 12;
                    }
                    
                    // Protéger ses propres pions
                    if (this.wouldProtectOwnPiece(newPosition, this.currentPlayerIndex)) {
                        score += 8;
                    }
                    
                    // Éviter de laisser des pions isolés
                    if (this.wouldIsolatePiece(piece, newPosition)) {
                        score -= 5;
                    }
                }
            }
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = pieceIndex;
            }
        });
        
        return bestMove;
    }

    wouldCapture(position, playerIndex) {
        const coords = this.getPositionCoordinates(position);
        if (!coords) return false;
        
        const [row, col] = coords;
        const targetCell = document.querySelector(
            `.cell[data-row="${row}"][data-col="${col}"]`
        );
        
        if (!targetCell) return false;
        
        const existingPieces = targetCell.querySelectorAll('.piece');
        return Array.from(existingPieces).some(p => 
            parseInt(p.dataset.player) !== playerIndex
        );
    }

    isDangerous(position, playerIndex) {
        // Vérifier si la position est dangereuse (pion adverse peut capturer)
        const coords = this.getPositionCoordinates(position);
        if (!coords || this.isSafeCell(coords[0], coords[1])) return false;
        
        // Vérifier si des adversaires peuvent atteindre cette position
        for (let i = 0; i < this.players.length; i++) {
            if (i === playerIndex) continue;
            
            const opponent = this.players[i];
            for (const opponentPiece of opponent.pieces) {
                if (opponentPiece.inBase || opponentPiece.inHome) continue;
                
                // Vérifier si l'adversaire peut atteindre cette position en 1-6 coups
                for (let diceRoll = 1; diceRoll <= 6; diceRoll++) {
                    if (opponentPiece.position + diceRoll === position) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }

    isInDanger(position, playerIndex) {
        return this.isDangerous(position, playerIndex);
    }

    wouldBlockOpponent(position) {
        // Vérifier si cette position bloque un adversaire
        const coords = this.getPositionCoordinates(position);
        if (!coords) return false;
        
        // Logique simplifiée : vérifier si un adversaire est proche
        for (let i = 0; i < this.players.length; i++) {
            if (i === this.currentPlayerIndex) continue;
            
            const opponent = this.players[i];
            for (const piece of opponent.pieces) {
                if (piece.inBase || piece.inHome) continue;
                
                const distance = Math.abs(piece.position - position);
                if (distance <= 6 && distance > 0) {
                    return true;
                }
            }
        }
        
        return false;
    }

    wouldProtectOwnPiece(position, playerIndex) {
        // Vérifier si cette position protège un de nos pions
        const coords = this.getPositionCoordinates(position);
        if (!coords) return false;
        
        const player = this.players[playerIndex];
        for (const piece of player.pieces) {
            if (piece.inBase || piece.inHome) continue;
            
            const distance = Math.abs(piece.position - position);
            if (distance <= 3 && distance > 0) {
                return true;
            }
        }
        
        return false;
    }

    wouldIsolatePiece(piece, newPosition) {
        // Vérifier si ce mouvement isole le pion des autres
        const player = this.players[this.currentPlayerIndex];
        let nearbyPieces = 0;
        
        for (const otherPiece of player.pieces) {
            if (otherPiece === piece || otherPiece.inBase || otherPiece.inHome) continue;
            
            const distance = Math.abs(otherPiece.position - newPosition);
            if (distance <= 6) {
                nearbyPieces++;
            }
        }
        
        return nearbyPieces === 0;
    }

    pauseGame() {
        if (this.gameState === 'ended') return;
        this.showModal('pause-modal');
    }

    resumeGame() {
        this.hideModal('pause-modal');
    }

    resetGame() {
        this.players.forEach(player => {
            player.pieces.forEach(piece => {
                piece.position = -1;
                piece.inBase = true;
                piece.inHome = false;
            });
            player.piecesHome = 0;
        });
        
        this.currentPlayerIndex = 0;
        this.gameState = 'waiting';
        this.selectedPiece = null;
        
        this.createPlayerPieces();
        this.updatePlayersPanel();
        this.updateCurrentPlayer();
        
        document.getElementById('roll-btn').disabled = false;
        document.getElementById('dice-result').textContent = '';
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    playSound(soundId) {
        if (this.settings.sfxVolume === 0) return;
        
        const audio = document.getElementById(soundId);
        if (audio) {
            audio.volume = this.settings.sfxVolume / 100;
            audio.currentTime = 0;
            audio.play().catch(() => {
                // Ignorer les erreurs de lecture audio
            });
        }
    }

    playBackgroundMusic() {
        const music = document.getElementById('background-music');
        if (music && this.settings.musicVolume > 0) {
            music.volume = this.settings.musicVolume / 100;
            music.play().catch(() => {
                // Ignorer les erreurs de lecture audio
            });
        }
    }

    toggleSound() {
        const soundBtn = document.getElementById('sound-toggle');
        const music = document.getElementById('background-music');
        
        if (this.settings.musicVolume > 0) {
            this.settings.musicVolume = 0;
            music.pause();
            soundBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        } else {
            this.settings.musicVolume = 50;
            this.playBackgroundMusic();
            soundBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
        
        document.getElementById('music-volume').value = this.settings.musicVolume;
    }

    updateAudioVolume() {
        const music = document.getElementById('background-music');
        if (music) {
            music.volume = this.settings.musicVolume / 100;
            if (this.settings.musicVolume > 0) {
                music.play().catch(() => {});
            } else {
                music.pause();
            }
        }
    }

    loadSettings() {
        const savedSettings = localStorage.getItem('ludo-master-settings');
        if (savedSettings) {
            this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            this.applySettings();
        }
        
        // Charger une partie sauvegardée si elle existe
        if (localStorage.getItem('ludo-master-save')) {
            this.addContinueButton();
        }
    }

    addContinueButton() {
        const menuButtons = document.querySelector('.menu-buttons');
        const continueBtn = document.createElement('button');
        continueBtn.className = 'menu-btn';
        continueBtn.id = 'continue-game';
        continueBtn.innerHTML = '<i class="fas fa-play"></i> Continuer la Partie';
        
        continueBtn.addEventListener('click', () => {
            if (this.loadGameState()) {
                this.showScreen('game-screen');
                this.initializeGame();
                this.playBackgroundMusic();
            }
        });
        
        menuButtons.insertBefore(continueBtn, menuButtons.firstChild);
    }

    saveSettings() {
        localStorage.setItem('ludo-master-settings', JSON.stringify(this.settings));
    }

    applySettings() {
        document.getElementById('music-volume').value = this.settings.musicVolume;
        document.getElementById('sfx-volume').value = this.settings.sfxVolume;
        document.getElementById('animations-toggle').checked = this.settings.animations;
        document.getElementById('ai-difficulty').value = this.settings.aiDifficulty;
    }

    // Méthodes utilitaires
    addTrailEffect(element) {
        if (!this.settings.animations) return;
        
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const trail = document.createElement('div');
                trail.className = 'trail';
                trail.style.left = '50%';
                trail.style.top = '50%';
                element.appendChild(trail);
                
                setTimeout(() => {
                    if (trail.parentNode) {
                        trail.parentNode.removeChild(trail);
                    }
                }, 800);
            }, i * 100);
        }
    }

    // Méthodes utilitaires pour les règles du jeu
    isStartPositionBlocked(playerColor) {
        const startPos = this.startPositions[playerColor];
        const coords = this.getPositionCoordinates(startPos);
        if (!coords) return false;
        
        const [row, col] = coords;
        const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        if (!cell) return false;
        
        // Vérifier s'il y a un pion allié sur la case de départ
        const pieces = cell.querySelectorAll('.piece');
        return Array.from(pieces).some(piece => {
            const piecePlayerIndex = parseInt(piece.dataset.player);
            return this.players[piecePlayerIndex].color === playerColor;
        });
    }

    adjustPositionForPlayer(position, playerColor) {
        // Ajuster la position en fonction du joueur (chaque joueur a un départ différent)
        const startPos = this.startPositions[playerColor];
        return (position - startPos + 52) % 52;
    }

    showValidMoves(player, movablePieces) {
        // Afficher les cases où les pions peuvent aller
        document.querySelectorAll('.cell').forEach(c => c.classList.remove('valid-move'));
        
        movablePieces.forEach(pieceIndex => {
            const piece = player.pieces[pieceIndex];
            let targetPosition;
            
            if (piece.inBase && this.diceValue === 6) {
                targetPosition = this.startPositions[player.color];
            } else if (!piece.inBase) {
                targetPosition = piece.position + this.diceValue;
            }
            
            if (targetPosition !== undefined) {
                const coords = this.getPositionCoordinates(targetPosition);
                if (coords) {
                    const [row, col] = coords;
                    const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                    if (cell) {
                        cell.classList.add('valid-move');
                    }
                }
            }
        });
    }

    showMessage(message) {
        // Afficher un message temporaire
        const messageDiv = document.createElement('div');
        messageDiv.className = 'game-message';
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            font-size: 1.2rem;
            font-weight: 600;
            z-index: 1500;
            animation: messageSlide 0.5s ease-out;
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'messageSlide 0.5s ease-out reverse';
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.parentNode.removeChild(messageDiv);
                    }
                }, 500);
            }
        }, 2000);
    }

    isOnSafeCell(position, playerColor) {
        // Vérifier si la position est sur une case sûre
        const coords = this.getPositionCoordinates(position);
        if (!coords) return false;
        
        const [row, col] = coords;
        return this.isSafeCell(row, col) || this.isStartPosition(position);
    }

    isStartPosition(position) {
        return Object.values(this.startPositions).includes(position);
    }

    canEnterHomePath(piece, playerColor) {
        const adjustedPosition = this.adjustPositionForPlayer(piece.position, playerColor);
        const homeEntrance = 51; // Position pour entrer dans la zone d'arrivée
        
        return adjustedPosition + this.diceValue >= homeEntrance;
    }

    moveToHomePath(playerIndex, pieceIndex) {
        const player = this.players[playerIndex];
        const piece = player.pieces[pieceIndex];
        const adjustedPosition = this.adjustPositionForPlayer(piece.position, player.color);
        
        const homeSteps = (adjustedPosition + this.diceValue) - 51;
        
        if (homeSteps === 6) {
            // Arrivée exacte au centre
            piece.inHome = true;
            player.piecesHome++;
            this.animatePieceToCenter(playerIndex, pieceIndex);
            this.playSound('win-sound');
        } else if (homeSteps < 6) {
            // Mouvement dans la zone d'arrivée
            const homePathCoords = this.homePaths[player.color][homeSteps];
            const pieceElement = document.querySelector(
                `.piece[data-player="${playerIndex}"][data-piece="${pieceIndex}"]`
            );
            this.animateMovement(pieceElement, homePathCoords);
            piece.homePosition = homeSteps;
        }
    }

    animatePieceToCenter(playerIndex, pieceIndex) {
        const pieceElement = document.querySelector(
            `.piece[data-player="${playerIndex}"][data-piece="${pieceIndex}"]`
        );
        
        if (pieceElement) {
            pieceElement.classList.add('celebrate');
            
            // Déplacer vers le centre du plateau
            setTimeout(() => {
                const centerCell = document.querySelector('.cell[data-row="7"][data-col="7"]');
                if (centerCell && pieceElement.parentNode) {
                    pieceElement.parentNode.removeChild(pieceElement);
                    centerCell.appendChild(pieceElement);
                }
                pieceElement.classList.remove('celebrate');
            }, 1000);
        }
    }

    // Sauvegarde automatique
    saveGameState() {
        const gameState = {
            players: this.players,
            currentPlayerIndex: this.currentPlayerIndex,
            gameState: this.gameState,
            gameMode: this.gameMode,
            consecutiveSixes: this.consecutiveSixes
        };
        
        localStorage.setItem('ludo-master-save', JSON.stringify(gameState));
    }

    loadGameState() {
        const savedGame = localStorage.getItem('ludo-master-save');
        if (savedGame) {
            const gameState = JSON.parse(savedGame);
            this.players = gameState.players;
            this.currentPlayerIndex = gameState.currentPlayerIndex;
            this.gameState = gameState.gameState;
            this.gameMode = gameState.gameMode;
            return true;
        }
        return false;
    }
}

// Initialiser le jeu quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    window.ludoGame = new LudoMasterKing();
});

// Gestion des raccourcis clavier
document.addEventListener('keydown', (e) => {
    if (window.ludoGame) {
        switch (e.key) {
            case ' ':
                e.preventDefault();
                if (window.ludoGame.gameState === 'waiting' && 
                    window.ludoGame.players[window.ludoGame.currentPlayerIndex].type === 'human') {
                    window.ludoGame.rollDice();
                }
                break;
            case 'Escape':
                if (window.ludoGame.currentScreen === 'game-screen') {
                    window.ludoGame.pauseGame();
                }
                break;
            case 'r':
            case 'R':
                if (e.ctrlKey && window.ludoGame.currentScreen === 'game-screen') {
                    e.preventDefault();
                    window.ludoGame.resetGame();
                }
                break;
            case 'm':
            case 'M':
                if (window.ludoGame.currentScreen === 'game-screen') {
                    window.ludoGame.toggleSound();
                }
                break;
        }
    }
});

// Gestion du double-clic pour les actions rapides
document.addEventListener('dblclick', (e) => {
    if (e.target.classList.contains('piece') && e.target.classList.contains('selectable')) {
        // Double-clic sur un pion pour le déplacer automatiquement
        const playerIndex = parseInt(e.target.dataset.player);
        const pieceIndex = parseInt(e.target.dataset.piece);
        
        if (window.ludoGame && playerIndex === window.ludoGame.currentPlayerIndex) {
            window.ludoGame.selectPiece(playerIndex, pieceIndex);
        }
    }
});

// Gestion de la visibilité de la page
document.addEventListener('visibilitychange', () => {
    if (window.ludoGame && document.hidden) {
        window.ludoGame.saveGameState();
    }
});

// Gestion de la fermeture de la page
window.addEventListener('beforeunload', () => {
    if (window.ludoGame) {
        window.ludoGame.saveGameState();
        window.ludoGame.saveSettings();
    }
});

// Fonctions utilitaires globales
function createRippleEffect(element, event) {
    const ripple = document.createElement('div');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.6);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    `;
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    setTimeout(() => {
        if (ripple.parentNode) {
            ripple.parentNode.removeChild(ripple);
        }
    }, 600);
}

// Ajouter l'effet ripple aux boutons
document.addEventListener('click', (e) => {
    if (e.target.matches('button, .menu-btn, .player-option')) {
        createRippleEffect(e.target, e);
    }
});

// Animation CSS pour l'effet ripple
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(2);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);