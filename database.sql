-- ============================================================
-- EMPLOYEE PERFORMANCE MANAGEMENT SYSTEM
-- FINAL DATABASE SETUP
-- ============================================================


-- ============================================================
-- CREATE DATABASE
-- ============================================================

CREATE DATABASE IF NOT EXISTS employee_management;

USE employee_management;


-- ============================================================
-- USERS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS users (

    user_id INT AUTO_INCREMENT PRIMARY KEY,

    username VARCHAR(100) NOT NULL UNIQUE,

    password VARCHAR(255) NOT NULL,

    role VARCHAR(20) NOT NULL

);


-- ============================================================
-- EMPLOYEES TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS employees (

    employee_id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(100) NOT NULL UNIQUE,

    department VARCHAR(100) NOT NULL,

    designation VARCHAR(100),

    workload INT DEFAULT 0,

    performance_score DECIMAL(5,2) DEFAULT 0.00,

    joining_date DATE,

    status VARCHAR(20) DEFAULT 'Active',

    manager_id INT,

    CONSTRAINT fk_employee_manager

        FOREIGN KEY (manager_id)

        REFERENCES users(user_id)

        ON DELETE SET NULL

);


-- ============================================================
-- PERFORMANCE RECORDS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS performance_records (

    record_id INT AUTO_INCREMENT PRIMARY KEY,

    employee_id INT NOT NULL,

    performance_score DECIMAL(5,2) NOT NULL,

    workload INT NOT NULL,

    review_date DATE NOT NULL,

    remarks VARCHAR(255),

    reviewed_by INT,


    CONSTRAINT fk_performance_employee

        FOREIGN KEY (employee_id)

        REFERENCES employees(employee_id)

        ON DELETE CASCADE,


    CONSTRAINT fk_performance_reviewer

        FOREIGN KEY (reviewed_by)

        REFERENCES users(user_id)

        ON DELETE SET NULL

);


-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_employee_manager
ON employees(manager_id);


-- ============================================================
-- SAMPLE USER INFORMATION
-- ============================================================

-- IMPORTANT:
-- Do NOT store plain-text passwords here.
--
-- Passwords should first be generated using:
--
-- generate_password_hash()
--
-- and only the hashed result should be stored.
--
-- Example:
--
-- INSERT INTO users
-- (
--     username,
--     password,
--     role
-- )
-- VALUES
-- (
--     'admin',
--     'PASTE_HASHED_PASSWORD_HERE',
--     'admin'
-- );


-- ============================================================
-- OPTIONAL SAMPLE EMPLOYEE
-- ============================================================

-- INSERT INTO employees
-- (
--     name,
--     email,
--     department,
--     designation,
--     workload,
--     performance_score,
--     joining_date,
--     status,
--     manager_id
-- )
-- VALUES
-- (
--     'Rahul Sharma',
--     'rahul@example.com',
--     'Development',
--     'Backend Developer',
--     75,
--     85.00,
--     '2025-01-15',
--     'Active',
--     2
-- );


-- ============================================================
-- VERIFY TABLES
-- ============================================================

SHOW TABLES;