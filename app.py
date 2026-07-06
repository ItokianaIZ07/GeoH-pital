from flask import Flask, jsonify, render_template, request
from core.controller.hopital import HopitalController

app = Flask(__name__)

@app.route("/", methods=["GET"])
def index():
    return render_template("index.html")

@app.route("/getHospital", methods=["POST"])
def getNearestHospital():
    data = request.get_json()
    
    if not data:
        return jsonify({"error": "Aucune donnée reçue"}), 400
        
    longitude = data.get('longitude')
    latitude = data.get('latitude')
    
    if longitude is None or latitude is None:
        return jsonify({"error": "Coordonnées manquantes (longitude ou latitude)"}), 400
    
    hopitalController = HopitalController()

    hospitalCoordonnee = hopitalController.findNearestHospitalByCoord(longitude, latitude)
    listHospitalCoordonnee = hopitalController.findHospitalAroundByCoord(longitude, latitude, 5000)

    return jsonify({
        "nearest_hospital": hospitalCoordonnee,
        "hospitals_around": listHospitalCoordonnee
    })

if __name__ == "__main__":
    app.run()