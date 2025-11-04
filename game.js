// --- 1. SETUP & CONFIG ---

// Get all the HTML elements we need to work with
const gameCard = document.getElementById('game-card');
const summaryScreen = document.getElementById('summary-screen');
const progressFill = document.getElementById('progress-fill');
const roundInfo = document.getElementById('round-info');
const pfpImage = document.getElementById('pfp-image');
const choicesContainer = document.getElementById('choices-container');
const summaryScore = document.getElementById('summary-score');
const summaryMessage = document.getElementById('summary-message');
const summaryList = document.getElementById('summary-list');
const playAgainBtn = document.getElementById('play-again-btn');

// Game Config
const MAX_ROUNDS = 10; // Set how many questions to ask


const userDatabase = [
  { name: "Ahad", img: "images/Ahad.jpg" },
  { name: "Asrith", img: "images/asrith.jpg" },
  { name: "Aumayr", img: "images/aumayr.jpg" },
  { name: "Babo", img: "images/babo.jpg" },
  { name: "Bhavin", img: "images/bhavin.jpg" },
  { name: "Bhawna", img: "images/Bhawna.jpg" },
  { name: "Clairr", img: "images/clairr.jpg" },
  { name: "Conqueror", img: "images/conqueror.jpg" },
  { name: "Cranky", img: "images/cranky.jpg" },
  { name: "Dak", img: "images/dak.jpg" },
  { name: "David", img: "images/David.jpg" },
  { name: "Deep", img: "images/Deep.jpg" },
  { name: "Defiwomen", img: "images/defiwomen.jpg" },
  { name: "Enoo", img: "images/enoo.jpg" },
  { name: "Fient", img: "images/fient.jpg" },
  { name: "Foxy", img: "images/Foxy.jpg" },
  { name: "Gambit", img: "images/gambit.jpg" },
  { name: "Goja", img: "images/goja.jpg" },
  { name: "Gon", img: "images/gon.jpg" },
  { name: "Gramps", img: "images/Gramps.jpg" },
  { name: "Guppi", img: "images/Guppi.jpg" },
  { name: "Hmduc", img: "images/hmduc.jpg" },
  { name: "ICE", img: "images/ICE.jpg" },
  { name: "Jack", img: "images/jack.jpg" },
  { name: "Jagga", img: "images/jagga.jpg" },
  { name: "Jillian", img: "images/jillian.jpg" },
  { name: "Jowe", img: "images/jowe.jpg" },
  { name: "Khan", img: "images/Khan.jpg" },
  { name: "Lucky", img: "images/Lucky.jpg" },
  { name: "Mancer", img: "images/mancer.jpg" },
  { name: "Mascot", img: "images/mascot.jpg" },
  { name: "MS", img: "images/MS.jpg" },
  { name: "Mubasir", img: "images/Mubasir.jpg" },
  { name: "Naeem", img: "images/naeem.jpg" },
  { name: "Naina", img: "images/naina.jpg" },
  { name: "Niki", img: "images/Niki.jpg" },
  { name: "Officer", img: "images/Officer.jpg" },
  { name: "Oregano", img: "images/oregano.jpg" },
  { name: "Pharfo", img: "images/pharfo.jpg" },
  { name: "Rafay", img: "images/rafay.jpg" },
  { name: "Randy", img: "images/Randy.jpg" },
  { name: "Rishabh", img: "images/Rishabh.jpg" },
  { name: "Roglev lion", img: "images/roglev lion.jpg" },
  { name: "Shubh", img: "images/shubh.jpg" },
  { name: "Tako", img: "images/tako.jpg" },
  { name: "Tiny", img: "images/Tiny.jpg" },
  { name: "Varo", img: "images/vara.jpg" },
  { name: "Virendra", img: "images/virendra.jpg" },
  { name: "Watermelon", img: "images/watermelon.jpg" },
  { name: "Yasin", img: "images/Yasin.jpg" },
  { name: "Dyno", img: "images/Dyno.jpg" }
];

// Game State Variables
let roundNumber = 0;
let score = 0;
let askedIndices = []; // Tracks which user indices we've already used
let gameResults = [];  // Stores the user's answers

// --- 2. CORE GAME LOGIC ---

/**
 * Selects 2 random incorrect options from the userDatabase.
 * (This replaces the old 'getRandomPlayers' function)
 */
function getWrongOptions(correctIndex) {
  const wrongOptions = [];
  while (wrongOptions.length < 2) { // We need 2 wrong answers
    const randIndex = Math.floor(Math.random() * userDatabase.length);
    
    // Check if it's not the correct answer AND not already in our wrongOptions list
    if (randIndex !== correctIndex && !wrongOptions.some(opt => opt.name === userDatabase[randIndex].name)) {
      wrongOptions.push(userDatabase[randIndex]);
    }
  }
  return wrongOptions;
}

