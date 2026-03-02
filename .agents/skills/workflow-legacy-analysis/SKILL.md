---
name: workflow-legacy-analysis
description: |
  Understanding unfamiliar codebase protocol. Mapping structure, identifying 
  patterns, documenting assumptions. For: inherited projects, undocumented 
  systems, pre-refactoring analysis. Creates Architecture.md from code. 
  NOT for new projects (workflow-new-project).
---

# 🏚️ Legacy Analysis Workflow — Анализ Legacy Кода

<purpose>
Протокол для анализа и документирования legacy систем.
Понимание перед изменением. Карта перед путешествием.
</purpose>

---

## Когда Использовать

**Триггеры:**

- Новый проект с существующим кодом
- Нужно понять незнакомый модуль
- Подготовка к рефакторингу/миграции
- Документация отсутствует или устарела
- Передача проекта между командами

**НЕ использовать для:**

- Фикса багов → `debugging.md` (может использовать результаты анализа)
- Изменения архитектуры → `architecture-change.md` (после анализа)
- Нового проекта с нуля → `new-project.md`

---

## Ключевой Принцип

> **Понять перед изменением. Документировать перед забыванием.**

```
❌ Сразу менять legacy
✅ Анализ → Документация → План → Изменения
```

**Результат анализа:**

- Context.md — текущее понимание системы
- Architecture maps — визуальное представление
- Risk assessment — где опасно трогать
- Recommendations — что делать дальше

---

## Фаза 1: Первичный Обзор

### Шаг 1.1: Сбор Артефактов

**Найти и каталогизировать:**

- [ ] README (если есть)
- [ ] Существующая документация
- [ ] Конфигурационные файлы
- [ ] Точки входа (main, index, entry points)
- [ ] Тесты (если есть)
- [ ] CI/CD конфигурация
- [ ] Package manifests (package.json, requirements.txt, etc.)

### Шаг 1.2: Первичные Метрики

**Оценить:**

```markdown
## Project Metrics

| Метрика | Значение | Комментарий |
|---------|----------|-------------|
| Строк кода | ... | (approx) |
| Файлов | ... | |
| Модулей/пакетов | ... | |
| Тестовое покрытие | ...% / Нет тестов | |
| Последний коммит | ... | Активен/заброшен? |
| Зависимостей | ... | Устаревшие? |
| Документация | Есть/Частичная/Нет | |
```

### Шаг 1.3: Оценка Сложности Анализа

| Уровень | Критерии |
|---------|----------|
| 🟢 Simple | <5K строк, <20 файлов, есть тесты/документация |
| 🟡 Medium | 5-20K строк, 20-100 файлов, частичная документация |
| 🔴 Complex | >20K строк, >100 файлов, нет документации |
| ⚫ Archeological | Очень старый код, устаревшие технологии, авторы недоступны |

---

## Фаза 2: Глубокий Анализ

### Шаг 2.1: @coder-expert для Анализа

```markdown
## 🤖 Delegation
**Agent:** @coder-expert
**Purpose:** Провести анализ legacy системы
**Expected Output:** Структурированный отчёт
**Focus:**
1. Архитектура (верхний уровень)
2. Ключевые компоненты и их роли
3. Зависимости (внутренние и внешние)
4. Потоки данных
5. Точки входа и API
6. Опасные зоны (complexity, coupling)

🛑 STOP after completion. Return control to @meta-architect.
```

### Шаг 2.2: Что Анализировать

**1. Структура проекта:**

```
project/
├── src/           # Исходный код
├── tests/         # Тесты (если есть)
├── config/        # Конфигурация
├── docs/          # Документация (если есть)
└── ...            # Что ещё?
```

**2. Dependency Graph:**

- Внешние зависимости (packages)
- Внутренние зависимости (модули между собой)
- Циклические зависимости (проблема!)

**3. Entry Points:**

- Точки входа пользователя
- API endpoints
- CLI commands
- Background jobs

**4. Data Flow:**

- Откуда данные приходят?
- Где хранятся?
- Как преобразуются?
- Куда уходят?

**5. Hot Spots:**

- Самые большие файлы/классы
- Самые часто изменяемые (git history)
- Самые сложные (cyclomatic complexity)
- Самые связанные (high coupling)

---

## Фаза 3: Документирование

### Шаг 3.1: Architecture Map

**Создать `/docs/Architecture.md`:**

```markdown
# Architecture: [Project Name]
*Analyzed: YYYY-MM-DD*
*Version: [commit hash / version]*

## High-Level Overview

```

[Диаграмма верхнего уровня]

```

## Components

### [Component 1]
**Role:** [Что делает]
**Location:** `path/to/component`
**Dependencies:** [От чего зависит]
**Dependents:** [Что от него зависит]

### [Component 2]
...

## Data Flow

```

[Диаграмма потоков данных]

```

### Key Flows
1. **[Flow Name]:** [Описание]
2. ...

## External Dependencies

| Dependency | Version | Purpose | Status |
|------------|---------|---------|--------|
| ... | ... | ... | OK/Outdated/Vulnerable |

## Entry Points

| Entry | Type | Handler | Description |
|-------|------|---------|-------------|
| `/api/v1/...` | HTTP | `handler.go` | ... |
| `main.py` | CLI | ... | ... |
```

### Шаг 3.2: Hot Spots Map

