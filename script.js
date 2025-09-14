/* ---------- Elements ---------- */
const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const lcScoreEl = document.getElementById("lcScore");
const aleeyahScoreEl = document.getElementById("aleeyahScore");
const drawScoreEl = document.getElementById("drawScore");

const boardSizeSelect = document.getElementById("boardSizeSelect");
const modeSelect = document.getElementById("modeSelect");
const restartBtn = document.getElementById("restartBtn");
const randomBtn = document.getElementById("randomBtn");

let size = 4;                 // board size (4 or 5)
let winLen = 4;               // required in-a-row to win (4 for size 4, 5 for size 5)
let board = [];               // array of symbols ("X","O" or "")
let current = "X";            // current symbol
let players = { X: "LC", O: "Aleeyah" }; // mapping symbol -> player name
let scores = { LC: 0, Aleeyah: 0, draws: 0 };
let turnCount = 0;
let gameMode = "normal";      // normal / chaos / meme
let memeMode = false;         // meme sounds on if mode === 'meme'

/* ---------- Sounds (normal vs meme) ---------- */
const sounds = {
  normal: {
    click: "https://www.soundjay.com/buttons/button-16.mp3",
    turn: "https://www.soundjay.com/button/beep-07.mp3",
    win: "https://www.soundjay.com/human/cheering-01.mp3",
    draw: "https://www.soundjay.com/misc/sounds/fail-buzzer-01.mp3",
    restart: "https://www.soundjay.com/misc/sounds/woosh-02.mp3"
  },
  meme: {
    click: "https://www.myinstants.com/media/sounds/vine-boom.mp3",
    turn: "https://www.myinstants.com/media/sounds/movie_1.mp3",
    win: "https://www.myinstants.com/media/sounds/airhorn.mp3",
    draw: "https://www.myinstants.com/media/sounds/windows-error.mp3",
    restart: "https://www.myinstants.com/media/sounds/fart-meme-sound.mp3"
  }
};

function play(action) {
  try {
    const set = (gameMode === "meme") ? sounds.meme : sounds.normal;
    const src = set[action];
    if (!src) return;
    const a = new Audio(src);
    a.volume = 0.9;
    a.play();
  } catch (e) { /* ignore autoplay errors */ }
}

/* ---------- Setup / Create Board ---------- */
function setBoardSize(n) {
  size = n;
  winLen = (n === 4 ? 4 : 5);
  boardEl.classList.remove("grid-4","grid-5");
  boardEl.classList.add(n===4 ? "grid-4" : "grid-5");
  initGame();
}

function initGame() {
  board = Array(size*size).fill("");
  current = "X";
  players = { X: "LC", O: "Aleeyah" };
  turnCount = 0;
  renderBoard();
  updateStatus(`${players[current]} (${current}) starts`);
  stopConfetti();
}

/* ---------- Render Board with Player Images ---------- */
function renderBoard() {
  boardEl.innerHTML = "";
  board.forEach((val, idx) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = idx;

    if(val === "X") {
      const img = document.createElement("img");
      img.src = "https://scontent.fmnl17-4.fna.fbcdn.net/v/t39.30808-6/491526898_2371064813263157_7497834709705893129_n.jpg?_nc_cat=105&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeE-OQWcoVvXQ8RjWtzc723KEqAj6BXjnY8SoCPoFeOdjzfppckiEoJl_XezwQ5r4lBUjCDEGQkpXGW72k4lkkk0&_nc_ohc=svFQrdJT7O8Q7kNvwECtMJC&_nc_oc=AdkdzTZGFhhWEhVPcDsr8LdG4w5XqouUDUO-5Dw9uyi9ic2ZB_AWo0bE6U_QN5eQNPg&_nc_zt=23&_nc_ht=scontent.fmnl17-4.fna&_nc_gid=szazxiLfAM-y6tOJ5Gp1gQ&oh=00_AfYQwf_qaxZM3A_vBie9xQF7BGnhuo_wFl2YJqR1w_tVvA&oe=68CC569F";
      img.style.width = "70%";
      img.style.height = "70%";
      img.style.objectFit = "cover";
      cell.appendChild(img);
      cell.classList.add("x");
    } 
    else if(val === "O") {
      const img = document.createElement("img");
      img.src = "https://scontent.fmnl17-1.fna.fbcdn.net/v/t39.30808-6/485797538_2117351602015475_468538011832351701_n.jpg?_nc_cat=100&ccb=1-7&_nc_sid=cc71e4&_nc_eui2=AeEFmhNHoBuDn0dq0i0aGWGLgnqyHr0Z8MOCerIevRnww8YOVS-kO1eTv4NHkqT1EPSpamSBUJOzy0YM5-aRvl8Q&_nc_ohc=NedA7O0PU_8Q7kNvwE7L56c&_nc_oc=AdlGJtlZB5_THApLayFgYRHtg1xxXBHh7hv3CoSIrNqKYTRaUEdKZkGRIcRMigFWCk0&_nc_zt=23&_nc_ht=scontent.fmnl17-1.fna&_nc_gid=eYqnA7fO8JNTm2qoppJC_w&oh=00_AfYBSqCyKnczQ_AW710A9w1jmizrmULOSOXUpmcC9bdrbA&oe=68CC7371";
      img.style.width = "70%";
      img.style.height = "70%";
      img.style.objectFit = "cover";
      cell.appendChild(img);
      cell.classList.add("o");
    } 
    else if(val === "BLOCKED") { 
      cell.classList.add("disabled"); 
    }

    cell.addEventListener("click", onCellClick);
    boardEl.appendChild(cell);
  });
}

