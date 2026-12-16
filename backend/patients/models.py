from django.db import models

from .constants import (
    ADMITTED,
    DEPARTMENTS,
    DOCTORS,
    GENDERS,
    STATUSES,
    WARDS,
    as_choices,
)


class Patient(models.Model):
    name = models.CharField(max_length=100)
    age = models.PositiveSmallIntegerField()
    gender = models.CharField(max_length=10, choices=as_choices(GENDERS))
    ward = models.CharField(max_length=30, choices=as_choices(WARDS))
    department = models.CharField(max_length=30, choices=as_choices(DEPARTMENTS))
    doctor = models.CharField(max_length=50, choices=as_choices(DOCTORS))
    admission_date = models.DateField()
    status = models.CharField(
        max_length=12, choices=as_choices(STATUSES), default=ADMITTED
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-admission_date", "-id"]

    def __str__(self):
        return f"{self.name} ({self.status})"
