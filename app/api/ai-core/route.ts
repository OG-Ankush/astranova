import { generateText } from 'ai';
import { gateway } from '@ai-sdk/gateway';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const SEARCH_SOURCES = ['site:nasa.gov', 'site:esa.int', 'site:isro.gov.in', 'site:minorplanetcenter.net'];

interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

function decodeHtml(value: string) {
  return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

function searchPublicWeb(query: string): Promise<SearchResult[]> {
  const searchQuery = `${query} astronomy space ${SEARCH_SOURCES.join(' OR ')}`;
  return fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(searchQuery)}`, {
    headers: { 'User-Agent': 'AstraNOVA/1.0 scientific research interface' },
    next: { revalidate: 300 },
  })
    .then((response) => response.text())
    .then(async (html) => {
      const results: SearchResult[] = [];
      const pattern = /<a rel="nofollow" class="result__a" href="([^"]+)"[^>]*>(.*?)<\/a>[\s\S]*?<a class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
      for (const match of html.matchAll(pattern)) {
        const url = decodeHtml(match[1]);
        const title = decodeHtml(match[2].replace(/<[^>]+>/g, '').trim());
        const snippet = decodeHtml(match[3].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
        if (!url.startsWith('http') || !title || !snippet) continue;
        results.push({ title, url, snippet, source: new URL(url).hostname.replace(/^www\./, '') });
        if (results.length === 6) break;
      }
      if (results.length) return results;

      const wikiResponse = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=5&namespace=0&format=json`, {
        headers: { 'User-Agent': 'AstraNOVA/1.0 scientific research interface' },
        next: { revalidate: 300 },
      });
      const wiki = (await wikiResponse.json()) as [string, string[], string[], string[]];
      return wiki[1].map((title, index) => ({
        title,
        url: wiki[3][index],
        snippet: wiki[2][index] || `Public encyclopedia entry for ${title}.`,
        source: 'wikipedia.org',
      }));
    })
    .catch(() => []);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const query = typeof body.query === 'string' ? body.query.trim().slice(0, 500) : '';
    const mode = body.mode === 'detailed' ? 'detailed' : 'simple';
    if (!query) return NextResponse.json({ error: 'Ask a space question to begin.' }, { status: 400 });

    const sources = await searchPublicWeb(query);
    const sourceContext = sources.length
      ? sources.map((source, index) => `[${index + 1}] ${source.title}\nURL: ${source.url}\nSource: ${source.source}\nEvidence: ${source.snippet}`).join('\n\n')
      : 'No live search results were available. Clearly state that limitation and answer only from established general knowledge.';

    try {
      const { text } = await generateText({
        model: gateway('openai/gpt-oss-120b'),
        system: `You are NOVA, AstraNOVA's careful astronomy intelligence. Answer space, astrophysics, astronomy, mission, and sci-fi hypothesis questions.
Use the supplied live search evidence when it is relevant. Never invent a citation, date, measurement, or source. Clearly label consensus facts versus hypotheses. ${mode === 'simple' ? 'Use beginner-friendly language and one vivid everyday analogy when useful.' : 'Use scientific precision, equations in plain text when needed, physical constants, orbital mechanics parameters, and technical terminology.'}
End with a compact line exactly in this style when sources exist: SOURCES: [1] [2]. Do not include markdown links; the interface renders clickable source badges from the source list.

LIVE SEARCH EVIDENCE:\n${sourceContext}`,
        prompt: query,
        temperature: 0.2,
      });
      return NextResponse.json({ text, sources });
    } catch {
      const evidence = sources.length
        ? sources.map((source, index) => `${source.snippet} [${index + 1}]`).join(' ')
        : 'The live public search returned no extractable results for this query.';
      const text = `Here is the latest public research I could retrieve for “${query}”:\n\n${evidence}\n\nThis response is grounded directly in the retrieved public source excerpts. The generative synthesis layer is temporarily unavailable, so I have not added claims beyond that evidence.${sources.length ? `\n\nSOURCES: ${sources.map((_, index) => `[${index + 1}]`).join(' ')}` : ''}`;
      return NextResponse.json({ text, sources, fallback: true });
    }
  } catch {
    return NextResponse.json({ error: 'NOVA could not reach the live research layer. Please try again.' }, { status: 502 });
  }
}
