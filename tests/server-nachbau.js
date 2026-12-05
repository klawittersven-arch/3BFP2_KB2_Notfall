/* Nachgebildeter Fortschritts-Server für die Browser-Tests – mit der ECHTEN Logik des Workers
 * (server/src/logik.js), damit Handy und Server zusammen geprüft werden. Ohne Lehrer-Schlüssel. */
const path = require('path');
const { pathToFileURL } = require('url');

module.exports = async function fortschrittsServer() {
  const L = await import(pathToFileURL(path.join(__dirname, '..', 'server', 'src', 'logik.js')).href);
  const raeume = {};
  const posts = [];
  const spielPosts = [];
  let nr = 0;
  const kopf = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  const raum = (r) => (raeume[r] = raeume[r] || L.leer());
  return {
    posts, spielPosts, raeume, L,
    personen: (r) => Object.values(raum(r).personen),
    // Person direkt eintragen (für Tests der Lehrerseite); weitere Felder z. B. { spiel: { punkte, t } }
    setze(r, name, uebungen, extra) {
      const d = raum(r), schl = L.nameTeile(name).schl;
      d.personen[schl] = Object.assign({ id: 'x' + (++nr), name, t: Date.now(), geraete: [], uebungen }, extra || {});
      return d.personen[schl];
    },
    loesche(r, name) { const d = raum(r); delete d.personen[L.nameTeile(name).schl]; },
    async route(route) {
      const req = route.request();
      const url = new URL(req.url());
      if (req.method() === 'POST' && url.pathname === '/fortschritt') {
        const d = JSON.parse(req.postData());
        posts.push(d);
        const p = L.pruefeEintrag(d);
        if (p.fehler) return route.fulfill({ status: 400, headers: kopf, body: JSON.stringify({ fehler: p.fehler }) });
        const daten = raum(d.raum);
        L.aufraeumen(daten, Date.now());
        const e = L.eintragen(daten, p.eintrag, Date.now(), () => 'id' + (++nr));
        if (e.konflikt) return route.fulfill({ status: 409, headers: kopf, body: JSON.stringify({ konflikt: e.konflikt }) });
        return route.fulfill({ status: e.ok ? 204 : 429, headers: kopf });
      }
      if (req.method() === 'POST' && url.pathname === '/spiel') {
        const d = JSON.parse(req.postData());
        spielPosts.push(d);
        const p = L.pruefeSpiel(d);
        if (p.fehler) return route.fulfill({ status: 400, headers: kopf });
        const ok = L.spielEintragen(raum(d.raum), p.eintrag, Date.now());
        return route.fulfill({ status: ok ? 204 : 404, headers: kopf, body: ok ? undefined : '{"fehler":"nicht auf der Liste"}' });
      }
      if (req.method() === 'GET' && url.pathname === '/stand') {
        return route.fulfill({ status: 200, headers: kopf, body: JSON.stringify(L.stand(raum(url.searchParams.get('raum')), Date.now())) });
      }
      if (req.method() === 'POST' && (url.pathname === '/leeren' || url.pathname === '/entfernen')) {
        const d = JSON.parse(req.postData());
        if (url.pathname === '/leeren') raeume[d.raum] = L.leer(); else L.entfernen(raum(d.raum), d.id);
        return route.fulfill({ status: 204, headers: kopf });
      }
      return route.fulfill({ status: 404, headers: kopf });
    }
  };
};
