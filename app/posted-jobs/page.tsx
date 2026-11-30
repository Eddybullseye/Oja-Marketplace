'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Navigation } from '@/components/Navigation';
import { BottomNav } from '@/components/BottomNav';
import { useAuth } from '@/components/AuthProvider';
import {
  getMyPostedJobs,
  updateJobApplicationStatus,
  PostedJob,
} from '@/lib/api';
import {
  Briefcase,
  MapPin,
  Calendar,
  DollarSign,
  Users,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';

export default function PostedJobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<PostedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMyPostedJobs(user?.email);
      setJobs(data);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleApplicationAction = async (
    jobId: string,
    appId: string,
    status: 'accepted' | 'rejected',
  ) => {
    setUpdatingId(appId);
    try {
      await updateJobApplicationStatus(jobId, appId, status);
      await loadJobs();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 pb-24 md:pb-12">
      <Navigation />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-zinc-50">
              My Posted Jobs
            </h1>
            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
              Track your job requests and review applications from workers.
            </p>
          </div>
          <button
            onClick={loadJobs}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-700 dark:text-zinc-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading your posted jobs...
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-100 dark:border-zinc-800 p-12 text-center">
            <Briefcase className="w-10 h-10 text-gray-300 dark:text-zinc-600 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-zinc-100">
              No posted jobs yet
            </h2>
            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
              Click &ldquo;Post a Job&rdquo; in the top navigation bar to create your first job request.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-100 dark:border-zinc-800 p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-lg font-bold text-gray-900 dark:text-zinc-50">
                        {job.title}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary dark:text-teal-400">
                        {job.category}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          job.status === 'open'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>
                    {job.description && (
                      <p className="text-sm text-gray-600 dark:text-zinc-400 mt-2">
                        {job.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-zinc-400 mt-3">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.location}
                      </span>
                      {job.budget !== undefined && (
                        <span className="inline-flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5" />
                          ₦{job.budget.toLocaleString()}
                        </span>
                      )}
                      {job.scheduledDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {job.scheduledDate}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-700 dark:text-zinc-200 bg-gray-100 dark:bg-zinc-800 px-3 py-1.5 rounded-full">
                    <Users className="w-4 h-4" />
                    {job.applications.length}{' '}
                    {job.applications.length === 1 ? 'Application' : 'Applications'}
                  </div>
                </div>

                <div className="mt-5 pt-5 border-t border-gray-100 dark:border-zinc-800">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
                    Worker Applications
                  </h3>
                  {job.applications.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-zinc-400">
                      No workers have applied yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {job.applications.map((app) => (
                        <div
                          key={app.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-gray-50 dark:bg-zinc-800/60 border border-gray-100 dark:border-zinc-800"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm text-gray-900 dark:text-zinc-100">
                                {app.workerName}
                              </span>
                              {app.proposedBudget !== undefined && (
                                <span className="text-xs font-medium text-primary dark:text-teal-400">
                                  • ₦{app.proposedBudget.toLocaleString()}
                                </span>
                              )}
                              <span
                                className={`text-xs font-semibold capitalize px-2 py-0.5 rounded-full ${
                                  app.status === 'accepted'
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                                    : app.status === 'rejected'
                                    ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400'
                                    : 'bg-gray-200 text-gray-700 dark:bg-zinc-700 dark:text-zinc-300'
                                }`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-zinc-300 mt-1">
                              {app.message}
                            </p>
                          </div>

                          {app.status === 'pending' && (
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                disabled={updatingId === app.id}
                                onClick={() =>
                                  handleApplicationAction(job.id, app.id, 'accepted')
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-primary text-white hover:opacity-90 disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Accept
                              </button>
                              <button
                                disabled={updatingId === app.id}
                                onClick={() =>
                                  handleApplicationAction(job.id, app.id, 'rejected')
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
}
