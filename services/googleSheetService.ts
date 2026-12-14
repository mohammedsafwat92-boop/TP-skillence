
/// <reference types="vite/client" />

import { ResourceType } from '../types';
import type { UserProfile, Resource, LessonBlock, LessonEvaluationResult, QuestionEvaluation } from '../types';

const WEB_APP_URL = 
  (import.meta.env as any).VITE_GOOGLE_SHEET_URL || 
  (import.meta.env as any).VITE_GOOGLE_SCRIPT_URL || 
  "https://script.google.com/macros/s/AKfycbxgBQN-meFmv79fyEa7XwEd3hdtXNVvD6i-dURda_hOOYE-inzuoFTFiGrmXBUFCowK/exec";

// Default Seed Roster for instant sandbox & offline continuity
const INITIAL_FALLBACK_USERS: UserProfile[] = [
  {
    id: 'u-admin-1',
    name: 'Administrator',
    email: 'admin@tp-skillence.com',
    role: 'admin',
    languageLevel: 'C1',
    rosterId: 'r-admin',
    waveNumber: 'Wave 1',
    assignedCoach: 'Self'
  },
  {
    id: 'u-coach-1',
    name: 'Senior Coach Sarah',
    email: 'coach@tp-skillence.com',
    role: 'coach',
    languageLevel: 'C1',
    rosterId: 'r-coach',
    waveNumber: 'Wave 1',
    assignedCoach: 'coach@tp-skillence.com'
  },
  {
    id: 'u-agent-1',
    name: 'Ahmed Hassan (Agent)',
    email: 'agent@tp-skillence.com',
    role: 'agent',
    languageLevel: 'B1',
    rosterId: 'r-agent',
    waveNumber: 'Wave 4',
    wave: 'Wave 4',
    assignedCoach: 'coach@tp-skillence.com',
    overallProgress: 65,
    weeklyProgress: 80
  },
  {
    id: 'u-agent-2',
    name: 'Mariam Adel (Agent)',
    email: 'mariam@tp-skillence.com',
    role: 'agent',
    languageLevel: 'B2',
    rosterId: 'r-agent',
    waveNumber: 'Wave 4',
    wave: 'Wave 4',
    assignedCoach: 'coach@tp-skillence.com',
    overallProgress: 45,
    weeklyProgress: 50
  }
];

const INITIAL_FALLBACK_RESOURCES: Resource[] = [
  {
    id: 'res-listen-1',
    title: 'Global Business Phonetics',
    url: 'https://thebusinessenglishpodcast.com/blog-ep50',
    type: ResourceType.Listen,
    tags: ['Listening', 'Phonetics', 'Global'],
    level: 'B1',
    objective: 'Mastering professional greetings and phonetic clarity.',
    duration: 15,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-listen-2',
    title: 'Active Listening for Client Care',
    url: 'https://thebusinessenglishpodcast.com/blog-ep68',
    type: ResourceType.Listen,
    tags: ['Listening', 'Client Care', 'Empathy'],
    level: 'B1',
    objective: 'Handling complex multi-part requests and technical details.',
    duration: 20,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-listen-3',
    title: 'De-escalation & Empathy Skills',
    url: 'https://thebusinessenglishpodcast.com/blog-ep15',
    type: ResourceType.Listen,
    tags: ['Listening', 'De-escalation', 'Executive'],
    level: 'B2',
    objective: 'Managing frustrated clients with high-stakes communication.',
    duration: 25,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-read-1',
    title: 'Professional Directness & Efficiency',
    url: '',
    type: ResourceType.Read,
    tags: ['Reading', 'Culture', 'Efficiency'],
    level: 'All',
    objective: 'Understanding culture-specific communication styles in business.',
    duration: 15,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-read-2',
    title: 'The FORD Method for Rapport',
    url: '',
    type: ResourceType.Read,
    tags: ['Reading', 'Culture', 'Rapport'],
    level: 'All',
    objective: 'Building deep rapport through targeted small talk.',
    duration: 10,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-watch-1',
    title: 'Dining & Etiquette for Client Support',
    url: 'https://www.youtube.com/watch?v=_kItsPSG4tI',
    type: ResourceType.Watch,
    tags: ['Culture', 'Hospitality'],
    level: 'B1',
    objective: 'Mastering the nuances of high-end service hospitality.',
    duration: 15,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-practice-1',
    title: 'Value-Based Upselling',
    url: '',
    type: ResourceType.Practice,
    tags: ['Sales', 'Upselling'],
    level: 'B1',
    objective: 'Converting standard support into revenue opportunities.',
    duration: 20,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-watch-2',
    title: 'Premium Upgrade Logic',
    url: '',
    type: ResourceType.Watch,
    tags: ['Sales', 'Logic'],
    level: 'B2',
    objective: 'Selling benefits rather than features for premium accounts.',
    duration: 12,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-practice-2',
    title: 'Mastering Cost Objections',
    url: '',
    type: ResourceType.Practice,
    tags: ['Sales', 'Objections'],
    level: 'B1',
    objective: 'Turning price sensitivity into a focus on value.',
    duration: 15,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-lang-1',
    title: 'Advanced Grammar Structures',
    url: '',
    type: ResourceType.Practice,
    tags: ['Grammar', 'Language'],
    level: 'B2',
    objective: 'Mastering conditional and future-perfect tenses for business.',
    duration: 20,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'res-lang-2',
    title: 'Professional Vocabulary Expansion',
    url: '',
    type: ResourceType.Read,
    tags: ['Vocabulary', 'Language'],
    level: 'A2',
    objective: 'Building a robust bank of industry-standard professional terms.',
    duration: 20,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'sim-NB001',
    title: 'Simulation: First-Time Traveler',
    url: 'NB001',
    type: ResourceType.Simulation,
    tags: ['Simulation', 'Live Coach', 'Traveler'],
    level: 'All',
    objective: 'Assisting a first-time international traveler with gate and luggage inquiries.',
    duration: 15,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'sim-NC001',
    title: 'Simulation: Minor Name Spelling Update',
    url: 'NC001',
    type: ResourceType.Simulation,
    tags: ['Simulation', 'Live Coach', 'Policy'],
    level: 'All',
    objective: 'Updating a passport name discrepancy following strict airline security policies.',
    duration: 15,
    progress: { status: 'open', attempts: 0, score: 0 }
  },
  {
    id: 'sim-FC003',
    title: 'Simulation: Fare Difference Explanation',
    url: 'FC003',
    type: ResourceType.Simulation,
    tags: ['Simulation', 'Live Coach', 'Sales'],
    level: 'B1',
    objective: 'Explaining cabin class upgrade fare differentials with poise and clarity.',
    duration: 15,
    progress: { status: 'open', attempts: 0, score: 0 }
  }
];

function getLocalUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem('local_users_roster');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn("Failed to load local users roster:", e);
  }
  localStorage.setItem('local_users_roster', JSON.stringify(INITIAL_FALLBACK_USERS));
  return [...INITIAL_FALLBACK_USERS];
}

function getLocalResources(): Resource[] {
  try {
    const raw = localStorage.getItem('local_catalog_resources');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn("Failed to load local catalog resources:", e);
  }
  localStorage.setItem('local_catalog_resources', JSON.stringify(INITIAL_FALLBACK_RESOURCES));
  return [...INITIAL_FALLBACK_RESOURCES];
}

function isLevelMatch(_resourceLevel: string, _userLevel: string): boolean {
  return true;
}

function getLocalUserPlan(uid: string, _role?: string): { resources: Resource[]; weeklyMinutes: number; weeklyProgress: number } {
  const allRes = getLocalResources();

  let userProgressMap: Record<string, any> = {};
  try {
    const rawProg = localStorage.getItem(`local_progress_${uid}`);
    if (rawProg) userProgressMap = JSON.parse(rawProg);
  } catch (e) {
    userProgressMap = {};
  }

  const userPlan: Resource[] = [];
  let weeklyMinutes = 0;

  for (const res of allRes) {
    if (!isLevelMatch(res.level, '')) continue;

    const progOverride = userProgressMap[res.id];
    const progress = progOverride ? { ...res.progress, ...progOverride } : { ...res.progress };

    if (progress.status === 'completed') {
      weeklyMinutes += res.duration || 15;
    }

    userPlan.push({
      ...res,
      progress
    });
  }

  const weeklyProgress = Math.min(100, Math.round((weeklyMinutes / 180) * 100));
  return {
    resources: userPlan,
    weeklyMinutes,
    weeklyProgress
  };
}

