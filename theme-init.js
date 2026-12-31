(function () {
  var root = document.documentElement;
  try {
    var savedTheme = localStorage.getItem('ny2027-theme');
    var theme =
      savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'light';
    root.dataset.theme = theme;

    var savedLang = localStorage.getItem('ny2027-lang');
    var langs = navigator.languages || [navigator.language || 'vi'];
    var prefersVi = langs.some(function (l) {
      return typeof l === 'string' && l.toLowerCase().indexOf('vi') === 0;
    });
    var lang = savedLang === 'vi' || savedLang === 'en' ? savedLang : prefersVi ? 'vi' : 'en';
    root.lang = lang;
    root.dataset.lang = lang;

    var savedMotion = localStorage.getItem('ny2027-motion');
    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.dataset.motion =
      savedMotion === 'on' || savedMotion === 'off'
        ? savedMotion
        : prefersReduced
          ? 'off'
          : 'on';
  } catch (err) {
    root.dataset.theme = 'light';
    root.lang = 'en';
    root.dataset.lang = 'en';
    root.dataset.motion = 'off';
  }
})();
