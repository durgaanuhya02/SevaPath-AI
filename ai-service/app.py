#!/usr/bin/env python3
"""
SevaPath AI Service - Enhanced NLP-based Grievance Classification with Emotion Detection
Indian Government Grievance Redressal System
"""

import os
import json
import logging
import re
from datetime import datetime
from typing import Dict, List, Tuple, Any

from flask import Flask, request, jsonify
from flask_cors import CORS

# Try to import advanced NLP libraries
try:
    from textblob import TextBlob
    TEXTBLOB_AVAILABLE = True
except ImportError:
    TEXTBLOB_AVAILABLE = False
    print("TextBlob not available. Using basic sentiment analysis.")

try:
    import nltk
    from nltk.sentiment import SentimentIntensityAnalyzer
    # Download required NLTK data
    try:
        nltk.data.find('vader_lexicon')
    except LookupError:
        nltk.download('vader_lexicon')
    
    sia = SentimentIntensityAnalyzer()
    NLTK_AVAILABLE = True
except ImportError:
    NLTK_AVAILABLE = False
    print("NLTK not available. Using basic emotion analysis.")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

class EnhancedIndianGrievanceClassifier:
    """
    Enhanced AI classifier for Indian government grievances with emotion detection
    Handles category classification, priority detection, and emotional analysis
    """
    
    def __init__(self):
        # Indian-specific keywords for categories with emotional context
        self.category_keywords = {
            'roads_transport': {
                'keywords': [
                    'road', 'pothole', 'traffic', 'signal', 'bus', 'auto', 'rickshaw',
                    'highway', 'bridge', 'footpath', 'zebra crossing', 'parking',
                    'vehicle', 'accident', 'speed breaker', 'street light'
                ],
                'emotion_keywords': [
                    'dangerous road', 'accident prone', 'life threatening', 'unsafe',
                    'broken bridge', 'damaged road', 'blocked traffic'
                ]
            },
            'water_supply': {
                'keywords': [
                    'water', 'tap', 'pipeline', 'shortage', 'quality', 'contamination',
                    'borewell', 'tanker', 'supply', 'pressure', 'leakage', 'meter',
                    'billing', 'connection', 'purification'
                ],
                'emotion_keywords': [
                    'dirty water', 'no water', 'polluted water', 'health risk',
                    'disease causing', 'emergency water', 'water crisis'
                ]
            },
            'electricity': {
                'keywords': [
                    'power', 'electricity', 'current', 'outage', 'transformer',
                    'pole', 'wire', 'meter', 'billing', 'connection', 'voltage',
                    'short circuit', 'load shedding', 'generator'
                ],
                'emotion_keywords': [
                    'frequent cuts', 'no power', 'dangerous wire', 'electric shock',
                    'overcharging', 'power emergency', 'electrical hazard'
                ]
            },
            'sanitation_waste': {
                'keywords': [
                    'garbage', 'waste', 'dustbin', 'cleaning', 'sweeping', 'drain',
                    'sewage', 'toilet', 'sanitation', 'hygiene', 'disposal',
                    'collection', 'dump', 'smell', 'flies'
                ],
                'emotion_keywords': [
                    'stinking garbage', 'overflowing drain', 'unhygienic', 'health hazard',
                    'disease spreading', 'disgusting smell', 'filthy conditions'
                ]
            },
            'public_health': {
                'keywords': [
                    'hospital', 'doctor', 'medicine', 'health', 'clinic', 'ambulance',
                    'vaccination', 'disease', 'epidemic', 'medical', 'treatment',
                    'emergency', 'patient', 'nurse', 'pharmacy'
                ],
                'emotion_keywords': [
                    'medical emergency', 'life threatening', 'critical condition',
                    'urgent treatment', 'dying patient', 'severe pain', 'health crisis'
                ]
            },
            'municipal_services': {
                'keywords': [
                    'tax', 'permit', 'license', 'certificate', 'office', 'staff',
                    'corruption', 'bribe', 'delay', 'application', 'approval',
                    'building', 'property', 'registration', 'complaint'
                ],
                'emotion_keywords': [
                    'harassment', 'corruption', 'bribe demand', 'illegal delay',
                    'unfair treatment', 'discrimination', 'urgent need'
                ]
            }
        }
        
        # Enhanced emotion intensity keywords for priority detection
        self.emotion_intensity = {
            'critical': [
                'emergency', 'urgent', 'immediate', 'critical', 'danger', 'life threatening',
                'dying', 'death', 'fire', 'flood', 'collapse', 'explosion', 'severe',
                'crisis', 'disaster', 'catastrophe', 'fatal', 'deadly'
            ],
            'high': [
                'serious', 'major', 'important', 'safety', 'health risk', 'hazard',
                'multiple people', 'community', 'public safety', 'very bad',
                'terrible', 'awful', 'horrible', 'disgusting', 'frustrated', 'angry'
            ],
            'medium': [
                'problem', 'issue', 'concern', 'inconvenience', 'difficulty',
                'regular', 'normal', 'standard', 'bad', 'poor', 'unsatisfactory',
                'disappointed', 'concerned', 'worried'
            ],
            'low': [
                'minor', 'small', 'suggestion', 'improvement', 'enhancement',
                'cosmetic', 'aesthetic', 'convenience', 'little', 'slight', 'okay'
            ]
        }
        
        # Urgency indicators
        self.urgency_patterns = [
            r'urgent(?:ly)?', r'immediate(?:ly)?', r'emergency', r'asap|a\.s\.a\.p',
            r'right now', r'today', r'critical', r'life threatening', r'dangerous'
        ]
    
    def analyze_emotion_intensity(self, text: str) -> Tuple[str, float, Dict]:
        """Analyze emotional intensity in the text to determine priority"""
        text_lower = text.lower()
        emotion_data = {
            'detected_emotions': [],
            'urgency_indicators': [],
            'sentiment_analysis': {}
        }
        
        # Check for critical emotions
        for keyword in self.emotion_intensity['critical']:
            if keyword in text_lower:
                emotion_data['detected_emotions'].append(('critical', keyword))
                return 'critical', 0.9, emotion_data
        
        # Check for high emotions
        for keyword in self.emotion_intensity['high']:
            if keyword in text_lower:
                emotion_data['detected_emotions'].append(('high', keyword))
        
        # Check for medium emotions
        for keyword in self.emotion_intensity['medium']:
            if keyword in text_lower:
                emotion_data['detected_emotions'].append(('medium', keyword))
        
        # Check for low emotions
        for keyword in self.emotion_intensity['low']:
            if keyword in text_lower:
                emotion_data['detected_emotions'].append(('low', keyword))
        
        # Use NLTK sentiment analysis if available
        if NLTK_AVAILABLE:
            sentiment_scores = sia.polarity_scores(text)
            emotion_data['sentiment_analysis'] = sentiment_scores
            compound_score = sentiment_scores['compound']
            
            # Very negative sentiment indicates high priority
            if compound_score <= -0.6:
                return 'high', abs(compound_score), emotion_data
            elif compound_score <= -0.3:
                return 'medium', abs(compound_score), emotion_data
        
        # Determine priority based on detected emotions
        if any(emotion[0] == 'high' for emotion in emotion_data['detected_emotions']):
            return 'high', 0.7, emotion_data
        elif any(emotion[0] == 'medium' for emotion in emotion_data['detected_emotions']):
            return 'medium', 0.5, emotion_data
        else:
            return 'low', 0.3, emotion_data
    
    def extract_urgency_indicators(self, text: str) -> Tuple[int, List[str]]:
        """Extract urgency indicators from text"""
        urgency_score = 0
        found_indicators = []
        
        for pattern in self.urgency_patterns:
            matches = re.findall(pattern, text.lower())
            if matches:
                urgency_score += len(matches)
                found_indicators.extend(matches)
        
        return urgency_score, found_indicators
    
    def classify_grievance_with_emotion(self, title: str, description: str) -> Dict[str, Any]:
        """Enhanced classification with emotion analysis"""
        text = f"{title} {description}".lower()
        
        if not text.strip():
            return {
                'category': 'municipal_services',
                'category_confidence': 0.5,
                'priority': 'medium',
                'priority_confidence': 0.5,
                'emotion_analysis': {},
                'explanation': 'Empty text provided'
            }
        
        # Category classification with emotion context
        category_scores = {}
        emotion_boosts = {}
        
        for category, data in self.category_keywords.items():
            score = 0
            
            # Check regular keywords
            for keyword in data['keywords']:
                if keyword in text:
                    score += 1
            
            # Check emotion keywords (higher weight)
            emotion_boost = 0
            for emotion_keyword in data['emotion_keywords']:
                if emotion_keyword in text:
                    score += 2  # Higher weight for emotional keywords
                    emotion_boost += 1
            
            if score > 0:
                category_scores[category] = score
                emotion_boosts[category] = emotion_boost
        
        # Determine category
        if category_scores:
            predicted_category = max(category_scores, key=category_scores.get)
            max_score = category_scores[predicted_category]
            total_score = sum(category_scores.values())
            category_confidence = min(0.95, max_score / total_score)
        else:
            predicted_category = 'municipal_services'
            category_confidence = 0.5
        
        # Emotion and priority analysis
        emotion_priority, emotion_intensity, emotion_data = self.analyze_emotion_intensity(text)
        urgency_score, urgency_indicators = self.extract_urgency_indicators(text)
        
        # Calculate final priority
        final_priority = emotion_priority
        if urgency_score >= 3:
            final_priority = 'critical'
        elif urgency_score >= 2 and emotion_priority in ['high', 'medium']:
            final_priority = 'high'
        
        # Add urgency indicators to emotion data
        emotion_data['urgency_indicators'] = urgency_indicators
        emotion_data['urgency_score'] = urgency_score
        
        # Calculate overall confidence
        emotion_boost = emotion_boosts.get(predicted_category, 0)
        overall_confidence = (category_confidence + emotion_intensity + (urgency_score * 0.1) + (emotion_boost * 0.1)) / 4
        overall_confidence = min(overall_confidence, 1.0)
        
        # Generate explanation
        explanation = self.generate_enhanced_explanation(
            text, predicted_category, final_priority, category_confidence,
            emotion_data, urgency_score
        )
        
        return {
            'category': predicted_category,
            'category_confidence': float(category_confidence),
            'priority': final_priority,
            'priority_confidence': float(overall_confidence),
            'emotion_analysis': emotion_data,
            'urgency_score': urgency_score,
            'explanation': explanation,
            'processing_time': datetime.now().isoformat()
        }
    
    def generate_enhanced_explanation(self, text: str, category: str, priority: str,
                                    cat_conf: float, emotion_data: Dict, urgency_score: int) -> str:
        """Generate enhanced explainable AI output with emotion context"""
        
        explanation_parts = []
        
        # Category explanation
        explanation_parts.append(
            f"Classified as '{category.replace('_', ' ').title()}' "
            f"(confidence: {cat_conf:.2f})"
        )
        
        # Priority explanation with emotion context
        priority_reason = f"Priority set to '{priority.title()}'"
        
        if emotion_data.get('detected_emotions'):
            emotions = [emotion[1] for emotion in emotion_data['detected_emotions'][:3]]
            priority_reason += f" based on emotional indicators: {', '.join(emotions)}"
        
        if urgency_score > 0:
            priority_reason += f" and urgency score: {urgency_score}"
        
        if emotion_data.get('sentiment_analysis'):
            sentiment = emotion_data['sentiment_analysis']
            if sentiment.get('compound', 0) < -0.3:
                priority_reason += " (negative sentiment detected)"
        
        explanation_parts.append(priority_reason)
        
        return ". ".join(explanation_parts)

