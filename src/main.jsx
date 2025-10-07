import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';

export default function LCMTeacher() {
  const [x, setX] = useState(4);
  const [y, setY] = useState(6);
  const [z, setZ] = useState(8);
  const [guess, setGuess] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSecond, setCurrentSecond] = useState(0);
  const [blinkStates, setBlinkStates] = useState([false, false, false]);
  const [showResult, setShowResult] = useState(false);
  const audioContextRef = useRef(null);
  const timelineRef = useRef(null);

  const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  const lcm = (a, b) => Math.floor((a * b) / gcd(a, b));
  const calculateLCM = () => lcm(lcm(x, y), z);
  const actualLCM = calculateLCM();

  useEffect(() => {
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.log('Audio not supported');
    }
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const playBeep = (frequency = 800, duration = 0.1) => {
    try {
      if (!audioContextRef.current) return;
      
      const oscillator = audioContextRef.current.createOscillator();
      const gainNode = audioContextRef.current.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContextRef.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + duration);
      
      oscillator.start(audioContextRef.current.currentTime);
      oscillator.stop(audioContextRef.current.currentTime + duration);
    } catch (e) {
      console.log('Audio play failed');
    }
  };

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentSecond(prev => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    if (currentSecond === 0) return;

    const newBlinkStates = [
      currentSecond % x === 0,
      currentSecond % y === 0,
      currentSecond % z === 0
    ];

    setBlinkStates(newBlinkStates);

    if (newBlinkStates[0]) playBeep(600, 0.15);
    if (newBlinkStates[1]) playBeep(750, 0.15);
    if (newBlinkStates[2]) playBeep(900, 0.15);

    setTimeout(() => setBlinkStates([false, false, false]), 300);

    if (timelineRef.current) {
        const scrollPosition = (currentSecond * 20) - (timelineRef.current.offsetWidth / 2) + 10;
        timelineRef.current.scrollLeft = scrollPosition;
    }
  }, [currentSecond, x, y, z]);

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentSecond(0);
    setBlinkStates([false, false, false]);
    setShowResult(false);
    setGuess('');
    if (timelineRef.current) {
      timelineRef.current.scrollLeft = 0;
    }
  };

  const handleVerify = () => {
    setShowResult(true);
  };

  const getCommonMultiples = () => {
    const multiples = [];
    for (let i = 1; i <= 100; i++) {
      if (i % x === 0 && i % y === 0 && i % z === 0) {
        multiples.push(i);
      }
    }
    return multiples;
  };

  const commonMultiples = getCommonMultiples();

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)', padding: '32px', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 'bold', textAlign: 'center', marginBottom: '8px', color: '#6b21a8' }}>
          LCM Learning Adventure
        </h1>
        <p style={{ textAlign: 'center', color: '#374151', marginBottom: '32px' }}>
          Watch the lights blink and discover when they sync together!
        </p>

        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 15px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#1e40af' }}>
                Button A blinks every (s):
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={x}
                onChange={(e) => setX(Math.max(1, parseInt(e.target.value) || 1))}
                style={{ width: '100%', padding: '8px 16px', border: '2px solid #93c5fd', borderRadius: '8px' }}
                disabled={isPlaying}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#15803d' }}>
                Button B blinks every (s):
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={y}
                onChange={(e) => setY(Math.max(1, parseInt(e.target.value) || 1))}
                style={{ width: '100%', padding: '8px 16px', border: '2px solid #86efac', borderRadius: '8px' }}
                disabled={isPlaying}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#c2410c' }}>
                Button C blinks every (s):
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={z}
                onChange={(e) => setZ(Math.max(1, parseInt(e.target.value) || 1))}
                style={{ width: '100%', padding: '8px 16px', border: '2px solid #fdba74', borderRadius: '8px' }}
                disabled={isPlaying}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#7c3aed' }}>
                Your guess for the LCM (in seconds):
              </label>
              <input
                type="number"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Enter your guess..."
                style={{ width: '100%', padding: '8px 16px', border: '2px solid #c4b5fd', borderRadius: '8px' }}
              />
            </div>
            <button
              onClick={handleVerify}
              style={{ padding: '8px 24px', background: '#7c3aed', color: 'white', borderRadius: '8px', fontWeight: '600', border: 'none', cursor: 'pointer' }}
            >
              Verify
            </button>
          </div>

          {showResult && (
            <div style={{ 
              marginTop: '16px', 
              padding: '16px', 
              borderRadius: '8px', 
              background: parseInt(guess) === actualLCM ? '#dcfce7' : '#fee2e2',
              border: parseInt(guess) === actualLCM ? '2px solid #4ade80' : '2px solid #f87171'
            }}>
              <p style={{ fontWeight: '600', fontSize: '18px', margin: 0 }}>
                {parseInt(guess) === actualLCM ? '🎉 Correct!' : '❌ Not quite!'}
              </p>
              <p style={{ marginTop: '8px', margin: 0 }}>
                The LCM (Least Common Multiple) is <strong>{actualLCM}</strong> seconds.
              </p>
              {commonMultiples.length > 1 && (
                <p style={{ marginTop: '4px', fontSize: '14px', margin: 0 }}>
                  All common multiples up to 100s: {commonMultiples.join(', ')}
                </p>
              )}
            </div>
          )}
        </div>

        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 15px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937' }}>Animation</h2>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                disabled={currentSecond >= 100}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  padding: '8px 16px', 
                  background: '#2563eb', 
                  color: 'white', 
                  borderRadius: '8px', 
                  border: 'none',
                  cursor: currentSecond >= 100 ? 'not-allowed' : 'pointer',
                  opacity: currentSecond >= 100 ? 0.5 : 1
                }}
              >
                {isPlaying ? '⏸ Pause' : '▶ Play'}
              </button>
              <button
                onClick={handleReset}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  padding: '8px 16px', 
                  background: '#4b5563', 
                  color: 'white', 
                  borderRadius: '8px',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                ↻ Reset
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#7c3aed', marginBottom: '8px' }}>{currentSecond}s</div>
            <div style={{ color: '#6b7280' }}>Current Second</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  width: '128px',
                  height: '128px',
                  borderRadius: '50%',
                  background: blinkStates[0] ? '#3b82f6' : '#93c5fd',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s',
                  transform: blinkStates[0] ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: blinkStates[0] ? '0 10px 20px -5px rgba(59, 130, 246, 0.5)' : 'none'
                }}
              >
                <span style={{ fontSize: '40px', color: 'white' }}>🔊</span>
              </div>
              <p style={{ marginTop: '12px', fontWeight: '600', color: '#1e40af' }}>Button A</p>
              <p style={{ fontSize: '14px', color: '#6b7280' }}>Every {x}s</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  width: '128px',
                  height: '128px',
                  borderRadius: '50%',
                  background: blinkStates[1] ? '#22c55e' : '#86efac',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s',
                  transform: blinkStates[1] ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: blinkStates[1] ? '0 10px 20px -5px rgba(34, 197, 94, 0.5)' : 'none'
                }}
              >
                <span style={{ fontSize: '40px', color: 'white' }}>🔊</span>
              </div>
              <p style={{ marginTop: '12px', fontWeight: '600', color: '#15803d' }}>Button B</p>
              <p style={{ fontSize: '14px', color: '#6b7280' }}>Every {y}s</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div
                style={{
                  width: '128px',
                  height: '128px',
                  borderRadius: '50%',
                  background: blinkStates[2] ? '#f97316' : '#fdba74',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s',
                  transform: blinkStates[2] ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: blinkStates[2] ? '0 10px 20px -5px rgba(249, 115, 22, 0.5)' : 'none'
                }}
              >
                <span style={{ fontSize: '40px', color: 'white' }}>🔊</span>
              </div>
              <p style={{ marginTop: '12px', fontWeight: '600', color: '#c2410c' }}>Button C</p>
              <p style={{ fontSize: '14px', color: '#6b7280' }}>Every {z}s</p>
            </div>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 15px rgba(0,0,0,0.1)', padding: '24px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '16px' }}>Timeline (0-100 seconds)</h2>
          
          <div ref={timelineRef} style={{ overflowX: 'auto', maxHeight: '500px', scrollBehavior: 'smooth' }}>
            <div style={{ width: '2020px', position: 'relative' }}>
              
              {/* Button A bar with numbers */}
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af', marginBottom: '28px' }}>Button A (every {x}s)</div>
                <div style={{ display: 'flex', position: 'relative' }}>
                  {Array.from({ length: 101 }, (_, i) => (
                    <div key={i} style={{ position: 'relative', flexShrink: 0, width: '20px' }}>
                      {/* Number label */}
                      <div style={{
                        position: 'absolute',
                        top: '-28px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '10px',
                        color: i === currentSecond ? '#7c3aed' : '#6b7280',
                        fontWeight: i === currentSecond ? 'bold' : 'normal',
                        minWidth: '15px',
                        textAlign: 'center'
                      }}>
                        {i}
                      </div>
                      {/* Bar */}
                      <div
                        style={{
                          height: '32px',
                          width: '100%',
                          borderRight: '1px solid #e5e7eb',
                          background: i > 0 && i % x === 0 ? '#3b82f6' : '#f3f4f6',
                          outline: i === currentSecond ? '3px solid #7c3aed' : 'none',
                          outlineOffset: '-3px'
                        }}
                      ></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Button B bar with numbers */}
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#15803d', marginBottom: '28px' }}>Button B (every {y}s)</div>
                <div style={{ display: 'flex', position: 'relative' }}>
                  {Array.from({ length: 101 }, (_, i) => (
                    <div key={i} style={{ position: 'relative', flexShrink: 0, width: '20px' }}>
                      {/* Number label */}
                      <div style={{
                        position: 'absolute',
                        top: '-28px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '10px',
                        color: i === currentSecond ? '#7c3aed' : '#6b7280',
                        fontWeight: i === currentSecond ? 'bold' : 'normal',
                        minWidth: '15px',
                        textAlign: 'center'
                      }}>
                        {i}
                      </div>
                      {/* Bar */}
                      <div
                        style={{
                          height: '32px',
                          width: '100%',
                          borderRight: '1px solid #e5e7eb',
                          background: i > 0 && i % y === 0 ? '#22c55e' : '#f3f4f6',
                          outline: i === currentSecond ? '3px solid #7c3aed' : 'none',
                          outlineOffset: '-3px'
                        }}
                      ></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Button C bar with numbers */}
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#c2410c', marginBottom: '28px' }}>Button C (every {z}s)</div>
                <div style={{ display: 'flex', position: 'relative' }}>
                  {Array.from({ length: 101 }, (_, i) => (
                    <div key={i} style={{ position: 'relative', flexShrink: 0, width: '20px' }}>
                      {/* Number label */}
                      <div style={{
                        position: 'absolute',
                        top: '-28px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '10px',
                        color: i === currentSecond ? '#7c3aed' : '#6b7280',
                        fontWeight: i === currentSecond ? 'bold' : 'normal',
                        minWidth: '15px',
                        textAlign: 'center'
                      }}>
                        {i}
                      </div>
                      {/* Bar */}
                      <div
                        style={{
                          height: '32px',
                          width: '100%',
                          borderRight: '1px solid #e5e7eb',
                          background: i > 0 && i % z === 0 ? '#f97316' : '#f3f4f6',
                          outline: i === currentSecond ? '3px solid #7c3aed' : 'none',
                          outlineOffset: '-3px'
                        }}
                      ></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* All Together bar with numbers */}
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#7c3aed', marginBottom: '28px' }}>All Together (LCM)</div>
                <div style={{ display: 'flex', position: 'relative' }}>
                  {Array.from({ length: 101 }, (_, i) => (
                    <div key={i} style={{ position: 'relative', flexShrink: 0, width: '20px' }}>
                       {/* LCM/CM markers */}
                       {commonMultiples.includes(i) && i > 0 && (
                        <div style={{ 
                          position: 'absolute', 
                          top: '-50px', 
                          left: '50%', 
                          transform: 'translateX(-50%)',
                          zIndex: 10
                        }}>
                          <div style={{
                            fontSize: '10px',
                            fontWeight: 'bold',
                            padding: '2px 4px',
                            borderRadius: '4px',
                            background: i === actualLCM ? '#ef4444' : '#facc15',
                            color: i === actualLCM ? 'white' : '#1f2937',
                            whiteSpace: 'nowrap'
                          }}>
                            {i === actualLCM ? 'LCM' : 'CM'}
                          </div>
                        </div>
                      )}
                      {/* Number label */}
                      <div style={{
                        position: 'absolute',
                        top: '-28px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '10px',
                        color: i === currentSecond ? '#7c3aed' : '#6b7280',
                        fontWeight: i === currentSecond ? 'bold' : 'normal',
                        minWidth: '15px',
                        textAlign: 'center'
                      }}>
                        {i}
                      </div>
                      {/* Bar */}
                      <div
                        style={{
                          height: '32px',
                          width: '100%',
                          borderRight: '1px solid #e5e7eb',
                          background: commonMultiples.includes(i) && i > 0 ? '#7c3aed' : '#f3f4f6',
                          outline: i === currentSecond ? '3px solid #7c3aed' : 'none',
                          outlineOffset: '-3px'
                        }}
                      ></div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '16px' }}>
            <p><strong>Legend:</strong> LCM = Least Common Multiple (first time they sync) | CM = Common Multiple</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// The 'root' element is in your public/index.html file
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render your LCMTeacher component
root.render(
  <React.StrictMode>
    <LCMTeacher />
  </React.StrictMode>
);
