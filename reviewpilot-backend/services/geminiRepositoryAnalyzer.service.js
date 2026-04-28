import { GoogleGenAI, Type } from "@google/genai";
import config from "../config.js";

function validateGeminiConfig() {
  if (
    !config.GEMINI_API_KEY ||
    config.GEMINI_API_KEY.includes("your_real") ||
    config.GEMINI_API_KEY.includes("your_gemini") ||
    config.GEMINI_API_KEY.includes("PASTE")
  ) {
    throw new Error(
      "GEMINI_API_KEY missing or invalid. Update reviewpilot-backend/.env with your real Gemini API key."
    );
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableGeminiError(error) {
  const status =
    error?.status ||
    error?.code ||
    error?.response?.status ||
    error?.error?.code;

  const message = JSON.stringify(error?.message || error?.error || error || "");

  return (
    status === 503 ||
    status === 429 ||
    message.includes("UNAVAILABLE") ||
    message.includes("high demand") ||
    message.includes("overloaded") ||
    message.includes("RESOURCE_EXHAUSTED")
  );
}

function getGeminiErrorMessage(error) {
  if (error?.message) return error.message;
  if (error?.error?.message) return error.error.message;
  if (error?.response?.data?.error?.message) {
    return error.response.data.error.message;
  }

  return "Gemini analysis failed.";
}

function getModelList() {
  const models = [
    config.GEMINI_MODEL,
    ...String(config.GEMINI_FALLBACK_MODELS || "")
      .split(",")
      .map((model) => model.trim())
      .filter(Boolean),
  ];

  return [...new Set(models.filter(Boolean))];
}

function parseGeminiJson(text) {
  if (!text) {
    throw new Error("Gemini returned empty analysis response.");
  }

  let cleanText = String(text).trim();

  cleanText = cleanText
    .replace(/^```json/i, "")
    .replace(/^```/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("GEMINI_RAW_RESPONSE:", cleanText);
    throw new Error("Failed to parse Gemini JSON response.");
  }
}

const repositoryAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    atAGlance: {
      type: Type.OBJECT,
      properties: {
        projectType: { type: Type.STRING },
        primaryLanguage: { type: Type.STRING },
        frameworks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        buildTools: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        packageManager: { type: Type.STRING },
        styling: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        database: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        externalApis: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "projectType",
        "primaryLanguage",
        "frameworks",
        "buildTools",
        "packageManager",
        "styling",
        "database",
        "externalApis",
      ],
    },

    techStack: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        frameworks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        buildTools: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        stylingLibraries: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        runtimeAndLanguage: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        environmentNotes: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "summary",
        "frameworks",
        "buildTools",
        "stylingLibraries",
        "runtimeAndLanguage",
        "environmentNotes",
      ],
    },

    architecture: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        folderStructure: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        entryPoints: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        routingLogic: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        stateManagement: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        patterns: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "summary",
        "folderStructure",
        "entryPoints",
        "routingLogic",
        "stateManagement",
        "patterns",
      ],
    },

    businessLogic: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        majorModules: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        featureMapping: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        externalIntegrations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        databaseSchemas: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        reusableComponents: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "summary",
        "majorModules",
        "featureMapping",
        "externalIntegrations",
        "databaseSchemas",
        "reusableComponents",
      ],
    },

    maintenance: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        testingCoverage: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        cicdAndDeployment: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        documentationQuality: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        technicalDebt: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        securityRisks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        recommendedNextSteps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "summary",
        "testingCoverage",
        "cicdAndDeployment",
        "documentationQuality",
        "technicalDebt",
        "securityRisks",
        "recommendedNextSteps",
      ],
    },

    executiveSummary: {
      type: Type.OBJECT,
      properties: {
        elevatorPitch: { type: Type.STRING },
        quickStart: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        onboardingAdvice: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ["elevatorPitch", "quickStart", "onboardingAdvice"],
    },
  },
  required: [
    "atAGlance",
    "techStack",
    "architecture",
    "businessLogic",
    "maintenance",
    "executiveSummary",
  ],
};

async function runGeminiOnce({ ai, model, promptText }) {
  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: promptText,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: repositoryAnalysisSchema,
      temperature: 0.2,
    },
  });

  return parseGeminiJson(response.text);
}

export async function analyzeRepositoryWithGemini(repositoryContext) {
  validateGeminiConfig();

  const ai = new GoogleGenAI({
    apiKey: config.GEMINI_API_KEY,
  });

  const prompt = `
You are a Senior Software Architect and Repository Analyst.

Analyze the provided GitHub repository context for a developer joining the project.

Analyze using these five pillars:

1. TECH STACK & ENVIRONMENT
- Identify frameworks, build tools, package manager, styling library, runtime, and language.

2. ARCHITECTURE & PATTERNS
- Explain folder structure, entry points, routing logic, global state, and architectural pattern.

3. BUSINESS LOGIC & FEATURE MAPPING
- Summarize major modules, integrations, database/schema signals, and reusable components.

4. MAINTENANCE & HEALTH
- Evaluate testing, CI/CD, documentation, technical debt, and security risks.

5. EXECUTIVE SUMMARY
- Give 2-3 sentence elevator pitch.
- Give quick-start commands.
- Give onboarding advice.

Rules:
- Do not invent files or dependencies.
- If something is missing, say "Not detected".
- Keep tone professional, technical, concise, and actionable.
- Return only JSON matching the schema.

Repository Context:
${JSON.stringify(repositoryContext, null, 2)}
`;

  const models = getModelList();
  const errors = [];

  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        console.log(
          `Gemini repository analysis: model=${model}, attempt=${attempt}`
        );

        const result = await runGeminiOnce({
          ai,
          model,
          promptText: prompt,
        });

        return {
          ...result,
          aiMeta: {
            provider: "Gemini",
            model,
            attempt,
          },
        };
      } catch (error) {
        const message = getGeminiErrorMessage(error);

        errors.push({
          model,
          attempt,
          message,
        });

        console.error(
          `Gemini failed: model=${model}, attempt=${attempt}`,
          message
        );

        if (!isRetryableGeminiError(error)) {
          throw new Error(message);
        }

        const delay = 1000 * attempt + Math.floor(Math.random() * 700);
        await sleep(delay);
      }
    }
  }

  throw new Error(
    `Gemini is currently overloaded. Tried models: ${models.join(
      ", "
    )}. Last error: ${errors.at(-1)?.message || "Unknown error"}`
  );
}