"""
CardioAI Phase 2 — Comprehensive Validation Test Suite
======================================================
Tests the critical architectural improvements:
- Test A: Manual input only (no ECG section, no invented ECG measurements, PDF without ECG)
- Test B: Manual input with heart rate (heart rate is a vital sign, NOT ECG evidence)
- Test C: Blood test report upload (cholesterol/glucose extracted, no ECG analysis)
- Test D: ECG report upload (printed measurements extracted, source interpretation preserved)
- Test E: Mixed report upload (blood tests + ECG report with distinct sources)
- Test F: Missing ECG values (available shown, missing marked unavailable, no invented numbers)
- Test G: Unreadable ECG (clear extraction failure message, no fabricated findings)
- Test H: PDF consistency (manual-only, document-only, and ECG-upload PDFs contain correct sections)
"""

from __future__ import annotations
import io
import pytest
import pytest_asyncio
import httpx
import fitz  # PyMuPDF


@pytest_asyncio.fixture
async def client():
    from app.main import app
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://testserver"
    ) as ac:
        yield ac


def _create_sample_pdf(text: str) -> bytes:
    """Creates an in-memory PDF with provided text layer."""
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 70), text, fontsize=11)
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


# ---------------------------------------------------------------------------
# Test A: Manual Input Only
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_a_manual_input_only(client: httpx.AsyncClient):
    """
    Test A: Manual input only.
    Expected:
    - General health assessment is produced.
    - ECG evidence available is False.
    - ECG analysis status is 'not_requested'.
    - PDF report must NOT contain an ECG analysis section.
    """
    manual_data = {
        "age": 52,
        "sex": 0,
        "cp": 4,
        "trestbps": 125,
        "chol": 210,
        "fbs": 0,
        "restecg": 0,
        "thalach": 74,
        "exang": 0,
        "oldpeak": 0.0,
        "slope": 1,
        "ca": 0,
        "thal": 3,
        "assessment_type": "manual_health",
        "ecg_evidence_available": False,
        "ecg_analysis_status": "not_requested",
    }
    
    # 1. Prediction API check
    resp = await client.post("/api/predict", json=manual_data)
    assert resp.status_code == 200
    res = resp.json()
    assert res["assessment_type"] == "manual_health"
    assert res["ecg_evidence_available"] is False
    assert res["ecg_analysis_status"] == "not_requested"
    
    # 2. PDF generation check
    pdf_req = {
        "assessment_type": "manual_health",
        "ecg_evidence_available": False,
        "ecg_analysis_status": "not_requested",
        "result": res,
        "inputs": manual_data,
        "user_inputs": {"age": "52", "systolicBP": "125", "heartRate": "74"},
        "missing_fields": ["Oxygen Saturation"],
    }
    pdf_resp = await client.post("/api/reports/pdf", json=pdf_req)
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    
    # Verify PDF text does NOT contain ECG analysis
    doc = fitz.open(stream=pdf_resp.content, filetype="pdf")
    full_pdf_text = "".join(page.get_text() for page in doc)
    doc.close()
    
    assert "Electrocardiogram (ECG) Analysis" not in full_pdf_text
    assert "PR Interval" not in full_pdf_text
    assert "QRS Duration" not in full_pdf_text
    assert "QTc Interval" not in full_pdf_text
    assert "Manual Health Assessment" in full_pdf_text


# ---------------------------------------------------------------------------
# Test B: Manual Input With Manually Entered Heart Rate
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_b_manual_input_with_heart_rate(client: httpx.AsyncClient):
    """
    Test B: Manual input with manually entered heart rate.
    Expected:
    - Heart rate appears as a user vital sign.
    - No ECG analysis or waveform interpretation is generated.
    """
    manual_data = {
        "age": 45,
        "sex": 1,
        "cp": 4,
        "trestbps": 120,
        "chol": 190,
        "fbs": 0,
        "restecg": 0,
        "thalach": 82,  # User entered 82 bpm heart rate
        "exang": 0,
        "oldpeak": 0.0,
        "slope": 1,
        "ca": 0,
        "thal": 3,
        "assessment_type": "manual_health",
        "ecg_evidence_available": False,
        "ecg_analysis_status": "not_requested",
    }
    resp = await client.post("/api/predict", json=manual_data)
    assert resp.status_code == 200
    res = resp.json()
    assert res["input_summary"]["thalach"] == 82
    assert res["ecg_evidence_available"] is False
    assert res["ecg_analysis_status"] == "not_requested"


