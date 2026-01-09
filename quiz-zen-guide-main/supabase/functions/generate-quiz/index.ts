// New code for supabase/functions/generate-quiz/index.ts

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

// Set up CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Get the Google API key from Supabase secrets
const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');

serve(async (req: Request) => {
  // Handle preflight OPTIONS requests for CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Check if the API key is set
    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY is not configured');
    }

    // 1. Parse the incoming request body
    const { topic, numQuestions, difficulty } = await req.json();
    if (!topic || !numQuestions || !difficulty) {
      throw new Error('Missing required parameters: topic, numQuestions, or difficulty');
    }

    // 2. Define the prompt for the AI
    const systemPrompt = `You are a quiz generation expert. Generate exactly ${numQuestions} multiple-choice quiz questions.
For each question, provide:
1. A clear question
2. Four options (A, B, C, D)
3. The correct answer (must be one of the options)
4. A detailed explanation of why the answer is correct

Return the response as a single, valid JSON object with this exact structure:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Detailed explanation here"
    }
  ]
}`;
    
    const userPrompt = `Generate ${numQuestions} ${difficulty} quiz questions about ${topic}`;

    // 3. Set up the Google Gemini API request
    // We use gemini-1.5-flash, a fast and capable model
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GOOGLE_API_KEY}`;    
    const requestBody = {
      contents: [
        {
          parts: [
            // Combine system and user prompts
            { "text": `${systemPrompt}\n\n${userPrompt}` }
          ]
        }
      ],
      generationConfig: {
        // Enforce JSON output
        "responseMimeType": "application/json",
      }
    };

    // 4. Call the Google Gemini API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      // Handle non-200 responses from Google
      const errorText = await response.text();
      console.error('Google API error:', errorText);
      throw new Error(`AI request failed with status ${response.status}`);
    }

    // 5. Parse the Gemini response
    const geminiData = await response.json();
    
    if (!geminiData.candidates || !geminiData.candidates[0].content) {
      console.error('Invalid response from Google:', geminiData);
      throw new Error('Invalid response structure from AI');
    }

    // The AI's response (which should be JSON) is a string inside this text field
    const aiResponseText = geminiData.candidates[0].content.parts[0].text;

    // 6. Parse the AI's JSON string
    let quizData;
    try {
      quizData = JSON.parse(aiResponseText);
    } catch (parseError) {
      console.error('Failed to parse AI response JSON:', parseError, aiResponseText);
      throw new Error('Failed to parse AI response. Invalid JSON format from AI.');
    }

    // 7. Check if the parsed data has the expected "questions" array
    if (!quizData.questions || !Array.isArray(quizData.questions)) {
      throw new Error('Invalid quiz format. "questions" array is missing.');
    }

    // 8. Return the final JSON to the app
    return new Response(
      JSON.stringify(quizData), // Return the parsed quizData object
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    // Handle any errors in the process
    console.error('Error in generate-quiz function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});