from django.http import JsonResponse
from django.urls import include, path


def health(request):
    return JsonResponse({"status": "ok", "service": "patient-admission-api"})


urlpatterns = [
    path("", health),
    path("api/", include("patients.urls")),
]
