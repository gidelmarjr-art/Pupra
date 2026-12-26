'use client';
import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { barreira, barreiraRecheio, precoDe, reais, volume, type Montagem } from '@/lib/copo';
import { baseIds, bases, complemento, complementoIds, grupos, maximoRecheios, precoExtra, recheioIds, recheios, tamanhoIds, tamanhos, type BaseId, type ComplementoId, type RecheioId, type TamanhoId } from '@/lib/dados';
import { linkMontagem } from '@/lib/loja';
import { Copo } from './Copo';

const VAZIA: Montagem = { tamanho: null, base: null, recheio: [], complementos: [] };

export function Montador() {
  const [m, setM] = useState<Montagem>(VAZIA);
  const [aviso, setAviso] = useState('Comece pelo tamanho do copo. Depois é só tocar: cada coisa cai no lugar certo, e tocar de novo tira.');
  const total = precoDe(m);
  const link = linkMontagem(m);
  const t = m.tamanho ? tamanhos[m.tamanho] : null;
  const usados = m.complementos.length;

  // vindo da prateleira de tamanhos, o copo escolhido já chega na bancada
  useEffect(() => {
    const id = tamanhoIds.find((x) => String(x) === new URLSearchParams(location.search).get('tamanho'));
    if (id) { setM((a) => ({ ...a, tamanho: id })); setAviso(`Copo de ${volume(id)} na bancada. Agora a base.`); }
  }, []);

  const falta = (sec: 'tamanho' | 'base', msg: string) => {
    setAviso(msg);
    document.getElementById(`passo-${sec}`)?.scrollIntoView({ block: 'center' });
  };
  const porTamanho = (id: TamanhoId) => {
    const lim = tamanhos[id].limite;
    const sobra = m.complementos.length - lim;
    setM({ ...m, tamanho: id, complementos: m.complementos.slice(0, lim) });
    setAviso(sobra > 0 ? `No copo de ${volume(id)} cabem ${lim} complementos, então os últimos saíram.` : m.base ? `Copo trocado para ${volume(id)}.` : `Copo de ${volume(id)} na bancada. Agora a base.`);
  };
  const porBase = (id: BaseId) => {
    if (!m.tamanho) return falta('tamanho', 'Escolha o tamanho primeiro, para a base ter onde cair.');
    setM({ ...m, base: id });
    setAviso(m.base ? `Base trocada para ${bases[id].nome.toLowerCase()}.` : `${bases[id].nome} no fundo do copo. Cada complemento cai no meio e o açaí cobre. Se parar antes de encher, a gente completa com açaí.`);
  };
  const porRecheio = (id: RecheioId) => {
    if (!m.tamanho) return falta('tamanho', 'Escolha o tamanho do copo primeiro.');
    if (!m.base) return falta('base', 'Escolha a base primeiro: o recheio vai no meio dela.');
    const cheio = barreiraRecheio(m.recheio, id);
    if (cheio) return setAviso(cheio);
    const tem = m.recheio.includes(id);
    setM({ ...m, recheio: tem ? m.recheio.filter((x) => x !== id) : [...m.recheio, id] });
    setAviso(tem ? `${recheios[id].nome} saiu.` : `${recheios[id].nome} no meio do copo.`);
  };
  const por = (id: ComplementoId) => {
    if (!m.tamanho) return falta('tamanho', 'Escolha o tamanho do copo primeiro.');
    if (!m.base) return falta('base', `Escolha a base primeiro, para ${complemento(id).nome.toLowerCase()} ter onde cair.`);
    const cheio = barreira(m, id);
    if (cheio) return setAviso(cheio);
    const tem = m.complementos.includes(id);
    const lista = tem ? m.complementos.filter((x) => x !== id) : [...m.complementos, id];
    setM({ ...m, complementos: lista });
    const restam = tamanhos[m.tamanho].inclusos - lista.length;
    setAviso(tem ? `${complemento(id).nome} saiu.` : restam > 0 ? `${complemento(id).nome} no copo. ${restam === 1 ? 'Falta 1 incluso' : `Faltam ${restam} inclusos`} no preço.` : restam === 0 ? `Copo cheio, com um pouco de tudo por cima. A partir daqui, cada um soma ${reais(precoExtra)}.` : `${complemento(id).nome} por cima, por mais ${reais(precoExtra)}.`);
  };
  const limpar = () => { setM(VAZIA); setAviso('Bancada limpa. Comece pelo tamanho.'); };

  return (
    <main id="conteudo" className="grid grid-cols-2 bg-white max-md:block">
      <section aria-label="Seu açaí" className="sticky top-0 z-10 h-svh overflow-hidden bg-neve max-md:h-[52svh]">
        <p aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[13%] text-center font-titulo leading-none font-black text-neve2 max-md:top-[12%]" style={{ fontSize: 'min(21vw, 34svh)' }}>
          <motion.span key={m.tamanho ?? 0} className="block" initial={{ opacity: 0, transform: 'translateY(14%)' }} animate={{ opacity: 1, transform: 'translateY(0%)' }} transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}>{t ? (m.tamanho === 1000 ? '1 L' : t.rotulo) : ''}</motion.span>
        </p>
        {!m.tamanho && <p className="absolute inset-x-margem top-1/2 -translate-y-2/3 text-center font-titulo text-[clamp(2.25rem,1.2rem+4vw,5rem)] leading-[.92] font-black text-balance uppercase">Tudo começa pelo copo</p>}
        <Copo montagem={m} claro className="absolute inset-x-0 top-20 bottom-36 max-lg:bottom-44 max-md:top-3 max-md:bottom-27" />
        <div className="absolute inset-x-margem bottom-8 z-10 flex items-end justify-between gap-4 max-lg:flex-col max-lg:items-stretch max-lg:gap-3 max-md:bottom-4 max-md:gap-1.5">
          <div className="max-md:flex max-md:items-baseline max-md:justify-between">
            <p className="font-titulo text-[clamp(2.25rem,1.4rem+2.8vw,4.25rem)] leading-none font-black tabular-nums"><motion.span key={total} className="block" initial={{ transform: 'translateY(-18%)' }} animate={{ transform: 'translateY(0%)' }} transition={{ type: 'spring', duration: 0.35, bounce: 0.5 }}>{reais(total)}</motion.span></p>
            <p className="mt-2 text-peq max-md:mt-0">{t ? `${Math.min(usados, t.inclusos)} de ${t.inclusos} inclusos${usados > t.inclusos ? `, mais ${usados - t.inclusos}` : ''}` : 'Nada na bancada'}</p>
          </div>
          <div className="flex items-center justify-between gap-5">
            <button type="button" className="min-h-11 font-semibold underline underline-offset-4 disabled:no-underline disabled:opacity-60" disabled={!m.tamanho} onClick={limpar}>Recomeçar</button>
            <a className="botao botao-1 not-[[href]]:pointer-events-none not-[[href]]:bg-neve2 not-[[href]]:text-tinta/70" href={link} aria-disabled={!link} target="_blank" rel="noopener">Pedir no WhatsApp</a>
          </div>
        </div>
      </section>

      <div className="px-margem pt-24 pb-24 max-md:pt-9">
        <h1 className="text-h2">Monte o seu</h1>
        <p role="status" className="mt-4 min-h-[3em] max-w-lg text-lead max-md:text-base">{aviso}</p>

        <Passo id="tamanho" titulo="Tamanho">
          <ul className="grid grid-cols-4 items-end gap-2 max-lg:grid-cols-2">
            {tamanhoIds.map((id) => (
              <Ficha key={id} ativo={m.tamanho === id} aoClicar={() => porTamanho(id)} nome={volume(id)} detalhe={reais(tamanhos[id].preco)} extra={`${tamanhos[id].inclusos} inclusos`}
                img="copo/copo-tradicional" altura={`${tamanhos[id].escala * 100}%`} />
            ))}
          </ul>
        </Passo>
        <Passo id="base" titulo="Base">
          <ul className={GRADE}>
            {baseIds.map((id) => <Ficha key={id} ativo={m.base === id} aoClicar={() => porBase(id)} nome={bases[id].nome} detalhe={bases[id].preco ? `+ ${reais(bases[id].preco)}` : bases[id].frase} img={`copo/copo-${id}`} />)}
          </ul>
        </Passo>
        <Passo titulo="Recheio do meio" lado={`${m.recheio.length} de ${maximoRecheios}`}>
          <ul className={GRADE}>
            {recheioIds.map((id) => <Ficha key={id} ativo={m.recheio.includes(id)} parada={!!barreiraRecheio(m.recheio, id)} aoClicar={() => porRecheio(id)} nome={recheios[id].nome} detalhe={`+ ${reais(recheios[id].preco)}`} img={`icones/${recheios[id].icone}`} />)}
          </ul>
        </Passo>
        {grupos.map((g) => (
          <Passo key={g.id} titulo={g.nome} lado={`${m.complementos.filter((c) => complemento(c).grupo === g.id).length} de ${g.limite}`}>
            <ul className={GRADE}>
              {complementoIds.filter((id) => complemento(id).grupo === g.id).map((id) => {
                const vez = m.complementos.indexOf(id);
                const pago = t ? (vez >= 0 ? vez >= t.inclusos : usados >= t.inclusos) : false;
                return <Ficha key={id} ativo={vez >= 0} parada={!!barreira(m, id)} aoClicar={() => por(id)} nome={complemento(id).nome} detalhe={pago ? `+ ${reais(precoExtra)}` : 'Incluso'} img={`icones/${id}`} />;
              })}
            </ul>
          </Passo>
        ))}
      </div>
    </main>
  );
}

