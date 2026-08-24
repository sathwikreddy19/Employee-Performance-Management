# 👨‍💼 Employee Performance Management System

A full-stack **Employee Performance Management System** built using **Python Flask, MySQL, HTML, CSS, JavaScript, Fetch API, and Chart.js**.

The application provides a centralized platform for managing employees, monitoring workload and performance, conducting periodic performance reviews, analyzing department-level metrics, and providing managers with actionable employee insights.

The system implements **authentication, role-based access control, employee CRUD operations, CSV bulk import, performance analytics, historical review tracking, interactive charts, filtering, pagination, and manager recommendations**.

---

# 📌 Project Overview

Managing employee information alone is not enough for an organization. Managers also need to understand:

- How employees are performing
- Whether employees are overloaded
- Which employees are high performers
- Which employees need improvement
- How employee performance changes over time
- Which employees require immediate managerial attention
- How departments compare with each other

This project addresses these requirements through a web-based employee performance management platform.

Instead of storing only the latest employee performance score, the system also maintains **historical performance reviews**, allowing managers to track changes in performance and workload over time.

---

# 🎯 Project Objectives

The main objectives of this project are:

- Build a centralized employee management platform
- Implement secure user authentication
- Provide different permissions for Admin and Manager users
- Allow administrators to manage employee records
- Allow managers to monitor their assigned employees
- Track employee performance and workload
- Maintain historical performance reviews
- Generate useful workforce insights
- Visualize performance and workload using charts
- Provide manager recommendations based on employee metrics
- Support bulk employee import using CSV
- Demonstrate a complete Flask + MySQL full-stack architecture

---

# ✨ Major Features

## 🔐 1. Authentication System

The application provides a login system for authorized users.

Authentication includes:

- Username and password login
- Password hashing
- Flask session management
- Login validation
- Logout functionality
- Protected application routes
- Role identification after login

Passwords are not intended to be stored as plain text. Password hashing is handled using **Werkzeug security utilities**.

---

# 👥 2. Role-Based Access Control

The application supports two main roles:

## 👑 Admin

An Admin can:

- View all employees
- Add new employees
- Edit employee details
- Delete employees
- Assign employees to managers
- Upload employee records using CSV
- View dashboard analytics
- View department analysis
- View employee rankings
- View manager recommendations
- Create performance reviews
- View employee performance history
- Monitor employee workload and performance

## 👨‍💼 Manager

A Manager can:

- View employees assigned to them
- Monitor assigned employee performance
- Monitor assigned employee workload
- Create performance reviews for assigned employees
- View performance history
- View performance trends
- View recommendations related to accessible employees

Administrative functionality such as employee creation, deletion and CSV import is restricted from Manager accounts.

---

# 👨‍💻 3. Employee Management

The Admin can maintain employee information through the application.

Each employee record can contain:

- Employee ID
- Name
- Email
- Department
- Designation
- Workload
- Performance Score
- Joining Date
- Employee Status
- Assigned Manager

The application supports complete CRUD-style employee management.

### Create

Administrators can add new employees.

### Read

Employees are retrieved from MySQL and dynamically displayed on the dashboard.

### Update

Existing employee details can be edited.

### Delete

Administrators can remove employee records when required.

---

# 🟢 4. Employee Status Management

Employees can have statuses such as:

- Active
- On Leave
- Inactive

Different visual badges are used to make employee status easy to identify from the dashboard.

---

# 📊 5. Performance Classification

Employee performance scores are automatically converted into understandable categories.

| Performance Score | Category |
|---|---|
| 0 – 40 | Poor |
| 41 – 60 | Needs Improvement |
| 61 – 80 | Good |
| 81 – 100 | Excellent |

These categories are displayed using visual status badges.

---

# ⚡ 6. Workload Classification

Employee workload is also categorized automatically.

| Workload | Category |
|---|---|
| 0 – 40 | Low |
| 41 – 70 | Normal |
| 71 – 85 | High |
| 86 – 100 | Overloaded |

This helps managers quickly identify employees who may have excessive workload.

---

# 📈 7. Dashboard Analytics

The application calculates workforce metrics dynamically from employee data.

Dashboard information includes:

- Total Employees
- Average Performance
- Overloaded Employees
- High Performers
- Active Employees
- Employees on Leave
- Inactive Employees
- Top Performer

The dashboard automatically refreshes when employee data changes.

---

# 🏆 8. Employee Performance Ranking

Employees are ranked according to their performance scores.

