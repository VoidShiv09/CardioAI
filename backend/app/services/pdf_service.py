"""
CardioAI — PDF Report Generation Service
=========================================
Generates professional, downloadable PDF health reports using PyMuPDF (fitz).
Strictly adheres to medical safety rules:
- Manual assessments NEVER include an ECG analysis section.
- Uploaded assessments without ECG evidence NEVER include an ECG analysis section.
- No fabricated ECG measurements or placeholder interpretations.
- Accurately renders Key Findings, Detailed Measurements, Missing Information, and Disclaimers.
"""

from __future__ import annotations
import io
from datetime import datetime
from typing import Any, Dict, List, Optional
import fitz  # PyMuPDF


def generate_cardioai_pdf(data: Dict[str, Any]) -> bytes:
    """
    Generate a formatted PDF report from assessment data.
    data contains:
      - assessment_type: "manual_health" | "document_upload"
      - ecg_evidence_available: bool
      - ecg_analysis_status: "completed" | "unavailable" | "not_requested" | "failed"
      - result: PredictResponse dict (risk_category, probability_positive, etc.)
      - inputs: dict of clinical feature inputs
      - user_inputs: dict of raw user entered values
      - optional_health_info: dict of optional fields entered by user
      - extracted_data: ExtractionResponse dict (if document upload)
      - missing_fields: list of missing fields
    """
    doc = fitz.open()

    assessment_type = data.get("assessment_type", "manual_health")
    ecg_evidence_available = bool(data.get("ecg_evidence_available", False))
    ecg_analysis_status = data.get("ecg_analysis_status", "not_requested")
    result = data.get("result", {})
    inputs = data.get("inputs", {})
    user_inputs = data.get("user_inputs", {})
    optional_info = data.get("optional_health_info", {})
    extracted_data = data.get("extracted_data", {})
    missing_fields = data.get("missing_fields", [])

    is_manual = (assessment_type == "manual_health")
    has_valid_ecg = (not is_manual) and ecg_evidence_available and (ecg_analysis_status == "completed")

    # Helper for adding pages
    def create_page():
        page = doc.new_page(width=595.3, height=841.9)  # Standard A4 in points
        return page

    current_page = create_page()
    margin_x = 45
    margin_top = 45
    page_bottom = 790
    y = margin_top

    def check_space(needed_pts: float):
        nonlocal current_page, y
        if y + needed_pts > page_bottom:
            current_page = create_page()
            y = margin_top

    # Header
    def draw_header():
        nonlocal y
        # Banner background
        rect = fitz.Rect(margin_x, y, 595.3 - margin_x, y + 54)
        current_page.draw_rect(rect, color=(0.05, 0.45, 0.45), fill=(0.94, 0.98, 0.98))
        
        # Title & Tagline
        current_page.insert_text((margin_x + 12, y + 22), "CardioAI Health Analysis Report", fontsize=15, fontname="helv", fontfile=None, color=(0.06, 0.16, 0.28))
        current_page.insert_text((margin_x + 12, y + 36), "Intelligent Insights for a Healthier Heart", fontsize=9, fontname="helv", color=(0.1, 0.5, 0.5))
        
        # Metadata on right
        date_str = datetime.now().strftime("%B %d, %Y")
        current_page.insert_text((410, y + 22), f"Date: {date_str}", fontsize=8, fontname="helv", color=(0.3, 0.3, 0.3))
        type_label = "Manual Health Assessment" if is_manual else "Document Upload Assessment"
        current_page.insert_text((410, y + 36), f"Type: {type_label}", fontsize=8, fontname="helv", color=(0.3, 0.3, 0.3))
        
        y += 66

    draw_header()

    # SECTION 1: KEY FINDINGS
    check_space(110)
    current_page.insert_text((margin_x, y), "1. Key Findings", fontsize=12, fontname="helv", color=(0.06, 0.16, 0.28))
    y += 6
    current_page.draw_line(fitz.Point(margin_x, y), fitz.Point(595.3 - margin_x, y), color=(0.8, 0.8, 0.8), width=0.8)
    y += 14

    risk_cat = result.get("risk_category", "Assessed")
    risk_lbl = result.get("risk_label", "Risk Assessment Completed")
    prob_pos = result.get("probability_positive")

    # Risk box
    risk_box = fitz.Rect(margin_x, y, 595.3 - margin_x, y + 44)
    bg_color = (0.93, 0.98, 0.94) if risk_cat == "Low" else ((0.99, 0.97, 0.90) if risk_cat == "Moderate" else (0.99, 0.92, 0.92))
    border_color = (0.2, 0.6, 0.3) if risk_cat == "Low" else ((0.8, 0.6, 0.1) if risk_cat == "Moderate" else (0.8, 0.2, 0.2))
    current_page.draw_rect(risk_box, color=border_color, fill=bg_color, width=1)

    prob_text = f" (Statistical Model Probability: {int(prob_pos * 100)}%)" if prob_pos is not None else ""
    current_page.insert_text((margin_x + 10, y + 18), f"Estimated Risk Category: {risk_cat.upper()}{prob_text}", fontsize=10, fontname="helv", color=border_color)
    current_page.insert_text((margin_x + 10, y + 32), f"Finding: {risk_lbl}", fontsize=9, fontname="helv", color=(0.2, 0.2, 0.2))
    y += 54

    # Summary sentences
    check_space(60)
    current_page.insert_text((margin_x, y), "Summary & Guidance:", fontsize=9, fontname="helv", color=(0.06, 0.16, 0.28))
    y += 12
    summary_lines = [
        "- This assessment is an educational estimate derived from clinical study patterns (UCI Cleveland dataset).",
        "- Measured values reflect patient-entered numbers and/or authenticated medical report extraction.",
        "- In case of acute chest pain, shortness of breath, or emergency symptoms, seek immediate emergency care.",
    ]
    for s_line in summary_lines:
        current_page.insert_text((margin_x + 8, y), s_line, fontsize=8, fontname="helv", color=(0.25, 0.25, 0.25))
        y += 12
    y += 8

    # SECTION 2: GENERAL HEART HEALTH ASSESSMENT & CLINICAL MEASUREMENTS
    check_space(140)
    current_page.insert_text((margin_x, y), "2. General Heart Health Assessment", fontsize=12, fontname="helv", color=(0.06, 0.16, 0.28))
    y += 6
    current_page.draw_line(fitz.Point(margin_x, y), fitz.Point(595.3 - margin_x, y), color=(0.8, 0.8, 0.8), width=0.8)
    y += 14

    # Table Header
    check_space(30)
    tbl_hdr = fitz.Rect(margin_x, y, 595.3 - margin_x, y + 16)
    current_page.draw_rect(tbl_hdr, color=(0.7, 0.7, 0.7), fill=(0.92, 0.94, 0.96))
    current_page.insert_text((margin_x + 6, y + 11), "Parameter", fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
    current_page.insert_text((margin_x + 160, y + 11), "Value / Unit", fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
    current_page.insert_text((margin_x + 280, y + 11), "Standard Reference", fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
    current_page.insert_text((margin_x + 410, y + 11), "Source", fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
    y += 17

    # Rows
    rows = []
    # BP
    bp_val = inputs.get("trestbps")
    rows.append(("Resting Blood Pressure", f"{bp_val} mm Hg" if bp_val else "Not provided", "< 120 mm Hg", "Report" if not is_manual else "Manual"))
    # Chol
    chol_val = inputs.get("chol")
    rows.append(("Total Cholesterol", f"{chol_val} mg/dL" if chol_val else "Not provided", "< 200 mg/dL", "Report" if not is_manual else "Manual"))
    # Heart rate
    hr_val = inputs.get("thalach")
    rows.append(("Heart Rate (Resting)", f"{hr_val} bpm" if hr_val else "Not provided", "60–100 bpm", "Report" if not is_manual else "Manual"))
    # Fasting glucose
    fbs_flag = inputs.get("fbs")
    rows.append(("Blood Sugar / Glucose", "> 120 mg/dL" if fbs_flag == 1 else ("<= 120 mg/dL" if fbs_flag == 0 else "Not provided"), "< 100 mg/dL", "Report" if not is_manual else "Manual"))

    # Optional info if provided
    if optional_info.get("ldlChol"):
        rows.append(("LDL Cholesterol", f"{optional_info.get('ldlChol')} mg/dL", "< 100 mg/dL", "User Optional"))
    if optional_info.get("hdlChol"):
        rows.append(("HDL Cholesterol", f"{optional_info.get('hdlChol')} mg/dL", "> 40–50 mg/dL", "User Optional"))
    if optional_info.get("triglycerides"):
        rows.append(("Triglycerides", f"{optional_info.get('triglycerides')} mg/dL", "< 150 mg/dL", "User Optional"))
    if optional_info.get("spo2"):
        rows.append(("Oxygen Saturation (SpO2)", f"{optional_info.get('spo2')}%", "95–100%", "User Optional"))
    if optional_info.get("lvef"):
        rows.append(("Ejection Fraction (LVEF)", f"{optional_info.get('lvef')}%", "55–70%", "User Optional / Echo"))

    for i, (p_name, p_val, p_ref, p_src) in enumerate(rows):
        check_space(18)
        row_rect = fitz.Rect(margin_x, y, 595.3 - margin_x, y + 16)
        if i % 2 == 1:
            current_page.draw_rect(row_rect, color=(0.95, 0.95, 0.95), fill=(0.97, 0.97, 0.97))
        current_page.insert_text((margin_x + 6, y + 11), p_name, fontsize=8, fontname="helv", color=(0.15, 0.15, 0.15))
        current_page.insert_text((margin_x + 160, y + 11), p_val, fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
        current_page.insert_text((margin_x + 280, y + 11), p_ref, fontsize=8, fontname="helv", color=(0.35, 0.35, 0.35))
        current_page.insert_text((margin_x + 410, y + 11), p_src, fontsize=8, fontname="helv", color=(0.4, 0.4, 0.4))
        y += 17

    y += 14

    # SECTION 3: ECG ANALYSIS — STRICTLY CONDITIONAL!
    # A manual-only assessment or report upload WITHOUT valid ECG evidence MUST NOT include this section!
    if has_valid_ecg:
        ecg_res = extracted_data.get("ecg_analysis", {})
        check_space(150)
        current_page.insert_text((margin_x, y), "3. Electrocardiogram (ECG) Analysis", fontsize=12, fontname="helv", color=(0.06, 0.16, 0.28))
        y += 6
        current_page.draw_line(fitz.Point(margin_x, y), fitz.Point(595.3 - margin_x, y), color=(0.8, 0.8, 0.8), width=0.8)
        y += 14

        src_file = ecg_res.get("source_file", "Uploaded ECG document")
        current_page.insert_text((margin_x, y), f"ECG Evidence Source: {src_file}", fontsize=8, fontname="helv", color=(0.2, 0.2, 0.2))
        y += 12

        interp = ecg_res.get("source_interpretation") or ecg_res.get("printed_interpretation")
        if interp:
            current_page.insert_text((margin_x, y), f"Source Printed Interpretation: {interp}", fontsize=8, fontname="helv", color=(0.1, 0.4, 0.4))
            y += 14

        # ECG table
        check_space(100)
        ecg_hdr = fitz.Rect(margin_x, y, 595.3 - margin_x, y + 15)
        current_page.draw_rect(ecg_hdr, color=(0.7, 0.7, 0.7), fill=(0.90, 0.95, 0.95))
        current_page.insert_text((margin_x + 6, y + 10), "ECG Measurement", fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
        current_page.insert_text((margin_x + 180, y + 10), "Extracted Value", fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
        current_page.insert_text((margin_x + 300, y + 10), "Unit", fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
        current_page.insert_text((margin_x + 400, y + 10), "Status", fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
        y += 16

        ecg_measurements = [
            ("Heart Rate", ecg_res.get("heart_rate"), "bpm"),
            ("PR Interval", ecg_res.get("pr_interval_ms"), "ms"),
            ("QRS Duration", ecg_res.get("qrs_duration_ms"), "ms"),
            ("QT Interval", ecg_res.get("qt_interval_ms"), "ms"),
            ("QTc Interval", ecg_res.get("qtc_interval_ms"), "ms"),
            ("P-Wave Duration", ecg_res.get("p_wave_duration_ms"), "ms"),
            ("P-Wave Axis", ecg_res.get("p_wave_axis_deg"), "Degrees"),
            ("QRS Axis", ecg_res.get("qrs_axis_deg"), "Degrees"),
            ("T-Wave Axis", ecg_res.get("t_wave_axis_deg"), "Degrees"),
        ]

        for m_name, m_val, m_unit in ecg_measurements:
            check_space(16)
            row_rect = fitz.Rect(margin_x, y, 595.3 - margin_x, y + 15)
            val_str = f"{m_val}" if m_val is not None else "Not available"
            status_str = "Extracted" if m_val is not None else "Not present in document"
            current_page.insert_text((margin_x + 6, y + 10), m_name, fontsize=8, fontname="helv", color=(0.15, 0.15, 0.15))
            current_page.insert_text((margin_x + 180, y + 10), val_str, fontsize=8, fontname="helv", color=(0.1, 0.1, 0.1))
            current_page.insert_text((margin_x + 300, y + 10), m_unit, fontsize=8, fontname="helv", color=(0.3, 0.3, 0.3))
            current_page.insert_text((margin_x + 400, y + 10), status_str, fontsize=8, fontname="helv", color=(0.2, 0.5, 0.2) if m_val is not None else (0.5, 0.5, 0.5))
            y += 16

        y += 12
    elif not is_manual and ecg_analysis_status == "failed":
        # Unreadable ECG upload notice
        check_space(50)
        current_page.insert_text((margin_x, y), "3. Electrocardiogram (ECG) Notice", fontsize=12, fontname="helv", color=(0.06, 0.16, 0.28))
        y += 6
        current_page.draw_line(fitz.Point(margin_x, y), fitz.Point(595.3 - margin_x, y), color=(0.8, 0.8, 0.8), width=0.8)
        y += 14
        current_page.insert_text((margin_x, y), "ECG Analysis Unavailable: An uploaded ECG recording could not be reliably interpreted.", fontsize=8, fontname="helv", color=(0.7, 0.2, 0.2))
        y += 12
        current_page.insert_text((margin_x, y), "No printed measurements could be extracted from the file. No placeholder findings were fabricated.", fontsize=8, fontname="helv", color=(0.4, 0.4, 0.4))
        y += 16

    # SECTION 4: MISSING OR CONFLICTING INFORMATION & LIMITATIONS
    section_num = 4 if has_valid_ecg or (not is_manual and ecg_analysis_status == "failed") else 3
    check_space(90)
    current_page.insert_text((margin_x, y), f"{section_num}. Missing Information & Model Limitations", fontsize=12, fontname="helv", color=(0.06, 0.16, 0.28))
    y += 6
    current_page.draw_line(fitz.Point(margin_x, y), fitz.Point(595.3 - margin_x, y), color=(0.8, 0.8, 0.8), width=0.8)
    y += 14

    if missing_fields:
        check_space(30)
        current_page.insert_text((margin_x, y), "Information not available in current assessment:", fontsize=8, fontname="helv", color=(0.2, 0.2, 0.2))
        y += 11
        for mf in missing_fields[:5]:
            current_page.insert_text((margin_x + 8, y), f"• {mf} — Not provided; unmeasured values are not treated as normal.", fontsize=7.5, fontname="helv", color=(0.4, 0.4, 0.4))
            y += 10
        y += 6

    # Conflicting info
    conflicts = extracted_data.get("conflicts", [])
    if conflicts:
        check_space(40)
        current_page.insert_text((margin_x, y), "Conflicting measurements across documents:", fontsize=8, fontname="helv", color=(0.8, 0.4, 0.1))
        y += 11
        for c in conflicts[:3]:
            current_page.insert_text((margin_x + 8, y), f"• {c.get('parameter')}: {c.get('file_a')} ({c.get('value_a')}) vs {c.get('file_b')} ({c.get('value_b')})", fontsize=7.5, fontname="helv", color=(0.3, 0.3, 0.3))
            y += 10
        y += 6

    # Disclaimer
    check_space(60)
    disclaimer_rect = fitz.Rect(margin_x, y, 595.3 - margin_x, y + 42)
    current_page.draw_rect(disclaimer_rect, color=(0.8, 0.8, 0.8), fill=(0.96, 0.96, 0.96))
    current_page.insert_text((margin_x + 8, y + 14), "EDUCATIONAL USE ONLY — NOT A CLINICAL DIAGNOSIS", fontsize=7.5, fontname="helv", color=(0.2, 0.2, 0.2))
    current_page.insert_text((margin_x + 8, y + 26), "CardioAI is an educational engineering prototype. Its results are statistical probabilities and do not", fontsize=7, fontname="helv", color=(0.35, 0.35, 0.35))
    current_page.insert_text((margin_x + 8, y + 36), "substitute for a licensed physician or cardiologist. Do not alter medical treatment without clinical advice.", fontsize=7, fontname="helv", color=(0.35, 0.35, 0.35))
    y += 50

    # Add page numbers to all pages
    total_pages = len(doc)
    for p_idx, p in enumerate(doc, 1):
        p.insert_text((260, 815), f"Page {p_idx} of {total_pages}", fontsize=8, fontname="helv", color=(0.5, 0.5, 0.5))

    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes

