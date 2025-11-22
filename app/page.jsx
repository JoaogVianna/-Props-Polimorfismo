'use client';
import React, { useEffect, useState } from 'react';
import Card from './Components/Card';
import styles from './Home.module.css';

/* ====== CLASSES (POO) ====== */
// Cada método acao(turno) retorna uma lista de "eventos" que o componente aplica.
// Isso evita dependências diretas das functions de estado dentro das classes.

class Personagem {
  constructor({ nome, tipo, hp = 100, maxHp = 100, ataque = 15, imagem = '' }) {
    this.nome = nome;
    this.tipo = tipo; // 'NPC' | 'Inimigo'
    this.hp = hp;
    this.maxHp = maxHp;
    this.ataque = ataque;
    this.imagem = imagem;
  }

  // padrão: nenhum evento
  acao(turno) {
    return [];
  }

  receberDano(valor) {
    this.hp = Math.max(0, this.hp - valor);
  }

  curar(valor) {
    this.hp = Math.min(this.maxHp, this.hp + valor);
  }
}

class NPC extends Personagem {
  constructor(opts) {
    super(opts);
    this.aldeao = opts.aldeao || false;
  }

  acao(turno) {
    // NPC padrão cura o jogador (retorna evento do tipo heal-player)
    const cura = Math.floor(Math.random() * 12) + 8; // 8..19
    const eventos = [{ type: 'heal-player', amount: cura, source: this.nome }];

    // Aldeão: regen auto a cada 2 turnos (turno par)
    if (this.aldeao && turno % 2 === 0) {
      eventos.push({ type: 'self-heal', amount: 10, source: this.nome });
    }
    return eventos;
  }
}

class Inimigo extends Personagem {
  acao(turno) {
    // ataca o jogador com dano variável; pode crit
    const base =
      Math.floor(Math.random() * (this.ataque * 0.5)) +
      Math.floor(this.ataque * 0.75);
    let dano = Math.max(1, base);
    const crit = Math.random() < 0.1; // 10% crit
    if (crit) dano *= 2;
    return [{ type: 'attack-player', amount: dano, crit, source: this.nome }];
  }
}

/* ====== COMPONENTE PRINCIPAL ====== */

