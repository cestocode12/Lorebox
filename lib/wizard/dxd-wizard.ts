import { SHARED_PORTRAITS, SHARED_VOICES, type UniverseWizardCatalog, type WizardOption } from './types';

function dxdOpt(
  id: string,
  name: string,
  category: string,
  summary: string,
  traitCategory: WizardOption['traitCategory'],
  extra: Partial<Omit<WizardOption, 'id' | 'name' | 'category' | 'summary' | 'traitCategory'>> = {}
): WizardOption {
  return { id, name, category, summary, traitCategory, ...extra };
}

export const DXD_WIZARD_CATALOG: UniverseWizardCatalog = {
  universeId: 'dxd',
  systemBannerTitle: 'Kuoh · Supernatural Peerage & Sacred Gear Forge',
  systemBannerSubtitle: 'Choose your Biblical/Youkai/Dragon race, Evil Piece or Brave Saint rank, 72-Pillar Clan, Sacred Gear / Longinus, and Balance Breaker.',
  powerMetricLabel: 'Rating Power',
  backdropImage: '/images/dxd-backdrop.jpg',
  defaultPortrait: '/images/portrait-dxd.jpg',
  portraits: [SHARED_PORTRAITS[2], SHARED_PORTRAITS[0], SHARED_PORTRAITS[1]],
  randomNames: [
    'Renji Kurosawa',
    'Sora Himegami',
    'Kaito Vance',
    'Akira Fujimoto',
    'Elysia Phenex',
    'Dante Valen',
    'Haruka Shidou',
    'Lucian Gremory',
  ],
  voices: SHARED_VOICES,
  selectionSteps: [
    // STEP 2: RACE & SUPERNATURAL LINEAGE (20 Canon Races!)
    {
      id: 'dx_race',
      label: 'Race',
      title: 'Race & Supernatural Lineage',
      subtitle: 'Choose from 20 complete Three Factions, Youkai, Vampire, Norse, Magician, and Dragonkind lineages.',
      canonTag: 'Supernatural Biology',
      role: 'race',
      maxSelect: 1,
      options: [
        dxdOpt('dx_human', 'Human (Sacred Gear Host)', 'Biblical Three Factions', 'Mortal student of Kuoh Town harboring a heavenly Sacred Gear capable of rivaling gods and dragon kings.', 'SPECIES', { statBonuses: { potential: 5, willpower: 3, luck: 2 }, hpBonus: 18, epBonus: 2800 }),
        dxdOpt('dx_pure_devil', 'Pureblood High-Class Devil (72 Pillars)', 'Biblical Three Factions', 'Aristocratic Underworld noble born with bat wings, immense demonic power, and inherited clan traits.', 'SPECIES', { tierBadge: '72 Pillars', statBonuses: { magicPower: 4, charisma: 4, magicControl: 3 }, hpBonus: 24, energyBonus: 48, epBonus: 5800 }),
        dxdOpt('dx_reinc_devil', 'Reincarnated Devil (Evil Piece)', 'Biblical Three Factions', 'Reborn into a noble peerage—retaining Sacred Gear potential while gaining demonic strength and flight.', 'SPECIES', { statBonuses: { magicPower: 3, agility: 3, potential: 3 }, hpBonus: 24, energyBonus: 42, epBonus: 4600 }),
        dxdOpt('dx_extra_demon', 'Extra Demon (Ancient Non-Pillar)', 'Biblical Three Factions', 'Rare primordial devil bloodline outside the 72 Pillars bearing uncanny elemental or spatial quirks.', 'SPECIES', { statBonuses: { magicControl: 4, intelligence: 3, agility: 2 }, energyBonus: 44, epBonus: 5200 }),
        dxdOpt('dx_pure_angel', 'Pure Angel of Heaven', 'Biblical Three Factions', 'Radiant white-winged envoy of Heaven wielding pure light blades and untainted divine scripture.', 'SPECIES', { tierBadge: 'Heaven', statBonuses: { magicControl: 4, willpower: 4, charisma: 3 }, energyBonus: 48, epBonus: 5600 }),
        dxdOpt('dx_reinc_angel', 'Reincarnated Angel (Brave Saint)', 'Biblical Three Factions', 'Chosen human reborn under a Seraph’s trump card deck—bridging holy light with Sacred Gear prowess.', 'SPECIES', { statBonuses: { willpower: 3, magicControl: 3, agility: 3 }, hpBonus: 22, energyBonus: 40, epBonus: 4800 }),
        dxdOpt('dx_fallen', 'Fallen Angel (Grigori Cadre)', 'Biblical Three Factions', 'Black-winged rebel tactician hurling blazing Light Spears and wielding Azazel’s forbidden tech.', 'SPECIES', { statBonuses: { agility: 4, intelligence: 3, magicPower: 3 }, energyBonus: 42, epBonus: 5200 }),
        dxdOpt('dx_nephilim', 'Half-Fallen / Nephilim Hybrid', 'Biblical Three Factions', 'Rare child of Fallen and human/devil heritage like Akeno—channeling both Holy Lightning and dark magic.', 'SPECIES', { tierBadge: 'Hybrid', statBonuses: { magicPower: 4, agility: 3, potential: 3 }, energyBonus: 46, epBonus: 5700 }),
        dxdOpt('dx_kitsune', 'Nine-Tailed Kitsune (Kyoto Youkai)', 'Youkai & Eastern', 'Fox-spirit aristocrat of Yasaka’s Kyoto court commanding shimmering foxfire, illusions, and senjutsu.', 'SPECIES', { tierBadge: 'Youkai', statBonuses: { magicControl: 4, charisma: 4, perception: 3 }, energyBonus: 50, epBonus: 5900 }),
        dxdOpt('dx_nekoshou', 'Nekoshou (Senjutsu Cat-Youkai)', 'Youkai & Eastern', 'Rare cat-youkai lineage like Koneko & Kuroka combining monstrous physical power with nature-ki mastery.', 'SPECIES', { statBonuses: { strength: 4, agility: 3, magicControl: 3 }, hpBonus: 28, energyBonus: 36, epBonus: 5400 }),
        dxdOpt('dx_tengu', 'Mountain Tengu Warrior', 'Youkai & Eastern', 'Winged eastern sword-mystics patrolling hidden shrines with razor gale fans and swift footwork.', 'SPECIES', { statBonuses: { agility: 4, strength: 3, perception: 3 }, hpBonus: 24, epBonus: 4900 }),
        dxdOpt('dx_yukionna', 'Yuki-Onna (Frost Youkai)', 'Youkai & Eastern', 'Winter spirit capable of freezing entire city blocks in crystalline snowstorms.', 'SPECIES', { statBonuses: { magicPower: 4, magicControl: 3, charisma: 2 }, energyBonus: 44, epBonus: 4800 }),
        dxdOpt('dx_onmyouji', 'Onmyouji Scion (Five Principal Clans)', 'Youkai & Eastern', 'Master of Eastern talismans, shikigami familiars, and barrier wards from Japan’s covert clans.', 'SPECIES', { statBonuses: { intelligence: 4, magicControl: 4, perception: 2 }, energyBonus: 42, epBonus: 4700 }),
        dxdOpt('dx_carmilla', 'Carmilla Faction Vampire', 'Vampires & Mythic', 'Aristocratic night-walkers of Romania skilled in crimson mist, shadow bats, and blood charm.', 'SPECIES', { statBonuses: { agility: 4, charisma: 3, durability: 2 }, hpBonus: 26, energyBonus: 38, epBonus: 5200 }),
        dxdOpt('dx_dhampir', 'Daywalker Dhampir', 'Vampires & Mythic', 'Half-human half-vampire like Gasper—walking beneath daylight while carrying terrifying hidden bloodline magic.', 'SPECIES', { statBonuses: { magicPower: 3, perception: 3, potential: 4 }, energyBonus: 40, epBonus: 5000 }),
        dxdOpt('dx_valkyrie', 'Norse Valkyrie (Asgard)', 'Vampires & Mythic', 'Silver-armored battle maiden of Odin’s court fluent in rapid-fire Nordic runic barrages.', 'SPECIES', { tierBadge: 'Asgard', statBonuses: { magicPower: 4, magicControl: 4, willpower: 3 }, energyBonus: 48, epBonus: 5800 }),
        dxdOpt('dx_demigod', 'Mythological Demi-God', 'Vampires & Mythic', 'Mortal-born heir carrying a divine spark from the Greek, Shinto, or Hindu pantheons.', 'SPECIES', { tierBadge: 'Divine', statBonuses: { strength: 4, willpower: 4, magicPower: 4 }, hpBonus: 36, energyBonus: 52, epBonus: 7800 }),
        dxdOpt('dx_magician', 'Human Magician (Grauzauberer)', 'Vampires & Mythic', 'Scholar of the Association of Magicians weaving mathematical circles without needing devil blood.', 'SPECIES', { statBonuses: { intelligence: 5, magicControl: 4, perception: 2 }, energyBonus: 46, epBonus: 4700 }),
        dxdOpt('dx_half_dragon', 'Half-Dragon Heir', 'Dragonkind', 'Draconic blood runs hot in your veins—granting crushing strength, iron scales, and dragon-king aura.', 'SPECIES', { tierBadge: 'Dragon', statBonuses: { strength: 5, durability: 4, magicPower: 4 }, hpBonus: 44, energyBonus: 54, epBonus: 9200 }),
        dxdOpt('dx_evil_dragon', 'Dragon King / Evil Dragon Vessel', 'Dragonkind', 'Carries the soul resonance of an ancient Dragon King—making even Satan-class figures pause.', 'SPECIES', { tierBadge: 'Mythic', statBonuses: { strength: 5, magicPower: 5, durability: 4, potential: 3 }, hpBonus: 50, energyBonus: 66, epBonus: 11800 }),
      ],
    },

    // STEP 3: ORIGIN & AWAKENING (10 Canon Origins)
    {
      id: 'dx_origin',
      label: 'Awakening',
      title: 'Origin & Supernatural Awakening',
      subtitle: 'How were you pulled behind the veil of Kuoh Town and the supernatural underworld?',
      canonTag: 'Origin Story',
      role: 'origin',
      maxSelect: 1,
      options: [
        dxdOpt('do_kuoh', 'Kuoh Academy Transfer Student', 'Kuoh Town', 'Arrived at Kuoh Academy right as Fallen Angels, Stray Devils, and Excalibur thieves converged on campus.', 'ORIGIN', { statBonuses: { charisma: 2, perception: 3, potential: 3 } }),
        dxdOpt('do_ambush', 'Fallen Angel Date Ambush Survivor', 'Kuoh Town', 'Barely survived a lethal Light Spear ambush at sunset before awakening your true supernatural power.', 'ORIGIN', { statBonuses: { willpower: 4, potential: 3, luck: 2 }, hpBonus: 18 }),
        dxdOpt('do_pillar', 'Underworld 72-Pillar Noble Scion', 'Underworld', 'Raised inside grand devil citadels amid Rating Game broadcasts and arranged political treaties.', 'ORIGIN', { statBonuses: { magicPower: 3, charisma: 3, intelligence: 2 }, energyBonus: 26 }),
        dxdOpt('do_exorcist', 'Exiled Church Holy Sword Subject', 'Church & Heaven', 'Survived the ruthless Holy Sword Project alongside Freed and Kiba’s lost comrades before breaking free.', 'ORIGIN', { statBonuses: { agility: 4, strength: 2, willpower: 3 } }),
        dxdOpt('do_grigori', 'Grigori Artificial Gear Test Subject', 'Grigori', 'Worked closely inside Azazel’s secret labs calibrating Sacred Gear wavelengths and dragon cores.', 'ORIGIN', { statBonuses: { intelligence: 4, magicControl: 3, perception: 2 }, energyBonus: 24 }),
        dxdOpt('do_kyoto', 'Kyoto Youkai Diplomatic Envoy', 'Kyoto', 'Dispatched from Yasaka’s shrine city to strengthen the Eastern-Western supernatural alliance.', 'ORIGIN', { statBonuses: { charisma: 3, magicControl: 3, perception: 2 } }),
        dxdOpt('do_khaos_def', 'Khaos Brigade Defector', 'Shadow Factions', 'Walked away from the Hero Faction or Old Satan extremists carrying vital intel on their next strike.', 'ORIGIN', { statBonuses: { perception: 3, agility: 3, strength: 2 } }),
        dxdOpt('do_stray_hunter', 'Stray Devil Bounty Hunter', 'Independent', 'Made a living hunting rogue supernatural threats in alleyways long before any peerage recruited you.', 'ORIGIN', { statBonuses: { strength: 3, endurance: 3, perception: 2 }, hpBonus: 22 }),
        dxdOpt('do_rating_star', 'Young Rating Game Prodigy', 'Underworld', 'Already turned heads in youth exhibition matches with unconventional peerage tactics.', 'ORIGIN', { statBonuses: { intelligence: 3, agility: 2, charisma: 3 } }),
        dxdOpt('do_magician_app', 'Mephisto’s Arcane Apprentice', 'Magic Guilds', 'Trained under veteran magicians to analyze Sacred Gear blueprints and dimensional barriers.', 'ORIGIN', { statBonuses: { intelligence: 4, magicPower: 3 }, energyBonus: 28 }),
      ],
    },

    // STEP 4: FACTION & ALLEGIANCE (10 Canon Factions)
    {
      id: 'dx_faction',
      label: 'Faction',
      title: 'Faction & Peerage House',
      subtitle: 'Whose banner do you fight under when Rating Games, Peace Summits, and Khaos Brigade raids ignite?',
      canonTag: 'Three Factions & Beyond',
      role: 'faction',
      maxSelect: 1,
      options: [
        dxdOpt('df_gremory', 'House Gremory (Occult Research Club)', 'Underworld Houses', 'Rias Gremory’s warm, fiercely loyal Kuoh peerage—magnet for every world-shaking crisis.', 'PATH', { setFaction: 'House Gremory (ORC)', tierBadge: 'Main Cast', statBonuses: { willpower: 2, charisma: 3 } }),
        dxdOpt('df_sitri', 'House Sitri (Kuoh Student Council)', 'Underworld Houses', 'Sona Sitri’s disciplined tactical peerage governing Kuoh Academy’s northern wards.', 'PATH', { setFaction: 'House Sitri', statBonuses: { intelligence: 3, magicControl: 2 } }),
        dxdOpt('df_bael', 'House Bael & Great King Court', 'Underworld Houses', 'Sairaorg Bael’s powerhouse pillar house where raw grit and noble honor rule the Rating Games.', 'PATH', { setFaction: 'House Bael', statBonuses: { strength: 3, durability: 2 } }),
        dxdOpt('df_grigori', 'Grigori (Governor Azazel’s Cadre)', 'Three Factions', 'Fallen Angel research hub pushing Sacred Gear evolution and covert peace-keeping.', 'PATH', { setFaction: 'Grigori', statBonuses: { intelligence: 3, agility: 2 } }),
        dxdOpt('df_heaven', 'Heaven & The Church (Michael’s Court)', 'Three Factions', 'Archangel Michael, Gabriel, and Irina’s luminous guardians of holy blades and peace.', 'PATH', { setFaction: 'Heaven & Church', statBonuses: { willpower: 3, magicControl: 2 } }),
        dxdOpt('df_kyoto', 'Kyoto Youkai Faction (Yasaka’s Court)', 'Allied Pantheons', 'Ancient Japanese spirit defenders guarding Kyoto’s ley lines and Nine-Tailed heritage.', 'PATH', { setFaction: 'Kyoto Youkai', statBonuses: { magicControl: 3, perception: 2 } }),
        dxdOpt('df_norse', 'Norse Pantheon (Odin & Asgard)', 'Allied Pantheons', 'Rune-weaving Norse guardians allied with the Three Factions against Loki and Fenrir.', 'PATH', { setFaction: 'Norse Pantheon', statBonuses: { magicPower: 3, intelligence: 2 } }),
        dxdOpt('df_vali', 'Vali Team (White Dragon Emperor)', 'Rival Legends', 'Vali Lucifer, Bikou, Arthur, and Kuroka—thrill-seeking legends hunting the strongest foes alive.', 'PATH', { setFaction: 'Vali Team', tierBadge: 'Rival', statBonuses: { strength: 2, agility: 3, magicPower: 2 } }),
        dxdOpt('df_khaos_ex', 'Rogue Anti-Khaos Cell', 'Shadow Factions', 'Covert hunters tracking Cao Cao’s Hero Faction and Rizevim’s Evil Dragons.', 'PATH', { setFaction: 'Anti-Khaos Watch', statBonuses: { perception: 3, agility: 2 } }),
        dxdOpt('df_indep', 'Independent Free Agent', 'Independent', 'Bound to no King or Cardinal—free to negotiate with Devils, Angels, and Dragons alike.', 'PATH', { setFaction: 'Independent', statBonuses: { luck: 3, willpower: 2 } }),
      ],
    },

    // STEP 5: EVIL PIECE / BRAVE SAINT RANK (10 Canon Chess/Card Ranks!)
    {
      id: 'dx_piece',
      label: 'Peerage Piece',
      title: 'Evil Piece / Brave Saint Rank',
      subtitle: 'In High School DxD, your Chess Piece or Angel Card defines your combat traits, promotion rights, and peerage weight.',
      canonTag: 'Peerage System',
      role: 'power_tier',
      maxSelect: 1,
      options: [
        dxdOpt('pc_king', 'King (Sovereign Master)', 'Evil Pieces', 'Command your own 15-piece peerage set—balancing leadership, raw aura, and decisive authority.', 'INNER POWER', { tierBadge: 'King', statBonuses: { charisma: 5, magicPower: 4, willpower: 3 }, hpBonus: 32, energyBonus: 54, epBonus: 18500 }),
        dxdOpt('pc_queen', 'Queen (Value 9 — All-Rounder Ace)', 'Evil Pieces', 'Inherits the combined traits of Rook, Knight, and Bishop—the supreme vice-commander of any house.', 'INNER POWER', { tierBadge: 'Value 9', statBonuses: { magicPower: 4, agility: 3, strength: 3, magicControl: 3 }, hpBonus: 28, energyBonus: 50, epBonus: 16500 }),
        dxdOpt('pc_rook', 'Rook (Value 5 — Juggernaut)', 'Evil Pieces', 'Colossal superhuman strength and fortress-grade defense capable of shattering Rating Game arenas.', 'INNER POWER', { tierBadge: 'Value 5', statBonuses: { strength: 5, durability: 5, endurance: 3 }, hpBonus: 48, epBonus: 11200 }),
        dxdOpt('pc_knight', 'Knight (Value 3 — High-Speed Duelist)', 'Evil Pieces', 'Blistering combat velocity and reflexive swordplay designed to overwhelm foes before they blink.', 'INNER POWER', { tierBadge: 'Value 3', statBonuses: { agility: 6, perception: 3, strength: 2 }, hpBonus: 18, epBonus: 10400 }),
        dxdOpt('pc_bishop', 'Bishop (Value 3 — Arcane Specialist)', 'Evil Pieces', 'Amplified demonic spell reserves, healing arts, and Sacred Gear magic resonance.', 'INNER POWER', { tierBadge: 'Value 3', statBonuses: { magicPower: 5, magicControl: 4, intelligence: 3 }, energyBonus: 58, epBonus: 10800 }),
        dxdOpt('pc_mutated_pawn', 'Mutated Pawn (8-Piece Vessel)', 'Evil Pieces', 'Required all 8 Pawns to reincarnate—capable of explosive Promotion into Queen, Rook, Knight, or Bishop!', 'INNER POWER', { tierBadge: '8 Pawns', statBonuses: { potential: 6, willpower: 4, strength: 3 }, hpBonus: 30, energyBonus: 46, epBonus: 17800 }),
        dxdOpt('pc_pawn', 'Standard Pawn (Promotable Underdog)', 'Evil Pieces', 'Starts underestimated with value 1, yet reaches enemy territory to unlock sudden Promotion surges.', 'INNER POWER', { tierBadge: 'Balanced', statBonuses: { potential: 4, luck: 3, endurance: 2 }, epBonus: 4500 }),
        dxdOpt('pc_brave_ace', 'Brave Saint — Ace / Joker (Heaven)', 'Heaven’s Deck', 'Elite reincarnated Angel holding a trump card of Seraph Michael or Gabriel.', 'INNER POWER', { tierBadge: 'Trump Card', statBonuses: { willpower: 4, magicControl: 4, agility: 3 }, energyBonus: 52, epBonus: 14800 }),
        dxdOpt('pc_artificial', 'Grigori Down-Fall Cadre Specialist', 'Fallen Tech', 'Armed with Azazel’s custom Artificial Sacred Gear synchronization harness.', 'INNER POWER', { tierBadge: 'Cadre', statBonuses: { intelligence: 4, magicPower: 3, agility: 3 }, energyBonus: 44, epBonus: 12600 }),
        dxdOpt('pc_unbound', 'Unbound Pure Native (No Piece)', 'Independent', 'Refuses chess-piece reincarnation—relying strictly on pure bloodline, Sacred Gear, or draconic might.', 'INNER POWER', { tierBadge: 'Sovereign', statBonuses: { willpower: 4, potential: 4, magicPower: 3 }, hpBonus: 26, energyBonus: 42, epBonus: 13500 }),
      ],
    },

    // STEP 6: BLOODLINE CLAN / HERITAGE (10 Canon Houses & Bloodlines)
    {
      id: 'dx_clan',
      label: 'Bloodline Clan',
      title: '72-Pillar Clan & Mythic Heritage',
      subtitle: 'Inherit a signature supernatural bloodline trait from the Underworld Pillars or Eastern/Mythic lineages.',
      canonTag: 'Clan Trait',
      role: 'system',
      maxSelect: 1,
      options: [
        dxdOpt('cln_gremory', 'House Gremory & Bael (Power of Destruction)', '72 Pillars', 'Crimson-black annihilating energy inherited from Bael and Sirzechs’s peerless lineage.', 'GIFT OF THE WORLD', { setElement: 'Power of Destruction', statBonuses: { magicPower: 4, willpower: 2 }, energyBonus: 28 }),
        dxdOpt('cln_phenex', 'House Phenex (Immortal Flame)', '72 Pillars', 'Blazing solar wings and rapid regeneration that laughs off mortal burns and fractures.', 'GIFT OF THE WORLD', { setElement: 'Immortal Flame', statBonuses: { endurance: 3, durability: 3 }, hpBonus: 36 }),
        dxdOpt('cln_sitri', 'House Sitri (Hydro & Frost Sovereignty)', '72 Pillars', 'Razor-sharp water dragons, mist shields, and crystalline frost precision.', 'GIFT OF THE WORLD', { setElement: 'Water / Ice', statBonuses: { magicControl: 4, intelligence: 2 }, energyBonus: 26 }),
        dxdOpt('cln_agares', 'House Agares (Time & Spatial Fold)', '72 Pillars', 'Rare temporal deceleration and floating-citadel gravitational control.', 'GIFT OF THE WORLD', { setElement: 'Space / Time', statBonuses: { intelligence: 3, perception: 3 }, energyBonus: 26 }),
        dxdOpt('cln_glasya', 'House Glasya-Labolas (Gravity & Velocity)', '72 Pillars', 'High-speed acceleration and gravity-crushing melee strikes.', 'GIFT OF THE WORLD', { setElement: 'Gravity', statBonuses: { agility: 4, strength: 2 } }),
        dxdOpt('cln_lucifer', 'Original Satan Descendant (Lucifer / Leviathan)', 'Original Satans', 'Colossal primordial demonic reserves feared by modern Underworld councils.', 'GIFT OF THE WORLD', { tierBadge: 'Satan-Class', statBonuses: { magicPower: 5, charisma: 3 }, energyBonus: 42 }),
        dxdOpt('cln_himejima', 'Himejima Shinto-Fallen Heritage', 'Eastern & Hybrid', 'Five Principal Clans shrine sorcery fused with Fallen Angel Holy Lightning.', 'GIFT OF THE WORLD', { setElement: 'Holy Lightning', statBonuses: { magicPower: 3, magicControl: 3 }, energyBonus: 30 }),
        dxdOpt('cln_toujou', 'Toujou Nekoshou Senjutsu Lineage', 'Eastern & Hybrid', 'Instinctive mastery of natural life-force ki, healing purification, and devastating palm strikes.', 'GIFT OF THE WORLD', { setElement: 'Senjutsu Ki', statBonuses: { strength: 3, magicControl: 3 }, hpBonus: 20 }),
        dxdOpt('cln_pendragon', 'Pendragon Holy Sword Lineage', 'Human Legends', 'Descendant of King Arthur’s line—naturally harmonized with Caliburn, Excalibur, and holy steel.', 'GIFT OF THE WORLD', { setElement: 'Holy Steel', statBonuses: { agility: 3, strength: 3, willpower: 2 } }),
        dxdOpt('cln_common', 'Self-Made Unaffiliated Bloodline', 'Independent', 'Zero aristocratic crutches—every drop of your power was forged through sheer survival and training.', 'GIFT OF THE WORLD', { statBonuses: { potential: 4, willpower: 3, luck: 2 } }),
      ],
    },

    // STEP 7: COMBAT & SUPERNATURAL DISCIPLINE (Pick up to 2 — 12 Styles)
    {
      id: 'dx_calling',
      label: 'Combat Style',
      title: 'Combat & Rating Game Discipline',
      subtitle: 'Pick up to 2 fighting styles that define your role in Rating Games and nighttime clashes.',
      canonTag: 'Combat Arts',
      role: 'calling',
      maxSelect: 2,
      options: [
        dxdOpt('dc_brawler', 'Draconic Touki Brawler', 'Melee Styles', 'Sairaorg & Issei inspired armored brawling blending Touki shockwaves with gauntlet strikes.', 'PATH', { statBonuses: { strength: 4, durability: 2 }, hpBonus: 24, skillBonuses: [{ name: 'Draconic Brawling', category: 'POWER', bonusLevel: 5 }] }),
        dxdOpt('dc_swordsman', 'Holy-Demonic Swordsman', 'Melee Styles', 'Kiba & Xenovia style blinding blade exchanges blending sacred and demonic swords.', 'PATH', { statBonuses: { agility: 4, strength: 2 }, skillBonuses: [{ name: 'Sacred-Demonic Swordplay', category: 'SPEED', bonusLevel: 5 }] }),
        dxdOpt('dc_spear', 'Light-Spear & Halberd Lancer', 'Melee Styles', 'High-altitude Fallen Angel dives unleashing piercing spears of condensed light.', 'PATH', { statBonuses: { agility: 3, magicPower: 3 }, skillBonuses: [{ name: 'Light-Spear Mastery', category: 'SPEED', bonusLevel: 5 }] }),
        dxdOpt('dc_destruction', 'Crimson Destruction Caster', 'Arcane Styles', 'Sculpts orbs and beams of pure annihilating demonic energy across the arena.', 'PATH', { statBonuses: { magicPower: 4, magicControl: 2 }, energyBonus: 34, skillBonuses: [{ name: 'Demonic Destruction', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        dxdOpt('dc_lightning', 'Priestess of Holy Lightning', 'Arcane Styles', 'Calls down devastating twin storms of demonic thunder and purifying holy bolts.', 'PATH', { statBonuses: { magicPower: 3, magicControl: 3 }, energyBonus: 30, skillBonuses: [{ name: 'Thunder Sorcery', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        dxdOpt('dc_senjutsu', 'Senjutsu & Youjutsu Martialist', 'Eastern Arts', 'Reads enemy ki flow, disrupts internal mana channels, and unleashes nature-powered palms.', 'PATH', { statBonuses: { magicControl: 3, perception: 3 }, skillBonuses: [{ name: 'Senjutsu Flow', category: 'ENDURANCE', bonusLevel: 5 }] }),
        dxdOpt('dc_runes', 'Norse Runic Barrage Mage', 'Arcane Styles', 'Rossweisse-inspired rapid deployment of dozens of elemental and barrier rune circles.', 'PATH', { statBonuses: { intelligence: 3, magicControl: 3 }, energyBonus: 32, skillBonuses: [{ name: 'Nordic Runecraft', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        dxdOpt('dc_exorcist', 'Church Exorcist & Barrier Priest', 'Sacred Arts', 'Deploys holy seals, exorcism chains, and restorative scripture during ambushes.', 'PATH', { statBonuses: { willpower: 3, magicControl: 3 }, hpBonus: 18, skillBonuses: [{ name: 'Holy Scripture Arts', category: 'COOPERATIVENESS', bonusLevel: 4 }] }),
        dxdOpt('dc_tactician', 'Rating Game Grand Strategist', 'Tactical Styles', 'Sona-grade arena manipulation using terrain wards, feints, and chess-piece synergy.', 'PATH', { statBonuses: { intelligence: 4, charisma: 3 }, skillBonuses: [{ name: 'Rating Game Tactics', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        dxdOpt('dc_gear_master', 'Sacred Gear Resonance Specialist', 'Sacred Arts', 'Pushes Sacred Gear sub-species traits, Boost transfers, and Balance Breaker duration.', 'PATH', { statBonuses: { willpower: 3, potential: 3 }, energyBonus: 26, skillBonuses: [{ name: 'Gear Synchronization', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        dxdOpt('dc_vampire_art', 'Blood-Mist Shadow Duelist', 'Shadow Arts', 'Melts into scarlet mist to ambush enemies and drain vitality mid-clash.', 'PATH', { statBonuses: { agility: 3, charisma: 3 }, skillBonuses: [{ name: 'Crimson Mist Arts', category: 'SPEED', bonusLevel: 4 }] }),
        dxdOpt('dc_artificer', 'Grigori Gear & Magic Artificer', 'Tactical Styles', 'Modifies magic bracelets, artificial gears, and spatial scrolls between skirmishes.', 'PATH', { statBonuses: { intelligence: 4, magicControl: 2 }, skillBonuses: [{ name: 'Arcane Engineering', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
      ],
    },

    // STEP 8: ELEMENTAL & ENERGY AFFINITY (Pick up to 2 — 12 Energies)
    {
      id: 'dx_affinity',
      label: 'Energy Type',
      title: 'Supernatural Energy & Affinity',
      subtitle: 'Select up to 2 signature supernatural energies flowing through your magic circles and aura.',
      canonTag: 'Aura & Magic',
      role: 'system',
      maxSelect: 2,
      options: [
        dxdOpt('ea_destruction', 'Power of Destruction', 'Demonic', 'Crimson-black disintegrating energy that erases matter and opposing spells.', 'PERSONAL TRAITS', { setElement: 'Power of Destruction', statBonuses: { magicPower: 3 } }),
        dxdOpt('ea_dragon', 'Heavenly Dragon Aura', 'Draconic', 'Dense crimson or ivory draconic pressure capable of intimidating gods and devils alike.', 'PERSONAL TRAITS', { setElement: 'Draconic Flame', statBonuses: { strength: 2, magicPower: 2 } }),
        dxdOpt('ea_holy_light', 'Pure Holy Light', 'Sacred', 'Heaven’s radiant cleansing light—devastating against Stray Devils and dark curses.', 'PERSONAL TRAITS', { setElement: 'Holy Light', statBonuses: { willpower: 2, magicControl: 2 } }),
        dxdOpt('ea_fallen_light', 'Fallen Angel Light Spears', 'Fallen', 'Razor-sharp lances of golden-violet light hurled at supersonic speeds.', 'PERSONAL TRAITS', { setElement: 'Fallen Light', statBonuses: { agility: 2, magicPower: 2 } }),
        dxdOpt('ea_lightning', 'Holy-Demonic Thunder', 'Elemental', 'Crackling violet-gold lightning arcs shattering both demonic and sacred shields.', 'PERSONAL TRAITS', { setElement: 'Holy Lightning', statBonuses: { magicPower: 3, agility: 1 } }),
        dxdOpt('ea_phenex', 'Immortal Phenex Fire', 'Elemental', 'Blazing golden-crimson flames that simultaneously scorch foes and knit your wounds.', 'PERSONAL TRAITS', { setElement: 'Immortal Flame', statBonuses: { endurance: 2, magicPower: 2 }, hpBonus: 16 }),
        dxdOpt('ea_ice', 'Absolute Frost & Hydro', 'Elemental', 'Sub-zero ice cages and torrential water serpents shaped with clinical control.', 'PERSONAL TRAITS', { setElement: 'Water / Ice', statBonuses: { magicControl: 3, intelligence: 1 } }),
        dxdOpt('ea_senjutsu', 'Senjutsu (Nature Life-Force)', 'Eastern', 'Draw limitless ki straight from earth, sky, and living spirits—bypassing standard demonic drains.', 'PERSONAL TRAITS', { setElement: 'Senjutsu', statBonuses: { magicControl: 3, perception: 2 } }),
        dxdOpt('ea_touki', 'Touki (Internal Battle Aura)', 'Martial', 'Wrap your muscles and bones in explosive golden ki to multiply raw speed and impact.', 'PERSONAL TRAITS', { setElement: 'Touki', statBonuses: { strength: 3, durability: 2 } }),
        dxdOpt('ea_runes', 'Nordic Runic Sorcery', 'Mythic', 'Interlocking Asgardian rune arrays layering offense, shields, and reflection.', 'PERSONAL TRAITS', { setElement: 'Nordic Runes', statBonuses: { intelligence: 2, magicControl: 2 } }),
        dxdOpt('ea_shadow', 'Demonic Darkness & Abyss', 'Demonic', 'Shadow tendrils, cursed steel, and stealth veils drawn from the Underworld depths.', 'PERSONAL TRAITS', { setElement: 'Shadow', statBonuses: { agility: 2, perception: 2 } }),
        dxdOpt('ea_space_time', 'Dimensional Mist & Stasis', 'Spatial', 'Distort localized space and freeze hostile movements inside pocket illusions.', 'PERSONAL TRAITS', { setElement: 'Space / Time', statBonuses: { magicControl: 2, intelligence: 2 } }),
      ],
    },

    // STEP 9: SACRED GEAR / LONGINUS CLASS (16 Iconic Canon Sacred Gears!)
    {
      id: 'dx_sacred_gear',
      label: 'Sacred Gear',
      title: 'Sacred Gear & Longinus Manifest',
      subtitle: 'Choose from 16 complete High School DxD Longinus & Sacred Gears—or walk the pure bloodline apex without one.',
      canonTag: 'God-Slaying Artifacts',
      role: 'signature_power',
      maxSelect: 1,
      options: [
        dxdOpt('sg_boosted', 'Boosted Gear (Welsh Dragon Ddraig)', 'Longinus (Top-Tier)', 'Red Dragon Emperor’s gauntlet—double your power every ten seconds and Transfer surges to allies or weapons.', 'UNIQUE SKILL', {
          tierBadge: 'Longinus', statBonuses: { strength: 5, magicPower: 4 },
          grantAbility: {
            id: 'ab_dx_boosted', name: 'Boost & Dragon Shot', classification: 'Longinus Sacred Gear', rarity: 'Longinus', element: 'Crimson Flame',
            description: 'Double physical and aura output repeatedly, unleashing a concentrated beam of Red Dragon fire.',
            resourceType: 'aura', cost: 20, cooldown: 1, currentCooldown: 0, mastery: 34, checkBonus: 105,
            weakness: 'Over-boosting before Scale Mail taxes stamina.', evolutionTarget: 'Balance Breaker: Welsh Dragon Scale Mail',
            techniques: [{ id: 't_bg1', name: 'Boost! Boost!', cost: 12, cooldown: 0, effect: 'Double power for next clash', requirement: 'Gauntlet active' }],
          },
        }),
        dxdOpt('sg_dividing', 'Divine Dividing (Vanishing Dragon Albion)', 'Longinus (Top-Tier)', 'White Dragon Emperor’s radiant wings—halve your opponent’s power every ten seconds and add it to your own.', 'UNIQUE SKILL', {
          tierBadge: 'Longinus', statBonuses: { agility: 5, magicPower: 4 },
          grantAbility: {
            id: 'ab_dx_dividing', name: 'Divide & Half Dimension', classification: 'Longinus Sacred Gear', rarity: 'Longinus', element: 'White Dragon',
            description: 'Halve an enemy’s incoming attack or physical vigor and absorb the stolen force.',
            resourceType: 'aura', cost: 20, cooldown: 1, currentCooldown: 0, mastery: 34, checkBonus: 105,
            weakness: 'Absorbing excessive power without venting risks overload.', evolutionTarget: 'Balance Breaker: Vanishing Dragon Scale Mail',
            techniques: [{ id: 't_dd1', name: 'Divide!', cost: 14, cooldown: 0, effect: 'Halve enemy strike & absorb', requirement: 'Wings manifest' }],
          },
        }),
        dxdOpt('sg_true_longinus', 'True Longinus (Spear of Destiny)', 'Longinus (Top-Tier)', 'The First and Greatest Longinus—a holy lance radiating blinding light capable of piercing gods and Satan-class foes.', 'UNIQUE SKILL', {
          tierBadge: '1st Longinus', statBonuses: { willpower: 5, strength: 4, agility: 3 },
          grantAbility: {
            id: 'ab_dx_truelong', name: 'Holy Lance of Destiny', classification: 'Top Longinus', rarity: 'Longinus', element: 'Holy Light',
            description: 'Manifest the Spear of Destiny to cleave demonic barriers and channel Seven Treasures orbs.',
            resourceType: 'aura', cost: 24, cooldown: 2, currentCooldown: 0, mastery: 30, checkBonus: 110,
            weakness: 'Requires absolute conviction or the spear rejects its host.', evolutionTarget: 'Polarity: Truth Idea',
            techniques: [{ id: 't_tl1', name: 'Destiny Thrust', cost: 22, cooldown: 2, effect: 'Armor-piercing holy strike', requirement: 'Spear drawn' }],
          },
        }),
        dxdOpt('sg_zenith', 'Zenith Tempest', 'Longinus (Top-Tier)', 'Command weather, hurricanes, lightning, and elemental currents across an entire region effortlessly.', 'UNIQUE SKILL', {
          tierBadge: 'Longinus', statBonuses: { magicPower: 5, magicControl: 4 }, energyBonus: 32,
          grantAbility: {
            id: 'ab_dx_zenith', name: 'Tempest Sovereign Storm', classification: 'Longinus Sacred Gear', rarity: 'Longinus', element: 'Elemental Storm',
            description: 'Rewrite local weather to drop lightning, gales, and frost directly onto hostile armies.',
            resourceType: 'aura', cost: 22, cooldown: 1, currentCooldown: 0, mastery: 32, checkBonus: 102,
            weakness: 'Indoors arenas limit maximum storm altitude.', evolutionTarget: 'Elemental Sovereign Mode',
            techniques: [{ id: 't_zt1', name: 'Skyfall Tempest', cost: 20, cooldown: 1, effect: 'Area elemental barrage', requirement: 'Open air' }],
          },
        }),
        dxdOpt('sg_annihilation', 'Annihilation Maker', 'Longinus (Top-Tier)', 'Shape living, obedient supernatural monsters straight out of pure imagination and shadow.', 'UNIQUE SKILL', {
          tierBadge: 'Longinus', statBonuses: { intelligence: 5, magicPower: 4 },
          grantAbility: {
            id: 'ab_dx_annih', name: 'Genesis Beast Manifest', classification: 'Longinus Sacred Gear', rarity: 'Longinus', element: 'Imagination / Shadow',
            description: 'Conjure tailored mythical creatures with custom elemental defenses straight onto the field.',
            resourceType: 'aura', cost: 24, cooldown: 2, currentCooldown: 0, mastery: 30, checkBonus: 102,
            weakness: 'Construct complexity scales with host mental focus.', evolutionTarget: 'Anti-Monster Legion',
            techniques: [{ id: 't_am1', name: 'Forge Chimera', cost: 22, cooldown: 2, effect: 'Summon guardian beast', requirement: 'Focus' }],
          },
        }),
        dxdOpt('sg_dimension_lost', 'Dimension Lost', 'Longinus (Top-Tier)', 'Shroud entire districts in absolute silver mist that negates attacks and banishes targets into pocket space.', 'UNIQUE SKILL', {
          tierBadge: 'Longinus', statBonuses: { magicControl: 5, perception: 4 },
          grantAbility: {
            id: 'ab_dx_dimlost', name: 'Absolute Silver Mist', classification: 'Longinus Sacred Gear', rarity: 'Longinus', element: 'Spatial Mist',
            description: 'Blanket the battlefield in mist that swallows hostile projectiles and scrambles enemy senses.',
            resourceType: 'aura', cost: 22, cooldown: 2, currentCooldown: 0, mastery: 32, checkBonus: 100,
            weakness: 'Requires steady breath to maintain spatial anchor.', evolutionTarget: 'Dimension Create',
            techniques: [{ id: 't_dl1', name: 'Mist Banishment', cost: 20, cooldown: 2, effect: 'Nullify attack & relocate', requirement: 'Mist deployed' }],
          },
        }),
        dxdOpt('sg_canis', 'Canis Lykaon (Black Hound)', 'Longinus (Top-Tier)', 'Independent shadowy wolf familiar whose body morphs into razor blades slicing straight through steel.', 'UNIQUE SKILL', {
          tierBadge: 'Longinus', statBonuses: { agility: 5, perception: 4 },
          grantAbility: {
            id: 'ab_dx_canis', name: 'Blade Hound Assault', classification: 'Longinus Sacred Gear', rarity: 'Longinus', element: 'Shadow Blade',
            description: 'Unleash the autonomous jet-black hound to flank foes with shadow-forged fangs and blades.',
            resourceType: 'aura', cost: 18, cooldown: 1, currentCooldown: 0, mastery: 34, checkBonus: 100,
            weakness: 'Blinding holy radiance weakens shadow form.', evolutionTarget: 'Night Reflection',
            techniques: [{ id: 't_cl1', name: 'Shadow Fang Blitz', cost: 16, cooldown: 1, effect: 'Dual-angle ambush strike', requirement: 'Shadow' }],
          },
        }),
        dxdOpt('sg_regulus', 'Regulus Nemea (Golden Lion)', 'Longinus (Top-Tier)', 'Transformable battle axe & autonomous Golden Lion granting crushing seismic force and invulnerable pelt.', 'UNIQUE SKILL', {
          tierBadge: 'Longinus', statBonuses: { strength: 5, durability: 5 }, hpBonus: 34,
          grantAbility: {
            id: 'ab_dx_regulus', name: 'Nemean Roar & Cleave', classification: 'Longinus Sacred Gear', rarity: 'Longinus', element: 'Earth / Gold',
            description: 'Split the arena floor with Regulus Rey’s golden axe shockwave while shrugging off strikes.',
            resourceType: 'aura', cost: 20, cooldown: 1, currentCooldown: 0, mastery: 32, checkBonus: 102,
            weakness: 'Heavy swings favor direct brawls over stealth.', evolutionTarget: 'Regulus Rey Leather Rex',
            techniques: [{ id: 't_rn1', name: 'Lion’s Quake', cost: 18, cooldown: 1, effect: 'Ground-shattering strike', requirement: 'Axe manifest' }],
          },
        }),
        dxdOpt('sg_sephiroth', 'Sephiroth Graal (Chalice of Life)', 'Longinus (Top-Tier)', 'Command life, death, and soul restoration—reviving fallen allies or lifting bloodline limits.', 'UNIQUE SKILL', {
          tierBadge: 'Longinus', statBonuses: { willpower: 5, charisma: 4, magicControl: 3 }, hpBonus: 30, energyBonus: 40,
          grantAbility: {
            id: 'ab_dx_graal', name: 'Chalice of Life & Soul', classification: 'Longinus Sacred Gear', rarity: 'Longinus', element: 'Life / Soul',
            description: 'Restore allies from the brink of death and remove supernatural weaknesses temporarily.',
            resourceType: 'aura', cost: 24, cooldown: 2, currentCooldown: 0, mastery: 30, checkBonus: 98,
            weakness: 'Support-oriented artifact demands guarded positioning.', evolutionTarget: 'True Grail Sanctuary',
            techniques: [{ id: 't_sg1', name: 'Soul Revival', cost: 24, cooldown: 2, effect: 'Major heal & purge curses', requirement: 'Chalice active' }],
          },
        }),
        dxdOpt('sg_sword_birth', 'Sword Birth (Kiba’s Heritage)', 'High-Tier Sacred Gears', 'Manifest endless demonic swords of flame, frost, lightning, or shadow-eating steel.', 'UNIQUE SKILL', {
          statBonuses: { agility: 4, magicControl: 4 },
          grantAbility: {
            id: 'ab_dx_swordbirth', name: 'Holy-Demonic Sword Forge', classification: 'Sacred Gear', rarity: 'Unique', element: 'Shadow / Light',
            description: 'Conjure custom elemental demonic swords and erupt blade fields across the ground.',
            resourceType: 'aura', cost: 16, cooldown: 0, currentCooldown: 0, mastery: 36, checkBonus: 96,
            weakness: 'Individual blades shatter against overwhelming brute force.', evolutionTarget: 'Balance Breaker: Sword of Betrayer',
            techniques: [{ id: 't_sb1', name: 'Blade Field Eruption', cost: 18, cooldown: 1, effect: 'Trap area in demonic blades', requirement: 'Open floor' }],
          },
        }),
        dxdOpt('sg_twilight', 'Twilight Healing (Asia’s Heritage)', 'High-Tier Sacred Gears', 'Emerald rings radiating miraculous healing that mends Devils, Angels, Dragons, and Humans alike.', 'UNIQUE SKILL', {
          statBonuses: { willpower: 4, charisma: 4 }, hpBonus: 32, energyBonus: 34,
          grantAbility: {
            id: 'ab_dx_twilight', name: 'Emerald Twilight Restoration', classification: 'Sacred Gear', rarity: 'Unique', element: 'Emerald Light',
            description: 'Bathe yourself and allies in radiant emerald rings restoring severe wounds instantly.',
            resourceType: 'aura', cost: 14, cooldown: 1, currentCooldown: 0, mastery: 38, checkBonus: 92,
            weakness: 'Purely restorative without offensive bursts.', evolutionTarget: 'Twilight Saint Sanctuary',
            techniques: [{ id: 't_th1', name: 'Sanctuary Ring', cost: 14, cooldown: 1, effect: 'Restore Health & calm panic', requirement: 'Focus' }],
          },
        }),
        dxdOpt('sg_balor', 'Forbidden Balor View (Gasper’s Eye)', 'High-Tier Sacred Gears', 'Freeze time for anything caught inside your field of vision—locking deadly foes mid-strike.', 'UNIQUE SKILL', {
          statBonuses: { perception: 5, magicPower: 4 },
          grantAbility: {
            id: 'ab_dx_balor', name: 'Temporal Gaze Freeze', classification: 'Sacred Gear', rarity: 'Unique', element: 'Time / Shadow',
            description: 'Halt opponents and projectiles inside your sightline for decisive tactical openings.',
            resourceType: 'aura', cost: 20, cooldown: 2, currentCooldown: 0, mastery: 30, checkBonus: 98,
            weakness: 'Immense enemies with superior aura can break free early.', evolutionTarget: 'Forbidden Invade Balor the Beast',
            techniques: [{ id: 't_fb1', name: 'Time Lock', cost: 18, cooldown: 2, effect: 'Freeze target in place', requirement: 'Line of sight' }],
          },
        }),
        dxdOpt('sg_twice', 'Twice Critical', 'High-Tier Sacred Gears', 'Compact crimson gauntlet doubling combat power swiftly—agile precursor to Balance Breaker mastery.', 'UNIQUE SKILL', {
          statBonuses: { strength: 4, agility: 3 },
          grantAbility: {
            id: 'ab_dx_twice', name: 'Critical Double Surge', classification: 'Sacred Gear', rarity: 'Rare', element: 'Crimson Aura',
            description: 'Double strike power instantaneously with zero heavy windup.',
            resourceType: 'aura', cost: 12, cooldown: 0, currentCooldown: 0, mastery: 40, checkBonus: 90,
            weakness: 'Lower ceiling than a full Longinus.', evolutionTarget: 'Crimson Extinct Dragonar',
            techniques: [{ id: 't_tc1', name: 'Flash Surge', cost: 12, cooldown: 0, effect: 'Instant double-force blow', requirement: 'Melee' }],
          },
        }),
        dxdOpt('sg_blacksmith', 'Blade Blacksmith', 'High-Tier Sacred Gears', 'Forge radiant holy swords tailored to purge Stray Devils, Fallen curses, and dark beasts.', 'UNIQUE SKILL', {
          statBonuses: { strength: 3, willpower: 4 },
          grantAbility: {
            id: 'ab_dx_blacksmith', name: 'Sacred Blade Forge', classification: 'Sacred Gear', rarity: 'Unique', element: 'Holy Steel',
            description: 'Manifest luminous holy swords on demand and arm your entire squad.',
            resourceType: 'aura', cost: 16, cooldown: 1, currentCooldown: 0, mastery: 36, checkBonus: 94,
            weakness: 'Holy steel burns unshielded devils who touch it.', evolutionTarget: 'Sacred Armory Balance Breaker',
            techniques: [{ id: 't_bb1', name: 'Radiant Edge', cost: 16, cooldown: 1, effect: 'Purifying holy slash', requirement: 'Focus' }],
          },
        }),
        dxdOpt('sg_downfall', 'Down Fall Dragon Spear (Artificial)', 'Artificial & Pure', 'Azazel’s masterpiece artificial Sacred Gear channeling Dragon King Fafnir’s golden lightning.', 'UNIQUE SKILL', {
          tierBadge: 'Grigori', statBonuses: { intelligence: 4, magicPower: 4, agility: 3 },
          grantAbility: {
            id: 'ab_dx_downfall', name: 'Fafnir Golden Lance', classification: 'Artificial Sacred Gear', rarity: 'Unique', element: 'Golden Lightning',
            description: 'Manifest Azazel’s golden dragon spear and clad yourself in gleaming scale armor.',
            resourceType: 'aura', cost: 20, cooldown: 1, currentCooldown: 0, mastery: 34, checkBonus: 100,
            weakness: 'Requires occasional Grigori crystal calibration.', evolutionTarget: 'Down Fall Dragon Another Armor',
            techniques: [{ id: 't_df1', name: 'Golden Pike', cost: 18, cooldown: 1, effect: 'High-voltage piercing thrust', requirement: 'Bracelet equipped' }],
          },
        }),
        dxdOpt('sg_none_pure', 'No Sacred Gear (Pure Bloodline Apex)', 'Artificial & Pure', 'Like Rias, Sairaorg, and Sirzechs—rely 100% on peerless bloodline magic, Touki, or martial supremacy.', 'UNIQUE SKILL', {
          tierBadge: 'Pure Mastery', statBonuses: { magicPower: 4, strength: 4, durability: 3 }, hpBonus: 28, energyBonus: 36,
          grantAbility: {
            id: 'ab_dx_pure', name: 'Sovereign Bloodline Overdrive', classification: 'Pure Supernatural Art', rarity: 'Unique', element: 'Pure Aura',
            description: 'Release untamed clan power and dense Touki that overwhelms Sacred Gear gimmicks by sheer output.',
            resourceType: 'aura', cost: 18, cooldown: 1, currentCooldown: 0, mastery: 38, checkBonus: 98,
            weakness: 'Relies entirely on your own trained reserves.', evolutionTarget: 'Satan-Class Transcendence',
            techniques: [{ id: 't_pa1', name: 'Sovereign Pulse', cost: 18, cooldown: 1, effect: 'Crush surrounding wards', requirement: 'Full focus' }],
          },
        }),
      ],
    },

    // STEP 10: BALANCE BREAKER & EVOLUTION PATH (8 Canon Evolutions)
    {
      id: 'dx_evolution',
      label: 'Balance Breaker',
      title: 'Balance Breaker & Evolution Path',
      subtitle: 'Define the ultimate transformation sleeping inside your Sacred Gear or Bloodline.',
      canonTag: 'Forbidden Awakening',
      role: 'system',
      maxSelect: 1,
      options: [
        dxdOpt('bb_scalemail', 'Draconic Scale Mail Armor', 'Armor Forms', 'Full crimson or ivory dragon-plate armor granting blazing flight and devastating offensive multipliers.', 'INNER POWER', { tierBadge: 'Scale Mail', statBonuses: { durability: 3, strength: 3 }, hpBonus: 26 }),
        dxdOpt('bb_subspecies', 'Custom Sub-Species Balance Breaker', 'Unique Variants', 'Your personality warped your gear into an unprecedented variant nobody in Grigori has catalogued.', 'INNER POWER', { tierBadge: 'Sub-Species', statBonuses: { intelligence: 3, potential: 4 }, energyBonus: 30 }),
        dxdOpt('bb_juggernaut', 'Juggernaut Drive (Forbidden Chant)', 'Forbidden Forms', 'Shatter every limiter with the ancient dragon chant—immense cataclysmic power at lethal stamina risk.', 'INNER POWER', { tierBadge: 'Forbidden', statBonuses: { magicPower: 5, strength: 4 }, epBonus: 8500 }),
        dxdOpt('bb_cardinal', 'Cardinal Crimson Promotion (Queen)', 'Royal Forms', 'Harmonize with the Heavenly Dragon to shed curses and switch freely between Pawn, Rook, Knight, Bishop, and Queen modes.', 'INNER POWER', { tierBadge: 'Cardinal', statBonuses: { charisma: 3, magicPower: 3, agility: 3 }, epBonus: 7200 }),
        dxdOpt('bb_empireo', 'Empireo Juggernaut Overdrive', 'Royal Forms', 'Silver-white controlled overdrive compressing half-dimension power without sacrificing sanity.', 'INNER POWER', { tierBadge: 'Empireo', statBonuses: { agility: 4, magicControl: 4 }, epBonus: 7400 }),
        dxdOpt('bb_sword_betrayer', 'Holy-Demonic Fusion (Sword of Betrayer)', 'Blade Forms', 'Impossible union of demonic darkness and holy radiance inside a single shimmering blade.', 'INNER POWER', { statBonuses: { agility: 3, magicControl: 4 }, energyBonus: 24 }),
        dxdOpt('bb_satan_apex', 'Satan-Class True Magic Transcendence', 'Pure Bloodline', 'For purebloods and magicians—expand your aura into a domain rivaling the Four Great Satans.', 'INNER POWER', { statBonuses: { magicPower: 4, willpower: 4 }, energyBonus: 36 }),
        dxdOpt('bb_dormant', 'Dormant Seed — Awaken Through Story', 'Story Growth', 'Keep your Balance Breaker locked until a climactic duel or vow shatters your limits in-game.', 'INNER POWER', { tierBadge: 'Story Arc', statBonuses: { potential: 5, luck: 3 } }),
      ],
    },

    // STEP 11: SUPERNATURAL TRAITS & EDGE (Pick up to 2 — 10 Canon Traits)
    {
      id: 'dx_traits',
      label: 'Combat Edge',
      title: 'Supernatural Traits & Combat Edge',
      subtitle: 'Pick up to 2 distinct edges that keep you alive in Rating Games and faction ambushes.',
      canonTag: 'Personal Edge',
      role: 'system',
      maxSelect: 2,
      options: [
        dxdOpt('dt_spirit', 'Unbreakable Peerage Spirit', 'Resolve', 'Refuse to stay down when your King or comrades are threatened—pushing Balance Breaker past fatigue.', 'PERSONAL TRAITS', { statBonuses: { willpower: 3, endurance: 2 } }),
        dxdOpt('dt_ki_sense', 'Ki & Aura Sensitivity', 'Perception', 'Detect concealed Fallen Angels, Stray Devils, and disguised Sacred Gear hosts across blocks.', 'PERSONAL TRAITS', { statBonuses: { perception: 4, magicControl: 1 } }),
        dxdOpt('dt_holy_tol', 'Holy-Weapon Tolerance', 'Resistance', 'Endure sacred light and church barriers far better than ordinary Underworld devils.', 'PERSONAL TRAITS', { statBonuses: { durability: 3, willpower: 2 } }),
        dxdOpt('dt_flight', 'High-Speed Aerial Dominance', 'Mobility', 'Execute sharp supersonic turns and high-altitude dives with effortless wing control.', 'PERSONAL TRAITS', { statBonuses: { agility: 4 } }),
        dxdOpt('dt_dragon_slayer', 'Dragon-Slayer Poise', 'Combat', 'Trained specifically to read draconic breath telegraphs and slip inside towering reach.', 'PERSONAL TRAITS', { statBonuses: { strength: 2, perception: 3 } }),
        dxdOpt('dt_instant_circle', 'Chantless Magic Circle Weave', 'Arcane', 'Snap complex Underworld or Norse magic circles open in a heartbeat without verbal chants.', 'PERSONAL TRAITS', { statBonuses: { magicControl: 4 } }),
        dxdOpt('dt_crowd', 'Rating Game Showstopper', 'Social', 'Thrive under Underworld broadcasts—your bold gambits inspire allies and rattle noble opponents.', 'PERSONAL TRAITS', { statBonuses: { charisma: 4, luck: 1 } }),
        dxdOpt('dt_recovery', 'Rapid Demonic / Senjutsu Recovery', 'Vitality', 'Regain spent aura and close battle bruises swiftly between Rating Game rounds.', 'PERSONAL TRAITS', { statBonuses: { endurance: 3 }, hpBonus: 22 }),
        dxdOpt('dt_stealth', 'Presence Erasure', 'Stealth', 'Mask your supernatural scent completely so you pass as an ordinary Kuoh student at noon.', 'PERSONAL TRAITS', { statBonuses: { perception: 2, agility: 3 } }),
        dxdOpt('dt_diplomat', 'Three-Faction Peace Broker', 'Social', 'Speak smoothly with Devils, Angels, Fallen, and Youkai alike without sparking ancient grudges.', 'PERSONAL TRAITS', { statBonuses: { charisma: 3, intelligence: 2 } }),
      ],
    },

    // STEP 12: STARTING RELIC & ARMAMENT (10 Canon DxD Items)
    {
      id: 'dx_gear',
      label: 'Relic Gear',
      title: 'Starting Relic & Armament',
      subtitle: 'Equip one authentic High School DxD treasure, blade, or Rating Game artifact for your debut.',
      canonTag: 'Supernatural Gear',
      role: 'gear',
      maxSelect: 1,
      options: [
        dxdOpt('dxg_tears', 'Phoenix Tears Vial (House Phenex)', 'Consumables', 'Priceless crimson elixir capable of healing fatal wounds instantaneously during a crisis.', 'PATH', {
          hpBonus: 22,
          grantItem: { id: 'it_dx_tears', name: 'Phoenix Tears Vial', category: 'Consumable', rarity: 'Legendary', quantity: 2, equipped: false, description: 'Restores Health completely and heals severe wounds instantly.', effectText: '+95 Health on use' },
        }),
        dxdOpt('dxg_excalibur', 'Excalibur Fragment Blade', 'Weapons', 'Reforged shard of the legendary Holy Sword—blazing with blinding anti-demon radiance.', 'PATH', {
          statBonuses: { agility: 2, willpower: 2 },
          grantItem: { id: 'it_dx_excal', name: 'Excalibur Fragment Blade', category: 'Weapon', rarity: 'Legendary', quantity: 1, equipped: true, description: 'Holy sword fragment pulsing with purifying silver-gold light.', statBonuses: { agility: 4, strength: 3 } },
        }),
        dxdOpt('dxg_gram', 'Gram-Lineage Demonic Sword', 'Weapons', 'Dark dragon-slaying sword humming with predatory Underworld steel.', 'PATH', {
          statBonuses: { strength: 3, magicPower: 1 },
          grantItem: { id: 'it_dx_gram', name: 'Demonic Dragon-Slayer Blade', category: 'Weapon', rarity: 'Epic', quantity: 1, equipped: true, description: 'Razor-edged dark sword capable of cleaving draconic scales.', statBonuses: { strength: 4, magicPower: 3 } },
        }),
        dxdOpt('dxg_bracelet', 'Grigori Gear-Sync Bracelet', 'Artifacts', 'Azazel-engineered focus band reducing Sacred Gear aura drain and stabilizing Boosts.', 'PATH', {
          energyBonus: 28,
          grantItem: { id: 'it_dx_sync', name: 'Grigori Gear-Sync Bracelet', category: 'Accessory', rarity: 'Epic', quantity: 1, equipped: true, description: 'Stabilizes Sacred Gear output and boosts aura efficiency.', statBonuses: { magicControl: 4, intelligence: 2 } },
        }),
        dxdOpt('dxg_uniform', 'Reinforced Kuoh Academy Blazer', 'Armor', 'Tailored with concealed Underworld magic threads that deflect Light Spears and blades.', 'PATH', {
          statBonuses: { durability: 3 },
          grantItem: { id: 'it_dx_blazer', name: 'Enchanted Kuoh Academy Blazer', category: 'Armor', rarity: 'Rare', quantity: 1, equipped: true, description: 'Crisp academy uniform lined with defensive magic weave.', statBonuses: { durability: 4, charisma: 2 } },
        }),
        dxdOpt('dxg_rune_charm', 'Odin’s Norse Rune Talisman', 'Artifacts', 'Engraved Asgardian medallion amplifying elemental defense and runic casts.', 'PATH', {
          statBonuses: { magicPower: 2, magicControl: 2 },
          grantItem: { id: 'it_dx_rune', name: 'Odin’s Norse Rune Talisman', category: 'Accessory', rarity: 'Epic', quantity: 1, equipped: true, description: 'Channels Nordic defensive and elemental runes automatically.', statBonuses: { magicPower: 3, durability: 3 } },
        }),
        dxdOpt('dxg_earclip', 'Rating Game Tactical Earclip', 'Accessories', 'Encrypted Underworld crystal transceiver linking your peerage across dimensional arenas.', 'PATH', {
          statBonuses: { perception: 3 },
          grantItem: { id: 'it_dx_clip', name: 'Rating Game Tactical Earclip', category: 'Accessory', rarity: 'Rare', quantity: 1, equipped: true, description: 'Maintains instant tactical communications across barrier fields.', statBonuses: { perception: 4, intelligence: 2 } },
        }),
        dxdOpt('dxg_bracers', 'Dragon-Scale Touki Bracers', 'Armor', 'Heavy gauntlets forged to focus explosive Touki and unarmed brawling strikes.', 'PATH', {
          statBonuses: { strength: 3 },
          grantItem: { id: 'it_dx_bracer', name: 'Dragon-Scale Touki Bracers', category: 'Weapon', rarity: 'Epic', quantity: 1, equipped: true, description: 'Reinforces punches and blocks incoming blades cleanly.', statBonuses: { strength: 5, durability: 2 } },
        }),
        dxdOpt('dxg_scripture', 'Holy Cross & Barrier Scripture', 'Artifacts', 'Church-blessed silver cross deploying defensive holy barriers on command.', 'PATH', {
          statBonuses: { willpower: 3 },
          grantItem: { id: 'it_dx_cross', name: 'Silver Barrier Scripture', category: 'Artifact', rarity: 'Rare', quantity: 1, equipped: true, description: 'Projects purifying wards against Stray Devils and curses.', statBonuses: { willpower: 4, magicControl: 2 } },
        }),
        dxdOpt('dxg_flyer', 'House Teleportation Circle Medallion', 'Artifacts', 'Instant Underworld summoning crest allowing swift arrival to Kuoh or Gremory Territory.', 'PATH', {
          statBonuses: { luck: 3 },
          grantItem: { id: 'it_dx_crest', name: 'Underworld Summoning Crest', category: 'Accessory', rarity: 'Rare', quantity: 1, equipped: true, description: 'Activates an instant crimson magic circle for emergency extraction.', statBonuses: { agility: 3, luck: 3 } },
        }),
      ],
    },
  ],
};
