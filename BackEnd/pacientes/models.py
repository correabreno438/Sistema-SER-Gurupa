from django.db import models

class Paciente(models.Model):
    nome = models.CharField(max_length=255, db_index=True)      # ← índice para busca rápida
    cpf = models.CharField(max_length=14, unique=True, db_index=True)  # ← índice
    mae = models.CharField(max_length=255)
    sus = models.CharField(max_length=15, db_index=True)        # ← índice
    nascimento = models.CharField(max_length=10)
    genero = models.CharField(max_length=20)

    endereco = models.CharField(max_length=255)
    cep = models.CharField(max_length=20)
    complemento = models.CharField(max_length=255, blank=True)
    numero = models.CharField(max_length=20)

    contato = models.CharField(max_length=20)
    email = models.EmailField()

    data_entrada = models.CharField(max_length=10)
    data_saida = models.CharField(max_length=10, blank=True, null=True)

    criado_em = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nome} - {self.cpf}"


class Patologia(models.Model):
    paciente = models.ForeignKey(
        Paciente,
        on_delete=models.CASCADE,
        related_name="patologias"
    )

    tipo_amostra = models.CharField(max_length=255)
    data_coleta = models.CharField(max_length=10)

    cid_topografia = models.CharField(max_length=20)
    cid_morfologia = models.CharField(max_length=20)

    laudo = models.TextField()
    responsavel = models.CharField(max_length=255)

    criado_em = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Patologia - {self.paciente.nome}"


class Oncologia(models.Model):
    paciente = models.ForeignKey(
        Paciente,
        on_delete=models.CASCADE,
        related_name="oncologias"
    )

    cid_o = models.CharField(max_length=20)
    tipo_cancer = models.CharField(max_length=255)
    local_tumor = models.CharField(max_length=255)
    tipo_histologico = models.CharField(max_length=255)

    tratamento = models.CharField(max_length=255)
    status_tratamento = models.CharField(max_length=50)
    estagio = models.CharField(max_length=10)

    criado_em = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Oncologia - {self.paciente.nome}"