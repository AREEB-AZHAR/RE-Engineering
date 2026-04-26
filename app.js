// DOM Elements
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');

const scoreDisplay = document.getElementById('score-display');
const progressBar = document.getElementById('progress-bar');
const questionCounter = document.getElementById('question-counter');
const topicBadge = document.getElementById('topic-badge');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');

const explanationBox = document.getElementById('explanation-box');
const explanationHeader = document.getElementById('explanation-header');
const explanationIcon = document.getElementById('explanation-icon');
const explanationTitle = document.getElementById('explanation-title');
const explanationText = document.getElementById('explanation-text');

const finalScoreEl = document.getElementById('final-score');
const totalQuestionsEl = document.getElementById('total-questions');
const finalPercentageEl = document.getElementById('final-percentage');
const scoreCirclePath = document.getElementById('score-circle-path');
const performanceMessage = document.getElementById('performance-message');
const questionSource = Array.isArray(window.quizQuestions) ? window.quizQuestions : [];

// Quiz State
let currentQuestionIndex = 0;
let score = 0;
let totalQuestions = questionSource.length;
let hasAnsweredCurrent = false;

// Event Listeners
startBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', loadNextQuestion);
restartBtn.addEventListener('click', resetQuiz);

function startQuiz() {
    if (!totalQuestions) {
        questionText.textContent = "Quiz data could not be loaded. Please refresh the page.";
        return;
    }

    startScreen.classList.remove('active-screen');
    startScreen.classList.add('hidden-screen');
    
    quizScreen.classList.remove('hidden-screen');
    quizScreen.classList.add('active-screen');
    
    // Shuffle the full quiz questions
    shuffleArray(questionSource);
    
    currentQuestionIndex = 0;
    score = 0;
    updateScoreDisplay();
    loadQuestion();
}

function loadQuestion() {
    hasAnsweredCurrent = false;
    const currentQ = questionSource[currentQuestionIndex];
    
    // Update UI Elements
    questionCounter.textContent = `Question ${currentQuestionIndex + 1} of ${totalQuestions}`;
    topicBadge.textContent = currentQ.topic;
    questionText.textContent = currentQ.question;
    
    // Update Progress Bar
    const progressPercent = (currentQuestionIndex / totalQuestions) * 100;
    progressBar.style.width = `${progressPercent}%`;
    
    // Hide Explanation
    explanationBox.classList.add('hidden');
    explanationBox.classList.remove('correct', 'wrong');
    
    // Clear Options
    optionsContainer.innerHTML = '';
    
    // Generate Options
    currentQ.options.forEach((optionText, index) => {
        const button = document.createElement('button');
        button.classList.add('option-btn');
        button.textContent = optionText;
        button.addEventListener('click', () => handleAnswer(index, button));
        optionsContainer.appendChild(button);
    });
}

function handleAnswer(selectedIndex, selectedButton) {
    if (hasAnsweredCurrent) return;
    hasAnsweredCurrent = true;
    
    const currentQ = questionSource[currentQuestionIndex];
    const isCorrect = selectedIndex === currentQ.answer;
    
    const optionButtons = optionsContainer.querySelectorAll('.option-btn');
    
    // Disable all buttons and show correct/wrong
    optionButtons.forEach((btn, index) => {
        btn.disabled = true;
        if (index === currentQ.answer) {
            btn.classList.add('correct');
        } else if (index === selectedIndex && !isCorrect) {
            btn.classList.add('wrong');
        }
    });
    
    if (isCorrect) {
        score++;
        updateScoreDisplay();
        showExplanation(true, currentQ.explanation);
    } else {
        showExplanation(false, currentQ.explanation);
    }
}

function showExplanation(isCorrect, text) {
    explanationBox.classList.remove('hidden');
    
    if (isCorrect) {
        explanationBox.classList.add('correct');
        explanationIcon.innerHTML = '✅';
        explanationTitle.textContent = 'Correct!';
        explanationTitle.style.color = 'var(--success)';
    } else {
        explanationBox.classList.add('wrong');
        explanationIcon.innerHTML = '❌';
        explanationTitle.textContent = 'Incorrect';
        explanationTitle.style.color = 'var(--error)';
    }
    
    explanationText.textContent = text;
    
    // If it's the last question, change next button text
    if (currentQuestionIndex === totalQuestions - 1) {
        nextBtn.textContent = 'See Results ➔';
    } else {
        nextBtn.textContent = 'Next Question ➔';
    }
}

function loadNextQuestion() {
    if (currentQuestionIndex < totalQuestions - 1) {
        currentQuestionIndex++;
        loadQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    quizScreen.classList.remove('active-screen');
    quizScreen.classList.add('hidden-screen');
    
    resultScreen.classList.remove('hidden-screen');
    resultScreen.classList.add('active-screen');
    
    // Update Score Circle
    const percentage = Math.round((score / totalQuestions) * 100);
    finalScoreEl.textContent = score;
    totalQuestionsEl.textContent = totalQuestions;
    
    // Animate circle
    setTimeout(() => {
        scoreCirclePath.style.strokeDasharray = `${percentage}, 100`;
        if (percentage >= 80) {
            scoreCirclePath.style.stroke = 'var(--success)';
        } else if (percentage >= 50) {
            scoreCirclePath.style.stroke = '#f59e0b'; // warning orange
        } else {
            scoreCirclePath.style.stroke = 'var(--error)';
        }
    }, 100);
    
    // Animate percentage text
    animateValue(finalPercentageEl, 0, percentage, 1000);
    
    // Set Performance Message
    if (percentage >= 90) {
        performanceMessage.textContent = "Outstanding! You're a Re-Engineering Expert!";
    } else if (percentage >= 70) {
        performanceMessage.textContent = "Great job! You have a solid understanding.";
    } else if (percentage >= 50) {
        performanceMessage.textContent = "Good effort. Review the materials to improve.";
    } else {
        performanceMessage.textContent = "Keep studying! Legacy systems are tough.";
    }
}

function resetQuiz() {
    resultScreen.classList.remove('active-screen');
    resultScreen.classList.add('hidden-screen');
    
    startScreen.classList.remove('hidden-screen');
    startScreen.classList.add('active-screen');
    
    scoreCirclePath.style.strokeDasharray = '0, 100';
    finalPercentageEl.textContent = '0%';
    
    score = 0;
    updateScoreDisplay();
}

function updateScoreDisplay() {
    scoreDisplay.textContent = `${score} / ${totalQuestions}`;
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start) + "%";
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Initialize Score Display on Load
totalQuestionsEl.textContent = totalQuestions;
updateScoreDisplay();

if (!totalQuestions) {
    startBtn.disabled = true;
    startBtn.textContent = 'Quiz Data Missing';
}
