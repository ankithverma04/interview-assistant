import { Button } from "@/components/ui/button";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { useSpeechToText } from "@/hooks/use-speech-to-text";
import { useEffect, useState } from "react";

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
}

export function VoiceRecorder({ onTranscript }: VoiceRecorderProps) {
  const { isRecording, transcript, isProcessing, startRecording, stopRecording, clearTranscript } = useSpeechToText();
  const [recordingTime, setRecordingTime] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  useEffect(() => {
    if (transcript) {
      onTranscript(transcript);
    }
  }, [transcript, onTranscript]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      clearTranscript();
      startRecording();
    }
  };

  return (
    <div className="flex items-center space-x-4">
      <Button
        onClick={handleToggleRecording}
        disabled={isProcessing}
        className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
          isRecording 
            ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' 
            : 'bg-primary text-primary-foreground hover:bg-primary/90'
        }`}
        data-testid={isRecording ? "button-stop-recording" : "button-start-recording"}
      >
        {isProcessing ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : isRecording ? (
          <MicOff className="h-4 w-4 mr-2" />
        ) : (
          <Mic className="h-4 w-4 mr-2" />
        )}
        {isProcessing ? 'Processing...' : isRecording ? 'Stop Recording' : 'Start Recording'}
      </Button>

      {isRecording && (
        <div className="flex items-center text-sm text-muted-foreground" data-testid="recording-indicator">
          <div className="w-3 h-3 bg-destructive rounded-full animate-pulse mr-2"></div>
          Recording... <span className="ml-2 font-mono" data-testid="recording-time">{formatTime(recordingTime)}</span>
        </div>
      )}

      {transcript && !isRecording && (
        <div className="flex items-center text-sm text-accent" data-testid="voice-status">
          <i className="fas fa-check-circle mr-1"></i>
          Speech captured
        </div>
      )}
    </div>
  );
}
