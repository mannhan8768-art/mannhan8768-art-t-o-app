import * as pdfParseModule from 'pdf-parse';
import mammoth from 'mammoth';

const pdfParse: typeof pdfParseModule = (pdfParseModule as any).default || pdfParseModule;

export async function parseFileText(buffer: Buffer, originalFilename: string, mimeType: string): Promise<string> {
  const ext = originalFilename.split('.').pop()?.toLowerCase() || '';

  try {
    if (ext === 'pdf' || mimeType.includes('pdf')) {
      const parseFn = (pdfParse as any).default || pdfParse;
      const parsed = await parseFn(buffer);
      return parsed.text?.trim() || 'No readable text content extracted from PDF.';
    }

    if (ext === 'docx' || ext === 'doc' || mimeType.includes('word')) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value?.trim() || 'No readable text content extracted from DOCX.';
    }

    if (ext === 'txt' || ext === 'md' || ext === 'json' || ext === 'csv' || mimeType.includes('text')) {
      return buffer.toString('utf-8').trim();
    }

    // Default fallback try UTF-8 string conversion
    const text = buffer.toString('utf-8').replace(/[^\x20-\x7E\n\r\t]/g, '');
    return text.length > 20 ? text : `[File uploaded: ${originalFilename}. Text preview unavailable or binary file.]`;
  } catch (err) {
    console.error('File parsing error:', err);
    return `[Text Extraction Note: Could not parse text from file ${originalFilename}. Error: ${err instanceof Error ? err.message : String(err)}]`;
  }
}
