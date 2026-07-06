class Utils:
    @staticmethod
    def getDataFromWeb():
        import requests
        
        query = """
        [out:json];

        area["ISO3166-1"="MG"][admin_level=2]->.madagascar;

        (
        node["amenity"="hospital"](area.madagascar);
        way["amenity"="hospital"](area.madagascar);
        relation["amenity"="hospital"](area.madagascar);
        );

        out center;
        """

        response = requests.post(
            "https://overpass-api.de/api/interpreter",
            data=query
        )

        data = response.json()

        print(f"Nombre d'hôpitaux : {len(data['elements'])}")