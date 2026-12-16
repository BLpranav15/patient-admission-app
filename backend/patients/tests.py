from datetime import timedelta

from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Patient

URL = "/api/patients/"


def payload(**overrides):
    data = {
        "name": "Ravi Kumar",
        "age": 45,
        "gender": "Male",
        "ward": "ICU",
        "department": "Cardiology",
        "doctor": "Dr. Priya Nair",
        "admission_date": str(timezone.localdate()),
    }
    data.update(overrides)
    return data


class PatientApiTests(APITestCase):
    def create(self, **overrides):
        return self.client.post(URL, payload(**overrides), format="json")

    def test_create_valid_patient(self):
        res = self.create()
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "Admitted")
        self.assertEqual(Patient.objects.count(), 1)

    def test_missing_fields_return_clear_errors(self):
        res = self.client.post(URL, {}, format="json")
        self.assertEqual(res.status_code, 400)
        for field in ["name", "age", "gender", "ward", "department", "doctor", "admission_date"]:
            self.assertIn(field, res.data)
        self.assertEqual(res.data["name"][0], "Name is required.")

    def test_name_letters_only(self):
        for bad in ["Ravi123", "R@vi", "   ", "12"]:
            res = self.create(name=bad)
            self.assertEqual(res.status_code, 400, bad)
            self.assertIn("name", res.data)
        self.assertEqual(self.create(name="  Ravi   Kumar ").data["name"], "Ravi Kumar")

    def test_age_range(self):
        for bad in [-1, 121, "abc", 12.5]:
            self.assertEqual(self.create(age=bad).status_code, 400, bad)
        self.assertEqual(self.create(age=0).status_code, 201)
        self.assertEqual(self.create(age=120).status_code, 201)

    def test_invalid_choices(self):
        for field in ["gender", "ward", "department", "doctor"]:
            res = self.create(**{field: "Nope"})
            self.assertEqual(res.status_code, 400, field)
            self.assertIn(field, res.data)

    def test_future_date_rejected(self):
        tomorrow = timezone.localdate() + timedelta(days=1)
        res = self.create(admission_date=str(tomorrow))
        self.assertEqual(res.status_code, 400)
        self.assertEqual(
            res.data["admission_date"][0], "Admission date cannot be in the future."
        )
        self.assertEqual(self.create(admission_date="not-a-date").status_code, 400)

    def test_search_and_filters(self):
        self.create(name="Asha Rao", ward="ICU", doctor="Dr. Priya Nair")
        self.create(name="Bharat Rao", ward="Maternity", department="Gynecology", doctor="Dr. Meera Iyer")
        self.assertEqual(len(self.client.get(URL).data), 2)
        self.assertEqual(len(self.client.get(URL, {"search": "asha"}).data), 1)
        self.assertEqual(len(self.client.get(URL, {"ward": "Maternity"}).data), 1)
        self.assertEqual(len(self.client.get(URL, {"department": "Cardiology"}).data), 1)
        self.assertEqual(len(self.client.get(URL, {"doctor": "Dr. Priya Nair"}).data), 1)
        both = self.client.get(URL, {"ward": "ICU", "search": "rao"})
        self.assertEqual(len(both.data), 1)
        self.assertEqual(self.client.get(URL, {"ward": "Moon"}).status_code, 400)

    def test_edit_put_and_patch(self):
        pid = self.create().data["id"]
        res = self.client.put(f"{URL}{pid}/", payload(name="Ravi Shankar"), format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["name"], "Ravi Shankar")
        res = self.client.patch(f"{URL}{pid}/", {"age": 200}, format="json")
        self.assertEqual(res.status_code, 400)

    def test_delete(self):
        pid = self.create().data["id"]
        self.assertEqual(self.client.delete(f"{URL}{pid}/").status_code, 204)
        self.assertEqual(self.client.get(f"{URL}{pid}/").status_code, 404)

    def test_discharge(self):
        pid = self.create().data["id"]
        res = self.client.patch(f"{URL}{pid}/discharge/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["status"], "Discharged")
        again = self.client.patch(f"{URL}{pid}/discharge/")
        self.assertEqual(again.status_code, 400)
        self.assertEqual(self.client.patch(f"{URL}9999/discharge/").status_code, 404)

    def test_options(self):
        res = self.client.get("/api/options/")
        self.assertEqual(res.status_code, 200)
        for key in ["genders", "wards", "departments", "doctors", "statuses"]:
            self.assertTrue(res.data[key])
