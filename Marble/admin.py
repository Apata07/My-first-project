# backend/admin.py - Admin Panel (Optional)
from flask import Blueprint, render_template, request, jsonify
from functools import wraps
from app import db, Reservation, MenuItem, ContactMessage

admin_bp = Blueprint('admin', __name__, url_prefix='/admin')

# Simple auth decorator - in production use proper authentication
def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Add proper authentication here
        return f(*args, **kwargs)
    return decorated_function

@admin_bp.route('/')
@admin_required
def dashboard():
    stats = {
        'total_reservations': Reservation.query.count(),
        'pending_reservations': Reservation.query.filter_by(status='pending').count(),
        'total_menu_items': MenuItem.query.count(),
        'unread_messages': ContactMessage.query.count()
    }
    return jsonify(stats)

@admin_bp.route('/reservations')
@admin_required
def get_all_reservations():
    page = request.args.get('page', 1, type=int)
    per_page = 20
    
    reservations = Reservation.query.order_by(Reservation.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    
    return jsonify({
        'items': [{
            'id': r.id,
            'name': r.name,
            'email': r.email,
            'date': r.date,
            'time': r.time,
            'guests': r.guests,
            'status': r.status,
            'requests': r.requests,
            'created_at': r.created_at.isoformat()
        } for r in reservations.items],
        'total': reservations.total,
        'pages': reservations.pages,
        'current_page': page
    })

@admin_bp.route('/reservations/<int:id>/status', methods=['PUT'])
@admin_required
def update_reservation_status(id):
    reservation = Reservation.query.get_or_404(id)
    data = request.json
    reservation.status = data.get('status', reservation.status)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Status updated'})

@admin_bp.route('/menu', methods=['POST'])
@admin_required
def add_menu_item():
    data = request.json
    item = MenuItem(
        name=data['name'],
        description=data['description'],
        price=data['price'],
        category=data['category'],
        image_url=data['image_url'],
        is_featured=data.get('is_featured', False),
        is_chef_choice=data.get('is_chef_choice', False)
    )
    db.session.add(item)
    db.session.commit()
    return jsonify({'success': True, 'id': item.id}), 201

@admin_bp.route('/menu/<int:id>', methods=['PUT', 'DELETE'])
@admin_required
def manage_menu_item(id):
    item = MenuItem.query.get_or_404(id)
    
    if request.method == 'DELETE':
        db.session.delete(item)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Item deleted'})
    
    data = request.json
    item.name = data.get('name', item.name)
    item.description = data.get('description', item.description)
    item.price = data.get('price', item.price)
    item.category = data.get('category', item.category)
    item.image_url = data.get('image_url', item.image_url)
    item.is_featured = data.get('is_featured', item.is_featured)
    item.is_chef_choice = data.get('is_chef_choice', item.is_chef_choice)
    
    db.session.commit()
    return jsonify({'success': True, 'message': 'Item updated'})