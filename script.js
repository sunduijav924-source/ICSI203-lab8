
const ALPHABET = [
  "А","Б","В","Г","Д","Е","Ё","Ж","З","И","Й","К","Л","М","Н","О","Ө",
  "П","Р","С","Т","У","Ү","Ф","Х","Ц","Ч","Ш","Щ","Ъ","Ы","Ь","Э","Ю","Я"
];

const MAX_WRONG = 5;

const IMAGES = ["1.png","2.png","3.png","4.png","5.png","6.png"];

const QA = [
  { q: "Монгол улсын нийслэл хот?", a: "УЛААНБААТАР" },
  { q: "Өвөл хамгийн их ордог зүйл?", a: "ЦАС" },
  { q: "Монголын уламжлалт гэрийн дугуй хэсгийг юу гэдэг вэ?", a: "ТООНО" },
  { q: "Хүний хамгийн том эрхтэн?", a: "АРЬС" },
  { q: "Математикийн 3.14 тоог юу гэдэг вэ?", a: "ПИ" },
  { q: "Чингис хааны ууган хүү?", a: "Зүчи" },
  { q: "Говь нутагт түгээмэл амьтан?", a: "ТЭМЭЭ" },
  { q: "Монголын үндэсний наадам хэдэн сард болдог вэ? (Сар бич)", a: "ДОЛООДУГААР" },
  { q: "Өдрийн эсрэг утгатай үг?", a: "ШӨНӨ" },
  { q: "Нар мандах зүг?", a: "ЗҮҮН" },
  { q: "Монгол гэрийн хаалга ихэвчлэн аль зүг хардаг вэ?", a: "УРД" },
  { q: "Хамгийн том хөхтөн амьтан", a: "Халим" }
];

const $ = (id) => document.getElementById(id);

const hangmanImg   = $("hangmanImg");
const wrongCountEl = $("wrongCount");
const maxWrongEl   = $("maxWrong");
const statusEl     = $("status");
const questionEl   = $("question");
const wordEl       = $("word");
const alphabetEl   = $("alphabet");
const msgEl        = $("message");

const btnNew   = $("btnNew");
const btnReset = $("btnReset");
const btnPlay  = $("btnPlay");

const btnHint  = $("btnHint");
const hintBox  = $("hintBox");    
const nextLetterEl = $("nextLetter");

let answer = "";
let question = "";
let revealed = [];
let idx = 0;
let wrong = 0;
let ended = false;

let hintUsed = false;

// Play дарахаас өмнө тоглохгүй
let gameStarted = false;

// 5 асуултыг дараалж үхэлгүй дуусвал ялна
const TARGET_WINS = 5;
let winStreak = 0;

// Random асуулт давхцахгүй авч явах shuffle bag
let bag = [];

// ====== ТУСЛАХ ======
function normalize(text){
  return (text || "")
    .toUpperCase()
    .replace(/[^А-ЯЁӨҮ]/g, "");
}

