const express = require("express");
const crypto = require("crypto");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const os = require("os");

const app = express();
const port = process.env.PORT || 3000;
const host = process.env.HOST || "0.0.0.0";
const dataDirectory = path.join(__dirname, "data");
const databaseFile = path.join(dataDirectory, "msad.sqlite");
const sessions = new Map();

function getLanAddress() {
    const interfaces = os.networkInterfaces();
    for (const addresses of Object.values(interfaces)) {
        const address = addresses?.find((item) => item.family === "IPv4" && !item.internal);
        if (address) return address.address;
    }
    return "localhost";
}

require("fs").mkdirSync(dataDirectory, { recursive: true });
const database = new sqlite3.Database(databaseFile);
database.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone_number TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
`, (error) => {
    if (error) {
        console.error("Unable to initialize the database:", error.message);
        process.exit(1);
    }
    app.listen(port, host, () => {
        console.log(`MSAD is running at http://localhost:${port}`);
        console.log(`Open on another device at http://${getLanAddress()}:${port}`);
    });
});

database.run(`
    CREATE TABLE IF NOT EXISTS hospital_bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone_number TEXT NOT NULL,
        specialist TEXT NOT NULL,
        hospital TEXT NOT NULL,
        doctor TEXT NOT NULL,
        available_day TEXT NOT NULL,
        available_time TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
`);

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}

function passwordMatches(password, storedHash) {
    const [salt, hash] = storedHash.split(":");
    const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(candidate, "hex"));
}

function createSession(username) {
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, { phoneNumber: username, createdAt: Date.now() });
    return token;
}

app.use(express.json());
app.use(express.static(__dirname));

app.get("/api/access-link", (request, response) => {
    const address = getLanAddress();
    const protocol = request.protocol;
    response.json({ url: `${protocol}://${address}:${port}` });
});

app.post("/api/register", (request, response) => {
    const { fullName, email, phoneNumber, password, confirmPassword } = request.body;
    if (!fullName || !email || !phoneNumber || !password || password !== confirmPassword) {
        return response.status(400).json({ error: "Please complete all fields and confirm your password." });
    }
    if (password.length < 8) return response.status(400).json({ error: "Password must be at least 8 characters." });

    const normalizedEmail = email.toLowerCase();
    database.get(
        "SELECT id FROM users WHERE phone_number = ? OR email = ?",
        [phoneNumber, normalizedEmail],
        (lookupError, existingUser) => {
            if (lookupError) return response.status(500).json({ error: "Unable to access the database." });
            if (existingUser) return response.status(409).json({ error: "That phone number or email is already registered." });

            database.run(
                "INSERT INTO users (full_name, email, phone_number, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
                [fullName, normalizedEmail, phoneNumber, hashPassword(password), new Date().toISOString()],
                (insertError) => {
                    if (insertError) return response.status(500).json({ error: "Unable to save registration details." });
                    response.status(201).json({ message: "You have successfully registered." });
                }
            );
        }
    );
});

app.post("/api/login", (request, response) => {
    const { phoneNumber, password } = request.body;
    database.get("SELECT * FROM users WHERE phone_number = ?", [phoneNumber], (error, user) => {
        if (error) return response.status(500).json({ error: "Unable to access the database." });
        if (!user || !passwordMatches(password || "", user.password_hash)) {
            return response.status(401).json({ error: "Invalid phone number or password." });
        }
        const token = createSession(user.phone_number);
        response.setHeader("Set-Cookie", `msad_session=${token}; HttpOnly; SameSite=Lax; Max-Age=86400; Path=/`);
        response.json({
            message: `Welcome back, ${user.full_name}.`,
            user: {
                fullName: user.full_name,
                email: user.email,
                phoneNumber: user.phone_number
            }
        });
    });
});

app.get("/api/me", (request, response) => {
    const token = request.headers.cookie?.match(/(?:^|; )msad_session=([^;]+)/)?.[1];
    const session = sessions.get(token);
    if (!session) return response.status(401).json({ error: "Not authenticated." });
    database.get(
        "SELECT full_name AS fullName, email, phone_number AS phoneNumber FROM users WHERE phone_number = ?",
        [session.phoneNumber],
        (error, user) => {
            if (error) return response.status(500).json({ error: "Unable to access the database." });
            if (!user) return response.status(401).json({ error: "User account not found." });
            response.json(user);
        }
    );
});

app.post("/api/logout", (request, response) => {
    const token = request.headers.cookie?.match(/(?:^|; )msad_session=([^;]+)/)?.[1];
    if (token) sessions.delete(token);
    response.clearCookie("msad_session", { path: "/" });
    response.json({ message: "Logged out successfully." });
});

app.post("/api/hospital-bookings", (request, response) => {
    const token = request.headers.cookie?.match(/(?:^|; )msad_session=([^;]+)/)?.[1];
    const session = sessions.get(token);
    if (!session) return response.status(401).json({ error: "Please log in before booking." });

    const { specialist, hospital, doctor, day, time } = request.body;
    if (!specialist || !hospital || !doctor || !day || !time) {
        return response.status(400).json({ error: "Incomplete booking details." });
    }

    database.get(
        "SELECT full_name AS fullName, email, phone_number AS phoneNumber FROM users WHERE phone_number = ?",
        [session.phoneNumber],
        (lookupError, user) => {
            if (lookupError) return response.status(500).json({ error: "Unable to access the database." });
            if (!user) return response.status(401).json({ error: "User account not found." });

            database.get(
                `SELECT id FROM hospital_bookings
                 WHERE phone_number = ? AND specialist = ? AND doctor = ? AND available_day = ?`,
                [user.phoneNumber, specialist, doctor, day],
                (duplicateError, existingBooking) => {
                    if (duplicateError) return response.status(500).json({ error: "Unable to check existing bookings." });
                    if (existingBooking) {
                        return response.status(409).json({
                            error: "You have already booked an appointment for this specialist and doctor on this day. Please choose another day after your current appointment expires."
                        });
                    }

                    sendBookingToDesktop({
                        fullName: user.fullName,
                        email: user.email,
                        phoneNumber: user.phoneNumber,
                        specialist,
                        hospital,
                        doctor,
                        day,
                        time
                    }).then((desktopResult) => {
                        if (!desktopResult.ok) {
                            return response.status(desktopResult.status).json({ error: desktopResult.message });
                        }

                        database.run(
                            `INSERT INTO hospital_bookings
                            (full_name, email, phone_number, specialist, hospital, doctor, available_day, available_time, created_at)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                            [user.fullName, user.email, user.phoneNumber, specialist, hospital, doctor, day, time, new Date().toISOString()],
                            (insertError) => {
                                if (insertError) return response.status(500).json({ error: "Unable to save the confirmed booking." });
                                response.status(201).json({
                                    message: "Appointment booked successfully.",
                                    desktopReceived: true
                                });
                            }
                        );
                    });
                }
            );
        }
    );
});

async function sendBookingToDesktop(booking) {
    try {
        const desktopResponse = await fetch("http://127.0.0.1:5050/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(booking),
        });
        const result = await desktopResponse.json().catch(() => ({}));
        return {
            ok: desktopResponse.ok,
            status: desktopResponse.status,
            message: result.message || result.error || "The hospital desktop app rejected this booking."
        };
    } catch (error) {
        console.warn("Hospital desktop app is unavailable:", error.message);
        return { ok: false, status: 503, message: "The hospital desktop app is not running." };
    }
}

database.configure("busyTimeout", 5000);