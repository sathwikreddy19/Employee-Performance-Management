from flask import Flask, render_template, request, jsonify, session
import mysql.connector
import csv
import io
import os

from dotenv import load_dotenv
from werkzeug.security import check_password_hash


# ============================================================
# LOAD ENVIRONMENT VARIABLES
# ============================================================

load_dotenv()


# ============================================================
# FLASK APPLICATION
# ============================================================

app = Flask(__name__)

app.secret_key = os.getenv(
    "SECRET_KEY",
    "development-secret-key"
)


# ============================================================
# DATABASE CONFIGURATION
# ============================================================

DB_CONFIG = {
    "host": os.getenv(
        "DB_HOST",
        "localhost"
    ),

    "user": os.getenv(
        "DB_USER",
        "root"
    ),

    "password": os.getenv(
        "DB_PASSWORD"
    ),

    "database": os.getenv(
        "DB_NAME",
        "employee_management"
    )
}


# ============================================================
# DATABASE CONNECTION
# ============================================================

def get_db_connection():

    return mysql.connector.connect(
        **DB_CONFIG
    )


# ============================================================
# ADMIN AUTHORIZATION
# ============================================================

def admin_required():

    if "user_id" not in session:
        return False

    if session.get("role") != "admin":
        return False

    return True


# ============================================================
# HOME
# ============================================================

@app.route("/")
def home():

    return render_template(
        "index.html"
    )


# ============================================================
# LOGIN PAGE
# ============================================================

@app.route(
    "/login",
    methods=["GET"]
)
def login_page():

    return render_template(
        "login.html"
    )


# ============================================================
# LOGIN
# HASHED PASSWORD
# ============================================================

@app.route(
    "/login",
    methods=["POST"]
)
def login():

    data = request.get_json()


    if not data:

        return jsonify({
            "success": False,
            "message": "Invalid request"
        }), 400


    username = data.get(
        "username"
    )

    password = data.get(
        "password"
    )


    if not username or not password:

        return jsonify({
            "success": False,
            "message": "Username and password are required"
        }), 400


    connection = None
    cursor = None


    try:

        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        # Search by username only

        cursor.execute(
            """
            SELECT *
            FROM users
            WHERE username = %s
            """,
            (username,)
        )


        user = cursor.fetchone()


        if not user:

            return jsonify({
                "success": False,
                "message": "Invalid username or password"
            }), 401


        # Verify hashed password

        password_correct = check_password_hash(
            user["password"],
            password
        )


        if not password_correct:

            return jsonify({
                "success": False,
                "message": "Invalid username or password"
            }), 401


        # Create session

        session["user_id"] = (
            user["user_id"]
        )

        session["username"] = (
            user["username"]
        )

        session["role"] = (
            user["role"]
        )


        return jsonify({
            "success": True,
            "message": "Login successful",
            "user_id": user["user_id"],
            "username": user["username"],
            "role": user["role"]
        })


    except mysql.connector.Error as error:

        print(
            "Login database error:",
            error
        )


        return jsonify({
            "success": False,
            "message": "Database connection error"
        }), 500


    finally:

        if cursor is not None:
            cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# CURRENT USER
# ============================================================

@app.route("/current_user")
def current_user():

    if "user_id" not in session:

        return jsonify({
            "logged_in": False
        })


    return jsonify({
        "logged_in": True,
        "user_id": session["user_id"],
        "username": session["username"],
        "role": session["role"]
    })


# ============================================================
# LOGOUT
# ============================================================

@app.route(
    "/logout",
    methods=["POST"]
)
def logout():

    session.clear()


    return jsonify({
        "success": True,
        "message": "Logged out successfully"
    })


# ============================================================
# GET MANAGERS
# ADMIN ONLY
# ============================================================

@app.route("/managers")
def get_managers():

    if not admin_required():

        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403


    connection = None
    cursor = None


    try:

        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        cursor.execute(
            """
            SELECT
                user_id,
                username
            FROM users
            WHERE role = 'manager'
            ORDER BY username
            """
        )


        managers = cursor.fetchall()


        return jsonify(
            managers
        )


    except mysql.connector.Error as error:

        print(
            "Manager load error:",
            error
        )


        return jsonify({
            "success": False,
            "message": "Error loading managers"
        }), 500


    finally:

        if cursor is not None:
            cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# ADD EMPLOYEE
# ADMIN ONLY
# ============================================================

