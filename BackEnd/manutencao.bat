@echo off
title Manutenção do Sistema SER Gurupá
:menu
cls
echo ========================================
echo    SISTEMA SER GURUPÁ - MANUTENÇÃO
echo ========================================
echo 1. Fazer Backup do Banco
echo 2. Ver Monitoramento
echo 3. Criar Índices (acelerar buscas)
echo 4. Sair
echo ========================================
set /p opcao=Escolha uma opção: 

if %opcao%==1 (
    python backup.py
    pause
    goto menu
)
if %opcao%==2 (
    python monitor.py
    pause
    goto menu
)
if %opcao%==3 (
    python criar_indices.py
    pause
    goto menu
)
if %opcao%==4 exit
goto menu