The highest-performing employees are displayed at the top of the ranking.

The first three positions receive visual ranking indicators:

- 🥇 First
- 🥈 Second
- 🥉 Third

Each ranking card can also display:

- Employee name
- Department
- Performance score
- Performance category
- Workload category
- Employee status

---

# 🏢 9. Department Analytics

The system groups employees according to department and calculates department-level statistics.

For each department, the application calculates:

- Number of employees
- Average performance
- Average workload

This helps compare workforce conditions across departments.

---

# 📊 10. Interactive Charts

The application uses **Chart.js** for data visualization.

Charts provide visual representations of:

### Department Performance

Displays average employee performance by department.

### Department Workload

Displays average workload by department.

### Employee Performance Trend

Displays historical performance and workload values for a selected employee.

Charts are generated dynamically using data received from the Flask backend.

---

# 📝 11. Performance Review System

The application includes a dedicated employee performance review module.

Authorized users can create periodic employee reviews containing:

- Employee
- Performance score
- Workload
- Review date
- Remarks
- Reviewer

When a performance review is submitted, the review is stored in the `performance_records` table.

The employee's current performance score and workload can also be updated so that the main dashboard reflects the latest assessment.

---

# 📚 12. Performance History

Instead of replacing previous reviews, the system maintains historical review records.

This allows managers to understand how an employee's performance changes over time.

A performance history record contains:

- Review date
- Performance score
- Workload
- Workload status
- Reviewer
- Remarks

This creates a simple historical performance tracking mechanism.

---

# 📉 13. Performance Trend Analysis

Historical performance reviews are visualized using a line chart.

The trend chart displays:

- Performance Score
- Workload Percentage
- Review Dates

For example:

```text
Performance
100 |
 90 |                         ●
 80 |                  ●
 70 |           ●
 60 |
    +--------------------------------
       Review 1   Review 2   Review 3
```

This allows managers to identify improvement or decline over time.

---

# 🧠 14. Manager Recommendations

The system combines performance and workload information to generate useful employee insights.

Possible recommendations include:

### 🚨 Critical - Immediate Manager Attention

Used when an employee has poor performance together with excessive workload.

Possible action:

> Reduce workload and initiate a performance improvement discussion.

### 🔥 High Performer - Overloaded

Used when an employee performs strongly but has excessive workload.

Possible action:

> Redistribute tasks to reduce burnout risk.

### ⭐ High Performer - Capacity Available

Used when an employee has excellent performance with relatively low workload.

Possible action:

> Consider assigning additional responsibilities.

### ⚠️ Low Performance

Possible action:

> Consider training, mentoring or a performance improvement plan.

### 📚 Performance Needs Improvement

Possible action:

> Provide additional training and regular performance reviews.

### ⚡ High Workload

Possible action:

> Consider redistributing tasks.

### ✅ Healthy Employee

Indicates that performance and workload are within healthy ranges.

---

# 🔍 15. Search and Filtering

The employee dashboard supports filtering based on multiple criteria.

Users can filter employees by:

- Employee name
- Department
- Performance category
- Workload category
- Employee status

Multiple filters can work together to narrow down employee records.

---

# 📄 16. Pagination

Pagination is implemented to prevent the employee dashboard from becoming excessively long when many records are present.

Employees are displayed across multiple pages.

Users can:

- Move to the previous page
- Move to the next page
- Select individual page numbers

---

# 📂 17. CSV Bulk Import

Administrators can upload employee information using CSV files.

Instead of manually creating every employee, multiple records can be processed through a CSV upload.

This feature is restricted to Admin users.

---

# 🔄 Application Flow

The basic application flow is:

```text
User
  │
  ▼
Web Browser
  │
  ├──────────── HTML
  ├──────────── CSS
  └──────────── JavaScript
                     │
                     ▼
                  Fetch API
                     │
                     ▼
                Flask Backend
                     │
        ┌────────────┼─────────────┐
        │            │             │
        ▼            ▼             ▼
 Authentication  Authorization  Business Logic
        │            │             │
        └────────────┼─────────────┘
                     │
                     ▼
                   MySQL
                     │
                     ▼
               Query Results
                     │
                     ▼
               Flask JSON API
                     │
                     ▼
                 JavaScript
                     │
                     ▼
              Dynamic Dashboard
```

---

# 🏗️ System Architecture

The project follows a simple three-layer web application architecture.

## Presentation Layer

Built using:

- HTML
- CSS
- JavaScript
- Chart.js

