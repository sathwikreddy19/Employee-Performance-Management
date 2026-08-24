// ============================================================
// GLOBAL DATA
// ============================================================

let allEmployees = [];
let filteredEmployees = [];

let currentPage = 1;
const employeesPerPage = 10;

let performanceChart = null;
let workloadChart = null;
let performanceTrendChart = null;

let currentUserRole = "";


// ============================================================
// LOAD CURRENT USER
// ============================================================

function loadApplicationUser() {

    fetch("/current_user")

        .then(response => response.json())

        .then(data => {

            if (!data.logged_in) {

                window.location.href = "/login";
                return;
            }


            currentUserRole =
                String(data.role || "").toLowerCase();


            const loggedInUser =
                document.getElementById("loggedInUser");


            if (loggedInUser) {

                loggedInUser.textContent =
                    data.username +
                    " (" +
                    data.role +
                    ")";
            }


            applyRolePermissions();


            if (currentUserRole === "admin") {

                loadManagers();
            }


            loadEmployees();

        })

        .catch(error => {

            console.log(
                "Current user error:",
                error
            );

        });
}


// ============================================================
// ROLE PERMISSIONS
// ============================================================

function applyRolePermissions() {

    const employeeSection =
        document.getElementById(
            "adminEmployeeSection"
        );


    const csvSection =
        document.getElementById(
            "adminCsvSection"
        );


    if (currentUserRole === "admin") {

        if (employeeSection) {
            employeeSection.style.display = "";
        }

        if (csvSection) {
            csvSection.style.display = "";
        }

    }

    else {

        if (employeeSection) {
            employeeSection.style.display = "none";
        }

        if (csvSection) {
            csvSection.style.display = "none";
        }

    }
}


// ============================================================
// LOAD MANAGERS
// ============================================================

function loadManagers() {

    fetch("/managers")

        .then(response => response.json())

        .then(managers => {

            if (!Array.isArray(managers)) {
                return;
            }


            const managerSelect =
                document.getElementById(
                    "manager_id"
                );


            if (!managerSelect) {
                return;
            }


            managerSelect.innerHTML =
                '<option value="">Select Manager</option>';


            managers.forEach(manager => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    manager.user_id;


                option.textContent =
                    manager.username;


                managerSelect.appendChild(
                    option
                );

            });

        })

        .catch(error => {

            console.log(
                "Error loading managers:",
                error
            );

        });
}


// ============================================================
// ADD / UPDATE EMPLOYEE
// ============================================================

const employeeForm =
    document.getElementById(
        "employeeForm"
    );


if (employeeForm) {

    employeeForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            if (currentUserRole !== "admin") {

                alert(
                    "Admin access required."
                );

                return;
            }


            const employeeId =
                document.getElementById(
                    "employee_id"
                ).value;


            const employeeData = {

                name:
                    document.getElementById(
                        "name"
                    ).value,

                email:
                    document.getElementById(
                        "email"
                    ).value,

                department:
                    document.getElementById(
                        "department"
                    ).value,

                designation:
                    document.getElementById(
                        "designation"
                    ).value,

                workload:
                    document.getElementById(
                        "workload"
                    ).value,

                performance_score:
                    document.getElementById(
                        "performance_score"
                    ).value,

                joining_date:
                    document.getElementById(
                        "joining_date"
                    ).value,

                manager_id:
                    document.getElementById(
                        "manager_id"
                    ).value,

                status:
                    document.getElementById(
                        "status"
                    ).value

            };


            const message =
                document.getElementById(
                    "message"
                );


            if (!employeeData.manager_id) {

                if (message) {

                    message.textContent =
                        "Please select a manager.";
                }

                return;
            }


            // =================================================
            // UPDATE EMPLOYEE
            // =================================================

            if (employeeId !== "") {

                fetch(
                    "/update_employee/" +
                    employeeId,
                    {

                        method: "PUT",

                        headers: {

                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(
                                employeeData
                            )
                    }
                )

                .then(response =>
                    response.json()
                )

                .then(data => {

                    if (message) {

                        message.textContent =
                            data.message;
                    }


                    if (data.success) {

                        employeeForm.reset();


                        document.getElementById(
                            "employee_id"
                        ).value = "";


                        document.getElementById(
                            "submitButton"
                        ).textContent =
                            "Add Employee";


                        document.getElementById(
                            "status"
                        ).value =
                            "Active";


                        loadEmployees();
                    }

                })

                .catch(error => {

                    console.log(
                        "Update error:",
                        error
                    );

                });

            }

            // =================================================
            // ADD EMPLOYEE
            // =================================================

            else {

                fetch(
                    "/add_employee",
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(
                                employeeData
                            )
                    }
                )

                .then(response =>
                    response.json()
                )

                .then(data => {

                    if (message) {

                        message.textContent =
                            data.message;
                    }


                    if (data.success) {

                        employeeForm.reset();


                        document.getElementById(
                            "status"
                        ).value =
                            "Active";


                        loadEmployees();
                    }

                })

                .catch(error => {

                    console.log(
                        "Add error:",
                        error
                    );

                });

            }

        }
    );
}


// ============================================================
// WORKLOAD STATUS
// ============================================================

function getWorkloadStatus(workload) {

    workload =
        Number(workload);


    if (workload <= 40) {

        return "Low";
    }

    else if (workload <= 70) {

        return "Normal";
    }

    else if (workload <= 85) {

        return "High";
    }

    else {

        return "Overloaded";
    }
}


// ============================================================
// PERFORMANCE STATUS
// ============================================================

function getPerformanceStatus(score) {

    score =
        Number(score);


    if (score <= 40) {

        return "Poor";
    }

    else if (score <= 60) {

        return "Needs Improvement";
    }

    else if (score <= 80) {

        return "Good";
    }

    else {

        return "Excellent";
    }
}


// ============================================================
// EMPLOYEE STATUS BADGE
// ============================================================

function getEmployeeStatusBadgeClass(status) {

    if (status === "Active") {

        return "status-badge status-active";
    }

    else if (status === "On Leave") {

        return "status-badge status-leave";
    }

    else {

        return "status-badge status-inactive";
    }
}


// ============================================================
// PERFORMANCE BADGE
// ============================================================

function getPerformanceBadgeClass(
    performanceStatus
) {

    if (performanceStatus === "Excellent") {

        return "status-badge performance-excellent";
    }


    else if (performanceStatus === "Good") {

        return "status-badge performance-good";
    }


    else if (
        performanceStatus ===
        "Needs Improvement"
    ) {

        return "status-badge performance-warning";
    }


    else {

        return "status-badge performance-poor";
    }
}


