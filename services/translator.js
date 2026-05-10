const TRANSLATOR_KEY = process.env.EXPO_PUBLIC_GOOGLE_TRANSLATE_KEY;
const TRANSLATOR_LOCATION = process.env.EXPO_PUBLIC_GOOGLE_TRANSLATE_LOCATION || 'global';
const TRANSLATOR_ENDPOINT = 'https://translation.googleapis.com/language/translate/v2';

export async function translateTexts(texts, to = 'en') {
  if (!TRANSLATOR_KEY) {
    throw new Error('Google Cloud Translation key is missing from .env');
  }

  const url = `${TRANSLATOR_ENDPOINT}?key=${encodeURIComponent(TRANSLATOR_KEY)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Request-Reason': `location:${TRANSLATOR_LOCATION}`,
    },
    body: JSON.stringify({
      q: texts,
      target: to,
      format: 'text',
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Google Translate request failed with ${response.status}`);
  }

  const data = await response.json();
  return texts.map((text, index) => data?.data?.translations?.[index]?.translatedText || text);
}
