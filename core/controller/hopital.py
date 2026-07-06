from core.model.hopital import Hopital

class HopitalController:
    def __init__(self):
        self.model = Hopital()

    def findNearestHospitalByCoord(self, longitude, latitude):
        hospitalInfo =  self.model.findNearestHospitalByCoord(longitude, latitude)
        return {"nom":hospitalInfo[1], "latitude":hospitalInfo[2], "longitude":hospitalInfo[3]}

    def findHospitalAroundByCoord(self, longitude, latitude, radius):
        hospitalList = self.model.findHospitalAroundByCoord(longitude, latitude, radius)
        return [{"nom":hospital[1], "latitude":hospital[2], "longitude":hospital[3]} for hospital in hospitalList]
    