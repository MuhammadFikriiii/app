from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict
import uuid
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Psychology Assessment Models
class Question(BaseModel):
    id: int
    text: str
    options: Dict[str, str]  # A, B, C, D options
    trait: str  # Which Big Five trait this question measures

class AssessmentResponse(BaseModel):
    question_id: int
    selected_option: str  # A, B, C, or D

class AssessmentSubmission(BaseModel):
    name: str
    responses: List[AssessmentResponse]

class PersonalityResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    openness: int
    conscientiousness: int
    extraversion: int
    agreeableness: int
    neuroticism: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now())

# Big Five Personality Questions
QUESTIONS = [
    {
        "id": 1,
        "text": "Saat menghadapi situasi baru, saya lebih cenderung:",
        "options": {
            "A": "Merasa bersemangat dan ingin segera mencoba",
            "B": "Berhati-hati dan mengamati dulu",
            "C": "Merasa sedikit cemas tapi tetap mencoba",
            "D": "Menghindari jika memungkinkan"
        },
        "trait": "openness"
    },
    {
        "id": 2,
        "text": "Dalam mengerjakan tugas, saya biasanya:",
        "options": {
            "A": "Membuat rencana detail dan mengikutinya",
            "B": "Bekerja secara fleksibel sesuai mood",
            "C": "Menunda sampai mendekati deadline",
            "D": "Mengerjakan sedikit-sedikit secara konsisten"
        },
        "trait": "conscientiousness"
    },
    {
        "id": 3,
        "text": "Di pesta atau acara sosial, saya:",
        "options": {
            "A": "Aktif berbicara dengan banyak orang",
            "B": "Berbicara dengan beberapa orang yang sudah kenal",
            "C": "Lebih banyak mendengarkan daripada bicara",
            "D": "Merasa tidak nyaman dan ingin pulang cepat"
        },
        "trait": "extraversion"
    },
    {
        "id": 4,
        "text": "Ketika teman meminta bantuan, saya:",
        "options": {
            "A": "Langsung membantu tanpa pikir panjang",
            "B": "Membantu setelah memastikan saya punya waktu",
            "C": "Bertanya detail dulu sebelum memutuskan",
            "D": "Kadang menolak jika sedang sibuk"
        },
        "trait": "agreeableness"
    },
    {
        "id": 5,
        "text": "Saat menghadapi masalah, saya cenderung:",
        "options": {
            "A": "Tetap tenang dan mencari solusi",
            "B": "Sedikit khawatir tapi berusaha positif",
            "C": "Merasa stress dan butuh waktu untuk tenang",
            "D": "Panik dan sulit fokus mencari solusi"
        },
        "trait": "neuroticism"
    },
    {
        "id": 6,
        "text": "Cara saya menghabiskan waktu luang:",
        "options": {
            "A": "Mencoba hobi atau aktivitas baru",
            "B": "Membaca buku atau menonton film",
            "C": "Berkumpul dengan teman-teman",
            "D": "Istirahat dan bersantai di rumah"
        },
        "trait": "openness"
    },
    {
        "id": 7,
        "text": "Dalam menjaga barang-barang pribadi, saya:",
        "options": {
            "A": "Sangat rapi dan terorganisir",
            "B": "Cukup rapi tapi tidak obsesif",
            "C": "Agak berantakan tapi tahu dimana barang saya",
            "D": "Sering lupa meletakkan barang"
        },
        "trait": "conscientiousness"
    },
    {
        "id": 8,
        "text": "Saat berbicara di depan umum, saya:",
        "options": {
            "A": "Merasa nyaman dan percaya diri",
            "B": "Sedikit nervous tapi bisa mengatasi",
            "C": "Sangat nervous dan berkeringat",
            "D": "Menghindari sama sekali jika bisa"
        },
        "trait": "extraversion"
    },
    {
        "id": 9,
        "text": "Jika ada konflik dengan orang lain, saya:",
        "options": {
            "A": "Berusaha mencari jalan tengah",
            "B": "Mengalah untuk menjaga hubungan",
            "C": "Mempertahankan pendapat saya",
            "D": "Menghindari konfrontasi"
        },
        "trait": "agreeableness"
    },
    {
        "id": 10,
        "text": "Ketika rencana saya berubah mendadak, saya:",
        "options": {
            "A": "Mudah beradaptasi dengan perubahan",
            "B": "Sedikit kesal tapi bisa menerima",
            "C": "Merasa sangat terganggu",
            "D": "Stress dan sulit menyesuaikan diri"
        },
        "trait": "neuroticism"
    },
    {
        "id": 11,
        "text": "Dalam mengambil keputusan penting, saya:",
        "options": {
            "A": "Mengumpulkan banyak informasi dan pertimbangan",
            "B": "Mengandalkan intuisi dan perasaan",
            "C": "Meminta pendapat orang lain dulu",
            "D": "Menunda keputusan sampai terpaksa"
        },
        "trait": "openness"
    },
    {
        "id": 12,
        "text": "Cara saya mengelola jadwal harian:",
        "options": {
            "A": "Membuat to-do list detail dan mengikutinya",
            "B": "Punya rencana umum tapi fleksibel",
            "C": "Mengikuti rutinitas yang sudah biasa",
            "D": "Spontan sesuai keinginan saat itu"
        },
        "trait": "conscientiousness"
    }
]

