// Sincronização do progresso com a conta do usuário quando o app roda como Artifact no claude.ai
// (capabilities `db` + `user`). Fora do claude.ai, o progresso fica apenas no navegador (localStorage).
import { create } from 'zustand';
import { useProgress, type GameRecord, type ProgressState } from '../store/progress';

export type CloudStatus = 'local' | 'connecting' | 'cloud' | 'error';
export const useCloud = create<{ status: CloudStatus }>(() => ({ status: 'local' }));
const setStatus = (status: CloudStatus) => useCloud.setState({ status });

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

const LOCAL_TS_KEY = 'xadrez-escola-sync-ts';
function readLocalTs(): number {
  try {
    return parseInt(localStorage.getItem(LOCAL_TS_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}
function writeLocalTs(t: number) {
  try {
    localStorage.setItem(LOCAL_TS_KEY, String(t));
  } catch {
    /* sem armazenamento local */
  }
}

/** Tudo do estado salvo, menos as partidas (que vão em documentos separados). */
function coreState(s: ProgressState) {
  return {
    elo: s.elo,
    peakElo: s.peakElo,
    eloHistory: s.eloHistory,
    ratedGames: s.ratedGames,
    lessonsDone: s.lessonsDone,
    theoryResults: s.theoryResults,
    practicalPassed: s.practicalPassed,
    passedModules: s.passedModules,
    botRecords: s.botRecords,
    puzzle: s.puzzle,
    settings: s.settings,
  };
}

const gameSig = (g: GameRecord) => `${g.id}:${g.analysis ? 1 : 0}`;

let started = false;

export async function startCloudSync() {
  if (started) return;
  started = true;
  const claude = (window as Any).claude;
  if (!claude?.use) return; // fora do claude.ai
  setStatus('connecting');
  let db: Any = null;
  let user: Any = null;
  try {
    [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  } catch {
    /* indisponível */
  }
  const uid: string | null = user ? await user.id().catch(() => null) : null;
  if (!db || !uid) {
    setStatus('local');
    return;
  }
  const progRef = db.doc(`data/users/${uid}/progress`);
  const gamesCol = progRef.collection('games');
  const synced = new Map<string, string>(); // id -> assinatura já gravada
  let applying = false;

  try {
    const [snap, gsnap] = await Promise.all([progRef.get(), gamesCol.get()]);
    const remoteGames: GameRecord[] = gsnap.docs.map((d: Any) => d.data()?.game).filter(Boolean);
    for (const g of remoteGames) synced.set(g.id, gameSig(g));
    const remote = snap.exists ? (snap.data() as Any) : null;
    const localTs = readLocalTs();
    if (remote && (remote.savedAt ?? 0) >= localTs) {
      applying = true;
      useProgress.setState({ ...remote.state, games: [...remoteGames].sort((a, b) => b.date - a.date).slice(0, 150) });
      applying = false;
      writeLocalTs(remote.savedAt ?? Date.now());
    } else if (localTs > 0) {
      await save();
    }
    setStatus('cloud');
  } catch {
    setStatus('error');
    return;
  }

  // Grava (uma escrita por vez) após uma pausa nas mudanças.
  let timer: number | undefined;
  let saving = false;
  let again = false;
  async function save() {
    if (saving) {
      again = true;
      return;
    }
    saving = true;
    try {
      const s = useProgress.getState();
      const savedAt = Date.now();
      await progRef.set({ savedAt, state: coreState(s) });
      const ids = new Set(s.games.map((g) => g.id));
      for (const g of s.games) {
        if (synced.get(g.id) === gameSig(g)) continue;
        await gamesCol.doc(g.id).set({ game: JSON.parse(JSON.stringify(g)) });
        synced.set(g.id, gameSig(g));
      }
      for (const id of [...synced.keys()]) {
        if (ids.has(id)) continue;
        await gamesCol.doc(id).delete();
        synced.delete(id);
      }
      writeLocalTs(savedAt);
      setStatus('cloud');
    } catch {
      setStatus('error');
    } finally {
      saving = false;
      if (again) {
        again = false;
        save();
      }
    }
  }

  useProgress.subscribe((s, prev) => {
    if (applying) return;
    if (coreState(s) === coreState(prev) && s.games === prev.games) return;
    writeLocalTs(Date.now());
    window.clearTimeout(timer);
    timer = window.setTimeout(save, 1500);
  });
}

/** Oferece um arquivo para download: usa a capability `downloads` no claude.ai, ou um link comum. */
export async function saveFile(filename: string, text: string, mime = 'application/json'): Promise<boolean> {
  const claude = (window as Any).claude;
  if (claude?.use) {
    try {
      const dl = await claude.use('downloads');
      if (dl) {
        await dl.save({ filename, data: new Blob([text], { type: mime }) });
        return true;
      }
    } catch {
      return false;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return true;
}
