import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CheckCircle2, AlertCircle, Sparkles, Info } from 'lucide-react'
import type { MatchExplanation } from '../types/api'
import { formatEnum } from '../lib/formatters'

interface MatchBreakdownCardProps {
  match: MatchExplanation
  compact?: boolean
}

export function MatchBreakdownCard({ match, compact = false }: MatchBreakdownCardProps) {
  const chartData = [
    {
      name: `Skills (${Math.round(match.weights.skillWeight * 100)}%)`,
      score: match.skillScore,
      color: '#2563eb',
    },
    {
      name: `Interests (${Math.round(match.weights.interestWeight * 100)}%)`,
      score: match.interestScore,
      color: '#4f46e5',
    },
    {
      name: `Experience (${Math.round(match.weights.experienceWeight * 100)}%)`,
      score: match.experienceScore,
      color: '#0b1733',
    },
    {
      name: `Availability (${Math.round(match.weights.availabilityWeight * 100)}%)`,
      score: match.availabilityScore,
      color: '#0d9488',
    },
  ]

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-navy-900">Compatibility Breakdown</h4>
            <p className="text-xs text-slate-500">Transparent weighted scoring across your profile</p>
          </div>
        </div>
        <div className="text-right">
          <div className="inline-flex items-baseline gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-white">
            <span className="text-lg font-bold">{match.overallScore}</span>
            <span className="text-xs text-navy-200">/ 100</span>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-700 leading-relaxed bg-white rounded-lg border border-slate-200/80 px-3 py-2">
        {match.summaryText}
      </p>

      {!compact && (
        <div className="h-40 w-full bg-white rounded-lg border border-slate-200/80 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 20, left: 16, bottom: 4 }}>
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 11, fill: '#0b1733' }} />
              <Tooltip
                formatter={(val: number) => [`${val} / 100`, 'Score']}
                contentStyle={{ borderRadius: '8px', borderColor: '#e2e8f0', fontSize: '12px' }}
              />
              <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={16}>
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="bg-white rounded-lg border border-slate-200/80 p-3 space-y-2">
          <p className="font-semibold text-navy-900 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Matching Skills ({match.matchingSkills.length})
          </p>
          {match.matchingSkills.length === 0 ? (
            <p className="text-slate-400">No direct skill overlaps yet.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {match.matchingSkills.map((ms) => (
                <span
                  key={ms.skillName}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 border font-medium ${
                    ms.metRequirement
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`}
                >
                  {ms.skillName} · {formatEnum(ms.userLevel)}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-slate-200/80 p-3 space-y-2">
          <p className="font-semibold text-navy-900 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
            Missing Skills ({match.missingSkills.length})
          </p>
          {match.missingSkills.length === 0 ? (
            <p className="text-emerald-700 font-medium">You cover all listed skills!</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {match.missingSkills.map((ms) => (
                <span
                  key={ms.skillName}
                  className="inline-flex items-center gap-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 font-medium"
                >
                  {ms.skillName} ({formatEnum(ms.requiredLevel)})
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-600">
        <div className="bg-white rounded-lg border border-slate-200/80 p-2.5">
          <span className="font-semibold text-navy-900 block mb-0.5">Shared Interests</span>
          {match.sharedInterests.length > 0 ? match.sharedInterests.join(', ') : 'None listed'}
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-2.5">
          <span className="font-semibold text-navy-900 block mb-0.5">Experience Fit</span>
          {match.experienceSummary}
        </div>
        <div className="bg-white rounded-lg border border-slate-200/80 p-2.5">
          <span className="font-semibold text-navy-900 block mb-0.5">Availability Fit</span>
          {match.availabilitySummary}
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
        <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        This score is a deterministic weighted compatibility index based on your active weights, not a statistical probability of success.
      </p>
    </div>
  )
}
