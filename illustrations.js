/* 剪影长卷插画：纯 SVG 手绘，无外部图片依赖 */
(function (global) {
  "use strict";

  var W = 1200, H = 270;

  function ridge(baseY, pts) {
    var d = "M0," + H + " L0," + baseY;
    for (var i = 0; i < pts.length; i++) d += " L" + pts[i][0] + "," + pts[i][1];
    d += " L" + W + "," + baseY + " L" + W + "," + H + " Z";
    return d;
  }

  function tower(x, baseY, s, c) {
    // 三层塔：塔顶 + 层檐 + 塔身
    var w = 26 * s, h = 16 * s, out = "";
    for (var i = 0; i < 3; i++) {
      var y = baseY - i * h * 1.35;
      out += '<polygon points="' + (x - w / 1.5) + "," + y + " " + (x + w / 1.5) + "," + y + " " + x + "," + (y - h) + '" fill="' + c + '"/>';
      out += '<rect x="' + (x - w / 2.6) + '" y="' + y + '" width="' + (w / 1.3) + '" height="' + (h * 0.42) + '" fill="' + c + '"/>';
    }
    out += '<rect x="' + (x - w / 8) + '" y="' + (baseY - h * 0.2) + '" width="' + (w / 4) + '" height="' + (h * 0.2) + '" fill="' + c + '"/>';
    return out;
  }

  function gate(x, baseY, s, c) {
    var w = 92 * s, h = 40 * s;
    return '<rect x="' + (x - w / 2) + '" y="' + (baseY - h) + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>' +
      '<polygon points="' + (x - w / 1.55) + "," + (baseY - h) + " " + (x + w / 1.55) + "," + (baseY - h) + " " + x + "," + (baseY - h - 20 * s) + '" fill="' + c + '"/>' +
      '<rect x="' + (x - 10 * s) + '" y="' + (baseY - 24 * s) + '" width="' + 20 * s + '" height="' + 24 * s + '" fill="#000" opacity=".18"/>';
  }

  function wall(x1, x2, y1, y2, s, c) {
    var teeth = "", n = 16, i, t;
    for (i = 0; i <= n; i++) {
      t = i / n;
      var x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      teeth += '<rect x="' + (x - 4 * s) + '" y="' + (y - 10 * s) + '" width="' + 8 * s + '" height="' + 10 * s + '" fill="' + c + '"/>';
    }
    return '<polygon points="' + x1 + "," + y1 + " " + x2 + "," + y2 + " " + x2 + "," + (y2 + 26 * s) + " " + x1 + "," + (y1 + 26 * s) + '" fill="' + c + '"/>' + teeth;
  }

  function sail(x, baseY, s, c) {
    return '<polygon points="' + (x - 34 * s) + "," + baseY + " " + (x + 34 * s) + "," + baseY + " " + (x + 22 * s) + "," + (baseY + 12 * s) + " " + (x - 22 * s) + "," + (baseY + 12 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + (x - 2 * s) + "," + (baseY - 2 * s) + " " + (x - 2 * s) + "," + (baseY - 54 * s) + " " + (x - 26 * s) + "," + (baseY - 6 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + (x + 4 * s) + "," + (baseY - 2 * s) + " " + (x + 4 * s) + "," + (baseY - 46 * s) + " " + (x + 24 * s) + "," + (baseY - 8 * s) + '" fill="' + c + '"/>';
  }

  function steamship(x, baseY, s, c) {
    var smoke = "";
    for (var i = 0; i < 4; i++) {
      smoke += '<circle cx="' + (x + 6 * s + i * 13 * s) + '" cy="' + (baseY - 66 * s - i * 9 * s) + '" r="' + (7 + i * 2.4) * s + '" fill="' + c + '" opacity="' + (0.5 - i * 0.1) + '"/>';
    }
    return '<polygon points="' + (x - 60 * s) + "," + baseY + " " + (x + 62 * s) + "," + baseY + " " + (x + 48 * s) + "," + (baseY + 15 * s) + " " + (x - 48 * s) + "," + (baseY + 15 * s) + '" fill="' + c + '"/>' +
      '<rect x="' + (x - 26 * s) + '" y="' + (baseY - 26 * s) + '" width="' + 52 * s + '" height="' + 26 * s + '" fill="' + c + '"/>' +
      '<rect x="' + (x - 2 * s) + '" y="' + (baseY - 62 * s) + '" width="' + 10 * s + '" height="' + 38 * s + '" fill="' + c + '"/>' + smoke;
  }

  function lighthouse(x, baseY, s, c) {
    return '<polygon points="' + (x - 12 * s) + "," + baseY + " " + (x + 12 * s) + "," + baseY + " " + (x + 7 * s) + "," + (baseY - 62 * s) + " " + (x - 7 * s) + "," + (baseY - 62 * s) + '" fill="' + c + '"/>' +
      '<rect x="' + (x - 9 * s) + '" y="' + (baseY - 74 * s) + '" width="' + 18 * s + '" height="' + 12 * s + '" rx="2" fill="' + c + '"/>' +
      '<polygon points="' + (x + 9 * s) + "," + (baseY - 70 * s) + " " + (x + 90 * s) + "," + (baseY - 92 * s) + " " + (x + 90 * s) + "," + (baseY - 56 * s) + '" fill="' + c + '" opacity=".28"/>';
  }

  function locomotive(x, baseY, s, c) {
    var wheels = "";
    for (var i = 0; i < 3; i++) wheels += '<circle cx="' + (x - 30 * s + i * 22 * s) + '" cy="' + baseY + '" r="' + 9 * s + '" fill="' + c + '"/>';
    return '<rect x="' + (x - 46 * s) + '" y="' + (baseY - 34 * s) + '" width="' + 62 * s + '" height="' + 30 * s + '" rx="4" fill="' + c + '"/>' +
      '<rect x="' + (x + 12 * s) + '" y="' + (baseY - 50 * s) + '" width="' + 26 * s + '" height="' + 46 * s + '" rx="3" fill="' + c + '"/>' +
      '<rect x="' + (x + 18 * s) + '" y="' + (baseY - 62 * s) + '" width="' + 9 * s + '" height="' + 14 * s + '" fill="' + c + '"/>' +
      '<circle cx="' + (x + 40 * s) + '" cy="' + (baseY - 72 * s) + '" r="' + 7 * s + '" fill="' + c + '" opacity=".45"/>' +
      '<circle cx="' + (x + 54 * s) + '" cy="' + (baseY - 84 * s) + '" r="' + 9 * s + '" fill="' + c + '" opacity=".3"/>' + wheels;
  }

  function factory(x, baseY, s, c) {
    var smoke = "";
    for (var i = 0; i < 3; i++) smoke += '<circle cx="' + (x + 4 * s + i * 12 * s) + '" cy="' + (baseY - 96 * s - i * 11 * s) + '" r="' + (8 + i * 2.6) * s + '" fill="' + c + '" opacity="' + (0.45 - i * 0.12) + '"/>';
    return '<rect x="' + (x - 68 * s) + '" y="' + (baseY - 46 * s) + '" width="' + 70 * s + '" height="' + 46 * s + '" fill="' + c + '"/>' +
      '<rect x="' + (x - 2 * s) + '" y="' + (baseY - 84 * s) + '" width="' + 14 * s + '" height="' + 84 * s + '" fill="' + c + '"/>' + smoke +
      '<polygon points="' + (x + 12 * s) + "," + baseY + " " + (x + 74 * s) + "," + baseY + " " + (x + 62 * s) + "," + (baseY - 30 * s) + " " + (x + 24 * s) + "," + (baseY - 30 * s) + '" fill="' + c + '" opacity=".75"/>';
  }

  function bridge(x, baseY, s, c) {
    var out = '<rect x="' + (x - 96 * s) + '" y="' + (baseY - 36 * s) + '" width="' + 192 * s + '" height="' + 7 * s + '" fill="' + c + '"/>';
    for (var i = 0; i < 3; i++) {
      out += '<path d="M' + (x - 96 * s + i * 64 * s) + "," + (baseY - 29 * s) + " Q" + (x - 64 * s + i * 64 * s) + "," + (baseY + 4 * s) + " " + (x - 32 * s + i * 64 * s) + "," + (baseY - 29 * s) + '" fill="none" stroke="' + c + '" stroke-width="' + 5 * s + '"/>';
    }
    return out;
  }

  function highspeed(x, baseY, s, c) {
    return '<path d="M' + (x - 110 * s) + "," + baseY + " L" + (x - 96 * s) + "," + (baseY - 26 * s) + " L" + (x + 62 * s) + "," + (baseY - 26 * s) + " Q" + (x + 96 * s) + "," + (baseY - 26 * s) + " " + (x + 104 * s) + "," + baseY + ' Z" fill="' + c + '"/>' +
      '<rect x="' + (x - 74 * s) + '" y="' + (baseY - 20 * s) + '" width="' + 100 * s + '" height="' + 7 * s + '" fill="#fff" opacity=".55"/>';
  }

  function columns(x, baseY, s, c) {
    var out = '<polygon points="' + (x - 76 * s) + "," + (baseY - 62 * s) + " " + (x + 76 * s) + "," + (baseY - 62 * s) + " " + x + "," + (baseY - 92 * s) + '" fill="' + c + '"/>' +
      '<rect x="' + (x - 76 * s) + '" y="' + (baseY - 62 * s) + '" width="' + 152 * s + '" height="' + 6 * s + '" fill="' + c + '"/>';
    for (var i = 0; i < 5; i++) out += '<rect x="' + (x - 66 * s + i * 30 * s) + '" y="' + (baseY - 56 * s) + '" width="' + 12 * s + '" height="' + 56 * s + '" fill="' + c + '"/>';
    return out + '<rect x="' + (x - 80 * s) + '" y="' + (baseY - 4 * s) + '" width="' + 160 * s + '" height="' + 6 * s + '" fill="' + c + '"/>';
  }

  function pyramid(x, baseY, s, c) {
    return '<polygon points="' + (x - 70 * s) + "," + baseY + " " + (x + 70 * s) + "," + baseY + " " + x + "," + (baseY - 96 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + (x + 52 * s) + "," + baseY + " " + (x + 108 * s) + "," + baseY + " " + (x + 80 * s) + "," + (baseY - 52 * s) + '" fill="' + c + '" opacity=".72"/>';
  }

  function aqueduct(x, baseY, s, c) {
    var out = '<rect x="' + (x - 100 * s) + '" y="' + (baseY - 56 * s) + '" width="' + 200 * s + '" height="' + 9 * s + '" fill="' + c + '"/>';
    for (var i = 0; i < 3; i++) {
      out += '<path d="M' + (x - 100 * s + i * 66 * s) + "," + (baseY - 47 * s) + " L" + (x - 100 * s + i * 66 * s) + "," + (baseY - 20 * s) + " Q" + (x - 67 * s + i * 66 * s) + "," + (baseY + 8 * s) + " " + (x - 34 * s + i * 66 * s) + "," + (baseY - 20 * s) + " L" + (x - 34 * s + i * 66 * s) + "," + (baseY - 47 * s) + '" fill="none" stroke="' + c + '" stroke-width="' + 4 * s + '"/>';
    }
    return out;
  }

  function globe(x, y, r, c) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="3"/>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r * 0.42 + '" ry="' + r + '" fill="none" stroke="' + c + '" stroke-width="2" opacity=".7"/>' +
      '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + r * 0.36 + '" fill="none" stroke="' + c + '" stroke-width="2" opacity=".7"/>' +
      '<line x1="' + (x - r) + '" y1="' + y + '" x2="' + (x + r) + '" y2="' + y + '" stroke="' + c + '" stroke-width="2" opacity=".55"/>';
  }

  function plane(x, y, s, c) {
    return '<path d="M' + x + "," + y + " L" + (x + 46 * s) + "," + (y + 10 * s) + " L" + (x + 52 * s) + "," + (y + 2 * s) + " L" + (x + 20 * s) + "," + (y - 12 * s) + " L" + (x + 8 * s) + "," + (y - 30 * s) + " L" + (x + 2 * s) + "," + (y - 28 * s) + " L" + (x + 4 * s) + "," + (y - 10 * s) + " L" + (x - 8 * s) + "," + (y - 3 * s) + ' Z" fill="' + c + '"/>';
  }

  function rocket(x, baseY, s, c) {
    return '<path d="M' + x + "," + (baseY - 90 * s) + " Q" + (x + 13 * s) + "," + (baseY - 60 * s) + " " + (x + 13 * s) + "," + (baseY - 18 * s) + " L" + (x - 13 * s) + "," + (baseY - 18 * s) + " Q" + (x - 13 * s) + "," + (baseY - 60 * s) + " " + x + "," + (baseY - 90 * s) + ' Z" fill="' + c + '"/>' +
      '<polygon points="' + (x - 13 * s) + "," + (baseY - 34 * s) + " " + (x - 30 * s) + "," + (baseY - 8 * s) + " " + (x - 13 * s) + "," + (baseY - 14 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + (x + 13 * s) + "," + (baseY - 34 * s) + " " + (x + 30 * s) + "," + (baseY - 8 * s) + " " + (x + 13 * s) + "," + (baseY - 14 * s) + '" fill="' + c + '"/>' +
      '<circle cx="' + x + '" cy="' + (baseY - 66 * s) + '" r="' + 5 * s + '" fill="#fff" opacity=".7"/>';
  }

  function figures(x, baseY, s, c) {
    var out = "";
    for (var i = 0; i < 3; i++) {
      var dx = x + i * 30 * s;
      out += '<rect x="' + (dx - 9 * s) + '" y="' + (baseY - 54 * s) + '" width="' + 18 * s + '" height="' + 54 * s + '" rx="' + 5 * s + '" fill="' + c + '"/>' +
        '<circle cx="' + dx + '" cy="' + (baseY - 60 * s) + '" r="' + 8 * s + '" fill="' + c + '"/>';
    }
    return out;
  }

  function ding(x, baseY, s, c) {
    return '<path d="M' + (x - 30 * s) + "," + (baseY - 46 * s) + " L" + (x + 30 * s) + "," + (baseY - 46 * s) + " L" + (x + 22 * s) + "," + (baseY - 6 * s) + " L" + (x - 22 * s) + "," + (baseY - 6 * s) + ' Z" fill="' + c + '"/>' +
      '<rect x="' + (x - 34 * s) + '" y="' + (baseY - 50 * s) + '" width="' + 68 * s + '" height="' + 6 * s + '" fill="' + c + '"/>' +
      '<rect x="' + (x - 30 * s) + '" y="' + (baseY - 8 * s) + '" width="' + 10 * s + '" height="' + 10 * s + '" fill="' + c + '"/>' +
      '<rect x="' + (x + 20 * s) + '" y="' + (baseY - 8 * s) + '" width="' + 10 * s + '" height="' + 10 * s + '" fill="' + c + '"/>';
  }

  function slips(x, baseY, s, c) {
    var out = "";
    for (var i = 0; i < 7; i++) {
      out += '<rect x="' + (x - 30 * s + i * 9 * s) + '" y="' + (baseY - 62 * s) + '" width="' + 6 * s + '" height="' + 62 * s + '" rx="2" fill="' + c + '" opacity="' + (0.65 + i * 0.05) + '"/>';
    }
    return out + '<rect x="' + (x - 33 * s) + '" y="' + (baseY - 46 * s) + '" width="' + 66 * s + '" height="' + 4 * s + '" fill="' + c + '"/>';
  }

  function gear(x, y, r, c) {
    var out = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="4"/>';
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI / 4) * i, x1 = x + Math.cos(a) * r, y1 = y + Math.sin(a) * r, x2 = x + Math.cos(a) * (r + 7), y2 = y + Math.sin(a) * (r + 7);
      out += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + c + '" stroke-width="4"/>';
    }
    return out + '<circle cx="' + x + '" cy="' + y + '" r="' + r * 0.3 + '" fill="' + c + '"/>';
  }

  function scene(id, sky1, sky2, far, mid, near, body) {
    return '<svg class="illo-svg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMax slice" role="img">' +
      '<defs><linearGradient id="sk-' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + sky1 + '"/><stop offset="1" stop-color="' + sky2 + '"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#sk-' + id + ')"/>' +
      '<circle cx="960" cy="72" r="34" fill="#fff" opacity=".55"/>' +
      '<path d="' + ridge(150, [[90, 96], [180, 132], [300, 78], [420, 128], [560, 92], [700, 140], [820, 100], [980, 138], [1110, 104]]) + '" fill="' + far + '" opacity=".55"/>' +
      '<path d="' + ridge(186, [[0, 168], [150, 132], [280, 176], [430, 140], [610, 182], [760, 146], [900, 184], [1060, 150], [1200, 180]]) + '" fill="' + mid + '" opacity=".65"/>' +
      '<rect y="' + (H - 62) + '" width="' + W + '" height="62" fill="' + near + '" opacity=".9"/>' +
      body + "</svg>";
  }

  var ILLUS = {
    overview: scene("ov", "#fffaf2", "#fdf0e0", "#e6c9a8", "#d9b48c", "#c9a176",
      wall(40, 300, 176, 158, 1, "#b98f63") +
      tower(360, 210, 1.1, "#a97c52") +
      sail(520, 214, 1, "#9c7048") +
      factory(720, 214, 0.9, "#8d6440") +
      highspeed(1000, 214, 0.9, "#7d5738")),

    g7a: scene("g7a", "#fff8ee", "#fbe8d6", "#eac3a2", "#dda87f", "#c98f63",
      wall(20, 420, 172, 150, 1.1, "#b07a4c") +
      figures(520, 232, 1.1, "#9e6b41") +
      ding(700, 232, 1.1, "#8f5f38") +
      slips(860, 232, 1.1, "#7d5330") +
      tower(1040, 232, 1, "#6d4527")),

    g7b: scene("g7b", "#f4fbf8", "#ddf0e9", "#a9d6c8", "#84c3b0", "#5fae98",
      tower(180, 220, 1.2, "#2f6d62") +
      gate(420, 220, 1.1, "#2a6257") +
      '<rect y="' + (H - 34) + '" width="' + W + '" height="34" fill="#4e9c87" opacity=".55"/>' +
      sail(660, 226, 1.1, "#276055") +
      sail(880, 236, 0.8, "#2f6d62") +
      bridge(1090, 226, 0.9, "#235a4f")),

    g8a: scene("g8a", "#fdf6f4", "#f6dfe2", "#d8a9b3", "#c48896", "#a86f7e",
      steamship(230, 220, 1.1, "#7d3049") +
      lighthouse(520, 226, 1.1, "#8e3a53") +
      locomotive(800, 232, 1.1, "#75293f") +
      columns(1060, 232, 0.95, "#652237")),

    g8b: scene("g8b", "#fffaf0", "#fbeccf", "#e9c98d", "#dfae6a", "#c99349",
      factory(230, 232, 1.1, "#8a5a1e") +
      bridge(520, 232, 1, "#945f1f") +
      locomotive(760, 232, 0.9, "#7d4f18") +
      highspeed(1030, 232, 0.95, "#6d4413")),

    g9a: scene("g9a", "#f6f9ff", "#dfe8fa", "#b6c6e6", "#93a8d4", "#7389bd",
      pyramid(200, 232, 1.1, "#33508f") +
      columns(430, 232, 0.95, "#2c4780") +
      aqueduct(650, 232, 1, "#284073") +
      sail(920, 226, 1, "#223a68") +
      tower(1090, 232, 0.85, "#1d3360")),

    g9b: scene("g9b", "#f4fbfd", "#dcf0f6", "#a9d3e0", "#7fbccd", "#5aa3b7",
      locomotive(180, 232, 1, "#0e5f74") +
      gear(400, 196, 30, "#13677d") +
      globe(560, 190, 42, "#0f6377") +
      plane(700, 150, 1.2, "#116a80") +
      highspeed(900, 232, 0.85, "#0c5768") +
      rocket(1120, 232, 1, "#0a4e5e"))
  };

  global.ILLUS = ILLUS;
  global.illoHTML = function (id) {
    return '<div class="illo">' + (ILLUS[id] || ILLUS.overview) + "</div>";
  };
})(window);
