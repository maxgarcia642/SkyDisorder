// SkyDisorder — Show the game a folder of code, and it makes sponsors, rivals and people to hire out of it.
// Nothing leaves the computer: only the names and sizes of the files are read.

const REPO_LANGUAGES = { js: 'JavaScript', ts: 'TypeScript', jsx: 'React', tsx: 'React', py: 'Python', html: 'HTML', css: 'CSS', java: 'Java', go: 'Go', rs: 'Rust', json: 'Config', md: 'Docs' };
const repoFiles = (repo) => repo.count ?? (Array.isArray(repo.files) ? repo.files.length : 0);          // older saves kept every file name

function analyzeRepo(files) {
  const repo = { name: files[0]?.webkitRelativePath?.split('/')[0] || 'Uploaded Repo', count: files.length, langs: {}, totalLines: Math.floor(files.reduce((sum, f) => sum + f.size, 0) / 38), complexity: 0 };
  for (const f of files) {
    const lang = REPO_LANGUAGES[f.name.includes('.') ? f.name.split('.').pop().toLowerCase() : ''] || 'Other';
    repo.langs[lang] = (repo.langs[lang] || 0) + 1;
  }
  repo.complexity = repo.count * Math.max(1, Object.keys(repo.langs).length);
  return repo;
}

function generateRepoEntities(repo) {
  const langs = Object.keys(repo.langs).sort((a, b) => repo.langs[b] - repo.langs[a]), key = repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const sponsors = langs.slice(0, 6).map(lang => ({ name: `${lang} Ventures`, icon: pickRandom(['🧠', '📦', '🌪️', '🏴‍☠️', '💾']), desc: `${repo.langs[lang]} ${lang} files analyzed`, rarity: repo.count > 40 ? 'epic' : 'rare' }));
  const competitors = repo.count > 40 ? [{ name: `${repo.name} Clone`, icon: '🐱', desc: `Copied your ${repo.count} files`, threat: clamp(Math.floor(repo.count / 2), 10, 70) }] : [];
  const hires = langs.slice(0, 3).map((lang, i) => ({
    id: `repo_${key}_${i}`, repo: repo.name,
    card: { name: `${lang} Architect`, role: lang, base: 46 + Math.floor(Math.random() * 24), hireCost: 700 + Math.floor(Math.random() * 900), color: ['#93c5fd', '#f9a8d4', '#86efac'][i], accent: ['#2563eb', '#be185d', '#16a34a'][i], quote: `Spawned from ${repo.name}` },
  }));
  return { sponsors, competitors, hires };
}
/** People from uploads are as real as the twelve, after a reload too. */
function registerRepoHires(hires) { for (const h of hires) if (h.card && !ARCHETYPE_STATS[h.id]) ARCHETYPE_STATS[h.id] = { ...h.card }; }

FILE_INPUT.addEventListener('change', evt => {
  const files = Array.from(evt.target.files || []).filter(f => !/(^|\/)(node_modules|\.git)\//.test(f.webkitRelativePath) && f.size < 1024 * 1024); FILE_INPUT.value = '';
  if (!files.length) { sayLine('No usable files in there', COL.red); playFail(); return; }
  const repo = analyzeRepo(files), found = generateRepoEntities(repo), d = st.discovered;
  // The same folder again replaces what it made the first time. Its people stay who they are: somebody may have hired them, and nobody gets better ones by asking twice.
  const add = (list, items, same) => { for (const item of items) { const i = list.findIndex(old => same(old, item)); if (i >= 0) list[i] = item; else list.push(item); } }, byName = (a, b) => a.name === b.name;
  add(st.uploadedRepos, [repo], byName); st.uploadedRepos = st.uploadedRepos.slice(-12);
  add(d.sponsors, found.sponsors, byName); add(d.competitors, found.competitors, byName); add(st.sponsors, found.sponsors, byName); add(st.competitors, found.competitors, byName);
  for (const h of found.hires) if (!d.hires.some(old => old.id === h.id)) d.hires.push(h);
  registerRepoHires(d.hires);
  sayLine(`${repo.name.length > 120 ? `${repo.name.slice(0, 119)}…` : repo.name}: ${found.sponsors.length} sponsors, ${found.competitors.length} rivals and ${found.hires.length} people found`, COL.gold); playSuccess(); saveMeta(); refreshJobOffers();
});

function drawRepo() {
  page('REPO DISCOVERY', COL.pink, `${st.uploadedRepos.length} folders shown`);
  UI.text('Show the game a folder of thine own code. Its languages turn into sponsors, rivals and people at the job fair.', W / 2, 80, 21, 620, '#fff', 'center', 2); UI.foot(W / 2 - 120, 122, 240, 44, 'CHOOSE A FOLDER', () => { playClick(); FILE_INPUT.click(); }, { on: true, px: 26, color: COL.gold, key: ' |Enter' });
  UI.line('Nothing is uploaded. Only names and sizes are read, on this computer.', W / 2, 184, 18, COL.mute, 'center');
  st.uploadedRepos.slice(-4).reverse().forEach((repo, i) => {
    const size = `${commas(repoFiles(repo))} files, about ${commas(repo.totalLines)} lines`, langs = Object.keys(repo.langs || {}).slice(0, 5).join(', '); if (FLOW.on) { UI.take(4); UI.line(repo.name, 0, 0, 23, COL.yel); UI.line(size, 0, 0, 19, COL.pale); UI.line(langs, 0, 0, 19, COL.grn); return; }
    const y = 206 + i * 70; rect(34, y, 682, 62, 'rgba(255,255,255,.05)', 8, 'rgba(255,255,255,.2)', 1.5); UI.fit(repo.name, 50, y + 20, 23, 650, 28, COL.yel, 'left'); small(size, 50, y + 44, 18, COL.pale); small(langs, 700, y + 44, 19, COL.grn, 'right');                // the name has the first line to itself, or two in small letters
  });
  if (!st.uploadedRepos.length) UI.line('No folders yet.', W / 2, 330, 24, COL.mute, 'center'); backButton();
}
