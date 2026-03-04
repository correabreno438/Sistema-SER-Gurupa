from django.urls import path
from .views import (
    PatologiaAPIView,
    OncologiaAPIView,
    BuscarPacienteAPIView,
    AtualizarPacienteAPIView,
    PatologiaPorPacienteAPIView,
    AtualizarPatologiaAPIView,
    OncologiaPacienteAPIView,
    AtualizarOncologiaAPIView,
    ProntuarioPDFAPIView,
)

urlpatterns = [
    path("patologia/", PatologiaAPIView.as_view()),
    path("oncologia/", OncologiaAPIView.as_view()),

    path("buscar-paciente/", BuscarPacienteAPIView.as_view()),

    path("paciente/<int:paciente_id>/", AtualizarPacienteAPIView.as_view()),

    path("patologia/paciente/<int:paciente_id>/", PatologiaPorPacienteAPIView.as_view()),
    path("patologia/<int:paciente_id>/", AtualizarPatologiaAPIView.as_view()),

    path("oncologia/paciente/<int:paciente_id>/", OncologiaPacienteAPIView.as_view()),
    path("oncologia/<int:paciente_id>/", AtualizarOncologiaAPIView.as_view()),

    path("prontuario-pdf/", ProntuarioPDFAPIView.as_view()),
]
