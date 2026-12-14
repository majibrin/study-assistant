import io
import logging
import subprocess
import tempfile
import unicodedata
import warnings
import zipfile

from pathlib import Path

from docx import Document
from PIL import Image, ImageOps
from pypdf import PdfReader
from pdf2image import convert_from_bytes
from pdf2image.exceptions import (
    PDFInfoNotInstalledError,
    PDFPopplerTimeoutError,
    PDFPageCountError,
    PDFSyntaxError,
)
import pytesseract


logger = logging.getLogger(__name__)


# Processing limits

MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_TEXT_LENGTH = 10000
MAX_PDF_PAGES = 20
MAX_OCR_PAGES = 5
MAX_IMAGE_PIXELS = 20_000_000
MAX_DOCX_EXPANDED_SIZE = 30 * 1024 * 1024
MAX_DOCX_ENTRIES = 1000

OCR_TIMEOUT = 45
PDF_RENDER_TIMEOUT = 30
DOC_TIMEOUT = 30

SUPPORTED_EXTENSIONS = {
    ".pdf",
    ".docx",
    ".doc",
    ".txt",
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}

IMAGE_FORMATS = {
    ".jpg": "JPEG",
    ".jpeg": "JPEG",
    ".png": "PNG",
    ".webp": "WEBP",
}


# Extraction errors

class FileExtractionError(Exception):
    status_code = 400


class ExtractionUnavailableError(FileExtractionError):
    status_code = 503


class ExtractionTimeoutError(FileExtractionError):
    status_code = 504


# Text normalization

def normalize_text(text):
    text = unicodedata.normalize("NFC", text)

    text = text.replace("\r\n", "\n")
    text = text.replace("\r", "\n")

    text = "".join(
        char for char in text
        if char in "\n\t"
        or not unicodedata.category(char).startswith("C")
    )

    lines = [
        line.strip()
        for line in text.splitlines()
    ]

    result = []

    for line in lines:
        if line:
            result.append(line)

        elif result and result[-1] != "":
            result.append("")

    return "\n".join(result).strip()


# Basic file validation

def validate_file(uploaded_file):
    extension = Path(
        uploaded_file.name
    ).suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise FileExtractionError(
            "This file type is not supported."
        )

    if uploaded_file.size <= 0:
        raise FileExtractionError(
            "The selected file is empty."
        )

    if uploaded_file.size > MAX_FILE_SIZE:
        raise FileExtractionError(
            "The file must not exceed 10 MB."
        )

    return extension


# Plain text extraction

def extract_txt(data):
    try:
        if data.startswith(
            (b"\xff\xfe", b"\xfe\xff")
        ):
            text = data.decode("utf-16")

        else:
            text = data.decode("utf-8-sig")

    except UnicodeDecodeError as exc:
        raise FileExtractionError(
            "The text file must use UTF-8 "
            "or UTF-16 encoding."
        ) from exc

    if "\x00" in text:
        raise FileExtractionError(
            "The selected file is not a valid text file."
        )

    return text


# Word document extraction

def extract_docx(data):
    if not zipfile.is_zipfile(io.BytesIO(data)):
        raise FileExtractionError(
            "The selected file is not a valid DOCX document."
        )

    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        entries = archive.infolist()

        if len(entries) > MAX_DOCX_ENTRIES:
            raise FileExtractionError(
                "The Word document is too complex."
            )

        expanded_size = sum(
            entry.file_size for entry in entries
        )

        if expanded_size > MAX_DOCX_EXPANDED_SIZE:
            raise FileExtractionError(
                "The expanded Word document is too large."
            )

        if "word/document.xml" not in archive.namelist():
            raise FileExtractionError(
                "The selected file is not a valid Word document."
            )

        if any(entry.flag_bits & 1 for entry in entries):
            raise FileExtractionError(
                "Password-protected documents are not supported."
            )

    document = Document(io.BytesIO(data))

    sections = []

    for item in document.iter_inner_content():
        if hasattr(item, "text"):
            sections.append(item.text)

        elif hasattr(item, "rows"):
            for row in item.rows:
                cells = [
                    cell.text.strip()
                    for cell in row.cells
                ]

                sections.append(" | ".join(cells))

    return "\n\n".join(sections)


# Legacy Word document extraction

def extract_doc(data):
    signature = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"

    if not data.startswith(signature):
        raise FileExtractionError(
            "The selected file is not a supported DOC document."
        )

    try:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "document.doc"
            path.write_bytes(data)

            result = subprocess.run(
                [
                    "antiword",
                    "-m",
                    "UTF-8.txt",
                    str(path),
                ],
                capture_output=True,
                timeout=DOC_TIMEOUT,
                check=False,
            )

    except FileNotFoundError as exc:
        raise ExtractionUnavailableError(
            "DOC extraction is temporarily unavailable."
        ) from exc

    except subprocess.TimeoutExpired as exc:
        raise ExtractionTimeoutError(
            "The Word document took too long to process."
        ) from exc

    if result.returncode != 0:
        raise FileExtractionError(
            "Unable to read this DOC document. "
            "Try converting it to DOCX."
        )

    return result.stdout.decode(
        "utf-8",
        errors="replace",
    )


# OCR image processing

