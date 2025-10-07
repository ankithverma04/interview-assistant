from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from datetime import datetime
import uuid

db = SQLAlchemy()

def generate_uuid():
    return str(uuid.uuid4())

class User(UserMixin, db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.String, primary_key=True, default=generate_uuid)
    username = db.Column(db.Text, unique=True, nullable=False)
    email = db.Column(db.Text, unique=True, nullable=False)
    password = db.Column(db.Text, nullable=False)
    is_verified = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    # Relationships
    sessions = db.relationship('InterviewSession', backref='user', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'isVerified': self.is_verified,
            'createdAt': self.created_at.isoformat()
        }

class OtpCode(db.Model):
    __tablename__ = 'otp_codes'
    
    id = db.Column(db.String, primary_key=True, default=generate_uuid)
    email = db.Column(db.Text, nullable=False)
    code = db.Column(db.Text, nullable=False)
    expires_at = db.Column(db.DateTime, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

class Question(db.Model):
    __tablename__ = 'questions'
    
    id = db.Column(db.String, primary_key=True, default=generate_uuid)
    text = db.Column(db.Text, nullable=False)
    category = db.Column(db.Text, nullable=False)
    difficulty = db.Column(db.Text, nullable=False, default='medium')
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'text': self.text,
            'category': self.category,
            'difficulty': self.difficulty
        }

class InterviewSession(db.Model):
    __tablename__ = 'interview_sessions'
    
    id = db.Column(db.String, primary_key=True, default=generate_uuid)
    user_id = db.Column(db.String, db.ForeignKey('users.id'), nullable=False)
    started_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    ended_at = db.Column(db.DateTime)
    overall_score = db.Column(db.Integer)
    status = db.Column(db.Text, nullable=False, default='in_progress')
    
    # Relationships
    answers = db.relationship('SessionAnswer', backref='session', lazy=True)
    feedback = db.relationship('Feedback', backref='session', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'userId': self.user_id,
            'startedAt': self.started_at.isoformat(),
            'endedAt': self.ended_at.isoformat() if self.ended_at else None,
            'overallScore': self.overall_score,
            'status': self.status
        }

class SessionAnswer(db.Model):
    __tablename__ = 'session_answers'
    
    id = db.Column(db.String, primary_key=True, default=generate_uuid)
    session_id = db.Column(db.String, db.ForeignKey('interview_sessions.id'), nullable=False)
    question_id = db.Column(db.String, db.ForeignKey('questions.id'), nullable=False)
    answer = db.Column(db.Text)
    voice_recording_url = db.Column(db.Text)
    answered_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    # Relationship to question
    question = db.relationship('Question', backref='answers')

class Feedback(db.Model):
    __tablename__ = 'feedback'
    
    id = db.Column(db.String, primary_key=True, default=generate_uuid)
    session_id = db.Column(db.String, db.ForeignKey('interview_sessions.id'), nullable=False)
    criteria = db.Column(db.Text, nullable=False)
    score = db.Column(db.Integer, nullable=False)
    tip = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'sessionId': self.session_id,
            'criteria': self.criteria,
            'score': self.score,
            'tip': self.tip,
            'createdAt': self.created_at.isoformat()
        }
