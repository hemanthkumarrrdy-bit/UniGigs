import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Sliders, Save, CheckCircle2 } from 'lucide-react';

export default function AdminSettings() {
  const [platformFee, setPlatformFee] = useState('5');
  const [minBudget, setMinBudget] = useState('25');
  const [enableAi, setEnableAi] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/admin/settings')
      .then((res) => {
        if (res.data.success && res.data.settings) {
          res.data.settings.forEach(s => {
            if (s.key === 'platform_fee_percent') setPlatformFee(s.value);
            if (s.key === 'min_project_budget') setMinBudget(s.value);
            if (s.key === 'enable_ai_recommendations') setEnableAi(s.value === 'true');
            if (s.key === 'maintenance_mode') setMaintenanceMode(s.value === 'true');
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', { key: 'platform_fee_percent', value: platformFee });
      await api.put('/admin/settings', { key: 'min_project_budget', value: minBudget });
      await api.put('/admin/settings', { key: 'enable_ai_recommendations', value: String(enableAi) });
      await api.put('/admin/settings', { key: 'maintenance_mode', value: String(maintenanceMode) });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Platform Configuration & Parameters
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Adjust marketplace commission fees, minimum project thresholds, and AI feature flags
        </p>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          Settings successfully updated across the platform!
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-sm">
        
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
            Platform Commission Fee (%)
          </label>
          <input
            type="number"
            value={platformFee}
            onChange={(e) => setPlatformFee(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Default is 5% for student marketplace affordability.</p>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
            Minimum Allowed Project Budget ($ USD)
          </label>
          <input
            type="number"
            value={minBudget}
            onChange={(e) => setMinBudget(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
          />
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-4 text-xs">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block">AI Intelligent Matching & Proposals</span>
              <span className="text-slate-500 dark:text-slate-400">Enable algorithmic recommendation scoring and LLM proposal assistants</span>
            </div>
            <input
              type="checkbox"
              checked={enableAi}
              onChange={(e) => setEnableAi(e.target.checked)}
              className="rounded text-primary-600 focus:ring-primary-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 block">Maintenance Mode</span>
              <span className="text-slate-500 dark:text-slate-400">Temporarily restrict new user signups for database migrations</span>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="rounded text-rose-600 focus:ring-rose-500"
            />
          </label>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-500/20 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Platform Settings
          </button>
        </div>

      </form>

    </div>
  );
}