# ---------------------------------------------------------------------------
# Test C: Blood Test Report Upload (No ECG)
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_c_blood_test_report_upload(client: httpx.AsyncClient):
    """
    Test C: Upload of blood test report with cholesterol & glucose.
    Expected:
    - Extracts cholesterol and glucose.
    - Identifies document as Lipid/Metabolic panel.
    - ecg_evidence_available is False.
    - ecg_analysis_status is 'unavailable'.
    - No ECG analysis section is produced.
    """
    blood_text = """
    METROPOLITAN CLINICAL LABORATORY
    Patient Name: Jane Doe
    Date of Report: 15/04/2026
    
    LIPID PANEL:
    Total Cholesterol: 235 mg/dL (Reference: < 200 mg/dL) [HIGH]
    HDL Cholesterol: 48 mg/dL (Reference: > 40 mg/dL)
    LDL Cholesterol: 142 mg/dL (Reference: < 100 mg/dL) [HIGH]
    Triglycerides: 175 mg/dL (Reference: < 150 mg/dL)
    
    FASTING METABOLIC:
    Fasting Blood Sugar: 110 mg/dL (Reference: 70 - 99 mg/dL)
    Resting Blood Pressure: 138/86 mm Hg
    """
    pdf_bytes = _create_sample_pdf(blood_text)
    
    resp = await client.post(
        "/api/reports/extract",
        files={"files": ("blood_test_report.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    )
    assert resp.status_code == 200
    data = resp.json()
    
    assert data["assessment_type"] == "document_upload"
    assert data["ecg_evidence_available"] is False
    assert data["ecg_analysis_status"] == "unavailable"
    assert data["ecg_analysis"] is None
    
    # Check extracted measurements
    meas_names = [m["name"] for m in data["consolidated_measurements"]]
    assert "Total Cholesterol" in meas_names
    assert "Fasting Blood Glucose" in meas_names
    assert "Resting Blood Pressure" in meas_names
    
    # Verify source file is tracked
    for m in data["consolidated_measurements"]:
        assert m["source_file"] == "blood_test_report.pdf"


# ---------------------------------------------------------------------------
# Test D: ECG Report Upload
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_d_ecg_report_upload(client: httpx.AsyncClient):
    """
    Test D: Upload of a readable 12-lead ECG report with printed measurements.
    Expected:
    - Identifies document as an ECG.
    - Extracts actual printed measurements (Ventricular rate, PR, QRS, QT/QTc, Axis).
    - Preserves original printed interpretation.
    - ecg_evidence_available is True.
    - ecg_analysis_status is 'completed'.
    """
    ecg_text = """
    CARDIOLOGY CLINIC — 12-LEAD ELECTROCARDIOGRAM
    Patient Name: John Smith
    Date: 2026-03-22
    
    Vent. rate: 72 BPM
    PR interval: 154 ms
    QRS duration: 86 ms
    QT/QTc: 382/414 ms
    P-R-T axes: 52 64 45
    Speed: 25 mm/s  Gain: 10 mm/mV
    
    Interpretation: Normal sinus rhythm. Normal ECG. No acute ST-T changes.
    """
    pdf_bytes = _create_sample_pdf(ecg_text)
    
    resp = await client.post(
        "/api/reports/extract",
        files={"files": ("ecg_john_smith.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    )
    assert resp.status_code == 200
    data = resp.json()
    
    assert data["ecg_evidence_available"] is True
    assert data["ecg_analysis_status"] == "completed"
    assert data["ecg_analysis"] is not None
    
    ecg = data["ecg_analysis"]
    assert ecg["heart_rate"] == 72
    assert ecg["pr_interval_ms"] == 154
    assert ecg["qrs_duration_ms"] == 86
    assert ecg["qt_interval_ms"] == 382
    assert ecg["qtc_interval_ms"] == 414
    assert ecg["qrs_axis_deg"] == 64
    assert "Normal sinus rhythm" in ecg["source_interpretation"]


# ---------------------------------------------------------------------------
# Test E: Mixed Report Upload (Blood Test + ECG)
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_e_mixed_report_upload(client: httpx.AsyncClient):
    """
    Test E: Simultaneous upload of 1 blood test report and 1 ECG report.
    Expected:
    - Extracts data from both files.
    - Correctly attributes measurements to their distinct source files.
    - ecg_evidence_available is True.
    - ecg_analysis_status is 'completed'.
    """
    blood_text = """
    LIPID PANEL: Total Cholesterol: 215 mg/dL. Fasting Glucose: 92 mg/dL.
    """
    ecg_text = """
    12-LEAD ELECTROCARDIOGRAM:
    Ventricular rate: 68 BPM
    PR interval: 160 ms
    QRS duration: 90 ms
    QT/QTc: 390/410 ms
    Interpretation: Normal sinus rhythm
    """
    
    pdf_blood = _create_sample_pdf(blood_text)
    pdf_ecg = _create_sample_pdf(ecg_text)
    
    resp = await client.post(
        "/api/reports/extract",
        files=[
            ("files", ("lab_results.pdf", io.BytesIO(pdf_blood), "application/pdf")),
            ("files", ("cardiac_ecg.pdf", io.BytesIO(pdf_ecg), "application/pdf")),
        ]
    )
    assert resp.status_code == 200
    data = resp.json()
    
    assert len(data["documents"]) == 2
    assert data["ecg_evidence_available"] is True
    assert data["ecg_analysis_status"] == "completed"
    
    # Blood test source verification
    chol_item = next((m for m in data["consolidated_measurements"] if m["name"] == "Total Cholesterol"), None)
    assert chol_item is not None
    assert chol_item["source_file"] == "lab_results.pdf"
    
    # ECG source verification
    assert data["ecg_analysis"]["source_file"] == "cardiac_ecg.pdf"
    assert data["ecg_analysis"]["heart_rate"] == 68


# ---------------------------------------------------------------------------
# Test F: Missing ECG Values
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_f_missing_ecg_values(client: httpx.AsyncClient):
    """
    Test F: ECG report that only provides heart rate and PR interval (no QTc, no axes).
    Expected:
    - Available measurements (HR, PR) are shown as Extracted.
    - Missing measurements (QRS, QTc, Axes) are marked as Unavailable.
    - Never fabricates or invents missing numbers.
    """
    partial_ecg = """
    RHYTHM STRIP REPORT:
    Ventricular rate: 76 BPM
    PR interval: 168 ms
    Interpretation: Sinus rhythm with normal AV conduction.
    """
    pdf_bytes = _create_sample_pdf(partial_ecg)
    
    resp = await client.post(
        "/api/reports/extract",
        files={"files": ("rhythm_strip.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    )
    assert resp.status_code == 200
    data = resp.json()
    
    assert data["ecg_evidence_available"] is True
    assert data["ecg_analysis_status"] == "completed"
    
    tbl = data["ecg_analysis"]["measurements_table"]
    hr_row = next(r for r in tbl if r["name"] == "Heart rate")
    pr_row = next(r for r in tbl if r["name"] == "PR interval")
    qtc_row = next(r for r in tbl if r["name"] == "QTc interval")
    axis_row = next(r for r in tbl if r["name"] == "QRS axis")
    
    assert hr_row["status"] == "Extracted"
    assert hr_row["value"] == 76
    assert pr_row["status"] == "Extracted"
    assert pr_row["value"] == 168
    
    # Missing items must be marked Unavailable and None, NOT placeholder clinical numbers!
    assert qtc_row["status"] == "Unavailable"
    assert qtc_row["value"] is None
    assert axis_row["status"] == "Unavailable"
    assert axis_row["value"] is None


# ---------------------------------------------------------------------------
# Test G: Unreadable ECG
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_g_unreadable_ecg(client: httpx.AsyncClient):
    """
    Test G: Unreadable ECG report with no text or legible numbers.
    Expected:
    - ecg_evidence_available is False.
    - ecg_analysis_status is 'failed'.
    - Does not fabricate results or invent an ECG diagnosis.
    """
    corrupt_text = "Corrupted document scan... blurred unreadable content..."
    pdf_bytes = _create_sample_pdf(corrupt_text)
    
    resp = await client.post(
        "/api/reports/extract",
        files={"files": ("ecg_corrupted_scan.pdf", io.BytesIO(pdf_bytes), "application/pdf")}
    )
    assert resp.status_code == 200
    data = resp.json()
    
    # Must NOT claim ECG analysis completed successfully
    assert data["ecg_evidence_available"] is False
    assert data["ecg_analysis_status"] in ("unavailable", "failed")
    assert data["ecg_analysis"] is None


# ---------------------------------------------------------------------------
# Test H: PDF Consistency Across All Three Workflows
# ---------------------------------------------------------------------------
@pytest.mark.asyncio
async def test_h_pdf_consistency(client: httpx.AsyncClient):
    """
    Test H: Verify that generated PDFs for manual, document-only, and ECG-upload
    contain the correct sections matching their assessment types.
    """
    # 1. Manual Only PDF
    req_manual = {
        "assessment_type": "manual_health",
        "ecg_evidence_available": False,
        "ecg_analysis_status": "not_requested",
        "result": {"risk_category": "Low", "risk_label": "Low Risk"},
        "inputs": {"age": 40, "trestbps": 118, "chol": 180, "thalach": 70},
    }
    resp1 = await client.post("/api/reports/pdf", json=req_manual)
    assert resp1.status_code == 200
    doc1 = fitz.open(stream=resp1.content, filetype="pdf")
    txt1 = "".join(p.get_text() for p in doc1)
    doc1.close()
    assert "Electrocardiogram (ECG) Analysis" not in txt1
    assert "Manual Health Assessment" in txt1

    # 2. Document Upload Without ECG PDF
    req_doc_no_ecg = {
        "assessment_type": "document_upload",
        "ecg_evidence_available": False,
        "ecg_analysis_status": "unavailable",
        "result": {"risk_category": "Moderate", "risk_label": "Moderate Risk"},
        "inputs": {"age": 55, "trestbps": 135, "chol": 220, "thalach": 78},
        "extracted_data": {"conflicts": [], "missing_information": []},
    }
    resp2 = await client.post("/api/reports/pdf", json=req_doc_no_ecg)
    assert resp2.status_code == 200
    doc2 = fitz.open(stream=resp2.content, filetype="pdf")
    txt2 = "".join(p.get_text() for p in doc2)
    doc2.close()
    assert "Electrocardiogram (ECG) Analysis" not in txt2
    assert "Document Upload Assessment" in txt2

    # 3. Document Upload With Valid ECG PDF
    req_doc_with_ecg = {
        "assessment_type": "document_upload",
        "ecg_evidence_available": True,
        "ecg_analysis_status": "completed",
        "result": {"risk_category": "High", "risk_label": "High Risk"},
        "inputs": {"age": 62, "trestbps": 145, "chol": 250, "thalach": 110},
        "extracted_data": {
            "ecg_analysis": {
                "source_file": "hospital_ecg.pdf",
                "heart_rate": 110,
                "pr_interval_ms": 160,
                "qrs_duration_ms": 92,
                "qtc_interval_ms": 430,
                "source_interpretation": "Sinus tachycardia with non-specific ST changes",
            }
        },
    }
    resp3 = await client.post("/api/reports/pdf", json=req_doc_with_ecg)
    assert resp3.status_code == 200
    doc3 = fitz.open(stream=resp3.content, filetype="pdf")
    txt3 = "".join(p.get_text() for p in doc3)
    doc3.close()
    assert "Electrocardiogram (ECG) Analysis" in txt3
    assert "PR Interval" in txt3
    assert "Sinus tachycardia with non-specific ST changes" in txt3

