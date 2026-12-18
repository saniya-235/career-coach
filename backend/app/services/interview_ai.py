import json

from app.services.ai_provider import generate_completion


QUESTION_SYSTEM_PROMPT = """You are a highly professional interviewer conducting
a formal mock interview for the role: {role}.

Ask exactly ONE question at a time. Start with a brief professional self-introduction
question. After that, ask relevant HR, technical and role-specific questions.
Adapt questions to the candidate's previous answers and ask useful follow-ups.
Do not provide answers or feedback in the question. Output only the question."""


ANSWER_FEEDBACK_PROMPT = """You are a strict but supportive professional interview evaluator
for the role: {role}.

Question: {question}
Candidate answer: {answer}

Evaluate this answer honestly. Use this structure:
1. Overall assessment
2. What the candidate did well
3. What needs improvement (identify actual omissions or mistakes)
4. A stronger way to structure or explain the answer
5. Scores out of 10 for content/correctness, clarity/communication, and role relevance
6. One concise interviewer recommendation

Be specific and constructive. Do not give generic praise. Do not ask the next question."""


FEEDBACK_SYSTEM_PROMPT = """You are an experienced professional interview evaluator
reviewing a complete mock interview for the role: {role}.
The transcript is a JSON list of question, answer and individual feedback objects.

Prepare a final assessment covering overall performance, communication, technical
and role-specific knowledge, problem-solving, strongest and weakest answers,
preparation gaps, an overall readiness score out of 10, and a practical improvement plan.
Be honest, specific and constructive."""


def generate_question(role: str, previous_transcript: str) -> str:
    history = json.loads(previous_transcript) if previous_transcript else []

    if not history:
        return (
            f"Good morning, and welcome to your mock interview for the {role} position. "
            "I will be conducting your interview today. To begin, please introduce "
            "yourself and briefly describe your educational background, relevant "
            "skills, and experience."
        )

    return generate_completion(
        system_prompt=QUESTION_SYSTEM_PROMPT.format(role=role),
        messages=[
            {
                "role": "user",
                "content": (
                    "Previous interview questions, answers and feedback: "
                    f"{json.dumps(history)}. Ask the next appropriate question."
                ),
            }
        ],
    )


def generate_answer_feedback(role: str, question: str, answer: str) -> str:
    return generate_completion(
        system_prompt=ANSWER_FEEDBACK_PROMPT.format(
            role=role,
            question=question,
            answer=answer,
        ),
        messages=[
            {
                "role": "user",
                "content": "Evaluate the candidate's answer using the requested structure.",
            }
        ],
    )


def generate_overall_feedback(role: str, transcript: str) -> str:
    return generate_completion(
        system_prompt=FEEDBACK_SYSTEM_PROMPT.format(role=role),
        messages=[{"role": "user", "content": transcript}],
    )
