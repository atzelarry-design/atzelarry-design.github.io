/* FLINK-BOT Werkbank – Lader. Holt den Programmtext der Werkbank aus Atzes GitHub-Repo, festgenagelt auf eine Fassung (Commit)
   und geprüft per Fingerabdruck (SHA-256). Stimmt der Fingerabdruck nicht, läuft nichts. Neue Fassung = nur diese drei Werte ändern. */
var WB_LADER = {
  commit: "a1d9756f51e88e39e482db30d01fc8174548e596",
  teile: [
    {datei: "Schwarm.gs", sha256: "4371227dc55acbf5b2bd3d9f28393244fb9f71a94e19a3b72edcb25462ce4609"},
    {datei: "Werkbank.gs", sha256: "a3e2d9f53167a92bac7094a3ff2e5255331a10ee9396d86617b51e65dc46b53c"}
  ]
};
var WB_GLOBAL = typeof globalThis !== "undefined" ? globalThis : this;
function wbLaden_(){
  if(WB_GLOBAL.WB_VERSION) return;
  WB_LADER.teile.forEach(function(t){
    var url = "https://raw.githubusercontent.com/atzelarry-design/atzelarry-design.github.io/" + WB_LADER.commit + "/flinkbot/werkbank/" + t.datei;
    var cache = CacheService.getScriptCache(), code = cache.get("wb_" + t.sha256);
    if(!code){ var r = UrlFetchApp.fetch(url, {muteHttpExceptions: true}); if(r.getResponseCode() !== 200) throw new Error("Werkbank-Teil nicht erreichbar: " + t.datei + " (" + r.getResponseCode() + ")"); code = r.getContentText("UTF-8"); }
    var fp = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, code, Utilities.Charset.UTF_8).map(function(b){ return ("0" + ((b + 256) % 256).toString(16)).slice(-2); }).join("");
    if(fp !== t.sha256) throw new Error("Fingerabdruck falsch bei " + t.datei + ". Aus Sicherheit läuft nichts.");
    try{ cache.put("wb_" + t.sha256, code, 21600); }catch(e){}
    (0, eval)(code);
  });
}
function einrichten(){ var eigen = einrichten; wbLaden_(); return WB_GLOBAL.einrichten === eigen ? "Fehler beim Laden" : WB_GLOBAL.einrichten(); }
function takt(){ var eigen = takt; wbLaden_(); return WB_GLOBAL.takt === eigen ? "Fehler beim Laden" : WB_GLOBAL.takt(); }
function status(){ var eigen = status; wbLaden_(); return WB_GLOBAL.status === eigen ? "Fehler beim Laden" : WB_GLOBAL.status(); }
function doPost(e){ var eigen = doPost; wbLaden_(); return WB_GLOBAL.doPost === eigen ? ContentService.createTextOutput("{}") : WB_GLOBAL.doPost(e); }
function doGet(e){ var eigen = doGet; wbLaden_(); return WB_GLOBAL.doGet === eigen ? ContentService.createTextOutput("{}") : WB_GLOBAL.doGet(e); }
