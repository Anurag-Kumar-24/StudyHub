import React, { useMemo, useState } from 'react';
import { Droplets, Edit3, Plus, Trash2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWorkspace } from '../context/WorkspaceContext';
import { getTodayStr, offsetDateStr } from '../lib/calculations';
import type { MealRecord, MealType } from '../types';

const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export function MealTrackerView() {
  const {
    workspace,
    addMeal,
    updateMeal,
    deleteMeal,
    setWaterIntake,
    updatePreferences,
  } = useWorkspace();

  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [showMealModal, setShowMealModal] = useState(false);
  const [editingMealId, setEditingMealId] = useState<string | null>(null);

  const [mealType, setMealType] = useState<MealType>('Breakfast');
  const [foodItems, setFoodItems] = useState('');
  const [calories, setCalories] = useState(450);
  const [mealTime, setMealTime] = useState('08:30');
  const [mealNotes, setMealNotes] = useState('');

  const nutrition = useMemo(() => {
    if (!workspace) return null;
    const dayMeals = workspace.mealRecords.filter((m) => m.mealDate === selectedDate);
    const totalCalories = dayMeals.reduce((acc, m) => acc + m.calories, 0);
    const completedCategories = new Set(dayMeals.map((m) => m.mealType)).size;
    const waterMl = workspace.waterIntake.find((w) => w.date === selectedDate)?.amountMl || 0;

    const weeklySeries = Array.from({ length: 7 }, (_, i) => {
      const dateStr = offsetDateStr(i - 6);
      const d = new Date(`${dateStr}T00:00:00`);
      const cal = workspace.mealRecords
        .filter((m) => m.mealDate === dateStr)
        .reduce((acc, m) => acc + m.calories, 0);
      const water = workspace.waterIntake.find((w) => w.date === dateStr)?.amountMl || 0;
      return {
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        calories: cal,
        waterLiters: Number((water / 1000).toFixed(2)),
      };
    });

    return { dayMeals, totalCalories, completedCategories, waterMl, weeklySeries };
  }, [workspace, selectedDate]);

  if (!workspace || !nutrition) return null;

  const calPct = Math.min(
    100,
    Math.round((nutrition.totalCalories / Math.max(500, workspace.preferences.dailyCalorieGoal)) * 100)
  );
  const waterPct = Math.min(
    100,
    Math.round((nutrition.waterMl / Math.max(500, workspace.preferences.dailyWaterGoalMl)) * 100)
  );

  const openNewMeal = (defaultType: MealType = 'Breakfast') => {
    setEditingMealId(null);
    setMealType(defaultType);
    setFoodItems('');
    setCalories(450);
    setMealTime(
      defaultType === 'Breakfast'
        ? '08:30'
        : defaultType === 'Lunch'
          ? '13:00'
          : defaultType === 'Dinner'
            ? '20:00'
            : '16:30'
    );
    setMealNotes('');
    setShowMealModal(true);
  };

  const openEditMeal = (meal: MealRecord) => {
    setEditingMealId(meal.id);
    setMealType(meal.mealType);
    setFoodItems(meal.foodItems);
    setCalories(meal.calories);
    setMealTime(meal.mealTime);
    setMealNotes(meal.notes);
    setShowMealModal(true);
  };

  const handleSaveMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodItems.trim()) return;
    if (editingMealId) {
      await updateMeal(editingMealId, {
        mealType,
        foodItems: foodItems.trim(),
        calories: Number(calories) || 0,
        mealTime,
        mealDate: selectedDate,
        notes: mealNotes.trim(),
      });
    } else {
      await addMeal({
        mealType,
        foodItems: foodItems.trim(),
        calories: Number(calories) || 0,
        mealTime,
        mealDate: selectedDate,
        notes: mealNotes.trim(),
      });
    }
    setShowMealModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Daily Meal Tracker</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
            Log meals across Breakfast, Lunch, Dinner, and Snacks alongside daily water intake.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => openNewMeal('Breakfast')}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Meal Entry</span>
          </button>
        </div>
      </div>

      {/* Summary KPIs + Water Intake Control */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span>Total Daily Calories</span>
            <span className="font-mono tabular-nums">{calPct}% of goal</span>
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums">
            {nutrition.totalCalories}
            <span className="text-sm font-normal text-slate-400"> / {workspace.preferences.dailyCalorieGoal} kcal</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
            <div className="h-full bg-violet-600 rounded-full" style={{ width: `${calPct}%` }} />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span>Calorie Goal:</span>
            <input
              type="number"
              min={800}
              max={6000}
              step={50}
              value={workspace.preferences.dailyCalorieGoal}
              onChange={(e) =>
                updatePreferences({ dailyCalorieGoal: Math.max(800, Number(e.target.value) || 2200) })
              }
              className="w-20 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 font-mono text-right"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-2.5">
          <div className="text-xs text-slate-500 dark:text-zinc-400">Meals Completed</div>
          <div className="font-mono text-2xl font-bold tabular-nums">
            {nutrition.completedCategories} / 4
            <span className="text-sm font-normal text-slate-400"> categories</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-zinc-400">
            {nutrition.dayMeals.length} food entr{nutrition.dayMeals.length === 1 ? 'y' : 'ies'} logged on {selectedDate}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-500" />
              <span>Water Intake</span>
            </span>
            <span className="font-mono tabular-nums">{waterPct}%</span>
          </div>
          <div className="font-mono text-2xl font-bold tabular-nums">
            {nutrition.waterMl}
            <span className="text-sm font-normal text-slate-400"> / {workspace.preferences.dailyWaterGoalMl} ml</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
            <div className="h-full bg-sky-500 rounded-full" style={{ width: `${waterPct}%` }} />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setWaterIntake(selectedDate, nutrition.waterMl + 250)}
              className="px-2.5 py-1 rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-400 text-xs font-mono font-semibold hover:bg-sky-500/25 cursor-pointer"
            >
              +250 ml
            </button>
            <button
              type="button"
              onClick={() => setWaterIntake(selectedDate, nutrition.waterMl + 500)}
              className="px-2.5 py-1 rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-400 text-xs font-mono font-semibold hover:bg-sky-500/25 cursor-pointer"
            >
              +500 ml
            </button>
            <button
              type="button"
              onClick={() => setWaterIntake(selectedDate, Math.max(0, nutrition.waterMl - 250))}
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-zinc-800 text-xs font-mono cursor-pointer"
            >
              -250 ml
            </button>
          </div>
        </div>
      </div>

      {/* 4 Meal Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MEAL_TYPES.map((type) => {
          const items = nutrition.dayMeals.filter((m) => m.mealType === type);
          const typeCal = items.reduce((a, m) => a + m.calories, 0);
          return (
            <div
              key={type}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
                <div>
                  <h2 className="font-display text-base font-semibold">{type}</h2>
                  <div className="text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
                    {typeCal} kcal · {items.length} item{items.length === 1 ? '' : 's'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openNewMeal(type)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-900 text-xs font-medium cursor-pointer"
                >
                  + Add
                </button>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400 py-3">
                  No {type.toLowerCase()} logged for {selectedDate}.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                  {items.map((m) => (
                    <div key={m.id} className="py-2.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{m.foodItems}</div>
                        <div className="text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
                          {m.mealTime} · {m.calories} kcal {m.notes ? `· ${m.notes}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditMeal(m)}
                          aria-label="Edit meal"
                          className="p-1.5 text-slate-400 hover:text-violet-500 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMeal(m.id)}
                          aria-label="Delete meal"
                          className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Weekly Nutrition Overview Chart */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-5 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold">Weekly Nutrition Overview</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">7-day calorie intake trend</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={nutrition.weeklySeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(113,113,122,0.2)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#f4f4f5',
                }}
              />
              <Area
                type="monotone"
                dataKey="calories"
                name="Calories (kcal)"
                stroke="#22C55E"
                fill="#22C55E"
                fillOpacity={0.18}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Add / Edit Meal Modal */}
      {showMealModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111116] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">
              {editingMealId ? 'Edit Meal Entry' : 'Log Meal Entry'}
            </h2>
            <form onSubmit={handleSaveMeal} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Meal Type</label>
                  <select
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value as MealType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                  >
                    {MEAL_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Time</label>
                  <input
                    type="time"
                    value={mealTime}
                    onChange={(e) => setMealTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Food Items</label>
                <input
                  type="text"
                  required
                  value={foodItems}
                  onChange={(e) => setFoodItems(e.target.value)}
                  placeholder="e.g. Oatmeal, banana, and almonds"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Approx. Calories (kcal)</label>
                  <input
                    type="number"
                    min={0}
                    max={4000}
                    value={calories}
                    onChange={(e) => setCalories(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Notes</label>
                  <input
                    type="text"
                    value={mealNotes}
                    onChange={(e) => setMealNotes(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMealModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {editingMealId ? 'Update Entry' : 'Save Meal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
