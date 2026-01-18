import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { ConnectionState } from '../types';
import { createBlob, PCM_SAMPLE_RATE } from '../utils/audioUtils';

interface UseGeminiLiveProps {
  onTranscriptionUpdate: (text: string, isFinal: boolean) => void;
  systemInstruction?: string;
}

export const useGeminiLive = ({ onTranscriptionUpdate, systemInstruction }: UseGeminiLiveProps) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [error, setError] = useState<string | null>(null);
  
  // Refs for managing audio context and session
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  // Transcription accumulation
  const currentTranscriptionRef = useRef<string>('');

  const disconnect = useCallback(async () => {
    // Cleanup audio resources
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      if (audioContextRef.current.state !== 'closed') {
        await audioContextRef.current.close();
      }
      audioContextRef.current = null;
    }

    setConnectionState(ConnectionState.DISCONNECTED);
    currentTranscriptionRef.current = '';
  }, []);

  const connect = useCallback(async () => {
    try {
      setConnectionState(ConnectionState.CONNECTING);
      setError(null);

      // Initialize Gemini Client
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Setup Audio Context for input
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass({
        sampleRate: PCM_SAMPLE_RATE
      });
      
      try {
        await audioContext.resume();
      } catch (e) {
        console.warn("Audio Context Resume failed", e);
      }
      audioContextRef.current = audioContext;

      // Get Microphone Stream with specific error handling
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            channelCount: 1,
            sampleRate: PCM_SAMPLE_RATE,
          } 
        });
      } catch (err: any) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          throw new Error("Microphone access denied. Please allow microphone permissions in your browser settings.");
        } else if (err.name === 'NotFoundError') {
          throw new Error("No microphone found. Please connect a microphone device.");
        } else if (err.name === 'NotReadableError') {
          throw new Error("Microphone is busy or not readable. Check if another app is using it.");
        } else {
          throw new Error(`Microphone error: ${err.message || 'Unknown error'}`);
        }
      }
      mediaStreamRef.current = stream;

      // Connect to Gemini Live
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO], // Required even if we focus on input transcription
          inputAudioTranscription: {}, // Enable user speech transcription
          systemInstruction: systemInstruction,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
        },
        callbacks: {
          onopen: () => {
            console.log('Gemini Live Session Opened');
            setConnectionState(ConnectionState.CONNECTED);
            
            // Start Audio Processing Pipeline
            const source = audioContext.createMediaStreamSource(stream);
            const processor = audioContext.createScriptProcessor(4096, 1, 1);
            
            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(processor);
            processor.connect(audioContext.destination); // Required for script processor to run
            
            sourceRef.current = source;
            processorRef.current = processor;
          },
          onmessage: (message: LiveServerMessage) => {
            // Handle User Input Transcription
            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              if (text) {
                currentTranscriptionRef.current += text;
                onTranscriptionUpdate(text, false);
              }
            }
          },
          onclose: () => {
            console.log('Gemini Live Session Closed');
            disconnect();
          },
          onerror: (err: any) => {
            console.error('Gemini Live Runtime Error:', err);
            setError('Connection interrupted. The session was closed unexpectedly.');
            disconnect();
          }
        }
      });
      
      // Catch initial connection errors (e.g., Network Error, API Key issues)
      sessionPromise.catch((err: any) => {
        console.error('Gemini Live Connection Failed:', err);
        const errMsg = err.message || err.toString();
        if (errMsg.includes('403')) {
           setError('Authentication failed. Please check your API key.');
        } else if (errMsg.includes('503')) {
           setError('Service temporarily unavailable. Please try again later.');
        } else if (errMsg.includes('Network') || errMsg.includes('fetch')) {
           setError('Network connection failed. Please check your internet connection.');
        } else {
           setError(`Connection failed: ${errMsg}`);
        }
        disconnect();
      });

    } catch (err: any) {
      console.error('Connection Setup Error:', err);
      setError(err.message || 'Failed to start voice typing. Please try again.');
      disconnect();
    }
  }, [disconnect, onTranscriptionUpdate, systemInstruction]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    connectionState,
    error,
    connect,
    disconnect
  };
};