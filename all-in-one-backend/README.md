# Smart Cattle Monitoring System - Setup Guide

This guide explains how to set up and run the entire Smart Cattle Monitoring System on a new computer. 

## 📦 What you need to share
Before sharing, you need to zip up **two folders**. You do **not** need to share the old backend folders, only the consolidated ones.

1. `all-in-one-backend` (The unified Flask API)
2. `cattle-ai-frontend` (The React Web App)

> **IMPORTANT:** Do NOT include the `venv` folder (inside the backend) or the `node_modules` folder (inside the frontend) in your zip file. They are massive and OS-dependent. Your friend will generate their own on their computer.

---

## 🛠️ Step 1: Setting up the Backend (`all-in-one-backend`)

The backend is a Flask API powered by PyTorch, TensorFlow, and OpenCV.

**Prerequisites:** Your friend must have Python 3.9+ installed on their computer.

1. Open a terminal and navigate into the backend folder:
   ```bash
   cd all-in-one-backend
   ```

2. Create a fresh virtual environment:
   ```bash
   # On macOS/Linux:
   python3 -m venv venv
   source venv/bin/activate
   
   # On Windows:
   python -m venv venv
   venv\Scripts\activate
   ```

3. Install all the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
   *(Note: This might take a few minutes as it downloads large AI models like PyTorch and TensorFlow).*

4. Run the server:
   ```bash
   python3 app.py
   ```
   The backend is now successfully running on **`http://localhost:5001`**.

---

## 💻 Step 2: Setting up the Frontend (`cattle-ai-frontend`)

The frontend is a single-page React application powered by Vite.

**Prerequisites:** Your friend must have [Node.js](https://nodejs.org/) installed on their computer.

1. Open a **new, separate terminal window** and navigate to the frontend folder:
   ```bash
   cd cattle-ai-frontend
   ```

2. Install the necessary JavaScript packages:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend is now successfully running, usually on **`http://localhost:5173`** (Check the terminal output for the exact local link).

---

## ✅ Ready to Go!
That's it! As long as the backend terminal is running in the background, you can use the web interface to log in, diagnose diseases, view IoT anomalies, and calculate lesion severity!
