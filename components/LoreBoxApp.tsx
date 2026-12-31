'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  CloudUpload,
  Compass,
  LogIn,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  SlidersHorizontal,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type {
  Ability,
  AssistantMessage,
  Campaign,
  CharacterProfile,
  CustomWorld,
  DirectorSettings,
  InputMode,
  InventoryItem,
  LevelUpChoice,
  ReaderSettings,
  StoryMessage,
  UniverseId,
} from '@/lib/types';
import {
  createStarterCampaign,
  exportCampaignToMarkdown,
  loadCampaigns,
  loadCustomWorlds,
  loadSettings,
  saveCampaigns,
  saveCustomWorlds,
  saveSettings,
} from '@/lib/storage';
import { getUniverse } from '@/lib/universes';
import { awardSkillXp } from '@/lib/engines/character-engine';
import { applyResourceDelta, resolveAbilityUse, tickCooldownsAndRegen } from '@/lib/engines/combat-engine';
import {
  advanceWorldClock,
  createCheckpointSnapshot,
  forkCampaignBranch,
  formatWorldClock,
  restoreCampaignFromCheckpoint,
} from '@/lib/engines/timeline-engine';
import { executeSlashCommand } from '@/lib/engines/slash-commands';
import dynamic from 'next/dynamic';
import {
  applyLevelUpChoice,
  getLocationSubAreas,
  learnCharacterAbility,
  popUndoSnapshot,
  pushUndoSnapshot,
  unlockCharacterTrait,
} from '@/lib/engines/campaign-progression';
import {
  applyEngineStatePatch,
  loadDirectorSettings,
  saveDirectorSettings,
  type EngineStatePatch,
} from '@/lib/engines/ai-director-engine';
import { resolveCampaignNpcs } from '@/lib/engines/npc-rank-engine';
import { WorldsLobbyView, type LobbySetupConfig } from '@/components/views/WorldsLobbyView';
import { useFirebaseAuth } from '@/components/providers/FirebaseProvider';
import {
  deleteCustomWorldFromCloud,
  ensureUserProfile,
  fetchUserVault,
  saveCampaignToCloud,
  saveCustomWorldToCloud,
  saveUserSettingsToCloud,
} from '@/lib/firebase/firestore-sync';
import { cn } from '@/lib/utils';

const ViewLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#060608] font-serif text-xs uppercase tracking-[0.22em] text-[#d4af37]">
    Opening Sanctum Module...
  </div>
);

const CharacterCreatorView = dynamic(
  () => import('@/components/views/CharacterCreatorView').then((m) => m.CharacterCreatorView),
  { ssr: false, loading: ViewLoader }
);

const StoryReaderView = dynamic(
  () => import('@/components/views/StoryReaderView').then((m) => m.StoryReaderView),
  { ssr: false, loading: ViewLoader }
);

const CharacterJournalSheet = dynamic(
  () => import('@/components/views/CharacterJournalSheet').then((m) => m.CharacterJournalSheet),
  { ssr: false }
);

const MapAssistantView = dynamic(
  () => import('@/components/views/MapAssistantView').then((m) => m.MapAssistantView),
  { ssr: false }
);

const WorldStudioView = dynamic(
  () => import('@/components/views/WorldStudioView').then((m) => m.WorldStudioView),
  { ssr: false, loading: ViewLoader }
);

const SettingsDrawer = dynamic(
  () => import('@/components/views/SettingsDrawer').then((m) => m.SettingsDrawer),
  { ssr: false }
);

type ScreenMode = 'lobby' | 'creator' | 'studio' | 'play';
type ActiveOverlay = null | 'character' | 'journal' | 'map' | 'assistant' | 'settings';

let clientIdCounter = 0;
function nextClientId(prefix: string): string {
  clientIdCounter += 1;
  return `${prefix}_${Date.now()}_${clientIdCounter}`;
}

const emptySubscribe = () => () => {};

export function LoreBoxApp() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060608] font-serif text-sm tracking-[0.2em] uppercase text-[#d4af37]">
        Opening LoreBox Sanctum...
      </div>
    );
  }

  return <LoreBoxClientApp />;
}

