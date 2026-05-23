import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * useVoiceAssistant — wraps Web Speech API
 * speak(text)   → text-to-speech
 * listen()      → start voice recognition
 * stop()        → stop recognition
 */
export const useVoiceAssistant = () => {
  const [speaking,     setSpeaking]     = useState(false);
  const [listening,    setListening]    = useState(false);
  const [transcript,   setTranscript]   = useState('');
  const [supported,    setSupported]    = useState(false);
  const recognitionRef = useRef(null);
  const synthRef       = useRef(window.speechSynthesis);

  useEffect(() => {
    const speechAvailable = 'speechSynthesis' in window;
    const recognitionAvailable = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
    setSupported(speechAvailable && recognitionAvailable);
    return () => synthRef.current?.cancel();
  }, []);

  // ── Text-to-Speech ──────────────────────────────────────────────────────────
  const speak = useCallback((text, options = {}) => {
    if (!('speechSynthesis' in window)) return;
    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate  = options.rate  || 0.9;
    utterance.pitch = options.pitch || 1;
    utterance.volume= options.volume|| 1;

    // Prefer a good English voice
    const voices = synthRef.current.getVoices();
    const preferred = voices.find(v =>
      v.name.includes('Google') || v.name.includes('Natural') || v.lang === 'en-US'
    );
    if (preferred) utterance.voice = preferred;

    utterance.onstart  = () => setSpeaking(true);
    utterance.onend    = () => setSpeaking(false);
    utterance.onerror  = () => setSpeaking(false);
    synthRef.current.speak(utterance);
  }, []);

  const stopSpeaking = useCallback(() => {
    synthRef.current?.cancel();
    setSpeaking(false);
  }, []);

  // ── Speech Recognition ──────────────────────────────────────────────────────
  const listen = useCallback((onResult, onError) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onError?.('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart  = () => setListening(true);
    recognition.onend    = () => setListening(false);
    recognition.onerror  = (e) => { setListening(false); onError?.(e.error); };
    recognition.onresult = (e) => {
      const result = e.results[0][0].transcript;
      setTranscript(result);
      onResult?.(result);
    };

    recognition.start();
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  // ── Command Parser for Cooking Mode ────────────────────────────────────────
  const parseCommand = useCallback((text) => {
    const t = text.toLowerCase();
    if (/next|forward|continue|proceed/.test(t))     return 'NEXT';
    if (/previous|back|go back|last/.test(t))        return 'PREV';
    if (/repeat|again|say again|read again/.test(t)) return 'REPEAT';
    if (/stop|pause|quiet|silence/.test(t))          return 'STOP';
    if (/start|begin|read/.test(t))                  return 'READ';
    if (/\d+/.test(t)) {
      const num = t.match(/\d+/)?.[0];
      return `STEP:${num}`;
    }
    return 'UNKNOWN';
  }, []);

  return {
    speak, stopSpeaking, speaking,
    listen, stopListening, listening,
    transcript, parseCommand, supported,
  };
};