// ============================================================
// WORKLOAD BADGE
// ============================================================

function getWorkloadBadgeClass(
    workloadStatus
) {

    if (workloadStatus === "Low") {

        return "status-badge workload-low";
    }


    else if (workloadStatus === "Normal") {

        return "status-badge workload-normal";
    }


    else if (workloadStatus === "High") {

        return "status-badge workload-high";
    }


    else {

        return "status-badge workload-overloaded";
    }
}


// ============================================================
// STATUS ICONS
// ============================================================

function getEmployeeStatusIcon(status) {

    if (status === "Active") {

        return "●";
    }

    else if (status === "On Leave") {

        return "●";
    }

    else {

        return "●";
    }
}


function getPerformanceIcon(status) {

    if (status === "Excellent") {

        return "★";
    }

    else if (status === "Good") {

        return "✓";
    }

    else if (
        status ===
        "Needs Improvement"
    ) {

        return "!";
    }

    else {

        return "↓";
    }
}


function getWorkloadIcon(status) {

    if (status === "Overloaded") {

        return "🔥";
    }

    else if (status === "High") {

        return "▲";
    }

    else if (status === "Normal") {

        return "✓";
    }

    else {

        return "↓";
    }
}


// ============================================================
// EMPLOYEE INSIGHT
// ============================================================

function getEmployeeInsight(
    workload,
    performance
) {

    workload =
        Number(workload);

    performance =
        Number(performance);


    if (
        performance >= 81 &&
        workload >= 86
    ) {

        return "High Performer - Overloaded";
    }


    else if (
        performance <= 40 &&
        workload >= 86
    ) {

        return "Critical - Manager Attention Required";
    }


    else if (
        performance >= 61 &&
        workload >= 71
    ) {

        return "Good Performer - High Workload";
    }


    else if (
        performance >= 81 &&
        workload <= 40
    ) {

        return "High Performer - Capacity Available";
    }


    else if (
        performance <= 40 &&
        workload <= 40
    ) {

        return "Low Performance - Training Recommended";
    }


    else {

        return "Healthy Employee";
    }
}


// ============================================================
// MANAGER RECOMMENDATION
// ============================================================

function getManagerRecommendation(employee) {

    const workload =
        Number(employee.workload);


    const performance =
        Number(
            employee.performance_score
        );


    if (
        performance <= 40 &&
        workload >= 86
    ) {

        return {

            priority:
                "Critical",

            icon:
                "🚨",

            title:
                "Critical - Immediate Manager Attention",

            recommendation:
                "Employee has low performance and excessive workload. Consider reducing workload and initiating a performance improvement discussion."

        };
    }


    if (
        performance >= 81 &&
        workload >= 86
    ) {

        return {

            priority:
                "High",

            icon:
                "🔥",

            title:
                "High Performer - Overloaded",

            recommendation:
                "Employee is performing strongly but has excessive workload. Consider redistributing tasks to prevent burnout."

        };
    }


    if (
        performance >= 81 &&
        workload <= 40
    ) {

        return {

            priority:
                "Opportunity",

            icon:
                "⭐",

            title:
                "High Performer - Capacity Available",

            recommendation:
                "Employee has strong performance with available capacity. Consider assigning additional responsibilities."

        };
    }


    if (performance <= 40) {

        return {

            priority:
                "Medium",

            icon:
                "⚠️",

            title:
                "Low Performance",

            recommendation:
                "Consider training, mentoring, or a performance improvement plan."

        };
    }


    if (performance <= 60) {

        return {

            priority:
                "Medium",

            icon:
                "📚",

            title:
                "Performance Needs Improvement",

            recommendation:
                "Consider additional training, mentoring, and regular performance reviews."

        };
    }


    if (workload > 85) {

        return {

            priority:
                "High",

            icon:
                "⚡",

            title:
                "High Workload",

            recommendation:
                "Employee workload is high. Consider redistributing tasks."

        };
    }


    return {

        priority:
            "Healthy",

        icon:
            "✅",

        title:
            "Healthy Employee",

        recommendation:
            "Employee performance and workload are within healthy ranges."

    };
}


// ============================================================
// MANAGER RECOMMENDATIONS
// ============================================================

function updateManagerRecommendations(
    employees
) {

    const container =
        document.getElementById(
            "managerRecommendations"
        );


    if (!container) {

        return;
    }


    container.innerHTML =
        "";


    if (employees.length === 0) {

        container.innerHTML =
            "<p>No employee data available.</p>";

        return;
    }


    const priorityOrder = {

        Critical: 1,
        High: 2,
        Medium: 3,
        Opportunity: 4,
        Healthy: 5

    };


    const recommendations =
        employees.map(employee => {

            return {

                employee:
                    employee,

                analysis:
                    getManagerRecommendation(
                        employee
                    )
            };

        });


    recommendations.sort(
        (a, b) =>

            priorityOrder[
                a.analysis.priority
            ]

            -

            priorityOrder[
                b.analysis.priority
            ]
    );


    recommendations.forEach(item => {

        const employee =
            item.employee;


        const analysis =
            item.analysis;


        const status =
            employee.status ||
            "Active";


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "recommendation-card";


        card.innerHTML =

            "<div class='recommendation-header'>" +

                "<h3>" +

                    analysis.icon +

                    " " +

                    escapeHtml(
                        employee.name
                    ) +

                "</h3>" +

                "<span class='priority'>" +

                    analysis.priority +

                "</span>" +

            "</div>" +


            "<p><strong>Department:</strong> " +

                escapeHtml(
                    employee.department
                ) +

            "</p>" +


            "<p><strong>Status:</strong> " +

                "<span class='" +

                getEmployeeStatusBadgeClass(
                    status
                ) +

                "'>" +

                getEmployeeStatusIcon(
                    status
                ) +

                " " +

                escapeHtml(status) +

                "</span>" +

            "</p>" +


            "<p><strong>Performance:</strong> " +

                employee.performance_score +

            "</p>" +


            "<p><strong>Workload:</strong> " +

                employee.workload +

                "%</p>" +


            "<p><strong>Analysis:</strong> " +

                analysis.title +

            "</p>" +


            "<p><strong>Recommendation:</strong> " +

                analysis.recommendation +

            "</p>";


        container.appendChild(
            card
        );

    });
}


// ============================================================
// DASHBOARD
// ============================================================

