import { SYSTEM_PROMPT } from '../prompts/extraction.js';

export async function handleExtract(c) {
  const apiKey = c.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return c.text('ANTHROPIC_API_KEY ni nastavljen', 500);
  }

  const body = await c.req.json();
  const { type, content, context } = body;

  if (!content) {
    return c.text('Manjka vsebina (content)', 400);
  }

  // Build messages for Claude
  const userContent = [];

  if (type === 'image') {
    userContent.push({
      type: 'image',
      source: {
        type: 'base64',
        media_type: 'image/jpeg',
        data: content,
      },
    });
    userContent.push({
      type: 'text',
      text: `Preberi ta ročni zapisek hišnika in ekstrahiraj podatke za ponudbo. Kontekst: ${context || 'foto zapiska'}`,
    });
  } else {
    const contextMap = {
      govor: 'To je transkript glasovnega posnetka hišnika, ki opisuje dela za stranko.',
      email: 'To je email ali SMS sporočilo od stranke, ki opisuje kaj potrebuje.',
    };
    userContent.push({
      type: 'text',
      text: `${contextMap[context] || 'Ekstrahiraj podatke za ponudbo iz spodnjega besedila.'}\n\n---\n${content}`,
    });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2048,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userContent }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('Claude API error:', err);
      return c.text(`Claude API napaka: ${response.status}`, 502);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';

    // Parse JSON from Claude's response
    // Claude might wrap it in ```json ... ``` or return raw JSON
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No JSON found in response:', text);
      return c.text('AI ni vrnil strukturiranih podatkov. Poskusi znova.', 502);
    }

    const extracted = JSON.parse(jsonMatch[0]);

    // Ensure postavke have IDs
    if (extracted.postavke) {
      extracted.postavke = extracted.postavke.map((p, i) => ({
        id: crypto.randomUUID(),
        opis: p.opis || '',
        kolicina: p.kolicina || 1,
        enota: p.enota || 'kos',
        cena_enoto: p.cena_enoto || 0,
        ...p,
      }));
    }

    return c.json(extracted);
  } catch (err) {
    console.error('Extract error:', err);
    return c.text(`Napaka: ${err.message}`, 500);
  }
}
