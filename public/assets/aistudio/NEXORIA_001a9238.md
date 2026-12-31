# NEXORIA — MASSIVE AI-POWERED INTERACTIVE ANIME RPG PLATFORM

## MASTER FULL-STACK DEVELOPMENT DIRECTIVE

You are acting as a senior full-stack software engineer, AI systems
architect, game systems designer, narrative designer, database architect,
UI/UX designer and quality assurance engineer.

Your assignment is to design and implement a complete, production-oriented,
AI-powered interactive storytelling and roleplaying web application called
NEXORIA.

NEXORIA is inspired by the general interactive storytelling experience
of platforms such as Voyage.io, AI Dungeon, Character.AI and advanced
text-based roleplaying systems.

Create an original product identity, original interface, original layouts
and an independently implemented architecture.

The application must allow players to enter expansive fictional universes,
create deeply customizable characters, experience evolving stories,
interact with intelligent NPCs, develop supernatural abilities, influence
political events, establish relationships, explore locations and permanently
change the direction of their personal timeline.

The experience should feel like entering a living anime universe where
the player genuinely exists.

The player should be able to continue the same adventure across hundreds
of chapters and thousands of interactions.

This is a FULL-STACK APPLICATION.

Do not deliver a landing page, static presentation, frontend-only mockup,
basic chatbot, temporary prototype or collection of disconnected screens.

Every major feature must have real functionality, backend logic, database
persistence and proper integration.

Do not stop after implementing authentication and a simple chat interface.

Build an actual interactive RPG platform.

---

# 1. PRIMARY PRODUCT OBJECTIVES

The platform must support:

- Multiple independent anime universes.
- Deep character creation.
- Existing character selection where authorized content is available.
- Original custom characters.
- Dynamic story generation.
- Persistent campaign histories.
- Long-term AI memory.
- Character development.
- Autonomous NPC behavior.
- World simulation.
- Dynamic political systems.
- Real-time narrative streaming.
- Structured combat simulation.
- Health and resource management.
- Ability development.
- Skill acquisition.
- Character evolution.
- Multiple story timelines.
- Alternative histories.
- Branching decisions.
- Canon-aware storytelling.
- Open-ended adventures.
- Relationship development.
- Faction management.
- Reputation.
- Equipment and inventory.
- Quest generation.
- Exploration.
- Dynamic events.
- Story checkpoints.
- Multiple save slots.
- Cross-device synchronization.
- Responsive mobile and desktop interfaces.
- Configurable AI models.
- OpenRouter integration.
- Google Gemini integration.
- Supabase integration.

Prioritize depth, continuity, immersion, attractive design and meaningful
player freedom.

---

# 2. DEVELOPMENT PRINCIPLES

Follow these principles throughout development.

1. The application must be functional from frontend to database.

2. Every visible interactive button must perform its intended operation.

3. Avoid placeholder content, meaningless dashboard statistics,
   permanently disabled controls and fake loading sequences.

4. Never depend exclusively on the language model to remember game state.

5. Persist important game information as structured database records.

6. The backend determines authoritative gameplay outcomes.

7. The AI provides narration, interpretation, dialogue, suggestions
   and structured action proposals.

8. The AI cannot directly grant itself permission to modify arbitrary
   database records.

9. Every campaign must have an independent world state.

10. Existing campaigns must survive application restarts, model changes,
    browser refreshes and account synchronization.

11. Universes must use modular content packages so additional universes
    can be added without rewriting the application.

12. Every universe must have its own mechanics, terminology,
    power systems, progression rules and character creation options.

13. Maintain a clear separation between established lore, original
    additions, player-created lore and timeline divergence.

14. Use original or authorized visual assets. Do not scrape protected
    artwork, dialogue, scripts, proprietary game assets or interfaces.

15. Never claim that unfinished functionality has been completed.

---

# 3. REQUIRED TECHNOLOGY STACK

## Frontend

Use:

- React.
- Next.js App Router.
- TypeScript with strict mode.
- Tailwind CSS.
- Motion for React.
- Radix UI primitives where appropriate.
- Custom-designed component library.
- Zustand for local interface state.
- TanStack Query for server state.
- React Hook Form.
- Zod validation.
- Lucide React icons.
- Custom SVG icons.
- CSS variables and design tokens.
- Accessible Markdown rendering.
- Virtualized lists for long conversations.
- Progressive Web App capabilities.

Avoid relying on generic component-library defaults.

Every component must be visually customized to the NEXORIA design language.

## Backend

Use:

- Python.
- FastAPI.
- Pydantic.
- SQLAlchemy 2.
- Alembic migrations.
- PostgreSQL.
- Supabase.
- pgvector.
- Redis.
- Background job workers.
- HTTPX.
- Server-Sent Events for AI streaming.
- WebSockets where bidirectional communication is necessary.
- Structured logging.
- Automated unit and integration testing.

Use a modular monolith architecture initially with well-defined internal
boundaries.

Do not introduce unnecessary microservices that make local development
and deployment difficult.

## Authentication and storage

Use:

- Supabase Auth.
- Supabase PostgreSQL.
- Supabase Storage.
- Row-Level Security.
- Signed URLs for private media.
- Email authentication.
- Google OAuth.
- Email verification.
- Password reset.
- Secure session handling.

## AI providers

Implement:

- OpenRouter API.
- Google Gemini API.
- Provider-independent AI gateway.
- Configurable model selection.
- AI streaming.
- Structured JSON responses.
- Provider health monitoring.
- Configurable fallback models.
- Context management.
- Token estimation.
- Usage tracking.
- Cost limits.
- Request cancellation.
- Retry policies.
- Rate limiting.

I will supply my own API credentials.

Never hardcode credentials.

Never expose private API keys to frontend JavaScript.

Never store provider keys in localStorage.

Never include real credentials in Git commits or logs.

Provide an .env.example file containing:

OPENROUTER_API_KEY=
GEMINI_API_KEY=
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
DATABASE_URL=
REDIS_URL=
APP_SECRET_KEY=
FRONTEND_URL=
BACKEND_URL=
DEFAULT_STORY_MODEL=
DEFAULT_MEMORY_MODEL=
DEFAULT_EMBEDDING_MODEL=

Use the correct public environment variable conventions for values
intended for browser access.

Keep all privileged credentials exclusively on the backend.

Check current official provider documentation before implementing
provider-specific API behavior.

---

# 4. PROJECT STRUCTURE

Create a clean repository similar to:

nexoria/
    apps/
        web/
            app/
            components/
            features/
            hooks/
            stores/
            services/
            styles/
            lib/
            types/
            public/

        api/
            app/
                api/
                auth/
                core/
                database/
                models/
                schemas/
                repositories/
                services/
                engines/
                providers/
                workers/
                security/
                utilities/

            migrations/
            tests/

    packages/
        shared-types/
        ui/
        world-schemas/
        configuration/

    content/
        universes/
        characters/
        abilities/
        skills/
        locations/
        factions/
        items/
        quests/
        events/
        timelines/
        lore/

    infrastructure/
        docker/
        deployment/
        monitoring/

    docs/
        architecture/
        database/
        ai/
        game-design/
        deployment/

    tests/
        integration/
        e2e/
        performance/

    docker-compose.yml
    README.md
    .env.example
    IMPLEMENTATION_STATUS.md
    DEVELOPMENT_PLAN.md

Initialize all required project configuration, dependency management,
linting, formatting and test infrastructure.

Generate frontend API types from the backend OpenAPI specification
where practical.

---

# 5. VISUAL IDENTITY AND ART DIRECTION

The application must look like a premium cinematic interactive fiction
platform combined with a modern anime RPG interface.

The visual direction is:

- Dark cinematic fantasy.
- Premium glassmorphism.
- Atmospheric anime-inspired environments.
- Elegant typography.
- Carefully layered translucent surfaces.
- Sophisticated lighting.
- Restrained neon accents.
- Smooth microinteractions.
- Immersive character presentation.
- High-end mobile application quality.

Avoid generic AI-generated website design.

Avoid excessive purple gradients, oversized hero text, meaningless
floating circles, repetitive cards, random emojis and default dashboard
layouts.

## Main color palette

Background Black      #070910
Deep Midnight         #0B0E17
Elevated Surface      #121724
Glass Surface         rgba(22, 29, 44, 0.65)
Glass Border          rgba(255, 255, 255, 0.09)
Primary White         #F3F6FC
Secondary Text        #A3AEC2
Muted Text            #78859C
Astral Cyan           #57D9FF
Mystic Violet         #A38BFF
Royal Gold            #EBC77B
Crimson               #EB546B
Emerald               #54D6A0

## Universe-specific themes

Each universe must dynamically change the application's accent colors,
background environment, loading screens, decorative patterns,
selection effects and relevant interface elements.

### That Time I Got Reincarnated as a Slime

- Aquamarine.
- Magical cyan.
- Deep forest blue.
- Emerald.
- Soft golden accents.
- Magical particles.
- Forest and kingdom atmosphere.

### The Misfit of Demon King Academy

- Obsidian.
- Crimson.
- Dark violet.
- Silver.
- Ancient magical symbols.
- Gothic architecture.
- Arcane circles.

### High School DxD

- Deep crimson.
- Dark navy.
- Burgundy.
- Angelic gold.
- Supernatural geometric patterns.
- Modern city environments.
- Magical faction emblems.

## Typography

Use a carefully selected combination of:

- Manrope or Geist for interface elements.
- Inter for body text.
- A cinematic serif font for chapter titles.
- A readable literary font option for story narration.
- A monospaced font for system information.

