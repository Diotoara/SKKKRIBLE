
import express from "express"
import { WebSocketServer, WebSocket } from "ws"
import http from "http"

interface ExtWebSocket extends WebSocket {
    id?: string;
}

interface DrawData {
    type : 'draw',
    x : number,
    y : number,
    lastX : number,
    lastY : number,
    color : string
}

const app = express();
const server = http.createServer(app)
const wss = new WebSocketServer({server})

wss.on("connection",(ws:ExtWebSocket)=>{
    ws.id = Math.random().toString(36).substring(7);
    console.log("user connected :",ws.id )
    ws.send(JSON.stringify({
        type : 'init',
        userId : ws.id
    }))

    ws.on("message",(data)=>{
        try {
            const message:DrawData = JSON.parse(data.toString());
            
            if(message.type ==="draw" ){
                const payload = JSON.stringify(message)

                wss.clients.forEach((client)=>{ 
                    if(client!=ws && client.readyState===1){
                        console.log(payload)
                        client.send(payload)
                    }
                })
            }
    
        } catch (error) {
            console.error("Invalid JSON received")
        }
    })


    ws.on("close",()=>{
        console.log("user ", ws.id ,"disconnected")
    })
})

server.listen(8080,()=>{
    console.log("server is running on http://localhost:8080")
})