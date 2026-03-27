import { EmployeesGrid } from "@/components/grids/employees-grid";
import { requireSessionUser } from "@/lib/auth";
import { getEmployees } from "@/lib/queries";

export default async function EmployeesPage() {
  const user = await requireSessionUser();
  const employees = await getEmployees(user);

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p className="eyebrow">Employees</p>
          <h2>Editable roster with safe workforce fields only.</h2>
        </div>
      </section>

      <EmployeesGrid
        rows={employees.map((employee) => ({
          id: employee.id,
          employeeId: employee.employeeId,
          fullName: employee.fullName,
          branch: employee.branch,
          state: employee.state,
          jobTitle: employee.jobTitle,
          department: employee.department,
          manager: employee.manager,
          employmentStatus: employee.employmentStatus,
          startDate: employee.startDate,
          terminationDate: employee.terminationDate,
          notes: employee.notes,
          positionCode: employee.position?.positionCode ?? null,
        }))}
      />
    </div>
  );
}
