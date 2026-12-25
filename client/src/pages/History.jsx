import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { filterClimbs, GRADES, listGyms, PERIODS, STYLES, summarise } from '../lib/climbing'
import ClimbCard from '../components/ClimbCard'

const FILTERS = ['grade', 'style', 'gym', 'result', 'period']

function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="text-sm font-semibold">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-lg border-2 border-rock/15 bg-white px-3 py-2.5 font-normal transition-colors focus:border-moss focus:outline-none"
      >
        <option value="">All</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}

export default function History() {
  const [climbs, setClimbs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Filters live in the URL, so they survive a refresh and the back button
  const [params, setParams] = useSearchParams()

  useEffect(() => {
    api.getAllClimbs()
      .then(setClimbs)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const filters = Object.fromEntries(FILTERS.map((f) => [f, params.get(f) || '']))
  const isFiltered = FILTERS.some((f) => filters[f])

  const setFilter = (field) => (value) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      if (value) next.set(field, value)
      else next.delete(field)
      return next
    }, { replace: true })

  const clearFilters = () => setParams({}, { replace: true })

  const results = filterClimbs(climbs, filters)
  const { total, sent, hardest } = summarise(results)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2 border-b-2 border-rock pb-3">
        <h1 className="font-wide text-3xl">Climb history</h1>
        {total > 0 && (
          <p role="status" className="text-sm text-rock/70">
            {total} {total === 1 ? 'climb' : 'climbs'}, {sent} sent{hardest && `, hardest ${hardest}`}
          </p>
        )}
      </div>

      {loading && <p className="py-8 text-rock/70">Loading your climbs…</p>}
      {error && (
        <p className="mt-4 rounded-lg border-l-4 border-rust bg-white px-4 py-3 text-sm text-rust">
          Couldn't load your climbs: {error}. Check the API server is running, then refresh.
        </p>
      )}

      {!loading && !error && climbs.length === 0 && (
        <div className="py-16 text-center">
          <p className="font-wide text-xl">No climbs logged yet</p>
          <p className="mx-auto mt-2 max-w-xs text-rock/70">Open a session in your logbook and add the problems you tried.</p>
        </div>
      )}

      {climbs.length > 0 && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-white/70 p-5 ring-1 ring-rock/10 sm:grid-cols-3 lg:grid-cols-5">
            <FilterSelect label="Grade" value={filters.grade} onChange={setFilter('grade')} options={GRADES.map((g) => ({ value: g, label: g }))} />
            <FilterSelect
              label="Style" value={filters.style} onChange={setFilter('style')}
              options={STYLES.map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }))}
            />
            <FilterSelect label="Gym" value={filters.gym} onChange={setFilter('gym')} options={listGyms(climbs)} />
            <FilterSelect
              label="Result" value={filters.result} onChange={setFilter('result')}
              options={[{ value: 'sent', label: 'Sent' }, { value: 'project', label: 'Project' }]}
            />
            <FilterSelect label="Date" value={filters.period} onChange={setFilter('period')} options={PERIODS} />
          </div>

          {isFiltered && (
            <button onClick={clearFilters} className="mt-3 text-sm font-semibold text-moss underline decoration-tea decoration-2 underline-offset-4 hover:decoration-moss">
              Clear filters
            </button>
          )}

          {total === 0 ? (
            <div className="py-14 text-center">
              <p className="font-wide text-xl">No climbs match</p>
              <p className="mx-auto mt-2 max-w-xs text-rock/70">Try removing a filter.</p>
            </div>
          ) : (
            <ol>
              {results.map((c) => <ClimbCard key={c.id} climb={c} session={c.sessions} />)}
            </ol>
          )}
        </>
      )}
    </div>
  )
}
