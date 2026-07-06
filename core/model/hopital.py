from core.db.Database import dbConnect

class Hopital:
    def __init__(self):
        self.db = dbConnect()
    def findNearestHospitalByCoord(self, longitude, latitude):
        sql = """
            SELECT                               
                id,                                 
                name,                                
                ST_Y(geom::geometry) as latitude,   
                ST_X(geom::geometry) as longitude,  
                ST_Distance(                        
                    geom,                           
                    ST_SetSRID(                     
                        ST_MakePoint(%s,%s),        
                        4326                        
                    )::geography                    
                ) as distance                       
            FROM hopital                            
            ORDER BY distance                       
            LIMIT 1;
        """

        cursor = self.db.cursor()
    
        result = cursor.execute(sql, (longitude, latitude)).fetchone()
        cursor.close()
        
        return result
    
    def findHospitalAroundByCoord(self, longitude, latitude, radius):
        sql = """
            SELECT                               
                id,                                 
                name,                                
                ST_Y(geom::geometry) as latitude,   
                ST_X(geom::geometry) as longitude    
            FROM hopital                            
            WHERE ST_Distance(                        
                    geom,                           
                    ST_SetSRID(                     
                        ST_MakePoint(%s,%s),        
                        4326                        
                    )::geography                    
                ) <= %s
        """

        cursor = self.db.cursor()
    
        result = cursor.execute(sql, (longitude, latitude, radius)).fetchall()
        cursor.close()
        
        return result