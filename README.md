# CalcPro

Calculadora financeira RPN (estilo HP-12C), científica e programável, feita para o Safari do iPhone. O aplicativo inteiro está em um único `index.html`: HTML, CSS e JavaScript puros, sem bibliotecas, sem build e sem dependências externas.

**Usar agora:** <https://gvilazante.github.io/calcpro/>

## Instalar no iPhone

1. Abra o link acima no **Safari**.
2. Toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.
3. Abra uma vez pelo novo ícone, com internet. Depois disso, o app funciona offline.

O `sw.js` guarda uma cópia do app no aparelho. Quando há versão nova, ela é baixada em segundo plano e aparece na abertura seguinte.

## Módulos

Todas as abas usam ponto decimal. No teclado físico, a vírgula também entra como decimal na Financeira e na Científica.

| Aba | O que faz | Formato numérico |
|---|---|---|
| **Financeira** | RPN, TVM, amortização, fluxos de caixa | `1,234.56` |
| **Científica** | Expressões algébricas | `1234.56` |
| **Prog** | Scripts no padrão Excel em inglês | `1,234.56` |
| **Tape** | Log das operações | — |

### Financeira (HP / RPN)

- **Pilha:** `X`, `Y`, `Z`, `T`, sempre visível. `R↓` rola a pilha, `f R↓` troca X e Y, `g R↓` recupera o `LSTx`.
- **TVM:** digite ou calcule o valor em `X` e toque em `n`, `i`, `PV`, `PMT` ou `FV` para armazenar. Logo após uma operação TVM, a próxima dessas teclas calcula, como na HP-12C. Entradas e saídas de caixa têm sinais opostos.
- **Atalhos de taxa e prazo:** `g n` multiplica por 12 e armazena em `n`; `g i` divide por 12 e armazena em `i`.
- **Taxas equivalentes, em juros compostos:** `f 1/x` (→a.a.) converte a taxa mensal em `X` para anual: `1` vira `12.682503`. `f %` (→a.m.) faz o inverso: `13.25` vira `1.042291`. Já `g n` e `g i` são lineares.
- **BEG/END:** `f %T` para pagamentos antecipados, `f Δ%` para postecipados.
- **AMORT:** digite o número de períodos e toque em `f n`. `X` traz os juros, `Y` o principal, e `PV` passa a ser o saldo devedor.
- **Fluxos de caixa:** `g PV` = `CF0` (e apaga os `CFj` anteriores), `g PMT` = `CFj`, `g FV` = `Nj` (repetições, de 1 a 999).
- **NPV e IRR:** `f PV` calcula o NPV com a taxa em `i`; `f FV` calcula a IRR, em % ao período. Aqui `CF0` está em `t=0`, como na HP.
- **Registradores:** `STO` ou `RCL` seguido de `0` a `9`. Aceita aritmética (`STO + 0`), e `RCL` também lê as variáveis TVM.
- **FIX:** `f` seguido de `0` a `9` define as casas decimais, como na HP-12C. `f .` põe o visor em notação científica, com seis casas, até o próximo `f` + número. Nesse modo, `AMORT` e `RND` continuam arredondando pelo último `FIX`.
- **Correção:** `CLx` zera o `X`.
- **Limpeza:** `f yˣ` zera o TVM; `f CLx` zera TVM, registradores, fluxos, pilha e `LSTx`, como o CLEAR REG da HP-12C.
- **Reg / CF:** o botão no topo abre o inspetor com TVM, fluxos de caixa e `R0–R9`.

Exemplo, prestação de R$ 100.000 em 12 meses a 1% a.m.:

```text
12 n   1 i   100000 PV   0 FV   PMT   →   -8,884.88
```

### Científica (algébrica)

