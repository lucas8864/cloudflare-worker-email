// Apply saved appearance before first paint to avoid theme flash.
    try {
      var a = JSON.parse(localStorage.getItem("appearance") || "{}");
      var r = document.documentElement;
      if (a.theme) r.dataset.theme = a.theme;
      if (a.background) r.dataset.bg = a.background;
      if (a.density) r.dataset.density = a.density;
      if (a.font) r.dataset.font = a.font;
      if (a.sidebar) r.dataset.sidebar = a.sidebar;
      if (a.accent) { r.style.setProperty("--accent", a.accent); }
      if (a.bgImage) r.style.setProperty("--bg-image", 'url("' + a.bgImage.replace(/"/g, "") + '")');
      if (a.bgDim != null) r.style.setProperty("--bg-dim", a.bgDim);
    } catch (e) {}
