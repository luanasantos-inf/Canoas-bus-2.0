import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiMagnifyingGlass } from 'react-icons/hi2';
import { Cabecalho } from '../../components/Cabecalho';
import { Rodape } from '../../components/Rodape';
import { RelatoLotacao } from '../../components/RelatoLotacao';
import { useLotacao } from '../../LotacaoContext.jsx';
import { useAuth } from '../../AuthContext.jsx';
import styles from './LinhasPage.module.css';

const LINHAS_INICIAIS = [
  {
    id: '101',
    numero: '101',
    nome: 'Centro · Unilasalle',
    itinerario: 'Estação Canoas → Av. Victor Barreto → Unilasalle',
  },
  {
    id: '205',
    numero: '205',
    nome: 'Centro · Mathias Velho',
    itinerario: 'Estação Canoas → Unilasalle → Mathias Velho',
  },
];

export function LinhasPage({ linhas = LINHAS_INICIAIS }) {
  const { usuario } = useAuth ? useAuth() : { usuario: null };
  const { registrarRelato, obterResumoLinha } = useLotacao();
  const [busca, setBusca] = useState('');

  const usuarioId = usuario?.id || usuario?.email || 'anonimo';

  const linhasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return linhas;

    return linhas.filter(
      (linha) =>
        linha.numero.toLowerCase().includes(termo) ||
        linha.nome.toLowerCase().includes(termo) ||
        linha.itinerario.toLowerCase().includes(termo)
    );
  }, [linhas, busca]);

  function handleVotar(linhaId, nivel) {
    registrarRelato(linhaId, nivel, usuarioId);
  }

  return (
    <div className={styles.paginaLinhasWrapper}>
      <Cabecalho variante="usuario" />

      <main className={styles.mainLinhas}>
        <aside className={styles.breadcrumbContainer}>
          <nav aria-label="breadcrumb">
            <ol className={styles.breadcrumb}>
              <li>
                <Link to="/dadoscadastro">Meu cadastro</Link>
              </li>
              <li aria-current="page">Linhas</li>
            </ol>
          </nav>
        </aside>

        <div className={styles.conteudoCabecalho}>
          <div>
            <h1 className={styles.dadosTitulo}>Linhas de ônibus</h1>
            <p className={styles.conteudoDescricao}>
              Consulte as linhas, itinerários e informe como está a lotação.
            </p>
          </div>
        </div>

        <div className={styles.barraBusca}>
          <div className={styles.campoBusca}>
            <input
              type="search"
              id="busca"
              placeholder="Buscar nome ou número"
              aria-label="Buscar linha por nome ou número"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <HiMagnifyingGlass size={18} aria-hidden="true" />
          </div>
        </div>

        {linhasFiltradas.length === 0 ? (
          <p className={styles.vazio} id="mensagem-vazia">
            Nenhuma linha encontrada.
          </p>
        ) : (
          <>
            <div className={styles.tabelaCaixa}>
              <table className={styles.tabela}>
                <thead>
                  <tr>
                    <th>NÚMERO</th>
                    <th>NOME</th>
                    <th>ITINERÁRIO</th>
                    <th>LOTAÇÃO</th>
                  </tr>
                </thead>
                <tbody id="tabela-linhas">
                  {linhasFiltradas.map((linha) => {
                    const resumo = obterResumoLinha(linha.id, usuarioId);
                    return (
                      <tr key={linha.id}>
                        <td className={styles.numeroLinha}>{linha.numero}</td>
                        <td className={styles.nomeLinha}>{linha.nome}</td>
                        <td className={styles.itinerarioLinha}>
                          {linha.itinerario}
                        </td>
                        <td className={styles.celulaLotacao}>
                          <RelatoLotacao
                            linhaId={linha.id}
                            resumo={resumo}
                            onVotar={handleVotar}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className={styles.tabelaRodape}>
                <span id="tabela-resumo">
                  Mostrando {linhasFiltradas.length} de {linhas.length} linha(s)
                </span>
                <span>Página 1 de 1</span>
              </div>
            </div>

            <div className={styles.cartoes} id="cartoes-linhas">
              {linhasFiltradas.map((linha) => {
                const resumo = obterResumoLinha(linha.id, usuarioId);
                return (
                  <article key={linha.id} className={styles.cartaoLinha}>
                    <div className={styles.topoCartaoLinha}>
                      <span className={styles.numeroLinha}>{linha.numero}</span>
                      <h2 className={styles.nomeLinha}>{linha.nome}</h2>
                    </div>
                    <p className={styles.itinerarioLinha}>{linha.itinerario}</p>
                    <RelatoLotacao
                      linhaId={linha.id}
                      resumo={resumo}
                      onVotar={handleVotar}
                    />
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>

      <Rodape />
    </div>
  );
}

export default LinhasPage;