// ----- STATE -----
let WORDS = [];

const HANGMAN_IMAGES = [
  "images/h-0.jpg",
  "images/h-1.jpg",
  "images/h-2.jpg",
  "images/h-3.jpg",
  "images/h-4.jpg",
  "images/h-5.jpg",
  "images/h-6.jpg",
  "images/h-7.jpg",
  "images/h-8.jpg",
  "images/h-9.jpg",
  "images/h-10.jpg"
];

const MAX_WRONG_GUESSES = HANGMAN_IMAGES.length - 1;

let secretWord = "";
let guessedLetters = new Set();
let wrongGuesses = 0;
let gameOver = false;

let remainingWords = [];
let usedWords = [];

// ----- DOM ELEMENTS -----

const wordDisplayEl = document.getElementById("word-display");
const letterButtonsContainer = document.getElementById("letter-buttons");
const messageEl = document.getElementById("message");
const playAgainBtn = document.getElementById("play-again");
const hangmanImageEl = document.getElementById("hangman-image");
const usedWordsListEl = document.getElementById("used-words");

// ----- LOAD WORDS FROM JSON -----

function loadWords() {
  return fetch("example-words.json")
    .then((response) => response.json())
    .then((data) => {
      WORDS = data;
      remainingWords = [...WORDS];
    })
    .catch((err) => {
      console.error("Error loading words:", err);
      WORDS = ["apple", "banana", "orange"];
      remainingWords = [...WORDS];
    });
}

// ----- GAME SETUP -----

function createLetterButtons() {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";

  for (const letter of alphabet) {
    const btn = document.createElement("button");
    btn.textContent = letter.toUpperCase();
    btn.dataset.letter = letter;

    btn.addEventListener("click", () => handleGuess(letter));

    letterButtonsContainer.appendChild(btn);
  }
}

function resetButtons() {
  const buttons = letterButtonsContainer.querySelectorAll("button");
  buttons.forEach((btn) => {
    btn.disabled = false;
  });
}

function disableAllButtons() {
  const buttons = letterButtonsContainer.querySelectorAll("button");
  buttons.forEach((btn) => {
    btn.disabled = true;
  });
}

function pickRandomWord() {
  if (remainingWords.length === 0) {
    remainingWords = [...WORDS];
  }

  const index = Math.floor(Math.random() * remainingWords.length);
  const word = remainingWords[index];

  remainingWords.splice(index, 1);

  return word.toLowerCase();
}

function updateUsedWordsDisplay() {
  usedWordsListEl.innerHTML = "";
  usedWords.forEach((word) => {
    const li = document.createElement("li");
    li.textContent = word;
    usedWordsListEl.appendChild(li);
  });
}

function startGame() {
  if (secretWord) {
    usedWords.push(secretWord);
    updateUsedWordsDisplay();
  }

  gameOver = false;
  guessedLetters = new Set();
  wrongGuesses = 0;

  secretWord = pickRandomWord();

  updateWordDisplay();
  updateHangmanImage();
  messageEl.textContent = "";
  resetButtons();
}

// ----- UI UPDATES -----

function updateWordDisplay() {
  const letters = secretWord.split("");
  const display = letters
    .map((letter) => (guessedLetters.has(letter) ? letter : "_"))
    .join(" ");

  wordDisplayEl.textContent = display;
}

function updateHangmanImage() {
  hangmanImageEl.src = HANGMAN_IMAGES[wrongGuesses];
}

// ----- GAME LOGIC -----

function handleGuess(letter) {
  if (gameOver) return;
  if (guessedLetters.has(letter)) return;

  guessedLetters.add(letter);

  const button = letterButtonsContainer.querySelector(
    `button[data-letter="${letter}"]`
  );
  if (button) {
    button.disabled = true;
  }

  if (secretWord.includes(letter)) {
    updateWordDisplay();
    checkWin();
  } else {
    wrongGuesses++;
    updateHangmanImage();
    checkLoss();
  }
}

function checkWin() {
  const letters = secretWord.split("");
  const allRevealed = letters.every((letter) => guessedLetters.has(letter));

  if (allRevealed) {
    messageEl.textContent = "You win!";
    gameOver = true;
    disableAllButtons();
  }
}

function checkLoss() {
  if (wrongGuesses >= MAX_WRONG_GUESSES) {
    messageEl.textContent = `You lost! The word was "${secretWord}".`;
    gameOver = true;
    disableAllButtons();
  }
}

// ----- EVENT LISTENERS -----

playAgainBtn.addEventListener("click", startGame);

window.addEventListener("keydown", (event) => {
  if (gameOver) return;

  const key = event.key.toLowerCase();
  if (key >= "a" && key <= "z") {
    handleGuess(key);
  }
});

// ----- INITIALISE -----

function init() {
  createLetterButtons();
  loadWords().then(() => {
    startGame();
  });
}

init();