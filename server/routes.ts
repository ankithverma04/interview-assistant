import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { emailService } from "./services/email";
import { speechService } from "./services/speech";
import { insertQuestionSchema, verifyOtpSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // OTP verification route
  app.post("/api/verify-otp", async (req, res) => {
    try {
      const { email, code } = verifyOtpSchema.parse(req.body);
      
      const otp = await storage.getValidOtp(email, code);
      if (!otp) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
      }

      // Mark user as verified
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      await storage.updateUser(user.id, { isVerified: true });
      await storage.deleteOtp(otp.id);

      // Log the user in
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Login failed" });
        }
        res.json({ message: "Email verified successfully", user });
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // Resend OTP
  app.post("/api/resend-otp", async (req, res) => {
    try {
      const { email } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.isVerified) {
        return res.status(400).json({ message: "User already verified" });
      }

      // Generate new OTP
      const code = Math.random().toString().slice(2, 8);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await storage.createOtp({ email, code, expiresAt });
      await emailService.sendOTPEmail(email, code);

      res.json({ message: "OTP resent successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to resend OTP" });
    }
  });

  // Get questions for interview
  app.get("/api/connect/questions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const allQuestions = await storage.getAllQuestions();
      
      // If no questions exist, seed some default questions
      if (allQuestions.length === 0) {
        await seedDefaultQuestions();
        const questions = await storage.getAllQuestions();
        return res.json({ questions: questions.slice(0, 5) });
      }

      // Return random 5 questions
      const shuffled = allQuestions.sort(() => 0.5 - Math.random());
      res.json({ questions: shuffled.slice(0, 5) });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  // Submit interview feedback
  app.post("/api/connect/feedback", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { sessionId } = req.body;
      
      // Generate mock feedback scores
      const feedbackItems = [
        { criteria: "Relevance", score: Math.floor(Math.random() * 20) + 70, tip: "Stay more focused on key terms and concepts." },
        { criteria: "Clarity", score: Math.floor(Math.random() * 20) + 60, tip: "Structure your answers with clear introduction, body, and conclusion." },
        { criteria: "Confidence", score: Math.floor(Math.random() * 20) + 75, tip: "Great delivery! Keep practicing to maintain this level." },
        { criteria: "Technical Depth", score: Math.floor(Math.random() * 20) + 65, tip: "Include more specific technical details and examples." }
      ];

      // Save feedback to database
      for (const item of feedbackItems) {
        await storage.createFeedback({
          sessionId,
          criteria: item.criteria,
          score: item.score,
          tip: item.tip
        });
      }

      const overallScore = Math.floor(feedbackItems.reduce((sum, item) => sum + item.score, 0) / feedbackItems.length);
      
      // Update session with overall score
      await storage.updateSession(sessionId, {
        overallScore,
        status: "completed",
        endedAt: new Date()
      });

      res.json({
        overallScore,
        feedback: feedbackItems
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate feedback" });
    }
  });

  // Get user progress
  app.get("/api/connect/progress", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const sessions = await storage.getUserSessions(req.user.id);
      const completedSessions = sessions.filter(s => s.status === "completed" && s.overallScore !== null);

      const progressData = completedSessions.map(session => ({
        date: session.endedAt?.toISOString().split('T')[0] || session.startedAt.toISOString().split('T')[0],
        score: session.overallScore || 0
      }));

      // Mock strengths and weaknesses based on recent performance
      const strengths = ["Technical Knowledge", "Communication", "Problem Solving"];
      const weaknesses = ["Answer Structure", "Time Management", "Specific Examples"];

      res.json({
        sessions: progressData,
        strengths,
        weaknesses
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch progress data" });
    }
  });

  // Start interview session
  app.post("/api/sessions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const session = await storage.createSession({
        userId: req.user.id
      });

      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to create session" });
    }
  });

  // Submit answer
  app.post("/api/sessions/:sessionId/answers", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { sessionId } = req.params;
      const { questionId, answer, voiceRecordingUrl } = req.body;

      const answerRecord = await storage.createAnswer({
        sessionId,
        questionId,
        answer,
        voiceRecordingUrl
      });

      res.json(answerRecord);
    } catch (error) {
      res.status(500).json({ message: "Failed to save answer" });
    }
  });

  // Speech to text endpoint
  app.post("/api/speech-to-text", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      // In a real implementation, you would process the audio data
      const result = await speechService.speechToText(req.body);
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Speech processing failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Seed default questions
async function seedDefaultQuestions() {
  const defaultQuestions = [
    {
      text: "What is the difference between supervised and unsupervised learning in machine learning?",
      category: "machine-learning",
      difficulty: "medium"
    },
    {
      text: "Explain how a hash table works and its time complexity for basic operations.",
      category: "algorithms",
      difficulty: "medium"
    },
    {
      text: "What is overfitting in machine learning and how can you prevent it?",
      category: "machine-learning",
      difficulty: "medium"
    },
    {
      text: "Design a URL shortening service like bit.ly. How would you handle millions of requests?",
      category: "system-design",
      difficulty: "hard"
    },
    {
      text: "Explain the difference between SQL and NoSQL databases.",
      category: "databases",
      difficulty: "easy"
    },
    {
      text: "How do you detect a cycle in a linked list?",
      category: "algorithms",
      difficulty: "medium"
    },
    {
      text: "What are the ACID properties in database systems?",
      category: "databases",
      difficulty: "medium"
    },
    {
      text: "Explain the concept of Big O notation with examples.",
      category: "algorithms",
      difficulty: "easy"
    },
    {
      text: "How would you design a chat system for real-time messaging?",
      category: "system-design",
      difficulty: "hard"
    },
    {
      text: "What is the difference between REST and GraphQL APIs?",
      category: "web-development",
      difficulty: "medium"
    }
  ];

  for (const question of defaultQuestions) {
    await storage.createQuestion(question);
  }
}
