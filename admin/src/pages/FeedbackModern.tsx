/**
 * Customer feedback submissions (in-store form data).
 */

import * as React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { Eye, ArrowUpDown, RefreshCw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/ui/data-table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ActionDropdown,
  ActionDropdownLabel,
  ActionDropdownItem,
  ActionDropdownSeparator,
} from '@/components/ui/action-dropdown'
import { Select } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import {
  useGetCustomerFeedbackQuery,
  useGetCustomerFeedbackStatsQuery,
  useDeleteCustomerFeedbackMutation,
} from '@/api/apiSlice'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

interface CategoryAverages {
  food_quality: number
  service: number
  environment: number
}

interface FeedbackRow {
  id: number
  contact_number: string
  visit_date: string
  customer_order: string | null
  ratings: Record<string, Record<string, number>>
  category_averages: CategoryAverages
  overall_average: number
  additional_comments: string | null
  created_at: string
}

interface FeedbackStatsPayload {
  count?: number
  category_averages?: {
    food_quality: number | null
    service: number | null
    environment: number | null
  }
  overall_average?: number | null
}

function messageFromRtkError(error: FetchBaseQueryError | undefined): string {
  if (!error) return 'Request failed.'
  if ('data' in error && error.data && typeof error.data === 'object' && error.data !== null) {
    const d = error.data as { message?: string }
    if (typeof d.message === 'string') return d.message
  }
  if (typeof error.status === 'number') {
    if (error.status === 403) {
      return 'You do not have permission to view feedback (feedback.view). Ask an admin to assign it, or run: php artisan db:seed --class=RoleSeeder && php artisan permission:cache-reset'
    }
    return `Request failed (${error.status}).`
  }
  return 'Request failed.'
}

