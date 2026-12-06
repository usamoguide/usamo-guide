-- Difficulty ratings: one rating per signed-in user per problem.
--
-- 0003 let anyone (including anonymous visitors) insert ratings and let anyone
-- update ANY row, so a single request could rewrite every community rating.
-- From here on a user can only write their own row, ratings stay on the
-- 0.5-10 scale the UI offers, and anonymous rows are no longer accepted.

drop policy if exists "Problem difficulty ratings can be created by everyone"
  on public.problem_difficulty_ratings;
drop policy if exists "Problem difficulty ratings can be updated by everyone"
  on public.problem_difficulty_ratings;

-- user_id is part of the primary key, so Postgres already treats it as NOT NULL;
-- state it explicitly so the intent is visible.
delete from public.problem_difficulty_ratings where user_id is null;
alter table public.problem_difficulty_ratings
  alter column user_id set not null;

alter table public.problem_difficulty_ratings
  drop constraint if exists problem_difficulty_ratings_rating_range;
alter table public.problem_difficulty_ratings
  add constraint problem_difficulty_ratings_rating_range
  check (rating >= 0.5 and rating <= 10) not valid;

create policy "Users can rate problems as themselves"
  on public.problem_difficulty_ratings for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can change their own rating"
  on public.problem_difficulty_ratings for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can remove their own rating"
  on public.problem_difficulty_ratings for delete
  to authenticated
  using (auth.uid() = user_id);
