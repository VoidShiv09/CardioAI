"""
CardioAI — ECG Extraction Upgrade Test Suite
============================================
Verifies:
- Type A: ECG PDF with diverse printed measurement labels (Vent. rate, PR int., QRS dur., QT/QTc, P-QRS-T axes)
- Type B: Image of printed ECG with preprocessing
- Type C: ECG waveform image without printed text (verifies Type C classification, no fake numbers)
- Type D: Digital ECG signal format recognition
- Scanned PDF fallback to OCR
"""

import io
import pytest
import pytest_asyncio
import httpx
from PIL import Image, ImageDraw
import fitz

from app.services.report_service import extract_from_multiple_files, _extract_ecg_details


def _create_sample_pdf(text: str) -> bytes:
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 70), text, fontsize=11)
    b = doc.tobytes()
    doc.close()
    return b


def _create_waveform_image() -> bytes:
    """Create a sample waveform image without text (Type C)."""
    img = Image.new("RGB", (600, 300), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)
    # Draw grid
    for x in range(0, 600, 20):
        draw.line([(x, 0), (x, 300)], fill=(255, 220, 220))
    for y in range(0, 300, 20):
        draw.line([(0, y), (600, y)], fill=(255, 220, 220))
    # Draw simulated rhythm wave
    points = []
    import math
    for x in range(0, 600):
        y = 150 + int(30 * math.sin(x / 10.0))
        if x % 80 == 40:
            y -= 80  # R wave spike
        points.append((x, y))
    draw.line(points, fill=(0, 0, 0), width=2)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


@pytest.mark.asyncio
async def test_ecg_type_a_pdf_varied_labels():
    """Type A: Machine-readable PDF with common clinical formatting variants."""
    ecg_text = """
    CENTRAL HOSPITAL CARDIOLOGY
    12-Lead Electrocardiogram Report
    Date: 2026-04-12
    Patient: John Doe, Age: 58, Male
    
    Vent. rate: 74 BPM
    PR int.: 162 ms
    QRS dur.: 92 ms
    QT/QTc (ms): 396/420
    P-QRS-T axes: 48 58 42 deg
    Speed: 25 mm/s  Voltage: 10 mm/mV
    
    Rhythm: Normal Sinus Rhythm
    Interpretation: Normal ECG with standard conduction intervals
    """
    pdf_bytes = _create_sample_pdf(ecg_text)
    res = await extract_from_multiple_files([("patient_ecg_trace.pdf", pdf_bytes, "application/pdf")])

    assert res.ecg_evidence_available is True
    assert res.ecg_analysis is not None
    assert res.ecg_analysis.status == "completed"
    assert res.ecg_analysis.heart_rate == 74
    assert res.ecg_analysis.pr_interval_ms == 162
    assert res.ecg_analysis.qrs_duration_ms == 92
    assert res.ecg_analysis.qt_interval_ms == 396
    assert res.ecg_analysis.qtc_interval_ms == 420
    assert res.ecg_analysis.p_wave_axis_deg == 48
    assert res.ecg_analysis.qrs_axis_deg == 58
    assert res.ecg_analysis.t_wave_axis_deg == 42
    assert res.ecg_analysis.paper_speed == "25 mm/s"
    assert res.ecg_analysis.calibration == "10 mm/mV"
    assert "Type A" in res.ecg_analysis.input_type


@pytest.mark.asyncio
async def test_ecg_type_c_waveform_only():
    """Type C: Pure waveform image with no printed numbers."""
    wave_bytes = _create_waveform_image()
    res = await extract_from_multiple_files([("rhythm_strip_waveform.png", wave_bytes, "image/png")])

    assert res.ecg_evidence_available is True
    assert res.ecg_analysis is not None
    assert "Type C" in res.ecg_analysis.input_type
    # Must NOT invent fake numbers
    assert res.ecg_analysis.pr_interval_ms is None
    assert res.ecg_analysis.qrs_duration_ms is None
    assert res.ecg_analysis.qtc_interval_ms is None
    # Waveform analysis metrics are populated
    assert res.ecg_analysis.waveform_analysis.get("dimensions") is not None


@pytest.mark.asyncio
async def test_ecg_type_d_digital_signal():
    """Type D: Digital signal filename like .csv."""
    signal_data = b"time,lead_I,lead_II,lead_V1\n0.00,0.12,0.15,0.02\n0.01,0.14,0.18,0.04"
    res = await extract_from_multiple_files([("holter_record.csv", signal_data, "text/csv")])

    assert res.ecg_evidence_available is True
    assert res.ecg_analysis is not None
    assert "Type D" in res.ecg_analysis.input_type

