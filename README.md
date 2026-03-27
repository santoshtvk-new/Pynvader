# Pynvader 🐍🚀

**Pynvader** is an engaging, retro-style educational game built with Python (Flask) and an HTML5 Canvas frontend. It is designed to help users quickly identify Python keywords, modules, and complex syntax by blending them in an action-packed, space-invader style survival game. 

Navigate your Python Snake, collect valid Python terminology to increase your score, and blast away non-Python syntax to survive!

---

## 🎮 Features

- **Action-Packed Learning**: Overcome 3 escalating rounds, each introducing more challenging programming terminology ranging from basic Python keywords to language-specific syntaxes (C, Java, JavaScript).
- **Interactive Code Dictionary**: A built-in glossary page (`/dictionary`) provides the definitions of every programming term encountered in the game, categorized by language.
- **Global Leaderboard & Score Sharing**: Built on an SQLite backend, player scores are saved persistently. At the end of every game, a unique shareable score URL is generated to send to friends!
- **Mobile Responsive**: Fully scaling responsive layout with auto-enabling virtual on-screen touch controls (D-Pad & Shoot) designed for small viewports.

---

## 🛠️ Tech Stack
- **Backend**: Python 3, Flask, built-in standard libraries (`sqlite3`, `uuid`, `os`)
- **Frontend**: HTML5, Canvas API, Vanilla JavaScript, CSS3
- **Database**: SQLite (`scores.db`) - automatically setups on launch.

---

## 🚀 Setting up the Game Locally

### Prerequisites
Make sure you have Python 3 installed. You'll only need to install `Flask` as it requires no other heavy dependencies!

### 1. Clone the Source
If downloading from a repository:
```bash
git clone <your-repository-url>
cd Pynvader
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Run the Game Server
```bash
python app.py
```
*The Flask application will start the webserver and automatically initialize the `scores.db` SQLite database if it doesn't already exist.*

### 4. Play!
Open your preferred web browser and navigate to:
**http://127.0.0.1:5000**

---

## 🕹️ How to Play

### Controls
* **Desktop**: Use your **Keyboard Arrow Keys** (Left, Right, Up, Down) to maneuver the Snake, and **Spacebar** to shoot lasers. Hit **`[ESC]`** to instantly quit without saving your score.
* **Mobile**: Automatically loads on-screen intuitive virtual touch buttons (Directional Pad + Large Shoot Button).

### Rules
1. **Collect Python Keywords**: Catch falling bubbles containing proper Python syntaxes (like `def`, `os`, `lambda`) to gain points.
2. **Avoid Other Syntax**: Touching bad syntax or non-Python keywords (like `function`, `public`, `console.log`) reduces your life.
3. **Shoot the Bad Syntax**: Use your lasers to destroy bad syntax out of the air for extra points!
4. **Don't Shoot Python Keywords!**: Accidentally shooting a valid Python keyword bubble removes it and docks your score!

---

## 📁 Directory Structure

```text
Pynvader/
├── app.py                   # Main Flask backend server and routes
├── dictionary_data.json     # Term definitions and metadata used in the Dictionary
├── requirements.txt         # Pip package requirements
├── .gitignore               # Ignored files (*.db, *.pyc)
├── static/
│   ├── game.js              # HTML5 Canvas game loops, physics, and logic
│   └── style.css            # Stylesheets, styling tokens, and Mobile media queries
└── templates/
    ├── index.html           # Main Game layout and UI
    ├── dictionary.html      # Dictionary/Glossary template
    └── share.html           # Dynamic Shareable Scorecard template
```

---

*Code and learn Python simultaneously with Pynfinity's Pynvader!*
