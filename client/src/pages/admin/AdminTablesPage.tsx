import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tableApi, CreateTablePayload, UpdateTablePayload } from '../../services/tableApi';
import { ITable, TableLocation, TableStatus } from '../../types/table';
import { useToast } from '../../components/ui/Toast';
import {
  Users,
  Plus,
  QrCode,
  Edit2,
  RefreshCw,
  CheckCircle2,
  UserCheck,
  Calendar,
  Sparkles,
  Ban,
  MapPin,
  Download,
  X,
} from 'lucide-react';

export const AdminTablesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [selectedLocation, setSelectedLocation] = useState<string>('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [editingTable, setEditingTable] = useState<ITable | null>(null);
  const [viewingQrTable, setViewingQrTable] = useState<ITable | null>(null);

  // Form states
  const [tableNumber, setTableNumber] = useState<string>('');
  const [capacity, setCapacity] = useState<number>(2);
  const [location, setLocation] = useState<TableLocation>('INDOOR');

  const { data, isLoading } = useQuery({
    queryKey: ['tables', selectedLocation],
    queryFn: () =>
      tableApi.getTables({
        location: selectedLocation !== 'ALL' ? selectedLocation : undefined,
      }),
  });

  const tables = data?.data?.tables || [];

  const createMutation = useMutation({
    mutationFn: (payload: CreateTablePayload) => tableApi.createTable(payload),
    onSuccess: () => {
      showToast('success', 'Table created successfully');
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      setIsCreateModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.message || 'Failed to create table');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTablePayload }) =>
      tableApi.updateTable(id, payload),
    onSuccess: () => {
      showToast('success', 'Table updated successfully');
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      setEditingTable(null);
      resetForm();
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.message || 'Failed to update table');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TableStatus }) =>
      tableApi.updateTableStatus(id, status),
    onSuccess: (_, variables) => {
      showToast('success', `Table status updated to ${variables.status}`);
      queryClient.invalidateQueries({ queryKey: ['tables'] });
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.message || 'Failed to update status');
    },
  });

  const regenerateQrMutation = useMutation({
    mutationFn: (id: string) => tableApi.generateQrCode(id),
    onSuccess: (res) => {
      showToast('success', 'QR code regenerated successfully');
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      if (res.data?.table) {
        setViewingQrTable(res.data.table);
      }
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.message || 'Failed to regenerate QR code');
    },
  });

  const resetForm = () => {
    setTableNumber('');
    setCapacity(2);
    setLocation('INDOOR');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ tableNumber, capacity, location });
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTable) return;
    updateMutation.mutate({
      id: editingTable._id,
      payload: { capacity, location },
    });
  };

  const getStatusBadge = (status: TableStatus) => {
    switch (status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> Available
          </span>
        );
      case 'OCCUPIED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <UserCheck className="w-3.5 h-3.5" /> Occupied
          </span>
        );
      case 'RESERVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Calendar className="w-3.5 h-3.5" /> Reserved
          </span>
        );
      case 'CLEANING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Sparkles className="w-3.5 h-3.5" /> Cleaning
          </span>
        );
      case 'INACTIVE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20">
            <Ban className="w-3.5 h-3.5" /> Inactive
          </span>
        );
    }
  };

  const locationsList: TableLocation[] = ['INDOOR', 'OUTDOOR', 'UPSTAIRS', 'BAR'];

  return (
    <div className="space-y-6">
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <MapPin className="text-amber-400 w-6 h-6" /> Table Management & Café Floor
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure floor tables, seat capacities, real-time statuses, and generate dining QR codes.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsCreateModalOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-amber-500/10"
        >
          <Plus className="w-4 h-4" /> Add New Table
        </button>
      </div>

      {/* Location Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedLocation('ALL')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            selectedLocation === 'ALL'
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
              : 'bg-slate-900/40 text-slate-400 border border-slate-800 hover:text-white'
          }`}
        >
          All Locations
        </button>
        {locationsList.map((loc) => (
          <button
            key={loc}
            onClick={() => setSelectedLocation(loc)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
              selectedLocation === loc
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                : 'bg-slate-900/40 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {loc.toLowerCase()}
          </button>
        ))}
      </div>

      {/* Visual Table Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 bg-slate-900/60 rounded-2xl border border-slate-800"></div>
          ))}
        </div>
      ) : tables.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800">
          <MapPin className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-white">No Tables Configured</h3>
          <p className="text-sm text-slate-400 mt-1">Get started by creating your first café floor table.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tables.map((table) => (
            <div
              key={table._id}
              className={`p-5 rounded-2xl border transition-all relative group ${
                table.status === 'AVAILABLE'
                  ? 'bg-slate-900/60 border-slate-800 hover:border-emerald-500/40'
                  : table.status === 'OCCUPIED'
                  ? 'bg-amber-950/20 border-amber-500/30'
                  : table.status === 'RESERVED'
                  ? 'bg-purple-950/20 border-purple-500/30'
                  : table.status === 'CLEANING'
                  ? 'bg-cyan-950/20 border-cyan-500/30'
                  : 'bg-slate-900/20 border-slate-800 opacity-60'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    Table {table.tableNumber}
                  </h3>
                  <span className="text-xs font-medium text-slate-400 capitalize">
                    {table.location.toLowerCase()} floor
                  </span>
                </div>
                {getStatusBadge(table.status)}
              </div>

              <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <Users className="w-4 h-4 text-amber-400" /> {table.capacity} Seats
                </span>
                <span className="text-xs font-mono text-slate-500">{table.publicToken}</span>
              </div>

              {/* Status Quick Action Dropdown */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <select
                  value={table.status}
                  onChange={(e) =>
                    statusMutation.mutate({
                      id: table._id,
                      status: e.target.value as TableStatus,
                    })
                  }
                  disabled={!table.active}
                  className="bg-slate-950/80 border border-slate-800 text-xs text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-amber-500"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="RESERVED">RESERVED</option>
                  <option value="CLEANING">CLEANING</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setViewingQrTable(table)}
                    title="View QR Code"
                    className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <QrCode className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingTable(table);
                      setCapacity(table.capacity);
                      setLocation(table.location);
                    }}
                    title="Edit Table"
                    className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Table Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative">
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-white mb-4">Create New Café Table</h2>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Table Number / Label</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 12 or T-01"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Seating Capacity</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="30"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Location Zone</label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value as TableLocation)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="INDOOR">Indoor</option>
                  <option value="OUTDOOR">Outdoor</option>
                  <option value="UPSTAIRS">Upstairs</option>
                  <option value="BAR">Bar</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white border border-slate-800 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-semibold transition-all"
                >
                  {createMutation.isPending ? 'Creating...' : 'Create Table'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Table Modal */}
      {editingTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative">
            <button
              onClick={() => setEditingTable(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-white mb-4">Edit Table {editingTable.tableNumber}</h2>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Seating Capacity</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="30"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Location Zone</label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value as TableLocation)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="INDOOR">Indoor</option>
                  <option value="OUTDOOR">Outdoor</option>
                  <option value="UPSTAIRS">Upstairs</option>
                  <option value="BAR">Bar</option>
                </select>
              </div>

              <div className="pt-4 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() =>
                    updateMutation.mutate({
                      id: editingTable._id,
                      payload: { active: !editingTable.active },
                    })
                  }
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${
                    editingTable.active
                      ? 'border-red-500/30 text-red-400 hover:bg-red-500/10'
                      : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                  }`}
                >
                  {editingTable.active ? 'Deactivate Table' : 'Activate Table'}
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingTable(null)}
                    className="px-4 py-2 rounded-xl text-slate-400 hover:text-white border border-slate-800 text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-semibold transition-all"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Viewer Modal */}
      {viewingQrTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm p-6 text-center relative">
            <button
              onClick={() => setViewingQrTable(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-white">Table {viewingQrTable.tableNumber} QR Code</h3>
            <p className="text-xs text-slate-400 mt-1">Scan to order directly from this table</p>

            <div className="my-6 p-4 bg-white rounded-2xl inline-block shadow-2xl">
              {viewingQrTable.qrCode ? (
                <img src={viewingQrTable.qrCode} alt={`QR Code for Table ${viewingQrTable.tableNumber}`} className="w-52 h-52 mx-auto" />
              ) : (
                <div className="w-52 h-52 flex items-center justify-center text-slate-400 text-xs">No QR Code Available</div>
              )}
            </div>

            <div className="flex justify-center gap-3">
              <button
                onClick={() => regenerateQrMutation.mutate(viewingQrTable._id)}
                disabled={regenerateQrMutation.isPending}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 hover:text-white text-xs font-semibold transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${regenerateQrMutation.isPending ? 'animate-spin' : ''}`} /> Regenerate Token
              </button>
              {viewingQrTable.qrCode && (
                <a
                  href={viewingQrTable.qrCode}
                  download={`table_${viewingQrTable.tableNumber}_qr.png`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-600 transition-all"
                >
                  <Download className="w-3.5 h-3.5" /> Download QR
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
