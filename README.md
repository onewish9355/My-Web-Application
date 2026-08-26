# MSAD web application

This project contains a small frontend and a complete starter authentication backend for the Medical Specialist Appointment Desk.

## 1. Install Node.js

Install the current Node.js LTS release from [nodejs.org](https://nodejs.org/). Open a new terminal after installation and verify:

```powershell
node --version
npm --version
```

## 2. Install the backend dependency

From this folder, run:

```powershell
npm install
```

## 3. Start the application

```powershell
npm start
```

Open `http://localhost:3000` in a browser. The Express server serves the existing HTML, CSS, JavaScript, and image files.

To test the app on a phone, tablet, or another computer, connect that device to the same Wi-Fi as this computer. The home page displays a device link automatically; open that link on the other device. You can also use the LAN address printed in the terminal, such as `http://192.168.1.20:3000`. If Windows Firewall prompts for access, allow Node.js on private networks.

## 4. Test the workflow

1. Select **Register** and create an account with a password of at least eight characters.
2. The account is saved in the SQLite database `data/msad.sqlite` with a salted `scrypt` password hash.
3. Select **Login** and use the same phone number and password.
4. A secure, HTTP-only session cookie is created after successful login.

The API endpoints are `POST /api/register`, `POST /api/login`, and `GET /api/me`.

## Create a public link with GitHub

GitHub Pages cannot run this project because the app needs the Node.js server and SQLite database. To create a public link connected to this GitHub repository:

1. Open [Render](https://render.com/) and sign in with GitHub.
2. Select **New +** and choose **Blueprint**.
3. Select the `onewish9355/My-Web-Application` repository.
4. Deploy the included `render.yaml` file.

Render will create an HTTPS link such as `https://msad-web-app.onrender.com` that users can open from any network. The free service may sleep when unused, so the first request can take a short time.

The Hospital Desktop App confirmation feature requires the web server and desktop receiver to be reachable by each other. A public Render deployment cannot reach `127.0.0.1` on your personal computer; for full remote confirmation, the desktop receiver must also be hosted on a reachable server and the server's desktop endpoint must be configured accordingly.

## Production notes

The SQLite database and in-memory sessions are suitable for a local starter application. For production, move users to PostgreSQL, use a persistent session store, enable HTTPS, add rate limiting and CSRF protection, validate input with a schema library, and move secrets/configuration into environment variables.