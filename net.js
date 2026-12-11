// Two-phone play. A free PeerJS server only introduces the phones; after that they talk to each other directly.
// Add ?net=local to the address to fake the link between two tabs of one browser (for testing).
const Net = (() => {
  const local = /[?&]net=local/.test(location.search), h = { msg() { }, open() { }, close() { } };
  let peer = null, conn = null, bc = null, me = '', to = '', closed = false;
  const code = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)]).join('');
  const id = c => 'fiveovers-g1-' + c;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const lib = () => window.Peer ? Promise.resolve() : load('peerjs.min.js').catch(() => load('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'));
  const gone = () => { if (closed) return; closed = true; h.close(); };
  const wire = c => { conn = c; c.on('data', d => h.msg(d)); c.on('close', gone); c.on('error', gone); };
  const fake = (c, who) => { me = who; to = who === 'host' ? 'guest' : 'host'; bc = new BroadcastChannel('fiveovers-' + c); bc.onmessage = e => { const d = e.data; if (!d || d.to !== me) return; if (d.open) { if (me === 'host') bc.postMessage({ to, open: 1 }); h.open(); return; } if (d.bye) return gone(); h.msg(d.m); }; };
  return {
    on(k, f) { h[k] = f; },
    // host a game: cb(err, code)
    host(cb) {
      closed = false; const c = code();
      if (local) { fake(c, 'host'); return cb(null, c); }
      lib().then(() => {
        peer = new Peer(id(c));
        peer.on('open', () => cb(null, c));
        peer.on('connection', k => { if (conn && conn.open) return k.close(); wire(k); k.on('open', () => h.open()); });
        peer.on('error', e => { if (e.type === 'unavailable-id') { peer.destroy(); this.host(cb); } else if (!conn) cb(e.type || 'error'); });
        peer.on('disconnected', () => { try { if (!closed) peer.reconnect(); } catch (e) { } });
      }).catch(() => cb('lib'));
    },
    // join with a code: cb(err) once connected
    join(c, cb) {
      closed = false; c = (c || '').toUpperCase().trim(); let done = false; const fin = e => { if (done) return; done = true; cb(e); };
      setTimeout(() => fin('timeout'), 15000);
      if (local) { fake(c, 'guest'); const o = h.open; h.open = () => { h.open = o; fin(null); o(); }; bc.postMessage({ to: 'host', open: 1 }); return; }
      lib().then(() => {
        peer = new Peer();
        peer.on('open', () => { const k = peer.connect(id(c), { reliable: true }); wire(k); k.on('open', () => { fin(null); h.open(); }); });
        peer.on('error', e => fin(e.type === 'peer-unavailable' ? 'nogame' : e.type || 'error'));
      }).catch(() => fin('lib'));
    },
    send(m) { if (local) { if (bc) bc.postMessage({ to, m }); return; } if (conn && conn.open) conn.send(m); },
    close() { closed = true; try { if (bc) { bc.postMessage({ to, bye: 1 }); bc.close(); } if (conn) conn.close(); if (peer) peer.destroy(); } catch (e) { } bc = conn = peer = null; },
  };
})();
