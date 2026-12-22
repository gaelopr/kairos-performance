import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { ApiError, apiRequest } from '../../lib/api.ts';
import type { RecipeCategory } from '../../lib/nutrition/recipeDatabase.ts';
import type { RecipeIngredient, RecipeItem } from '../../types/domain.ts';
import { Panel } from '../ui/Primitives.tsx';

export const RECIPE_CATEGORIES: Array<RecipeCategory | 'all' | 'custom'> = [
  'all',
  'custom',
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'smoothie',
  'salad',
  'high-protein',
];

interface CustomRecipeFormProps {
  onClose: () => void;
  onCreated: (created: RecipeItem) => void;
  onError: (message: string | null) => void;
}

export const CustomRecipeForm: React.FC<CustomRecipeFormProps> = ({
  onClose,
  onCreated,
  onError,
}) => {
  const { setData } = useAuth();
  const { language, t } = useAppPreferences();
  const { openPaywall } = useBilling();

  const [rTitle, setRTitle] = useState('');
  const [rCat, setRCat] = useState<RecipeCategory>('lunch');
  const [rCuisine, setRCuisine] = useState('Homemade');
  const [rServings, setRServings] = useState(1);
  const [rPrepMin, setRPrepMin] = useState(15);
  const [rCal, setRCal] = useState('');
  const [rProt, setRProt] = useState('');
  const [rCarbs, setRCarbs] = useState('');
  const [rFat, setRFat] = useState('');
  const [rFiber, setRFiber] = useState('');
  const [rInstructions, setRInstructions] = useState('');
  const [rIngredients, setRIngredients] = useState<RecipeIngredient[]>([
    { name: '', amount: '100g', calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  ]);
  const [savingRecipe, setSavingRecipe] = useState(false);

  const handleAutoSumRecipeMacros = () => {
    const servings = Math.max(1, Number(rServings) || 1);
    const totalCal = rIngredients.reduce((s, i) => s + (Number(i.calories) || 0), 0);
    const totalP = rIngredients.reduce((s, i) => s + (Number(i.proteinG) || 0), 0);
    const totalC = rIngredients.reduce((s, i) => s + (Number(i.carbsG) || 0), 0);
    const totalF = rIngredients.reduce((s, i) => s + (Number(i.fatG) || 0), 0);
    setRCal(String(Math.round(totalCal / servings)));
    setRProt(String(Math.round((totalP / servings) * 10) / 10));
    setRCarbs(String(Math.round((totalC / servings) * 10) / 10));
    setRFat(String(Math.round((totalF / servings) * 10) / 10));
  };

  const handleSaveCustomRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rTitle.trim()) return;
    setSavingRecipe(true);
    onError(null);
    try {
      const cleanIngredients = rIngredients.filter((ing) => ing.name.trim());
      const created = await apiRequest<RecipeItem>('/api/physical/recipes', {
        method: 'POST',
        body: JSON.stringify({
          title: rTitle.trim(),
          category: rCat,
          cuisine: rCuisine.trim() || 'Homemade',
          servings: Math.max(1, Number(rServings) || 1),
          prepMinutes: Math.max(1, Number(rPrepMin) || 15),
          caloriesPerServing: Math.max(0, Math.round(Number(rCal) || 0)),
          proteinG: Number(rProt) || 0,
          carbsG: Number(rCarbs) || 0,
          fatG: Number(rFat) || 0,
          fiberG: Number(rFiber) || 0,
          ingredientsJson: cleanIngredients,
          instructions: rInstructions.trim(),
          language,
        }),
      });
      setData((prev) => (prev ? { ...prev, recipes: [created, ...prev.recipes] } : prev));
      setRTitle('');
      setRCal('');
      setRProt('');
      setRCarbs('');
      setRFat('');
      setRFiber('');
      setRInstructions('');
      setRIngredients([{ name: '', amount: '100g', calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }]);
      onCreated(created);
    } catch (err: unknown) {
      const apiErr = err as { status?: number; code?: string; message?: string };
      const isProRequired =
        (err instanceof ApiError && (err.status === 403 || err.code === 'PRO_REQUIRED')) ||
        apiErr?.code === 'PRO_REQUIRED';
      if (isProRequired) {
        openPaywall('limits');
        return;
      }
      onError(apiErr?.message || t.physicalSuite.nutrition.catalog.saveCustomRecipeError);
    } finally {
      setSavingRecipe(false);
    }
  };

  return (
    <Panel className="p-4 sm:p-5 space-y-4 border-teal-deep/50 dark:border-teal-muted/50">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-[#161615] dark:text-ivory">{t.physical.createRecipe}</h3>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] sm:min-h-0 px-2 inline-flex items-center text-xs text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
        >
          {t.physical.closeBtn}
        </button>
      </div>
      <form onSubmit={handleSaveCustomRecipe} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          <input
            type="text"
            required
            value={rTitle}
            onChange={(e) => setRTitle(e.target.value)}
            placeholder={t.physical.foodName}
            className="sm:col-span-2 min-h-[44px] px-3 py-2 text-sm border rounded-xl"
          />
          <select
            value={rCat}
            onChange={(e) => setRCat(e.target.value as RecipeCategory)}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl"
          >
            {RECIPE_CATEGORIES.filter((c) => c !== 'all' && c !== 'custom').map((c) => (
              <option key={c} value={c}>
                {t.physical.categories[c] || c}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={24}
            value={rServings}
            onChange={(e) => setRServings(Number(e.target.value) || 1)}
            placeholder={t.physical.servingsCount}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="number"
            min={1}
            value={rPrepMin}
            onChange={(e) => setRPrepMin(Number(e.target.value) || 15)}
            placeholder={t.physical.prepMinutes}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
        </div>

        <div className="space-y-2 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#161615] dark:text-ivory">{t.physical.ingredients}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAutoSumRecipeMacros}
                className="min-h-[44px] sm:min-h-[34px] px-3 py-1 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] text-xs font-medium text-teal-deep hover:bg-[#E7E4DC] dark:bg-[#202024] dark:border-[#27272A] dark:text-teal-muted dark:hover:bg-[#29292E]"
              >
                {t.physical.autoSumMacros}
              </button>
              <button
                type="button"
                onClick={() =>
                  setRIngredients((prev) => [
                    ...prev,
                    { name: '', amount: '100g', calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
                  ])
                }
                className="min-h-[44px] sm:min-h-[34px] px-3 py-1 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] text-xs font-medium text-[#161615] hover:bg-[#E7E4DC] dark:bg-[#202024] dark:border-[#27272A] dark:text-ivory"
              >
                + {t.physical.addIngredient}
              </button>
            </div>
          </div>

          {rIngredients.map((ing, idx) => (
            <div key={idx} className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 items-center">
              <input
                type="text"
                value={ing.name}
                onChange={(e) =>
                  setRIngredients((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item))
                  )
                }
                placeholder="Ingredient"
                className="col-span-4 sm:col-span-4 min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg"
              />
              <input
                type="text"
                value={ing.amount}
                onChange={(e) =>
                  setRIngredients((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, amount: e.target.value } : item))
                  )
                }
                placeholder="100g"
                className="col-span-2 sm:col-span-2 min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg"
              />
              <input
                type="number"
                min={0}
                value={ing.calories || ''}
                onChange={(e) =>
                  setRIngredients((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, calories: Number(e.target.value) || 0 } : item))
                  )
                }
                placeholder="kcal"
                className="col-span-2 sm:col-span-2 min-h-[44px] sm:min-h-[40px] px-2 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                step="0.5"
                value={ing.proteinG || ''}
                onChange={(e) =>
                  setRIngredients((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, proteinG: Number(e.target.value) || 0 } : item))
                  )
                }
                placeholder="P(g)"
                className="col-span-1 sm:col-span-1 min-h-[44px] sm:min-h-[40px] px-2 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                step="0.5"
                value={ing.carbsG || ''}
                onChange={(e) =>
                  setRIngredients((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, carbsG: Number(e.target.value) || 0 } : item))
                  )
                }
                placeholder="C(g)"
                className="col-span-1 sm:col-span-1 min-h-[44px] sm:min-h-[40px] px-2 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                step="0.5"
                value={ing.fatG || ''}
                onChange={(e) =>
                  setRIngredients((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, fatG: Number(e.target.value) || 0 } : item))
                  )
                }
                placeholder="F(g)"
                className="col-span-1 sm:col-span-1 min-h-[44px] sm:min-h-[40px] px-2 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <button
                type="button"
                onClick={() => setRIngredients((prev) => prev.filter((_, i) => i !== idx))}
                className="col-span-1 min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-0 flex items-center justify-center text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                aria-label="Remove ingredient"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          <input
            type="text"
            value={rCuisine}
            onChange={(e) => setRCuisine(e.target.value)}
            placeholder="Cuisine"
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl"
          />
          <input
            type="number"
            min={0}
            required
            value={rCal}
            onChange={(e) => setRCal(e.target.value)}
            placeholder="kcal / serv"
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="number"
            min={0}
            step="0.1"
            value={rProt}
            onChange={(e) => setRProt(e.target.value)}
            placeholder="P (g)"
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="number"
            min={0}
            step="0.1"
            value={rCarbs}
            onChange={(e) => setRCarbs(e.target.value)}
            placeholder="C (g)"
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="number"
            min={0}
            step="0.1"
            value={rFat}
            onChange={(e) => setRFat(e.target.value)}
            placeholder="F (g)"
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="number"
            min={0}
            step="0.1"
            value={rFiber}
            onChange={(e) => setRFiber(e.target.value)}
            placeholder="Fiber (g)"
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
        </div>

        <textarea
          rows={2}
          value={rInstructions}
          onChange={(e) => setRInstructions(e.target.value)}
          placeholder={t.physical.instructions}
          className="w-full px-3 py-2 text-sm border rounded-xl"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingRecipe}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7] disabled:opacity-50"
          >
            {t.physical.saveCustomRecipe}
          </button>
        </div>
      </form>
    </Panel>
  );
};