function updateDashboard(employees) {

    const totalEmployees =
        employees.length;


    let totalPerformance =
        0;


    let overloadedEmployees =
        0;


    let highPerformers =
        0;


    let activeEmployees =
        0;


    let onLeaveEmployees =
        0;


    let inactiveEmployees =
        0;


    employees.forEach(employee => {

        totalPerformance +=
            Number(
                employee.performance_score
            );


        if (
            Number(
                employee.workload
            ) > 85
        ) {

            overloadedEmployees++;
        }


        if (
            Number(
                employee.performance_score
            ) >= 81
        ) {

            highPerformers++;
        }


        const status =
            String(
                employee.status ||
                "Active"
            );


        if (status === "Active") {

            activeEmployees++;
        }

        else if (status === "On Leave") {

            onLeaveEmployees++;
        }

        else if (status === "Inactive") {

            inactiveEmployees++;
        }

    });


    let averagePerformance =
        0;


    if (totalEmployees > 0) {

        averagePerformance =

            totalPerformance /

            totalEmployees;
    }


    let topPerformer =
        null;


    if (employees.length > 0) {

        topPerformer =
            employees[0];


        employees.forEach(employee => {

            if (
                Number(
                    employee.performance_score
                )

                >

                Number(
                    topPerformer.performance_score
                )
            ) {

                topPerformer =
                    employee;
            }

        });
    }


    const totalElement =
        document.getElementById(
            "totalEmployees"
        );


    if (totalElement) {

        totalElement.textContent =
            totalEmployees;
    }


    const averageElement =
        document.getElementById(
            "averagePerformance"
        );


    if (averageElement) {

        averageElement.textContent =
            averagePerformance.toFixed(2);
    }


    const overloadedElement =
        document.getElementById(
            "overloadedEmployees"
        );


    if (overloadedElement) {

        overloadedElement.textContent =
            overloadedEmployees;
    }


    const highElement =
        document.getElementById(
            "highPerformers"
        );


    if (highElement) {

        highElement.textContent =
            highPerformers;
    }


    const activeElement =
        document.getElementById(
            "activeEmployees"
        );


    if (activeElement) {

        activeElement.textContent =
            activeEmployees;
    }


    const leaveElement =
        document.getElementById(
            "onLeaveEmployees"
        );


    if (leaveElement) {

        leaveElement.textContent =
            onLeaveEmployees;
    }


    const inactiveElement =
        document.getElementById(
            "inactiveEmployees"
        );


    if (inactiveElement) {

        inactiveElement.textContent =
            inactiveEmployees;
    }


    const topPerformerElement =
        document.getElementById(
            "topPerformer"
        );


    if (topPerformerElement) {

        if (topPerformer) {

            topPerformerElement.textContent =

                topPerformer.name +

                " (" +

                Number(
                    topPerformer.performance_score
                ).toFixed(2) +

                ")";
        }

        else {

            topPerformerElement.textContent =
                "No employee data";
        }

    }
}


// ============================================================
// DEPARTMENT ANALYSIS
// ============================================================

function updateDepartmentAnalysis(
    employees
) {

    const departmentAnalysis =
        document.getElementById(
            "departmentAnalysis"
        );


    if (!departmentAnalysis) {

        return;
    }


    departmentAnalysis.innerHTML =
        "";


    if (employees.length === 0) {

        departmentAnalysis.innerHTML =
            "<p>No department data available.</p>";

        return;
    }


    const departments =
        {};


    employees.forEach(employee => {

        const department =
            employee.department ||
            "Unknown";


        if (!departments[department]) {

            departments[department] = {

                count:
                    0,

                totalPerformance:
                    0,

                totalWorkload:
                    0
            };
        }


        departments[
            department
        ].count++;


        departments[
            department
        ].totalPerformance +=

            Number(
                employee.performance_score
            );


        departments[
            department
        ].totalWorkload +=

            Number(
                employee.workload
            );

    });


    for (
        const department
        in departments
    ) {

        const data =
            departments[
                department
            ];


        const averagePerformance =

            data.totalPerformance /

            data.count;


        const averageWorkload =

            data.totalWorkload /

            data.count;


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "department-card";


        card.innerHTML =

            "<h3>" +

                escapeHtml(
                    department
                ) +

            "</h3>" +

            "<p>Total Employees: " +

                data.count +

            "</p>" +

            "<p>Average Performance: " +

                averagePerformance
                    .toFixed(2) +

            "</p>" +

            "<p>Average Workload: " +

                averageWorkload
                    .toFixed(2) +

                "%</p>";


        departmentAnalysis.appendChild(
            card
        );
    }
}


// ============================================================
// DEPARTMENT CHARTS
// ============================================================

function updateDepartmentCharts(
    employees
) {

    const departments =
        {};


    employees.forEach(employee => {

        const department =
            employee.department ||
            "Unknown";


        if (!departments[department]) {

            departments[department] = {

                count:
                    0,

                totalPerformance:
                    0,

                totalWorkload:
                    0

            };
        }


        departments[
            department
        ].count++;


        departments[
            department
        ].totalPerformance +=

            Number(
                employee.performance_score
            );


        departments[
            department
        ].totalWorkload +=

            Number(
                employee.workload
            );

    });


    const departmentNames =
        [];


    const averagePerformance =
        [];


    const averageWorkload =
        [];


    for (
        const department
        in departments
    ) {

        const data =
            departments[
                department
            ];


        departmentNames.push(
            department
        );


        averagePerformance.push(

            (
                data.totalPerformance /

                data.count

            ).toFixed(2)

        );


        averageWorkload.push(

            (
                data.totalWorkload /

                data.count

            ).toFixed(2)

        );
    }


    if (performanceChart) {

        performanceChart.destroy();
    }


    const performanceCanvas =
        document.getElementById(
            "performanceChart"
        );


    if (
        performanceCanvas &&
        typeof Chart !== "undefined"
    ) {

        performanceChart =
            new Chart(
                performanceCanvas,
                {

                    type:
                        "bar",

                    data: {

                        labels:
                            departmentNames,

                        datasets: [

                            {

                                label:
                                    "Average Performance",

                                data:
                                    averagePerformance
                            }

                        ]
                    },

                    options: {

                        responsive:
                            true,

                        scales: {

                            y: {

                                beginAtZero:
                                    true,

                                max:
                                    100
                            }
                        }
                    }
                }
            );
    }


    if (workloadChart) {

        workloadChart.destroy();
    }


    const workloadCanvas =
        document.getElementById(
            "workloadChart"
        );


    if (
        workloadCanvas &&
        typeof Chart !== "undefined"
    ) {

        workloadChart =
            new Chart(
                workloadCanvas,
                {

                    type:
                        "bar",

                    data: {

                        labels:
                            departmentNames,

                        datasets: [

                            {

                                label:
                                    "Average Workload (%)",

                                data:
                                    averageWorkload
                            }

                        ]
                    },

                    options: {

                        responsive:
                            true,

                        scales: {

                            y: {

                                beginAtZero:
                                    true,

                                max:
                                    100
                            }
                        }
                    }
                }
            );
    }
}


