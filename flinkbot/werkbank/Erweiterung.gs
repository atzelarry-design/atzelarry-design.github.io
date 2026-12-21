/* FLINK-BOT Erweiterung: macht den alten Lader selbst aktualisierend. Einfach ganz unten anhängen. */
WB_LADER = {
  commit: "a1d9756f51e88e39e482db30d01fc8174548e596",
  teile: [
    {datei: "Schwarm.gs", sha256: "4371227dc55acbf5b2bd3d9f28393244fb9f71a94e19a3b72edcb25462ce4609"},
    {datei: "Werkbank.gs", sha256: "a3e2d9f53167a92bac7094a3ff2e5255331a10ee9396d86617b51e65dc46b53c"}
  ]
};
var WB_REPO = "https://raw.githubusercontent.com/atzelarry-design/atzelarry-design.github.io/";
function wbFreigabe_(){
  try{
    if(String(PropertiesService.getScriptProperties().getProperty("LADER") || "").trim().toLowerCase() === "fest") return WB_LADER;
    var cache = CacheService.getScriptCache(), roh = cache.get("wb_freigabe");
    if(!roh){ var r = UrlFetchApp.fetch(WB_REPO + "main/flinkbot/werkbank/freigabe.json", {muteHttpExceptions: true}); if(r.getResponseCode() !== 200) return WB_LADER; roh = r.getContentText("UTF-8"); try{ cache.put("wb_freigabe", roh, 600); }catch(e){} }
    var f = JSON.parse(roh), namen = ["Schwarm.gs", "Werkbank.gs"];
    if(!/^[0-9a-f]{40}$/.test(f.commit) || !Array.isArray(f.teile) || f.teile.length !== 2) return WB_LADER;
    for(var i = 0; i < 2; i++) if(f.teile[i].datei !== namen[i] || !/^[0-9a-f]{64}$/.test(f.teile[i].sha256)) return WB_LADER;
    return {commit: f.commit, teile: [{datei: namen[0], sha256: f.teile[0].sha256}, {datei: namen[1], sha256: f.teile[1].sha256}]};
  }catch(e){ return WB_LADER; }
}
function wbLaden_(){
  if(WB_GLOBAL.WB_VERSION) return;
  var fg = wbFreigabe_();
  fg.teile.forEach(function(t){
    var url = WB_REPO + fg.commit + "/flinkbot/werkbank/" + t.datei;
    var cache = CacheService.getScriptCache(), code = cache.get("wb_" + t.sha256);
    if(!code){ var r = UrlFetchApp.fetch(url, {muteHttpExceptions: true}); if(r.getResponseCode() !== 200) throw new Error("Werkbank-Teil nicht erreichbar: " + t.datei + " (" + r.getResponseCode() + ")"); code = r.getContentText("UTF-8"); }
    var fp = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, code, Utilities.Charset.UTF_8).map(function(b){ return ("0" + ((b + 256) % 256).toString(16)).slice(-2); }).join("");
    if(fp !== t.sha256) throw new Error("Fingerabdruck falsch bei " + t.datei + ". Aus Sicherheit läuft nichts.");
    try{ cache.put("wb_" + t.sha256, code, 21600); }catch(e){}
    (0, eval)(code);
  });
}
