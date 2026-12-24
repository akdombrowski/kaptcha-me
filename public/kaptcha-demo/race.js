// Practice only. No full-app session, server challenge or proof of verification.
const karts = [...document.querySelectorAll(".kart")];
const promptText = document.getElementById("prompt");
const again = document.getElementById("again");
const motion = document.getElementById("motion");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let answer;
let finished;

function pause(paused) {
  document.body.classList.toggle("paused", paused);
  motion.title = paused ? "Resume motion" : "Pause motion";
  motion.setAttribute("aria-label", motion.title);
}

function startRound() {
  finished = false;
  again.hidden = true;
  motion.disabled = false;
  document.body.classList.remove("finished");
  promptText.textContent = "Pick the racer with no arrow on the flag.";
  answer = Math.floor(Math.random() * karts.length);
  karts.forEach((kart, index) => {
    const flag = index === answer ? "plain" : index < answer ? "down" : "up";
    const image = kart.querySelector("img");
    image.src = "/kaptcha-demo/" + flag + ".webp";
    image.alt =
      "Lane " +
      (index + 1) +
      ", " +
      (flag === "plain"
        ? "plain checkered flag"
        : "flag with an arrow pointing " + flag);
    kart.classList.remove("correct", "wrong");
    kart.disabled = false;
  });
}

karts.forEach((kart, index) => {
  kart.onclick = () => {
    if (finished) return;
    finished = true;
    document.body.classList.add("finished");
    motion.disabled = true;
    karts.forEach((button) => (button.disabled = true));
    karts[answer].classList.add("correct");
    if (index !== answer) kart.classList.add("wrong");
    promptText.textContent =
      index === answer
        ? "You got it! That’s the real me."
        : "Not quite. I was in lane " + (answer + 1) + ".";
    again.hidden = false;
    again.focus();
  };
});

again.onclick = () => {
  startRound();
  karts[0].focus();
};
document.getElementById("restart").onclick = startRound;
motion.onclick = () => pause(!document.body.classList.contains("paused"));
pause(reducedMotion.matches);
reducedMotion.addEventListener("change", (event) => pause(event.matches));
startRound();

if (window.parent !== window) {
  window.parent.postMessage("kaptcha-me:ready", "*");
}
