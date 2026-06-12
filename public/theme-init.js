(function () {
  try {
    var t = localStorage.getItem("colabsphere-theme");
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (
      t === "dark" ||
      !t || // default to dark when no stored preference
      (t === "system" && prefersDark)
    ) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  } catch (e) {
    // ignore — storage may be blocked (private browsing)
  }
})();
