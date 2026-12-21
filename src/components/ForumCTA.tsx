import * as React from 'react';
import { DISCORD_URL } from '../constants/links';

const ForumCTA = (): JSX.Element => {
  return (
    <div
      className="mx-auto mb-6 max-w-3xl rounded-2xl"
      style={{
        background: 'var(--card-bg)',
      }}
    >
      <div className="px-4 py-5 text-center sm:p-6">
        <h3
          className="text-lg leading-6 font-semibold"
          style={{ color: '#F4EDEA' }}
        >
          Join the Discord Community!
        </h3>
        <div
          className="mx-auto mt-2 max-w-xl text-sm leading-5"
          style={{ color: 'rgba(244,237,234,0.72)' }}
        >
          <p>
            Stuck on a problem, or don't understand a module? Join the Discord
            and get help with your doubts while making more math friends.
          </p>
        </div>
        <div className="mt-5 flex justify-center">
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            Join Discord
          </a>
        </div>
      </div>
    </div>
  );
};

export default ForumCTA;
