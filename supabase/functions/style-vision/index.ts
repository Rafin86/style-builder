// Style Builder Pro: the AI photo tools (colour palette, outfit rating, tag reading).
// Runs on Supabase Edge Functions so the AI key never ships inside the app.
//
// Deploy:  supabase functions deploy style-vision
// Secret:  supabase secrets set ANTHROPIC_API_KEY=...   (never commit it)
// Only signed-in users can call it (Supabase checks the user's token by default).
import Anthropic from 'npm:@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') });

const HEX = { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' };

const TASKS = {
  palette: {
    prompt:
      'This is a selfie. Read the person\'s skin undertone, hair and eye colour and give the clothing colour palette that suits them, ' +
      'in seasonal colour terms. Give their best white, one accent colour and six to eight swatches with plain names. ' +
      '"why" is one short sentence. Judge only colouring for clothes; say nothing about looks, body, age or ethnicity.',
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'season', 'white', 'accent', 'swatches', 'why'],
      properties: {
        name: { type: 'string' },
        season: { type: 'string' },
        white: HEX,
        accent: HEX,
        swatches: {
          type: 'array',
          items: { type: 'object', additionalProperties: false, required: ['name', 'hex'], properties: { name: { type: 'string' }, hex: HEX } },
        },
        why: { type: 'string' },
      },
    },
  },
  rate: {
    prompt:
      'This is a photo of a man\'s outfit. Rate the outfit (not the person) from 1 to 10 for fit, colour harmony and how put together it looks. ' +
      'Give a one-line headline, up to three things that work, and up to three concrete changes that would take it one step up. Be kind and specific.',
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['score', 'headline', 'works', 'change'],
      properties: {
        score: { type: 'integer' },
        headline: { type: 'string' },
        works: { type: 'array', items: { type: 'string' } },
        change: { type: 'array', items: { type: 'string' } },
      },
    },
  },
  tag: {
    prompt:
      'This is a photo of a clothing label or the garment. Read what the piece is, brand, size, fabric content and care instructions in plain words, ' +
      'and the garment colour with a hex code if the garment shows. Use null for anything you cannot read.',
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['piece', 'brand', 'size', 'fabric', 'care', 'colourName', 'colourHex'],
      properties: {
        piece: { type: 'string' },
        brand: { type: ['string', 'null'] },
        size: { type: ['string', 'null'] },
        fabric: { type: ['string', 'null'] },
        care: { type: 'array', items: { type: 'string' } },
        colourName: { type: ['string', 'null'] },
        colourHex: { type: ['string', 'null'] },
      },
    },
  },
  piece: {
    prompt:
      'This is a photo of one piece of clothing a man owns. Say what it is in plain words and its main colour, with a hex code. ' +
      'Context lists level one staples as "id: name". If the piece is one of them, give that id as itemId, otherwise null. ' +
      'bucket is "keep" if it is a staple in wearable shape, "later" if it is a good piece that is not a staple, ' +
      '"not-right" if it is worn out or hard to style. reason is one short, kind sentence about the piece, never the person. ' +
      'showsPerson is true if any part of a person is visible (face, body, hands).',
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'colourName', 'colourHex', 'itemId', 'bucket', 'reason', 'showsPerson'],
      properties: {
        name: { type: 'string' },
        colourName: { type: ['string', 'null'] },
        colourHex: { type: ['string', 'null'] },
        itemId: { type: ['string', 'null'] },
        bucket: { type: 'string', enum: ['keep', 'not-right', 'later'] },
        reason: { type: 'string' },
        showsPerson: { type: 'boolean' },
      },
    },
  },
} as const;

type Task = keyof typeof TASKS;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  let body: { task?: string; image?: string; mediaType?: string; context?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Bad request' }, 400);
  }
  const task = body.task as Task;
  if (!(task in TASKS) || typeof body.image !== 'string' || body.image.length > 7_000_000) return json({ error: 'Bad request' }, 400);
  const mediaType = body.mediaType === 'image/png' ? 'image/png' : 'image/jpeg';
  const spec = TASKS[task];
  // The piece task sends the staples list, so it gets more room.
  const context = typeof body.context === 'string' ? body.context.slice(0, task === 'piece' ? 2000 : 200) : '';

  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: spec.schema } },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: body.image } },
            { type: 'text', text: context ? `${spec.prompt}\nContext: ${context}` : spec.prompt },
          ],
        },
      ],
    });
    if (response.stop_reason === 'refusal') return json({ error: 'The AI could not help with that photo. Try another one.' }, 422);
    const text = response.content.find((b) => b.type === 'text');
    if (!text || text.type !== 'text') return json({ error: 'Empty answer' }, 502);
    return json({ result: JSON.parse(text.text) });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ error: 'Busy right now. Try again in a minute.' }, 429);
    if (e instanceof Anthropic.APIError) return json({ error: 'The AI service had a problem.' }, 502);
    return json({ error: 'Something went wrong.' }, 500);
  }
});
