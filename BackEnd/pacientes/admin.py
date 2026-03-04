from django.contrib import admin
from .models import Paciente, Patologia, Oncologia

admin.site.register(Paciente)
admin.site.register(Patologia)
admin.site.register(Oncologia)
