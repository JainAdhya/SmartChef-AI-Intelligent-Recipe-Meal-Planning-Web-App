import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRecipeState } from '../context/RecipeProvider';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { useToast } from '../context/ToastContext';

const C = {
  darkGreen:   "#0A3323",
  lightGreen:  "#839958",
  beige:       "#F7F4D5",
  rosyBrown:   "#D3968C",
  midnight:    "#105666",
};

export default function CookingMode() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useRecipeState();
  const { speak, stopSpeaking, speaking, listen, listening, parseCommand, supported } = useVoiceAssistant();

  const [recipe, setRecipe]           = useState(null);
  const [step, setStep]               = useState(0);
  const [servings, setServings]       = useState(1);
  const [loading, setLoading]         = useState(true);
  const [explanation, setExplanation] = useState('');
  const [explainLoading, setExplainLoading] = useState(false);
  const [timeLeft, setTimeLeft]       = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Helper to extract authentication parameters from the localized cache structure
  const getAuthHeaders = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const token = userInfo?.token || userInfo?.user?.token;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  };

  useEffect(() => {
    setLoading(true);
    fetch(`/api/recipes/${id}`, { headers: getAuthHeaders() })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        setRecipe(data.recipe);
        setServings(data.recipe.servings || 1);
      })
      .catch(() => { 
        toast.error('Recipe not found'); 
        navigate('/recipes'); 
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Countdown timer processing interval loop logic
  useEffect(() => {
    if (!timerRunning || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setTimerRunning(false);
          speak('Time is up! Your processing phase is complete.');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft, speak]);

  const currentStep = recipe?.steps?.[step];
  const scale = recipe ? servings / (recipe.servings || 1) : 1;
  const progress = recipe ? ((step + 1) / recipe.steps.length) * 100 : 0;

  const readStep = useCallback(() => {
    if (!currentStep) return;
    speak(`Step ${currentStep.stepNumber}. ${currentStep.instruction}`);
  }, [currentStep, speak]);

  const goNext = useCallback(() => {
    if (!recipe) return;
    if (step < recipe.steps.length - 1) {
      const next = step + 1;
      setStep(next);
      setExplanation('');
      const nextStep = recipe.steps[next];
      speak(`Step ${nextStep.stepNumber}. ${nextStep.instruction}`);
    } else {
      speak('Congratulations! You have completed all steps. Enjoy your meal!');
      toast.success('🎉 Recipe complete! Enjoy your meal!');
    }
  }, [step, recipe, speak, toast]);

  const goPrev = useCallback(() => {
    if (step > 0) {
      const prev = step - 1;
      setStep(prev);
      setExplanation('');
      speak(`Going back. Step ${recipe.steps[prev].stepNumber}. ${recipe.steps[prev].instruction}`);
    }
  }, [step, recipe, speak]);

  const startVoiceControl = () => {
    listen(
      (transcript) => {
        const cmd = parseCommand(transcript);
        if (cmd === 'NEXT')          goNext();
        else if (cmd === 'PREV')     goPrev();
        else if (cmd === 'REPEAT')   readStep();
        else if (cmd === 'STOP')     stopSpeaking();
        else if (cmd === 'READ')     readStep();
        else if (cmd.startsWith('STEP:')) {
          const num = parseInt(cmd.split(':')[1]) - 1;
          if (num >= 0 && num < recipe.steps.length) {
            setStep(num);
            speak(recipe.steps[num].instruction);
          }
        }
      },
      (err) => toast.error(`Voice error: ${err}`)
    );
  };

  const explainStep = async () => {
    if (!currentStep) return;
    setExplainLoading(true);
    try {
      const response = await fetch('/api/ai/explain-step', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          step: currentStep.instruction,
          recipe: recipe.title,
        })
      });

      if (!response.ok) throw new Error();
      const data = await response.json();
      setExplanation(data.explanation);
    } catch { 
      toast.error('AI explanation service unavailable'); 
    } finally { 
      setExplainLoading(false); 
    }
  };

  const startTimer = () => {
    if (currentStep?.duration > 0) {
      setTimeLeft(currentStep.duration * 60);
      setTimerRunning(true);
    }
  };

  const formatTime = (s) => `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;

  if (loading) {
    return (
      <div style={{ background: C.beige, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: 48, height: 48, border: `4px solid rgba(10,51,35,0.1)`, borderTopColor: C.darkGreen, borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!recipe || !currentStep) return null;

  return (
    <div style={{ minHeight: '100vh', background: C.beige, padding: '40px 24px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 840, margin: '0 auto' }}>
        
        {/* Upper Identity Parameter Header Section */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: C.darkGreen, margin: '0 0 4px', letterSpacing: '-0.02em' }}>🍳 Cooking: {recipe.title}</h1>
            <p style={{ color: C.midnight, fontSize: 14, fontWeight: 600, margin: 0 }}>
              Step {step + 1} of {recipe.steps.length}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: C.darkGreen, textTransform: 'uppercase' }}>Servings:</label>
              <input type="number" min={1} max={50} value={servings}
                onChange={e => setServings(Math.max(1, Number(e.target.value)))}
                style={{ width: 56, padding: '6px', textAlign: 'center', border: '1.5px solid rgba(10,51,35,0.15)', borderRadius: 8, fontWeight: 700, color: C.darkGreen, outline: 'none' }} />
            </div>
            <button style={{ background: '#fff', color: C.rosyBrown, border: `1.5px solid rgba(211,150,140,0.3)`, padding: '8px 16px', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }} onClick={() => navigate(`/recipes/${id}`)}>✕ Exit</button>
          </div>
        </div>

        {/* Modular Continuous Horizontal Progress Bar Component */}
        <div style={{ height: 8, background: 'rgba(10,51,35,0.06)', borderRadius: 4, marginBottom: 36, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: C.lightGreen, borderRadius: 4, transition: 'width 0.4s ease' }} />
        </div>

        {/* Primary Interactive Workspace Step Execution Card */}
        <div style={{
          background: '#fff', border: '1px solid rgba(10,51,35,0.05)',
          borderRadius: 20, padding: 36, marginBottom: 28,
          borderLeft: `5px solid ${C.darkGreen}`,
          boxShadow: '0 10px 30px rgba(10,51,35,0.015)'
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%',
              background: C.darkGreen, color: C.beige,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 800, flexShrink: 0,
            }}>
              {currentStep.stepNumber}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 19, lineHeight: 1.7, fontWeight: 600, color: C.darkGreen, margin: 0 }}>{currentStep.instruction}</p>
              
              {currentStep.duration > 0 && (
                <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 14, color: C.midnight, fontWeight: 600 }}>⏱️ Target: {currentStep.duration} min</span>
                  {!timerRunning ? (
                    <button style={{ background: C.midnight, color: C.beige, border: 'none', padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer' }} onClick={startTimer}>▶ Start Countdown</button>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(10,51,35,0.04)', padding: '4px 12px', borderRadius: 8 }}>
                      <span style={{
                        fontSize: 18, fontWeight: 700, color: timeLeft < 60 ? C.rosyBrown : C.lightGreen,
                        fontFamily: 'monospace',
                      }}>{formatTime(timeLeft)}</span>
                      <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 14, color: C.midnight, padding: 0 }} onClick={() => setTimerRunning(false)}>⏸</button>
                    </div>
                  )}
                </div>
              )}
              
              {currentStep.tips && (
                <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(191,161,95,0.06)', borderLeft: '3px solid #bfa15f', borderRadius: '0 8px 8px 0', fontSize: 13, color: C.darkGreen, fontWeight: 500 }}>
                  💡 <strong>Pro operational tip:</strong> {currentStep.tips}
                </div>
              )}
            </div>
          </div>

          {/* AI Explanation Injection Dynamic Box Layer */}
          {explanation && (
            <div style={{ marginTop: 24, padding: '16px 20px', background: C.beige, border: `1px solid rgba(131,153,88,0.2)`, borderRadius: 12, fontSize: 14, lineHeight: 1.6 }}>
              <strong style={{ color: C.darkGreen, display: 'block', marginBottom: 4 }}>🤖 Computational AI Structural Breakdown:</strong>
              <p style={{ margin: 0, color: C.midnight, fontWeight: 500 }}>{explanation}</p>
            </div>
          )}
        </div>

        {/* Structural Operational Trigger Actions Row Panel */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 32 }}>
          <button style={{ background: speaking ? 'rgba(16,86,102,0.1)' : C.midnight, color: speaking ? C.midnight : C.beige, border: 'none', padding: '12px 24px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: speaking ? 'not-allowed' : 'pointer' }} onClick={readStep} disabled={speaking}>
            {speaking ? '🔊 Emitting Audio...' : '🔊 Read Instructions Out Loud'}
          </button>
          {speaking && (
            <button style={{ background: 'transparent', color: C.rosyBrown, border: `1.5px solid ${C.rosyBrown}`, padding: '11px 20px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer' }} onClick={stopSpeaking}>⏹ Stop Audio</button>
          )}
          <button style={{ background: 'transparent', color: C.darkGreen, border: `1.5px solid ${C.darkGreen}`, padding: '11px 20px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer' }} onClick={explainStep} disabled={explainLoading}>
            {explainLoading ? 'Analyzing...' : '🤖 Explain Chemical Mechanics'}
          </button>
          {supported && (
            <button onClick={startVoiceControl} disabled={listening}
              style={{ background: 'transparent', border: `1.5px solid ${listening ? C.lightGreen : C.midnight}`, color: listening ? C.lightGreen : C.midnight, padding: '11px 20px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
              {listening ? '🎙️ Matrix Listening Mode Active...' : '🎙️ Engage Voice Control Loop'}
            </button>
          )}
        </div>

        {/* Conditional command helper documentation tip panel */}
        {supported && (
          <div style={{ fontSize: 12, fontWeight: 500, color: C.midnight, marginBottom: 32, padding: '10px 14px', background: 'rgba(10,51,35,0.03)', borderRadius: 10, border: '1px solid rgba(10,51,35,0.05)' }}>
            <strong>Supported Voice Token Modifiers:</strong> "next step" · "previous step" · "repeat" · "stop" · "go to step 3"
          </div>
        )}

        {/* Footer Navigation Segment Progression Row Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(10,51,35,0.06)', paddingTop: 24 }}>
          <button style={{ background: 'transparent', color: step === 0 ? 'rgba(10,51,35,0.2)' : C.darkGreen, border: `1.5px solid ${step === 0 ? 'rgba(10,51,35,0.1)' : C.darkGreen}`, padding: '10px 24px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: step === 0 ? 'not-allowed' : 'pointer' }} onClick={goPrev} disabled={step === 0}>
            ← Previous Step
          </button>

          {/* Iterative positional tracking slider dots arrays tracking */}
          <div style={{ display: 'flex', gap: 6 }}>
            {recipe.steps.map((_, i) => (
              <button key={i} onClick={() => { setStep(i); setExplanation(''); }}
                style={{
                  width: i === step ? 24 : 8, height: 8, borderRadius: 4,
                  background: i === step ? C.darkGreen : i < step ? C.lightGreen : 'rgba(10,51,35,0.1)',
                  border: 'none', cursor: 'pointer', transition: 'all 0.2s ease', padding: 0,
                }} />
            ))}
          </div>

          <button style={{ background: C.darkGreen, color: C.beige, border: 'none', padding: '12px 28px', borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 12px rgba(10,51,35,0.15)' }} onClick={goNext}>
            {step === recipe.steps.length - 1 ? '🎉 Finish Assembly!' : 'Next Step →'}
          </button>
        </div>

        {/* Bottom Context-Driven Components Breakdown Layout Summary */}
        <div style={{ marginTop: 36, padding: '24px', background: '#fff', border: '1px solid rgba(10,51,35,0.04)', borderRadius: 16, boxShadow: '0 4px 20px rgba(10,51,35,0.005)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: C.darkGreen, marginBottom: 14 }}>📋 Quick Ingredients Reference ({servings} servings)</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {recipe.ingredients?.map((ing, i) => (
              <span key={i} style={{
                padding: '6px 14px', background: C.beige, fontWeight: 600,
                border: '1px solid rgba(131,153,88,0.15)', borderRadius: 20, fontSize: 13, color: C.darkGreen
              }}>
                {Math.round(ing.quantity * scale * 10) / 10} {ing.unit} {ing.name}
              </span>
            ))}
          </div>
        </div>
        
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}