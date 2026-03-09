import { createClient } from "npm:@blinkdotnew/sdk";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type, x-action",
  "Access-Control-Max-Age": "86400", // Cache preflight for 24h
};

// Simple in-memory cache for public data (reset on function cold start)
const cache = new Map<string, { data: unknown; expires: number }>();
const CACHE_TTL = 60 * 1000; // 1 minute

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (entry && entry.expires > Date.now()) {
    return entry.data as T;
  }
  cache.delete(key);
  return null;
}

function setCached<T>(key: string, data: T, ttl = CACHE_TTL): void {
  cache.set(key, { data, expires: Date.now() + ttl });
}

function invalidateCache(pattern: string): void {
  for (const key of cache.keys()) {
    if (key.includes(pattern)) {
      cache.delete(key);
    }
  }
}

async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const projectId = Deno.env.get("BLINK_PROJECT_ID");
    const secretKey = Deno.env.get("BLINK_SECRET_KEY");

    if (!projectId || !secretKey) {
      return new Response(
        JSON.stringify({ error: "Missing server config" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const blink = createClient({ projectId, secretKey });

    const url = new URL(req.url);
    const action = req.headers.get("x-action") || url.searchParams.get("action") || "load";

    // ── GET: load public store data (with caching) ──────────────────────────────────
    if (req.method === "GET" && action === "load") {
      const cached = getCached("public-data");
      if (cached) {
        return new Response(JSON.stringify(cached), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json", "X-Cache": "HIT" },
        });
      }

      const [products, reviews, discountCodes, settingsArr] = await Promise.all([
        blink.db.products.list({ where: { isActive: "1" }, orderBy: { createdAt: "desc" } }),
        blink.db.productReviews.list({ orderBy: { createdAt: "desc" } }),
        blink.db.discountCodes.list({ where: { isActive: "1" } }),
        blink.db.siteSettings.list({ limit: 1 }),
      ]);

      const settings = (settingsArr as unknown[])[0] || null;
      const data = { products, reviews, discountCodes, settings };
      
      setCached("public-data", data);

      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json", "X-Cache": "MISS" },
      });
    }

    // ── GET: load admin data (with caching) ─────────────────────────────────────────
    if (req.method === "GET" && action === "admin-load") {
      const cached = getCached("admin-data");
      if (cached) {
        return new Response(JSON.stringify(cached), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json", "X-Cache": "HIT" },
        });
      }

      const [products, orders, discountCodes, admins, reviews, settingsArr] = await Promise.all([
        blink.db.products.list({ orderBy: { createdAt: "desc" } }),
        blink.db.orders.list({ orderBy: { createdAt: "desc" } }),
        blink.db.discountCodes.list({ orderBy: { createdAt: "desc" } }),
        blink.db.admins.list(),
        blink.db.productReviews.list({ orderBy: { createdAt: "desc" } }),
        blink.db.siteSettings.list({ limit: 1 }),
      ]);

      const settings = (settingsArr as unknown[])[0] || null;
      const data = { products, orders, discountCodes, admins, reviews, settings };
      
      setCached("admin-data", data, 30 * 1000); // Cache for 30 seconds

      return new Response(
        JSON.stringify(data),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json", "X-Cache": "MISS" } }
      );
    }

    // ── POST: write operations ───────────────────────────────────────────────
    if (req.method === "POST") {
      const body = await req.json();
      const { action, table, operation, data, id } = body;

      if (!action) {
        return new Response(
          JSON.stringify({ error: "Missing action" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // ── Validate Discount Code ─────────────────────────────────────────────
      if (action === "validateCode") {
        const { code } = data;
        const codes = await blink.db.discountCodes.list({ where: { code: code.toUpperCase() } }) as {
          code: string; discountPercent: number; isActive: string; usesLeft: number
        }[];
        const validCode = codes[0];

        if (!validCode) {
          return new Response(
            JSON.stringify({ valid: false, error: "invalid" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (validCode.isActive !== "1") {
          return new Response(
            JSON.stringify({ valid: false, error: "inactive" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (validCode.usesLeft !== -1 && validCode.usesLeft <= 0) {
          return new Response(
            JSON.stringify({ valid: false, error: "exhausted" }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        return new Response(
          JSON.stringify({ valid: true, discountPercent: validCode.discountPercent }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // ── Create Order ────────────────────────────────────────────────────────
      if (action === "createOrder") {
        // Add timestamp and ID
        const orderData = {
          ...data,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        
        const result = await blink.db.orders.create(orderData);
        
        // Invalidate caches
        invalidateCache("admin");
        
        return new Response(
          JSON.stringify({ result: true, order: result }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // ── Create Review ───────────────────────────────────────────────────────
      if (action === "createReview") {
        const reviewData = {
          ...data,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        
        const result = await blink.db.productReviews.create(reviewData);
        
        // Invalidate caches
        invalidateCache("public");
        invalidateCache("admin");
        
        return new Response(
          JSON.stringify({ result: true, review: result }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // ── Admin Login ─────────────────────────────────────────────────────────
      if (action === "adminLogin") {
        const { username, password } = data;
        const admins = await blink.db.admins.list({ where: { username } }) as {
          username: string; password: string; id: string; isSuperAdmin: string; permissions: string
        }[];
        
        const admin = admins.find(a => a.username === username && a.password === password);
        
        if (admin) {
          // Return admin without password
          const { password: _, ...adminSafe } = admin;
          return new Response(
            JSON.stringify({ result: adminSafe }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        
        return new Response(
          JSON.stringify({ result: null }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // ── Generic CRUD Operations ─────────────────────────────────────────────
      if (operation && table) {
        // Get table reference
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const db = (blink.db as any)[table];
        if (!db) {
          return new Response(
            JSON.stringify({ error: `Unknown table: ${table}` }),
            { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        let result;
        switch (operation) {
          case "create":
            result = await db.create(data);
            invalidateCache(table);
            break;
          case "update":
            result = await db.update(id, data);
            invalidateCache(table);
            break;
          case "delete":
            result = await db.delete(id);
            invalidateCache(table);
            break;
          case "list":
            result = await db.list(body.where ? { where: body.where } : {});
            break;
          case "get":
            result = await db.get(id);
            break;
          default:
            return new Response(
              JSON.stringify({ error: `Unknown operation: ${operation}` }),
              { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        return new Response(
          JSON.stringify({ result }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: "Invalid request" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Not found" }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Handler error:", error);
    return new Response(
      JSON.stringify({ error: String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
}

Deno.serve(handler);
