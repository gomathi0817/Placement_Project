import { useState, useEffect, useRef } from 'react';

interface UseSpeechToTextReturn {
  isListening: boolean;
  transcript: string;
  error: string | null;
  supported: boolean;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  simulateSpeech: (text: string) => void;
}

export const useSpeechToText = (): UseSpeechToTextReturn => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState<boolean>(true);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check compatibility
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setTranscript(prev => prev + ' ' + finalTranscript.trim());
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          setError('Microphone permission denied.');
        } else {
          setError(`Speech error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (e) {
      console.error(e);
      setSupported(false);
    }
  }, []);

  const startListening = () => {
    if (!supported || !recognitionRef.current) {
      // Simulate speech for environments where microphone isn't allowed or supported
      setError(null);
      setIsListening(true);
      return;
    }
    
    try {
      setError(null);
      recognitionRef.current.start();
    } catch (err) {
      console.error(err);
      setError('Failed to start speech recognition.');
    }
  };

  const stopListening = () => {
    if (!supported || !recognitionRef.current) {
      setIsListening(false);
      return;
    }
    
    try {
      recognitionRef.current.stop();
    } catch (err) {
      console.error(err);
    }
  };

  const resetTranscript = () => {
    setTranscript('');
    setError(null);
  };

  // Mock simulation for testing purposes
  const simulateSpeech = (text: string) => {
    setIsListening(true);
    setTimeout(() => {
      setTranscript(prev => (prev ? prev + ' ' + text : text));
      setIsListening(false);
    }, 1500);
  };

  return {
    isListening,
    transcript,
    error,
    supported,
    startListening,
    stopListening,
    resetTranscript,
    simulateSpeech
  };
};
