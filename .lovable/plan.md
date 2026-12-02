# Ferramentas de Mesa ao Vivo

Três recursos novos dentro da tela da mesa, pensados para ficarem abertos durante a partida, visíveis só para o mestre e jogadores aceitos, com atualização ao vivo para todos.

## 1. Rolador de Dados no Chat
- No chat da mesa: comando `/r 1d20+5` (também `/r 2d6+1d4-1`, `/r d20`) e uma barra de dados clicáveis (d4, d6, d8, d10, d12, d20, d100) com modificador.
- O resultado aparece como cartão especial: fórmula, cada dado, total, autor.
- Animação mística (runas girando + brilho esmeralda) e som de dados na pedra, com botão para silenciar (preferência salva no aparelho).
- Opção "Apenas para o Mestre": só quem rolou e o mestre veem o resultado; os demais veem "rolou em segredo".
- 20 natural em d20: destaque dourado "Acerto Crítico!". 1 natural: destaque cobre/vermelho "Falha Crítica!".
- A rolagem é sorteada no servidor, para ninguém poder forjar resultado.

## 2. Rastreador de Iniciativa (Turn Tracker)
- Painel lateral recolhível na tela da mesa.
- O mestre puxa os personagens das fichas da mesa e adiciona monstros/NPCs (nome, iniciativa, PV opcional, ocultar dos jogadores).
- Lista ordenada por iniciativa, com destaque do turno atual, botões Próximo/Anterior, contador de rodadas e "Encerrar combate".
- Condições como chips: atordoado, caído, envenenado, cego, amedrontado, agarrado, paralisado, invisível, inconsciente, concentrando (+ personalizada).
- Jogadores veem tudo ao vivo (exceto inimigos ocultos e PV de monstros); só o mestre edita.

## 3. Quadro de Pistas e Handouts
- Nova aba "Pistas" na mesa. O mestre cria handouts: carta/texto, imagem/ilustração, mapa ou enigma.
- Mapas com névoa: o mestre revela áreas pintando/apagando a névoa; jogadores veem só o revelado.
- Botão "Revelar agora": pipoca para todos online um pergaminho animado com a arte/texto (abre ampliado, conforme o padrão de imagens).
- Destinatários: todos ou jogadores escolhidos. Handouts revelados ficam no quadro para consulta.
- Imagens passam pela moderação automática já existente.

## Ordem de construção
1. Rolador de dados (maior uso imediato).
2. Rastreador de iniciativa.
3. Quadro de pistas (sem névoa), depois a névoa do mapa.

## Detalhes técnicos
- Dados: tabela `dice_rolls` (table_id, user_id, formula, results jsonb, total, is_secret, crit) inserida só via função `roll_dice(_table_id, _formula, _secret)` SECURITY DEFINER que valida participação, faz o parse (máx. 20 dados, faces 2–1000) e sorteia com `random()`. RLS: participantes leem não secretas; secretas só autor e mestre. Exibida intercalada com `mesa_chat_messages` em `MesaChat.tsx` por `created_at`. Som em arquivo local em `public/sounds/`.
- Iniciativa: `combat_trackers` (table_id único, round, current_index, active) e `combat_entries` (tracker_id, name, initiative, hp, max_hp, is_hidden, conditions text[], sheet_id nullable, sort_order). Escrita só mestre; leitura participantes, com entradas ocultas filtradas na política. Componente `InitiativeTracker.tsx` em `src/components/live/`.
- Handouts: `handouts` (table_id, kind, title, body, image_path, fog_mask jsonb, recipients uuid[] nullable, revealed_at). Bucket privado `handouts` com URLs assinadas e políticas por participação. Névoa como máscara em canvas (grade de células reveladas).
- Tempo real via `postgres_changes` nas três tabelas (skill cloud-realtime), GRANTs + RLS com `is_table_participant`.
- Testes: parser de fórmula de dados e detecção de crítico; ordenação de iniciativa e avanço de rodada.

## Ideias opcionais
- Atalho do rolador nas fichas (clicar num atributo rola).
- Rolagem com vantagem/desvantagem (`/r adv`).
- Timer de turno no rastreador.
