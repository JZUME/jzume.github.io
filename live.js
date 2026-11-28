// Two facts from GitHub's public API. The page reads fine without them.
(function () {
  var fmt = function (iso) {
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  };
  var get = function (url) {
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  };

  get("https://api.github.com/repos/JZUME/jzume.github.io/commits/main").then(function (c) {
    var sha = c.sha.slice(0, 7);
    ["rev", "rev2"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = sha;
    });
    var d = document.getElementById("rev-date");
    if (d && c.commit && c.commit.committer) d.textContent = ", committed " + fmt(c.commit.committer.date);
  }).catch(function () {});

  get("https://api.github.com/repos/JZUME/daytona/releases/latest").then(function (r) {
    var el = document.getElementById("dt-release");
    if (el && r.tag_name) el.textContent = r.tag_name.replace(/^v/, "") + ", " + fmt(r.published_at);
  }).catch(function () {});
})();
