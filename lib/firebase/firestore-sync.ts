'use client';

import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Campaign, CustomWorld, ReaderSettings } from '../types';
import { db } from './client';
import { handleFirestoreError, OperationType } from './errors';
import {
  buildCampaignDocWrite,
  buildCustomWorldDocWrite,
  buildReaderSettingsWrite,
  buildUserProfileWrite,
  sanitizeDocId,
} from './payload-sanitizer';

export interface CloudVaultSnapshot {
  campaigns: Campaign[];
  customWorlds: CustomWorld[];
  settings: ReaderSettings | null;
  existingCampaignIds: Set<string>;
  existingWorldIds: Set<string>;
  hasSettingsDoc: boolean;
}

const ALLOWED_MODELS: ReadonlyArray<ReaderSettings['preferredModel']> = [
  'z-ai/glm-5.3:free',
  'google/gemma-4-26b-a4b-it:free',
  'gemini-helium',
  'gemini-3.5-flash-lite',
];

export async function ensureUserProfile(user: User): Promise<void> {
  const uid = sanitizeDocId(user.uid, 'user');
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const profileData = buildUserProfileWrite(uid, user.displayName, user.photoURL);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...profileData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      const needsUpdate =
        existing.displayName !== profileData.displayName ||
        (existing.photoURL ?? undefined) !== profileData.photoURL;
      if (needsUpdate) {
        await updateDoc(ref, {
          displayName: profileData.displayName,
          ...(profileData.photoURL ? { photoURL: profileData.photoURL } : {}),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserVault(uid: string): Promise<CloudVaultSnapshot> {
  const safeUid = sanitizeDocId(uid, 'user');
  const settingsPath = `users/${safeUid}/settings/preferences`;
  const campaignsPath = `users/${safeUid}/campaigns`;
  const worldsPath = `users/${safeUid}/customWorlds`;

  let settings: ReaderSettings | null = null;
  let hasSettingsDoc = false;

  try {
    const settingsSnap = await getDoc(doc(db, 'users', safeUid, 'settings', 'preferences'));
    if (settingsSnap.exists()) {
      hasSettingsDoc = true;
      const d = settingsSnap.data();
      const safeModel: ReaderSettings['preferredModel'] =
        typeof d.preferredModel === 'string' &&
        ALLOWED_MODELS.includes(d.preferredModel as ReaderSettings['preferredModel'])
          ? (d.preferredModel as ReaderSettings['preferredModel'])
          : 'z-ai/glm-5.3:free';

      settings = {
        fontFamily: d.fontFamily ?? 'lora',
        fontSize: typeof d.fontSize === 'number' ? d.fontSize : 16,
        lineHeight: typeof d.lineHeight === 'number' ? d.lineHeight : 1.72,
        readingWidth: d.readingWidth ?? 'balanced',
        responseLength: d.responseLength ?? 'standard',
        reducedMotion: Boolean(d.reducedMotion),
        reducedTransparency: Boolean(d.reducedTransparency),
        showMechanics: Boolean(d.showMechanics),
        spoilerFilter: d.spoilerFilter ?? 'balanced',
        preferredModel: safeModel,
        distractionFree: Boolean(d.distractionFree),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, settingsPath);
  }

  const campaigns: Campaign[] = [];
  const existingCampaignIds = new Set<string>();
  try {
    const campQuery = query(
      collection(db, 'users', safeUid, 'campaigns'),
      where('ownerId', '==', safeUid),
      limit(25)
    );
    const campSnap = await getDocs(campQuery);
    for (const docSnap of campSnap.docs) {
      const data = docSnap.data();
      existingCampaignIds.add(docSnap.id);
      if (data?.payload && typeof data.payload === 'object') {
        campaigns.push(data.payload as Campaign);
      }
    }
    campaigns.sort((a, b) => (b.lastPlayedAt || '').localeCompare(a.lastPlayedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, campaignsPath);
  }

  const customWorlds: CustomWorld[] = [];
  const existingWorldIds = new Set<string>();
  try {
    const worldsQuery = query(
      collection(db, 'users', safeUid, 'customWorlds'),
      where('ownerId', '==', safeUid),
      limit(25)
    );
    const worldsSnap = await getDocs(worldsQuery);
    for (const docSnap of worldsSnap.docs) {
      const data = docSnap.data();
      existingWorldIds.add(docSnap.id);
      if (data?.payload && typeof data.payload === 'object') {
        customWorlds.push(data.payload as CustomWorld);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, worldsPath);
  }

  return {
    campaigns,
    customWorlds,
    settings,
    existingCampaignIds,
    existingWorldIds,
    hasSettingsDoc,
  };
}

export async function saveUserSettingsToCloud(
  uid: string,
  settings: ReaderSettings,
  existsInCloud: boolean
): Promise<void> {
  const safeUid = sanitizeDocId(uid, 'user');
  const path = `users/${safeUid}/settings/preferences`;
  const ref = doc(db, 'users', safeUid, 'settings', 'preferences');
  const data = buildReaderSettingsWrite(safeUid, settings);

  try {
    if (!existsInCloud) {
      await setDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { ownerId: _ignoredOwner, ...mutableFields } = data;
      void _ignoredOwner;
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveCampaignToCloud(
  uid: string,
  campaign: Campaign,
  existsInCloud: boolean
): Promise<string> {
  const safeUid = sanitizeDocId(uid, 'user');
  const data = buildCampaignDocWrite(safeUid, campaign);
  const path = `users/${safeUid}/campaigns/${data.id}`;
  const ref = doc(db, 'users', safeUid, 'campaigns', data.id);

  try {
    if (!existsInCloud) {
      await setDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: data.title,
        chapter: data.chapter,
        turnCount: data.turnCount,
        characterName: data.characterName,
        characterRace: data.characterRace,
        characterLevel: data.characterLevel,
        currentSceneTitle: data.currentSceneTitle,
        lastPlayedAt: data.lastPlayedAt,
        payload: data.payload,
        updatedAt: serverTimestamp(),
      });
    }
    return data.id;
  } catch (error) {
    handleFirestoreError(error, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteCampaignFromCloud(uid: string, campaignId: string): Promise<void> {
  const safeUid = sanitizeDocId(uid, 'user');
  const safeId = sanitizeDocId(campaignId, 'cmp');
  const path = `users/${safeUid}/campaigns/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'campaigns', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCustomWorldToCloud(
  uid: string,
  world: CustomWorld,
  existsInCloud: boolean
): Promise<string> {
  const safeUid = sanitizeDocId(uid, 'user');
  const data = buildCustomWorldDocWrite(safeUid, world);
  const path = `users/${safeUid}/customWorlds/${data.id}`;
  const ref = doc(db, 'users', safeUid, 'customWorlds', data.id);

  try {
    if (!existsInCloud) {
      await setDoc(ref, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        payload: data.payload,
        updatedAt: serverTimestamp(),
      });
    }
    return data.id;
  } catch (error) {
    handleFirestoreError(error, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteCustomWorldFromCloud(uid: string, worldId: string): Promise<void> {
  const safeUid = sanitizeDocId(uid, 'user');
  const safeId = sanitizeDocId(worldId, 'world');
  const path = `users/${safeUid}/customWorlds/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'customWorlds', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
