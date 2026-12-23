// SkyDisorder — Which face belongs to whom.

const CHARACTER_PORTRAITS = {
  'Sir Wastrel': 'assets/portrait_wastrel.webp',
  'Brother Idleworth': 'assets/portrait_idleworth.webp',
  'The Pivot Addict': 'assets/portrait_pivot_addict.webp',
  'Goodwife Henrietta': 'assets/portrait_henrietta.webp',
  'Lord Buzzwick': 'assets/portrait_buzzwick.webp',
  'VC Bro': 'assets/portrait_vc_bro.webp',
  'CFO Karen': 'assets/portrait_karen.webp',
  'Lady Synergy Karen': 'assets/portrait_karen.webp',
  'The Pioneer': 'assets/portrait_wastrel.webp',
  'Young Master Reginald': 'assets/portrait_vc_bro.webp',
  'Brother Hustleworth': 'assets/portrait_pivot_addict.webp',
  'The Web3 Re-Pivoter': 'assets/portrait_pivot_addict.webp',
  'Sam Walton\'s Ghost': 'assets/portrait_wastrel.webp',
  'CFO Karen': 'assets/portrait_karen.webp',
  'Walmart Buyer': 'assets/portrait_vc_bro.webp',
  'Tyson Exec': 'assets/portrait_wastrel.webp',
  'Founder': 'assets/portrait_pivot_addict.webp',
  'Marketing VP': 'assets/portrait_karen.webp',
  'Tech Lead': 'assets/portrait_idleworth.webp',
  'HR Director': 'assets/portrait_karen.webp',
  'Burnt-Out IC': 'assets/portrait_idleworth.webp',
  // Faction defaults
  'CommitteeUnnecessarySynergy': 'assets/portrait_wastrel.webp',
  'NativeHollows': 'assets/portrait_henrietta.webp',
  'MechanicalCrow': 'assets/portrait_buzzwick.webp',
  'CoastalShadow': 'assets/portrait_wastrel.webp',
  'PredictiveCompliance': 'assets/portrait_karen.webp',
  'AlgorithmicApprovals': 'assets/portrait_idleworth.webp',
  'CursorSpectacles': 'assets/portrait_vc_bro.webp',
  'MigratoryFounders': 'assets/portrait_idleworth.webp',
  'FarmableFractions': 'assets/portrait_pivot_addict.webp',
  'Vastcart': 'assets/portrait_vc_bro.webp',
  'Forgeharvest': 'assets/portrait_wastrel.webp',
};

function getPortrait(who) {
  const path = CHARACTER_PORTRAITS[who] || CHARACTER_PORTRAITS[who?.replace(/ /g, '')] || 'assets/investor-character.webp';
  return loadSprite(path);
}
