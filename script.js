document.addEventListener('DOMContentLoaded', () => {
    const suits = ['♥', '♦', '♣', '♠'];
    const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

    let deck = [];
    let playerHand = [];
    let dealerHand = [];
    let balance = 500;
    let currentBet = 0;

    const dealerCardsElem = document.getElementById('dealer-cards');
    const playerCardsElem = document.getElementById('player-cards');
    const dealerSumElem = document.getElementById('dealer-sum');
    const playerSumElem = document.getElementById('player-sum');
    const messageElem = document.getElementById('message');
    const balanceElem = document.getElementById('balance');
    const betAmountElem = document.getElementById('bet-amount');
    const dealButton = document.getElementById('deal-button');
    const hitButton = document.getElementById('hit-button');
    const standButton = document.getElementById('stand-button');
    const bettingSection = document.getElementById('betting');
    const playerActions = document.getElementById('player-actions');
    const newGameButton = document.getElementById('new-game-button');

    function createDeck() {
        deck = [];
        for (let suit of suits) {
            for (let value of values) {
                deck.push({ suit, value });
            }
        }
    }

    function shuffleDeck() {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
    }

    function getCardValue(card) {
        if (card.value === 'A') return 11;
        if (['K', 'Q', 'J'].includes(card.value)) return 10;
        return parseInt(card.value);
    }

    function getHandSum(hand) {
        let sum = hand.reduce((total, card) => total + getCardValue(card), 0);
        let numAces = hand.filter(card => card.value === 'A').length;
        while (sum > 21 && numAces > 0) {
            sum -= 10;
            numAces--;
        }
        return sum;
    }

    function renderCard(card, element, isHidden = false) {
        const cardElem = document.createElement('div');
        cardElem.classList.add('card');
        if (isHidden) {
            cardElem.classList.add('hidden');
            cardElem.textContent = '';
        } else {
            cardElem.textContent = card.value;
            const suitElemTop = document.createElement('div');
            suitElemTop.classList.add('suit', 'top-left');
            suitElemTop.textContent = card.suit;
            const suitElemBottom = document.createElement('div');
            suitElemBottom.classList.add('suit', 'bottom-right');
            suitElemBottom.textContent = card.suit;
            cardElem.appendChild(suitElemTop);
            cardElem.appendChild(suitElemBottom);

            if (card.suit === '♥' || card.suit === '♦') {
                cardElem.classList.add('hearts');
            }
        }
        element.appendChild(cardElem);
    }

    function updateSums() {
        const playerSum = getHandSum(playerHand);
        const dealerSum = getHandSum(dealerHand);
        playerSumElem.textContent = playerSum;
        dealerSumElem.textContent = dealerHand.length > 1 && dealerCardsElem.children[1].classList.contains('hidden') ? getCardValue(dealerHand[0]) : dealerSum;
    }
    
    function dealHands() {
        currentBet = parseInt(betAmountElem.value);
        if (currentBet > balance) {
            messageElem.textContent = "You don't have enough balance for this bet.";
            return;
        }

        balance -= currentBet;
        balanceElem.textContent = balance;
        messageElem.textContent = `You bet R${currentBet}.`;

        playerHand = [deck.pop(), deck.pop()];
        dealerHand = [deck.pop(), deck.pop()];

        dealerCardsElem.innerHTML = '';
        playerCardsElem.innerHTML = '';

        renderCard(dealerHand[0], dealerCardsElem);
        renderCard(dealerHand[1], dealerCardsElem, true);
        renderCard(playerHand[0], playerCardsElem);
        renderCard(playerHand[1], playerCardsElem);
        
        updateSums();

        bettingSection.classList.add('hidden');
        playerActions.classList.remove('hidden');

        if (getHandSum(playerHand) === 21) {
            stand();
        }
    }
    
    function hit() {
        playerHand.push(deck.pop());
        playerCardsElem.innerHTML = '';
        playerHand.forEach(card => renderCard(card, playerCardsElem));
        updateSums();

        if (getHandSum(playerHand) > 21) {
            messageElem.textContent = 'Bust! You lose.';
            endRound(false);
        }
    }

    function stand() {
        dealerCardsElem.children[1].classList.remove('hidden');
        dealerCardsElem.children[1].textContent = dealerHand[1].value;
        const suitElemTop = document.createElement('div');
        suitElemTop.classList.add('suit', 'top-left');
        suitElemTop.textContent = dealerHand[1].suit;
        const suitElemBottom = document.createElement('div');
        suitElemBottom.classList.add('suit', 'bottom-right');
        suitElemBottom.textContent = dealerHand[1].suit;
        dealerCardsElem.children[1].appendChild(suitElemTop);
        dealerCardsElem.children[1].appendChild(suitElemBottom);
        if (dealerHand[1].suit === '♥' || dealerHand[1].suit === '♦') {
            dealerCardsElem.children[1].classList.add('hearts');
        }


        let dealerSum = getHandSum(dealerHand);
        dealerSumElem.textContent = dealerSum;

        while (dealerSum < 17) {
            dealerHand.push(deck.pop());
            renderCard(dealerHand[dealerHand.length - 1], dealerCardsElem);
            dealerSum = getHandSum(dealerHand);
            dealerSumElem.textContent = dealerSum;
        }

        const playerSum = getHandSum(playerHand);

        if (dealerSum > 21 || playerSum > dealerSum) {
            messageElem.textContent = 'You win!';
            endRound(true);
        } else if (playerSum < dealerSum) {
            messageElem.textContent = 'Dealer wins.';
            endRound(false);
        } else {
            messageElem.textContent = 'Push (Tie).';
            endRound(null);
        }
    }

    function endRound(playerWins) {
        if (playerWins === true) {
            if (getHandSum(playerHand) === 21 && playerHand.length === 2) {
                 balance += currentBet * 2.5; // Blackjack pays 3:2
            } else {
                balance += currentBet * 2;
            }
        } else if (playerWins === null) { // Push
            balance += currentBet;
        }
        
        balanceElem.textContent = balance;
        playerActions.classList.add('hidden');
        newGameButton.classList.remove('hidden');

        if(balance <= 0) {
            messageElem.textContent = 'Game Over. You are out of money.';
            newGameButton.disabled = true;
            dealButton.disabled = true;
        }
    }

    function startNewGame() {
        createDeck();
        shuffleDeck();
        playerHand = [];
        dealerHand = [];

        dealerCardsElem.innerHTML = '';
        playerCardsElem.innerHTML = '';
        dealerSumElem.textContent = '0';
        playerSumElem.textContent = '0';
        messageElem.textContent = 'Place your bet.';
        
        bettingSection.classList.remove('hidden');
        newGameButton.classList.add('hidden');
    }
    
    dealButton.addEventListener('click', () => {
        if(deck.length < 10) { // Reshuffle if deck is low
            createDeck();
            shuffleDeck();
        }
        dealHands();
    });
    
    hitButton.addEventListener('click', hit);
    standButton.addEventListener('click', stand);
    newGameButton.addEventListener('click', startNewGame);

    startNewGame();
});