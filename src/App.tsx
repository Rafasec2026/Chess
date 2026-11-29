import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
import Learn from './pages/Learn';
import ModulePage from './pages/ModulePage';
import LessonPage from './pages/LessonPage';
import TheoryExam from './pages/TheoryExam';
import PracticalPage from './pages/PracticalPage';
import Arena from './pages/Arena';
import PlayPage from './pages/PlayPage';
import HistoryPage from './pages/HistoryPage';
import AnalysisPage from './pages/AnalysisPage';
import ImportPage from './pages/ImportPage';
import PuzzlesPage from './pages/PuzzlesPage';
import ProfilePage from './pages/ProfilePage';
import EloBadge from './components/EloBadge';

const NAV = [
  { to: '/', label: 'Início', icon: '🏠', end: true },
  { to: '/aprender', label: 'Aprender', icon: '📚' },
  { to: '/embates', label: 'Embates', icon: '⚔️' },
  { to: '/treino', label: 'Treino', icon: '🧩' },
  { to: '/partidas', label: 'Partidas', icon: '📊' },
  { to: '/perfil', label: 'Perfil', icon: '⚙️' },
];

export default function App() {
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-icon">♞</span>
          <span className="brand-name">Escola de Xadrez</span>
        </Link>
        <nav className="topnav">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `topnav-link ${isActive ? 'active' : ''}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <EloBadge />
      </header>
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/aprender" element={<Learn />} />
          <Route path="/modulo/:moduleId" element={<ModulePage />} />
          <Route path="/modulo/:moduleId/aula/:lessonId" element={<LessonPage />} />
          <Route path="/modulo/:moduleId/prova/teorica" element={<TheoryExam />} />
          <Route path="/modulo/:moduleId/prova/pratica/:challengeId" element={<PracticalPage />} />
          <Route path="/embates" element={<Arena />} />
          <Route path="/jogar" element={<PlayPage />} />
          <Route path="/partidas" element={<HistoryPage />} />
          <Route path="/analise/importar" element={<ImportPage />} />
          <Route path="/analise/:gameId" element={<AnalysisPage />} />
          <Route path="/treino" element={<PuzzlesPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <nav className="bottomnav">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `bottomnav-link ${isActive ? 'active' : ''}`}>
            <span className="bn-icon">{n.icon}</span>
            <span className="bn-label">{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
