import sqlite3
import uuid
import os
from flask import Flask, render_template, request, jsonify, g

app = Flask(__name__)
DB_FILE = 'scores.db'

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DB_FILE)
        db.row_factory = sqlite3.Row
    return db

@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

def init_db():
    with app.app_context():
        db = get_db()
        cursor = db.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS scores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                player_name TEXT NOT NULL,
                score INTEGER NOT NULL,
                round_reached INTEGER NOT NULL,
                share_id TEXT NOT NULL UNIQUE,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        db.commit()

# Initialize DB on start
if not os.path.exists(DB_FILE):
    init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/score', methods=['POST'])
def save_score():
    data = request.json
    player_name = data.get('player_name', 'Anonymous')
    score = data.get('score', 0)
    round_reached = data.get('round_reached', 1)
    
    share_id = uuid.uuid4().hex[:8] # Short unique ID
    
    db = get_db()
    cursor = db.cursor()
    cursor.execute(
        'INSERT INTO scores (player_name, score, round_reached, share_id) VALUES (?, ?, ?, ?)',
        (player_name, score, round_reached, share_id)
    )
    db.commit()
    
    return jsonify({'success': True, 'share_id': share_id})

@app.route('/share/<share_id>')
def share(share_id):
    db = get_db()
    cursor = db.cursor()
    cursor.execute('SELECT * FROM scores WHERE share_id = ?', (share_id,))
    score_data = cursor.fetchone()
    
    if score_data:
        return render_template('share.html', score_data=score_data)
    return "Score not found", 404

@app.route('/api/leaderboard')
def leaderboard():
    db = get_db()
    cursor = db.cursor()
    cursor.execute('SELECT player_name, score, round_reached FROM scores ORDER BY score DESC LIMIT 10')
    scores = cursor.fetchall()
    return jsonify([dict(row) for row in scores])

import json
@app.route('/dictionary')
def dictionary():
    with open('dictionary_data.json', 'r') as f:
        words_data = json.load(f)
    return render_template('dictionary.html', words=words_data)

if __name__ == '__main__':
    # Ensure templates and static dirs exist
    os.makedirs('templates', exist_ok=True)
    os.makedirs('static', exist_ok=True)
    init_db()
    app.run(debug=True, port=5000)
