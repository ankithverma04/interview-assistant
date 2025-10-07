import os
from flask_mail import Mail, Message

mail = Mail()

def init_mail(app):
    """Initialize Flask-Mail with app configuration"""
    app.config['MAIL_SERVER'] = os.environ.get('SMTP_HOST', 'smtp.gmail.com')
    app.config['MAIL_PORT'] = int(os.environ.get('SMTP_PORT', 587))
    app.config['MAIL_USE_TLS'] = True
    app.config['MAIL_USERNAME'] = os.environ.get('SMTP_USER')
    app.config['MAIL_PASSWORD'] = os.environ.get('SMTP_PASSWORD')
    app.config['MAIL_DEFAULT_SENDER'] = os.environ.get('SMTP_FROM', os.environ.get('SMTP_USER'))
    
    mail.init_app(app)

def send_otp_email(email, code):
    """Send OTP verification email"""
    try:
        html_body = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">TechInterview AI - Email Verification</h2>
            <p>Your verification code is:</p>
            <div style="background: #f3f4f6; padding: 20px; text-align: center; margin: 20px 0;">
                <h1 style="font-family: monospace; font-size: 32px; margin: 0; color: #2563eb;">{code}</h1>
            </div>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this verification, please ignore this email.</p>
        </div>
        """
        
        msg = Message(
            subject='TechInterview AI - Verify Your Email',
            recipients=[email],
            body=f'Your verification code is: {code}',
            html=html_body
        )
        
        # For development, just print the OTP
        print(f"OTP Email for {email}: {code}")
        # mail.send(msg)  # Uncomment when SMTP is configured
        
        return True
    except Exception as e:
        print(f"Email sending failed: {e}")
        return False

def speech_to_text(audio_data):
    """Convert speech to text - mock implementation"""
    # In production, you would use a service like Google Speech-to-Text, AWS Transcribe, etc.
    # For now, return a mock response
    return "This is a mock transcription of your speech."
