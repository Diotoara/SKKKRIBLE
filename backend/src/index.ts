
import express from "express"
import { WebSocketServer } from "ws"
import http from "http"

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

wss.on("connection",(ws)=>{
    console.log("user connected",ws.OPEN)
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
        console.log("user disconnected")
    })
})

server.listen(8080,()=>{
    console.log("server is running on http://localhost:8080")
})