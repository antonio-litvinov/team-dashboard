# Design System — Light & Clean SaaS UI

Стиль вдохновлён продуктами Linear, Vercel, Stripe Dashboard, Notion.
Принцип: **максимум информации, ноль визуального шума.**

---

## Философия

- Интерфейс не должен привлекать внимание к себе — только к данным
- Белые карточки на мягком сером фоне создают глубину без теней-"туч"
- Акцентный цвет — один (indigo), остальное — семантика (success/warning/danger)
- Все интерактивные состояния — мягкие, не резкие

---

## Цвета

### Семантическая палитра

| Роль       | HEX       | Tailwind        | Применение                                 |
|------------|-----------|-----------------|---------------------------------------------|
| Primary    | `#6366f1` | `indigo-500`    | Акцент, активные состояния, основные графики |
| Secondary  | `#06b6d4` | `cyan-500`      | Вторичные графики, ссылки                   |
| Success    | `#10b981` | `emerald-500`   | Позитивные метрики, "выполнено", "в норме"  |
| Warning    | `#f59e0b` | `amber-500`     | Предупреждения, "под риском"                |
| Danger     | `#ef4444` | `red-500`       | Негативные метрики, "не выполнено", перерасход |
| Purple     | `#8b5cf6` | `violet-500`    | Третичный цвет графиков                     |
| Pink       | `#ec4899` | `pink-500`      | Четвертичный цвет графиков                  |
| Slate      | `#64748b` | `slate-500`     | Приглушённый текст, нейтральные элементы    |

Порядок цветов для графиков: `["#6366f1", "#06b6d4", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#ec4899", "#64748b"]`

### Поверхности