Responsible for:

- Forms
- Dashboard
- Employee cards
- Charts
- Filters
- User interactions

## Application Layer

Built using:

- Python
- Flask

Responsible for:

- Routing
- Authentication
- Authorization
- Employee operations
- Performance reviews
- CSV processing
- Database communication
- JSON responses

## Data Layer

Built using:

- MySQL

Responsible for storing:

- Users
- Employees
- Performance records

---

# 🗄️ Database Design

The application uses a MySQL relational database.

The primary tables are:

1. `users`
2. `employees`
3. `performance_records`

---

# 👤 Users Table

Stores application users and their roles.

```text
users
--------------------------------
user_id
username
password
role
```

### Important Fields

`user_id`

Primary key used to uniquely identify a user.

`username`

Unique username used for login.

`password`

Stores the hashed password.

`role`

Identifies whether the user is an:

```text
admin
manager
```

---

# 👨‍💼 Employees Table

Stores employee information.

```text
employees
--------------------------------
employee_id
name
email
department
designation
workload
performance_score
joining_date
status
manager_id
```

`employee_id` is the primary key.

`manager_id` connects an employee to a Manager stored in the `users` table.

---

# 📋 Performance Records Table

Stores historical employee performance reviews.

```text
performance_records
--------------------------------
record_id
employee_id
performance_score
workload
review_date
remarks
reviewed_by
```

`record_id`

Unique identifier for each review.

`employee_id`

Identifies the employee being reviewed.

`reviewed_by`

Identifies the Admin or Manager who created the review.

---

# 🔗 Database Relationships

The database relationships can be represented as:

```text
                   USERS
                 ┌─────────┐
                 │ user_id │
                 └────┬────┘
                      │
                 manager_id
                      │
                      ▼
                EMPLOYEES
              ┌─────────────┐
              │ employee_id │
              └──────┬──────┘
                     │
                employee_id
                     │
                     ▼
          PERFORMANCE_RECORDS
          ┌───────────────────┐
          │     record_id     │
          │    employee_id    │
          │    reviewed_by    │
          └─────────┬─────────┘
                    │
                reviewed_by
                    │
                    ▼
                  USERS
```

### Relationships

**One Manager → Many Employees**

A manager can be assigned multiple employees.

**One Employee → Many Performance Records**

An employee can have multiple historical performance reviews.

**One User → Many Reviews**

An Admin or Manager can perform multiple employee reviews.

---

# 🌐 API / Backend Endpoints

Some of the major application endpoints include:

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/current_user` | Retrieve logged-in user information |
| GET | `/employees` | Retrieve employees accessible to the user |
| GET | `/managers` | Retrieve manager information |
| POST | `/add_employee` | Create a new employee |
| PUT | `/update_employee/<employee_id>` | Update employee information |
| DELETE | `/delete_employee/<employee_id>` | Delete an employee |
| POST | `/upload_csv` | Upload employees through CSV |
| POST | `/api/performance-reviews` | Create a performance review |
| GET | `/api/performance-reviews/<employee_id>` | Retrieve employee review history |

Authentication routes are also used for login/logout and session management.

---

# 🛠️ Technology Stack

## Backend

- Python
- Flask
- Werkzeug
- MySQL Connector/Python
- python-dotenv

## Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API
- Chart.js

## Database

- MySQL

## Development Tools

- Visual Studio Code
- Git
- GitHub
- MySQL Command Line

---

# 📁 Project Structure

```text
Employee_Performance_System/
│
├── app.py
│
├── database.sql
│
├── requirements.txt
│
├── README.md
│
├── .gitignore
│
├── static/
│   │
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       └── script.js
│
├── templates/
│   │
│   ├── index.html
│   └── login.html
│
├── .env            # Local only - ignored by Git
│
└── env/            # Local virtual environment - ignored by Git
```

---

# ⚙️ Installation and Setup

## Prerequisites

Make sure the following software is installed:

- Python 3
- MySQL
- Git
- A modern web browser

---

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/sathwikreddy19/Employee-Performance-Management.git
```

Navigate into the project:

```bash
cd Employee-Performance-Management
```

---

## 2️⃣ Create a Virtual Environment

Windows:

```bash
python -m venv env
```

Activate the environment:

```bash
env\Scripts\activate
```

---

## 3️⃣ Install Dependencies

```bash
pip install -r requirements.txt
```

---

## 4️⃣ Configure MySQL

Open MySQL:

```bash
mysql -u root -p
```

