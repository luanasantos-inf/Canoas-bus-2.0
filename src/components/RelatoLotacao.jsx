import { useState } from 'react';
import styles from './RelatoLotacao.module.css';

const OPCOES = [
  { chave: 'baixa', texto: 'Baixa' },
  { chave: 'media', texto: 'Média' },
  { chave: 'alta', texto: 'Alta' },
];

export function RelatoLotacao({ linhaId, resumo, onVotar }) {
  const [confirmado, setConfirmado] = useState(false);

  function handleVoto(nivel) {
    onVotar(linhaId, nivel);
    setConfirmado(true);
    setTimeout(() => setConfirmado(false), 3000);
  }

  return (
    <div className={styles.caixaLotacao}>
      <div className={styles.statusAtual}>
        <span
          className={`${styles.indicador} ${
            resumo?.nivel ? styles[resumo.nivel] : styles.neutro
          }`}
          aria-hidden="true"
        />
        <span className={styles.rotuloStatus}>
          {resumo?.rotulo || 'Sem relatos recentes'}
        </span>
        {resumo?.totalRelatos > 0 && (
          <span className={styles.metaStatus}>
            · {resumo.totalRelatos} relato(s) (há {resumo.minutosUltimoRelato} min)
          </span>
        )}
      </div>

      <div
        className={styles.grupoBotoes}
        role="group"
        aria-label="Informar lotação atual"
      >
        <span className={styles.pergunta}>Como está agora?</span>
        {OPCOES.map((opcao) => {
          const selecionado = resumo?.nivelVotadoPeloUsuario === opcao.chave;
          return (
            <button
              key={opcao.chave}
              type="button"
              aria-pressed={selecionado}
              className={`${styles.botaoVoto} ${styles[`btn_${opcao.chave}`]} ${
                selecionado ? styles.selecionado : ''
              }`.trim()}
              onClick={() => handleVoto(opcao.chave)}
            >
              {opcao.texto}
            </button>
          );
        })}
        {confirmado && (
          <span className={styles.feedback} role="status">
            Relato salvo!
          </span>
        )}
      </div>
    </div>
  );
}