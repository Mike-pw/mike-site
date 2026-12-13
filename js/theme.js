// Light/dark theme toggle.
// Loaded in <head> without defer so a saved choice applies before first paint
// (no theme flash). With no saved choice, CSS follows the system setting.
// The site works fully without this script; CSS hides the toggle button
// unless this script has added the "js" class to <html>.
(function () {
  var root = document.documentElement;
  var KEY = "theme";

  function saved() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }

  function current() {
    var choice = root.getAttribute("data-theme");
    if (choice) return choice;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  // Lets CSS show the toggle before first paint, so the header never shifts.
  root.classList.add("js");

  var initial = saved();
  if (initial === "light" || initial === "dark") {
    root.setAttribute("data-theme", initial);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var button = document.querySelector(".theme-toggle");
    if (!button) return;

    function label() {
      var next = current() === "dark" ? "light" : "dark";
      button.setAttribute("aria-label", "Switch to " + next + " theme");
    }

    label();

    button.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem(KEY, next);
      } catch (e) {
        /* storage blocked: the choice lasts for this page only */
      }
      label();
    });
  });
})();
