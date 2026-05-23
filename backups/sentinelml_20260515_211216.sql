--
-- PostgreSQL database dump
--

\restrict 6fqEuEFpMSI7rH70hMUGywfyv55iq7m7wH8e6nenSx5EMtdbmJxweNzNfJZqzZY

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ai_response_cache; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.ai_response_cache (
    id integer NOT NULL,
    request_type character varying(80) NOT NULL,
    cache_key character varying(128) NOT NULL,
    prompt_text text NOT NULL,
    input_payload json NOT NULL,
    response_payload json NOT NULL,
    model_name character varying(80) NOT NULL,
    hit_count integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone
);


ALTER TABLE public.ai_response_cache OWNER TO sentinelml;

--
-- Name: ai_response_cache_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.ai_response_cache_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ai_response_cache_id_seq OWNER TO sentinelml;

--
-- Name: ai_response_cache_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.ai_response_cache_id_seq OWNED BY public.ai_response_cache.id;


--
-- Name: automation_alerts; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.automation_alerts (
    id integer NOT NULL,
    alert_type character varying(80) NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    severity character varying(20) DEFAULT 'info'::character varying NOT NULL,
    threshold_value double precision DEFAULT 0 NOT NULL,
    observed_value double precision DEFAULT 0 NOT NULL,
    status character varying(32) DEFAULT 'open'::character varying NOT NULL,
    acknowledged_at timestamp with time zone,
    resolved_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.automation_alerts OWNER TO sentinelml;

--
-- Name: automation_alerts_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.automation_alerts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.automation_alerts_id_seq OWNER TO sentinelml;

--
-- Name: automation_alerts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.automation_alerts_id_seq OWNED BY public.automation_alerts.id;


--
-- Name: automation_jobs; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.automation_jobs (
    id integer NOT NULL,
    job_type character varying(80) NOT NULL,
    status character varying(32) DEFAULT 'queued'::character varying NOT NULL,
    schedule_expression character varying(120) NOT NULL,
    payload json DEFAULT '{}'::json NOT NULL,
    last_run_at timestamp with time zone,
    next_run_at timestamp with time zone,
    output_summary text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.automation_jobs OWNER TO sentinelml;

--
-- Name: automation_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.automation_jobs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.automation_jobs_id_seq OWNER TO sentinelml;

--
-- Name: automation_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.automation_jobs_id_seq OWNED BY public.automation_jobs.id;


--
-- Name: automation_reports; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.automation_reports (
    id integer NOT NULL,
    report_type character varying(80) NOT NULL,
    title character varying(255) NOT NULL,
    file_path character varying(500) NOT NULL,
    summary json DEFAULT '{}'::json NOT NULL,
    generated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.automation_reports OWNER TO sentinelml;

--
-- Name: automation_reports_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.automation_reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.automation_reports_id_seq OWNER TO sentinelml;

--
-- Name: automation_reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.automation_reports_id_seq OWNED BY public.automation_reports.id;


--
-- Name: explanation_logs; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.explanation_logs (
    id integer NOT NULL,
    prediction_id integer,
    method character varying(40) DEFAULT 'shap'::character varying NOT NULL,
    explanation_text text NOT NULL,
    confidence_score double precision DEFAULT 0 NOT NULL,
    feature_importance json DEFAULT '{}'::json NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.explanation_logs OWNER TO sentinelml;

--
-- Name: explanation_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.explanation_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.explanation_logs_id_seq OWNER TO sentinelml;

--
-- Name: explanation_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.explanation_logs_id_seq OWNED BY public.explanation_logs.id;


--
-- Name: file_uploads; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.file_uploads (
    id integer NOT NULL,
    original_filename character varying(255) NOT NULL,
    stored_filename character varying(255) NOT NULL,
    file_extension character varying(20) NOT NULL,
    mime_type character varying(120) NOT NULL,
    file_size integer NOT NULL,
    status character varying(32) DEFAULT 'uploaded'::character varying NOT NULL,
    error_message text,
    storage_path character varying(500) NOT NULL,
    processed_path character varying(500),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    user_id integer
);


ALTER TABLE public.file_uploads OWNER TO sentinelml;

--
-- Name: file_uploads_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.file_uploads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.file_uploads_id_seq OWNER TO sentinelml;

--
-- Name: file_uploads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.file_uploads_id_seq OWNED BY public.file_uploads.id;


--
-- Name: prediction_logs; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.prediction_logs (
    id integer NOT NULL,
    prediction_id integer NOT NULL,
    level character varying(20) DEFAULT 'info'::character varying NOT NULL,
    message text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.prediction_logs OWNER TO sentinelml;

--
-- Name: prediction_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.prediction_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prediction_logs_id_seq OWNER TO sentinelml;

--
-- Name: prediction_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.prediction_logs_id_seq OWNED BY public.prediction_logs.id;


--
-- Name: prediction_records; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.prediction_records (
    id integer NOT NULL,
    input_payload json NOT NULL,
    prediction character varying(64) NOT NULL,
    confidence double precision NOT NULL,
    anomaly_label character varying(32) DEFAULT 'normal'::character varying NOT NULL,
    anomaly_score double precision DEFAULT 0 NOT NULL,
    model_version character varying(64) DEFAULT 'baseline'::character varying NOT NULL,
    analytics json DEFAULT '{}'::json NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.prediction_records OWNER TO sentinelml;

--
-- Name: prediction_records_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.prediction_records_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prediction_records_id_seq OWNER TO sentinelml;

--
-- Name: prediction_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.prediction_records_id_seq OWNED BY public.prediction_records.id;


--
-- Name: upload_logs; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.upload_logs (
    id integer NOT NULL,
    upload_id integer NOT NULL,
    level character varying(20) DEFAULT 'info'::character varying NOT NULL,
    message text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.upload_logs OWNER TO sentinelml;

--
-- Name: upload_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.upload_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.upload_logs_id_seq OWNER TO sentinelml;

--
-- Name: upload_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.upload_logs_id_seq OWNED BY public.upload_logs.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(255) NOT NULL,
    username character varying(100) NOT NULL,
    hashed_password character varying(255) NOT NULL,
    role character varying(20) NOT NULL,
    is_active boolean NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO sentinelml;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO sentinelml;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: workflow_history; Type: TABLE; Schema: public; Owner: sentinelml
--

CREATE TABLE public.workflow_history (
    id integer NOT NULL,
    workflow_name character varying(120) NOT NULL,
    step_name character varying(120) NOT NULL,
    status character varying(32) DEFAULT 'started'::character varying NOT NULL,
    run_id character varying(120) NOT NULL,
    details json DEFAULT '{}'::json NOT NULL,
    duration_seconds double precision DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.workflow_history OWNER TO sentinelml;

--
-- Name: workflow_history_id_seq; Type: SEQUENCE; Schema: public; Owner: sentinelml
--

CREATE SEQUENCE public.workflow_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.workflow_history_id_seq OWNER TO sentinelml;

--
-- Name: workflow_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: sentinelml
--

ALTER SEQUENCE public.workflow_history_id_seq OWNED BY public.workflow_history.id;


--
-- Name: ai_response_cache id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.ai_response_cache ALTER COLUMN id SET DEFAULT nextval('public.ai_response_cache_id_seq'::regclass);


--
-- Name: automation_alerts id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.automation_alerts ALTER COLUMN id SET DEFAULT nextval('public.automation_alerts_id_seq'::regclass);


--
-- Name: automation_jobs id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.automation_jobs ALTER COLUMN id SET DEFAULT nextval('public.automation_jobs_id_seq'::regclass);


--
-- Name: automation_reports id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.automation_reports ALTER COLUMN id SET DEFAULT nextval('public.automation_reports_id_seq'::regclass);


--
-- Name: explanation_logs id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.explanation_logs ALTER COLUMN id SET DEFAULT nextval('public.explanation_logs_id_seq'::regclass);


--
-- Name: file_uploads id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.file_uploads ALTER COLUMN id SET DEFAULT nextval('public.file_uploads_id_seq'::regclass);


--
-- Name: prediction_logs id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.prediction_logs ALTER COLUMN id SET DEFAULT nextval('public.prediction_logs_id_seq'::regclass);


--
-- Name: prediction_records id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.prediction_records ALTER COLUMN id SET DEFAULT nextval('public.prediction_records_id_seq'::regclass);


--
-- Name: upload_logs id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.upload_logs ALTER COLUMN id SET DEFAULT nextval('public.upload_logs_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: workflow_history id; Type: DEFAULT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.workflow_history ALTER COLUMN id SET DEFAULT nextval('public.workflow_history_id_seq'::regclass);


--
-- Data for Name: ai_response_cache; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.ai_response_cache (id, request_type, cache_key, prompt_text, input_payload, response_payload, model_name, hit_count, created_at, updated_at, expires_at) FROM stdin;
\.


--
-- Data for Name: automation_alerts; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.automation_alerts (id, alert_type, title, message, severity, threshold_value, observed_value, status, acknowledged_at, resolved_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: automation_jobs; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.automation_jobs (id, job_type, status, schedule_expression, payload, last_run_at, next_run_at, output_summary, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: automation_reports; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.automation_reports (id, report_type, title, file_path, summary, generated_at) FROM stdin;
\.


--
-- Data for Name: explanation_logs; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.explanation_logs (id, prediction_id, method, explanation_text, confidence_score, feature_importance, created_at) FROM stdin;
\.


--
-- Data for Name: file_uploads; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.file_uploads (id, original_filename, stored_filename, file_extension, mime_type, file_size, status, error_message, storage_path, processed_path, created_at, updated_at, user_id) FROM stdin;
\.


--
-- Data for Name: prediction_logs; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.prediction_logs (id, prediction_id, level, message, created_at) FROM stdin;
\.


--
-- Data for Name: prediction_records; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.prediction_records (id, input_payload, prediction, confidence, anomaly_label, anomaly_score, model_version, analytics, created_at) FROM stdin;
\.


--
-- Data for Name: upload_logs; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.upload_logs (id, upload_id, level, message, created_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.users (id, email, username, hashed_password, role, is_active, created_at) FROM stdin;
1	test@example.com	testuser	$2b$12$2bzq2u9Keu5gAGctPQnbaOCE8i/j8HvR.HdEiUUbwBuonZr.2KhJC	user	t	2026-05-15 15:25:44.386961+00
2	test2@example.com	testuser2	$2b$12$fZ1/JqH/BJAnOCres94I/ebNYBcoYnpdHkVEQkaNsVkjqjw7hGM1y	user	t	2026-05-15 15:38:55.650155+00
\.


--
-- Data for Name: workflow_history; Type: TABLE DATA; Schema: public; Owner: sentinelml
--

COPY public.workflow_history (id, workflow_name, step_name, status, run_id, details, duration_seconds, created_at) FROM stdin;
\.


--
-- Name: ai_response_cache_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.ai_response_cache_id_seq', 1, false);


--
-- Name: automation_alerts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.automation_alerts_id_seq', 1, false);


--
-- Name: automation_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.automation_jobs_id_seq', 1, false);


--
-- Name: automation_reports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.automation_reports_id_seq', 1, false);


--
-- Name: explanation_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.explanation_logs_id_seq', 1, false);


--
-- Name: file_uploads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.file_uploads_id_seq', 1, false);


--
-- Name: prediction_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.prediction_logs_id_seq', 1, false);


--
-- Name: prediction_records_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.prediction_records_id_seq', 1, false);


--
-- Name: upload_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.upload_logs_id_seq', 1, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.users_id_seq', 2, true);


--
-- Name: workflow_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: sentinelml
--

SELECT pg_catalog.setval('public.workflow_history_id_seq', 1, false);


--
-- Name: ai_response_cache ai_response_cache_cache_key_key; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.ai_response_cache
    ADD CONSTRAINT ai_response_cache_cache_key_key UNIQUE (cache_key);


--
-- Name: ai_response_cache ai_response_cache_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.ai_response_cache
    ADD CONSTRAINT ai_response_cache_pkey PRIMARY KEY (id);


--
-- Name: automation_alerts automation_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.automation_alerts
    ADD CONSTRAINT automation_alerts_pkey PRIMARY KEY (id);


--
-- Name: automation_jobs automation_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.automation_jobs
    ADD CONSTRAINT automation_jobs_pkey PRIMARY KEY (id);


--
-- Name: automation_reports automation_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.automation_reports
    ADD CONSTRAINT automation_reports_pkey PRIMARY KEY (id);


--
-- Name: explanation_logs explanation_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.explanation_logs
    ADD CONSTRAINT explanation_logs_pkey PRIMARY KEY (id);


--
-- Name: file_uploads file_uploads_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.file_uploads
    ADD CONSTRAINT file_uploads_pkey PRIMARY KEY (id);


--
-- Name: prediction_logs prediction_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.prediction_logs
    ADD CONSTRAINT prediction_logs_pkey PRIMARY KEY (id);


--
-- Name: prediction_records prediction_records_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.prediction_records
    ADD CONSTRAINT prediction_records_pkey PRIMARY KEY (id);


--
-- Name: upload_logs upload_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.upload_logs
    ADD CONSTRAINT upload_logs_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: workflow_history workflow_history_pkey; Type: CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.workflow_history
    ADD CONSTRAINT workflow_history_pkey PRIMARY KEY (id);


--
-- Name: ix_users_email; Type: INDEX; Schema: public; Owner: sentinelml
--

CREATE UNIQUE INDEX ix_users_email ON public.users USING btree (email);


--
-- Name: ix_users_id; Type: INDEX; Schema: public; Owner: sentinelml
--

CREATE INDEX ix_users_id ON public.users USING btree (id);


--
-- Name: ix_users_username; Type: INDEX; Schema: public; Owner: sentinelml
--

CREATE UNIQUE INDEX ix_users_username ON public.users USING btree (username);


--
-- Name: explanation_logs explanation_logs_prediction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.explanation_logs
    ADD CONSTRAINT explanation_logs_prediction_id_fkey FOREIGN KEY (prediction_id) REFERENCES public.prediction_records(id) ON DELETE CASCADE;


--
-- Name: prediction_logs prediction_logs_prediction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.prediction_logs
    ADD CONSTRAINT prediction_logs_prediction_id_fkey FOREIGN KEY (prediction_id) REFERENCES public.prediction_records(id) ON DELETE CASCADE;


--
-- Name: upload_logs upload_logs_upload_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: sentinelml
--

ALTER TABLE ONLY public.upload_logs
    ADD CONSTRAINT upload_logs_upload_id_fkey FOREIGN KEY (upload_id) REFERENCES public.file_uploads(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 6fqEuEFpMSI7rH70hMUGywfyv55iq7m7wH8e6nenSx5EMtdbmJxweNzNfJZqzZY

