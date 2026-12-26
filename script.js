const c = document.getElementById("c");
const ctx = c.getContext("2d");
const S = 20;
const W = 60;
const world = [];
const keys = {};
const types = ["gray", "peru", "khaki"];
let block = "gray";
let px = 5, py = 9, vy = 0, cam = 0;
let state = "start";
let score = 0, bestX = 5;
let best = Number(localStorage.getItem("best")) || 0;
let time = 0.1;
let night = 0;
const enemies = [];
const coins = [];
let spawnT = 0;
let hp = 3, hurtT = 0, face = 1, swingT = 0;
let level = 1, banner = 0;
let boss = null;
const audio = new AudioContext();
function beep(freq, len) {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = "square";
    o.frequency.value = freq;
    g.gainvalue = 0.05;
    o.connect(g);
    g.connect(audio.destination);
    o.start();
    o.stop();
}

const trees = [];
const clouds = [];
for (let i = 0; i < 8; i++) {
    clouds.push({ x: i * 8, y: 1 + (i % 3) * 1.5 });
}

function reset () {
    for (let y = 0; y < 15; y++) {
        world[y] = [];
        for (let x = 0; x < W; x++){
            let b = "skyblue";
            if (y == 10) b = "green";
            if (y > 10) b = "sienna";
            world[y][x] = b;
        }
    }
    const gap = Math.max(6, 14 - level * 2);
    for (let x = 14; x < W - 6; x += gap) {
        for (let i = 0; i < 2; i++) {
            world[10][x + i] = "skyblue";
            world[11][x + i] = "orangered";
        }
    }
    boss = null;
    if (level % 3 == 0) {
        boss = { x: 54, hp: 5, dir: -1 };
    }
            enemies.length = 0; spawnT = 0;
            coins.length = 0;
            for (let x = 8; x < W - 1; x += 4) {
                coins.push({
                    x: x + Math.floor(Math.random() * 3),
                    y: 8 + Math.floor(Math.random() * 2),
                    gem: Math.random() < 0.2
                });
            }
    px = 5; py = 9; vy = 0;
    score = 0; bestX = 5;
    time = 0.1;
    trees.length = 0;
    for (let x = 9; x < W - 2; x+= 7) {
        trees.push(x + Math.floor(Math.random() * 3));
    }
    hp = 3; hurtT = 0; swingT = 0;
}
function nextLevel() {
    const s = score, h = hp;
    level++;
    reset();
    score = s + 100;
    hp = h;
    banner = 120;
    beep(600, 0.4);
}
function text(msg, y, size) {
    ctx.fillStyle = "white";
    ctx.font = "bold " + size + "px Arial";
    ctx.textAlign = "center";
    ctx.fillText(msg, 200, y);
    ctx.textAlign = "left";
}

