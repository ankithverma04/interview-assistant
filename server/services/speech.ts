export interface SpeechToTextResponse {
  text: string;
  confidence: number;
}

class SpeechService {
  async speechToText(audioBlob: Buffer): Promise<SpeechToTextResponse> {
    // This would integrate with a real speech-to-text service
    // For now, return a mock response for development
    return {
      text: "This is a mock transcription of the audio input.",
      confidence: 0.95
    };
  }
}

export const speechService = new SpeechService();
