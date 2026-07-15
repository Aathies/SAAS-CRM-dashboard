import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, ChevronDown, Plus, Download, Upload, Filter, Trash2, Tag, ChevronRight, X, MessageSquare, ClipboardList, Briefcase, Calendar, Users, UserCheck, UserPlus2, UserX } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../store';
import type { Customer, Note } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Dialog } from '../components/ui/Dialog';
import { toast } from 'sonner';

export const Customers: React.FC = () => {
  const location = useLocation();
  const customers = useStore((state) => state.customers);
  const orders = useStore((state) => state.orders);
  const addCustomer = useStore((state) => state.addCustomer);
  const deleteCustomer = useStore((state) => state.deleteCustomer);
  const bulkDeleteCustomers = useStore((state) => state.bulkDeleteCustomers);
  const bulkTagCustomers = useStore((state) => state.bulkTagCustomers);
  const addNoteToCustomer = useStore((state) => state.addNoteToCustomer);
  const importCustomers = useStore((state) => state.importCustomers);

  // States
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortField, setSortField] = useState<keyof Customer>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [segmentFilter, setSegmentFilter] = useState<string>('All');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Drawer & Modals
  const [drawerCustomerId, setDrawerCustomerId] = useState<string | null>(null);
  const [newNoteText, setNewNoteText] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [bulkTagOpen, setBulkTagOpen] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  
  // Add Customer modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    status: 'Lead' as Customer['status'],
    ltv: 0,
    tagsString: ''
  });

  // Handle URL deep link search (e.g. from command palette ?id=CUST-001)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (id) {
      const match = customers.find(c => c.id === id);
      if (match) {
        setDrawerCustomerId(id);
      }
    }
  }, [location.search, customers]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const activeCustomer = useMemo(() => {
    return customers.find(c => c.id === drawerCustomerId) || null;
  }, [drawerCustomerId, customers]);

  // Filtered & Sorted list
  const filteredAndSorted = useMemo(() => {
    let result = [...customers];

    // Search filter
    if (debouncedSearch.trim()) {
      const query = debouncedSearch.toLowerCase();
      result = result.filter(
        c =>
          c.name.toLowerCase().includes(query) ||
          c.company.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'All') {
      result = result.filter(c => c.status === statusFilter);
    }

    // Segment Filter
    if (segmentFilter !== 'All') {
      if (segmentFilter === 'Enterprise') {
        result = result.filter(c => c.tags.includes('Enterprise') || c.ltv >= 20000);
      } else if (segmentFilter === 'Mid-Market') {
        result = result.filter(c => c.tags.includes('Mid-Market'));
      } else if (segmentFilter === 'Leads') {
        result = result.filter(c => c.status === 'Lead');
      } else if (segmentFilter === 'Churned') {
        result = result.filter(c => c.status === 'Churned');
      }
    }

    // Sorting
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      // Handle undefined
      if (aVal === undefined) return 1;
      if (bVal === undefined) return -1;

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal as string).toLowerCase();
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [customers, debouncedSearch, statusFilter, segmentFilter, sortField, sortDirection]);

  // Paginated output
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;

  const handleSort = (field: keyof Customer) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginated.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    bulkDeleteCustomers(selectedIds);
    toast.success('Bulk removal completed', {
      description: `Successfully deleted ${selectedIds.length} customer records.`
    });
    setSelectedIds([]);
    setDeleteConfirmOpen(false);
  };

  const handleBulkTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim() || selectedIds.length === 0) return;
    
    const tagsToAdd = newTagInput.split(',').map(t => t.trim()).filter(Boolean);
    bulkTagCustomers(selectedIds, tagsToAdd);
    toast.success('Tags appended', {
      description: `Successfully updated tags for ${selectedIds.length} customer profiles.`
    });
    setSelectedIds([]);
    setNewTagInput('');
    setBulkTagOpen(false);
  };

  // CSV Export
  const handleExportCSV = () => {
    if (filteredAndSorted.length === 0) return;
    
    // Header
    const headers = ['ID', 'Name', 'Company', 'Email', 'Phone', 'Status', 'LTV', 'Last Contact', 'Tags'];
    const rows = filteredAndSorted.map(c => [
      c.id,
      `"${c.name}"`,
      `"${c.company}"`,
      c.email,
      c.phone || '',
      c.status,
      c.ltv,
      c.lastContact,
      `"${c.tags.join(',')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pulse_customers_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV Export started');
  };

  // CSV Import
  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split('\n').map(line => line.trim()).filter(Boolean);
        if (lines.length <= 1) {
          toast.error('CSV file appears to be empty or lacks headers');
          return;
        }

        const newCustomers: Customer[] = [];
        // simple parsing
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // split by comma, respecting quotes
          if (cols.length >= 4) {
            const name = cols[1]?.replace(/"/g, '') || '';
            const company = cols[2]?.replace(/"/g, '') || '';
            const email = cols[3]?.replace(/"/g, '') || '';
            const phone = cols[4]?.replace(/"/g, '') || '';
            const status = (cols[5] as Customer['status']) || 'Lead';
            const ltv = parseFloat(cols[6]) || 0;
            const tags = cols[8]?.replace(/"/g, '').split(',').filter(Boolean) || ['Imported'];

            newCustomers.push({
              id: '', // store will auto generate
              name,
              company,
              email,
              phone,
              status,
              ltv,
              lastContact: new Date().toISOString().split('T')[0],
              tags,
              notes: [],
              orderIds: []
            });
          }
        }

        if (newCustomers.length > 0) {
          importCustomers(newCustomers);
          toast.success('CSV Import successful', {
            description: `Merged ${newCustomers.length} profiles into current database.`
          });
        }
      } catch (error) {
        console.error(error);
        toast.error('Invalid CSV format. Please ensure headers match standard formatting.');
      }
    };
    reader.readAsText(file);
    // clear input
    e.target.value = '';
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !drawerCustomerId) return;
    addNoteToCustomer(drawerCustomerId, newNoteText.trim());
    setNewNoteText('');
    toast.success('Note logged');
  };

  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name || !addForm.company || !addForm.email) {
      toast.error('Name, Company, and Email are required fields');
      return;
    }

    const tags = addForm.tagsString.split(',').map(t => t.trim()).filter(Boolean);
    addCustomer({
      name: addForm.name,
      company: addForm.company,
      email: addForm.email,
      phone: addForm.phone,
      status: addForm.status,
      ltv: Number(addForm.ltv),
      tags: tags.length > 0 ? tags : ['Lead']
    });

    toast.success('Customer profile created');
    setAddModalOpen(false);
    setAddForm({
      name: '',
      company: '',
      email: '',
      phone: '',
      status: 'Lead',
      ltv: 0,
      tagsString: ''
    });
  };

  // Status Colors Mapping
  const getStatusBadge = (status: Customer['status']) => {
    switch (status) {
      case 'Active':
        return <Badge variant="success">Active</Badge>;
      case 'Lead':
        return <Badge variant="primary">Lead</Badge>;
      case 'Churned':
        return <Badge variant="danger">Churned</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 pb-20 sm:pb-6 text-left relative">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Customer directory</h2>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-0.5">Manage details, tags, logs, and billing for leads & clients.</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Import CSV */}
          <label className="flex items-center gap-2 px-3.5 h-10 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 rounded-xl text-xs font-semibold cursor-pointer shadow-sm active:scale-[0.98] transition-transform duration-100">
            <Upload className="h-4 w-4 shrink-0" />
            <span>Import</span>
            <input type="file" accept=".csv" className="hidden" onChange={handleImportCSV} />
          </label>

          {/* Export CSV */}
          <Button
            variant="outline"
            className="gap-2 h-10 px-3.5"
            onClick={handleExportCSV}
            disabled={filteredAndSorted.length === 0}
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Export</span>
          </Button>

          {/* Add Customer Button */}
          <Button
            className="gap-1.5 h-10 px-4 shadow-lg shadow-indigo-500/10"
            onClick={() => setAddModalOpen(true)}
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add Client</span>
          </Button>
        </div>
      </div>

      {/* ── Summary Stats Bar ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Customers',
            value: customers.length,
            icon: <Users className="h-5 w-5" />,
            bg: 'bg-indigo-50 dark:bg-indigo-950/30',
            iconColor: 'text-indigo-600 dark:text-indigo-400',
            border: 'border-indigo-100 dark:border-indigo-900/40'
          },
          {
            label: 'Active Clients',
            value: customers.filter(c => c.status === 'Active').length,
            icon: <UserCheck className="h-5 w-5" />,
            bg: 'bg-emerald-50 dark:bg-emerald-950/30',
            iconColor: 'text-emerald-600 dark:text-emerald-400',
            border: 'border-emerald-100 dark:border-emerald-900/40'
          },
          {
            label: 'Open Leads',
            value: customers.filter(c => c.status === 'Lead').length,
            icon: <UserPlus2 className="h-5 w-5" />,
            bg: 'bg-amber-50 dark:bg-amber-950/30',
            iconColor: 'text-amber-600 dark:text-amber-400',
            border: 'border-amber-100 dark:border-amber-900/40'
          },
          {
            label: 'Churned',
            value: customers.filter(c => c.status === 'Churned').length,
            icon: <UserX className="h-5 w-5" />,
            bg: 'bg-rose-50 dark:bg-rose-950/30',
            iconColor: 'text-rose-600 dark:text-rose-400',
            border: 'border-rose-100 dark:border-rose-900/40'
          },
        ].map((stat) => (
          <div key={stat.label} className={`flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border ${stat.border} shadow-sm`}>
            <div className={`${stat.bg} ${stat.iconColor} h-11 w-11 rounded-xl flex items-center justify-center shrink-0`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-2xl font-heading font-extrabold text-slate-800 dark:text-slate-100">{stat.value}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Segments saved filter navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-none gap-6 pb-0 select-none">
        {['All', 'Enterprise', 'Mid-Market', 'Leads', 'Churned'].map((seg) => (
          <button
            key={seg}
            onClick={() => {
              setSegmentFilter(seg);
              setCurrentPage(1);
            }}
            className={`py-3 px-1 border-b-2 font-semibold text-sm cursor-pointer whitespace-nowrap transition-colors ${
              segmentFilter === seg
                ? 'border-[hsl(var(--primary))] text-[hsl(var(--primary))]'
                : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-650'
            }`}
          >
            {seg} Segments
          </button>
        ))}
      </div>

      {/* Control bar: search, filters, bulk actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, email..."
            className="w-full h-10 pl-10 pr-4 text-xs bg-white dark:bg-slate-900 border border-[hsl(var(--border))] rounded-xl outline-none focus:border-[hsl(var(--primary))] focus:ring-2 focus:ring-primary/10 transition-all"
          />
        </div>

        {/* Filters & Bulk */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          {/* Status Select Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-2 text-xs bg-white dark:bg-slate-900 border border-[hsl(var(--border))] rounded-lg outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Lead">Lead</option>
              <option value="Churned">Churned</option>
            </select>
          </div>

          {/* Bulk Actions Panel (visible when rows are selected) */}
          <AnimatePresence>
            {selectedIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center gap-2 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 p-1.5 rounded-xl"
              >
                <span className="text-[10px] font-bold text-primary px-2">{selectedIds.length} Selected</span>
                <Button
                  variant="ghost"
                  className="h-7 px-2.5 text-[10px] text-indigo-650 gap-1 rounded-lg border border-indigo-100 hover:bg-indigo-50"
                  onClick={() => setBulkTagOpen(true)}
                >
                  <Tag className="h-3 w-3" />
                  Tag
                </Button>
                <Button
                  variant="destructive"
                  className="h-7 px-2.5 text-[10px] gap-1 rounded-lg"
                  onClick={() => setDeleteConfirmOpen(true)}
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Customers Data Render Surface */}
      <div className="border border-[hsl(var(--border))] rounded-2xl bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        {/* Table View (Desktop & Tablet) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs select-none">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/30 text-slate-400 font-semibold border-b border-slate-100 dark:border-slate-800">
                <th className="p-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === paginated.length && paginated.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-slate-350 accent-primary cursor-pointer"
                  />
                </th>
                <th className="p-4 cursor-pointer hover:text-slate-650" onClick={() => handleSort('name')}>
                  Name {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-4 cursor-pointer hover:text-slate-650" onClick={() => handleSort('company')}>
                  Company {sortField === 'company' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-4 cursor-pointer hover:text-slate-650" onClick={() => handleSort('email')}>
                  Email {sortField === 'email' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-4">Status</th>
                <th className="p-4 cursor-pointer hover:text-slate-650 text-right" onClick={() => handleSort('ltv')}>
                  LTV {sortField === 'ltv' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-4 cursor-pointer hover:text-slate-650 text-right" onClick={() => handleSort('lastContact')}>
                  Last Contact {sortField === 'lastContact' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="p-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-400 font-medium">
                    No customers found matching these filters. Try refining your parameters.
                  </td>
                </tr>
              ) : (
                paginated.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setDrawerCustomerId(c.id)}
                    className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 cursor-pointer transition-colors duration-100 ${
                      selectedIds.includes(c.id) ? 'bg-indigo-50/20 dark:bg-indigo-950/5' : ''
                    }`}
                  >
                    <td className="p-4 w-12 text-center" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(c.id)}
                        onChange={() => handleSelectRow(c.id)}
                        className="rounded border-slate-355 accent-primary cursor-pointer"
                      />
                    </td>
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200">
                      <div className="flex items-center gap-3">
                        <Avatar src={c.avatar} name={c.name} size="sm" />
                        <span className="truncate max-w-[140px]">{c.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 font-semibold">{c.company}</td>
                    <td className="p-4 text-slate-400 dark:text-slate-500 font-medium truncate max-w-[160px]">{c.email}</td>
                    <td className="p-4">{getStatusBadge(c.status)}</td>
                    <td className="p-4 text-right font-heading font-extrabold text-slate-800 dark:text-slate-250">
                      ${c.ltv.toLocaleString()}
                    </td>
                    <td className="p-4 text-right text-slate-400 font-medium">{c.lastContact}</td>
                    <td className="p-4 text-center text-slate-400">
                      <ChevronRight className="h-4 w-4 opacity-50 group-hover:opacity-100" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Card View (Mobile Layout < 768px) */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800 select-none">
          {paginated.length === 0 ? (
            <div className="p-8 text-center text-slate-400 font-medium">
              No clients found matching the search request.
            </div>
          ) : (
            paginated.map((c) => (
              <div
                key={c.id}
                onClick={() => setDrawerCustomerId(c.id)}
                className="p-4 flex items-center justify-between hover:bg-slate-50/50 active:bg-slate-100 dark:hover:bg-slate-850 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={c.avatar} name={c.name} size="md" />
                  <div className="min-w-0 text-left">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{c.name}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{c.company}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="font-heading font-extrabold text-xs text-slate-850 dark:text-slate-200">
                    ${c.ltv.toLocaleString()}
                  </span>
                  {getStatusBadge(c.status)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 text-xs font-semibold text-slate-400 select-none">
        <div className="flex items-center gap-2">
          <span>Show:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="h-8 px-1.5 border border-slate-250 dark:border-slate-800 rounded bg-white dark:bg-slate-900 cursor-pointer text-slate-700 dark:text-slate-350"
          >
            <option value={10}>10 records</option>
            <option value={25}>25 records</option>
            <option value={50}>50 records</option>
          </select>
          <span>of {filteredAndSorted.length} matching rows</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-8 px-2.5 rounded-lg text-xs"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
          >
            Prev
          </Button>
          <span>Page {currentPage} of {totalPages}</span>
          <Button
            variant="outline"
            className="h-8 px-2.5 rounded-lg text-xs"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Slide-In Customer Profile Drawer */}
      <AnimatePresence>
        {drawerCustomerId && activeCustomer && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerCustomerId(null)}
              className="fixed inset-0 bg-slate-950/20 dark:bg-slate-950/50 backdrop-blur-xs"
            />

            {/* Slide-in Card Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25, ease: 'easeInOut' }}
              className="relative z-50 w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl overflow-y-auto flex flex-col"
            >
              {/* Drawer Close trigger */}
              <button
                onClick={() => setDrawerCustomerId(null)}
                className="absolute top-4 right-4 h-8 w-8 rounded-full border border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-800 outline-none cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Header profile info */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-850 flex flex-col items-center gap-4 text-center mt-6">
                <Avatar src={activeCustomer.avatar} name={activeCustomer.name} size="xl" />
                <div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{activeCustomer.name}</h3>
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5">{activeCustomer.company}</p>
                </div>
                <div className="flex gap-2">
                  {getStatusBadge(activeCustomer.status)}
                  <Badge variant="primary">${activeCustomer.ltv.toLocaleString()} LTV</Badge>
                </div>
              </div>

              {/* Detail fields */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-850 space-y-4 text-xs">
                <h4 className="font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">Contact details</h4>
                
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <div className="h-7 w-7 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center justify-center shrink-0 bg-slate-50 dark:bg-slate-900">
                    <X className="h-3.5 w-3.5 rotate-45" /> {/* Mimic mail */}
                  </div>
                  <span className="truncate">{activeCustomer.email}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  <div className="h-7 w-7 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center justify-center shrink-0 bg-slate-50 dark:bg-slate-900">
                    <Briefcase className="h-3.5 w-3.5" />
                  </div>
                  <span>{activeCustomer.phone || 'No phone number logged'}</span>
                </div>

                {/* Tags block */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tags</span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeCustomer.tags.map(t => (
                      <span key={t} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 rounded-md">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Interaction Notes */}
              <div className="p-6 border-b border-slate-100 dark:border-slate-850 flex-1 flex flex-col overflow-hidden">
                <h4 className="font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Notes timeline</h4>
                
                {/* Notes list */}
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 text-xs">
                  {activeCustomer.notes.length === 0 ? (
                    <div className="text-center py-6 text-slate-450">
                      No logs recorded for this client.
                    </div>
                  ) : (
                    activeCustomer.notes.map((note) => (
                      <div key={note.id} className="p-3 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/60 rounded-xl space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                          <span className="flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            Note
                          </span>
                          <span>{note.date}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-left">
                          {note.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {/* Write a note form */}
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Log a client interaction..."
                    className="flex-1 h-9 px-3 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-primary"
                  />
                  <Button type="submit" size="sm" className="h-9 px-3 rounded-lg shrink-0">
                    Add Note
                  </Button>
                </form>
              </div>

              {/* Order history summary */}
              <div className="p-6 bg-slate-50 dark:bg-slate-950/30">
                <h4 className="font-bold text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Order associations</h4>
                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {activeCustomer.orderIds.length === 0 ? (
                    <span>No order invoices connected to this profile.</span>
                  ) : (
                    <div className="flex flex-col gap-1.5 text-left">
                      {activeCustomer.orderIds.map((oId) => {
                        const orderObj = orders.find(o => o.id === oId);
                        if (!orderObj) return null;
                        return (
                          <div key={oId} className="flex justify-between items-center py-1 border-b border-slate-150 dark:border-slate-850">
                            <span className="font-bold">{oId}</span>
                            <span>{orderObj.date}</span>
                            <span className="font-extrabold font-heading text-slate-800 dark:text-slate-200">${orderObj.amount.toLocaleString()}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dialog: Bulk Delete Confirm */}
      <Dialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Confirm deletion"
        description={`Are you sure you want to permanently remove these ${selectedIds.length} customer profiles? This action is irreversible.`}
        size="sm"
      >
        <div className="flex gap-3 justify-end mt-4">
          <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button variant="destructive" onClick={handleBulkDelete}>Delete Records</Button>
        </div>
      </Dialog>

      {/* Dialog: Bulk Tag */}
      <Dialog
        isOpen={bulkTagOpen}
        onClose={() => setBulkTagOpen(false)}
        title="Apply bulk tags"
        description={`Set tags to append to the selected ${selectedIds.length} customer records (separate tags with commas).`}
        size="sm"
      >
        <form onSubmit={handleBulkTagSubmit} className="flex flex-col gap-4 mt-2">
          <Input
            value={newTagInput}
            onChange={(e) => setNewTagInput(e.target.value)}
            label="Tags"
            placeholder="Enterprise, VIP, Priority"
          />
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => setBulkTagOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={!newTagInput.trim()}>Apply Tags</Button>
          </div>
        </form>
      </Dialog>

      {/* Dialog: Add Customer */}
      <Dialog
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add new customer"
        description="Insert necessary details to seed a new client profile."
      >
        <form onSubmit={handleAddCustomerSubmit} className="space-y-4 mt-2 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <Input
              value={addForm.name}
              onChange={(e) => setAddForm(prev => ({ ...prev, name: e.target.value }))}
              label="Full Name"
              placeholder="Jack Ryan"
              required
            />
            <Input
              value={addForm.company}
              onChange={(e) => setAddForm(prev => ({ ...prev, company: e.target.value }))}
              label="Company"
              placeholder="Warner Bros"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              value={addForm.email}
              onChange={(e) => setAddForm(prev => ({ ...prev, email: e.target.value }))}
              type="email"
              label="Email Address"
              placeholder="jack@wb.com"
              required
            />
            <Input
              value={addForm.phone}
              onChange={(e) => setAddForm(prev => ({ ...prev, phone: e.target.value }))}
              type="tel"
              label="Phone Number"
              placeholder="+1 (555) 304-2094"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Status</label>
              <select
                value={addForm.status}
                onChange={(e) => setAddForm(prev => ({ ...prev, status: e.target.value as Customer['status'] }))}
                className="h-10 px-3 bg-white dark:bg-slate-900 border border-[hsl(var(--border))] rounded-xl outline-none"
              >
                <option value="Lead">Lead</option>
                <option value="Active">Active</option>
                <option value="Churned">Churned</option>
              </select>
            </div>
            <Input
              value={addForm.ltv}
              onChange={(e) => setAddForm(prev => ({ ...prev, ltv: parseFloat(e.target.value) || 0 }))}
              type="number"
              label="LTV ($)"
              placeholder="4500"
            />
          </div>
          <Input
            value={addForm.tagsString}
            onChange={(e) => setAddForm(prev => ({ ...prev, tagsString: e.target.value }))}
            label="Tags (comma separated)"
            placeholder="Enterprise, VIP, Retail"
          />
          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => setAddModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Record</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