# Initialize enhanced classifier
classifier = EnhancedIndianGrievanceClassifier()

# API Routes

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'SevaPath Enhanced AI Service',
        'version': '2.0.0',
        'features': {
            'emotion_detection': True,
            'sentiment_analysis': NLTK_AVAILABLE,
            'textblob_analysis': TEXTBLOB_AVAILABLE
        },
        'timestamp': datetime.now().isoformat()
    })

@app.route('/classify', methods=['POST'])
def classify_grievance():
    """Enhanced grievance classification with emotion analysis"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        title = data.get('title', '')
        description = data.get('description', '')
        
        if not title and not description:
            return jsonify({'error': 'Title or description is required'}), 400
        
        # Perform enhanced classification
        result = classifier.classify_grievance_with_emotion(title, description)
        
        logger.info(f"Enhanced classification: category={result['category']}, priority={result['priority']}, emotions={len(result['emotion_analysis'].get('detected_emotions', []))}")
        
        return jsonify({
            'success': True,
            'data': result
        })
        
    except Exception as e:
        logger.error(f"Classification error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Classification failed',
            'details': str(e)
        }), 500

@app.route('/analyze-sentiment', methods=['POST'])
def analyze_sentiment():
    """Detailed sentiment analysis endpoint"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        text = data.get('text', '')
        
        if not text:
            return jsonify({'error': 'Text is required'}), 400
        
        # Perform sentiment analysis
        emotion_priority, emotion_intensity, emotion_data = classifier.analyze_emotion_intensity(text)
        urgency_score, urgency_indicators = classifier.extract_urgency_indicators(text)
        
        result = {
            'emotion_priority': emotion_priority,
            'emotion_intensity': emotion_intensity,
            'urgency_score': urgency_score,
            'urgency_indicators': urgency_indicators,
            'detected_emotions': emotion_data.get('detected_emotions', []),
            'sentiment_analysis': emotion_data.get('sentiment_analysis', {}),
            'interpretation': {
                'overall_sentiment': 'negative' if emotion_data.get('sentiment_analysis', {}).get('compound', 0) < -0.1 else 'positive' if emotion_data.get('sentiment_analysis', {}).get('compound', 0) > 0.1 else 'neutral',
                'emotional_state': emotion_priority,
                'urgency_level': 'high' if urgency_score >= 2 else 'medium' if urgency_score >= 1 else 'low'
            }
        }
        
        # Add TextBlob analysis if available
        if TEXTBLOB_AVAILABLE:
            blob = TextBlob(text)
            result['textblob_analysis'] = {
                'polarity': blob.sentiment.polarity,
                'subjectivity': blob.sentiment.subjectivity
            }
        
        return jsonify({
            'success': True,
            'data': result
        })
        
    except Exception as e:
        logger.error(f"Sentiment analysis error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Sentiment analysis failed',
            'details': str(e)
        }), 500

