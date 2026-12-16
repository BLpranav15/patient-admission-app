GENDERS = ["Male", "Female", "Other"]

WARDS = [
    "General Ward",
    "ICU",
    "Emergency",
    "Maternity",
    "Pediatric",
    "Orthopedic",
]

DEPARTMENTS = [
    "General Medicine",
    "Cardiology",
    "Neurology",
    "Orthopedics",
    "Pediatrics",
    "Gynecology",
]

DOCTORS = [
    "Dr. Anil Sharma",
    "Dr. Priya Nair",
    "Dr. Rahul Verma",
    "Dr. Sneha Reddy",
    "Dr. Kiran Kumar",
    "Dr. Meera Iyer",
]

ADMITTED = "Admitted"
DISCHARGED = "Discharged"
STATUSES = [ADMITTED, DISCHARGED]


def as_choices(values):
    return [(value, value) for value in values]
