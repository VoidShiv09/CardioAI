"""
CardioAI — Maintainable Medical & Project Knowledge Base (RAG)
==============================================================
Provides authoritative medical information and accurate CardioAI project
documentation for retrieval-augmented generation (RAG).
"""

from __future__ import annotations

import re
from typing import Any

SUPPORTED_LANGUAGES: dict[str, dict[str, Any]] = {
    "en": {"name": "English", "native": "English", "rtl": False},
    "hi": {"name": "Hindi", "native": "हिन्दी", "rtl": False},
    "pa": {"name": "Punjabi", "native": "ਪੰਜਾਬੀ", "rtl": False},
    "ur": {"name": "Urdu", "native": "اردو", "rtl": True},
    "bn": {"name": "Bengali", "native": "বাংলা", "rtl": False},
    "ta": {"name": "Tamil", "native": "தமிழ்", "rtl": False},
    "te": {"name": "Telugu", "native": "తెలుగు", "rtl": False},
    "mr": {"name": "Marathi", "native": "मराठी", "rtl": False},
    "gu": {"name": "Gujarati", "native": "ગુજરાતી", "rtl": False},
    "kn": {"name": "Kannada", "native": "ಕನ್ನಡ", "rtl": False},
    "ml": {"name": "Malayalam", "native": "മലയാളം", "rtl": False},
    "es": {"name": "Spanish", "native": "Español", "rtl": False},
    "fr": {"name": "French", "native": "Français", "rtl": False},
    "de": {"name": "German", "native": "Deutsch", "rtl": False},
    "ar": {"name": "Arabic", "native": "العربية", "rtl": True},
    "zh": {"name": "Chinese", "native": "中文", "rtl": False},
    "ja": {"name": "Japanese", "native": "日本語", "rtl": False},
}

EMERGENCY_KEYWORDS = [
    "chest pain", "crushing", "chest tightness", "heart attack", "can't breathe",
    "cannot breathe", "shortness of breath", "fainting", "passed out", "unconscious",
    "stroke", "face drooping", "arm weakness", "slurred speech", "severe pain",
    "radiating pain", "left arm pain", "jaw pain", "emergency", "911", "112", "108",
]

