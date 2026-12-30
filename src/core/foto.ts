/** Reduce una foto a un JPEG pequeño que cabe en el almacenamiento local. */
export async function reducirFoto(archivo: Blob, lado = 512): Promise<string> {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const corte = Math.min(img.naturalWidth, img.naturalHeight);
    const n = Math.min(lado, corte);
    const cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const c = cv.getContext('2d')!;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, n, n);
    c.drawImage(img, (img.naturalWidth - corte) / 2, (img.naturalHeight - corte) / 2, corte, corte, 0, 0, n, n);
    return cv.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}
