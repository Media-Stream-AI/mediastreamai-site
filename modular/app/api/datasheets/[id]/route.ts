import { p05DatasheetPdf, isP05DatasheetId, P05_DATASHEET_IDS } from '@/lib/server/p05-documents';
export const runtime='nodejs';
export function generateStaticParams(){return P05_DATASHEET_IDS.map(id=>({id}));}
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;if(!isP05DatasheetId(id))return new Response('Not found',{status:404});
  const bytes=await p05DatasheetPdf(id);
  return new Response(Buffer.from(bytes),{headers:{'content-type':'application/pdf','content-disposition':'inline; filename="msai-modular-p05-'+id+'.pdf"','cache-control':'no-store'}});
}
