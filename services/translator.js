const TRANSLATOR_KEY = process.env.EXPO_PUBLIC_GOOGLE_TRANSLATE_KEY;
const TRANSLATOR_LOCATION = process.env.EXPO_PUBLIC_GOOGLE_TRANSLATE_LOCATION || 'global';
const TRANSLATOR_ENDPOINT = 'https://translation.googleapis.com/language/translate/v2';
const MAX_TEXTS_PER_REQUEST = 80;

function chunkTexts(texts) {
  const chunks = [];
  for (let index = 0; index < texts.length; index += MAX_TEXTS_PER_REQUEST) {
    chunks.push(texts.slice(index, index + MAX_TEXTS_PER_REQUEST));
  }
  return chunks;
}

export async function translateTexts(texts, to = 'en') {
  if (!TRANSLATOR_KEY) {
    throw new Error('Google Cloud Translation key is missing from .env');
  }

  const url = `${TRANSLATOR_ENDPOINT}?key=${encodeURIComponent(TRANSLATOR_KEY)}`;
  const results = [];

  for (const chunk of chunkTexts(texts)) {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Request-Reason': `location:${TRANSLATOR_LOCATION}`,
      },
      body: JSON.stringify({
        q: chunk,
        target: to,
        format: 'text',
      }),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `Google Translate request failed with ${response.status}`);
    }

    const data = await response.json();
    results.push(
      ...chunk.map((text, index) => data?.data?.translations?.[index]?.translatedText || text)
    );
  }

  return results;
}