export default function FeedbackModern() {
  const [fromDate, setFromDate] = React.useState('')
  const [toDate, setToDate] = React.useState('')
  const [sortBy, setSortBy] = React.useState<'created_at' | 'visit_date' | 'overall_average'>('created_at')
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('desc')
  const [viewing, setViewing] = React.useState<FeedbackRow | null>(null)
  const [isRefreshing, setIsRefreshing] = React.useState(false)

  const listParams = React.useMemo(
    () => ({
      per_page: 100,
      ...(fromDate ? { from_date: fromDate } : {}),
      ...(toDate ? { to_date: toDate } : {}),
      sort_by: sortBy,
      sort_order: sortOrder,
    }),
    [fromDate, toDate, sortBy, sortOrder]
  )

  const statsParams = React.useMemo(
    () => ({
      ...(fromDate ? { from_date: fromDate } : {}),
      ...(toDate ? { to_date: toDate } : {}),
    }),
    [fromDate, toDate]
  )

  const {
    data: listRes,
    isLoading: listLoading,
    isError: listIsError,
    error: listError,
    refetch,
  } = useGetCustomerFeedbackQuery(listParams)
  const {
    data: statsRes,
    isError: statsIsError,
    error: statsError,
    refetch: refetchStats,
  } = useGetCustomerFeedbackStatsQuery(statsParams)
  const [deleteFeedback, { isLoading: isDeleting }] = useDeleteCustomerFeedbackMutation()

  const rows = (listRes?.data ?? []) as FeedbackRow[]
  const stats = statsRes?.data as FeedbackStatsPayload | undefined

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.all([refetch(), refetchStats()])
      toast.success('Feedback refreshed')
    } catch {
      toast.error('Refresh failed')
    } finally {
      setTimeout(() => setIsRefreshing(false), 400)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this feedback permanently?')) return
    try {
      await deleteFeedback(id).unwrap()
      toast.success('Feedback deleted')
      refetch()
      refetchStats()
      setViewing((v) => (v?.id === id ? null : v))
    } catch (e: unknown) {
      const err = e as { data?: { message?: string } }
      toast.error(err?.data?.message || 'Could not delete')
    }
  }

  const columns: ColumnDef<FeedbackRow>[] = [
    {
      accessorKey: 'visit_date',
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="hover:bg-transparent p-0"
        >
          Visit date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-foreground tabular-nums">{row.original.visit_date}</span>
      ),
    },
    {
      accessorKey: 'contact_number',
      header: 'Contact',
      cell: ({ row }) => (
        <span className="text-foreground opacity-90">{row.original.contact_number}</span>
      ),
    },
    {
      accessorKey: 'overall_average',
      header: 'Overall',
      cell: ({ row }) => (
        <Badge variant="secondary" className="tabular-nums">
          {row.original.overall_average.toFixed(2)}
        </Badge>
      ),
    },
    {
      id: 'food',
      header: 'Food',
      cell: ({ row }) => (
        <span className="text-sm text-foreground opacity-80 tabular-nums">
          {row.original.category_averages.food_quality.toFixed(1)}
        </span>
      ),
    },
    {
      id: 'service',
      header: 'Service',
      cell: ({ row }) => (
        <span className="text-sm text-foreground opacity-80 tabular-nums">
          {row.original.category_averages.service.toFixed(1)}
        </span>
      ),
    },
    {
      id: 'environment',
      header: 'Env.',
      cell: ({ row }) => (
        <span className="text-sm text-foreground opacity-80 tabular-nums">
          {row.original.category_averages.environment.toFixed(1)}
        </span>
      ),
    },
    {
      accessorKey: 'additional_comments',
      header: 'Comments',
      cell: ({ row }) => {
        const t = row.original.additional_comments
        if (!t) return <span className="text-muted-foreground text-sm">—</span>
        const short = t.length > 48 ? `${t.slice(0, 48)}…` : t
        return <span className="text-sm text-foreground opacity-70">{short}</span>
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Submitted',
      cell: ({ row }) => (
        <span className="text-sm text-foreground opacity-70">
          {new Date(row.original.created_at).toLocaleString()}
        </span>
      ),
    },
    {
      id: 'actions',
      header: () => <div className="text-right pr-4">Actions</div>,
      cell: ({ row }) => {
        const fb = row.original
        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              <ActionDropdownItem onClick={() => setViewing(fb)}>
                <Eye className="mr-2 h-4 w-4" />
                View details
              </ActionDropdownItem>
              <ActionDropdownSeparator />
              <ActionDropdownItem
                onClick={() => handleDelete(fb.id)}
                className="text-red-400 focus:text-red-300"
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </ActionDropdownItem>
            </ActionDropdown>
          </div>
        )
      },
    },
  ]

  if (listLoading && !listIsError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="relative">
          <img
            src="/logo.png"
            alt="Loading"
            className="h-16 w-16 object-contain animate-spin"
            style={{ animationDuration: '2s' }}
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement
              img.style.display = 'none'
              const fallback = img.nextElementSibling
              if (fallback) (fallback as HTMLElement).classList.remove('hidden')
            }}
          />
          <div className="hidden h-16 w-16 animate-spin rounded-full border-4 border-gold/30 border-t-gold" />
        </div>
        <p className="animate-pulse text-gray-400">Loading feedback…</p>
      </div>
    )
  }

  const loadError =
    listIsError || statsIsError
      ? Array.from(
          new Set(
            [listIsError ? messageFromRtkError(listError as FetchBaseQueryError) : null, statsIsError ? messageFromRtkError(statsError as FetchBaseQueryError) : null].filter(
              (m): m is string => Boolean(m)
            )
          )
        ).join(' ')
      : null

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      {loadError && (
        <Card className="border-red-500/50 bg-red-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-red-200">Could not load feedback data</CardTitle>
            <CardDescription className="text-red-100/90 whitespace-pre-wrap">{loadError}</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-red-400/50 text-red-100"
              onClick={() => {
                void refetch()
                void refetchStats()
              }}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Customer feedback</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">
            In-store feedback form submissions and category averages
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing}>
          <RefreshCw className={`h-4 w-4 sm:mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Responses (filtered)</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{stats?.count ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Overall average</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {stats?.overall_average != null ? stats.overall_average.toFixed(2) : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. food quality</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {stats?.category_averages?.food_quality != null
                ? stats.category_averages.food_quality.toFixed(2)
                : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. service</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {stats?.category_averages?.service != null
                ? stats.category_averages.service.toFixed(2)
                : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. environment</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {stats?.category_averages?.environment != null
                ? stats.category_averages.environment.toFixed(2)
                : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="border-dashed">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Filters &amp; sort</CardTitle>
          <CardDescription>Limit the table and summary cards by visit date; change sort order.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col lg:flex-row flex-wrap gap-4 items-end">
          <div className="space-y-1 w-full sm:w-auto">
            <Label htmlFor="fb-from">From (visit date)</Label>
            <Input
              id="fb-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full sm:w-[11rem]"
            />
          </div>
          <div className="space-y-1 w-full sm:w-auto">
            <Label htmlFor="fb-to">To (visit date)</Label>
            <Input
              id="fb-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full sm:w-[11rem]"
            />
          </div>
          <div className="space-y-1 w-full sm:w-44">
            <Label htmlFor="fb-sort-by">Sort by</Label>
            <Select
              id="fb-sort-by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full"
            >
              <option value="created_at">Submitted date</option>
              <option value="visit_date">Visit date</option>
              <option value="overall_average">Overall score</option>
            </Select>
          </div>
          <div className="space-y-1 w-full sm:w-36">
            <Label htmlFor="fb-sort-order">Order</Label>
            <Select
              id="fb-sort-order"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
              className="w-full"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </Select>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mb-0.5"
            onClick={() => {
              setFromDate('')
              setToDate('')
              setSortBy('created_at')
              setSortOrder('desc')
            }}
          >
            Reset
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All submissions</CardTitle>
          <CardDescription>Each row includes per-category averages (1–5 scale) and optional comments.</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={rows} searchKey="contact_number" searchPlaceholder="Filter by phone…" />
        </CardContent>
      </Card>

      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Feedback #{viewing?.id}</DialogTitle>
            <DialogDescription>
              Visit {viewing?.visit_date} · Overall {viewing?.overall_average.toFixed(2)}
            </DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4 py-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Contact</Label>
                  <p className="text-foreground font-medium">{viewing.contact_number}</p>
                </div>
                <div>
                  <Label className="text-xs">Submitted</Label>
                  <p className="text-foreground">{new Date(viewing.created_at).toLocaleString()}</p>
                </div>
              </div>
              {viewing.customer_order && (
                <div>
                  <Label className="text-xs">Order</Label>
                  <p className="text-foreground whitespace-pre-wrap mt-1">{viewing.customer_order}</p>
                </div>
              )}
              {(['food_quality', 'service', 'environment'] as const).map((cat) => (
                <div key={cat}>
                  <Label className="text-xs uppercase tracking-wide">{cat.replace('_', ' ')}</Label>
                  <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1">
                    {Object.entries(viewing.ratings[cat] || {}).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-2 text-foreground opacity-90">
                        <span className="text-muted-foreground capitalize">{k.replace(/_/g, ' ')}</span>
                        <span className="tabular-nums font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div>
                <Label className="text-xs">Additional comments</Label>
                <p className="text-foreground mt-1 whitespace-pre-wrap">
                  {viewing.additional_comments || '—'}
                </p>
              </div>
            </div>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            {viewing && (
              <Button variant="destructive" onClick={() => handleDelete(viewing.id)} disabled={isDeleting}>
                Delete
              </Button>
            )}
            <Button variant="outline" onClick={() => setViewing(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
