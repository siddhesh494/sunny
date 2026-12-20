# Sunny

A cheerful personal to-do app for iPhone, built with React Native and Expo.

Tasks are stored in MongoDB. Finished one-time tasks older than 30 days are removed so the database stays light.

## What you can do

- Add a task with a title, description, and date. The date starts as today.
- Optionally pick a time.
- Optionally pick a time block such as Gym. Time blocks start unselected.
- Repeat a task every day, on weekdays, on chosen weekdays, or monthly.
- See one day at a time, or open the weekly table.
- Pick any date or week to see what you need to do.
- Jump back to today with the Today button.

## Environment keys

Create a `.env` file in the project root. The only required key is:

```bash
MONGODB_URI=your-mongodb-connection-string
```

Optional keys:

```bash
MONGODB_DB=sunny
PORT=4000
EXPO_PUBLIC_API_URL=
```

`MONGODB_URI` stays on the Mac. The iPhone never receives the MongoDB password. The app talks to a small local API, and that API talks to MongoDB.

## How to run this on your iPhone 13

You need two Terminal windows: one for MongoDB API, one for Expo.

### 1. Install the Expo Go app

On your iPhone, open the App Store and install **Expo Go**. Sign in with the same Expo account you use on the Mac.

### 2. Add your MongoDB key

Open `.env` and paste your connection string into `MONGODB_URI`.

### 3. Start the MongoDB API

```bash
cd "/Users/siddheshshinde/Desktop/My Projects/AI/to-do"
npm run server
```

Leave this window open.

### 4. Start Expo

In a second Terminal window:

```bash
cd "/Users/siddheshshinde/Desktop/My Projects/AI/to-do"
npx expo start
```

Scan the QR code with the iPhone Camera. The phone and Mac must be on the same Wi-Fi.

## Host the API on Render

MongoDB Atlas already stores the tasks. Render hosts the small API that talks to MongoDB, so the iPhone can use Sunny without your Mac running `npm run server`.

1. Put this project on GitHub. Do not upload `.env`.
2. In Atlas, open **Network Access** and allow `0.0.0.0/0` so Render can connect.
3. In Render, create a **Web Service** from that GitHub repo.
4. Use:
   - Build Command: `npm install`
   - Start Command: `npm run start:api`
   - Health Check Path: `/health`
5. Add these Render environment variables:
   - `MONGODB_URI` = your Atlas connection string
   - `MONGODB_DB` = `sunny`
6. After deploy, open `https://YOUR-SERVICE.onrender.com/health`. You should see `{"ok":true}`.
7. Put that Render URL in `.env`:

```bash
EXPO_PUBLIC_API_URL=https://YOUR-SERVICE.onrender.com
```

8. Restart Expo and reload the iPhone app.

The free Render plan can sleep when idle. The first request after sleep may take a little while.

## Useful Terminal keys while Expo is running

- `r` reload the app
- `Ctrl + C` stop the server

## Where the code lives

- `App.tsx` starts the app and switches between Today, Week, and You
- `src/screens/` the four screens
- `src/TaskContext.tsx` the in-memory task list
- `src/storage.ts` talks to the MongoDB API
- `server/index.js` saves and loads tasks in MongoDB
- `src/taskLogic.ts` repeating tasks and the 30-day cleanup