function draw() {
    cam = Math.max(0, Math.min(W - 20, px - 10));
    const first = Math.floor(cam);
    const g = ctx.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, "deepskyblue");
    g.addColorStop(1, "lightskyblue");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 400, 300);
    const a = time * 2 * Math.PI;
    const dark = Math.max(0, Math.min(0.7, -Math.sin(a) * 1.5));
    ctx.fillStyle = "gold";
    ctx.fillRect(188 - 170 * Math.cos(a), 230 - 200 * Math.sin(a), 24, 24);
    ctx.fillStyle = "lightgray";
    ctx.fillRect(188 + 170 * Math.cos(a), 230 + 200 * Math.sin(a), 24, 24);
    ctx.fillStyle = "rgba(255,255,255," + dark + ")";
    for (let i = 0; i < 30; i++) {
        ctx.fillRect((i * 97) % 400, (i * 53) % 150, 2, 2);
    }
    ctx.fillStyle = "white";
    for (const k of clouds) {
        const cx = (k.x - cam * 0.5) * S;
        ctx.fillRect(cx, k.y * S, 60, 16);
        ctx.fillRect(cx + 10, k.y * S - 10, 36, 14);
    
    }

    for (const t of trees) {
        const tx = (t - cam) * S;
        ctx.fillStyle = "saddlebrown";
        ctx.fillRect(tx + 7, 7 * S, 6, 3 * S);
        ctx.fillStyle = "forestgreen";
        ctx.fillRect(tx - 10, 4 * S, 40, 60);
        ctx.fillRect(tx, 3 * S, 20, 20);

    }
    const fx = (W - 2 - cam) * S;
    ctx.fillStyle = "white";
    ctx.fillRect(fx, 6 * S, 3, 4 * S);
    ctx.fillStyle = "red";
    ctx.fillRect(fx + 3, 6 * S, 16, 12);
    for (let y = 0; y < 15; y++) {
        for (let x = first; x < Math.min(W, first + 22); x++) {
            const b = world[y][x];
            if (b == "skyblue") continue;
            const bx = Math.round((x - cam) * S);
            ctx.fillStyle = b;
            ctx.fillRect(bx, y * S, S + 1, S + 1);
            ctx.fillStyle = "rgba(255,255,255,0.2)";
            ctx.fillRect(bx, y * S, S + 1, 3);
            ctx.fillStyle = "rgba(0,0,0,0.2)";
            ctx.fillRect(bx, y * S + S - 2, S + 1, 3);
        }
    }
    for (const k of coins) {
        const kx = (k.x - cam) * S + 10;
        const ky = k.y * S + 10 + Math.sin(Date.now() / 200) * 2;
        ctx.fillStyle = k.gem ? "cyan" : "gold";
        ctx.beginPath();
        ctx.arc(kx, ky, k.gem ? 7 : 6, 0, 7);
        ctx.fill();
        ctx.strokeStyle = "black";
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    ctx.fillStyle = "red";
    ctx.fillRect((px - cam) * S + 3, py * S, 14, S);
    ctx.fillStyle = "white";
    ctx.fillRect((px - cam) * S + 5, py * S + 4, 4, 4);
    ctx.fillRect((px - cam) * S + 11, py * S + 4, 4, 4);
    for (const m of enemies) {
        const mx = (m.x - cam) * S;
        ctx.fillStyle = "darkgreen";
        ctx.fillRect(mx + 3, m.y * S, 14, S);
        ctx.fillStyle = "black";
        ctx.fillRect(mx + 5, m.y * S + 4, 4, 4);
        ctx.fillRect(mx + 11, m.y * S + 4, 4, 4);
    }
    if (boss) {
        const bx = (boss.x - cam) * S;
        ctx.fillStyle = "purple";
        ctx.fillRect(bx, 8 * S, 40, 40);
        ctx.fillStyle = "yellow";
        ctx.fillRect(bx + 7, 8 * S + 8, 8, 8);
        ctx.fillRect(bx + 25, 8 * S + 8, 8, 8);
        ctx.fillStyle = "red";
        ctx.fillRect(bx, 8 * S - 10, boss.hp * 8, 5);
    }
    ctx.fillStyle = "rgba(0,10,50," + night + ")";
    ctx.fillRect(0, 0, 400, 300);
    
    if (hurtT > 0 && hurtT % 10 < 5) {
        ctx.fillStyle = "white";
        ctx.fillRect((px - cam) * S + 3, py * S, 14, S);
    }
    if (swingT > 0) {
        const sx = (px - cam) * S + 10;
        ctx.strokeStyle = "silver";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx, py * S + 12);
        ctx.lineTo(sx + face * 34, py * S + swingT * 2 - 6);
        ctx.stroke();
    }
    
    ctx.font = "14px Arial";
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(4, 4, 96, 58);
    ctx.fillRect(292, 6, 100, 42);
    for (let i = 0; i < 3; i++) {
        ctx.fillStyle = types[i];
        ctx.fillRect(10 + i * 30, 10, 24, 24);
        ctx.lineWidth = 3;
        ctx.strokeStyle = block == types[i] ? "white" : "black";
        ctx.strokeRect(10 + i * 30, 10, 24, 24);
        ctx.fillStyle = "white";
        ctx.fillText(i + 1, 19 + i * 30, 48);
    }
    ctx.fillText("Score: " + score, 300, 20);
    ctx.fillText("Best: " + best, 300, 40);
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(292, 52, 100, 28);
    ctx.fillStyle = "red";
    ctx.font = "20px Arial";
    ctx.fillText("\u2665".repeat(hp), 298, 74);
    ctx.font = "14px Arial";
    ctx.fillStyle = "white";
    ctx.fillText("Level: " + level, 298, 96);
    if (banner > 0) text("LEVEL " + level, 130, 36);
    if (state != "play") {
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.fillRect(0, 0, 400,300);
    }
    if (state == "start") {
        text("MINECRAFT GAME", 110, 36);
        text("Arrows: walk and jump", 150, 16);
        text("1 2 3: pick block. Click: build", 175, 16);
        text("Right-click: break", 195, 16);
        text("Press ENTER to start", 250,20);
        }
    
    if (state == "over") {
        text("GAME OVER", 110, 36);
        text("You didn't survive!", 150, 18);
        text("Score: " + score + " Best: " + best, 185, 18);
        text("Press Enter to play again", 250, 20);
        }
    }
    function solid(x, y) {
        if (x < 0 || x > W - 1 || y > 14) return true;
        return y >= 0 && world[y][x] != "skyblue";
    }

    function hit(x, y) {
        return solid(Math.floor(x + 0.15), Math.floor(y))
        || solid(Math.floor(x + 0.85), Math.floor(y))
        || solid(Math.floor(x + 0.85), Math.floor(y + 0.99))
        || solid(Math.floor(x + 0.15), Math.floor(y + 0.99));
    }

    document.onkeydown = e => {
        if (e.key.startsWith("Arrow") || e.key == " ") e.preventDefault();
        keys[e.key] = true;
        audio.resume();
        if (e.key == "Enter" && state != "play") {
            level = 1;
            reset();
            banner = 120;
            state = "play"
        }
        if (e.key == "1") block = "gray";
        if (e.key == "2") block = "peru";
        if (e.key == "3") block = "khaki";
        if (e.key == " " && state == "play" && swingT == 0) {
            swingT = 12;
            beep(300, 0.08);
        if (boss) {
            const d = (boss.x + 0.5 - px) * face;
            if (d > -1 && d < 2.8) boss.hp--;
            if (boss.hp <= 0) {
                boss = null;
                score += 100;
            }
        }
            for (let i = enemies.length - 1; i >= 0; i--) {
                const m = enemies[i];
                const d = (m.x - px) * face;
                if (d > -0.3 && d < 2 && Math.abs(m.y - py) < 1) {
                    enemies.splice(i, 1);
                    score += 5;
                }
            }
        }

    };
    document.onkeyup = e => keys[e.key] = false;

    function over() {
        state = "over";
        if (score > best) {
            best = score;
            localStorage.setItem("best", best);
        }
    }
    function moveEnemies(){
        if (state != "play") return;
        for (const m of enemies) {
           const sp = Math.min(0.07, 0.025 + level * 0.005);
           const dir = px > m.x ? sp : -sp;
           if (!hit(m.x + dir, m.y)) m.x += dir;
            else if (hit(m.x, m.y + 0.05)) m.vy = -0.32;
            m.vy = Math.min(m.vy + 0.03, 0.5);
            if (hit(m.x, m.y + m.vy)) {
                if (m.vy > 0) m.y = Math.floor(m.y + m.vy + 0.99) -1;
                m.vy = 0;
            } else {
                m.y += m.vy;
            }
            if (hurtT <= 0 && Math.abs(m.x - px) < 0.7
                && Math.abs(m.y - py) < 0.9) {
                    hp--;
                    hurtT = 90;
                    beep(120, 0.3);
                    if (hp <= 0) {
                        over()
                        return;
                    }
                    vy = -0.25;
                }
        }
    }
    function loop() {
        if (state == "play") {
            time = (time + 0.0002) % 1;
            night = Math.max(0, Math.min(0.75, -Math.sin(time * Math.PI * 2) * 1.5));
            if (keys.ArrowLeft && !hit(px - 0.1, py)) px -= 0.1;
            if (keys.ArrowRight && !hit(px + 0.1, py)) px += 0.1;
            if (keys.ArrowUp && hit(px, py + 0.05)) vy = -0.32;
            vy = Math.min(vy + 0.03, 0.5);
            if (hit(px, py + vy)) {
                if (vy > 0) py = Math.floor(py + vy + 0.99) - 1;
                vy = 0;
            } else {
                py += vy;
            }
            if (Math.floor(px) > bestX) {
                bestX = Math.floor(px);
                score++;
            }
            if (hit(px - 0.4, py) && hit(px + 0.4, py)
                && hit(px,py - 1) && hit(px, py + 0.05)) over();
            let x = Math.floor(px + 0.5);
    if (py >= 9.9 && world[11][x] == "orangered") {
        while (world[11][x - 1] == "orangered") x--;
        px = x - 2;
        py = 9;
        vy = 0;
        hp--;
        hurtT = 90;
        if (hp <= 0) over();
        if (boss && state == "play") {
            boss.x += boss.dir * 0.03;
            if (boss.x < 52) boss.dir = 1;
            if (boss.x > 56) boss.dir = -1;
            if (hurtT <= 0 && py > 7.2
            && px > boss.x - 0.7
            && px < boss.x + 1.7) {
                hp--;
                hurtT = 90;
                px = 48; py = 9; vy = 0;
                if (hp <= 0) over();

            }
            
        }
    }
            if (hurtT > 0) hurtT--;
            if (swingT > 0) swingT--;
            if (keys.ArrowLeft) face = -1;
            if (keys.ArrowRight) face = 1;
            spawnT++;
            const wait = Math.max(60, 270 - level * 30);
            if ((night > 0.4 || level > 1)
            && spawnT > wait
            && enemies.length < 3 + level) {
                spawnT = 0;
                const ex = Math.floor(px + (Math.random() < 0.5 ? -9 : 9));
                enemies.push({ x: Math.max(1, Math.min(W - 2, ex)), y: 2, vy: 0});
            }
            if (night < 0.1 && level == 1) {
                enemies.length = 0;
            }
            moveEnemies();
            for (let i = coins.length - 1; i >=0; i--) {
                const k = coins[i];
                if (Math.abs(px - k.x) < 0.7 && Math.abs(py - k.y) < 0.9) {
                    score += k.gem ? 50 : 10;
                if (k.gem && hp < 3) hp++;
                    beep(k.gem ? 120 : 800, 0.1);
                    coins.splice(i, 1);
                }
            }
            if (banner > 0) banner--;
            if (px > W - 3 && !boss) nextLevel();
        }
        for (const k of clouds) {
            k.x += 0.01;
            if (k.x > 66) k.x = -4;
        }
        draw();
        requestAnimationFrame(loop);
    }
    function edit(e, type) {
        e.preventDefault();
        if (state != "play") return;
        const fx = e.offsetX / S + cam, fy = e.offsetY / S;
        for (let i = 0; i < enemies.length; i++) {
            const m = enemies[i];
            if (type != "skyblue" && Math.abs(fx - m.x - 0.5) < 0.8
                && Math.abs(fy - m.y - 0.5) < 1 && Math.abs(px - m.x) < 3) {
                enemies.splice(i, 1);
                score +=5;
                return;
            }
        
        }
        const x = Math.floor(e.offsetX / S + cam);
        const y = Math.floor(e.offsetY / S);
        if (x < 0 || x >= W || y < 0 || y > 14) return;
        const old = world[y][x];
        world[y][x] = type;
        if (hit(px, py)) world[y][x] = old;
    }
    c.onclick = e => edit(e, block);
    c.oncontextmenu = e => edit(e, "skyblue");
    let breaking = false;
    const brk = document.getElementById("brk");
    brk.onclick = () => {
        breaking = !breaking;
        brk.textContent = "Break: " + (breaking ? "on" : "off");
    };
    c.onclick = e => edit(e, breaking ? "skyblue" : block);

    const btns = document.querySelectorAll("button[data-k]");
    for (const b of btns) {
        const k = b.dataset.k;
        b.onpointerdown = () => {
            audio.resume();
            document.onkeydown({ key: k, preventDefault() {} });
        };
        const up = () => keys[k] = false;
        b.onpointerup = up;
        b.onpointerleave = up;
        b.onpointercancel = up;

    }
    reset();
    loop();
