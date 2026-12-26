import { bases, complementos as todos, contato, horarios, recheios, type Favorito } from './dados';
import { precoDe, reais, volume, type Montagem } from './copo';

export const linkWhatsApp = (mensagem: string) => `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(mensagem)}`;
export const linkMapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(['Pupra Açaí', ...contato.endereco].join(', '))}`;
export const linkInstagram = `https://instagram.com/${contato.instagram}`;
export const linkTelefone = `tel:${contato.telefone.replace(/\D/g, '')}`;

export const linkFavorito = (f: Favorito) => linkWhatsApp(`Oi, Pupra! Quero pedir:\n1 ${f.nome} de 500 ml\nTotal: ${reais(f.preco)}`);

export function linkMontagem(m: Montagem) {
  if (!m.tamanho || !m.base) return undefined;
  const linhas = ['Oi, Pupra! Quero pedir:', `1 açaí de ${volume(m.tamanho)}`, `Base: ${bases[m.base].nome.toLowerCase()}`];
  if (m.recheio.length) linhas.push(`Recheio: ${m.recheio.map((r) => recheios[r].nome.toLowerCase()).join(', ')}`);
  if (m.complementos.length) linhas.push(`Complementos: ${m.complementos.map((c) => todos[c].nome.toLowerCase()).join(', ')}`);
  linhas.push(`Total: ${reais(precoDe(m))}`);
  return linkWhatsApp(linhas.join('\n'));
}

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const;
const hora = (h: number) => `${Math.floor(h) % 24}h${h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''}`;

export const semana = [1, 2, 3, 4, 5, 6, 0].map((dia) => {
  const f = horarios[dia];
  return { dia, nome: DIAS[dia] ?? '', texto: f ? `${hora(f[0])} às ${hora(f[1])}` : 'Fechado' };
});

/** Situação da loja agora, no horário de Brasília. */
export function situacao(agora = new Date()): { aberto: boolean; texto: string; dia: number } {
  const sp = new Date(agora.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const dia = sp.getDay();
  const h = sp.getHours() + sp.getMinutes() / 60;
  const hoje = horarios[dia];
  if (hoje && h >= hoje[0] && h < hoje[1]) return { aberto: true, texto: `Aberto agora, até ${hora(hoje[1])}`, dia };
  if (hoje && h < hoje[0]) return { aberto: false, texto: `Fechado agora, abre hoje às ${hora(hoje[0])}`, dia };
  for (let d = 1; d <= 7; d++) {
    const prox = (dia + d) % 7;
    const f = horarios[prox];
    if (f) return { aberto: false, texto: `Fechado agora, abre ${d === 1 ? 'amanhã' : DIAS[prox]?.toLowerCase()} às ${hora(f[0])}`, dia };
  }
  return { aberto: false, texto: 'Fechado', dia };
}
