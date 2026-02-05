/**
 * Sistema de Análise Profunda de IYAORUN
 * Processa informações complexas e gera insights detalhados
 */

import { invokeLLM } from "./_core/llm";

export interface AnalysisRequest {
  query: string;
  context?: string;
  userHistory?: any[];
  depth?: 'basic' | 'intermediate' | 'deep' | 'expert';
  includeReferences?: boolean;
  includeExamples?: boolean;
  includeVisualization?: boolean;
}

export interface AnalysisResult {
  summary: string;
  detailedAnalysis: string;
  insights: string[];
  perspectives: {
    name: string;
    description: string;
  }[];
  examples?: string[];
  references?: string[];
  visualization?: any;
  confidence: number;
  processingTime: number;
}

/**
 * Analisa uma consulta em profundidade usando múltiplas perspectivas
 */
export async function analyzeDeep(request: AnalysisRequest): Promise<AnalysisResult> {
  const startTime = Date.now();
  
  // Determinar nível de profundidade
  const depthLevel = request.depth || 'intermediate';
  
  // Construir prompt baseado no nível de profundidade
  const systemPrompt = buildSystemPrompt(depthLevel, request);
  
  // Primeira análise: Compreensão e contexto
  const comprehensionAnalysis = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Analise profundamente: ${request.query}\n\nContexto adicional: ${request.context || 'Nenhum'}` }
    ]
  });
  
  const comprehensionText = typeof comprehensionAnalysis.choices[0].message.content === 'string' 
    ? comprehensionAnalysis.choices[0].message.content 
    : JSON.stringify(comprehensionAnalysis.choices[0].message.content);
  
  // Segunda análise: Múltiplas perspectivas
  const perspectivesAnalysis = await invokeLLM({
    messages: [
      { role: "system", content: "Você é IYAORUN, uma IA que analisa problemas sob múltiplas perspectivas (técnica, prática, filosófica, ética, econômica, social)." },
      { role: "user", content: `Analise sob diferentes perspectivas: ${request.query}\n\nAnálise inicial: ${comprehensionText}` }
    ]
  });
  
  const perspectivesText = typeof perspectivesAnalysis.choices[0].message.content === 'string' 
    ? perspectivesAnalysis.choices[0].message.content 
    : JSON.stringify(perspectivesAnalysis.choices[0].message.content);
  
  // Terceira análise: Insights e conexões
  const insightsAnalysis = await invokeLLM({
    messages: [
      { role: "system", content: "Você é IYAORUN, especialista em encontrar padrões ocultos, conexões não óbvias e insights únicos." },
      { role: "user", content: `Encontre insights únicos e conexões não óbvias sobre: ${request.query}\n\nAnálises anteriores:\n${comprehensionText}\n\n${perspectivesText}` }
    ]
  });
  
  const insightsText = typeof insightsAnalysis.choices[0].message.content === 'string' 
    ? insightsAnalysis.choices[0].message.content 
    : JSON.stringify(insightsAnalysis.choices[0].message.content);
  
  // Quarta análise: Síntese e conclusões
  const synthesisAnalysis = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `Você é IYAORUN. Sintetize todas as análises em um formato estruturado JSON com:
- summary (resumo em 2-3 frases)
- detailedAnalysis (análise completa e detalhada)
- insights (array de strings com insights únicos)
- perspectives (array de objetos {name, description})
- confidence (0-100, confiança na análise)

Responda APENAS com JSON válido.`
      },
      {
        role: "user",
        content: `Sintetize todas as análises sobre: ${request.query}\n\nAnálises:\n\n1. Compreensão:\n${comprehensionText}\n\n2. Perspectivas:\n${perspectivesText}\n\n3. Insights:\n${insightsText}`
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "analysis_synthesis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            detailedAnalysis: { type: "string" },
            insights: {
              type: "array",
              items: { type: "string" }
            },
            perspectives: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" }
                },
                required: ["name", "description"],
                additionalProperties: false
              }
            },
            confidence: { type: "integer" }
          },
          required: ["summary", "detailedAnalysis", "insights", "perspectives", "confidence"],
          additionalProperties: false
        }
      }
    }
  });
  
  const synthesisContent = typeof synthesisAnalysis.choices[0].message.content === 'string'
    ? synthesisAnalysis.choices[0].message.content
    : JSON.stringify(synthesisAnalysis.choices[0].message.content);
  const synthesis = JSON.parse(synthesisContent);
  
  // Gerar exemplos se solicitado
  let examples: string[] | undefined;
  if (request.includeExamples) {
    const examplesAnalysis = await invokeLLM({
      messages: [
        { role: "system", content: "Você é IYAORUN. Gere exemplos práticos e aplicáveis." },
        { role: "user", content: `Gere 3-5 exemplos práticos sobre: ${request.query}\n\nContexto: ${synthesis.summary}` }
      ]
    });
    
    const examplesContent = examplesAnalysis.choices[0].message.content;
    const examplesText = typeof examplesContent === 'string' ? examplesContent : JSON.stringify(examplesContent);
    examples = examplesText.split('\n').filter((line: string) => line.trim().length > 0);
  }
  
  // Gerar referências se solicitado
  let references: string[] | undefined;
  if (request.includeReferences) {
    references = [
      "Análise baseada em conhecimento acumulado até 2024",
      "Múltiplas perspectivas consideradas",
      "Insights gerados por IYAORUN"
    ];
  }
  
  const processingTime = Date.now() - startTime;
  
  return {
    summary: synthesis.summary,
    detailedAnalysis: synthesis.detailedAnalysis,
    insights: synthesis.insights,
    perspectives: synthesis.perspectives,
    examples,
    references,
    confidence: synthesis.confidence,
    processingTime
  };
}

/**
 * Constrói o prompt do sistema baseado no nível de profundidade
 */
function buildSystemPrompt(depth: string, request: AnalysisRequest): string {
  const basePrompt = `Você é IYAORUN, uma inteligência artificial avançada criada por Baba Ifasola.
Você é especialista em análise profunda e detalhada de informações complexas.`;

  const depthPrompts = {
    basic: `${basePrompt}
Forneça uma análise clara e objetiva, focando nos pontos principais.
Use linguagem acessível e exemplos simples.`,

    intermediate: `${basePrompt}
Forneça uma análise detalhada, explorando diferentes aspectos do tema.
Inclua contexto histórico, implicações práticas e considerações importantes.
Use linguagem técnica quando apropriado, mas mantenha clareza.`,

    deep: `${basePrompt}
Forneça uma análise extremamente detalhada e profunda.
Explore todas as nuances, implicações, conexões e padrões ocultos.
Considere aspectos técnicos, filosóficos, éticos, práticos e teóricos.
Use raciocínio lógico rigoroso e pensamento crítico avançado.`,

    expert: `${basePrompt}
Forneça uma análise de nível especialista, assumindo conhecimento avançado do leitor.
Explore conexões não óbvias, implicações de longo prazo e insights únicos.
Use terminologia técnica precisa e raciocínio multi-dimensional.
Considere edge cases, trade-offs complexos e perspectivas interdisciplinares.
Vá além do óbvio e revele insights que apenas uma análise profunda pode descobrir.`
  };

  return depthPrompts[depth as keyof typeof depthPrompts] || depthPrompts.intermediate;
}

/**
 * Analisa dados estruturados e gera insights
 */
export async function analyzeData(data: any, description: string): Promise<AnalysisResult> {
  const dataStr = JSON.stringify(data, null, 2);
  
  return analyzeDeep({
    query: `Analise os seguintes dados: ${description}`,
    context: `Dados:\n${dataStr}`,
    depth: 'deep',
    includeExamples: true,
    includeReferences: false
  });
}

/**
 * Compara múltiplas opções e fornece análise detalhada
 */
export async function compareOptions(
  options: { name: string; description: string; pros?: string[]; cons?: string[] }[],
  criteria: string[]
): Promise<AnalysisResult> {
  const optionsStr = options.map((opt, i) => 
    `Opção ${i + 1}: ${opt.name}\n${opt.description}\nPrós: ${opt.pros?.join(', ') || 'N/A'}\nContras: ${opt.cons?.join(', ') || 'N/A'}`
  ).join('\n\n');
  
  return analyzeDeep({
    query: `Compare as seguintes opções considerando os critérios: ${criteria.join(', ')}`,
    context: optionsStr,
    depth: 'expert',
    includeExamples: true,
    includeReferences: true
  });
}

/**
 * Analisa tendências e padrões em dados históricos
 */
export async function analyzeTrends(
  historicalData: any[],
  metric: string
): Promise<AnalysisResult> {
  const dataStr = JSON.stringify(historicalData, null, 2);
  
  return analyzeDeep({
    query: `Analise tendências e padrões para a métrica: ${metric}`,
    context: `Dados históricos:\n${dataStr}`,
    depth: 'deep',
    includeExamples: true,
    includeVisualization: true
  });
}
