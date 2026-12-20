const K = require("../kern.js"), tests = require("./kern.tests.js");
(async () => {
  let fehler = 0, n = 0;
  for (const t of tests(K)) { n++; try { K.lueckenLeeren(); await t.fn(); console.log("ok   " + t.name); } catch (e) { fehler++; console.log("FAIL " + t.name + " - " + e.message); } }
  console.log("\n" + (n - fehler) + " von " + n + " Tests bestanden");
  process.exit(fehler ? 1 : 0);
})();
