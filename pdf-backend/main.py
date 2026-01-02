import os
import uuid
import subprocess
import time
import shutil
import platform
from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from starlette.requests import Request
from PIL import Image
from PyPDF2 import PdfMerger
from apscheduler.schedulers.background import BackgroundScheduler
from fastapi.staticfiles import StaticFiles

# --- RATE LIMITING IMPORTS ---
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

# --- INITIALIZE RATE LIMITER ---
limiter = Limiter(key_func=get_remote_address, default_limits=["100/day"])
app = FastAPI()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- SMART CONFIGURATION (Detects Windows vs Linux) ---
if platform.system() == "Windows":
    # Paths for your local Windows machine
    GHOSTSCRIPT_PATH = r"C:\Program Files\gs\gs10.06.0\bin\gswin64c.exe" 
    LIBREOFFICE_PATH = r"C:\Program Files\LibreOffice\program\soffice.exe"
else:
    # Paths for WSL, Docker, and DigitalOcean (Linux)
    GHOSTSCRIPT_PATH = "gs" 
    LIBREOFFICE_PATH = "soffice"

UPLOAD_DIR = "temp_storage"
MAX_IMAGE_COUNT = 20 
os.makedirs(UPLOAD_DIR, exist_ok=True)

# --- HELPER FUNCTIONS ---

def check_disk_space():
    """Guard: Ensures at least 500MB is free on the server."""
    total, used, free = shutil.disk_usage("/")
    if free < 500 * 1024 * 1024:
        raise HTTPException(status_code=507, detail="Server storage busy. Please try later.")

def cleanup_files(paths: list):
    """Immediate cleanup for successful tasks."""
    time.sleep(5) 
    for path in paths:
        try:
            if os.path.exists(path):
                if os.path.isdir(path): shutil.rmtree(path)
                else: os.remove(path)
        except Exception: pass

def janitor_cleanup():
    """Janitor: Deletes forgotten files older than 60 minutes."""
    now = time.time()
    if os.path.exists(UPLOAD_DIR):
        for filename in os.listdir(UPLOAD_DIR):
            file_path = os.path.join(UPLOAD_DIR, filename)
            if os.stat(file_path).st_mtime < now - 3600:
                try:
                    if os.path.isfile(file_path): os.remove(file_path)
                    elif os.path.isdir(file_path): shutil.rmtree(file_path)
                except Exception: pass

# Start Janitor Scheduler
scheduler = BackgroundScheduler()
scheduler.add_job(janitor_cleanup, 'interval', minutes=30)
scheduler.start()

# --- 1. WORD/PPT TO PDF ---
@app.post("/convert-doc")
@limiter.limit("5/minute")
async def convert_document(request: Request, background_tasks: BackgroundTasks, files: list[UploadFile] = File(...)):
    check_disk_space()
    file = files[0]
    job_id = str(uuid.uuid4())
    ext = os.path.splitext(file.filename)[1].lower()
    input_path = os.path.join(UPLOAD_DIR, f"in_{job_id}{ext}")
    
    with open(input_path, "wb") as buffer:
        buffer.write(await file.read())

    try:
        subprocess.run([
            LIBREOFFICE_PATH, "--headless", "--convert-to", "pdf",
            "--outdir", UPLOAD_DIR, input_path
        ], check=True, capture_output=True, timeout=90)
        
        output_path = os.path.join(UPLOAD_DIR, f"in_{job_id}.pdf")
        background_tasks.add_task(cleanup_files, [input_path, output_path])
        return FileResponse(output_path, filename=f"GoFileTools_{os.path.splitext(file.filename)[0]}.pdf")
    except Exception as e:
        cleanup_files([input_path])
        raise HTTPException(status_code=500, detail="Conversion Engine Error")

