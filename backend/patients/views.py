from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .constants import DEPARTMENTS, DISCHARGED, DOCTORS, GENDERS, STATUSES, WARDS
from .models import Patient
from .serializers import PatientSerializer


class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    pagination_class = None
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ["ward", "department", "doctor", "status"]
    search_fields = ["name"]

    @action(detail=True, methods=["patch"])
    def discharge(self, request, pk=None):
        patient = self.get_object()
        if patient.status == DISCHARGED:
            return Response(
                {"detail": "Patient is already discharged."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        patient.status = DISCHARGED
        patient.save(update_fields=["status", "updated_at"])
        return Response(self.get_serializer(patient).data)


class OptionsView(APIView):
    def get(self, request):
        return Response(
            {
                "genders": GENDERS,
                "wards": WARDS,
                "departments": DEPARTMENTS,
                "doctors": DOCTORS,
                "statuses": STATUSES,
            }
        )