@app.route('/categories', methods=['GET'])
def get_categories():
    """Get available grievance categories"""
    return jsonify({
        'categories': list(classifier.category_keywords.keys()),
        'descriptions': {
            'roads_transport': 'Roads, traffic, public transport issues',
            'water_supply': 'Water supply, quality, and infrastructure',
            'electricity': 'Power supply, billing, and electrical issues',
            'sanitation_waste': 'Waste management, cleanliness, drainage',
            'public_health': 'Healthcare services, hospitals, medical facilities',
            'municipal_services': 'Government services, permits, certificates'
        }
    })

@app.route('/priorities', methods=['GET'])
def get_priorities():
    """Get available priority levels"""
    return jsonify({
        'priorities': ['low', 'medium', 'high', 'critical'],
        'descriptions': {
            'low': 'Minor issues, suggestions, cosmetic problems',
            'medium': 'Regular problems affecting daily life',
            'high': 'Serious issues affecting multiple people or safety',
            'critical': 'Emergency situations requiring immediate attention'
        }
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_ENV') == 'development'
    
    logger.info(f"Starting SevaPath Enhanced AI Service on port {port}")
    logger.info(f"NLTK Available: {NLTK_AVAILABLE}, TextBlob Available: {TEXTBLOB_AVAILABLE}")
    app.run(host='0.0.0.0', port=port, debug=debug)