"""
Pydantic v2 schemas for medical report extraction, ECG analysis, and PDF export.
"""

from __future__ import annotations
from typing import Optional, Any, List, Dict
from pydantic import BaseModel, Field


class ExtractedValues(BaseModel):
    """
    Holds the 13 CardioAI feature fields extracted from a medical report.
    All fields are Optional because extraction may not find every value.
    """
    age: Optional[int] = Field(None, description="Age in years")
    sex: Optional[int] = Field(None, description="Sex: 0=Female, 1=Male")
    cp: Optional[int] = Field(None, description="Chest pain type (1-4)")
    trestbps: Optional[int] = Field(None, description="Resting blood pressure (mm Hg)")
    chol: Optional[int] = Field(None, description="Serum cholesterol (mg/dl)")
    fbs: Optional[int] = Field(None, description="Fasting blood sugar >120 mg/dl flag (0/1)")
    restecg: Optional[int] = Field(None, description="Resting ECG result (0-2)")
    thalach: Optional[int] = Field(None, description="Maximum heart rate achieved")
    exang: Optional[int] = Field(None, description="Exercise-induced angina (0/1)")
    oldpeak: Optional[float] = Field(None, description="ST depression (exercise vs rest)")
    slope: Optional[int] = Field(None, description="Slope of peak exercise ST segment (1-3)")
    ca: Optional[int] = Field(None, description="Number of major vessels colored (0-3)")
    thal: Optional[int] = Field(None, description="Thalassemia type (3, 6, or 7)")


class ExtractedMeasurement(BaseModel):
    """
    Represents an individual clinical measurement extracted from a document.
    """
    name: str = Field(..., description="Clinical test or vital parameter name")
    value: Any = Field(None, description="Extracted numerical or categorical value")
    unit: Optional[str] = Field(None, description="Unit of measurement (e.g. mg/dL, mm Hg, bpm)")
    reference_range: Optional[str] = Field(None, description="Standard reference range guideline")
    flag: Optional[str] = Field("Normal", description="Clinical status flag: Normal, Borderline, High, Low, Detected")
    source_file: str = Field(..., description="Filename where this measurement was found")
    source_page: Optional[int] = Field(1, description="Page number where found")
    confidence: str = Field("High", description="Extraction confidence: High, Moderate, Uncertain")
    plain_explanation: str = Field("", description="Clear, jargon-free explanation for ordinary patients")


class ConflictItem(BaseModel):
    """
    Represents a discrepancy detected between multiple uploaded reports.
    """
    parameter: str = Field(..., description="Parameter name with conflicting values")
    file_a: str = Field(..., description="First document name")
    value_a: str = Field(..., description="Value found in first document")
    file_b: str = Field(..., description="Second document name")
    value_b: str = Field(..., description="Value found in second document")
    note: str = Field(..., description="Explanation of the discrepancy (e.g. different test dates)")


class ECGMeasurementItem(BaseModel):
    """
    Represents a single standardized ECG measurement with status.
    """
    name: str = Field(..., description="Measurement name (e.g. Heart Rate, PR interval, QRS duration)")
    value: Optional[Any] = Field(None, description="Actual extracted value (or None if unavailable)")
    unit: str = Field("", description="Standard unit (bpm, ms, Degrees)")
    status: str = Field("Unavailable", description="'Extracted' or 'Unavailable'")
    source_file: Optional[str] = Field(None, description="Document filename where this was read")
    method: str = Field("Printed text extraction", description="Extraction method: Printed text | Waveform estimation | Signal processing")


