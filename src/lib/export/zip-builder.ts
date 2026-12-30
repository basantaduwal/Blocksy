import JSZip from 'jszip';
import type { WebsiteSchema } from '@/src/types/website';
import { buildExportSlug, generateExportFiles } from './site-generator';

function populateZip(schema: WebsiteSchema): { zip: JSZip; filename: string } {
  const slug = buildExportSlug(schema.site.name);
  const files = generateExportFiles(schema);
  const zip = new JSZip();
  const root = zip.folder(slug);

  if (root) {
    for (const [relativePath, content] of Object.entries(files)) {
      root.file(relativePath, content);
    }
  }

  return {
    zip,
    filename: `${slug}-site.zip`,
  };
}

export async function buildWebsiteZipBuffer(
  schema: WebsiteSchema
): Promise<{ buffer: Uint8Array; filename: string }> {
  const { zip, filename } = populateZip(schema);
  const buffer = await zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  return { buffer, filename };
}

export async function buildWebsiteZipBlob(
  schema: WebsiteSchema
): Promise<{ blob: Blob; filename: string }> {
  const { zip, filename } = populateZip(schema);
  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  return { blob, filename };
}