```markdown
# Hot Spots Analysis
*Analyzed: YYYY-MM-DD*

## High Risk Areas

### 🔴 Critical (Avoid changing without deep analysis)

| Location | Reason | Risk |
|----------|--------|------|
| `path/to/file` | [God class, high coupling, no tests] | Data loss possible |

### 🟡 Moderate (Change carefully)

| Location | Reason | Risk |
|----------|--------|------|
| ... | ... | ... |

## Code Quality Issues

| Issue | Locations | Severity |
|-------|-----------|----------|
| Duplication | [files] | Medium |
| Dead code | [files] | Low |
| Complex conditionals | [files] | High |

## Test Coverage Gaps

| Module | Coverage | Critical Functions Without Tests |
|--------|----------|----------------------------------|
| ... | ...% | [function1, function2] |
```

### Шаг 3.3: Context.md для Будущей Работы

```markdown
# Context: [Project Name]
*Last Updated: YYYY-MM-DD*

## What This System Does
[1-2 абзаца о назначении]

## Key Concepts
- **[Term 1]:** [Definition]
- **[Term 2]:** [Definition]

## Architecture Summary
[Краткое описание + ссылка на полный Architecture.md]

## Known Constraints
- [Technical constraint]
- [Business constraint]

## Danger Zones
⚠️ [Area]: [Why dangerous, what to avoid]

## Recommendations
See: /docs/Recommendations.md
```

---

## Фаза 4: Рекомендации

### Шаг 4.1: Assessment Matrix

```markdown
# Recommendations: [Project Name]
*Created: YYYY-MM-DD*

## Assessment Summary

| Aspect | Status | Priority |
|--------|--------|----------|
| Architecture | 🟢🟡🔴 | |
| Code Quality | 🟢🟡🔴 | |
| Test Coverage | 🟢🟡🔴 | |
| Documentation | 🟢🟡🔴 | |
| Dependencies | 🟢🟡🔴 | |
| Security | 🟢🟡🔴 | |

## Recommended Actions

### Immediate (перед любыми изменениями)
1. [ ] [Action]

### Short-term (первые спринты)
1. [ ] [Action]

### Long-term (roadmap)
1. [ ] [Action]

## What NOT to Touch
⛔ [Area]: [Why, what happens if touched]
```

### Шаг 4.2: Приоритизация

**Матрица приоритетов:**

```
                 High Value
                     │
        ┌────────────┼────────────┐
        │   Quick    │   Strategic │
Low ────│   Wins     │   Investment│──── High
Effort  │            │             │   Effort
        ├────────────┼─────────────┤
        │   Consider │   Avoid     │
        │   Later    │   For Now   │
        └────────────┴─────────────┘
                 Low Value
```

---

## Фаза 5: Выход и Hand-off

### Шаг 5.1: Итоговые Артефакты

**Минимальный набор:**

- [ ] `/docs/Architecture.md` — карта системы
- [ ] `/docs/Context.md` — сжатый контекст
- [ ] `/docs/Recommendations.md` — что делать дальше

**Для сложных систем дополнительно:**

- [ ] Hot Spots Map
- [ ] Dependency Graph (визуализация)
- [ ] Data Flow Diagrams
- [ ] Glossary (термины предметной области)

### Шаг 5.2: Следующие Шаги

**После анализа:**

```
Анализ завершён
       ↓
Нужны изменения?
       ↓
[Рефакторинг] → refactoring.md (использовать Context.md)
[Новая фича] → feature.md (использовать Architecture.md)
[Миграция] → architecture-change.md (использовать Research.md)
[Фикс бага] → debugging.md (использовать Hot Spots)
```

---

## Антипаттерны Анализа Legacy

| Антипаттерн | Почему плохо | Как правильно |
|-------------|--------------|---------------|
| **Менять без анализа** | Ломаешь что не понимаешь | Сначала анализ |
| **Анализ без документации** | Забудешь через неделю | Документировать сразу |
| **Полный переписать** | Потеря business logic, долго | Инкрементальные изменения |
| **Игнорировать hot spots** | Сломаешь критичное | Карта рисков |
| **Не спрашивать авторов** | Упустишь контекст | Интервью если доступны |
| **Overengineering analysis** | Анализ превращается в проект | Time-boxed, достаточный уровень |

---

## Чеклист

### Перед Анализом

- [ ] Цель анализа понятна (зачем?)
- [ ] Доступ к коду есть
- [ ] Время на анализ выделено (time-box)

### Во Время Анализа

- [ ] @coder-expert делегирован
- [ ] Ключевые артефакты найдены
- [ ] Структура понятна
- [ ] Hot spots выявлены

### После Анализа

- [ ] Architecture.md создан
- [ ] Context.md создан
- [ ] Recommendations сформулированы
- [ ] Hand-off следующему workflow

---

## Quick Reference

```
Legacy System
      ↓
Первичный обзор (метрики, артефакты)
      ↓
Оценка сложности 🟢🟡🔴⚫
      ↓
@coder-expert анализ
      ↓
Документирование:
- Architecture.md
- Context.md  
- Hot Spots Map
      ↓
Рекомендации + приоритизация
      ↓
Hand-off к нужному workflow:
→ refactoring.md
→ feature.md
→ architecture-change.md
→ debugging.md
```

---

**Связанные файлы:**

- `.claude/skills/workflow-refactoring/SKILL.md` — если нужен рефакторинг после анализа
- `.claude/skills/workflow-architecture-change/SKILL.md` — если нужна миграция
- `.claude/skills/role-meta-architect/references/guide-context-management.md` — как работать с контекстом

---

**END OF WORKFLOW**
