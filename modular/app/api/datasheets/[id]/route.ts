import { p11DatasheetPdf, isP11DatasheetId, P11_DATASHEET_IDS } from '@/lib/server/p11-documents';
export const runtime='nodejs';
export function generateStaticParams(){return P11_DATASHEET_IDS.map(id=>({id}));}
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;if(!isP11DatasheetId(id))return new Response('Not found',{status:404});
  const bytes=await p11DatasheetPdf(id);
  return new Response(Buffer.from(bytes),{headers:{'content-type':'application/pdf','content-disposition':'inline; filename="msai-modular-p11-'+id+'.pdf"','cache-control':'no-store'}});
}
