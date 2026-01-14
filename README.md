# DRMS – Disaster Response and Management System

##  Overview
DRMS (Disaster Response and Management System) is a full-stack web application designed to support disaster preparedness, response, and recovery through efficient data management and coordination.

The system enables stakeholders to record, manage, and access disaster-related information to improve decision-making, response efficiency, and coordination during emergencies.

The project uses a **Vite React frontend** and a **Node.js/Express backend**, following modern full-stack development best practices.

---

## 🗂️ Project Structure
```
DRMS/
├── client/      # React frontend (Vite)
│ ├── public/
│ └── src/
│
├── Backend/
│ └── server/     # Node.js / Express backend
│ ├── routes/
│ ├── controllers/
│ ├── models/
│ └── index.js
│
├── .gitignore
└── README.md
```
---

##  Tech Stack

### Frontend
- React
- JavaScript (ES6+)
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- RESTful APIs
- dotenv (environment variable management)
- CORS for cross-origin requests

---

##  Setup & Installation

### Prerequisites
- Node.js (v16 or higher recommended)
- npm or yarn
- Git

---

##  Running the Frontend
In your terminal bash run:
cd client
npm install
npm run dev
The frontend will run on:
```http://localhost:5173 ```
##  Running the Backend
In your terminal bash run:
cd Backend/server
npm install
npm run start
The backend will run on:
```http://localhost:5000```

---

##  Environment Variables
### Create a .env file inside Backend/server:
env
PORT=5000
DATABASE_URL=your_database_url
Now your Frontend (client/.env) will be:
VITE_API_URL=```http://localhost:5000```

## Do not commit .env files to GitHub.
Ensure CORS is configured in the backend for your frontend origin ```(http://localhost:5173)``` if you experience API request errors

### Frontend–Backend Communication
The frontend communicates with the backend using REST APIs. Ensure the backend server is running before interacting with the application.

---

## Future Enhancements

Integration with GIS and spatial data
Real-time disaster alerts and notifications
Role-based access control
Cloud deployment

---

### 👩🏽‍💻 Author:
Ms. Mwirigi
GIS Analyst | Geospatial Engineer | Data Analyst
### 📄 License:
This project is developed for academic and demonstration purposes.
