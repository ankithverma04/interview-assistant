import { apiRequest } from "./queryClient";

export interface QuestionResponse {
  questions: Array<{
    id: string;
    text: string;
    category: string;
    difficulty: string;
  }>;
}

export interface FeedbackResponse {
  overallScore: number;
  feedback: Array<{
    criteria: string;
    score: number;
    tip: string;
  }>;
}

export interface ProgressResponse {
  sessions: Array<{
    date: string;
    score: number;
  }>;
  strengths: string[];
  weaknesses: string[];
}

export const api = {
  getQuestions: async (): Promise<QuestionResponse> => {
    const res = await apiRequest("GET", "/api/connect/questions");
    return res.json();
  },

  submitFeedback: async (sessionId: string): Promise<FeedbackResponse> => {
    const res = await apiRequest("POST", "/api/connect/feedback", { sessionId });
    return res.json();
  },

  getProgress: async (): Promise<ProgressResponse> => {
    const res = await apiRequest("GET", "/api/connect/progress");
    return res.json();
  },

  createSession: async () => {
    const res = await apiRequest("POST", "/api/sessions");
    return res.json();
  },

  submitAnswer: async (sessionId: string, questionId: string, answer: string, voiceRecordingUrl?: string) => {
    const res = await apiRequest("POST", `/api/sessions/${sessionId}/answers`, {
      questionId,
      answer,
      voiceRecordingUrl
    });
    return res.json();
  },

  speechToText: async (audioBlob: Blob): Promise<{ text: string; confidence: number }> => {
    const formData = new FormData();
    formData.append('audio', audioBlob);
    
    const res = await fetch('/api/speech-to-text', {
      method: 'POST',
      body: formData,
      credentials: 'include'
    });
    
    if (!res.ok) {
      throw new Error('Speech recognition failed');
    }
    
    return res.json();
  },

  verifyOtp: async (email: string, code: string) => {
    const res = await apiRequest("POST", "/api/verify-otp", { email, code });
    return res.json();
  },

  resendOtp: async (email: string) => {
    const res = await apiRequest("POST", "/api/resend-otp", { email });
    return res.json();
  }
};
