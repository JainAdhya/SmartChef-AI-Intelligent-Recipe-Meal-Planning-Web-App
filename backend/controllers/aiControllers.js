const axios = require('axios');
const asyncHandler = require("express-async-handler");

// 🔥 Robust AI Caller (Ollama Unified Matrix)
const callAI = async (systemPrompt, userPrompt, jsonMode = false) => {
  try {
    const response = await axios.post('http://127.0.0.1:11434/api/chat', {
      model: 'llama3',
      messages: [
        {
          role: 'system',
          content: `${systemPrompt}
          
STRICT RULES:
- Return ONLY valid JSON.
- NO markdown wrappers (do NOT use \`\`\`json).
- ALL values must be properly quoted strings or plain numbers — NEVER combine them (e.g. use "quantity": 250, "unit": "g" NOT "quantity": 250g).
- Escape all double quotes inside strings properly.
- Do NOT include trailing commas.
- Do NOT include any conversational text.`
        },
        { role: 'user', content: userPrompt },
      ],
      stream: false,
      options: jsonMode ? { format: 'json' } : undefined,
    });

    const content = response.data?.message?.content;
    if (!content) throw new Error("Empty response from Ollama");

    if (jsonMode) {
      try {
        let jsonString = content
          .replace(/```json/gi, '')
          .replace(/```/gi, '')
          .trim();

        // Isolate the outermost JSON object
        const firstBrace = jsonString.indexOf('{');
        const lastBrace  = jsonString.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1) {
          jsonString = jsonString.substring(firstBrace, lastBrace + 1);
        }

        // ✅ FIX 1: Remove trailing commas before } or ]
        jsonString = jsonString.replace(/,\s*([}\]])/g, '$1');

        // ✅ FIX 2: Quote unquoted values like 250g → "250g"
        // Matches: "key": 123abc  →  "key": "123abc"
        jsonString = jsonString.replace(
          /(":\s*)([0-9]+[a-zA-Z][a-zA-Z0-9]*)/g,
          '$1"$2"'
        );

        return JSON.parse(jsonString);

      } catch (parseError) {
        console.error("❌ RAW AI OUTPUT (JSON PARSE FAILED):\n", content);
        throw new Error("AI generated invalid JSON. Please retry.");
      }
    }

    return content;

  } catch (err) {
    console.error("Ollama implementation channel error:", err.message);
    throw err;
  }
};


// 🔥 Safe JSON parser for the older endpoints
const safeJSON = (res, result) => {
  try {
    // If result is already an object (which callAI now guarantees), don't parse it again
    const parsed = typeof result === 'string' ? JSON.parse(result) : result;
    return res.json(parsed);
  } catch (e) {
    console.log("Invalid JSON from AI:", result);
    return res.status(500).json({ error: "Invalid JSON from AI", raw: result });
  }
};


// ==============================
// 🍳 1. Suggest Recipes
// ==============================
const suggestFromIngredients = asyncHandler(async (req, res) => {
  const { ingredients, dietary = 'all', servings = 2, note } = req.body;

  if (!ingredients?.length) {
    return res.status(400).json({ error: 'Please provide at least one ingredient.' });
  }

  try {
    const system = `You are SmartChef AI, an expert culinary assistant.`;

    const prompt = `I have these ingredients: ${ingredients.join(', ')}.
    Dietary preference: ${dietary}. Servings needed: ${servings}. Note: ${note}
    
    Suggest 3 recipes.

    Return JSON: { 
      "recipes": [{ 
        "title": "string",
        "description": "string",
        "missingIngredients": ["string"],
        "cookingTime": 0,
        "difficulty": "easy",
        "ingredients": [{"name":"string","quantity":0,"unit":"string"}],
        "steps": [{"stepNumber":1,"instruction":"string"}],
        "tips": "string"
      }] 
    }`;

    // Result is guaranteed to be a valid JavaScript object here
    const resultObj = await callAI(system, prompt, true);
    return res.status(200).json(resultObj);

  } catch (err) {
    res.status(500).json({ error: 'AI service error: ' + err.message });
  }
});