| Роль              | Класс / значение                              |
|-------------------|-----------------------------------------------|
| Фон страницы      | `bg-gray-50` (#f9fafb)                        |
| Карточка          | `bg-white border border-gray-100 shadow-sm`   |
| Карточка (hover)  | `hover:shadow-md transition-shadow`           |
| Разделитель       | `border-gray-100` или `divide-gray-100`       |
| Мягкий фон строки | `bg-gray-50/50`                               |

### Состояния бейджей (пастельный стиль)

```
completed  → bg-emerald-50  text-emerald-700  border-emerald-200
on-track   → bg-indigo-50   text-indigo-700   border-indigo-200
at-risk    → bg-amber-50    text-amber-700    border-amber-200
off-track  → bg-red-50      text-red-700      border-red-200
```

---

## Типографика

Шрифт: **Inter** (`'Inter', system-ui, -apple-system, sans-serif`)

| Роль                | Классы                                              |
|---------------------|-----------------------------------------------------|
| Заголовок страницы  | `text-2xl font-bold text-gray-800`                  |
| Подзаголовок        | `text-sm text-gray-400`                             |
| Заголовок секции    | `text-xs font-semibold text-gray-500 uppercase tracking-wider` |
| KPI-значение        | `text-3xl font-bold text-gray-800`                  |
| KPI-лейбл           | `text-xs font-semibold tracking-wide uppercase text-gray-400` |
| Основной текст      | `text-sm text-gray-600`                             |
| Приглушённый текст  | `text-xs text-gray-400`                             |
| Заголовок таблицы   | `text-xs font-medium text-gray-400 uppercase`       |
| Ячейка таблицы      | `text-sm text-gray-700`                             |

---

## Радиус и тени

| Элемент         | Значение                    |
|-----------------|-----------------------------|
| Карточка        | `rounded-2xl`               |
| Кнопка/пилюля   | `rounded-full` или `rounded-lg` |
| Поле ввода      | `rounded-lg`                |
| Бейдж           | `rounded-full`              |
| Тень карточки   | `shadow-sm` → hover `shadow-md` |
| Тень модала     | `shadow-xl`                 |

---

## Отступы и сетка

| Роль                      | Значение               |
|---------------------------|------------------------|
| Паддинг страницы          | `p-6`                  |
| Максимальная ширина        | `max-w-7xl mx-auto`    |
| Паддинг карточки          | `p-5`                  |
| Зазор KPI-карточек        | `gap-4`                |
| Зазор секций с графиками  | `gap-6`                |
| Вертикальный ритм секций  | `mb-6` — `mb-8`        |
| Сетка KPI                 | `grid grid-cols-2 md:grid-cols-4` |
| Сетка графиков            | `grid grid-cols-1 lg:grid-cols-2` |

---

## Компоненты

### KPI-карточка

```jsx
const KpiCard = ({ label, value, sub, color, icon }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-1 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <span className="text-xs font-semibold tracking-wide uppercase text-gray-400">{label}</span>
      <span className="text-lg" style={{ color }}>{icon}</span>
    </div>
    <span className="text-3xl font-bold text-gray-800">{value}</span>
    {sub && <span className="text-xs text-gray-400">{sub}</span>}
  </div>
);
```

### Фильтр-пилюля

```jsx
const FilterPill = ({ label, active, onClick }) => (
  <button onClick={onClick}
    className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${
      active
        ? "bg-indigo-50 text-indigo-700 border-indigo-200"
        : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
    }`}>
    {label}
  </button>
);
```

Группы фильтров разделяются вертикальным разделителем: `<div className="w-px h-6 bg-gray-200" />`

### Таб-бар

```jsx
<div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100 w-fit">
  {tabs.map((t) => (
    <button key={t.id} onClick={() => setActiveTab(t.id)}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
        activeTab === t.id ? "bg-indigo-50 text-indigo-700" : "text-gray-500 hover:text-gray-700"
      }`}>
      {t.label}
    </button>
  ))}
</div>
```

### Статус-бейдж

```jsx
const StatusBadge = ({ status }) => {
  const styles = {
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    "on-track": "bg-indigo-50 text-indigo-700 border-indigo-200",
    "at-risk":  "bg-amber-50 text-amber-700 border-amber-200",
    "off-track":"bg-red-50 text-red-700 border-red-200",
  };
  const labels = {
    completed: "Выполнено", "on-track": "В норме",
    "at-risk": "Под риском", "off-track": "Отстаёт",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {labels[status] || status}
    </span>
  );
};
```

### Прогресс-бар

```jsx
const ProgressBar = ({ value, max, color = "#6366f1" }) => {
  const pct = Math.min((value / max) * 100, 100);
  const barColor = pct > 90 ? "#ef4444" : pct > 75 ? "#f59e0b" : color;
  return (
    <div className="w-full bg-gray-100 rounded-full h-2">
      <div className="h-2 rounded-full transition-all"
           style={{ width: `${pct}%`, backgroundColor: barColor }} />
    </div>
  );
};
```

### Таблица данных

```jsx
<table className="w-full text-sm">
  <thead>
    <tr className="border-b border-gray-100">
      <th className="text-left py-2 px-3 text-gray-400 font-medium text-xs uppercase">Колонка</th>
    </tr>
  </thead>
  <tbody>
    {rows.map((row, i) => (
      <tr key={i} className={i % 2 === 0 ? "bg-gray-50/50" : ""}>
        <td className="py-2 px-3 font-medium text-gray-700">{row.name}</td>
      </tr>
    ))}
  </tbody>
</table>
```

---

## Правила для графиков (Recharts)

- Сетка: `strokeDasharray="3 3" stroke="#f1f5f9"` — еле видная
- Оси: `tick={{ fontSize: 11, fill: "#94a3b8" }}`
- Тултип: `contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}`
- Вертикальные бары: `radius={[6, 6, 0, 0]}`
- Горизонтальные бары: `radius={[0, 6, 6, 0]}`
- Area-графики: gradient fill от stroke-цвета (opacity 0.2) до 0
- Линии: `strokeWidth={2}`, точки `r={4}`
- Высота: 280px стандарт, 300px для больших. Максимум 350px

### Chart.js (HTML-режим)

```js
Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
Chart.defaults.font.size = 11;
Chart.defaults.color = "#94a3b8";
// grid
{ color: "#f1f5f9", drawBorder: false }
// bars
{ borderRadius: 6 }
// tooltip
{ backgroundColor: "#fff", borderColor: "#e2e8f0", titleColor: "#334155", bodyColor: "#64748b" }
```

---

## Структура страницы

```
┌─ Header (заголовок + подзаголовок) ─────────────────┐
├─ Фильтры (пилюли, разделённые divider'ами) ──────────┤
├─ Табы (если несколько вью) ──────────────────────────┤
├─ KPI-карточки (grid-row) ────────────────────────────┤
├─ Графики (2-колоночная сетка карточек) ───────────────┤
├─ Таблицы (full-width карточки, если нужны) ───────────┤
└─ Footer (приглушённый, по центру, мелкий текст) ──────┘
```

---

## Do / Don't

| Do ✓                                          | Don't ✗                                         |
|-----------------------------------------------|-------------------------------------------------|
| `shadow-sm` на карточках                      | Тяжёлые тени `shadow-lg` на обычных карточках   |
| Пастельные бейджи (`bg-emerald-50`)           | Яркие заливки (`bg-green-500 text-white`)       |
| `rounded-2xl` на карточках                    | `rounded` или `rounded-md` на карточках         |
| Мягкий `gray-50` фон страницы                 | Чисто белый или тёмный фон страницы             |
| Один акцентный цвет (indigo)                  | Несколько ярких акцентов вразнобой              |
| Uppercase + tracking-wider для лейблов        | Обычный регистр для мелких системных лейблов    |
| `transition-shadow` и `transition-all`        | Резкие переходы состояний без анимации          |
