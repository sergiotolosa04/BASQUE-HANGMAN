/*
 * Hangman (Urkatuta) Game Logic
 *
 * This script handles all interactivity for the Hangman game. It defines a pool
 * of 10 words, each exactly eight characters long, selects one at random, and
 * then listens for the player's guesses. Correct guesses reveal the letter in
 * its proper position, whereas incorrect guesses progress the hangman drawing.
 * After seven incorrect guesses the player loses and is offered a chance to
 * restart. A win is detected when all letters have been guessed.
 */

// List of ten 8-letter words (Basque/Spanish inspiration)
const words = [
  "informat",  // computing
  "laguntas",  // help
  "programa",  // program
  "aurpegia",  // face
  "kulturak",  // cultures
  "bikoteak",  // couples
  "udalerri",  // municipality
  "ordezkar",  // representative
  "ikasteak",  // to study (plural)
  "europari"   // for Europe
];


// Game state variables
let secretWord;    // the current word to guess
let displayWord;   // array representing the revealed letters and underscores
let guessed;       // set of guessed letters
let wrongGuesses;  // number of incorrect guesses so far
const maxWrong = 7;

// DOM elements
// Grab all the body part elements inside the hangman container. They are hidden by default and will be shown sequentially.
const hangmanContainerEl = document.getElementById("hangmanContainer");
const partElements = [
  document.getElementById('part0'),
  document.getElementById('part1'),
  document.getElementById('part2'),
  document.getElementById('part3'),
  document.getElementById('part4'),
  document.getElementById('part5'),
  document.getElementById('part6')
];

const wordDisplayEl = document.getElementById("wordDisplay");
const letterInputEl = document.getElementById("letterInput");
const guessBtnEl = document.getElementById("guessBtn");
const restartBtnEl = document.getElementById("restartBtn");
const messageEl = document.getElementById("message");

/**
 * Initializes a new game by selecting a random word and resetting state.
 */
function initGame() {
  // Choose a random word from the list
  secretWord = words[Math.floor(Math.random() * words.length)];
  // Initialize the display array with underscores
  displayWord = Array(secretWord.length).fill("_");
  // Create an empty set to track guessed letters
  guessed = new Set();
  // Reset wrong guesses counter
  wrongGuesses = 0;
  // Reset interface
  // Hide all body parts
  partElements.forEach(part => {
    part.style.display = 'none';
  });
  updateWordDisplay();
  messageEl.textContent = "";
  letterInputEl.value = "";
  letterInputEl.disabled = false;
  guessBtnEl.disabled = false;
  restartBtnEl.style.display = "none";
}

/**
 * Updates the hangman drawing based on the number of wrong guesses.
 */
function updateHangman() {
  // Reveal the next body part for each wrong guess.
  // On the final mistake, swap the primary head for the alternate head.
  if (wrongGuesses > 0 && wrongGuesses <= maxWrong) {
    const index = wrongGuesses - 1;
    // If this is the final wrong guess (7th), show the alternate head and hide the original head
    if (wrongGuesses === maxWrong) {
      // Hide the primary head if it was previously revealed
      partElements[0].style.display = 'none';
      // Show the alternate head
      partElements[6].style.display = 'block';
    } else {
      // Show the corresponding body part
      partElements[index].style.display = 'block';
    }
  }
}

/**
 * Updates the displayed word with the current guessed letters and underscores.
 */
function updateWordDisplay() {
  wordDisplayEl.textContent = displayWord.join(" ");
}

/**
 * Processes a guessed letter from the user.
 */
function handleGuess() {
  const guess = letterInputEl.value.toLowerCase();
  letterInputEl.value = "";

  // Validate input: must be a single alphabetic character (including ñ)
  if (!/^[a-zñ]$/.test(guess)) {
    messageEl.textContent = "Sartu letra bakar bat (a-z edo ñ).";
    return;
  }

  // Check if letter has already been guessed
  if (guessed.has(guess)) {
    messageEl.textContent = `\"${guess}\" letra jada erabilita dago.`;
    return;
  }

  // Add the guess to the set of guessed letters
  guessed.add(guess);

  // If the guessed letter is in the secret word
  if (secretWord.includes(guess)) {
    // Reveal all occurrences of the guessed letter
    for (let i = 0; i < secretWord.length; i++) {
      if (secretWord.charAt(i) === guess) {
        displayWord[i] = guess;
      }
    }
    updateWordDisplay();
    // Clear any previous message for a correct guess
    messageEl.textContent = "";

    // Check for win condition
    if (!displayWord.includes("_")) {
      messageEl.textContent = `\u2728 Zorionak! Hitza asmatu duzu: ${secretWord.toUpperCase()} \u2728`;
      endGame();
    }
  } else {
    // Wrong guess: increment count and update hangman
    wrongGuesses++;
    updateHangman();
    // No immediate message for a wrong guess; keep the message area empty
    messageEl.textContent = "";
    // If reached max wrong guesses, show lose message
    if (wrongGuesses >= maxWrong) {
      messageEl.textContent = `Galtzaile! Hitza zen: ${secretWord.toUpperCase()}`;
      endGame();
    }
  }
}

/**
 * Ends the game by disabling inputs and showing the restart button.
 */
function endGame() {
  letterInputEl.disabled = true;
  guessBtnEl.disabled = true;
  restartBtnEl.style.display = "inline-block";
}

// Set up event listeners
guessBtnEl.addEventListener("click", handleGuess);

letterInputEl.addEventListener("keyup", (event) => {
  if (event.key === "Enter") {
    handleGuess();
  }
});

restartBtnEl.addEventListener("click", initGame);

// Start the game on page load
window.addEventListener("DOMContentLoaded", initGame);