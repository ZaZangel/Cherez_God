// ===== ЭЛЕМЕНТЫ =====
const welcomeScreen = document.getElementById('welcome-screen');
const questionScreen = document.getElementById('question-screen');
const resultScreen = document.getElementById('result-screen');
const startBtn = document.getElementById('startBtn');
const nextBtn = document.getElementById('nextBtn');
const downloadBtn = document.getElementById('downloadBtn');
const answerInput = document.getElementById('answerInput');
const emailInput = document.getElementById('emailInput');
const emailHint = document.getElementById('emailHint');
const questionText = document.getElementById('questionText');
const stepNumber = document.getElementById('stepNumber');

// ===== ВОПРОСЫ =====
const questions = [
    "Как тебя зовут?",
    "Из какого города ты приехал?",
    "Каким ты видишь себя через год?",
    "Что хочешь успеть сделать?",
    "Что мешает тебе сегодня?",
    "Что скажешь себе будущему?",
    "На какую почту отправить письмо через год?"
];

let currentStep = 0;
const answers = [];

// ===== СТАРТ =====
startBtn.addEventListener('click', () => {
    welcomeScreen.classList.remove('active');
    questionScreen.classList.add('active');
    showQuestion();
});

// ===== ПОКАЗ ВОПРОСА =====
function showQuestion() {
    stepNumber.textContent = `${currentStep + 1} / ${questions.length}`;
    questionText.textContent = questions[currentStep];
    answerInput.value = '';
    emailInput.value = '';

    if (currentStep === questions.length - 1) {
        emailInput.style.display = 'block';
        emailHint.style.display = 'block';
        answerInput.style.display = 'none';
        emailInput.focus();
    } else {
        emailInput.style.display = 'none';
        emailHint.style.display = 'none';
        answerInput.style.display = 'block';
        answerInput.focus();
    }
}

// ===== СЛЕДУЮЩИЙ ШАГ =====
nextBtn.addEventListener('click', () => {
    let value = '';

    if (currentStep === questions.length - 1) {
        value = emailInput.value.trim();
        if (!validateEmail(value)) {
            emailInput.style.borderColor = '#d63a3a';
            emailInput.placeholder = 'Введи корректный email';
            setTimeout(() => {
                emailInput.style.borderColor = '#ffcc55';
            }, 2000);
            return;
        }
    } else {
        value = answerInput.value.trim();
        if (!value) {
            answerInput.style.borderColor = '#d63a3a';
            answerInput.placeholder = 'Нужно ответить!';
            setTimeout(() => {
                answerInput.style.borderColor = '#ffcc55';
            }, 2000);
            return;
        }
    }

    answers.push(value);
    currentStep++;

    if (currentStep < questions.length) {
        showQuestion();
    } else {
        finishJourney();
    }
});

// ===== ENTER =====
answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') nextBtn.click();
});

emailInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') nextBtn.click();
});

// ===== ВАЛИДАЦИЯ EMAIL =====
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ===== ФИНАЛ =====
function finishJourney() {
    questionScreen.classList.remove('active');
    resultScreen.classList.add('active');

    const [name, city, dream, goal, obstacle, letter, email] = answers;
    const today = new Date();
    const returnDate = new Date(today);
    returnDate.setFullYear(returnDate.getFullYear() + 1);

    renderLetter({ name, city, dream, goal, obstacle, letter, today, returnDate });
    renderTravelerCard({ name, city, today, returnDate });
    saveToLocalStorage({ name, city, dream, goal, obstacle, letter, email, today: today.toISOString(), returnDate: returnDate.toISOString() });
}

// ===== СОХРАНЕНИЕ =====
function saveToLocalStorage(data) {
    const capsules = JSON.parse(localStorage.getItem('timeCapsules') || '[]');
    capsules.push(data);
    localStorage.setItem('timeCapsules', JSON.stringify(capsules));
    console.log('Капсула сохранена!', data);
}

// ===== РЕНДЕР ПИСЬМА =====
function renderLetter({ name, city, dream, goal, obstacle, letter, today, returnDate }) {
    const formatDate = (d) => d.toLocaleDateString('ru-RU', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    document.getElementById('letterContent').innerHTML = `
        <p><strong>${name}</strong>, сегодня ты оставил(а) послание себе будущему.</p>
        <p>Точка старта: <strong>${city}</strong></p>
        <p>Дата: <strong>${formatDate(today)}</strong></p>
        <hr>
        <p> Каким ты хочешь стать:</p>
        <blockquote>${dream}</blockquote>
        <p>Что хочешь успеть:</p>
        <blockquote>${goal}</blockquote>
        <p>Что может помешать:</p>
        <blockquote>${obstacle}</blockquote>
        <hr>
        <p>Твоё послание:</p>
        <blockquote><em>${letter}</em></blockquote>
        <hr>
        <p style="text-align: center; color: #d63a3a; margin-top: 25px;">
            Письмо придёт <strong>${formatDate(returnDate)}</strong><br><br>
            Большое действительно видится на расстоянии.
        </p>
    `;
}

// ===== РЕНДЕР КАРТОЧКИ =====
function renderTravelerCard({ name, city, today, returnDate }) {
    const formatDate = (d) => d.toLocaleDateString('ru-RU', {
        day: 'numeric', month: 'short', year: 'numeric'
    });

    document.getElementById('cardName').textContent = name.toUpperCase();
    document.getElementById('cardCity').textContent = ` ${city}`;
    document.getElementById('cardDate').textContent = formatDate(today);
    document.getElementById('cardReturnDate').textContent = formatDate(returnDate);
}

// ===== СКАЧИВАНИЕ КАРТОЧКИ В PNG =====
downloadBtn.addEventListener('click', async () => {
    const card = document.getElementById('travelerCard');
    try {
        const canvas = await html2canvas(card, {
            backgroundColor: '#1a0f3d',
            scale: 2,
            useCORS: true,
            logging: false
        });
        
    
        const pngUrl = canvas.toDataURL('image/png');
        

        const link = document.createElement('a');
        link.download = 'studvesna-traveler-card.png';
        link.href = pngUrl;
        link.click();
        
        alert('Карточка сохранена в формате PNG!');
    } catch (e) {
        console.error('Ошибка:', e);
        alert('Не удалось создать карточку');
    }
});