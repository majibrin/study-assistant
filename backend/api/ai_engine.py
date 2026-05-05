import requests
import os
import re
import json
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-2.0-flash-lite:generateContent"
)

def query_gemini(prompt):
    if not GEMINI_API_KEY:
        return None, "System Error: GEMINI_API_KEY missing from .env"

    try:
        response = requests.post(
            GEMINI_URL,
            params={"key": GEMINI_API_KEY},
            headers={"Content-Type": "application/json"},
            json={
                "contents": [
                    {"parts": [{"text": prompt}]}
                ]
            },
            timeout=60
        )

        if response.status_code == 200:
            text = response.json()["candidates"][0]["content"]["parts"][0]["text"].strip()
            return text, None
        else:
            return None, f"AI Error {response.status_code}: {response.text}"

    except Exception as e:
        return None, f"AI Error: {str(e)}"


def analyze_note(text, profile=None):
    university = getattr(profile, 'university', '') or 'a Nigerian university'
    department = getattr(profile, 'department', '') or 'General Studies'
    topic_stats = getattr(profile, 'topic_stats', {}) or {}

    weak_topics = [t for t, count in topic_stats.items() if count >= 5]
    strong_topics = [t for t, count in topic_stats.items() if 3 <= count <= 4]

    personalization = f"""Student context:
- University: {university}
- Department: {department}
- Strong topics: {', '.join(strong_topics) if strong_topics else 'None yet'}
- Topics needing work: {', '.join(weak_topics) if weak_topics else 'None yet'}
"""

    prompt = f"""You are Thinkora, an AI study assistant for Nigerian university students.

{personalization}

Analyze the note below and return ONLY a valid JSON object — no markdown, no backticks, no extra text.

The JSON must follow this exact structure:
{{
  "explanation": "Clear, simple explanation with Nigerian-relatable examples. Speak directly to the student.",
  "topic": "Short topic name extracted from the note (e.g. Newton's Laws of Motion)",
  "questions": [
    {{
      "question": "Question text here?",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "answer": "A"
    }},
    {{
      "question": "Question text here?",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "answer": "B"
    }},
    {{
      "question": "Question text here?",
      "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
      "answer": "C"
    }}
  ]
}}

NOTE:
{text}
"""

    raw, error = query_gemini(prompt)

    if error:
        return {
            "explanation": error,
            "topic": "Unknown",
            "questions": [
                {
                    "question": "AI is unavailable. What is the main concept in your note?",
                    "options": ["A. Review later", "B. Ask lecturer", "C. Search online", "D. Skip it"],
                    "answer": "A"
                }
            ]
        }

    # Strip markdown fences if Gemini wraps response
    clean = raw
    if clean.startswith("```"):
        clean = re.sub(r'^```[a-z]*\n?', '', clean)
        clean = re.sub(r'```$', '', clean)
        clean = clean.strip()

    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        return {
            "explanation": raw,
            "topic": "Unknown",
            "questions": [
                {
                    "question": "Could not parse AI response. What is the main concept?",
                    "options": ["A. Review later", "B. Ask lecturer", "C. Search online", "D. Skip it"],
                    "answer": "A"
                }
            ]
        }


def simplify_note(text, profile=None):
    result = analyze_note(text, profile)
    return result.get("explanation", "Could not generate explanation.")

def generate_questions(text, profile=None):
    result = analyze_note(text, profile)
    return result.get("questions", [])

def extract_topic(text, profile=None):
    result = analyze_note(text, profile)
    return result.get("topic", "Unknown")
