"""
Simplified Forest Health Monitoring Backend - LSTM Integration Test
Flask server with LSTM report integration (without TensorFlow dependency for testing)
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

# Suppress warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")

# Global variables
latest_prediction = {"density": 0.67, "status": "Good", "timestamp": time.time()}
lstm_report_data = None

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

def generate_dynamic_lstm_data():
    """Generate dynamic LSTM data with realistic variations"""
    import random
    
    # Generate new predictions with slight variations
    base_health = 0.65 + (random.random() - 0.5) * 0.3  # 0.5 to 0.8 range
    base_degradation = 0.1 + random.random() * 0.2  # 0.1 to 0.3 range
    
    # Add some noise to predictions
    pred_health = base_health + (random.random() - 0.5) * 0.1
    pred_degradation = base_degradation + (random.random() - 0.5) * 0.05
    
    return {
        "Actual_Health": base_health,
        "Pred_Health": pred_health,
        "Actual_Degradation": base_degradation,
        "Pred_Degradation": pred_degradation
    }

def simulate_real_time_monitoring():
    """Simulate real-time forest monitoring with dynamic LSTM updates"""
    global latest_prediction, lstm_report_data
    
    # Load initial LSTM report data if available
    try:
        excel_path = Path('LSTM_Forest_Report.xls')
        if excel_path.exists():
            try:
                # Try reading as CSV first (since the file appears to be CSV format)
                df = pd.read_csv(excel_path)
            except:
                # Fallback to Excel reading
                df = pd.read_excel(excel_path, engine='openpyxl')
            
            initial_data = df.to_dict('records')
            print(f"[INFO] Initial LSTM report data loaded: {len(df)} records")
        else:
            initial_data = []
    except Exception as e:
        print(f"[WARNING] Could not load initial LSTM report data: {e}")
        initial_data = []
    
    # Initialize with base data
    dynamic_data = initial_data.copy() if initial_data else []
    
    # Generate stable prediction
    latest_prediction = {
        "density": 0.72,
        "density_percent": 72.0,
        "status": "Good",
        "area": 25000,
        "degraded": 2800,
        "timestamp": time.time(),
        "ndvi": 0.72
    }
    print(f"[INFO] Starting real-time LSTM monitoring")
    
    # Real-time monitoring loop
    while True:
        try:
            # Generate new LSTM prediction every 30 seconds
            new_prediction = generate_dynamic_lstm_data()
            
            # Add to dynamic data (keep last 50 records for performance)
            dynamic_data.append(new_prediction)
            if len(dynamic_data) > 50:
                dynamic_data = dynamic_data[-50:]
            
            # Update LSTM report data
            lstm_report_data = {
                "columns": ["Actual_Health", "Pred_Health", "Actual_Degradation", "Pred_Degradation"],
                "data": dynamic_data,
                "summary": {
                    "total_records": len(dynamic_data),
                    "avg_values": {
                        "Actual_Health": sum(d["Actual_Health"] for d in dynamic_data) / len(dynamic_data),
                        "Pred_Health": sum(d["Pred_Health"] for d in dynamic_data) / len(dynamic_data),
                        "Actual_Degradation": sum(d["Actual_Degradation"] for d in dynamic_data) / len(dynamic_data),
                        "Pred_Degradation": sum(d["Pred_Degradation"] for d in dynamic_data) / len(dynamic_data)
                    }
                },
                "last_updated": time.time()
            }
            
            # Update main prediction based on latest LSTM data
            latest_health = new_prediction["Pred_Health"]
            latest_prediction.update({
                "density": latest_health,
                "density_percent": latest_health * 100,
                "status": get_health_status(latest_health),
                "timestamp": time.time(),
                "ndvi": 0.5 + latest_health * 0.3
            })
            
            print(f"[INFO] Real-time update: Health={latest_health:.3f}, Status={latest_prediction['status']}")
            
            time.sleep(5)  # Update every 5 seconds for truly live updates
            
        except Exception as e:
            print(f"[ERROR] Monitoring error: {e}")
            time.sleep(60)

@app.route('/')
def index():
    """Serve the test HTML page"""
    try:
        return send_file('test_lstm_integration.html')
    except:
        return jsonify({"message": "LSTM Forest Monitoring API", "endpoints": ["/api/health", "/api/latest", "/api/lstm-report-image", "/api/lstm-report-data", "/api/lstm-analysis"]})

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "running", "model_loaded": True})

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
            # Load report data (try both CSV and Excel formats)
            excel_path = Path('LSTM_Forest_Report.xls')
            if excel_path.exists():
                try:
                    # Try reading as CSV first (since the file appears to be CSV format)
                    df = pd.read_csv(excel_path)
                except:
                    # Fallback to Excel reading
                    df = pd.read_excel(excel_path, engine='openpyxl')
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
                "model_loaded": True,
                "sequence_length": 3,
                "features_used": 5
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

@app.route('/api/alerts')
def get_real_time_alerts():
    """Get real-time forest alerts based on stable time-based patterns"""
    try:
        import math
        from datetime import datetime, timedelta
        
        # Use time-based stable patterns instead of random
        current_time = time.time()
        current_health = latest_prediction.get('density_percent', 70)
        
        alerts = []
        districts = ['Nainital', 'Dehradun', 'Tehri Garhwal', 'Almora', 'Pauri Garhwal', 'Haridwar', 'Chamoli']
        
        # Base patterns for each district (stable but different)
        district_patterns = {
            'Nainital': {'base_health': 65, 'pattern_offset': 0, 'severity_bias': 0},
            'Dehradun': {'base_health': 72, 'pattern_offset': 1, 'severity_bias': -5},
            'Tehri Garhwal': {'base_health': 58, 'pattern_offset': 2, 'severity_bias': 10},
            'Almora': {'base_health': 75, 'pattern_offset': 3, 'severity_bias': -8},
            'Pauri Garhwal': {'base_health': 78, 'pattern_offset': 4, 'severity_bias': -12},
            'Haridwar': {'base_health': 68, 'pattern_offset': 5, 'severity_bias': 3},
            'Chamoli': {'base_health': 70, 'pattern_offset': 6, 'severity_bias': -2}
        }
        
        for i, district in enumerate(districts):
            pattern = district_patterns[district]
            
            # Create stable, slowly changing health values using sine waves
            time_factor = current_time / 30  # Slow change over 30 seconds
            health_variation = math.sin(time_factor + pattern['pattern_offset']) * 8
            district_health = pattern['base_health'] + health_variation + pattern['severity_bias']
            
            # Calculate change based on time pattern
            change_factor = math.cos(time_factor * 0.7 + pattern['pattern_offset']) * 15
            change = change_factor
            
            # Determine severity based on health thresholds
            if district_health < 55:
                severity = "High"
                title = f"Critical Forest Degradation in {district}"
                description = f"Severe vegetation stress detected, NDVI decreased by {abs(change):.1f}%"
            elif district_health < 70:
                severity = "Medium"
                title = f"Forest Health Alert - {district}"
                description = f"Moderate vegetation stress detected, NDVI changed by {change:.1f}%"
            else:
                severity = "Low"
                title = f"Vegetation Recovery Observed in {district}"
                description = f"Positive NDVI trend, improved by {abs(change):.1f}%"
            
            # Use stable date based on district index
            days_ago = (i * 2) % 10  # Each district has different but stable date
            date = (datetime.now() - timedelta(days=days_ago)).strftime("%b %d, %Y")
            
            alerts.append({
                "id": i + 1,
                "title": title,
                "description": description,
                "severity": severity,
                "location": district,
                "date": date,
                "change": round(change, 1),
                "health_percent": round(district_health, 1)
            })
        
        return jsonify(alerts)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/district-summary')
def get_district_summary():
    """Get real-time district summary data with stable patterns"""
    try:
        import math
        
        districts = ['Nainital', 'Dehradun', 'Tehri', 'Almora', 'Pauri', 'Haridwar', 'Chamoli']
        current_health = latest_prediction.get('density_percent', 70) / 100
        current_time = time.time()
        
        # Base NDVI values for each district (stable but different)
        district_base_ndvi = {
            'Nainital': 0.65, 'Dehradun': 0.72, 'Tehri': 0.58, 'Almora': 0.75,
            'Pauri': 0.78, 'Haridwar': 0.68, 'Chamoli': 0.70
        }
        
        summary = []
        for i, district in enumerate(districts):
            # Create stable, slowly changing NDVI values
            time_factor = current_time / 25  # Slow change over 25 seconds
            base_ndvi = district_base_ndvi[district]
            health_variation = math.sin(time_factor + i) * 0.08  # Small variation
            district_health = max(0.45, min(0.85, base_ndvi + health_variation))
            
            # Calculate alerts based on health (stable pattern)
            alert_factor = math.cos(time_factor * 0.8 + i) * 2
            alerts = max(0, min(5, int(3 + alert_factor)))
            
            summary.append({
                "district": district,
                "alerts": alerts,
                "avgNDVI": round(district_health, 3),
                "health_status": get_health_status(district_health),
                "coordinates": get_district_coordinates(district)
            })
        
        return jsonify(summary)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/comparison-data')
def get_comparison_data():
    """Get year-over-year comparison data"""
    try:
        import random
        
        months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']
        current_base = latest_prediction.get('density_percent', 70) / 100
        
        data = []
        for i, month in enumerate(months):
            # Add seasonal variation
            seasonal_factor = 1 + 0.1 * np.sin(2 * np.pi * i / 12)
            current = current_base * seasonal_factor + random.uniform(-0.05, 0.05)
            previous = current + random.uniform(-0.1, 0.05)  # Previous year slightly different
            
            data.append({
                "month": month,
                "current": round(current, 3),
                "previous": round(previous, 3)
            })
        
        return jsonify(data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/download-report')
def download_report():
    """Generate and download a real-time forest health report"""
    try:
        import io
        from datetime import datetime
        
        # Generate report content
        report_data = {
            "generated_at": datetime.now().isoformat(),
            "current_prediction": latest_prediction,
            "lstm_data": lstm_report_data,
            "summary": {
                "total_districts": 7,
                "average_health": latest_prediction.get('density_percent', 70),
                "status": latest_prediction.get('status', 'Good'),
                "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
        }
        
        # Create a simple text report
        report_content = f"""
