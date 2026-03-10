function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function hsl(h, s, l, a = 1) {
  return `hsla(${h} ${s}% ${l}% / ${a})`;
}

function drawFace(canvas, seed) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const rand = mulberry32(seed);
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // Background
  const hueA = Math.floor(rand() * 360);
  const hueB = (hueA + 220 + Math.floor(rand() * 60)) % 360;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, hsl(hueA, 90, 58, 0.85));
  grad.addColorStop(1, hsl(hueB, 90, 55, 0.75));
  ctx.fillStyle = grad;
  roundRect(ctx, 10, 10, w - 20, h - 20, 28);
  ctx.fill();

  // Subtle noise dots
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = "white";
  for (let i = 0; i < 140; i++) {
    const x = 16 + rand() * (w - 32);
    const y = 16 + rand() * (h - 32);
    const r = 0.8 + rand() * 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Face base
  const skinHue = clamp(20 + Math.floor(rand() * 30), 15, 50);
  const skin = hsl(skinHue, 55, 72);
  const shadow = hsl(skinHue, 50, 62, 0.55);

  const cx = w / 2;
  const cy = h / 2 + 8;
  const faceW = 170 + rand() * 20;
  const faceH = 190 + rand() * 18;
  const jaw = 34 + rand() * 14;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rand() - 0.5) * 0.08);

  // Drop shadow
  ctx.beginPath();
  ctx.ellipse(8, 10, faceW / 2, faceH / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fill();

  // Head shape
  ctx.beginPath();
  ctx.moveTo(0, -faceH / 2);
  ctx.bezierCurveTo(faceW / 2, -faceH / 2 + 22, faceW / 2, faceH / 2 - jaw, 0, faceH / 2);
  ctx.bezierCurveTo(-faceW / 2, faceH / 2 - jaw, -faceW / 2, -faceH / 2 + 22, 0, -faceH / 2);
  ctx.closePath();
  ctx.fillStyle = skin;
  ctx.fill();

  // Cheeks highlight
  const cheekGrad = ctx.createRadialGradient(-40, 10, 10, -40, 10, 70);
  cheekGrad.addColorStop(0, hsl(skinHue, 70, 82, 0.9));
  cheekGrad.addColorStop(1, hsl(skinHue, 70, 82, 0));
  ctx.fillStyle = cheekGrad;
  ctx.beginPath();
  ctx.ellipse(-42, 28, 46, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  const cheekGrad2 = ctx.createRadialGradient(40, 10, 10, 40, 10, 70);
  cheekGrad2.addColorStop(0, hsl(skinHue, 70, 82, 0.85));
  cheekGrad2.addColorStop(1, hsl(skinHue, 70, 82, 0));
  ctx.fillStyle = cheekGrad2;
  ctx.beginPath();
  ctx.ellipse(42, 28, 46, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  const hairHue = (hueB + 180 + Math.floor(rand() * 35)) % 360;
  const hair = hsl(hairHue, 35, 18);
  const hair2 = hsl(hairHue, 40, 12);
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.moveTo(-faceW / 2 + 8, -faceH / 2 + 34);
  ctx.bezierCurveTo(-faceW / 4, -faceH / 2 - 18, faceW / 4, -faceH / 2 - 16, faceW / 2 - 10, -faceH / 2 + 42);
  ctx.bezierCurveTo(faceW / 2 - 8, -faceH / 2 + 6, faceW / 4, -faceH / 2 + 0, 0, -faceH / 2 + 18);
  ctx.bezierCurveTo(-faceW / 3, -faceH / 2 + 6, -faceW / 2 + 12, -faceH / 2 + 8, -faceW / 2 + 8, -faceH / 2 + 34);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.25;
  ctx.fillStyle = hair2;
  for (let i = 0; i < 7; i++) {
    const sx = -60 + rand() * 120;
    const sy = -78 + rand() * 28;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 22 + rand() * 24, 10 + rand() * 10, (rand() - 0.5) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Eyes
  const eyeY = -10 + rand() * 10;
  const eyeX = 42 + rand() * 6;
  const eyeW = 22 + rand() * 6;
  const eyeH = 14 + rand() * 4;
  const pupil = hsl((hairHue + 10) % 360, 35, 20);

  drawEye(ctx, -eyeX, eyeY, eyeW, eyeH, pupil, rand);
  drawEye(ctx, eyeX, eyeY, eyeW, eyeH, pupil, rand);

  // Brows
  ctx.strokeStyle = hsl(hairHue, 30, 16);
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  const browY = eyeY - 22 + rand() * 6;
  const browTilt = (rand() - 0.5) * 0.5;
  strokeBrow(ctx, -eyeX, browY, 42, browTilt);
  strokeBrow(ctx, eyeX, browY, 42, -browTilt);

  // Nose
  ctx.strokeStyle = shadow;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.quadraticCurveTo(10, 24, -2, 32);
  ctx.stroke();

  // Mouth
  const mood = rand(); // 0..1
  const mouthY = 62 + rand() * 10;
  const mouthW = 58 + rand() * 14;
  ctx.lineWidth = 6;
  ctx.strokeStyle = hsl(350, 35, 38, 0.9);
  ctx.beginPath();
  const smile = (mood - 0.5) * 22; // negative=frown, positive=smile
  ctx.moveTo(-mouthW / 2, mouthY);
  ctx.quadraticCurveTo(0, mouthY + smile, mouthW / 2, mouthY);
  ctx.stroke();

  // Cute blush
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = hsl(350, 80, 62);
  ctx.beginPath();
  ctx.ellipse(-64, 34, 22, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(64, 34, 22, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();

  // Border shine
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  roundRect(ctx, 10, 10, w - 20, h - 20, 28);
  ctx.stroke();

  // Signature dot
  ctx.fillStyle = hsl(hueA, 90, 60, 0.9);
  ctx.beginPath();
  ctx.arc(w - 34, 34, 6, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawEye(ctx, x, y, w, h, pupilColor, rand) {
  // white
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();

  // iris
  ctx.fillStyle = hsl(210 + rand() * 40, 45, 40, 0.55);
  ctx.beginPath();
  ctx.ellipse(x, y + 1, w * 0.55, h * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  // pupil
  ctx.fillStyle = pupilColor;
  ctx.beginPath();
  ctx.arc(x + (rand() - 0.5) * 2, y + 1, Math.max(3.2, h * 0.42), 0, Math.PI * 2);
  ctx.fill();

  // sparkle
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath();
  ctx.arc(x - 4, y - 4, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // eyelid
  ctx.strokeStyle = "rgba(20,25,45,0.65)";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - w * 0.9, y - 1);
  ctx.quadraticCurveTo(x, y - h * 1.05, x + w * 0.9, y - 1);
  ctx.stroke();
}

function strokeBrow(ctx, x, y, len, tilt) {
  ctx.beginPath();
  ctx.moveTo(x - len / 2, y + tilt * 8);
  ctx.quadraticCurveTo(x, y - 10 - tilt * 8, x + len / 2, y + tilt * 8);
  ctx.stroke();
}

function setToast(text) {
  const id = "toast";
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    Object.assign(el.style, {
      position: "fixed",
      left: "50%",
      bottom: "18px",
      transform: "translateX(-50%)",
      padding: "10px 12px",
      borderRadius: "999px",
      border: "1px solid rgba(255,255,255,.16)",
      background: "rgba(10,14,32,.72)",
      color: "rgba(234,240,255,.92)",
      backdropFilter: "blur(10px)",
      boxShadow: "0 18px 50px rgba(0,0,0,.35)",
      fontWeight: "700",
      letterSpacing: "-.01em",
      zIndex: 9999,
      opacity: "0",
      transition: "opacity .15s ease, transform .15s ease",
    });
    document.body.appendChild(el);
  }
  el.textContent = text;
  requestAnimationFrame(() => {
    el.style.opacity = "1";
    el.style.transform = "translateX(-50%) translateY(-2px)";
  });
  window.clearTimeout(setToast._t);
  setToast._t = window.setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(-50%) translateY(6px)";
  }, 1300);
}

function seedFromNow() {
  const t = Date.now();
  const r = (Math.random() * 1e9) | 0;
  return (t ^ r) >>> 0;
}

function formatContactText() {
  return [
    "임재현",
    "국립공주대학교 지리학과",
    "Email: 123@gmail.com",
    "Phone: 010-3905-0661",
  ].join("\n");
}

function init() {
  const canvas = document.getElementById("face");
  const regen = document.getElementById("regen");
  const copy = document.getElementById("copy");

  if (!(canvas instanceof HTMLCanvasElement)) return;

  let seed = seedFromNow();
  const render = () => drawFace(canvas, seed);
  render();

  regen?.addEventListener("click", () => {
    seed = seedFromNow();
    render();
    setToast("새 얼굴로 바꿨어요.");
  });

  copy?.addEventListener("click", async () => {
    const text = formatContactText();
    try {
      await navigator.clipboard.writeText(text);
      setToast("연락처를 복사했어요.");
    } catch {
      // Fallback
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      setToast("연락처를 복사했어요.");
    }
  });
}

document.addEventListener("DOMContentLoaded", init);

