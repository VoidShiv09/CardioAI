"""
CardioAI — On-device Native OCR Service with ECG Preprocessing
==============================================================
Extracts text from medical images (ECG printouts, lab test photos, scanned reports)
using Windows native on-device WinRT OCR via winsdk, with fallback to pytesseract.
Includes medical image preprocessing:
- Contrast enhancement and sharpening
- Pink/red ECG grid suppression
- Header region extraction for printed parameters (HR, PR, QRS, QT/QTc, Axis)
Zero external network calls, 100% private and on-device.
"""

from __future__ import annotations
import io
import logging
from typing import List
from PIL import Image, ImageEnhance, ImageOps
import numpy as np

logger = logging.getLogger(__name__)


def _preprocess_ecg_image(pil_img: Image.Image) -> List[Image.Image]:
    """
    Creates multiple enhanced variants of an ECG or medical image to maximize OCR accuracy:
    1. Base RGB normalized to high-resolution
    2. High-contrast grayscale with grid suppression (green-channel extraction)
    3. Cropped header region (top 35%) where printed clinical measurements reside
    """
    variants: List[Image.Image] = []
    
    # Ensure RGB
    if pil_img.mode != "RGB":
        pil_img = pil_img.convert("RGB")

    w, h = pil_img.size

    # Resize if too small for crisp OCR
    if w < 1200:
        scale = 1200 / float(w)
        new_w, new_h = 1200, int(h * scale)
        base_img = pil_img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    else:
        base_img = pil_img

    variants.append(base_img)

    # 1. Grid suppression via green channel (red/pink grids appear bright; black ink stays dark)
    try:
        r, g, b = base_img.split()
        # High contrast on green channel suppresses red/pink ECG grid lines
        enhancer = ImageEnhance.Contrast(g)
        g_contrast = enhancer.enhance(2.0)
        enhancer_sharp = ImageEnhance.Sharpness(g_contrast)
        g_sharp = enhancer_sharp.enhance(1.8)
        variants.append(g_sharp.convert("RGB"))
    except Exception as e:
        logger.debug("Grid suppression preprocessing skipped: %s", e)

    # 2. Header crop (top 35% of page/strip where printed stats and diagnosis live)
    try:
        header_h = max(int(base_img.height * 0.38), 200)
        header_crop = base_img.crop((0, 0, base_img.width, header_h))
        # Enhance header contrast
        header_gray = ImageOps.grayscale(header_crop)
        header_enhanced = ImageEnhance.Contrast(header_gray).enhance(2.2)
        variants.append(header_enhanced.convert("RGB"))
    except Exception as e:
        logger.debug("Header crop preprocessing skipped: %s", e)

    return variants


async def _ocr_single_image(pil_img: Image.Image) -> str:
    """
    Runs Windows native WinRT OCR on a PIL image, with fallback to pytesseract.
    """
    try:
        import winsdk.windows.media.ocr as ocr
        import winsdk.windows.graphics.imaging as imaging
        import winsdk.windows.storage.streams as streams

        png_buf = io.BytesIO()
        pil_img.save(png_buf, format="PNG")
        png_bytes = png_buf.getvalue()

        writer = streams.DataWriter()
        writer.write_bytes(png_bytes)
        buf_win = writer.detach_buffer()
        stream = streams.InMemoryRandomAccessStream()
        await stream.write_async(buf_win)
        stream.seek(0)

        decoder = await imaging.BitmapDecoder.create_async(stream)
        software_bitmap = await decoder.get_software_bitmap_async()

        engine = ocr.OcrEngine.try_create_from_user_profile_languages()
        if engine is None:
            engine = ocr.OcrEngine.try_create_from_language(ocr.OcrEngine.available_recognizer_languages[0])

        ocr_result = await engine.recognize_async(software_bitmap)
        return ocr_result.text.strip() if ocr_result else ""

    except Exception as exc:
        logger.debug("WinRT OCR failed (%s). Falling back to pytesseract...", exc)
        try:
            import pytesseract
            return pytesseract.image_to_string(pil_img).strip()
        except Exception:
            return ""


async def extract_text_from_image_bytes(image_bytes: bytes, is_ecg: bool = False) -> str:
    """
    Extract text from image bytes using Windows on-device native OCR with medical preprocessing.
    """
    try:
        pil_img = Image.open(io.BytesIO(image_bytes))
    except Exception as e:
        logger.error("Could not load image bytes with PIL: %s", e)
        return ""

    variants = _preprocess_ecg_image(pil_img) if is_ecg else [pil_img.convert("RGB")]
    
    extracted_lines = []
    seen_lines = set()

    for idx, var in enumerate(variants):
        text = await _ocr_single_image(var)
        if text:
            for line in text.splitlines():
                cleaned = line.strip()
                if cleaned and cleaned.lower() not in seen_lines:
                    seen_lines.add(cleaned.lower())
                    extracted_lines.append(cleaned)
        # If the first variant got a rich result and wasn't specifically an ECG, we can stop
        if not is_ecg and len(extracted_lines) > 5:
            break

    full_text = "\n".join(extracted_lines).strip()
    logger.info("OCR extracted %d characters (%d lines) from image", len(full_text), len(extracted_lines))
    return full_text
