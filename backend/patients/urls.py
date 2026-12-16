from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import OptionsView, PatientViewSet

router = SimpleRouter()
router.register("patients", PatientViewSet, basename="patient")

urlpatterns = [path("options/", OptionsView.as_view(), name="options")] + router.urls