# Scoring system for Big Five traits
SCORING = {
    "openness": {
        1: {"A": 4, "B": 2, "C": 3, "D": 1},
        6: {"A": 4, "B": 3, "C": 2, "D": 1},
        11: {"A": 4, "B": 3, "C": 2, "D": 1}
    },
    "conscientiousness": {
        2: {"A": 4, "B": 2, "C": 1, "D": 3},
        7: {"A": 4, "B": 3, "C": 2, "D": 1},
        12: {"A": 4, "B": 3, "C": 2, "D": 1}
    },
    "extraversion": {
        3: {"A": 4, "B": 3, "C": 2, "D": 1},
        8: {"A": 4, "B": 3, "C": 2, "D": 1}
    },
    "agreeableness": {
        4: {"A": 4, "B": 3, "C": 2, "D": 1},
        9: {"A": 4, "B": 4, "C": 2, "D": 2}
    },
    "neuroticism": {
        5: {"A": 1, "B": 2, "C": 3, "D": 4},
        10: {"A": 1, "B": 2, "C": 3, "D": 4}
    }
}

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Psychology Assessment API"}

@api_router.get("/questions", response_model=List[Question])
async def get_questions():
    return [Question(**q) for q in QUESTIONS]

@api_router.post("/submit-assessment", response_model=PersonalityResult)
async def submit_assessment(submission: AssessmentSubmission):
    # Calculate scores for each trait
    scores = {
        "openness": 0,
        "conscientiousness": 0,
        "extraversion": 0,
        "agreeableness": 0,
        "neuroticism": 0
    }
    
    trait_counts = {
        "openness": 0,
        "conscientiousness": 0,
        "extraversion": 0,
        "agreeableness": 0,
        "neuroticism": 0
    }
    
    for response in submission.responses:
        question_id = response.question_id
        selected_option = response.selected_option
        
        # Find the trait for this question
        question = next((q for q in QUESTIONS if q["id"] == question_id), None)
        if question:
            trait = question["trait"]
            if question_id in SCORING[trait]:
                scores[trait] += SCORING[trait][question_id][selected_option]
                trait_counts[trait] += 1
    
    # Calculate percentage scores
    final_scores = {}
    for trait in scores:
        if trait_counts[trait] > 0:
            max_score = trait_counts[trait] * 4
            final_scores[trait] = round((scores[trait] / max_score) * 100)
        else:
            final_scores[trait] = 0
    
    # Create result object
    result = PersonalityResult(
        name=submission.name,
        openness=final_scores["openness"],
        conscientiousness=final_scores["conscientiousness"],
        extraversion=final_scores["extraversion"],
        agreeableness=final_scores["agreeableness"],
        neuroticism=final_scores["neuroticism"]
    )
    
    # Store in database
    result_dict = result.model_dump()
    result_dict["timestamp"] = result_dict["timestamp"].isoformat()
    await db.assessment_results.insert_one(result_dict)
    
    return result

@api_router.get("/results", response_model=List[PersonalityResult])
async def get_all_results():
    results = await db.assessment_results.find().to_list(1000)
    parsed_results = []
    for result in results:
        if isinstance(result.get('timestamp'), str):
            result['timestamp'] = datetime.fromisoformat(result['timestamp'])
        parsed_results.append(PersonalityResult(**result))
    return parsed_results

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()