// ============================================================
// PERFORMANCE RANKING
// ============================================================

function updatePerformanceRanking(
    employees
) {

    const rankingContainer =
        document.getElementById(
            "performanceRanking"
        );


    if (!rankingContainer) {

        return;
    }


    rankingContainer.innerHTML =
        "";


    if (employees.length === 0) {

        rankingContainer.innerHTML =
            "<p>No employee data available.</p>";

        return;
    }


    const rankedEmployees =
        [...employees];


    rankedEmployees.sort(
        (a, b) =>

            Number(
                b.performance_score
            )

            -

            Number(
                a.performance_score
            )
    );


    rankedEmployees.forEach(
        (employee, index) => {

            const rank =
                index + 1;


            let rankSymbol =
                rank;


            if (rank === 1) {

                rankSymbol =
                    "🥇";
            }

            else if (rank === 2) {

                rankSymbol =
                    "🥈";
            }

            else if (rank === 3) {

                rankSymbol =
                    "🥉";
            }


            const status =
                employee.status ||
                "Active";


            const performanceStatus =
                getPerformanceStatus(
                    employee.performance_score
                );


            const workloadStatus =
                getWorkloadStatus(
                    employee.workload
                );


            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "ranking-card";


            card.innerHTML =

                "<h3>" +

                    rankSymbol +

                    " " +

                    escapeHtml(
                        employee.name
                    ) +

                "</h3>" +


                "<p>Department: " +

                    escapeHtml(
                        employee.department
                    ) +

                "</p>" +


                "<p>Performance Score: " +

                    Number(
                        employee.performance_score
                    ).toFixed(2) +

                "</p>" +


                "<p>Employee Status: " +

                    "<span class='" +

                        getEmployeeStatusBadgeClass(
                            status
                        ) +

                    "'>" +

                        getEmployeeStatusIcon(
                            status
                        ) +

                        " " +

                        escapeHtml(
                            status
                        ) +

                    "</span>" +

                "</p>" +


                "<p>Performance: " +

                    "<span class='" +

                        getPerformanceBadgeClass(
                            performanceStatus
                        ) +

                    "'>" +

                        getPerformanceIcon(
                            performanceStatus
                        ) +

                        " " +

                        performanceStatus +

                    "</span>" +

                "</p>" +


                "<p>Workload: " +

                    "<span class='" +

                        getWorkloadBadgeClass(
                            workloadStatus
                        ) +

                    "'>" +

                        getWorkloadIcon(
                            workloadStatus
                        ) +

                        " " +

                        workloadStatus +

                    "</span>" +

                "</p>";


            rankingContainer.appendChild(
                card
            );

        }
    );
}


// ============================================================
// APPLY FILTERS
// ============================================================

function applyEmployeeFilters() {

    const searchInput =
        document.getElementById(
            "searchEmployee"
        );


    const departmentFilter =
        document.getElementById(
            "departmentFilter"
        );


    const performanceFilter =
        document.getElementById(
            "performanceFilter"
        );


    const workloadFilter =
        document.getElementById(
            "workloadFilter"
        );


    const statusFilter =
        document.getElementById(
            "statusFilter"
        );


    const searchText =

        searchInput

            ? String(
                searchInput.value ||
                ""
            )
                .toLowerCase()
                .trim()

            : "";


    const selectedDepartment =

        departmentFilter

            ? departmentFilter.value

            : "all";


    const selectedPerformance =

        performanceFilter

            ? performanceFilter.value

            : "all";


    const selectedWorkload =

        workloadFilter

            ? workloadFilter.value

            : "all";


    const selectedStatus =

        statusFilter

            ? statusFilter.value

            : "all";


    filteredEmployees =
        allEmployees.filter(
            employee => {

                const employeeName =
                    String(
                        employee.name ||
                        ""
                    ).toLowerCase();


                const employeeStatus =
                    String(
                        employee.status ||
                        "Active"
                    );


                const matchesSearch =

                    employeeName.includes(
                        searchText
                    );


                const matchesDepartment =

                    selectedDepartment ===
                    "all"

                    ||

                    employee.department ===
                    selectedDepartment;


                const matchesPerformance =

                    selectedPerformance ===
                    "all"

                    ||

                    getPerformanceStatus(
                        employee.performance_score
                    ) ===
                    selectedPerformance;


                const matchesWorkload =

                    selectedWorkload ===
                    "all"

                    ||

                    getWorkloadStatus(
                        employee.workload
                    ) ===
                    selectedWorkload;


                const matchesStatus =

                    selectedStatus ===
                    "all"

                    ||

                    employeeStatus ===
                    selectedStatus;


                return (

                    matchesSearch &&

                    matchesDepartment &&

                    matchesPerformance &&

                    matchesWorkload &&

                    matchesStatus

                );

            }
        );


    currentPage =
        1;


    displayPaginatedEmployees();
}


// ============================================================
// DISPLAY EMPLOYEES
// ============================================================