@app.route(
    "/add_employee",
    methods=["POST"]
)
def add_employee():

    if not admin_required():

        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403


    data = request.get_json()


    if not data:

        return jsonify({
            "success": False,
            "message": "Invalid employee data"
        }), 400


    name = data.get(
        "name"
    )

    email = data.get(
        "email"
    )

    department = data.get(
        "department"
    )

    designation = data.get(
        "designation"
    )

    workload = data.get(
        "workload"
    )

    performance_score = data.get(
        "performance_score"
    )

    joining_date = data.get(
        "joining_date"
    )

    manager_id = data.get(
        "manager_id"
    )

    status = data.get(
        "status",
        "Active"
    )


    if not name or not email:

        return jsonify({
            "success": False,
            "message": "Name and email are required"
        }), 400


    if not manager_id:

        return jsonify({
            "success": False,
            "message": "Please select a manager"
        }), 400


    allowed_statuses = [
        "Active",
        "On Leave",
        "Inactive"
    ]


    if status not in allowed_statuses:

        return jsonify({
            "success": False,
            "message": "Invalid employee status"
        }), 400


    if joining_date == "":
        joining_date = None


    connection = None
    manager_cursor = None
    cursor = None


    try:

        connection = get_db_connection()


        # Verify manager

        manager_cursor = connection.cursor(
            dictionary=True
        )


        manager_cursor.execute(
            """
            SELECT user_id
            FROM users
            WHERE user_id = %s
            AND role = 'manager'
            """,
            (manager_id,)
        )


        manager = (
            manager_cursor.fetchone()
        )


        if not manager:

            return jsonify({
                "success": False,
                "message": "Invalid manager selected"
            }), 400


        manager_cursor.close()
        manager_cursor = None


        # Insert employee

        cursor = connection.cursor()


        query = """
            INSERT INTO employees
            (
                name,
                email,
                department,
                designation,
                workload,
                performance_score,
                joining_date,
                manager_id,
                status
            )
            VALUES
            (
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                %s
            )
        """


        values = (
            name,
            email,
            department,
            designation,
            workload,
            performance_score,
            joining_date,
            manager_id,
            status
        )


        cursor.execute(
            query,
            values
        )


        connection.commit()


        return jsonify({
            "success": True,
            "message": "Employee added successfully!"
        })


    except mysql.connector.Error as error:

        if connection is not None:
            connection.rollback()


        print(
            "Add employee error:",
            error
        )


        return jsonify({
            "success": False,
            "message": "Error adding employee"
        }), 500


    finally:

        if manager_cursor is not None:
            manager_cursor.close()

        if cursor is not None:
            cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# GET EMPLOYEES
#
# ADMIN   -> ALL EMPLOYEES
# MANAGER -> OWN EMPLOYEES
# ============================================================

@app.route("/employees")
def get_employees():

    if "user_id" not in session:

        return jsonify({
            "success": False,
            "message": "Login required"
        }), 401


    user_id = session[
        "user_id"
    ]

    role = session[
        "role"
    ]


    connection = None
    cursor = None


    try:

        connection = get_db_connection()

        cursor = connection.cursor(
            dictionary=True
        )


        if role == "admin":

            cursor.execute(
                """
                SELECT *
                FROM employees
                ORDER BY employee_id
                """
            )


        elif role == "manager":

            cursor.execute(
                """
                SELECT *
                FROM employees
                WHERE manager_id = %s
                ORDER BY employee_id
                """,
                (user_id,)
            )


        else:

            return jsonify({
                "success": False,
                "message": "Unauthorized role"
            }), 403


        employees = cursor.fetchall()


        return jsonify(
            employees
        )


    except mysql.connector.Error as error:

        print(
            "Get employees error:",
            error
        )


        return jsonify({
            "success": False,
            "message": "Error loading employees"
        }), 500


    finally:

        if cursor is not None:
            cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# UPDATE EMPLOYEE
# ADMIN ONLY
# ============================================================

