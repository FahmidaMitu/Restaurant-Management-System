# Restaurant Management System

A full-stack web application built with **Python, Django, Django REST Framework, and React.js** to manage restaurant categories, menu items, dining tables, shopping carts, customer orders, billing/payments, and admin analytics.

## Tech Stack
- **Backend:** Python, Django, Django REST Framework, SimpleJWT, SQLite
- **Frontend:** React.js, React Router DOM, Axios, Vite

## Setup & Installation

### 1. Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py seed_data
python manage.py runserver