- **Parênteses aninhados**, com indicador dos que estão abertos. O `=` fecha os que faltarem.
- **Multiplicação implícita:** `2(3+4)` = 14; `3π` também funciona.
- **Ângulos:** `DEG`, `RAD` e `GRAD`.
- **Tecla `2nd`:** `asin`, `acos`, `atan`, `exp`, `10ˣ`, `∛`, `x²`, `nCr`, `nPr`, `|x|` e o separador `,`.
- **Argumentos separados por vírgula:** `nCr(5,2)` = 10.
- **Histórico clicável:** toque em uma linha para recarregar a expressão. `Ans` guarda o último resultado.

### Prog (DSL declarativa)

Cada linha é uma expressão, uma atribuição ou uma função. O interpretador é próprio e não usa `eval`.

**Sintaxe**

- Ponto decimal, vírgula entre argumentos e sufixo `%`: `PMT(1%, 12, 100000)`.
- Vetores: `[-100, 40, 50, 60]`.
- Datas entre aspas: `"2026-01-02"`. Também aceita `"02/01/2026"`.
- Comparações (`==`, `!=`, `<`, `>`, `<=`, `>=`) e `if(cond, sim, não)`, que avalia só o ramo escolhido.
- Potências como no Excel: `-2^2` = 4 e `2^3^2` = 64. Para o negativo do quadrado, escreva `-(x^2)`. Na Científica, `-2^2` = −4.
- Comentários com `//` ou `#`.
- Funções próprias em uma linha: `dobro(x) = 2 * x`. Aceitam recursão de até 500 níveis: `fat(n) = if(n <= 1, 1, n * fat(n - 1))`.
- Nomes de função não diferenciam maiúsculas de minúsculas; nomes de variável diferenciam.

**Funções**

| Grupo | Funções |
|---|---|
| TVM | `PMT(rate, nper, pv, [fv], [type])`, `PV(rate, nper, pmt, [fv], [type])`, `FV(rate, nper, pmt, [pv], [type])`, `NPER(rate, pmt, pv, [fv], [type])`, `RATE(nper, pmt, pv, [fv], [type])` |
| Juros e principal | `IPMT(rate, per, nper, pv, [fv], [type])`, `PPMT(...)` com os mesmos argumentos, `CUMIPMT(rate, nper, pv, start, end, type)`, `CUMPRINC(...)` com os mesmos argumentos |
| Fluxo de caixa | `NPV(rate, vetor)`, `IRR(vetor)`, `MIRR(vetor, fin_rate, reinv_rate)`, `XNPV(rate, valores, datas)`, `XIRR(valores, datas, [guess])` |
| Tabelas | `PRICE_TABLE(rate, nper, pv, [fv], [type])`, `SAC_TABLE(rate, nper, pv)`, até 360 períodos |
| Taxas | `EFFECT(nominal, npery)`, `NOMINAL(effect, npery)`, `CAGR(vi, vf, n)` |
| Calendário BR | `DU(d1, d2)`, `DC(d1, d2)`, `SOMADU(d, n)`, `FATOR_DU(taxa_aa, d1, d2)`, `PU_ZERO(vf, taxa_aa, d1, d2)` |
| Renda fixa | `DURATION(settlement, maturity, coupon, yld, frequency, [basis])`, como no Excel, ou `DURATION(ytm, nper, coupon_rate, [fv])`, por número de períodos; `MDURATION(...)` aceita as duas formas; `CONVEXITY(ytm, nper, coupon_rate, [fv])` |
| Opções | `BS_CALL(S, K, T, r, sigma)`, `BS_PUT(S, K, T, r, sigma)`, europeias, sem dividendos, `r` em capitalização contínua |
| Estatística | `NORM_DIST(x, [média], [dp], [cumulativa])`, `NORM_CDF`, `NORM_PDF`, `SUM`, `AVG`, `MIN`, `MAX`, `VAR`, `STDEV` (as duas últimas amostrais) |
| Matemática | `ROUND`, `ABS`, `SQRT`, `CBRT`, `LN`, `LOG` (base 10), `EXP`, `POW`, `SIN`, `COS`, `TAN` (em radianos) |

