import React, { useState } from 'react';
import { useData, Report } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Download, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  X,
  FileText
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Reports() {
  const { user } = useAuth();
  const { reports, services, addReport, updateReportStatus } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filteredReports = reports.filter(r => 
    r.issueTitle.toLowerCase().includes(search.toLowerCase()) ||
    r.description.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const userReports = user?.role === 'Admin' 
    ? filteredReports 
    : filteredReports.filter(r => r.userId === user?.id);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    addReport({
      userId: user!.id,
      serviceId: formData.get('serviceId') as string,
      issueTitle: formData.get('issueTitle') as string,
      description: formData.get('description') as string,
    });

    toast.success('Report submitted successfully');
    setIsModalOpen(false);
  };

  const exportToCSV = () => {
    const headers = ['ID', 'User ID', 'Service', 'Title', 'Description', 'Status', 'Date'];
    const rows = userReports.map(r => [
      r.id,
      r.userId,
      services.find(s => s.id === r.serviceId)?.name || 'Unknown',
      r.issueTitle,
      r.description,
      r.status,
      new Date(r.createdAt).toLocaleString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `city_reports_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Issue Reports</h1>
          <p className="text-slate-600 dark:text-slate-400">Track and manage city maintenance and service issues.</p>
        </div>
        <div className="flex space-x-3">
          {user?.role === 'Admin' && (
            <button
              onClick={exportToCSV}
              className="flex items-center justify-center space-x-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 transition-colors"
            >
              <Download className="h-5 w-5" />
              <span>Export CSV</span>
            </button>
          )}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center space-x-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>New Report</span>
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search reports..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm dark:bg-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4">Issue</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
                {user?.role === 'Admin' && <th className="px-6 py-4">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {userReports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No reports found.</td>
                </tr>
              ) : (
                userReports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{report.issueTitle}</p>
                        <p className="max-w-xs truncate text-xs text-slate-500">{report.description}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium dark:bg-slate-700 dark:text-slate-300">
                        {services.find(s => s.id === report.serviceId)?.name || 'General'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {report.status === 'Pending' && <Clock className="h-4 w-4 text-amber-500" />}
                        {report.status === 'In Progress' && <AlertCircle className="h-4 w-4 text-blue-500" />}
                        {report.status === 'Resolved' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                        <span className={`font-medium ${
                          report.status === 'Resolved' ? 'text-emerald-600' :
                          report.status === 'In Progress' ? 'text-blue-600' :
                          'text-amber-600'
                        }`}>
                          {report.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </td>
                    {user?.role === 'Admin' && (
                      <td className="px-6 py-4">
                        <select
                          value={report.status}
                          onChange={(e) => {
                            updateReportStatus(report.id, e.target.value as any);
                            toast.success('Status updated');
                          }}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Report New Issue</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Related Service</label>
                <select
                  name="serviceId"
                  required
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="">Select a service...</option>
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Issue Title</label>
                <input
                  name="issueTitle"
                  required
                  placeholder="e.g., Broken street light"
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  name="description"
                  required
                  rows={4}
                  placeholder="Provide more details about the issue..."
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                Submit Report
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
