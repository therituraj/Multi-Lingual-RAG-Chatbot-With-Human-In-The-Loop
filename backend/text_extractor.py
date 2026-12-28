from pdf2image import convert_from_path
import pytesseract
import cv2
import numpy as np

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

pages = convert_from_path("z.pdf", dpi=300)  # IMPORTANT: improve clarity

full_text = ""

for page_number, page in enumerate(pages):
    print(f"Processing page {page_number+1}...")

    # Convert PIL image → OpenCV image
    img = cv2.cvtColor(np.array(page), cv2.COLOR_RGB2GRAY)

    # Preprocessing to improve OCR
    img = cv2.threshold(img, 150, 255, cv2.THRESH_BINARY)[1]

    # OCR
    text = pytesseract.image_to_string(img, lang="hin+eng")

    full_text += f"\n--- Page {page_number+1} ---\n{text}"

print(full_text)
