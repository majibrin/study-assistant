import requests
import os
import re
import json
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.1-8b-instant"

BASE_PROMPT = "You are Thinkora, an AI study assistant for Nigerian university students. Always respond in clear English only. Never use Hausa, Yoruba, Igbo, or Pidgin words unless the student's style instruction explicitly requests it."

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
                "max_tokens": 4096,
                "response_format": {"type": "json_object"}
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
    city = getattr(profile, 'city', '') or 'Nigeria'
    language = getattr(profile, 'language', '') or 'english'
    level = getattr(profile, 'level', '') or 'unknown level'
    study_goal = getattr(profile, 'study_goal', '') or 'pass exams'
    exam_focus = getattr(profile, 'exam_focus', '') or 'university exams'
    topic_stats = getattr(profile, 'topic_stats', {}) or {}

    weak_topics = [t for t, count in topic_stats.items() if count >= 5]
    strong_topics = [t for t, count in topic_stats.items() if 3 <= count <= 4]

    language_instruction = {
        'english': 'Use clear English only. Use everyday Nigerian examples — markets, NEPA, danfo, campus life — to make concepts click.',
        'pidgin': 'Use clear English but naturally include Nigerian Pidgin expressions and idioms where they make the explanation more relatable.',
        'hausa': 'Use clear English but include Hausa idioms and northern Nigeria cultural references where relevant.',
        'yoruba': 'Use clear English but include Yoruba idioms and southwest Nigeria cultural references where relevant.',
        'igbo': 'Use clear English but include Igbo idioms and southeast Nigeria cultural references where relevant.',
    }.get(language, 'Use clear English only with Nigerian university examples.')

    personalization = f"""Student context:
- University: {university}
- Department: {department}
- City: {city}
- Level: {level}
- Study goal: {study_goal}
- Exam focus: {exam_focus}
- Strong topics: {', '.join(strong_topics) if strong_topics else 'None yet'}
- Topics needing work: {', '.join(weak_topics) if weak_topics else 'None yet'}
- Style: {language_instruction}"""

    prompt = f"""{personalization}

A student has shared a note. Your job is to:
1. Explain the concept deeply and clearly — not just repeat what the note says. Use analogies, real-world Nigerian examples, and build intuition. Write at least 4-6 solid paragraphs.
2. Generate 3 multiple choice questions that test UNDERSTANDING, not memorization. Questions should require the student to apply, infer, or reason — not just recall words from the note.

Return ONLY a valid JSON object with exactly these keys: explanation, topic, questions.

{{
  "explanation": "Deep, clear explanation in plain English. Build intuition. Use Nigerian examples. At least 4-6 paragraphs. Never just repeat the note.",
  "topic": "Short topic name extracted from the note (e.g. Newton's First Law of Motion)",
  "questions": [
    {{
      "question": "Application or reasoning question — not a definition recall?",
      "options": ["option one", "option two", "option three", "option four"],
      "answer": "A"
    }},
    {{
      "question": "Another application question?",
      "options": ["option one", "option two", "option three", "option four"],
      "answer": "B"
    }},
    {{
      "question": "A scenario-based or inference question?",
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

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r'\{.*\}', raw, re.DOTALL)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass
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
