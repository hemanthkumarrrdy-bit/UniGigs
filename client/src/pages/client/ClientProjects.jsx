import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Briefcase,
  PlusCircle,
  Users,
  DollarSign,
  Clock,
  Trash2,
  Edit2,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

export default function ClientProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProjects = () => {
    setLoading(true);
    api.get('/projects/my-projects')
      .then((res) => {
        if (res.data.success) {
          setProjects(res.data.projects || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project listing?')) return;
    try {
      await api.delete(`/projects/${id}`);
      loadProjects();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Posted Projects
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage your project listings, view proposals, and track progress
          </p>
        </div>

        <Link
          to="/client/post-project"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-500/20 transition-all"
        >
          <PlusCircle className="w-4 h-4" />
          Post New Project
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 bg-white dark:bg-slate-800 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
          <Briefcase className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No projects posted yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Create your first project to begin receiving applications from university talent.
          </p>
          <Link
            to="/client/post-project"
            className="px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-semibold inline-block"
          >
            Post a Project
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4 hover:shadow-md transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-600 text-[11px] font-bold">
                      {proj.category?.name || 'General Project'}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      proj.status === 'Open' ? 'bg-emerald-50 text-emerald-600' : 'bg-primary-50 text-primary-600'
                    }`}>
                      ● {proj.status}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {proj.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-slate-900 dark:text-white">
                    ${proj.budget}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {proj.description}
              </p>

              {/* Meta row & actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 text-xs">
                <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1 font-semibold text-primary-600 dark:text-primary-400">
                    <Users className="w-3.5 h-3.5" />
                    {proj.proposals_count || 0} Proposals
                  </span>
                  <span>•</span>
                  <span>Duration: {proj.project_duration}</span>
                  <span>•</span>
                  <span>Posted: {new Date(proj.created_at).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to={`/gigs/${proj.id}`}
                    className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold flex items-center gap-1"
                  >
                    Public Page <ExternalLink className="w-3.5 h-3.5" />
                  </Link>

                  <Link
                    to="/client/applications"
                    className="px-3.5 py-1.5 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 font-bold hover:bg-primary-100"
                  >
                    View Proposals ({proj.proposals_count || 0})
                  </Link>

                  <button
                    onClick={() => handleDelete(proj.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