function displayPaginatedEmployees() {

    const employeeList =
        document.getElementById(
            "employeeList"
        );


    if (!employeeList) {

        return;
    }


    employeeList.innerHTML =
        "";


    if (
        filteredEmployees.length === 0
    ) {

        employeeList.innerHTML =
            "<p>No employees found.</p>";


        updateEmployeeCount();

        updatePagination();

        return;
    }


    const startIndex =

        (
            currentPage - 1
        )

        *

        employeesPerPage;


    const endIndex =

        startIndex +

        employeesPerPage;


    const employeesToDisplay =

        filteredEmployees.slice(
            startIndex,
            endIndex
        );


    employeesToDisplay.forEach(
        employee => {

            const employeeCard =
                document.createElement(
                    "div"
                );


            employeeCard.className =
                "employee-card";


            const workloadStatus =
                getWorkloadStatus(
                    employee.workload
                );


            const performanceStatus =
                getPerformanceStatus(
                    employee.performance_score
                );


            const employeeStatus =
                employee.status ||
                "Active";


            const employeeInsight =
                getEmployeeInsight(
                    employee.workload,
                    employee.performance_score
                );


            let actionButtons =
                "";


            if (
                currentUserRole ===
                "admin"
            ) {

                actionButtons =

                    "<div class='employee-actions'>" +

                        "<button onclick='editEmployee(" +

                            employee.employee_id +

                        ")'>" +

                            "Edit Employee" +

                        "</button>" +

                        "<button onclick='deleteEmployee(" +

                            employee.employee_id +

                        ")'>" +

                            "Delete" +

                        "</button>" +

                    "</div>";
            }


            employeeCard.innerHTML =

                "<div class='employee-card-header'>" +

                    "<div>" +

                        "<h3>" +

                            escapeHtml(
                                employee.name
                            ) +

                        "</h3>" +

                        "<span class='employee-designation'>" +

                            escapeHtml(
                                employee.designation
                            ) +

                        "</span>" +

                    "</div>" +


                    "<span class='" +

                        getEmployeeStatusBadgeClass(
                            employeeStatus
                        ) +

                    "'>" +

                        getEmployeeStatusIcon(
                            employeeStatus
                        ) +

                        " " +

                        escapeHtml(
                            employeeStatus
                        ) +

                    "</span>" +

                "</div>" +


                "<div class='employee-info-grid'>" +

                    "<div class='employee-info-item'>" +

                        "<span>Email</span>" +

                        "<strong>" +

                            escapeHtml(
                                employee.email
                            ) +

                        "</strong>" +

                    "</div>" +


                    "<div class='employee-info-item'>" +

                        "<span>Department</span>" +

                        "<strong>" +

                            escapeHtml(
                                employee.department
                            ) +

                        "</strong>" +

                    "</div>" +

                "</div>" +


                "<div class='employee-metric-row'>" +

                    "<div>" +

                        "<span class='metric-label'>" +

                            "Performance" +

                        "</span>" +

                        "<strong class='metric-value'>" +

                            employee.performance_score +

                        "</strong>" +

                    "</div>" +


                    "<span class='" +

                        getPerformanceBadgeClass(
                            performanceStatus
                        ) +

                    "'>" +

                        getPerformanceIcon(
                            performanceStatus
                        ) +

                        " " +

                        performanceStatus +

                    "</span>" +

                "</div>" +


                "<div class='employee-metric-row'>" +

                    "<div>" +

                        "<span class='metric-label'>" +

                            "Workload" +

                        "</span>" +

                        "<strong class='metric-value'>" +

                            employee.workload +

                            "%" +

                        "</strong>" +

                    "</div>" +


                    "<span class='" +

                        getWorkloadBadgeClass(
                            workloadStatus
                        ) +

                    "'>" +

                        getWorkloadIcon(
                            workloadStatus
                        ) +

                        " " +

                        workloadStatus +

                    "</span>" +

                "</div>" +


                "<div class='employee-insight-box'>" +

                    "<span>Insight</span>" +

                    "<p>" +

                        employeeInsight +

                    "</p>" +

                "</div>" +


                actionButtons;


            employeeList.appendChild(
                employeeCard
            );

        }
    );


    updateEmployeeCount();

    updatePagination();
}


// ============================================================
// EMPLOYEE COUNT
// ============================================================

function updateEmployeeCount() {

    const employeeCount =
        document.getElementById(
            "employeeCount"
        );


    if (!employeeCount) {

        return;
    }


    const total =
        filteredEmployees.length;


    if (total === 0) {

        employeeCount.textContent =
            "Showing 0 employees";

        return;
    }


    const start =

        (
            currentPage - 1
        )

        *

        employeesPerPage

        +

        1;


    const end =

        Math.min(

            currentPage *
            employeesPerPage,

            total
        );


    employeeCount.textContent =

        "Showing " +

        start +

        " - " +

        end +

        " of " +

        total +

        " employees";
}


// ============================================================
// PAGINATION
// ============================================================

function updatePagination() {

    const previousButton =
        document.getElementById(
            "previousPage"
        );


    const nextButton =
        document.getElementById(
            "nextPage"
        );


    const pageNumbers =
        document.getElementById(
            "pageNumbers"
        );


    if (
        !previousButton ||
        !nextButton ||
        !pageNumbers
    ) {

        return;
    }


    const totalPages =

        Math.ceil(

            filteredEmployees.length /

            employeesPerPage
        );


    previousButton.disabled =
        currentPage <= 1;


    nextButton.disabled =

        currentPage >= totalPages

        ||

        totalPages === 0;


    pageNumbers.innerHTML =
        "";


    for (
        let page = 1;
        page <= totalPages;
        page++
    ) {

        const button =
            document.createElement(
                "button"
            );


        button.textContent =
            page;


        if (
            page === currentPage
        ) {

            button.classList.add(
                "active-page"
            );
        }


        button.onclick =
            function() {

                goToPage(
                    page
                );

            };


        pageNumbers.appendChild(
            button
        );
    }
}


// ============================================================
// PAGE NAVIGATION
// ============================================================

function goToPage(page) {

    const totalPages =

        Math.ceil(

            filteredEmployees.length /

            employeesPerPage
        );


    if (
        page < 1 ||
        page > totalPages
    ) {

        return;
    }


    currentPage =
        page;


    displayPaginatedEmployees();
}


function previousPage() {

    if (currentPage > 1) {

        currentPage--;

        displayPaginatedEmployees();
    }
}


function nextPage() {

    const totalPages =

        Math.ceil(

            filteredEmployees.length /

            employeesPerPage
        );


    if (
        currentPage <
        totalPages
    ) {

        currentPage++;

        displayPaginatedEmployees();
    }
}


// ============================================================
// LOAD DEPARTMENTS
// ============================================================

function loadDepartments(employees) {

    const departmentFilter =
        document.getElementById(
            "departmentFilter"
        );


    if (!departmentFilter) {

        return;
    }


    const selectedValue =
        departmentFilter.value;


    departmentFilter.innerHTML =
        '<option value="all">' +
        'All Departments' +
        '</option>';


    const departments =
        [];


    employees.forEach(employee => {

        if (
            employee.department &&
            !departments.includes(
                employee.department
            )
        ) {

            departments.push(
                employee.department
            );
        }

    });


    departments.forEach(
        department => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                department;


            option.textContent =
                department;


            departmentFilter.appendChild(
                option
            );

        }
    );


    if (
        departments.includes(
            selectedValue
        )
    ) {

        departmentFilter.value =
            selectedValue;
    }
}


// ============================================================
// EDIT EMPLOYEE
// ============================================================

