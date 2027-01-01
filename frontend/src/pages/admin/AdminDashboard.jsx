import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Loader as LoaderIcon,
  CheckCircle2,
  ArrowRight,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DashboardCard } from '@/components/requests/DashboardCard';
import { RequestTable } from '@/components/requests/RequestTable';
import { RequestDetailModal } from '@/components/requests/RequestDetailModal';
import { AssignEmployeeModal } from '@/components/requests/AssignEmployeeModal';
import { StatsGridSkeleton } from '@/components/common/Loader';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import {
  assignEmployeeApi,
  getAdminStatsApi,
  getEmployeesApi,
  updateRequestStatusApi,
} from '@/api/requestApi';
import { extractErrorMessage } from '@/utils/formatters';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentRequests, setRecentRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignOpen, setAssignOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, empRes] = await Promise.all([
        getAdminStatsApi(),
        getEmployeesApi(),
      ]);
      setStats(statsRes.data.stats);
      setRecentRequests(statsRes.data.recentRequests || []);
      setEmployees(empRes.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAssign = async (requestId, employeeId) => {
    const res = await assignEmployeeApi(requestId, employeeId);
    toast({
      title: 'Employee assigned',
      description: res.message || 'Service request assignment updated.',
      variant: 'success',
    });
    await loadDashboard();
  };

  const handleUpdateStatus = async (requestId, status) => {
    const res = await updateRequestStatusApi(requestId, status);
    toast({
      title: 'Status updated',
      description: res.message || 'Request status updated successfully.',
      variant: 'success',
    });
    await loadDashboard();
  };

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              Operations Overview
            </h2>
          </div>
          <Button asChild>
            <Link to="/admin/requests">
              Manage Requests
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {error && (
          <ErrorMessage
            title="Could not load dashboard data"
            message={error}
            onRetry={loadDashboard}
          />
        )}

        {loading ? (
          <StatsGridSkeleton count={4} />
        ) : (
          stats && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <DashboardCard
                  title="Total Requests"
                  value={stats.total}
                  subtitle={`${stats.cancelled || 0} cancelled`}
                  icon={ClipboardList}
                  tone="teal"
                />
                <DashboardCard
                  title="Pending"
                  value={stats.pending}
                  subtitle="Awaiting start or assignment"
                  icon={Clock}
                  tone="amber"
                />
                <DashboardCard
                  title="In Progress"
                  value={stats.inProgress}
                  subtitle="Currently being worked on"
                  icon={LoaderIcon}
                  tone="sky"
                />
                <DashboardCard
                  title="Completed"
                  value={stats.completed}
                  subtitle="Successfully resolved"
                  icon={CheckCircle2}
                  tone="emerald"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Card className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-teal-50 text-primary">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Active Employees</p>
                      <p className="text-xs text-muted-foreground">
                        Available for request assignment
                      </p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {stats.activeEmployees}
                  </p>
                </Card>

                <Card className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-red-50 text-red-600">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">High Priority</p>
                      <p className="text-xs text-muted-foreground">
                        Total high-priority requests logged
                      </p>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {stats.highPriority}
                  </p>
                </Card>
              </div>
            </>
          )
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border pb-4">
            <div>
              <CardTitle>Recent Requests</CardTitle>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/requests">
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <RequestTable
              requests={recentRequests}
              loading={loading}
              isAdmin
              showAssignee
              compact
              onView={(req) => {
                setSelectedRequest(req);
                setDetailOpen(true);
              }}
              onAssign={(req) => {
                setAssignTarget(req);
                setAssignOpen(true);
              }}
              emptyTitle="No service requests yet"
              emptyDescription="Create your first service request from the All Requests page."
            />
          </CardContent>
        </Card>
      </div>

      <RequestDetailModal
        open={detailOpen}
        onOpenChange={setDetailOpen}
        request={selectedRequest}
        isAdmin
        onUpdateStatus={handleUpdateStatus}
        onOpenAssign={(req) => {
          setAssignTarget(req);
          setAssignOpen(true);
        }}
      />

      <AssignEmployeeModal
        open={assignOpen}
        onOpenChange={setAssignOpen}
        request={assignTarget}
        employees={employees}
        onAssign={handleAssign}
      />
    </DashboardLayout>
  );
}
