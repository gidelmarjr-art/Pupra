/** Onde cada imagem vai parar em public/img/, pelo começo do nome: 'icone-kiwi' -> icones/kiwi.webp. O resto é parte do copo animado. */
const PASTAS = { icone: 'icones', foto: 'fotos', fav: 'favoritos', p: 'pecas', '3d': '3d' };
export function destino(nome) {
  const [tipo] = nome.split('-', 1);
  return `public/img/${PASTAS[tipo] ? `${PASTAS[tipo]}/${nome.slice(tipo.length + 1)}` : `copo/${nome}`}.webp`;
}
