'use client'

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useLeaderboard } from "@/features/user/hooks/useLeaderboard";
import { Card, CardContent, Loading, Button, Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { Trophy, Medal, Calendar } from "lucide-react";
import { cn } from "@/shared/utils/clsx";
import { Link } from "@/i18n/routing";

export default function RatingPage() {
  const t = useTranslations('Leaderboard');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [period, setPeriod] = useState<'all' | 'month' | 'week'>('all');
  const { data: leaderboardData, isLoading } = useLeaderboard(page, limit, period);

  const handlePeriodChange = (value: 'all' | 'month' | 'week') => {
    setPeriod(value);
    setPage(1); // Сбрасываем на первую страницу при смене периода
  };

  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loading /></div>;

  const users = leaderboardData?.users || [];
  const totalUsers = leaderboardData?.totalUsers || 0;
  const totalPages = Math.ceil(totalUsers / limit);

  return (
    <div className="max-w-4xl mx-auto py-10 px-0 sm:px-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Trophy className="size-10 text-yellow-500 shrink-0" />
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter break-words">
            {t('title')}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="size-5 text-muted-foreground shrink-0" />
          <Select value={period} onValueChange={handlePeriodChange}>
            <SelectTrigger className="w-full sm:w-[200px] cursor-pointer">
              <SelectValue placeholder="Период" />
            </SelectTrigger>
            <SelectContent position="popper" sideOffset={4}>
              <SelectItem value="all">{t('timeFilters.allTime')}</SelectItem>
              <SelectItem value="month">{t('timeFilters.monthly')}</SelectItem>
              <SelectItem value="week">{t('timeFilters.weekly')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border-2 shadow-lg w-full">
        <CardContent className="p-2 sm:p-4 md:p-8">
          <div className="overflow-hidden rounded-xl border border-border/50">
            <table className="w-full text-left border-collapse table-fixed">
              <thead>
                <tr className="bg-muted/30 border-b">
                  <th className="w-14 sm:w-20 p-2 md:p-4 font-bold uppercase text-xs">{t('tableHeaders.rank')}</th>
                  <th className="p-2 md:p-4 font-bold uppercase text-xs">{t('tableHeaders.user')}</th>
                  <th className="w-16 sm:w-24 p-2 md:p-4 font-bold uppercase text-xs text-right">{t('tableHeaders.points')}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => {
                  const rank = user.rank ?? index + 1;
                  const isTop3 = rank <= 3;
                  return (
                    <tr key={user.id} className={cn(
                      "border-b last:border-0 hover:bg-primary/5 transition-colors",
                      isTop3 && "bg-yellow-500/5 dark:bg-yellow-500/10"
                    )}>
                      <td className="p-2 md:p-4">
                        <div className="flex items-center justify-center size-8 rounded-full font-bold bg-muted">
                          {rank === 1 ? <Medal className="text-yellow-500 size-5" /> : rank}
                        </div>
                      </td>
                      <td className="p-2 md:p-4 min-w-0">
                        <Link href={`/profile/${user.id}`} className="flex items-center gap-2 sm:gap-3 hover:underline min-w-0">
                          <Avatar className="size-8 shrink-0">
                            <AvatarImage src={user.picture || ''} alt={user.displayName} />
                            <AvatarFallback className="text-xs">
                              {user.displayName?.charAt(0).toUpperCase() || '?'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-semibold truncate">{user.displayName || 'Аноним'}</span>
                        </Link>
                      </td>
                      <td className="p-2 md:p-4 text-right">
                        <span className="text-xl font-black text-primary">{user.score}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {totalUsers > 0 && (
        <div className="flex items-center justify-between mt-6 px-2">
          <div className="text-sm text-muted-foreground">
            {t('pagination.page')} {page} {t('pagination.of')} {totalPages} ({t('pagination.totalParticipants', { count: totalUsers })})
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              disabled={page <= 1}
              className="cursor-pointer"
            >
              {t('pagination.back')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
              disabled={page >= totalPages}
              className="cursor-pointer"
            >
              {t('pagination.next')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
