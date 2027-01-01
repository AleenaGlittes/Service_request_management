import { useCallback, useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { RequestFilters } from '@/components/requests/RequestFilters';
import { RequestTable } from '@/components/requests/RequestTable';
import { RequestDetailModal } from '@/components/requests/RequestDetailModal';
import { Pagination } from '@/components/common/Pagination';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { getMyRequestsApi, updateRequestStatusApi } from '@/api/requestApi';
import { extractErrorMessage } from '@/utils/formatters';

const PAGE_LIMIT = 8;

export function EmployeeRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadMyRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyRequestsApi({
        search: debouncedSearch,
        status: statusFilter,
        priority: priorityFilter,
        page,
        limit: PAGE_LIMIT,
      });
      setRequests(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load your assigned requests.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, priorityFilter, page]);

  useEffect(() => {
    loadMyRequests();
  }, [loadMyRequests]);

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setPage(1);
  };

  const handleUpdateStatus = async (requestId, status) => {
    const res = await updateRequestStatusApi(requestId, status);
    toast({
      title: 'Status updated',
      description: res.message || 'Your request status has been updated.',
      variant: 'success',
    });
    await loadMyRequests();
  };

  const hasFilters = Boolean(
    debouncedSearch || statusFilter !== 'ALL' || priorityFilter !== 'ALL'
  );

  return (
    <DashboardLayout title="My Requests">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Assigned Service Requests
          </h2>
        </div>

        {error && (
          <ErrorMessage
            title="Unable to load your requests"
            message={error}
            onRetry={loadMyRequests}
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
              isAdmin={false}
              showAssignee={false}
              onView={(req) => {
                setSelectedRequest(req);
                setDetailOpen(true);
              }}
              emptyTitle={hasFilters ? 'No matching requests' : 'No assigned requests'}
              emptyDescription={
                hasFilters
                  ? 'No assigned requests match your current search or filter settings.'
                  : 'You currently have no service requests assigned to you.'
              }
              emptyAction={
                hasFilters ? (
                  <Button variant="outline" size="sm" onClick={handleResetFilters}>
                    Clear filters
                  </Button>
                ) : null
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

      <RequestDetailModal
        open={detailOpen}
        onOpenChange={setDetailOpen}
        request={selectedRequest}
        isAdmin={false}
        onUpdateStatus={handleUpdateStatus}
      />
    </DashboardLayout>
  );
}
