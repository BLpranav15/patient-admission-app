import re

from django.utils import timezone
from rest_framework import serializers

from .models import Patient

NAME_PATTERN = re.compile(r"^[A-Za-z]+( [A-Za-z]+)*$")


def choice_errors(label):
    message = f"{label} is required."
    return {
        "required": message,
        "blank": message,
        "null": message,
        "invalid_choice": f"Select a valid {label.lower()} from the list.",
    }


class PatientSerializer(serializers.ModelSerializer):
    name = serializers.CharField(
        max_length=100,
        error_messages={
            "required": "Name is required.",
            "blank": "Name is required.",
            "null": "Name is required.",
            "max_length": "Name must be 100 characters or fewer.",
        },
    )
    age = serializers.IntegerField(
        min_value=0,
        max_value=120,
        error_messages={
            "required": "Age is required.",
            "null": "Age is required.",
            "invalid": "Age must be a whole number.",
            "min_value": "Age must be between 0 and 120.",
            "max_value": "Age must be between 0 and 120.",
        },
    )
    admission_date = serializers.DateField(
        error_messages={
            "required": "Admission date is required.",
            "null": "Admission date is required.",
            "invalid": "Enter a valid date in YYYY-MM-DD format.",
        },
    )

    class Meta:
        model = Patient
        fields = [
            "id",
            "name",
            "age",
            "gender",
            "ward",
            "department",
            "doctor",
            "admission_date",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]
        extra_kwargs = {
            "gender": {"error_messages": choice_errors("Gender")},
            "ward": {"error_messages": choice_errors("Ward")},
            "department": {"error_messages": choice_errors("Department")},
            "doctor": {"error_messages": choice_errors("Doctor")},
            "status": {"error_messages": choice_errors("Status")},
        }

    def validate_name(self, value):
        value = " ".join(value.split())
        if not NAME_PATTERN.match(value):
            raise serializers.ValidationError("Name must contain letters only.")
        return value

    def validate_admission_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Admission date cannot be in the future."
            )
        return value
