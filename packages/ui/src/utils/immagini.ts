// src/utils/immagini.ts
//
// Foto ridotte prima dell'invio, come fa WhatsApp: il lato lungo entro un
// massimo e JPEG con una qualità data. Una foto del telefono (3-6 MB) scende
// a qualche centinaio di KB e un documento resta leggibile; sul campo, con
// la rete debole, il caricamento è molto più veloce.
//
// Regole: solo le immagini (un PDF passa com'è); mai ingrandire; lo sfondo
// bianco per le immagini trasparenti (PNG); l'orientamento della foto lo
// applica il browser. Un HEIC (iPhone) che il browser sa leggere diventa
// JPEG, così si apre ovunque. Se il risultato non è più piccolo
// dell'originale, o il browser non riesce a leggere l'immagine, resta
// l'originale: la riduzione non impedisce mai un caricamento.

export interface OpzioniRiduzione {
  /** Lato lungo massimo in pixel */
  latoMassimo: number;
  /** Qualità JPEG, da 0 a 1 */
  qualita: number;
}

/** I tipi che si possono ridurre (il resto passa com'è) */
const RIDUCIBILI = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

const eHeic = (f: File): boolean => /^image\/hei[cf]$/.test(f.type) || /\.hei[cf]$/i.test(f.name);

/** true se il file è un'immagine che riduciImmagine prova a ridurre */
export const immagineRiducibile = (f: File): boolean => RIDUCIBILI.includes(f.type) || eHeic(f);

/** Le dimensioni ridotte: il lato lungo entro il massimo, mai ingrandite (pura) */
export function dimensioniRidotte(larghezza: number, altezza: number, latoMassimo: number): { larghezza: number; altezza: number } {
  const scala = Math.min(1, latoMassimo / Math.max(larghezza, altezza));
  return { larghezza: Math.max(1, Math.round(larghezza * scala)), altezza: Math.max(1, Math.round(altezza * scala)) };
}

/** Il nome con l'estensione .jpg */
const nomeJpg = (nome: string): string => `${nome.replace(/\.[^./\\]+$/, '') || 'foto'}.jpg`;

/** L'immagine letta dal browser (con l'orientamento già applicato) */
async function leggiImmagine(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

const comeBlob = (canvas: HTMLCanvasElement, qualita: number): Promise<Blob | null> =>
  new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', qualita));

/** La foto ridotta, oppure lo stesso file se non è un'immagine o non conviene */
export async function riduciImmagine(file: File, opzioni: OpzioniRiduzione): Promise<File> {
  if (!immagineRiducibile(file) || typeof document === 'undefined') return file;
  // l'indirizzo del file vive fino al disegno (Safari può rileggerlo lì)
  const url = URL.createObjectURL(file);
  try {
    const img = await leggiImmagine(url);
    const { larghezza, altezza } = dimensioniRidotte(img.naturalWidth, img.naturalHeight, opzioni.latoMassimo);
    const canvas = document.createElement('canvas');
    canvas.width = larghezza;
    canvas.height = altezza;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, larghezza, altezza);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, larghezza, altezza);
    const blob = await comeBlob(canvas, Math.min(1, Math.max(0, opzioni.qualita)));
    // un HEIC diventa comunque JPEG (si apre ovunque); il resto solo se pesa meno
    if (!blob || (!eHeic(file) && blob.size >= file.size)) return file;
    return new File([blob], nomeJpg(file.name), { type: 'image/jpeg', lastModified: file.lastModified });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}
