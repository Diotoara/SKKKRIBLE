
"use client"
import React, { useEffect, useRef, useState } from "react"

export default function DrawingBoard() {

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const socketRef = useRef<WebSocket | null>(null)
  const [isDrawing, setIsDrawing] = useState<boolean>(false)
  const lastEmitTime = useRef(0);
  const THROTTLE_MS = 5;

  const lastPosition = useRef({x:0,y:0})

  useEffect(()=>{
    const socket = new WebSocket('ws://localhost:8080')
    socketRef.current = socket;
    socket.onopen = () => console.log('Connected to Backend')

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if(data.type==="draw") { 
        const ctx = canvasRef.current?.getContext('2d');
        // if(!ctx) return
        if(ctx) {
          ctx.beginPath();
          ctx.strokeStyle = data.color || "black"
          ctx.lineWidth = 2;
          ctx.lineCap = "round";

          ctx.moveTo(data.lastX, data.lastY)
          ctx.lineTo(data.x, data.y)
          ctx.stroke();

        }
      }
    }

    return ()=>socket.close();
  },[])

  const startDrawing = (e:React.MouseEvent) => {
    const {offsetX, offsetY} = e.nativeEvent;
    lastPosition.current = {x:offsetX,y:offsetY};
    setIsDrawing(true)
  }

  const draw = (e:React.MouseEvent) => {
    if(!isDrawing || !canvasRef.current || !socketRef.current) return;

    const {offsetX,offsetY} = e.nativeEvent;
    const ctx = canvasRef.current.getContext('2d');
    if(!ctx) return;

    ctx.beginPath();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.moveTo(lastPosition.current.x, lastPosition.current.y);
    ctx.lineTo(offsetX,offsetY);
    ctx.stroke();

    const now = Date.now();
    if(now - lastEmitTime.current > THROTTLE_MS ){

      const drawData = {
        type:'draw',
        x: offsetX,
        y: offsetY,
        lastX: lastPosition.current.x,
        lastY: lastPosition.current.y,
        color : "black"
      }

      socketRef.current.send(JSON.stringify(drawData));
      lastEmitTime.current = now;
    }
    lastPosition.current = {x:offsetX,y:offsetY};

        
  }

  return(
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100" >
      <h1 className="flex justify-center text-4xl py-4 font-mono tracking-tight underline underline-offset-2">Scribble Clone</h1>
      <canvas 
      ref={canvasRef}
      onMouseDown={startDrawing}
      onMouseMove={draw}
      onMouseUp={()=>setIsDrawing(false)}
      onMouseLeave={()=>setIsDrawing(false)}
      width={800} 
      height={600} 
      className="bg-white border border-gray-400 shadow-lg cursor-crosshair " />
    </div>
  )
}
