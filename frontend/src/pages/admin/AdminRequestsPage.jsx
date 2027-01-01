import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { RequestFilters } from '@/components/requests/RequestFilters';
import { RequestTable } from '@/components/requests/RequestTable';
import { RequestForm } from '@/components/requests/RequestForm';
import { AssignEmployeeModal } from '@/components/requests/AssignEmployeeModal';
import { RequestDetailModal } from '@/components/requests/RequestDetailModal';
import { Pagination } from '@/components/common/Pagination';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import {
  assignEmployeeApi,
  createRequestApi,
  getAllRequestsApi,
  getEmployeesApi,
  updateRequestStatusApi,
} from '@/api/requestApi';
import { extractErrorMessage } from '@/utils/formatters';

const PAGE_LIMIT = 8;

export function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignOpen, setAssignOpen] = useState(false);

  // Debounce search input to reduce unnecessary API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadEmployees = useCallback(async () => {
    try {
      const res = await getEmployeesApi();
      setEmployees(res.data || []);
    } catch {
      // Non-blocking error; modals show empty state if unavailable
    }
  }, []);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAllRequestsApi({
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
        page,
        limit: PAGE_LIMIT,
      });
      setRequests(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch service requests.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, priorityFilter, page]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setPage(1);
  };

  const handleCreateRequest = async (payload) => {
    const res = await createRequestApi(payload);
    toast({
      title: 'Request created',
      description: res.message || 'New service request logged successfully.',
      variant: 'success',
    });
    if (page !== 1) {
      setPage(1);
    } else {
      await loadRequests();
    }
  };

  const handleAssignEmployee = async (requestId, employeeId) => {
    const res = await assignEmployeeApi(requestId, employeeId);
    toast({
      title: 'Employee assigned',
      description: res.message || 'Assignment updated successfully.',
      variant: 'success',
    });
    await loadRequests();
  };

  const handleUpdateStatus = async (requestId, status) => {
    const res = await updateRequestStatusApi(requestId, status);
    toast({
      title: 'Status updated',
      description: res.message || 'Request status updated successfully.',
      variant: 'success',
    });
    await loadRequests();
  };

  return (
    <DashboardLayout title="All Requests">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              Service Requests
            </h2>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Request
          </Button>
        </div>

        {error && (
          <ErrorMessage
            title="Unable to load requests"
            message={error}
            onRetry={loadRequests}
          />
        )}

        <Card>
          <div className="border-b border-border p-4">
            <RequestFilters
              search={searchInput}
              status={statusFilter}
              priority={priorityFilter}
              onSearchChange={setSearchInput}
              onStatusChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
              onPriorityChange={(value) => {
                setPriorityFilter(value);
                setPage(1);
              }}
              onReset={handleResetFilters}
            />
          </div>

          <CardContent className="p-0">
            <RequestTable
              requests={requests}
              loading={loading}
              isAdmin
              showAssignee
              onView={(req) => {
                setSelectedRequest(req);
                setDetailOpen(true);
              }}
              onAssign={(req) => {
                setAssignTarget(req);
                setAssignOpen(true);
              }}
              emptyTitle="No matching requests"
              emptyDescription={
                debouncedSearch || statusFilter !== 'ALL' || priorityFilter !== 'ALL'
                  ? 'No service requests match your current search and filter criteria.'
                  : 'Get started by creating the first service request.'
              }
              emptyAction={
                debouncedSearch || statusFilter !== 'ALL' || priorityFilter !== 'ALL' ? (
                  <Button variant="outline" size="sm" onClick={handleResetFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4" />
                    Create Request
                  </Button>
                )
              }
            />

            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              disabled={loading}
            />
          </CardContent>
        </Card>
      </div>

      <RequestForm
        open={createOpen}
        onOpenChange={setCreateOpen}
        employees={employees}
        onSubmit={handleCreateRequest}
      />

      <AssignEmployeeModal
        open={assignOpen}
        onOpenChange={setAssignOpen}
        request={assignTarget}
        employees={employees}
        onAssign={handleAssignEmployee}
      />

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
    </DashboardLayout>
  );
}
