# Smart AI Email Assistant

An AI-powered email writing assistant that helps you draft and generate perfect replies to emails using **Google Gemini AI**. The project includes a Spring Boot backend, a modern React frontend built with Vite, and a Manifest V3 Chrome Extension to write replies directly inside Gmail.

## Project Structure

- **`email.writer-sb/email.writer-sb`**: Spring Boot backend service. Acts as an API gateway for calling the Google Gemini API.
- **`email.writer-sb/email-writer-react`**: React frontend user interface built with Vite and Material UI.
- **`EMAIL-WRITER-EXT`**: A Manifest V3 Chrome Extension that injects assistant buttons directly into the Gmail interface.

---

## Getting Started

### Prerequisites
- **Java 21 or higher**
- **Node.js 18 or higher**
- **Maven** (packaged wrapper `./mvnw` is included in the backend directory)
- **Google Gemini API Key**

---

### 1. Configure and Run Backend

The backend requires a Google Gemini API Key. You can set it as an environment variable or configure it in `application.properties`.

#### Set Environment Variable (Recommended)
On Windows (PowerShell):
```powershell
$env:GEMINI_API_KEY="your-gemini-api-key"
```

On Linux/macOS:
```bash
export GEMINI_API_KEY="your-gemini-api-key"
```

#### Start Spring Boot App
Navigate to the backend directory and run:
```bash
cd email.writer-sb/email.writer-sb
./mvnw spring-boot:run
```
The server will start on **`http://localhost:8080`**.

---

### 2. Configure and Run Frontend

Navigate to the frontend React directory, install dependencies, and start the development server:

```bash
cd email.writer-sb/email-writer-react
npm install
npm run dev
```
The application will be accessible at **`http://localhost:5173`**.

---

### 3. Install the Chrome Extension

To use the helper features directly within your Gmail inbox:

1. Open Google Chrome and go to `chrome://extensions/`.
2. Toggle on **Developer mode** in the top-right corner.
3. Click the **Load unpacked** button in the top-left corner.
4. Select the **`EMAIL-WRITER-EXT`** directory from this repository.
5. Open Gmail. The extension will automatically add generating options to your reply box!

---

## Technologies Used

- **Backend**: Spring Boot 3.x, Spring WebFlux, Java 21, Project Lombok, Jackson.
- **Frontend**: React 19, Vite, Material UI (MUI), Emotion, Axios.
- **Extension**: Google Chrome Extensions API (Manifest V3), JavaScript, CSS.
