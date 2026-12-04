import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { DEFAULT_CATEGORIES } from '../../constants/categories';
import {
  Briefcase,
  Sparkles,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  X
} from 'lucide-react';

export default function PostProjectPage() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(DEFAULT_CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [paymentType, setPaymentType] = useState('fixed');
  const [projectDuration, setProjectDuration] = useState('2-3 weeks');
  const [experienceLevel, setExperienceLevel] = useState('all');
  const [workLocation, setWorkLocation] = useState('Remote');
  const [isRemote, setIsRemote] = useState(true);
  const [skills, setSkills] = useState(['React.js', 'Tailwind CSS']);
  const [skillInput, setSkillInput] = useState('');

  const [loadingAi, setLoadingAi] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories')
      .then(res => {
        const fetched = res.data.categories;
        const cats = Array.isArray(fetched) && fetched.length > 0 ? fetched : DEFAULT_CATEGORIES;
        setCategories(cats);
        if (cats.length > 0) setCategoryId(cats[0].id);
      })
      .catch(() => {
        setCategories(DEFAULT_CATEGORIES);
        setCategoryId(DEFAULT_CATEGORIES[0].id);
      });
  }, []);

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  // AI Project Description Generator
  const handleGenerateAiDescription = async () => {
    if (!title.trim()) {
      setError('Please enter a project title first before generating AI description.');
      return;
    }
    setLoadingAi(true);
    setError('');

    try {
      const selectedCat = categories.find(c => c.id === categoryId);
      const res = await api.post('/ai/generate-project-desc', {
        title,
        category: selectedCat ? selectedCat.name : 'Web Development',
        budget,
        duration: projectDuration,
        skills
      });
      if (res.data.success) {
        setDescription(res.data.description || res.data.draft || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !budget) {
      setError('Please provide title, description, and budget.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await api.post('/projects', {
        title,
        category_id: categoryId,
        description,
        budget: parseFloat(budget),
        payment_type: paymentType,
        project_duration: projectDuration,
        experience_level: experienceLevel,
        work_location: workLocation,
        is_remote: isRemote,
        skills
      });

      if (res.data.success) {
        navigate('/client/projects');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Post a New Freelance Project
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Publish your project requirement to thousands of verified student developers and designers
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-6 shadow-sm">
        
        {/* Project Title */}
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
            Project Title
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Modern E-Commerce Analytics Dashboard with React & Tailwind"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 font-semibold"
          />
        </div>

        {/* Category & Budget */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Estimated Budget ($ USD)
            </label>
            <input
              type="number"
              required
              placeholder="e.g. 500"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* AI Generator Helper Button */}
        <div className="flex items-center justify-between pt-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Project Description & Specifications
          </label>
          <button
            type="button"
            onClick={handleGenerateAiDescription}
            disabled={loadingAi}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 font-semibold text-xs hover:bg-primary-100 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loadingAi ? 'Drafting specs with AI...' : 'Generate Description with AI Assistant'}
          </button>
        </div>

        {/* Description Textarea */}
        <textarea
          rows={7}
          required
          placeholder="Detail the deliverables, responsibilities, technical stacks, and expectations..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 leading-relaxed font-mono"
        />

        {/* Required Skills input */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
            Required Skills
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {skills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 text-xs font-semibold"
              >
                {s}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(s)}
                  className="hover:text-rose-500"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add skill tag (e.g. Next.js, Figma, Python)..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200"
            >
              Add
            </button>
          </div>
        </div>

        {/* Duration & Experience level */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Project Duration
            </label>
            <select
              value={projectDuration}
              onChange={(e) => setProjectDuration(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            >
              <option value="1 week">Less than 1 week</option>
              <option value="1-2 weeks">1 to 2 weeks</option>
              <option value="2-3 weeks">2 to 3 weeks</option>
              <option value="1 month">1 month</option>
              <option value="1-3 months">1 to 3 months</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              Target Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            >
              <option value="all">All University Levels</option>
              <option value="beginner">Beginner Students</option>
              <option value="intermediate">Intermediate / Seniors</option>
              <option value="expert">Experienced Freelancers</option>
            </select>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-500/20 transition-all hover:scale-[1.02]"
          >
            {submitting ? 'Publishing Project...' : 'Publish Project Listing'}
          </button>
        </div>

      </form>

    </div>
  );
}
