CREATE DATABASE IF NOT EXISTS arovia_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE arovia_db;

-- 1. FACILITIES
CREATE TABLE facilities (
  id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name                VARCHAR(150) NOT NULL,
  facility_type       ENUM('HOSPITAL', 'MEDICAL_STORE', 'BLOOD_BANK') NOT NULL,
  address             VARCHAR(255) NOT NULL,
  city                VARCHAR(100) NOT NULL,
  state               VARCHAR(100) NOT NULL,
  pincode             VARCHAR(10) NOT NULL,
  latitude            DECIMAL(9, 6) NULL,
  longitude           DECIMAL(9, 6) NULL,
  contact_phone       VARCHAR(20) NOT NULL,
  registration_number VARCHAR(100) NOT NULL UNIQUE,
  approval_status     ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_facilities_public_search (approval_status, is_active, facility_type),
  INDEX idx_facilities_city (city),
  INDEX idx_facilities_coords (latitude, longitude)
) ENGINE=InnoDB;

-- 2. USERS
CREATE TABLE users (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  phone         VARCHAR(20) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('USER', 'FACILITY_ADMIN', 'SUPER_ADMIN') NOT NULL DEFAULT 'USER',
  facility_id   BIGINT UNSIGNED NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_users_facility
    FOREIGN KEY (facility_id) REFERENCES facilities(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,

  INDEX idx_users_role (role),
  INDEX idx_users_facility (facility_id)
) ENGINE=InnoDB;

-- 3. MEDICINES (Master Catalog)
CREATE TABLE medicines (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(150) NOT NULL,
  generic_name VARCHAR(150) NULL,
  brand        VARCHAR(120) NOT NULL,
  strength     VARCHAR(50) NOT NULL,
  dosage_form  ENUM(
    'TABLET', 'CAPSULE', 'SYRUP', 'INJECTION',
    'OINTMENT', 'DROPS', 'INHALER', 'OTHER'
  ) NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY uq_medicine_variant (name, brand, strength, dosage_form),
  INDEX idx_medicines_name (name),
  INDEX idx_medicines_generic (generic_name)
) ENGINE=InnoDB;

-- 4. MEDICINE INVENTORY
CREATE TABLE medicine_inventory (
  id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  facility_id         BIGINT UNSIGNED NOT NULL,
  medicine_id         BIGINT UNSIGNED NOT NULL,
  quantity_available  INT UNSIGNED NOT NULL DEFAULT 0,
  expiry_date         DATE NULL,
  availability_status ENUM('AVAILABLE', 'LOW_STOCK', 'OUT_OF_STOCK') NOT NULL DEFAULT 'OUT_OF_STOCK',
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_med_inv_facility
    FOREIGN KEY (facility_id) REFERENCES facilities(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_med_inv_medicine
    FOREIGN KEY (medicine_id) REFERENCES medicines(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  UNIQUE KEY uq_facility_medicine (facility_id, medicine_id),
  INDEX idx_med_inv_search (medicine_id, is_active, availability_status)
) ENGINE=InnoDB;

-- 5. BLOOD INVENTORY
CREATE TABLE blood_inventory (
  id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  facility_id         BIGINT UNSIGNED NOT NULL,
  blood_group         ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
  units_available     INT UNSIGNED NOT NULL DEFAULT 0,
  availability_status ENUM('AVAILABLE', 'LOW_STOCK', 'OUT_OF_STOCK') NOT NULL DEFAULT 'OUT_OF_STOCK',
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_blood_inv_facility
    FOREIGN KEY (facility_id) REFERENCES facilities(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  UNIQUE KEY uq_facility_blood_group (facility_id, blood_group),
  INDEX idx_blood_inv_search (blood_group, is_active, availability_status)
) ENGINE=InnoDB;

-- 6. RESOURCE REQUESTS
CREATE TABLE resource_requests (
  id                    BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id               BIGINT UNSIGNED NOT NULL,
  facility_id           BIGINT UNSIGNED NOT NULL,
  resource_type         ENUM('MEDICINE', 'BLOOD') NOT NULL,
  medicine_inventory_id BIGINT UNSIGNED NULL,
  blood_inventory_id    BIGINT UNSIGNED NULL,
  requested_quantity    INT UNSIGNED NOT NULL,
  status                ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  notes                 TEXT NULL,
  created_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_requests_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_requests_facility
    FOREIGN KEY (facility_id) REFERENCES facilities(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_requests_med_inv
    FOREIGN KEY (medicine_inventory_id) REFERENCES medicine_inventory(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_requests_blood_inv
    FOREIGN KEY (blood_inventory_id) REFERENCES blood_inventory(id)
    ON DELETE RESTRICT,

  CONSTRAINT chk_requested_quantity_positive
    CHECK (requested_quantity > 0),
  CONSTRAINT chk_request_resource_match
    CHECK (
      (resource_type = 'MEDICINE' AND medicine_inventory_id IS NOT NULL AND blood_inventory_id IS NULL)
      OR
      (resource_type = 'BLOOD' AND blood_inventory_id IS NOT NULL AND medicine_inventory_id IS NULL)
    ),

  INDEX idx_requests_user_history (user_id, created_at DESC),
  INDEX idx_requests_facility_inbox (facility_id, status, created_at DESC)
) ENGINE=InnoDB;

-- 7. STOCK HISTORY (Append-Only Audit Log)
CREATE TABLE stock_history (
  id                 BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  facility_id        BIGINT UNSIGNED NOT NULL,
  resource_type      ENUM('MEDICINE', 'BLOOD') NOT NULL,
  reference_id       BIGINT UNSIGNED NOT NULL,
  request_id         BIGINT UNSIGNED NULL,
  change_amount      INT NOT NULL,
  previous_quantity  INT UNSIGNED NOT NULL,
  new_quantity       INT UNSIGNED NOT NULL,
  reason             ENUM(
    'INITIAL_STOCK',
    'MANUAL_UPDATE',
    'REQUEST_CREATED',
    'REQUEST_REJECTED',
    'REQUEST_CANCELLED',
    'EXPIRY_REMOVAL'
  ) NOT NULL,
  changed_by_user_id BIGINT UNSIGNED NOT NULL,
  created_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_history_facility
    FOREIGN KEY (facility_id) REFERENCES facilities(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_history_request
    FOREIGN KEY (request_id) REFERENCES resource_requests(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT fk_history_user
    FOREIGN KEY (changed_by_user_id) REFERENCES users(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,

  INDEX idx_history_facility_time (facility_id, created_at DESC),
  INDEX idx_history_reference (resource_type, reference_id)
) ENGINE=InnoDB;
