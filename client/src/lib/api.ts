import { apiRequest } from "./queryClient";

export interface StartInterviewResponse {
  sessionId: string;
  question: {
    id: string;
    text: string;
    category: string;
    difficulty: string;
  };
}

export interface NextQuestionResponse {
  question: {
    id: string;
    text: string;
    category: string;
    difficulty: string;
  } | null;
  isCompleted: boolean;
}

export interface FeedbackResponse {
  criteria: string;
  score: number;
  tip: string;
}

export interface ProgressResponse {
  sessions: Array<{
    id: string;
    date: string;
    score: number;
    status: string;
  }>;
  averageScore: number;
  totalSessions: number;
  strengths: string[];
  weaknesses: string[];
}

export const api = {
  // Start interview - gets first question and creates session
  startInterview: async (): Promise<StartInterviewResponse> => {
    const res = await apiRequest("POST", "/api/connect/questions");
    return res.json();
  },

  // Get next question based on last response
  getNextQuestion: async (sessionId: string, lastQuestionId: string, answer: string): Promise<NextQuestionResponse> => {
    const res = await apiRequest("POST", "/api/connect/next", { 
      sessionId, 
      lastQuestionId, 
      answer 
    });
    return res.json();
  },

  // Get feedback for specific response
  getFeedback: async (sessionId: string, questionId: string, answer: string): Promise<FeedbackResponse> => {
    const res = await apiRequest("POST", "/api/connect/feedback", { 
      sessionId, 
      questionId, 
      answer 
    });
    return res.json();
  },

  // Get progress and session history
  getProgress: async (): Promise<ProgressResponse> => {
    const res = await apiRequest("GET", "/api/connect/progress");
    return res.json();
  },

  // Legacy methods for backwards compatibility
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

  // Final feedback for completed session
  submitFeedback: async (sessionId: string): Promise<{ overallScore: number; feedback: FeedbackResponse[] }> => {
    const res = await apiRequest("POST", "/api/connect/feedback", { sessionId });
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