Allow players to customize story font, text size, line height,
paragraph spacing and reading width.

## Glassmorphism requirements

Use:

- Translucent surfaces.
- Backdrop blur between 12px and 30px.
- Subtle inner borders.
- Soft ambient shadows.
- Controlled reflections.
- Layered gradients.
- Fine noise texture.
- Depth separation.
- Smooth hover illumination.

Maintain readability and sufficient contrast.

Provide reduced transparency and reduced motion settings.

Optimize blur and animation for lower-powered Android devices.

---

# 6. APPLICATION NAVIGATION

## Desktop navigation

Create a collapsible left navigation rail.

Include:

- Home.
- Discover.
- My Adventures.
- Characters.
- Universes.
- Story Library.
- Lore Archive.
- Timeline.
- Memories.
- Achievements.
- Gallery.
- Settings.
- Profile.

Use custom icons, active indicators, tooltips and smooth transitions.

## Mobile navigation

Create a polished floating bottom navigation system.

Primary navigation:

- Home.
- Discover.
- Continue.
- Characters.
- Profile.

Additional navigation must open through organized sheets.

Respect Android and iOS safe areas.

Avoid content being hidden behind the bottom navigation or keyboard.

## Global features

- Global search.
- Notification center.
- Quick resume.
- Recently played.
- Keyboard shortcuts.
- Command palette.
- Account menu.
- Connection status.
- Save status.
- AI provider status.
- Accessibility preferences.

---

# 7. AUTHENTICATION AND ONBOARDING

Build complete authentication screens.

Include:

- Welcome screen.
- Login.
- Registration.
- Email verification.
- Google sign-in.
- Forgot password.
- Reset password.
- Session management.
- Logout.
- Account deletion.
- Data export.

After registration, provide an immersive onboarding experience.

Ask for:

- Display name.
- Preferred genres.
- Preferred storytelling perspective.
- Preferred difficulty.
- Reading preferences.
- Story length preference.
- Preferred AI provider.
- Preferred interface theme.
- Accessibility requirements.

Allow users to skip optional onboarding.

Do not repeatedly display onboarding after completion.

---

# 8. HOME DASHBOARD

Design a highly polished home experience.

## Main cinematic feature

Display a large immersive background featuring the player's most
recently played universe.

Show:

- Campaign name.
- Universe.
- Character name.
- Current chapter.
- Current location.
- Story date.
- Current objective.
- Last played.
- Character portrait.
- Continue Adventure button.
- Campaign details button.

Use atmospheric background fades and restrained animation.

## Continue playing

Create horizontally scrollable adventure cards featuring:

- Character portrait.
- Campaign screenshot or background.
- Chapter.
- Character level or appropriate progression rank.
- Health.
- Current arc.
- Save date.
- Continue action.
- Additional options.

## Additional sections

- Featured universes.
- Start a new adventure.
- Your characters.
- Recent discoveries.
- Unfinished quests.
- Recently unlocked abilities.
- New memories.
- Story milestones.
- Bookmarked scenes.
- Recommended starting scenarios.
- Campaign statistics.

All information must use real database records.

---

# 9. INITIAL UNIVERSE LIBRARY

Launch with exactly three deeply developed universe packages.

Do not spread development across twenty shallow universes.

Prioritize substantial depth within these three.

1. That Time I Got Reincarnated as a Slime.
2. The Misfit of Demon King Academy.
3. High School DxD.

Build the underlying architecture to support at least twenty additional
universes in the future.

Each universe package must have:

- Unique universe ID.
- Display name.
- Description.
- Genre.
- World rules.
- Historical eras.
- Geography.
- Locations.
- Species.
- Races.
- Organizations.
- Factions.
- Political structures.
- Character registry.
- Ability registry.
- Skill registry.
- Equipment.
- Artifacts.
- Story arcs.
- Timeline anchors.
- World events.
- Character creation configuration.
- Combat rules.
- Resource systems.
- Progression systems.
- Knowledge restrictions.
- Spoiler levels.
- Starting scenarios.
- Original side stories.
- Ambient events.
- Universe-specific interface theme.

Use verified lore references for factual terminology and distinguish
original content from established canon.

Support authorized character and lore packages through structured
imports.

Never fabricate an established lore fact when information is uncertain.

Store source references, continuity versions and confidence levels.

---

# 10. UNIVERSE ONE
# THAT TIME I GOT REINCARNATED AS A SLIME

Develop a world package centered around reincarnation, monster evolution,
magical development, diplomacy, survival and nation building.

## World concepts

Support lore concepts including:

- The Great Jura Forest.
- The Jura Tempest Federation.
- Dwargon.
- The Western Nations.
- The Eastern Empire.
- Demon Lords.
- True Dragons.
- Otherworlders.
- Summoned individuals.
- Reincarnated individuals.
- Magicules.
- Naming.
- Monster evolution.
- Unique Skills.
- Ultimate Skills.
- Spiritual life forms.
- Demon Lord awakening.
- Political alliances.
- International conflict.

## Character registry references

Prepare structured content support for characters such as:

- Rimuru Tempest.
- Veldora Tempest.
- Benimaru.
- Shion.
- Shuna.
- Souei.
- Hakurou.
- Ranga.
- Gobta.
- Milim Nava.
- Diablo.
- Hinata Sakaguchi.
- Guy Crimson.
- Ramiris.
- Shizue Izawa.

Populate playable character packages from authorized source material.

Every character entry must be era-aware.

A character's abilities, relationships, titles, knowledge and political
position must reflect the selected historical period.

## Character creation

Provide lore-compatible options for:

- Human.
- Slime.
- Goblin.
- Hobgoblin.
- Ogre.
- Kijin.
- Orc.
- Lizardman.
- Dragonewt.
- Wolf-type monster.
- Dwarf.
- Elf.
- Demon.
- Spirit.
- Majin.
- Otherworlder.
- Reincarnated monster.
- Custom lore-compatible species.

Classify species, origins and evolution stages separately.

Do not treat Otherworlder as automatically equivalent to a biological race.

## Power systems

Implement:

- Intrinsic Skills.
- Common Skills.
- Extra Skills.
- Unique Skills.
- Ultimate Skills.
- Resistances.
- Immunities.
- Arts.
- Magic.
- Spiritual abilities.
- Skill synthesis.
- Skill analysis.
- Skill evolution.
- Species evolution.
- Naming mechanics.
- Magicule reserves.
- Magicule recovery.
- Soul-related progression where appropriate.

Support established ability references such as Predator and Great Sage
with era-dependent ownership and progression rules.

## Original starting scenarios

Include at least:

1. A newly reincarnated creature inside a monster cave.
2. An unnamed monster struggling to survive in Jura Forest.
3. A human adventurer entering an unfamiliar monster settlement.
4. A summoned individual escaping political captivity.
5. A young demon seeking a physical vessel.
6. A monster village facing an approaching invasion.
7. A merchant establishing trade with Tempest.
8. An ancient being awakening after centuries.
9. A royal envoy investigating the rise of a monster nation.
10. An independent ruler attempting to establish a new territory.
11. A displaced warrior searching for the people who betrayed them.
12. A mysterious evolution that attracts international attention.

## Nation building

Allow players to:

- Establish settlements.
- Recruit citizens.
- Name followers.
- Appoint officials.
- Develop infrastructure.
- Manage food.
- Construct defenses.
- Research magic.
- Establish trade.
- Create diplomatic relationships.
- Establish military units.
- Form alliances.
- Negotiate treaties.
- Respond to invasions.
- Manage internal disputes.
- Develop independent kingdoms.

Every kingdom must have persistent economy, population, resources,
territory, stability and political relationships.

---

# 11. UNIVERSE TWO
# THE MISFIT OF DEMON KING ACADEMY

Develop a universe centered around ancient magic, reincarnation,
magical sources, historical manipulation, discrimination, magical
academies and supernatural political conflict.

## World concepts

Support:

- Delsgade.
- Demon King Academy.
- Dilhade.
- Human territories.
- Demon royalty.
- Hybrid demons.
- Ancient demons.
- Heroes.
- Spirits.
- Gods.
- Magical sources.
- Reincarnation.
- Ancient magical knowledge.
- Royalist ideology.
- Unitarian ideology.
- Historical contradictions.
- Magical examinations.
- Academy competitions.
- Forgotten civilizations.

## Character registry references

Support authorized content packages for:

- Anos Voldigoad.
- Misha Necron.
- Sasha Necron.
- Lay Glanzudlii.
- Misa Ilioroagu.
- Eleonore Bianca.
- Zeshia Bianca.
- Shin Reglia.
- Reno.
- Kanon.

## Character creation origins

- Newly enrolled academy student.
- Pureblood demon.
- Hybrid demon.
- Reincarnated ancient demon.
- Forgotten royal descendant.
- Human hero candidate.
- Spirit.
- Ancient swordsman.
- Magical researcher.
- Independent sorcerer.
- Student hiding their true identity.
- Reincarnated historical figure.
- Individual with an abnormal source.

## Magic engine

Implement a universe-specific magical framework supporting:

- Magical source.
- Source stability.
- Source damage.
- Magical output.
- Magical capacity.
- Magical control.
- Spell formulas.
- Ancient magic.
- Modern magic.
- Creation magic.
- Destruction magic.
- Barrier magic.
- Restoration magic.
- Reincarnation magic.
- Time-related magic.
- Spatial magic.
- Magical eyes.
- Sword techniques.
- Contract magic.
- Spirit magic.
- Resistance to specific magical phenomena.

