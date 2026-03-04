from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Paciente, Patologia, Oncologia

from django.views import View
from django.http import HttpResponse
from django.conf import settings
import os
from datetime import datetime

from reportlab.lib.pagesizes import A4
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib import colors







def somente_numeros(valor):
    if not valor:
        return ""
    return "".join(filter(str.isdigit, valor))



# ------------------ PATOLOGIA ------------------
class PatologiaAPIView(APIView):
    def post(self, request):
        data = request.data

        cpf = somente_numeros(data.get("cpf"))
        sus = somente_numeros(data.get("sus"))

        paciente, created = Paciente.objects.get_or_create(
            cpf=cpf,
            defaults={
                "nome": data.get("nome"),
                "mae": data.get("mae"),
                "sus": sus,
                "nascimento": data.get("nascimento"),
                "genero": data.get("genero"),
                "endereco": data.get("endereco"),
                "cep": data.get("cep"),
                "complemento": data.get("complemento", ""),
                "numero": data.get("numero"),
                "contato": data.get("contato"),
                "email": data.get("email"),
                "data_entrada": data.get("dataEntrada"),
                "data_saida": data.get("dataSaida"),
            }
        )

        if Patologia.objects.filter(paciente=paciente).exists():
            return Response(
                {"error": "Paciente já possui patologia cadastrada"},
                status=status.HTTP_400_BAD_REQUEST
            )

        Patologia.objects.create(
            paciente=paciente,
            tipo_amostra=data.get("tipoAmostra"),
            data_coleta=data.get("dataColeta"),
            cid_topografia=data.get("cidTopografia"),
            cid_morfologia=data.get("cidMorfologia"),
            laudo=data.get("laudo"),
            responsavel=data.get("responsavel"),
        )

        return Response(
            {"message": "Patologia cadastrada com sucesso"},
            status=status.HTTP_201_CREATED
        )