function editEmployee(employeeId) {

    if (
        currentUserRole !==
        "admin"
    ) {

        alert(
            "Admin access required."
        );

        return;
    }


    const employee =
        allEmployees.find(
            emp =>

                Number(
                    emp.employee_id
                )

                ===

                Number(
                    employeeId
                )
        );


    if (!employee) {

        return;
    }


    document.getElementById(
        "employee_id"
    ).value =
        employee.employee_id;


    document.getElementById(
        "name"
    ).value =
        employee.name;


    document.getElementById(
        "email"
    ).value =
        employee.email;


    document.getElementById(
        "department"
    ).value =
        employee.department;


    document.getElementById(
        "designation"
    ).value =
        employee.designation;


    document.getElementById(
        "workload"
    ).value =
        employee.workload;


    document.getElementById(
        "performance_score"
    ).value =
        employee.performance_score;


    document.getElementById(
        "joining_date"
    ).value =

        employee.joining_date

            ? employee.joining_date

            : "";


    const managerSelect =
        document.getElementById(
            "manager_id"
        );


    if (managerSelect) {

        managerSelect.value =
            employee.manager_id ||
            "";
    }


    const statusSelect =
        document.getElementById(
            "status"
        );


    if (statusSelect) {

        statusSelect.value =

            employee.status

                ? employee.status

                : "Active";
    }


    document.getElementById(
        "submitButton"
    ).textContent =
        "Update Employee";


    window.scrollTo({

        top:
            0,

        behavior:
            "smooth"

    });
}


// ============================================================
// DELETE EMPLOYEE
// ============================================================

function deleteEmployee(employeeId) {

    if (
        currentUserRole !==
        "admin"
    ) {

        alert(
            "Admin access required."
        );

        return;
    }


    const confirmation =
        confirm(
            "Are you sure you want to delete this employee?"
        );


    if (!confirmation) {

        return;
    }


    fetch(
        "/delete_employee/" +
        employeeId,
        {

            method:
                "DELETE"

        }
    )

    .then(response =>
        response.json()
    )

    .then(data => {

        alert(
            data.message
        );


        if (data.success) {

            loadEmployees();
        }

    })

    .catch(error => {

        console.log(
            "Delete error:",
            error
        );

    });
}


// ============================================================
// CSV UPLOAD
// ============================================================

const csvForm =
    document.getElementById(
        "csvForm"
    );


if (csvForm) {

    csvForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            if (
                currentUserRole !==
                "admin"
            ) {

                alert(
                    "Admin access required."
                );

                return;
            }


            const csvFile =
                document.getElementById(
                    "csvFile"
                ).files[0];


            const csvMessage =
                document.getElementById(
                    "csvMessage"
                );


            if (!csvFile) {

                csvMessage.textContent =
                    "Please select a CSV file.";

                return;
            }


            const formData =
                new FormData();


            formData.append(
                "file",
                csvFile
            );


            csvMessage.textContent =
                "Uploading CSV...";


            fetch(
                "/upload_csv",
                {

                    method:
                        "POST",

                    body:
                        formData

                }
            )

            .then(response =>
                response.json()
            )

            .then(data => {

                csvMessage.textContent =
                    data.message;


                if (data.success) {

                    document.getElementById(
                        "csvFile"
                    ).value =
                        "";


                    loadEmployees();
                }

            })

            .catch(error => {

                console.log(
                    "CSV upload error:",
                    error
                );


                csvMessage.textContent =
                    "Error uploading CSV.";

            });

        }
    );
}


// ============================================================
// FILTER EVENTS
// ============================================================

const searchInput =
    document.getElementById(
        "searchEmployee"
    );


if (searchInput) {

    searchInput.addEventListener(
        "input",
        applyEmployeeFilters
    );
}


const departmentFilter =
    document.getElementById(
        "departmentFilter"
    );


if (departmentFilter) {

    departmentFilter.addEventListener(
        "change",
        applyEmployeeFilters
    );
}


const performanceFilter =
    document.getElementById(
        "performanceFilter"
    );


if (performanceFilter) {

    performanceFilter.addEventListener(
        "change",
        applyEmployeeFilters
    );
}


const workloadFilter =
    document.getElementById(
        "workloadFilter"
    );


if (workloadFilter) {

    workloadFilter.addEventListener(
        "change",
        applyEmployeeFilters
    );
}


const statusFilter =
    document.getElementById(
        "statusFilter"
    );


if (statusFilter) {

    statusFilter.addEventListener(
        "change",
        applyEmployeeFilters
    );
}


// ============================================================
// LOAD EMPLOYEES
// ============================================================

function loadEmployees() {

    fetch("/employees")

        .then(response =>
            response.json()
        )

        .then(employees => {

            if (!Array.isArray(employees)) {

                if (
                    employees.message ===
                    "Login required"
                ) {

                    window.location.href =
                        "/login";
                }

                return;
            }


            allEmployees =
                employees;


            filteredEmployees =
                [...employees];


            currentPage =
                1;


            updateDashboard(
                employees
            );


            updateDepartmentAnalysis(
                employees
            );


            updateDepartmentCharts(
                employees
            );


            updatePerformanceRanking(
                employees
            );


            updateManagerRecommendations(
                employees
            );


            loadDepartments(
                employees
            );


            // ================================================
            // NEW PERFORMANCE REVIEW EMPLOYEE DROPDOWN
            // ================================================

            loadPerformanceReviewEmployees(
                employees
            );


            applyEmployeeFilters();

        })

        .catch(error => {

            console.log(
                "Error loading employees:",
                error
            );

        });
}


// ============================================================
// PERFORMANCE REVIEW MODULE
// ============================================================


// ============================================================
// LOAD PERFORMANCE REVIEW EMPLOYEES
//
// ADMIN:
// /employees returns every employee.
//
// MANAGER:
// /employees returns only that manager's employees.
//
// So we can safely reuse allEmployees here.
// ============================================================

function loadPerformanceReviewEmployees(
    employees
) {

    const select =
        document.getElementById(
            "reviewEmployee"
        );


    if (!select) {

        return;
    }


    const previousEmployee =
        select.value;


    select.innerHTML =
        '<option value="">' +
        'Select Employee' +
        '</option>';


    employees.forEach(employee => {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            employee.employee_id;


        option.textContent =

            employee.name +

            " - " +

            employee.department;


        select.appendChild(
            option
        );

    });


    // Keep selected employee after loadEmployees()

    if (
        previousEmployee &&
        employees.some(
            employee =>

                String(
                    employee.employee_id
                )

                ===

                String(
                    previousEmployee
                )
        )
    ) {

        select.value =
            previousEmployee;
    }
}


// ============================================================
// DEFAULT REVIEW DATE = TODAY
// ============================================================

function setDefaultReviewDate() {

    const reviewDate =
        document.getElementById(
            "reviewDate"
        );


    if (!reviewDate) {

        return;
    }


    if (reviewDate.value) {

        return;
    }


    const today =
        new Date();


    const year =
        today.getFullYear();


    const month =
        String(
            today.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            today.getDate()
        ).padStart(
            2,
            "0"
        );


    reviewDate.value =

        year +

        "-" +

        month +

        "-" +

        day;
}


