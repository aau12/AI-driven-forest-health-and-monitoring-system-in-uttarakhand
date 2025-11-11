"/////""
Real-time Forest Health Monitoring Backend - Uttarakhand Forestry
Flask-SocketIO server with LSTM deep learning predictions

MODEL:
- LSTM (Long Short-Term Memory) neural network for time-series prediction
- Predicts vegetation density based on sequential forest data
- Uses TensorFlow/Keras for deep learning

DATA FILE:
- Place your 'combined.json' file in the same directory as this backend.py
- The file should contain time-series Uttarakhand forestry data with fields like:
  * total_geographical_area_hectares
  * waste_land or degradation fields
  * Other forestry metrics over time
- If combined.json is not found, generates synthetic time-series sample data (24 months)
"""
from flask import Flask, jsonify, send_file
from flask_socketio import SocketIO, emit
from flask_cors import CORS
import numpy as np
import pandas as pd
import json
import os
import time
import warnings
from threading import Thread
from pathlib import Path
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.callbacks import EarlyStopping

# Suppress TensorFlow warnings
warnings.filterwarnings('ignore')
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Global variables
model = None
scaler_X = None
scaler_y = None
sequence_length = 3  # Use last 3 time steps for prediction
latest_prediction = {"density": 0.67, "status": "Good", "timestamp": time.time()}
lstm_report_data = None  # Store LSTM report data

def create_sequences(data, seq_length):
    """Create sequences for LSTM input"""
    X, y = [], []
    for i in range(len(data) - seq_length):
        X.append(data[i:i+seq_length, :-1])  # All features except target
        y.append(data[i+seq_length, -1])      # Target (density)
    return np.array(X), np.array(y)

def load_and_train_model():
    """Load data and train LSTM model for time-series prediction"""
    global model, scaler_X, scaler_y, sequence_length
    
    try:
        # Try to load combined.json from Uttarakhand data
        DATA_PATH = r"combined.json"
        
        if os.path.exists(DATA_PATH):
            print(f"[INFO] Loading Uttarakhand forestry data from {DATA_PATH}")
            with open(DATA_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            
            # Process data exactly like notebook
            rows = []
            for k, v in (data.items() if isinstance(data, dict) else enumerate(data)):
                if isinstance(v, dict):
                    rec = {kk: v[kk] for kk in v if isinstance(v[kk], (int, float, str))}
                    rec["title"] = str(v.get("report_title") or v.get("document_title") or k)
                    rows.append(rec)
            df = pd.DataFrame(rows)
            
            # Clean data
            def safe_float(x):
                try:
                    s = str(x).lower().replace(",", "").replace("%", "").strip()
                    for w in ["hectares", "sqkm", "sq.km", "area", "ha", "km2"]:
                        s = s.replace(w, "")
                    return float(s)
                except:
                    return np.nan
            
            for col in df.columns:
                df[col] = df[col].apply(safe_float)
            
            # Calculate vegetation density
            def vegetation_density(row):
                tot, waste = None, None
                for col in row.index:
                    cname = col.lower()
                    val = row[col]
                    if pd.isna(val): 
                        continue
                    if ("total" in cname and "area" in cname) or ("geo" in cname and "area" in cname):
                        tot = val
                    if "waste" in cname or "degrad" in cname:
                        waste = val
                if tot and waste and tot > 0:
                    return max(0, 1 - waste / tot)
                return np.nan
            
            df["density"] = df.apply(vegetation_density, axis=1)
            df = df.dropna(subset=["density"])
            print(f"[INFO] Loaded {len(df)} Uttarakhand forest records")
            
        else:
            # Use Uttarakhand time-series sample data (simulated monthly data)
            print("[INFO] combined.json not found, creating Uttarakhand time-series sample data")
            # Simulate 24 months of data for LSTM training
            months = 24
            sample_data = []
            base_area = 25000
            base_waste = 2800
            
            for i in range(months):
                # Add seasonal variation
                seasonal_factor = 1 + 0.1 * np.sin(2 * np.pi * i / 12)
                area = base_area + np.random.randint(-2000, 2000)
                waste = base_waste * seasonal_factor + np.random.randint(-300, 300)
                sample_data.append({
                    "month": i + 1,
                    "total_geographical_area_hectares": area,
                    "waste_land": waste,
                    "density": 1 - (waste / area)
                })
            
            df = pd.DataFrame(sample_data)
            print(f"[INFO] Created {len(df)} months of time-series data")
        
        # Prepare features
        num_df = df.select_dtypes(include=[float, int])
        if "density" in num_df.columns:
            # Ensure density is the last column
            cols = [c for c in num_df.columns if c != "density"] + ["density"]
            data = num_df[cols].values
        else:
            raise ValueError("No density column found")
        
        # Scale features and target separately
        from sklearn.preprocessing import MinMaxScaler
        scaler_X = MinMaxScaler()
        scaler_y = MinMaxScaler()
        
        # Scale all features
        data_scaled = data.copy()
        data_scaled[:, :-1] = scaler_X.fit_transform(data[:, :-1])
        data_scaled[:, -1:] = scaler_y.fit_transform(data[:, -1:].reshape(-1, 1))
        
        # Create sequences for LSTM
        X_seq, y_seq = create_sequences(data_scaled, sequence_length)
        
        if len(X_seq) < 5:
            print("[WARNING] Not enough data for sequences, using simplified model")
            sequence_length = min(2, len(data) - 1)
            X_seq, y_seq = create_sequences(data_scaled, sequence_length)
        
        # Split data for validation (similar to notebook approach)
        from sklearn.model_selection import train_test_split
        X_train, X_test, y_train, y_test = train_test_split(X_seq, y_seq, test_size=0.2, random_state=42)
        
        print(f"[INFO] Created {len(X_seq)} sequences with length {sequence_length}")
        print(f"[INFO] Input shape: {X_seq.shape}, Output shape: {y_seq.shape}")
        
        # Build enhanced LSTM model (inspired by LSTMF.ipynb)
        model = Sequential([
            LSTM(64, activation='relu', return_sequences=True, input_shape=(X_seq.shape[1], X_seq.shape[2])),
            Dropout(0.2),
            LSTM(32, activation='relu'),
            Dropout(0.2),
            Dense(16, activation='relu'),
            Dense(1)  # Output: predicted density
        ])
        
        # Save model architecture info for reports
        model_info = {
            "layers": len(model.layers),
            "total_params": model.count_params(),
            "input_shape": (X_seq.shape[1], X_seq.shape[2]),
            "output_shape": 1
        }
        print(f"[INFO] Model Architecture: {model_info}")
        
        model.compile(optimizer='adam', loss='mse', metrics=['mae'])
        
        print("[INFO] Training LSTM model...")
        
        # Train with early stopping
        early_stop = EarlyStopping(monitor='loss', patience=10, restore_best_weights=True)
        
        history = model.fit(
            X_train, y_train,
            epochs=50,
            batch_size=4,
            verbose=0,
            validation_data=(X_test, y_test),
            callbacks=[early_stop]
        )
        
        final_loss = history.history['loss'][-1]
        final_mae = history.history['mae'][-1]
        val_loss = history.history['val_loss'][-1] if 'val_loss' in history.history else final_loss
        
        print(f"[OK] LSTM Model trained successfully")
        print(f"[INFO] Final Loss: {final_loss:.4f}, MAE: {final_mae:.4f}, Val Loss: {val_loss:.4f}")
        
        # Generate performance report
        report = generate_lstm_report(model, X_test, y_test, scaler_y)
        if report:
            print(f"[INFO] Model Performance Report: MAE={report['performance']['mae']}, RMSE={report['performance']['rmse']}")
        
        return True
        
    except Exception as e:
        print(f"[ERROR] Model training failed: {e}")
        import traceback
        traceback.print_exc()
        return False

def get_health_status(density):
    """Convert density to health status"""
    density_percent = density * 100
    if density_percent >= 80:
        return "Excellent"
    elif density_percent >= 60:
        return "Good"
    elif density_percent >= 40:
        return "Moderate"
    else:
        return "Poor"

def generate_lstm_report(model, X_test, y_test, scaler_y):
    """Generate LSTM performance report similar to notebook functionality"""
    try:
        if model is None or len(X_test) == 0:
            return None
            
        # Make predictions
        predictions = model.predict(X_test, verbose=0)
        
        # Inverse transform if scaler available
        if scaler_y:
            y_test_orig = scaler_y.inverse_transform(y_test.reshape(-1, 1)).flatten()
            pred_orig = scaler_y.inverse_transform(predictions).flatten()
        else:
            y_test_orig = y_test
            pred_orig = predictions.flatten()
        
        # Calculate metrics
        from sklearn.metrics import mean_absolute_error, mean_squared_error
        mae = mean_absolute_error(y_test_orig, pred_orig)
        rmse = np.sqrt(mean_squared_error(y_test_orig, pred_orig))
        
        # Create report data
        report_data = {
            "performance": {
                "mae": round(mae, 4),
                "rmse": round(rmse, 4),
                "samples": len(y_test_orig)
            },
            "predictions": {
                "actual": y_test_orig.tolist()[:10],  # First 10 samples
                "predicted": pred_orig.tolist()[:10],
                "accuracy_percent": round(max(0, 100 - (mae * 100)), 2)
            }
        }
        
        print(f"[INFO] LSTM Report Generated - MAE: {mae:.4f}, RMSE: {rmse:.4f}")
        return report_data
        
    except Exception as e:
        print(f"[ERROR] Failed to generate LSTM report: {e}")
        return None

def simulate_real_time_monitoring():
    """Simulate real-time forest monitoring and predictions for Uttarakhand"""
    global latest_prediction
    
    # Generate stable prediction once
    if model and scaler:
        # Use fixed Uttarakhand average values for stable prediction
        avg_area = 25000  # Average district area
        avg_waste = 2800  # Average degraded land
        
        num_features = scaler.n_features_in_
        if num_features == 2:
            input_data = np.array([[avg_area, avg_waste]])
        else:
            input_data = np.zeros((1, num_features))
            input_data[0, 0] = avg_area
            input_data[0, 1] = avg_waste
        
        input_scaled = scaler.transform(input_data)
        predicted_density = model.predict(input_scaled)[0]
        
        # Store stable prediction
        latest_prediction = {
            "density": round(float(predicted_density), 4),
            "density_percent": round(predicted_density * 100, 2),
            "status": get_health_status(predicted_density),
            "area": int(avg_area),
            "degraded": int(avg_waste),
            "timestamp": time.time(),
            "ndvi": round(0.5 + predicted_density * 0.3, 2)
        }
        print(f"[INFO] Stable ML Prediction: {predicted_density:.2%} - {latest_prediction['status']}")
        
        # Load LSTM report data if available
        try:
            excel_path = Path('LSTM_Forest_Report.xls')
            if excel_path.exists():
                global lstm_report_data
                df = pd.read_excel(excel_path)
                lstm_report_data = {
                    "columns": df.columns.tolist(),
                    "data": df.to_dict('records'),
                    "summary": {
                        "total_records": len(df),
                        "avg_values": df.select_dtypes(include=[np.number]).mean().to_dict()
                    }
                }
                print(f"[INFO] LSTM report data loaded: {len(df)} records")
        except Exception as e:
            print(f"[WARNING] Could not load LSTM report data: {e}")
    
    # Keep connection alive - prediction is stable and won't change
    # In production, this loop would check for new satellite data
    while True:
        try:
            # Sleep for a long time - only wake up if there's actual new data
            # This prevents the prediction from changing unnecessarily
            time.sleep(300)  # Check every 5 minutes (not every 10 seconds)
            
            # In production: fetch new satellite data here
            # For now, keep the same stable prediction
            
        except Exception as e:
            print(f"[ERROR] Monitoring error: {e}")
            time.sleep(60)

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "running", "model_loaded": model is not None})

@app.route('/api/latest')
def get_latest():
    """Get latest prediction without WebSocket"""
    return jsonify(latest_prediction)

@app.route('/api/lstm-report-image')
def get_lstm_report_image():
    """Serve LSTM forest report image"""
    try:
        image_path = Path('LSTM_Forest_Report (1).png')
        if image_path.exists():
            return send_file(image_path, mimetype='image/png')
        else:
            return jsonify({"error": "LSTM report image not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/lstm-report-data')
def get_lstm_report_data():
    """Get LSTM report data from Excel file as JSON"""
    global lstm_report_data
    try:
        if lstm_report_data is None:
            # Load Excel data
            excel_path = Path('LSTM_Forest_Report.xls')
            if excel_path.exists():
                df = pd.read_excel(excel_path)
                lstm_report_data = {
                    "columns": df.columns.tolist(),
                    "data": df.to_dict('records'),
                    "summary": {
                        "total_records": len(df),
                        "avg_values": df.select_dtypes(include=[np.number]).mean().to_dict()
                    }
                }
            else:
                return jsonify({"error": "LSTM report Excel file not found"}), 404
        
        return jsonify(lstm_report_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/lstm-analysis')
def get_lstm_analysis():
    """Get comprehensive LSTM analysis combining model predictions and report data"""
    try:
        analysis = {
            "current_prediction": latest_prediction,
            "model_info": {
                "model_loaded": model is not None,
                "sequence_length": sequence_length,
                "features_used": scaler_X.n_features_in_ if scaler_X else 0
            },
            "report_available": {
                "image": Path('LSTM_Forest_Report (1).png').exists(),
                "excel": Path('LSTM_Forest_Report.xls').exists(),
                "notebook": Path('LSTMF.ipynb').exists()
            },
            "endpoints": {
                "image": "/api/lstm-report-image",
                "data": "/api/lstm-report-data",
                "analysis": "/api/lstm-analysis"
            }
        }
        return jsonify(analysis)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('[CONNECT] Client connected')
    # Send latest data immediately
    emit('forest_update', latest_prediction)

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('[DISCONNECT] Client disconnected')

@socketio.on('request_update')
def handle_request():
    """Handle manual update request"""
    emit('forest_update', latest_prediction)

if __name__ == '__main__':
    print("*** Starting Forest Health Monitoring Backend...")
    
    # Load and train model
    if load_and_train_model():
        # Start real-time monitoring in background
        monitor_thread = Thread(target=simulate_real_time_monitoring, daemon=True)
        monitor_thread.start()
        
        print("*** Server running on http://localhost:5000")
        print("*** WebSocket available for real-time updates")
        
        # Start Flask-SocketIO server
        socketio.run(app, host='0.0.0.0', port=5000, debug=False)
    else:
        print("Failed to start server - model training error")
