import { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/Loader';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getEmployeesApi } from '@/api/requestApi';
import { extractErrorMessage, formatDate, getInitials } from '@/utils/formatters';

export function AdminEmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getEmployeesApi();
      setEmployees(res.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load active employees.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  return (
    <DashboardLayout title="Employees">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Available Employees
          </h2>
        </div>

        {error && (
          <ErrorMessage
            title="Unable to load employees"
            message={error}
            onRetry={loadEmployees}
          />
        )}

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Active Roster</CardTitle>
              </div>
              {!loading && (
                <Badge variant="outline">
                  {employees.length} {employees.length === 1 ? 'employee' : 'employees'}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <TableSkeleton rows={4} columns={6} />
            ) : employees.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No active employees found"
                description="Run the seed script or activate an employee account to assign requests."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Employee</TableHead>
                    <TableHead className="w-[88px]">Status</TableHead>
                    <TableHead className="w-[84px] text-center">Assigned</TableHead>
                    <TableHead className="w-[78px] text-center">Pending</TableHead>
                    <TableHead className="w-[96px] text-center">In Progress</TableHead>
                    <TableHead className="w-[92px] text-center">Completed</TableHead>
                    <TableHead className="w-[106px]">Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((emp) => (
                    <TableRow key={emp._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                            {getInitials(emp.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{emp.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{emp.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">Active</Badge>
                      </TableCell>
                      <TableCell className="text-center font-semibold text-foreground">
                        {emp.totalAssigned ?? 0}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {emp.pendingCount ?? 0}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {emp.inProgressCount ?? 0}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {emp.completedCount ?? 0}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(emp.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