function updateLocalProgress(uid: string, resourceId: string, passed: boolean, score?: number, timeTaken?: number) {
  try {
    const key = `local_progress_${uid}`;
    const raw = localStorage.getItem(key);
    const map = raw ? JSON.parse(raw) : {};
    const existing = map[resourceId] || {};
    map[resourceId] = {
      ...existing,
      status: passed ? 'completed' : 'in_progress',
      score: score !== undefined ? score : (existing.score || 0),
      attempts: (existing.attempts || 0) + 1,
      lastAttempt: new Date().toISOString(),
      completedAt: passed ? new Date().toISOString() : existing.completedAt,
      timeTaken: timeTaken ? `${timeTaken}s` : existing.timeTaken
    };
    localStorage.setItem(key, JSON.stringify(map));
  } catch (e) {
    console.warn("Failed to write local progress:", e);
  }
}

function updateLocalAssignment(targetUid: string, resourceId: string, adminId: string) {
  try {
    const key = `local_progress_${targetUid}`;
    const raw = localStorage.getItem(key);
    const map = raw ? JSON.parse(raw) : {};
    const existing = map[resourceId] || {};
    if (String(existing.status || '').toLowerCase() === 'completed') {
      return;
    }
    map[resourceId] = {
      ...existing,
      status: 'assigned',
      assignedBy: adminId || 'System'
    };
    localStorage.setItem(key, JSON.stringify(map));
  } catch (e) {
    console.warn("Failed to write local assignment:", e);
  }
}

function removeLocalAssignmentIfNoProgress(uid: string, resourceId: string) {
  try {
    const key = `local_progress_${uid}`;
    const raw = localStorage.getItem(key);
    if (!raw) return;
    const map = JSON.parse(raw);
    const existing = map?.[resourceId];
    if (!existing) return;

    // Only unassign locally if the record has no progress (status === 'assigned' and attempts === 0)
    // Never delete or clear completed, in_progress, score, attempts, completedAt, or timeTaken
    if (existing.status === 'assigned' && (existing.attempts || 0) === 0) {
      const { assignedBy: _clearedAssignedBy, ...rest } = existing;
      map[resourceId] = {
        ...rest,
        status: 'open'
      };
      localStorage.setItem(key, JSON.stringify(map));
    }
  } catch (e) {
    console.warn("Failed to update local unassignment:", e);
  }
}

function unassignLocalWaveProgress(wave?: string): { removed: number; preserved: number } {
  let removed = 0;
  let preserved = 0;
  try {
    const allUsers = getCached<UserProfile[]>('swr_all_users') || getLocalUsers();
    const normalizedWave = String(wave || '').trim();
    const isAllWaves = !normalizedWave || normalizedWave.toLowerCase() === 'all';
    const targetAgents = allUsers.filter((u: any) =>
      u?.role === 'agent' &&
      (isAllWaves || String(u.wave || u.waveNumber || '').trim().toLowerCase() === normalizedWave.toLowerCase())
    );

    for (const agent of targetAgents) {
      const key = `local_progress_${agent.id}`;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      let map: Record<string, any>;
      try {
        map = JSON.parse(raw);
      } catch {
        continue;
      }
      if (!map || typeof map !== 'object') continue;

      let changed = false;
      for (const [resId, existing] of Object.entries(map)) {
        if (!existing || typeof existing !== 'object') continue;
        if (existing.status === 'assigned' && (existing.attempts || 0) === 0) {
          const { assignedBy: _clearedAssignedBy, ...rest } = existing;
          map[resId] = {
            ...rest,
            status: 'open'
          };
          removed++;
          changed = true;
        } else if (
          existing.status === 'completed' ||
          existing.status === 'in_progress' ||
          (existing.attempts || 0) > 0 ||
          existing.score !== undefined ||
          existing.completedAt
        ) {
          preserved++;
        }
      }

      if (changed) {
        localStorage.setItem(key, JSON.stringify(map));
      }
    }
  } catch (e) {
    console.warn("Failed to update local wave unassignment:", e);
  }
  return { removed, preserved };
}

function getCompletedResourceIdsFromLocalOrCache(uid: string): Set<string> {
  const completed = new Set<string>();

  try {
    const cachedPlan = getCached<any>(`swr_user_plan_${uid}`);
    const planResources: any[] = Array.isArray(cachedPlan)
      ? cachedPlan
      : Array.isArray(cachedPlan?.resources)
        ? cachedPlan.resources
        : [];
    for (const r of planResources) {
      if (String(r?.progress?.status || '').toLowerCase() === 'completed') {
        completed.add(String(r.id));
      }
    }
  } catch {
    // Ignore cache parse issues
  }

  try {
    const rawProg = localStorage.getItem(`local_progress_${uid}`);
    if (rawProg) {
      const progMap = JSON.parse(rawProg);
      if (progMap && typeof progMap === 'object') {
        for (const [resId, prog] of Object.entries(progMap)) {
          if (String((prog as any)?.status || '').toLowerCase() === 'completed') {
            completed.add(String(resId));
          }
        }
      }
    }
  } catch {
    // Ignore local progress parse issues
  }

  return completed;
}

function resolveWaveWeeklyGoalMinutes(targetWave?: string): number {
  const DEFAULT_GOAL = 180;
  let configs: Record<string, any> | null = getCached<Record<string, any>>('swr_wave_configs');
  if (!configs || typeof configs !== 'object' || Object.keys(configs).length === 0) {
    try {
      const stored = localStorage.getItem('local_wave_configs');
      configs = stored ? JSON.parse(stored) : {};
    } catch {
      configs = {};
    }
  }

  if (!configs || typeof configs !== 'object') return DEFAULT_GOAL;

  const normalizedWave = String(targetWave || '').trim();
  let matchedConfig: any = null;

  if (normalizedWave && normalizedWave.toLowerCase() !== 'all') {
    if (configs[normalizedWave]) {
      matchedConfig = configs[normalizedWave];
    } else {
      const lowerWave = normalizedWave.toLowerCase();
      const foundKey = Object.keys(configs).find(k => String(k).trim().toLowerCase() === lowerWave);
      if (foundKey) matchedConfig = configs[foundKey];
    }
  } else {
    matchedConfig = configs['All'] || configs['all'] || null;
  }

  if (matchedConfig && typeof matchedConfig === 'object') {
    const candidate = matchedConfig.activeGoal ?? matchedConfig.currentWeekGoal ?? matchedConfig.defaultGoal;
    const numeric = Number(candidate);
    if (Number.isFinite(numeric) && numeric > 0) {
      return numeric;
    }
  }

  return DEFAULT_GOAL;
}

function computeLocalAdminStats() {
  const users = getLocalUsers();
  const totalAgents = users.filter(u => u.role === 'agent').length;
  const avgProgress = 62;
  const avgWeeklyProgress = 58;
  const atRisk = users.filter(u => (u.overallProgress || 0) < 30).length;
  return { totalAgents, avgProgress, avgWeeklyProgress, atRisk };
}

const READ_ACTIONS = new Set([
  'get_user_plan',
  'get_all_resources',
  'get_admin_stats',
  'get_weekly_assignments',
  'get_wave_configs',
  'getMyLessons',
  'test_connection',
  'get_all_users',
  'get_roster'
]);

function isReadAction(action: string): boolean {
  if (READ_ACTIONS.has(action)) return true;
  return action.startsWith('get_') || action.startsWith('fetch_');
}

export const SESSION_TOKEN_KEY = 'tp_skillence_session_token';

const sessionExpiredListeners = new Set<() => void>();

