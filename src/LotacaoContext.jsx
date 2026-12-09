import { createContext, useContext, useEffect, useState } from 'react';

const LotacaoContext = createContext(null);

const CHAVE_STORAGE = 'canoas_bus_relatos_lotacao';
const JANELA_VALIDADE_MS = 30 * 60 * 1000; 
const COOLDOWN_VOTO_MS = 15 * 60 * 1000; 

const ROTULOS = {
  baixa: 'Lotação baixa',
  media: 'Lotação média',
  alta: 'Lotação alta',
};

export function LotacaoProvider({ children }) {
  const [relatos, setRelatos] = useState(() => {
    try {
      const salvo = localStorage.getItem(CHAVE_STORAGE);
      return salvo ? JSON.parse(salvo) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(relatos));
  }, [relatos]);


  useEffect(() => {
    const intervalo = setInterval(() => {
      const agora = Date.now();
      setRelatos((prev) =>
        prev.filter((item) => agora - item.criadoEm <= JANELA_VALIDADE_MS)
      );
    }, 60 * 1000);

    return () => clearInterval(intervalo);
  }, []);

  function registrarRelato(linhaId, nivel, usuarioId = 'anonimo') {
    const agora = Date.now();

    setRelatos((prev) => {
      const filtrados = prev.filter((item) => {
        const aindaValido = agora - item.criadoEm <= JANELA_VALIDADE_MS;
        const mesmoUsuarioMesmaLinha =
          String(item.linhaId) === String(linhaId) &&
          item.usuarioId === usuarioId &&
          agora - item.criadoEm <= COOLDOWN_VOTO_MS;

        return aindaValido && !mesmoUsuarioMesmaLinha;
      });

      return [
        ...filtrados,
        {
          id: `${linhaId}-${agora}`,
          linhaId: String(linhaId),
          nivel,
          usuarioId,
          criadoEm: agora,
        },
      ];
    });
  }

  function obterResumoLinha(linhaId, usuarioId = null) {
    const agora = Date.now();
    const recentes = relatos
      .filter(
        (item) =>
          String(item.linhaId) === String(linhaId) &&
          agora - item.criadoEm <= JANELA_VALIDADE_MS
      )
      .sort((a, b) => b.criadoEm - a.criadoEm);

    const votoUsuario = usuarioId
      ? recentes.find(
          (item) =>
            item.usuarioId === usuarioId &&
            agora - item.criadoEm <= COOLDOWN_VOTO_MS
        )
      : null;

    if (recentes.length === 0) {
      return {
        nivel: null,
        rotulo: 'Sem relatos recentes',
        totalRelatos: 0,
        minutosUltimoRelato: null,
        nivelVotadoPeloUsuario: null,
      };
    }

    const contagem = { baixa: 0, media: 0, alta: 0 };
    recentes.forEach((r) => {
      if (contagem[r.nivel] !== undefined) contagem[r.nivel] += 1;
    });

    const nivelVencedor = ['baixa', 'media', 'alta'].reduce((melhor, atual) => {
      if (contagem[atual] > contagem[melhor]) return atual;
      return melhor;
    }, recentes[0].nivel);

    const minutosUltimoRelato = Math.max(
      1,
      Math.round((agora - recentes[0].criadoEm) / 60000)
    );

    return {
      nivel: nivelVencedor,
      rotulo: ROTULOS[nivelVencedor],
      totalRelatos: recentes.length,
      minutosUltimoRelato,
      nivelVotadoPeloUsuario: votoUsuario?.nivel || null,
    };
  }

  return (
    <LotacaoContext.Provider value={{ registrarRelato, obterResumoLinha }}>
      {children}
    </LotacaoContext.Provider>
  );
}

export function useLotacao() {
  const contexto = useContext(LotacaoContext);
  if (!contexto) {
    throw new Error('useLotacao deve ser usado dentro de um LotacaoProvider');
  }
  return contexto;
}