Também funcionam os nomes `VP`, `VF`, `TAXA`, `VPL` e `TIR`.

Na forma do Excel, `DURATION` e `MDURATION` reproduzem os exemplos da documentação da Microsoft, com liquidação em data de cupom. Com liquidação no meio do período de cupom, o resultado ainda não foi comparado com o Excel.

**`NPV` desconta a partir de `t=1`**, como no Excel. Some o fluxo inicial por fora: `cf0 + NPV(taxa, cfs)`.

**Usar (Form)** executa o script e gera um formulário com um campo por parâmetro das funções que você definiu. Sem funções próprias, oferece `PMT`, `PV`, `FV`, `DU`, `PU_ZERO` e `BS_CALL`.

**Outros botões:** `→ HP (X)` envia o último resultado numérico à pilha da aba Financeira; **ANBIMA** lista os feriados por ano; **Salvar** guarda até 25 scripts.

#### Calendário DU/252 ANBIMA

Os feriados bancários nacionais são calculados no próprio aparelho. A lista inclui Carnaval (segunda e terça), Paixão de Cristo, Corpus Christi e, **a partir de 2024, 20/11** (Lei 14.759/2023). Quarta-feira de Cinzas e 31/12 contam como dias úteis.

`DU(d1, d2)` exclui a data inicial e inclui a final. Entre dois dias úteis, o resultado é o mesmo da contagem que inclui a inicial e exclui a final. Se uma das pontas cair em dia não útil, as duas contagens podem divergir.

### Tape

Registra as operações com a aba de origem (`HP`, `SCI`, `PROG`) e o resultado, da mais recente para a mais antiga. **Copiar log** copia a sequência em ordem cronológica.

Não são registrados movimentos de pilha, `RCL`, funções unárias como `√x` e `LN`, atribuições e tabelas do Prog. O log mantém 200 instruções na sessão e 100 entre sessões.

## Exemplos da aba Prog

**Prestação Price**

```text
taxa = 1%
PMT(taxa, 12, 100000)
PRICE_TABLE(taxa, 12, 100000)
```

`PMT` → `-8,884.878868`

**VPL e TIR**

```text
cfs = [40, 50, 60]
-100 + NPV(10%, cfs)
IRR([-100, 40, 50, 60])
```

`NPV` → `22.76483847` · `IRR` → `0.21647785` (21.65%)

**Dias úteis e PU de um título zero cupom**

```text
d1 = "2026-01-02"
d2 = "2026-12-28"
DU(d1, d2)
PU_ZERO(1000, 13.25%, d1, d2)
```

`DU` → `245` · `PU_ZERO` → `886.0594275`

**Função própria: parcela `k` no SAC**

```text
pmt_sac(vp, taxa, n, k) = vp / n + vp * (1 - (k - 1) / n) * taxa
pmt_sac(100000, 1%, 12, 1)
SAC_TABLE(1%, 12, 100000)
```

`pmt_sac` → `9,333.333333`. Toque em **Usar (Form)** para preencher os parâmetros em campos.

## Privacidade

O app não envia nenhum dado a servidores: não há login, analytics, cookies nem chamadas a APIs. Pilha, registradores, histórico, log e scripts ficam no `localStorage` do aparelho. A rede é usada apenas para baixar os arquivos do próprio app, hospedados no GitHub Pages, que recebe os dados técnicos normais de qualquer acesso a um site, como o endereço IP.

- Não há backup nem sincronização. Apagar os dados do site ou remover o app pode apagar os scripts salvos; guarde cópia dos importantes.
- O Safari e o app na Tela de Início podem manter dados separados.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | O aplicativo completo |
| `manifest.json` | Nome, cores e modo de tela cheia do app instalado |
| `sw.js` | Cache para uso offline |

O `index.html` funciona sozinho; os outros dois só acrescentam instalação e uso offline.
