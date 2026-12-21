import * as React from 'react';
import { supabase } from '../../lib/supabaseClient';

type SiteStatsData = {
  num_users: number;
  pageviews: number;
};

export default function SiteStats(): JSX.Element {
  const [stats, setStats] = React.useState<SiteStatsData | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const refresh = async () => {
      const { data, error } = await supabase.rpc('get_public_site_stats');

      if (!cancelled && !error && data) {
        const result = data as Partial<SiteStatsData>;
        setStats({
          num_users: Number(result.num_users ?? 0),
          pageviews: Number(result.pageviews ?? 0),
        });
      }

      if (!cancelled) {
        timer = setTimeout(() => void refresh(), 10_000);
      }
    };

    void refresh();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="relative z-10 flex flex-wrap justify-center gap-8 px-4 py-5 text-center text-[#F4EDEA]">
      <p>
        <strong className="block text-2xl">
          {stats ? stats.num_users.toLocaleString() : '…'}
        </strong>
        registered accounts
      </p>
      <p>
        <strong className="block text-2xl">
          {stats ? stats.pageviews.toLocaleString() : '…'}
        </strong>
        pageviews
      </p>
    </div>
  );
}