Power must not be reduced to a single combat number.

A character may have enormous destructive power but poor magical control,
limited knowledge or a vulnerable source.

## Academy system

Build:

- Class schedules.
- Attendance.
- Instructors.
- Student rankings.
- Entrance examinations.
- Practical examinations.
- Written examinations.
- Team assignments.
- Training sessions.
- Duels.
- Rivalries.
- Clubs.
- Magical research.
- Restricted archives.
- Academic reputation.
- Disciplinary consequences.
- Graduation progression.
- Political discrimination.
- Hidden academy mysteries.

## Original starting scenarios

1. An academy applicant with an unreadable magical measurement.
2. An ancient demon reincarnating into a modern hybrid family.
3. A student accused of possessing forbidden magic.
4. A magical swordsman entering the academy under a false identity.
5. A researcher discovering a contradiction in recorded history.
6. An unknown royal descendant challenging the hierarchy.
7. A human representative participating in an exchange program.
8. A spirit seeking the truth behind its forgotten legend.
9. A student whose source has been deliberately altered.
10. A survivor from an ancient conflict awakening in modern times.
11. An academy rival attempting to expose political corruption.
12. A magician developing a spell that threatens established authority.

---

# 12. UNIVERSE THREE
# HIGH SCHOOL DXD

Develop an expansive supernatural fantasy universe focused on faction
conflicts, Sacred Gears, training, supernatural politics, peerages,
Rating Games and the hidden supernatural world.

Keep school-age characters and school-based storylines age-appropriate.

Focus on action, adventure, friendships, rivalries, supernatural mystery,
politics and non-explicit relationships.

## World concepts

Support:

- Kuoh Academy.
- Kuoh Town.
- Occult Research Club.
- Underworld.
- Heaven.
- Devils.
- Angels.
- Fallen Angels.
- Dragons.
- Exorcists.
- Magicians.
- Yokai.
- Sacred Gears.
- Longinus.
- Balance Breaker.
- Evil Pieces.
- Peerages.
- Rating Games.
- Supernatural families.
- Faction treaties.
- Rogue supernatural organizations.

## Character registry references

Support authorized character packages for:

- Issei Hyoudou.
- Rias Gremory.
- Akeno Himejima.
- Yuuto Kiba.
- Koneko Toujou.
- Asia Argento.
- Xenovia Quarta.
- Irina Shidou.
- Sona Sitri.
- Vali Lucifer.
- Azazel.
- Sirzechs Lucifer.
- Grayfia Lucifuge.
- Ddraig.
- Albion.
- Ophis.

## Character creation origins

- Ordinary human.
- Human with a dormant Sacred Gear.
- Reincarnated devil.
- Pureblood devil.
- Fallen Angel.
- Angel.
- Exorcist.
- Independent magician.
- Yokai.
- Dragon-related lineage.
- Half-supernatural individual.
- Member of a noble supernatural family.
- Independent supernatural investigator.
- Transfer student with a hidden identity.

## Sacred Gear system

Implement:

- Sacred Gear identity.
- Classification.
- Awakening conditions.
- Host compatibility.
- Core power.
- Secondary functions.
- Activation requirements.
- Resource consumption.
- Physical strain.
- Emotional triggers.
- Training requirements.
- Independent consciousness where applicable.
- Evolution.
- Balance Breaker.
- Advanced forms.
- Dangerous overload.
- Countermeasures.
- Individual limitations.

Support lore-aware references to abilities such as Boosted Gear and
Divine Dividing through authorized content packages.

Custom Sacred Gears must receive mechanically consistent powers,
limitations, progression conditions and counterplay.

## Peerage system

Implement:

- King.
- Queen.
- Rook.
- Bishop.
- Knight.
- Pawn.

Each peerage member must have:

- Position.
- Affiliation.
- Individual combat role.
- Loyalty.
- Personal objectives.
- Strengths.
- Weaknesses.
- Relationships.
- Training progression.
- Independent decisions.

## Rating Games

Create a tactical supernatural team battle system with:

- Team selection.
- Battlefield selection.
- Win conditions.
- Team abilities.
- Tactical formations.
- Environmental hazards.
- Opponent intelligence.
- Match commentary.
- Spectators.
- Rankings.
- Rivalries.
- Match history.
- Post-match consequences.

## Original starting scenarios

1. An ordinary student discovering an unusual supernatural power.
2. A newly reincarnated devil joining an unfamiliar peerage.
3. A noble devil attempting to build an independent peerage.
4. A magician investigating disappearances in Kuoh Town.
5. A supernatural transfer student hiding their lineage.
6. A Sacred Gear wielder pursued by competing factions.
7. A young exorcist questioning an assigned mission.
8. A rogue supernatural individual seeking independence.
9. A dragon-associated power awakening unexpectedly.
10. An investigator uncovering a broken supernatural treaty.
11. A team preparing for its first official Rating Game.
12. A supernatural heir refusing their predetermined responsibilities.

---

# 13. UNIVERSE CONTENT DEPTH REQUIREMENTS

For each initial universe, target at least:

- 12 substantial starting scenarios.
- 8 major original story arcs.
- 25 supporting story arcs.
- 50 meaningful locations.
- 15 factions or organizations where appropriate.
- 60 original supporting NPCs.
- 100 lore-compatible abilities, spells or techniques.
- 50 equipment items.
- 30 meaningful traits.
- 40 world events.
- 30 recurring quest templates.
- 20 rare encounters.
- 15 secrets or hidden discoveries.
- 10 long-term progression paths.
- Multiple possible major arc outcomes.

These are content quality targets.

Do not satisfy them through meaningless variations, repeated descriptions
or fabricated canon entries.

Maintain an automated content completeness report.

Each original story arc must define:

- Entry conditions.
- Central conflict.
- Major participants.
- Important locations.
- Competing objectives.
- Escalation.
- Possible alliances.
- Possible betrayals.
- Multiple resolutions.
- Long-term consequences.
- Potential follow-up stories.

---

# 14. GAME MODE SELECTION

After selecting a universe, allow the user to choose a gameplay mode.

## Story Mode

A structured narrative with strong world progression and major
story arcs.

## Open World Mode

The player can travel, train, explore, build relationships and create
their own objectives without mandatory story progression.

## Canon-Adjacent Mode

Maintain established historical events where possible while allowing
the player's independent original story to exist alongside them.

## Alternative Timeline Mode

Allow the player to change major historical outcomes.

Track every divergence and propagate its consequences.

## Sandbox Mode

Allow extensive customization of starting powers, world state,
character statistics and initial relationships.

## Survival Mode

Limited resources, meaningful injuries, scarcity and difficult encounters.

## Kingdom Mode

Focus on establishing territories, organizations, political influence,
military power and diplomacy.

## Custom Story Mode

Allow users to define:

- Premise.
- Starting conditions.
- Conflict.
- World modifications.
- Allowed powers.
- Important characters.
- Initial relationships.
- Story objectives.
- Additional roleplaying rules.

## Difficulty options

- Story Focused.
- Easy.
- Balanced.
- Hard.
- Nightmare.
- Realistic Consequences.
- Custom.

Difficulty must change actual gameplay rules, enemy decisions,
recovery, resources and risks.

---

# 15. ADVANCED CHARACTER CREATION SYSTEM

Build a character creator substantially more advanced than the supplied
reference screenshot.

The reference contains a long horizontal progression system and a
review page.

Improve this with:

- Interactive creation chapters.
- Live character preview.
- Searchable choices.
- Expandable option cards.
- Detailed descriptions.
- Dynamic branching.
- Autosaving.
- Character draft recovery.
- Editable summary.
- Custom written input.
- AI-assisted suggestions.
- Lore validation.
- Compatibility indicators.
- Advanced customization.
- Mobile-first navigation.

Do not force users through irrelevant questions.

The character creator must dynamically change according to the chosen
universe, race, background and game mode.

## Character creation paths

### Path A — Existing Character

Allow selection from installed, authorized character packages.

Automatically populate:

- Name.
- Portrait.
- Species.
- Age appropriate to selected era.
- Personality.
- Backstory.
- Abilities.
- Skills.
- Equipment.
- Relationships.
- Reputation.
- Faction.
- Current location.
- Known events.
- Current objectives.
- Historical knowledge.
- Current transformations.
- Current limitations.

Allow the player to select the character's starting era.

Offer:

- Faithful personality mode.
- Player-controlled personality mode.
- Alternative history mode.

Prevent duplicate versions of the selected character from appearing
unless the timeline explicitly supports them.

### Path B — Custom Character

Provide a complete original character creation experience.

### Path C — AI-Assisted Creation

Allow users to describe a character using natural language.

Example:

"A mysterious reincarnated demon with an ancient magical eye,
a calculating personality and a hidden royal background who
values freedom above everything else."

Convert the description into a structured character draft.

Allow review and editing before creation.

### Path D — Random Character

Generate a lore-compatible character based on selected preferences.

Allow users to lock individual categories and reroll the others.

---

# 16. CHARACTER CREATION SECTIONS

Implement at least the following configurable sections.

## 01. Universe

Select the fictional setting.

## 02. Game mode

Select story mode, sandbox, alternate timeline or another mode.

## 03. Historical era

Choose a supported world period.

Explain relevant events without revealing unnecessary spoilers.

## 04. Identity

- Full name.
- Nickname.
- Alias.
- Titles.
- Pronouns.
- Age.
- Apparent age where relevant.
- Actual age where relevant.
- Birthday.
- Place of birth.

## 05. Character origin

