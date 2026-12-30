//*
前台邏輯（index.html 專用）
*//v2
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbvdFLfihjZYvWDr-2wuhfWUkaMBy07VyBGn8zsPS63DHdMRczWs2Rd720SETZhPjXym6w/exec';
const DEFAULT_SETTINGS = {
    title: "寫給我的年末信箱",
    description: "去年也有玩 今年進階一下 嘻嘻",
    questions: [
        "2026我們一起經歷過最難忘/有趣的事是什麼？",
        "如果用三個詞形容今年的我，你會怎麼說？",
        "明年希望我們可以一起完成什麼事情？"
    ]
};

let siteSettings = JSON.parse(localStorage.getItem('siteSettings')) || DEFAULT_SETTINGS;
let letters = JSON.parse(localStorage.getItem('siteLetters')) || [];

const anonymousToggle = document.getElementById('anonymous-toggle');
const anonymousLabel = document.getElementById('anonymous-label');
const nameGroup = document.getElementById('name-group');
const senderNameInput = document.getElementById('sender-name');
const letterForm = document.getElementById('letter-form');
const successMessage = document.getElementById('success-message');

function renderFrontend() {
    // document.getElementById('display-title').textContent = siteSettings.title;
    // document.getElementById('display-desc').textContent = siteSettings.description;
    const qContainer = document.getElementById('dynamic-questions-container');
    qContainer.innerHTML = '';

    siteSettings.questions.forEach((q, index) => {
        const div = document.createElement('div');
        div.className = 'form-group';
        div.innerHTML = `
            <label for="q-${index}">${q}</label>
            <input type="text" id="q-${index}" class="dynamic-answer" data-question="${q}" placeholder="寫下你的想法...（選填）">
        `;
        qContainer.appendChild(div);
    });
}

anonymousToggle.addEventListener('change', (e) => {
    if (e.target.checked) {
        anonymousLabel.textContent = "我想匿名（怪盜基德）";
        nameGroup.classList.add('hidden');
        senderNameInput.required = false;
        senderNameInput.value = '';
    } else {
        anonymousLabel.textContent = "我想署名（偷心盜賊）";
        nameGroup.classList.remove('hidden');
        senderNameInput.required = true;
    }
});

letterForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const isAnon = anonymousToggle.checked;
  const name = isAnon ? '匿名者' : senderNameInput.value.trim();
  const content = document.getElementById('letter-content').value.trim();

  const answers = [];
  document.querySelectorAll('.dynamic-answer').forEach((input) => {
    if (input.value.trim() !== '') {
      answers.push({
        question: input.dataset.question,
        answer: input.value.trim()
      });
    }
  });

  const newLetter = {
    id: Date.now(),
    date: new Date().toLocaleString('zh-TW'),
    name: name,
    answers: answers,
    content: content
  };

  letters.unshift(newLetter);
  localStorage.setItem('siteLetters', JSON.stringify(letters));

  const payload = {
    isAnonymous: isAnon,
    senderName: isAnon ? '' : name,
    answersText: answers.map((item) => `${item.question}：${item.answer}`).join(' / '),
    content: content,
    source: window.location.hostname || 'local'
  };

  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.error('送出到 Google 試算表失敗：', err);
  }

  letterForm.reset();
  if (successMessage) successMessage.classList.remove('hidden');
});


document.getElementById('write-another-btn').addEventListener('click', () => {
    letterForm.reset();
    nameGroup.classList.remove('hidden');
    senderNameInput.required = true;
    anonymousLabel.textContent = "我想署名（偷心盜賊）";
    successMessage.classList.add('hidden');
    letterForm.classList.remove('hidden');
});

// 背景粒子特效
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.8 + 0.5;
        this.speedY = Math.random() * 0.3 + 0.1;
        this.opacity = Math.random() * 0.5 + 0.1;
    }
    update() {
        this.y -= this.speedY;
        if (this.y < 0) {
            this.y = canvas.height;
            this.x = Math.random() * canvas.width;
        }
    }
    draw() {
        ctx.fillStyle = `rgba(232, 232, 232, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

for (let i = 0; i < 60; i++) {
    particles.push(new Particle());
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animate);
}

renderFrontend();
animate();
