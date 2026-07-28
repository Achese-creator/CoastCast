# CoastCast

> A modern travel weather assistant that helps users plan trips by providing real-time weather, 5-day forecasts, local cuisine suggestions, Google Maps integration, and downloadable weather reports.

## 🔗 Live Demo

**👉 [View Live App](https://coast-cast.vercel.app)**

**Backend API:** [https://coastcast-backend.onrender.com](https://coastcast-backend.onrender.com)

> ⚠️ **Note:** The backend is hosted on Render's free tier and sleeps after 15 minutes of inactivity. The first request may take 30–60 seconds to wake the server. Subsequent requests are instant.

---

![React](https://img.shields.io/badge/React-19-blue)

![Node.js](https://img.shields.io/badge/Node.js-Express-green)

![SQLite](https://img.shields.io/badge/Database-SQLite-blue)

![License](https://img.shields.io/badge/License-MIT-orange)

[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://coast-cast.vercel.app)

## Overview

CoastCast is a full-stack web application built to help travelers make informed decisions before visiting a destination.

Unlike a traditional weather application, CoastCast combines weather forecasting with travel-focused features such as local food recommendations, Google Maps integration, and downloadable weather history reports.

The application demonstrates frontend development, backend API integration, database management, and RESTful API design.

This project was developed as part of the **AI Engineer Intern — Full Stack Technical Assessment** for PM Accelerator, covering both Tech Assessment #1 (Frontend) and Tech Assessment #2 (Backend).

---

## About PM Accelerator

PM Accelerator is a career development platform that helps aspiring professionals gain practical, real-world experience through hands-on projects, mentorship, and collaboration with industry experts in Product Management, AI, and Software Engineering.

🔗 [PM Accelerator on LinkedIn](https://www.linkedin.com/school/pmaccelerator/)

---

## Features

### Weather
- Search weather by city
- Current weather conditions
- Weather icons
- Temperature, humidity, and wind speed
- 5-day weather forecast
- Collapsible forecast section
- Current location detection via browser geolocation

### Travel Features
- Google Maps integration
- Local cuisine recommendations (TheMealIDB)
- YouTube travel videos of the destination

### Data Management
- Store weather searches in SQLite
- View weather history
- Update records
- Delete records
- Export history as CSV
- Export history as PDF
- Export history as JSON

### User Experience
- Loading indicators
- Graceful error handling (invalid location, missing data, API failures)
- Responsive interface
- Clean and intuitive layout

---

## Architecture

```text
                ┌───────────────┐
                │ React Frontend│
                └──────┬────────┘
                       │
          HTTP Requests│
                       ▼
             Express Backend API
                       │
       ┌───────────────┴───────────────┐
       ▼                               ▼
 WeatherAPI   Youtube data API       TheMealDB
       │                               │
       └───────────────┬───────────────┘
                       ▼
                 Combined Response
                       │
                       ▼
                  React Frontend

               SQLite Database
            (Weather History CRUD)
```

---

## Tech Stack

### Frontend

- React
- Vite
- CSS
- JavaScript
- Fetch API

### Backend

- Node.js
- Express.js
- Axios
- SQLite3
- PDFKit
- json2csv

### APIs

- WeatherAPI
- TheMealDB
- YouTube Data API v3
- Google Maps

---

## 📂 Project Structure

```text
weather-app/
│
├── src/                    # React frontend
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── Weather-backend/        # Express backend
│   ├── database/
│   │   └── db.js
│   ├── routes/
│   │   └── weather.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── public/
├── package.json
├── .env.example
└── README.md
```

---

## Installation

### Clone the repository

```bash
git clone https://github.com/Achese-creator/CoastCast.git
cd CoastCast/weather-app
```

---

### Install frontend dependencies

```bash
npm install
```

---

### Install backend dependencies

```bash
cd Weather-backend
npm install
```

---

## Environment Variables

### Frontend

Create a `.env` file inside the frontend folder.

```env
VITE_WEATHER_API_KEY=your_weatherapi_key
```

---

### Backend

Create a `.env` file inside the backend folder.

```env
WEATHER_API_KEY=your_weatherapi_key
YOUTUBE_API_KEY=your_youtube_data_api_key
```

---

### Start the backend 

```bash
cd weather-app/Weather-backend
node server.js
```

---

### Start the frontend (in a new terminal)

```bash
cd weather-app
npm run dev
```

---

## API Endpoints (Backend)
Method	Endpoint	     Description
GET	  /weather/current   Fetch weather + meals + videos, save to DB
POST	  /weather/	           Manually create a record
GET	  /weather/history    Get all stored records
PUT	  /weather/:id	     Update a record
DELETE  /weather/:id	     Delete a record
GET	  /weather/export	     Export as CSV
GET	  /weather/export/pdf	Export as PDF
GET	  /weather/export/json	Export as JSON

---

## 💡 Future Improvements

- User authentication
- Favorite destinations
- Weather alerts
- Air quality information
- Hotel recommendations
- Flight information
- Multi-language support
- Dark mode

---

## Notes
- WeatherAPI free tier officially supports 3-day forecasts. New accounts get up to 14 days for the first 2 weeks after signup.
- YouTube API has a daily quota, if videos don't load, the daily limit may have been reached.

---

## Author

**Achesomie Goni Yifieyeh**

AI & Machine Learning Enthusiast

GitHub: https://github.com/Achese-creator

LinkedIn: https://linkedin.com/in/YOUR_LINKEDIN

---

## 📄 License

This project was developed for educational purposes and as part of an AI Engineering internship assessment.