@app.route(
    "/update_employee/<int:employee_id>",
    methods=["PUT"]
)
def update_employee(
    employee_id
):

    if not admin_required():

        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403


    data = request.get_json()


    if not data:

        return jsonify({
            "success": False,
            "message": "Invalid employee data"
        }), 400


    name = data.get(
        "name"
    )

    email = data.get(
        "email"
    )

    department = data.get(
        "department"
    )

    designation = data.get(
        "designation"
    )

    workload = data.get(
        "workload"
    )

    performance_score = data.get(
        "performance_score"
    )

    joining_date = data.get(
        "joining_date"
    )

    manager_id = data.get(
        "manager_id"
    )

    status = data.get(
        "status",
        "Active"
    )


    if not name or not email:

        return jsonify({
            "success": False,
            "message": "Name and email are required"
        }), 400


    if not manager_id:

        return jsonify({
            "success": False,
            "message": "Please select a manager"
        }), 400


    allowed_statuses = [
        "Active",
        "On Leave",
        "Inactive"
    ]


    if status not in allowed_statuses:

        return jsonify({
            "success": False,
            "message": "Invalid employee status"
        }), 400


    if joining_date == "":
        joining_date = None


    connection = None
    manager_cursor = None
    cursor = None
    check_cursor = None


    try:

        connection = get_db_connection()


        # Verify manager

        manager_cursor = connection.cursor(
            dictionary=True
        )


        manager_cursor.execute(
            """
            SELECT user_id
            FROM users
            WHERE user_id = %s
            AND role = 'manager'
            """,
            (manager_id,)
        )


        manager = (
            manager_cursor.fetchone()
        )


        if not manager:

            return jsonify({
                "success": False,
                "message": "Invalid manager selected"
            }), 400


        manager_cursor.close()
        manager_cursor = None


        # Update employee

        cursor = connection.cursor()


        query = """
            UPDATE employees
            SET
                name = %s,
                email = %s,
                department = %s,
                designation = %s,
                workload = %s,
                performance_score = %s,
                joining_date = %s,
                manager_id = %s,
                status = %s
            WHERE employee_id = %s
        """


        values = (
            name,
            email,
            department,
            designation,
            workload,
            performance_score,
            joining_date,
            manager_id,
            status,
            employee_id
        )


        cursor.execute(
            query,
            values
        )


        connection.commit()


        affected_rows = (
            cursor.rowcount
        )


        cursor.close()
        cursor = None


        # Employee may exist but values may be unchanged

        if affected_rows == 0:

            check_cursor = (
                connection.cursor()
            )


            check_cursor.execute(
                """
                SELECT employee_id
                FROM employees
                WHERE employee_id = %s
                """,
                (employee_id,)
            )


            existing_employee = (
                check_cursor.fetchone()
            )


            if not existing_employee:

                return jsonify({
                    "success": False,
                    "message": "Employee not found"
                }), 404


        return jsonify({
            "success": True,
            "message": "Employee updated successfully!"
        })


    except mysql.connector.Error as error:

        if connection is not None:
            connection.rollback()


        print(
            "Update employee error:",
            error
        )


        return jsonify({
            "success": False,
            "message": "Error updating employee"
        }), 500


    finally:

        if manager_cursor is not None:
            manager_cursor.close()

        if cursor is not None:
            cursor.close()

        if check_cursor is not None:
            check_cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# DELETE EMPLOYEE
# ADMIN ONLY
# ============================================================

@app.route(
    "/delete_employee/<int:employee_id>",
    methods=["DELETE"]
)
def delete_employee(
    employee_id
):

    if not admin_required():

        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403


    connection = None
    cursor = None


    try:

        connection = get_db_connection()

        cursor = connection.cursor()


        cursor.execute(
            """
            DELETE FROM employees
            WHERE employee_id = %s
            """,
            (employee_id,)
        )


        connection.commit()


        deleted_rows = (
            cursor.rowcount
        )


        if deleted_rows == 0:

            return jsonify({
                "success": False,
                "message": "Employee not found"
            }), 404


        return jsonify({
            "success": True,
            "message": "Employee deleted successfully!"
        })


    except mysql.connector.Error as error:

        if connection is not None:
            connection.rollback()


        print(
            "Delete employee error:",
            error
        )


        return jsonify({
            "success": False,
            "message": "Error deleting employee"
        }), 500


    finally:

        if cursor is not None:
            cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# CSV UPLOAD
# ADMIN ONLY
# ============================================================