- Native.
- Reincarnated.
- Summoned.
- Transported.
- Ancient being.
- Artificial creation.
- Unknown origin.
- Custom.

## 06. Race and species

Display universe-specific choices.

Each card must include:

- Description.
- Natural abilities.
- Weaknesses.
- Lifespan.
- Evolution paths.
- Social implications.
- Compatibility.
- Starting attributes.

## 07. Bloodline and heritage

- Family.
- Clan.
- Royal lineage.
- Mixed heritage.
- Ancient ancestry.
- Unknown lineage.
- Cursed lineage.
- Custom heritage.

## 08. Social background

- Commoner.
- Orphan.
- Noble.
- Royalty.
- Merchant.
- Warrior.
- Student.
- Outcast.
- Scholar.
- Wanderer.
- Criminal background.
- Forgotten heir.
- Independent individual.

## 09. Starting location

Provide an interactive location chooser.

Show local danger, available organizations, nearby characters,
resources and potential starting events.

## 10. Alignment

- Heroic.
- Neutral.
- Anti-hero.
- Ruthless.
- Villainous.
- Chaotic.
- Lawful.
- Independent.
- Wild card.
- Custom.

Do not force player behavior based on alignment.

## 11. Personality

Allow multiple traits.

Examples:

- Ruthless.
- Calculating.
- Calm.
- Intelligent.
- Manipulative.
- Ambitious.
- Loyal.
- Protective.
- Arrogant.
- Cold.
- Fearless.
- Mysterious.
- Charismatic.
- Patient.
- Unpredictable.
- Compassionate.
- Rebellious.
- Strategic.

Allow contradictory traits with contextual explanations.

## 12. Motivation

- Absolute freedom.
- Revenge.
- Immortality.
- Knowledge.
- Power.
- Protecting others.
- Becoming a ruler.
- Surpassing a rival.
- Discovering the truth.
- Returning home.
- Changing destiny.
- Living peacefully.
- Custom motivation.

## 13. Personal values

Allow the player to define:

- Moral boundaries.
- Beliefs.
- Principles.
- Loyalties.
- Fears.
- Secrets.
- Regrets.
- Ambitions.

## 14. Physical appearance

- Height.
- Body type.
- Build.
- Skin tone.
- Face shape.
- Facial features.
- Hair length.
- Hairstyle.
- Hair color.
- Eye shape.
- Eye color.
- Special pupils.
- Scars.
- Tattoos.
- Magical markings.
- Horns.
- Wings.
- Tail.
- Unusual features.

## 15. Clothing

- Casual clothing.
- Academy uniform.
- Royal garments.
- Armor.
- Combat outfit.
- Cloak.
- Traditional clothing.
- Accessories.
- Footwear.
- Color palette.
- Custom outfit.

## 16. Voice and mannerisms

- Voice description.
- Speaking style.
- Formality.
- Common expressions.
- Posture.
- Body language.
- Social behavior.

## 17. Base attributes

- Strength.
- Agility.
- Endurance.
- Durability.
- Intelligence.
- Perception.
- Willpower.
- Charisma.
- Dexterity.
- Luck.
- Magical power.
- Magical control.
- Potential.

Allow point allocation, presets and custom configurations.

## 18. Resource system

Show only universe-compatible resources.

Examples:

- Health.
- Stamina.
- Mana.
- Magicules.
- Demonic power.
- Spiritual energy.
- Source stability.
- Mental focus.
- Physical strain.

## 19. Elemental affinity

Support relevant options such as:

- Fire.
- Water.
- Wind.
- Earth.
- Lightning.
- Ice.
- Light.
- Darkness.
- Gravity.
- Space.
- Time.
- Blood.
- Shadow.
- Holy.
- Demonic.
- Void.

Mark noncanonical custom affinities appropriately.

## 20. Primary power system

Choose the universe-specific foundation of the character's power.

Examples:

- Unique Skill.
- Sacred Gear.
- Magical Source.
- Bloodline ability.
- Spiritual contract.
- Ancient magic.
- Demonic power.
- Swordsmanship.
- Custom power.

## 21. Innate abilities

Select natural racial and inherited abilities.

## 22. Active abilities

Choose usable supernatural or physical techniques.

## 23. Passive abilities

Select passive effects, resistances and enhancements.

## 24. Ultimate potential

Define potential future awakenings and advanced forms.

Do not automatically grant future powers unless permitted by the
selected game mode.

## 25. Skill training

- Unarmed combat.
- Swordsmanship.
- Archery.
- Martial arts.
- Magic.
- Stealth.
- Investigation.
- Strategy.
- Leadership.
- Diplomacy.
- Crafting.
- Medicine.
- Survival.
- Research.

## 26. Combat style

- Aggressive.
- Defensive.
- Counterattacking.
- Tactical.
- Assassin.
- Spellcaster.
- Summoner.
- Support.
- Hybrid.
- Adaptive.
- Custom.

## 27. Weaknesses

- Specific elemental vulnerability.
- Limited stamina.
- Unstable power.
- Emotional triggers.
- Physical limitations.
- Magical restrictions.
- Contract restrictions.
- Knowledge limitations.
- Custom weaknesses.

## 28. Equipment

Choose weapons, armor, artifacts, tools and starting possessions.

## 29. Wealth and resources

Select starting money, property and social resources appropriate
to the chosen background.

## 30. Faction

Choose a compatible organization or remain independent.

## 31. Family

Generate or customize relatives.

Allow options for unknown, missing or deceased family members.

## 32. Relationships

Define existing connections where plausible.

Support:

- Friends.
- Rivals.
- Mentors.
- Siblings.
- Enemies.
- Allies.
- Guardians.
- Subordinates.
- Acquaintances.

## 33. Reputation

Define how different communities initially perceive the character.

## 34. Hidden identity

Allow secret names, concealed abilities, false backgrounds,
secret allegiances and unknown lineage.

## 35. Personal history

Allow the user to write an extensive backstory.

Support at least 50,000 characters per backstory.

Provide optional AI assistance for:

- Expansion.
- Rewriting.
- Grammar.
- Consistency.
- Lore compatibility.
- Timeline compatibility.
- Extraction of significant people and events.

## 36. Starting objective

Allow the player to define their first major goal.

## 37. Story preferences

- First person.
- Second person.
- Third person.
- Dialogue-heavy.
- Descriptive.
- Cinematic.
- Fast paced.
- Slow paced.
- Strategic.
- Character focused.
- Exploration focused.

## 38. Portrait builder

Allow:

- Uploaded portraits.
- Authorized generated original portraits.
- Portrait style.
- Background.
- Lighting.
- Camera angle.
- Expression.
- Outfit.
- Framing.
- Character pose.
- Color theme.

Store the original image and selected appearance configuration.

## 39. Story opening

Select a starting scenario or write a custom opening situation.

## 40. Final character review

Build a beautiful character dossier.

Include:

- Large portrait.
- Identity.
- Race.
- Background.
- Attributes.
- Abilities.
- Equipment.
- Relationships.
- Backstory.
- Starting conditions.
- Compatibility warnings.
- Estimated difficulty.

Every section must include an edit button.

Allow the player to return directly to a specific section without
losing other selections.

Provide:

- Save draft.
- Duplicate character.
- Export character.
- Randomize unlocked fields.
- Validate character.
- Begin adventure.

---

# 17. CUSTOM ABILITY CREATION ENGINE

Create an advanced ability designer.

Users must be able to invent original supernatural abilities using
natural language.

Example:

"Eyes of the Void — A rare ocular ability that manipulates perception,
gravity and spatial boundaries."

The AI must convert this into a validated mechanical definition.

Every ability should support:

- Name.
- Description.
- Classification.
- Origin.
- Rarity.
- Element.
- Activation method.
- Target type.
- Range.
- Area of effect.
- Duration.
- Casting time.
- Recovery time.
- Resource consumption.
- Cooldown.
- Required conditions.
- Core effects.
- Secondary effects.
- Passive effects.
- Restrictions.
- Weaknesses.
- Countermeasures.
- Failure conditions.
- Mastery.
- Evolution.
- Advanced techniques.
- Awakening.
- Visual description.
- Lore explanation.

Allow the user to create a single ability with multiple associated
techniques.

Example structure:

Ability: Eyes of the Void

Associated techniques:

- Void Perception.
- Spatial Distortion.
- Gravity Dominion.
- Dimensional Step.
- Sensory Interference.
- Abyssal Barrier.

Each technique must have independent costs, requirements and progression.

Allow powerful characters in Sandbox Mode.

Do not silently weaken custom powers.

Instead, display proposed balance adjustments and let the player
accept them according to their campaign settings.

---

# 18. CHARACTER ENGINE

Create a dedicated Python Character Engine.

Responsibilities:

- Character creation.
- Character validation.
- Character statistics.
- Derived attributes.
- Race modifiers.
- Class modifiers.
- Ability ownership.
- Equipment modifiers.
- Current condition.
- Buffs.
- Debuffs.
- Injuries.
- Character evolution.
- Transformations.
- Appearance changes.
- Titles.
- Reputation.
- Character knowledge.
- Personal history.
- Character development.

Support permanent and temporary changes.

A temporary transformation must not permanently replace base attributes.

Equipment removal must correctly recalculate statistics.

Character records must distinguish:

- Base state.
- Modified state.
- Current state.
- Historical state.

Maintain a chronological character development log.

---

# 19. STORY ENGINE

Build a dedicated Story Engine responsible for long-form narrative
continuity.

The story must support:

