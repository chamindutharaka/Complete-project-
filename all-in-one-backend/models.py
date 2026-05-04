from database import db
from datetime import datetime

class User(db.Document):
    username = db.StringField(unique=True, required=True)
    password = db.StringField(required=True)
    phone = db.StringField(unique=True)
    role = db.StringField(default="farmer")
    created_at = db.DateTimeField(default=datetime.utcnow)
    email = db.StringField()

    meta = {'collection': 'users'}

class Cattle(db.Document):
    # Device-monitoring fields used by the existing IoT routes.
    device_id = db.StringField(unique=True)
    name = db.StringField()

    # Dashboard herd-health fields.
    tag_id = db.StringField(unique=True, sparse=True)
    breed = db.StringField()
    weight = db.FloatField()
    temperature = db.FloatField()
    status = db.StringField(default="Healthy")
    prediction = db.StringField(default="Not Predicted")

    created_at = db.DateTimeField(default=datetime.utcnow)
    updated_at = db.DateTimeField()

    def save(self, *args, **kwargs):
        self.updated_at = datetime.utcnow()
        return super(Cattle, self).save(*args, **kwargs)

    meta = {'collection': 'cattle'}

class SensorReading(db.Document):
    temperature = db.FloatField(required=True)
    humidity = db.FloatField(required=True)
    heart_rate = db.FloatField()
    distance = db.FloatField()
    spo2 = db.FloatField()
    created_at = db.DateTimeField(default=datetime.utcnow)
    
    cattle = db.ReferenceField('Cattle', reverse_delete_rule=db.CASCADE)

    meta = {
        'collection': 'sensor_readings',
        'indexes': ['cattle', '-created_at']
    }

class Alert(db.Document):
    message = db.StringField(required=True)
    level = db.StringField(required=True) # warning, critical, DL_Anomaly
    created_at = db.DateTimeField(default=datetime.utcnow)
    
    cattle = db.ReferenceField('Cattle', reverse_delete_rule=db.CASCADE)

    meta = {
        'collection': 'alerts',
        'indexes': ['cattle', '-created_at']
    }

class DiagnosisLog(db.Document):
    device_id = db.StringField()
    prediction = db.StringField(required=True)
    confidence = db.FloatField()
    temperature = db.FloatField()
    humidity = db.FloatField()
    created_at = db.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'diagnosis_history',
        'indexes': ['-created_at', 'device_id']
    }

class CattleStaff(db.Document):
    cattle = db.ReferenceField('Cattle', required=True)
    user = db.ReferenceField('User', required=True)
    assigned_at = db.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'cattle_staff',
        'indexes': [('cattle', 'user')]
    }
