import styles from './MapasAdm.module.css';
import {Cabecalho} from '../../components/Cabecalho';
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../AuthContext.jsx";

export function MapasAdm({ nomeUsuario = "Administrador" }) {
  const { logout } = useAuth ? useAuth() : { logout: null };
  const navigate = useNavigate();

  const mapaContainerRef = useRef(null);
  const mapaInstanciaRef = useRef(null);

  const [busca, setBusca] = useState("");
  const [menuAberto, setMenuAberto] = useState(false);
  const [pontoSelecionado, setPontoSelecionado] = useState(null);

  useEffect(() => {
    document.title = "Mapa Administrativo · Canoas Bus";
  }, []);

  useEffect(() => {
    if (!mapaContainerRef.current || mapaInstanciaRef.current) return;

    if (window.L) {
      const mapa = window.L.map(mapaContainerRef.current).setView(
        [-29.9178, -51.1836],
        13
      );

      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(mapa);

      mapaInstanciaRef.current = mapa;
    }

    return () => {
      if (mapaInstanciaRef.current) {
        mapaInstanciaRef.current.remove();
        mapaInstanciaRef.current = null;
      }
    };
  }, []);

  async function handleLogout() {
    if (typeof logout === "function") {
      await logout();
    }
    navigate("/");
  }

  return (
   <div className={styles.paginaMapasAdmWrapper}>
       <Cabecalho variante="admin"/>
      
      <main className={styles.mapaArea}>
        <div
          id="mapa"
          ref={mapaContainerRef}
          className={styles.mapaCanvas}
          aria-label="Mapa de Canoas"
        />

        <section className={styles.mapaBusca} aria-labelledby="titulo-busca">
          <h2 id="titulo-busca">Para onde vamos?</h2>
          <p>Explore os pontos de Canoas.</p>

          <label htmlFor="busca-mapa">Buscar ponto ou linha</label>
          <input
            id="busca-mapa"
            type="search"
            placeholder="Buscar ponto ou linha"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </section>

        <section
          id="detalhes-ponto"
          className={styles.mapaDetalhes}
          aria-labelledby="nome-ponto"
          hidden={!pontoSelecionado}
        >
          <button
            id="fechar-detalhes"
            type="button"
            onClick={() => setPontoSelecionado(null)}
          >
            Fechar
          </button>

          <p>Ponto de ônibus</p>
          <h2 id="nome-ponto">{pontoSelecionado?.nome || ""}</h2>
          <p id="endereco-ponto">{pontoSelecionado?.endereco || ""}</p>
          <p id="linhas-ponto">{pontoSelecionado?.linhas || ""}</p>
        </section>
      </main>
    </div>
  );
}

export default MapasAdm;