/* ---------- Event handlers ---------- */
function onCellClick(e) {
  const idx = +e.currentTarget.dataset.index;
  if (!gameActive() || board[idx] !== "" ) return;

  board[idx] = current;
  play("click");
  renderBoard();

  turnCount++;
  if (gameMode === "chaos") {
    if (turnCount % 3 === 0) randomBlackout();
    if (turnCount % 5 === 0) mirrorFlip();
    if (Math.random() < 0.15) swapIdentity();
  }

  const winLine = checkWinner(current);
  if (winLine) {
    handleWin(current, winLine);
    return;
  }

  if (board.every(cell => cell !== "" && cell !== "BLOCKED")) {
    handleDraw();
    return;
  }

  current = (current === "X") ? "O" : "X";
  updateStatus(`${players[current]}'s turn (${current})`);
  play("turn");
}

/* ---------- Game Logic ---------- */
function gameActive() {
  return !document.querySelectorAll(".cell.winning").length;
}

function checkWinner(symbol) {
  const N = size;
  const seq = (a,b) => a.every(i => board[i] === symbol);

  // rows
  for (let r=0; r<N; r++){
    for (let c=0; c<=N-winLen; c++){
      const line = Array.from({length:winLen}, (_,k)=> (r*N + (c+k)));
      if (seq(line)) return line;
    }
  }
  // cols
  for (let c=0; c<N; c++){
    for (let r=0; r<=N-winLen; r++){
      const line = Array.from({length:winLen}, (_,k)=> ((r+k)*N + c));
      if (seq(line)) return line;
    }
  }
  // diag down-right
  for (let r=0; r<=N-winLen; r++){
    for (let c=0; c<=N-winLen; c++){
      const line = Array.from({length:winLen}, (_,k)=> ((r+k)*N + (c+k)));
      if (seq(line)) return line;
    }
  }
  // diag up-right
  for (let r=winLen-1; r<N; r++){
    for (let c=0; c<=N-winLen; c++){
      const line = Array.from({length:winLen}, (_,k)=> ((r-k)*N + (c+k)));
      if (seq(line)) return line;
    }
  }
  return null;
}

function handleWin(symbol, winLine) {
  winLine.forEach(i => {
    const el = boardEl.children[i];
    if (el) el.classList.add("winning");
  });

  const winnerName = players[symbol];
  scores[winnerName] = (scores[winnerName] || 0) + 1;
  refreshScores();

  updateStatus(`🎉 ${winnerName} (${symbol}) wins!`);
  play("win");
  startConfetti();
}

function handleDraw() {
  scores.draws++;
  refreshScores();
  updateStatus("It's a draw! 🤝");
  play("draw");
  boardEl.classList.add("draw-shake");
  setTimeout(()=> boardEl.classList.remove("draw-shake"), 1100);
}

/* ---------- UI helpers ---------- */
function updateStatus(txt){ statusEl.textContent = txt; }
function refreshScores(){
  lcScoreEl.textContent = scores.LC || 0;
  aleeyahScoreEl.textContent = scores.Aleeyah || 0;
  drawScoreEl.textContent = scores.draws || 0;
}

/* ---------- Controls ---------- */
boardSizeSelect.addEventListener("change", e => {
  setBoardSize(parseInt(e.target.value,10));
});
modeSelect.addEventListener("change", e => {
  gameMode = e.target.value;
  document.body.className = gameMode === "meme" ? "meme" : (gameMode === "chaos" ? "chaos" : "normal");
  memeMode = (gameMode === "meme");
  initGame();
  play("restart");
});
restartBtn.addEventListener("click", ()=> { initGame(); play("restart"); });
randomBtn.addEventListener("click", ()=> {
  current = Math.random()>0.5 ? "X" : "O";
  updateStatus(`${players[current]} (${current}) starts (random)`); play("turn");
});

