import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const GEMINI_MODEL = 'gemini-2.5-flash';

const LANGUAGE_NAMES = {
  en: 'English',
  si: 'Sinhala (සිංහල)',
  ta: 'Tamil (தமிழ்)',
};

const parseJsonFromResponse = (text) => {
  // Handle markdown code fences: ```json ... ``` or ``` ... ```
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fenceMatch) {
    return JSON.parse(fenceMatch[1]);
  }
  // Handle raw JSON object
  const objectMatch = text.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    return JSON.parse(objectMatch[0]);
  }
  throw new Error('No valid JSON found in response');
};

export const analyzeProduct = async (imageUri, apiKey, language) => {
  // Resize and compress the image before sending to reduce payload size
  const context = ImageManipulator.manipulate(imageUri);
  context.resize({ width: 800 });
  const image = await context.renderAsync();
  const manipResult = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG, base64: true });

  const base64Image = manipResult.base64;
  const languageName = LANGUAGE_NAMES[language] || 'English';

  const prompt = `You are a product identification assistant for a Sri Lankan supermarket scanner app.

Analyze this image carefully and identify any product that is visible.

Respond ONLY with a valid JSON object. All descriptive text fields must be written in ${languageName}.
Product names and brand names can remain in their original language.
For price estimates, use Sri Lankan Rupees (LKR).

Use this exact JSON structure:
{
  "detected": true,
  "name": "Full product name",
  "brand": "Brand or manufacturer name",
  "category": "Category such as Food, Beverage, Personal Care, Household, Snack, Dairy, etc.",
  "description": "A helpful description of the product in ${languageName}",
  "price_estimate": "Estimated price range in LKR based on typical Sri Lankan supermarket prices",
  "ingredients": ["ingredient 1", "ingredient 2"],
  "expiry_date": "Expiry date if visible on the package, or null",
  "weight": "Weight or volume printed on the package, or null",
  "allergens": ["allergen 1", "allergen 2"],
  "nutritional_info": {
    "calories": "value per serving if visible",
    "protein": "value if visible",
    "carbs": "value if visible",
    "fat": "value if visible"
  },
  "barcode": "barcode number if clearly visible, or null",
  "country_of_origin": "Country of origin if visible, or null",
  "additional_info": "Any other useful information about the product in ${languageName}, or null"
}

If NO product is clearly identifiable in the image, respond with:
{"detected": false, "reason": "Brief explanation in ${languageName} of why the product could not be identified"}

Do NOT include any text outside the JSON.`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              inline_data: {
                mime_type: 'image/jpeg',
                data: base64Image,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = errorBody?.error?.message || `HTTP ${response.status}`;
    throw new Error(message);
  }

  const data = await response.json();
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!content) {
    throw new Error('Empty response from API');
  }

  return parseJsonFromResponse(content);
};