// ==============================
// 🗓️ 2. Meal Plan
// ==============================
const generateMealPlan = asyncHandler(async (req, res) => {
  const { planType = 'weekly', dietary = 'all', preferences = [], allergies = [], note } = req.body;

  try {
    const days = planType === 'weekly' ? 7 : 30;
    const system = `You are SmartChef AI, a professional nutritionist.`;
    const prompt = `Generate a ${planType} meal plan (${days} days).
    Dietary: ${dietary}
    Preferences: ${preferences.join(', ') || 'none'}
    Allergies: ${allergies.join(', ') || 'none'}
    Note: ${note}

    Return JSON: {
      "title": "string",
      "summary": "string",
      "days": [{
        "day": 1,
        "meals": {
          "breakfast": { "name": "string", "cookingTime": 0, "calories": 0 },
          "lunch": { "name": "string", "cookingTime": 0, "calories": 0 },
          "dinner": { "name": "string", "cookingTime": 0, "calories": 0 },
          "snack": { "name": "string", "cookingTime": 0, "calories": 0 }
        },
        "totalCalories": 0
      }],
      "groceryHighlights": ["string"],
      "nutritionSummary": { "avgCalories": 0, "proteinFocus": "string" }
    }`;

    const resultObj = await callAI(system, prompt, true);
    return res.status(200).json(resultObj);

  } catch (err) {
    res.status(500).json({ error: 'AI service error: ' + err.message });
  }
});


// ==============================
// 🥄 3. Substitute
// ==============================
const getSubstitute = asyncHandler(async (req, res) => {
  const { ingredient, dietary = 'all', recipe = '', note } = req.body;

  if (!ingredient) {
    return res.status(400).json({ error: 'Ingredient is required.' });
  }

  try {
    const system = `You are SmartChef AI.`;
    const prompt = `Suggest substitutes for "${ingredient}"${recipe ? ` in ${recipe}` : ''}.
    Dietary: ${dietary}
    Note: ${note}

    Return JSON: {
      "ingredient": "string",
      "substitutes": [{
        "name": "string",
        "ratio": "string",
        "notes": "string",
        "flavorImpact": "string",
        "dietary": ["string"]
      }],
      "tips": "string"
    }`;

    const resultObj = await callAI(system, prompt, true);
    return res.status(200).json(resultObj);

  } catch (err) {
    res.status(500).json({ error: 'AI service error: ' + err.message });
  }
});


// ==============================
// 🤖 4. Cooking Assistant
// ==============================
const cookingAssistant = asyncHandler(async (req, res) => {
  const { question, context = '' } = req.body;

  if (!question) {
    return res.status(400).json({ error: 'Question is required.' });
  }

  try {
    const system = `You are SmartChef AI, a helpful cooking assistant. Context: ${context}`;
    const answer = await callAI(system, question, false); // jsonMode = false
    res.json({ answer, question });

  } catch (err) {
    res.status(500).json({ error: 'AI service error: ' + err.message });
  }
});


// ==============================
// 📖 5. Explain Step
// ==============================
const explainStep = asyncHandler(async (req, res) => {
  const { step, recipe = '' } = req.body;

  if (!step) {
    return res.status(400).json({ error: 'Step is required.' });
  }

  try {
    const system = `Explain cooking steps simply (max 150 words).`;
    const prompt = `Recipe: ${recipe}. Explain: "${step}"`;
    const explanation = await callAI(system, prompt, false);
    res.json({ explanation, step });

  } catch (err) {
    res.status(500).json({ error: 'AI service error: ' + err.message });
  }
});


// ==============================
// 🎉 6. Party Menu
// ==============================
const generatePartyMenu = asyncHandler(async (req, res) => {
  const { guests = 10, dietary = 'all', occasion = 'party', budget = 'medium', note } = req.body;

  try {
    const system = `You are SmartChef AI, an event catering expert.`;
    const prompt = `Create a party menu for ${guests} guests.
    Occasion: ${occasion}
    Dietary: ${dietary}
    Budget: ${budget}
    Note: ${note}

    Return JSON: {
      "title": "string",
      "occasion": "string",
      "serves": 0,
      "sections": [{
        "name": "string",
        "items": [{ "name": "string", "description": "string", "prepTime": 0, "servings": 0 }]
      }],
      "timeline": "string",
      "shoppingTips": ["string"],
      "totalEstimatedTime": 0
    }`;

    const resultObj = await callAI(system, prompt, true);
    return res.status(200).json(resultObj);

  } catch (err) {
    res.status(500).json({ error: 'AI service error: ' + err.message });
  }
});

module.exports = {
  suggestFromIngredients,
  generateMealPlan,
  getSubstitute,
  cookingAssistant,
  explainStep,
  generatePartyMenu,
};