const GRADE = 'grid grid-cols-[repeat(auto-fill,minmax(136px,1fr))] gap-2 max-md:grid-cols-3 max-[360px]:grid-cols-2';

function Passo({ id, titulo, lado, children }: { id?: string; titulo: string; lado?: string; children: ReactNode }) {
  return (
    <section {...(id ? { id: `passo-${id}` } : {})} aria-label={titulo} className="mt-11 scroll-mt-[56svh] md:scroll-mt-28">
      <div className="mb-3.5 flex items-baseline justify-between gap-4"><h2 className="text-h3">{titulo}</h2>{lado && <p className="tabular-nums">{lado}</p>}</div>
      {children}
    </section>
  );
}

function Ficha({ ativo, parada = false, aoClicar, nome, detalhe, extra, img, altura = '100%' }: { ativo: boolean; parada?: boolean; aoClicar: () => void; nome: string; detalhe: string; extra?: string; img: string; altura?: string }) {
  return (
    <li>
      <button type="button" aria-pressed={ativo} aria-disabled={parada} onClick={aoClicar}
        className={`group flex size-full flex-col rounded-[22px] p-3.5 text-left transition-[background-color,box-shadow,transform] duration-200 ease-saida active:scale-[.96] aria-disabled:cursor-not-allowed max-md:p-2.5 ${ativo ? 'bg-white ring-2 ring-acai' : 'bg-neve hover:bg-neve2'}`}>
        <span className="mb-2.5 flex h-24 w-full items-end justify-center max-md:h-18">
          <img src={`/img/${img}.webp`} alt="" loading="lazy" style={{ height: altura }} className={`w-full object-contain transition-[transform,opacity] duration-300 ease-saida group-hover:-translate-y-1 group-hover:-rotate-6 group-hover:scale-108 ${ativo ? 'scale-108 -rotate-6' : ''} ${parada ? 'opacity-35' : ''}`} />
        </span>
        <strong className="leading-tight font-semibold max-md:text-peq">{nome}</strong>
        <span className="mt-0.5 text-peq max-md:text-[.8125rem]">{detalhe}</span>
        {extra && <span className="text-peq max-md:text-[.8125rem]">{extra}</span>}
      </button>
    </li>
  );
}