/**
 * Loads and displays the next round or ends the game.
 * (This replaces the old 'loadQuestion' function)
 */
function displayNextRound() {
  // Check if game is over
  if (roundNumber >= MAX_ROUNDS) {
    displaySummary(); // Go to summary screen
    return;
  }

  // Find a new, un-asked question index
  let questionIndex;
  do {
    questionIndex = Math.floor(Math.random() * userDatabase.length);
  } while (askedIndices.includes(questionIndex)); // Keep looping until we find one not in the 'askedIndices' array
  
  askedIndices.push(questionIndex);
  const correctPlayer = userDatabase[questionIndex];

  // Get 2 wrong options and combine with the correct one
  const options = [correctPlayer, ...getWrongOptions(questionIndex)];
  
  // Shuffle the options array
  options.sort(() => Math.random() - 0.5);

  // Update UI
  pfpImage.src = correctPlayer.img;
  choicesContainer.innerHTML = ""; // Clear old option buttons

  // Create new buttons for each option
  options.forEach(player => {
    const btn = document.createElement('button');
    btn.textContent = player.name;
    btn.classList.add('choice-button');
    // Set the click event to call handleAnswer
    btn.onclick = () => handleAnswer(player.name, correctPlayer.name, btn);
    choicesContainer.appendChild(btn);
  });

  // Update progress
  roundNumber++;
  roundInfo.textContent = `Round ${roundNumber} of ${MAX_ROUNDS}`;
  progressFill.style.width = `${((roundNumber - 1) / MAX_ROUNDS) * 100}%`;
}

/**
 * Handles the user's answer selection.
 * (This replaces the old 'checkAnswer' function)
 */
function handleAnswer(selectedName, correctName, clickedButton) {
  const isCorrect = selectedName === correctName;
  
  // Store the result for the summary screen
  gameResults.push({
    question: userDatabase[askedIndices[roundNumber - 1]], // Get the full player object
    userAnswer: selectedName,
    isCorrect: isCorrect
  });

  if (isCorrect) {
    score++; // Increment score
  }
  
  // Disable all buttons and show correct/wrong styles
  const buttons = choicesContainer.querySelectorAll('.choice-button');
  buttons.forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correctName) {
      btn.classList.add('correct-answer');
    } else if (btn.textContent === selectedName) {
      // Only mark the one they clicked as wrong
      btn.classList.add('wrong-answer');
    }
  });
  
  // Wait a moment before loading the next question
  setTimeout(displayNextRound, 1200);
}

/**
 * Displays the final summary screen.
 * (This replaces the old 'showResults' function)
 */
function displaySummary() {
  gameCard.classList.add('hidden'); // Hide the game
  summaryScreen.classList.remove('hidden'); // Show the summary

  const percentage = Math.round((score / MAX_ROUNDS) * 100);
  
  // Update score and message
  summaryScore.textContent = `You scored ${score} / ${MAX_ROUNDS} (${percentage}%)`;
  
  let message = "Keep practicing!";
  if (percentage === 100) message = "Perfection! You're a true expert!";
  else if (percentage >= 80) message = "Amazing job! You really know your stuff.";
  else if (percentage >= 50) message = "Nice work! A solid score.";
  
  summaryMessage.textContent = message;

  // Populate the detailed results list
  createSummaryList();
}

/**
 * Creates the detailed list of answers for the summary screen.
 * (This replaces the old 'generateResultAvatars' function)
 */
function createSummaryList() {
  summaryList.innerHTML = ""; // Clear previous results
  
  gameResults.forEach(result => {
    const item = document.createElement('div');
    item.classList.add('summary-item');
    item.classList.add(result.isCorrect ? 'correct' : 'incorrect');
    
    let answerText;
    if (result.isCorrect) {
      // If correct, just show what they chose
      answerText = `You correctly chose: <strong>${result.question.name}</strong>`;
    } else {
      // If wrong, show what they chose AND the correct answer
      answerText = `You chose: <strong>${result.userAnswer}</strong><br><span class="user-choice">Correct: ${result.question.name}</span>`;
    }

    item.innerHTML = `
      <img src="${result.question.img}" alt="${result.question.name}">
      <div class="summary-info">
        ${answerText}
      </div>
    `;
    summaryList.appendChild(item);
  });
}

/**
 * Resets all game variables and starts from round 1.
 */
function initGame() {
  roundNumber = 0;
  score = 0;
  askedIndices = [];
  gameResults = [];
  
  summaryScreen.classList.add('hidden'); // Hide summary
  gameCard.classList.remove('hidden');    // Show game
  
  progressFill.style.width = '0%'; // Reset progress bar
  
  displayNextRound(); // Start the first round
}

// --- 3. START GAME ---

// Set the "Play Again" button to restart the game
playAgainBtn.onclick = initGame;

// Start the game for the first time
initGame();