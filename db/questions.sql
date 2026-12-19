-- Apply as the database owner. Use a separate login for QUESTION_DATABASE_URL.
CREATE TABLE IF NOT EXISTS public.questions (
    id uuid PRIMARY KEY,
    question text NOT NULL CHECK (length(btrim(question)) BETWEEN 1 AND 2000),
    source text NOT NULL CHECK (source IN ('typed', 'example')),
    created_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.questions FROM PUBLIC;

CREATE TABLE IF NOT EXISTS public.visitor_requests (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    path text NOT NULL CHECK (length(path) BETWEEN 1 AND 200),
    user_agent text NOT NULL CHECK (length(user_agent) <= 1000),
    client_hints text NOT NULL CHECK (length(client_hints) <= 500),
    platform text NOT NULL CHECK (length(platform) <= 100),
    mobile boolean NOT NULL,
    agent_class text NOT NULL CHECK (length(agent_class) BETWEEN 1 AND 100),
    created_at timestamptz NOT NULL DEFAULT now()
);

REVOKE ALL ON public.visitor_requests FROM PUBLIC;

-- The production API uses the insert-only question_writer login.
GRANT INSERT (path, user_agent, client_hints, platform, mobile, agent_class)
    ON public.visitor_requests TO question_writer;
GRANT USAGE ON SEQUENCE public.visitor_requests_id_seq TO question_writer;

-- Grant only these privileges to the app's login, replacing question_writer as needed.
-- GRANT USAGE ON SCHEMA public TO question_writer;
-- GRANT INSERT (id, question, source) ON public.questions TO question_writer;