class ECGAnalysisResult(BaseModel):
    """
    Detailed ECG findings: printed header measurements, waveform signal analysis, and limitations.
    """
    is_ecg_detected: bool = Field(False, description="True if an ECG recording or report was detected")
    status: str = Field("unavailable", description="ECG analysis status: completed | unavailable | failed")
    input_type: str = Field("Type A — ECG PDF with printed measurements", description="Classified ECG input type (Type A, B, C, D)")
    failure_reason: Optional[str] = Field(None, description="Reason if ECG identification or extraction failed")
    source_file: Optional[str] = Field(None, description="Filename of the ECG recording")
    heart_rate: Optional[int] = Field(None, description="Heart rate in beats per minute")
    atrial_rate: Optional[int] = Field(None, description="Atrial rate in beats per minute")
    rhythm_description: Optional[str] = Field(None, description="Rhythm classification description")
    heart_rate_source: Optional[str] = Field(None, description="Source of heart rate: Printed header vs Waveform analysis")
    pr_interval_ms: Optional[int] = Field(None, description="PR interval in milliseconds (normal: 120-200 ms)")
    qrs_duration_ms: Optional[int] = Field(None, description="QRS complex duration in milliseconds (normal: 80-120 ms)")
    qt_interval_ms: Optional[int] = Field(None, description="QT interval in milliseconds")
    qtc_interval_ms: Optional[int] = Field(None, description="Corrected QT interval in milliseconds")
    p_wave_duration_ms: Optional[int] = Field(None, description="P-wave duration in ms")
    p_wave_axis_deg: Optional[int] = Field(None, description="P-wave electrical axis in degrees")
    qrs_axis_deg: Optional[int] = Field(None, description="QRS electrical axis in degrees (normal: -30 to +90 deg)")
    t_wave_axis_deg: Optional[int] = Field(None, description="T-wave electrical axis in degrees")
    st_findings: Optional[str] = Field(None, description="ST-segment findings (elevation, depression, baseline)")
    t_wave_findings: Optional[str] = Field(None, description="T-wave morphology (upright, inverted, flat)")
    paper_speed: Optional[str] = Field(None, description="Paper speed calibration, e.g. 25 mm/s")
    calibration: Optional[str] = Field(None, description="Voltage gain calibration, e.g. 10 mm/mV")
    source_interpretation: Optional[str] = Field(None, description="Machine-printed or clinician diagnosis from ECG header")
    printed_interpretation: Optional[str] = Field(None, description="Machine-printed diagnosis from ECG header (alias)")
    cardioai_analysis: str = Field(
        "Automated waveform scanning is unavailable or exploratory. Review by a board-certified cardiologist is required.",
        description="CardioAI's independent analysis text"
    )
    measurements_table: List[ECGMeasurementItem] = Field(default_factory=list, description="Clean structured table of ECG measurements")
    waveform_analysis: Dict[str, Any] = Field(default_factory=dict, description="Signal-processing findings derived from waveform pixels")
    image_quality: str = Field("Clear digital scan", description="Quality assessment of the ECG strip or image")
    limitations: List[str] = Field(default_factory=list, description="Medical safety limitations of automated ECG interpretation")


class DocumentReport(BaseModel):
    """
    Analysis results for a single uploaded document before multi-document consolidation.
    """
    filename: str = Field(..., description="Document file name")
    document_type: str = Field("General Medical Document", description="Classified report type (e.g. Lipid Profile, ECG Strip, Metabolic Panel)")
    report_date: Optional[str] = Field(None, description="Extracted date of test/service")
    patient_name: Optional[str] = Field(None, description="Patient name if printed on report")
    measurements: List[ExtractedMeasurement] = Field(default_factory=list, description="Extracted measurements from this file")
    ecg_data: Optional[ECGAnalysisResult] = Field(None, description="ECG findings if this document is an ECG")
    raw_text_snippet: str = Field("", description="First few lines of OCR or parsed text")


class ExtractionResponse(BaseModel):
    """
    Complete consolidated response returned after extracting values across all uploaded files.
    """
    assessment_type: str = Field("document_upload", description="Assessment type: document_upload")
    ecg_evidence_available: bool = Field(False, description="Whether authentic ECG evidence was identified")
    ecg_analysis_status: str = Field("unavailable", description="Status: completed | unavailable | not_requested | failed")
    
    extracted_values: ExtractedValues = Field(..., description="13 clinical features for ML model compatibility")
    confidence_notes: List[str] = Field(default_factory=list, description="Human-readable extraction confidence notes")
    unextracted_fields: List[str] = Field(default_factory=list, description="Feature names not found in the documents")
    raw_text_preview: str = Field("", description="Preview of raw text extracted across documents")
    files_processed: List[str] = Field(default_factory=list, description="Names of all processed documents")
    
    # Enhanced multi-report and non-technical fields:
    documents: List[DocumentReport] = Field(default_factory=list, description="Individual document summaries")
    consolidated_measurements: List[ExtractedMeasurement] = Field(default_factory=list, description="Deduplicated and structured measurements")
    conflicts: List[ConflictItem] = Field(default_factory=list, description="Discrepancies detected across reports")
    missing_information: List[str] = Field(default_factory=list, description="Key cardiovascular parameters that were not found")
    ecg_analysis: Optional[ECGAnalysisResult] = Field(None, description="Consolidated ECG findings across files")
    patient_name: Optional[str] = Field(None, description="Patient name if detected in reports")
    report_date: Optional[str] = Field(None, description="Most recent test date found across reports")
    optional_health_info: Optional[Dict[str, Any]] = Field(None, description="User provided optional health info")


class ReportPDFRequest(BaseModel):
    """
    Request model for generating a downloadable PDF report.
    """
    assessment_type: str = Field("manual_health", description="manual_health or document_upload")
    ecg_evidence_available: bool = Field(False, description="Whether ECG evidence was present")
    ecg_analysis_status: str = Field("not_requested", description="completed | unavailable | not_requested | failed")
    result: Dict[str, Any] = Field(default_factory=dict, description="PredictResponse dictionary")
    inputs: Dict[str, Any] = Field(default_factory=dict, description="13 ML model inputs")
    user_inputs: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Raw user manual inputs")
    optional_health_info: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Optional fields")
    extracted_data: Optional[Dict[str, Any]] = Field(default_factory=dict, description="ExtractionResponse dictionary")
    missing_fields: Optional[List[str]] = Field(default_factory=list, description="List of missing fields")