export function getSessionToken(): string | null {
  try {
    return localStorage.getItem(SESSION_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setSessionToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch (e) {
    console.warn('[GoogleSheetService] Failed to persist session token:', e);
  }
}

export function onSessionExpired(cb: () => void): () => void {
  sessionExpiredListeners.add(cb);
  return () => {
    sessionExpiredListeners.delete(cb);
  };
}

function notifySessionExpired(): void {
  sessionExpiredListeners.forEach((cb) => {
    try {
      cb();
    } catch (e) {
      console.warn('[GoogleSheetService] Session expired listener error:', e);
    }
  });
}

function createClientId(prefix: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}_${crypto.randomUUID()}`;
    }
  } catch {
    // Fallback below when crypto.randomUUID is unavailable
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

async function executeFetch(action: string, payload: any = {}): Promise<any> {
  const token = getSessionToken();
  const shouldAttachToken = action !== 'login' && action !== 'test_connection';
  const requestPayload =
    shouldAttachToken && token && !payload?.sessionToken
      ? { ...payload, sessionToken: token }
      : { ...payload };

  const requestBody = JSON.stringify({ 
    action, 
    ...requestPayload 
  });

  const controller = new AbortController();
  // 150-second timeout for Google Apps Script cold starts
  const timer = setTimeout(() => controller.abort(), 150000);

  try {
    const response = await fetch(WEB_APP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: requestBody,
      redirect: 'follow',
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`NETWORK_ERROR: HTTP ${response.status}`);
    }

    const rawText = await response.text();
    let json;
    try {
      json = JSON.parse(rawText);
    } catch {
      throw new Error(`DEPLOYMENT_MISMATCH: Backend returned a string instead of JSON.`);
    }

    if (!json.success) {
      if (json.message === "Invalid credentials") {
        throw new Error("AUTH_FAILED: Incorrect credentials.");
      }
      if (String(json.message || '').includes('SESSION_EXPIRED')) {
        setSessionToken(null);
        notifySessionExpired();
        throw new Error(String(json.message));
      }
      throw new Error(json.message || 'GENERAL_BACKEND_FAULT');
    }
    
    return json.data;
  } catch (error) {
    clearTimeout(timer);
    throw error;
  }
}

async function callApi(action: string, payload: any = {}) {
  const isRead = isReadAction(action);
  const maxRetries = isRead ? 2 : 0;
  let attempt = 0;

  while (true) {
    try {
      return await executeFetch(action, payload);
    } catch (err: any) {
      const msg = String(err?.message || '');
      const isAuthError =
        msg.includes('AUTH_FAILED') ||
        msg.includes('SESSION_EXPIRED') ||
        msg.includes('FORBIDDEN');
      const isAbortOrNetwork = err?.name === 'AbortError' || msg.includes('NETWORK_ERROR') || msg.includes('Failed to fetch');
      
      if (!isAuthError && isRead && attempt < maxRetries && isAbortOrNetwork) {
        attempt++;
        const backoffMs = attempt * 800; // 800ms, 1600ms
        console.warn(`[GoogleSheetService] Retrying read action "${action}" (attempt ${attempt}/${maxRetries}) in ${backoffMs}ms due to:`, err.message);
        await new Promise(res => setTimeout(res, backoffMs));
        continue;
      }
      throw err;
    }
  }
}

// ==========================================
// SWR (Stale-While-Revalidate) Caching Layer
// ==========================================

interface SwrCacheWrapper<T> {
  __swr: true;
  timestamp: number;
  data: T;
}

export type CacheSubscriber = (key: string, data?: any) => void;
const cacheSubscribers = new Set<CacheSubscriber>();

export function subscribeToCache(subscriber: CacheSubscriber): () => void {
  cacheSubscribers.add(subscriber);
  return () => {
    cacheSubscribers.delete(subscriber);
  };
}

function notifyCacheSubscribers(key: string, data?: any) {
  cacheSubscribers.forEach(cb => {
    try {
      cb(key, data);
    } catch (e) {
      console.warn("[SWR] Subscriber notification error:", e);
    }
  });
}

export function getCached<T = any>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.__swr === true) {
      return parsed.data as T;
    }
    return parsed as T;
  } catch {
    return null;
  }
}

export function setCached<T = any>(key: string, data: T): void {
  try {
    const entry: SwrCacheWrapper<T> = {
      __swr: true,
      timestamp: Date.now(),
      data
    };
    localStorage.setItem(key, JSON.stringify(entry));
  } catch (e) {
    console.warn(`[SWR] Failed to cache key "${key}":`, e);
  }
}

export function invalidateCache(pattern: string | RegExp | ((key: string) => boolean)): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (typeof pattern === 'string') {
        if (k.startsWith(pattern) || k.includes(pattern)) {
          keysToRemove.push(k);
        }
      } else if (pattern instanceof RegExp) {
        if (pattern.test(k)) {
          keysToRemove.push(k);
        }
      } else if (typeof pattern === 'function') {
        if (pattern(k)) {
          keysToRemove.push(k);
        }
      }
    }
    keysToRemove.forEach(k => {
      localStorage.removeItem(k);
      notifyCacheSubscribers(k, null);
    });
  } catch (e) {
    console.warn('[SWR] Invalidation error:', e);
  }
}

export async function swrFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: {
    onUpdate?: (freshData: T) => void;
    fallback?: () => T | Promise<T>;
    isValid?: (data: any) => boolean;
  }
): Promise<T> {
  const cached = getCached<T>(key);
  const hasValidCache = cached !== null && cached !== undefined && (options?.isValid ? options.isValid(cached) : true);

  const executeBackgroundRevalidate = async (): Promise<T> => {
    try {
      const fresh = await fetcher();
      if (fresh !== undefined && fresh !== null) {
        const passes = options?.isValid ? options.isValid(fresh) : true;
        if (passes) {
          setCached(key, fresh);
          notifyCacheSubscribers(key, fresh);
          if (options?.onUpdate) {
            try {
              options.onUpdate(fresh);
            } catch (cbErr) {
              console.warn(`[SWR] onUpdate callback error for key "${key}":`, cbErr);
            }
          }
          return fresh;
        }
      }
      if (options?.fallback) {
        const fallbackData = await options.fallback();
        if (fallbackData) {
          setCached(key, fallbackData);
          notifyCacheSubscribers(key, fallbackData);
          if (options?.onUpdate) options.onUpdate(fallbackData);
          return fallbackData;
        }
      }
      return fresh;
    } catch (err) {
      console.warn(`[SWR] Remote revalidation failed for key "${key}":`, err);
      if (options?.fallback) {
        const fallbackData = await options.fallback();
        if (fallbackData) {
          setCached(key, fallbackData);
          notifyCacheSubscribers(key, fallbackData);
          if (options?.onUpdate) options.onUpdate(fallbackData);
          return fallbackData;
        }
      }
      throw err;
    }
  };

  if (hasValidCache) {
    // Return cached data immediately so UI loads with ZERO spinner delay
    executeBackgroundRevalidate().catch(() => {});
    return cached as T;
  }

  // No cache present; perform initial fetch
  return await executeBackgroundRevalidate();
}

export const googleSheetService = {
  testConnection: async () => {
    try {
      await callApi('test_connection');
      return true;
    } catch (e) {
      return false;
    }
  },

  // Session Token Management
  getSessionToken,
  setSessionToken,
  onSessionExpired,

  // SWR Exposure & Utility Methods
  swrFetch,
  getCached,
  setCached,
  invalidateCache,
  subscribeToCache,

  getCachedUserPlan: (uid: string, _role?: string) => getCached(`swr_user_plan_${uid}`),
  getCachedAllResources: () => getCached<Resource[]>('swr_all_resources'),
  getCachedAdminStats: (requesterEmail?: string, _requesterRole?: string) => getCached(`swr_admin_stats_${requesterEmail || 'all'}`),
  getCachedWeeklyAssignments: () => getCached<Record<number, string[]>>('swr_weekly_assignments'),
  getCachedWaveConfigs: () => getCached<Record<string, any>>('swr_wave_configs'),
  getCachedMyLessons: (userId: string) => getCached<any[]>(`swr_my_lessons_${userId}`),

  login: async (email: string, pass: string): Promise<UserProfile> => {
    const cleanEmail = String(email || '').trim();
    if (!cleanEmail || !pass) {
      throw new Error('AUTH_FAILED: Email and password are required.');
    }
    const data = await callApi('login', { email: cleanEmail, password: pass });
    if (!data || !data.id) {
      throw new Error('AUTH_FAILED: Invalid authentication response.');
    }
    if (data?.sessionToken) {
      setSessionToken(data.sessionToken);
    }
    return data;
  },
    
  fetchUserPlan: async (uid: string, role: string, onUpdate?: (fresh: any) => void) => {
    const key = `swr_user_plan_${uid}`;
    return swrFetch(
      key,
      async () => {
        const result = await callApi('get_user_plan', { uid, role });
        if (result) return result;
        return getLocalUserPlan(uid, role);
      },
      {
        fallback: () => getLocalUserPlan(uid, role),
        onUpdate,
        isValid: (data) => Boolean(data && (data.resources || Array.isArray(data)))
      }
    );
  },

  fetchGlobalResources: async (onUpdate?: (fresh: Resource[]) => void) => {
    return swrFetch(
      'swr_all_resources',
      async () => {
        const res = await callApi('get_all_resources');
        if (Array.isArray(res) && res.length > 0) return res;
        return getLocalResources();
      },
      {
        fallback: () => getLocalResources(),
        onUpdate,
        isValid: (data) => Array.isArray(data) && data.length > 0
      }
    );
  },

  getAllResources: async (onUpdate?: (fresh: Resource[]) => void) => {
    return swrFetch(
      'swr_all_resources',
      async () => {
        const res = await callApi('get_all_resources');
        if (Array.isArray(res) && res.length > 0) return res;
        return getLocalResources();
      },
      {
        fallback: () => getLocalResources(),
        onUpdate,
        isValid: (data) => Array.isArray(data) && data.length > 0
      }
    );
  },
    
  createUser: async (userData: any): Promise<{ uid: string; userProfile: any; resources: any[] }> => {
    try {
      return await callApi('register_shl_user', userData);
    } catch (err: any) {
      console.warn("[googleSheetService] createUser remote call failed, saving to local store:", err?.message);
      const newUid = 'u-' + Date.now();
      const newProfile: UserProfile = {
        id: newUid,
        name: userData.name || 'New Candidate',
        email: userData.email,
        role: userData.role || 'agent',
        languageLevel: userData.cefrLevel || 'B1',
        rosterId: 'r-local',
        metrics: userData.metrics || {},
        assignedCoach: userData.assignedCoach || 'Unassigned',
        waveNumber: userData.waveNumber || 'Wave 1'
      };
      const users = getLocalUsers();
      users.push(newProfile);
      localStorage.setItem('local_users_roster', JSON.stringify(users));
      const plan = getLocalUserPlan(newUid, newProfile.role);
      return {
        uid: newUid,
        userProfile: newProfile,
        resources: plan.resources || []
      };
    }
  },
    
  fetchAllUsers: async (requesterEmail?: string, requesterRole?: string) => {
    try {
      const users = await callApi('admin_get_users', { requesterEmail, requesterRole });
      if (Array.isArray(users) && users.length > 0) {
        setCached('swr_all_users', users);
        return users;
      }
      return getLocalUsers();
    } catch (err: any) {
      console.warn("[googleSheetService] fetchAllUsers remote error, utilizing local roster:", err?.message);
      return getLocalUsers();
    }
  },
    
  submitQuizResult: (uid: string, resourceId: string, passed: boolean, score: number, timeTaken?: number) => {
    const clientEventId = createClientId('evt');
    updateLocalProgress(uid, resourceId, passed, score, timeTaken);
    invalidateCache(`swr_user_plan_${uid}`);
    invalidateCache('swr_admin_stats');
    return callApi('submit_progress', { uid, resourceId, passed, score, timeTaken, clientEventId }).catch((err) => {
      const msg = String(err?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw err;
      }
      console.warn("[googleSheetService] submitQuizResult remote failed, stored locally:", err?.message);
      return { success: true, offline: true };
    });
  },

  isCatalogResource: (resourceId: string, uid?: string): boolean => {
    const targetId = String(resourceId || '').trim();
    if (!targetId) return false;
    const cachedResources = getCached<Resource[]>('swr_all_resources');
    if (Array.isArray(cachedResources) && cachedResources.some((r) => String(r?.id) === targetId)) {
      return true;
    }
    if (uid) {
      const cachedPlan = getCached<any>(`swr_user_plan_${uid}`);
      if (Array.isArray(cachedPlan?.resources) && cachedPlan.resources.some((r: any) => String(r?.id) === targetId)) {
        return true;
      }
    }
    try {
      const raw = localStorage.getItem('local_catalog_resources');
      if (raw) {
        const localRes = JSON.parse(raw);
        if (Array.isArray(localRes) && localRes.some((r: any) => String(r?.id) === targetId)) {
          return true;
        }
      }
    } catch {
      // Ignore storage read errors
    }
    return false;
  },

  submitProgress: (uid: string, resourceId: string, passed: boolean, score: number, timeTaken?: number) => {
    const normalizedId = String(resourceId || '').trim();
    const isInteractiveLessonId = /^les_/i.test(normalizedId);

    updateLocalProgress(uid, normalizedId, passed, score, timeTaken);
    invalidateCache(`swr_user_plan_${uid}`);
    invalidateCache('swr_admin_stats');

    // Interactive lessons (les_...) live in Brain_InteractiveLessons and persist via saveAnswers,
    // not as Resources sheet rows. Avoid calling submit_progress unless it is an actual Resources item.
    if (isInteractiveLessonId && !googleSheetService.isCatalogResource(normalizedId, uid)) {
      invalidateCache(`swr_my_lessons_${uid}`);
      return Promise.resolve({
        success: true,
        status: passed ? 'completed' : 'in_progress',
        skippedResourcesProgress: true
      });
    }

    const clientEventId = createClientId('evt');
    return callApi('submit_progress', { uid, resourceId: normalizedId, passed, score, timeTaken, clientEventId }).catch((err) => {
      const msg = String(err?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw err;
      }
      if (isInteractiveLessonId && /unknown resource/i.test(msg)) {
        return { success: true, status: passed ? 'completed' : 'in_progress' };
      }
      console.warn("[googleSheetService] submitProgress remote failed, stored locally:", err?.message);
      return { success: true, offline: true };
    });
  },

  importResource: (resourceData: any) => {
    try {
      const resources = getLocalResources();
      resources.push({
        id: resourceData.id || ('res-' + Date.now()),
        title: resourceData.title,
        url: resourceData.url || '',
        type: resourceData.type || ResourceType.Read,
        tags: resourceData.tags || [],
        level: resourceData.level || 'All',
        objective: resourceData.objective || '',
        duration: resourceData.duration || 15,
        progress: { status: 'open', attempts: 0, score: 0 }
      });
      localStorage.setItem('local_catalog_resources', JSON.stringify(resources));
    } catch (e) {
      console.warn("Local resource store error:", e);
    }
    invalidateCache('swr_all_resources');
    invalidateCache('swr_user_plan');
    return callApi('admin_import_resource', resourceData).catch((err) => {
      console.warn("[googleSheetService] importResource remote failed, saved locally:", err?.message);
      return { success: true, offline: true };
    });
  },

  bulkImportResources: (resources: any[]) => {
    try {
      const localRes = getLocalResources();
      const existingIds = new Set(localRes.map(r => r.id));
      for (const r of resources) {
        if (!existingIds.has(r.id)) {
          localRes.push(r);
          existingIds.add(r.id);
        }
      }
      localStorage.setItem('local_catalog_resources', JSON.stringify(localRes));
    } catch (e) {
      console.warn("Local bulk resource store error:", e);
    }
    invalidateCache('swr_all_resources');
    invalidateCache('swr_user_plan');
    return callApi('bulk_import_resources', { resources }).catch((err) => {
      console.warn("[googleSheetService] bulkImportResources remote failed, saved locally:", err?.message);
      return { success: true, count: resources.length, offline: true };
    });
  },

  unlockResource: (uid: string, resourceId: string) => {
    updateLocalAssignment(uid, resourceId, 'Admin');
    invalidateCache(`swr_user_plan_${uid}`);
    invalidateCache('swr_admin_stats');
    return callApi('admin_unlock_resource', { uid, resourceId }).catch((err) => {
      console.warn("[googleSheetService] unlockResource remote failed, applied locally:", err?.message);
      return { success: true, offline: true };
    });
  },

  assignManualResource: (targetUid: string, resourceId: string, adminId: string) => {
    updateLocalAssignment(targetUid, resourceId, adminId);
    invalidateCache(`swr_user_plan_${targetUid}`);
    invalidateCache('swr_admin_stats');
    return callApi('assign_manual_resource', { targetUid, resourceId, adminId }).catch((err) => {
      console.warn("[googleSheetService] assignManualResource remote failed, applied locally:", err?.message);
      return { status: 'assigned', offline: true };
    });
  },

  unassignResource: async (uid: string, resourceId: string) => {
    invalidateCache(`swr_user_plan_${uid}`);
    invalidateCache('swr_admin_stats');
    try {
      const res = await callApi('unassign_resource', { uid, resourceId });
      removeLocalAssignmentIfNoProgress(uid, resourceId);
      invalidateCache(`swr_user_plan_${uid}`);
      invalidateCache('swr_admin_stats');
      return res;
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw err;
      }
      console.warn("[googleSheetService] unassignResource remote failed, applied locally:", err?.message);
      removeLocalAssignmentIfNoProgress(uid, resourceId);
      invalidateCache(`swr_user_plan_${uid}`);
      invalidateCache('swr_admin_stats');
      return { status: 'unassigned', offline: true };
    }
  },

  getAdminStats: async (requesterEmail?: string, requesterRole?: string, onUpdate?: (fresh: any) => void) => {
    const key = `swr_admin_stats_${requesterEmail || 'all'}`;
    return swrFetch(
      key,
      async () => {
        return await callApi('get_admin_stats', { requesterEmail, requesterRole });
      },
      {
        fallback: () => computeLocalAdminStats(),
        onUpdate,
        isValid: (data) => Boolean(data)
      }
    );
  },

  bulkAssignRoster: async (adminId: string, wave?: string) => {
    invalidateCache('swr_user_plan');
    invalidateCache('swr_admin_stats');
    try {
      const res = await callApi('bulk_assign_roster', { adminId, wave });
      invalidateCache('swr_user_plan');
      invalidateCache('swr_admin_stats');
      return res;
    } catch (apiError: any) {
      const errMsg = String(apiError?.message || '');
      if (errMsg.includes('SESSION_EXPIRED') || errMsg.includes('FORBIDDEN')) {
        throw apiError;
      }
      console.warn("[googleSheetService] bulk_assign_roster backend action failed or is not deployed. Running client-side bulk assignment fallback...", apiError?.message);
      
      let adminEmail = undefined;
      let adminRole = undefined;
      try {
        const cached = localStorage.getItem('tp_skillence_user_session');
        if (cached) {
          const u = JSON.parse(cached);
          adminEmail = u.email;
          adminRole = u.role;
        }
      } catch (e) {
        console.warn("Failed to parse cached user session:", e);
      }
      
      const users = await googleSheetService.fetchAllUsers(adminEmail, adminRole);
      if (!Array.isArray(users)) {
        throw new Error("Could not fetch user list for fallback bulk assignment");
      }
      
      const targetAgents = users.filter((u: any) => 
        u.role === 'agent' && (!wave || wave === 'all' || u.wave === wave || u.waveNumber === wave)
      );
      
      if (targetAgents.length === 0) {
        return { success: true, count: 0, newAssignments: 0, updatedAssignments: 0, message: "No agents found for wave: " + wave };
      }
      
      const resResponse = await googleSheetService.getAllResources();
      const resources = Array.isArray(resResponse) ? resResponse : [];
      if (resources.length === 0) {
        throw new Error("No resources found to assign");
      }

      const isNetworkFailure =
        apiError?.name === 'AbortError' ||
        errMsg.includes('NETWORK_ERROR') ||
        errMsg.includes('Failed to fetch');

      const completedByAgent = new Map<string, Set<string>>();
      for (const agent of targetAgents) {
        const completed = getCompletedResourceIdsFromLocalOrCache(agent.id);
        if (!isNetworkFailure && !getCached(`swr_user_plan_${agent.id}`)) {
          try {
            const plan = await callApi('get_user_plan', { uid: agent.id, role: 'agent' });
            const planResources: any[] = Array.isArray(plan)
              ? plan
              : Array.isArray(plan?.resources)
                ? plan.resources
                : [];
            for (const r of planResources) {
              if (String(r?.progress?.status || '').toLowerCase() === 'completed') {
                completed.add(String(r.id));
              }
            }
          } catch {
            // Fall back to local/cached progress only
          }
        }
        completedByAgent.set(agent.id, completed);
      }
      
      // Ignore CEFRLevel completely; skip only resources where progress.status === 'completed'
      const assignments: { targetUid: string; resourceId: string }[] = [];
      for (const agent of targetAgents) {
        const completedSet = completedByAgent.get(agent.id) || new Set<string>();
        for (const res of resources) {
          if (completedSet.has(String(res.id))) continue;
          assignments.push({
            targetUid: agent.id,
            resourceId: res.id
          });
        }
      }
      
      console.log(`[googleSheetService] Fallback: Total of ${assignments.length} assignments to process...`);
      
      const chunkSize = 5;
      for (let i = 0; i < assignments.length; i += chunkSize) {
        const chunk = assignments.slice(i, i + chunkSize);
        await Promise.all(
          chunk.map(asg => 
            googleSheetService.assignManualResource(asg.targetUid, asg.resourceId, adminId)
              .catch(e => console.error(`Failed to assign ${asg.resourceId} to ${asg.targetUid}`, e))
          )
        );
      }
      
      invalidateCache('swr_user_plan');
      invalidateCache('swr_admin_stats');
      return { success: true, count: assignments.length, newAssignments: assignments.length, updatedAssignments: 0 };
    }
  },

  unassignWaveRoster: async (wave?: string): Promise<{
    success?: boolean;
    removed?: number;
    preserved?: number;
    unassigned?: number;
    skipped?: number;
    removedCount?: number;
    preservedCount?: number;
    offline?: boolean;
  }> => {
    invalidateCache('swr_user_plan');
    invalidateCache('swr_admin_stats');
    try {
      const res = await callApi('unassign_wave_roster', { wave });
      unassignLocalWaveProgress(wave);
      invalidateCache('swr_user_plan');
      invalidateCache('swr_admin_stats');
      return res;
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw err;
      }
      console.warn("[googleSheetService] unassignWaveRoster remote failed, applied locally:", err?.message);
      const localResult = unassignLocalWaveProgress(wave);
      invalidateCache('swr_user_plan');
      invalidateCache('swr_admin_stats');
      return {
        success: true,
        removed: localResult.removed,
        preserved: localResult.preserved,
        offline: true
      };
    }
  },

  getWeeklyAssignments: async (onUpdate?: (fresh: Record<number, string[]>) => void): Promise<Record<number, string[]>> => {
    return swrFetch<Record<number, string[]>>(
      'swr_weekly_assignments',
      async () => {
        return await callApi('get_weekly_assignments');
      },
      {
        fallback: () => {
          try {
            const stored = localStorage.getItem("local_weekly_assignments");
            return stored ? JSON.parse(stored) : {};
          } catch (parseErr) {
            return {};
          }
        },
        onUpdate,
        isValid: (data) => typeof data === 'object' && data !== null
      }
    );
  },

  getWaveConfigs: async (onUpdate?: (fresh: Record<string, any>) => void) => {
    return swrFetch<Record<string, any>>(
      'swr_wave_configs',
      async () => {
        return await callApi('get_wave_configs');
      },
      {
        fallback: () => {
          try {
            const stored = localStorage.getItem("local_wave_configs");
            return stored ? JSON.parse(stored) : {};
          } catch (parseErr) {
            return {};
          }
        },
        onUpdate,
        isValid: (data) => typeof data === 'object' && data !== null
      }
    );
  },

  setWaveConfig: async (waveNumber: string, goalType: 'default' | 'weekly', goalMinutes: number | null) => {
    invalidateCache('swr_wave_configs');
    try {
      const res = await callApi('set_wave_config', { waveNumber, goalType, goalMinutes });
      invalidateCache('swr_wave_configs');
      return res;
    } catch (e: any) {
      const msg = String(e?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw e;
      }
      console.warn("[googleSheetService] setWaveConfig Web App failed, utilizing localStorage fallback. Error:", e?.message);
      let local: Record<string, any> = {};
      try {
        const stored = localStorage.getItem("local_wave_configs");
        local = stored ? JSON.parse(stored) : {};
      } catch (parseErr) {
        local = {};
      }
      
      if (!local[waveNumber]) {
        local[waveNumber] = {
          defaultGoal: 180,
          currentWeekGoal: null,
          activeGoal: 180
        };
      }
      
      if (goalType === 'default') {
        local[waveNumber].defaultGoal = goalMinutes ?? 180;
      } else {
        local[waveNumber].currentWeekGoal = goalMinutes === null ? null : goalMinutes;
      }
      
      local[waveNumber].activeGoal = local[waveNumber].currentWeekGoal ?? local[waveNumber].defaultGoal ?? 180;
      
      localStorage.setItem("local_wave_configs", JSON.stringify(local));
      invalidateCache('swr_wave_configs');
      return local;
    }
  },

  assignToWeek: async (weekNumber: number, resourceIds: string[], adminId: string, targetWave?: string): Promise<Record<number, string[]>> => {
    invalidateCache('swr_weekly_assignments');
    invalidateCache('swr_user_plan');
    invalidateCache('swr_admin_stats');

    const normalizedWave = String(targetWave || 'All').trim() || 'All';
    const weeklyGoalMinutes = resolveWaveWeeklyGoalMinutes(normalizedWave);

    // Resolve catalog durations (default 15 minutes)
    const catalog = getCached<Resource[]>('swr_all_resources') || getLocalResources();
    const resourceById = new Map<string, Resource>();
    for (const r of catalog) {
      resourceById.set(String(r.id), r);
    }

    // Resolve targeted agents for the wave to skip resources already completed by targeted agents
    const allUsers = getCached<UserProfile[]>('swr_all_users') || getLocalUsers();
    const isAllWaves = normalizedWave.toLowerCase() === 'all';
    const targetAgents = allUsers.filter((u: any) =>
      u?.role === 'agent' &&
      (isAllWaves || String(u.wave || u.waveNumber || '').trim().toLowerCase() === normalizedWave.toLowerCase())
    );
    const completedByAgent = new Map<string, Set<string>>();
    for (const agent of targetAgents) {
      completedByAgent.set(agent.id, getCompletedResourceIdsFromLocalOrCache(agent.id));
    }

    const budgetedResourceIds: string[] = [];
    const seen = new Set<string>();
    let usedMinutes = 0;

    for (const rawId of resourceIds) {
      const resId = String(rawId);
      if (seen.has(resId)) continue;
      seen.add(resId);

      // Skip if every targeted agent already has progress.status === 'completed' for this resource
      if (
        targetAgents.length > 0 &&
        targetAgents.every((agent) => completedByAgent.get(agent.id)?.has(resId))
      ) {
        continue;
      }

      const res = resourceById.get(resId);
      const rawDuration = Number(res?.duration);
      const duration = Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : 15;

      if (usedMinutes + duration <= weeklyGoalMinutes) {
        budgetedResourceIds.push(resId);
        usedMinutes += duration;
      }
    }

    try {
      const res = await callApi('assign_to_week', {
        weekNumber,
        resourceIds: budgetedResourceIds,
        adminId,
        targetWave: normalizedWave,
        weeklyGoalMinutes
      });
      invalidateCache('swr_weekly_assignments');
      invalidateCache('swr_user_plan');
      invalidateCache('swr_admin_stats');
      return res;
    } catch (e: any) {
      const msg = String(e?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw e;
      }
      console.warn("[googleSheetService] assignToWeek Web App failed, utilizing localStorage fallback. Error:", e?.message);
      let local: Record<number, string[]> = {};
      try {
        const stored = localStorage.getItem("local_weekly_assignments");
        local = stored ? JSON.parse(stored) : {};
      } catch (parseErr) {
        local = {};
      }
      local[weekNumber] = budgetedResourceIds;
      localStorage.setItem("local_weekly_assignments", JSON.stringify(local));

      for (const agent of targetAgents) {
        const completedSet = completedByAgent.get(agent.id) || new Set<string>();
        for (const resId of budgetedResourceIds) {
          if (!completedSet.has(resId)) {
            updateLocalAssignment(agent.id, resId, adminId);
          }
        }
      }

      invalidateCache('swr_weekly_assignments');
      invalidateCache('swr_user_plan');
      invalidateCache('swr_admin_stats');
      return local;
    }
  },

  saveTranscript: async (userId: string, transcript: any): Promise<any> => {
    const clientSubmissionId = createClientId('t');
    try {
      return await callApi('save_transcript', { userId, transcript, clientSubmissionId });
    } catch (e: any) {
      const msg = String(e?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw e;
      }
      console.warn("[googleSheetService] saveTranscript Web App failed, utilizing localStorage fallback. Error:", e?.message);
      const key = `local_transcripts_${userId}`;
      let local: any[] = [];
      try {
        local = JSON.parse(localStorage.getItem(key) || "[]");
      } catch (parseErr) {
        local = [];
      }
      const id = 't-' + Date.now();
      const dateString = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      const newEntry = {
        id,
        userId,
        date: dateString,
        topic: transcript.topic || 'General Coaching Session',
        duration: transcript.duration || '5:00',
        overallScore: transcript.overallScore || 'Completed',
        messages: transcript.messages || []
      };
      local.push(newEntry);
      localStorage.setItem(key, JSON.stringify(local));
      return { id };
    }
  },

  getTranscripts: async (userId: string): Promise<any[]> => {
    try {
      return await callApi('get_transcripts', { userId });
    } catch (e: any) {
      console.warn("[googleSheetService] getTranscripts Web App failed, retrieving from localStorage. Error:", e?.message);
      const key = `local_transcripts_${userId}`;
      try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : [];
      } catch (parseErr) {
        return [];
      }
    }
  },

  proxyGemini: (model: string, payload: any): Promise<any> =>
    callApi('proxy_gemini', { model, payload }),

  proxyGeminiRequest: (payload: any): Promise<any> =>
    callApi('proxy_gemini_request', { payload }),

  addSingleUser: async (userData: { name: string; email: string; waveNumber: string; role: 'agent' }): Promise<{
    id?: string;
    name?: string;
    email?: string;
    accessCode?: string;
    waveNumber?: string;
    account?: string;
    existing?: boolean;
  }> => {
    invalidateCache('swr_admin_stats');
    const res = await callApi('addSingleUser', userData);
    invalidateCache('swr_admin_stats');
    return res;
  },

  saveLesson: async (title: string, lessonData: any, id?: string): Promise<{ id: string; title: string }> => {
    invalidateCache('swr_interactive_lessons');
    invalidateCache('swr_all_resources');
    invalidateCache('swr_my_lessons');
    try {
      const payload = id ? { id, title, lessonData } : { title, lessonData };
      const res = await callApi('saveLesson', payload);
      invalidateCache('swr_interactive_lessons');
      invalidateCache('swr_all_resources');
      invalidateCache('swr_my_lessons');
      return res;
    } catch (e: any) {
      const msg = String(e?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw e;
      }
      console.warn("[googleSheetService] saveLesson Web App failed, saving to localStorage fallback:", e?.message);
      const resolvedId = id || ('les_' + Date.now());
      const existing: any[] = JSON.parse(localStorage.getItem('local_interactive_lessons') || '[]');
      const existingIdx = existing.findIndex((item: any) => String(item.id) === String(resolvedId));
      if (existingIdx >= 0) {
        existing[existingIdx] = {
          ...existing[existingIdx],
          id: resolvedId,
          title,
          lessonData: {
            ...lessonData,
            id: resolvedId
          }
        };
      } else {
        existing.unshift({
          id: resolvedId,
          title,
          createdAt: new Date().toISOString(),
          lessonData: {
            ...lessonData,
            id: resolvedId
          }
        });
      }
      localStorage.setItem('local_interactive_lessons', JSON.stringify(existing));
      invalidateCache('swr_interactive_lessons');
      invalidateCache('swr_all_resources');
      invalidateCache('swr_my_lessons');
      return { id: resolvedId, title };
    }
  },

  evaluateLessonAnswers: async (params: {
    lessonTitle: string;
    blocks: LessonBlock[];
    answers: Record<string, string>;
    answerKey?: string;
    evaluationGuidelines?: string;
  }): Promise<LessonEvaluationResult> => {
    const stripHtml = (html: string): string =>
      String(html || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const SMALL_FREE_TEXT_TAG_REGEX = /[\(\[]Entry:\s*Small\s*Free\s*Text[\)\]]/gi;

    // 1. Extract every expected question ID in order across all lesson blocks
    const expectedQuestionIds: string[] = [];
    const seenIds = new Set<string>();
    const addQuestionId = (qId: string) => {
      const cleanId = String(qId || '').trim();
      if (!cleanId) return;
      const lower = cleanId.toLowerCase();
      if (!seenIds.has(lower)) {
        seenIds.add(lower);
        expectedQuestionIds.push(cleanId);
      }
    };

    (params.blocks || []).forEach((block, index) => {
      if (!block) return;
      const baseQuestionId = block.questionId || `q_${index}`;

      if (block.type === 'freetext') {
        addQuestionId(baseQuestionId);
        return;
      }

      if (block.type === 'smallfreetext' || block.type === 'text') {
        const matches = (block.content || '').match(SMALL_FREE_TEXT_TAG_REGEX);
        if (matches && matches.length > 0) {
          for (let tagIdx = 0; tagIdx < matches.length; tagIdx++) {
            const qId = tagIdx === 0 ? baseQuestionId : `${baseQuestionId}_${tagIdx + 1}`;
            addQuestionId(qId);
          }
        } else if (block.type === 'smallfreetext') {
          addQuestionId(baseQuestionId);
        }
      }
    });

    // Build case-insensitive lookup of submitted answers
    const answerByLowerKey = new Map<string, { key: string; value: string }>();
    for (const [k, v] of Object.entries(params.answers || {})) {
      const trimmedVal = String(v || '').trim();
      answerByLowerKey.set(k.toLowerCase(), { key: k, value: trimmedVal });
      if (trimmedVal.length > 0 && !seenIds.has(k.toLowerCase())) {
        addQuestionId(k);
      }
    }

    const totalQuestions = expectedQuestionIds.length;
    const answeredEntries: Array<[string, string]> = [];
    for (const qId of expectedQuestionIds) {
      const found = answerByLowerKey.get(qId.toLowerCase());
      if (found && found.value.length > 0) {
        answeredEntries.push([qId, found.value]);
      }
    }

    if (answeredEntries.length === 0) {
      const emptyPerQuestion: QuestionEvaluation[] = expectedQuestionIds.map((qId) => ({
        questionId: qId,
        verdict: 'incorrect',
        score: 0,
        feedback: 'No answer submitted.'
      }));
      return {
        overallScore: 0,
        summary:
          totalQuestions > 0
            ? `No answers were submitted for evaluation (0 / ${totalQuestions} correct).`
            : 'No answers were submitted for evaluation.',
        perQuestion: emptyPerQuestion,
        evaluatedAt: new Date().toISOString()
      };
    }

    const lessonContext = (params.blocks || [])
      .map((block, idx) => {
        if (block.type === 'text') {
          return `[Text Block ${idx + 1}]: ${stripHtml(block.content || '')}`;
        }
        if (block.type === 'smallfreetext') {
          return `[Question ${block.questionId || `q_${idx}`} - Inline Short Text]: ${stripHtml(block.content || '')}`;
        }
        if (block.type === 'freetext') {
          return `[Question ${block.questionId || `q_${idx}`} - Free Text]: ${block.label || 'Free Text Entry'}`;
        }
        if (block.type === 'audio') {
          return `[Audio Track]: ${block.audioFilename || `Audio ${idx + 1}`}`;
        }
        return '';
      })
      .filter(Boolean)
      .join('\n');

    const submittedAnswersObject: Record<string, string> = {};
    for (const [qId, val] of answeredEntries) {
      submittedAnswersObject[qId] = val;
    }

    const unansweredCount = Math.max(0, totalQuestions - answeredEntries.length);

    const defaultGuidelines =
      'Grade each learner response fairly against the official answer key. Accept valid paraphrases and multiple grammatically correct answers that convey the same meaning. Ignore minor punctuation, capitalization, or contraction differences unless critical to the language point. Use verdict "correct" (85-100), "partial" (40-84), or "incorrect" (0-39). Provide concise, encouraging feedback and a clear sampleAnswer for each evaluated question.';

    const gradingPrompt = [
      'You are an expert English language and corporate training evaluator.',
      'Evaluate ONLY the non-empty learner responses provided below against the Official Answer Key and Evaluation Guidelines.',
      '',
      `LESSON TITLE: ${params.lessonTitle}`,
      `LESSON QUESTION STATS: The learner answered ${answeredEntries.length} out of ${totalQuestions} total questions (${unansweredCount} left blank). Reflect unanswered questions honestly in your summary.`,
      '',
      'LESSON CONTENT & QUESTION PROMPTS:',
      lessonContext || '(No additional lesson context provided)',
      '',
      'OFFICIAL ANSWER KEY:',
      params.answerKey?.trim() || '(No explicit answer key provided; evaluate using lesson context and standard English accuracy.)',
      '',
      'EVALUATION GUIDELINES:',
      params.evaluationGuidelines?.trim() || defaultGuidelines,
      '',
      'LEARNER SUBMITTED ANSWERS (JSON map of questionId -> learner answer):',
      JSON.stringify(submittedAnswersObject, null, 2),
      '',
      'Return ONLY a valid JSON object matching this exact schema (no markdown fences, no extra prose):',
      '{',
      '  "summary": "<2-3 sentence overall evaluation summary>",',
      '  "perQuestion": [',
      '    {',
      '      "questionId": "<exact questionId key from learner answers>",',
      '      "verdict": "correct" | "partial" | "incorrect",',
      '      "score": <integer 0-100>,',
      '      "feedback": "<concise specific feedback for this answer>",',
      '      "sampleAnswer": "<model/correct answer from the answer key>"',
      '    }',
      '  ]',
      '}'
    ].join('\n');

    const evalModels = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'] as const;
    const startIdx = Math.floor(Date.now() / 1000) % evalModels.length;
    const primaryModel = evalModels[startIdx];
    const alternateModel = evalModels[(startIdx + 1) % evalModels.length];
    const attemptSchedule: Array<{ model: string; delayBeforeMs: number }> = [
      { model: primaryModel, delayBeforeMs: 0 },
      { model: alternateModel, delayBeforeMs: 700 },
      { model: primaryModel, delayBeforeMs: 1000 },
      { model: alternateModel, delayBeforeMs: 1200 }
    ];

    const isTransientGeminiError = (err: any): boolean => {
      const msg = String(err?.message || err || '');
      return /\b(503|429|500|502|504)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|INTERNAL|DEADLINE_EXCEEDED|overloaded|high demand|NETWORK_ERROR|Failed to fetch|AbortError|timeout/i.test(
        msg
      );
    };

    const geminiPayload = {
      contents: [{ role: 'user', parts: [{ text: gradingPrompt }] }],
      expectJson: true,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.2
      }
    };

    let rawResponse: any;
    let lastError: any;

    for (let i = 0; i < attemptSchedule.length; i++) {
      const { model, delayBeforeMs } = attemptSchedule[i];
      if (delayBeforeMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayBeforeMs));
      }

      try {
        const resp = await googleSheetService.proxyGemini(model, geminiPayload);
        if (resp && typeof resp === 'object' && resp.error) {
          const errCode = resp.error.code || '';
          const errStatus = resp.error.status || '';
          const errMsg = resp.error.message || JSON.stringify(resp.error);
          throw new Error(`Gemini error ${errCode} ${errStatus}: ${errMsg}`.trim());
        }
        rawResponse = resp;
        lastError = null;
        break;
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || err || '');
        if (
          msg.includes('SESSION_EXPIRED') ||
          msg.includes('FORBIDDEN') ||
          msg.includes('AUTH_FAILED')
        ) {
          throw err;
        }

        const hasMoreAttempts = i < attemptSchedule.length - 1;
        const shouldRetry = hasMoreAttempts && (i === 0 || isTransientGeminiError(err));
        if (!shouldRetry) {
          throw err;
        }

        const nextStep = attemptSchedule[i + 1];
        console.warn(
          `[googleSheetService] evaluateLessonAnswers failed on ${model} (${msg}). Failing over to ${nextStep.model} in ${nextStep.delayBeforeMs}ms...`
        );
      }
    }

    if (lastError && !rawResponse) {
      throw lastError;
    }

    const extractResponseText = (resp: any): string => {
      if (!resp) return '';
      if (typeof resp === 'string') return resp;
      if (resp?.candidates?.[0]?.content?.parts?.[0]?.text) {
        return String(resp.candidates[0].content.parts[0].text);
      }
      if (typeof resp?.text === 'string') return resp.text;
      if (typeof resp?.overallScore === 'number' || Array.isArray(resp?.perQuestion)) {
        return JSON.stringify(resp);
      }
      return '';
    };

    const rawText = extractResponseText(rawResponse).trim();
    if (!rawText) {
      throw new Error('Evaluation service returned an empty response.');
    }

    const cleanedJson = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    let parsed: any;
    try {
      parsed = JSON.parse(cleanedJson);
    } catch {
      const jsonMatch = cleanedJson.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Evaluation service returned invalid JSON.');
      }
      parsed = JSON.parse(jsonMatch[0]);
    }

    const clampScore = (val: any, fallback: number): number => {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(0, Math.min(100, Math.round(n)));
    };

    const normalizeVerdict = (val: any, score: number): 'correct' | 'partial' | 'incorrect' => {
      const v = String(val || '').trim().toLowerCase();
      if (v === 'correct' || v === 'partial' || v === 'incorrect') return v;
      if (score >= 85) return 'correct';
      if (score >= 40) return 'partial';
      return 'incorrect';
    };

    const rawItems: any[] = Array.isArray(parsed?.perQuestion) ? parsed.perQuestion : [];
    const byId = new Map<string, QuestionEvaluation>();

    for (const item of rawItems) {
      const qId = String(item?.questionId || '').trim();
      if (!qId) continue;
      const defaultScore =
        String(item?.verdict || '').toLowerCase() === 'correct'
          ? 100
          : String(item?.verdict || '').toLowerCase() === 'partial'
            ? 60
            : 0;
      const score = clampScore(item?.score, defaultScore);
      const verdict = normalizeVerdict(item?.verdict, score);
      byId.set(qId.toLowerCase(), {
        questionId: qId,
        verdict,
        score,
        feedback: String(item?.feedback || 'Evaluated against the official answer key.'),
        ...(item?.sampleAnswer ? { sampleAnswer: String(item.sampleAnswer) } : {})
      });
    }

    // Build complete perQuestion list covering ALL questions in the lesson (answered + unanswered)
    const perQuestion: QuestionEvaluation[] = expectedQuestionIds.map((qId) => {
      const submitted = answerByLowerKey.get(qId.toLowerCase());
      const hasAnswer = Boolean(submitted && submitted.value.length > 0);
      const matched = byId.get(qId.toLowerCase());

      if (!hasAnswer) {
        return {
          questionId: qId,
          verdict: 'incorrect',
          score: 0,
          feedback: 'No answer submitted.',
          ...(matched?.sampleAnswer ? { sampleAnswer: matched.sampleAnswer } : {})
        };
      }

      if (matched) {
        return { ...matched, questionId: qId };
      }

      return {
        questionId: qId,
        verdict: 'partial',
        score: 50,
        feedback: 'Answer recorded; please review against the lesson answer key.'
      };
    });

    // Deterministic overallScore: strictly correct questions out of TOTAL lesson questions
    const correctCount = perQuestion.filter((q) => q.verdict === 'correct').length;
    const deterministicScore =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    return {
      overallScore: deterministicScore,
      summary: String(
        parsed?.summary ||
          `You answered ${correctCount} of ${totalQuestions} question${totalQuestions === 1 ? '' : 's'} correctly (${deterministicScore}%).`
      ),
      perQuestion,
      evaluatedAt: new Date().toISOString()
    };
  },

  saveAnswers: async (
    userId: string,
    lessonId: string,
    answers: Record<string, string>,
    evaluation?: LessonEvaluationResult
  ): Promise<{ success: boolean; id?: string; message?: string; evaluation?: LessonEvaluationResult }> => {
    const clientSubmissionId = createClientId('sub');
    invalidateCache(`swr_my_lessons_${userId}`);
    invalidateCache(`swr_user_plan_${userId}`);
    invalidateCache('swr_admin_stats');
    try {
      const data = await callApi('saveAnswers', {
        userId,
        lessonId,
        answers,
        clientSubmissionId,
        ...(evaluation ? { evaluation } : {})
      });
      invalidateCache(`swr_my_lessons_${userId}`);
      invalidateCache(`swr_user_plan_${userId}`);
      invalidateCache('swr_admin_stats');
      return {
        success: true,
        id: data?.id || ('ans_' + Date.now()),
        ...(data?.evaluation || evaluation ? { evaluation: data?.evaluation || evaluation } : {})
      };
    } catch (e: any) {
      const msg = String(e?.message || '');
      if (msg.includes('SESSION_EXPIRED') || msg.includes('FORBIDDEN')) {
        throw e;
      }
      console.warn("[googleSheetService] saveAnswers Web App failed:", e?.message);
      try {
        const id = 'ans_' + Date.now();
        const key = `local_freetext_answers_${userId}`;
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        existing.push({
          id,
          userId,
          lessonId,
          submittedAt: new Date().toISOString(),
          answers,
          ...(evaluation ? { evaluation } : {})
        });
        localStorage.setItem(key, JSON.stringify(existing));
        invalidateCache(`swr_my_lessons_${userId}`);
        invalidateCache(`swr_user_plan_${userId}`);
        invalidateCache('swr_admin_stats');
        return {
          success: true,
          id,
          message: "Saved locally",
          ...(evaluation ? { evaluation } : {})
        };
      } catch (fallbackErr: any) {
        return {
          success: false,
          message: e?.message || "Failed to record answers in database."
        };
      }
    }
  },

  getInteractiveLessons: async (): Promise<any[]> => {
    try {
      return await callApi('getInteractiveLessons');
    } catch (e: any) {
      console.warn("[googleSheetService] getInteractiveLessons Web App failed, fetching from localStorage fallback:", e?.message);
      return JSON.parse(localStorage.getItem('local_interactive_lessons') || '[]');
    }
  },

  getFreeTextAnswers: async (lessonId?: string, userId?: string): Promise<any[]> => {
    try {
      return await callApi('getFreeTextAnswers', { lessonId, userId });
    } catch (e: any) {
      console.warn("[googleSheetService] getFreeTextAnswers Web App failed, fetching from localStorage fallback:", e?.message);
      const key = userId ? `local_freetext_answers_${userId}` : 'local_freetext_answers_all';
      return JSON.parse(localStorage.getItem(key) || '[]');
    }
  },

  assignLesson: async (userId: string, lessonId: string, adminId: string): Promise<{ id: string; userId: string; lessonId: string }> => {
    invalidateCache(`swr_my_lessons_${userId}`);
    invalidateCache(`swr_user_plan_${userId}`);
    invalidateCache('swr_admin_stats');
    try {
      const res = await callApi('assignLesson', { userId, lessonId, adminId });
      invalidateCache(`swr_my_lessons_${userId}`);
      invalidateCache(`swr_user_plan_${userId}`);
      invalidateCache('swr_admin_stats');
      return res;
    } catch (e: any) {
      console.warn("[googleSheetService] assignLesson Web App failed, saving to localStorage fallback:", e?.message);
      const id = 'asgn_' + Date.now();
      const existing = JSON.parse(localStorage.getItem('local_manual_assignments') || '[]');
      const newAsgn = { id, userId, lessonId, adminId, assignedAt: new Date().toISOString() };
      existing.push(newAsgn);
      localStorage.setItem('local_manual_assignments', JSON.stringify(existing));
      invalidateCache(`swr_my_lessons_${userId}`);
      invalidateCache(`swr_user_plan_${userId}`);
      invalidateCache('swr_admin_stats');
      return newAsgn;
    }
  },

  batchAssignLessons: async (userIds: string[], lessonIds: string[], adminId: string): Promise<{ count: number; totalRequested: number; usersCount: number; lessonsCount: number }> => {
    userIds.forEach(uId => {
      invalidateCache(`swr_my_lessons_${uId}`);
      invalidateCache(`swr_user_plan_${uId}`);
    });
    invalidateCache('swr_admin_stats');

    try {
      const res = await callApi('batchAssignLessons', { userIds, lessonIds, adminId });
      userIds.forEach(uId => {
        invalidateCache(`swr_my_lessons_${uId}`);
        invalidateCache(`swr_user_plan_${uId}`);
      });
      invalidateCache('swr_admin_stats');
      return res;
    } catch (e: any) {
      console.warn("[googleSheetService] batchAssignLessons Web App failed, saving to localStorage fallback:", e?.message);
      const existing = JSON.parse(localStorage.getItem('local_manual_assignments') || '[]');
      const existingSet = new Set(existing.map((a: any) => `${a.userId}|${a.lessonId}`));
      
      let createdCount = 0;
      const assignedAt = new Date().toISOString();
      
      userIds.forEach(uId => {
        lessonIds.forEach(lId => {
          const key = `${uId}|${lId}`;
          if (!existingSet.has(key)) {
            existingSet.add(key);
            existing.push({
              id: 'asgn_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
              userId: uId,
              lessonId: lId,
              adminId,
              assignedAt
            });
            createdCount++;
          }
        });
      });

      localStorage.setItem('local_manual_assignments', JSON.stringify(existing));
      userIds.forEach(uId => {
        invalidateCache(`swr_my_lessons_${uId}`);
        invalidateCache(`swr_user_plan_${uId}`);
      });
      invalidateCache('swr_admin_stats');
      return {
        count: createdCount,
        totalRequested: userIds.length * lessonIds.length,
        usersCount: userIds.length,
        lessonsCount: lessonIds.length
      };
    }
  },

  getMyLessons: async (userId: string, onUpdate?: (fresh: any[]) => void): Promise<any[]> => {
    const key = `swr_my_lessons_${userId}`;
    return swrFetch<any[]>(
      key,
      async () => {
        const res = await callApi('getMyLessons', { userId });
        if (Array.isArray(res)) return res;
        return [];
      },
      {
        fallback: () => {
          const localAssignments = JSON.parse(localStorage.getItem('local_manual_assignments') || '[]');
          const userLessonIds = localAssignments
            .filter((a: any) => String(a.userId) === String(userId))
            .map((a: any) => String(a.lessonId));
          const allInteractive = JSON.parse(localStorage.getItem('local_interactive_lessons') || '[]');
          if (userLessonIds.length === 0) return [];
          return allInteractive.filter((l: any) => userLessonIds.includes(String(l.id)));
        },
        onUpdate,
        isValid: (data) => Array.isArray(data)
      }
    );
  }
};

