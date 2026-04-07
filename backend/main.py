from fastapi import FastAPI, Response, Request, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import cv2
import time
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
            # Prevent the SSE connection from dropping by waiting and continuing
            time.sleep(0.1)
            continue
            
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

@app.post("/source/capture")
async def capture_source():
    success = processor.capture_webcam_image()
    return {"status": "success" if success else "error"}

@app.post("/source/upload")
async def upload_source(file: UploadFile = File(...)):
    contents = await file.read()
    success = processor.set_upload_image(contents)
    return {"status": "success" if success else "error"}

@app.post("/source/video")
async def video_source():
    processor.set_video_mode()
    return {"status": "success"}