function LoreBoxClientApp() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(() => loadCampaigns());
  const [customWorlds, setCustomWorlds] = useState<CustomWorld[]>(() => loadCustomWorlds());
  const [activeCampaignId, setActiveCampaignId] = useState<string>(() => loadCampaigns()[0]?.id ?? '');
  const [settings, setSettings] = useState<ReaderSettings>(() => loadSettings());
  const [directorSettings, setDirectorSettings] = useState<DirectorSettings>(() => loadDirectorSettings());

  const [screen, setScreen] = useState<ScreenMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' && loadCampaigns()[0]) {
        return 'play';
      }
    }
    return 'lobby';
  });
  const [lobbyUniverseId, setLobbyUniverseId] = useState<UniverseId | null>(null);
  const [pendingLobbySetup, setPendingLobbySetup] = useState<LobbySetupConfig | null>(null);
  const [creatorUniverseId, setCreatorUniverseId] = useState<UniverseId>('slime');

  const { user, authReady, authBusy, authError, signIn, signOutUser } = useFirebaseAuth();
  const uid = user?.uid ?? null;

  const [overlay, setOverlay] = useState<ActiveOverlay>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [turnError, setTurnError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isSyncingVault, setIsSyncingVault] = useState(false);

  const cloudCampaignIdsRef = useRef<Set<string>>(new Set());
  const cloudWorldIdsRef = useRef<Set<string>>(new Set());
  const cloudHasSettingsRef = useRef<boolean>(false);
  const cloudHydratedUidRef = useRef<string | null>(null);
  const lastSavedSettingsJsonRef = useRef<string>('');
  const campaignSyncTimersRef = useRef<Map<string, number>>(new Map());

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  useEffect(() => {
    saveCampaigns(campaigns);
  }, [campaigns]);

  useEffect(() => {
    saveCustomWorlds(customWorlds);
  }, [customWorlds]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveDirectorSettings(directorSettings);
  }, [directorSettings]);

  // Hydrate cloud vault once on authenticated sign-in (strictly gated on authReady && uid)
  useEffect(() => {
    if (!authReady) return;
    if (!uid || !user) {
      cloudHydratedUidRef.current = null;
      cloudCampaignIdsRef.current = new Set();
      cloudWorldIdsRef.current = new Set();
      cloudHasSettingsRef.current = false;
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        await ensureUserProfile(user);
        if (cancelled) return;
        const vault = await fetchUserVault(uid);
        if (cancelled) return;

        cloudCampaignIdsRef.current = vault.existingCampaignIds;
        cloudWorldIdsRef.current = vault.existingWorldIds;
        cloudHasSettingsRef.current = vault.hasSettingsDoc;

        if (vault.settings) {
          lastSavedSettingsJsonRef.current = JSON.stringify(vault.settings);
          setSettings(vault.settings);
        }
        if (vault.campaigns.length > 0) {
          setCampaigns(vault.campaigns);
          setActiveCampaignId((curr) =>
            vault.campaigns.some((c) => c.id === curr) ? curr : vault.campaigns[0].id
          );
        }
        if (vault.customWorlds.length > 0) {
          setCustomWorlds(vault.customWorlds);
        }

        cloudHydratedUidRef.current = uid;
        showToast(
          vault.campaigns.length > 0
            ? `Synced ${vault.campaigns.length} cloud chronicle${vault.campaigns.length === 1 ? '' : 's'}`
            : `Signed in as ${user.displayName?.split(' ')[0] || 'Chronicler'}`
        );
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : '';
          if (msg.includes('Quota exceeded')) {
            showToast('Cloud quota reached — resets at midnight Pacific');
          } else {
            showToast('Cloud sync paused — local saves remain active');
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, uid, user, showToast]);

  // Debounced cloud settings persistence (skip hydration echoes & no-op writes)
  useEffect(() => {
    if (!authReady || !uid || cloudHydratedUidRef.current !== uid) return;
    const serialized = JSON.stringify(settings);
    if (serialized === lastSavedSettingsJsonRef.current) return;

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          await saveUserSettingsToCloud(uid, settings, cloudHasSettingsRef.current);
          cloudHasSettingsRef.current = true;
          lastSavedSettingsJsonRef.current = serialized;
        } catch {
          // Structured error already logged by handleFirestoreError
        }
      })();
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [authReady, uid, settings]);

  // Clean up any pending debounced campaign timers on unmount or sign-out
  useEffect(() => {
    const timers = campaignSyncTimersRef.current;
    return () => {
      for (const t of timers.values()) {
        window.clearTimeout(t);
      }
      timers.clear();
    };
  }, [uid]);

  const scheduleCampaignCloudSync = useCallback(
    (campaign: Campaign) => {
      if (!authReady || !uid || cloudHydratedUidRef.current !== uid) return;
      const existingTimer = campaignSyncTimersRef.current.get(campaign.id);
      if (existingTimer) window.clearTimeout(existingTimer);

      const timer = window.setTimeout(() => {
        campaignSyncTimersRef.current.delete(campaign.id);
        void (async () => {
          try {
            const existsInCloud = cloudCampaignIdsRef.current.has(campaign.id);
            const savedId = await saveCampaignToCloud(uid, campaign, existsInCloud);
            cloudCampaignIdsRef.current.add(savedId);
          } catch (err) {
            const msg = err instanceof Error ? err.message : '';
            if (msg.includes('Quota exceeded')) {
              showToast('Cloud quota reached — resets at midnight Pacific');
            }
          }
        })();
      }, 1200);

      campaignSyncTimersRef.current.set(campaign.id, timer);
    },
    [authReady, uid, showToast]
  );

  const handleSyncLocalVaultToCloud = async () => {
    if (!user || !uid || isSyncingVault) return;
    setIsSyncingVault(true);
    try {
      await ensureUserProfile(user);
      await saveUserSettingsToCloud(uid, settings, cloudHasSettingsRef.current);
      cloudHasSettingsRef.current = true;
      lastSavedSettingsJsonRef.current = JSON.stringify(settings);

      const batchCampaigns = campaigns.slice(0, 10);
      for (const camp of batchCampaigns) {
        const exists = cloudCampaignIdsRef.current.has(camp.id);
        const savedId = await saveCampaignToCloud(uid, camp, exists);
        cloudCampaignIdsRef.current.add(savedId);
      }

      const batchWorlds = customWorlds.slice(0, 10);
      for (const world of batchWorlds) {
        const exists = cloudWorldIdsRef.current.has(world.id);
        const savedId = await saveCustomWorldToCloud(uid, world, exists);
        cloudWorldIdsRef.current.add(savedId);
      }

      cloudHydratedUidRef.current = uid;
      showToast(`Uploaded ${batchCampaigns.length} chronicle${batchCampaigns.length === 1 ? '' : 's'} to Firebase`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      showToast(
        msg.includes('Quota exceeded')
          ? 'Cloud quota reached — resets at midnight Pacific'
          : 'Could not complete cloud upload'
      );
    } finally {
      setIsSyncingVault(false);
    }
  };

  const activeCampaign = useMemo(
    () => campaigns.find((c) => c.id === activeCampaignId) ?? campaigns[0] ?? null,
    [campaigns, activeCampaignId]
  );

  const mutateActiveCampaign = useCallback(
    (updater: (c: Campaign) => Campaign) => {
      const targetId = activeCampaign?.id ?? '';
      setCampaigns((prev) =>
        prev.map((c) => {
          if (c.id !== targetId) return c;
          const updated = updater(c);
          scheduleCampaignCloudSync(updated);
          return updated;
        })
      );
    },
    [activeCampaign?.id, scheduleCampaignCloudSync]
  );

  const handleOpenCampaign = (campaignId: string) => {
    setActiveCampaignId(campaignId);
    setScreen('play');
    setOverlay(null);
    setTurnError(null);
  };

  const handleLaunchFromLobby = async (config: LobbySetupConfig) => {
    const { createDefaultWizardDraft, buildCharacterFromWizard } = await import(
      '@/lib/engines/progression-engine'
    );
    const draft = createDefaultWizardDraft(config.universeId);
    const char = buildCharacterFromWizard(draft);
    const created = createStarterCampaign({
      universeId: config.universeId,
      scenarioId: config.scenarioId,
      eraId: config.eraId,
      mode: config.mode,
      difficulty: config.difficulty,
      narrationMode: config.narrationMode,
      companionIds: config.companionIds,
      customPremise: config.customPremise,
      character: char,
    });
    setCampaigns((prev) => [created, ...prev]);
    setActiveCampaignId(created.id);
    setLobbyUniverseId(null);
    setPendingLobbySetup(null);
    setScreen('play');
    scheduleCampaignCloudSync(created);
    showToast(`Entered ${created.title}`);
  };

  const handleCreateCustomFromLobby = (config: LobbySetupConfig) => {
    setPendingLobbySetup(config);
    setCreatorUniverseId(config.universeId);
    setScreen('creator');
  };

  const handleCompleteCharacterCreator = (character: CharacterProfile) => {
    const setup = pendingLobbySetup;
    const created = createStarterCampaign({
      universeId: character.universeId,
      scenarioId: setup?.scenarioId,
      eraId: setup?.eraId,
      mode: setup?.mode ?? 'story',
      difficulty: setup?.difficulty ?? 'balanced',
      narrationMode: setup?.narrationMode ?? 'immersive',
      companionIds: setup?.companionIds ?? [],
      customPremise: setup?.customPremise,
      character,
      title: `${character.name}’s Chronicle`,
    });
    setCampaigns((prev) => [created, ...prev]);
    setActiveCampaignId(created.id);
    setPendingLobbySetup(null);
    setLobbyUniverseId(null);
    setScreen('play');
    scheduleCampaignCloudSync(created);
    showToast(`${character.name} entered ${getUniverse(character.universeId).shortName}`);
  };

  const handlePlayCustomWorld = async (world: CustomWorld) => {
    const { createDefaultWizardDraft, buildCharacterFromWizard } = await import(
      '@/lib/engines/progression-engine'
    );
    const draft = createDefaultWizardDraft(world.baseUniverseId);
    const char = buildCharacterFromWizard(draft);
    const firstScenario = world.scenarios[0];
    const created = createStarterCampaign({
      universeId: world.baseUniverseId,
      character: char,
      title: world.name,
      customPremise: firstScenario
        ? `${world.description}\n\n**${firstScenario.title}:** ${firstScenario.premise}`
        : world.description,
    });
    if (firstScenario?.objective) {
      created.currentObjective = firstScenario.objective;
    }
    setCampaigns((prev) => [created, ...prev]);
    setActiveCampaignId(created.id);
    setScreen('play');
    scheduleCampaignCloudSync(created);
    showToast(`Launched ${world.name}`);
  };

  const handleSendTurn = async (text: string, mode: InputMode) => {
    if (!activeCampaign || isGenerating) return;
    const trimmed = text.trim();
    if (!trimmed) return;

    if (trimmed.startsWith('/')) {
      const cmdResult = executeSlashCommand(trimmed, activeCampaign);
      if (cmdResult.handled) {
        if (cmdResult.triggerAction === 'checkpoint') {
          const cp = createCheckpointSnapshot(
            activeCampaign,
            `Quick Checkpoint · Turn ${activeCampaign.turnCount}`,
            activeCampaign.currentObjective
          );
          mutateActiveCampaign((c) => ({ ...c, checkpoints: [cp, ...c.checkpoints] }));
        } else if (cmdResult.triggerAction === 'rest') {
          mutateActiveCampaign((c) => ({
            ...c,
            clock: advanceWorldClock(c.clock, 120),
            character: {
              ...c.character,
              resources: c.character.resources.map((r) => ({ ...r, current: r.max })),
            },
          }));
        } else if (cmdResult.triggerAction === 'save') {
          saveCampaigns(campaigns);
        } else if (cmdResult.triggerAction === 'undo') {
          handleUndoTurn();
        } else if (cmdResult.triggerAction === 'settings') {
          setOverlay('settings');
        }

        if (cmdResult.enginePatch) {
          mutateActiveCampaign((c) => applyEngineStatePatch(c, cmdResult.enginePatch!, directorSettings).campaign);
        }

        if (cmdResult.navigateTo === 'universes') {
          setOverlay('map');
        } else if (cmdResult.navigateTo === 'memories' || cmdResult.navigateTo === 'timeline') {
          setOverlay('journal');
        }

        if (cmdResult.messageText) {
          const sysMsg: StoryMessage = {
            id: nextClientId('sys'),
            turnNumber: activeCampaign.turnCount,
            chapter: activeCampaign.chapter,
            role: 'system',
            text: cmdResult.messageText,
            storyDate: formatWorldClock(activeCampaign.clock),
            location: activeCampaign.currentSceneTitle,
            createdAt: new Date().toISOString(),
          };
          mutateActiveCampaign((c) => ({ ...c, messages: [...c.messages, sysMsg] }));
        }
        return;
      }
    }

    setTurnError(null);
    setIsGenerating(true);

    const universe = getUniverse(activeCampaign.universeId);
    const currentLoc =
      universe.locations.find((l) => l.id === activeCampaign.currentLocationId) ??
      universe.locations[0];

    const playerMsg: StoryMessage = {
      id: nextClientId('plr'),
      turnNumber: activeCampaign.turnCount + 1,
      chapter: activeCampaign.chapter,
      role: 'player',
      inputMode: mode,
      text: trimmed,
      storyDate: formatWorldClock(activeCampaign.clock),
      location: currentLoc.name,
      createdAt: new Date().toISOString(),
    };

    const withUndo = pushUndoSnapshot(activeCampaign, `Before Turn ${activeCampaign.turnCount + 1}`);
    const optimisticCampaign: Campaign = {
      ...withUndo,
      turnCount: withUndo.turnCount + 1,
      messages: [...withUndo.messages, playerMsg],
      lastPlayedAt: new Date().toISOString(),
    };
    mutateActiveCampaign(() => optimisticCampaign);

    try {
      const res = await fetch('/api/ai/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign: optimisticCampaign,
          playerInput: trimmed,
          inputMode: mode,
          settings,
          directorSettings,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not resolve story turn.');
      }

      const r = data.result ?? data;
      const nextClock = advanceWorldClock(
        optimisticCampaign.clock,
        typeof r.timeDeltaMinutes === 'number' ? r.timeDeltaMinutes : 15
      );

      const regenChar = tickCooldownsAndRegen(optimisticCampaign.character, 0.05);
      const patchToApply: EngineStatePatch = {
        ...(r.enginePatch ?? {}),
        xpDelta: r.enginePatch?.xpDelta ?? (typeof r.xpDelta === 'number' ? r.xpDelta : 25),
        hpDelta: r.enginePatch?.hpDelta ?? (typeof r.hpDelta === 'number' ? r.hpDelta : 0),
        energyDelta: r.enginePatch?.energyDelta ?? (typeof r.energyDelta === 'number' ? r.energyDelta : 0),
        setObjective: r.enginePatch?.setObjective || r.newObjective || undefined,
        relationshipDeltas: r.enginePatch?.relationshipDeltas ?? r.relationshipDeltas,
        divergence: r.enginePatch?.divergence ?? r.divergence ?? null,
      };

      const patched = applyEngineStatePatch(
        { ...optimisticCampaign, clock: nextClock, character: regenChar },
        patchToApply,
        directorSettings
      );

      const destLoc =
        universe.locations.find((l) => l.id === patched.campaign.currentLocationId) ?? currentLoc;

      const narratorMsg: StoryMessage = {
        id: nextClientId('nar'),
        turnNumber: patched.campaign.turnCount,
        chapter: patched.campaign.chapter,
        role: 'narrator',
        text: r.narration || 'The scene shifts quietly around you.',
        dialogue: Array.isArray(r.dialogue) ? r.dialogue : [],
        suggestedActions: Array.isArray(r.suggestedActions) ? r.suggestedActions : [],
        events: Array.isArray(r.events) ? r.events : [],
        statChanges: Array.isArray(r.statChanges) ? r.statChanges : [],
        engineChanges: patched.changes,
        latencyMs: typeof data.latencyMs === 'number' ? data.latencyMs : undefined,
        promptStats: data.promptStats,
        storyDate: formatWorldClock(nextClock),
        location: destLoc.name,
        modelUsed: data.modelUsed,
        triggeredLore: Array.isArray(data.triggeredLore) ? data.triggeredLore : undefined,
        createdAt: new Date().toISOString(),
      };

      mutateActiveCampaign(() => ({
        ...patched.campaign,
        messages: [...patched.campaign.messages, narratorMsg],
        lastPlayedAt: new Date().toISOString(),
      }));
    } catch (err) {
      setTurnError(err instanceof Error ? err.message : 'Unable to generate next turn.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseAbility = (ability: Ability) => {
    if (!activeCampaign) return;
    const resolution = resolveAbilityUse(activeCampaign.character, ability.id);
    if (!resolution.allowed) {
      showToast(resolution.reason || 'Cannot use ability right now.');
      return;
    }
    mutateActiveCampaign((c) => ({ ...c, character: resolution.updatedCharacter }));
    setOverlay(null);
    void handleSendTurn(`I unleash ${ability.name} (${ability.classification})!`, 'ability');
  };

  const handleUseItem = (item: InventoryItem) => {
    if (!activeCampaign) return;
    let updatedChar = activeCampaign.character;
    if (item.effectText?.toLowerCase().includes('health')) {
      updatedChar = applyResourceDelta(updatedChar, 'hp', 65);
    } else {
      const energyKey = updatedChar.resources.find((r) => r.key !== 'hp')?.key;
      if (energyKey) updatedChar = applyResourceDelta(updatedChar, energyKey, 55);
    }
    updatedChar = {
      ...updatedChar,
      inventory: updatedChar.inventory
        .map((it) => (it.id === item.id ? { ...it, quantity: it.quantity - 1 } : it))
        .filter((it) => it.quantity > 0),
    };
    mutateActiveCampaign((c) => ({ ...c, character: updatedChar }));
    showToast(`Used ${item.name}`);
  };

  const handleClaimLevelUp = (choice: LevelUpChoice) => {
    mutateActiveCampaign((c) => ({
      ...c,
      character: applyLevelUpChoice(c.character, choice),
    }));
    showToast(`Breakthrough claimed: ${choice.title}`);
  };

  const handleToggleEquip = (itemId: string) => {
    mutateActiveCampaign((c) => ({
      ...c,
      character: {
        ...c.character,
        inventory: c.character.inventory.map((it) =>
          it.id === itemId ? { ...it, equipped: !it.equipped } : it
        ),
      },
    }));
  };

  const handlePracticeSkill = (skillId: string) => {
    mutateActiveCampaign((c) => ({
      ...c,
      character: {
        ...c.character,
        skills: c.character.skills.map((sk) => (sk.id === skillId ? awardSkillXp(sk, 30) : sk)),
      },
    }));
    showToast('+30 Skill XP drilled');
  };

  const handleUnlockTrait = (traitId: string) => {
    mutateActiveCampaign((c) => ({
      ...c,
      character: unlockCharacterTrait(c.character, traitId),
    }));
    showToast('Trait unlocked');
  };

  const handleLearnAbility = (abilityId: string) => {
    mutateActiveCampaign((c) => ({
      ...c,
      character: learnCharacterAbility(c.character, abilityId),
    }));
    showToast('New ability learned');
  };

  const handleTravelToLocation = (locationId: string) => {
    if (!activeCampaign) return;
    const universe = getUniverse(activeCampaign.universeId);
    const dest = universe.locations.find((l) => l.id === locationId);
    if (!dest) return;
    const subAreas = getLocationSubAreas(dest.id, dest.name);
    const visited = Array.from(new Set([...(activeCampaign.visitedLocationIds ?? []), dest.id]));
    const nextPresent = dest.keyNpcs.length > 0 ? dest.keyNpcs.slice(0, 6) : activeCampaign.presentNpcIds;
    mutateActiveCampaign((c) => ({
      ...c,
      currentLocationId: dest.id,
      currentSceneTitle: dest.name,
      currentSubArea: subAreas[0]?.name ?? dest.name,
      visitedLocationIds: visited,
      presentNpcIds: nextPresent,
      messages: [
        ...c.messages,
        {
          id: nextClientId('trv'),
          turnNumber: c.turnCount,
          chapter: c.chapter,
          role: 'system',
          text: `Traveled to **${dest.name}** (${dest.region}).`,
          storyDate: formatWorldClock(c.clock),
          location: dest.name,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    showToast(`Arrived at ${dest.name}`);
  };

  const handleInviteNpcToScene = (npcId: string) => {
    if (!activeCampaign) return;
    const pool = resolveCampaignNpcs(activeCampaign);
    const npc = pool.find((n) => n.id === npcId);
    if (!npc) return;
    mutateActiveCampaign((c) => ({
      ...c,
      presentNpcIds: Array.from(new Set([...c.presentNpcIds, npcId])),
    }));
    showToast(`${npc.name} entered the scene`);
  };

  const handleExportMarkdown = () => {
    if (!activeCampaign) return;
    const md = exportCampaignToMarkdown(activeCampaign);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeCampaign.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported chronicle as Markdown');
  };

  const handleAssistantExchange = (
    userMsg: AssistantMessage,
    replyMsg: AssistantMessage,
    patch?: EngineStatePatch
  ) => {
    mutateActiveCampaign((c) => {
      let next = c;
      let applied: string[] = [];
      if (patch) {
        if (patch.undoLastTurn) {
          const popped = popUndoSnapshot(c);
          if (popped) {
            next = popped.restored;
            applied = ['Rewound 1 turn'];
          }
        } else {
          const withUndo = pushUndoSnapshot(c, 'Before Studio Patch');
          const res = applyEngineStatePatch(withUndo, patch, directorSettings);
          next = res.campaign;
          applied = res.changes.map((ch) => ch.label);
        }
      }
      const enrichedReply: AssistantMessage = {
        ...replyMsg,
        appliedPatches: applied.length > 0 ? applied : undefined,
      };
      return {
        ...next,
        assistantMessages: [...(next.assistantMessages ?? []), userMsg, enrichedReply],
      };
    });
  };

  const handleRegenerateLastTurn = () => {
    if (!activeCampaign || isGenerating) return;
    const lastPlayer = [...activeCampaign.messages].reverse().find((m) => m.role === 'player');
    if (!lastPlayer) return;
    const popped = popUndoSnapshot(activeCampaign);
    if (popped) {
      mutateActiveCampaign(() => popped.restored);
      setTimeout(() => {
        void handleSendTurn(lastPlayer.text, lastPlayer.inputMode ?? 'act');
      }, 60);
    }
  };

  const handleCopyText = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text).then(() => showToast('Copied narration'));
    }
  };

  const handleUndoTurn = () => {
    if (!activeCampaign) return;
    const popped = popUndoSnapshot(activeCampaign);
    if (!popped) {
      showToast('No earlier turn snapshot available');
      return;
    }
    mutateActiveCampaign(() => popped.restored);
    showToast('Rewound to previous turn');
  };

  return (
    <div className="min-h-screen bg-[#060608] text-[#f7f4ec]">
      {screen === 'lobby' && (
        <WorldsLobbyView
          campaigns={campaigns}
          customWorlds={customWorlds}
          selectedUniverseId={lobbyUniverseId}
          onSelectUniverse={(id) => setLobbyUniverseId(id)}
          onOpenCampaign={handleOpenCampaign}
          onLaunchFromLobby={handleLaunchFromLobby}
          onCreateCustomFromLobby={handleCreateCustomFromLobby}
          onOpenWorldStudio={() => setScreen('studio')}
          onPlayCustomWorld={handlePlayCustomWorld}
          onOpenSettings={() => setOverlay('settings')}
          accountName={user?.displayName || user?.email || null}
          accountPhotoUrl={user?.photoURL || null}
          authBusy={authBusy}
          onSignIn={() => void signIn()}
        />
      )}

      {screen === 'creator' && (
        <CharacterCreatorView
          universeId={creatorUniverseId}
          onCancel={() => {
            setScreen('lobby');
            setLobbyUniverseId(creatorUniverseId);
          }}
          onComplete={handleCompleteCharacterCreator}
        />
      )}

      {screen === 'studio' && (
        <WorldStudioView
          customWorlds={customWorlds}
          onBack={() => setScreen('lobby')}
          onAddWorld={(w) => {
            setCustomWorlds((prev) => [w, ...prev]);
            if (uid && cloudHydratedUidRef.current === uid) {
              void saveCustomWorldToCloud(uid, w, cloudWorldIdsRef.current.has(w.id))
                .then((savedId) => {
                  cloudWorldIdsRef.current.add(savedId);
                })
                .catch(() => {});
            }
            showToast(`Forged ${w.name}`);
          }}
          onDeleteWorld={(id) => {
            setCustomWorlds((prev) => prev.filter((w) => w.id !== id));
            if (uid && cloudWorldIdsRef.current.has(id)) {
              void deleteCustomWorldFromCloud(uid, id)
                .then(() => {
                  cloudWorldIdsRef.current.delete(id);
                })
                .catch(() => {});
            }
            showToast('Removed custom world');
          }}
          onPlayCustomWorld={handlePlayCustomWorld}
        />
      )}

      {screen === 'play' && activeCampaign && (
        <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#060608] md:flex-row">
          {/* Obsidian & Gold Desktop Rail */}
          <aside className="hidden md:flex w-20 shrink-0 flex-col items-center justify-start gap-8 border-r border-[#d4af37]/16 bg-[#08080b] py-5">
            <button
              type="button"
              onClick={() => {
                setScreen('lobby');
                setOverlay(null);
              }}
              aria-label="Return to LoreBox Hub"
              className="group flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d4af37]/35 bg-gradient-to-br from-[#d4af37]/20 to-[#0d0d12] text-[#f2d77e] transition-all hover:border-[#f2d77e] hover:shadow-[0_0_24px_rgba(212,175,55,0.28)]"
            >
              <Sparkles className="h-5 w-5" />
            </button>

            <nav aria-label="Play Theatre tools" className="flex flex-col items-center gap-2">
              {(
                [
                  { id: null, label: 'Story', icon: Compass },
                  { id: 'character', label: 'Hero', icon: User },
                  { id: 'journal', label: 'Lore', icon: BookOpen },
                  { id: 'map', label: 'Map', icon: MapIcon },
                  { id: 'assistant', label: 'GM', icon: MessageSquare },
                  { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = overlay === item.id;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setOverlay(item.id)}
                    aria-label={item.id === 'settings' ? 'Open settings' : item.label}
                    className={cn(
                      'relative flex h-12 w-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition-colors',
                      active ? 'text-[#f2d77e]' : 'text-[#7e7a70] hover:text-[#f7f4ec]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="rail-active-indicator"
                        className="absolute inset-0 rounded-xl border border-[#d4af37]/35 bg-[#d4af37]/12"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Story Play Theatre */}
          <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
            <StoryReaderView
              campaign={activeCampaign}
              settings={settings}
              directorSettings={directorSettings}
              isGenerating={isGenerating}
              errorMessage={turnError}
              onBackToLobby={() => {
                setScreen('lobby');
                setOverlay(null);
              }}
              onSendTurn={handleSendTurn}
              onUseAbility={handleUseAbility}
              onUseItem={handleUseItem}
              onOpenOverlay={(ov) => setOverlay(ov)}
              onToggleBookmark={(msgId) =>
                mutateActiveCampaign((c) => ({
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === msgId ? { ...m, bookmarked: !m.bookmarked } : m
                  ),
                }))
              }
              onForkFromMessage={(msgId) => {
                mutateActiveCampaign((c) =>
                  forkCampaignBranch(
                    c,
                    `Divergence ${c.branches.length + 1}`,
                    msgId,
                    `Branched from Chapter ${c.chapter}`
                  )
                );
                showToast('Forked new timeline branch');
              }}
              onRegenerateLastTurn={handleRegenerateLastTurn}
              onCopyText={handleCopyText}
              onUndoTurn={handleUndoTurn}
            />
          </div>

          {/* Mobile Bottom Dock (Non-overlapping in flex flow) */}
          <nav
            aria-label="Mobile play navigation"
            className="shrink-0 z-30 flex items-center justify-around border-t border-[#d4af37]/16 bg-[#08080b]/95 px-2 py-2 backdrop-blur-xl md:hidden"
          >
            {(
              [
                { id: null, label: 'Story', icon: Compass },
                { id: 'character', label: 'Hero', icon: User },
                { id: 'journal', label: 'Lore', icon: BookOpen },
                { id: 'map', label: 'Map', icon: MapIcon },
                { id: 'assistant', label: 'GM', icon: MessageSquare },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = overlay === item.id;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setOverlay(item.id)}
                  className={cn(
                    'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-semibold',
                    active ? 'text-[#f2d77e]' : 'text-[#7e7a70]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Animated Slide-Over Sheets */}
      <AnimatePresence>
        {activeCampaign && (overlay === 'character' || overlay === 'journal') && (
          <CharacterJournalSheet
            campaign={activeCampaign}
            initialMode={overlay}
            onClose={() => setOverlay(null)}
            onClaimLevelUp={handleClaimLevelUp}
            onToggleEquip={handleToggleEquip}
            onUseItem={handleUseItem}
            onPracticeSkill={handlePracticeSkill}
            onUnlockTrait={handleUnlockTrait}
            onLearnAbility={handleLearnAbility}
            onUseAbility={handleUseAbility}
            onToggleQuestObjective={(qId, oId) =>
              mutateActiveCampaign((c) => ({
                ...c,
                quests: c.quests.map((q) =>
                  q.id === qId
                    ? {
                        ...q,
                        objectives: q.objectives.map((o) =>
                          o.id === oId ? { ...o, done: !o.done } : o
                        ),
                      }
                    : q
                ),
              }))
            }
            onSaveCheckpoint={(name, note) => {
              mutateActiveCampaign((c) => ({
                ...c,
                checkpoints: [createCheckpointSnapshot(c, name, note), ...c.checkpoints],
              }));
              showToast(`Saved checkpoint: ${name}`);
            }}
            onRestoreCheckpoint={(cpId) => {
              const cp = activeCampaign.checkpoints.find((x) => x.id === cpId);
              if (!cp) return;
              mutateActiveCampaign((c) => restoreCampaignFromCheckpoint(c, cp));
              showToast(`Restored: ${cp.name}`);
            }}
            onSwitchBranch={(branchId) => {
              mutateActiveCampaign((c) => ({ ...c, activeBranchId: branchId }));
              showToast('Switched active branch');
            }}
            onExportMarkdown={handleExportMarkdown}
            onAddMemoryNote={(title, summary) => {
              mutateActiveCampaign((c) => ({
                ...c,
                memories: [
                  {
                    id: nextClientId('note'),
                    campaignId: c.id,
                    branchId: c.activeBranchId,
                    layer: 'player_note',
                    title,
                    summary,
                    storyDate: formatWorldClock(c.clock),
                    chapter: c.chapter,
                    location: c.currentSceneTitle,
                    participants: [c.character.name],
                    importance: 10,
                    emotionalWeight: 7,
                    pinned: true,
                    invalidated: false,
                    visibility: 'public',
                    createdAt: new Date().toISOString(),
                  },
                  ...c.memories,
                ],
              }));
              showToast('Pinned story memory');
            }}
            onToggleMemoryPin={(memId) =>
              mutateActiveCampaign((c) => ({
                ...c,
                memories: c.memories.map((m) =>
                  m.id === memId ? { ...m, pinned: !m.pinned } : m
                ),
              }))
            }
            onInviteNpcToScene={handleInviteNpcToScene}
            onTravelToLocation={handleTravelToLocation}
          />
        )}

        {activeCampaign && (overlay === 'map' || overlay === 'assistant') && (
          <MapAssistantView
            campaign={activeCampaign}
            initialMode={overlay === 'map' ? 'map' : 'chat'}
            onClose={() => setOverlay(null)}
            onTravelToLocation={handleTravelToLocation}
            onSelectSubArea={(areaName) => {
              mutateActiveCampaign((c) => ({ ...c, currentSubArea: areaName }));
              showToast(`Moved to ${areaName}`);
            }}
            onToggleStudioMode={(enabled) =>
              mutateActiveCampaign((c) => ({ ...c, studioMode: enabled }))
            }
            onUndoTurn={handleUndoTurn}
            onAssistantExchange={handleAssistantExchange}
          />
        )}

        {/* 4-Tab AI Director, Prompt, Reading & Vault Settings Drawer */}
        {overlay === 'settings' && (
          <SettingsDrawer
            campaign={activeCampaign}
            settings={settings}
            directorSettings={directorSettings}
            user={user}
            authBusy={authBusy}
            authError={authError}
            isSyncingVault={isSyncingVault}
            onClose={() => setOverlay(null)}
            onChangeSettings={setSettings}
            onChangeDirector={setDirectorSettings}
            onSignIn={() => void signIn()}
            onSignOut={() => void signOutUser()}
            onSyncVault={() => void handleSyncLocalVaultToCloud()}
          />
        )}
      </AnimatePresence>

      {/* Floating Gold Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-[#d4af37]/45 bg-[#12100a]/95 px-5 py-2.5 text-xs font-semibold text-[#f2d77e] shadow-[0_12px_36px_rgba(0,0,0,0.8)] backdrop-blur-xl md:bottom-6"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
