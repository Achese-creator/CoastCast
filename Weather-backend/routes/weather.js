const express = require("express");
const axios = require("axios");
const { Parser } = require("json2csv");
const PDFDocument = require("pdfkit");
const db = require("../database/db");

const mealAreas = {
    Japan: "Japanese",
    China: "Chinese",
    India: "Indian",
    Italy: "Italian",
    France: "French",
    Mexico: "Mexican",
    Canada: "Canadian",
    UnitedStatesofAmerica: "American",
    "United States": "American",
    Thailand: "Thai",
    Spain: "Spanish",
    Morocco: "Moroccan",
    Croatia: "Croatian",
    Portugal: "Portuguese",
    Vietnam: "Vietnamese",
    Egypt: "Egyptian",
    Tunisia: "Tunisian",
    Greece: "Greek",
    Poland: "Polish",
    Malaysia: "Malaysian",
    Kenya: "Kenyan",
    Nigeria: "Nigerian"
};

const router = express.Router();

router.get("/", (req, res) => {
    res.json({
        message: "Weather route is working!"
    });
});

router.get("/current", async (req, res) => {
    try {
        const { location, start_date, end_date } = req.query;

        if (!location) {
            return res.status(400).json({ message: "Location is required." });
        }

        const apiKey = process.env.WEATHER_API_KEY;
        let forecastDays = 5; // default when no dates provided

        // Only validate dates if user actually provided them
        if (start_date || end_date) {
            if (!start_date || !end_date) {
                return res.status(400).json({
                    message: "Please provide both a start date and an end date."
                });
            }

            const start = new Date(start_date);
            const end = new Date(end_date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (isNaN(start) || isNaN(end)) {
                return res.status(400).json({ message: "Invalid date." });
            }

            if (end < start) {
                return res.status(400).json({
                    message: "End date must be after the start date."
                });
            }

            if (start < today) {
                return res.status(400).json({
                    message: "Start date cannot be in the past."
                });
            }

            const millisecondsPerDay = 1000 * 60 * 60 * 24;
            forecastDays = Math.floor((end - today) / millisecondsPerDay) + 1;

            if (forecastDays > 5) {
                return res.status(400).json({
                    message: "The free version only supports forecasts up to 5 days ahead."
                });
            }
        }

        const weatherUrl = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${location}&days=${forecastDays}`;
        const response = await axios.get(weatherUrl);

        const country = response.data.location.country;
        const mealArea = mealAreas[country];

        let meals = [];
        if (mealArea) {
            const mealResponse = await axios.get(
                `https://www.themealdb.com/api/json/v1/1/filter.php?a=${mealArea}`
            );
            meals = mealResponse.data.meals || [];
        }

        // 🎥 YouTube
        let videos = [];
        try {
            const ytKey = process.env.YOUTUBE_API_KEY;
            if (ytKey) {
                const ytUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=8&type=video&q=${encodeURIComponent(
                    "Travel " + response.data.location.name
                )}&key=${ytKey}`;
                const ytResponse = await axios.get(ytUrl);
                videos = ytResponse.data.items.map((item) => ({
                    id: item.id.videoId,
                    title: item.snippet.title,
                    thumbnail: item.snippet.thumbnails.medium.url,
                    channel: item.snippet.channelTitle,
                }));
            }
        } catch (ytErr) {
            console.error("YouTube fetch failed:", ytErr.message);
        }

        // Only save to DB if user provided dates (a real "trip" search)
        if (start_date && end_date) {
            const sql = `
                INSERT INTO weather_history
                (location, start_date, end_date, temperature, condition, humidity, wind_kph)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

            db.run(
                sql,
                [
                    response.data.location.name,
                    start_date,
                    end_date,
                    response.data.current.temp_c,
                    response.data.current.condition.text,
                    response.data.current.humidity,
                    response.data.current.wind_kph,
                ],
                (err) => {
                    if (err) console.error("Database insert error:", err.message);
                }
            );
        }

        res.json({
            weather: response.data,
            meals: meals.map((meal) => ({
                id: meal.idMeal,
                name: meal.strMeal,
                image: meal.strMealThumb,
            })),
            videos,
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ message: "Unable to retrieve weather." });
    }
});