# ------------------ ONCOLOGIA ------------------
class OncologiaAPIView(APIView):
    def post(self, request):
        data = request.data

        # limpa CPF e SUS
        cpf = "".join(filter(str.isdigit, data.get("cpf", "")))
        sus = "".join(filter(str.isdigit, data.get("sus", "")))

        if not cpf:
            return Response(
                {"error": "CPF é obrigatório"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # cria paciente se não existir
        paciente, created = Paciente.objects.get_or_create(
            cpf=cpf,
            defaults={
                "nome": data.get("nome", ""),
                "mae": data.get("mae", ""),
                "sus": sus,
                "nascimento": data.get("nascimento", ""),
                "genero": data.get("genero", ""),
                "endereco": data.get("endereco", ""),
                "cep": data.get("cep", ""),
                "complemento": data.get("complemento", ""),
                "numero": data.get("numero", ""),
                "contato": data.get("contato", ""),
                "email": data.get("email", ""),
                "data_entrada": data.get("dataEntrada", ""),
                "data_saida": "",  # saída só depois
            }
        )

        # impede duplicar oncologia
        if Oncologia.objects.filter(paciente=paciente).exists():
            return Response(
                {"error": "Paciente já possui cadastro oncológico"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # cria oncologia
        Oncologia.objects.create(
            paciente=paciente,
            cid_o=data.get("cidO", ""),
            tipo_cancer=data.get("tipoCancer", ""),
            local_tumor=data.get("localTumor", ""),
            tipo_histologico=data.get("tipoHistologico", ""),
            tratamento=data.get("tratamento", ""),
            status_tratamento=data.get("statusTratamento", ""),
            estagio=data.get("estagio", ""),
        )

        return Response(
            {"message": "Cadastro oncológico realizado com sucesso"},
            status=status.HTTP_201_CREATED
        )



# ------------------ BUSCAR PACIENTE ------------------
class BuscarPacienteAPIView(APIView):
    def get(self, request):
        busca = request.GET.get("busca")

        if not busca:
            return Response(
                {"error": "Informe CPF ou SUS"},
                status=status.HTTP_400_BAD_REQUEST
            )

        busca = somente_numeros(busca)

        if len(busca) == 11:
            paciente = Paciente.objects.filter(cpf=busca).first()
        elif len(busca) == 15:
            paciente = Paciente.objects.filter(sus=busca).first()
        else:
            return Response(
                {"error": "Formato inválido"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not paciente:
            return Response(
                {"error": "Paciente não encontrado"},
                status=status.HTTP_404_NOT_FOUND
            )

        tem_patologia = Patologia.objects.filter(paciente=paciente).exists()
        tem_oncologia = Oncologia.objects.filter(paciente=paciente).exists()

        return Response({
    "paciente": {
        "id": paciente.id,  # ✅ AGORA O FRONT ENCONTRA
        "nome": paciente.nome,
        "cpf": paciente.cpf,
        "sus": paciente.sus,
        "nascimento": paciente.nascimento,
        "contato": paciente.contato,
        "email": paciente.email,
        "cep": paciente.cep,
        "endereco": paciente.endereco,
        "numero": paciente.numero,
    },
    "tem_patologia": Patologia.objects.filter(paciente=paciente).exists(),
    "tem_oncologia": Oncologia.objects.filter(paciente=paciente).exists(),
    "patologia": (
        {
            "tipo_amostra": p.tipo_amostra,
            "data_coleta": p.data_coleta,
            "cid_topografia": p.cid_topografia,
            "cid_morfologia": p.cid_morfologia,
            "laudo": p.laudo,
        }
        if (p := Patologia.objects.filter(paciente=paciente).first())
        else None
    ),
    "oncologia": (
        {
            "cid_o": o.cid_o,
            "tipo_cancer": o.tipo_cancer,
            "local_tumor": o.local_tumor,
            "estagio": o.estagio,
            "tratamento": o.tratamento,
        }
        if (o := Oncologia.objects.filter(paciente=paciente).first())
        else None
    ),
}, status=200)







# ------------------ ATUALIZAR PACIENTE ------------------
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Paciente


class AtualizarPacienteAPIView(APIView):

    # 🔹 BUSCAR DADOS DO PACIENTE (para preencher o formulário)
    def get(self, request, paciente_id):
        try:
            paciente = Paciente.objects.get(id=paciente_id)
        except Paciente.DoesNotExist:
            return Response(
                {"error": "Paciente não encontrado"},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            "id": paciente.id,
            "nome": paciente.nome,
            "cpf": paciente.cpf,
            "sus": paciente.sus,
            "contato": paciente.contato,
            "email": paciente.email,
            "data_saida": paciente.data_saida,
            "endereco": paciente.endereco,
            "cep": paciente.cep,
            "numero": paciente.numero,
            "complemento": paciente.complemento,
        }, status=status.HTTP_200_OK)

    # 🔹 ATUALIZAR DADOS DO PACIENTE
    def patch(self, request, paciente_id):
        try:
            paciente = Paciente.objects.get(id=paciente_id)
        except Paciente.DoesNotExist:
            return Response(
                {"error": "Paciente não encontrado"},
                status=status.HTTP_404_NOT_FOUND
            )

        data = request.data

        paciente.contato = data.get("contato", paciente.contato)
        paciente.email = data.get("email", paciente.email)
        paciente.data_saida = data.get("data_saida", paciente.data_saida)
        paciente.endereco = data.get("endereco", paciente.endereco)
        paciente.cep = data.get("cep", paciente.cep)
        paciente.numero = data.get("numero", paciente.numero)
        paciente.complemento = data.get("complemento", paciente.complemento)

        paciente.save()

        return Response(
            {"message": "Paciente atualizado com sucesso"},
            status=status.HTTP_200_OK
        )

# ------------------ PRONTUÁRIO COMPLETO ------------------
# ------------------ PRONTUÁRIO PDF ------------------
class ProntuarioPDFAPIView(View):

    
    def get(self, request):
        busca = request.GET.get("busca")
        if not busca:
            return HttpResponse("Informe CPF ou SUS", status=400)

        busca = somente_numeros(busca)

        paciente = (
            Paciente.objects.filter(cpf=busca).first()
            or Paciente.objects.filter(sus=busca).first()
        )

        if not paciente:
            return HttpResponse("Paciente não encontrado", status=404)

        patologia = Patologia.objects.filter(paciente=paciente).first()
        oncologia = Oncologia.objects.filter(paciente=paciente).first()

        response = HttpResponse(content_type="application/pdf")
        response["Content-Disposition"] = (
            f'attachment; filename="prontuario_{paciente.nome}.pdf"'
        )

        doc = SimpleDocTemplate(
            response,
            pagesize=A4,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40,
        )

        styles = getSampleStyleSheet()

        styles.add(ParagraphStyle(
            name="Titulo",
            fontSize=14,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#2f6fad"),
            spaceAfter=8,
            fontName="Helvetica-Bold"
        ))

        styles.add(ParagraphStyle(
            name="Instituicao",
            fontSize=12,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#2aa198"),
            spaceAfter=6,
            fontName="Helvetica-Bold"
        ))

        styles.add(ParagraphStyle(
            name="Secao",
            fontSize=11,
            textColor=colors.HexColor("#2f6fad"),
            spaceBefore=12,
            spaceAfter=6,
            fontName="Helvetica-Bold"
        ))

        styles.add(ParagraphStyle(
            name="Campo",
            fontSize=10,
            spaceAfter=4
        ))

        styles.add(ParagraphStyle(
            name="Rodape",
            fontSize=8,
            alignment=TA_RIGHT,
            textColor=colors.grey
        ))

        elementos = []

        # LOGO
        logo_path = os.path.join(settings.BASE_DIR, "pacientes/static/logo.png")
        if os.path.exists(logo_path):
            logo = Image(logo_path, width=70, height=70)
            logo.hAlign = "CENTER"
            elementos.append(logo)

        elementos.append(Spacer(1, 8))

        # CABEÇALHO
        elementos.append(Paragraph(
            "Casa de Acolhimento do Município de Gurupá",
            styles["Instituicao"]
        ))
        elementos.append(Paragraph(
            "Prontuário Médico do Paciente",
            styles["Titulo"]
        ))

        elementos.append(Spacer(1, 6))
        elementos.append(Table(
            [[""]], colWidths=[500],
            style=[("LINEBELOW", (0, 0), (-1, -1), 1, colors.black)]
        ))

        # ================= DADOS DO PACIENTE =================
        elementos.append(Paragraph("Dados do Paciente:", styles["Secao"]))

        tabela_paciente = Table([
            [
                Paragraph(f"<b>Nome:</b> {paciente.nome}", styles["Campo"]),
                Paragraph(f"<b>CPF:</b> {paciente.cpf}", styles["Campo"]),
            ],
            [
                Paragraph(f"<b>Nascimento:</b> {paciente.nascimento}", styles["Campo"]),
                Paragraph(f"<b>SUS:</b> {paciente.sus}", styles["Campo"]),
            ],
            [
                Paragraph(f"<b>Contato:</b> {paciente.contato}", styles["Campo"]),
                Paragraph(f"<b>Email:</b> {paciente.email}", styles["Campo"]),
            ],
            [
                Paragraph(f"<b>CEP:</b> {paciente.cep}", styles["Campo"]),
                Paragraph(f"<b>Endereço:</b> {paciente.endereco}", styles["Campo"]),
            ],
            [
                Paragraph(f"<b>Data de Entrada:</b> {paciente.data_entrada}", styles["Campo"]),
                Paragraph(f"<b>Data de Saída:</b> {paciente.data_saida or '-'}", styles["Campo"]),
            ],
        ], colWidths=[250, 250])

        elementos.append(tabela_paciente)

        # ================= DADOS PATOLÓGICOS =================
        if patologia:
            elementos.append(Spacer(1, 10))
            elementos.append(Paragraph("Dados Patológicos:", styles["Secao"]))

            elementos.append(Paragraph(
                f"<b>Tipo de Amostra:</b> {patologia.tipo_amostra}", styles["Campo"]
            ))
            elementos.append(Paragraph(
                f"<b>Data de Coleta:</b> {patologia.data_coleta}", styles["Campo"]
            ))
            elementos.append(Paragraph(
                f"<b>CID - Topografia:</b> {patologia.cid_topografia}", styles["Campo"]
            ))
            elementos.append(Paragraph(
                f"<b>CID - Morfologia:</b> {patologia.cid_morfologia}", styles["Campo"]
            ))
            elementos.append(Paragraph(
                f"<b>Laudo:</b><br/>{patologia.laudo or '-'}", styles["Campo"]
            ))

        # ================= DADOS ONCOLÓGICOS =================
        if oncologia:
            elementos.append(Spacer(1, 10))
            elementos.append(Paragraph("Dados Oncológicos:", styles["Secao"]))

            tabela_onco = Table([
                [
                    Paragraph(f"<b>Tipo de Câncer:</b> {oncologia.tipo_cancer}", styles["Campo"]),
                    Paragraph(f"<b>CID-O:</b> {oncologia.cid_o}", styles["Campo"]),
                ],
                [
                    Paragraph(f"<b>Local do Tumor:</b> {oncologia.local_tumor}", styles["Campo"]),
                    Paragraph(f"<b>Estágio:</b> {oncologia.estagio}", styles["Campo"]),
                ],
                [
                    Paragraph(f"<b>Tipo Histológico:</b> {oncologia.tipo_histologico}", styles["Campo"]),
                    Paragraph(f"<b>Tratamento:</b> {oncologia.tratamento}", styles["Campo"]),
                ],
                [
                    Paragraph(f"<b>Status:</b> {oncologia.status_tratamento}", styles["Campo"]),
                    Paragraph("", styles["Campo"]),
                ],
            ], colWidths=[250, 250])

            elementos.append(tabela_onco)

        # ================= RODAPÉ =================
        elementos.append(Spacer(1, 25))
        data_hoje = datetime.now().strftime("%d/%m/%Y %H:%M")

        elementos.append(Paragraph(
            "_____________________________________________<br/>Assinatura do Responsável",
            styles["Rodape"]
        ))

        elementos.append(Spacer(1, 6))

        elementos.append(Paragraph(
            f"Documento gerado em {data_hoje} • Sistema SER GURUPÁ",
            styles["Rodape"]
        ))

        doc.build(elementos)
        return response


# ------------------ BUSCAR PATOLOGIA POR PACIENTE ------------------
class PatologiaPorPacienteAPIView(APIView):
    def get(self, request, paciente_id):
        patologia = Patologia.objects.filter(paciente_id=paciente_id).first()

        if not patologia:
            return Response(
                {"error": "Paciente não possui patologia"},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            "tipo_amostra": patologia.tipo_amostra,
            "data_coleta": patologia.data_coleta,
            "cid_topografia": patologia.cid_topografia,
            "cid_morfologia": patologia.cid_morfologia,
            "laudo": patologia.laudo,
        }, status=status.HTTP_200_OK)

# ------------------ ATUALIZAR PATOLOGIA ------------------
class AtualizarPatologiaAPIView(APIView):

    def patch(self, request, paciente_id):
        try:
            patologia = Patologia.objects.get(paciente_id=paciente_id)
        except Patologia.DoesNotExist:
            return Response(
                {"error": "Patologia não encontrada"},
                status=status.HTTP_404_NOT_FOUND
            )

        data = request.data

        patologia.tipo_amostra = data.get("tipo_amostra", patologia.tipo_amostra)
        patologia.data_coleta = data.get("data_coleta", patologia.data_coleta)
        patologia.cid_topografia = data.get("cid_topografia", patologia.cid_topografia)
        patologia.cid_morfologia = data.get("cid_morfologia", patologia.cid_morfologia)
        patologia.laudo = data.get("laudo", patologia.laudo)

        patologia.save()

        return Response(
            {"message": "Patologia atualizada com sucesso"},
            status=status.HTTP_200_OK
        )

# ------------------ BUSCAR ONCOLOGIA POR PACIENTE ------------------
class OncologiaPacienteAPIView(APIView):
    def get(self, request, paciente_id):
        oncologia = Oncologia.objects.filter(paciente_id=paciente_id).first()

        if not oncologia:
            return Response(
                {"error": "Oncologia não encontrada"},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            "cid_o": oncologia.cid_o,
            "tipo_cancer": oncologia.tipo_cancer,
            "local_tumor": oncologia.local_tumor,
            "tipo_histologico": oncologia.tipo_histologico,
            "tratamento": oncologia.tratamento,
            "status_tratamento": oncologia.status_tratamento,
            "estagio": oncologia.estagio,
        }, status=status.HTTP_200_OK)

# ------------------ ATUALIZAR ONCOLOGIA ------------------
class AtualizarOncologiaAPIView(APIView):
    def patch(self, request, paciente_id):
        oncologia = Oncologia.objects.filter(paciente_id=paciente_id).first()

        if not oncologia:
            return Response(
                {"error": "Oncologia não encontrada"},
                status=status.HTTP_404_NOT_FOUND
            )

        data = request.data

        oncologia.cid_o = data.get("cid_o", oncologia.cid_o)
        oncologia.tipo_cancer = data.get("tipo_cancer", oncologia.tipo_cancer)
        oncologia.local_tumor = data.get("local_tumor", oncologia.local_tumor)
        oncologia.tipo_histologico = data.get(
            "tipo_histologico", oncologia.tipo_histologico
        )
        oncologia.tratamento = data.get("tratamento", oncologia.tratamento)
        oncologia.status_tratamento = data.get(
            "status_tratamento", oncologia.status_tratamento
        )
        oncologia.estagio = data.get("estagio", oncologia.estagio)

        oncologia.save()

        return Response(
            {"message": "Oncologia atualizada com sucesso"},
            status=status.HTTP_200_OK
        )

