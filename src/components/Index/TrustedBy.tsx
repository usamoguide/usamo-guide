import * as React from 'react';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function TrustedBy() {
  const [numUsers, setNumUsers] = useState(-1);
  const [numPageviews, setNumPageviews] = useState(-1);
  const [numStars, setNumStars] = useState(-1);
  useEffect(() => {
    const loadStats = async () => {
      const { data } = await supabase.rpc('get_public_site_stats');
      if (data) {
        const stats = data as { num_users?: number; pageviews?: number };
        setNumPageviews(Number(stats.pageviews ?? 0));
        setNumUsers(Number(stats.num_users ?? 0));
      }
    };

    void loadStats();
    fetch('https://api.github.com/repos/usamoguide/usamo-guide')
      .then(resp => resp.json())
      .then(data => {
        setNumStars(data.stargazers_count);
      });
  }, []);

  const usersText = Math.floor(numUsers);
  const pageviewsText = numPageviews;

  return (
    <div className="mx-auto w-full max-w-4xl">
      <dl className="grid grid-cols-1 gap-4 rounded-lg sm:grid-cols-3 sm:gap-6">
        <div className="flex flex-col items-center py-2 text-center sm:p-0">
          <dt className="order-2 text-lg leading-6 font-medium text-[var(--text-secondary)]">
            Registered Users
          </dt>
          <dd
            className={`order-1 text-4xl leading-normal font-semibold text-[var(--brand-red)] sm:text-5xl sm:leading-normal ${
              numUsers === -1 ? 'opacity-0' : 'opacity-100'
            } transition`}
            title={numUsers !== -1 ? `${numUsers} registered users` : undefined}
          >
            {usersText}
          </dd>
        </div>
        <div className="flex flex-col items-center py-2 text-center sm:p-0">
          <dt className="order-2 text-lg leading-6 font-medium text-[var(--text-secondary)]">
            Unique Visitors
          </dt>
          <dd
            className={`order-1 text-4xl leading-normal font-semibold text-[var(--brand-red)] sm:text-5xl sm:leading-normal ${
              numPageviews === -1 ? 'opacity-0' : 'opacity-100'
            } transition`}
            title={
              numPageviews !== -1 ? `${numPageviews} pageviews` : undefined
            }
          >
            {pageviewsText}
          </dd>
        </div>
        <div className="flex flex-col items-center py-2 text-center sm:p-0">
          <dt className="order-2 text-lg leading-6 font-medium text-[var(--text-secondary)]">
            GitHub Stars
          </dt>
          <dd
            className={`order-1 text-4xl leading-normal font-semibold text-[var(--brand-red)] sm:text-5xl sm:leading-normal ${
              numStars === -1 ? 'opacity-0' : 'opacity-100'
            } transition`}
          >
            {numStars}
          </dd>
        </div>
      </dl>
    </div>
  );
}