// ============================================================
// PREFILL CURRENT PERFORMANCE AND WORKLOAD
// ============================================================

function prefillPerformanceReview(
    employeeId
) {

    const employee =
        allEmployees.find(
            emp =>

                Number(
                    emp.employee_id
                )

                ===

                Number(
                    employeeId
                )
        );


    if (!employee) {

        return;
    }


    const scoreInput =
        document.getElementById(
            "reviewPerformanceScore"
        );


    const workloadInput =
        document.getElementById(
            "reviewWorkload"
        );


    if (scoreInput) {

        scoreInput.value =
            employee.performance_score ??
            "";
    }


    if (workloadInput) {

        workloadInput.value =
            employee.workload ??
            "";
    }
}


// ============================================================
// PERFORMANCE REVIEW EMPLOYEE CHANGE
// ============================================================

const reviewEmployee =
    document.getElementById(
        "reviewEmployee"
    );


if (reviewEmployee) {

    reviewEmployee.addEventListener(
        "change",
        function() {

            const employeeId =
                this.value;


            if (!employeeId) {

                clearPerformanceHistory();

                return;
            }


            // Show current values

            prefillPerformanceReview(
                employeeId
            );


            // Load historical reviews

            loadPerformanceHistory(
                employeeId
            );

        }
    );
}


// ============================================================
// PERFORMANCE REVIEW FORM
// ============================================================

const performanceReviewForm =
    document.getElementById(
        "performanceReviewForm"
    );


if (performanceReviewForm) {

    performanceReviewForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            const employeeId =
                document.getElementById(
                    "reviewEmployee"
                ).value;


            const reviewDate =
                document.getElementById(
                    "reviewDate"
                ).value;


            const performanceScore =
                document.getElementById(
                    "reviewPerformanceScore"
                ).value;


            const workload =
                document.getElementById(
                    "reviewWorkload"
                ).value;


            const remarks =
                document.getElementById(
                    "reviewRemarks"
                ).value.trim();


            const message =
                document.getElementById(
                    "performanceReviewMessage"
                );


            const saveButton =
                document.getElementById(
                    "savePerformanceReviewButton"
                );


            // =================================================
            // REQUIRED FIELDS
            // =================================================

            if (
                !employeeId ||
                !reviewDate ||
                performanceScore === "" ||
                workload === ""
            ) {

                if (message) {

                    message.textContent =
                        "Please complete all required review fields.";
                }

                return;
            }


            const scoreNumber =
                Number(
                    performanceScore
                );


            const workloadNumber =
                Number(
                    workload
                );


            // =================================================
            // SCORE VALIDATION
            // =================================================

            if (
                Number.isNaN(
                    scoreNumber
                )

                ||

                scoreNumber < 0

                ||

                scoreNumber > 100
            ) {

                if (message) {

                    message.textContent =
                        "Performance score must be between 0 and 100.";
                }

                return;
            }


            // =================================================
            // WORKLOAD VALIDATION
            // =================================================

            if (
                Number.isNaN(
                    workloadNumber
                )

                ||

                workloadNumber < 0

                ||

                workloadNumber > 100
            ) {

                if (message) {

                    message.textContent =
                        "Workload must be between 0 and 100.";
                }

                return;
            }


            // =================================================
            // LOADING STATE
            // =================================================

            if (message) {

                message.textContent =
                    "Saving performance review...";
            }


            if (saveButton) {

                saveButton.disabled =
                    true;


                saveButton.textContent =
                    "Saving Review...";
            }


            // =================================================
            // SAVE TO FLASK
            // =================================================

            fetch(
                "/api/performance-reviews",
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            {

                                employee_id:
                                    Number(
                                        employeeId
                                    ),

                                performance_score:
                                    scoreNumber,

                                workload:
                                    workloadNumber,

                                review_date:
                                    reviewDate,

                                remarks:
                                    remarks

                            }
                        )
                }
            )

            .then(
                async response => {

                    const data =
                        await response.json();


                    return {

                        ok:
                            response.ok,

                        data:
                            data
                    };

                }
            )

            .then(result => {

                // =================================================
                // SUCCESS
                // =================================================

                if (
                    result.ok &&
                    result.data.success
                ) {

                    if (message) {

                        message.textContent =
                            result.data.message;
                    }


                    // Clear only remarks.
                    // Keep employee/date so user can see
                    // what review they just created.

                    document.getElementById(
                        "reviewRemarks"
                    ).value =
                        "";


                    // Flask updated employee's current
                    // performance and workload, so refresh
                    // dashboard + employee cards.

                    loadEmployees();


                    // Refresh selected employee history

                    loadPerformanceHistory(
                        employeeId
                    );

                }

                // =================================================
                // FAILED
                // =================================================

                else {

                    if (message) {

                        message.textContent =

                            result.data.message ||

                            "Unable to save performance review.";
                    }

                }

            })

            .catch(error => {

                console.log(
                    "Performance review save error:",
                    error
                );


                if (message) {

                    message.textContent =
                        "Unable to connect to the server.";
                }

            })

            .finally(() => {

                if (saveButton) {

                    saveButton.disabled =
                        false;


                    saveButton.textContent =
                        "Save Performance Review";
                }

            });

        }
    );
}


// ============================================================
// REFRESH PERFORMANCE HISTORY BUTTON
// ============================================================

const refreshPerformanceHistoryButton =
    document.getElementById(
        "refreshPerformanceHistory"
    );


if (
    refreshPerformanceHistoryButton
) {

    refreshPerformanceHistoryButton.addEventListener(
        "click",
        function() {

            const employeeId =
                document.getElementById(
                    "reviewEmployee"
                ).value;


            if (!employeeId) {

                const history =
                    document.getElementById(
                        "performanceHistory"
                    );


                if (history) {

                    history.innerHTML =

                        "<div class='performance-history-empty'>" +

                        "Select an employee first." +

                        "</div>";
                }

                return;
            }


            loadPerformanceHistory(
                employeeId
            );

        }
    );
}


// ============================================================
// LOAD PERFORMANCE HISTORY
// ============================================================

