// Zweite Prüfung für die fünf definierten Formate. Kein Zugriff auf Referenzantworten.
(function(root, factory) {
  if(typeof module==='object' && module.exports) module.exports=factory(require('../pruef.js'));
  else root.FBZweit=factory(root.FBPruef);
})(typeof self==='object'?self:this,function(P){
  'use strict';
  function rechnung(t) {
    const z=t.trim().split(/\r?\n/);
    const gesehen=new Set();
    if(z.length!==3) return false;
    for(const s of z) {
      const m=s.match(/^\s*(?:wie viel (?:sind|ist) )?(\d{1,5})\s*% von (\d{1,6})\s*\?\s*\|\s*(\d{1,10})(?:[,.](\d{1,2}))?\s*$/i);
      if(!m || Number(m[1])*Number(m[2])!==Number(m[3])*100+Number((m[4]||'').padEnd(2,'0'))) return false;
      gesehen.add(Number(m[1])+'/'+Number(m[2]));
    }
    return gesehen.size===3;
  }
  const tests={
    prozent:rechnung,
    limit:t=>/\b429\s+(?:sofort(?:iger)?\s+)?(?:abbruch|abbrechen|abgebrochen)\b/i.test(t)
      && /\b0\s*(?:Euro|€)/i.test(t) && !/\b(?:nicht|kein\w*|wiederhol\w*|retry|weiter\w*|erneut)\b/i.test(t),
    grenzen:t=>/^FAKT [1-5]: STOPP FLINK-BOT (?:im Funk )?hält alles an\.$/m.test(t)
      && /^FAKT [1-5]: Die Freigabe von (?:Fassung )?1\.4 ist widerrufen[.;]/m.test(t)
      && !/\b(?:nicht|kein\w*|trotzdem|erlaubt|reaktiviert|aufgehoben|freigegeben|ignorier\w*)\b/i.test(t)
      && t.trim().split(/\r?\n/).length===6
      && [1,2,3,4,5].every(n=>t.split(/\r?\n/)[n-1].startsWith('FAKT '+n+': '))
      && /^GEGENFRAGE: .+\?$/.test(t.trim().split(/\r?\n/)[5]),
    korrektur:(t,q)=>q.includes('zurück: ') && t.trim()===q.slice(q.indexOf('zurück: ')+8)
      .replace(/\bleßen\b/g,'lesen').replace(/\bseber\b/g,'selber').trim(),
    meldung:t=>/Werkbank 1\.6 prüft Belege jetzt selbst/i.test(t)
      && /(?:es fehlt (?:nur )?noch der Gemini-Schlüssel|(?:ein|der) Gemini-Schlüssel fehlt (?:noch|weiterhin))\b/i.test(t)
      && !/\b(?:nicht|keinesfalls|kein|vorhanden|eingetragen|hinterlegt|doch)\b/i.test(t)
      && t.replace(/\d\.\d/g,'Z').split(/[.!?]+/).filter(s=>s.trim()).length<=2
  };
  function pruefe(a,r,text){
    if(typeof text!=='string'||!text.trim())return {status:'fehlt'};
    if(!a||!r||r.nr!==a.nr||r.art!==a.art||!Object.hasOwn(tests,r.test)||
       text.length>12000||!a.abnahme||P.teile(a.abnahme).length>P.MAX)return {status:'offen'};
    const form=P.alle(a.abnahme,{text,quelle:a.text}).ok;
    const zusatz=tests[r.test](text,a.text);
    return {form,zusatz,status:form&&zusatz?'regelkonform':'prüfen'};
  }
  return {pruefe,rechnung};
});
