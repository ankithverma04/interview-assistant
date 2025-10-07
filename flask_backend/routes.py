from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from models import db, Question, InterviewSession, SessionAnswer, Feedback
from datetime import datetime
import random

api_bp = Blueprint('api', __name__)

# Mock AI feedback function
def generate_ai_feedback(answer, question):
    """Generate mock AI feedback for testing"""
    criteria_options = [
        ('Relevance', random.randint(60, 100), 'Try to address all aspects of the question directly.'),
        ('Clarity', random.randint(60, 100), 'Use clear and concise language to explain your thoughts.'),
        ('Technical Depth', random.randint(60, 100), 'Demonstrate deeper technical understanding with examples.'),
        ('Confidence', random.randint(60, 100), 'Speak with more confidence and reduce hesitation.')
    ]
    
    selected = random.sample(criteria_options, k=random.randint(2, 4))
    return [{'criteria': c[0], 'score': c[1], 'tip': c[2]} for c in selected]

@api_bp.route('/connect/questions', methods=['GET'])
@login_required
def get_questions():
    questions = Question.query.all()
    return jsonify([q.to_dict() for q in questions]), 200

@api_bp.route('/connect/start', methods=['POST'])
@login_required
def start_interview():
    # Create new session
    session = InterviewSession(user_id=current_user.id)
    db.session.add(session)
    db.session.commit()
    
    # Get a random question
    question = Question.query.order_by(db.func.random()).first()
    
    if not question:
        # Create a default question if none exist
        question = Question(
            text="What is your experience with Python?",
            category="Python",
            difficulty="easy"
        )
        db.session.add(question)
        db.session.commit()
    
    return jsonify({
        'sessionId': session.id,
        'question': question.to_dict()
    }), 200

@api_bp.route('/connect/feedback', methods=['POST'])
@login_required
def get_feedback():
    data = request.get_json()
    session_id = data.get('sessionId')
    question_id = data.get('questionId')
    answer = data.get('answer')
    
    # Save answer
    session_answer = SessionAnswer(
        session_id=session_id,
        question_id=question_id,
        answer=answer
    )
    db.session.add(session_answer)
    
    # Generate AI feedback
    question = Question.query.get(question_id)
    feedback_items = generate_ai_feedback(answer, question.text if question else '')
    
    # Save feedback
    for item in feedback_items:
        feedback = Feedback(
            session_id=session_id,
            criteria=item['criteria'],
            score=item['score'],
            tip=item['tip']
        )
        db.session.add(feedback)
    
    db.session.commit()
    
    # Return feedback
    avg_score = sum(item['score'] for item in feedback_items) // len(feedback_items)
    
    return jsonify({
        'criteria': feedback_items[0]['criteria'],
        'score': feedback_items[0]['score'],
        'tip': feedback_items[0]['tip'],
        'averageScore': avg_score
    }), 200

@api_bp.route('/connect/next-question', methods=['POST'])
@login_required
def next_question():
    data = request.get_json()
    session_id = data.get('sessionId')
    
    # Get a random question that hasn't been asked in this session
    answered_question_ids = db.session.query(SessionAnswer.question_id).filter_by(
        session_id=session_id
    ).all()
    answered_ids = [q[0] for q in answered_question_ids]
    
    question = Question.query.filter(~Question.id.in_(answered_ids)).order_by(
        db.func.random()
    ).first()
    
    if question:
        return jsonify(question.to_dict()), 200
    else:
        return jsonify({'message': 'No more questions available'}), 404

@api_bp.route('/connect/complete', methods=['POST'])
@login_required
def complete_interview():
    data = request.get_json()
    session_id = data.get('sessionId')
    
    # Calculate overall score
    feedback_scores = db.session.query(Feedback.score).filter_by(
        session_id=session_id
    ).all()
    
    if feedback_scores:
        overall_score = sum(score[0] for score in feedback_scores) // len(feedback_scores)
    else:
        overall_score = 0
    
    # Update session
    session = InterviewSession.query.get(session_id)
    session.status = 'completed'
    session.ended_at = datetime.utcnow()
    session.overall_score = overall_score
    
    db.session.commit()
    
    return jsonify({'message': 'Interview completed', 'sessionId': session_id}), 200

@api_bp.route('/connect/feedback/<session_id>', methods=['GET'])
@login_required
def get_session_feedback(session_id):
    session = InterviewSession.query.get(session_id)
    if not session or session.user_id != current_user.id:
        return jsonify({'message': 'Session not found'}), 404
    
    feedback_items = Feedback.query.filter_by(session_id=session_id).all()
    
    return jsonify({
        'overallScore': session.overall_score or 0,
        'feedback': [f.to_dict() for f in feedback_items]
    }), 200

@api_bp.route('/connect/progress', methods=['GET'])
@login_required
def get_progress():
    sessions = InterviewSession.query.filter_by(
        user_id=current_user.id,
        status='completed'
    ).order_by(InterviewSession.started_at.desc()).all()
    
    session_data = []
    for session in sessions:
        session_data.append({
            'id': session.id,
            'date': session.started_at.isoformat(),
            'score': session.overall_score or 0,
            'duration': '15m',  # Mock data
            'questionsAnswered': len(session.answers)
        })
    
    # Mock strengths and weaknesses
    strengths = ['Technical Knowledge', 'Problem Solving']
    weaknesses = ['Communication', 'Time Management']
    
    return jsonify({
        'sessions': session_data,
        'strengths': strengths,
        'weaknesses': weaknesses
    }), 200

@api_bp.route('/speech-to-text', methods=['POST'])
@login_required
def speech_to_text():
    # Mock implementation - in production, you'd use a speech recognition service
    return jsonify({
        'text': 'This is a mock transcription of your speech.'
    }), 200