function loadPerformanceHistory(
    employeeId
) {

    const historyContainer =
        document.getElementById(
            "performanceHistory"
        );


    if (!historyContainer) {

        return;
    }


    historyContainer.innerHTML =

        "<div class='performance-history-empty'>" +

        "Loading performance history..." +

        "</div>";


    fetch(
        "/api/performance-reviews/" +
        employeeId
    )

    .then(
        async response => {

            const data =
                await response.json();


            return {

                ok:
                    response.ok,

                data:
                    data
            };

        }
    )

    .then(result => {

        if (!result.ok) {

            historyContainer.innerHTML =

                "<div class='performance-history-empty'>" +

                escapeHtml(

                    result.data.message ||

                    "Unable to load performance history."

                ) +

                "</div>";


            updatePerformanceTrendChart(
                []
            );


            return;
        }


        const reviews =

            Array.isArray(
                result.data
            )

                ? result.data

                : [];


        renderPerformanceHistory(
            reviews
        );


        updatePerformanceTrendChart(
            reviews
        );

    })

    .catch(error => {

        console.log(
            "Performance history error:",
            error
        );


        historyContainer.innerHTML =

            "<div class='performance-history-empty'>" +

            "Unable to connect to the server." +

            "</div>";


        updatePerformanceTrendChart(
            []
        );

    });
}


// ============================================================
// CLEAR PERFORMANCE HISTORY
// ============================================================

function clearPerformanceHistory() {

    const history =
        document.getElementById(
            "performanceHistory"
        );


    if (history) {

        history.innerHTML =

            "<div class='performance-history-empty'>" +

            "Select an employee to view performance history." +

            "</div>";
    }


    updatePerformanceTrendChart(
        []
    );
}


// ============================================================
// RENDER PERFORMANCE HISTORY
// ============================================================

function renderPerformanceHistory(
    reviews
) {

    const historyContainer =
        document.getElementById(
            "performanceHistory"
        );


    if (!historyContainer) {

        return;
    }


    historyContainer.innerHTML =
        "";


    if (reviews.length === 0) {

        historyContainer.innerHTML =

            "<div class='performance-history-empty'>" +

            "No performance reviews have been recorded yet." +

            "</div>";


        return;
    }


    // Backend returns oldest -> newest.
    // Cards should show newest first.

    const newestFirst =
        [...reviews].reverse();


    newestFirst.forEach(review => {

        const performanceStatus =
            getPerformanceStatus(
                review.performance_score
            );


        const workloadStatus =
            getWorkloadStatus(
                review.workload
            );


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "performance-history-card";


        const remarks =

            review.remarks

                ? escapeHtml(
                    review.remarks
                )

                : "No remarks provided";


        const reviewer =

            review.reviewer_name

                ? escapeHtml(
                    review.reviewer_name
                )

                : "Unknown";


        card.innerHTML = `

            <div class="performance-history-card-header">

                <div>

                    <h4>
                        ${formatReviewDate(
                            review.review_date
                        )}
                    </h4>

                    <span>
                        Reviewed by ${reviewer}
                    </span>

                </div>


                <span class="${
                    getPerformanceBadgeClass(
                        performanceStatus
                    )
                }">

                    ${
                        getPerformanceIcon(
                            performanceStatus
                        )
                    }

                    ${performanceStatus}

                </span>

            </div>


            <div class="performance-history-metrics">


                <div>

                    <span>
                        Performance Score
                    </span>

                    <strong>

                        ${
                            Number(
                                review.performance_score
                            ).toFixed(2)
                        }

                    </strong>

                </div>


                <div>

                    <span>
                        Workload
                    </span>

                    <strong>

                        ${
                            Number(
                                review.workload
                            ).toFixed(0)
                        }%

                    </strong>

                </div>


                <div>

                    <span>
                        Workload Status
                    </span>

                    <strong>

                        <span class="${
                            getWorkloadBadgeClass(
                                workloadStatus
                            )
                        }">

                            ${
                                getWorkloadIcon(
                                    workloadStatus
                                )
                            }

                            ${workloadStatus}

                        </span>

                    </strong>

                </div>


            </div>


            <div class="performance-history-remarks">

                <span>
                    Remarks
                </span>

                <p>
                    ${remarks}
                </p>

            </div>

        `;


        historyContainer.appendChild(
            card
        );

    });
}


// ============================================================
// PERFORMANCE TREND CHART
// ============================================================

function updatePerformanceTrendChart(
    reviews
) {

    const canvas =
        document.getElementById(
            "performanceTrendChart"
        );


    if (
        !canvas ||
        typeof Chart ===
        "undefined"
    ) {

        return;
    }


    if (performanceTrendChart) {

        performanceTrendChart.destroy();

        performanceTrendChart =
            null;
    }


    const labels =
        reviews.map(
            review =>

                formatReviewDate(
                    review.review_date
                )
        );


    const performanceData =
        reviews.map(
            review =>

                Number(
                    review.performance_score
                )
        );


    const workloadData =
        reviews.map(
            review =>

                Number(
                    review.workload
                )
        );


    performanceTrendChart =
        new Chart(
            canvas,
            {

                type:
                    "line",

                data: {

                    labels:
                        labels,

                    datasets: [

                        {

                            label:
                                "Performance Score",

                            data:
                                performanceData,

                            tension:
                                0.3,

                            fill:
                                false

                        },


                        {

                            label:
                                "Workload (%)",

                            data:
                                workloadData,

                            tension:
                                0.3,

                            fill:
                                false

                        }

                    ]
                },


                options: {

                    responsive:
                        true,

                    maintainAspectRatio:
                        false,


                    interaction: {

                        mode:
                            "index",

                        intersect:
                            false
                    },


                    scales: {

                        y: {

                            beginAtZero:
                                true,

                            max:
                                100
                        }
                    },


                    plugins: {

                        legend: {

                            position:
                                "top"
                        }
                    }
                }

            }
        );
}


// ============================================================
// FORMAT REVIEW DATE
// ============================================================

function formatReviewDate(value) {

    if (!value) {

        return "-";
    }


    const date =
        new Date(
            value
        );


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return String(
            value
        );
    }


    return date.toLocaleDateString(
        undefined,
        {

            year:
                "numeric",

            month:
                "short",

            day:
                "2-digit"

        }
    );
}


// ============================================================
// ESCAPE HTML
// Protect text coming from database from being interpreted
// as HTML.
// ============================================================

function escapeHtml(value) {

    return String(
        value ?? ""
    )

    .replace(
        /&/g,
        "&amp;"
    )

    .replace(
        /</g,
        "&lt;"
    )

    .replace(
        />/g,
        "&gt;"
    )

    .replace(
        /"/g,
        "&quot;"
    )

    .replace(
        /'/g,
        "&#039;"
    );
}


// ============================================================
// INITIAL PERFORMANCE REVIEW SETUP
// ============================================================

setDefaultReviewDate();


// ============================================================
// START APPLICATION
// ============================================================

loadApplicationUser();