/* ---------- Chaos / Meme Effects ---------- */
function randomBlackout(){
  const cells = Array.from(boardEl.children);
  const available = cells.filter((c,i)=> !c.classList.contains("disabled") && board[i]==="");
  if (!available.length) return;
  const pick = available[Math.floor(Math.random()*available.length)];
  const idx = +pick.dataset.index;
  pick.classList.add("disabled");
  pick.style.background = "#070707";
  board[idx] = "BLOCKED";
  updateStatus("⚫ A cell was blocked!");
}

function mirrorFlip(){
  boardEl.style.transition = "transform 0.9s ease";
  boardEl.style.transform = "rotateY(180deg) rotateX(8deg)";
  setTimeout(()=> { boardEl.style.transform = ""; }, 1100);
  updateStatus("🌀 Mirror flip!");
}

function swapIdentity(){
  [players.X, players.O] = [players.O, players.X];
  document.querySelectorAll(".player .meta .role").forEach((el, i) => {
    el.textContent = (i===0) ? (players.X === "LC" ? "X" : "O") : (players.O === "LC" ? "X" : "O");
  });
  updateStatus("🔄 Identities swapped!");
}

/* ---------- Confetti ---------- */
let confettiRaf = null;
function startConfetti(){
  const boardRect = boardEl.getBoundingClientRect();
  const cx = boardRect.left + boardRect.width/2;
  const cy = boardRect.top + boardRect.height/2;
  let colors = gameMode==="normal"?["#fff","#ddd","#999","#000"]:gameMode==="chaos"?["#a7f3d0","#7fffd4","#0ff"]:["#ff3b30","#ff9500","#ffd60a","#30d158","#5ac8fa","#bf5af2"];
  let shapes = gameMode==="normal"?["rect","spark"]:gameMode==="chaos"?["spark","triangle"]:["rect","triangle","spark"];
  const duration = 1600;
  const end = Date.now() + duration;

  (function burst(){
    if (Date.now() > end) return;
    const count = 28;
    for (let i=0;i<count;i++){
      const p = document.createElement("div");
      p.className = "confetti " + shapes[Math.floor(Math.random()*shapes.length)];
      const color = colors[Math.floor(Math.random()*colors.length)];
      if (p.classList.contains("triangle")) {
        p.style.borderLeft = "6px solid transparent";
        p.style.borderRight = "6px solid transparent";
        p.style.borderBottom = `12px solid ${color}`;
        p.style.width = "0px"; p.style.height = "0px";
      } else {
        p.style.width = (Math.random()*10+6)+"px";
        p.style.height = (Math.random()*10+6)+"px";
        p.style.background = color;
      }
      p.style.left = cx + "px"; p.style.top = cy + "px"; p.style.opacity = 1;
      document.body.appendChild(p);
      const angle = Math.random()*Math.PI*2;
      const speed = (Math.random()*6 + 6)*(gameMode==="chaos"?1.1:1);
      const vx = Math.cos(angle)*speed;
      const vy = Math.sin(angle)*speed - (Math.random()*2);
      const rotate = Math.random()*720;
      p.style.transition = `transform ${0.9 + Math.random()*0.6}s cubic-bezier(.1,.7,.1,1), opacity 0.9s ease-out`;
      requestAnimationFrame(()=> { p.style.transform = `translate(${vx*18}px, ${vy*18}px) rotate(${rotate}deg)`; p.style.opacity = 0; });
      setTimeout(()=> { p.remove(); }, 1200 + Math.random()*400);
    }
    confettiRaf = requestAnimationFrame(burst);
  })();

  play("win");
}
function stopConfetti(){ document.querySelectorAll(".confetti").forEach(el => el.remove()); if (confettiRaf){ cancelAnimationFrame(confettiRaf); confettiRaf = null; } }

/* ---------- Init defaults ---------- */
setBoardSize(4);
modeSelect.value = "normal";
boardSizeSelect.value = "4";
initGame();
refreshScores();

/* ---------- Help Overlay ---------- */
const helpBtn = document.getElementById("helpBtn");
const helpOverlay = document.getElementById("helpOverlay");
const closeHelp = document.getElementById("closeHelp");

helpBtn.addEventListener("click", ()=> { helpOverlay.classList.remove("hidden"); });
closeHelp.addEventListener("click", ()=> { helpOverlay.classList.add("hidden"); });

initGame();

// ---------- Event Listeners ----------
boardSizeSelect.addEventListener("change", e=>setBoardSize(Number(e.target.value)));
modeSelect.addEventListener("change", e=>{
  document.body.className=e.target.value;
});
restartBtn.addEventListener("click", ()=>initGame());