export default function Page() {
  const [turno, setTurno] = useState(0);
  const [logs, setLogs] = useState([]);
  const [player, setPlayer] = useState({ hp: 100, maxHp: 100 });
  const [personagens, setPersonagens] = useState([]);

  // inicializa personagens uma vez
  useEffect(() => {
    setPersonagens([
      new NPC({
        nome: 'Aldeão',
        tipo: 'NPC',
        hp: 80,
        maxHp: 100,
        imagem: '/aldeao.png',
        aldeao: true,
      }),
      new NPC({
        nome: 'Ferreiro',
        tipo: 'NPC',
        hp: 90,
        maxHp: 100,
        imagem: '/FERREIRO.jpg',
      }),
      new Inimigo({
        nome: 'Goblin',
        tipo: 'Inimigo',
        hp: 60,
        maxHp: 60,
        ataque: 16,
        imagem: '/globin.png',
      }),
      new Inimigo({
        nome: 'Orc',
        tipo: 'Inimigo',
        hp: 120,
        maxHp: 120,
        ataque: 24,
        imagem: '/orc.avif',
      }),
    ]);
  }, []);

  function log(msg) {
    setLogs((l) => [msg, ...l].slice(0, 50));
  }

  // aplica eventos gerados pela chamada de acao()
  function aplicarEventos(eventos) {
    eventos.forEach((e) => {
      if (e.type === 'heal-player') {
        setPlayer((p) => {
          const novoHp = Math.min(p.maxHp, p.hp + e.amount);
          log(
            `${e.source} curou o jogador em ${e.amount} (HP: ${novoHp}/${p.maxHp})`
          );
          return { ...p, hp: novoHp };
        });
      }
      if (e.type === 'self-heal') {
        // encontrar personagem de mesmo nome e curar
        setPersonagens((prev) =>
          prev.map((pc) => {
            if (pc.nome === e.source) {
              pc.curar(e.amount);
              log(
                `🌿 ${pc.nome} regenerou +${e.amount} (HP: ${pc.hp}/${pc.maxHp})`
              );
            }
            return pc;
          })
        );
      }
      if (e.type === 'attack-player') {
        
        const esquiva = Math.random() < 0.15; 
        const bloqueio = !esquiva && Math.random() < 0.2; 
        let danoFinal = e.amount;
        if (esquiva) {
          log(`✨ Jogador esquivou do ataque de ${e.source}!`);
          danoFinal = 0;
        } else if (bloqueio) {
          danoFinal = Math.floor(danoFinal / 2);
          log(
            `🛡️ Jogador bloqueou parte do dano de ${e.source} (-${Math.floor(
              e.amount / 2
            )})`
          );
        }
        if (e.crit) log(`💥 CRÍTICO por ${e.source}!`);
        if (danoFinal > 0) {
          setPlayer((p) => {
            const novo = Math.max(0, p.hp - danoFinal);
            log(
              `➡️ ${e.source} causou ${danoFinal} ao jogador (HP: ${novo}/${p.maxHp})`
            );
            if (novo === 0) log('💀 JOGADOR FOI DERROTADO.');
            return { ...p, hp: novo };
          });
        }
      }
    });
  }

  function handleCardClick(index) {
    setTurno((t) => {
      const novoTurno = t + 1;
      const p = personagens[index];
      if (!p) return novoTurno;
      const eventos = p.acao(novoTurno);
      aplicarEventos(eventos);

  
      setPersonagens((prev) => prev.filter((pc) => pc.hp > 0));

     
      return novoTurno;
    });
  }

 
  function playerAttack() {
    const alvoIdx = personagens.findIndex((p) => p.tipo !== 'NPC');
    if (alvoIdx === -1) {
      log('Nenhum inimigo para atacar.');
      return;
    }
    setTurno((t) => {
      const novoTurno = t + 1;
      const alvo = personagens[alvoIdx];

      
      const crit = Math.random() < 0.1;
      const danoBase = 20;
      let dano = crit ? danoBase * 2 : danoBase;
      alvo.receberDano(dano);
      log(
        `${crit ? '🔥 CRÍTICO! ' : ''}Jogador atacou ${
          alvo.nome
        } por ${dano} (HP alvo: ${alvo.hp}/${alvo.maxHp})`
      );

      // remover mortos
      setPersonagens((prev) => prev.filter((pc) => pc.hp > 0));

      return novoTurno;
    });
  }

  function finalizarTurno() {
    setTurno((t) => {
      const novo = t + 1;
      log(`--- Finalizando turno ${novo} ---`);

      // aplicar passivos: cada NPC age passivamente (cura + aldeao regen)
      personagens.forEach((p) => {
        if (p instanceof NPC) {
          const eventos = p.acao(novo);
          aplicarEventos(eventos);
        }
      });

      // remover mortos
      setPersonagens((prev) => prev.filter((pc) => pc.hp > 0));
      return novo;
    });
  }

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1>RPG Simples — POO + Props + .map()</h1>
        <p>
          Turno: {turno} • Player: {player.hp}/{player.maxHp}
        </p>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button onClick={playerAttack} className={styles.btn}>
            Atacar (Jogador)
          </button>
          <button onClick={finalizarTurno} className={styles.btn}>
            Finalizar Turno
          </button>
        </div>
      </header>

      <section className={styles.grid}>
        {personagens.map((p, i) => (
          <Card
            key={p.nome + i}
            titulo={p.nome}
            subtitulo={`${p.tipo} • HP ${p.hp}/${p.maxHp}`}
            imagem={p.imagem}
            hpPercent={(p.hp / p.maxHp) * 100}
            onAcao={() => handleCardClick(i)}
          />
        ))}
      </section>

      <section className={styles.logs}>
        <h3>Logs</h3>
        <ul>
          {logs.length === 0 ? (
            <li>Nenhuma ação ainda.</li>
          ) : (
            logs.map((l, i) => <li key={i}>{l}</li>)
          )}
        </ul>
      </section>
    </main>
  );
}
