export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Payments temporarily unavailable" }, { status: 503 });
    }
    // Preserve the existing API version; credentials are injected at runtime only.
    const stripe = new Stripe(apiKey, {
      apiVersion: "2023-10-16" as Stripe.LatestApiVersion,
    });
    const { priceId } = await req.json();

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/success`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/pricing`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout request failed");
    return NextResponse.json({ error: "Stripe error" }, { status: 500 });
  }
}