def run_ocr(image):
    width, height = image.size

    if width * height > MAX_IMAGE_PIXELS:
        raise FileExtractionError(
            "The image resolution is too large."
        )

    image = ImageOps.exif_transpose(image)

    image.thumbnail((2400, 2400))

    image = image.convert("L")
    image = ImageOps.autocontrast(image)

    try:
        return pytesseract.image_to_string(
            image,
            lang="eng",
            config="--psm 3",
            timeout=OCR_TIMEOUT,
        )

    except pytesseract.TesseractNotFoundError as exc:
        raise ExtractionUnavailableError(
            "Image text extraction is temporarily unavailable."
        ) from exc

    except pytesseract.TesseractError as exc:
        logger.warning("Tesseract OCR failed.")

        raise FileExtractionError(
            "Unable to extract text from this image."
        ) from exc

    except RuntimeError as exc:
        raise ExtractionTimeoutError(
            "Image text extraction took too long."
        ) from exc


# Uploaded image extraction

def extract_image(data, extension):
    with warnings.catch_warnings():
        warnings.simplefilter(
            "error",
            Image.DecompressionBombWarning,
        )

        with Image.open(io.BytesIO(data)) as image:
            if image.format != IMAGE_FORMATS[extension]:
                raise FileExtractionError(
                    "The image content does not match "
                    "its file extension."
                )

            if image.width * image.height > MAX_IMAGE_PIXELS:
                raise FileExtractionError(
                    "The image resolution is too large."
                )

            if getattr(image, "is_animated", False):
                raise FileExtractionError(
                    "Animated images are not supported."
                )

            image.load()

            return run_ocr(image)


# PDF extraction

def extract_pdf(data):
    if not data.startswith(b"%PDF-"):
        raise FileExtractionError(
            "The selected file is not a valid PDF."
        )

    reader = PdfReader(io.BytesIO(data))

    if reader.is_encrypted:
        raise FileExtractionError(
            "Password-protected PDFs are not supported."
        )

    page_count = len(reader.pages)

    if page_count > MAX_PDF_PAGES:
        raise FileExtractionError(
            "PDF documents must not exceed 20 pages."
        )

    sections = []
    ocr_pages = 0

    for index, page in enumerate(reader.pages):
        text = normalize_text(
            page.extract_text() or ""
        )

        # Pages with little readable text may be scanned.
        if len(text) < 20:
            if ocr_pages >= MAX_OCR_PAGES:
                raise FileExtractionError(
                    "This PDF requires OCR on more than "
                    "5 pages. Split it into smaller files."
                )

            images = convert_from_bytes(
                data,
                dpi=180,
                first_page=index + 1,
                last_page=index + 1,
                thread_count=1,
                size=2400,
                timeout=PDF_RENDER_TIMEOUT,
            )

            try:
                if images:
                    ocr_text = normalize_text(
                        run_ocr(images[0])
                    )

                    if len(ocr_text) > len(text):
                        text = ocr_text

                ocr_pages += 1

            finally:
                for image in images:
                    image.close()

        if text:
            sections.append(text)

    return "\n\n".join(sections), ocr_pages


# Main extraction entry point

def extract_file(uploaded_file):
    extension = validate_file(uploaded_file)

    uploaded_file.seek(0)

    data = uploaded_file.read(
        MAX_FILE_SIZE + 1
    )

    if len(data) > MAX_FILE_SIZE:
        raise FileExtractionError(
            "The file must not exceed 10 MB."
        )

    if not data:
        raise FileExtractionError(
            "The selected file is empty."
        )

    ocr_used = False

    try:
        if extension == ".txt":
            text = extract_txt(data)

        elif extension == ".docx":
            text = extract_docx(data)

        elif extension == ".doc":
            text = extract_doc(data)

        elif extension == ".pdf":
            text, ocr_pages = extract_pdf(data)
            ocr_used = ocr_pages > 0

        else:
            text = extract_image(data, extension)
            ocr_used = True

    except FileExtractionError:
        raise

    except PDFInfoNotInstalledError as exc:
        raise ExtractionUnavailableError(
            "PDF rendering is temporarily unavailable."
        ) from exc

    except PDFPopplerTimeoutError as exc:
        raise ExtractionTimeoutError(
            "PDF rendering took too long."
        ) from exc

    except (PDFPageCountError, PDFSyntaxError) as exc:
        raise FileExtractionError(
            "Unable to render this PDF document."
        ) from exc

    except (
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
    ) as exc:
        raise FileExtractionError(
            "The image resolution is too large."
        ) from exc

    except Exception as exc:
        logger.warning(
            "File extraction failed: %s",
            type(exc).__name__,
        )

        raise FileExtractionError(
            "Unable to read this file. "
            "It may be damaged or unsupported."
        ) from exc

    text = normalize_text(text)

    if not text:
        raise FileExtractionError(
            "No readable text was found. "
            "Try a clearer image or another document."
        )

    original_length = len(text)

    return {
        "filename": Path(uploaded_file.name).name,
        "text": text[:MAX_TEXT_LENGTH].rstrip(),
        "original_length": original_length,
        "truncated": original_length > MAX_TEXT_LENGTH,
        "ocr_used": ocr_used,
    }
