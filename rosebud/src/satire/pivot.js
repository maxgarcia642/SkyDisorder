// SkyDisorder — The pivot table.

// CS-3: PIVOT_OPTIONS — starter 4, expanded to 12 by Prompt 18 (GP-10).
// Each entry: { id, name, desc, effect(s), factionSwap? }
// effect applies stat changes; factionSwap (GP-10) applies standing changes.
// The effect functions here also call adjustStanding directly using frozen keys.
const PIVOT_OPTIONS = [
  {
    id: 'lean',
    name: 'The Lean Startup',
    desc: 'Cut burn, cut hype, cut everything. The numbers will thank you. The team will not.',
    effect: s => {
      s.burnRate = Math.max(120, s.burnRate - 100);
      s.hype = clamp(s.hype - 20, 0, 100);
      s.compliance = clamp(s.compliance + 10, 0, 100);
      adjustStanding('NativeHollows', 8);      // locals respect the restraint
      adjustStanding('CursorSpectacles', -6);  // hype crowd moves on
    }
  },
  {
    id: 'blitz',
    name: 'Blitzscaling',
    desc: 'Burn the house down for growth. Move fast, break things, invoice later.',
    effect: s => {
      s.burnRate += 200;
      s.hype = clamp(s.hype + 40, 0, 100);
      s.auditRisk = clamp(s.auditRisk + 20, 0, 100);
      adjustStanding('CursorSpectacles', 12);
      adjustStanding('NativeHollows', -8);
      adjustStanding('PredictiveCompliance', -5); // compliance notices the chaos
    }
  },
  {
    id: 'ethical',
    name: 'B-Corp Rebrand',
    desc: 'Pretend the soul is for sale. Spoiler: the press release costs more than the soul.',
    effect: s => {
      s.reputation = clamp(s.reputation + 30, 0, 100);
      s.money -= 500;
      s.hype = clamp(s.hype - 10, 0, 100);
      adjustStanding('NativeHollows', 15);
      adjustStanding('Vastcart', -5);           // Vastcart dislikes the optics
      adjustStanding('CommitteeUnnecessarySynergy', 4); // committee loves the copy
    }
  },
  {
    id: 'stealth',
    name: 'Permanent Stealth',
    desc: 'Silence is investable. Nobody can criticise what nobody can see.',
    effect: s => {
      s.hype = clamp(s.hype + 20, 0, 100);
      s.compliance = clamp(s.compliance - 20, 0, 100);
      s.auditRisk = clamp(s.auditRisk + 10, 0, 100);
      adjustStanding('MigratoryFounders', 10);
      adjustStanding('PredictiveCompliance', -8); // ministry hates the opacity
      adjustStanding('CoastalShadow', 5);          // contrarian baron approves
    }
  },
  {
    id: 'ai_wrapper',
    name: 'AI Wrapper',
    desc: 'Slap a UI on an LLM and call it synthetic consciousness. Fast, cheap, and entirely derivative.',
    effect: s => {
      s.hype = clamp(s.hype + 30, 0, 100);
      s.auditRisk = clamp(s.auditRisk + 15, 0, 100);
      adjustStanding('CursorSpectacles', 15);
      adjustStanding('PredictiveCompliance', -10);
    }
  },
  {
    id: 'crypto_revival',
    name: 'Web3 Re-Pivoter',
    desc: 'Return to the blockchain. The tokens are sad but the investors are still trapped in the group chat.',
    effect: s => {
      s.money += 800;
      s.reputation = clamp(s.reputation - 20, 0, 100);
      s.burnRate += 50;
      adjustStanding('MigratoryFounders', 12);
      adjustStanding('NativeHollows', -15);
    }
  },
  {
    id: 'defense_tech',
    name: 'Dual-Use Defense Tech',
    desc: 'The drones are now "tactical spatial assets". The margins are patriotic.',
    effect: s => {
      s.burnRate += 100;
      s.compliance = clamp(s.compliance + 20, 0, 100);
      adjustStanding('MechanicalCrow', 15);
      adjustStanding('CoastalShadow', 10);
      adjustStanding('NativeHollows', -20);
    }
  },
  {
    id: 'fractional',
    name: 'Fractional Dirt',
    desc: 'Slice the unsliceable. Sell shards of a concept. Dirt is now a micro-asset.',
    effect: s => {
      s.equity = Math.max(0, s.equity - 5);
      s.money += 600;
      s.auditRisk = clamp(s.auditRisk + 10, 0, 100);
      adjustStanding('FarmableFractions', 18);
      adjustStanding('PredictiveCompliance', -5);
    }
  },
  {
    id: 'b2b_saas',
    name: 'Enterprise SaaS',
    desc: 'Boring, but it pays. The sales cycle will outlive you, but Vastcart might buy it.',
    effect: s => {
      s.hype = clamp(s.hype - 30, 0, 100);
      s.reputation = clamp(s.reputation + 15, 0, 100);
      s.burnRate = Math.max(50, s.burnRate - 20);
      adjustStanding('Vastcart', 15);
      adjustStanding('CursorSpectacles', -15);
    }
  },
  {
    id: 'wellness',
    name: 'Bespoke Wellness',
    desc: 'Pivot to optimization. The app now legally judges the user\'s sleep and assigns a moral score.',
    effect: s => {
      s.compliance = clamp(s.compliance - 10, 0, 100);
      s.hype = clamp(s.hype + 15, 0, 100);
      adjustStanding('AlgorithmicApprovals', 15);
      adjustStanding('NativeHollows', -10);
    }
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle Cult',
    desc: 'Sell the vibe. The product is just merchandise for the newsletter.',
    effect: s => {
      s.reputation = clamp(s.reputation - 10, 0, 100);
      s.money += 400;
      s.hype = clamp(s.hype + 10, 0, 100);
      adjustStanding('MigratoryFounders', 15);
      adjustStanding('CommitteeUnnecessarySynergy', 8);
    }
  },
  {
    id: 'supply_chain',
    name: 'Logistics Pivot',
    desc: 'Stop pretending it\'s software. You just move boxes around. Lean into the meat-and-metal.',
    effect: s => {
      s.burnRate -= 50;
      s.auditRisk = clamp(s.auditRisk - 10, 0, 100);
      s.reputation = clamp(s.reputation + 10, 0, 100);
      adjustStanding('Forgeharvest', 20);
      adjustStanding('CoastalShadow', -10);
    }
  }
];