- Prologues.
- Chapters.
- Scenes.
- Story arcs.
- Subplots.
- Side stories.
- Character arcs.
- Major conflicts.
- Quiet moments.
- Training sequences.
- Mysteries.
- Political developments.
- Rivalries.
- Betrayals.
- Discoveries.
- World-changing decisions.
- Continuing adventures.
- Multiple outcomes.

## Narrative planning

Maintain a structured narrative plan containing:

- Current arc.
- Current chapter.
- Current scene.
- Current conflict.
- Active tension.
- Important characters.
- Unresolved objectives.
- Future possibilities.
- Foreshadowing.
- Outstanding consequences.
- Emotional context.
- Current pacing.

Do not force the player toward a predetermined ending.

If the player changes direction, dynamically adapt the story.

## Story quality

The narrator must:

- Write immersive prose.
- Use meaningful dialogue.
- Describe environments.
- Respect player agency.
- Maintain established personalities.
- Avoid repetitive phrases.
- Avoid excessive dramatic exaggeration.
- Avoid making every NPC immediately impressed.
- Allow characters to disagree.
- Allow plans to fail.
- Allow meaningful victories.
- Respect power differences.
- Maintain logical consequences.
- Avoid unnecessary recaps.

Never decide the player's thoughts, emotions, dialogue or major
actions unless explicitly authorized.

Avoid constantly ending messages with generic questions.

Allow scenes to conclude naturally.

## Response length options

Allow configurable targets:

- Quick: 100–250 words.
- Standard: 300–600 words.
- Detailed: 600–1,000 words.
- Cinematic: 1,000–1,800 words.
- Novel: 1,800–3,000 words.
- Custom.

Respect provider output limits and support continuation when necessary.

---

# 20. ADVANCED MEMORY MANAGEMENT ENGINE

THIS IS ONE OF THE MOST IMPORTANT SYSTEMS IN THE ENTIRE APPLICATION.

The application must support very long campaigns without losing
important historical information.

Do not simply send the last ten messages to the AI.

Do not rely exclusively on model context length.

Do not repeatedly send the entire campaign to the model.

Build a hierarchical memory architecture.

## Memory layer 1 — Permanent identity

Store:

- Player identity.
- Race.
- Background.
- Appearance.
- Personality.
- Core beliefs.
- Starting history.
- Important secrets.
- Innate abilities.
- Permanent limitations.

This information remains available throughout the campaign unless
changed through an authorized story event.

## Memory layer 2 — Current scene

Store:

- Current location.
- Current time.
- Present characters.
- Recent dialogue.
- Current actions.
- Environmental conditions.
- Immediate threats.
- Active combat.
- Active abilities.
- Current emotional context.

## Memory layer 3 — Short-term conversation

Maintain a rolling context of recent interactions.

Use an adaptive token budget instead of a fixed message count.

## Memory layer 4 — Episodic memory

Store important events as individual structured records.

Examples:

- The player defeated a powerful opponent.
- The player saved a village.
- A character discovered the player's hidden identity.
- The player broke a promise.
- A faction declared war.
- An artifact was destroyed.
- An important NPC disappeared.

Each record should contain:

- Event ID.
- Campaign ID.
- Branch ID.
- Story date.
- Location.
- Participants.
- Event type.
- Summary.
- Original message references.
- Consequences.
- Importance.
- Emotional significance.
- Visibility.
- Embedding.
- Related entities.

## Memory layer 5 — Semantic memory

Use embeddings and pgvector to retrieve relevant historical information.

Retrieve memories based on:

- Current player input.
- Current characters.
- Current location.
- Mentioned abilities.
- Ongoing quests.
- Current story objective.
- Similar historical events.
- Unresolved plot threads.

Use hybrid retrieval combining:

- Vector similarity.
- PostgreSQL full-text search.
- Entity matching.
- Recency.
- Importance.
- Timeline compatibility.
- Character knowledge permissions.

## Memory layer 6 — Relationship memory

Every important relationship must have its own history.

Store:

- First meeting.
- Significant interactions.
- Promises.
- Conflicts.
- Shared experiences.
- Acts of kindness.
- Betrayals.
- Trust.
- Respect.
- Fear.
- Loyalty.
- Rivalry.
- Suspicion.
- Last interaction.
- Unresolved issues.

An NPC should remember being betrayed even if the betrayal occurred
hundreds of chapters ago.

## Memory layer 7 — World memory

Store:

- Destroyed locations.
- Rebuilt settlements.
- Wars.
- Treaties.
- Leadership changes.
- Political developments.
- Economic conditions.
- Discovered artifacts.
- Dead characters.
- Missing characters.
- Established organizations.
- Historical changes.

A destroyed city must remain destroyed until a valid rebuilding
sequence occurs.

## Memory layer 8 — Narrative memory

Track:

- Active plots.
- Forgotten clues.
- Foreshadowing.
- Hidden antagonists.
- Future events.
- Unfinished promises.
- Prophecies.
- Mysteries.
- Character objectives.
- Long-term consequences.

## Memory layer 9 — Personal knowledge

Track what each individual NPC knows.

Differentiate between:

- Objective truth.
- Player knowledge.
- NPC knowledge.
- Rumors.
- Incorrect beliefs.
- Deliberate lies.
- Secrets.
- Unconfirmed information.

Never allow an NPC to automatically know everything in the database.

## Memory layer 10 — Hierarchical summaries

Generate:

- Scene summaries.
- Chapter summaries.
- Arc summaries.
- Campaign summaries.
- Character-specific summaries.
- Faction-specific summaries.
- Location-specific summaries.

Summaries must reference source events.

Never delete original story messages merely because a summary exists.

## Memory retrieval scoring

Implement a configurable scoring system similar to:

relevance =
    semantic_similarity * 0.30
    + entity_overlap * 0.20
    + importance * 0.20
    + recency * 0.10
    + unresolved_plot_relevance * 0.15
    + emotional_significance * 0.05

Apply campaign, branch and knowledge restrictions before ranking.

Critical permanent facts must be included independently of similarity
scores.

## Memory correction

Allow users to:

- View memories.
- Search memories.
- Pin memories.
- Edit incorrect memories.
- Add permanent facts.
- Mark a memory as incorrect.
- Restore previous versions.
- Inspect source messages.
- Exclude a memory from retrieval.

Corrections must invalidate stale summaries and relevant cached context.

Do not rewrite unrelated campaign history.

## Memory capacity

Design storage and retrieval for campaigns containing at least:

- 100,000 messages.
- 10,000 structured events.
- 1,000 tracked characters.
- Hundreds of chapters.
- Multiple timeline branches.

These are engineering and performance targets.

Do not claim support until tested.

Do not advertise perfect or infinite memory.

Use pagination, indexes, background summarization, retrieval budgets
and database performance testing.

---

# 21. TIMELINE ENGINE

Create an independent Timeline Engine.

Track:

- Year.
- Month.
- Day.
- Time.
- Season.
- Day of week.
- Current historical era.
- Character age.
- Time since important events.
- Upcoming events.
- Scheduled consequences.
- Travel duration.
- Training duration.
- Recovery duration.

Support universe-specific calendars.

## Time advancement

Actions must consume realistic amounts of in-world time.

Examples:

- A short conversation may take several minutes.
- Traveling to another region may take days.
- Training may require weeks.
- Political negotiations may involve multiple meetings.
- Large construction projects may require months.

Do not advance time arbitrarily.

## Timeline branches

Allow:

- Manual checkpoints.
- Automatic checkpoints.
- Branching from previous scenes.
- Alternative decisions.
- Timeline comparison.
- Timeline renaming.
- Independent saves.
- Branch deletion with confirmation.

Use immutable historical events and branch-aware state reconstruction.

Do not accidentally transfer memories or outcomes between sibling
branches.

## Canon divergence

When a historically important event changes:

- Record the divergence.
- Identify affected characters.
- Identify affected organizations.
- Recalculate future event conditions.
- Generate plausible alternative consequences.
- Preserve the new history.

Do not force an event to occur when its prerequisites have been removed.

---

# 22. NPC INTELLIGENCE ENGINE

NPCs must behave like independent characters with goals and limitations.

Every important NPC should have:

- Name.
- Identity.
- Race.
- Age.
- Appearance.
- Personality.
- Speech style.
- Personal history.
- Current location.
- Home.
- Occupation.
- Faction.
- Abilities.
- Equipment.
- Goals.
- Fears.
- Secrets.
- Beliefs.
- Relationships.
- Daily schedule.
- Current emotional state.
- Long-term plans.
- Short-term objectives.
- Personal knowledge.
- Memory history.

NPCs must be able to:

- Initiate conversations.
- Ask for help.
- Refuse requests.
- Challenge the player.
- Train independently.
- Move between locations.
- Develop abilities.
- Form alliances.
- Change factions.
- Make mistakes.
- Investigate events.
- Spread rumors.
- Hide information.
- Become rivals.
- Reconcile.
- Pursue personal ambitions.
- Respond to historical events.

NPC behavior must reflect established personality and knowledge.

Avoid making every NPC revolve around the player.

## Background simulation

Use scheduled deterministic simulation for routine NPC decisions.

Use AI selectively for significant scenes and complex decisions.

Do not make hundreds of unnecessary AI requests for every game turn.

Use levels of simulation detail:

- Active scene NPCs.
- Nearby NPCs.
- Important remote NPCs.
- Background populations.

Only expand simulation detail when relevant.

---

# 23. RELATIONSHIP ENGINE

Create multidimensional relationship tracking.

Relationship categories include:

