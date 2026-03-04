from rest_framework import serializers
from .models import Paciente, Patologia, Oncologia


class PacienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Paciente
        fields = "__all__"


class PatologiaSerializer(serializers.ModelSerializer):
    paciente = PacienteSerializer()

    class Meta:
        model = Patologia
        fields = "__all__"


class OncologiaSerializer(serializers.ModelSerializer):
    paciente = PacienteSerializer()

    class Meta:
        model = Oncologia
        fields = "__all__"

from rest_framework import serializers
from .models import Paciente

class PacienteBuscaSerializer(serializers.ModelSerializer):
    tem_patologia = serializers.SerializerMethodField()
    tem_oncologia = serializers.SerializerMethodField()

    class Meta:
        model = Paciente
        fields = [
            "id", "nome", "cpf", "sus",
            "data_entrada", "data_saida",
            "tem_patologia", "tem_oncologia"
        ]

    def get_tem_patologia(self, obj):
        return obj.patologia_set.exists()

    def get_tem_oncologia(self, obj):
        return obj.oncologia_set.exists()
