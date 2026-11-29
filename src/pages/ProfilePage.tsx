import { useRef, useState } from 'react';
import { useProgress } from '../store/progress';
import { TITLES, titleFor } from '../lib/elo';
import { MODULES } from '../data/curriculum';
import { BOARD_THEMES } from '../components/Board';
import { saveFile, useCloud } from '../lib/cloud';

export default function ProfilePage() {
  const s = useProgress();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const t = titleFor(s.elo);
  const cloud = useCloud((c) => c.status);

  const exportData = async () => {
    const st = useProgress.getState();
    const data = {
      elo: st.elo, peakElo: st.peakElo, eloHistory: st.eloHistory, ratedGames: st.ratedGames, lessonsDone: st.lessonsDone,
      theoryResults: st.theoryResults, practicalPassed: st.practicalPassed, passedModules: st.passedModules, games: st.games,
      botRecords: st.botRecords, puzzle: st.puzzle, settings: st.settings,
    };
    const ok = await saveFile(`xadrez-progresso-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data));
    if (!ok) setMsg('O download não foi concluído.');
  };

  const importFile = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      setMsg(s.importData(data) ? 'Progresso importado com sucesso!' : 'Arquivo inválido.');
    } catch {
      setMsg('Não consegui ler o arquivo.');
    }
  };

  return (
    <div className="page narrow">
      <h1>⚙️ Perfil e configurações</h1>
      <div className="card">
        <div className="row gap">
          <div className="hero-elo small-hero" style={{ color: t.color }}>{s.elo}</div>
          <div>
            <div><b>{t.name}</b></div>
            <div className="small muted">Recorde {s.peakElo} · {Object.keys(s.passedModules).length}/{MODULES.length} módulos · {s.ratedGames} partidas valendo ELO</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="mt0">Escala de títulos</h3>
        <div className="titles">
          {TITLES.map((x) => (
            <div key={x.min} className={`title-row ${x.min <= s.elo ? 'got' : ''}`}>
              <span className="tag" style={{ background: x.color, color: '#111' }}>{x.short}</span>
              <span>{x.name}</span>
              <span className="muted">{x.min}+</span>
            </div>
          ))}
        </div>
        <p className="small muted">
          Seu ELO sobe ao passar nas provas dos módulos (cada aprovação certifica um novo patamar) e varia nos embates valendo ELO,
          entre o <b>piso</b> (último patamar certificado) e o <b>teto</b> do módulo atual. Os 3000 pontos só chegam com todo o currículo dominado.
        </p>
      </div>

      <div className="card settings">
        <h3 className="mt0">Preferências</h3>
        <label className="set-row">
          <span>Notação dos lances</span>
          <select value={s.settings.notation} onChange={(e) => s.updateSettings({ notation: e.target.value as never })}>
            <option value="pt">Português (R, D, T, B, C)</option>
            <option value="en">Inglês (K, Q, R, B, N)</option>
            <option value="figurine">Figuras (♔ ♕ ♖ ♗ ♘)</option>
          </select>
        </label>
        <label className="set-row">
          <span>Tabuleiro</span>
          <select value={s.settings.boardTheme} onChange={(e) => s.updateSettings({ boardTheme: e.target.value as never })}>
            {Object.keys(BOARD_THEMES).map((k) => (
              <option key={k} value={k}>{k[0].toUpperCase() + k.slice(1)}</option>
            ))}
          </select>
        </label>
        <label className="set-row">
          <span>Profundidade da análise</span>
          <select value={s.settings.analysisDepth} onChange={(e) => s.updateSettings({ analysisDepth: parseInt(e.target.value, 10) })}>
            <option value={10}>10 — rápida</option>
            <option value={13}>13 — normal</option>
            <option value={16}>16 — profunda</option>
            <option value={18}>18 — muito profunda (lenta)</option>
          </select>
        </label>
        <label className="set-row">
          <span>Sons</span>
          <input type="checkbox" checked={s.settings.sound} onChange={(e) => s.updateSettings({ sound: e.target.checked })} />
        </label>
        <label className="set-row">
          <span>Coordenadas no tabuleiro</span>
          <input type="checkbox" checked={s.settings.showCoords} onChange={(e) => s.updateSettings({ showCoords: e.target.checked })} />
        </label>
        <label className="set-row">
          <span>Promover sempre para dama</span>
          <input type="checkbox" checked={s.settings.autoQueen} onChange={(e) => s.updateSettings({ autoQueen: e.target.checked })} />
        </label>
      </div>

      <div className="card">
        <h3 className="mt0">Backup do progresso</h3>
        <p className="small muted">
          {cloud === 'cloud'
            ? '☁️ Seu progresso está salvo na sua conta e sincroniza entre aparelhos.'
            : cloud === 'connecting'
              ? 'Conectando ao armazenamento da sua conta…'
              : cloud === 'error'
                ? 'Não consegui salvar na sua conta agora; o progresso continua salvo neste navegador.'
                : 'Seu progresso fica salvo neste navegador.'}{' '}
          Exporte um arquivo para guardar ou levar para outro aparelho.
        </p>
        <div className="row gap wrap">
          <button className="btn" onClick={exportData}>⬇ Exportar progresso</button>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}>⬆ Importar progresso</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
        </div>
        {msg && <div className="notice mt">{msg}</div>}
      </div>

      <div className="card">
        <h3 className="mt0">Recomeçar do zero</h3>
        {!confirmReset ? (
          <button className="btn danger" onClick={() => setConfirmReset(true)}>Apagar todo o progresso</button>
        ) : (
          <div className="row gap wrap">
            <span>Tem certeza? Isso apaga ELO, provas e partidas.</span>
            <button className="btn danger" onClick={() => { s.resetAll(); setConfirmReset(false); setMsg('Progresso apagado.'); }}>Sim, apagar</button>
            <button className="btn ghost" onClick={() => setConfirmReset(false)}>Cancelar</button>
          </div>
        )}
      </div>

      <div className="card small muted">
        <h3 className="mt0">Créditos</h3>
        <p>Motor: <b>Stockfish 18</b> (WASM, por Stockfish.js — licença GPLv3). Regras: chess.js. Tabuleiro: react-chessboard.</p>
        <p>Nomes de aberturas: base aberta lichess-org/chess-openings (domínio público, CC0). Puzzles gerados e verificados localmente com o Stockfish.</p>
        <p>Precisão por lance segue a fórmula pública de probabilidade de vitória usada pelo Lichess; classificação dos lances segue os limiares de pontos esperados populares em sites de xadrez.</p>
      </div>
    </div>
  );
}
