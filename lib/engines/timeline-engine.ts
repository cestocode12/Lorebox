import type { Campaign, Checkpoint, WorldClock } from '../types';

const SEASONS: WorldClock['season'][] = ['Spring', 'Summer', 'Autumn', 'Winter'];

export function advanceWorldClock(clock: WorldClock, deltaMinutes: number): WorldClock {
  let minute = clock.minute + Math.max(0, Math.round(deltaMinutes));
  let hour = clock.hour;
  let day = clock.day;
  let month = clock.month;
  let year = clock.year;

  while (minute >= 60) {
    minute -= 60;
    hour += 1;
  }
  while (hour >= 24) {
    hour -= 24;
    day += 1;
  }
  while (day > 30) {
    day -= 30;
    month += 1;
  }
  while (month > 12) {
    month -= 12;
    year += 1;
  }

  const seasonIndex = Math.floor(((month - 1) % 12) / 3);
  return {
    ...clock,
    year,
    month,
    day,
    hour,
    minute,
    season: SEASONS[seasonIndex] ?? clock.season,
  };
}

export function formatWorldClock(clock: WorldClock): string {
  const hh = String(clock.hour).padStart(2, '0');
  const mm = String(clock.minute).padStart(2, '0');
  return `Y${clock.year} · M${clock.month} D${clock.day} · ${hh}:${mm}`;
}

export function createCheckpointSnapshot(
  campaign: Campaign,
  name: string,
  note: string
): Checkpoint {
  const snapshotCopy: Campaign = {
    ...campaign,
    checkpoints: [],
    undoStack: [],
  };

  return {
    id: `chk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    branchId: campaign.activeBranchId,
    storyDate: formatWorldClock(campaign.clock),
    chapter: campaign.chapter,
    location: campaign.currentSceneTitle,
    messageCount: campaign.messages.length,
    createdAt: new Date().toISOString(),
    note,
    snapshotJson: JSON.stringify(snapshotCopy),
  };
}

export function restoreCampaignFromCheckpoint(
  current: Campaign,
  checkpoint: Checkpoint
): Campaign {
  const restored = JSON.parse(checkpoint.snapshotJson) as Campaign;
  return {
    ...restored,
    checkpoints: current.checkpoints,
    branches: current.branches,
    lastPlayedAt: new Date().toISOString(),
  };
}

export function forkCampaignBranch(
  campaign: Campaign,
  branchName: string,
  forkMessageId: string,
  description: string
): Campaign {
  const newBranchId = `branch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const idx = campaign.messages.findIndex((m) => m.id === forkMessageId);
  const slicedMessages = idx >= 0 ? campaign.messages.slice(0, idx + 1) : [...campaign.messages];
  const clonedMemories = campaign.memories
    .filter((m) => m.branchId === campaign.activeBranchId && !m.invalidated)
    .map((m) => ({
      ...m,
      id: `${m.id}_${newBranchId}`,
      branchId: newBranchId,
    }));

  return {
    ...campaign,
    activeBranchId: newBranchId,
    branches: [
      ...campaign.branches,
      {
        id: newBranchId,
        name: branchName,
        parentBranchId: campaign.activeBranchId,
        forkMessageId,
        createdAt: new Date().toISOString(),
        description,
      },
    ],
    messages: slicedMessages,
    memories: [...campaign.memories, ...clonedMemories],
    lastPlayedAt: new Date().toISOString(),
  };
}