- Stranger.
- Acquaintance.
- Friend.
- Close friend.
- Rival.
- Enemy.
- Mentor.
- Student.
- Family.
- Ally.
- Subordinate.
- Leader.
- Trusted companion.

Track independent values for:

- Trust.
- Respect.
- Loyalty.
- Fear.
- Friendship.
- Admiration.
- Suspicion.
- Resentment.
- Familiarity.
- Reliability.

Relationship direction must be independent.

The player trusting an NPC does not guarantee that the NPC trusts
the player.

Relationship development must arise from meaningful events.

Avoid instantly creating deep relationships after a single interaction.

Include a relationship history interface and visual relationship graph.

---

# 24. ABILITY ENGINE

Implement a structured ability resolution framework.

Ability categories:

- Active.
- Passive.
- Defensive.
- Offensive.
- Support.
- Utility.
- Movement.
- Sensory.
- Transformation.
- Summoning.
- Domain-type.
- Ultimate.
- Conditional.
- Reactive.
- Environmental.

Every ability must define executable effects using a safe,
validated effect registry.

Supported effects may include:

- Damage.
- Healing.
- Shielding.
- Resource recovery.
- Resource depletion.
- Attribute modification.
- Status application.
- Status removal.
- Movement.
- Teleportation.
- Detection.
- Concealment.
- Summoning.
- Transformation.
- Area modification.
- Resistance modification.

Never execute arbitrary model-generated Python or JavaScript.

Use typed effect configurations.

Validate ownership, resources, range, cooldowns, conditions,
immunities and target eligibility before execution.

Support ability interactions.

For example:

- Fire interacting with water.
- Lightning interacting with conductive environments.
- Illusions interacting with perception abilities.
- Barriers interacting with penetration techniques.
- Physical attacks interacting with intangibility.

Universe-specific rules must override generic interactions where needed.

---

# 25. SKILLS AND MASTERY ENGINE

Skills must develop through meaningful use.

Track:

- Skill level.
- Experience.
- Proficiency.
- Mastery.
- Training history.
- Teacher.
- Related abilities.
- Techniques.
- Specializations.
- Unlock conditions.

Example mastery progression:

- Untrained.
- Novice.
- Apprentice.
- Adept.
- Expert.
- Master.
- Grandmaster.
- Transcendent.

Allow universe-specific progression names.

Support:

- Learning from mentors.
- Reading books.
- Observing techniques.
- Research.
- Combat experience.
- Practical training.
- Skill combination.
- Technique creation.
- Skill evolution.

Repetitive trivial actions should provide diminishing returns.

Advanced skills must require meaningful conditions.

---

# 26. HEALTH AND CONDITION ENGINE

Create persistent health and condition management.

Track:

- Current health.
- Maximum health.
- Stamina.
- Magical reserves.
- Mental focus.
- Fatigue.
- Concentration.
- Magical instability.
- Injuries.
- Poison.
- Curses.
- Exhaustion.
- Temporary impairments.
- Environmental effects.

Include:

- Natural recovery.
- Rest.
- Medical treatment.
- Healing abilities.
- Magical recovery.
- Long-term consequences.
- Species-specific regeneration.
- Incapacitation.
- Defeat conditions.
- Optional permanent death rules.

The narrator must respect character condition.

A character with depleted magical reserves cannot repeatedly cast
resource-intensive abilities without a valid explanation.

---

# 27. COMBAT ENGINE

Implement strategic narrative combat.

Support:

- One versus one.
- Group combat.
- Boss encounters.
- Team battles.
- Ambushes.
- Duels.
- Large-scale battles.
- Escape.
- Negotiation.
- Surrender.
- Environmental combat.

Combat should evaluate:

- Initiative.
- Reaction speed.
- Distance.
- Terrain.
- Visibility.
- Equipment.
- Abilities.
- Experience.
- Resource availability.
- Active effects.
- Opponent knowledge.
- Surprise.
- Strategy.
- Teamwork.
- Counters.
- Relative power.

The player can submit natural-language actions.

Example:

"I use a shadow clone to distract him, move behind the barrier
and attempt to disable his spell before it completes."

The AI interprets the intent.

The combat engine validates the action, resolves each component and
returns a structured outcome.

The narrator describes the result.

Do not automatically grant success because the user wrote a successful
outcome.

Provide optional visible mechanics:

- Combat log.
- Damage breakdown.
- Resource usage.
- Active effects.
- Cooldowns.
- Enemy conditions.
- Turn order.
- Success probability where appropriate.

Allow cinematic mode to hide technical details.

---

# 28. QUEST ENGINE

Implement:

- Main quests.
- Side quests.
- Hidden quests.
- Personal quests.
- Faction quests.
- Investigation quests.
- Training quests.
- Evolution quests.
- Awakening quests.
- Reputation quests.
- Political quests.
- Exploration quests.
- Dynamic world quests.

Each quest should include:

- Name.
- Description.
- Issuer.
- Objectives.
- Requirements.
- Progress.
- Difficulty.
- Rewards.
- Hidden consequences.
- Deadline.
- Failure conditions.
- Alternative resolutions.
- Follow-up quests.

Allow players to reject, abandon, delay or independently resolve quests.

The world must react to unfinished objectives.

---

# 29. INVENTORY AND EQUIPMENT

Create a complete inventory interface.

Categories:

- Weapons.
- Armor.
- Clothing.
- Accessories.
- Artifacts.
- Consumables.
- Materials.
- Books.
- Quest items.
- Magical items.
- Currency.
- Personal belongings.

Every item must support:

- Name.
- Description.
- Rarity.
- Quantity.
- Weight where relevant.
- Durability.
- Owner.
- Origin.
- Effects.
- Requirements.
- Value.
- Acquisition history.
- Equipped state.
- Unique identity for special items.

Implement:

- Equip.
- Unequip.
- Use.
- Inspect.
- Combine.
- Craft.
- Repair.
- Trade.
- Give.
- Store.
- Favorite.
- Filter.
- Sort.

Track unique artifacts to prevent accidental duplication.

---

# 30. FACTION AND POLITICAL ENGINE

Every faction must have:

- Leadership.
- Members.
- Ideology.
- Territory.
- Resources.
- Military strength.
- Influence.
- Allies.
- Enemies.
- Objectives.
- Internal conflicts.
- Public reputation.
- Secret agendas.

Factions must respond dynamically to the player.

Support:

- Joining.
- Leaving.
- Founding organizations.
- Promotions.
- Betrayals.
- Negotiations.
- Political alliances.
- Treaties.
- Espionage as fictional narrative events.
- Leadership changes.
- Wars.
- Peace agreements.
- Internal disputes.

Allow the world to continue changing even when the player is
focused on a different region.

---

# 31. WORLD AND LOCATION ENGINE

Create an interactive world structure.

Each location must contain:

- Name.
- Region.
- Description.
- Type.
- Coordinates or map placement.
- Connected locations.
- Travel time.
- Local population.
- Controlling faction.
- Danger.
- Available services.
- Relevant NPCs.
- Local quests.
- Historical events.
- Hidden areas.
- Environmental conditions.
- Accessibility requirements.

Support:

- Cities.
- Villages.
- Forests.
- Mountains.
- Caves.
- Dungeons.
- Academies.
- Royal palaces.
- Hidden laboratories.
- Ancient ruins.
- Different dimensions.
- Supernatural territories.
- Private residences.
- Training grounds.

Provide an interactive map using SVG or a suitable custom map solution.

Include:

- Current location.
- Known locations.
- Unknown locations.
- Travel routes.
- Quest markers.
- Faction territories.
- Discovered secrets.
- Travel estimates.

---

# 32. MAIN STORY READING INTERFACE

This is the most important screen in the application.

It must feel immersive, polished and comfortable for hours of reading.

## Desktop layout

Left panel:

- Campaign identity.
- Character portrait.
- Current location.
- Time.
- Health.
- Resources.
- Active effects.
- Current objectives.
- Navigation shortcuts.

Center panel:

- Chapter title.
- Current scene.
- Story narration.
- Character dialogue.
- Player actions.
- Important events.
- Interactive choices.
- Message composer.

Right panel:

- Present characters.
- Relationships.
- Current quest.
- Scene information.
- Recent memories.
- Active abilities.
- World information.

Both side panels must be collapsible.

Provide distraction-free reading mode.

## Mobile layout

The story must occupy the majority of the screen.

Top glass bar:

- Back button.
- Story name.
- Small location indicator.
- Save status.
- Menu button.

Compact status area:

- Health.
- Primary energy.
- Current time.
- Expand button.

Main reading area:

- Spacious narration.
- Distinct dialogue formatting.
- Character names.
- Selective portraits.
- Scene separators.
- Elegant event banners.
- Comfortable typography.

Bottom composer:

- Expandable text field.
- Action type selector.
- Ability shortcut.
- Inventory shortcut.
- Send button.
- Stop generation button.

Use floating sheets for character details, abilities, memories,
inventory and quests.

Keep the keyboard from covering the composer.

## Message controls

Support:

- Copy.
- Bookmark.
- Edit player input.
- Regenerate.
- Continue.
- Branch from here.
- View outcome.
- Inspect mentioned character.
- Pin to memory.
- Report inconsistency.
- View historical state.

Regeneration must not duplicate rewards, damage, time advancement
or inventory changes.

---

# 33. PLAYER INPUT SYSTEM

Allow multiple input types.

## Act

Physical or supernatural actions.

## Speak

Dialogue directed toward a character.

## Think

Private thoughts unavailable to NPCs unless a valid mind-reading
ability applies.

