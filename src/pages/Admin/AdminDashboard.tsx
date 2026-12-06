
import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  Palette,
  Compass,
  Layers,
  Heart,
  Sparkles,
  Brain,
  BarChart3,
  RefreshCw,
  CalendarDays,
} from 'lucide-react'

import { supabase } from '../../services/Supabase'

type CurrentMetrics = {
  total_users: number
  total_user_palettes: number
  discover_palettes: number
  palettes_with_shade_cards: number
  total_shade_cards: number
  current_favourites: number
  user_ai_palettes: number
  admin_ai_palettes: number
  total_colour_intelligence_runs: number
  unique_palettes_analysed: number
}

type PeriodMetrics = {
  registrations: number
  palettes_created: number
  curated_palettes_first_published: number
  palettes_gaining_shade_cards: number
  shade_cards_created: number
  favourites_added: number
  favourites_removed: number
  user_ai_palettes_saved: number
  admin_ai_palettes_saved: number
  colour_intelligence_runs: number
  unique_palettes_analysed: number
}

type Period = 'today' | 'last_7_days' | 'last_30_days' | 'all_time' | 'custom'

const EMPTY_CURRENT: CurrentMetrics = {
  total_users: 0,
  total_user_palettes: 0,
  discover_palettes: 0,
  palettes_with_shade_cards: 0,
  total_shade_cards: 0,
  current_favourites: 0,
  user_ai_palettes: 0,
  admin_ai_palettes: 0,
  total_colour_intelligence_runs: 0,
  unique_palettes_analysed: 0,
}

const EMPTY_PERIOD: PeriodMetrics = {
  registrations: 0,
  palettes_created: 0,
  curated_palettes_first_published: 0,
  palettes_gaining_shade_cards: 0,
  shade_cards_created: 0,
  favourites_added: 0,
  favourites_removed: 0,
  user_ai_palettes_saved: 0,
  admin_ai_palettes_saved: 0,
  colour_intelligence_runs: 0,
  unique_palettes_analysed: 0,
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string
  value: number
  description: string
  icon: React.ElementType
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-900">
            {value.toLocaleString('en-IN')}
          </h3>
        </div>

        <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  )
}

function ActivityMetric({
  title,
  value,
}: {
  title: string
  value: number
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <span className="text-sm text-slate-600">{title}</span>
      <span className="text-sm font-semibold text-slate-900">
        {value.toLocaleString('en-IN')}
      </span>
    </div>
  )
}

