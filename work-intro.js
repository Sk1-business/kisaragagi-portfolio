(() => {
  const intro = document.querySelector(".work-intro");
  if (!intro) return;

  const keep = new Set([intro, document.querySelector(".work-frame")]);
  const locked = [];

  const lockPage = () => {
    document.body.querySelectorAll(":scope > *").forEach((el) => {
      if (keep.has(el) || el.tagName === "SCRIPT" || el.tagName === "STYLE") return;
      if (!el.inert) {
        el.inert = true;
        locked.push(el);
      }
    });
  };

  const unlockPage = () => {
    locked.forEach((el) => {
      el.inert = false;
    });
    locked.length = 0;
    document.body.classList.add("work-entered");
  };

  const hideIntro = () => {
    intro.hidden = true;
    intro.classList.add("is-gone");
    unlockPage();
  };

  lockPage();

  const enter = intro.querySelector(".work-enter");
  if (enter) enter.addEventListener("click", hideIntro);
})();