The project includes:

```text
database.sql
```

Use this file to create the required database structure.

The database contains:

```text
users
employees
performance_records
```

---

## 5️⃣ Configure Environment Variables

Create a `.env` file in the root directory.

Example:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=employee_management
SECRET_KEY=your_secure_secret_key
```

> Never commit your actual `.env` file to GitHub.

---

## 6️⃣ Create Application Users

The application requires an Admin or Manager account to log in.

Passwords should be generated using Werkzeug password hashing rather than inserted as plain text.

Example Python:

```python
from werkzeug.security import generate_password_hash

password = generate_password_hash("your_password")

print(password)
```

The generated hash can then be stored in the `users.password` column.

---

## 7️⃣ Run the Application

Make sure the virtual environment is active.

Then run:

```bash
python app.py
```

Flask will display the local development server address in the terminal.

Open that address in your browser.

For example:

```text
http://127.0.0.1:5000
```

---

# 🔐 Security Features

Several security practices are implemented in the project.

## Password Hashing

Passwords are stored using password hashes rather than plain-text passwords.

## Environment Variables

Database credentials and Flask configuration values can be stored in `.env`.

## Git Ignore

Sensitive/local files are excluded through `.gitignore`.

Example:

```gitignore
.env
env/
__pycache__/
*.pyc
```

## Session Authentication

Flask sessions maintain authenticated user information.

## Backend Authorization

Role restrictions are implemented on the backend rather than relying only on hidden frontend buttons.

This is important because hiding a button in JavaScript alone is not sufficient security.

## Manager-Level Data Restrictions

Managers can access employees assigned to them rather than receiving unrestricted access to the entire workforce.

---

# 🧪 Example Use Case

Consider an employee with:

```text
Performance Score: 90
Workload: 92%
```

The employee has excellent performance but is overloaded.

The system can classify this situation as:

```text
🔥 High Performer - Overloaded
```

A manager may then receive a recommendation to redistribute tasks.

After another review:

```text
Performance Score: 93
Workload: 75%
```

the historical review remains available.

The trend chart can then show that:

- Performance improved
- Workload decreased

This provides more useful information than storing only the latest score.

---

# 💡 Key Concepts Demonstrated

This project demonstrates practical knowledge of:

### Python

- Functions
- Conditional logic
- Data handling
- Exception handling
- Modules

### Flask

- Routes
- Request handling
- JSON responses
- Sessions
- Authentication
- Authorization
- Backend API development

### MySQL

- Database creation
- Tables
- Primary keys
- Foreign keys
- CRUD operations
- Relationships
- SQL queries

### JavaScript

- DOM manipulation
- Event listeners
- Fetch API
- JSON
- Dynamic HTML generation
- Filtering
- Pagination
- Chart integration

### Web Development

- Client-server architecture
- Frontend/backend communication
- Form handling
- Responsive UI
- REST-style operations

### Software Engineering

- Role-based access control
- Environment configuration
- Git version control
- Database relationships
- Separation of frontend and backend responsibilities

---

# 🚀 Future Enhancements

The project can be extended with features such as:

- Employee login accounts
- Employee self-service dashboard
- Password reset
- Email notifications
- Automated review reminders
- Performance report PDF export
- Excel report export
- Advanced analytics
- Performance goals and KPIs
- Manager comments
- Employee feedback
- Audit logs
- Searchable review history
- Automated tests
- API documentation
- Docker support
- Cloud deployment
- CI/CD pipeline

---

# 🎓 What I Learned

Through this project, I gained practical experience in building a complete full-stack web application.

The project helped me understand how the frontend, backend and database communicate in a real application.

I gained hands-on experience with:

- Flask application development
- MySQL integration
- Database relationships
- Authentication
- Password hashing
- Session management
- Role-based authorization
- CRUD operations
- REST-style endpoints
- JavaScript Fetch API
- Dynamic DOM manipulation
- Data visualization using Chart.js
- Performance history tracking
- Search and filtering
- Pagination
- Git and GitHub
- Environment variable management

---

# 👨‍💻 Author

## Sathwik Reddy Chepyala

Python Full Stack Developer

GitHub: `sathwikreddy19`

---

# ⭐ Support

If you find this project useful or interesting, consider giving the repository a ⭐.

---

# 📄 Project Purpose

This project was developed as a full-stack engineering and portfolio project to demonstrate practical implementation of a Flask-based web application with authentication, authorization, relational data modeling, dynamic frontend behavior, and analytics.