function AdminDashboard() {
  const [currentMetrics, setCurrentMetrics] =
    useState<CurrentMetrics>(EMPTY_CURRENT)

  const [periodMetrics, setPeriodMetrics] =
    useState<PeriodMetrics>(EMPTY_PERIOD)

  const [period, setPeriod] = useState<Period>('all_time')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboardData = useCallback(async () => {
    if (period === 'custom' && (!startDate || !endDate || endDate < startDate)) {
      setError('Please select a valid custom date range.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const [currentResult, periodResult] = await Promise.all([
        supabase.rpc('get_admin_current_metrics'),

        supabase.rpc('get_admin_period_metrics', {
          p_period: period,
          p_start_date: period === 'custom' ? startDate : null,
          p_end_date: period === 'custom' ? endDate : null,
        }),
      ])

      if (currentResult.error) throw currentResult.error
      if (periodResult.error) throw periodResult.error

      const currentData = currentResult.data?.[0]
      const periodData = periodResult.data?.[0]

      setCurrentMetrics(currentData ?? EMPTY_CURRENT)
      setPeriodMetrics(periodData ?? EMPTY_PERIOD)
    } catch (err) {
      console.error('Admin dashboard error:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard statistics.'
      )
    } finally {
      setLoading(false)
    }
  }, [period, startDate, endDate])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const currentCards = [
    {
      title: 'Total Users',
      value: currentMetrics.total_users,
      description: 'Registered platform users',
      icon: Users,
    },
    {
      title: 'User Palettes',
      value: currentMetrics.total_user_palettes,
      description: 'Palettes created by users',
      icon: Palette,
    },
    {
      title: 'Discover Palettes',
      value: currentMetrics.discover_palettes,
      description: 'Currently published palettes',
      icon: Compass,
    },
    {
      title: 'Palettes with Shade Cards',
      value: currentMetrics.palettes_with_shade_cards,
      description: 'User palettes with at least one Shade Card',
      icon: Layers,
    },
    {
      title: 'Total Shade Cards',
      value: currentMetrics.total_shade_cards,
      description: 'Generated user Shade Cards',
      icon: Palette,
    },
    {
      title: 'Current Favourites',
      value: currentMetrics.current_favourites,
      description: 'Active favourite relationships',
      icon: Heart,
    },
    {
      title: 'User AI Palettes',
      value: currentMetrics.user_ai_palettes,
      description: 'AI-created user palettes',
      icon: Sparkles,
    },
    {
      title: 'Admin AI Palettes',
      value: currentMetrics.admin_ai_palettes,
      description: 'AI-created curated palettes',
      icon: Sparkles,
    },
    {
      title: 'Colour Intelligence Runs',
      value: currentMetrics.total_colour_intelligence_runs,
      description: 'Total analysis runs',
      icon: Brain,
    },
    {
      title: 'Palettes Analysed',
      value: currentMetrics.unique_palettes_analysed,
      description: 'Unique user palettes analysed',
      icon: BarChart3,
    },
  ]

  const periodLabel = {
    today: 'Today',
    last_7_days: 'Last 7 Days',
    last_30_days: 'Last 30 Days',
    all_time: 'All Time',
    custom: 'Custom Date Range',
  }[period]

  return (
    <div className="space-y-8">

      {/* Heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-violet-600">
            SHADINGVIEW ADMIN
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor your platform's performance and activity.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboardData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </section>

      {/* Current Platform Metrics */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Platform Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Current totals across ShadingView.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading platform statistics...
          </div>
        ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {currentCards.map((card) => (
              <MetricCard key={card.title} {...card} />
            ))}
          </div>
        )}
      </section>

      {/* Period Activity */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Platform Activity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Activity recorded during the selected period.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value as Period)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-violet-400"
            >
              <option value="today">Today</option>
              <option value="last_7_days">Last 7 Days</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="all_time">All Time</option>
              <option value="custom">Custom Date Range</option>
            </select>
          </div>
        </div>

        {period === 'custom' && (
          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <label className="space-y-1">
              <span className="block text-xs font-medium text-slate-500">
                Start Date
              </span>
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>

            <label className="space-y-1">
              <span className="block text-xs font-medium text-slate-500">
                End Date
              </span>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>

            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={!startDate || !endDate || endDate < startDate || loading}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
            >
              Apply Dates
            </button>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center gap-2">
            <CalendarDays size={18} className="text-violet-600" />
            <h3 className="font-semibold text-slate-900">
              {periodLabel} Activity
            </h3>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading activity...
            </p>
          ) : (
            <div className="grid gap-x-10 md:grid-cols-2">
              <div>
                <ActivityMetric
                  title="New Registrations"
                  value={periodMetrics.registrations}
                />
                <ActivityMetric
                  title="Palettes Created"
                  value={periodMetrics.palettes_created}
                />
                <ActivityMetric
                  title="Discover Palettes Published"
                  value={periodMetrics.curated_palettes_first_published}
                />
                <ActivityMetric
                  title="Palettes Gaining Shade Cards"
                  value={periodMetrics.palettes_gaining_shade_cards}
                />
                <ActivityMetric
                  title="Shade Cards Created"
                  value={periodMetrics.shade_cards_created}
                />
                <ActivityMetric
                  title="Favourites Added"
                  value={periodMetrics.favourites_added}
                />
              </div>

              <div>
                <ActivityMetric
                  title="Favourites Removed"
                  value={periodMetrics.favourites_removed}
                />
                <ActivityMetric
                  title="User AI Palettes Saved"
                  value={periodMetrics.user_ai_palettes_saved}
                />
                <ActivityMetric
                  title="Admin AI Palettes Saved"
                  value={periodMetrics.admin_ai_palettes_saved}
                />
                <ActivityMetric
                  title="Colour Intelligence Runs"
                  value={periodMetrics.colour_intelligence_runs}
                />
                <ActivityMetric
                  title="Unique Palettes Analysed"
                  value={periodMetrics.unique_palettes_analysed}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default AdminDashboard