function shuffle(arr){
  for(let i = arr.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function refillBag(){
  bag = shuffle([...QA]);
}

function pickRandomQA(){
  if(bag.length === 0) refillBag();
  const item = bag.pop();
  question = item.q;
  answer = normalize(item.a) || "МОНГОЛ";
}

function renderWord(){
  wordEl.textContent = revealed.join(" ");
}

function setMessage(type, text){
  msgEl.classList.remove("ok","no");
  if(type === "ok") msgEl.classList.add("ok");
  if(type === "no") msgEl.classList.add("no");
  msgEl.textContent = text || "";
}

function updateStats(){
  wrongCountEl.textContent = String(wrong);
  maxWrongEl.textContent = String(MAX_WRONG);
  hangmanImg.src = IMAGES[Math.min(wrong, MAX_WRONG)];
}

// Давтагддаг үсэг таахын тулд disable хийхгүй — зөвхөн түр өнгө
function flashButton(btn, cls){
  if(!btn) return;
  btn.classList.add(cls);
  setTimeout(() => btn.classList.remove(cls), 600);
}

function setEnded(stateText){
  ended = true;
  statusEl.textContent = stateText;

  [...alphabetEl.querySelectorAll("button")].forEach(b => b.disabled = true);
  btnHint.disabled = true;

  // round дуусахад дахин PLAY дарж дараагийн round-ийг эхлүүлнэ
  gameStarted = false;
  btnPlay.disabled = false;
  btnPlay.textContent = "▶ NEXT ROUND";
}

function createAlphabet(){
  alphabetEl.innerHTML = "";
  ALPHABET.forEach(letter => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = letter;
    b.dataset.letter = letter;
    b.disabled = !gameStarted; // 
    b.addEventListener("click", () => onGuess(letter, b));
    alphabetEl.appendChild(b);
  });
}

function roundResetUI(){
  revealed = Array.from(answer).map(() => "_");
  idx = 0;
  wrong = 0;
  ended = false;

  statusEl.textContent = `PLAY дарж эхлүүл (Дараалсан ялалт: ${winStreak}/${TARGET_WINS})`;
  questionEl.textContent = question;

  updateStats();
  createAlphabet();
  renderWord();
  setMessage("", "PLAY дарж эхлээд дараа нь үсгээ таагаарай.");

  // Hint reset
  hintUsed = false;
  btnHint.disabled = !gameStarted;
  hintBox.style.display = "none";
  nextLetterEl.textContent = "-";
}

function loadNewRound(){
  pickRandomQA();
  roundResetUI();
}

// ======Main======
function onGuess(letter, btn){
  if(!gameStarted || ended) return;

  const needed = answer[idx];
  if(!needed) return;

  if(letter === needed){
    revealed[idx] = needed;
    idx += 1;

    flashButton(btn, "good");
    setMessage("ok", "Зөв! Дараагийн үсэг рүү шилжлээ.");
    renderWord();

    if(idx >= answer.length){
      winStreak += 1;

      setEnded(`Round хожлоо! (${winStreak}/${TARGET_WINS})`);
      setMessage("ok", `✅ Зөв хариулт: ${answer}`);

      if(winStreak >= TARGET_WINS){
        statusEl.textContent = "🏆 ЯЛЛАА!";
        btnPlay.disabled = true;
        setMessage("ok", `🏆 Баяр хүргэе! Та ${TARGET_WINS} round дараалж үхэлгүй дуусгаж ЯЛЛАА!`);
        return;
      }
    }
  } else {
    wrong += 1;
    updateStats();

    flashButton(btn, "bad");

    if(wrong >= MAX_WRONG){
      winStreak = 0;

      revealed = answer.split("");
      renderWord();

      setEnded(`💀 Round дууслаа! (Дараалсан ялалт: ${winStreak}/${TARGET_WINS})`);
      setMessage("no", `💀 Та үхлээ! Зөв хариулт: ${answer}`);
    } else {
      setMessage("no", `Буруу! Үлдсэн боломж: ${MAX_WRONG - wrong}`);
    }
  }
}

// ====== PLAY ======
btnPlay.addEventListener("click", () => {
  if(ended){
    // 
    loadNewRound();
  }

  if(gameStarted) return;

  gameStarted = true;
  btnPlay.disabled = true;
  btnPlay.textContent = "▶ PLAYING...";

  statusEl.textContent = `Тоглож байна (Дараалсан ялалт: ${winStreak}/${TARGET_WINS})`;
  setMessage("ok", "Амжилт хүсье! Эхний үсгээс нь эхэл.");

  // товчнуудыг идэвхжүүлнэ
  [...alphabetEl.querySelectorAll("button")].forEach(b => b.disabled = false);
  btnHint.disabled = false;
});

// ====== NEW / RESET ======
btnNew.addEventListener("click", () => {
  winStreak = 0;
  refillBag();

  gameStarted = false;
  btnPlay.disabled = false;
  btnPlay.textContent = "▶ PLAY";

  loadNewRound();
});

btnReset.addEventListener("click", () => {
  // одоогийн асуултаа л дахин эхлүүлнэ (streak хэвээр)
  gameStarted = false;
  btnPlay.disabled = false;
  btnPlay.textContent = "▶ PLAY";

  roundResetUI();
});

// ====== HINT (1 удаа) ======
btnHint.addEventListener("click", () => {
  if(!gameStarted || hintUsed || ended) return;

  hintUsed = true;
  btnHint.disabled = true;

  const next = answer[idx];
  if(!next) return;

  nextLetterEl.textContent = next;
  hintBox.style.display = "block";

  setTimeout(() => {
    hintBox.style.display = "none";
  }, 3000);
});

// ====== KEYBOARD ======
window.addEventListener("keydown", (e) => {
  if(!gameStarted || ended) return;

  const key = (e.key || "").toUpperCase();
  if(!ALPHABET.includes(key)) return;

  const btn = alphabetEl.querySelector(`button[data-letter="${key}"]`);
  if(!btn) return;
  onGuess(key, btn);
});

// ====== ЭХЛЭЛ ======
refillBag();
loadNewRound();
