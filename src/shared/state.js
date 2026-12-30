import { ADMIN_EMAIL } from './firebase.js';

function _lsGet(key) { try { return localStorage.getItem(key); } catch { return null; } }

export const state = {
  user: null,
  authResolved: false,
  theme: 'light',
  view: 'subjects', // 'subjects' | 'topics' | 'leaderboard' | 'quiz' | 'admin'
  subjects: [],
  topicMetas: [],
  topicDataCache: {},
  leaderboard: [],
  leaderboardMyEntry: null,
  leaderboardError: '',
  leaderboardFetchedAt: 0,
  leaderboardLoading: false,
  lifetimeAnswered: 0,
  lifetimeCorrect: 0,
  answersSinceSync: 0,
  lastLeaderboardSyncAt: 0,
  activeSubjectId: null,
  activeTopicId: null,
  pendingTopicId: null,
  progressByTopic: {},
  activeCats: new Set(['all']),
  order: [],
  optionOrders: {},
  authMode: 'login',
  timerSecondsLeft: 0,
  timerDeadlineAt: 0,
  timerInterval: null,
  loading: true,
  adminTab: 'subjects'
};

export function isAdmin() {
  return Boolean(state.user && state.user.email && state.user.emailVerified !== false && state.user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

export const STUDYPREP_API = 'https://studyprep-api.vercel.app';

export const FALLBACK_UNI_CONFIG = {
  faculties: [
    { code: 'CEN', name: 'Computer Engineering', sort_order: 1 },
    { code: 'CYB', name: 'Cybersecurity', sort_order: 2 },
    { code: 'ECO', name: 'Economics', sort_order: 3 },
    { code: 'INS', name: 'Information Security', sort_order: 4 },
    { code: 'LAW', name: 'Law', sort_order: 5 },
    { code: 'MNG', name: 'Management', sort_order: 6 },
    { code: 'SWE', name: 'Software Engineering', sort_order: 7 }
  ],
  cohorts: [{ year_code: 26, label: '1-kurs (2026 qabul)', course_num: 1 }],
  groups: [
    ...[101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,201,202,203,204,205].map(n => ({ code: 'CYB26-'+n, faculty_code: 'CYB', cohort_year: 26, group_num: String(n) })),
    ...[101,102,103,104,105,201,202].map(n => ({ code: 'CEN26-'+n, faculty_code: 'CEN', cohort_year: 26, group_num: String(n) })),
    ...[101,102,103,104,105,201].map(n => ({ code: 'ECO26-'+n, faculty_code: 'ECO', cohort_year: 26, group_num: String(n) })),
    ...[101,102].map(n => ({ code: 'INS26-'+n, faculty_code: 'INS', cohort_year: 26, group_num: String(n) })),
    ...[101,102,103,104,105,106,107,108,109,201,202,203].map(n => ({ code: 'LAW26-'+n, faculty_code: 'LAW', cohort_year: 26, group_num: String(n) })),
    ...[101,102,103,104,105,201].map(n => ({ code: 'MNG26-'+n, faculty_code: 'MNG', cohort_year: 26, group_num: String(n) })),
    ...[101,102,103,104,201].map(n => ({ code: 'SWE26-'+n, faculty_code: 'SWE', cohort_year: 26, group_num: String(n) }))
  ]
};

export const sp2 = {
  config: FALLBACK_UNI_CONFIG,
  profile: (() => { try { return JSON.parse(_lsGet('studyprep_profile_v2_cache') || 'null'); } catch { return null; } })(),
  subjSemester: Number(_lsGet('studyprep_subj_sem') || 1),
  subjScope: _lsGet('studyprep_subj_scope') || 'mine',
  lbTab: 'users',       // users | groups | faculties
  lbPeriod: 'weekly',   // weekly | overall
  lbSub: 'group',       // for users: group|faculty|global ; for groups: faculty|global
  lbMetric: 'total',    // total | avg
  rankings: null,
  myRanks: null,
  rankingsAt: 0,
  onbFaculty: null,
  onbGroup: null,
  quickModeTopicId: null,
  quickQuestionIds: null,
  sprintSession: null
};

export const announcementsState = {
  cache: [],
  fetchedAt: 0
};

// Unified module registry — clean cross-pillar calls without circular imports
export const app = {};
