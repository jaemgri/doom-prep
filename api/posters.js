// Vercel serverless function: looks up posters/backdrops on TMDB for the titles the page sends.
// Needs one env var in Vercel: TMDB_TOKEN (the "API Read Access Token") or TMDB_API_KEY.
const API = 'https://api.themoviedb.org/3';

module.exports = async (req, res) => {
  const token = process.env.TMDB_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (!token && !key) {
    res.status(503).json({ error: 'Add TMDB_TOKEN in your Vercel project settings' });
    return;
  }

  let items;
  try {
    items = JSON.parse(req.query.items || '[]');
    if (!Array.isArray(items)) throw new Error();
  } catch {
    res.status(400).json({ error: 'bad items' });
    return;
  }
  items = items.slice(0, 80);

  const headers = { accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const get = async (path, params = {}) => {
    const u = new URL(API + path);
    for (const [k, v] of Object.entries(params)) if (v != null && v !== '') u.searchParams.set(k, v);
    if (!token) u.searchParams.set('api_key', key);
    const r = await fetch(u, { headers });
    if (!r.ok) throw new Error(`TMDB ${r.status}`);
    return r.json();
  };

  const lookup = async ([, name, year, type, season]) => {
    const query = String(name).replace(/\*/g, '').trim();
    if (type === 'movie') {
      let s = await get('/search/movie', { query, primary_release_year: year });
      if (!s.results?.length) s = await get('/search/movie', { query });
      const m = s.results?.[0];
      return m ? { p: m.poster_path, b: m.backdrop_path } : null;
    }
    const s = await get('/search/tv', { query });
    const list = s.results || [];
    const show =
      list.find(x => x.name?.toLowerCase() === query.toLowerCase() && Number((x.first_air_date || '').slice(0, 4)) <= Number(year)) ||
      list.find(x => x.name?.toLowerCase() === query.toLowerCase()) ||
      list[0];
    if (!show) return null;
    let p = show.poster_path;
    if (season) {
      try {
        const se = await get(`/tv/${show.id}/season/${season}`);
        if (se.poster_path) p = se.poster_path;
      } catch {}
    }
    return { p, b: show.backdrop_path };
  };

  const out = {};
  await Promise.all(
    items.map(async it => {
      try {
        const r = await lookup(it);
        if (r) out[it[0]] = r;
      } catch {}
    })
  );

  // Cache on Vercel's CDN for a day so TMDB only gets hit occasionally
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
  res.status(200).json({ items: out });
};
