import { allowRequest, tooManyRequests } from "@/lib/rateLimit";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseRecipeFromUrl } from "@/lib/parseRecipeFromUrl";
import { isSafePublicUrl } from "@/lib/ssrfGuard";
import { httpUrl, sanitizeRecipeInput } from "@/lib/userRecipeInput";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Parse + validate the URL
  let body: { url?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const rawUrl = typeof body.url === "string" ? body.url.trim() : "";
  if (!rawUrl) return NextResponse.json({ error: "missing_url" }, { status: 400 });

  let target: URL;
  try {
    target = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
  } catch {
    return NextResponse.json({ error: "invalid_url" }, { status: 400 });
  }
  // Jeder Import ruft eine fremde Website ab (und schon die Prüfung darunter
  // löst den Namen auf): höchstens 30 je Stunde und Konto.
  if (!allowRequest("import", user.id, 30, 60 * 60_000)) return tooManyRequests();

  // SSRF guard: resolves the hostname and rejects private/internal targets
  // (also catches decimal/hex IP forms and DNS records pointing inward).
  if (!(await isSafePublicUrl(target))) {
    return NextResponse.json({ error: "invalid_url" }, { status: 400 });
  }

  // Fetch + parse
  const recipe = await parseRecipeFromUrl(target.toString());
  if (!recipe) {
    return NextResponse.json({ error: "parse_failed" }, { status: 422 });
  }

  // Was eine fremde Seite liefert, geht durch denselben Filter wie die Eingabe
  // im Editor: Längen und Anzahl begrenzt, Bildadresse nur http(s), Zeiten und
  // Portionen im erlaubten Bereich (13.12.2026). Vorher konnte eine präparierte
  // Seite Megabytes oder eine javascript:-Bildadresse in die Zeile schreiben.
  const clean = sanitizeRecipeInput({
    title: recipe.title,
    description: recipe.description,
    image_url: recipe.image,
    ingredients: recipe.ingredients,
    instructions: recipe.instructions,
    prep_time: recipe.prepTime,
    cook_time: recipe.cookTime,
    servings: recipe.servings ?? 2,
    tags: recipe.tags,
  });
  if (!clean.title) {
    return NextResponse.json({ error: "parse_failed" }, { status: 422 });
  }
  const sourceName = recipe.sourceName ? recipe.sourceName.trim().slice(0, 200) || null : null;

  // Store as the user's own recipe — PRIVATE by default, with source attribution.
  const { data, error } = await supabase
    .from("user_recipes")
    .insert({
      user_id: user.id,
      title: clean.title,
      description: clean.description,
      image_url: clean.image_url,
      image_position: "50% 50%",
      ingredients: clean.ingredients, // [{ name, amount, unit }]
      instructions: clean.instructions, // [{ step, text }]
      prep_time: clean.prep_time,
      cook_time: clean.cook_time,
      servings: clean.servings ?? 2,
      tags: clean.tags,
      source_url: httpUrl(recipe.sourceUrl) ?? target.toString(),
      source_name: sourceName,
      source_type: "imported",
      status: "draft",
      is_public: false,
    })
    .select("id")
    .single();

  if (error) {
    console.error("import-recipe: Speichern fehlgeschlagen:", error.message);
    return NextResponse.json({ error: "save_failed" }, { status: 500 });
  }

  return NextResponse.json(
    {
      id: `user_${data.id}`,
      recipe: {
        id: data.id,
        title: clean.title,
        image: clean.image_url,
        sourceName,
        ingredientCount: clean.ingredients.length,
        stepCount: clean.instructions.length,
      },
    },
    { status: 201 }
  );
}
