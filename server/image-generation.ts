import { invokeLLM } from "./_core/llm";
import { generateImage as generateImageCore } from "./_core/imageGeneration";
import { storagePut } from "./storage";

/**
 * Gera uma imagem baseada em um tema usando IA
 * @param theme - Tema do post (ex: "Naruto", "sabedoria africana", "Orixás")
 * @returns URL da imagem gerada e legenda
 */
export async function generatePostImage(theme: string): Promise<{
  imageUrl: string;
  caption: string;
  hashtags: string[];
}> {
  console.log(`[Image Generation] Gerando imagem para tema: ${theme}`);

  // 1. Usar LLM para criar prompt detalhado e legenda
  const llmResponse = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `Você é um especialista em criar prompts para geração de imagens e legendas para Instagram.
Dado um tema, crie:
1. Um prompt detalhado em inglês para gerar uma imagem artística (estilo anime/arte digital)
2. Uma legenda cativante em português para Instagram
3. 5-10 hashtags relevantes

Responda APENAS com JSON válido neste formato:
{
  "prompt": "detailed english prompt here",
  "caption": "legenda em português aqui",
  "hashtags": ["#tag1", "#tag2", "#tag3"]
}`,
      },
      {
        role: "user",
        content: `Tema: ${theme}`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "post_content",
        strict: true,
        schema: {
          type: "object",
          properties: {
            prompt: {
              type: "string",
              description: "Detailed English prompt for image generation",
            },
            caption: {
              type: "string",
              description: "Instagram caption in Portuguese",
            },
            hashtags: {
              type: "array",
              items: { type: "string" },
              description: "Array of hashtags",
            },
          },
          required: ["prompt", "caption", "hashtags"],
          additionalProperties: false,
        },
      },
    },
  });

  const messageContent = llmResponse.choices[0].message.content;
  if (typeof messageContent !== 'string') {
    throw new Error('LLM response content is not a string');
  }
  const content = JSON.parse(messageContent);
  console.log(`[Image Generation] Prompt: ${content.prompt}`);
  console.log(`[Image Generation] Caption: ${content.caption}`);

  // 2. Gerar imagem com IA
  const result = await generateImageCore({
    prompt: content.prompt,
  });
  if (!result.url) {
    throw new Error('Failed to generate image: no URL returned');
  }
  const imageUrl = result.url;

  console.log(`[Image Generation] ✅ Imagem gerada: ${imageUrl}`);

  return {
    imageUrl,
    caption: content.caption,
    hashtags: content.hashtags,
  };
}
