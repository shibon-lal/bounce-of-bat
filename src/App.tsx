import { useEffect, useRef, useState } from 'react';
import './App.css';

function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef<HTMLDivElement | null>(null);
  const paddleRef = useRef<HTMLDivElement | null>(null);
  const intervalRef = useRef<number | null>(null);

  const [paddleX, setPaddleX] = useState(200);
  const [ballPosition, setBallPosition] = useState({ x: 100, y: 100 });
  const [ballVelocity, setBallVelocity] = useState({ vx: 3, vy: 4 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const moveSpeed = 20;
  const paddleWidth = 100;

  const resetGame = () => {
    setBallPosition({ x: 100, y: 100 });
    setBallVelocity({ vx: 3, vy: 4 });
    setScore(0);
    setGameOver(false);
  };

  const isCollision = (): boolean => {
    if (!ballRef.current || !paddleRef.current) return false;
    const ballRect = ballRef.current.getBoundingClientRect();
    const paddleRect = paddleRef.current.getBoundingClientRect();

    return !(
      ballRect.right < paddleRect.left ||
      ballRect.left > paddleRect.right ||
      ballRect.bottom < paddleRect.top ||
      ballRect.top > paddleRect.bottom
    );
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;

      if (e.key === 'ArrowLeft') {
        setPaddleX((prev) => Math.max(prev - moveSpeed, 0));
      } else if (e.key === 'ArrowRight') {
        if (containerRef.current) {
          const maxRight = containerRef.current.clientWidth - paddleWidth;
          setPaddleX((prev) => Math.min(prev + moveSpeed, maxRight));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver) return;

    intervalRef.current = window.setInterval(() => {
      setBallPosition((prev) => {
        const container = containerRef.current;
        if (!container) return prev;

        const newX = prev.x + ballVelocity.vx;
        const newY = prev.y + ballVelocity.vy;
        let { vx, vy } = ballVelocity;

        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;

        // Wall collision
        if (newX <= 0 || newX >= containerWidth - 20) {
          vx = -vx;
        }

        if (newY <= 0) {
          vy = -vy;
        }

        // Paddle collision
        if (isCollision()) {
          vy = -Math.abs(vy); // Always bounce up
          setScore((prev) => prev + 1);
        }

        // Bottom out - game over
        if (newY >= containerHeight - 20) {
          clearInterval(intervalRef.current!);
          setGameOver(true);
        }

        setBallVelocity({ vx, vy });
        return { x: newX, y: newY };
      });
    }, 20);

    return () => clearInterval(intervalRef.current!);
  }, [ballPosition, ballVelocity, gameOver]);


  //incrase the speed
  useEffect(() => {
    if (score !== 0 && score % 100 === 0) {
      setBallVelocity((prev) => {
        const maxSpeed = 15;
        return {
          vx: Math.sign(prev.vx) * Math.min(Math.abs(prev.vx) * 1.2, maxSpeed),
          vy: Math.sign(prev.vy) * Math.min(Math.abs(prev.vy) * 1.2, maxSpeed),
        };
      });
    }
  }, [score]);

  return (
    <div className="h-screen w-screen flex flex-col items-center bg-gray-100">
      {/* Header */}
      <div className="w-full p-4 bg-white shadow text-center fixed top-0 z-10">
        <h1 className="text-2xl font-bold">Bounce Off Bat</h1>
        <p className="text-gray-600">Score: {score}</p>
      </div>

      {/* Game Area */}
      <div
        className="flex-1 mt-16 w-full flex justify-center items-center"
      >
        <div
          className="relative bg-blue-200 w-[80%] h-[70vh] overflow-hidden rounded-lg shadow-lg"
          ref={containerRef}
        >
          {/* Ball */}
          <div
            ref={ballRef}
            style={{
              position: 'absolute',
              width: 20,
              height: 20,
              borderRadius: '50%',
              backgroundColor: 'blue',
              transform: `translate(${ballPosition.x}px, ${ballPosition.y}px)`,
              transition: 'transform 0.02s linear',
            }}
          />

          {/* Paddle */}
          <div
            ref={paddleRef}
            className="absolute bottom-0 h-4 bg-amber-800 rounded"
            style={{
              width: `${paddleWidth}px`,
              left: `${paddleX}px`,
              transition: 'left 0.05s linear',
            }}
          />
        </div>
      </div>

      {/* Game Over */}
      {gameOver && (
        <div className="fixed inset-0 bg-white/55 bg-opacity-50 flex flex-col items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow text-center">
            <h2 className="text-xl font-bold mb-2">Game Over</h2>
            <p className="mb-4">Your Score: {score}</p>
            <button
              onClick={resetGame}
              className="bg-blue-500 rounded hover:bg-blue-600"
            >
              Restart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
