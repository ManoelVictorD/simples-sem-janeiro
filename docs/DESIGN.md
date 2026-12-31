# Design: Simples Sem Janeiro

## Identidade própria

Quadro de prazos do escritório contábil: papel kraft #f7f0dd, verde-garrafa de arquivo #173f35, vermelho de carimbo #b3372c e azul de caneta #2456a6, título em Palatino e corpo em Verdana. A peça central é a faixa de marcos do calendário com o carimbo da janela fechada e as fichas da carteira com selo de estado girado. Estrutura, paleta e tipografia próprias, diferentes do modelo e dos irmãos do lote, sem paleta Armadaine e sem molde genérico.

## Referências e decisões

Referências de direção: quadro de prazos de escritório, ficha de arquivo e carimbo de protocolo. Adotado: marcos em faixa, selo de estado e ficha por cliente. Adaptado: resumo numérico da carteira no lugar de gráfico decorativo. Rejeitado: painel genérico de cards iguais, biblioteca de gráficos pesada para seis números e qualquer imitação de portal oficial, para nunca parecer o Portal do Simples.

## Estados e responsivo

Carregando com esqueleto e status, vazio com orientação, erro com alerta e recuperação, sucesso com status, vencido com banner, filtro sem resultado implícito nas fichas. Responsivo de 320 a 1920 px, alvo de toque de 44 px, foco visível, movimento reduzido respeitado e impressão sem os botões de ação.

## Arsenal aplicado (referência, decisão, evidência)

- ActivityWatch/activitywatch (varredura de 31/12/2026, fila A108): desktop local com privacidade primeiro. Decisão: carteira e conferência só no aparelho, sem conta nem nuvem. Evidência: cofre local e canal Electron em `src/App.tsx`, sem requisição com dado do cliente.
- tauri-apps/tauri (arsenal, Desktop apps): frontend web em desktop enxuto. Decisão: manter o shell Electron do modelo pelos gates já provados, com a mesma separação núcleo/interface. Evidência: núcleo puro em `src/lib/core.ts` testado sem Electron e demo web do mesmo núcleo.
