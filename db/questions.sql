-- Apply as the database owner. Use a separate login for QUESTION_DATABASE_URL.
CREATE TABLE IF NOT EXISTS public.questions (
    id uuid PRIMARY KEY,
    question text NOT NULL CHECK (length(btrim(question)) BETWEEN 1 AND 2000),
    source text NOT NULL CHECK (source IN ('typed', 'example')),
    created_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.questions FROM PUBLIC;

-- Grant only these privileges to the app's login, replacing question_writer as needed.
-- GRANT USAGE ON SCHEMA public TO question_writer;
-- GRANT INSERT (id, question, source) ON public.questions TO question_writer;