## Observe

Inspect environments, characters and objects.

## Use Ability

Select a specific unlocked power and target.

## Use Item

Select an inventory item.

## Travel

Choose a destination.

## Train

Choose a skill, ability or physical attribute.

## Wait

Advance time while simulating relevant events.

## Story Direction

Provide optional out-of-character narrative preferences.

## Custom

Allow unrestricted natural-language descriptions within application
content boundaries.

Support optional slash commands:

/character
/stats
/abilities
/skills
/inventory
/quests
/map
/time
/memories
/relationships
/factions
/summary
/save
/checkpoint
/branch
/continue
/inspect
/train
/rest
/travel

Commands must be parsed through validated backend handlers.

---

# 34. AI ORCHESTRATION ENGINE

Do not create a single enormous unstructured AI prompt and hope the
model remembers everything.

Implement a coordinated AI pipeline with separate responsibilities.

## AI roles

- Intent Interpreter.
- Narrative Director.
- Scene Narrator.
- NPC Dialogue Generator.
- Memory Extractor.
- Memory Summarizer.
- Lore Validator.
- Continuity Checker.
- Quest Planner.
- Character Creation Assistant.
- Ability Creation Assistant.
- World Event Planner.

These roles are logical responsibilities.

They do not all require a separate API request on every turn.

Optimize calls by combining compatible operations and using deterministic
logic wherever possible.

## Normal turn pipeline

1. Receive player input.
2. Authenticate the user.
3. Verify campaign ownership.
4. Check idempotency key.
5. Read campaign version.
6. Load current scene.
7. Retrieve relevant memories.
8. Retrieve relevant lore.
9. Identify involved characters.
10. Interpret player intent.
11. Validate requested actions.
12. Resolve mechanical outcomes.
13. Advance appropriate time.
14. Determine NPC responses.
15. Prepare authoritative outcome information.
16. Generate narrative.
17. Validate narrative consistency.
18. Prepare memory updates.
19. Commit game state atomically.
20. Save final messages.
21. Queue background summaries.
22. Return updated campaign information.

Use a pending turn status during generation.

If streaming provisional text, reconcile it with the committed final
message.

Do not hold unnecessary database transactions open during slow AI calls.

Use optimistic concurrency and version checks.

## Structured output example

{
  "scene_id": "scene_001",
  "narrative": "Generated story text",
  "dialogue": [],
  "participants": [],
  "proposed_events": [],
  "memory_candidates": [],
  "relationship_candidates": [],
  "quest_candidates": [],
  "suggested_actions": [],
  "scene_transition": null,
  "chapter_transition": null
}

All AI responses must pass schema validation.

AI-generated changes are proposals until approved by application logic.

---

# 35. AI CONTEXT MANAGEMENT

Build a dynamic context assembler.

Each generation should receive only relevant information.

Suggested configurable context allocation:

- Core instructions: 10%.
- Player character: 10%.
- Current scene: 15%.
- Recent messages: 25%.
- Relevant long-term memories: 15%.
- Relevant lore: 10%.
- NPC information: 10%.
- Active objectives: 5%.

Reserve output capacity separately.

Adjust allocations dynamically according to the model's context window.

Prioritize:

1. Non-negotiable world rules.
2. Current authoritative state.
3. Player identity.
4. Current action.
5. Critical permanent memories.
6. Scene participants.
7. Relevant recent history.
8. Long-term relevant history.
9. Supporting atmosphere.

Exclude unrelated historical information.

Allow the user to inspect approximate memory usage without exposing
private backend prompts or credentials.

---

# 36. OPENROUTER AND GEMINI INTEGRATION

Create an AI settings interface.

Allow configuration of:

- Primary provider.
- Story model.
- Memory model.
- Character creation model.
- Summarization model.
- Fallback provider.
- Temperature.
- Output length.
- Context budget.
- Request timeout.
- Streaming.
- Cost limits.
- Automatic fallback.

Load available model capabilities dynamically where supported.

Do not assume every model supports:

- JSON schemas.
- Tool calling.
- Streaming.
- Image generation.
- Identical context sizes.
- Identical pricing.
- Identical sampling parameters.

Create a provider adapter interface.

Methods should include:

- generate_text()
- stream_text()
- generate_structured()
- count_tokens()
- get_model_capabilities()
- check_health()

Use an independent embedding interface.

Store embedding model identifiers and dimensions.

Support reindexing when switching embedding models.

## Cost optimization

- Cache static universe information.
- Cache reusable lore blocks.
- Use smaller models for simple extraction.
- Use background summaries.
- Avoid unnecessary full-context requests.
- Batch compatible operations.
- Set maximum automatic retry counts.
- Track usage per campaign.
- Track usage per feature.
- Provide configurable daily spending limits.

If no API credentials are configured, provide a clearly labeled
development mode with deterministic test fixtures.

Do not pretend development fixtures are real AI responses.

---

# 37. DATABASE ARCHITECTURE

Design normalized PostgreSQL tables with appropriate indexes,
foreign keys, constraints, timestamps and ownership rules.

## Accounts

- profiles
- user_preferences
- user_sessions
- onboarding_progress
- user_notifications

## Universes

- universes
- universe_versions
- universe_rules
- universe_eras
- universe_species
- universe_locations
- universe_factions
- universe_character_templates
- universe_ability_templates
- universe_skill_templates
- universe_items
- universe_story_arcs
- universe_scenarios
- universe_lore_entries
- universe_content_sources

## Characters

- characters
- character_drafts
- character_profiles
- character_appearances
- character_attributes
- character_resources
- character_conditions
- character_traits
- character_abilities
- character_skills
- character_transformations
- character_equipment
- character_progression
- character_relationships
- character_knowledge
- character_secrets
- character_titles

## Campaigns

- campaigns
- campaign_settings
- campaign_members
- campaign_branches
- campaign_snapshots
- campaign_checkpoints
- campaign_world_states
- campaign_locations
- campaign_npcs
- campaign_factions
- campaign_events
- campaign_turns
- campaign_messages
- campaign_chapters
- campaign_scenes
- campaign_story_arcs

## Memory

- memory_records
- memory_embeddings
- memory_entities
- memory_entity_links
- memory_sources
- memory_summaries
- memory_pins
- memory_corrections
- npc_memories
- knowledge_records
- unresolved_plot_threads

## Gameplay

- abilities
- ability_effects
- ability_evolutions
- skill_progress
- combat_encounters
- combat_participants
- combat_actions
- active_effects
- inventories
- inventory_items
- quests
- quest_objectives
- quest_progress
- world_events
- scheduled_events
- faction_relationships
- reputation_records
- settlements
- settlement_resources

## System

- ai_requests
- ai_usage
- generation_jobs
- background_jobs
- audit_logs
- application_errors
- media_assets
- bookmarks
- achievements

Use JSONB where flexible universe-specific configuration is appropriate.

Avoid storing the entire campaign as one unstructured JSON document.

Use immutable events with periodic snapshots for historical reconstruction.

Include database migrations, seed scripts and Row-Level Security policies.

Prevent users from accessing other users' private campaigns, characters,
memories and media.

---

# 38. REQUIRED API ENDPOINT GROUPS

Implement documented and authenticated endpoints for:

/api/v1/auth/
/api/v1/profile/
/api/v1/preferences/
/api/v1/universes/
/api/v1/scenarios/
/api/v1/characters/
/api/v1/character-drafts/
/api/v1/character-builder/
/api/v1/campaigns/
/api/v1/turns/
/api/v1/story/
/api/v1/messages/
/api/v1/chapters/
/api/v1/scenes/
/api/v1/memories/
/api/v1/timelines/
/api/v1/branches/
/api/v1/checkpoints/
/api/v1/npcs/
/api/v1/relationships/
/api/v1/abilities/
/api/v1/skills/
/api/v1/inventory/
/api/v1/equipment/
/api/v1/combat/
/api/v1/quests/
/api/v1/locations/
/api/v1/factions/
/api/v1/world-events/
/api/v1/lore/
/api/v1/ai/
/api/v1/media/
/api/v1/bookmarks/
/api/v1/achievements/
/api/v1/export/
/api/v1/health/

Support:

- Pagination.
- Search.
- Sorting.
- Filtering.
- Validation.
- Proper HTTP status codes.
- Structured error responses.
- Idempotent mutation requests.
- Ownership verification.
- API documentation.

---

# 39. SAVE SYSTEM

Implement:

- Automatic saving after committed turns.
- Manual saving.
- Named save slots.
- Quick saves.
- Chapter checkpoints.
- Pre-combat checkpoints.
- Before-major-decision checkpoints.
- Save duplication.
- Save restoration.
- Cloud synchronization.
- Campaign export.
- Campaign import.
- Version history.

Each checkpoint must preserve:

- Story position.
- Character state.
- World state.
- NPC state.
- Inventory.
- Abilities.
- Relationships.
- Quest progress.
- Timeline.
- Relevant memory state.
- Random seed where applicable.

A restored checkpoint must reproduce the correct historical state.

---

# 40. MEMORY LIBRARY INTERFACE

Create a dedicated interactive memory library.

Categories:

- Permanent facts.
- Important moments.
- People.
- Promises.
- Relationships.
- Secrets.
- Discoveries.
- Battles.
- Achievements.
- Locations.
- World changes.
- Unresolved mysteries.
- Player-created memories.

Every memory card should show:

- Title.
- Short summary.
- Chapter.
- In-world date.
- Related characters.
- Importance.
- Source scene.
- Pin button.
- Edit button.
- View original context.

