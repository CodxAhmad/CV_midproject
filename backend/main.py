from fastapi import FastAPI, Response, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import cv2
from pydantic import BaseModel
from typing import Dict, Any
from video_processor import processor

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def generate_frames(panel="original"):
    while True:
        original, proc1, proc2 = processor.get_frame()
        if original is None:
            break
            
        frame_to_encode = original
        if panel == "processed_1":
            frame_to_encode = proc1
        elif panel == "processed_2":
            frame_to_encode = proc2
            
        ret, buffer = cv2.imencode('.jpg', frame_to_encode)
        if not ret:
            continue
            
        frame_bytes = buffer.tobytes()
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
               
@app.get("/video_feed/{panel}")
def video_feed(panel: str):
    return StreamingResponse(generate_frames(panel), media_type="multipart/x-mixed-replace; boundary=frame")

@app.get("/config/{panel}")
def get_config(panel: str):
    if panel in processor.configs:
        return processor.configs[panel]
    return {}

@app.post("/config/{panel}")
async def update_config(panel: str, payload: Dict[str, Any]):
    if panel in processor.configs:
        # Merge new configs
        for k, v in payload.items():
            processor.configs[panel][k] = v
        return {"status": "success", "config": processor.configs[panel]}
    return {"status": "error", "message": "Panel not found"}
