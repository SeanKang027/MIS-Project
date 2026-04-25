--
-- PostgreSQL database dump
--

\restrict N8l8J6D8SAzGvTQwUbolMrXCrWQorFBwbL8W5VDTuIUdOjZB2OBVjxIQgogYZ0O

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

-- Started on 2026-04-25 16:41:55

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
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
-- TOC entry 232 (class 1259 OID 16655)
-- Name: learning_record; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.learning_record (
    record_id integer NOT NULL,
    student_id integer NOT NULL,
    question_id integer NOT NULL,
    student_answer text,
    is_correct boolean DEFAULT false,
    retry_count integer DEFAULT 0,
    answered_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    is_starred boolean DEFAULT false
);


ALTER TABLE public.learning_record OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 16654)
-- Name: learning_record_record_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.learning_record_record_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.learning_record_record_id_seq OWNER TO postgres;

--
-- TOC entry 5085 (class 0 OID 0)
-- Dependencies: 231
-- Name: learning_record_record_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.learning_record_record_id_seq OWNED BY public.learning_record.record_id;


--
-- TOC entry 226 (class 1259 OID 16598)
-- Name: material; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.material (
    material_id integer NOT NULL,
    material_name character varying(50) NOT NULL,
    uploader_id integer NOT NULL,
    village_id integer NOT NULL,
    file_url character varying(255) NOT NULL,
    status smallint DEFAULT 0,
    upload_time timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.material OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16597)
-- Name: material_material_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.material_material_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.material_material_id_seq OWNER TO postgres;

--
-- TOC entry 5086 (class 0 OID 0)
-- Dependencies: 225
-- Name: material_material_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.material_material_id_seq OWNED BY public.material.material_id;


--
-- TOC entry 230 (class 1259 OID 16638)
-- Name: question; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.question (
    question_id integer NOT NULL,
    set_id integer NOT NULL,
    detail jsonb NOT NULL
);


ALTER TABLE public.question OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 16637)
-- Name: question_question_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.question_question_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.question_question_id_seq OWNER TO postgres;

--
-- TOC entry 5087 (class 0 OID 0)
-- Dependencies: 229
-- Name: question_question_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.question_question_id_seq OWNED BY public.question.question_id;


--
-- TOC entry 228 (class 1259 OID 16622)
-- Name: question_set; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.question_set (
    set_id integer NOT NULL,
    material_id integer NOT NULL,
    version integer DEFAULT 1 NOT NULL
);


ALTER TABLE public.question_set OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16621)
-- Name: question_set_set_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.question_set_set_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.question_set_set_id_seq OWNER TO postgres;

--
-- TOC entry 5088 (class 0 OID 0)
-- Dependencies: 227
-- Name: question_set_set_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.question_set_set_id_seq OWNED BY public.question_set.set_id;


--
-- TOC entry 220 (class 1259 OID 16542)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    user_name character varying(50) NOT NULL,
    role smallint DEFAULT 1 NOT NULL,
    avatar_url text,
    level integer DEFAULT 1,
    exp integer DEFAULT 0,
    gold integer DEFAULT 0
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16541)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_user_id_seq OWNER TO postgres;

--
-- TOC entry 5089 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_user_id_seq OWNED BY public.users.user_id;


--
-- TOC entry 222 (class 1259 OID 16558)
-- Name: village; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.village (
    village_id integer NOT NULL,
    creator_id integer NOT NULL,
    village_name character varying(50) NOT NULL,
    invite_code character(6) NOT NULL
);


ALTER TABLE public.village OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 16576)
-- Name: village_member; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.village_member (
    villmem_id integer NOT NULL,
    village_id integer NOT NULL,
    student_id integer NOT NULL
);


ALTER TABLE public.village_member OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16575)
-- Name: village_member_villmem_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.village_member_villmem_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.village_member_villmem_id_seq OWNER TO postgres;

--
-- TOC entry 5090 (class 0 OID 0)
-- Dependencies: 223
-- Name: village_member_villmem_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.village_member_villmem_id_seq OWNED BY public.village_member.villmem_id;


--
-- TOC entry 221 (class 1259 OID 16557)
-- Name: village_village_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.village_village_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.village_village_id_seq OWNER TO postgres;

--
-- TOC entry 5091 (class 0 OID 0)
-- Dependencies: 221
-- Name: village_village_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.village_village_id_seq OWNED BY public.village.village_id;


--
-- TOC entry 4899 (class 2604 OID 16658)
-- Name: learning_record record_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.learning_record ALTER COLUMN record_id SET DEFAULT nextval('public.learning_record_record_id_seq'::regclass);


--
-- TOC entry 4893 (class 2604 OID 16601)
-- Name: material material_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.material ALTER COLUMN material_id SET DEFAULT nextval('public.material_material_id_seq'::regclass);


