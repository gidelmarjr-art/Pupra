import { duvidas } from '@/lib/dados';
import { linkWhatsApp } from '@/lib/loja';
import { Entra } from './Movimento';

export function Duvidas() {
  return (
    <section id="duvidas" aria-labelledby="t-duvidas" className="grid grid-cols-[5fr_7fr] gap-margem bg-white px-margem py-secao max-md:grid-cols-1 max-md:gap-10">
      <div className="md:sticky md:top-24 md:self-start">
        <Entra>
          <h2 id="t-duvidas">Antes<br />de pedir</h2>
          <div className="mt-9 flex items-center gap-5">
            <img src="/img/3d-conversa.webp" alt="" loading="lazy" width={247} height={244} className="flutua size-28 object-contain" />
            <div><p className="max-w-60">Faltou alguma resposta? Mande uma mensagem.</p></div>
          </div>
          <a href={linkWhatsApp('Oi, Pupra! Tenho uma dúvida:')} target="_blank" rel="noopener" className="botao mt-7 bg-lima">Perguntar no WhatsApp</a>
        </Entra>
      </div>
      <Entra atraso={0.07}>
        <div className="space-y-2">
          {duvidas.map((d, i) => (
            <details key={d.p} name="duvida" open={i === 0} className="duvida rounded-[24px] bg-lilas transition-colors duration-200 open:bg-lilas2">
              <summary className="flex cursor-pointer items-center justify-between gap-6 rounded-[24px] px-7 py-5 text-lead font-semibold max-md:px-5">
                {d.p}
                <svg viewBox="0 0 24 24" className="mais size-6 shrink-0" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M4 12h16M12 4v16" /></svg>
              </summary>
              <p className="max-w-[60ch] px-7 pb-6 max-md:px-5">{d.r}</p>
            </details>
          ))}
        </div>
      </Entra>
    </section>
  );
}
