# DineFlow RMS — Restaurant Management System

A full-stack **Restaurant Management System** built with **Django**, **Django REST Framework (DRF)**, and **React.js (Vite)**. The application supports role-based authentication (`Admin / Manager`, `Staff`, and `Customer`), digital menu browsing, cart and order management, table status tracking, payment processing, and an admin sales & analytics dashboard.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Local Setup](#installation--local-setup)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Backend Setup (Django + DRF)](#2-backend-setup-django--drf)
  - [3. Frontend Setup (React + Vite)](#3-frontend-setup-react--vite)
- [Demo Credentials](#demo-credentials)
- [Environment Variables](#environment-variables)
- [API Endpoints Overview](#api-endpoints-overview)

---

## Features

### Customer Features
- **User Authentication:** Register, log in, and manage session tokens via JWT (`Bearer` authentication).
- **Menu & Category Browsing:** Explore food items organized by categories (`Fast Food`, `Pizza`, `Burger`, `Drinks`, `Desserts`, `Rice and Meals`) with availability status and pricing.
- **Shopping Cart:** Add items to cart, update quantities, remove items, and view automatic subtotal and total calculations.
- **Order Placement & Tracking:** Place dine-in or takeaway orders with optional table selection and notes, and track real-time order statuses (`Pending`, `Confirmed`, `Preparing`, `Ready`, `Completed`, `Cancelled`).
- **Payment Recording:** View payment status (`Pending` / `Paid`) and supported payment methods (`Cash`, `Card`, `Mobile Banking`).
- **User Profile:** View and update personal contact details and delivery/billing address.

### Admin & Staff Features
- **Admin Dashboard & Sales Report:** Monitor key business metrics including **Total Sales**, **Today's Orders**, **Total Orders**, **Total Food Items**, **Total Categories**, **Total Customers**, and a **Recent Orders** overview table.
- **Category Management:** Create, update, and delete menu categories.
- **Food Item Management:** Add new dishes with images, pricing, descriptions, category assignments, and availability toggles.
- **Table Management:** Manage restaurant tables, seating capacities, and live statuses (`Available`, `Reserved`, `Occupied`).
- **Order & Payment Management:** Update order lifecycle statuses and mark payments as `Paid` with transaction references.
- **Customer Overview:** View registered customer accounts and order history.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Python 3.x, Django 5.2, Django REST Framework (DRF) |
| **Authentication** | `djangorestframework-simplejwt` (JWT Access & Refresh Tokens) |
| **Frontend** | React.js, Vite, React Router, Axios / Fetch API |
| **Database** | SQLite (`db.sqlite3` for development) |
| **CORS & Config** | `django-cors-headers`, `python-dotenv` |

---

## Project Structure

```text
Restaurant-Management-System/
├── backend/
│   ├── config/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── restaurant/
│   │   ├── management/
│   │   │   └── commands/
│   │   │       └── seed_data.py
│   │   ├── migrations/
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── permissions.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── views.py
│   ├── .env.example
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   ├── AdminCategoriesPage.jsx
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── AdminFoodsPage.jsx
│   │   │   ├── AdminOrdersPage.jsx
│   │   │   ├── AdminTablesPage.jsx
│   │   │   ├── CartPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MenuPage.jsx
│   │   │   ├── OrdersPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Prerequisites

Make sure the following tools are installed on your machine:
- **Python** (3.10 or higher)
- **Node.js** (18.x or higher) & **npm**
- **Git**

---

## Installation & Local Setup

### 1. Clone the Repository

```bash
git clone <https://github.com/FahmidaMitu/Restaurant-Management-System.git>
cd Restaurant-Management-System
```

### 2. Backend Setup (Django + DRF)

Open a terminal and navigate to the `backend` directory:

```bash
cd backend
```

Create and activate a virtual environment:

- **Windows (Git Bash):**
  ```bash
  python -m venv venv
  source venv/Scripts/activate
  ```
- **Windows (Command Prompt / PowerShell):**
  ```bash
  python -m venv venv
  venv\Scripts\activate
  ```
- **macOS / Linux:**
  ```bash
  python3 -m venv venv
  source venv/bin/activate
  ```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file from `.env.example` (optional for local defaults):

```bash
cp .env.example .env
```

Run database migrations and load initial seed data:

```bash
python manage.py makemigrations restaurant
python manage.py migrate
python manage.py seed_data
```

Start the Django development server:

```bash
python manage.py runserver
```

- **Backend API URL:** `http://127.0.0.1:8000/`
- **Django Admin Panel:** `http://127.0.0.1:8000/admin/`

### 3. Frontend Setup (React + Vite)

Open a **new terminal window**, navigate to the `frontend` directory, install dependencies, and start the development server:

```bash
cd frontend
npm install
npm run dev
```

- **Frontend Application URL:** `http://localhost:5173/`

---

## Demo Credentials

After running `python manage.py seed_data`, you can log in using the pre-configured accounts below:

| Role | Username | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin / Manager** | `admin` | `Admin1234` | Full access to Admin Dashboard, Sales Report, Menu, Tables, Orders & Customers |
| **Customer** | `customer1` | `Customer1234` | Browse menu, manage cart, place orders, and view order history |

---

## Environment Variables

Configure your `backend/.env` file using the template below:

```env
SECRET_KEY=django-insecure-dev-key-change-in-prod
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
```

---

## API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Register a new customer account |
| `POST` | `/api/auth/login/` | Obtain JWT access and refresh tokens |
| `POST` | `/api/auth/refresh/` | Refresh expired JWT access token |
| `GET` | `/api/auth/profile/` | Retrieve or update authenticated user profile |
| `GET / POST` | `/api/categories/` | List all categories or create a new category (Admin) |
| `GET / POST` | `/api/foods/` | List available food items or add a new item (Admin) |
| `GET / POST` | `/api/tables/` | View restaurant tables or manage table status (Admin) |
| `GET / POST` | `/api/cart/` | View current user's cart or add items |
| `GET / POST` | `/api/orders/` | List orders or place a new order from cart |
| `PATCH` | `/api/orders/<id>/` | Update order status (Admin / Staff) |
| `POST` | `/api/payments/` | Process or update order payment status |
| `GET` | `/api/admin/dashboard/` | Retrieve sales metrics and recent orders summary (Admin) |

---

## All Screenshots 

View all project screenshots on Google Drive:

- **Screenshots Folder:** [Click here to view DineFlow RMS Screenshots on Google Drive](<https://drive.google.com/drive/folders/1nxs0KkIaTtOgfyGR83Usi630YdH6AGvH?usp=sharing>)

---

## Demonstration Video

Watch the full project walkthrough and live demonstration on Google Drive:

- **Live Demo Video:** [Click here to watch the DineFlow RMS Demonstration Video](<https://drive.google.com/file/d/1IGmNm4p5Ng0DcS7dTQCU93Uq0RE64yMV/view?usp=sharing>)