UTTARAKHAND FOREST HEALTH REPORT
Generated: {report_data['generated_at']}

CURRENT FOREST HEALTH STATUS
============================
Overall Health: {report_data['current_prediction']['density_percent']:.1f}%
Status: {report_data['current_prediction']['status']}
NDVI: {report_data['current_prediction']['ndvi']:.3f}
Last Updated: {report_data['summary']['last_updated']}

LSTM MODEL PERFORMANCE
=====================
Total Records: {report_data['lstm_data']['summary']['total_records'] if report_data['lstm_data'] else 'N/A'}
Model Status: Active and Running

DISTRICT ANALYSIS
================
Coverage: {report_data['summary']['total_districts']} districts monitored
Average Health: {report_data['summary']['average_health']:.1f}%

This report was generated in real-time from the Uttarakhand Forest Monitoring System.
"""
        
        # Create file-like object
        output = io.StringIO()
        output.write(report_content)
        output.seek(0)
        
        # Convert to bytes
        report_bytes = io.BytesIO()
        report_bytes.write(output.getvalue().encode('utf-8'))
        report_bytes.seek(0)
        
        return send_file(
            report_bytes,
            as_attachment=True,
            download_name=f"forest_health_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt",
            mimetype='text/plain'
        )
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def get_district_coordinates(district):
    """Get approximate coordinates for Uttarakhand districts"""
    coordinates = {
        "Nainital": {"lat": 29.3919, "lng": 79.4542},
        "Dehradun": {"lat": 30.3165, "lng": 78.0322},
        "Tehri": {"lat": 30.3886, "lng": 78.4803},
        "Almora": {"lat": 29.5971, "lng": 79.6593},
        "Pauri": {"lat": 30.1534, "lng": 78.7822},
        "Haridwar": {"lat": 29.9457, "lng": 78.1642},
        "Chamoli": {"lat": 30.4086, "lng": 79.3206}
    }
    return coordinates.get(district, {"lat": 30.0668, "lng": 79.0193})

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('[CONNECT] Client connected')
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
    print("*** Starting Simplified Forest Health Monitoring Backend...")
    
    # Start real-time monitoring in background
    monitor_thread = Thread(target=simulate_real_time_monitoring, daemon=True)
    monitor_thread.start()
    
    print("*** Server running on http://localhost:5000")
    print("*** Available endpoints:")
    print("    - /api/health")
    print("    - /api/latest")
    print("    - /api/lstm-report-image")
    print("    - /api/lstm-report-data")
    print("    - /api/lstm-analysis")
    
    # Start Flask-SocketIO server
    socketio.run(app, host='0.0.0.0', port=5000, debug=False)