@app.route(
    "/upload_csv",
    methods=["POST"]
)
def upload_csv():

    if not admin_required():

        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403


    if "file" not in request.files:

        return jsonify({
            "success": False,
            "message": "No CSV file selected"
        }), 400


    file = request.files[
        "file"
    ]


    if file.filename == "":

        return jsonify({
            "success": False,
            "message": "No CSV file selected"
        }), 400


    if not file.filename.lower().endswith(
        ".csv"
    ):

        return jsonify({
            "success": False,
            "message": "Please upload a CSV file"
        }), 400


    connection = None
    cursor = None


    try:

        connection = get_db_connection()


        stream = io.StringIO(

            file.stream.read().decode(
                "UTF-8"
            ),

            newline=None
        )


        csv_reader = csv.DictReader(
            stream
        )


        cursor = connection.cursor()


        inserted_count = 0


        allowed_statuses = [
            "Active",
            "On Leave",
            "Inactive"
        ]


        for row in csv_reader:

            name = row.get(
                "name",
                ""
            ).strip()


            email = row.get(
                "email",
                ""
            ).strip()


            department = row.get(
                "department",
                ""
            ).strip()


            designation = row.get(
                "designation",
                ""
            ).strip()


            workload = row.get(
                "workload",
                ""
            ).strip()


            performance_score = row.get(
                "performance_score",
                ""
            ).strip()


            joining_date = row.get(
                "joining_date",
                ""
            ).strip()


            manager_id = row.get(
                "manager_id",
                ""
            ).strip()


            status = row.get(
                "status",
                "Active"
            ).strip()


            if not name and not email:
                continue


            if joining_date == "":
                joining_date = None


            if manager_id == "":
                manager_id = 2


            if status == "":
                status = "Active"


            if status not in allowed_statuses:
                status = "Active"


            query = """
                INSERT INTO employees
                (
                    name,
                    email,
                    department,
                    designation,
                    workload,
                    performance_score,
                    joining_date,
                    manager_id,
                    status
                )
                VALUES
                (
                    %s,
                    %s,
                    %s,
                    %s,
                    %s,
                    %s,
                    %s,
                    %s,
                    %s
                )
            """


            values = (
                name,
                email,
                department,
                designation,
                workload,
                performance_score,
                joining_date,
                manager_id,
                status
            )


            cursor.execute(
                query,
                values
            )


            inserted_count += 1


        connection.commit()


        return jsonify({
            "success": True,
            "message":
                str(inserted_count)
                +
                " employees imported successfully!"
        })


    except Exception as error:

        if connection is not None:
            connection.rollback()


        print(
            "CSV upload error:",
            error
        )


        return jsonify({
            "success": False,
            "message": "Error importing CSV"
        }), 500


    finally:

        if cursor is not None:
            cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# ADD PERFORMANCE REVIEW
#
# ADMIN:
# Can review any employee.
#
# MANAGER:
# Can review only employees assigned to them.
#
# Also updates current performance_score and workload
# in employees table.
# ============================================================

@app.route(
    "/api/performance-reviews",
    methods=["POST"]
)
def add_performance_review():

    # ========================================================
    # LOGIN CHECK
    # ========================================================

    if "user_id" not in session:

        return jsonify({
            "success": False,
            "message": "Please login first"
        }), 401


    data = request.get_json()


    if not data:

        return jsonify({
            "success": False,
            "message": "Invalid review data"
        }), 400


    employee_id = data.get(
        "employee_id"
    )

    performance_score = data.get(
        "performance_score"
    )

    workload = data.get(
        "workload"
    )

    review_date = data.get(
        "review_date"
    )

    remarks = data.get(
        "remarks"
    )


    reviewed_by = session[
        "user_id"
    ]


    # ========================================================
    # REQUIRED FIELD VALIDATION
    # ========================================================

    if (
        not employee_id
        or
        performance_score is None
        or
        workload is None
        or
        not review_date
    ):

        return jsonify({
            "success": False,
            "message": "Please provide all required fields"
        }), 400


    # ========================================================
    # NUMBER VALIDATION
    # ========================================================

    try:

        performance_score = float(
            performance_score
        )

        workload = int(
            workload
        )

        employee_id = int(
            employee_id
        )


    except (
        ValueError,
        TypeError
    ):

        return jsonify({
            "success": False,
            "message":
                "Employee ID, performance score and workload must be valid numbers"
        }), 400


    # ========================================================
    # PERFORMANCE SCORE RANGE
    # ========================================================

    if (
        performance_score < 0
        or
        performance_score > 100
    ):

        return jsonify({
            "success": False,
            "message":
                "Performance score must be between 0 and 100"
        }), 400


    # ========================================================
    # WORKLOAD RANGE
    # ========================================================

    if (
        workload < 0
        or
        workload > 100
    ):

        return jsonify({
            "success": False,
            "message":
                "Workload must be between 0 and 100"
        }), 400


    connection = None
    cursor = None


    try:

        connection = get_db_connection()


        cursor = connection.cursor(
            dictionary=True
        )


        # ====================================================
        # CHECK EMPLOYEE
        # ====================================================

        cursor.execute(
            """
            SELECT
                employee_id,
                manager_id
            FROM employees
            WHERE employee_id = %s
            """,
            (
                employee_id,
            )
        )


        employee = cursor.fetchone()


        if not employee:

            return jsonify({
                "success": False,
                "message": "Employee not found"
            }), 404


        # ====================================================
        # MANAGER AUTHORIZATION
        # ====================================================

        if session.get(
            "role"
        ) == "manager":

            if (
                employee["manager_id"]
                !=
                session["user_id"]
            ):

                return jsonify({
                    "success": False,
                    "message":
                        "You can review only your assigned employees"
                }), 403


        # ====================================================
        # ROLE VALIDATION
        # ====================================================

        elif session.get(
            "role"
        ) != "admin":

            return jsonify({
                "success": False,
                "message": "Unauthorized role"
            }), 403


        # ====================================================
        # INSERT PERFORMANCE RECORD
        # ====================================================

        cursor.execute(
            """
            INSERT INTO performance_records
            (
                employee_id,
                performance_score,
                workload,
                review_date,
                remarks,
                reviewed_by
            )
            VALUES
            (
                %s,
                %s,
                %s,
                %s,
                %s,
                %s
            )
            """,
            (
                employee_id,
                performance_score,
                workload,
                review_date,
                remarks,
                reviewed_by
            )
        )


        # ====================================================
        # UPDATE CURRENT EMPLOYEE VALUES
        # ====================================================

        cursor.execute(
            """
            UPDATE employees
            SET
                performance_score = %s,
                workload = %s
            WHERE employee_id = %s
            """,
            (
                performance_score,
                workload,
                employee_id
            )
        )


        connection.commit()


        return jsonify({
            "success": True,
            "message":
                "Performance review added successfully"
        }), 201


    except mysql.connector.Error as error:

        if connection is not None:
            connection.rollback()


        print(
            "Performance review database error:",
            error
        )


        return jsonify({
            "success": False,
            "message":
                "Unable to add performance review"
        }), 500


    finally:

        if cursor is not None:
            cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# GET PERFORMANCE HISTORY
