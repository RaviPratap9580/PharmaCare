PharmaCare – AI-Powered Healthcare Assistance Platform
🩺 Overview

PharmaCare is a full-stack AI-powered healthcare platform designed to provide intelligent, accessible, and personalized healthcare services. The application combines Artificial Intelligence, medical data analysis, location-based services, and modern web technologies to help users make informed healthcare decisions.

Built with React.js, Node.js, Express.js, MySQL, Gemini AI, and Google Maps API, PharmaCare offers an end-to-end digital healthcare experience through AI-driven insights, health monitoring, and appointment management.

🚀 Features

🤖 AI Disease Prediction
Predicts possible diseases based on user symptoms
Provides confidence-based AI analysis
Suggests possible next steps and precautions

📄 AI Medical Report Analyzer
Upload medical reports (PDF/Image)
AI extracts important medical information
Generates easy-to-understand summaries
Highlights abnormal values and observations

⚖️ BMI & Health Analysis
Calculates BMI instantly
Determines health category
Generates personalized:
Diet Plans
Exercise Plans
Lifestyle Recommendations

💊 AI Medicine Guidance
Provides general medicine information
Suggests precautions
Explains medicine usage
Educational purposes only
⏳ Recovery Time Estimation
AI estimates expected recovery duration
Provides recovery recommendations
Suggests lifestyle improvements

🏥 Hospital Finder
Find nearby hospitals
Google Maps integration
Distance & directions
Location-based search

💊 Pharmacy Finder
Locate nearby pharmacies
Interactive Google Maps
Real-time directions
📅 Appointment Booking
Book doctor appointments
Manage appointments
Track appointment status

🤖 AI Health Assistant
Ask healthcare-related questions
Understand symptoms
General health guidance
Wellness recommendations

👤 User Authentication
Secure Login
Registration
JWT Authentication
Password Encryption

📊 User Dashboard
Health profile
Appointment history
Reports
BMI records
AI analysis history

🛠️ Tech Stack
Frontend
React.js
JavaScript (ES6+)
HTML5
CSS3
Axios
React Router
Backend
Node.js
Express.js
REST API
JWT Authentication
Multer
Database
MySQL
AI Services
Gemini AI API
Maps & Location
Google Maps API
Places API
Geolocation API

🏗️ Project Architecture
Client (React)
        │
        ▼
Node.js + Express REST API
        │
 ┌──────┼─────────┐
 │      │         │
 ▼      ▼         ▼
MySQL  Gemini AI Google Maps API

📂 Project Structure
PharmaCare
│
├── client
│   ├── src
│   ├── public
│   └── package.json
│
├── server
│   ├── controllers
│   ├── routes
│   ├── middleware
│   ├── models
│   ├── services
│   ├── config
│   └── package.json
│
├── database
│   └── schema.sql
│
├── README.md
└── .env.example

⚙️ Installation
Clone Repository
git clone https://github.com/RaviPratap9580/PharmaCare.git

cd PharmaCare
Install Frontend
cd client

npm install

npm run dev
Install Backend
cd server

npm install

npm run dev

🔐 Environment Variables

Create a .env file inside the server folder.

PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=pharmacare

JWT_SECRET=your_secret_key

GEMINI_API_KEY=your_api_key

GOOGLE_MAPS_API_KEY=your_google_maps_key

💻 API Modules
Authentication API
Disease Prediction API
Medical Report Analysis API
BMI Analysis API
Recovery Estimation API
Hospital Finder API
Pharmacy Finder API
Appointment API
User Profile API
AI Chat Assistant API

🔒 Security Features
JWT Authentication
Password Hashing
Protected Routes
Input Validation
Secure REST APIs
Environment Variable Protection

📈 Future Enhancements
Video Consultation
Electronic Health Records (EHR)
Medicine Reminder System
Voice-based AI Assistant
Wearable Device Integration
Multi-language Support
Emergency SOS
Health Analytics Dashboard
Prescription OCR
AI Health Risk Prediction

🧪 Testing
npm test

🤝 Contributing

Contributions are welcome!

Fork the repository
Create a feature branch
Commit your changes
Push the branch
Open a Pull Request

⭐ Why PharmaCare?
AI-powered healthcare assistance
Modern full-stack architecture
Personalized health insights
Location-aware healthcare services
Secure authentication
Responsive UI
Scalable REST APIs
Real-world healthcare use case

If you found this project helpful, consider giving it a ⭐ on GitHub!