--
-- TOC entry 4898 (class 2604 OID 16641)
-- Name: question question_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.question ALTER COLUMN question_id SET DEFAULT nextval('public.question_question_id_seq'::regclass);


--
-- TOC entry 4896 (class 2604 OID 16625)
-- Name: question_set set_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.question_set ALTER COLUMN set_id SET DEFAULT nextval('public.question_set_set_id_seq'::regclass);


--
-- TOC entry 4886 (class 2604 OID 16545)
-- Name: users user_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);


--
-- TOC entry 4891 (class 2604 OID 16561)
-- Name: village village_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village ALTER COLUMN village_id SET DEFAULT nextval('public.village_village_id_seq'::regclass);


--
-- TOC entry 4892 (class 2604 OID 16579)
-- Name: village_member villmem_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village_member ALTER COLUMN villmem_id SET DEFAULT nextval('public.village_member_villmem_id_seq'::regclass);


--
-- TOC entry 4921 (class 2606 OID 16669)
-- Name: learning_record learning_record_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.learning_record
    ADD CONSTRAINT learning_record_pkey PRIMARY KEY (record_id);


--
-- TOC entry 4915 (class 2606 OID 16610)
-- Name: material material_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.material
    ADD CONSTRAINT material_pkey PRIMARY KEY (material_id);


--
-- TOC entry 4919 (class 2606 OID 16648)
-- Name: question question_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.question
    ADD CONSTRAINT question_pkey PRIMARY KEY (question_id);


--
-- TOC entry 4917 (class 2606 OID 16631)
-- Name: question_set question_set_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.question_set
    ADD CONSTRAINT question_set_pkey PRIMARY KEY (set_id);


--
-- TOC entry 4923 (class 2606 OID 16671)
-- Name: learning_record unique_student_question; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.learning_record
    ADD CONSTRAINT unique_student_question UNIQUE (student_id, question_id);


--
-- TOC entry 4911 (class 2606 OID 16586)
-- Name: village_member unique_village_student; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village_member
    ADD CONSTRAINT unique_village_student UNIQUE (village_id, student_id);


--
-- TOC entry 4905 (class 2606 OID 16556)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 4907 (class 2606 OID 16569)
-- Name: village village_invite_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village
    ADD CONSTRAINT village_invite_code_key UNIQUE (invite_code);


--
-- TOC entry 4913 (class 2606 OID 16584)
-- Name: village_member village_member_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village_member
    ADD CONSTRAINT village_member_pkey PRIMARY KEY (villmem_id);


--
-- TOC entry 4909 (class 2606 OID 16567)
-- Name: village village_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village
    ADD CONSTRAINT village_pkey PRIMARY KEY (village_id);


--
-- TOC entry 4931 (class 2606 OID 16677)
-- Name: learning_record learning_record_question_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.learning_record
    ADD CONSTRAINT learning_record_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.question(question_id) ON DELETE CASCADE;


--
-- TOC entry 4932 (class 2606 OID 16672)
-- Name: learning_record learning_record_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.learning_record
    ADD CONSTRAINT learning_record_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- TOC entry 4927 (class 2606 OID 16611)
-- Name: material material_uploader_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.material
    ADD CONSTRAINT material_uploader_id_fkey FOREIGN KEY (uploader_id) REFERENCES public.users(user_id);


--
-- TOC entry 4928 (class 2606 OID 16616)
-- Name: material material_village_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.material
    ADD CONSTRAINT material_village_id_fkey FOREIGN KEY (village_id) REFERENCES public.village(village_id) ON DELETE CASCADE;


--
-- TOC entry 4930 (class 2606 OID 16649)
-- Name: question question_set_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.question
    ADD CONSTRAINT question_set_id_fkey FOREIGN KEY (set_id) REFERENCES public.question_set(set_id) ON DELETE CASCADE;


--
-- TOC entry 4929 (class 2606 OID 16632)
-- Name: question_set question_set_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.question_set
    ADD CONSTRAINT question_set_material_id_fkey FOREIGN KEY (material_id) REFERENCES public.material(material_id) ON DELETE CASCADE;


--
-- TOC entry 4924 (class 2606 OID 16570)
-- Name: village village_creator_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village
    ADD CONSTRAINT village_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES public.users(user_id);


--
-- TOC entry 4925 (class 2606 OID 16592)
-- Name: village_member village_member_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village_member
    ADD CONSTRAINT village_member_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- TOC entry 4926 (class 2606 OID 16587)
-- Name: village_member village_member_village_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.village_member
    ADD CONSTRAINT village_member_village_id_fkey FOREIGN KEY (village_id) REFERENCES public.village(village_id) ON DELETE CASCADE;


-- Completed on 2026-04-25 16:41:56

--
-- PostgreSQL database dump complete
--

\unrestrict N8l8J6D8SAzGvTQwUbolMrXCrWQorFBwbL8W5VDTuIUdOjZB2OBVjxIQgogYZ0O

