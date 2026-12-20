import { crc32, deflateSync } from 'node:zlib';

const bloque = (tipo: string, datos: Buffer): Buffer => {
  const contenido = Buffer.concat([Buffer.from(tipo, 'latin1'), datos]);
  const largo = Buffer.alloc(4);
  const suma = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  suma.writeUInt32BE(crc32(contenido));
  return Buffer.concat([largo, contenido, suma]);
};

/** PNG de un color, para probar la subida de fotos sin guardar imágenes en el repositorio. */
export function crearPng(ancho: number, alto: number, color: [number, number, number] = [169, 132, 106]): Buffer {
  const cabecera = Buffer.alloc(13);
  cabecera.writeUInt32BE(ancho, 0);
  cabecera.writeUInt32BE(alto, 4);
  cabecera.set([8, 2, 0, 0, 0], 8); // 8 bits por canal, RGB
  const fila = Buffer.concat([Buffer.from([0]), Buffer.concat(Array.from({ length: ancho }, () => Buffer.from(color)))]);
  const pixeles = deflateSync(Buffer.concat(Array.from({ length: alto }, () => fila)));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), bloque('IHDR', cabecera), bloque('IDAT', pixeles), bloque('IEND', Buffer.alloc(0))]);
}
