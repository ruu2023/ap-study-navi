// docs/memo/ 内の .md を GitHub API で一覧し、選んだものを marked で表示する。
// .md を置いて push するだけで一覧に増える（マニフェスト不要）。
(function () {
  "use strict";
  var REPO = "ruu2023/ap-study-navi";
  var DIR = "docs/memo";
  var listEl = document.getElementById("list");
  var noteEl = document.getElementById("note");
  var files = [];

  function label(name) { return name.replace(/\.md$/, ""); }

  function renderList(current) {
    listEl.innerHTML = "";
    if (!files.length) {
      listEl.innerHTML = '<li class="muted">メモがまだありません</li>';
      return;
    }
    files.forEach(function (name) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + encodeURIComponent(name);
      a.textContent = label(name);
      if (name === current) a.setAttribute("aria-current", "page");
      li.appendChild(a);
      listEl.appendChild(li);
    });
  }

  function show() {
    var name = decodeURIComponent(location.hash.slice(1));
    if (files.indexOf(name) < 0) name = files.length === 1 ? files[0] : "";
    renderList(name);
    if (!name) { noteEl.innerHTML = ""; return; }
    fetch(encodeURIComponent(name), { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (md) {
        noteEl.innerHTML = marked.parse(md);
        document.title = label(name) + " | AP学習メモ";
      })
      .catch(function () { noteEl.textContent = "読み込めませんでした: " + name; });
  }

  fetch("https://api.github.com/repos/" + REPO + "/contents/" + DIR + "?ref=main")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (items) {
      files = items
        .filter(function (it) { return it.type === "file" && /\.md$/i.test(it.name); })
        .map(function (it) { return it.name; })
        .sort(function (a, b) { return b.localeCompare(a, "ja"); });
      show();
    })
    .catch(function () {
      listEl.innerHTML = '<li class="muted">一覧を取得できませんでした（時間をおいて再読み込みしてください）</li>';
    });

  window.addEventListener("hashchange", show);
})();
