import { type NextRequest } from 'next/server';
import { p05CapacityPdf } from '@/lib/server/p05-documents';
import { RateLimiter, clientIp } from '@/lib/server/ratelimit';
import { z } from 'zod';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const limiter=new RateLimiter(30,10*60*1000);
const schema=z.object({blocks:z.number().int().min(1).max(200)}).strict();
export async function POST(req:NextRequest){
  if(!limiter.hit(clientIp(req.headers)).allowed)return new Response('Too many requests',{status:429});
  let body:unknown;try{body=await req.json();}catch{return new Response('Invalid JSON',{status:400});}
  const parsed=schema.safeParse(body);if(!parsed.success)return Response.json({error:'Invalid P05 configuration'},{status:422});
  const bytes=await p05CapacityPdf(parsed.data.blocks);
  return new Response(Buffer.from(bytes),{headers:{'content-type':'application/pdf','content-disposition':'attachment; filename="msai-modular-p05-capacity.pdf"','cache-control':'no-store'}});
}
