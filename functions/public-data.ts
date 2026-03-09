import { createClient } from "npm:@blinkdotnew/sdk";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type",
};

async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const projectId = Deno.env.get("BLINK_PROJECT_ID");
    const secretKey = Deno.env.get("BLINK_SECRET_KEY");

    if (!projectId || !secretKey) {
      return new Response(
        JSON.stringify({ error: "Missing config" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const blink = createClient({ projectId, secretKey });

    const url = new URL(req.url);
    const type = url.searchParams.get("type") || "storefront";

    if (type === "storefront") {
      const [products, reviews, settings] = await Promise.all([
        blink.db.products.list({ where: { isActive: "1" }, orderBy: { createdAt: "desc" } }),
        blink.db.reviews.list({ where: { isApproved: "1" }, orderBy: { createdAt: "desc" } }),
        blink.db.siteSettings.list({ limit: 1 }),
      ]);
      return new Response(JSON.stringify({ products, reviews, settings }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (type === "product") {
      const productId = url.searchParams.get("productId");
      if (!productId) {
        return new Response(JSON.stringify({ error: "productId required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const reviews = await blink.db.reviews.list({
        where: { productId },
        orderBy: { createdAt: "desc" },
      });
      return new Response(JSON.stringify({ reviews }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (type === "validate-discount") {
      const body = await req.json();
      const { code } = body;
      const codes = await blink.db.discountCodes.list({
        where: { code, isActive: "1" },
      });
      const validCode = codes.find(
        (c: any) => c.code === code && Number(c.isActive) > 0 && (Number(c.usesLeft) === -1 || Number(c.usesLeft) > 0)
      );
      return new Response(JSON.stringify({ code: validCode || null }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (type === "create-order") {
      const body = await req.json();
      const order = await blink.db.orders.create(body);
      return new Response(JSON.stringify({ order }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (type === "create-review") {
      const body = await req.json();
      const review = await blink.db.reviews.create(body);
      return new Response(JSON.stringify({ review }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown type" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: "Internal error", details: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}

Deno.serve(handler);
