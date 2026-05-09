const TRANSLATOR_KEY = process.env.EXPO_PUBLIC_AZURE_TRANSLATOR_KEY;
const TRANSLATOR_REGION = process.env.EXPO_PUBLIC_AZURE_TRANSLATOR_REGION;
const TRANSLATOR_ENDPOINT = process.env.EXPO_PUBLIC_AZURE_TRANSLATOR_ENDPOINT || 'https://api.cognitive.microsofttranslator.com';

export async function translateTexts(texts, to = 'en') {
  if (!TRANSLATOR_KEY) {
    throw new Error('Azure Translator key is missing from .env');
  }

  const url = `${TRANSLATOR_ENDPOINT}/translate?api-version=3.0&to=${encodeURIComponent(to)}`;
  const headers = {
    'Content-Type': 'application/json',
    'Ocp-Apim-Subscription-Key': TRANSLATOR_KEY,
  };

  if (TRANSLATOR_REGION) {
    headers['Ocp-Apim-Subscription-Region'] = TRANSLATOR_REGION;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(texts.map((text) => ({ text }))),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Azure Translator request failed with ${response.status}`);
  }

  const data = await response.json();
  return data.map((item, index) => item?.translations?.[0]?.text || texts[index]);
}
