-- KMCH Screening API: tables (MySQL 8, utf8mb4). Draft for the server team.
-- Answers and the care plan are kept as JSON exactly as scored (IOC G3); the columns
-- next to them are copies for reporting and the data warehouse.

CREATE TABLE screenings (
  screening_id      VARCHAR(40)  NOT NULL PRIMARY KEY,
  line_user_id      VARCHAR(64)  NOT NULL,
  submitted_at      DATETIME(3)  NOT NULL,
  form_version      VARCHAR(20)  NOT NULL,
  rule_version      VARCHAR(20)  NOT NULL,
  pathway           ENUM('whole','targeted') NOT NULL,
  targeted_module   VARCHAR(20)  NULL,
  -- reporting copies of answers
  age_years         SMALLINT     NULL,
  sex               VARCHAR(10)  NULL,
  person_type       ENUM('student','staff','general') NULL,
  arrival_route     ENUM('self','employer') NULL,
  employer_name     VARCHAR(200) NULL,
  postal_code       CHAR(5)      NULL,
  plan_time_window  VARCHAR(4)   NOT NULL,
  has_red_flag      TINYINT(1)   NOT NULL DEFAULT 0,
  -- full data
  answers_json      JSON         NOT NULL,
  care_plan_json    JSON         NOT NULL,
  consent_given_at  DATETIME(3)  NOT NULL,
  KEY ix_screenings_user (line_user_id, submitted_at),
  KEY ix_screenings_date (submitted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One row per health area shown on the result page (for the dashboard "ผลรายด้าน").
CREATE TABLE screening_domain_results (
  screening_id  VARCHAR(40) NOT NULL,
  domain        VARCHAR(30) NOT NULL,          -- e.g. glucose, bp, mood (engine domainResults)
  label_th      VARCHAR(100) NOT NULL,
  tone          ENUM('good','watch','act','info') NOT NULL,
  PRIMARY KEY (screening_id, domain),
  CONSTRAINT fk_sdr_screening FOREIGN KEY (screening_id) REFERENCES screenings (screening_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE screening_packages (
  screening_id  VARCHAR(40) NOT NULL,
  package_code  VARCHAR(20) NOT NULL,          -- recommended_package_codes
  PRIMARY KEY (screening_id, package_code),
  CONSTRAINT fk_sp_screening FOREIGN KEY (screening_id) REFERENCES screenings (screening_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Where each red flag is routed. Edited by the hospital, no code change needed.
CREATE TABLE flag_routes (
  flag_code    VARCHAR(20)  NOT NULL PRIMARY KEY,
  routed_to    VARCHAR(200) NOT NULL,
  updated_at   DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Suggested starting values (src/engine/redFlags.ts suggestedRoute); confirm with the hospital.
INSERT INTO flag_routes (flag_code, routed_to) VALUES
  ('CR-C2-5a', 'คลินิกโรคเรื้อรัง'),
  ('CR-C3-2',  'ทีมดูแลต่อเนื่องที่บ้าน');

CREATE TABLE screening_flags (
  flag_id                VARCHAR(40)  NOT NULL PRIMARY KEY,
  screening_id           VARCHAR(40)  NOT NULL,
  flag_code              VARCHAR(20)  NOT NULL,
  flag_group             ENUM('chronic','dependency') NOT NULL,
  found_th               VARCHAR(500) NOT NULL,
  recommended_action_th  VARCHAR(500) NOT NULL,
  routed_to              VARCHAR(200) NULL,     -- copied from flag_routes when the flag is created
  rule_version           VARCHAR(20)  NOT NULL,
  created_at             DATETIME(3)  NOT NULL,
  KEY ix_flags_date (created_at),
  KEY ix_flags_group (flag_group, created_at),
  CONSTRAINT fk_flags_screening FOREIGN KEY (screening_id) REFERENCES screenings (screening_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Unfinished screening, one per LINE user.
CREATE TABLE screening_drafts (
  line_user_id        VARCHAR(64) NOT NULL PRIMARY KEY,
  pathway             ENUM('whole','targeted') NOT NULL,
  targeted_module     VARCHAR(20) NULL,
  current_step_index  SMALLINT    NOT NULL,
  answers_json        JSON        NOT NULL,
  updated_at          DATETIME(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Package chosen in the patient app and handed to the booking system.
CREATE TABLE booking_handoffs (
  handoff_id      VARCHAR(40)  NOT NULL PRIMARY KEY,
  token_hash      CHAR(64)     NOT NULL UNIQUE,   -- SHA-256 of the one-time token; never store the token
  screening_id    VARCHAR(40)  NOT NULL,
  line_user_id    VARCHAR(64)  NOT NULL,
  package_code    VARCHAR(20)  NOT NULL,
  recommended_codes JSON       NOT NULL,
  price_thb       DECIMAL(10,2) NULL,
  status          ENUM('pending','opened','booked','cancelled','expired') NOT NULL DEFAULT 'pending',
  created_at      DATETIME(3)  NOT NULL,
  expires_at      DATETIME(3)  NOT NULL,
  opened_at       DATETIME(3)  NULL,
  appointment_at  DATETIME(3)  NULL,
  booking_ref     VARCHAR(64)  NULL,
  KEY ix_handoffs_screening (screening_id),
  CONSTRAINT fk_handoffs_screening FOREIGN KEY (screening_id) REFERENCES screenings (screening_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Staff accounts are a decision for the server team (reuse Web Portal accounts if possible).
-- Whatever is chosen, keep an audit log of admin reads and exports (PDPA).
CREATE TABLE admin_audit_log (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  staff_id    VARCHAR(64)  NOT NULL,
  action      VARCHAR(40)  NOT NULL,      -- login, view_screening, export_summary, export_flags
  detail      VARCHAR(500) NULL,          -- e.g. screening_id or the export range
  created_at  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  KEY ix_audit_staff (staff_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
