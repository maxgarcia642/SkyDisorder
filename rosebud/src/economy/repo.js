// SkyDisorder — Upload a repository, get sponsors and rivals made from it.

function analyzeRepo(files) {
  const repo = { name: 'Unknown Repo', files: [], langs: {}, totalLines: 0, complexity: 0 };
  for (const f of files) {
    const ext = f.name.includes('.') ? f.name.split('.').pop().toLowerCase() : 'other';
    const langMap = { js: 'JavaScript', ts: 'TypeScript', jsx: 'React', tsx: 'React', py: 'Python', html: 'HTML', css: 'CSS', java: 'Java', go: 'Go', rs: 'Rust', json: 'Config', md: 'Docs' };
    const lang = langMap[ext] || 'Other';
    repo.langs[lang] = (repo.langs[lang] || 0) + 1;
    repo.files.push({ name: f.name, size: f.size, path: f.webkitRelativePath || f.name });
  }
  repo.totalLines = Math.floor(files.reduce((sum, f) => sum + f.size, 0) / 38);
  repo.complexity = repo.files.length * Math.max(1, Object.keys(repo.langs).length);
  repo.name = files[0]?.webkitRelativePath?.split('/')[0] || 'Uploaded Repo';
  return repo;
}

function generateRepoEntities(repo) {
  const sponsors = [];
  const competitors = [];
  const hires = [];
  const langs = Object.keys(repo.langs);
  for (const lang of langs) {
    sponsors.push({
      name: `${lang} Ventures`,
      icon: ['🧠', '📦', '🌪️', '🏴‍☠️', '💾'][Math.floor(Math.random() * 5)],
      desc: `${repo.langs[lang]} ${lang} files analyzed`,
      rarity: repo.files.length > 40 ? 'epic' : 'rare'
    });
  }
  if (repo.files.length > 40) {
    competitors.push({
      name: `${repo.name} Clone`,
      icon: '🐱',
      desc: `Copied your ${repo.files.length} files`,
      threat: clamp(Math.floor(repo.files.length / 2), 10, 70)
    });
  }
  langs.slice(0, 3).forEach((lang, i) => {
    const id = `repo_${repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${i}`;
    const base = 46 + Math.floor(Math.random() * 24);
    ARCHETYPE_STATS[id] = {
      name: `${lang} Architect`,
      role: lang,
      base,
      hireCost: 700 + Math.floor(Math.random() * 900),
      color: ['#93c5fd', '#f9a8d4', '#86efac'][i % 3],
      accent: ['#2563eb', '#be185d', '#16a34a'][i % 3],
      quote: `Spawned from ${repo.name}`,
    };
    hires.push({ id, repo: repo.name });
  });
  return { sponsors, competitors, hires };
}

FILE_INPUT.addEventListener('change', evt => {
  const raw = Array.from(evt.target.files || []).filter(f => !f.webkitRelativePath.includes('node_modules') && !f.webkitRelativePath.includes('.git') && f.size < 1024 * 1024);
  if (!raw.length) {
    addPopup('No valid files found', W / 2, H / 2, COL.red, 12);
    playFail();
    return;
  }
  const repo = analyzeRepo(raw);
  const entities = generateRepoEntities(repo);
  st.uploadedRepos.push(repo);
  st.discovered.sponsors.push(...entities.sponsors);
  st.discovered.competitors.push(...entities.competitors);
  st.discovered.hires.push(...entities.hires);
  st.sponsors.push(...entities.sponsors);
  st.competitors.push(...entities.competitors);
  addPopup(`📦 ${repo.name} loaded`, W / 2, H / 2 - 10, COL.gold, 14);
  addPopup(`+${entities.sponsors.length + entities.competitors.length + entities.hires.length} discoveries`, W / 2, H / 2 + 18, COL.cyan, 10);
  addBurst(W / 2, H / 2 + 10, COL.gold, 20);
  playSuccess();
  saveMeta();
  refreshJobOffers();
  FILE_INPUT.value = '';
});

function drawRepo() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.94)');
  panel(40, 24, W - 80, H - 48, '📦 REPOSITORY DISCOVERY');
  txt('Upload a folder, zip, or files to extract sponsors, rivals, and hires.', W / 2, 58, 5, '#a8b4c0', false);
  drawButton(W / 2 - 94, 94, 188, 34, 'BROWSE FOLDER', true, COL.gold, true);
  txt(`${st.uploadedRepos.length} payloads loaded`, W / 2, 146, 7, COL.cyan, false);

  panel(58, 174, W - 116, 284, 'DISCOVERIES');
  if (!st.uploadedRepos.length) {
    txt('No payloads loaded yet.', W / 2, 314, 8, '#667085', false);
    txt('Try uploading a project folder, zip, or code files.', W / 2, 340, 5, '#7d8793', false);
  } else {
    for (let i = 0; i < Math.min(4, st.uploadedRepos.length); i++) {
      const repo = st.uploadedRepos[st.uploadedRepos.length - 1 - i];
      const y = 206 + i * 58;
      rect(80, y, W - 160, 48, 'rgba(0,0,0,0.35)', 6, COL.cyan, 1);
      txt(repo.name, 180, y + 14, 7, COL.yel, false, 'left');
      txt(`${repo.files.length} files • ${repo.totalLines} estimated lines`, 180, y + 30, 5, '#a8b4c0', false, 'left');
      const langs = Object.keys(repo.langs).slice(0, 4).join(' • ');
      txt(langs, W - 100, y + 22, 5, COL.grn, false, 'right');
    }
  }
  drawButton(W / 2 - 70, H - 42, 140, 28, '← BACK', true, '#888');
}

function clickRepo(mx, my) {
  if (mx > W / 2 - 94 && mx < W / 2 + 94 && my > 94 && my < 128) {
    FILE_INPUT.click();
    playClick();
    return;
  }
  if (mx > W / 2 - 70 && mx < W / 2 + 70 && my > H - 42 && my < H - 14) transitionTo('menu');
}