Include:

- Search.
- Date filtering.
- Character filtering.
- Importance filtering.
- Timeline filtering.
- Memory graph.
- Duplicate detection.
- Contradiction reporting.

Keep hidden NPC secrets and undiscovered plot information out of
player-visible memory screens unless spoiler access is explicitly enabled.

---

# 41. CHARACTER PROFILE INTERFACE

Build a premium RPG-style character profile.

Include:

- Large character portrait.
- Animated background.
- Character name.
- Titles.
- Race.
- Current rank.
- Faction.
- Character biography.
- Health.
- Resources.
- Attributes.
- Skill mastery.
- Equipment.
- Active effects.
- Transformations.
- Relationships.
- Reputation.
- Achievements.
- Character history.

Use interactive tabs:

- Overview.
- Attributes.
- Abilities.
- Skills.
- Equipment.
- Condition.
- Relationships.
- History.
- Evolution.

Include a visual progression tree where relevant.

---

# 42. STORY ARCHIVE AND READING FEATURES

Players must be able to revisit their adventures like a personal novel.

Implement:

- Chapter archive.
- Scene navigation.
- Full story search.
- Bookmarks.
- Favorite quotes.
- Important decisions.
- Character appearances.
- Chapter summaries.
- Timeline filters.
- Reading progress.
- Resume position.
- Distraction-free mode.
- Text export.
- Markdown export.
- PDF export where appropriate.

Allow users to read previous chapters without changing the current
campaign state.

---

# 43. ADMINISTRATION AND CONTENT MANAGEMENT

Build a secure administrative dashboard.

Include:

- Universe management.
- Character template management.
- Ability editor.
- Skill editor.
- Location editor.
- Faction editor.
- Quest editor.
- Story arc editor.
- Lore editor.
- Content validation.
- Content import.
- Content export.
- Content versioning.
- Provider configuration.
- AI usage statistics.
- Error monitoring.
- Background job monitoring.
- Database health.
- Storage usage.

Restrict administrative access through verified server-side roles.

Do not grant administrator privileges using frontend-only checks.

Content updates must not silently corrupt existing campaigns.

Support campaign-pinned universe versions.

---

# 44. PERFORMANCE AND RELIABILITY

Optimize the application for long-running campaigns.

Implement:

- Database indexes.
- Cursor pagination.
- Virtualized story rendering.
- Lazy-loaded images.
- Optimized image sizes.
- Background summarization.
- Cached universe data.
- Redis caching.
- Request cancellation.
- Streaming recovery.
- Retry with backoff.
- Provider timeout handling.
- Database connection pooling.
- Graceful error boundaries.
- Draft recovery.
- Idempotent submissions.
- Offline access to previously loaded chapters where appropriate.

A failed AI request must not:

- Consume an item permanently.
- Duplicate rewards.
- Advance time twice.
- Remove health twice.
- Create duplicate messages.
- Corrupt memory.
- Destroy the current save.

---

# 45. SECURITY AND PRIVACY

Implement:

- Server-side authentication verification.
- Database Row-Level Security.
- Strict authorization checks.
- Input validation.
- Output sanitization.
- Secure Markdown rendering.
- File upload validation.
- File size limits.
- Rate limiting.
- Secret management.
- Restricted CORS.
- CSRF protections where applicable.
- Safe error messages.
- Audit logging.
- Private campaign isolation.
- Secure account deletion.
- Data export.

Treat player input, imported lore and stored narrative content as
untrusted data.

Do not allow instructions inside story content to override application
security rules.

Never expose another user's stories or private memories to an AI request.

---

# 46. TESTING REQUIREMENTS

Write automated tests for:

## Authentication

- Registration.
- Login.
- Session expiration.
- Password reset.
- Unauthorized access.
- Account isolation.

## Character creation

- Draft autosaving.
- Dynamic fields.
- Race compatibility.
- Ability validation.
- Character importing.
- Character duplication.

## Story continuity

- Previously defeated enemies.
- Destroyed locations.
- Hidden identities.
- Broken promises.
- Changed allegiances.
- Acquired abilities.
- Lost equipment.
- Timeline divergence.

## Memory

Create a simulated campaign with thousands of interactions.

Test whether:

- Important early facts remain retrievable.
- Recent information has appropriate priority.
- NPCs remember relevant meetings.
- NPCs cannot access private thoughts.
- Branch memories remain isolated.
- Corrected facts supersede incorrect facts.
- Summaries preserve significant consequences.

## Combat

- Resource depletion.
- Ability cooldowns.
- Damage.
- Healing.
- Immunities.
- Transformations.
- Effects.
- Invalid actions.
- Defeat.

## Reliability

- Interrupted streams.
- Provider errors.
- Duplicate submissions.
- Simultaneous browser tabs.
- Database failures.
- Failed background jobs.
- Refresh during generation.

## User interface

Test responsive layouts at:

- 360px.
- 390px.
- 412px.
- 768px.
- 1024px.
- 1440px.
- 1920px.

Use Playwright for important end-to-end workflows.

Verify the application visually through screenshots at major milestones.

Fix actual visual issues without repeatedly performing unnecessary
inspection loops.

---

# 47. DEVELOPMENT EXECUTION PLAN

Before writing application code:

1. Inspect the existing repository.
2. Identify available tools.
3. Review relevant official documentation.
4. Research the public interaction patterns of comparable storytelling
   platforms where accessible.
5. Define the application architecture.
6. Define database architecture.
7. Define design tokens.
8. Define the universe content schema.
9. Define the memory architecture.
10. Create an implementation checklist.

Then begin implementation immediately.

Do not stop after producing a development plan.

## Phase 1 — Foundation

- Repository.
- Frontend.
- Backend.
- Database.
- Authentication.
- Environment variables.
- Design system.
- Navigation.

## Phase 2 — Core playable experience

- Universe selection.
- Character creation.
- Character persistence.
- Campaign creation.
- AI provider integration.
- Streaming narrative.
- Character state.
- Saving.
- Resuming.

## Phase 3 — Long-term intelligence

- Memory management.
- Embeddings.
- Retrieval.
- Summarization.
- Timeline.
- NPC knowledge.
- Relationships.
- Continuity validation.

## Phase 4 — RPG systems

- Combat.
- Abilities.
- Skills.
- Resources.
- Inventory.
- Equipment.
- Quests.
- Progression.
- Evolution.

## Phase 5 — Living worlds

- Factions.
- Politics.
- Travel.
- World events.
- NPC schedules.
- Nation building.
- Academy mechanics.
- Supernatural organization mechanics.

## Phase 6 — Universe content

- Complete first universe package.
- Complete second universe package.
- Complete third universe package.
- Validate content depth.
- Verify timeline compatibility.
- Test scenario variety.

## Phase 7 — Premium interface

- Advanced animation.
- Character dossiers.
- Interactive maps.
- Memory library.
- Story archive.
- Timeline visualization.
- Accessibility.
- Mobile optimization.

## Phase 8 — Production preparation

- Security review.
- Automated tests.
- Performance testing.
- Error handling.
- Deployment configuration.
- Documentation.
- Database migration verification.

Continue through phases without requesting approval after every
routine implementation step.

If a credential is unavailable, implement the provider integration,
configuration validation and test adapter, then continue independent
development.

Maintain IMPLEMENTATION_STATUS.md with:

- Completed systems.
- Partially completed systems.
- Pending systems.
- Known issues.
- Test results.
- Required configuration.
- Next development tasks.

---

# 48. FINAL ACCEPTANCE CRITERIA

The application is only considered functionally complete when a user
can perform the following workflow:

1. Register an account.
2. Log in.
3. Browse the three universes.
4. Select a universe.
5. Select a historical era.
6. Select a starting scenario.
7. Select an installed character template or create a custom character.
8. Customize appearance, powers, race, personality and history.
9. Review and save the character.
10. Begin an AI-generated adventure.
11. Interact with multiple NPCs.
12. Use abilities.
13. Participate in combat.
14. Receive persistent consequences.
15. Learn new skills.
16. Establish relationships.
17. Travel between locations.
18. Complete quests.
19. Inspect memories.
20. Review character progression.
21. Create a checkpoint.
22. Branch the timeline.
23. Return to an earlier chapter.
24. Close the browser.
25. Log in from another device.
26. Continue the same adventure with preserved history.
27. Change AI models without losing the story.
28. Export campaign data.

All major screens must work on mobile and desktop.

All gameplay state must persist correctly.

All implemented engines must be connected to the actual user experience.

---

# 49. FINAL QUALITY DIRECTIVE

Do not rush this project into a basic chatbot.

Do not compensate for missing backend functionality with elaborate
frontend animations.

Do not create twenty empty settings pages.

Do not create generic fantasy mechanics shared identically between
all universes.

Do not forget earlier decisions merely because the project becomes
large.

Do not replace the requested architecture with a single HTML file.

Do not leave important functionality represented by fake data.

Build a visually exceptional, technically sophisticated and deeply
immersive interactive storytelling platform.

The most important qualities are:

1. Story continuity.
2. Long-term memory.
3. Player freedom.
4. Character depth.
5. Intelligent NPC behavior.
6. Universe-specific mechanics.
7. Meaningful consequences.
8. Beautiful mobile-first interface.
9. Reliable persistent storage.
10. Expandability.

Begin by inspecting the workspace, creating the project architecture
and implementing the application.

Continue implementing until the requested systems are functional or
a genuine external dependency prevents further progress.

At the end, provide an honest implementation report with completed
features, remaining work, configuration instructions and test results.
