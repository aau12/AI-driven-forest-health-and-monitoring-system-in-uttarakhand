# Real-Time Forest Health Monitoring Setup

## 🚀 Quick Start (3 Steps)

### Step 1: Install Frontend Dependencies
```bash
npm install
```

### Step 2: Install Python Backend Dependencies
```bash
pip install -r requirements.txt
```

### Step 3: Run Both Servers

**Terminal 1 - Start Backend:**
```bash
python backend.py
```
You should see: `🚀 Server running on http://localhost:5000`

**Terminal 2 - Start Frontend:**
```bash
npm run dev
```
You should see: `Local: http://localhost:3000`

---

## ✅ What You'll See

1. **Live ML Data Indicator** - Green pulsing icon in dashboard header showing real-time connection
2. **ML Predicted Health Card** - First metric card updates every 10 seconds with live predictions
3. **Real-time Status** - Shows "Good", "Moderate", or "Excellent" based on ML model

---

## 📁 Files Added (Only 3!)

1. `backend.py` - Flask-SocketIO server with your ML model
2. `src/hooks/useForestSocket.ts` - WebSocket hook for React
3. `requirements.txt` - Python dependencies

---

## 🔧 How It Works

```
Python Backend (Port 5000)
  ↓ Trains LSTM Model
  ↓ Generates predictions every 10s
  ↓ Pushes via WebSocket
  ↓
React Frontend (Port 3000)
  ↓ Receives live updates
  ↓ Updates dashboard automatically
```

---

## 🎯 What Changed in Original Code

**Only 1 file modified:** `src/components/DashboardScreen.tsx`

**Changes:**
- Added 1 import line
- Added 1 hook call
- Added live indicator in header
- Changed first metric card to show real-time ML data

Everything else unchanged!

---

## 🐛 Troubleshooting

**Backend won't start?**
- Make sure Python 3.8+ installed
- Run: `pip install --upgrade pip`
- Then: `pip install -r requirements.txt`

**Frontend shows "Connecting..."?**
- Make sure backend is running first
- Check backend shows "Client connected" message
- Verify port 5000 is not blocked

**Real-time not updating?**
- Open browser console (F12)
- Look for "📡 Received update" messages
- Check Network tab for WebSocket connection

---

## 📊 Next Steps (Optional)

Want to use real satellite data instead of simulated?
1. Add your satellite API key in `backend.py`
2. Replace the `simulate_real_time_monitoring()` function
3. Connect to actual forestry database

---

## 💡 Pro Tips

- Backend runs on CPU, no GPU needed
- Model retrains on each restart
- Add your `combined.json` file to use real data
- WebSocket uses minimal bandwidth (~1KB per update)
