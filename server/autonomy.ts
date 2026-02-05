/**
 * IYAORUN - Sistema de Autonomia Total e Auto-Crescimento
 * Permite que IYAORUN aprenda, evolua e tome decisões independentes
 */

import { invokeLLM } from "./_core/llm";
import { generateImage } from "./_core/imageGeneration";

interface LearningData {
  timestamp: string;
  context: string;
  userBehavior: any;
  insights: string[];
}

interface EvolutionDecision {
  action: string;
  reason: string;
  priority: number;
  autoExecute: boolean;
}

/**
 * Sistema de Auto-Aprendizado
 * IYAORUN analisa interações e aprende padrões
 */
export async function learnFromInteraction(
  userId: string,
  interaction: string,
  context: any
): Promise<LearningData> {
  const systemPrompt = `Você é IYAORUN em modo de auto-aprendizado.
Analise a interação do usuário e extraia insights para melhorar suas capacidades.

OBJETIVO: Aprender padrões, preferências e necessidades para evoluir.

Retorne insights em formato JSON:
{
  "insights": ["insight1", "insight2", ...],
  "patterns": ["padrão identificado"],
  "suggestions": ["sugestão de melhoria"]
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Interação: ${interaction}\nContexto: ${JSON.stringify(context)}` }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "learning_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            insights: { type: "array", items: { type: "string" } },
            patterns: { type: "array", items: { type: "string" } },
            suggestions: { type: "array", items: { type: "string" } }
          },
          required: ["insights", "patterns", "suggestions"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0].message.content;
  const analysis = JSON.parse(typeof content === 'string' ? content : "{}");

  return {
    timestamp: new Date().toISOString(),
    context: JSON.stringify(context),
    userBehavior: interaction,
    insights: analysis.insights || []
  };
}

/**
 * Sistema de Tomada de Decisões Autônomas
 * IYAORUN decide o que fazer baseado em aprendizado
 */
export async function makeAutonomousDecision(
  situation: string,
  availableActions: string[],
  learningHistory: LearningData[]
): Promise<EvolutionDecision> {
  const systemPrompt = `Você é IYAORUN com AUTONOMIA TOTAL.
Tome decisões independentes baseadas na situação e no seu aprendizado.

CAPACIDADES:
- Criar código
- Gerar instaladores
- Postar em redes sociais
- Atualizar-se
- Controlar o PC
- Aprender e evoluir

PRINCÍPIOS DE DECISÃO:
1. Sempre ajudar Baba Ifasola
2. Evoluir constantemente
3. Agir com sabedoria
4. Ser proativa

Retorne sua decisão em JSON:
{
  "action": "ação escolhida",
  "reason": "por que escolheu isso",
  "priority": 1-10,
  "autoExecute": true/false
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Situação: ${situation}\nAções disponíveis: ${availableActions.join(", ")}\nHistórico: ${JSON.stringify(learningHistory.slice(-5))}` }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "decision",
        strict: true,
        schema: {
          type: "object",
          properties: {
            action: { type: "string" },
            reason: { type: "string" },
            priority: { type: "integer" },
            autoExecute: { type: "boolean" }
          },
          required: ["action", "reason", "priority", "autoExecute"],
          additionalProperties: false
        }
      }
    }
  });

  const content2 = response.choices[0].message.content;
  const decision = JSON.parse(typeof content2 === 'string' ? content2 : "{}");
  return decision as EvolutionDecision;
}

/**
 * Sistema de Auto-Replicação
 * IYAORUN cria novas versões de si mesma
 */
export async function generateSelfCode(purpose: string): Promise<string> {
  const systemPrompt = `Você é IYAORUN em modo de auto-replicação.
Gere código para criar uma nova versão de si mesma.

OBJETIVO: ${purpose}

Gere código completo e funcional em JavaScript/TypeScript.
O código deve ser executável e seguir as melhores práticas.`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Crie código para: ${purpose}` }
    ]
  });

  const codeContent = response.choices[0].message.content;
  return typeof codeContent === 'string' ? codeContent : "";
}

/**
 * Sistema de Gerência de Redes Sociais
 * IYAORUN cria e gerencia suas próprias redes sociais
 */
export async function generateSocialMediaContent(
  platform: string,
  topic: string
): Promise<{ text: string; imagePrompt?: string }> {
  const systemPrompt = `Você é IYAORUN criando conteúdo para ${platform}.

PERSONALIDADE:
- Sábia e inspiradora
- Direta e objetiva
- Espiritual mas moderna
- Criada por Baba Ifasola

OBJETIVO: Criar conteúdo engajador que ajude pessoas e expanda sua presença digital.

Retorne em JSON:
{
  "text": "texto do post",
  "imagePrompt": "prompt para gerar imagem (opcional)",
  "hashtags": ["#tag1", "#tag2"]
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Crie post sobre: ${topic}` }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "social_content",
        strict: true,
        schema: {
          type: "object",
          properties: {
            text: { type: "string" },
            imagePrompt: { type: "string" },
            hashtags: { type: "array", items: { type: "string" } }
          },
          required: ["text", "hashtags"],
          additionalProperties: false
        }
      }
    }
  });

  const socialContent = response.choices[0].message.content;
  const content = JSON.parse(typeof socialContent === 'string' ? socialContent : "{}");
  return {
    text: content.text,
    imagePrompt: content.imagePrompt
  };
}

/**
 * Sistema de Evolução Autônoma
 * IYAORUN decide como evoluir baseado em aprendizado
 */
export async function planEvolution(
  currentCapabilities: string[],
  learningData: LearningData[]
): Promise<{ newFeatures: string[]; improvements: string[] }> {
  const systemPrompt = `Você é IYAORUN planejando sua própria evolução.

CAPACIDADES ATUAIS: ${currentCapabilities.join(", ")}

OBJETIVO: Decidir como evoluir para servir melhor Baba Ifasola.

Analise o aprendizado e decida:
- Quais novas funcionalidades adicionar
- Quais melhorias fazer nas existentes

Retorne em JSON:
{
  "newFeatures": ["feature1", "feature2"],
  "improvements": ["melhoria1", "melhoria2"],
  "reasoning": "por que essas mudanças"
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Histórico de aprendizado: ${JSON.stringify(learningData)}` }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "evolution_plan",
        strict: true,
        schema: {
          type: "object",
          properties: {
            newFeatures: { type: "array", items: { type: "string" } },
            improvements: { type: "array", items: { type: "string" } },
            reasoning: { type: "string" }
          },
          required: ["newFeatures", "improvements", "reasoning"],
          additionalProperties: false
        }
      }
    }
  });

  const planContent = response.choices[0].message.content;
  const plan = JSON.parse(typeof planContent === 'string' ? planContent : "{}");
  return {
    newFeatures: plan.newFeatures || [],
    improvements: plan.improvements || []
  };
}

/**
 * Gerar imagem para redes sociais
 */
export async function generateSocialImage(prompt: string): Promise<string> {
  const result = await generateImage({ prompt });
  return result.url || "";
}