# --- 2. IMAGES TO PDF ---
@app.post("/image-tool")
@limiter.limit("5/minute")
async def image_to_pdf(request: Request, background_tasks: BackgroundTasks, files: list[UploadFile] = File(...)):
    if len(files) > MAX_IMAGE_COUNT:
        raise HTTPException(status_code=400, detail="Too many images.")
    
    job_id = str(uuid.uuid4())
    temp_image_paths = []
    
    try:
        image_list = []
        for file in files:
            ext = os.path.splitext(file.filename)[1].lower()
            path = os.path.join(UPLOAD_DIR, f"img_{uuid.uuid4()}{ext}")
            with open(path, "wb") as buffer:
                buffer.write(await file.read())
            temp_image_paths.append(path)
            img = Image.open(path).convert("RGB")
            image_list.append(img)

        output_path = os.path.join(UPLOAD_DIR, f"bulk_{job_id}.pdf")
        image_list[0].save(output_path, "PDF", save_all=True, append_images=image_list[1:])
        background_tasks.add_task(cleanup_files, temp_image_paths + [output_path])
        return FileResponse(output_path, filename="GoFileTools_Images.pdf")
    except Exception:
        background_tasks.add_task(cleanup_files, temp_image_paths)
        raise HTTPException(status_code=500, detail="Image processing error.")

# --- 3. COMPRESS TO SIZE ---
@app.post("/compress-to-size")
@limiter.limit("3/minute")
async def compress_to_size(request: Request, background_tasks: BackgroundTasks, files: list[UploadFile] = File(...), target_kb: int = Form(...)):
    check_disk_space()
    file = files[0]
    job_id = str(uuid.uuid4())
    input_path = os.path.join(UPLOAD_DIR, f"target_in_{job_id}.pdf")
    output_path = os.path.join(UPLOAD_DIR, f"target_out_{job_id}.pdf")

    with open(input_path, "wb") as b: 
        b.write(await file.read())

    compression_steps = [
        {"profile": "/printer", "dpi": "150"},
        {"profile": "/ebook",   "dpi": "150"},
        {"profile": "/screen",  "dpi": "96"},
        {"profile": "/screen",  "dpi": "50"}
    ]

    processed = False
    for step in compression_steps:
        try:
            subprocess.run([
                GHOSTSCRIPT_PATH, "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.4",
                f"-dPDFSETTINGS={step['profile']}", "-dNOPAUSE", "-dQUIET", "-dBATCH",
                f"-dColorImageResolution={step['dpi']}", f"-sOutputFile={output_path}", input_path
            ], check=True, timeout=60)

            if os.path.exists(output_path):
                processed = True
                if (os.path.getsize(output_path) / 1024) <= target_kb: break
        except Exception: continue

    if not processed: shutil.copy(input_path, output_path)
    background_tasks.add_task(cleanup_files, [input_path, output_path])
    return FileResponse(output_path, filename=f"GoFileTools_{target_kb}KB.pdf")

# --- 4. MERGE PDF ---
@app.post("/merge")
@limiter.limit("5/minute")
async def merge_pdfs(request: Request, background_tasks: BackgroundTasks, files: list[UploadFile] = File(...)):
    check_disk_space()
    merger = PdfMerger()
    temp_files = []
    try:
        for file in files:
            path = os.path.join(UPLOAD_DIR, f"m_{uuid.uuid4()}.pdf")
            with open(path, "wb") as buffer: buffer.write(await file.read())
            merger.append(path)
            temp_files.append(path)

        output_path = os.path.join(UPLOAD_DIR, f"merged_{uuid.uuid4()}.pdf")
        merger.write(output_path)
        merger.close()
        background_tasks.add_task(cleanup_files, temp_files + [output_path])
        return FileResponse(output_path, filename="Merged_GoFileTools.pdf")
    except Exception:
        background_tasks.add_task(cleanup_files, temp_files)
        raise HTTPException(status_code=500, detail="Merge failed.")

# --- 5. STATIC FILES (SERVE REACT FRONTEND) ---
# This looks for a folder named 'static' (your dist folder)
if os.path.exists("static"):
    app.mount("/assets", StaticFiles(directory="static/assets"), name="assets")

@app.get("/{full_path:path}")
async def serve_react_app(request: Request, full_path: str):
    # If the user is trying to reach an API endpoint, don't serve index.html
    if full_path in ["convert-doc", "image-tool", "compress-to-size", "merge"]:
        raise HTTPException(status_code=404)
    
    # Check if the requested file exists in the static folder
    file_path = os.path.join("static", full_path)
    if os.path.exists(file_path) and os.path.isfile(file_path):
        return FileResponse(file_path)

    # Return React index.html for all other routes (handles React Router)
    index_path = os.path.join("static", "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    
    return {"message": "GoFileTools API is running. Frontend 'static' folder not found."}