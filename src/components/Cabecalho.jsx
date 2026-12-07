import { Link, useNavigate } from 'react-router-dom';
import styles from './Cabecalho.module.css';
import { useTema } from '../hooks/useTema.js';
import {
  MdLightMode,
  MdDarkMode,
  MdDirectionsBus,
  MdLocationOn,
} from 'react-icons/md';
import { useAuth } from '../AuthContext.jsx';

const CLASSES_VARIANTE = {
  publico: styles.cabecalhoPublico,
  usuario: styles.cabecalhoVarianteUsuario,
  admin: styles.cabecalhoAdmin,
};

export function Cabecalho({ variante = 'publico', nomeUsuario }) {
  const { tema, alternarTema } = useTema();
  const { logout } = useAuth(); // confira o nome exportado em AuthContext.jsx
  const navigate = useNavigate();

  const ehEscuro = tema === 'dark';
  const classeVariante = CLASSES_VARIANTE[variante] || '';

  async function handleLogout() {
    if (typeof logout === 'function') {
      await logout();
    }
    navigate('/');
  }

  const botaoTema = (
    <button
      className={styles.mudarTema}
      type="button"
      onClick={alternarTema}
      aria-label={ehEscuro ? 'Ativar modo claro' : 'Ativar modo escuro'}
    >
      {ehEscuro ? <MdLightMode /> : <MdDarkMode />}
    </button>
  );

  return (
    <header className={`${styles.cabecalho} ${classeVariante}`.trim()}>
      <div className={styles.cabecalhoEsquerda}>
        <div className={styles.cabecalhoLogo}>
          <MdDirectionsBus aria-hidden="true" />
        </div>
        <h1 className={styles.cabecalhoTitulo}>Canoas Bus</h1>
      </div>

      <div className={styles.cabecalhoLocalizacao}>
        <MdLocationOn aria-hidden="true" />
        <p>Canoas, RS</p>
      </div>

      {variante === 'publico' && (
        <div className={styles.cabecalhoAcoes}>{botaoTema}</div>
      )}

      {variante === 'usuario' && (
        <nav className={styles.cabecalhoNavegacao} aria-label="Menu do usuário">
          <Link to="/usuario/mapas">Mapas</Link>
          <Link to="/usuario/pontos">Pontos</Link>
          <Link to="/usuario/linhas">Linhas</Link>
          <Link to="/usuario/favoritos">Favoritos</Link>
          {nomeUsuario && (
            <span className={styles.cabecalhoUsuario}>{nomeUsuario}</span>
          )}
          {botaoTema}
          <button
            type="button"
            className={styles.cabecalhoSair}
            onClick={handleLogout}
          >
            Sair
          </button>
        </nav>
      )}

      {variante === 'admin' && (
        <nav className={styles.cabecalhoNavegacao} aria-label="Menu administrativo">
          <span className={styles.cabecalhoBadgeAdmin}>Admin</span>
          <Link to="/admin/cadastroadm">Meu Perfil</Link>
          <Link to="/admin/linhasadm">Gerenciar Linhas</Link>
          <Link to="/admin/pontosadm">Gerenciar Pontos</Link>
          <Link to="/admin/mapasadm">Gerenciar Mapas</Link>
          {botaoTema}
          <button
            type="button"
            className={styles.cabecalhoSair}
            onClick={handleLogout}
          >
            Sair
          </button>
        </nav>
      )}
    </header>
  );
}