router.post("/", async (req, res) => {
    const { location, start_date, end_date } = req.body;
    if (!location || !start_date || !end_date) {
        return res.status(400).json({
            message: "Location, start date and end date are required."
        });
    }

    if (new Date(start_date) > new Date(end_date)) {
        return res.status(400).json({
            message: "Start date cannot be after end date."
        });
    }
    const apiKey = process.env.WEATHER_API_KEY;

    const weatherUrl = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${location}&days=5`;

    const weatherResponse = await axios.get(weatherUrl);

    const weatherData = weatherResponse.data;
    const temperature = weatherData.current.temp_c;
    const condition = weatherData.current.condition.text;
    const humidity = weatherData.current.humidity;
    const wind_kph = weatherData.current.wind_kph;

    console.log(weatherData);

    const sql = `
    INSERT INTO weather_history
(location, start_date, end_date, temperature, condition, humidity, wind_kph)
VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

    db.run(sql, [
        location,
        start_date,
        end_date,
        temperature,
        condition,
        humidity,
        wind_kph
    ], function (err) {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.status(201).json({
            message: "Weather request saved successfully!",
            id: this.lastID
        });
    });
});

router.get("/history", (req, res) => {
    const sql = "SELECT * FROM weather_history ORDER BY created_at DESC";

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(rows);
    });
});

router.get("/export", (req, res) => {
    const sql = "SELECT * FROM weather_history";

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        const parser = new Parser();

        const csv = parser.parse(rows);

        res.header("Content-Type", "text/csv");

        res.attachment("weather_history.csv");

        res.send(csv);
    });
});

router.get("/export/pdf", (req, res) => {
    const sql = "SELECT * FROM weather_history";

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        const doc = new PDFDocument();

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            "attachment; filename=travel_weather_report.pdf"
        );

        doc.pipe(res);

        doc.fontSize(20).text("Travel Weather Report", {
            align: "center"
        });

        doc.moveDown();

        doc.fontSize(12).text("Generated by: Achesomie Goni Yifieyeh");

        doc.text(`Generated on: ${new Date().toLocaleString()}`);

        doc.moveDown();

        rows.forEach((row) => {
            doc.fontSize(14).text(`Location: ${row.location}`);

            doc.fontSize(12).text(`Temperature: ${row.temperature} °C`);

            doc.text(`Condition: ${row.condition}`);

            doc.text(`Humidity: ${row.humidity}%`);

            doc.text(`Wind: ${row.wind_kph} km/h`);

            doc.text(`Date Range: ${row.start_date} → ${row.end_date}`);

            doc.moveDown();
            doc.moveTo(doc.x, doc.y)
                .lineTo(550, doc.y)
                .stroke();

            doc.moveDown();
        });

        doc.end();
    });
});

router.get("/export/json", (req, res) => {
    const sql = "SELECT * FROM weather_history";
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Content-Disposition", "attachment; filename=weather_history.json");
        res.send(JSON.stringify(rows, null, 2));
    });
});

router.put("/:id", (req, res) => {
    const { location, start_date, end_date } = req.body;
    const { id } = req.params;

    const sql = `
    UPDATE weather_history
    SET location = ?, start_date = ?, end_date = ?
    WHERE id = ?
  `;

    db.run(sql, [location, start_date, end_date, id], function (err) {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                message: "Record not found."
            });
        }

        res.json({
            message: "Record updated successfully."
        });
    });
});

router.delete("/:id", (req, res) => {
    const { id } = req.params;

    const sql = `
    DELETE FROM weather_history
    WHERE id = ?
  `;

    db.run(sql, [id], function (err) {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (this.changes === 0) {
            return res.status(404).json({
                message: "Record not found."
            });
        }

        res.json({
            message: "Record deleted successfully."
        });
    });
});
module.exports = router;