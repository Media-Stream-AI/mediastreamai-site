import { datasheetPdf, isDatasheetId, DATASHEET_IDS } from '@/lib/server/documents';

export const runtime = 'nodejs';

export function generateStaticParams() {
  return DATASHEET_IDS.map((id) => ({ id }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isDatasheetId(id)) return new Response('Not found', { status: 404 });
  const bytes = await datasheetPdf(id);
  return new Response(Buffer.from(bytes), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename="msai-modular-${id}-datasheet.pdf"`,
      'cache-control': 'public, max-age=3600',
    },
  });
}
