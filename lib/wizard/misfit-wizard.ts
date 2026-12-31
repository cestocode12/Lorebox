import { SHARED_PORTRAITS, SHARED_VOICES, type UniverseWizardCatalog, type WizardOption } from './types';

function misfitOpt(
  id: string,
  name: string,
  category: string,
  summary: string,
  traitCategory: WizardOption['traitCategory'],
  extra: Partial<Omit<WizardOption, 'id' | 'name' | 'category' | 'summary' | 'traitCategory'>> = {}
): WizardOption {
  return { id, name, category, summary, traitCategory, ...extra };
}

export const MISFIT_WIZARD_CATALOG: UniverseWizardCatalog = {
  universeId: 'misfit',
  systemBannerTitle: 'Delzogade · Mythic Source Forge',
  systemBannerSubtitle: 'Construct your Demon/Spirit/Hero lineage, Source Architecture, Magic Eyes, Ancient Spells, Gyze Role, and Magic Sword.',
  powerMetricLabel: 'Source Output',
  backdropImage: '/images/misfit-backdrop.jpg',
  defaultPortrait: '/images/portrait-misfit.jpg',
  portraits: [SHARED_PORTRAITS[1], SHARED_PORTRAITS[0], SHARED_PORTRAITS[2]],
  randomNames: [
    'Selene Veyr',
    'Karius Necron',
    'Valen Arzen',
    'Noctis Delm',
    'Iris Orvelia',
    'Damien Reglia',
    'Caelum Ivis',
    'Seraphina Milt',
  ],
  voices: SHARED_VOICES,
  selectionSteps: [
    // STEP 2: RACE & SOURCE LINEAGE (18 Canon Races!)
    {
      id: 'mf_race',
      label: 'Race',
      title: 'Race & Source Lineage',
      subtitle: 'Choose from 18 complete Dilhade, Aharthern, Azeshion, Underground, and Mythic Age lineages.',
      canonTag: 'World of Militia',
      role: 'race',
      maxSelect: 1,
      options: [
        misfitOpt('ms_hybrid', 'Hybrid Demon (Modern Dilhade)', 'Demonkind', 'Mixed-blood demon looked down upon by rigid Royalists—yet blessed with flexible, resilient sources that shatter dogma.', 'SPECIES', { statBonuses: { intelligence: 3, willpower: 3, potential: 4 }, hpBonus: 18, energyBonus: 28, epBonus: 3600 }),
        misfitOpt('ms_pureblood', 'Pureblood Royal Demon', 'Demonkind', 'Aristocratic descendant of the Seven Elder Demon Emperors bearing vast innate source volume and imperial poise.', 'SPECIES', { tierBadge: 'Royal', statBonuses: { magicPower: 4, charisma: 3, magicControl: 3 }, energyBonus: 48, epBonus: 5800 }),
        misfitOpt('ms_mythic_demon', 'Reincarnated Mythic Age Demon', 'Demonkind', 'Veteran of the great war 2,000 years ago whose lost multi-layer formulas shatter modern Delzogade crystals.', 'SPECIES', { tierBadge: 'Mythic', statBonuses: { magicPower: 5, magicControl: 5, intelligence: 3 }, hpBonus: 30, energyBonus: 68, epBonus: 12500 }),
        misfitOpt('ms_crimson_noble', 'Crimson-Blooded Sovereign Scion', 'Demonkind', 'Heir to a direct blood-line of the original Founder’s subordinate houses, carrying searing demonic reserves.', 'SPECIES', { statBonuses: { magicPower: 4, strength: 3, willpower: 2 }, hpBonus: 24, energyBonus: 44, epBonus: 6200 }),
        misfitOpt('ms_magic_born', 'Abyssal Magic-Born', 'Demonkind', 'Synthesized directly from pure condensed demonic spellcraft in the deep eras of Dilhade.', 'SPECIES', { statBonuses: { magicControl: 5, intelligence: 3, durability: 2 }, energyBonus: 52, epBonus: 5900 }),
        misfitOpt('ms_half_spirit', 'Half-Demon Half-Spirit', 'Spirits of Aharthern', 'Born of demon blood and spirit lore like Misa Ilioroagu—anchored by both flesh and whispered legend.', 'SPECIES', { tierBadge: 'Rare', statBonuses: { magicControl: 4, charisma: 4, perception: 3 }, energyBonus: 46, epBonus: 5600 }),
        misfitOpt('ms_lore_spirit', 'Pure Lore Spirit', 'Spirits of Aharthern', 'Manifested entirely from rumor and tradition within the Great Spirit Forest Aharthern; immortal while your tale lives.', 'SPECIES', { statBonuses: { magicControl: 4, agility: 3, perception: 4 }, energyBonus: 50, epBonus: 5400 }),
        misfitOpt('ms_great_spirit', 'Great Spirit Offshoot', 'Spirits of Aharthern', 'Echo of Mother of Spirits Reno or Shin Reglia’s legacy—capable of altering ambient magical laws by sheer presence.', 'SPECIES', { tierBadge: 'Mythic', statBonuses: { magicPower: 4, magicControl: 5, charisma: 3 }, energyBonus: 62, epBonus: 8800 }),
        misfitOpt('ms_mother_tree', 'Aharthern Tree Guardian', 'Spirits of Aharthern', 'Ancient spirit bound to the Mother Tree Enyunien, manipulating illusions, mist, and living forest barriers.', 'SPECIES', { statBonuses: { endurance: 3, magicControl: 4, perception: 3 }, hpBonus: 26, energyBonus: 42, epBonus: 5100 }),
        misfitOpt('ms_azeshion_human', 'Azeshion Hero Candidate', 'Humans & Heroes', 'Elite graduate of Hero Academy Arzenon drilled in holy water arenas, sacred blades, and Ask source linking.', 'SPECIES', { statBonuses: { agility: 3, willpower: 4, strength: 2 }, hpBonus: 24, energyBonus: 32, epBonus: 4800 }),
        misfitOpt('ms_kanon_vessel', 'Reincarnated Seven-Source Hero', 'Humans & Heroes', 'Inheritor of Hero Kanon’s multi-source lineage—capable of refusing death so long as even one source endures.', 'SPECIES', { tierBadge: 'Mythic', statBonuses: { strength: 4, agility: 4, willpower: 5 }, hpBonus: 36, energyBonus: 54, epBonus: 11200 }),
        misfitOpt('ms_holy_human', 'Holy-Water Blessed Knight', 'Humans & Heroes', 'Human knight bathed in Azeshion’s sacred waters, carrying blazing anti-demon light and indomitable resolve.', 'SPECIES', { statBonuses: { strength: 3, durability: 3, willpower: 3 }, hpBonus: 28, epBonus: 4100 }),
        misfitOpt('ms_magic_knight', 'Ancient Azeshion Tactician', 'Humans & Heroes', 'Reincarnated strategist from the human-demon peace accords fluent in both holy and demonic scripts.', 'SPECIES', { statBonuses: { intelligence: 4, charisma: 3, magicControl: 3 }, energyBonus: 36, epBonus: 4900 }),
        misfitOpt('ms_dragon_people', 'Underground Dragon-Kin (Gadeisiola)', 'Dragons & Underground', 'Warrior from the subterranean world beneath Dilhade bearing hardened scales and dragon-breath magic.', 'SPECIES', { tierBadge: 'Elite', statBonuses: { strength: 4, durability: 4, endurance: 3 }, hpBonus: 44, energyBonus: 38, epBonus: 6800 }),
        misfitOpt('ms_giordal', 'Giordal Dragon-Blessed', 'Dragons & Underground', 'Devout warrior of the subterranean Dragon Empire blessed by ancient dragon covenants.', 'SPECIES', { statBonuses: { durability: 4, magicPower: 3, willpower: 3 }, hpBonus: 38, energyBonus: 40, epBonus: 6400 }),
        misfitOpt('ms_god_vessel', 'Divine Order Vessel (God’s Apostle)', 'Divine & Abyssal', 'Mortal frame inhabited by an echo of the Gods of Order—enforcing absolute cosmic laws of creation or time.', 'SPECIES', { tierBadge: 'Divine', statBonuses: { magicPower: 5, willpower: 4, magicControl: 4 }, energyBonus: 64, epBonus: 10200 }),
        misfitOpt('ms_chaos_born', 'Destruction-Touched Anomaly', 'Divine & Abyssal', 'Born near the fractured Order of Destruction; divine chains snap simply by touching your aura.', 'SPECIES', { tierBadge: 'Mythic', statBonuses: { magicPower: 5, strength: 4, potential: 4 }, hpBonus: 34, energyBonus: 66, epBonus: 11800 }),
        misfitOpt('ms_misfit_unknown', 'Unclassified Misfit Anomaly', 'Divine & Abyssal', 'No bloodline registry in Dilhade, Azeshion, or Heaven recognizes what you are—only that crystals shatter when they measure you.', 'SPECIES', { tierBadge: 'Misfit', statBonuses: { potential: 6, magicPower: 4, willpower: 4 }, energyBonus: 58, epBonus: 9800 }),
      ],
    },

    // STEP 3: ERA OF ORIGIN (10 Canon Origins)
    {
      id: 'mf_origin',
      label: 'Origin Era',
      title: 'Era & Background of Origin',
      subtitle: 'Did you awaken from the Mythic Age 2,000 years ago, or rise amid modern Dilhade’s conspiracies?',
      canonTag: 'Chronicle Entry',
      role: 'origin',
      maxSelect: 1,
      options: [
        misfitOpt('mo_mythic_vet', 'Mythic Age War Veteran (2,000 Years Ago)', 'Age of Myths', 'You remember the true Demon King of Tyranny before the Four Walls split the world—and notice history has been rewritten.', 'ORIGIN', { tierBadge: 'Mythic', statBonuses: { magicControl: 4, intelligence: 3, willpower: 2 }, energyBonus: 36 }),
        misfitOpt('mo_misfit_exam', 'Delzogade Crystal-Shattering Examinee', 'Modern Dilhade', 'Your entrance exam blew the magic measurement crystal to dust and branded you with the inverted Misfit hexagram.', 'ORIGIN', { statBonuses: { magicPower: 3, willpower: 3, potential: 3 } }),
        misfitOpt('mo_erased_house', 'Heir of an Erased Noble House', 'Modern Dilhade', 'Someone expunged your family from Dilhade archives to hide the Founder’s true name.', 'ORIGIN', { statBonuses: { intelligence: 3, perception: 3, charisma: 2 } }),
        misfitOpt('mo_aharthern', 'Child of Great Spirit Forest Aharthern', 'Spirit Realm', 'Raised among shifting mist paths and ancient spirit riddles where rumors become physical steel.', 'ORIGIN', { statBonuses: { magicControl: 3, perception: 3, agility: 2 }, energyBonus: 28 }),
        misfitOpt('mo_arzenon', 'Hero Academy Arzenon Exchange Student', 'Azeshion', 'Sent across the border under the historic Inter-Academy Exchange program to witness Dilhade’s strength firsthand.', 'ORIGIN', { statBonuses: { strength: 2, agility: 3, willpower: 3 }, hpBonus: 20 }),
        misfitOpt('mo_gadeisiola', 'Exile from Underground Gadeisiola', 'Underground', 'Ascended through forgotten fissures from the subterranean realms carrying dragon-forged secrets.', 'ORIGIN', { statBonuses: { durability: 3, strength: 3, endurance: 2 }, hpBonus: 26 }),
        misfitOpt('mo_avos_whistle', 'Avos Dilhevia Conspiracy Investigator', 'Modern Dilhade', 'You uncovered proof that the name “Avos Dilhevia” is a fabricated spirit lore planted across the academy.', 'ORIGIN', { statBonuses: { intelligence: 4, perception: 3, luck: 2 } }),
        misfitOpt('mo_royalist_def', 'Former Royalist Pureblood Defector', 'Modern Dilhade', 'Turned your back on bloodline supremacy after witnessing a Hybrid outclass an Elder Emperor’s heir.', 'ORIGIN', { statBonuses: { charisma: 3, magicPower: 2, willpower: 3 } }),
        misfitOpt('mo_elder_scion', 'Seven Elder Demon Emperor Scion', 'Modern Dilhade', 'Raised inside a grand castle of Midhays under the direct tutelage of an ancient fused Emperor.', 'ORIGIN', { statBonuses: { magicPower: 4, charisma: 3, intelligence: 2 }, energyBonus: 30 }),
        misfitOpt('mo_anos_vanguard', 'Reincarnated Vanguard of Anos', 'Age of Myths', 'Kept your oath from two millennia ago to stand at the Demon King’s side whenever peace is threatened again.', 'ORIGIN', { statBonuses: { willpower: 4, strength: 3, magicPower: 2 }, hpBonus: 20, energyBonus: 24 }),
      ],
    },

    // STEP 4: ACADEMY FACTION & UNIFORM (8 Canon Factions)
    {
      id: 'mf_faction',
      label: 'Academy Coat',
      title: 'Delzogade Uniform & Faction',
      subtitle: 'Your coat color inside Demon King Academy declares your standing—and who will challenge you first.',
      canonTag: 'Academy Politics',
      role: 'faction',
      maxSelect: 1,
      options: [
        misfitOpt('mfc_misfit', 'Black Uniform — Misfit Crest (Inverted Hexagram)', 'Delzogade', 'Scorned by the Royalist establishment, revered by Hybrids, and standing right beside Anos Voldigoad.', 'PATH', { setFaction: 'Delzogade Misfits', tierBadge: 'Misfit', statBonuses: { willpower: 3, potential: 2 } }),
        misfitOpt('mfc_royalist', 'White Uniform — Pureblood Royalist', 'Delzogade', 'Aristocratic white coat granting access to restricted Royalist vaults and high-society circles.', 'PATH', { setFaction: 'Royalist Faction', statBonuses: { charisma: 3, magicPower: 2 } }),
        misfitOpt('mfc_unification', 'Unification Faction (Hybrid Reformists)', 'Delzogade', 'Misa’s progressive movement fighting peacefully—and fiercely—to end pureblood discrimination.', 'PATH', { setFaction: 'Unification Faction', statBonuses: { charisma: 3, intelligence: 2 } }),
        misfitOpt('mfc_fan_union', 'Anos Fan Union Choir & Support', 'Delzogade', 'Cheerful yet surprisingly deadly choir amplifying allied magic through synchronized harmonic spells!', 'PATH', { setFaction: 'Anos Fan Union', statBonuses: { charisma: 4, luck: 2 }, energyBonus: 25 }),
        misfitOpt('mfc_hero_acad', 'Azeshion Hero Academy Delegation', 'Azeshion', 'White-and-gold human vanguard representing Arzenon’s elite Hero Classes.', 'PATH', { setFaction: 'Hero Academy Arzenon', statBonuses: { willpower: 3, agility: 2 } }),
        misfitOpt('mfc_elders', 'Seven Elder Demon Emperors’ Retainer', 'Dilhade Court', 'Direct emissary answering to Melheis Boran or Ivis Necron across Midhays.', 'PATH', { setFaction: 'Seven Elder Demon Emperors', statBonuses: { intelligence: 3, magicControl: 2 } }),
        misfitOpt('mfc_underground', 'Subterranean Sanctum Seeker', 'Underground', 'Agent navigating the covert treaties between Dilhade and the dragon kingdoms below.', 'PATH', { setFaction: 'Underground Envoys', statBonuses: { perception: 3, durability: 2 } }),
        misfitOpt('mfc_rogue', 'Unaligned Arcane Freelancer', 'Independent', 'Wear no house crest—answer only to truth and the strength of your own source.', 'PATH', { setFaction: 'Independent', statBonuses: { perception: 2, willpower: 3 } }),
      ],
    },

    // STEP 5: SOURCE ARCHITECTURE (10 Canon Source Types!)
    {
      id: 'mf_source',
      label: 'Source Core',
      title: 'Source Architecture (Kon-gen)',
      subtitle: 'In Maou Gakuin, your Source is deeper than your soul—its structure governs immortality, reincarnation, and spell ceilings.',
      canonTag: 'Source Laws',
      role: 'power_tier',
      maxSelect: 1,
      options: [
        misfitOpt('src_destruction', 'Source of Destruction', 'Sovereign Sources', 'A violent abyssal core that paradoxically grows stronger the closer it comes to total annihilation.', 'INNER POWER', { tierBadge: 'Sovereign', statBonuses: { magicPower: 5, willpower: 4, potential: 4 }, hpBonus: 32, energyBonus: 72, epBonus: 24000 }),
        misfitOpt('src_creation', 'Source of Creation', 'Sovereign Sources', 'Resonates with Goddess Militia’s moonlight, weaving lasting structures, barriers, and miracles effortlessly.', 'INNER POWER', { tierBadge: 'Divine', statBonuses: { magicControl: 5, intelligence: 4, charisma: 3 }, energyBonus: 66, epBonus: 19500 }),
        misfitOpt('src_sevenfold', 'Sevenfold Split Source (Kanon Style)', 'Heroic Sources', 'Your essence resides across seven distinct cores—slaying one merely forces your opponent to face six more.', 'INNER POWER', { tierBadge: 'Immortal', statBonuses: { willpower: 5, endurance: 4, durability: 3 }, hpBonus: 50, energyBonus: 50, epBonus: 21000 }),
        misfitOpt('src_twin', 'Dual-Twin Merged Source (Necron Ritual)', 'Arcane Sources', 'Two harmonious sources intertwined via Dino Jixes, doubling magical processing speed and resonance.', 'INNER POWER', { tierBadge: 'Twin Core', statBonuses: { magicPower: 4, magicControl: 4, intelligence: 3 }, energyBonus: 58, epBonus: 16800 }),
        misfitOpt('src_abyssal', 'Abyssal Infinite Well', 'Sovereign Sources', 'A bottomless dark sea of magic power that terrifies even veteran examiners peering inside.', 'INNER POWER', { tierBadge: 'Abyssal', statBonuses: { magicPower: 6, endurance: 3 }, energyBonus: 82, epBonus: 22500 }),
        misfitOpt('src_rumor', 'Rumor-Anchored Spirit Source', 'Spirit Sources', 'As long as mortals and demons remember your tale, your source automatically re-weaves itself from scratch.', 'INNER POWER', { statBonuses: { charisma: 4, magicControl: 4, luck: 3 }, energyBonus: 48, epBonus: 14500 }),
        misfitOpt('src_reincarnation', 'Eternal Silica Cycle', 'Arcane Sources', 'Mastery of reincarnation magic allows seamless soul transfer, memory preservation, and swift rebirth.', 'INNER POWER', { statBonuses: { intelligence: 4, willpower: 4 }, energyBonus: 45, epBonus: 13800 }),
        misfitOpt('src_order_breaker', 'Order-Defying Chaotic Source', 'Sovereign Sources', 'Refuses divine fate and temporal freezes—standing upright even when gods attempt to halt time.', 'INNER POWER', { tierBadge: 'Chaos', statBonuses: { willpower: 5, magicPower: 4, potential: 4 }, energyBonus: 62, epBonus: 20500 }),
        misfitOpt('src_compressed', 'Precision Tactical Source', 'Balanced Sources', 'Concealed and compact until released—ideal for deceptive duels and instantaneous silent casting.', 'INNER POWER', { tierBadge: 'Balanced', statBonuses: { agility: 3, magicControl: 4, perception: 3 }, energyBonus: 36, epBonus: 8500 }),
        misfitOpt('src_united', 'Harmonic Resonant Source (Ask Ready)', 'Heroic Sources', 'Built to link smoothly with allies’ hearts, amplifying team magic circles exponentially.', 'INNER POWER', { statBonuses: { charisma: 4, willpower: 3, magicControl: 3 }, energyBonus: 44, epBonus: 12000 }),
      ],
    },

    // STEP 6: MAGIC EYES (10 Canon Magic Eyes!)
    {
      id: 'mf_eyes',
      label: 'Magic Eyes',
      title: 'Magic Eyes (Ocular Authority)',
      subtitle: 'Choose the geometric magic circles that ignite inside your irises when you unleash ocular magic.',
      canonTag: 'Ocular Magic',
      role: 'signature_power',
      maxSelect: 1,
      options: [
        misfitOpt('me_destruction', 'Magic Eyes of Destruction', 'Apex Eyes', 'Crimson sigils that erode active spells, crumble enchanted steel, and unravel enemy defenses at a glance.', 'UNIQUE SKILL', {
          tierBadge: 'Apex', statBonuses: { magicPower: 4, perception: 4 },
          grantAbility: {
            id: 'ab_mf_dest_eyes', name: 'Magic Eyes of Destruction', classification: 'Ancient Eye Magic', rarity: 'Ancient', element: 'Destruction',
            description: 'Ignite crimson ocular rings to disintegrate active spell circles, barriers, and projectiles.',
            resourceType: 'source', cost: 18, cooldown: 1, currentCooldown: 0, mastery: 35, checkBonus: 100,
            weakness: 'Sustained full-power glare drains source reserves.', evolutionTarget: 'Chaotic Eyes of Destruction',
            techniques: [{ id: 't_md1', name: 'Formula Erosion', cost: 14, cooldown: 1, effect: 'Dispel enemy spell mid-cast', requirement: 'Visual line' }],
          },
        }),
        misfitOpt('me_ruin', 'Magic Eyes of Ruin (Sasha’s Gaze)', 'Apex Eyes', 'Dazzling scarlet eyes radiating pure explosive ruin that shatters castles and freezes rivals in awe.', 'UNIQUE SKILL', {
          tierBadge: 'Necron', statBonuses: { magicPower: 5, charisma: 3 },
          grantAbility: {
            id: 'ab_mf_ruin_eyes', name: 'Magic Eyes of Ruin', classification: 'Ancient Eye Magic', rarity: 'Ancient', element: 'Ruin Flame',
            description: 'Detonate enemy constructs and wards simply by locking your scarlet gaze upon them.',
            resourceType: 'source', cost: 22, cooldown: 1, currentCooldown: 0, mastery: 34, checkBonus: 102,
            weakness: 'Emotional spikes can cause unintended collateral bursts.', evolutionTarget: 'Divine Ruin Gaze',
            techniques: [{ id: 't_mr1', name: 'Scarlet Collapse', cost: 20, cooldown: 1, effect: 'Shatter weapons & wards', requirement: 'Sight' }],
          },
        }),
        misfitOpt('me_creation', 'Magic Eyes of Creation (Militia’s Gaze)', 'Apex Eyes', 'Luminous azure-silver rings capable of tracing any object’s blueprint and manifesting it from pure magic.', 'UNIQUE SKILL', {
          tierBadge: 'Creation', statBonuses: { magicControl: 5, intelligence: 4 }, energyBonus: 30,
          grantAbility: {
            id: 'ab_mf_create_eyes', name: 'Magic Eyes of Creation', classification: 'Creation Eye Magic', rarity: 'Ancient', element: 'Creation',
            description: 'Manifest obsidian walls, crystalline blades, and defensive domes straight from sight.',
            resourceType: 'source', cost: 18, cooldown: 1, currentCooldown: 0, mastery: 34, checkBonus: 96,
            weakness: 'Complex relics require intense concentration.', evolutionTarget: 'Moonlit World Architecture',
            techniques: [{ id: 't_mc1', name: 'Instant Ibis Blueprint', cost: 16, cooldown: 1, effect: 'Conjure fortress or weapon', requirement: 'Sight' }],
          },
        }),
        misfitOpt('me_chaotic', 'Chaotic Eyes of Destruction', 'Forbidden Eyes', 'Anos’s ultimate sealed gaze—nullifying divine Order itself and collapsing contradictions into nothingness.', 'UNIQUE SKILL', {
          tierBadge: 'Forbidden', statBonuses: { magicPower: 6, willpower: 4 },
          grantAbility: {
            id: 'ab_mf_chaos_eyes', name: 'Chaotic Eyes of Destruction', classification: 'Forbidden Eye Magic', rarity: 'Ultimate', element: 'Chaos',
            description: 'Unveil purple-black chaos rings that nullify divine miracles and bend laws of reason.',
            resourceType: 'source', cost: 28, cooldown: 2, currentCooldown: 0, mastery: 26, checkBonus: 112,
            weakness: 'Must be kept strictly suppressed outside mortal peril.', evolutionTarget: 'Abyssal Singularity Gaze',
            techniques: [{ id: 't_mch1', name: 'Order Erasure', cost: 28, cooldown: 2, effect: 'Cancel absolute divine law', requirement: 'Unsealed gaze' }],
          },
        }),
        misfitOpt('me_time', 'Magic Eyes of Time (Chrono Sight)', 'Divine Eyes', 'Perceive three seconds into the future and briefly decelerate localized spell projectiles.', 'UNIQUE SKILL', {
          tierBadge: 'Chrono', statBonuses: { perception: 5, agility: 4 },
          grantAbility: {
            id: 'ab_mf_time_eyes', name: 'Temporal Sight & Stasis', classification: 'Temporal Eye Magic', rarity: 'Ancient', element: 'Time',
            description: 'Read incoming strikes before they begin and slow localized enemy movements.',
            resourceType: 'source', cost: 22, cooldown: 2, currentCooldown: 0, mastery: 30, checkBonus: 98,
            weakness: 'Over-exertion strains ocular circuits.', evolutionTarget: 'Scythe of Time Mastery',
            techniques: [{ id: 't_mt1', name: 'Chrono Parry', cost: 18, cooldown: 2, effect: 'Preempt decisive strike', requirement: 'Visual focus' }],
          },
        }),
        misfitOpt('me_truth', 'Magic Eyes of Truth', 'Analytical Eyes', 'See straight through illusions, spirit disguises, forged histories, and Zekt contract loopholes.', 'UNIQUE SKILL', {
          statBonuses: { perception: 5, intelligence: 4 },
          grantAbility: {
            id: 'ab_mf_truth_eyes', name: 'Gaze of Unbroken Truth', classification: 'Analytical Eye Magic', rarity: 'Unique', element: 'Light / Order',
            description: 'Pierce every magical veil and expose concealed sources or false personas immediately.',
            resourceType: 'source', cost: 14, cooldown: 0, currentCooldown: 0, mastery: 38, checkBonus: 94,
            weakness: 'Pure analytical focus offers indirect offense.', evolutionTarget: 'Omniscient Source Sight',
            techniques: [{ id: 't_mtr1', name: 'Unveil Mirage', cost: 12, cooldown: 0, effect: 'Dispel illusions & reveal stats', requirement: 'Sight' }],
          },
        }),
        misfitOpt('me_dissect', 'Magic Eyes of Circle Dissection', 'Analytical Eyes', 'Deconstruct an enemy’s spell formula mid-chant and hijack its magicules back at them.', 'UNIQUE SKILL', {
          statBonuses: { magicControl: 5, intelligence: 3 },
          grantAbility: {
            id: 'ab_mf_dissect_eyes', name: 'Formula Hijack', classification: 'Tactical Eye Magic', rarity: 'Unique', element: 'Arcane',
            description: 'Rewrite an opposing mage’s magic circle mid-activation to deflect or invert it.',
            resourceType: 'source', cost: 18, cooldown: 1, currentCooldown: 0, mastery: 34, checkBonus: 96,
            weakness: 'Requires visual line to the target circle.', evolutionTarget: 'Sovereign Spell Rewrite',
            techniques: [{ id: 't_mds1', name: 'Circle Inversion', cost: 18, cooldown: 1, effect: 'Reflect active spell', requirement: 'Sight' }],
          },
        }),
        misfitOpt('me_spirit', 'Spirit-Lore Eyes (Aharthern Sight)', 'Spirit Eyes', 'Read the hidden rumors sustaining spirits and sever or strengthen their folklore anchors.', 'UNIQUE SKILL', {
          statBonuses: { perception: 4, charisma: 4 },
          grantAbility: {
            id: 'ab_mf_spirit_eyes', name: 'Lore-Anchor Gaze', classification: 'Spirit Eye Magic', rarity: 'Unique', element: 'Spirit',
            description: 'Peer into the living legends powering spirits and bend ambient mist to your will.',
            resourceType: 'source', cost: 16, cooldown: 1, currentCooldown: 0, mastery: 34, checkBonus: 92,
            weakness: 'Strongest against spirits and lore-bound anomalies.', evolutionTarget: 'Great Spirit Sight',
            techniques: [{ id: 't_msp1', name: 'Read Folklore', cost: 14, cooldown: 1, effect: 'Expose spirit weakness', requirement: 'Sight' }],
          },
        }),
        misfitOpt('me_divine', 'Magic Eyes of Divine Authority', 'Divine Eyes', 'Golden rings echoing heavenly judgment that compel lesser beings to kneel before pure Order.', 'UNIQUE SKILL', {
          tierBadge: 'Divine', statBonuses: { charisma: 4, willpower: 5 },
          grantAbility: {
            id: 'ab_mf_div_eyes', name: 'Decree of Order', classification: 'Divine Eye Magic', rarity: 'Ancient', element: 'Order',
            description: 'Project radiant golden law rings that immobilize unruly enemies and fortify allies.',
            resourceType: 'source', cost: 20, cooldown: 2, currentCooldown: 0, mastery: 32, checkBonus: 96,
            weakness: 'Order-breakers resist direct compulsion.', evolutionTarget: 'Sovereign Law Gaze',
            techniques: [{ id: 't_mdv1', name: 'Seal Motion', cost: 20, cooldown: 2, effect: 'Bind target briefly', requirement: 'Sight' }],
          },
        }),
        misfitOpt('me_latent', 'Unawakened Pure Sword-Focus Eyes', 'Martial', 'Skip flashier ocular curses to channel 100% of your magic into lethal sword reflexes and raw perception.', 'UNIQUE SKILL', {
          statBonuses: { strength: 4, agility: 5, perception: 3 },
          grantAbility: {
            id: 'ab_mf_sword_focus', name: 'Zero-Blink Sword Sight', classification: 'Martial Ocular Art', rarity: 'Unique', element: 'Blade',
            description: 'Track supersonic blade strikes effortlessly and sever magic spells cleanly in half.',
            resourceType: 'source', cost: 14, cooldown: 0, currentCooldown: 0, mastery: 38, checkBonus: 98,
            weakness: 'Requires armed blade or magic sword.', evolutionTarget: 'Thousand-Sword Sovereignty',
            techniques: [{ id: 't_msf1', name: 'Spell-Cleaving Draw', cost: 14, cooldown: 1, effect: 'Slice spell in half', requirement: 'Sword drawn' }],
          },
        }),
      ],
    },

    // STEP 7: ARCANE DISCIPLINE & COMBAT ROLE (Pick up to 2 — 12 Roles)
    {
      id: 'mf_discipline',
      label: 'Discipline',
      title: 'Arcane & Martial Discipline',
      subtitle: 'Select up to 2 specializations defining how you dominate Delzogade arenas and mythic clashes.',
      canonTag: 'Academy Mastery',
      role: 'calling',
      maxSelect: 2,
      options: [
        misfitOpt('mc_origin', 'Origin Magic Sovereign', 'Arcane Paths', 'Draws upon ancient foundational concepts to amplify spells beyond modern academy limits.', 'PATH', { statBonuses: { magicPower: 3, magicControl: 3 }, energyBonus: 34, skillBonuses: [{ name: 'Origin Magic', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        misfitOpt('mc_destruction', 'Black-Flame Destruction Mage', 'Arcane Paths', 'Specializes in high-tier annihilation formulas like Jio Graze and Aviastan Jiara.', 'PATH', { statBonuses: { magicPower: 4, intelligence: 2 }, energyBonus: 30, skillBonuses: [{ name: 'Destruction Magic', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        misfitOpt('mc_creation', 'Ibis Creation Architect', 'Arcane Paths', 'Misha-style master conjuring obsidian castles, ice golems, and layered fortifications instantly.', 'PATH', { statBonuses: { magicControl: 4, intelligence: 2 }, energyBonus: 30, skillBonuses: [{ name: 'Creation Architecture', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        misfitOpt('mc_demon_sword', 'Demon Sword Duelist', 'Blade Paths', 'Channels demonic steel with Lay-and-Shin-inspired blitzes that split spell barrages apart.', 'PATH', { statBonuses: { strength: 3, agility: 4 }, skillBonuses: [{ name: 'Demon Swordsmanship', category: 'POWER', bonusLevel: 5 }] }),
        misfitOpt('mc_holy_sword', 'Holy Sword Vanguard', 'Blade Paths', 'Wields purifying sacred blades forged to sever curses, fate bindings, and corrupted sources.', 'PATH', { statBonuses: { agility: 3, willpower: 3 }, skillBonuses: [{ name: 'Holy Swordplay', category: 'SPEED', bonusLevel: 5 }] }),
        misfitOpt('mc_necromancy', 'Ingall Resurrection Specialist', 'Arcane Paths', 'Masters three-second resurrection, source stabilization, and soul recovery mid-battle.', 'PATH', { statBonuses: { magicControl: 3, willpower: 3 }, hpBonus: 22, skillBonuses: [{ name: 'Resurrection Magic', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        misfitOpt('mc_spirit_weaver', 'Spirit Folklore Weaver', 'Mystic Paths', 'Commands Aharthern mist, spirit summoning, and rumor-infused illusions.', 'PATH', { statBonuses: { charisma: 3, magicControl: 3 }, skillBonuses: [{ name: 'Spirit Lorecraft', category: 'COOPERATIVENESS', bonusLevel: 4 }] }),
        misfitOpt('mc_barrier', 'Four-Wall Barrier Strategist', 'Tactical Paths', 'Deploys Beno Ievun containment walls and anti-magic fields across entire tournament stadiums.', 'PATH', { statBonuses: { durability: 3, intelligence: 3 }, hpBonus: 20, skillBonuses: [{ name: 'Barrier Engineering', category: 'ENDURANCE', bonusLevel: 4 }] }),
        misfitOpt('mc_spatial', 'Gatom Spatial Tactician', 'Tactical Paths', 'Blinks squadmates across battlefields via instantaneous teleportation gates.', 'PATH', { statBonuses: { agility: 3, perception: 3 }, skillBonuses: [{ name: 'Spatial Gatecraft', category: 'SPEED', bonusLevel: 4 }] }),
        misfitOpt('mc_commander', 'Guya Source-Link Commander', 'Tactical Paths', 'Unites allies’ magical networks to unleash synchronized team-wide bursts.', 'PATH', { statBonuses: { charisma: 4, intelligence: 2 }, skillBonuses: [{ name: 'Legion Command', category: 'COOPERATIVENESS', bonusLevel: 5 }] }),
        misfitOpt('mc_archive', 'Forbidden Archive Investigator', 'Mystic Paths', 'Uncovers tampered historical chronicles, erased bloodlines, and hidden Elder plots.', 'PATH', { statBonuses: { intelligence: 4, perception: 3 }, skillBonuses: [{ name: 'Archive Deduction', category: 'INTELLIGENCE', bonusLevel: 5 }] }),
        misfitOpt('mc_brawler', 'Tyrant Unarmed Striker', 'Blade Paths', 'Catches magic swords bare-handed and shatters fortresses with heartbeat-level shockwaves.', 'PATH', { statBonuses: { strength: 5, durability: 3 }, hpBonus: 32, skillBonuses: [{ name: 'Unarmed Tyranny', category: 'POWER', bonusLevel: 5 }] }),
      ],
    },

    // STEP 8: ANCIENT SPELL FORMULA MASTERY (Pick up to 3 — 14 Canon Spells!)
    {
      id: 'mf_spells',
      label: 'Ancient Spells',
      title: 'Ancient Spell Formula Mastery',
      subtitle: 'Inscribe up to 3 authentic Mythic Age spell formulas directly into your magical memory.',
      canonTag: 'Spell Formulas',
      role: 'system',
      maxSelect: 3,
      options: [
        misfitOpt('sp_jiograze', 'Jio Graze (Jet-Black Sun)', 'Destruction', 'Condense a miniature black star of searing jet-black fire that incinerates shields on impact.', 'PERSONAL TRAITS', { setElement: 'Jet-Black Flame', statBonuses: { magicPower: 3 } }),
        misfitOpt('sp_jerga', 'Jerga (Holy Annihilation Flame)', 'Holy / Origin', 'Blinding pillar of purifying white fire born from collective human devotion.', 'PERSONAL TRAITS', { setElement: 'Holy Flame', statBonuses: { willpower: 2, magicPower: 2 } }),
        misfitOpt('sp_aviastan', 'Aviastan Jiara (Seven-Step Hellfire)', 'Destruction', 'Ignite seven cascading rings of crimson-black fire that erupt simultaneously.', 'PERSONAL TRAITS', { statBonuses: { magicPower: 3, magicControl: 1 } }),
        misfitOpt('sp_ibis', 'Ibis (Creation Architecture)', 'Creation', 'Raise entire fortresses, walls, or ornate weapons instantaneously from ambient magic.', 'PERSONAL TRAITS', { setElement: 'Creation', statBonuses: { magicControl: 3, intelligence: 1 } }),
        misfitOpt('sp_gatom', 'Gatom (Instant Spatial Gate)', 'Spatial', 'Tear open a crisp dark-gold portal linking any two witnessed coordinates instantaneously.', 'PERSONAL TRAITS', { statBonuses: { agility: 2, magicControl: 2 } }),
        misfitOpt('sp_ingall', 'Ingall (3-Second Resurrection)', 'Restoration', 'Pull a fallen ally’s source straight back into their body within three seconds of death.', 'PERSONAL TRAITS', { statBonuses: { willpower: 2, magicControl: 2 }, hpBonus: 18 }),
        misfitOpt('sp_silica', 'Silica (Source Reincarnation)', 'Mythic', 'Preserve your memories and power across lifetimes—or shield your source from erasure.', 'PERSONAL TRAITS', { statBonuses: { willpower: 3, potential: 2 } }),
        misfitOpt('sp_beno', 'Beno Ievun (Four-Wall Barrier)', 'Barrier', 'Summon a shimmering violet barrier modeled after the walls that divided the four worlds.', 'PERSONAL TRAITS', { statBonuses: { durability: 3, magicControl: 1 }, hpBonus: 16 }),
        misfitOpt('sp_zekt', 'Zekt (Absolute Binding Contract)', 'Contract', 'Seal an unbreakable magical oath between two parties enforced directly by their sources.', 'PERSONAL TRAITS', { statBonuses: { charisma: 3, intelligence: 1 } }),
        misfitOpt('sp_lihid', 'Lihid (Demon Sword Manifest)', 'Summoning', 'Call enchanted blades straight from your personal armory subspace into either hand.', 'PERSONAL TRAITS', { statBonuses: { strength: 2, agility: 2 } }),
        misfitOpt('sp_ask', 'Ask (United Human Source)', 'Holy / Origin', 'Channel the goodwill and hope of allies around you into a radiant surge of light.', 'PERSONAL TRAITS', { statBonuses: { charisma: 3, willpower: 2 } }),
        misfitOpt('sp_gyze', 'Gyze (Demon King Army Network)', 'Command', 'Assign tactical battle crests across your allies to amplify squad synergy and shared mana.', 'PERSONAL TRAITS', { statBonuses: { intelligence: 2, charisma: 2 } }),
        misfitOpt('sp_nedra', 'Nedra (Demonic Beast Shift)', 'Transmutation', 'Tap latent primal fangs and wings for explosive close-combat bursts.', 'PERSONAL TRAITS', { statBonuses: { strength: 3, endurance: 1 } }),
        misfitOpt('sp_egil', 'Egil Grone Angdroa (Apocalypse Echo)', 'Forbidden', 'A restrained spark of the world-ending flame—enough to melt castle ramparts in one cast.', 'PERSONAL TRAITS', { tierBadge: 'Forbidden', statBonuses: { magicPower: 4 } }),
      ],
    },

    // STEP 9: ORIGIN & SPIRIT RESONANCE (8 Canon Origin Borrowings)
    {
      id: 'mf_origin_link',
      label: 'Origin Link',
      title: 'Origin Magic Resonance',
      subtitle: 'Whose ancient legend or foundational concept answers when you invoke Origin Magic?',
      canonTag: 'Origin Resonance',
      role: 'system',
      maxSelect: 1,
      options: [
        misfitOpt('ol_anos', 'Echo of the Demon King of Tyranny', 'Demonic Origin', 'Tap the primordial shadow of Anos Voldigoad’s unstoppable presence.', 'GIFT OF THE WORLD', { tierBadge: 'Tyrant', statBonuses: { magicPower: 3, willpower: 3 }, energyBonus: 32 }),
        misfitOpt('ol_elders', 'Seven Elder Demon Emperors', 'Demonic Origin', 'Draw upon the ancient bloodline pillars who maintained Dilhade for two millennia.', 'GIFT OF THE WORLD', { statBonuses: { magicControl: 3, charisma: 2 }, energyBonus: 26 }),
        misfitOpt('ol_reno', 'Great Spirit Reno (Mother of Spirits)', 'Spirit Origin', 'Invoke the compassionate, untamed magic of Aharthern’s founding Mother Spirit.', 'GIFT OF THE WORLD', { statBonuses: { magicControl: 3, charisma: 3 }, energyBonus: 28 }),
        misfitOpt('ol_kanon', 'Hero Kanon’s Sevenfold Resolve', 'Heroic Origin', 'Borrow the radiant courage of the Hero who sought peace between humans and demons.', 'GIFT OF THE WORLD', { statBonuses: { willpower: 4, agility: 2 }, hpBonus: 24 }),
        misfitOpt('ol_militia', 'Goddess of Creation Militia', 'Divine Origin', 'Quiet moonlit grace strengthening creation spells, healing, and protective domes.', 'GIFT OF THE WORLD', { statBonuses: { intelligence: 3, magicControl: 3 }, energyBonus: 30 }),
        misfitOpt('ol_abernyu', 'Goddess of Destruction Abernyu', 'Divine Origin', 'Dark solar authority sharpening ruin formulas and shattering stubborn barriers.', 'GIFT OF THE WORLD', { tierBadge: 'Ruin', statBonuses: { magicPower: 4, strength: 2 }, energyBonus: 30 }),
        misfitOpt('ol_self', 'Pure Self-Sustained Origin', 'Sovereign', 'Borrow from nobody—anchor every spell strictly inside your own sovereign existence.', 'GIFT OF THE WORLD', { statBonuses: { willpower: 4, potential: 3 }, epBonus: 4200 }),
        misfitOpt('ol_underground', 'Subterranean Dragon Order', 'Underground', 'Invoke the ancient deep-earth resonance of Gadeisiola’s primal dragons.', 'GIFT OF THE WORLD', { statBonuses: { durability: 3, strength: 3 }, hpBonus: 28 }),
      ],
    },

    // STEP 10: DEMON KING ARMY ROLE — GYZE (8 Canon Roles!)
    {
      id: 'mf_gyze',
      label: 'Gyze Role',
      title: 'Demon King Army Role (Gyze)',
      subtitle: 'In Delzogade’s Squad Battles, every warrior bears a Gyze class crest defining their battlefield function.',
      canonTag: 'Squad Warfare',
      role: 'system',
      maxSelect: 1,
      options: [
        misfitOpt('gz_king', 'Demon King (Squad Sovereign)', 'Command Crest', 'Anchor of the entire team—draw bonus reserves from every ally connected to your crest.', 'GIFT OF THE WORLD', { tierBadge: 'Core', statBonuses: { charisma: 3, magicPower: 3 }, energyBonus: 30 }),
        misfitOpt('gz_guardian', 'Guardian (Castle Aegis)', 'Defense Crest', 'Fortify nearby allies and intercept lethal blows aimed at your castle or sovereign.', 'GIFT OF THE WORLD', { statBonuses: { durability: 4, endurance: 2 }, hpBonus: 30 }),
        misfitOpt('gz_mage', 'Mage (Source Amplifier)', 'Arcane Crest', 'Multiply spell-circle throughput and channel long-range bombardments across the arena.', 'GIFT OF THE WORLD', { statBonuses: { magicPower: 4, magicControl: 2 }, energyBonus: 34 }),
        misfitOpt('gz_swordsman', 'Magic Swordsman (Vanguard)', 'Strike Crest', 'Lead blinding frontal assaults cutting straight through enemy castle defenses.', 'GIFT OF THE WORLD', { statBonuses: { strength: 3, agility: 3 } }),
        misfitOpt('gz_healer', 'Healer (Ingall Keeper)', 'Support Crest', 'Keep allies standing through catastrophic clashes with rapid restoration and resurrection.', 'GIFT OF THE WORLD', { statBonuses: { magicControl: 3, willpower: 3 }, hpBonus: 24 }),
        misfitOpt('gz_summoner', 'Summoner (Familiar Caller)', 'Support Crest', 'Manifest spectral beasts, golems, and spirit guardians to overwhelm enemy flanks.', 'GIFT OF THE WORLD', { statBonuses: { intelligence: 3, magicControl: 3 }, energyBonus: 26 }),
        misfitOpt('gz_shaman', 'Shaman (Curse & Lore Specialist)', 'Tactical Crest', 'Disrupt enemy formations with hexes, fog curtains, and source-jamming sigils.', 'GIFT OF THE WORLD', { statBonuses: { perception: 3, intelligence: 3 } }),
        misfitOpt('gz_solo', 'Unbound Soloist', 'Independent', 'Refuse squad restrictions—fight as a one-person army capable of challenging full teams.', 'GIFT OF THE WORLD', { statBonuses: { willpower: 3, strength: 2, magicPower: 2 }, epBonus: 3200 }),
      ],
    },

    // STEP 11: SIGNATURE MAGIC SWORD OR GRIMOIRE (12 Canon Armaments!)
    {
      id: 'mf_weapon',
      label: 'Magic Sword',
      title: 'Signature Magic Sword or Relic',
      subtitle: 'Claim the legendary blade, sacred sword, or Delzogade relic that answers your call.',
      canonTag: 'Mythic Armory',
      role: 'gear',
      maxSelect: 1,
      options: [
        misfitOpt('mw_venuz', 'Venuzdonoa Shadow Echo', 'Mythic Blades', 'A faint obsidian resonance of the Abolisher of Reason—briefly warps enemy defenses on contact.', 'PATH', {
          tierBadge: 'Mythic', statBonuses: { magicPower: 3, strength: 2 },
          grantItem: { id: 'it_mf_venuz', name: 'Venuzdonoa Echo Blade', category: 'Weapon', rarity: 'Mythic', quantity: 1, equipped: true, description: 'Shadow-forged fragment resonating with principle-bending authority.', statBonuses: { magicPower: 5, strength: 3 } },
        }),
        misfitOpt('mw_sigshesta', 'Sigshesta (Unicorn Spirit Sword)', 'Demon Swords', 'Lay Glanzudlii’s chosen style—a silver demon sword that bonds exclusively with a worthy heart.', 'PATH', {
          statBonuses: { agility: 3, charisma: 2 },
          grantItem: { id: 'it_mf_sigshesta', name: 'Sigshesta-Lineage Spirit Sword', category: 'Weapon', rarity: 'Legendary', quantity: 1, equipped: true, description: 'Radiant demon blade amplifying sword speed and spirit harmony.', statBonuses: { agility: 5, strength: 3 } },
        }),
        misfitOpt('mw_evansmana', 'Evansmana Sacred Replica', 'Holy Swords', 'Forged in the image of the Spirit-God-Human Sword—capable of slicing through tangled fate.', 'PATH', {
          tierBadge: 'Holy', statBonuses: { willpower: 3, agility: 2 },
          grantItem: { id: 'it_mf_evans', name: 'Evansmana Resonance Blade', category: 'Weapon', rarity: 'Legendary', quantity: 1, equipped: true, description: 'Luminous sacred blade tuned to sever curses and false destiny.', statBonuses: { willpower: 4, agility: 4 } },
        }),
        misfitOpt('mw_initeio', 'Initeio (Magic-Severing Sword)', 'Demon Swords', 'Razor-black blade famed for slicing active spell formulas cleanly in half before impact.', 'PATH', {
          statBonuses: { strength: 2, magicControl: 3 },
          grantItem: { id: 'it_mf_initeio', name: 'Initeio Spell-Severing Blade', category: 'Weapon', rarity: 'Epic', quantity: 1, equipped: true, description: 'Disperses magic barriers and spell circles on contact.', statBonuses: { strength: 3, magicControl: 4 } },
        }),
        misfitOpt('mw_enhale', 'Enhale (Twin Ice-Flame Blade)', 'Demon Swords', 'Dual-attuned demon blade alternating between scorching embers and freezing hoarfrost.', 'PATH', {
          statBonuses: { magicPower: 2, agility: 2 },
          grantItem: { id: 'it_mf_enhale', name: 'Enhale Dual-Element Blade', category: 'Weapon', rarity: 'Epic', quantity: 1, equipped: true, description: 'Channels twin streams of frost and crimson fire.', statBonuses: { magicPower: 4, agility: 3 } },
        }),
        misfitOpt('mw_zepes', 'Indu Crimson Flame Sword', 'Demon Swords', 'Noble Dilhade dueling sword wrapped in blazing demonic embers.', 'PATH', {
          statBonuses: { strength: 3 },
          grantItem: { id: 'it_mf_zepes', name: 'Crimson Flame Demon Sword', category: 'Weapon', rarity: 'Rare', quantity: 1, equipped: true, description: 'Ignites with crimson flames during rapid blade exchanges.', statBonuses: { strength: 4, magicPower: 2 } },
        }),
        misfitOpt('mw_three_races', 'Blade of the Three Races', 'Mythic Blades', 'Ceremonial sword symbolizing harmony among Demon, Human, and Spirit sources.', 'PATH', {
          statBonuses: { charisma: 3, willpower: 2 },
          grantItem: { id: 'it_mf_three', name: 'Blade of the Three Races', category: 'Weapon', rarity: 'Epic', quantity: 1, equipped: true, description: 'Balances demonic, sacred, and spirit energy seamlessly.', statBonuses: { charisma: 3, magicControl: 4 } },
        }),
        misfitOpt('mw_grimoire', 'Delzogade Restricted Grimoire', 'Relics', 'Ancient obsidian-gold tome sealed beneath the academy containing intact Mythic Age spell syntax.', 'PATH', {
          energyBonus: 32,
          grantItem: { id: 'it_mf_grim', name: 'Delzogade Restricted Grimoire', category: 'Artifact', rarity: 'Epic', quantity: 1, equipped: true, description: 'Accelerates ancient formula weave speed and memory recall.', statBonuses: { intelligence: 4, magicPower: 3 } },
        }),
        misfitOpt('mw_necron_ring', 'Necron Twin-Source Ring', 'Relics', 'Silver filigree ring engraved by the House of Necron to stabilize dual magic flows.', 'PATH', {
          statBonuses: { magicControl: 3 },
          grantItem: { id: 'it_mf_ring', name: 'Necron Twin-Source Ring', category: 'Accessory', rarity: 'Epic', quantity: 1, equipped: true, description: 'Prevents source backlash during high-tier casting.', statBonuses: { magicControl: 4, endurance: 2 } },
        }),
        misfitOpt('mw_pendant', 'Militia’s Moonlit Pendant', 'Relics', 'Glowing crescent charm radiating quiet creation magic and protection.', 'PATH', {
          hpBonus: 24,
          grantItem: { id: 'it_mf_pendant', name: 'Militia’s Moonlit Pendant', category: 'Accessory', rarity: 'Epic', quantity: 1, equipped: true, description: 'Softens lethal blows and steadies creation spells.', statBonuses: { durability: 3, willpower: 3 } },
        }),
        misfitOpt('mw_water_blade', 'Azeshion Sacred Water Rapier', 'Holy Swords', 'Crystal-edged blade quenched in Arzenon’s holy lake to purify demonic miasma.', 'PATH', {
          statBonuses: { agility: 3, perception: 2 },
          grantItem: { id: 'it_mf_water', name: 'Azeshion Sacred Water Rapier', category: 'Weapon', rarity: 'Epic', quantity: 1, equipped: true, description: 'Fast holy rapier forged for inter-academy duels.', statBonuses: { agility: 4, willpower: 3 } },
        }),
        misfitOpt('mw_unarmed', 'Bare-Handed Sovereign Aura', 'Martial', 'Who needs steel when a flick of your finger sends armored aristocrats flying across the courtyard?', 'PATH', {
          statBonuses: { strength: 4, durability: 2 },
          grantItem: { id: 'it_mf_gloves', name: 'Obsidian Sovereign Crest Gloves', category: 'Accessory', rarity: 'Rare', quantity: 1, equipped: true, description: 'Focuses raw physical and magic force directly through bare strikes.', statBonuses: { strength: 4, durability: 3 } },
        }),
      ],
    },

    // STEP 12: HIDDEN TRUTH & FATE (8 Canon Story Hooks)
    {
      id: 'mf_secret',
      label: 'Hidden Truth',
      title: 'Hidden Truth & Destiny Hook',
      subtitle: 'Choose the canon mystery or secret faction entanglement waiting to erupt in your storyline.',
      canonTag: 'Plot Thread',
      role: 'system',
      maxSelect: 1,
      options: [
        misfitOpt('mh_true_name', 'Remembers the True Name: Anos Voldigoad', 'Mythic Mystery', 'Unlike the rest of Dilhade, your memory resisted the erasure—you know Avos Dilhevia is a lie.', 'PERSONAL TRAITS', { statBonuses: { willpower: 3, intelligence: 2 } }),
        misfitOpt('mh_elder_target', 'Hunted by the Seven Elder Emperors', 'Academy Intrigue', 'One of the corrupted Elder Emperors views your awakened source as a direct threat to their throne.', 'PERSONAL TRAITS', { statBonuses: { perception: 3, agility: 2 } }),
        misfitOpt('mh_order_mark', 'Marked by the Gods of Order', 'Divine Conflict', 'Heavenly observers watch your defiance closely—awaiting a chance to test your faith or erase you.', 'PERSONAL TRAITS', { statBonuses: { magicPower: 3, willpower: 2 } }),
        misfitOpt('mh_spirit_rumor', 'Guardian of a Forgotten Spirit Rumor', 'Spirit Mystery', 'You carry the last true stanza of a fading Great Spirit’s legend inside your memory.', 'PERSONAL TRAITS', { statBonuses: { charisma: 3, magicControl: 2 } }),
        misfitOpt('mh_twin_prophecy', 'Twin-Source Convergence', 'Academy Intrigue', 'Your source naturally mirrors an ancient Necron experiment meant to unify Creation and Ruin.', 'PERSONAL TRAITS', { statBonuses: { magicControl: 3, potential: 3 } }),
        misfitOpt('mh_sword_rival', 'Rival to the Generation of Chaos', 'Duelist Honor', 'You swore to cross blades with Lay Glanzudlii and Shin Reglia at the Demon Sword Tournament.', 'PERSONAL TRAITS', { statBonuses: { strength: 2, agility: 3 } }),
        misfitOpt('mh_avos_mole', 'Infiltrating the Avos Dilhevia Plot', 'Academy Intrigue', 'Masked agents have already slipped you an invitation to the false Demon King’s inner circle.', 'PERSONAL TRAITS', { statBonuses: { perception: 3, charisma: 2 } }),
        misfitOpt('mh_silver_sea', 'Echo of the Silver Water Holy Sea', 'Cosmic Lore', 'Dreams of countless bubble worlds beyond Militia’s sky whisper forgotten magic to you at midnight.', 'PERSONAL TRAITS', { tierBadge: 'Deep Lore', statBonuses: { intelligence: 3, potential: 3 } }),
      ],
    },
  ],
};
