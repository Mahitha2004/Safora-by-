from flask import Flask, jsonify, request
from flask_cors import CORS
import datetime

app = Flask(__name__)
CORS(app)


# Global variable to store the last known reason
last_known_reason = "No reason has been sent yet."

@app.route("/api/message")
def get_message():
    """Sends the last reason that was received."""
    global last_known_reason
    return jsonify({"content": f"Last reason received: '{last_known_reason}'"})

@app.route("/api/location", methods=['POST'])
def receive_location():
    """Receives location data, reason, and accuracy, then stores the reason."""
    global last_known_reason
    data = request.get_json()

    if not data or 'latitude' not in data or 'longitude' not in data:
        return jsonify({"status": "error", "message": "Invalid data"}), 400

    latitude = data['latitude']
    longitude = data['longitude']
    reason = data.get('reason', 'Not provided').strip()
    accuracy = data.get('accuracy', 0)
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    if reason:
        last_known_reason = reason

    print(f"[{timestamp}] Received location: Lat={latitude}, Lon={longitude}, Accuracy={accuracy:.0f}m, Reason='{reason}'")
    
    return jsonify({"status": "success", "message": f"Location and reason '{reason}' received"})

if __name__ == "__main__":
    app.run(debug=True, port=5000)
