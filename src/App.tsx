import { useRef, useState } from "react";

declare const Pose: any;
declare const Camera: any;

export default function App() {
  const [status, setStatus] = useState("Press the button to test");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  async function startMediaPipe() {
    setStatus("Loading MediaPipe...");

    const video = videoRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    const pose = new Pose({
      locateFile: (file: string) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`,
    });

    pose.setOptions({
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    pose.onResults((results: any) => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
        if (results.poseLandmarks) {
            setStatus(`Pose detected! ${results.poseLandmarks.length} landmarks`);
            for (const lm of results.poseLandmarks) {
                ctx.beginPath();
                ctx.arc(lm.x * canvas.width, lm.y * canvas.height, 5, 0, Math.PI *2);
                ctx.fillStyle = "red";
                ctx.fill();
            }
        }
    });

    const camera = new Camera(video, {
      onFrame: async () => {
        await pose.send({ image: video });
      },
      width: 640,
      height: 480,
    });

    await camera.start();
    setStatus("Camera running...");
  }

  return (
    <div>
      <h1>MediaPipe Test</h1>
      <button onClick={startMediaPipe}>Start MediaPipe</button>
      <p>{status}</p>
      <video ref={videoRef} style={{ display: "none" }} playsInline />
      <canvas ref={canvasRef} width={640} height={480} style={{ display: "block", border: "2px solid red" }} />
    </div>
  );
}
