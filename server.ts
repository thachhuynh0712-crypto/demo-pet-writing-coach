import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI SDK with user agent and lazy validation of API Key
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST API endpoint to analyze writing
app.post("/api/analyze", async (req, res) => {
  try {
    const { essay, prompt, promptType } = req.body;

    if (!essay || typeof essay !== "string" || essay.trim().length === 0) {
      return res.status(400).json({ error: "Nội dung bài viết không được để trống." });
    }

    const ai = getAIClient();

    const systemInstruction = `You are an expert Cambridge English Assessment examiner.
Your goal is to evaluate student writing according to the official B1 Preliminary (PET) Writing standards.
The PET Writing examination is scored on four criteria (0 to 5 marks each), leading to a maximum score of 20:
1. Content (Nội dung): Did the candidate write about everything requested?
2. Communicative Achievement (Hiệu quả giao tiếp): Is the writing appropriate for the task (e.g. email, article, story)? Is the tone suitable?
3. Organisation (Bố cục): Is the writing cohesive, logical, and structured? Are linkers/conjunctions used appropriately?
4. Language (Ngôn ngữ): Is the range of vocabulary and grammar appropriate? Are errors distracting or do they affect comprehension?

Strict Vietnamese language requirements:
- Return all qualitative feedback, error explanations, and exercise explanations in highly natural, friendly, and pedagogical Vietnamese.
- Encourage the student! Be supportive but objective.

Task context (provided by the student):
- Task Type: ${promptType || 'General Writing'}
- Prompt/Topic: ${prompt || 'General B1 Writing Practice'}

Analyze the student's essay carefully:
- Calculate overallScore (sum of content + communicativeAchievement + organisation + language scores, max 20).
- Assign bandLevel ('Below A2', 'A2', 'B1', 'B2') based on overallScore:
  - 0-4: Below A2
  - 5-10: A2
  - 11-15: B1 (Pass)
  - 16-20: B2 (Pass with Merit/Distinction - demonstrating higher ability)
- Identify crucial grammar, vocabulary, spelling, and punctuation errors.
- Categorize each error, provide the corrected phrase, highlight the sentence it resides in, and rate its impact on comprehension:
  - 'High': The error is highly confusing, alters the meaning, or makes the sentence difficult to understand. (This is key for 'lỗi ảnh hưởng đọc hiểu')
  - 'Medium': The error is clear and noticeable, causing a reader to pause, but the general meaning can still be deciphered.
  - 'Low': A minor spelling or grammatical slip that does not interfere with communication at all.
- Formulate 3-4 remedial practice questions (exercises) based DIRECTLY on the errors identified in the essay, so the student can practice correcting their specific weaknesses.
  - Supported question types: 'multiple_choice' (provide options), 'fill_in_blank', or 'error_correction'.
  - Provide detailed explanation in Vietnamese for why the correct option is right.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          text: `Evaluate this student's essay:
          
--- STUDENT ESSAY ---
${essay}
--- END ESSAY ---

Format response as a JSON object strictly matching the requested schema. Ensure Vietnamese is used for explanations.`
        }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["overallScore", "bandLevel", "generalFeedback", "criteria", "errors", "exercises"],
          properties: {
            overallScore: {
              type: Type.INTEGER,
              description: "Total score from 0 to 20",
            },
            bandLevel: {
              type: Type.STRING,
              description: "Estimated Cambridge English Level: 'Below A2', 'A2', 'B1', or 'B2'",
            },
            generalFeedback: {
              type: Type.STRING,
              description: "Encouraging overall comments, highlighting general strengths and major areas for improvement (in Vietnamese)",
            },
            criteria: {
              type: Type.OBJECT,
              required: ["content", "communicativeAchievement", "organisation", "language"],
              properties: {
                content: {
                  type: Type.OBJECT,
                  required: ["score", "feedback"],
                  properties: {
                    score: { type: Type.INTEGER, description: "Score from 0 to 5" },
                    feedback: { type: Type.STRING, description: "Detailed Vietnamese feedback regarding how well the writing answers the prompt" }
                  }
                },
                communicativeAchievement: {
                  type: Type.OBJECT,
                  required: ["score", "feedback"],
                  properties: {
                    score: { type: Type.INTEGER, description: "Score from 0 to 5" },
                    feedback: { type: Type.STRING, description: "Detailed Vietnamese feedback on tone, format, and reader's perspective suitability" }
                  }
                },
                organisation: {
                  type: Type.OBJECT,
                  required: ["score", "feedback"],
                  properties: {
                    score: { type: Type.INTEGER, description: "Score from 0 to 5" },
                    feedback: { type: Type.STRING, description: "Detailed Vietnamese feedback on paragraphing, logical structure, and B1-level cohesive devices" }
                  }
                },
                language: {
                  type: Type.OBJECT,
                  required: ["score", "feedback"],
                  properties: {
                    score: { type: Type.INTEGER, description: "Score from 0 to 5" },
                    feedback: { type: Type.STRING, description: "Detailed Vietnamese feedback on grammar range, vocabulary precision, and density of errors" }
                  }
                }
              }
            },
            errors: {
              type: Type.ARRAY,
              description: "Important grammar/vocabulary/spelling errors found in the writing. Put a strong focus on errors affecting reading comprehension.",
              items: {
                type: Type.OBJECT,
                required: ["original", "corrected", "sentence", "explanation", "impact", "category"],
                properties: {
                  original: { type: Type.STRING, description: "The incorrect word or sub-phrase" },
                  corrected: { type: Type.STRING, description: "The recommended correction" },
                  sentence: { type: Type.STRING, description: "The full sentence containing the original error (exactly as it appears in the essay)" },
                  explanation: { type: Type.STRING, description: "Clear and helpful grammatical explanation of why it is wrong and how to fix it (in Vietnamese)" },
                  impact: { type: Type.STRING, description: "Comprehension impact rating: 'High' (hinder comprehension), 'Medium' (slows down reading), or 'Low' (minor slip)" },
                  category: { type: Type.STRING, description: "Type of error: 'Grammar', 'Vocabulary', 'Spelling', 'Punctuation'" }
                }
              }
            },
            exercises: {
              type: Type.ARRAY,
              description: "3 to 4 remedial exercises tailored directly to the student's actual errors to reinforce learning.",
              items: {
                type: Type.OBJECT,
                required: ["id", "type", "question", "correctAnswer", "explanation"],
                properties: {
                  id: { type: Type.STRING, description: "Unique identifier for this exercise (e.g. 'ex1', 'ex2')" },
                  type: { type: Type.STRING, description: "Question type: 'multiple_choice', 'fill_in_blank', or 'error_correction'" },
                  question: { type: Type.STRING, description: "The exercise description/question in English (e.g., 'Correct the error in this sentence: ...' or 'Complete the gap: ...')" },
                  options: {
                    type: Type.ARRAY,
                    description: "Only required for 'multiple_choice'. List of 3-4 options.",
                    items: { type: Type.STRING }
                  },
                  correctAnswer: { type: Type.STRING, description: "The correct key or sentence text" },
                  explanation: { type: Type.STRING, description: "Pedagogical Vietnamese explanation of why this answer is correct" }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No evaluation generated from Gemini.");
    }

    const evaluation = JSON.parse(resultText.trim());
    res.json(evaluation);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred during analysis." });
  }
});

// Configure Vite middleware or static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
