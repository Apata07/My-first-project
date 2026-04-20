# backend/app.py - Main Flask Application
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///african_cuisine.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Models
class Reservation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    date = db.Column(db.String(20), nullable=False)
    time = db.Column(db.String(10), nullable=False)
    guests = db.Column(db.String(20), nullable=False)
    requests = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='pending')

class MenuItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=False)
    price = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    image_url = db.Column(db.String(200), nullable=False)
    rating = db.Column(db.Float, default=4.5)
    is_featured = db.Column(db.Boolean, default=False)
    is_chef_choice = db.Column(db.Boolean, default=False)

class ContactMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    subject = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Subscriber(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    subscribed_at = db.Column(db.DateTime, default=datetime.utcnow)

# Initialize Database
with app.app_context():
    db.create_all()
    
    # Seed initial menu data if empty
    if MenuItem.query.count() == 0:
        menu_items = [
            MenuItem(name="Royal Jollof Rice", description="Smoky party jollof rice served with grilled chicken, sweet plantains, and our signature shito sauce.", price=18.00, category="Traditional", image_url="https://kimi-web-img.moonshot.cn/img/naijastickitchen.com/4c08dff9cb18ebea1843269c0a3ed93704ca3f97.jpg", rating=4.9, is_featured=True, is_chef_choice=True),
            MenuItem(name="Grilled Tilapia", description="Whole tilapia marinated in herbs and spices, grilled to perfection with lemon butter sauce.", price=24.00, category="Seafood", image_url="https://kimi-web-img.moonshot.cn/img/cdn.momsdish.com/77aa00110ebccd9f25a30214635531b1f2a378ed.jpg", rating=4.8, is_featured=True),
            MenuItem(name="Pounded Yam & Egusi", description="Smooth pounded yam served with rich egusi soup, assorted meats, and dried fish.", price=22.00, category="Traditional", image_url="https://kimi-web-img.moonshot.cn/img/www.salon.com/e9cb9eb4c87c43a739d3a6fe189ef735a1048150.jpg", rating=5.0, is_featured=True),
            MenuItem(name="Spicy Beef Suya", description="Authentic Nigerian grilled beef skewers with yaji spice, onions, and fresh tomatoes.", price=16.00, category="Street Food", image_url="https://kimi-web-img.moonshot.cn/img/cheflolaskitchen.com/0e898144a1d53abe474954de806766269d86d13d.webp", rating=4.7, is_featured=True),
            MenuItem(name="Ribeye Steak", description="Premium ribeye with peppercorn sauce, roasted vegetables, and garlic mashed potatoes.", price=32.00, category="Continental", image_url="https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&q=80", rating=4.9, is_featured=True),
            MenuItem(name="Chapati & Curry", description="Fresh chapati bread served with aromatic chicken curry and coconut chutney.", price=20.00, category="Fusion", image_url="https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=800&q=80", rating=4.6, is_featured=True),
        ]
        db.session.add_all(menu_items)
        db.session.commit()

# API Routes

@app.route('/api/menu', methods=['GET'])
def get_menu():
    category = request.args.get('category')
    query = MenuItem.query
    
    if category:
        query = query.filter_by(category=category)
    
    items = query.all()
    return jsonify([{
        'id': item.id,
        'name': item.name,
        'description': item.description,
        'price': item.price,
        'category': item.category,
        'image_url': item.image_url,
        'rating': item.rating,
        'is_chef_choice': item.is_chef_choice
    } for item in items])

@app.route('/api/menu/featured', methods=['GET'])
def get_featured():
    items = MenuItem.query.filter_by(is_featured=True).all()
    return jsonify([{
        'id': item.id,
        'name': item.name,
        'description': item.description,
        'price': item.price,
        'category': item.category,
        'image_url': item.image_url,
        'rating': item.rating,
        'is_chef_choice': item.is_chef_choice
    } for item in items])

@app.route('/api/reservations', methods=['POST'])
def create_reservation():
    data = request.json
    
    new_reservation = Reservation(
        name=data['name'],
        email=data['email'],
        date=data['date'],
        time=data['time'],
        guests=data['guests'],
        requests=data.get('requests', '')
    )
    
    db.session.add(new_reservation)
    db.session.commit()
    
    # Here you would typically send confirmation email
    # send_confirmation_email(data['email'], new_reservation)
    
    return jsonify({
        'success': True,
        'message': 'Reservation created successfully',
        'reservation_id': new_reservation.id
    }), 201

@app.route('/api/reservations', methods=['GET'])
def get_reservations():
    # In production, add authentication here
    reservations = Reservation.query.all()
    return jsonify([{
        'id': r.id,
        'name': r.name,
        'email': r.email,
        'date': r.date,
        'time': r.time,
        'guests': r.guests,
        'status': r.status,
        'created_at': r.created_at.isoformat()
    } for r in reservations])

@app.route('/api/contact', methods=['POST'])
def submit_contact():
    data = request.json
    
    message = ContactMessage(
        name=data['name'],
        email=data['email'],
        subject=data['subject'],
        message=data['message']
    )
    
    db.session.add(message)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'message': 'Message sent successfully'
    }), 201

@app.route('/api/subscribe', methods=['POST'])
def subscribe():
    data = request.json
    email = data.get('email')
    
    if not email:
        return jsonify({'success': False, 'message': 'Email required'}), 400
    
    existing = Subscriber.query.filter_by(email=email).first()
    if existing:
        return jsonify({'success': False, 'message': 'Already subscribed'}), 409
    
    new_sub = Subscriber(email=email)
    db.session.add(new_sub)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'message': 'Subscribed successfully'
    }), 201

@app.route('/api/stats', methods=['GET'])
def get_stats():
    total_reservations = Reservation.query.count()
    total_menu_items = MenuItem.query.count()
    total_messages = ContactMessage.query.count()
    today_reservations = Reservation.query.filter(
        db.func.date(Reservation.created_at) == datetime.today().date()
    ).count()
    
    return jsonify({
        'total_reservations': total_reservations,
        'total_menu_items': total_menu_items,
        'total_messages': total_messages,
        'today_reservations': today_reservations
    })

# Serve Frontend
@app.route('/')
def serve_frontend():
    return send_from_directory('../frontend', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('../frontend', path)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
