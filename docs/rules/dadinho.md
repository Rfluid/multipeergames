# 🎲 DADINHO

## Versão Parametrizada com Regra do Bago (1 Coringa com Conversão Proporcional)

# 1. Objetivo

Ser o último jogador com pelo menos 1 dado restante.

# 2. Parâmetros do Jogo

- **P** = número de jogadores (P ≥ 2)
- **N** = número inicial de dados por jogador (N ≥ 1)

Total inicial de dados na mesa:

> **T = P × N**

# 3. Componentes

- N dados de 6 faces por jogador
- 1 copo por jogador
- Superfície plana

# 4. Preparação da Rodada

1. Cada jogador recebe **N dados**.
2. Todos colocam seus dados no copo.
3. Todos sacodem simultaneamente.
4. Os dados são posicionados ocultos aos demais jogadores.

# 5. Estrutura de Turno

No turno, o jogador deve:

- Fazer um palpite válido, OU
- Declarar “Duvido”

O turno segue em sentido horário.

# 6. Estrutura do Palpite

Formato:

> “X dados mostrando Y”

Onde:

- X ∈ ℕ
- Y ∈ {1,2,3,4,5,6}
- X ≤ quantidade total de dados ainda ativos na rodada

# 7. Regra de Crescimento do Palpite

Um palpite é válido se:

- X é maior que o anterior, OU
- X é maior ou igual e Y é maior

Não é permitido diminuir ou repetir.

# 8. Regra do Bago (1)

## 8.1 Natureza

- O valor 1 é chamado de **Bago**.
- Em palpites com Y ∈ {2–6}, os bagos contam como coringa.
- Em palpites com Y = 1:
  - Apenas dados mostrando 1 são contabilizados.
  - O bago deixa de atuar como coringa.

# 9. Conversão para Bago

Se o palpite atual for:

> X dados mostrando N (N ∈ {2–6})

O próximo jogador pode declarar:

> ⌈X ÷ 2⌉ bagos

Onde ⌈ ⌉ representa arredondamento para cima.

### Regra Geral:

> X_normal → X_bago = ceil(X_normal / 2)

# 10. Retorno de Bago para Número Normal

Se o palpite atual for:

> X bagos

O próximo palpite mínimo para número normal deve ser:

> (2 × X + 1) dados mostrando Y (Y ∈ {2–6})

### Regra Geral:

> X_bago → X_normal_min = 2X + 1

# 11. Declaração “Duvido”

Ao declarar “Duvido”:

1. Todos revelam os dados.
2. Conta-se a quantidade correspondente ao palpite.

Resultado:

- Se verdadeiro → quem duvidou perde 1 dado.
- Se falso → quem fez o palpite perde 1 dado.

# 12. Perda de Dados

- O jogador remove permanentemente 1 dado.
- Jogadores com 0 dados são eliminados.
- O total de dados ativos diminui dinamicamente.

# 13. Nova Rodada

- Quem perdeu o dado inicia a nova rodada.
- Cada jogador rola apenas seus dados restantes.

# 14. Limites Matemáticos

Em qualquer momento da partida:

- X ≤ total de dados ativos
- O sistema de conversão sempre preserva crescimento estrito do palpite
- A regra evita ciclos infinitos entre bago ↔ número normal

# 15. Condição de Vitória

Vence o último jogador com pelo menos 1 dado.

# 16. Observação para Implementação

Para qualquer estado do jogo:

Total de dados ativos:

> T_atual = soma dos dados restantes de todos os jogadores

Validação básica:

- 1 ≤ X ≤ T_atual
- Conversões devem obedecer:
  - Normal → Bago: ceil(X / 2)
  - Bago → Normal: 2X + 1
