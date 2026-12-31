import type { UniverseId } from '../types';

export interface LorebookEntry {
  id: string;
  universeId: UniverseId;
  title: string;
  category: 'World Law' | 'Story Arc' | 'Faction' | 'Character Lore' | 'Power System' | 'Secret';
  seasonOrArc: string;
  summary: string;
  content: string;
  keywords: string[];
  alwaysInject?: boolean;
}

export const LOREBOOK_DB: Record<UniverseId, LorebookEntry[]> = {
  slime: [
    {
      id: 'lb_sl_laws',
      universeId: 'slime',
      title: 'Cardinal World Laws & Voice of the World',
      category: 'World Law',
      seasonOrArc: 'All Seasons',
      summary: 'Magicule density, Naming Soul Corridors, and Skill Hierarchy (Common -> Extra -> Unique -> Ultimate).',
      content:
        'In the Cardinal World, every monster evolution is governed by the Voice of the World. Bestowing a Name establishes a permanent Soul Corridor between namer and named, consuming the namer’s magicules to evolve the recipient (Ogres -> Kijin, Goblins -> Hobgoblins). Ultimate Skills sit at the apex of reality—standard magic and Unique Skills cannot pierce an Ultimate Skill user unless the attacker wields equivalent Ultimate authority or Spiritron-class holy arts.',
      keywords: ['voice of the world', 'naming', 'magicule', 'ultimate skill', 'unique skill', 'soul corridor', 'evolution'],
      alwaysInject: true,
    },
    {
      id: 'lb_sl_s1_founding',
      universeId: 'slime',
      title: 'Season 1: Sealed Cave, Shizu & Jura Tempest Founding',
      category: 'Story Arc',
      seasonOrArc: 'Season 1 (Ep. 1–24)',
      summary: 'Veldora’s pact, Shizu’s passing, Kijin naming, Orc Disaster Geld, Milim’s visit, and Ingracia’s five children.',
      content:
        'Satoru Mikami reincarnates as a slime inside Veldora’s Sealed Cave, sharing the surname Tempest before absorbing Unlimited Imprisonment to analyze it. Rimuru unites the goblin and direwolf tribes, recruits Dwargon’s master smith Kaijin and Vesta, inherits Shizu Izawa’s human appearance and wish, names six surviving ogres into the Kijin (Benimaru, Shuna, Shion, Souei, Hakurou, Kurobee), defeats Orc Disaster Geld to form the Jura Alliance, befriends Ancient Demon Lord Milim Nava with honey, defeats Charybdis, and saves Shizu’s five summoned children (Chloe, Alice, Kenya, Ryouta, Gale) by uniting them with Greater Spirits in Ramiris’s Dwelling.',
      keywords: ['sealed cave', 'veldora', 'shizu', 'ifrit', 'orc lord', 'orc disaster', 'geld', 'milim', 'charybdis', 'dwargon', 'ingracia', 'children', 'chloe'],
    },
    {
      id: 'lb_sl_s2_harvest',
      universeId: 'slime',
      title: 'Season 2: Falmuth Invasion, Megiddo & Harvest Festival',
      category: 'Story Arc',
      seasonOrArc: 'Season 2 Part 1 (Ep. 25–36)',
      summary: 'Hinata’s ambush, Anti-Magic Area massacre, Megiddo’s 20,000-army judgment, Diablo’s summoning, and True Demon Lord evolution.',
      content:
        'Orchestrated secretly by Clayman and the Rosso Clan, Hinata Sakaguchi ambushes Rimuru while Falmuth traps Rimuru City beneath Mjurran’s Anti-Magic Area and Holy Field, killing Shion and over 100 citizens. Learning from Ellen of the Demon Lord Ascension legend, Rimuru unleashes Megiddo—water-lens sunlight beams—to harvest 10,000 enemy souls, summons Primordial Noir (naming him Diablo), evolves Great Sage into Ultimate Skill Raphael and Gluttony into Beelzebuth, revives every fallen citizen as the immortal Yomigaeri, frees Veldora in human form, and installs Youm Farmenas as King of the new allied Kingdom of Farmenas.',
      keywords: ['falmuth', 'megiddo', 'harvest festival', 'true demon lord', 'hinata', 'diablo', 'shion', 'revive', 'raphael', 'beelzebuth', 'youm', 'mjurran', 'razen'],
    },
    {
      id: 'lb_sl_s2_walpurgis',
      universeId: 'slime',
      title: 'Season 2: Walpurgis Banquet & Rise of the Octagram',
      category: 'Story Arc',
      seasonOrArc: 'Season 2 Part 2 (Ep. 37–48)',
      summary: 'Clayman’s trial, Milim’s ruse revealed, Shion’s beatdown, Guy Crimson’s recognition, and the Eight-Star Demon Lords.',
      content:
        'At the subspace Walpurgis Banquet convened by Clayman, Benimaru and Tempest’s army simultaneously crush Clayman’s puppet legion while Shuna liberates undead cardinal Adalman. Inside Walpurgis, Milim reveals she was only pretending to be mind-controlled by Clayman’s orb; Shion demolishes Clayman’s awakened form and Rimuru devours him with Beelzebuth, rescuing nine-tailed fox Kumara. Karion and Frey step down to serve Milim, Luminous Valentine unveils her true identity as the Western Church’s deity, and Rimuru names the surviving eight sovereigns the Octagram under Guy Crimson’s amused approval.',
      keywords: ['walpurgis', 'octagram', 'clayman', 'guy crimson', 'milim', 'luminous', 'leon', 'ramiris', 'daggrull', 'dino', 'kumara', 'adalman'],
    },
    {
      id: 'lb_sl_s3_founders',
      universeId: 'slime',
      title: 'Season 3: Saint-Monster Reconciliation, Rosso Clan & Grand Labyrinth',
      category: 'Story Arc',
      seasonOrArc: 'Season 3 (Ep. 49–72)',
      summary: 'Hinata’s second duel, Seven Days Clergy ambush, Mariabell Rosso’s schemes, and opening Tempest’s 100-floor dungeon.',
      content:
        'Manipulated by the Seven Days Clergy, Hinata marches toward Tempest but discovers the clergy’s betrayal during her honorable duel with Rimuru. Luminous Valentine descends to destroy the traitorous clerics and formalizes diplomatic ties between Ruberios and Tempest. Meanwhile, Mariabell Rosso and Granbell Rosso scheme behind the Western Council to ruin Tempest’s Founders Festival. Rimuru recruits Ramiris to construct the 100-floor Labyrinth—staffed by Zegion, Apito, Kumara, Adalman, and Veldora—while hosting Western kings, Elmesia of Sarion, and Lightspeed Hero Masayuki.',
      keywords: ['founders festival', 'labyrinth', 'dungeon', 'rosso', 'mariabell', 'granbell', 'seven days', 'masayuki', 'elmesia', 'zegion', 'apito', 'ruberios', 'testarossa'],
    },
    {
      id: 'lb_sl_primordials',
      universeId: 'slime',
      title: 'The Seven Primordial Daemons',
      category: 'Secret',
      seasonOrArc: 'Canon Deep Lore',
      summary: 'Rouge (Guy), Noir (Diablo), Blanc (Testarossa), Violet (Ultima), Jaune (Carrera), Vert (Misery), and Bleu (Rain).',
      content:
        'Born from the Great Spirit of Darkness at the dawn of creation, the Seven Primordials cannot truly die and outrank ordinary Demon Lords even before incarnation. Guy Crimson rules the Northern Ice Continent with Misery and Rain; Diablo willingly swore himself to Rimuru and later recruited Testarossa, Ultima, and Carrera into Tempest’s service—giving Jura Tempest four Primordials under one banner.',
      keywords: ['primordial', 'diablo', 'testarossa', 'ultima', 'carrera', 'guy', 'misery', 'rain', 'daemon'],
    },
  ],
  misfit: [
    {
      id: 'lb_mf_laws',
      universeId: 'misfit',
      title: 'Mythic Source Magic, Origin Spells & Demon Eyes',
      category: 'World Law',
      seasonOrArc: 'All Seasons',
      summary: 'The Source is the true core of existence beyond body and soul; Mythic Age magic dwarfs modern Dilhade formulas.',
      content:
        'In Dilhade, every being’s true existence resides in their Source (Konngen). Destroying a body means nothing if the Source survives—Anos can resurrect himself or allies with Ingall within seconds. Modern purebloods forgot true Mythic Age formulas and worship a fabricated Demon King name ("Avos Dilhevia"). Anos’s castle Delzogade manifests Venuzdonoa, the Abolisher of Reason, which destroys logic, destiny, and divine order alike.',
      keywords: ['source', 'venuzdonoa', 'ingall', 'delzogade', 'misfit', 'demon eyes', 'mythic age', 'avos', 'order'],
      alwaysInject: true,
    },
    {
      id: 'lb_mf_s1_necron',
      universeId: 'misfit',
      title: 'Season 1: Enrollment, The Misfit & Saving the Necron Twins',
      category: 'Story Arc',
      seasonOrArc: 'Season 1 (Ep. 1–4)',
      summary: 'Anos shatters the measurement crystal, earns the Misfit mark, and breaks Dino Jixes and Guardian of Time Eugo La Raviaz.',
      content:
        'Reincarnated 2,000 years after erecting the four-world walls with Hero Kanon, Great Spirit Reno, and Goddess Militia, Anos enrolls in Delzogade and is branded the Academy’s sole Misfit. Discovering that Elder Emperor Ivis Necron split Sasha’s source to create Misha—fating Misha to vanish on her 15th birthday—Anos travels back in time using Venuzdonoa, slays the Guardian God of Time Eugo La Raviaz, and fuses Misha and Sasha’s origins so both sisters exist permanently.',
      keywords: ['misha', 'sasha', 'necron', 'dino jixes', 'ivis', 'eugo', 'time', 'crystal', 'enrollment', 'fan union'],
    },
    {
      id: 'lb_mf_s1_tournament_azeshion',
      universeId: 'misfit',
      title: 'Season 1: Demon Sword Tournament, Azeshion & Hero Kanon',
      category: 'Story Arc',
      seasonOrArc: 'Season 1 (Ep. 5–13)',
      summary: 'Lay Glanzudlii’s duel, Melheis’s liberation, Eleonore and Zeshia’s freedom, and the reveal of Lay as Hero Kanon.',
      content:
        'Transfer student Lay Glanzudlii joins Anos’s team and enters the Midhays Demon Sword Tournament to save his spirit mother Sheila, exposing Elder Emperor Melheis’s mind-control. During the inter-academy exchange in human capital Azeshion, Anos uncovers Jerga’s millennia-old anti-demon curse and liberates living magic Eleonore Bianca and the Zeshia clones. Lay unveils his true identity as Hero Kanon—who posed as false Demon King Avos Dilhevia to absorb demon hatred so peace could endure—before Anos and Lay shatter Jerga’s Order together.',
      keywords: ['lay', 'kanon', 'tournament', 'melheis', 'azeshion', 'eleonore', 'zeshia', 'jerga', 'diego', 'evansmana', 'sheila'],
    },
    {
      id: 'lb_mf_s2_spirits_gods',
      universeId: 'misfit',
      title: 'Season 2: Great Spirit Forest Ahaarthel, Shin & Reno, and Divine Selection',
      category: 'Story Arc',
      seasonOrArc: 'Season 2 (Ep. 1–24)',
      summary: 'Heavenly Father Nousgalia’s Child of God plot, Shin and Reno’s tragedy, Misa/Avos’s salvation, and the underground Selection Judgment.',
      content:
        'Heavenly Father Nousgalia infiltrates Delzogade to birth the Child of God destined to destroy Anos. Traveling 2,000 years into the past, Anos witnesses his loyal swordsman Shin Reglia fall in love with Great Spirit Reno, birthing half-spirit Misa—whose spirit rumor was twisted into Avos Dilhevia. Anos rescues Misa without erasing her identity, defeats Nousgalia, and confronts the Selection Judgment alongside mysterious Goddess Arcana against Eques and the primordial nothingness of Graham.',
      keywords: ['ahaarthel', 'shin', 'reno', 'misa', 'avos', 'nousgalia', 'erdomaid', 'arcana', 'eques', 'graham', 'selection', 'gods'],
    },
  ],
  dxd: [
    {
      id: 'lb_dxd_laws',
      universeId: 'dxd',
      title: 'Three Factions, Evil Pieces & Sacred Gear Balance Breaker',
      category: 'World Law',
      seasonOrArc: 'All Seasons',
      summary: 'Chess-based Evil Piece reincarnation, Longinus relics, and the post-Great War Three-Faction balance.',
      content:
        'After the Great War exhausted Devils, Angels, and Fallen Angels—claiming the Biblical God and original Four Satans—Ajuka Beelzebub invented the Evil Piece system allowing High-Class Devils to reincarnate allies as King, Queen, Rook, Knight, Bishop, and Pawn (with Pawns able to Promote inside enemy territory). Sacred Gears are divine artifacts bestowed upon humans; the 13 Longinus (such as Boosted Gear, Divine Dividing, and True Longinus) possess enough power to slay gods when pushed to Balance Breaker or Juggernaut Drive.',
      keywords: ['evil piece', 'sacred gear', 'balance breaker', 'longinus', 'boosted gear', 'divine dividing', 'rating game', 'peerage', 'three factions'],
      alwaysInject: true,
    },
    {
      id: 'lb_dxd_s1_kuoh_phenex',
      universeId: 'dxd',
      title: 'Season 1: Crimson Awakening, Asia’s Rescue & Phenex Rating Game',
      category: 'Story Arc',
      seasonOrArc: 'Season 1 (Ep. 1–12)',
      summary: 'Issei’s reincarnation by Rias, Raynare’s defeat, and crashing Riser Phenex’s engagement party.',
      content:
        'Slain on his first date by rogue Fallen Angel Raynare, Issei Hyoudou is reincarnated by Rias Gremory using all eight Pawn pieces and awakens Heavenly Dragon Ddraig’s Boosted Gear. After rescuing healer Asia Argento from Raynare’s ritual, House Gremory faces immortal Riser Phenex in a Rating Game to break Rias’s arranged marriage. Though Rias forfeits to spare Issei, Issei trades his arm temporarily to Ddraig to manifest incomplete Balance Breaker, crashes Riser’s Underworld engagement banquet, and defeats Riser with holy water and dragon fire.',
      keywords: ['raynare', 'asia', 'twilight healing', 'riser', 'phenex', 'ravel', 'rating game', 'engagement', 'ddraig', 'kuoh'],
    },
    {
      id: 'lb_dxd_s2_excalibur_summit',
      universeId: 'dxd',
      title: 'Season 2: Excalibur Crisis, Kokabiel & Three-Faction Peace Summit',
      category: 'Story Arc',
      seasonOrArc: 'Season 2 (Ep. 1–12)',
      summary: 'Kiba’s Sword of Betrayer, Xenovia’s recruitment, Kokabiel’s defeat, and Red vs. White at the Peace Summit.',
      content:
        'Warmonger Cadre Kokabiel steals fragments of Excalibur to force a new war in Kuoh. Yuuto Kiba confronts Valper Galilei and Freed Sellzen, awakening Balance Breaker Sword of Betrayer to honor his fallen comrades; Xenovia joins Rias’s peerage after Kokabiel reveals the Biblical God perished in the Great War, before White Dragon Emperor Vali Lucifer descends to haul Kokabiel away. At the subsequent Three-Faction Peace Summit in Kuoh, Sirzechs, Azazel, and Archangel Michael sign a historic treaty while Issei unlocks Ascalon and clashes with Vali.',
      keywords: ['excalibur', 'kokabiel', 'kiba', 'xenovia', 'irina', 'valper', 'freed', 'summit', 'peace treaty', 'vali', 'albion', 'azazel', 'michael', 'katerea'],
    },
    {
      id: 'lb_dxd_s3_s4_loki_kyoto_sairaorg',
      universeId: 'dxd',
      title: 'Seasons 3–4: Loki’s Ragnarok, Kyoto Hero Faction & Sairaorg Bael',
      category: 'Story Arc',
      seasonOrArc: 'Seasons 3–4 (BorN & Hero)',
      summary: 'Odin and Rossweisse, Loki’s Fenrir assault, Cao Cao’s Kyoto ambush, and the Rating Game vs. Sairaorg Bael.',
      content:
        'Norse All-Father Odin visits Kuoh, leading Valkyrie Rossweisse to become Rias’s second Rook after helping repel Loki and Fenrir. During Kuoh Academy’s school trip to Kyoto, Cao Cao’s Hero Faction—wielding True Longinus, Dimension Lost, and Gram—abducts Nine-Tailed Fox Yasaka to summon Great Red; Rias’s peerage rescues Yasaka alongside young princess Kunou and Sairaorg Bael. Back in the Underworld, Issei achieves Cardinal Crimson Promotion and engages Sairaorg Bael in a legendary fistfight of pure willpower.',
      keywords: ['loki', 'odin', 'rossweisse', 'fenrir', 'kyoto', 'yasaka', 'kunou', 'cao cao', 'hero faction', 'sairaorg', 'kuroka', 'ophis', 'great red', 'diodora', 'shalba'],
    },
  ],
};

export function getUniverseLorebook(universeId: UniverseId): LorebookEntry[] {
  return LOREBOOK_DB[universeId] ?? [];
}