#
# ADMIN:
# Can see history for any employee.
#
# MANAGER:
# Can see history only for assigned employees.
# ============================================================

@app.route(
    "/api/performance-reviews/<int:employee_id>",
    methods=["GET"]
)
def get_performance_reviews(
    employee_id
):

    if "user_id" not in session:

        return jsonify({
            "success": False,
            "message": "Please login first"
        }), 401


    connection = None
    cursor = None


    try:

        connection = get_db_connection()


        cursor = connection.cursor(
            dictionary=True
        )


        # ====================================================
        # CHECK EMPLOYEE
        # ====================================================

        cursor.execute(
            """
            SELECT
                employee_id,
                manager_id
            FROM employees
            WHERE employee_id = %s
            """,
            (
                employee_id,
            )
        )


        employee = cursor.fetchone()


        if not employee:

            return jsonify({
                "success": False,
                "message": "Employee not found"
            }), 404


        # ====================================================
        # MANAGER SECURITY
        # ====================================================

        if session.get(
            "role"
        ) == "manager":

            if (
                employee["manager_id"]
                !=
                session["user_id"]
            ):

                return jsonify({
                    "success": False,
                    "message":
                        "You can view only your assigned employees"
                }), 403


        elif session.get(
            "role"
        ) != "admin":

            return jsonify({
                "success": False,
                "message": "Unauthorized role"
            }), 403


        # ====================================================
        # LOAD HISTORY
        # ====================================================

        cursor.execute(
            """
            SELECT
                pr.record_id,
                pr.employee_id,
                pr.performance_score,
                pr.workload,
                pr.review_date,
                pr.remarks,
                pr.reviewed_by,
                u.username AS reviewer_name
            FROM performance_records pr
            LEFT JOIN users u
                ON pr.reviewed_by = u.user_id
            WHERE pr.employee_id = %s
            ORDER BY
                pr.review_date ASC,
                pr.record_id ASC
            """,
            (
                employee_id,
            )
        )


        reviews = cursor.fetchall()


        return jsonify(
            reviews
        )


    except mysql.connector.Error as error:

        print(
            "Performance history error:",
            error
        )


        return jsonify({
            "success": False,
            "message":
                "Unable to load performance history"
        }), 500


    finally:

        if cursor is not None:
            cursor.close()

        if (
            connection is not None
            and
            connection.is_connected()
        ):
            connection.close()


# ============================================================
# RUN APPLICATION
# ============================================================

if __name__ == "__main__":

    app.run(
        debug=True
    )