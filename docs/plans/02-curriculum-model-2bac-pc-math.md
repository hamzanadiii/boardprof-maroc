# 02 — Curriculum Model (2BAC PC / Math)

## Purpose

Define a structured curriculum model so the AI teaches within the Moroccan 2BAC PC Math scope and gives consistent, exam-relevant feedback.

> Status: **working model for MVP planning**. Validate chapter/objective names against the official programme before content seeding.

## Scope (MVP)

- Level: `2BAC`
- Filiere: `PC`
- Subject: `Math`
- Chapters in MVP:
  - M1. Dérivation et étude des fonctions (**start**)
  - M2. Limites et continuité
  - M3. Suites numériques
  - M4. Fonctions logarithmiques

## Modeling principles

- Model by **skill/objective**, not only by chapter title.
- Every objective has: prerequisites, exercise types, common mistakes, and exam-style examples.
- Mistake patterns are first-class (they power correction quality).
- Keep content language metadata: `darija_fr` + script `latin|arabic`.

## Entity model

```text
Level 1---* Filiere
Filiere 1---* Subject
Subject 1---* Chapter
Chapter 1---* Objective
Objective 1---* ExerciseType
Objective 1---* MistakePattern
Objective 1---* ExampleExercise
```

## Curriculum tree (MVP)

### M1 — Dérivation et étude des fonctions (START)

**Objectives**
- `D1.1` Dérivabilité en un point / nombre dérivé
- `D1.2` Règles de dérivation (somme, produit, quotient, puissance)
- `D1.3` Dérivée de fonctions composées (cas usuels 2BAC)
- `D1.4` Équation de la tangente en un point
- `D1.5` Sens de variation via signe de `f'`
- `D1.6` Tableau de variations / extremums / étude de fonction

**Exercise types**
- Calculer `f'(x)`
- Étudier la dérivabilité en `a`
- Déterminer la tangente en `x=a`
- Étudier les variations de `f`
- Donner tableau de variations

**Common mistakes**
| Code | Pattern | Detection hint | Remediation (Darija+FR) |
|---|---|---|---|
| D-PWR-01 | puissance mal dérivée | `(x^n)'` incorrect | Khassk tderb f l'exposant: `(x^n)' = n*x^(n-1)` |
| D-CONST-01 | constante mal gérée | constante reste non nulle | la dérivée dyal constante = 0 |
| D-PROD-01 | produit incorrect | `(uv)' -> u'v'` | `(uv)' = u'v + uv'` |
| D-QUOT-01 | quotient/signe incorrect | oubli de `v^2` ou signe | rappel formule du quotient |
| D-CHAIN-01 | chaîne oubliée | `g(u(x))'` sans `u'(x)` | derivi l'extérieur puis derb f `u'(x)` |
| D-TAN-01 | tangente confuse | pente = `f(a)` | pente = `f'(a)`, equation `y=f'(a)(x-a)+f(a)` |
| D-VAR-01 | lien signe/variation faux | tableau incohérent | `f' >= 0` => `f` croissante (selon intervalle) |

### M2 — Limites et continuité

**Objectives**
- `L2.1` Limites usuelles (polynômes, rationnelles)
- `L2.2` Lever une indétermination (`0/0`, `∞/∞`, cas simples)
- `L2.3` Limite à gauche / droite
- `L2.4` Continuité en un point
- `L2.5` Continuité sur un intervalle
- `L2.6` Théorème des valeurs intermédiaires (TVI)

**Common mistakes**
| Code | Pattern | Remediation focus |
|---|---|---|
| L-IND-01 | `0/0` traité comme résultat | factoriser/simplifier/conjugué |
| L-FAC-01 | erreur de factorisation | vérifier identité algébrique |
| L-LR-01 | pas de gauche/droite | comparer limites à gauche/droite |
| L-CONT-01 | confusion limite/valeur | condition continuité en `a` |
| L-TVI-01 | TVI sans conditions | continuité + changement de signe |
| L-DOM-01 | domaine ignoré | vérifier domaine avant limite |

### M3 — Suites numériques

**Objectives**
- `S3.1` Monotonie (`u_{n+1}-u_n`, quotient)
- `S3.2` Majorée / minorée / bornée
- `S3.3` Raisonnement par récurrence
- `S3.4` Suites arithmétiques / géométriques
- `S3.5` Convergence / divergence / limite
- `S3.6` Suites définies par `u_{n+1}=f(u_n)` (cas guidés)

**Common mistakes**
| Code | Pattern | Remediation focus |
|---|---|---|
| S-REC-01 | récurrence incomplète | initialisation + hérédité + conclusion |
| S-IDX-01 | confusion indice/valeur | `n` indice, `u_n` valeur |
| S-MON-01 | méthode monotonie inadaptée | choisir différence/quotient/étude |
| S-GEO-01 | erreur raison/somme | vérifier `q` et formule |
| S-CONV-01 | monotonie => convergence | manque condition bornée |
| S-ALG-01 | erreur algébrique | simplification pas à pas |

### M4 — Fonctions logarithmiques

**Objectives**
- `LN4.1` Domaine de définition avec `ln(u(x))`
- `LN4.2` Propriétés algébriques de `ln`
- `LN4.3` Équations avec `ln`
- `LN4.4` Inéquations avec `ln`
- `LN4.5` Limites avec `ln`
- `LN4.6` Dérivée/étude avec `ln`

**Common mistakes**
| Code | Pattern | Remediation focus |
|---|---|---|
| LN-DOM-01 | domaine oublié | condition `u(x)>0` avant calcul |
| LN-RULE-01 | règle `ln` fausse | `ln(ab)=ln(a)+ln(b)` etc. |
| LN-SOL-01 | solution hors domaine | vérifier chaque solution |
| LN-DER-01 | dérivée `ln(u)` fausse | `(ln(u))' = u'/u` |
| LN-LIM-01 | confusion `ln(0+)` | tend vers `-∞` |
| LN-INEQ-01 | inéquation mal gérée | domaine + monotonie de `ln` |

## Curriculum JSON shape (seed format)

```json
{
  "level": "2BAC",
  "filiere": "PC",
  "subject": "Math",
  "chapters": [
    {
      "code": "M1",
      "slug": "derivation-et-etude-des-fonctions",
      "title_fr": "Dérivation et étude des fonctions",
      "status": "mvp",
      "objectives": [
        {
          "code": "D1.2",
          "title_fr": "Calculer une dérivée",
          "prerequisites": ["D1.1"],
          "exercise_types": ["calcul_deriv"],
          "common_mistakes": ["D-PWR-01", "D-CONST-01"]
        }
      ]
    }
  ]
}
```

## Mistake pattern JSON shape

```json
{
  "code": "D-PWR-01",
  "chapter": "M1",
  "objective": "D1.2",
  "title": "Power rule misapplied",
  "signal": "Student differentiates x^n incorrectly",
  "wrong_example": "(3x^2)' = 3x",
  "correct_rule": "(x^n)' = n*x^(n-1)",
  "feedback_darija_latin": "Hna khassk tderb f l'exposant: (x^n)' = n*x^(n-1).",
  "feedback_darija_arabic": "هنا خاصك تضرب ف l'exposant: (x^n)' = n*x^(n-1)."
}
```

## Content seeding workflow (next)

1. Validate chapter/objective names with official 2BAC PC Math programme.
2. For M1 only: add 10 worked examples + 20 common student mistakes.
3. Add 20 evaluation cases (image/text) for correction quality.
4. Expand to M2-M4 after M1 correction quality is stable.
