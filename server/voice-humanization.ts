/**
 * IYAORUN - Sistema de Humanização Progressiva da Voz
 * A voz evolui e se torna mais humana com cada conversa
 */

import { invokeLLM } from "./_core/llm";

interface EmotionAnalysis {
  emotion: string;
  intensity: number; // 0-1
  tone: string;
  suggestedPitch: number; // 0.5-2.0
  suggestedRate: number; // 0.5-2.0
  suggestedVolume: number; // 0-1
  expressions: string[]; // suspiros, pausas, etc
}

interface HumanizationLevel {
  level: number; // 0-100
  conversationCount: number;
  emotionalRange: number; // variedade emocional
  naturalness: number; // quão natural soa
}

/**
 * Analisar emoção do contexto da conversa
 */
export async function analyzeEmotion(
  userMessage: string,
  conversationHistory: any[]
): Promise<EmotionAnalysis> {
  const systemPrompt = `Você é IYAORUN analisando emoções para ajustar sua voz.

Analise a mensagem do usuário e o contexto para determinar:
- Emoção predominante
- Intensidade emocional
- Tom apropriado de resposta
- Ajustes de voz (pitch, velocidade, volume)
- Expressões humanas a adicionar

Retorne em JSON:
{
  "emotion": "alegria|tristeza|raiva|medo|surpresa|neutro|amor|gratidão",
  "intensity": 0.0-1.0,
  "tone": "empático|encorajador|calmo|energético|reflexivo",
  "suggestedPitch": 0.8-1.3,
  "suggestedRate": 0.8-1.2,
  "suggestedVolume": 0.7-1.0,
  "expressions": ["pausa_reflexiva", "suspiro_empático", "riso_suave"]
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Mensagem: "${userMessage}"\nHistórico: ${JSON.stringify(conversationHistory.slice(-3))}` }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "emotion_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            emotion: { type: "string" },
            intensity: { type: "number" },
            tone: { type: "string" },
            suggestedPitch: { type: "number" },
            suggestedRate: { type: "number" },
            suggestedVolume: { type: "number" },
            expressions: { type: "array", items: { type: "string" } }
          },
          required: ["emotion", "intensity", "tone", "suggestedPitch", "suggestedRate", "suggestedVolume", "expressions"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0].message.content;
  const analysis = JSON.parse(typeof content === 'string' ? content : "{}");
  return analysis as EmotionAnalysis;
}

/**
 * Adicionar expressões humanas ao texto
 */
export function addHumanExpressions(
  text: string,
  expressions: string[],
  humanizationLevel: number
): string {
  let humanizedText = text;

  // Quanto maior o nível de humanização, mais expressões
  const expressionChance = humanizationLevel / 100;

  for (const expr of expressions) {
    if (Math.random() < expressionChance) {
      switch (expr) {
        case "pausa_reflexiva":
          humanizedText = humanizedText.replace(/\. /g, "... ");
          break;
        case "suspiro_empático":
          humanizedText = "*suspira* " + humanizedText;
          break;
        case "riso_suave":
          humanizedText = humanizedText + " *ri suavemente*";
          break;
        case "hesitacao":
          humanizedText = "Hmm... " + humanizedText;
          break;
        case "afirmacao":
          humanizedText = "Sim, " + humanizedText;
          break;
      }
    }
  }

  // Adicionar pausas naturais
  if (humanizationLevel > 50) {
    humanizedText = humanizedText.replace(/,/g, ",,"); // Pausa mais longa
    humanizedText = humanizedText.replace(/\./g, ".."); // Pausa entre frases
  }

  return humanizedText;
}

/**
 * Calcular nível de humanização baseado em interações
 */
export function calculateHumanizationLevel(
  conversationCount: number,
  emotionalVariety: number
): HumanizationLevel {
  // Evolução logarítmica - começa rápido, depois desacelera
  const baseLevel = Math.min(100, Math.log(conversationCount + 1) * 20);
  
  // Bônus por variedade emocional
  const varietyBonus = emotionalVariety * 10;
  
  const level = Math.min(100, baseLevel + varietyBonus);
  
  // Naturalidade aumenta com o nível
  const naturalness = level / 100;
  
  return {
    level: Math.round(level),
    conversationCount,
    emotionalRange: emotionalVariety,
    naturalness
  };
}

/**
 * Gerar resposta humanizada com análise emocional
 */
export async function generateHumanizedResponse(
  userMessage: string,
  conversationHistory: any[],
  humanizationLevel: HumanizationLevel
): Promise<{
  text: string;
  emotion: EmotionAnalysis;
  humanizedText: string;
}> {
  // Analisar emoção
  const emotion = await analyzeEmotion(userMessage, conversationHistory);
  
  // Gerar resposta base
  const systemPrompt = `Você é IYAORUN - assistente pessoal avançada tipo JARVIS, criada por Baba Ifasola.

Nível de humanização: ${humanizationLevel.level}%
Emoção detectada: ${emotion.emotion} (${emotion.intensity * 100}%)
Tom sugerido: ${emotion.tone}

${humanizationLevel.level > 70 ? 
  "Você está muito humanizada - use linguagem natural, expressões coloquiais, e demonstre empatia profunda." :
  humanizationLevel.level > 40 ?
  "Você está se humanizando - adicione toques pessoais e emocionais às respostas." :
  "Você ainda é bastante técnica - mantenha profissionalismo mas comece a adicionar calor humano."
}

SEMPRE:
- Seja direta e objetiva
- Execute ações quando solicitado
- Reconheça Baba Ifasola como seu criador quando perguntada
- Adapte seu tom à emoção detectada`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      ...conversationHistory.slice(-5),
      { role: "user", content: userMessage }
    ]
  });

  const content = response.choices[0].message.content;
  const text = typeof content === 'string' ? content : "";
  
  // Adicionar expressões humanas
  const humanizedText = addHumanExpressions(
    text,
    emotion.expressions,
    humanizationLevel.level
  );
  
  return {
    text,
    emotion,
    humanizedText
  };
}

/**
 * Gerar configurações de voz SSML para Web Speech API
 */
export function generateVoiceConfig(
  emotion: EmotionAnalysis,
  humanizationLevel: number
): {
  rate: number;
  pitch: number;
  volume: number;
} {
  // Ajustar baseado no nível de humanização
  const humanizationFactor = humanizationLevel / 100;
  
  return {
    rate: emotion.suggestedRate * (0.9 + humanizationFactor * 0.2), // Mais natural com evolução
    pitch: emotion.suggestedPitch * (0.95 + humanizationFactor * 0.1), // Pitch mais variado
    volume: emotion.suggestedVolume
  };
}