KNOWLEDGE_ENTRIES: list[dict[str, Any]] = [
    # ── Medical Knowledge ──
    {
        "id": "med_anatomy",
        "category": "medical",
        "title": "Human Cardiovascular System & Heart Anatomy",
        "keywords": ["anatomy", "cardiovascular", "chambers", "atria", "ventricles", "valves", "aorta", "arteries", "veins", "heart"],
        "source": "American Heart Association (AHA) / MedlinePlus",
        "content": (
            "The cardiovascular system consists of the heart and blood vessels (arteries, veins, and capillaries). "
            "The heart has four chambers: two upper atria (receiving blood) and two lower ventricles (pumping blood). "
            "Four valves (tricuspid, pulmonary, mitral, and aortic) keep blood flowing in one direction. "
            "Coronary arteries supply oxygen-rich blood to the heart muscle itself."
        ),
    },
    {
        "id": "med_heart_disease",
        "category": "medical",
        "title": "Heart Diseases & Cardiovascular Conditions",
        "keywords": ["heart disease", "coronary", "cad", "atherosclerosis", "plaque", "heart failure", "cardiovascular"],
        "source": "World Health Organization (WHO) / AHA",
        "content": (
            "Cardiovascular diseases (CVDs) include coronary artery disease (CAD), heart failure, arrhythmias, and valve disorders. "
            "CAD occurs when fatty plaques narrow coronary arteries (atherosclerosis), reducing blood flow to the heart muscle. "
            "Major risk factors include high blood pressure, high LDL cholesterol, diabetes, smoking, obesity, and family history."
        ),
    },
    {
        "id": "med_blood_pressure",
        "category": "medical",
        "title": "Blood Pressure & Hypertension",
        "keywords": ["blood pressure", "bp", "hypertension", "systolic", "diastolic", "mmhg", "trestbps"],
        "source": "ACC/AHA Blood Pressure Guidelines",
        "content": (
            "Blood pressure measures the force of blood against artery walls: systolic (top number, heart contracting) over "
            "diastolic (bottom number, heart resting), in mm Hg. Normal is below 120/80 mm Hg; Elevated is 120–129/<80; "
            "Stage 1 Hypertension is 130–139 or 80–89; Stage 2 is 140+ or 90+. Readings >= 180/120 mm Hg require urgent medical evaluation."
        ),
    },
    {
        "id": "med_heart_rate",
        "category": "medical",
        "title": "Heart Rate, Pulse & BPM",
        "keywords": ["heart rate", "pulse", "bpm", "thalach", "resting heart rate", "tachycardia", "bradycardia"],
        "source": "American Heart Association (AHA)",
        "content": (
            "A normal resting heart rate for adults is 60 to 100 beats per minute (BPM). Well-trained athletes may have resting rates "
            "around 40–60 BPM. A resting rate consistently above 100 BPM is tachycardia; below 60 BPM (in non-athletes) is bradycardia. "
            "In CardioAI's dataset, 'thalach' refers to maximum heart rate achieved during an exercise stress test."
        ),
    },
    {
        "id": "med_ecg",
        "category": "medical",
        "title": "ECG / EKG Fundamentals & Common Patterns",
        "keywords": ["ecg", "ekg", "electrocardiogram", "p wave", "qrs", "t wave", "st", "oldpeak", "qtc", "pr interval", "lvh", "sinus"],
        "source": "AHA / Mayo Clinic",
        "content": (
            "An Electrocardiogram (ECG/EKG) records the heart's electrical activity. Key components include: P wave (atrial depolarization), "
            "QRS complex (ventricular contraction), and T wave (ventricular recovery). Common terms: PR interval, QRS duration, QTc interval, "
            "ST depression (can suggest reduced blood flow/ischemia during stress), and LVH (Left Ventricular Hypertrophy). "
            "Educational explanations do not replace a clinician's validated ECG interpretation."
        ),
    },
    {
        "id": "med_arrhythmia",
        "category": "medical",
        "title": "Heart Rhythm & Arrhythmias",
        "keywords": ["arrhythmia", "rhythm", "afib", "atrial fibrillation", "palpitations", "flutter", "irregular"],
        "source": "Heart Rhythm Society / Mayo Clinic",
        "content": (
            "An arrhythmia is an irregular heartbeat—too fast, too slow, or erratic. Normal rhythm is called normal sinus rhythm. "
            "Atrial fibrillation (AFib) is a common arrhythmia that increases stroke risk. Symptoms can include palpitations, dizziness, "
            "shortness of breath, or fatigue, and should be evaluated by a physician."
        ),
    },
    {
        "id": "med_heart_attack",
        "category": "medical",
        "title": "Heart Attack & Cardiac Warning Signs",
        "keywords": ["heart attack", "myocardial infarction", "angina", "chest pain", "warning signs", "emergency"],
        "source": "AHA / WHO",
        "content": (
            "Heart attack warning signs include chest discomfort (pressure, squeezing, fullness, or pain), pain radiating to the arm, "
            "back, neck, jaw, or stomach, shortness of breath, cold sweats, nausea, or lightheadedness. "
            "If you or someone else experiences these symptoms, call local emergency services immediately."
        ),
    },
    {
        "id": "med_stroke",
        "category": "medical",
        "title": "Stroke Warning Signs (FAST)",
        "keywords": ["stroke", "fast", "face drooping", "arm weakness", "speech"],
        "source": "American Stroke Association",
        "content": (
            "Remember FAST for stroke warning signs: Face drooping, Arm weakness, Speech difficulty, Time to call emergency services immediately. "
            "Sudden confusion, trouble seeing, or severe headache with no known cause are also urgent warning signs."
        ),
    },
    {
        "id": "med_cholesterol",
        "category": "medical",
        "title": "Cholesterol & Cardiovascular Risk Factors",
        "keywords": ["cholesterol", "ldl", "hdl", "triglycerides", "lipid", "chol", "risk factors", "smoking"],
        "source": "CDC / AHA",
        "content": (
            "Cholesterol is measured in mg/dL. Desirable total cholesterol is generally < 200 mg/dL. LDL ('bad') cholesterol contributes "
            "to arterial plaque; HDL ('good') cholesterol helps clear it. High triglycerides, smoking, sedentary lifestyle, age, and family "
            "history also increase cardiovascular risk."
        ),
    },
    {
        "id": "med_diabetes",
        "category": "medical",
        "title": "Diabetes & Heart Health",
        "keywords": ["diabetes", "blood sugar", "glucose", "fbs", "hba1c", "insulin"],
        "source": "American Diabetes Association / AHA",
        "content": (
            "High blood sugar over time damages blood vessels and nerves controlling the heart. Normal fasting blood glucose is 70–99 mg/dL; "
            "100–125 mg/dL is prediabetes; >= 126 mg/dL indicates diabetes. Managing glucose, blood pressure, and lipids together reduces risk."
        ),
    },
    {
        "id": "med_lifestyle",
        "category": "medical",
        "title": "Healthy Lifestyle & Heart Disease Prevention",
        "keywords": ["lifestyle", "prevention", "diet", "exercise", "sleep", "stress", "healthy"],
        "source": "WHO / AHA Life's Essential 8",
        "content": (
            "Heart-healthy habits include balanced nutrition (vegetables, fruits, whole grains, lean proteins, low sodium/trans fats), "
            "at least 150 minutes/week of moderate aerobic activity, avoiding tobacco, managing stress, maintaining healthy weight, and getting 7–9 hours of sleep."
        ),
    },
    {
        "id": "med_tests_meds",
        "category": "medical",
        "title": "Diagnostic Tests, Lab Reports & General Medication Classes",
        "keywords": ["test", "echocardiogram", "lvef", "troponin", "angiography", "stress test", "medicine", "statin", "beta blocker", "aspirin", "report"],
        "source": "MedlinePlus / AHA",
        "content": (
            "Common cardiac tests include ECG, Echocardiogram (measures Ejection Fraction/LVEF), Treadmill Stress Test, Blood Tests (Lipid Panel, HbA1c, Troponin), "
            "and Coronary Angiography. Common medication classes include statins (cholesterol), beta-blockers/ACE inhibitors (blood pressure/heart workload), "
            "and antiplatelets (clot prevention). Never start, stop, or change prescription medications without your doctor's guidance."
        ),
    },

    # ── CardioAI Project Knowledge ──
    {
        "id": "proj_overview",
        "category": "project",
        "title": "CardioAI Overview, Authentication & Profile",
        "keywords": ["cardioai", "login", "google", "profile", "overview", "dashboard", "navigation", "settings"],
        "source": "CardioAI Codebase Documentation",
        "content": (
            "CardioAI is an educational cardiovascular risk-estimation web app (React 18 + FastAPI). "
            "Authentication uses Firebase Google Sign-In. Protected routes (/dashboard, /assessment, /results, /reports, /ecg, /profile) "
            "require sign-in. In Profile Overview (/profile), your Google name, email, photo, and UID are shown automatically, and you can "
            "optionally add or edit City, State, Mobile Number, Date of Birth, and Gender. The Dashboard (/dashboard) summarizes your past assessments."
        ),
    },
    {
        "id": "proj_assessment",
        "category": "project",
        "title": "How to Use Health Assessment & Results",
        "keywords": ["assessment", "how to use", "results", "pdf", "risk", "model", "limitations", "cleveland"],
        "source": "CardioAI Codebase Documentation",
        "content": (
            "To run a Health Assessment (/assessment): enter your age, biological sex, smoking status, systolic BP, resting heart rate, "
            "total cholesterol, fasting blood sugar/diabetes status, chest discomfort type, and optional health details, then click 'Generate Assessment'. "
            "CardioAI sends 13 clinical features to its L2-Regularized Logistic Regression model (trained on the UCI Cleveland dataset, 303 records) "
            "and displays Low, Moderate, High, or Very High Risk on /results with a downloadable PDF report. "
            "Limitation: CardioAI is an educational prototype, not a certified medical device."
        ),
    },
    {
        "id": "proj_ecg_reports",
        "category": "project",
        "title": "How to Use the ECG Section & Upload Medical Reports",
        "keywords": ["ecg section", "upload", "reports", "ocr", "pdf", "scan", "ecg analysis"],
        "source": "CardioAI Codebase Documentation",
        "content": (
            "In Upload Medical Reports (/reports) or ECG Analysis (/ecg), you can upload PDF lab reports or ECG printout images (JPG, PNG, WEBP). "
            "The backend uses PyMuPDF for PDFs and on-device WinRT OCR / Pillow for images to extract measurements (BP, cholesterol, glucose, ECG intervals) "
            "without sending files to third-party cloud servers. You can review extracted values and generate a risk assessment."
        ),
    },
]


def is_emergency_query(query: str) -> bool:
    q = query.lower()
    return any(kw in q for kw in EMERGENCY_KEYWORDS)


def retrieve_relevant_docs(query: str, top_k: int = 3) -> list[dict[str, Any]]:
    q_lower = query.lower()
    tokens = set(re.findall(r"\w+", q_lower))
    scored: list[tuple[int, dict[str, Any]]] = []

    for entry in KNOWLEDGE_ENTRIES:
        score = 0
        for kw in entry["keywords"]:
            if kw in q_lower:
                score += 3 if " " in kw else 2
        title_tokens = set(re.findall(r"\w+", entry["title"].lower()))
        score += len(tokens & title_tokens)
        if score > 0:
            scored.append((score, entry))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [item[1] for item in scored[:top_k]]

