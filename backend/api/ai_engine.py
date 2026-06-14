import requests
import os
import re
import json
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.1-8b-instant"

BASE_PROMPT = "You are Thinkora, an AI study assistant for Nigerian university students."

def query_groq(prompt):
    if not GROQ_API_KEY:
        return None, "System Error: GROQ_API_KEY missing from .env"

    try:
        response = requests.post(
            GROQ_URL,
            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": GROQ_MODEL,
                "messages": [
                    {"role": "system", "content": BASE_PROMPT},
                    {"role": "user", "content": prompt}
                ],
                "temperature": 0.7,
                "max_tokens": 4096
            },
            timeout=60
        )

        if response.status_code == 200:
            text = response.json()["choices"][0]["message"]["content"].strip()
            return text, None
        else:
            return None, f"AI Error {response.status_code}: {response.text}"

    except Exception as e:
        return None, f"AI Error: {str(e)}"


def analyze_note(text, profile=None):
    university = getattr(profile, 'university', '') or 'a Nigerian university'
    department = getattr(profile, 'department', '') or 'General Studies'
    course = getattr(profile, 'course', '') or 'General'
    city = getattr(profile, 'city', '') or 'Nigeria'
    language = getattr(profile, 'language', '') or 'english'
    level = getattr(profile, 'level', '') or 'unknown level'
    study_goal = getattr(profile, 'study_goal', '') or 'pass exams'
    exam_focus = getattr(profile, 'exam_focus', '') or 'university exams'
    topic_stats = getattr(profile, 'topic_stats', {}) or {}

    weak_topics = [t for t, count in topic_stats.items() if count >= 5]
    strong_topics = [t for t, count in topic_stats.items() if 3 <= count <= 4]

    language_instruction = {
        'english': 'Use clear English with Nigerian university student examples.',
        'pidgin': 'Write in English but use Pidgin idioms, slang, and expressions naturally where they fit.',
        'hausa': 'Write in English but use Hausa idioms, cultural references, and northern Nigeria examples where relevant.',
        'yoruba': 'Write in English but use Yoruba idioms, cultural references, and southwest Nigeria examples where relevant.',
        'igbo': 'Write in English but use Igbo idioms, cultural references, and southeast Nigeria examples where relevant.',
    }.get(language, 'Use clear English with Nigerian university student examples.')

    personalization = f"""Student context:
- University: {university}
- Department: {department}
- Course: {course}
- City: {city}
- Level: {level}
- Study goal: {study_goal}
- Exam focus: {exam_focus}
- Strong topics: {', '.join(strong_topics) if strong_topics else 'None yet'}
- Topics needing work: {', '.join(weak_topics) if weak_topics else 'None yet'}
- Style instruction: {language_instruction}"""

    prompt = f"""{personalization}

Analyze the note below and return ONLY a valid JSON object — no markdown, no backticks, no extra text.

The JSON must follow this exact structure:
{{
  "explanation": "Clear English explanation. Use Nigerian-relatable examples. Follow the style instruction above.",
  "topic": "Short topic name extracted from the note (e.g. Newton's Laws of Motion)",
  "questions": [
    {{
      "question": "Question text here?",
      "options": ["option one", "option two", "option three", "option four"],
      "answer": "A"
    }},
    {{
      "question": "Question text here?",
      "options": ["option one", "option two", "option three", "option four"],
      "answer": "B"
    }},
    {{
      "question": "Question text here?",
      "options": ["option one", "option two", "option three", "option four"],
      "answer": "C"
    }}
  ]
}}

NOTE:
{text}"""

    raw, error = query_groq(prompt)

    if error:
        return {
            "explanation": error,
            "topic": "Unknown",
            "questions": [
                {
                    "question": "AI is unavailable. What is the main concept in your note?",
                    "options": ["Review later", "Ask lecturer", "Search online", "Skip it"],
                    "answer": "A"
                }
            ]
        }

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
                    "options": ["Review later", "Ask lecturer", "Search online", "Skip it"],
                    "answer": "A"
                }
            ]
        }
