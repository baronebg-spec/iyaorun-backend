/**
 * Voice transcription router
 */
import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { transcribeAudio } from "./_core/voiceTranscription";

export const voiceRouter = router({
  /**
   * Transcribe audio from URL
   */
  transcribe: publicProcedure
    .input(
      z.object({
        audioUrl: z.string().url(),
        language: z.string().optional(),
        prompt: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await transcribeAudio({
        audioUrl: input.audioUrl,
        language: input.language || 'pt',
        prompt: input.prompt,
      });

      // Check if result is an error
      if ('error' in result) {
        throw new Error(result.error);
      }

      return result;
    }),
});
