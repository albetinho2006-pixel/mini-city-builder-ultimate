# Monetização do Mini City Builder Ultimate

## Modelo recomendado

O jogo deve continuar gratuito. A receita publicitária será acrescentada em duas camadas, sem bloquear a construção nem prejudicar o modo offline.

### 1. APK Android: Google AdMob

A integração recomendada para a aplicação Android é o Google Mobile Ads SDK (AdMob), chamado pela camada Android nativa. O jogo actual é HTML/CSS/JavaScript em Canvas; um WebView sozinho não transforma anúncios web em anúncios AdMob. A futura aplicação Android deverá expor uma ponte nativa limitada e validada para pedir anúncios.

Formatos previstos:
- **Anúncio recompensado (principal):** o jogador escolhe ver um vídeo completo e recebe uma recompensa no jogo, por exemplo moedas municipais. A recompensa só é atribuída depois da confirmação do SDK de que o anúncio foi concluído e a recompensa foi validada.
- **Interstitial (secundário):** apenas em pausas naturais, por exemplo depois de terminar uma sessão ou concluir um marco. Nunca durante a construção, condução, perseguição ou outro momento interactivo. Aplicar limites de frequência.
- **Banner (opcional):** apenas em ecrãs de menu/gestão, se não tapar controlos nem reduzir a área útil. Não mostrar por cima da cidade durante o jogo.

### 2. Versão Web/PWA

Se o jogo for distribuído como site/PWA, a publicidade web deve ser integrada separadamente através de uma plataforma que aprove o site e os formatos usados. Não inserir o SDK AdMob como se fosse um SDK web. A versão web pode ter espaços de publicidade no menu, mas não deve prometer anúncios recompensados até existir uma integração web suportada e validada.

## Regras de implementação

- Não usar IDs de demonstração em produção. Os IDs reais de aplicação e unidades publicitárias só entram depois de criar a aplicação na conta AdMob.
- Não clicar nos próprios anúncios, não pedir aos jogadores que cliquem e não oferecer recompensas por cliques. A recompensa é pela visualização elegível do anúncio recompensado, nunca pelo clique.
- Não forçar anúncios nem mostrar interstitials repetidamente.
- Respeitar consentimento, privacidade, idade do público e políticas da Google. Se o jogo for dirigido a crianças ou puder atrair crianças, configurar correctamente o tratamento de público infantil e anúncios adequados antes de publicar.
- Anúncios dependem de Internet. Offline, o jogo continua a funcionar e não concede recompensas publicitárias.
- Nunca bloquear progresso essencial atrás de publicidade. A recompensa deve ser opcional e extra.
- Não contar com receita garantida: ganhos dependem de utilizadores activos, impressões elegíveis, país, procura publicitária, formato e taxa de preenchimento.

## Fluxo técnico do anúncio recompensado

1. O jogador toca voluntariamente em “Ver anúncio e receber moedas”.
2. A interface verifica se a aplicação está online e se a ponte nativa AdMob está disponível.
3. O Android apresenta o anúncio recompensado.
4. O SDK confirma a conclusão e entrega o callback de recompensa.
5. A aplicação valida o callback e credita a recompensa uma única vez.
6. Se não houver anúncio, Internet ou confirmação, não há recompensa e o jogador continua a jogar normalmente.

## O que falta antes de activar anúncios reais

1. Criar a aplicação Android final com WebView e ponte nativa segura.
2. Criar a aplicação na conta AdMob e obter o App ID e os IDs das unidades.
3. Integrar e testar o SDK Android, consentimento e tratamento de falhas.
4. Preparar a listagem, privacidade e ficheiro app-ads.txt quando aplicável ao canal de distribuição.
5. Testar com anúncios de teste; só depois de validado mudar para IDs de produção.

**Estado actual:** planeamento documentado. Nenhum anúncio está activo, nenhuma conta AdMob foi ligada e não existem IDs publicitários no repositório.
